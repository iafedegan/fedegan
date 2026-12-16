import { QuickRail } from "@/components/blocks/Accesos";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CalendarPlus, Clock, MapPin } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { eventAccents } from "@/content/site";
import { getEvent, getEvents } from "@/lib/cms/content";
import { fechaValida } from "@/lib/calendario";
import { metaDescripcion } from "@/lib/seo";
import { FormInscripcion } from "@/components/eventos/FormInscripcion";
import { formularioDe, inscripcionesDisponibles } from "@/lib/cms/inscripciones";

export async function generateStaticParams() {
  return (await getEvents()).map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const event = await getEvent(slug);
  if (!event) return { title: "Evento" };
  return { title: event.title, description: metaDescripcion(`${event.kind} · ${event.day} ${event.month} · ${event.place.replace(/\.+$/, "")}. ${event.description}`) };
}

export default async function EventoDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const event = await getEvent(slug);
  if (!event) notFound();
  const accent = eventAccents[event.kind] ?? "216,181,88";
  const inscribible = await inscripcionesDisponibles();
  const form = inscribible ? await formularioDe(event.slug) : null;

  return (
    <>
      <PageHeader
        eyebrow={event.kind}
        title={event.title}
        breadcrumbs={[{ label: "Eventos", href: "/eventos" }, { label: event.kind }]}
      />
      <Container className="grid gap-8 py-5 sm:py-8 lg:grid-cols-[minmax(0,1fr)_19rem] lg:gap-12">
        <div className="min-w-0">
        {event.coverImage && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={event.coverImage} alt="" className="mb-6 aspect-[16/7] w-full rounded-[var(--radius-lg)] object-cover" />
        )}
        {/* La tarjeta va en su propio contenedor: sin él se estiraba al alto de toda la columna y quedaba un recuadro vacío. */}
        <div>
          <Card accent={accent} hover={false}>
            <div className="flex flex-col gap-6 p-7 sm:flex-row sm:items-center sm:p-9">
              <div className="flex h-28 w-28 shrink-0 flex-col items-center justify-center rounded-[var(--radius-lg)] border border-[rgba(var(--acc-rgb),0.45)] bg-[rgba(var(--acc-rgb),0.12)] text-[rgb(var(--acc-rgb))]">
                <span className="text-xs font-bold uppercase tracking-[0.16em]">{event.month}</span>
                <span className="font-[var(--font-display)] text-5xl font-bold leading-none text-[var(--text)]">{event.day}</span>
              </div>
              <div className="flex flex-col gap-3">
                <Badge tone="neutral" className="self-start">{event.kind}</Badge>
                <p className="flex items-center gap-2 text-[var(--text-muted)]"><Clock size={16} className="text-[rgb(var(--acc-rgb))]" /> {event.time}</p>
                <p className="flex items-center gap-2 text-[var(--text-muted)]"><MapPin size={16} className="text-[rgb(var(--acc-rgb))]" /> {event.place}</p>
              </div>
            </div>
          </Card>
        </div>
        <p className="mt-8 text-lg leading-relaxed text-[var(--text-muted)]">{event.description}</p>
        {fechaValida(event.startsOn) && (
          // Descarga el .ics: lo abren Google Calendar, Outlook y el calendario del celular.
          <Button href={`/eventos/${event.slug}/calendario`} download className="mt-8">
            <CalendarPlus size={16} /> Agregar a mi calendario
          </Button>
        )}
        {inscribible && (
        <section id="inscripcion" aria-labelledby="insc-t" className="mt-10 rounded-3xl border border-[#dcdcd6] bg-white p-6 sm:p-8">
          <h2 id="insc-t" className="text-2xl font-bold text-[#10240f]">Inscríbase al evento</h2>
          <p className="mb-5 mt-1 text-[var(--text-muted)]">Complete sus datos y reciba su código QR.</p>
          <FormInscripcion slug={event.slug} preguntas={form?.preguntas ?? []} />
        </section>
        )}
        </div>
        <aside>
          <div className="sticky top-36"><QuickRail /></div>
        </aside>
      </Container>
    </>
  );
}
