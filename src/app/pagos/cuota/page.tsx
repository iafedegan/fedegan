import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Container } from "@/components/ui/Container";
import { PagosEmbebido } from "@/components/pagos/PagosEmbebido";
import { getPagosEmbebible } from "@/lib/pagos-embed-server";
import { ley } from "@/content/pagos";

export const metadata: Metadata = { title: "Cuota de fomento: ingreso de recaudadores" };

const pasos = [
  { n: "1", t: "Ingrese", d: "Con su NIT o cédula de recaudador." },
  { n: "2", t: "Diligencie la planilla", d: "Mes de recaudo, orígenes y totales." },
  { n: "3", t: "Pague por PSE", d: "Elija su banco y siga el proceso seguro." },
];

export default async function CuotaPage() {
  const embebible = await getPagosEmbebible();
  return (
    <>
      <PageHeader
        eyebrow="Zona de pagos"
        title="Cuota de fomento ganadero y lechero"
        description="Ingreso para recaudadores del Fondo Nacional del Ganado."
        image="/headers/ia-cuota.jpg"
        imagePos="50% 50%"
        breadcrumbs={[{ label: "Zona de pagos", href: "/pagos" }, { label: "Cuota de fomento" }]}
        compact
      />
      <Container className="pt-8 sm:pt-10">
        <h2 className="text-center font-[var(--font-display)] text-2xl font-bold text-[var(--text)] sm:text-3xl">Bienvenido al sistema de pago en línea</h2>
      </Container>
      <Container className="grid gap-8 py-8 sm:py-10 lg:grid-cols-2 lg:gap-14">
        <div className="flex flex-col gap-5 lg:order-2">
          <PagosEmbebido embebible={embebible} />
        </div>

        <div className="flex flex-col gap-7 lg:order-1">
          <div>
            <p className="eyebrow">{ley.titulo}</p>
            <div className="mt-3 flex flex-col gap-3.5 leading-relaxed text-[var(--text-muted)]">
              {ley.parrafos.map((p) => (
                <p key={p.slice(0, 24)}>{p}</p>
              ))}
            </div>
          </div>
          <ol className="grid border-y border-[var(--border-strong)] sm:grid-cols-3 sm:divide-x sm:divide-[var(--border)]">
            {pasos.map((p) => (
              <li key={p.n} className="flex gap-3 py-4 sm:flex-col sm:gap-1.5 sm:px-4 sm:first:pl-0">
                <span className="font-[var(--font-display)] text-3xl font-bold leading-none text-[var(--fg-lime-400)]">{p.n}</span>
                <span>
                  <span className="block font-bold text-[var(--text)]">{p.t}</span>
                  <span className="block text-sm leading-snug text-[var(--text-muted)]">{p.d}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </>
  );
}
