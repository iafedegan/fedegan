import "server-only";
import { claveGemini, generarGemini, textoDe } from "./gemini";

// Convierte cada archivo cargado en fragmentos de texto con un título que dice de dónde salen (hoja y filas, página,
// sección). Esos fragmentos son lo que el chat busca y cita: la respuesta solo puede apoyarse en ellos.

export type Fragmento = { titulo: string; contenido: string };
/** Tabla completa (Excel, CSV o JSON de registros) para consultas exactas: sumas, promedios, filtros. */
export type Tabla = { hoja: string; columnas: string[]; filas: Record<string, string | number | boolean>[] };
export type Extraccion = { fragmentos: Fragmento[]; tablas: Tabla[] };

export const TIPOS_ACEPTADOS = ".xlsx,.csv,.tsv,.txt,.md,.json,.sql,.docx,.pptx,.pdf";
const FILAS_POR_FRAGMENTO = 40;
const CARACTERES_POR_FRAGMENTO = 1800;

const ext = (nombre: string) => nombre.toLowerCase().split(".").pop() ?? "";

const celda = (v: unknown) => {
  if (v === null || v === undefined) return "";
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  return String(v).replace(/\s+/g, " ").trim();
};

/** Tabla → filas como objetos {columna: valor}; los números quedan como número para poder sumarlos. */
function tablaAObjetos(hoja: string, filas: unknown[][]): Tabla | null {
  const limpias = filas.filter((f) => f.some((c) => celda(c) !== ""));
  if (limpias.length < 2) return null;
  const vistos = new Map<string, number>();
  const columnas = limpias[0].map((c, i) => {
    const base = celda(c) || `Columna ${i + 1}`;
    const n = (vistos.get(base) ?? 0) + 1;
    vistos.set(base, n);
    return n > 1 ? `${base} (${n})` : base;
  });
  const out = limpias.slice(1).map((f) => {
    const o: Record<string, string | number | boolean> = {};
    columnas.forEach((c, k) => {
      const v = f[k];
      if (v === null || v === undefined || v === "") return;
      o[c] = typeof v === "number" || typeof v === "boolean" ? v : v instanceof Date ? v.toISOString().slice(0, 10) : String(v).trim();
    });
    return o;
  });
  return { hoja, columnas, filas: out };
}

/** Tabla → fragmentos de N filas; cada fila repite el nombre de la columna para que la búsqueda y la cita se entiendan solas. */
function tablaAFragmentos(nombreHoja: string, filas: unknown[][]): Fragmento[] {
  const limpias = filas.filter((f) => f.some((c) => celda(c) !== ""));
  if (!limpias.length) return [];
  const encabezado = limpias[0].map((c, i) => celda(c) || `Columna ${i + 1}`);
  const datos = limpias.slice(1);
  const out: Fragmento[] = [];
  for (let i = 0; i < datos.length; i += FILAS_POR_FRAGMENTO) {
    const bloque = datos.slice(i, i + FILAS_POR_FRAGMENTO);
    const lineas = bloque.map((f, j) => {
      const pares = encabezado.map((h, k) => (celda(f[k]) ? `${h}: ${celda(f[k])}` : "")).filter(Boolean);
      return `Fila ${i + j + 2}: ${pares.join(" | ")}`;
    });
    out.push({ titulo: `${nombreHoja} · filas ${i + 2}–${i + bloque.length + 1}`, contenido: `Columnas: ${encabezado.join(", ")}\n${lineas.join("\n")}` });
  }
  if (!datos.length) out.push({ titulo: nombreHoja, contenido: `Columnas: ${encabezado.join(", ")}` });
  return out;
}

/** «3.100.000», «2,5», «1.234,56» → número; lo demás queda como texto. */
function numeroCo(v: string): string | number {
  const t = v.trim();
  if (/^-?0\d/.test(t)) return v; // códigos con cero inicial (DANE, NIT) se quedan como texto
  if (!/^-?\d{1,3}(\.\d{3})+(,\d+)?$|^-?\d+(,\d+)?$|^-?\d+\.\d+$/.test(t)) return v;
  const n = /,/.test(t) || /^-?\d{1,3}(\.\d{3})+$/.test(t) ? Number(t.replace(/\./g, "").replace(",", ".")) : Number(t);
  return Number.isFinite(n) ? n : v;
}

function csvAFilas(texto: string, sep: string): string[][] {
  const filas: string[][] = [];
  let fila: string[] = [];
  let campo = "";
  let comillas = false;
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (comillas) {
      if (c === '"' && texto[i + 1] === '"') { campo += '"'; i++; }
      else if (c === '"') comillas = false;
      else campo += c;
    } else if (c === '"') comillas = true;
    else if (c === sep) { fila.push(campo); campo = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && texto[i + 1] === "\n") i++;
      fila.push(campo); filas.push(fila); fila = []; campo = "";
    } else campo += c;
  }
  if (campo || fila.length) { fila.push(campo); filas.push(fila); }
  return filas;
}

/** Texto corrido → fragmentos por párrafos. Las líneas «## …» o «Página N» abren sección y se usan como título. */
function textoAFragmentos(nombre: string, texto: string): Fragmento[] {
  const out: Fragmento[] = [];
  let seccion = nombre;
  let actual = "";
  const cerrar = () => {
    if (actual.trim()) out.push({ titulo: seccion, contenido: actual.trim() });
    actual = "";
  };
  for (const parrafo of texto.replace(/\r/g, "").split(/\n\s*\n/)) {
    const p = parrafo.trim();
    if (!p) continue;
    const cab = p.match(/^(#{1,4}\s+.+|\[?P[áa]gina\s+\d+\]?)$/im);
    if (cab && p.split("\n").length === 1) {
      cerrar();
      seccion = `${nombre} · ${cab[0].replace(/^#+\s*/, "").replace(/[[\]]/g, "")}`;
      continue;
    }
    if ((actual + "\n\n" + p).length > CARACTERES_POR_FRAGMENTO && actual) cerrar();
    if (p.length > CARACTERES_POR_FRAGMENTO * 1.5) {
      for (let i = 0; i < p.length; i += CARACTERES_POR_FRAGMENTO) out.push({ titulo: seccion, contenido: p.slice(i, i + CARACTERES_POR_FRAGMENTO) });
    } else actual = actual ? `${actual}\n\n${p}` : p;
  }
  cerrar();
  return out;
}

/** PowerPoint: el texto de cada diapositiva (y sus notas del orador), en orden; cada una se cita por su número. */
async function pptxAFragmentos(nombre: string, buf: Buffer): Promise<Fragmento[]> {
  const { default: JSZip } = await import("jszip");
  const zip = await JSZip.loadAsync(buf);
  const entidades: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
  const leerXml = async (ruta: string) => {
    const xml = (await zip.file(ruta)?.async("string")) ?? "";
    return xml
      .split("</a:p>")
      .map((p) => [...p.matchAll(/<a:t>([^<]*)<\/a:t>/g)].map((m) => m[1]).join("").replace(/&(amp|lt|gt|quot|apos);/g, (_, e: string) => entidades[e]).trim())
      .filter((l) => l && !/^\d{1,3}$/.test(l))
      .join("\n");
  };
  const numero = (r: string) => Number(r.match(/(\d+)\.xml$/)?.[1] ?? 0);
  const diapositivas = Object.keys(zip.files).filter((r) => /^ppt\/slides\/slide\d+\.xml$/.test(r)).sort((a, b) => numero(a) - numero(b));
  const out: Fragmento[] = [];
  for (const ruta of diapositivas) {
    const rels = (await zip.file(ruta.replace("slides/", "slides/_rels/") + ".rels")?.async("string")) ?? "";
    const nota = rels.match(/notesSlide\d+\.xml/)?.[0];
    const texto = await leerXml(ruta);
    const notas = nota ? await leerXml(`ppt/notesSlides/${nota}`) : "";
    const todo = [texto, notas && `Notas: ${notas}`].filter(Boolean).join("\n");
    for (let i = 0; i < todo.length; i += CARACTERES_POR_FRAGMENTO) out.push({ titulo: `${nombre} · diapositiva ${numero(ruta)}`, contenido: todo.slice(i, i + CARACTERES_POR_FRAGMENTO) });
  }
  return out;
}

/** El PDF lo transcribe Gemini una sola vez (texto fiel, con marcas de página); después se busca como cualquier texto. */
async function pdfATexto(buf: Buffer): Promise<string> {
  if (buf.length > 19 * 1024 * 1024) throw new Error("El PDF pasa de 19 MB: divídalo en partes más pequeñas.");
  const key = await claveGemini();
  const r = await generarGemini(
    key,
    {
      systemInstruction: { parts: [{ text: "Transcribe documentos de forma literal. No resumas, no corrijas, no agregues nada. Conserva cifras, tablas (una fila por línea, celdas separadas por « | ») y títulos. Antes del contenido de cada página escribe una línea sola «Página N»." }] },
      contents: [{ role: "user", parts: [{ inlineData: { mimeType: "application/pdf", data: buf.toString("base64") } }, { text: "Transcribe todo el texto de este PDF." }] }],
      generationConfig: { temperature: 0, maxOutputTokens: 65536 },
    },
    280_000,
  );
  const t = textoDe(r);
  if (!t) throw new Error("No se pudo leer el texto del PDF.");
  return t;
}

export async function extraer(nombre: string, buf: Buffer): Promise<Extraccion> {
  const e = ext(nombre);
  if (e === "xlsx") {
    const { default: leer } = await import("read-excel-file/node");
    const hojas = await leer(buf);
    return {
      fragmentos: hojas.flatMap((h) => tablaAFragmentos(`${nombre} · hoja «${h.sheet}»`, h.data as unknown[][])),
      tablas: hojas.map((h) => tablaAObjetos(h.sheet, h.data as unknown[][])).filter((t): t is Tabla => !!t),
    };
  }
  if (e === "csv" || e === "tsv") {
    const texto = buf.toString("utf8").replace(/^﻿/, "");
    const primera = texto.split("\n")[0] ?? "";
    const sep = e === "tsv" ? "\t" : (primera.split(";").length > primera.split(",").length ? ";" : ",");
    const filas = csvAFilas(texto, sep).map((f) => f.map(numeroCo));
    const t = tablaAObjetos(nombre, filas);
    return { fragmentos: tablaAFragmentos(nombre, filas), tablas: t ? [t] : [] };
  }
  if (e === "json") {
    const texto = buf.toString("utf8");
    try {
      const datos = JSON.parse(texto);
      if (Array.isArray(datos) && datos.length && typeof datos[0] === "object" && datos[0] && !Array.isArray(datos[0])) {
        const cols = [...new Set(datos.flatMap((o: Record<string, unknown>) => Object.keys(o ?? {})))];
        const filas = [cols, ...datos.map((o: Record<string, unknown>) => cols.map((c) => (typeof o?.[c] === "object" && o?.[c] !== null ? JSON.stringify(o[c]) : o?.[c])))];
        const t = tablaAObjetos(nombre, filas);
        return { fragmentos: tablaAFragmentos(nombre, filas), tablas: t ? [t] : [] };
      }
      return { fragmentos: textoAFragmentos(nombre, JSON.stringify(datos, null, 1)), tablas: [] };
    } catch {
      return { fragmentos: textoAFragmentos(nombre, texto), tablas: [] };
    }
  }
  if (e === "docx") {
    const mammoth = await import("mammoth");
    const { value } = await mammoth.extractRawText({ buffer: buf });
    return { fragmentos: textoAFragmentos(nombre, value), tablas: [] };
  }
  if (e === "pptx") return { fragmentos: await pptxAFragmentos(nombre, buf), tablas: [] };
  if (e === "pdf") return { fragmentos: textoAFragmentos(nombre, await pdfATexto(buf)), tablas: [] };
  if (["txt", "md", "sql"].includes(e)) return { fragmentos: textoAFragmentos(nombre, buf.toString("utf8")), tablas: [] };
  throw new Error(`Formato .${e} no admitido. Use Excel (.xlsx), CSV, PDF, Word (.docx), PowerPoint (.pptx), JSON o texto. Una base de datos (.db) se exporta a CSV o Excel.`);
}
