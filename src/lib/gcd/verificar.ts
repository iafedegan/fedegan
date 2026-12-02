// Revisión automática de cada respuesta antes de entregarla: tono, extensión, marcas y que cada cifra esté en sus fuentes.
// Lo que no pasa la revisión se devuelve al modelo para que lo corrija; lo que quede sin resolver se le avisa al ganadero.

import type { Citas } from "./redes";

export type Problema = { clave: "tono" | "largo" | "marcas" | "cifra" | "pregunta" | "vacia"; texto: string; aviso: string; peso: number };

// Expresiones de periodista o de comunicado que el equipo no quiere ver. Se buscan como palabras completas (con tildes).
const EXPRESIONES = [
  "según", "segun", "de acuerdo con", "de acuerdo a", "voceros?", "portavoces", "señal(?:ó|o|aron)", "manifest(?:ó|o|aron)",
  "indic(?:ó|aron)", "afirm(?:ó|aron)", "asegur(?:ó|aron)", "por un lado", "por otro lado", "distintas posturas",
  "posturas encontradas", "se registra", "cabe (?:resaltar|destacar|anotar|señalar)", "es importante", "en el marco de",
  "propici\\p{L}*", "suscit\\p{L}*", "institucional(?:es)?", "en ese sentido", "no obstante", "asimismo", "en resumen",
  "entendemos su", "agradecemos",
];
const TONO = new RegExp(`(?<!\\p{L})(?:${EXPRESIONES.join("|")})(?!\\p{L})`, "giu");

export function expresionesDePeriodista(texto: string): string[] {
  return [...new Set([...texto.matchAll(TONO)].map((m) => m[0].toLowerCase()))];
}

type Num = { raw: string; valor: number; anio: boolean; pct: boolean };

const MULTIPLICADORES: [RegExp, number][] = [
  [/^\s*mil\s+millones/i, 1e9],
  [/^\s*billones?/i, 1e12],
  [/^\s*mill(?:ones|ón|on)/i, 1e6],
  [/^\s*mil(?!\p{L})/iu, 1e3],
];

/** «3.100.000», «3,1», «1.234,56», «3,100,000», «3.5» → número. */
function aNumero(raw: string): number | null {
  if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(raw)) return Number(raw.replace(/\./g, "").replace(",", "."));
  if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(raw)) return Number(raw.replace(/,/g, ""));
  if (/^\d+,\d+$/.test(raw)) return Number(raw.replace(",", "."));
  if (/^\d+(\.\d+)?$/.test(raw)) return Number(raw);
  return null;
}

/** Cifras de un texto, con «mil», «millones» y porcentajes; los años quedan marcados aparte. */
export function numeros(texto: string): Num[] {
  const out: Num[] = [];
  for (const m of texto.matchAll(/\d[\d.,]*/g)) {
    const raw = m[0].replace(/[.,]+$/, "");
    const base = aNumero(raw);
    if (base === null || !Number.isFinite(base)) continue;
    const fin = (m.index ?? 0) + raw.length;
    const despues = texto.slice(fin, fin + 18);
    const mult = MULTIPLICADORES.find(([r]) => r.test(despues))?.[1] ?? 1;
    out.push({ raw: mult === 1 ? raw : `${raw}${despues.match(/^\s*\p{L}+(?:\s+millones)?/u)?.[0] ?? ""}`, valor: base * mult, anio: mult === 1 && /^(19|20)\d{2}$/.test(raw), pct: /^\s*(%|por\s*ciento)/i.test(despues) });
  }
  return out;
}

// Cifras que vale la pena comprobar: años, porcentajes, decimales y números de 10 en adelante («tres preguntas» no cuenta).
const relevante = (n: Num) => n.anio || n.pct || n.valor >= 10 || !Number.isInteger(n.valor);

/** Coincide si es la misma cifra o una aproximación honesta (hasta 5 %: «más de 600.000» frente a 623.410). Los años, exactos. */
function coincide(n: Num, fuente: Num[]): boolean {
  return fuente.some((s) => {
    if (n.anio || s.anio) return s.valor === n.valor;
    if (s.valor === n.valor) return true;
    const mayor = Math.max(Math.abs(s.valor), Math.abs(n.valor));
    return mayor > 0 && Math.abs(s.valor - n.valor) / mayor <= 0.05;
  });
}

/** Marcas que el texto usa y que no existen (por ejemplo, copiadas del ejemplo). */
export function marcasDesconocidas(texto: string, existe: (id: string) => boolean): string[] {
  const ids = [...texto.matchAll(/\[([^\]]{1,60})\]/g)].flatMap((m) => m[1].split(/[\s,;]+/)).filter((t) => /^[A-Z]\d+(?:-\d+)?$/.test(t));
  return [...new Set(ids.filter((id) => !existe(id)))];
}

/** Quita lo que el modelo a veces agrega alrededor de la respuesta: etiquetas, negritas, «Respuesta:» y comillas envolventes. */
export function limpiarSalida(t: string): string {
  return t
    .replace(/<\/?(?:respuesta|an[aá]lisis|hechos|tipo)>/gi, "")
    .replace(/\*\*/g, "")
    .trim()
    .replace(/^respuesta\s*:\s*/i, "")
    .replace(/^[«"“]+/, "")
    .replace(/[»"”]+$/, "")
    .trim();
}

export function revisar(
  a: { texto: string; citas: Citas },
  o: { limite: number | null; comentario: boolean; textoDe: (n: number) => string; todas: string; desconocidas: string[]; habiaHechos: boolean },
): Problema[] {
  const p: Problema[] = [];
  if (!a.texto.trim()) return [{ clave: "vacia", texto: "La respuesta quedó vacía.", aviso: "La respuesta quedó vacía.", peso: 10 }];

  const malas = expresionesDePeriodista(a.texto);
  if (malas.length)
    p.push({
      clave: "tono",
      peso: 3,
      texto: `Suena a periodista o a comunicado por estas expresiones: ${malas.map((x) => `«${x}»`).join(", ")}. Escríbalo como lo diría una persona en su red, sin esas palabras y sin nombrar de dónde sale el dato.`,
      aviso: `Revise el tono: aparece ${malas.map((x) => `«${x}»`).join(", ")}.`,
    });

  if (o.limite && a.texto.length > o.limite)
    p.push({ clave: "largo", peso: 2, texto: `Tiene ${a.texto.length} caracteres y el máximo es ${o.limite} (sin contar las marcas). Quite lo menos importante.`, aviso: `Pasa del límite: ${a.texto.length}/${o.limite} caracteres.` });

  if (o.desconocidas.length)
    p.push({ clave: "marcas", peso: 2, texto: `Usó marcas que no existen: ${o.desconocidas.map((m) => `[${m}]`).join(", ")}. Use solo las marcas de la lista de hechos.`, aviso: "Algunas citas no corresponden a una fuente." });

  if (o.habiaHechos && !a.citas.fuentes.length)
    p.push({ clave: "marcas", peso: 3, texto: "No puso ninguna marca: cada hecho o cifra lleva su marca justo después de la frase que lo usa.", aviso: "La respuesta no tiene citas." });

  const todas = numeros(o.todas);
  for (const parte of a.citas.partes) {
    const cifras = numeros(parte.texto).filter(relevante);
    if (!cifras.length) continue;
    if (!parte.refs.length) {
      for (const n of cifras) p.push({ clave: "cifra", peso: 3, texto: `La cifra «${n.raw}» no tiene marca. Póngale la marca del hecho de donde sale, o quítela.`, aviso: `La cifra «${n.raw}» no tiene cita: verifíquela antes de publicar.` });
      continue;
    }
    const propias = numeros(parte.refs.map((r) => o.textoDe(r)).join("\n"));
    for (const n of cifras) {
      if (coincide(n, propias)) continue;
      if (coincide(n, todas)) p.push({ clave: "cifra", peso: 1, texto: `La cifra «${n.raw}» sale de otro hecho: ponga la marca de ese hecho.`, aviso: `La cifra «${n.raw}» tiene la cita de otra fuente.` });
      else p.push({ clave: "cifra", peso: 3, texto: `La cifra «${n.raw}» no aparece en los hechos que cita. Use la cifra exacta de la fuente o quítela.`, aviso: `La cifra «${n.raw}» no aparece en las fuentes citadas: verifíquela antes de publicar.` });
    }
  }

  if (o.comentario && !a.texto.includes("¿"))
    p.push({ clave: "pregunta", peso: 1, texto: "Aclare con al menos una pregunta «¿Sabía usted que…?» que lleve un dato, como en la respuesta modelo.", aviso: "" });

  return p;
}

export const puntaje = (p: Problema[]) => p.reduce((s, x) => s + x.peso, 0);
