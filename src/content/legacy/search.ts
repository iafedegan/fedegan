import { allLegacyPages, excerptOf, legacyHref, legacySections, type LegacyPage } from "./index";
import type { SearchResult } from "@/lib/search-index";
import { textoPlano } from "@/lib/seo";

/** Entradas del buscador para las páginas copiadas del portal actual. */
export function legacySearchEntries(): SearchResult[] {
  return allLegacyPages().map(({ key, page, slug }) => ({
    title: page.title,
    excerpt: textoPlano(excerptOf(page, 200)) || legacySections[slug].label,
    href: legacyHref(slug, key),
    type: "Página" as const,
  }));
}

/**
 * Entradas para las secciones y páginas creadas en /admin/arbol (TDR 4.1: el buscador cubre todo lo que se
 * administra en el CMS). Las que solo son un enlace a otro sitio no son páginas del portal y no se indexan;
 * si una clave ya existe en la copia del portal anterior, gana la versión del árbol.
 */
export function nodeSearchEntries(nodes: { section: string; key: string; label: string; href: string | null; page: LegacyPage }[]): SearchResult[] {
  return nodes
    .filter((n) => !n.href)
    .map((n) => ({
      title: n.page.title || n.label,
      excerpt: textoPlano(excerptOf(n.page, 200)) || legacySections[n.section]?.label || n.label,
      href: legacyHref(n.section, n.key),
      type: "Página" as const,
    }));
}
