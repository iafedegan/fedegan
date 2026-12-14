"use client";

import { useDeferredValue, useId, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight, FileText, FolderOpen, Search, X } from "lucide-react";
import { FILTRO_DESDE, TANDA, filasVisibles, palabras, tramos, type Fila } from "@/components/legacy/temas";

/** Un grupo con más páginas que estas ocupa todo el ancho, con su título arriba y sus páginas en columnas debajo. */
const GRUPO_GRANDE = 6;

// Lista de las páginas de un tema (o de una sección entera): con muchas páginas trae un filtro que no distingue tildes, muestra
// primero las primeras y agrega más por tandas. Todas las filas van en el documento (aunque no se vean) para que las páginas
// sigan siendo enlaces que cualquier buscador puede recorrer.
export function ListaPaginas({ filas, etiqueta }: { filas: Fila[]; etiqueta: string }) {
  const [q, setQ] = useState("");
  const [max, setMax] = useState(TANDA);
  const idFiltro = useId();
  const total = filas.length;
  // El campo responde al instante; la lista (que puede tener cientos de filas) se actualiza un momento después.
  const qd = useDeferredValue(q);
  const { visibles, coinciden } = useMemo(() => filasVisibles(filas, qd), [filas, qd]);
  const ps = useMemo(() => palabras(qd), [qd]);
  const enOrden = useMemo(() => filas.filter((f) => visibles.has(f.id)), [filas, visibles]);
  const mostradas = useMemo(() => new Set(enOrden.slice(0, max).map((f) => f.id)), [enOrden, max]);
  const faltan = Math.max(0, enOrden.length - max);
  const filtrando = ps.length > 0;

  // El árbol (hijos de cada fila) y cuántas filas se ven debajo de cada una.
  const { raiz, hijos, debajo } = useMemo(() => {
    const hijos: number[][] = filas.map(() => []);
    const raiz: number[] = [];
    for (const f of filas) (f.padre === -1 ? raiz : hijos[f.padre]).push(f.id);
    const debajo: number[] = filas.map(() => 0);
    for (let i = filas.length - 1; i >= 0; i--) {
      const p = filas[i].padre;
      if (p !== -1 && mostradas.has(i)) debajo[p] += 1 + debajo[i];
    }
    return { raiz, hijos, debajo };
  }, [filas, mostradas]);

  const columnas = (n: number) => (n <= 5 ? 1 : n <= 14 ? 2 : 3);
  // Cuántas filas hay debajo de un grupo. Sin filtro se cuenta el grupo completo (así las columnas no cambian al pedir "mostrar
  // más"); con filtro, solo lo que coincide.
  const bajo = (id: number) => (filtrando ? debajo[id] : filas[id].debajo);
  // Las filas sueltas y los grupos chicos se reparten en columnas; los grupos grandes van aparte, a todo el ancho.
  const unidades = raiz.filter((id) => (!filtrando || mostradas.has(id)) && !(bajo(id) > GRUPO_GRANDE)).reduce((a, id) => a + 1 + bajo(id), 0);

  const nodo = (id: number): ReactNode => {
    const f = filas[id];
    const verla = mostradas.has(id);
    const grupo = hijos[id].length > 0;
    const grande = grupo && f.nivel === 0 && bajo(id) > GRUPO_GRANDE;
    const texto = filtrando ? tramos(f.label, ps).map((t, i) => (t.marca ? <mark key={i} className="tm-mk">{t.t}</mark> : t.t)) : f.label;
    const Icono = f.externo ? ArrowUpRight : grupo ? FolderOpen : FileText;
    const cuerpo = (
      <>
        <Icono size={15} aria-hidden className="tm-ic" />
        <span className="tm-lb">{texto}</span>
        {grupo && <span className="tm-bd" aria-label={`${f.debajo} páginas dentro`}>{f.debajo}</span>}
      </>
    );
    return (
      <li key={id} className="tm-fila" data-g={grupo ? 1 : 0} data-big={grande ? 1 : 0} hidden={!verla}>
        {f.href ? (
          f.externo ? (
            <a href={f.href} target="_blank" rel="noopener noreferrer">{cuerpo}</a>
          ) : (
            <Link href={f.href}>{cuerpo}</Link>
          )
        ) : (
          <span className="tm-sinpag">{cuerpo}</span>
        )}
        {grupo && (
          <ul className="tm-filas tm-sub" data-cols={columnas(bajo(id))}>
            {hijos[id].map(nodo)}
          </ul>
        )}
      </li>
    );
  };

  return (
    <div className="tm-lp">
      {total >= FILTRO_DESDE && (
        <div className="tm-filtro">
          <label htmlFor={idFiltro} className="sr-only">Filtrar las {total} páginas de {etiqueta}</label>
          <Search size={17} aria-hidden />
          <input
            id={idFiltro}
            type="search"
            value={q}
            autoComplete="off"
            enterKeyHint="search"
            placeholder={`Filtrar las ${total} páginas…`}
            onChange={(e) => {
              setQ(e.target.value);
              setMax(TANDA);
            }}
            onKeyDown={(e) => {
              // Escape borra el filtro; si ya está vacío, deja que el panel se cierre.
              if (e.key === "Escape" && q) {
                e.stopPropagation();
                setQ("");
              }
            }}
          />
          {q && (
            <button type="button" className="tm-borrar" aria-label="Borrar el filtro" onClick={() => setQ("")}>
              <X size={16} aria-hidden />
            </button>
          )}
        </div>
      )}
      <div className="tm-cuenta" role="status" aria-live="polite">
        {filtrando ? (coinciden === 0 ? `Ninguna página coincide con «${qd.trim()}».` : `${coinciden} de ${total} páginas`) : `${total} ${total === 1 ? "página" : "páginas"}`}
      </div>

      {filtrando && coinciden === 0 && (
        <button type="button" className="tm-btn-g" onClick={() => setQ("")}>Borrar el filtro</button>
      )}

      <ul className="tm-filas" data-cols={columnas(unidades)}>
        {raiz.map(nodo)}
      </ul>

      {faltan > 0 && (
        <div className="tm-mas">
          <button type="button" className="tm-btn-g" onClick={() => setMax((m) => m + TANDA)}>
            Mostrar {Math.min(TANDA, faltan)} más <span aria-hidden>·</span> faltan {faltan}
          </button>
          {faltan > TANDA && (
            <button type="button" className="tm-btn-t" onClick={() => setMax(enOrden.length)}>
              Mostrar todas
            </button>
          )}
        </div>
      )}
    </div>
  );
}
