import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { NoticiaCard } from "@/components/blocks/NoticiaCard";
import { NoticiaDestacada, NoticiaFila } from "@/components/blocks/NoticiaDestacada";
import { NewsUnavailable } from "@/components/blocks/NewsUnavailable";
import { getNoticias, getSecciones } from "@/lib/contexto";

export const metadata: Metadata = { title: "Noticias", description: "Notas, análisis y actualidad del sector ganadero colombiano, publicadas por CONtexto Ganadero." };

const PAGE_SIZE = 12;

function href(params: { categoria?: string; cursor?: string }) {
  const qs = new URLSearchParams();
  if (params.categoria) qs.set("categoria", params.categoria);
  if (params.cursor) qs.set("cursor", params.cursor);
  const s = qs.toString();
  return s ? `/noticias?${s}` : "/noticias";
}

export default async function NoticiasPage({ searchParams }: { searchParams: Promise<{ categoria?: string; cursor?: string }> }) {
  const { categoria, cursor } = await searchParams;
  const [{ ok, items, nextCursor }, secciones] = await Promise.all([
    getNoticias({ limit: PAGE_SIZE, categoria, cursor }),
    getSecciones(),
  ]);

  const chip = (active: boolean) =>
    `whitespace-nowrap rounded-full border px-4 py-2 text-xs font-bold uppercase tracking-[0.08em] transition-colors ${
      active
        ? "border-transparent bg-[var(--fg-lime-500)] text-[#0a1a11]"
        : "border-[var(--border-strong)] text-[var(--text-muted)] hover:text-[var(--text)]"
    }`;

  return (
    <>
      <PageHeader
        variant="band"
        eyebrow="Actualidad"
        title="Noticias"
        description="Notas, análisis y actualidad del sector ganadero colombiano, publicadas por CONtexto Ganadero."
        image="/headers/ia-noticias.jpg"
        imagePos="50% 50%"
        breadcrumbs={[{ label: "Noticias" }]}
      />
      <Container className="py-5 sm:py-8">
        {secciones.length > 0 && (
          <nav aria-label="Secciones" className="-mx-1 mb-6 flex gap-2 overflow-x-auto px-1 pb-2 [scrollbar-width:none] sm:mb-8 [&::-webkit-scrollbar]:hidden">
            <Link href="/noticias" className={chip(!categoria)}>Todas</Link>
            {secciones.map((s) => (
              <Link key={s.slug} href={href({ categoria: s.slug })} className={chip(categoria === s.slug)}>
                {s.nombre}
              </Link>
            ))}
          </nav>
        )}

        {!ok ? (
          <NewsUnavailable />
        ) : items.length === 0 ? (
          <div className="rounded-[0.25rem] border border-dashed border-[var(--border-strong)] bg-[var(--surface-2)] p-8 text-[var(--text-muted)]">
            {categoria || cursor ? "No hay notas para mostrar aquí." : "Todavía no hay notas publicadas."}{" "}
            {(categoria || cursor) && (
              <Link href="/noticias" className="font-semibold text-[var(--fg-lime-400)] underline">Ver todas las noticias</Link>
            )}
          </div>
        ) : (
          <>
            {/* Primera página: nota principal + «Lo último»; después, el resto en cuadrícula. */}
            {!cursor && items.length >= 3 ? (
              <>
                <div className="nw-top">
                  <NoticiaDestacada n={items[0]} />
                  <aside aria-label="Lo último" className="nw-side">
                    <h2 className="nw-side-title">Lo último</h2>
                    {items.slice(1, 4).map((n) => (
                      <NoticiaFila key={n.slug} n={n} />
                    ))}
                  </aside>
                </div>
                {items.length > 4 && (
                  <>
                    <h2 className="nw-more-title">Más notas</h2>
                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                      {items.slice(4).map((n) => (
                        <NoticiaCard key={n.slug} n={n} />
                      ))}
                    </div>
                  </>
                )}
              </>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((n) => (
                  <NoticiaCard key={n.slug} n={n} />
                ))}
              </div>
            )}
            {(cursor || nextCursor) && (
              <div className="mt-12 flex flex-wrap items-center justify-between gap-4">
                {cursor ? (
                  <Link href={href({ categoria })} className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--fg-lime-400)]">
                    <ArrowLeft size={16} /> Más recientes
                  </Link>
                ) : (
                  <span />
                )}
                {nextCursor && (
                  <Link
                    href={href({ categoria, cursor: nextCursor })}
                    className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] px-5 py-2.5 text-sm font-semibold text-[var(--fg-lime-400)] transition-colors hover:bg-[var(--fg-lime-500)] hover:text-[#0a1a11]"
                  >
                    Notas anteriores <ArrowRight size={16} />
                  </Link>
                )}
              </div>
            )}
          </>
        )}
      </Container>
    </>
  );
}
