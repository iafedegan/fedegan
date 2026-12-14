"use client";

import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent } from "react";
import { ChevronDown, ChevronsDownUp, ChevronsUpDown, Minus, Plus } from "lucide-react";
import { ORGANIGRAMA, TIPOS, type Nodo, type TipoNodo } from "@/content/organigrama";
import { iniciales } from "./datos";

const ZOOM_MIN = 0.5;
const ZOOM_MAX = 1.4;
const acotar = (z: number) => Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, z));

type Ctx = {
  seleccion: string;
  /** Nodos en la línea de mando del seleccionado (incluido él). */
  ruta: Set<string>;
  abierto: (id: string) => boolean;
  onAlternar: (id: string) => void;
  onElegir: (id: string) => void;
};

function Caja({ n, c }: { n: Nodo; c: Ctx }) {
  const hijos = n.hijos?.length ?? 0;
  const abierto = c.abierto(n.id);
  return (
    <div className={`org-caja t-${n.tipo}${c.seleccion === n.id ? " es-sel" : ""}${c.ruta.has(n.id) ? " en-ruta" : ""}`} data-nodo={n.id}>
      <button type="button" className="org-card" aria-pressed={c.seleccion === n.id} onClick={() => c.onElegir(n.id)}>
        <span className="org-tipo">{TIPOS[n.tipo]}</span>
        <span className="org-area">{n.area}</span>
        {n.persona ? (
          <span className="org-quien">
            <span className="org-av" aria-hidden>{iniciales(n.persona)}</span>
            <span>{n.persona}</span>
          </span>
        ) : (
          n.cargo && <span className="org-nota">{n.cargo}</span>
        )}
      </button>
      {hijos > 1 && (
        <button type="button" className="org-abrir" aria-expanded={abierto} aria-label={`${abierto ? "Cerrar" : "Abrir"} las ${hijos} áreas de ${n.area}`} onClick={() => c.onAlternar(n.id)}>
          {hijos} áreas <ChevronDown size={13} aria-hidden />
        </button>
      )}
    </div>
  );
}

function Rama({ n, c, nivel }: { n: Nodo; c: Ctx; nivel: number }) {
  const hijos = n.hijos ?? [];
  // Con un solo hijo no hay nada que plegar.
  const ver = hijos.length === 1 || (hijos.length > 1 && c.abierto(n.id));
  const [izq, der] = n.laterales ?? [];
  return (
    <li className={c.ruta.has(n.id) ? "en-ruta" : undefined} style={{ "--nivel": nivel } as CSSProperties}>
      <div className={`org-fila${n.laterales ? " con-laterales" : ""}`}>
        {izq && <div className="org-lat izq"><Caja n={izq} c={c} /></div>}
        <Caja n={n} c={c} />
        {der && <div className="org-lat der"><Caja n={der} c={c} /></div>}
      </div>
      {ver && (
        <ul className={n.pila ? "org-pila" : undefined}>
          {hijos.map((h) => (
            <Rama key={h.id} n={h} c={c} nivel={nivel + 1} />
          ))}
        </ul>
      )}
    </li>
  );
}

export function Arbol({
  ancho,
  foco,
  todoAbierto,
  onTodo,
  ...ctx
}: Ctx & {
  /** Pantalla de 1024 px o más: árbol horizontal con zoom y arrastre. */
  ancho: boolean;
  /** Nodo que debe quedar a la vista (cambia `n` para repetirlo). */
  foco: { id: string; n: number } | null;
  todoAbierto: boolean;
  onTodo: (abrir: boolean) => void;
}) {
  const lienzo = useRef<HTMLDivElement>(null);
  const arbol = useRef<HTMLDivElement>(null);
  const [tam, setTam] = useState({ w: 0, h: 0, caja: 0 });
  /** null = ajustado al ancho disponible. */
  const [zoom, setZoom] = useState<number | null>(null);
  const ajuste = tam.w ? Math.min(1, Math.max(ZOOM_MIN, (tam.caja - 24) / tam.w)) : 1;
  const z = ancho ? (zoom ?? ajuste) : 1;
  const ajusteRef = useRef(ajuste);
  const arrastre = useRef<{ x: number; y: number; izq: number; arriba: number; movio: boolean; vertical: boolean } | null>(null);
  const sinClic = useRef(false);

  useEffect(() => {
    ajusteRef.current = ajuste;
  }, [ajuste]);

  useEffect(() => {
    const l = lienzo.current;
    const a = arbol.current;
    if (!l || !a) return;
    const ro = new ResizeObserver(() => setTam({ w: a.offsetWidth, h: a.offsetHeight, caja: l.clientWidth }));
    ro.observe(l);
    ro.observe(a);
    // Ctrl (o ⌘) + rueda, o el gesto de pellizco del panel táctil, acercan y alejan.
    const rueda = (e: WheelEvent) => {
      if (!(e.ctrlKey || e.metaKey) || !window.matchMedia("(min-width: 1024px)").matches) return;
      e.preventDefault();
      setZoom((v) => acotar((v ?? ajusteRef.current) * Math.exp(-e.deltaY * 0.0022)));
    };
    l.addEventListener("wheel", rueda, { passive: false });
    return () => {
      ro.disconnect();
      l.removeEventListener("wheel", rueda);
    };
  }, []);

  useEffect(() => {
    if (!foco) return;
    let segundo = 0;
    // Dos cuadros: primero se despliega la rama y luego se mide dónde quedó la tarjeta.
    const primero = requestAnimationFrame(() => {
      segundo = requestAnimationFrame(() => {
        const l = lienzo.current;
        const el = l?.querySelector<HTMLElement>(`[data-nodo="${foco.id}"]`);
        if (!l || !el) return;
        const a = l.getBoundingClientRect();
        const b = el.getBoundingClientRect();
        l.scrollTo({ left: l.scrollLeft + b.left + b.width / 2 - (a.left + a.width / 2), behavior: "smooth" });
        if (b.top < 100 || b.bottom > window.innerHeight - 100) window.scrollTo({ top: window.scrollY + b.top - window.innerHeight * 0.25, behavior: "smooth" });
        el.classList.remove("destello");
        void el.offsetWidth;
        el.classList.add("destello");
      });
    });
    return () => {
      cancelAnimationFrame(primero);
      cancelAnimationFrame(segundo);
    };
  }, [foco]);

  const tomar = (e: PointerEvent<HTMLDivElement>) => {
    if (!ancho || e.pointerType !== "mouse" || e.button !== 0) return;
    arrastre.current = { x: e.clientX, y: e.clientY, izq: e.currentTarget.scrollLeft, arriba: window.scrollY, movio: false, vertical: z > ajuste + 0.01 };
  };
  const mover = (e: PointerEvent<HTMLDivElement>) => {
    const a = arrastre.current;
    if (!a) return;
    const dx = e.clientX - a.x;
    const dy = e.clientY - a.y;
    if (!a.movio && Math.hypot(dx, dy) < 6) return;
    if (!a.movio) {
      a.movio = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      e.currentTarget.classList.add("arrastrando");
    }
    e.currentTarget.scrollLeft = a.izq - dx;
    if (a.vertical) window.scrollTo({ top: a.arriba - dy, behavior: "instant" });
  };
  const soltar = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.classList.remove("arrastrando");
    if (arrastre.current?.movio) {
      // Soltar después de arrastrar no debe abrir la tarjeta que quedó debajo.
      sinClic.current = true;
      window.setTimeout(() => (sinClic.current = false), 0);
    }
    arrastre.current = null;
  };
  const filtrarClic = (e: MouseEvent) => {
    if (!sinClic.current) return;
    e.preventDefault();
    e.stopPropagation();
  };

  return (
    <div className="org-mapa">
      <div className="org-herr">
        <ul className="org-leyenda" aria-label="Colores">
          {(Object.keys(TIPOS) as TipoNodo[]).map((t) => (
            <li key={t} className={`t-${t}`}>{TIPOS[t]}</li>
          ))}
        </ul>
        <div className="org-controles">
          <button type="button" className="org-btn" onClick={() => onTodo(!todoAbierto)}>
            {todoAbierto ? <ChevronsDownUp size={14} aria-hidden /> : <ChevronsUpDown size={14} aria-hidden />}
            {todoAbierto ? "Resumir" : "Ver todo"}
          </button>
          <div className="org-zoom" role="group" aria-label="Tamaño del organigrama">
            <button type="button" aria-label="Alejar" onClick={() => setZoom(acotar(z - 0.1))}><Minus size={14} aria-hidden /></button>
            <output aria-live="polite">{Math.round(z * 100)} %</output>
            <button type="button" aria-label="Acercar" onClick={() => setZoom(acotar(z + 0.1))}><Plus size={14} aria-hidden /></button>
            <button type="button" className="org-ajustar" onClick={() => setZoom(null)} disabled={zoom === null}>Ajustar</button>
          </div>
        </div>
      </div>
      <div ref={lienzo} className="org-lienzo" onPointerDown={tomar} onPointerMove={mover} onPointerUp={soltar} onPointerCancel={soltar} onClickCapture={filtrarClic}>
        <div className="org-medida" style={ancho && tam.w ? { width: tam.w * z, height: tam.h * z } : undefined}>
          <div ref={arbol} className="org-arbol" style={ancho && tam.w ? { transform: `scale(${z})` } : undefined}>
            <ul>
              <Rama n={ORGANIGRAMA} c={ctx} nivel={0} />
            </ul>
          </div>
        </div>
      </div>
      <p className="org-pista">Toque una tarjeta para ver funciones, equipo y contacto.<span> Arrastre para moverse y use Ctrl (o ⌘) + rueda para acercar.</span></p>
    </div>
  );
}
