import Anthropic from "@anthropic-ai/sdk";
import type { BetaContentBlock, BetaMessageParam, BetaToolResultBlockParam, BetaToolUnion } from "@anthropic-ai/sdk/resources/beta/messages/messages";
import { adminDb } from "@/lib/cms/client";
import { usuarioGcd } from "@/lib/gcd/acceso";
import { red as redDe, type Citas, type Fuente, type Parte } from "@/lib/gcd/redes";
import { credencialIA } from "@/lib/ia";

// Chat de GCD Ganadería. Responde comentarios de redes sociales SOLO con lo que está en los datos cargados y en fuentes
// oficiales (búsqueda web limitada a dominios del Estado y del gremio). Cada afirmación queda citada.
export const maxDuration = 300;

const MODELO = "claude-opus-5-5";
const MAX_VUELTAS = 10;

// Fuentes oficiales permitidas para la búsqueda web (los subdominios quedan incluidos).
const DOMINIOS_OFICIALES = [
  "gov.co", "fedegan.org.co", "contextoganadero.com", "finagro.com.co", "banrep.gov.co", "agrosavia.co",
  "fao.org", "woah.org", "who.int", "un.org", "worldbank.org", "ideam.gov.co",
];

const SISTEMA = `Usted es el asistente de GCD Ganadería, de FEDEGÁN–FNG (Federación Colombiana de Ganaderos y Fondo Nacional del Ganado). El equipo le pega comentarios publicados en redes sociales (críticas, preguntas, mitos o desinformación sobre la ganadería colombiana) y usted redacta la respuesta que el equipo publicará.

Reglas de veracidad (no negociables)
- Toda cifra, fecha, norma, nombre o hecho que escriba debe salir de una fuente: de la herramienta buscar_datos (los documentos cargados por FEDEGÁN) o de la búsqueda web en fuentes oficiales. Si no lo encontró en una fuente, no lo escriba.
- Busque siempre primero en los datos cargados, con varias búsquedas y palabras distintas (sinónimos, términos técnicos, nombres de regiones, años). Use la búsqueda web cuando los datos cargados no alcancen o para confirmar con una fuente oficial (DANE, ICA, MinAgricultura, UPRA, Agronet, IDEAM, Banco de la República, etc.).
- No invente ni redondee de más. Si un dato tiene fecha o periodo, dígalo. Si dos fuentes no coinciden, use la más reciente u oficial y dígalo.
- Si no hay datos suficientes para responder con seguridad, dígalo en la respuesta al equipo con una frase corta («No tenemos datos cargados sobre…») en vez de suplir con conocimiento general.
- No haga afirmaciones médicas, legales ni sanitarias que no estén en las fuentes.

Cómo responder
- Escriba directamente el texto listo para publicar como respuesta al comentario: en español de Colombia, respetuoso, firme con los hechos y sin entrar en peleas. Nunca ataque a la persona; responda la idea.
- Corrija la desinformación con el dato concreto. Reconozca lo que el comentario tenga de cierto.
- No use encabezados ni saludo genérico ni firma. Sin emojis, salvo que el formato de la red lo pida.
- Respete estrictamente el formato y la extensión de la red indicada en cada mensaje.
- No escriba números de referencia, enlaces ni la palabra «fuente» dentro del texto: las citas se muestran aparte, automáticamente, a partir de lo que usted cite.
- Si el mensaje no es un comentario sino una pregunta del equipo (por ejemplo «¿qué datos tenemos de…?»), respóndala con la misma regla de veracidad.`;

const herramientaDatos: BetaToolUnion = {
  name: "buscar_datos",
  description:
    "Busca en los documentos que FEDEGÁN cargó (Excel, CSV, PDF, Word, bases exportadas). Devuelve los fragmentos más pertinentes con su documento, hoja y filas o página. Haga varias búsquedas con palabras distintas si la primera no basta. Busque con palabras clave concretas (por ejemplo: «inventario bovino Casanare 2024», «exportaciones carne toneladas», «deforestación ganadería»), no con frases largas.",
  input_schema: {
    type: "object",
    properties: { consulta: { type: "string", description: "Palabras clave de búsqueda, en español." } },
    required: ["consulta"],
    additionalProperties: false,
  },
  eager_input_streaming: true,
};

type Evento =
  | { t: "conv"; id: string; titulo: string }
  | { t: "estado"; texto: string }
  | { t: "delta"; texto: string }
  | { t: "reinicio" }
  | { t: "fin"; texto: string; citas: Citas }
  | { t: "error"; texto: string };

async function listaDocumentos() {
  const db = adminDb();
  if (!db) return "";
  const { data } = await db.from("gcd_documentos").select("nombre,descripcion,fragmentos,created_at").eq("estado", "listo").order("created_at", { ascending: false }).limit(200);
  if (!data?.length) return "Todavía no hay documentos cargados.";
  return data.map((d) => `- ${d.nombre}${d.descripcion ? ` — ${d.descripcion}` : ""} (${d.fragmentos} fragmentos)`).join("\n");
}

async function buscar(consulta: string): Promise<BetaToolResultBlockParam["content"]> {
  const db = adminDb();
  if (!db) return "La base de datos no está disponible.";
  const { data, error } = await db.rpc("gcd_buscar", { consulta, limite: 8 });
  if (error) return `Error al buscar: ${error.message}`;
  const filas = (data ?? []) as { id: number; documento_id: string; documento: string; titulo: string; contenido: string }[];
  if (!filas.length) return `Sin resultados para «${consulta}» en los datos cargados. Pruebe con otras palabras o sinónimos.`;
  return filas.map((f) => ({
    type: "search_result" as const,
    source: `gcd:${f.documento_id}#${f.id}`,
    title: f.titulo,
    content: [{ type: "text" as const, text: f.contenido }],
    citations: { enabled: true },
  }));
}

/** Del último turno del modelo saca el texto final (después de la última herramienta) y sus citas, numeradas. */
function armarRespuesta(bloques: BetaContentBlock[]): { texto: string; citas: Citas } {
  let desde = 0;
  bloques.forEach((b, i) => {
    if (b.type !== "text" && b.type !== "thinking" && b.type !== "redacted_thinking") desde = i + 1;
  });
  const fuentes: Fuente[] = [];
  const partes: Parte[] = [];
  const clave = new Map<string, number>();
  for (const b of bloques.slice(desde)) {
    if (b.type !== "text") continue;
    const refs: number[] = [];
    for (const c of b.citations ?? []) {
      let f: Omit<Fuente, "n"> | null = null;
      if (c.type === "search_result_location") f = { tipo: "dato", titulo: c.title ?? c.source, cita: c.cited_text, documento: c.source };
      else if (c.type === "web_search_result_location") f = { tipo: "web", titulo: c.title ?? c.url, cita: c.cited_text, url: c.url };
      if (!f) continue;
      const k = `${f.url ?? f.documento}|${f.cita}`;
      let n = clave.get(k);
      if (!n) {
        n = fuentes.length + 1;
        clave.set(k, n);
        fuentes.push({ n, ...f });
      }
      if (!refs.includes(n)) refs.push(n);
    }
    const ult = partes[partes.length - 1];
    if (ult && !ult.refs.length && !refs.length) ult.texto += b.text;
    else partes.push({ texto: b.text, refs });
  }
  // Los fragmentos citados de los datos llevan el nombre del documento en el título; se deja solo eso como «documento».
  for (const f of fuentes) if (f.tipo === "dato") f.documento = f.titulo.split(" · ")[0];
  const texto = partes.map((p) => p.texto).join("").trim();
  return { texto, citas: { fuentes, partes } };
}

export async function POST(req: Request) {
  const u = await usuarioGcd();
  if (!u) return new Response("Sin acceso", { status: 401 });
  const db = adminDb();
  if (!db) return new Response("Sin base de datos", { status: 500 });
  const body = (await req.json().catch(() => ({}))) as { conversacion?: string; texto?: string; red?: string };
  const texto = String(body.texto ?? "").trim().slice(0, 12000);
  if (!texto) return new Response("Mensaje vacío", { status: 400 });
  const red = redDe(body.red);
  const { key } = await credencialIA("claude");
  if (!key) return new Response("Falta la clave de Claude en Configuración › Conexiones.", { status: 503 });

  // Conversación: la del usuario o una nueva.
  let convId = body.conversacion ?? "";
  let titulo = "";
  if (convId) {
    const { data } = await db.from("gcd_conversaciones").select("id,titulo").eq("id", convId).eq("usuario", u.email).maybeSingle();
    if (!data) return new Response("Conversación no encontrada", { status: 404 });
    titulo = String(data.titulo);
  } else {
    titulo = texto.replace(/\s+/g, " ").slice(0, 60) + (texto.length > 60 ? "…" : "");
    const { data, error } = await db.from("gcd_conversaciones").insert({ usuario: u.email, titulo }).select("id").single();
    if (error || !data) return new Response("No se pudo crear la conversación", { status: 500 });
    convId = String(data.id);
  }
  const { data: previos } = await db.from("gcd_mensajes").select("rol,texto,red").eq("conversacion_id", convId).order("id", { ascending: false }).limit(20);
  await db.from("gcd_mensajes").insert({ conversacion_id: convId, rol: "usuario", texto, red: red.id });

  const historia: BetaMessageParam[] = (previos ?? []).reverse().map((m) => ({ role: m.rol === "asistente" ? "assistant" : "user", content: String(m.texto) }));
  while (historia.length && historia[0].role !== "user") historia.shift();
  const mensajes: BetaMessageParam[] = [
    ...historia,
    { role: "user", content: `Formato de respuesta: ${red.nombre}. ${red.guia}\n\n<comentario>\n${texto}\n</comentario>` },
  ];
  const documentos = await listaDocumentos();
  const client = new Anthropic({ apiKey: key, maxRetries: 1, timeout: 280_000 });

  const stream = new ReadableStream<Uint8Array>({
    async start(ctrl) {
      const enc = new TextEncoder();
      const enviar = (e: Evento) => ctrl.enqueue(enc.encode(JSON.stringify(e) + "\n"));
      enviar({ t: "conv", id: convId, titulo });
      try {
        let final: BetaContentBlock[] = [];
        for (let vuelta = 0; vuelta < MAX_VUELTAS; vuelta++) {
          const s = client.beta.messages.stream({
            model: MODELO,
            max_tokens: 16000,
            betas: ["server-side-fallback-2026-07-01"],
            fallbacks: "default",
            output_config: { effort: "medium" },
            system: [
              { type: "text", text: SISTEMA, cache_control: { type: "ephemeral" } },
              { type: "text", text: `Documentos cargados hoy:\n${documentos}` },
            ],
            tools: [
              herramientaDatos,
              { type: "web_search_20260209", name: "web_search", max_uses: 4, allowed_domains: DOMINIOS_OFICIALES, user_location: { type: "approximate", country: "CO", timezone: "America/Bogota" } },
            ],
            messages: mensajes,
          });
          s.on("streamEvent", (ev) => {
            if (ev.type !== "content_block_start") return;
            const b = ev.content_block;
            if (b.type === "tool_use" && b.name === "buscar_datos") enviar({ t: "estado", texto: "Buscando en los datos cargados…" });
            if (b.type === "server_tool_use") enviar({ t: "estado", texto: "Consultando fuentes oficiales…" });
          });
          s.on("text", (d) => enviar({ t: "delta", texto: d }));
          const msg = await s.finalMessage();
          if (msg.stop_reason === "refusal") throw new Error("El modelo no pudo responder este comentario. Reformúlelo o pruebe con otro.");
          mensajes.push({ role: "assistant", content: msg.content });
          if (msg.stop_reason === "pause_turn") {
            enviar({ t: "reinicio" });
            continue;
          }
          if (msg.stop_reason === "tool_use") {
            enviar({ t: "reinicio" });
            const resultados: BetaToolResultBlockParam[] = [];
            for (const b of msg.content) {
              if (b.type !== "tool_use") continue;
              const consulta = (b.input as { consulta?: unknown })?.consulta;
              if (b.name !== "buscar_datos" || typeof consulta !== "string" || !consulta.trim()) {
                resultados.push({ type: "tool_result", tool_use_id: b.id, content: "Entrada no válida: se esperaba { consulta: texto }.", is_error: true });
                continue;
              }
              resultados.push({ type: "tool_result", tool_use_id: b.id, content: await buscar(consulta.trim().slice(0, 300)) });
            }
            mensajes.push({ role: "user", content: resultados });
            continue;
          }
          final = msg.content;
          break;
        }
        const { texto: respuesta, citas } = armarRespuesta(final);
        if (!respuesta) throw new Error("No se obtuvo respuesta. Intente de nuevo.");
        await db.from("gcd_mensajes").insert({ conversacion_id: convId, rol: "asistente", texto: respuesta, red: red.id, citas });
        await db.from("gcd_conversaciones").update({ updated_at: new Date().toISOString() }).eq("id", convId);
        enviar({ t: "fin", texto: respuesta, citas });
      } catch (e) {
        const msg = e instanceof Anthropic.RateLimitError ? "Hay muchas consultas en este momento. Intente en un minuto." : e instanceof Anthropic.APIError ? `El servicio de IA respondió con un error (${e.status ?? "sin estado"}).` : e instanceof Error ? e.message : "Error inesperado.";
        enviar({ t: "error", texto: msg });
      } finally {
        ctrl.close();
      }
    },
  });
  return new Response(stream, { headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store", "X-Accel-Buffering": "no" } });
}
