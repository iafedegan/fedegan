import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
import { FechasLimite } from "@/components/pagos/FechasLimite";
import { InstructivosDesplegables } from "@/components/pagos/InstructivoTabs";
import { importante, ley } from "@/content/pagos";

// Página «Recaudo de la Cuota de Fomento Ganadero y Lechero» (sección FNG), con la misma estructura de la del portal
// actual: obligación legal, instructivos de pago (leche y carne), fechas límite 2026 y el botón «Pague aquí» por PSE.
const avisos = [
  { src: "/accesos/cuota-se-mantiene.webp", alt: "Comunicado a recaudadores: la cuota se mantiene", href: "https://storage.googleapis.com/static-fedegan/banners/bnn-2026/bnn-cfgl-se-mantiene/Comunicado-recaudadores.jpg", w: 960, h: 1200, t: "Comunicado a recaudadores" },
  { src: "/accesos/aviso-cuota.webp", alt: "Aviso importante sobre la cuota 2026", href: "https://storage.googleapis.com/static-fedegan/recaudo_cfgl/aviso_cuota_fgl-2026.jpg", w: 960, h: 1690, t: "Aviso sobre la cuota 2026" },
];

/** Botón «Pague aquí» por PSE, para la barra lateral de la página. */
export function PagueAquiPse() {
  return (
    <div className="sd-card flex flex-col items-center gap-4 p-5 text-center">
              <span className="text-[0.7rem] font-bold uppercase tracking-[0.16em] text-[var(--text-faint)]">PSE · Pagos Seguros en Línea</span>
              <Link href="/pagos/cuota" className="inline-flex w-full items-center justify-center gap-2 rounded-[0.25rem] bg-[var(--fg-green-900,#14391c)] px-6 py-4 text-lg font-bold uppercase tracking-wide text-white transition hover:brightness-110">
                Pague aquí <ArrowUpRight size={18} />
              </Link>
              <p className="flex items-start gap-2 text-left text-sm text-[var(--text-muted)]"><ShieldCheck size={18} className="mt-0.5 shrink-0 text-[var(--fg-lime-400)]" /> {importante}</p>
            </div>
  );
}

export function RecaudoCfgl() {
  return (
    <div className="flex flex-col gap-10">
      <section aria-labelledby="cfgl-ley">
        <h2 id="cfgl-ley">{ley.titulo}</h2>
        {ley.parrafos.map((p) => <p key={p.slice(0, 24)}>{p}</p>)}
      </section>

      <section aria-labelledby="cfgl-instructivos">
        <span id="cfgl-instructivos" className="sr-only">Instructivos de pago CFGL</span>
        <div className="not-prose"><InstructivosDesplegables /></div>
      </section>

      <section aria-labelledby="cfgl-fechas" className="not-prose">
        <h2 id="cfgl-fechas" className="font-[var(--font-display)] text-2xl font-bold text-[var(--text)]">Fechas límite para la consignación de la cuota de fomento ganadero y lechero 2026</h2>
        <div className="mt-5 grid items-start gap-6 xl:grid-cols-[1.15fr_0.85fr]">
          <FechasLimite />
          <div className="flex flex-col gap-5">
            <ul className="grid grid-cols-2 gap-4">
              {avisos.map((a) => (
                <li key={a.src}>
                  <a href={a.href} target="_blank" rel="noopener noreferrer" className="group block overflow-hidden rounded-[0.25rem] border border-[var(--border-strong)] bg-[var(--surface-solid)] transition-colors hover:border-[var(--fg-lime-500)]">
                    <Image src={a.src} alt={a.alt} width={a.w} height={a.h} unoptimized className="h-auto w-full" />
                    <span className="flex items-center justify-between gap-2 p-3 text-sm font-bold text-[var(--text)]">
                      {a.t} <ArrowUpRight size={14} className="shrink-0 text-[var(--text-faint)] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
