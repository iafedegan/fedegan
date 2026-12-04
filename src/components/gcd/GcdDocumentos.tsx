"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { FileUp, RefreshCw, Trash2 } from "lucide-react";
import { borrarDocumentoGcd, prepararSubidaGcd } from "@/lib/gcd/admin-actions";

export type DocumentoGcd = { id: string; nombre: string; tipo: string; tamano: number; descripcion: string | null; estado: string; error: string | null; fragmentos: number; caracteres: number; filas: number; semantica: boolean; subido_por: string | null; created_at: string };

const ACEPTA = ".xlsx,.csv,.tsv,.txt,.md,.json,.sql,.docx,.pptx,.pdf";
const peso = (b: number) => (b > 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);
const ESTADO: Record<string, [string, string]> = {
  listo: ["Listo para el chat", "ad-pill-ok"],
  procesando: ["Leyendo…", "ad-pill-gold"],
  subiendo: ["Subiendo…", "ad-pill-gold"],
  pendiente: ["Pendiente", "ad-pill-gold"],
  error: ["Error", "ad-pill-off"],
};

export function GcdDocumentos({ documentos }: { documentos: DocumentoGcd[] }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [descripcion, setDescripcion] = useState("");
  const [cola, setCola] = useState<{ nombre: string; estado: string }[]>([]);
  const [ocupado, setOcupado] = useState(false);

  const procesar = async (id: string) => {
    const r = await fetch("/api/gcd/procesar", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
    const j = (await r.json().catch(() => ({}))) as { ok?: boolean; error?: string; fragmentos?: number; filas?: number; semantica?: boolean };
    return j.ok ? `Listo: ${j.fragmentos} fragmentos${j.filas ? ` · ${j.filas} filas` : ""}${j.semantica ? " · con búsqueda semántica" : ""}` : `Error: ${j.error ?? "no se pudo leer"}`;
  };

  const subir = async (archivos: FileList | null) => {
    if (!archivos?.length) return;
    setOcupado(true);
    const lista = Array.from(archivos);
    setCola(lista.map((f) => ({ nombre: f.name, estado: "En espera" })));
    const marcar = (i: number, estado: string) => setCola((c) => c.map((x, j) => (j === i ? { ...x, estado } : x)));
    for (let i = 0; i < lista.length; i++) {
      const f = lista[i];
      try {
        marcar(i, "Subiendo…");
        const p = await prepararSubidaGcd({ nombre: f.name, tipo: f.type, tamano: f.size, descripcion });
        if (!p.ok) { marcar(i, `Error: ${p.error}`); continue; }
        const up = await fetch(p.url, { method: "PUT", headers: { "Content-Type": f.type || "application/octet-stream", "x-upsert": "false" }, body: f });
        if (!up.ok) { marcar(i, `Error al subir (${up.status})`); continue; }
        marcar(i, f.name.toLowerCase().endsWith(".pdf") ? "Leyendo el PDF (puede tardar unos minutos)…" : "Leyendo…");
        marcar(i, await procesar(p.id));
      } catch {
        marcar(i, "Error de conexión");
      }
      router.refresh();
    }
    setDescripcion("");
    setOcupado(false);
    if (input.current) input.current.value = "";
    router.refresh();
  };

  const reprocesar = async (d: DocumentoGcd) => {
    setOcupado(true);
    setCola([{ nombre: d.nombre, estado: "Leyendo de nuevo…" }]);
    const r = await procesar(d.id);
    setCola([{ nombre: d.nombre, estado: r }]);
    setOcupado(false);
    router.refresh();
  };

  const borrar = async (d: DocumentoGcd) => {
    if (!confirm(`¿Eliminar «${d.nombre}»? El chat dejará de usar sus datos.`)) return;
    await borrarDocumentoGcd(d.id);
    router.refresh();
  };

  const listos = documentos.filter((d) => d.estado === "listo");

  return (
    <div className="flex flex-col gap-5">
      <div className="ad-card flex flex-col gap-4 p-5">
        <label className="flex flex-col gap-1 text-sm font-semibold">
          Descripción <span className="font-normal text-[#8a978f]">(opcional: de qué trata, periodo, fuente original. Ayuda a que el chat sepa cuándo usarlo)</span>
          <input className="ad-input" value={descripcion} onChange={(e) => setDescripcion(e.target.value)} placeholder="Ej.: Inventario bovino por departamento 2020–2025, fuente ICA" />
        </label>
        <label
          className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#c9d3cc] bg-[#fafaf6] px-6 py-10 text-center transition hover:border-[#165a43] ${ocupado ? "pointer-events-none opacity-60" : ""}`}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => { e.preventDefault(); void subir(e.dataTransfer.files); }}
        >
          <FileUp size={28} className="text-[#165a43]" />
          <span className="font-semibold">Arrastre archivos aquí o haga clic para elegirlos</span>
          <span className="text-sm text-[#8a978f]">Excel, CSV, PDF, Word, JSON o texto · hasta 50 MB por archivo · varios a la vez</span>
          <input ref={input} type="file" multiple accept={ACEPTA} className="sr-only" onChange={(e) => void subir(e.target.files)} />
        </label>
        {cola.length > 0 && (
          <ul className="flex flex-col gap-1 text-sm">
            {cola.map((c, i) => (
              <li key={i} className="flex justify-between gap-4 rounded-lg bg-[#f6f5ef] px-3 py-2"><span className="truncate font-semibold">{c.nombre}</span><span className={c.estado.startsWith("Error") ? "text-[#a2271c]" : "text-[#5d6e65]"}>{c.estado}</span></li>
            ))}
          </ul>
        )}
      </div>

      <div className="ad-card overflow-x-auto">
        <p className="border-b border-[#eceae0] px-5 py-3 text-sm text-[#5d6e65]">{documentos.length} documentos · {listos.length} disponibles para el chat · {listos.reduce((n, d) => n + d.fragmentos, 0).toLocaleString("es-CO")} fragmentos</p>
        <table className="w-full min-w-[48rem] text-left text-sm">
          <thead>
            <tr className="border-b border-[#eceae0] text-xs font-bold uppercase tracking-[0.12em] text-[#8a978f]">
              <th className="px-5 py-3">Documento</th><th className="px-5 py-3">Estado</th><th className="px-5 py-3">Contenido</th><th className="px-5 py-3">Cargado</th><th className="px-5 py-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {documentos.length === 0 && <tr><td colSpan={5} className="px-5 py-10 text-center text-[#8a978f]">Todavía no hay documentos. Sin datos cargados, el chat solo podrá usar fuentes oficiales en línea.</td></tr>}
            {documentos.map((d) => {
              const [etq, cls] = ESTADO[d.estado] ?? [d.estado, "ad-pill-gold"];
              return (
                <tr key={d.id} className="border-b border-[#eceae0] last:border-0 align-top">
                  <td className="px-5 py-3"><p className="font-semibold">{d.nombre}</p>{d.descripcion && <p className="text-xs text-[#5d6e65]">{d.descripcion}</p>}<p className="text-xs text-[#8a978f]">{peso(d.tamano)}</p></td>
                  <td className="px-5 py-3"><span className={`ad-pill ${cls}`}>{etq}</span>{d.error && <p className={`mt-1 max-w-xs text-xs ${d.estado === "error" ? "text-[#a2271c]" : "text-[#b26b00]"}`}>{d.error}</p>}</td>
                  <td className="px-5 py-3 text-[#5d6e65]">{d.fragmentos ? (
                    <>
                      {d.fragmentos.toLocaleString("es-CO")} fragmentos · {d.caracteres.toLocaleString("es-CO")} caracteres
                      {d.filas > 0 && <span className="block">{d.filas.toLocaleString("es-CO")} filas para cálculos exactos</span>}
                      <span className={`block text-xs ${d.semantica ? "text-[#165a43]" : "text-[#b26b00]"}`}>{d.semantica ? "Búsqueda semántica + texto" : "Solo búsqueda por texto"}</span>
                    </>
                  ) : "—"}</td>
                  <td className="px-5 py-3 text-[#5d6e65]">{new Date(d.created_at).toLocaleDateString("es-CO", { day: "numeric", month: "short", year: "numeric" })}<p className="text-xs text-[#8a978f]">{d.subido_por}</p></td>
                  <td className="px-5 py-3">
                    <div className="flex justify-end gap-1.5">
                      <button type="button" className="ad-icon-btn" title="Leer de nuevo" aria-label="Leer de nuevo" disabled={ocupado} onClick={() => void reprocesar(d)}><RefreshCw size={15} /></button>
                      <button type="button" className="ad-icon-btn" title="Eliminar" aria-label="Eliminar" disabled={ocupado} onClick={() => void borrar(d)}><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
