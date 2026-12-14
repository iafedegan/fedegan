"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { AVISO_JERARQUIA, FUENTES, JUNTA } from "@/content/organigrama";
import { REGIONALES } from "@/content/organigrama-personal";
import { Arbol } from "./Arbol";
import { Buscador } from "./Buscador";
import { Ficha, Fuente } from "./Ficha";
import { Regionales, type FocoRegional } from "./Regionales";
import { NODOS, type Hallazgo } from "./datos";
import "./organigrama.css";

const PLEGABLES = ["presidencia", "dir-admin", "dir-tecnica"];
/** En celular las dos direcciones empiezan plegadas para que el árbol quepa. */
const porDefecto = (ancho: boolean) => new Set(ancho ? PLEGABLES : ["presidencia"]);

const SEDES = REGIONALES.reduce((a, r) => a + r.sedes.length, 0);
const PERSONAS = REGIONALES.reduce((a, r) => a + 1 + r.sedes.reduce((b, s) => b + s.gente.length, 0), 0);
/** Indicadores de arriba; cada uno lleva a un área o, si no la tiene, a las regionales. */
const CIFRAS: [number, string, string?][] = [
  [REGIONALES.length, "unidades regionales"],
  [SEDES, "sedes en el país"],
  [PERSONAS, "personas en las regiones"],
  [JUNTA.length, "en la Junta Directiva", "junta"],
];

function useMedia(consulta: string) {
  const suscribir = useCallback(
    (avisar: () => void) => {
      const m = window.matchMedia(consulta);
      m.addEventListener("change", avisar);
      return () => m.removeEventListener("change", avisar);
    },
    [consulta],
  );
  return useSyncExternalStore(suscribir, () => window.matchMedia(consulta).matches, () => true);
}

export function Organigrama() {
  const [vista, setVista] = useState<"arbol" | "regionales">("arbol");
  const [sel, setSel] = useState("presidencia");
  const [persona, setPersona] = useState<string | undefined>();
  const [abierta, setAbierta] = useState(false);
  const [abiertos, setAbiertos] = useState<Set<string> | null>(null);
  const [foco, setFoco] = useState<{ id: string; n: number } | null>(null);
  const [regional, setRegional] = useState<FocoRegional | null>(null);
  const ancho = useMedia("(min-width: 1024px)");
  const fijo = useMedia("(min-width: 1200px)");
  const modal = vista === "arbol" && abierta && !fijo;

  const vigentes = abiertos ?? porDefecto(ancho);
  const abierto = (id: string) => vigentes.has(id);
  const alternar = (id: string) => {
    const s = new Set(vigentes);
    if (!s.delete(id)) s.add(id);
    setAbiertos(s);
  };

  /** Selecciona un área: despliega su rama, abre la ficha y, si se pide, la lleva a la vista. */
  const elegir = (id: string, op: { persona?: string; centrar?: boolean } = {}) => {
    const info = NODOS.get(id);
    if (!info) return;
    setVista("arbol");
    setSel(id);
    setPersona(op.persona);
    setAbierta(true);
    if (info.camino.some((c) => PLEGABLES.includes(c) && !vigentes.has(c))) setAbiertos(new Set([...vigentes, ...info.camino]));
    if (op.centrar) setFoco((f) => ({ id, n: (f?.n ?? 0) + 1 }));
    window.history.replaceState(null, "", `#${id}`);
  };
  const verRegionales = (r?: Omit<FocoRegional, "n">) => {
    setVista("regionales");
    setAbierta(false);
    setRegional((f) => (r ? { ...r, n: (f?.n ?? 0) + 1 } : null));
    window.history.replaceState(null, "", "#regionales");
  };
  const verArbol = () => {
    setVista("arbol");
    window.history.replaceState(null, "", window.location.pathname + window.location.search);
  };
  const irA = (h: Hallazgo) => {
    if (h.nodo) elegir(h.nodo, { persona: h.persona, centrar: true });
    else if (h.regional) verRegionales({ id: h.regional, persona: h.persona, sede: h.sede });
  };
  const cerrar = () => {
    setAbierta(false);
    requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-nodo="${sel}"] .org-card`)?.focus({ preventScroll: true }));
  };

  // Enlace directo: …/organigrama#dir-tecnica o #regionales.
  useEffect(() => {
    const r = requestAnimationFrame(() => {
      const h = window.location.hash.slice(1);
      if (h === "regionales") return setVista("regionales");
      const info = NODOS.get(h);
      if (!info) return;
      setSel(h);
      setAbierta(true);
      setAbiertos(new Set([...porDefecto(window.matchMedia("(min-width: 1024px)").matches), ...info.camino]));
      setFoco({ id: h, n: 1 });
    });
    return () => cancelAnimationFrame(r);
  }, []);

  useEffect(() => {
    if (!modal) return;
    const html = document.documentElement;
    const antes = html.style.overflow;
    html.style.overflow = "hidden";
    const tecla = (e: KeyboardEvent) => e.key === "Escape" && setAbierta(false);
    window.addEventListener("keydown", tecla);
    return () => {
      html.style.overflow = antes;
      window.removeEventListener("keydown", tecla);
    };
  }, [modal]);

  const ficha = (
    <>
      {modal && <div className="org-velo" onClick={cerrar} aria-hidden />}
      <Ficha id={sel} persona={persona} abierta={abierta} modal={modal} onCerrar={cerrar} onIr={(id) => elegir(id, { centrar: true })} onRegionales={() => verRegionales()} />
    </>
  );

  return (
    <div className="org">
      <ul className="org-cifras">
        {CIFRAS.map(([n, texto, nodo]) => (
          <li key={texto}>
            <button type="button" onClick={() => (nodo ? elegir(nodo, { centrar: true }) : verRegionales())}>
              <strong>{n}</strong>
              <span>{texto}</span>
            </button>
          </li>
        ))}
      </ul>

      <div className="org-barra">
        <div className="org-tabs" role="tablist" aria-label="Vista">
          <button type="button" role="tab" aria-selected={vista === "arbol"} onClick={verArbol}>Organigrama</button>
          <button type="button" role="tab" aria-selected={vista === "regionales"} onClick={() => verRegionales()}>Regionales</button>
        </div>
        <Buscador onElegir={irA} />
      </div>

      {vista === "arbol" ? (
        <div className="org-cuerpo">
          <Arbol ancho={ancho} foco={foco} seleccion={sel} ruta={new Set([...(NODOS.get(sel)?.camino ?? []), sel])} abierto={abierto} onAlternar={alternar} onElegir={(id) => elegir(id)}
            todoAbierto={PLEGABLES.every(abierto)} onTodo={(abrir) => setAbiertos(porDefecto(abrir))} />
          {/* En pantallas angostas la ficha cuelga del body: la envoltura de la página la dejaría debajo de la barra inferior. */}
          {fijo ? ficha : createPortal(<div className="org-portal">{ficha}</div>, document.body)}
        </div>
      ) : (
        <Regionales key={regional?.n ?? 0} inicial={regional} />
      )}

      <section className="org-fuentes" aria-labelledby="org-fuentes-t">
        <h2 id="org-fuentes-t">Fuentes y vigencia</h2>
        <p>{AVISO_JERARQUIA} Los nombres y cargos salen de documentos publicados en 2026 y pueden cambiar.</p>
        <ul>
          {FUENTES.map((f) => (
            <li key={f.texto}><Fuente f={f} /></li>
          ))}
        </ul>
        <p>¿Vio un dato desactualizado? <Link href="/contacto">Escríbanos</Link>.</p>
      </section>
    </div>
  );
}
