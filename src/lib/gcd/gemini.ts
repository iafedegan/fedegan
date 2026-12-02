import "server-only";
import { credencialIA, PROVEEDORES } from "@/lib/ia";

// Llamadas a Gemini para GCD Ganadería (la clave guardada en Configuración › Conexiones o GEMINI_API_KEY).
// Hay dos tipos de modelo:
// - el que RAZONA (analiza el comentario, investiga y redacta): el mejor Gemini «pro» de la cuenta, elegido solo;
// - el RÁPIDO (leer PDF, buscar en fuentes oficiales): el Flash configurado para el portal.

const BASE = "https://generativelanguage.googleapis.com/v1beta/models";
export const MODELO_GCD = PROVEEDORES.gemini.modelo;
const MODELO_EMB = process.env.GCD_EMBED_MODEL || "gemini-embedding-001";
export const DIM_EMB = 768;

export async function claveGemini(): Promise<string> {
  const { key } = await credencialIA("gemini");
  if (!key) throw new Error("Falta la clave de Gemini en Configuración › Conexiones.");
  return key;
}

export type Parte = { text?: string; thought?: boolean; thoughtSignature?: string; functionCall?: { name: string; args?: Record<string, unknown>; id?: string }; functionResponse?: { name: string; response: unknown; id?: string }; inlineData?: { mimeType: string; data: string } };
export type Contenido = { role: "user" | "model"; parts: Parte[] };
export type Respuesta = {
  candidates?: { content?: Contenido; finishReason?: string; groundingMetadata?: { groundingChunks?: { web?: { uri?: string; title?: string } }[]; groundingSupports?: { segment?: { text?: string }; groundingChunkIndices?: number[] }[] } }[];
  promptFeedback?: { blockReason?: string };
};

/** El modelo no existe en esta cuenta, no está habilitado o se quedó sin cuota: se puede probar con el siguiente. */
export class ModeloNoDisponible extends Error {}

// Los comentarios que se responden traen insultos y temas del conflicto armado. Responderlos con datos no es dañino, así que
// el acoso y el discurso de odio de la entrada no bloquean la respuesta; lo peligroso o sexual solo se bloquea si es grave.
const SEGURIDAD = [
  { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_NONE" },
  { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_NONE" },
  { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_ONLY_HIGH" },
  { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_ONLY_HIGH" },
];

const esperar = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function generarGemini(key: string, body: Record<string, unknown>, timeoutMs = 120_000, modelo = MODELO_GCD, intentos = 3): Promise<Respuesta> {
  body = { safetySettings: SEGURIDAD, ...body };
  let ultimo = "";
  for (let intento = 0; intento < intentos; intento++) {
    let res: Response;
    try {
      res = await fetch(`${BASE}/${modelo}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch (e) {
      // Si se acabó el tiempo no se reintenta: el pedido entero tiene un límite.
      if (e instanceof Error && e.name === "TimeoutError") throw new Error(`Gemini (${modelo}) tardó demasiado en responder.`);
      ultimo = "error de conexión";
      await esperar(1500 * (intento + 1));
      continue;
    }
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      const r = data as Respuesta;
      const c = r.candidates?.[0];
      if (!c?.content?.parts?.length) console.warn("gcd gemini vacío", { modelo, finishReason: c?.finishReason, bloqueo: r.promptFeedback?.blockReason });
      return r;
    }
    ultimo = String(data?.error?.message ?? `HTTP ${res.status}`).slice(0, 300);
    if (res.status === 404 || res.status === 403 || (res.status === 400 && /not found|not supported|unsupported|not available|does not exist|is not enabled/i.test(ultimo))) {
      throw new ModeloNoDisponible(`${modelo}: ${ultimo}`);
    }
    // Saturado o sin cuota: se reintenta y, si sigue igual, se pasa al siguiente modelo.
    if (![429, 500, 502, 503, 504].includes(res.status)) break;
    if (intento + 1 >= intentos) {
      if (res.status === 429 || res.status === 503) throw new ModeloNoDisponible(`${modelo}: ${ultimo}`);
      break;
    }
    await esperar(1500 * (intento + 1));
  }
  throw new Error(`Gemini (${modelo}): ${ultimo}`);
}

export const textoDe = (r: Respuesta) => (r.candidates?.[0]?.content?.parts ?? []).filter((p) => !p.thought).map((p) => p.text ?? "").join("").trim();

/**
 * Respaldo para enlaces que no se dejan leer directamente: la herramienta de Gemini que abre páginas («URL context»).
 * Solo se acepta si Gemini confirma que pudo abrir la página; si no, devuelve null (nunca un texto supuesto).
 */
export async function leerUrlConGemini(key: string, url: string): Promise<string | null> {
  try {
    const r = await generarGemini(
      key,
      {
        contents: [{ role: "user", parts: [{ text: `Abra esta página y transcriba, sin resumir, sin opinar y sin agregar nada, el texto de la publicación principal con su autor y, si se ven, los comentarios. Si no puede abrirla, responda solo NO_DISPONIBLE.\n${url}` }] }],
        tools: [{ urlContext: {} }],
      },
      40_000,
      MODELO_GCD,
      1,
    );
    const c = r.candidates?.[0] as { urlContextMetadata?: { urlMetadata?: { urlRetrievalStatus?: string }[] } } | undefined;
    const abrio = (c?.urlContextMetadata?.urlMetadata ?? []).some((m) => /SUCCESS/i.test(m.urlRetrievalStatus ?? ""));
    const texto = textoDe(r);
    return abrio && texto && !/NO_DISPONIBLE/.test(texto) ? texto : null;
  } catch {
    return null;
  }
}

// Nombres válidos: gemini-<versión>-pro|flash, con o sin «-preview», «-latest», fecha o número de versión.
// Se dejan por fuera las variantes especiales (lite, imagen, audio, voz, embeddings, robótica, uso de computador…).
const VALIDO = /^gemini-(\d+(?:\.\d+)?)-(pro|flash)(?:-preview(?:-\d{2}-\d{2,4})?|-latest|-\d{3}|-exp(?:-\d{4})?)?$/;

/** Ordena los modelos de mejor a peor para razonar: versión más nueva primero y, a igual generación, «pro» antes que «flash». */
export function ordenarModelos(nombres: string[]): string[] {
  const puntos = (n: string) => {
    const m = n.match(VALIDO);
    if (!m) return -1;
    const v = Number(m[1]);
    if (!(v >= 2.5)) return -1;
    return v + (m[2] === "pro" ? 0.9 : 0) + (/preview|exp/.test(n) ? 0 : 0.05) - (/-latest$/.test(n) ? 0.02 : 0);
  };
  return nombres
    .map((n) => [n, puntos(n)] as const)
    .filter(([, p]) => p > 0)
    .sort((a, b) => b[1] - a[1])
    .map(([n]) => n);
}

let cacheModelos: { at: number; lista: string[] } | null = null;

/**
 * Modelos de Gemini para razonar, del mejor al peor, según lo que tiene habilitado la cuenta (se consulta una vez por hora).
 * GCD_GEMINI_MODEL fuerza uno. Al final siempre queda el modelo rápido del portal como respaldo.
 */
export async function modelosRazonamiento(key: string): Promise<string[]> {
  if (cacheModelos && Date.now() - cacheModelos.at < 3_600_000) return cacheModelos.lista;
  const nombres: string[] = [];
  try {
    let token = "";
    for (let pagina = 0; pagina < 5; pagina++) {
      const res = await fetch(`${BASE}?pageSize=1000${token ? `&pageToken=${encodeURIComponent(token)}` : ""}`, { headers: { "x-goog-api-key": key }, signal: AbortSignal.timeout(15_000) });
      if (!res.ok) break;
      const data = (await res.json()) as { models?: { name?: string; supportedGenerationMethods?: string[]; thinking?: boolean }[]; nextPageToken?: string };
      for (const m of data.models ?? []) {
        if (!m.name || !(m.supportedGenerationMethods ?? []).includes("generateContent") || m.thinking === false) continue;
        nombres.push(m.name.replace(/^models\//, ""));
      }
      token = data.nextPageToken ?? "";
      if (!token) break;
    }
  } catch {}
  const forzado = process.env.GCD_GEMINI_MODEL;
  const lista = [...new Set([...(forzado ? [forzado] : []), ...ordenarModelos(nombres), MODELO_GCD])];
  // Si no se pudo consultar la lista, no se guarda: se vuelve a intentar en el próximo pedido.
  if (nombres.length) cacheModelos = { at: Date.now(), lista };
  console.info("gcd modelos para razonar", lista.slice(0, 5));
  return lista;
}

/** Embeddings en lotes de 100. `tarea`: RETRIEVAL_DOCUMENT para guardar, RETRIEVAL_QUERY para buscar. */
export async function embeber(key: string, textos: string[], tarea: "RETRIEVAL_DOCUMENT" | "RETRIEVAL_QUERY"): Promise<number[][]> {
  const out: number[][] = [];
  for (let i = 0; i < textos.length; i += 100) {
    const lote = textos.slice(i, i + 100);
    let ok = false;
    let error = "";
    for (let intento = 0; intento < 3 && !ok; intento++) {
      const res = await fetch(`${BASE}/${MODELO_EMB}:batchEmbedContents`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({ requests: lote.map((t) => ({ model: `models/${MODELO_EMB}`, content: { parts: [{ text: t.slice(0, 8000) }] }, taskType: tarea, outputDimensionality: DIM_EMB })) }),
        signal: AbortSignal.timeout(60_000),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && Array.isArray(data.embeddings)) {
        out.push(...data.embeddings.map((e: { values: number[] }) => e.values));
        ok = true;
      } else {
        error = String(data?.error?.message ?? `HTTP ${res.status}`).slice(0, 200);
        if (![429, 500, 502, 503, 504].includes(res.status)) break;
        await esperar(2000 * (intento + 1));
      }
    }
    if (!ok) throw new Error(`Embeddings: ${error}`);
  }
  return out;
}

/** Formato que entiende pgvector: «[0.1,0.2,…]». */
export const vectorSql = (v: number[]) => `[${v.map((x) => (Number.isFinite(x) ? x.toFixed(6) : "0")).join(",")}]`;
