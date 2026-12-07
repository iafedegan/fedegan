import Image from "next/image";
import { FechasLimite } from "@/components/pagos/FechasLimite";
import { InstructivosDesplegables } from "@/components/pagos/InstructivoTabs";
import { ley, pagosActual } from "@/content/pagos";

// Página «Recaudo de la Cuota de Fomento Ganadero y Lechero» (sección FNG), con la misma estructura de la del portal
// actual: obligación legal, instructivos de pago (leche y carne), fechas límite 2026 y el botón «Pague aquí» por PSE.

/** Botón «Pague aquí» con el logo de PSE (el mismo del portal actual), para la barra lateral de la página. */
export function PagueAquiPse() {
  return (
    <a href={pagosActual} target="_blank" rel="noopener noreferrer" aria-label="Pague aquí con PSE – Pagos Seguros en Línea (se abre en otra pestaña)" className="block rounded-[1.25rem] bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <Image src="/pagos/pse-pague-aqui.png" alt="PSE · Pague aquí" width={520} height={515} className="mx-auto h-auto w-full max-w-[15rem]" />
    </a>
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
        <div className="mt-5 max-w-3xl">
          <FechasLimite />
        </div>
      </section>
    </div>
  );
}
