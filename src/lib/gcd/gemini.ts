import "server-only";
import { credencialIA, PROVEEDORES } from "@/lib/ia";

// Llamadas a Gemini para GCD Ganadería (la clave guardada en Configuración › Conexiones o GEMINI_API_KEY).

const BASE = "https://generativelanguage.googleapis.com/v1beta/models";
export const MODELO_GCD = process.env.GCD_GEMINI_MODEL || PROVEEDORES.gemini.modelo;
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

// Los comentarios que se responden traen insultos y temas de conflicto armado: con los filtros por defecto Gemini a veces
// devuelve la respuesta vacía. Solo se bloquea lo de riesgo alto.
const SEGURIDAD = ["HARM_CATEGORY_HARASSMENT", "HARM_CATEGORY_HATE_SPEECH", "HARM_CATEGORY_DANGEROUS_CONTENT", "HARM_CATEGORY_SEXUALLY_EXPLICIT"].map((category) => ({ category, threshold: "BLOCK_ONLY_HIGH" }));

export async function generarGemini(key: string, body: Record<string, unknown>, timeoutMs = 120_000, modelo = MODELO_GCD): Promise<Respuesta> {
  body = { safetySettings: SEGURIDAD, ...body };
  let ultimo = "";
  for (let intento = 0; intento < 3; intento++) {
    const res = await fetch(`${BASE}/${modelo}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      const r = data as Respuesta;
      const c = r.candidates?.[0];
      if (!c?.content?.parts?.length) console.warn("gcd gemini vacío", { finishReason: c?.finishReason, bloqueo: r.promptFeedback?.blockReason });
      return r;
    }
    ultimo = String(data?.error?.message ?? `HTTP ${res.status}`).slice(0, 300);
    // Reintenta solo cuando el servicio está saturado o caído un momento.
    if (![429, 500, 502, 503, 504].includes(res.status)) break;
    await new Promise((r) => setTimeout(r, 1500 * (intento + 1)));
  }
  throw new Error(`Gemini: ${ultimo}`);
}

export const textoDe = (r: Respuesta) => (r.candidates?.[0]?.content?.parts ?? []).filter((p) => !p.thought).map((p) => p.text ?? "").join("").trim();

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
        await new Promise((r) => setTimeout(r, 2000 * (intento + 1)));
      }
    }
    if (!ok) throw new Error(`Embeddings: ${error}`);
  }
  return out;
}

/** Formato que entiende pgvector: «[0.1,0.2,…]». */
export const vectorSql = (v: number[]) => `[${v.map((x) => (Number.isFinite(x) ? x.toFixed(6) : "0")).join(",")}]`;
