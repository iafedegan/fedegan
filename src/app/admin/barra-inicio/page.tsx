import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, ExternalLink } from "lucide-react";
import { ConfigNotice } from "@/components/admin/ConfigNotice";
import { BarraInicioEditor, type FilaBarra } from "@/components/admin/BarraInicioEditor";
import { getJourneyScenes, yaEnMenuPrincipal } from "@/components/blocks/PortalJourney";
import { readDb } from "@/lib/cms/client";
import { getNav } from "@/lib/cms/content";
import { BARRA_KEY, BARRA_VACIA, FIJAS, hayBarraConfigurada, normalizarBarra } from "@/lib/barra-inicio";

export const metadata: Metadata = { title: "Barra de inicio · Panel del portal", robots: { index: false } };

export default async function BarraInicioPage() {
  const { db, writable } = readDb();
  if (!db) return <ConfigNotice />;
  const [scenes, nav, fila] = await Promise.all([getJourneyScenes(), getNav(), db.from("site_settings").select("value").eq("key", BARRA_KEY).maybeSingle()]);
  // Se lee sin caché para ver siempre lo último que se guardó.
  const barra = fila.data ? normalizarBarra((fila.data as { value: unknown }).value) : BARRA_VACIA;

  const filas: FilaBarra[] = scenes.map((sc) => {
    const enMenu = yaEnMenuPrincipal(sc, nav);
    return { id: sc.id, nombre: sc.nombre, rubro: sc.rubro, defecto: !enMenu, enMenu };
  });
  // El orden de la lista es el guardado; lo que todavía no está en él va al final, en su orden de siempre.
  const rango = (id: string) => {
    const i = barra.orden.indexOf(id);
    return i === -1 ? barra.orden.length : i;
  };
  const orden = filas
    .map((f, i) => ({ f, i }))
    .filter(({ f }) => !FIJAS.includes(f.id))
    .sort((a, b) => rango(a.f.id) - rango(b.f.id) || a.i - b.i)
    .map(({ f }) => f.id);
  const activa: Record<string, boolean> = {};
  for (const f of filas) activa[f.id] = barra.estado[f.id] ?? f.defecto;

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <nav aria-label="Ruta" className="flex items-center gap-1.5 text-xs text-[#8a978f]">
            <Link href="/admin" className="hover:text-[#165a43]">Panel</Link>
            <ChevronRight size={12} aria-hidden />
            <span className="font-medium text-[#5d6e65]">Barra de inicio</span>
          </nav>
          <h1 className="mt-2 text-3xl font-bold sm:text-4xl">Barra de inicio</h1>
          <p className="mt-1.5 max-w-2xl leading-relaxed text-[#5d6e65]">
            La barra lateral de la portada: active o desactive cada sección y cámbielas de lugar. «Zona de pagos» e «Inicio» van siempre fijas arriba. Las secciones que ya están en el menú de arriba no se repiten aquí, a menos que usted las active.
          </p>
        </div>
        <Link href="/" target="_blank" className="ad-btn ad-btn-ghost">
          <ExternalLink size={15} aria-hidden /> Ver la portada
        </Link>
      </header>

      {!writable && <ConfigNotice compact />}
      <BarraInicioEditor filas={filas} inicial={{ orden, activa, porUso: barra.porUso }} configurada={hayBarraConfigurada(barra) || !barra.porUso} writable={writable} />
    </div>
  );
}
