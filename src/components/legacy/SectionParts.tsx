import Link from "next/link";
import { ArrowLeft, ArrowRight, Search } from "lucide-react";
import { TemasGrid, TemasLista } from "@/components/legacy/TemasGrid";
import { FICHAS_MAX, type EnlaceTema, type Tema } from "@/components/legacy/temas";
import { excerptOf, getLegacyPage, legacyHref, type LegacyBlock, type LegacyPage, type NavNode } from "@/content/legacy";
import { enlaceSeguro, esExterno } from "@/components/legacy/comun";

export const countBelow = (n: NavNode): number => (n.children ?? []).reduce((a, c) => a + 1 + countBelow(c), 0);

// Buscador de la sección: lleva al buscador del portal con el término escrito.
export function SectionSearch({ label, className = "" }: { label: string; className?: string }) {
  return (
    <form action="/buscador" method="get" role="search" className={`sec-search ${className}`}>
      <Search size={16} aria-hidden />
      <input type="search" name="q" placeholder={`Buscar en ${label}`} aria-label={`Buscar en ${label}`} autoComplete="off" />
      <button type="submit">Buscar</button>
    </form>
  );
}

// El árbol de páginas de un tema, listo para el navegador (que lo filtra y lo muestra por tandas).
const aEnlaces = (nodes: NavNode[], slug: string): EnlaceTema[] =>
  nodes.map((n) => {
    const href = n.key ? legacyHref(slug, n.key) : n.href;
    const externo = !n.key && /^https?:\/\//.test(n.href ?? "");
    const hijos = n.children?.length ? aEnlaces(n.children, slug) : undefined;
    return { label: n.label, ...(href ? { href } : {}), ...(externo ? { externo: true } : {}), ...(hijos ? { hijos } : {}) };
  });

// Entrada de la sección: celda de texto con número, título, extracto y cuántas páginas trae. Sin fotos repetidas: se escanea rápido.
export type Ficha = { titulo: string; texto: string; enlace: string };

/** Separa las fichas de tema que se armaron en el constructor del resto del contenido de la página. */
export function sacarFichas(blocks: LegacyBlock[]): { fichas: Ficha[]; resto: LegacyBlock[] } {
  const fichas: Ficha[] = [];
  const resto: LegacyBlock[] = [];
  for (const b of blocks) {
    const d = b.t === "ficha" ? b.data : undefined;
    const titulo = typeof d?.titulo === "string" ? d.titulo.trim() : "";
    const enlace = typeof d?.enlace === "string" ? d.enlace : "";
    if (b.t === "ficha") {
      if (titulo && enlaceSeguro(enlace)) fichas.push({ titulo, texto: typeof d?.texto === "string" ? d.texto : "", enlace });
    } else resto.push(b);
  }
  return { fichas, resto };
}

/** ¿Se muestran como una lista con filtro y no como fichas? Con muchos temas, o (dentro de una página) con muchas páginas sueltas. */
export const usaLista = (temas: { hijos: unknown[] }[], dentro = false) => temas.length > FICHAS_MAX || (dentro && temas.length > 8 && temas.every((t) => t.hijos.length === 0));

/**
 * Los temas de una sección (o de una página): fichas con lo que trae cada tema y, si son muchos, una lista con filtro.
 * `dentro` es para las páginas de contenido («Dentro de…»), donde las páginas sueltas van mejor en lista que en fichas.
 */
export function SectionTiles({ nodes, slug, custom = {}, extras = [], dentro = false, etiqueta = "esta sección" }: { nodes: NavNode[]; slug: string; custom?: Record<string, LegacyPage>; extras?: Ficha[]; dentro?: boolean; etiqueta?: string }) {
  const temas: Tema[] = nodes.map((n) => {
    const externo = !n.key && /^https?:\/\//.test(n.href ?? "");
    const href = n.key ? legacyHref(slug, n.key) : n.href;
    const page = n.key ? (getLegacyPage(n.key) ?? custom[n.key] ?? null) : null;
    const texto = page ? excerptOf(page, 170).replace(/\*\*/g, "") : "";
    // Un tema que es un sitio externo no trae páginas propias.
    const hijos = externo ? [] : aEnlaces(n.children ?? [], slug);
    return { titulo: n.label, ...(href ? { href } : {}), ...(externo ? { externo: true } : {}), ...(texto ? { texto } : {}), total: externo ? 0 : countBelow(n), hijos };
  });
  // Las fichas armadas a mano en el constructor se suman al final, con su título, su descripción y su enlace.
  for (const f of extras) temas.push({ titulo: f.titulo, href: f.enlace, ...(esExterno(f.enlace) ? { externo: true } : {}), ...(f.texto ? { texto: f.texto } : {}), total: 0, hijos: [] });
  if (temas.length === 0) return null;
  return usaLista(temas, dentro) ? <TemasLista temas={temas} etiqueta={etiqueta} /> : <TemasGrid temas={temas} />;
}

export type FlatPage = { label: string; href: string };

// Páginas de la sección en el orden del menú, para «Anterior / Siguiente».
export function flattenTree(nodes: NavNode[], slug: string, out: FlatPage[] = []): FlatPage[] {
  for (const n of nodes) {
    if (n.key) out.push({ label: n.label, href: legacyHref(slug, n.key) });
    if (n.children) flattenTree(n.children, slug, out);
  }
  return out;
}

export function PrevNext({ prev, next }: { prev?: FlatPage; next?: FlatPage }) {
  if (!prev && !next) return null;
  return (
    <nav aria-label="Anterior y siguiente" className="pn">
      {prev ? (
        <Link href={prev.href} rel="prev" className="pn-card">
          <span className="pn-dir"><ArrowLeft size={14} aria-hidden /> Anterior</span>
          <span className="pn-name">{prev.label}</span>
        </Link>
      ) : (
        <span />
      )}
      {next ? (
        <Link href={next.href} rel="next" className="pn-card pn-next">
          <span className="pn-dir">Siguiente <ArrowRight size={14} aria-hidden /></span>
          <span className="pn-name">{next.label}</span>
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}
