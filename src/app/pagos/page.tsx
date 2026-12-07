import type { Metadata } from "next";
import Image from "next/image";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Container } from "@/components/ui/Container";
import { CtaBand, Section } from "@/components/ui/Editorial";
import { FechasLimite } from "@/components/pagos/FechasLimite";
import { InstructivoTabs } from "@/components/pagos/InstructivoTabs";
import { NextDeadline } from "@/components/pagos/NextDeadline";

export const metadata: Metadata = { title: "Zona de pagos" };

export default function PagosPage() {
  return (
    <>
      <PageHeader
        variant="band"
        eyebrow="Fondo Nacional del Ganado"
        title="Zona de pagos"
        description="Todos los pagos de FEDEGÁN–FNG en un solo lugar."
        image="/headers/ia-pagos.jpg"
        imagePos="50% 50%"
        facts={["PSE", "Cuota de fomento", "Recaudo biológico"]}
        breadcrumbs={[{ label: "Zona de pagos" }]}
        compact
      />

      <Container className="py-8 sm:py-12">
        <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
          <NextDeadline size="lg" />
        </div>

        <p className="mt-8 flex items-center gap-3 text-sm text-[var(--text-muted)]">
          <ShieldCheck size={20} className="shrink-0 text-[var(--fg-lime-400)]" />
          Los pagos se hacen por PSE – Pagos Seguros en Línea, que maneja archivos encriptados y lo envía a la página de su banco.
        </p>
      </Container>

      <Section id="calendario" eyebrow="Paso 1" title="Fechas límite de consignación 2026" intro="Consigne dentro de los primeros días del mes siguiente al recaudo. Pasada la fecha límite, el sistema liquida intereses de mora." tinted>
        <div className="grid items-start gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <FechasLimite />
          <ul className="grid grid-cols-2 gap-4">
            {[
              { src: "/accesos/cuota-se-mantiene.webp", alt: "Comunicado a recaudadores: la cuota se mantiene", href: "https://storage.googleapis.com/static-fedegan/banners/bnn-2026/bnn-cfgl-se-mantiene/Comunicado-recaudadores.jpg", w: 960, h: 1200, t: "Comunicado a recaudadores" },
              { src: "/accesos/aviso-cuota.webp", alt: "Aviso importante sobre la cuota 2026", href: "https://storage.googleapis.com/static-fedegan/recaudo_cfgl/aviso_cuota_fgl-2026.jpg", w: 960, h: 1690, t: "Aviso sobre la cuota 2026" },
            ].map((a) => (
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
      </Section>

      <Section eyebrow="Paso 2" title="Guía del botón de pago PSE" intro="Elija el concepto que va a pagar.">
        <InstructivoTabs />
      </Section>

      <CtaBand
        eyebrow="¿Necesita ayuda?"
        title="Resolvemos sus dudas sobre los pagos"
        text="Escríbanos o revise las preguntas frecuentes."
        actions={[
          { label: "Contacto", href: "/contacto" },
          { label: "Preguntas frecuentes", href: "/preguntas-frecuentes" },
        ]}
      />
    </>
  );
}
