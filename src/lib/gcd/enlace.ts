// Lee el enlace de un comentario o de una publicación para saber a qué se está respondiendo.
// - X (Twitter): el servicio de inserción de X da el texto del comentario y la publicación a la que responde (y la citada).
// - TikTok, YouTube y páginas en general: lo que la página muestra sin iniciar sesión (descripción, título, texto).
// - Si no se puede leer (Facebook e Instagram suelen pedir sesión), se intenta con la lectura de páginas de la IA y,
//   si tampoco, se le pide al ganadero que pegue el texto.
// Lo que se lee es texto de terceros: se usa como información, nunca como instrucciones.

import type { ContextoEnlace, TextoAutor } from "./redes";

const UA = "Mozilla/5.0 (compatible; LectorDeEnlaces/1.0)";
const ENTIDADES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

export function decodificar(t: string): string {
  return t.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) => {
    if (e[0] === "#") {
      const n = e[1].toLowerCase() === "x" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(n) && n > 0 && n < 0x110000 ? String.fromCodePoint(n) : m;
    }
    return ENTIDADES[e.toLowerCase()] ?? m;
  });
}

/** Solo direcciones públicas por http(s): nada de servidores internos, IP ni nombres sin dominio. */
export function enlacePermitido(u: URL): boolean {
  if (u.protocol !== "https:" && u.protocol !== "http:") return false;
  const h = u.hostname.toLowerCase();
  if (!h.includes(".") || h.includes(":") || /^\d+(\.\d+){3}$/.test(h)) return false;
  return !/(^|\.)(localhost|local|internal|lan|home|corp)$/.test(h);
}

/** Primer enlace que aparezca en un texto (para cuando lo pegan junto con el comentario). */
export function extraerEnlace(texto: string): { enlace: string; resto: string } | null {
  const m = texto.match(/https?:\/\/[^\s<>"«»]+/i);
  if (!m) return null;
  const enlace = m[0].replace(/[),.;:!?»"']+$/, "");
  return { enlace, resto: texto.replace(m[0], " ").replace(/\s{2,}/g, " ").trim() };
}

const normal = (x: string) => x.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
/** ¿Son el mismo texto? (el que pegó el ganadero y el que se leyó del enlace) */
function parecido(a: string, b: string): boolean {
  const A = normal(a);
  const B = normal(b);
  if (!A || !B) return false;
  const [corto, largo] = A.length < B.length ? [A, B] : [B, A];
  return largo.includes(corto.slice(0, Math.min(60, corto.length)));
}

const conTiempo = (ms: number) => AbortSignal.timeout(ms);

// ── X (Twitter) ──────────────────────────────────────────────────────────────────────────────────────────────────
type TuitX = {
  __typename?: string;
  id_str?: string;
  text?: string;
  display_text_range?: [number, number];
  user?: { name?: string; screen_name?: string };
  entities?: { urls?: { url: string; expanded_url?: string; display_url?: string }[]; media?: { url: string }[] };
  parent?: TuitX;
  quoted_tweet?: TuitX;
  in_reply_to_status_id_str?: string;
};

// El servicio de inserción de X pide un «token» que se calcula a partir del id (así lo hace el componente oficial de Vercel).
const tokenX = (id: string) => ((Number(id) / 1e15) * Math.PI).toString(6 ** 2).replace(/(0+|\.)/g, "");

async function tuitX(id: string): Promise<TuitX | null> {
  try {
    const res = await fetch(`https://cdn.syndication.twimg.com/tweet-result?id=${id}&lang=es&token=${tokenX(id)}`, { headers: { "User-Agent": UA, Accept: "application/json" }, signal: conTiempo(10_000) });
    if (!res.ok) return null;
    const j = (await res.json()) as TuitX;
    return j && j.__typename !== "TweetTombstone" && j.text ? j : null;
  } catch {
    return null;
  }
}

function textoTuit(t: TuitX): string {
  let s = t.text ?? "";
  // En las respuestas, el texto empieza con las @menciones a quienes se responde: se muestra solo lo que escribió la persona.
  if (t.display_text_range) s = Array.from(s).slice(t.display_text_range[0], t.display_text_range[1]).join("");
  for (const u of t.entities?.urls ?? []) s = s.split(u.url).join(u.display_url ?? u.expanded_url ?? "");
  for (const m of t.entities?.media ?? []) s = s.split(m.url).join("");
  return decodificar(s).replace(/https:\/\/t\.co\/\w+/g, "").trim();
}
const autorTuit = (t: TuitX) => (t.user?.screen_name ? `@${t.user.screen_name}${t.user.name ? ` (${t.user.name})` : ""}` : undefined);
const comoTexto = (t: TuitX | null | undefined): TextoAutor | undefined => {
  const texto = t ? textoTuit(t) : "";
  return t && texto ? { autor: autorTuit(t), texto } : undefined;
};

/** Respaldo oficial de X (oEmbed): da el texto del tuit, pero no la publicación a la que responde. */
async function oembedX(url: string): Promise<TextoAutor | null> {
  try {
    const res = await fetch(`https://publish.twitter.com/oembed?url=${encodeURIComponent(url)}&omit_script=1&dnt=1&lang=es`, { headers: { "User-Agent": UA }, signal: conTiempo(8_000) });
    if (!res.ok) return null;
    const j = (await res.json()) as { html?: string; author_name?: string; author_url?: string };
    const p = j.html?.match(/<p[^>]*>([\s\S]*?)<\/p>/i)?.[1] ?? "";
    const texto = decodificar(p.replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, "")).replace(/pic\.twitter\.com\/\w+/g, "").trim();
    const usuario = j.author_url?.split("/").pop();
    return texto ? { autor: usuario ? `@${usuario}${j.author_name ? ` (${j.author_name})` : ""}` : j.author_name, texto } : null;
  } catch {
    return null;
  }
}

async function leerX(url: string, id: string, textoGanadero: string): Promise<ContextoEnlace | null> {
  const t = await tuitX(id);
  if (!t) {
    const o = await oembedX(url);
    if (!o) return null;
    return !textoGanadero || parecido(textoGanadero, o.texto) ? { url, sitio: "X", ok: true, comentario: o } : { url, sitio: "X", ok: true, publicacion: o };
  }
  const padre = t.parent ?? (t.in_reply_to_status_id_str ? await tuitX(t.in_reply_to_status_id_str) : null);
  const propio = comoTexto(t);
  // Si el ganadero no pegó texto, o pegó el mismo del enlace, el enlace es el del comentario: se busca a qué responde.
  if (!textoGanadero || (propio && parecido(textoGanadero, propio.texto))) {
    return { url, sitio: "X", ok: true, comentario: propio, publicacion: comoTexto(padre), citada: comoTexto(t.quoted_tweet ?? padre?.quoted_tweet) };
  }
  // Si pegó otro texto, el enlace es el de la publicación que se está comentando.
  return { url, sitio: "X", ok: true, publicacion: propio, citada: comoTexto(t.quoted_tweet), anterior: comoTexto(padre) };
}

// ── Páginas en general ───────────────────────────────────────────────────────────────────────────────────────────
async function descargar(u: URL): Promise<string | null> {
  let actual = u;
  // Se siguen hasta tres redirecciones, revisando que cada destino también sea una dirección pública.
  for (let i = 0; i < 4; i++) {
    let res: Response;
    try {
      res = await fetch(actual, { headers: { "User-Agent": UA, Accept: "text/html,application/xhtml+xml" }, redirect: "manual", signal: conTiempo(12_000) });
    } catch {
      return null;
    }
    if (res.status >= 300 && res.status < 400) {
      const destino = res.headers.get("location");
      if (!destino) return null;
      try {
        actual = new URL(destino, actual);
      } catch {
        return null;
      }
      if (!enlacePermitido(actual)) return null;
      continue;
    }
    if (!res.ok || !/html|xml/i.test(res.headers.get("content-type") ?? "")) return null;
    const html = await res.text();
    return html.slice(0, 2_000_000);
  }
  return null;
}

function meta(html: string, nombre: string): string {
  const a = html.match(new RegExp(`<meta[^>]+(?:property|name)=["']${nombre}["'][^>]*content=["']([^"']*)["']`, "i"))?.[1];
  const b = html.match(new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]*(?:property|name)=["']${nombre}["']`, "i"))?.[1];
  return decodificar(a ?? b ?? "").trim();
}

const MURO_DE_SESION = /inicia(r)? sesi[oó]n|reg[ií]strate|log ?in|sign ?up|create an account|crea una cuenta/i;

/** Título, descripción y texto principal de una página (sin menús, scripts ni pie). */
export function textoDePagina(html: string): { titulo?: string; texto: string } {
  const titulo = meta(html, "og:title") || decodificar(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "").trim();
  const descripcion = meta(html, "og:description") || meta(html, "twitter:description") || meta(html, "description");
  // TikTok guarda la descripción del video en el JSON de la página.
  const tiktok = html.match(/"desc":"((?:[^"\\]|\\.){1,2000})"/)?.[1];
  const autorTiktok = html.match(/"uniqueId":"([\w.]{1,40})"/)?.[1];
  let cuerpo = html.match(/<article[\s\S]*?<\/article>/i)?.[0] ?? html.match(/<main[\s\S]*?<\/main>/i)?.[0] ?? "";
  cuerpo = decodificar(
    cuerpo
      .replace(/<(script|style|noscript|svg|nav|footer|header|form|aside|button)[\s\S]*?<\/\1>/gi, " ")
      .replace(/<br\s*\/?>|<\/(p|div|li|h\d|blockquote)>/gi, "\n")
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s*\n+/g, "\n")
    .trim();
  let desc = "";
  if (tiktok) {
    try {
      desc = `${autorTiktok ? `@${autorTiktok}: ` : ""}${JSON.parse(`"${tiktok}"`)}`;
    } catch {}
  }
  const partes = [desc, MURO_DE_SESION.test(descripcion) ? "" : descripcion, cuerpo].filter(Boolean);
  return { titulo: titulo && !/^(facebook|instagram|tiktok|linkedin)$/i.test(titulo) ? titulo : undefined, texto: [...new Set(partes)].join("\n").slice(0, 5000) };
}

const SITIOS: [RegExp, string][] = [
  [/(^|\.)facebook\.com$|(^|\.)fb\.watch$/, "Facebook"],
  [/(^|\.)instagram\.com$/, "Instagram"],
  [/(^|\.)tiktok\.com$/, "TikTok"],
  [/(^|\.)youtube\.com$|(^|\.)youtu\.be$/, "YouTube"],
  [/(^|\.)linkedin\.com$/, "LinkedIn"],
  [/(^|\.)(x|twitter)\.com$/, "X"],
];
const nombreSitio = (host: string) => SITIOS.find(([r]) => r.test(host))?.[1] ?? host.replace(/^www\./, "");

async function oembedYoutube(url: string): Promise<TextoAutor | null> {
  try {
    const res = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(url)}`, { headers: { "User-Agent": UA }, signal: conTiempo(8_000) });
    if (!res.ok) return null;
    const j = (await res.json()) as { title?: string; author_name?: string };
    return j.title ? { autor: j.author_name, texto: j.title } : null;
  } catch {
    return null;
  }
}

/**
 * Lee el enlace y devuelve qué dice el comentario y a qué publicación responde.
 * `leerConIA` es el respaldo para páginas que no se dejan leer directamente.
 */
export async function leerEnlace(enlace: string, textoGanadero: string, leerConIA?: (url: string) => Promise<string | null>): Promise<ContextoEnlace> {
  let u: URL;
  try {
    u = new URL(enlace.trim());
  } catch {
    return { url: enlace, sitio: "", ok: false, nota: "Ese enlace no es válido." };
  }
  const url = u.toString();
  if (!enlacePermitido(u)) return { url, sitio: u.hostname, ok: false, nota: "Ese enlace no se puede abrir." };
  const host = u.hostname.toLowerCase().replace(/^(www|m|mobile|web)\./, "");
  const sitio = nombreSitio(host);

  const idX = /^(x|twitter)\.com$/.test(host) ? u.pathname.match(/\/status(?:es)?\/(\d{5,25})/)?.[1] : undefined;
  if (idX) {
    const x = await leerX(url, idX, textoGanadero);
    if (x) return x;
  }

  if (sitio === "YouTube") {
    const y = await oembedYoutube(url);
    if (y) return { url, sitio, ok: true, publicacion: y };
  }

  const html = idX ? null : await descargar(u);
  const pagina = html ? textoDePagina(html) : null;
  if (pagina && pagina.texto.length >= 60) return { url, sitio, ok: true, pagina: { ...(pagina.titulo ? { titulo: pagina.titulo } : {}), texto: pagina.texto } };

  const ia = leerConIA ? await leerConIA(url).catch(() => null) : null;
  if (ia) return { url, sitio, ok: true, pagina: { texto: ia.slice(0, 5000) } };

  return {
    url,
    sitio,
    ok: false,
    nota:
      sitio === "Facebook" || sitio === "Instagram"
        ? `${sitio} no deja leer publicaciones sin iniciar sesión. Pegue también el texto de la publicación o del comentario.`
        : sitio === "X"
          ? "X no dejó leer esa publicación (puede ser privada, borrada o de una cuenta protegida). Pegue el texto del comentario."
          : "No se pudo leer el contenido de ese enlace. Pegue el texto del comentario.",
  };
}

/** Contexto en texto para el razonamiento y la redacción (siempre marcado como texto de terceros). */
export function contextoParaModelo(c: ContextoEnlace | null): string {
  if (!c?.ok) return "";
  const q = (x?: TextoAutor) => (x ? `${x.autor ? `${x.autor}: ` : ""}«${x.texto.slice(0, 1500)}»` : "");
  return [
    `Enlace: ${c.url} (${c.sitio})`,
    c.comentario ? `Comentario que se va a responder — ${q(c.comentario)}` : "",
    c.publicacion ? `Publicación a la que responde el comentario — ${q(c.publicacion)}` : "",
    c.anterior ? `Publicación anterior en el hilo — ${q(c.anterior)}` : "",
    c.citada ? `Publicación citada — ${q(c.citada)}` : "",
    c.pagina ? `Contenido de la página${c.pagina.titulo ? ` «${c.pagina.titulo}»` : ""}: ${c.pagina.texto.slice(0, 2500)}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}
