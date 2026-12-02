import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { credencialIA } from "@/lib/ia";

// Convierte cada archivo cargado en fragmentos de texto con un título que dice de dónde salen (hoja y filas, página,
// sección). Esos fragmentos son lo que el chat busca y cita: la respuesta solo puede apoyarse en ellos.

export type Fragmento = { titulo: string; contenido: string };

export const TIPOS_ACEPTADOS = ".xlsx,.csv,.tsv,.txt,.md,.json,.sql,.docx,.pdf";
const FILAS_POR_FRAGMENTO = 40;
const CARACTERES_POR_FRAGMENTO = 1800;

const ext = (nombre: string) => nombre.toLowerCase().split(".").pop() ?? "";

const celda = (v: unknown) => {
  if (v === null || v === undefined) return "";
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  return String(v).replace(/\s+/g, " ").trim();
};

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

/** El PDF lo transcribe Claude una sola vez (texto fiel, con marcas de página); después se busca como cualquier texto. */
async function pdfATexto(buf: Buffer): Promise<string> {
  const { key } = await credencialIA("claude");
  if (!key) throw new Error("Para leer PDF hace falta la clave de Claude en Configuración › Conexiones.");
  const client = new Anthropic({ apiKey: key, maxRetries: 1 });
  const stream = client.messages.stream({
    model: "claude-opus-5-5",
    max_tokens: 64000,
    output_config: { effort: "low" },
    system:
      "Transcribe documentos de forma literal. No resumas, no corrijas, no agregues nada. Conserva cifras, tablas (una fila por línea, celdas separadas por « | ») y títulos. Antes del contenido de cada página escribe una línea sola «Página N».",
    messages: [
      {
        role: "user",
        content: [
          { type: "document", source: { type: "base64", media_type: "application/pdf", data: buf.toString("base64") } },
          { type: "text", text: "Transcribe todo el texto de este PDF." },
        ],
      },
    ],
  });
  const msg = await stream.finalMessage();
  if (msg.stop_reason === "refusal") throw new Error("El modelo no pudo transcribir este PDF.");
  return msg.content.map((b) => (b.type === "text" ? b.text : "")).join("").trim();
}

export async function extraerFragmentos(nombre: string, buf: Buffer): Promise<Fragmento[]> {
  const e = ext(nombre);
  if (e === "xlsx") {
    const { default: leer } = await import("read-excel-file/node");
    const hojas = await leer(buf);
    return hojas.flatMap((h) => tablaAFragmentos(`${nombre} · hoja «${h.sheet}»`, h.data as unknown[][]));
  }
  if (e === "csv" || e === "tsv") {
    const texto = buf.toString("utf8").replace(/^﻿/, "");
    const primera = texto.split("\n")[0] ?? "";
    const sep = e === "tsv" ? "\t" : (primera.split(";").length > primera.split(",").length ? ";" : ",");
    return tablaAFragmentos(nombre, csvAFilas(texto, sep));
  }
  if (e === "json") {
    const texto = buf.toString("utf8");
    try {
      const datos = JSON.parse(texto);
      if (Array.isArray(datos) && datos.length && typeof datos[0] === "object" && datos[0] && !Array.isArray(datos[0])) {
        const cols = [...new Set(datos.flatMap((o: Record<string, unknown>) => Object.keys(o ?? {})))];
        return tablaAFragmentos(nombre, [cols, ...datos.map((o: Record<string, unknown>) => cols.map((c) => (typeof o?.[c] === "object" ? JSON.stringify(o[c]) : o?.[c])))]);
      }
      return textoAFragmentos(nombre, JSON.stringify(datos, null, 1));
    } catch {
      return textoAFragmentos(nombre, texto);
    }
  }
  if (e === "docx") {
    const mammoth = await import("mammoth");
    const { value } = await mammoth.extractRawText({ buffer: buf });
    return textoAFragmentos(nombre, value);
  }
  if (e === "pdf") return textoAFragmentos(nombre, await pdfATexto(buf));
  if (["txt", "md", "sql"].includes(e)) return textoAFragmentos(nombre, buf.toString("utf8"));
  throw new Error(`Formato .${e} no admitido. Use Excel (.xlsx), CSV, PDF, Word (.docx), JSON o texto. Una base de datos (.db) se exporta a CSV o Excel.`);
}
