"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { signOut } from "next-auth/react";
import { ArrowLeft, Check, Copy, ExternalLink, FileSpreadsheet, FileText, KeyRound, LogOut, Plus, Search, SendHorizontal, Sigma, Trash2, UsersRound, Lightbulb, Link2, X } from "lucide-react";
import { borrarConversacion, listarConversaciones, mensajesDe, type Conversacion, type Mensaje } from "@/lib/gcd/chat-actions";
import { REDES, red as redDe, type ContextoEnlace, type Fuente, type Parte, type RedId } from "@/lib/gcd/redes";

type Burbuja = Mensaje & { pendiente?: boolean; estado?: string; error?: string };

const hora = (iso: string) => new Date(iso).toLocaleTimeString("es-CO", { hour: "numeric", minute: "2-digit" });
const fecha = (iso: string) => {
  const d = new Date(iso);
  const hoy = new Date();
  return d.toDateString() === hoy.toDateString() ? hora(iso) : d.toLocaleDateString("es-CO", { day: "numeric", month: "short" });
};

function Fuentes({ fuentes, abierta, onAbrir }: { fuentes: Fuente[]; abierta: number | null; onAbrir: (n: number | null) => void }) {
  if (!fuentes.length) return <p className="mt-2 border-t border-black/5 pt-2 text-[0.72rem] text-[#a2271c]">Sin citas: revise la respuesta antes de publicarla.</p>;
  return (
    <div className="mt-2 border-t border-black/5 pt-2">
      <p className="mb-1 text-[0.68rem] font-bold uppercase tracking-[0.1em] text-[#5d6e65]">Fuentes</p>
      <ol className="flex flex-col gap-1">
        {fuentes.map((f) => (
          <li key={f.n}>
            <button type="button" onClick={() => onAbrir(abierta === f.n ? null : f.n)} className={`flex w-full items-start gap-2 rounded-lg px-2 py-1.5 text-left text-[0.78rem] transition ${abierta === f.n ? "bg-[#e7f6ec]" : "hover:bg-black/[0.03]"}`}>
              <span className="mt-px flex h-4 min-w-4 items-center justify-center rounded-full bg-[#128c4a] px-1 text-[0.62rem] font-bold text-white">{f.n}</span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1 font-semibold text-[#17251e]">
                  {f.tipo === "equipo" ? <UsersRound size={12} className="shrink-0 text-[#7a3fb0]" /> : f.tipo === "web" ? <ExternalLink size={12} className="shrink-0 text-[#1a73e8]" /> : f.tipo === "tabla" ? <Sigma size={12} className="shrink-0 text-[#b26b00]" /> : /hoja|filas/.test(f.titulo) ? <FileSpreadsheet size={12} className="shrink-0 text-[#128c4a]" /> : <FileText size={12} className="shrink-0 text-[#128c4a]" />}
                  <span className="truncate">{f.titulo}</span>
                </span>
                {abierta === f.n && (
                  <span className="mt-1 block">
                    <span className="block max-h-48 overflow-y-auto whitespace-pre-wrap border-l-2 border-[#128c4a] pl-2 text-[0.74rem] italic text-[#3b4a42]">{f.tipo === "tabla" ? "Cálculo exacto sobre la tabla — " : ""}«{f.cita}»</span>
                    {f.documento && f.tipo !== "web" && <span className="mt-1 block text-[0.7rem] text-[#667781]">Documento: {f.documento}</span>}
                    {f.url && <a href={f.url} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex items-center gap-1 break-all text-[#1a73e8] underline">{f.url}</a>}
                  </span>
                )}
              </span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Una respuesta lista para publicar: texto con sus citas, lo que hay que revisar, fuentes, largo y botón para copiar. */
function VistaRespuesta({ texto, fuentes, partes, avisos, red, titulo, numero }: { texto: string; fuentes: Fuente[]; partes: Parte[]; avisos?: string[]; red: string | null; titulo?: string; numero?: number }) {
  const [abierta, setAbierta] = useState<number | null>(null);
  const [copiado, setCopiado] = useState(false);
  const r = redDe(red);
  const pasa = r.limite !== null && texto.length > r.limite;
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 1500);
    } catch {}
  };
  return (
    <div>
      {titulo && (
        <p className="mb-1 flex items-center gap-2 text-[0.7rem] font-bold uppercase tracking-[0.1em] text-[#128c4a]">
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#128c4a] text-[0.68rem] text-white">{numero}</span>
          {titulo}
        </p>
      )}
      <p className="whitespace-pre-wrap">
        {partes.length
          ? partes.map((p, i) => (
              <span key={i}>
                {p.texto}
                {p.refs.map((n) => (
                  <button key={n} type="button" onClick={() => setAbierta(abierta === n ? null : n)} className="mx-px align-super text-[0.62rem] font-bold text-[#128c4a] hover:underline" aria-label={`Ver fuente ${n}`}>[{n}]</button>
                ))}
              </span>
            ))
          : texto}
      </p>
      {avisos?.length ? (
        <div className="mt-2 rounded-lg bg-[#fff4e0] px-2.5 py-1.5 text-[0.74rem] text-[#7a4a00]">
          <p className="font-bold">Revise antes de publicar</p>
          <ul className="mt-0.5 list-disc pl-4">
            {avisos.map((a, i) => <li key={i}>{a}</li>)}
          </ul>
        </div>
      ) : null}
      <Fuentes fuentes={fuentes} abierta={abierta} onAbrir={setAbierta} />
      <div className="mt-1.5 flex items-center justify-end gap-3 text-[0.68rem] text-[#667781]">
        <span className="rounded-full bg-[#f0f2f5] px-2 py-0.5 font-semibold">{r.corto}</span>
        <span className={pasa ? "font-bold text-[#a2271c]" : ""}>{texto.length}{r.limite ? `/${r.limite}` : ""} car.</span>
        <button type="button" onClick={copiar} className="inline-flex items-center gap-1 rounded-full bg-[#e7f6ec] px-2.5 py-1 font-semibold text-[#128c4a] hover:bg-[#d4f0dd]">
          {copiado ? <Check size={13} /> : <Copy size={13} />} {copiado ? "Copiada" : "Copiar"}
        </button>
      </div>
    </div>
  );
}

const sitioDe = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};

/** Lo que se leyó del enlace: a qué publicación responde el comentario (o por qué no se pudo leer). */
function ContextoVista({ c }: { c: ContextoEnlace }) {
  const [abierto, setAbierto] = useState(false);
  if (!c.ok) return <p className="mt-2 rounded-lg bg-[#fff4e0] px-2.5 py-1.5 text-[0.76rem] text-[#7a4a00]">No se pudo leer el enlace. {c.nota}</p>;
  const bloques = [
    c.publicacion && { etiqueta: c.comentario ? "Responde a" : "Publicación", ...c.publicacion },
    c.anterior && { etiqueta: "Antes en el hilo", ...c.anterior },
    c.citada && { etiqueta: "Cita a", ...c.citada },
    !c.publicacion && c.pagina && { etiqueta: c.pagina.titulo ?? "Página", texto: c.pagina.texto },
  ].filter(Boolean) as { etiqueta: string; autor?: string; texto: string }[];
  if (!bloques.length) return null;
  const largo = bloques.some((b) => b.texto.length > 220);
  return (
    <div className="mt-2 flex flex-col gap-1.5">
      {bloques.map((b, i) => (
        <div key={i} className="rounded-lg border-l-[3px] border-[#128c4a] bg-white/70 px-2.5 py-1.5 text-[0.8rem] text-[#3b4a42]">
          <p className="text-[0.7rem] font-bold text-[#128c4a]">{b.etiqueta}{b.autor ? ` ${b.autor}` : ""}</p>
          <p className="whitespace-pre-wrap">{abierto || b.texto.length <= 220 ? b.texto : `${b.texto.slice(0, 220)}…`}</p>
        </div>
      ))}
      {largo && <button type="button" onClick={() => setAbierto(!abierto)} className="self-start text-[0.72rem] font-semibold text-[#128c4a] hover:underline">{abierto ? "Ver menos" : "Ver todo"}</button>}
    </div>
  );
}

function BurbujaAsistente({ m }: { m: Burbuja }) {
  const ops = m.citas?.opciones;
  return (
    <div className="flex justify-start">
      <div className="relative w-full max-w-[min(44rem,94%)] rounded-2xl rounded-tl-sm bg-white px-3.5 pb-2 pt-2.5 text-[0.95rem] leading-relaxed text-[#111b21] shadow-[0_1px_0.5px_rgba(11,20,26,0.13)]">
        {m.error ? (
          <p className="text-[#a2271c]">{m.error}</p>
        ) : m.pendiente ? (
          <p className="flex items-center gap-2 text-[#5d6e65]">
            <span className="gcd-puntos" aria-hidden><i /><i /><i /></span>
            {m.estado ?? "Razonando sobre el comentario…"}
          </p>
        ) : (
          <>
            {ops?.length ? (
              <div className="flex flex-col gap-3">
                <p className="text-[0.8rem] text-[#54656f]">{ops.length} respuestas posibles. Elija la que mejor le suene, revísela y cópiela.</p>
                {ops.map((o, i) => (
                  <div key={i} className="rounded-xl border border-black/[0.08] bg-[#fbfcfb] px-3 py-2.5">
                    <VistaRespuesta numero={i + 1} titulo={o.enfoque} texto={o.texto} fuentes={o.fuentes} partes={o.partes} avisos={o.avisos} red={m.red} />
                  </div>
                ))}
              </div>
            ) : (
              <VistaRespuesta texto={m.texto} fuentes={m.citas?.fuentes ?? []} partes={m.citas?.partes ?? []} avisos={m.citas?.avisos} red={m.red} />
            )}
            {m.citas?.analisis && (
              <details className="mt-2 rounded-lg bg-[#f3f6f4] px-2.5 py-1.5 text-[0.78rem] text-[#3b4a42]">
                <summary className="cursor-pointer select-none font-semibold text-[#128c4a]">Cómo lo razonó</summary>
                <p className="mt-1 whitespace-pre-wrap">{m.citas.analisis}</p>
              </details>
            )}
            <p className="mt-1.5 text-right text-[0.66rem] text-[#8696a0]">{m.citas?.modelo ? `${m.citas.modelo} · ` : ""}{hora(m.created_at)}</p>
          </>
        )}
      </div>
    </div>
  );
}

export function ChatGcd({ usuario, iniciales }: { usuario: { email: string; nombre: string }; iniciales: Conversacion[] }) {
  const [convs, setConvs] = useState(iniciales);
  const [actual, setActual] = useState<string | null>(null);
  const [msgs, setMsgs] = useState<Burbuja[]>([]);
  const [texto, setTexto] = useState("");
  const [aclara, setAclara] = useState("");
  const [verAclara, setVerAclara] = useState(false);
  const [enlace, setEnlace] = useState("");
  const [verEnlace, setVerEnlace] = useState(false);
  const [red, setRed] = useState<RedId>("whatsapp");
  const [enviando, setEnviando] = useState(false);
  const [filtro, setFiltro] = useState("");
  const [movilChat, setMovilChat] = useState(false);
  const fin = useRef<HTMLDivElement>(null);
  const area = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    try {
      const g = localStorage.getItem("gcd:red");
      if (g && REDES.some((r) => r.id === g)) queueMicrotask(() => setRed(g as RedId));
    } catch {}
  }, []);
  useEffect(() => {
    try { localStorage.setItem("gcd:red", red); } catch {}
  }, [red]);
  useEffect(() => {
    fin.current?.scrollIntoView({ block: "end" });
  }, [msgs]);

  const abrir = async (id: string | null) => {
    setActual(id);
    setMovilChat(true);
    setMsgs(id ? await mensajesDe(id) : []);
    setTimeout(() => area.current?.focus(), 50);
  };

  const quitar = async (id: string) => {
    if (!confirm("¿Borrar esta conversación? No se puede deshacer.")) return;
    await borrarConversacion(id);
    setConvs((c) => c.filter((x) => x.id !== id));
    if (actual === id) { setActual(null); setMsgs([]); }
  };

  const enviar = async () => {
    let t = texto.trim();
    let en = enlace.trim();
    // Si pegaron el enlace junto con el comentario, se separa.
    if (!en) {
      const m = t.match(/https?:\/\/[^\s<>"«»]+/i);
      if (m) {
        en = m[0].replace(/[),.;:!?»"']+$/, "");
        t = t.replace(m[0], " ").replace(/\s{2,}/g, " ").trim();
      }
    }
    if ((!t && !en) || enviando) return;
    setEnviando(true);
    const ac = aclara.trim();
    setTexto("");
    setAclara("");
    setVerAclara(false);
    setEnlace("");
    setVerEnlace(false);
    const ahora = new Date().toISOString();
    const idTmp = -Date.now();
    setMsgs((m) => [...m, { id: idTmp, rol: "usuario", texto: t, red, citas: null, aclaraciones: ac || null, enlace: en || null, contexto: null, created_at: ahora }, { id: idTmp - 1, rol: "asistente", texto: "", red, citas: null, created_at: ahora, pendiente: true }]);
    const tocar = (f: (b: Burbuja) => Burbuja) => setMsgs((m) => m.map((b) => (b.id === idTmp - 1 ? f(b) : b)));
    try {
      const res = await fetch("/api/gcd/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ conversacion: actual, texto: t, red, aclaraciones: ac, enlace: en }) });
      if (!res.ok || !res.body) throw new Error((await res.text().catch(() => "")) || "No se pudo enviar.");
      const lector = res.body.getReader();
      const dec = new TextDecoder();
      let buf = "";
      for (;;) {
        const { value, done } = await lector.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        const lineas = buf.split("\n");
        buf = lineas.pop() ?? "";
        for (const l of lineas) {
          if (!l.trim()) continue;
          const e = JSON.parse(l);
          if (e.t === "conv") {
            setActual(e.id);
            setConvs((c) => [{ id: e.id, titulo: e.titulo, updated_at: new Date().toISOString() }, ...c.filter((x) => x.id !== e.id)]);
          } else if (e.t === "estado") tocar((b) => ({ ...b, estado: e.texto }));
          else if (e.t === "enlace") setMsgs((ms) => ms.map((b) => (b.id === idTmp ? { ...b, texto: e.texto, contexto: e.contexto } : b)));
          else if (e.t === "fin") tocar((b) => ({ ...b, texto: e.texto, citas: e.citas, pendiente: false, created_at: new Date().toISOString() }));
          else if (e.t === "error") tocar((b) => ({ ...b, pendiente: false, error: e.texto }));
        }
      }
      tocar((b) => (b.pendiente ? { ...b, pendiente: false, error: b.texto ? undefined : "La respuesta se interrumpió. Intente de nuevo." } : b));
    } catch (e) {
      tocar((b) => ({ ...b, pendiente: false, error: e instanceof Error ? e.message : "No se pudo enviar." }));
    } finally {
      setEnviando(false);
      listarConversaciones().then(setConvs).catch(() => {});
    }
  };

  const visibles = convs.filter((c) => c.titulo.toLowerCase().includes(filtro.toLowerCase()));
  const tituloActual = convs.find((c) => c.id === actual)?.titulo ?? "Nueva conversación";
  const rActual = redDe(red);

  return (
    <div className="gcd flex h-dvh overflow-hidden bg-[#0b3d2c] text-[#111b21]">
      {/* Lista de conversaciones */}
      <aside className={`${movilChat ? "hidden md:flex" : "flex"} w-full flex-col border-r border-black/10 bg-white md:w-[22rem] md:min-w-[22rem]`}>
        <header className="flex items-center gap-3 bg-[#f0f2f5] px-4 py-3">
          <Image src="/brand/fedegan-icon-round.png" alt="" width={40} height={40} unoptimized className="rounded-full" />
          <div className="min-w-0 flex-1">
            <p className="truncate font-bold text-[#0b3d2c]">GCD Ganadería</p>
            <p className="truncate text-xs text-[#667781]">{usuario.nombre}</p>
          </div>
          <button type="button" onClick={() => abrir(null)} title="Nueva conversación" aria-label="Nueva conversación" className="rounded-full p-2 text-[#54656f] hover:bg-black/5"><Plus size={20} /></button>
          <a href="/gcd?clave=1" title="Cambiar contraseña" aria-label="Cambiar contraseña" className="rounded-full p-2 text-[#54656f] hover:bg-black/5"><KeyRound size={19} /></a>
          <button type="button" onClick={() => signOut({ callbackUrl: "/gcd" })} title="Salir" aria-label="Salir" className="rounded-full p-2 text-[#54656f] hover:bg-black/5"><LogOut size={19} /></button>
        </header>
        <div className="px-3 py-2">
          <label className="flex items-center gap-2 rounded-lg bg-[#f0f2f5] px-3 py-2">
            <Search size={16} className="text-[#667781]" />
            <input value={filtro} onChange={(e) => setFiltro(e.target.value)} placeholder="Buscar conversación" className="w-full bg-transparent text-sm outline-none" />
          </label>
        </div>
        <ul className="flex-1 overflow-y-auto">
          {visibles.length === 0 && <li className="px-6 py-10 text-center text-sm text-[#667781]">Aún no hay conversaciones. Pegue un comentario para empezar.</li>}
          {visibles.map((c) => (
            <li key={c.id} className={`group flex items-center border-b border-black/5 ${actual === c.id ? "bg-[#f0f2f5]" : "hover:bg-[#f5f6f6]"}`}>
              <button type="button" onClick={() => abrir(c.id)} className="flex min-w-0 flex-1 items-center gap-3 px-4 py-3 text-left">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#dff3e6] text-sm font-bold text-[#128c4a]">{c.titulo.slice(0, 1).toUpperCase()}</span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className="truncate font-semibold">{c.titulo}</span>
                    <span className="shrink-0 text-[0.7rem] text-[#667781]">{fecha(c.updated_at)}</span>
                  </span>
                </span>
              </button>
              <button type="button" onClick={() => quitar(c.id)} aria-label="Borrar conversación" className="mr-2 rounded-full p-2 text-[#8696a0] opacity-0 transition hover:bg-black/5 hover:text-[#a2271c] focus:opacity-100 group-hover:opacity-100"><Trash2 size={16} /></button>
            </li>
          ))}
        </ul>
      </aside>

      {/* Conversación */}
      <section className={`${movilChat ? "flex" : "hidden md:flex"} min-w-0 flex-1 flex-col bg-[#efeae2]`}>
        <header className="flex items-center gap-3 bg-[#f0f2f5] px-3 py-2.5 sm:px-4">
          <button type="button" onClick={() => setMovilChat(false)} className="rounded-full p-2 text-[#54656f] hover:bg-black/5 md:hidden" aria-label="Volver"><ArrowLeft size={20} /></button>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#128c4a] text-sm font-bold text-white">IA</span>
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold">{tituloActual}</p>
            <p className="truncate text-xs text-[#667781]">Razona cada comentario y le propone tres respuestas con cifras verificadas</p>
          </div>
        </header>

        <div className="gcd-fondo flex-1 overflow-y-auto px-3 py-4 sm:px-[6%]">
          <div className="mx-auto flex max-w-4xl flex-col gap-2">
            {msgs.length === 0 && (
              <div className="mx-auto mt-8 max-w-md rounded-xl bg-[#fff8c4] px-4 py-3 text-center text-[0.82rem] leading-relaxed text-[#54656f] shadow-sm">
                Pegue aquí el comentario que quiere responder o su enlace (botón azul), elija la red donde va a publicar y envíe. Recibirá tres respuestas posibles, con cifras de los datos cargados y de fuentes oficiales, cada una con sus citas.
              </div>
            )}
            {msgs.map((m) =>
              m.rol === "usuario" ? (
                <div key={m.id} className="flex justify-end">
                  <div className="max-w-[min(38rem,85%)] rounded-2xl rounded-tr-sm bg-[#d9fdd3] px-3.5 pb-1.5 pt-2.5 text-[0.95rem] leading-relaxed shadow-[0_1px_0.5px_rgba(11,20,26,0.13)]">
                    {m.enlace && (
                      <a href={m.enlace} target="_blank" rel="noopener noreferrer" className="mb-1 flex items-center gap-1.5 truncate text-[0.78rem] font-semibold text-[#1a73e8] hover:underline">
                        <Link2 size={13} className="shrink-0" />
                        {sitioDe(m.enlace)}
                      </a>
                    )}
                    {m.texto ? <p className="whitespace-pre-wrap">{m.texto}</p> : <p className="italic text-[#667781]">Leyendo el comentario del enlace…</p>}
                    {m.contexto && <ContextoVista c={m.contexto} />}
                    {m.aclaraciones && (
                      <p className="mt-2 whitespace-pre-wrap rounded-lg bg-white/60 px-2.5 py-1.5 text-[0.8rem] text-[#3b4a42]"><span className="font-bold text-[#7a3fb0]">Aclaraciones del equipo: </span>{m.aclaraciones}</p>
                    )}
                    <p className="mt-1 text-right text-[0.68rem] text-[#667781]">Responder en {redDe(m.red).corto} · {hora(m.created_at)}</p>
                  </div>
                </div>
              ) : (
                <BurbujaAsistente key={m.id} m={m} />
              ),
            )}
            <div ref={fin} />
          </div>
        </div>

        <footer className="bg-[#f0f2f5] px-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-2 sm:px-4">
          <div className="mx-auto max-w-4xl">
            <div className="mb-2 flex gap-1.5 overflow-x-auto pb-1" role="radiogroup" aria-label="Red social de la respuesta">
              {REDES.map((r) => (
                <button key={r.id} type="button" role="radio" aria-checked={red === r.id} onClick={() => setRed(r.id)} className={`shrink-0 rounded-full border px-3 py-1 text-[0.78rem] font-semibold transition ${red === r.id ? "border-[#128c4a] bg-[#128c4a] text-white" : "border-[#d1d7db] bg-white text-[#54656f] hover:border-[#128c4a]"}`}>
                  {r.corto}{r.limite ? ` · ${r.limite}` : ""}
                </button>
              ))}
            </div>
            {verEnlace && (
              <div className="mb-2 rounded-xl border border-[#c6dafc] bg-[#f4f8ff] p-2.5">
                <div className="mb-1 flex items-center justify-between">
                  <p className="text-[0.75rem] font-bold text-[#1a73e8]">Enlace del comentario o de la publicación (para saber a qué se responde)</p>
                  <button type="button" onClick={() => { setVerEnlace(false); setEnlace(""); }} aria-label="Quitar enlace" className="rounded-full p-1 text-[#1a73e8] hover:bg-black/5"><X size={14} /></button>
                </div>
                <input type="url" inputMode="url" value={enlace} onChange={(e) => setEnlace(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); void enviar(); } }} placeholder="https://x.com/usuario/status/… (también TikTok, YouTube, Facebook, Instagram o una noticia)" className="w-full rounded-lg border-0 bg-white px-3 py-2 text-[0.88rem] outline-none" />
                <p className="mt-1 text-[0.7rem] text-[#54656f]">Con el enlace del comentario basta: se lee el comentario y la publicación a la que responde. En Facebook e Instagram pegue también el texto.</p>
              </div>
            )}
            {verAclara && (
              <div className="mb-2 rounded-xl border border-[#d9c7ec] bg-[#faf6fe] p-2.5">
                <div className="mb-1 flex items-center justify-between">
                  <p className="text-[0.75rem] font-bold text-[#7a3fb0]">Aclaraciones del equipo (hechos que usted confirma; se usan y se citan)</p>
                  <button type="button" onClick={() => { setVerAclara(false); setAclara(""); }} aria-label="Quitar aclaraciones" className="rounded-full p-1 text-[#7a3fb0] hover:bg-black/5"><X size={14} /></button>
                </div>
                <textarea value={aclara} onChange={(e) => setAclara(e.target.value)} rows={3} placeholder="Ej.: Se invitó a todos los senadores. Quien invitó fue la Junta Directiva, no el presidente. Gracias a esas conversaciones se frenaron las invasiones de tierras…" className="w-full resize-y rounded-lg border-0 bg-white px-3 py-2 text-[0.88rem] outline-none" />
              </div>
            )}
            <div className="flex items-end gap-2">
              <button type="button" onClick={() => setVerEnlace((v) => !v)} title="Pegar el enlace del comentario" aria-label="Pegar el enlace del comentario" className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition ${verEnlace || enlace ? "bg-[#1a73e8] text-white" : "bg-white text-[#1a73e8] hover:bg-[#eaf1fe]"}`}><Link2 size={19} /></button>
              <button type="button" onClick={() => setVerAclara((v) => !v)} title="Agregar aclaraciones del equipo" aria-label="Agregar aclaraciones del equipo" className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition ${verAclara || aclara ? "bg-[#7a3fb0] text-white" : "bg-white text-[#7a3fb0] hover:bg-[#f3ecfa]"}`}><Lightbulb size={19} /></button>
              <textarea
                ref={area}
                value={texto}
                onChange={(e) => setTexto(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void enviar(); } }}
                rows={Math.min(6, Math.max(1, texto.split("\n").length))}
                placeholder={`Pegue el comentario o su enlace… (respuesta para ${rActual.nombre})`}
                className="max-h-40 min-h-[2.75rem] flex-1 resize-none rounded-xl border-0 bg-white px-4 py-2.5 text-[0.95rem] outline-none"
              />
              <button type="button" onClick={() => void enviar()} disabled={enviando || (!texto.trim() && !enlace.trim())} aria-label="Enviar" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#128c4a] text-white transition hover:bg-[#0f7a40] disabled:opacity-40">
                <SendHorizontal size={20} />
              </button>
            </div>
          </div>
        </footer>
      </section>
    </div>
  );
}
