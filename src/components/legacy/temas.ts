// Listado de temas de una sección: tipos y funciones compartidas entre el servidor (que arma los datos desde el árbol de
// la sección) y el navegador (que filtra y pagina la lista de páginas de cada tema). Sin dependencias de React.

/** Una página (o un grupo de páginas) dentro de un tema. */
export type EnlaceTema = { label: string; href?: string; externo?: boolean; hijos?: EnlaceTema[] };

/** Un tema de la sección: lo que muestra su ficha y las páginas que trae adentro. */
export type Tema = {
  titulo: string;
  /** Página del tema; los encabezados sin página propia no la tienen. */
  href?: string;
  externo?: boolean;
  /** Extracto de la página del tema. */
  texto?: string;
  /** Cuántas páginas hay debajo del tema, a cualquier nivel. */
  total: number;
  hijos: EnlaceTema[];
};

/** Una fila de la lista de páginas (el árbol, ya aplanado en orden de lectura). */
export type Fila = {
  id: number;
  label: string;
  href?: string;
  externo?: boolean;
  /** Profundidad: 0 = primer nivel del tema. */
  nivel: number;
  /** Índice de la fila padre (o -1). */
  padre: number;
  /** Cuántas filas tiene debajo (a cualquier nivel). */
  debajo: number;
  /** Texto en minúsculas y sin tildes para filtrar: el de la fila y el de sus padres. */
  n: string;
};

/** Mayor número de filas que se muestran de entrada; «Mostrar más» agrega otro tanto. */
export const TANDA = 24;
/** Con más temas que esto, el listado deja de ser fichas y pasa a ser una lista con filtro. */
export const FICHAS_MAX = 24;
/** Con tantas filas o menos, el filtro no hace falta. */
export const FILTRO_DESDE = 8;

export const sinTildes = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Cuántas páginas hay debajo de una lista de enlaces, a cualquier nivel. */
export const contarEnlaces = (l: EnlaceTema[]): number => l.reduce((a, e) => a + 1 + contarEnlaces(e.hijos ?? []), 0);

/** Aplana el árbol en el orden de lectura, con la profundidad de cada fila y el texto para filtrar. */
export function aplanar(hijos: EnlaceTema[]): Fila[] {
  const out: Fila[] = [];
  const rec = (lista: EnlaceTema[], nivel: number, padre: number, ruta: string) => {
    for (const e of lista) {
      const id = out.length;
      const n = `${ruta} ${sinTildes(e.label)}`.trim();
      out.push({ id, label: e.label, href: e.href, externo: e.externo, nivel, padre, debajo: 0, n });
      if (e.hijos?.length) rec(e.hijos, nivel + 1, id, n);
      out[id].debajo = out.length - id - 1;
    }
  };
  rec(hijos, 0, -1, "");
  return out;
}

/** Palabras de lo que la persona escribió en el filtro, sin tildes ni mayúsculas. */
export const palabras = (q: string) => sinTildes(q).split(/\s+/).filter(Boolean);

/**
 * Qué filas se ven con un filtro: las que traen todas las palabras (en su texto o en el de sus padres) y los padres de esas filas,
 * para que se entienda dónde están. Sin filtro, todas.
 */
export function filasVisibles(filas: Fila[], q: string): { visibles: Set<number>; coinciden: number } {
  const ps = palabras(q);
  if (!ps.length) return { visibles: new Set(filas.map((f) => f.id)), coinciden: filas.length };
  const visibles = new Set<number>();
  let coinciden = 0;
  for (const f of filas) {
    if (!ps.every((p) => f.n.includes(p))) continue;
    coinciden++;
    for (let i = f.id; i !== -1 && !visibles.has(i); i = filas[i].padre) visibles.add(i);
  }
  return { visibles, coinciden };
}

/** Parte la etiqueta en tramos para resaltar lo que coincide con el filtro (sin distinguir tildes). */
export function tramos(label: string, ps: string[]): { t: string; marca: boolean }[] {
  if (!ps.length) return [{ t: label, marca: false }];
  // Se normaliza letra por letra para que las posiciones coincidan con las de la etiqueta original.
  const plano = Array.from(label).map((c) => sinTildes(c));
  const cortes: [number, number][] = [];
  const texto = plano.join("");
  if (texto.length !== label.length) return [{ t: label, marca: false }];
  for (const p of ps) {
    let i = texto.indexOf(p);
    while (i !== -1) {
      cortes.push([i, i + p.length]);
      i = texto.indexOf(p, i + p.length);
    }
  }
  if (!cortes.length) return [{ t: label, marca: false }];
  cortes.sort((a, b) => a[0] - b[0]);
  const unidos: [number, number][] = [];
  for (const c of cortes) {
    const u = unidos[unidos.length - 1];
    if (u && c[0] <= u[1]) u[1] = Math.max(u[1], c[1]);
    else unidos.push([...c]);
  }
  const out: { t: string; marca: boolean }[] = [];
  let pos = 0;
  for (const [a, b] of unidos) {
    if (a > pos) out.push({ t: label.slice(pos, a), marca: false });
    out.push({ t: label.slice(a, b), marca: true });
    pos = b;
  }
  if (pos < label.length) out.push({ t: label.slice(pos), marca: false });
  return out;
}
