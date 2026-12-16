import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { SearchClient } from "@/components/blocks/SearchClient";
import { buildSearchIndex, faqEntries } from "@/lib/search-index";
import { legacySearchEntries, nodeSearchEntries } from "@/content/legacy/search";
import { getSiteNodes, nodeToPage } from "@/lib/cms/nodos";
import { getNoticias } from "@/lib/contexto";
import { getEvents, getFaqs, getPublications } from "@/lib/cms/content";

export const metadata: Metadata = { title: "Buscador", description: "Encuentre noticias, publicaciones, eventos, preguntas frecuentes y páginas institucionales de FEDEGÁN–FNG." };

export default async function BuscadorPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const [{ items }, publications, events, faqs, nodos] = await Promise.all([getNoticias({ limit: 50 }), getPublications(), getEvents(), getFaqs(), getSiteNodes()]);
  // Páginas del árbol del CMS primero: si alguna reemplaza a una copiada, su dirección ya no se repite.
  const propias = nodeSearchEntries(nodos.map((n) => ({ ...n, page: nodeToPage(n) })));
  const vistas = new Set(propias.map((r) => r.href));
  const index = buildSearchIndex(items, publications, events, [...propias, ...legacySearchEntries().filter((r) => !vistas.has(r.href)), ...faqEntries(faqs)]);
  return (
    <>
      <PageHeader
        eyebrow="Buscador"
        title="Buscar en el portal"
        description="Encuentre noticias, publicaciones, eventos, preguntas frecuentes y páginas institucionales de FEDEGÁN–FNG."
        breadcrumbs={[{ label: "Buscador" }]}
      />
      <Container className="py-6 sm:py-10">
        <SearchClient initialQuery={q ?? ""} index={index} />
      </Container>
    </>
  );
}
