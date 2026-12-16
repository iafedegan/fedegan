import { getEvent } from "@/lib/cms/content";
import { archivoIcs, fechaValida } from "@/lib/calendario";
import { SITE_URL } from "@/lib/site-url";

// Archivo .ics del evento para el botón «Agregar a mi calendario».
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const e = await getEvent(slug);
  if (!e || !fechaValida(e.startsOn)) return new Response("Evento sin fecha", { status: 404 });
  const ics = archivoIcs({ ...e, url: `${SITE_URL}/eventos/${e.slug}` });
  return new Response(ics, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="${e.slug}.ics"`,
      "Cache-Control": "public, max-age=300",
    },
  });
}
