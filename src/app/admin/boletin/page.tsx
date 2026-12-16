import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, Download, MailX } from "lucide-react";
import { getEditor } from "@/lib/cms/guard";
import { suscripcionesBoletin } from "@/lib/cms/boletin";
import { darDeBaja } from "@/lib/cms/boletin-actions";

export const metadata: Metadata = { title: "Boletín", robots: { index: false } };

const fecha = (iso: string) => new Date(iso).toLocaleDateString("es-CO", { day: "numeric", month: "short", year: "numeric", timeZone: "America/Bogota" });

export default async function BoletinAdminPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const ed = await getEditor();
  if (!ed) notFound();
  const { q = "" } = await searchParams;
  const { lista: todas, disponible } = await suscripcionesBoletin();
  const term = q.trim().toLowerCase();
  const lista = term ? todas.filter((s) => s.email.includes(term)) : todas;
  const activas = todas.filter((s) => !s.baja_at).length;

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <nav aria-label="Ruta" className="flex items-center gap-1.5 text-xs text-[#8a978f]">
            <Link href="/admin" className="hover:text-[#165a43]">Panel</Link><ChevronRight size={12} />
            <span className="font-medium text-[#5d6e65]">Boletín</span>
          </nav>
          <h1 className="mt-2 text-3xl font-bold sm:text-4xl">Suscripciones al boletín</h1>
          <p className="mt-1.5 max-w-2xl text-[#5d6e65]">Correos que se inscribieron desde el pie del portal, con la fecha de su autorización de datos (Ley 1581 de 2012). El CSV sirve para cargarlos en la herramienta de envío.</p>
        </div>
        {disponible && (
          // Es una descarga (ruta que devuelve un CSV), no una página: va con <a> y no con <Link>.
          // eslint-disable-next-line @next/next/no-html-link-for-pages
          <a href="/admin/boletin/csv" download className="ad-btn ad-btn-ghost"><Download size={16} /> Descargar CSV (activas)</a>
        )}
      </header>

      {!disponible ? (
        <div className="ad-card px-6 py-10 text-[#5d6e65]">
          <p className="font-semibold text-[#10240f]">El boletín aún no está habilitado.</p>
          <p className="mt-1 text-sm">Ejecute <code>docs/migraciones/028-boletin.sql</code> en el SQL Editor de Supabase y verifique que el servidor tenga la clave de servicio.</p>
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            {[["Activas", activas], ["Dadas de baja", todas.length - activas], ["Total", todas.length]].map(([t, n]) => (
              <div key={String(t)} className="ad-card px-5 py-4"><p className="text-sm text-[#5d6e65]">{t}</p><p className="text-3xl font-bold">{n}</p></div>
            ))}
          </div>
          <div className="ad-card">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eceae0] px-5 py-3.5 sm:px-6">
              <form method="get" role="search" className="flex gap-2">
                <input type="search" name="q" defaultValue={q} placeholder="Buscar por correo" aria-label="Buscar por correo" className="ad-input w-72" />
                <button type="submit" className="rounded-lg bg-[#eef6f1] px-3.5 py-2 text-sm font-semibold text-[#165a43]">Buscar</button>
              </form>
              <p className="text-sm text-[#5d6e65]">{lista.length} {lista.length === 1 ? "correo" : "correos"}</p>
            </div>
            {lista.length === 0 ? (
              <p className="px-6 py-14 text-center text-[#8a978f]">{term ? "Ningún correo coincide." : "Todavía no hay suscripciones."}</p>
            ) : (
              <ul className="divide-y divide-[#eceae0]">
                {lista.map((s) => (
                  <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 sm:px-6">
                    <div className="min-w-0">
                      <p className={`break-all font-semibold ${s.baja_at ? "text-[#8a978f] line-through" : ""}`}>{s.email}</p>
                      <p className="text-xs text-[#8a978f]">Autorizó el {fecha(s.autorizado_at)}{s.origen ? ` · desde ${s.origen}` : ""}{s.baja_at ? ` · baja el ${fecha(s.baja_at)}` : ""}</p>
                    </div>
                    {!s.baja_at && (
                      <form action={darDeBaja}>
                        <input type="hidden" name="id" value={s.id} />
                        <button type="submit" className="ad-btn ad-btn-ghost text-sm"><MailX size={15} /> Dar de baja</button>
                      </form>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </div>
  );
}
