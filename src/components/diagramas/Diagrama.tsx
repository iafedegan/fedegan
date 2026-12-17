"use client";

import Link from "next/link";
import { Fragment, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { ArrowDown, ArrowRight, ArrowUpDown, Bandage, ChevronLeft, ChevronRight, Gavel, HeartHandshake, LayoutGrid, PiggyBank, Presentation, RefreshCw, Siren } from "lucide-react";
import { DIAGRAMAS, type Diagrama as Datos } from "@/content/diagramas";
import "./diagramas.css";

// Diagramas que en el portal anterior eran imágenes. Todos se leen en cualquier ancho: los de varias columnas
// usan consultas de contenedor, así que se acomodan al espacio real del texto y no solo al de la pantalla.

type De<T extends Datos["tipo"]> = Extract<Datos, { tipo: T }>;

/** Flechas izquierda/derecha, Inicio y Fin entre las pestañas de una lista. */
function teclasPestanas(e: KeyboardEvent<HTMLDivElement>, actual: number, total: number, elegir: (n: number) => void) {
  const mapa: Record<string, number> = { ArrowRight: actual + 1, ArrowLeft: actual - 1, Home: 0, End: total - 1 };
  if (!(e.key in mapa)) return;
  e.preventDefault();
  const n = (mapa[e.key] + total) % total;
  elegir(n);
  (e.currentTarget.querySelectorAll<HTMLButtonElement>("[role=tab]")[n])?.focus();
}

function Pestanas({ etiquetas, actual, elegir, nombre, id, numerar = false }: { etiquetas: string[]; actual: number; elegir: (n: number) => void; nombre: string; id: string; numerar?: boolean }) {
  const barra = useRef<HTMLDivElement>(null);
  // La pestaña elegida (también con «anterior / siguiente») queda a la vista dentro de la barra, sin mover la página.
  useEffect(() => {
    const b = barra.current;
    const t = b?.querySelectorAll<HTMLElement>("[role=tab]")[actual];
    if (!b || !t) return;
    const izq = t.offsetLeft - b.offsetLeft;
    if (izq < b.scrollLeft || izq + t.offsetWidth > b.scrollLeft + b.clientWidth) b.scrollTo({ left: izq - 8, behavior: "smooth" });
  }, [actual]);
  return (
    <div className="dg-tabs" role="tablist" aria-label={nombre} ref={barra} onKeyDown={(e) => teclasPestanas(e, actual, etiquetas.length, elegir)}>
      {etiquetas.map((t, n) => (
        <button
          key={t + n}
          type="button"
          role="tab"
          id={`${id}-t${n}`}
          aria-selected={n === actual}
          aria-controls={`${id}-p`}
          tabIndex={n === actual ? 0 : -1}
          onClick={() => elegir(n)}
        >
          {numerar && <span className="dg-tab-n" aria-hidden>{n + 1}</span>}
          <span>{t}</span>
        </button>
      ))}
    </div>
  );
}

function Anterior({ actual, total, elegir, que }: { actual: number; total: number; elegir: (n: number) => void; que: string }) {
  return (
    <div className="dg-nav">
      <button type="button" onClick={() => elegir((actual - 1 + total) % total)} aria-label={`${que} anterior`}>
        <ChevronLeft size={16} aria-hidden />
      </button>
      <span>
        {actual + 1} de {total}
      </span>
      <button type="button" onClick={() => elegir((actual + 1) % total)} aria-label={`${que} siguiente`}>
        <ChevronRight size={16} aria-hidden />
      </button>
    </div>
  );
}

const unir = (t: string[]) => (t.length < 2 ? t.join("") : `${t.slice(0, -1).join(", ")} y ${t[t.length - 1]}`);

// ── Organigrama por niveles ───────────────────────────────────────────
function Niveles({ d, id }: { d: De<"niveles">; id: string }) {
  const [v, setV] = useState(0);
  const [sel, setSel] = useState<[number, number] | "apoyo" | null>(null);
  const ver = d.versiones[v];
  const titulos = (n: number) => (ver.niveles[n] ?? []).map((c) => c.titulo);

  let info = "Toque un área para ver de quién depende y qué tiene a su cargo.";
  if (sel === "apoyo" && ver.apoyo) info = `${ver.apoyo.caja.titulo}: apoya a ${unir(titulos(ver.apoyo.despues))}.`;
  else if (Array.isArray(sel)) {
    const [n, i] = sel;
    const caja = ver.niveles[n]?.[i];
    if (caja) {
      const arriba = n > 0 ? `Depende de ${unir(titulos(n - 1))}.` : "Es la instancia superior.";
      const abajo = n < ver.niveles.length - 1 ? ` Tiene a su cargo ${unir(titulos(n + 1))}.` : "";
      info = `${caja.titulo}. ${arriba}${abajo}`;
    }
  }
  const nivelSel = Array.isArray(sel) ? sel[0] : sel === "apoyo" && ver.apoyo ? ver.apoyo.despues + 0.5 : -1;

  const cambiar = (n: number) => {
    setV(n);
    setSel(null);
  };

  return (
    <>
      {d.versiones.length > 1 && <Pestanas etiquetas={d.versiones.map((x) => x.etiqueta)} actual={v} elegir={cambiar} nombre="Versión del organigrama" id={id} />}
      <div className="dg-niveles" id={`${id}-p`} role={d.versiones.length > 1 ? "tabpanel" : undefined} aria-labelledby={d.versiones.length > 1 ? `${id}-t${v}` : undefined}>
        {ver.niveles.map((fila, n) => (
          <Fragment key={`${v}-${n}`}>
            <ol className={`dg-nivel c${Math.min(fila.length, 4)}${fila.length > 1 ? " multi" : ""}${n === 0 ? " tope" : ""}`} style={{ "--cols": Math.min(fila.length, 4) } as CSSProperties}>
              {fila.map((c, i) => {
                const es = Array.isArray(sel) && sel[0] === n && sel[1] === i;
                return (
                  <li key={c.titulo}>
                    <button type="button" className={`dg-caja${es ? " es-sel" : ""}${n < nivelSel ? " en-ruta" : ""}`} aria-pressed={es} onClick={() => setSel(es ? null : [n, i])}>
                      {c.nota && <span className="dg-caja-nota">{c.nota}</span>}
                      <span className="dg-caja-t">{c.titulo}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
            {ver.apoyo?.despues === n && (
              <div className="dg-apoyo">
                <button type="button" className={`dg-caja${sel === "apoyo" ? " es-sel" : ""}`} aria-pressed={sel === "apoyo"} onClick={() => setSel(sel === "apoyo" ? null : "apoyo")}>
                  {ver.apoyo.caja.nota && <span className="dg-caja-nota">{ver.apoyo.caja.nota}</span>}
                  <span className="dg-caja-t">{ver.apoyo.caja.titulo}</span>
                </button>
              </div>
            )}
          </Fragment>
        ))}
      </div>
      <p className="dg-info" aria-live="polite">
        {info}
      </p>
    </>
  );
}

// ── Tarjetas numeradas ────────────────────────────────────────────────
const ICONOS: Record<string, ReactNode> = {
  recursos: <PiggyBank size={26} aria-hidden />,
  prevenir: <Bandage size={26} aria-hidden />,
  competencias: <Presentation size={26} aria-hidden />,
  autocuidado: <HeartHandshake size={26} aria-hidden />,
  emergencias: <Siren size={26} aria-hidden />,
  norma: <Gavel size={26} aria-hidden />,
};

function Tarjetas({ d }: { d: De<"tarjetas"> }) {
  return (
    <ol className={`dg-tarjetas tono-${d.tono}`}>
      {d.tarjetas.map((t, n) => (
        <li key={t.titulo} className="dg-tarjeta" style={{ "--i": n } as CSSProperties}>
          <span className="dg-tarjeta-n" aria-hidden>
            {n + 1}
          </span>
          {t.icono && <span className="dg-tarjeta-ico">{ICONOS[t.icono]}</span>}
          <span className="dg-tarjeta-t">{t.titulo}</span>
          {t.cifra && <span className="dg-tarjeta-cifra">{t.cifra}</span>}
          {t.texto && <span className="dg-tarjeta-x">{t.texto}</span>}
        </li>
      ))}
    </ol>
  );
}

// ── Ciclo ─────────────────────────────────────────────────────────────
function Ciclo({ d }: { d: De<"ciclo"> }) {
  const [sel, setSel] = useState(0);
  const n = d.pasos.length;
  const R = 40;
  const pos = (i: number) => {
    const a = ((-90 + (i * 360) / n) * Math.PI) / 180;
    return { x: 50 + R * Math.cos(a), y: 50 + R * Math.sin(a), a };
  };
  // Arcos entre pasos, con un margen para no tapar las tarjetas.
  const margen = Math.min(15, 180 / n) * (Math.PI / 180);
  const arcos = d.pasos.map((_, i) => {
    const a0 = pos(i).a + margen;
    const a1 = pos(i + 1).a - margen;
    const p = (a: number) => `${(50 + R * Math.cos(a)).toFixed(2)} ${(50 + R * Math.sin(a)).toFixed(2)}`;
    return `M ${p(a0)} A ${R} ${R} 0 0 1 ${p(a1)}`;
  });
  const paso = d.pasos[sel];
  return (
    <>
      <div className="dg-anillo" style={{ "--n": n } as CSSProperties}>
        <svg viewBox="0 0 100 100" aria-hidden className="dg-anillo-svg">
          <defs>
            <marker id={`flecha-${n}`} viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" />
            </marker>
          </defs>
          {arcos.map((p, i) => (
            <path key={i} d={p} className={i === sel ? "activo" : undefined} markerEnd={`url(#flecha-${n})`} />
          ))}
        </svg>
        {d.pasos.map((p, i) => {
          const { x, y } = pos(i);
          return (
            <button
              key={p.titulo}
              type="button"
              className={`dg-anillo-paso${i === sel ? " es-sel" : ""}`}
              style={{ left: `${x}%`, top: `${y}%` }}
              aria-pressed={i === sel}
              onClick={() => setSel(i)}
              onMouseEnter={() => setSel(i)}
            >
              <span className="dg-anillo-n">{i + 1}</span>
              <span>{p.titulo}</span>
            </button>
          );
        })}
        <div className="dg-anillo-centro" aria-live="polite">
          <RefreshCw size={18} aria-hidden />
          <strong>{d.centro}</strong>
          <span className="dg-anillo-sel">
            {paso.etiqueta && <em>{paso.etiqueta}</em>}
            {paso.titulo}
          </span>
          <Anterior actual={sel} total={n} elegir={setSel} que="Paso" />
        </div>
      </div>
      <ol className="dg-pasos">
        {d.pasos.map((p, i) => (
          <li key={p.titulo}>
            <span className="dg-pasos-n" aria-hidden>
              {i + 1}
            </span>
            <span>
              {p.etiqueta && <em>{p.etiqueta}</em>}
              {p.titulo}
            </span>
          </li>
        ))}
        <li className="dg-pasos-vuelta" aria-hidden>
          <RefreshCw size={15} /> Vuelve a empezar
        </li>
      </ol>
      {d.notas && (
        <ul className="dg-notas">
          {d.notas.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      )}
    </>
  );
}

// ── Fases con subprocesos ─────────────────────────────────────────────
function Fases({ d, id }: { d: De<"fases">; id: string }) {
  const [sel, setSel] = useState(0);
  const [todas, setTodas] = useState(false);
  const f = d.fases[sel];
  return (
    <>
      <div className="dg-barra">
        {!todas && <Pestanas etiquetas={d.fases.map((x) => x.titulo)} actual={sel} elegir={setSel} nombre="Fases" id={id} numerar />}
        <button type="button" className="dg-boton" aria-pressed={todas} onClick={() => setTodas(!todas)}>
          <LayoutGrid size={15} aria-hidden /> {todas ? "Ver por fase" : `Ver las ${d.fases.length} fases juntas`}
        </button>
      </div>
      {todas ? (
        <div className="dg-tablero" tabIndex={0} aria-label="Todas las fases; desplace a los lados para ver más">
          {d.fases.map((x, n) => (
            <section key={x.titulo} className="dg-columna">
              <h4>
                <span className="dg-tab-n" aria-hidden>
                  {n + 1}
                </span>
                {x.titulo}
              </h4>
              <ol>
                {x.pasos.map((p, m) => (
                  <li key={p}>
                    <b>
                      {n + 1}.{m + 1}
                    </b>{" "}
                    {p}
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>
      ) : (
        <div className="dg-panel" id={`${id}-p`} role="tabpanel" aria-labelledby={`${id}-t${sel}`}>
          <div className="dg-panel-cab">
            <p>
              <span>Fase {sel + 1}</span> {f.titulo}
            </p>
            <Anterior actual={sel} total={d.fases.length} elegir={setSel} que="Fase" />
          </div>
          <ol className="dg-sub" key={sel}>
            {f.pasos.map((p, m) => (
              <li key={p} style={{ "--i": m } as CSSProperties}>
                <b>
                  {sel + 1}.{m + 1}
                </b>
                <span>{p}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </>
  );
}

// ── Mapa de procesos ──────────────────────────────────────────────────
function Extremo({ titulo, pares }: { titulo: string; pares: [string, string][] }) {
  return (
    <div className="dg-extremo">
      <span className="dg-extremo-t">{titulo}</span>
      {pares.map(([a, b]) => (
        <p key={a + b}>
          <strong>{a}</strong>
          <ArrowUpDown size={16} aria-hidden />
          <span>{b}</span>
        </p>
      ))}
    </div>
  );
}

function Procesos({ d }: { d: De<"procesos"> }) {
  return (
    <div className="dg-mapa">
      <Extremo titulo="Entradas" pares={d.entradas} />
      <span className="dg-flujo" aria-hidden>
        <ArrowRight size={20} className="h" />
        <ArrowDown size={20} className="v" />
      </span>
      <div className="dg-macro">
        {d.grupos.map((g) => (
          <section key={g.titulo} className={`dg-grupo g-${g.clase}`}>
            <h4>{g.titulo}</h4>
            <ul>
              {g.procesos.map((p) => (
                <li key={p.nombre} className={p.principal ? "principal" : undefined}>
                  {p.href ? (
                    <Link href={p.href} className="dg-proc">
                      {p.nombre} <ArrowRight size={14} aria-hidden />
                    </Link>
                  ) : (
                    <span className="dg-proc">{p.nombre}</span>
                  )}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <span className="dg-flujo" aria-hidden>
        <ArrowRight size={20} className="h" />
        <ArrowDown size={20} className="v" />
      </span>
      <Extremo titulo="Salidas" pares={d.salidas} />
    </div>
  );
}

// ── Línea de tiempo ───────────────────────────────────────────────────
function Linea({ d, id }: { d: De<"linea">; id: string }) {
  const [sel, setSel] = useState(0);
  const pista = useRef<HTMLOListElement>(null);
  const ir = (n: number) => {
    setSel(n);
    const el = pista.current?.children[n] as HTMLElement | undefined;
    const caja = pista.current;
    if (el && caja) caja.scrollTo({ left: el.offsetLeft - caja.offsetLeft - 8, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  const alDesplazar = () => {
    const caja = pista.current;
    if (!caja) return;
    const hijos = Array.from(caja.children) as HTMLElement[];
    const borde = caja.scrollLeft + 24;
    let n = 0;
    hijos.forEach((h, i) => {
      if (h.offsetLeft - caja.offsetLeft <= borde) n = i;
    });
    if (caja.scrollLeft + caja.clientWidth >= caja.scrollWidth - 4) n = hijos.length - 1;
    if (n !== sel) setSel(n);
  };
  return (
    <>
      <Pestanas etiquetas={d.hitos.map((h) => h.anio)} actual={sel} elegir={ir} nombre="Año" id={id} />
      <ol className="dg-linea-pista" ref={pista} onScroll={alDesplazar} id={`${id}-p`} tabIndex={0} aria-label={`${d.titulo}; desplace a los lados para ver más años`}>
        {d.hitos.map((h, n) => (
          <li key={h.anio} className={n === sel ? "es-sel" : undefined}>
            <span className="dg-linea-anio">{h.anio}</span>
            {h.puntos.map((p) => (
              <p key={p.cifra + p.texto}>
                <strong>{p.cifra}</strong> {p.texto}
              </p>
            ))}
          </li>
        ))}
      </ol>
    </>
  );
}

// ── Tabla ─────────────────────────────────────────────────────────────
const Celda = ({ v }: { v: string | string[] }) =>
  Array.isArray(v) ? (
    <ul>
      {v.map((x) => (
        <li key={x}>{x}</li>
      ))}
    </ul>
  ) : (
    <>{v}</>
  );

function Tabla({ d }: { d: De<"tabla"> }) {
  // Filas consecutivas con la misma primera celda se agrupan (rowspan en la tabla, una ficha por grupo en celular).
  const grupos: { cabeza: string | string[]; filas: (string | string[])[][] }[] = [];
  for (const f of d.filas) {
    const ult = grupos[grupos.length - 1];
    if (d.agrupar && ult && JSON.stringify(ult.cabeza) === JSON.stringify(f[0])) ult.filas.push(f);
    else grupos.push({ cabeza: f[0], filas: [f] });
  }
  return (
    <>
      <div className="dg-tabla-ancha">
        <table>
          <thead>
            <tr>
              {d.columnas.map((c) => (
                <th key={c} scope="col">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {grupos.map((g, gi) =>
              g.filas.map((f, fi) => (
                <tr key={`${gi}-${fi}`} className={fi === 0 ? "inicio" : undefined}>
                  {fi === 0 && (
                    <th scope="row" rowSpan={g.filas.length}>
                      <Celda v={g.cabeza} />
                    </th>
                  )}
                  {f.slice(1).map((c, ci) => (
                    <td key={ci}>
                      <Celda v={c} />
                    </td>
                  ))}
                </tr>
              )),
            )}
          </tbody>
        </table>
      </div>
      <ol className="dg-tabla-fichas">
        {grupos.map((g, gi) => (
          <li key={gi}>
            <p className="dg-ficha-cab">
              <span>{d.columnas[0]}</span>
              <Celda v={g.cabeza} />
            </p>
            {g.filas.map((f, fi) => (
              <dl key={fi}>
                {f.slice(1).map((c, ci) => (
                  <div key={ci}>
                    <dt>{d.columnas[ci + 1]}</dt>
                    <dd>
                      <Celda v={c} />
                    </dd>
                  </div>
                ))}
              </dl>
            ))}
          </li>
        ))}
      </ol>
      {d.nota && <p className="dg-pie">{d.nota}</p>}
    </>
  );
}

// ── Cadena del sector ─────────────────────────────────────────────────
function Cadena({ d }: { d: De<"cadena"> }) {
  return (
    <div className="dg-cadena">
      <p className="dg-cadena-origen">{d.origen}</p>
      <ol>
        {d.eslabones.map((e, n) => (
          <li key={e.nombre}>
            {n > 0 && (
              <span className="dg-cadena-enlace">
                <ArrowDown size={14} aria-hidden /> {d.enlace}
              </span>
            )}
            <div className="dg-cadena-fila">
              <strong>{e.nombre}</strong>
              <ArrowRight size={16} aria-hidden className="dg-cadena-fl" />
              <span>{e.productos}</span>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

// ── Ejes temáticos ────────────────────────────────────────────────────
function Ejes({ d }: { d: De<"ejes"> }) {
  return (
    <>
      <div className="dg-ejes-cab">
        {d.actores.map((a, n) => (
          <Fragment key={a}>
            {n === 1 && <span className="dg-ejes-centro">{d.centro}</span>}
            <span className="dg-ejes-actor">{a}</span>
          </Fragment>
        ))}
      </div>
      <ol className="dg-ejes">
        {d.ejes.map((e, n) => (
          <li key={e.titulo} style={{ "--i": n } as CSSProperties}>
            <strong>{e.titulo}</strong>
            <span>{e.texto}</span>
          </li>
        ))}
      </ol>
    </>
  );
}

// ── Comparativa actual / futura ───────────────────────────────────────
function Comparativa({ d }: { d: De<"comparativa"> }) {
  return (
    <ul className="dg-comp">
      <li className="dg-comp-cab" aria-hidden>
        <span />
        <span>{d.antes}</span>
        <span>{d.despues}</span>
      </li>
      {d.filas.map((f) => {
        const max = Math.max(f.a, f.b) || 1;
        const ancho = (x: number) => `${Math.max(4, (x / max) * 100)}%`;
        return (
          <li key={f.indicador}>
            <strong>{f.indicador}</strong>
            <span className="dg-comp-v antes">
              <em>{d.antes}</em>
              <i style={{ width: ancho(f.a) }} />
              {f.antes}
            </span>
            <span className="dg-comp-v despues">
              <em>{d.despues}</em>
              <i style={{ width: ancho(f.b) }} />
              {f.despues}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

// ── Iniciativas ───────────────────────────────────────────────────────
function Iniciativas({ d, id }: { d: De<"iniciativas">; id: string }) {
  const [sel, setSel] = useState(0);
  const ini = d.iniciativas[sel];
  return (
    <>
      <Pestanas etiquetas={d.iniciativas.map((x) => x.titulo)} actual={sel} elegir={setSel} nombre="Iniciativa" id={id} numerar />
      <div className="dg-panel" id={`${id}-p`} role="tabpanel" aria-labelledby={`${id}-t${sel}`}>
        <div className="dg-panel-cab">
          <p>
            <span>Iniciativa {sel + 1}</span> {ini.titulo}
          </p>
          <Anterior actual={sel} total={d.iniciativas.length} elegir={setSel} que="Iniciativa" />
        </div>
        <div className="dg-ini" key={sel}>
          {ini.ejes.map((e) => (
            <section key={e.eje}>
              <h4>{e.eje}</h4>
              <ul>
                {e.lineas.map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </>
  );
}

export function Diagrama({ id }: { id: string }) {
  const d = DIAGRAMAS[id];
  if (!d || d.tipo === "oculto") return null;
  const uid = `dg-${id}`;
  let cuerpo: ReactNode = null;
  switch (d.tipo) {
    case "niveles": cuerpo = <Niveles d={d} id={uid} />; break;
    case "tarjetas": cuerpo = <Tarjetas d={d} />; break;
    case "ciclo": cuerpo = <Ciclo d={d} />; break;
    case "fases": cuerpo = <Fases d={d} id={uid} />; break;
    case "procesos": cuerpo = <Procesos d={d} />; break;
    case "linea": cuerpo = <Linea d={d} id={uid} />; break;
    case "tabla": cuerpo = <Tabla d={d} />; break;
    case "cadena": cuerpo = <Cadena d={d} />; break;
    case "ejes": cuerpo = <Ejes d={d} />; break;
    case "comparativa": cuerpo = <Comparativa d={d} />; break;
    case "iniciativas": cuerpo = <Iniciativas d={d} id={uid} />; break;
  }
  return (
    <figure className={`dg dg-t-${d.tipo}`}>
      <figcaption className="dg-titulo">{d.titulo}</figcaption>
      {cuerpo}
    </figure>
  );
}
