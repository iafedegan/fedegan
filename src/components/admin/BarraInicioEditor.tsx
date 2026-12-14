"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowDown, ArrowUp, CheckCircle2, GripVertical, Lock, RotateCcw, Save } from "lucide-react";
import { guardarBarraInicio, restablecerBarraInicio } from "@/lib/cms/barra-inicio-actions";

export type FilaBarra = { id: string; nombre: string; rubro: string; defecto: boolean; enMenu: boolean };

type Estado = { orden: string[]; activa: Record<string, boolean>; porUso: boolean };

function Interruptor({ on, onChange, disabled, etiqueta }: { on: boolean; onChange: (v: boolean) => void; disabled?: boolean; etiqueta: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={etiqueta}
      disabled={disabled}
      onClick={() => onChange(!on)}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${on ? "bg-[#165a43]" : "bg-[#cdd5d0]"}`}
    >
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${on ? "left-[1.4rem]" : "left-0.5"}`} />
    </button>
  );
}

/** Editor de la barra lateral de la portada: qué secciones se ven y en qué orden. «Zona de pagos» e «Inicio» van fijas arriba. */
export function BarraInicioEditor({
  filas,
  inicial,
  configurada,
  writable,
}: {
  filas: FilaBarra[];
  inicial: Estado;
  configurada: boolean;
  writable: boolean;
}) {
  const router = useRouter();
  const [base, setBase] = useState<Estado>(inicial);
  const [orden, setOrden] = useState(inicial.orden);
  const [activa, setActiva] = useState(inicial.activa);
  const [porUso, setPorUso] = useState(inicial.porUso);
  const [arrastra, setArrastra] = useState<string | null>(null);
  const [mensaje, setMensaje] = useState<{ ok: boolean; texto: string } | null>(null);
  const [pend, start] = useTransition();

  const porId = useMemo(() => new Map(filas.map((f) => [f.id, f])), [filas]);
  const pagos = porId.get("pagos");
  const cambios = JSON.stringify({ orden, activa, porUso }) !== JSON.stringify(base);
  const encendidas = orden.filter((id) => activa[id]).length;

  const mover = (id: string, hacia: number) =>
    setOrden((o) => {
      const i = o.indexOf(id);
      if (i < 0 || hacia < 0 || hacia >= o.length || hacia === i) return o;
      const n = [...o];
      n.splice(i, 1);
      n.splice(hacia, 0, id);
      return n;
    });
  const poner = (id: string, v: boolean) => {
    setActiva((a) => ({ ...a, [id]: v }));
    setMensaje(null);
  };

  const guardar = () =>
    start(async () => {
      // Solo se guardan las que se cambiaron a mano respecto a la regla de siempre.
      const estado: Record<string, boolean> = {};
      for (const f of filas) if (activa[f.id] !== f.defecto) estado[f.id] = activa[f.id];
      const r = await guardarBarraInicio({ orden, estado, porUso });
      if (!r.ok) return setMensaje({ ok: false, texto: r.error });
      setBase({ orden, activa, porUso });
      setMensaje({ ok: true, texto: "Guardado. Ya se ve en la portada." });
      router.refresh();
    });

  const descartar = () => {
    setOrden(base.orden);
    setActiva(base.activa);
    setPorUso(base.porUso);
    setMensaje(null);
  };

  const restablecer = () => {
    if (!confirm("¿Volver la barra al orden y a las secciones de siempre? Se pierde lo que configuró aquí.")) return;
    start(async () => {
      const r = await restablecerBarraInicio();
      if (!r.ok) return setMensaje({ ok: false, texto: r.error });
      // La pantalla se recarga con los valores originales.
      window.location.reload();
    });
  };

  const fijas = [pagos, { id: "inicio", nombre: "Inicio", rubro: "FEDEGÁN", defecto: true, enMenu: false }].filter((f): f is FilaBarra => !!f);
  const vista = [...(pagos && activa.pagos ? ["pagos"] : []), "inicio", ...orden.filter((id) => activa[id])];

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_19rem] lg:items-start">
      <div className="flex min-w-0 flex-col gap-4">
        <section className="ad-card overflow-hidden p-0">
          <header className="flex flex-wrap items-center justify-between gap-2 border-b border-[#eceae0] px-5 py-3">
            <h2 className="font-semibold">Secciones de la barra</h2>
            <p className="text-sm text-[#5d6e65]">{encendidas} activas de {orden.length}</p>
          </header>

          <ul>
            {fijas.map((f) => {
              const esInicio = f.id === "inicio";
              return (
                <li key={f.id} className="flex items-center gap-3 border-b border-[#eceae0] bg-[#fbfaf5] px-4 py-3">
                  <Lock size={15} className="shrink-0 text-[#8a978f]" aria-hidden />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{f.nombre}</p>
                    <p className="text-xs text-[#8a978f]">{esInicio ? "Siempre activa · fija arriba, debajo de Zona de pagos" : "Fija arriba, sobre Inicio (no se reordena)"}</p>
                  </div>
                  <span className="hidden text-xs font-semibold text-[#5d6e65] sm:inline">{esInicio || activa[f.id] ? "Activa" : "Desactivada"}</span>
                  <Interruptor on={esInicio ? true : !!activa[f.id]} disabled={esInicio || !writable} onChange={(v) => poner(f.id, v)} etiqueta={`${f.nombre}: activar o desactivar`} />
                </li>
              );
            })}
            <li className="bg-[#f1f0e7] px-5 py-1.5 text-[0.68rem] font-bold uppercase tracking-[0.14em] text-[#8a978f]">Se pueden mover (arrastre o use las flechas)</li>
            {orden.map((id, i) => {
              const f = porId.get(id);
              if (!f) return null;
              const on = !!activa[id];
              return (
                <li
                  key={id}
                  draggable={writable}
                  onDragStart={() => setArrastra(id)}
                  onDragEnd={() => setArrastra(null)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (arrastra && arrastra !== id) mover(arrastra, i);
                    setArrastra(null);
                  }}
                  className={`flex items-center gap-2 border-b border-[#eceae0] px-3 py-2.5 last:border-b-0 sm:gap-3 sm:px-4 ${arrastra === id ? "opacity-40" : ""} ${on ? "" : "bg-[#faf9f4]"}`}
                >
                  <GripVertical size={16} className={`shrink-0 ${writable ? "cursor-grab text-[#8a978f]" : "text-[#cfd6d1]"}`} aria-hidden />
                  <div className="min-w-0 flex-1">
                    <p className={`truncate font-semibold ${on ? "" : "text-[#8a978f] line-through decoration-[#cfd6d1]"}`}>{f.nombre}</p>
                    <p className="truncate text-xs text-[#8a978f]">
                      {f.rubro}
                      {f.enMenu && <span className="ml-1.5 rounded-full bg-[#f7edcf] px-2 py-0.5 text-[0.66rem] font-semibold text-[#7c5f1f]">Ya está en el menú de arriba</span>}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-0.5">
                    <button type="button" aria-label={`Subir ${f.nombre}`} disabled={!writable || i === 0} onClick={() => mover(id, i - 1)} className="ad-icon-btn !h-8 !w-8"><ArrowUp size={14} /></button>
                    <button type="button" aria-label={`Bajar ${f.nombre}`} disabled={!writable || i === orden.length - 1} onClick={() => mover(id, i + 1)} className="ad-icon-btn !h-8 !w-8"><ArrowDown size={14} /></button>
                  </div>
                  <span className="hidden w-[5.2rem] text-right text-xs font-semibold text-[#5d6e65] sm:inline">{on ? "Activa" : "Desactivada"}</span>
                  <Interruptor on={on} disabled={!writable} onChange={(v) => poner(id, v)} etiqueta={`${f.nombre}: activar o desactivar`} />
                </li>
              );
            })}
          </ul>
        </section>

        <section className="ad-card flex items-start gap-4 p-5">
          <Interruptor on={porUso} disabled={!writable} onChange={(v) => { setPorUso(v); setMensaje(null); }} etiqueta="Reordenar según lo que más usa cada persona" />
          <div>
            <p className="font-semibold">Reordenar según lo que más usa cada persona</p>
            <p className="mt-0.5 text-sm leading-relaxed text-[#5d6e65]">
              Si la persona acepta las cookies del recorrido, las secciones que más visita suben en su barra (menos «Zona de pagos» e «Inicio»).
              {porUso ? " Cada quien puede ver un orden distinto al suyo." : " Apagado: todas las personas ven exactamente el orden que usted fijó aquí."}
            </p>
          </div>
        </section>

        {mensaje && (
          <p role={mensaje.ok ? "status" : "alert"} className={`flex items-start gap-2 rounded-xl border px-4 py-3 text-sm font-medium ${mensaje.ok ? "border-[#b9dcc7] bg-[#e5f3ea] text-[#14573a]" : "border-[#f0b5b5] bg-[#fdecec] text-[#7a1f1f]"}`}>
            {mensaje.ok ? <CheckCircle2 size={17} className="mt-px shrink-0" /> : <AlertCircle size={17} className="mt-px shrink-0" />} {mensaje.texto}
          </p>
        )}

        <div className="sticky bottom-3 z-10 flex flex-wrap items-center gap-2 rounded-2xl border border-[#e4e2d6] bg-white/95 p-3 shadow-lg backdrop-blur">
          <button type="button" onClick={guardar} disabled={!writable || !cambios || pend} className="ad-btn ad-btn-primary">
            <Save size={16} /> {pend ? "Guardando…" : "Guardar cambios"}
          </button>
          <button type="button" onClick={descartar} disabled={!cambios || pend} className="ad-btn ad-btn-ghost">Descartar</button>
          <span className="text-sm text-[#7c5f1f]">{cambios ? "Hay cambios sin guardar" : ""}</span>
          <button type="button" onClick={restablecer} disabled={!writable || pend || (!configurada && !cambios)} className="ad-btn ad-btn-ghost ml-auto" title="Vuelve al orden y a las secciones de siempre">
            <RotateCcw size={15} /> Volver al orden original
          </button>
        </div>
      </div>

      <aside className="lg:sticky lg:top-6" aria-label="Vista previa de la barra">
        <div className="rounded-2xl bg-[#0b2a1c] p-4 text-[#f4f2e9] shadow-lg">
          <p className="mb-3 text-[0.65rem] font-bold uppercase tracking-[0.18em] text-[#9fb5a9]">Así se ve en la portada</p>
          <ul className="flex flex-col items-end gap-1">
            {vista.map((id) => {
              const f = id === "inicio" ? { nombre: "Inicio" } : porId.get(id);
              if (!f) return null;
              const esPagos = id === "pagos";
              return (
                <li key={id} className={`flex items-center gap-2.5 ${esPagos ? "my-1 rounded-full bg-gradient-to-br from-[#ffd23f] to-[#ff9f1c] px-3 py-1.5 font-extrabold text-[#10240f]" : "py-0.5 font-bold text-[#e8e5d8]"} text-[0.72rem] uppercase tracking-[0.12em]`}>
                  {f.nombre}
                  <span className={`h-2.5 w-2.5 rounded-full border-2 ${esPagos ? "border-[#10240f]" : id === "inicio" ? "border-[#bfe3cf] bg-[#bfe3cf]" : "border-[#e8e5d8]"}`} aria-hidden />
                </li>
              );
            })}
          </ul>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-[#8a978f]">Es una vista aproximada de la barra de la derecha de la portada. Los cambios se ven en el sitio al guardar.</p>
      </aside>
    </div>
  );
}
