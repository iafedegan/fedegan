"use client";

import { Fragment, useCallback, useEffect, useId, useMemo, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, ChevronDown, X } from "lucide-react";
import { ListaPaginas } from "@/components/legacy/ListaPaginas";
import { aplanar, type Tema } from "@/components/legacy/temas";

const two = (n: number) => String(n).padStart(2, "0");
const verOcultar = (abierto: boolean, n: number) => `${abierto ? "Ocultar" : "Ver"} ${n === 1 ? "la página" : `las ${n} páginas`}`;

type Vinculo = { href: string; externo?: boolean; className?: string; titulo?: string; children: React.ReactNode };
function Vinculo({ href, externo, className, titulo, children }: Vinculo) {
  return externo ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className} title={titulo}>{children}</a>
  ) : (
    <Link href={href} className={className} title={titulo}>{children}</Link>
  );
}

// Fichas de los temas de una sección. Cada ficha lleva a la página del tema y, si el tema trae más páginas, muestra las
// primeras y un botón que abre la lista completa justo debajo de la fila de la ficha (sin tapar nada ni salirse de la página).
export function TemasGrid({ temas }: { temas: Tema[] }) {
  const n = temas.length;
  const base = useId();
  const [abierto, setAbierto] = useState<number | null>(null);
  const [porFila, setPorFila] = useState(1);
  const grid = useRef<HTMLDivElement>(null);
  const tarjetas = useRef<(HTMLElement | null)[]>([]);
  const paneles = useRef<(HTMLElement | null)[]>([]);
  const botones = useRef<(HTMLButtonElement | null)[]>([]);
  // El árbol de cada tema ya aplanado, una sola vez.
  const filas = useMemo(() => temas.map((t) => aplanar(t.hijos)), [temas]);

  // Cuántas fichas caben por fila ahora (una en celular, dos en tableta, tres en escritorio): la lista se abre debajo de la
  // fila de la ficha elegida. Se cuenta cuántas fichas empiezan a la misma altura que la primera.
  useEffect(() => {
    const el = grid.current;
    if (!el) return;
    const medir = () => {
      // Se mide la celda de la cuadrícula (no la ficha): la animación de entrada mueve la ficha y cambia su punto de referencia.
      const celdas = tarjetas.current.map((t) => t?.parentElement).filter((c): c is HTMLElement => !!c);
      if (celdas.length === 0) return;
      const arriba = celdas[0].offsetTop;
      setPorFila(Math.max(1, celdas.filter((c) => c.offsetTop === arriba).length));
    };
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // La muesca de la lista abierta apunta al centro de la ficha que la abrió, esté donde esté en la fila.
  useEffect(() => {
    if (abierto === null) return;
    const poner = () => {
      const tarjeta = tarjetas.current[abierto];
      const caja = paneles.current[abierto]?.parentElement;
      if (!tarjeta || !caja) return;
      const a = tarjeta.getBoundingClientRect();
      const b = caja.getBoundingClientRect();
      caja.style.setProperty("--flecha", `${Math.round(a.left + a.width / 2 - b.left)}px`);
    };
    poner();
    const ro = new ResizeObserver(poner);
    if (grid.current) ro.observe(grid.current);
    return () => ro.disconnect();
  }, [abierto, porFila]);

  // Al abrir: el foco pasa a la lista (para quien usa teclado o lector de pantalla) y, si quedó muy abajo, se sube la ficha.
  useEffect(() => {
    if (abierto === null) return;
    const panel = paneles.current[abierto];
    const tarjeta = tarjetas.current[abierto];
    if (!panel || !tarjeta) return;
    panel.focus({ preventScroll: true });
    const reducir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (panel.getBoundingClientRect().top > window.innerHeight * 0.6 || tarjeta.getBoundingClientRect().top < 72) {
      tarjeta.scrollIntoView({ behavior: reducir ? "auto" : "smooth", block: "start" });
    }
  }, [abierto]);

  const cerrar = useCallback((devolverFoco: boolean) => {
    setAbierto((a) => {
      if (a !== null && devolverFoco) botones.current[a]?.focus();
      return null;
    });
  }, []);

  // En escritorio (tres por fila) la última fila incompleta queda centrada, con las fichas del mismo tamaño que las demás.
  const resto = n >= 5 ? n % 3 : 0;

  return (
    <div className="tm-wrap">
      <div ref={grid} className="tm-grid" data-n={n} data-odd={n % 2 === 1 ? "" : undefined}>
        {temas.map((t, i) => {
          const hay = t.hijos.length > 0;
          const esta = abierto === i;
          const idPanel = `${base}-p${i}`;
          const idTitulo = `${base}-t${i}`;
          const vista = t.hijos.slice(0, 3);
          const estilo = { "--i": Math.min(i, 11) } as CSSProperties;
          const huerfana = resto === 1 && i === n - 1 ? "solo" : resto === 2 && i === n - 2 ? "par1" : resto === 2 && i === n - 1 ? "par2" : undefined;
          return (
            <Fragment key={`${t.titulo}-${i}`}>
              <div className="tm-li" data-k={i % 4} data-last={i === n - 1 ? "" : undefined} data-r3={huerfana} style={estilo}>
                <article ref={(el) => { tarjetas.current[i] = el; }} className="tm-card" data-open={esta} data-sin-pagina={t.href ? undefined : ""}>
                  <div className="tm-top">
                    <span className="tm-no" aria-hidden>{two(i + 1)}</span>
                    {t.href && <span className="tm-go" aria-hidden>{t.externo ? <ArrowUpRight size={18} /> : <ArrowRight size={18} />}</span>}
                  </div>
                  {/* div con rol de encabezado: dentro de un artículo, las reglas de h3 y p del texto no deben tocar las fichas */}
                  <div role="heading" aria-level={3} className="tm-name">
                    {t.href ? <Vinculo href={t.href} externo={t.externo} className="tm-stretch">{t.titulo}</Vinculo> : t.titulo}
                  </div>
                  {t.texto && <div className="tm-text">{t.texto}</div>}
                  {hay && (
                    <ul className="tm-prev" aria-label={`Primeras páginas de ${t.titulo}`}>
                      {vista.map((h, j) => (
                        <li key={`${h.label}-${j}`}>
                          {h.href ? (
                            <Vinculo href={h.href} externo={h.externo} titulo={h.label}><span className="tm-pl">{h.label}</span></Vinculo>
                          ) : (
                            <span className="tm-sp"><span className="tm-pl">{h.label}</span></span>
                          )}
                        </li>
                      ))}
                      {t.total > vista.length && <li className="tm-prev-mas">y {t.total - vista.length} más</li>}
                    </ul>
                  )}
                  <div className="tm-foot">
                    {hay ? (
                      <button
                        ref={(el) => { botones.current[i] = el; }}
                        type="button"
                        className="tm-toggle"
                        aria-expanded={esta}
                        aria-controls={idPanel}
                        onClick={() => setAbierto(esta ? null : i)}
                      >
                        {verOcultar(esta, t.total)}
                        <ChevronDown size={16} aria-hidden />
                      </button>
                    ) : (
                      <span className="tm-abrir">
                        {t.externo ? "Sitio externo" : "Abrir"} {t.externo ? <ArrowUpRight size={15} aria-hidden /> : <ArrowRight size={15} aria-hidden />}
                      </span>
                    )}
                  </div>
                </article>
              </div>

              {hay && (
                <div
                  className="tm-pw"
                  data-k={i % 4}
                  hidden={!esta}
                  style={esta ? ({ gridRow: Math.floor(i / porFila) + 2 } as CSSProperties) : undefined}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") {
                      e.stopPropagation();
                      cerrar(true);
                    }
                  }}
                >
                  <section
                    ref={(el) => { paneles.current[i] = el; }}
                    id={idPanel}
                    className="tm-panel"
                    tabIndex={-1}
                    aria-labelledby={idTitulo}
                  >
                    <div className="tm-ph">
                      <div className="tm-pi">
                        <div className="tm-pk">Dentro del tema {two(i + 1)}</div>
                        <div id={idTitulo} role="heading" aria-level={3} className="tm-pt">{t.titulo}</div>
                      </div>
                      <div className="tm-pa">
                        {t.href && (
                          <Vinculo href={t.href} externo={t.externo} className="tm-btn">
                            Abrir la página del tema {t.externo ? <ArrowUpRight size={15} aria-hidden /> : <ArrowRight size={15} aria-hidden />}
                          </Vinculo>
                        )}
                        <button type="button" className="tm-x" aria-label={`Cerrar la lista de ${t.titulo}`} onClick={() => cerrar(true)}>
                          <X size={18} aria-hidden />
                        </button>
                      </div>
                    </div>
                    <ListaPaginas filas={filas[i]} etiqueta={t.titulo} />
                    <div className="tm-pf">
                      <button type="button" className="tm-btn-t" onClick={() => cerrar(true)}>
                        Cerrar la lista
                      </button>
                    </div>
                  </section>
                </div>
              )}
            </Fragment>
          );
        })}
      </div>
    </div>
  );
}

// Cuando hay demasiados temas para fichas (cientos), el listado entero es una sola lista con filtro.
export function TemasLista({ temas, etiqueta }: { temas: Tema[]; etiqueta: string }) {
  const filas = useMemo(() => aplanar(temas.map((t) => ({ label: t.titulo, href: t.href, externo: t.externo, hijos: t.hijos }))), [temas]);
  return (
    <div className="tm-wrap">
      <div className="tm-listbox" data-k="0">
        <ListaPaginas filas={filas} etiqueta={etiqueta} />
      </div>
    </div>
  );
}
