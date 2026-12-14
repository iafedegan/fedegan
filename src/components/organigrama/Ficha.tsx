"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRight, CalendarCheck, Check, Clock, Copy, ExternalLink, FileText, Mail, MapPin, TriangleAlert, X } from "lucide-react";
import { JUNTA, TIPOS, type Enlace } from "@/content/organigrama";
import { EQUIPOS } from "@/content/organigrama-personal";
import { NODOS, iniciales } from "./datos";

export function Fuente({ f }: { f: Enlace }) {
  if (!f.url) return <span>{f.texto}</span>;
  return f.url.startsWith("/") ? (
    <Link href={f.url}>{f.texto}</Link>
  ) : (
    <a href={f.url} target="_blank" rel="noopener noreferrer">
      {f.texto} <ExternalLink size={11} aria-hidden />
    </a>
  );
}

function Correo({ correo }: { correo: string }) {
  const [copiado, setCopiado] = useState(false);
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(correo);
      setCopiado(true);
      window.setTimeout(() => setCopiado(false), 1600);
    } catch {
      /* el navegador no permitió copiar: queda el enlace para escribir */
    }
  };
  return (
    <span className="org-correo">
      <a href={`mailto:${correo}`}>{correo}</a>
      <button type="button" onClick={copiar} aria-label={copiado ? "Correo copiado" : "Copiar correo"}>
        {copiado ? <Check size={13} aria-hidden /> : <Copy size={13} aria-hidden />}
      </button>
    </span>
  );
}

/** Persona de una lista; si es la que se buscó, queda resaltada y a la vista. */
function Persona({ nombre, detalle, insignia, marcada }: { nombre: string; detalle: string; insignia?: string; marcada: boolean }) {
  const ref = useRef<HTMLLIElement>(null);
  useEffect(() => {
    if (!marcada) return;
    // Se espera a que la ficha termine de entrar.
    const t = window.setTimeout(() => ref.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }), 360);
    return () => window.clearTimeout(t);
  }, [marcada]);
  return (
    <li ref={ref} className={marcada ? "es-buscado" : undefined}>
      <span className="org-av" aria-hidden>{iniciales(nombre)}</span>
      <span>
        <strong>
          {nombre}
          {insignia && <em>{insignia}</em>}
        </strong>
        <small>{detalle}</small>
      </span>
    </li>
  );
}

function Plegable({ titulo, abierto, children }: { titulo: string; abierto: boolean; children: ReactNode }) {
  return (
    <details className="org-sec" open={abierto}>
      <summary>{titulo}</summary>
      {children}
    </details>
  );
}

export function Ficha({
  id,
  persona,
  abierta,
  modal,
  onCerrar,
  onIr,
  onRegionales,
}: {
  id: string;
  /** Persona que se buscó dentro del área. */
  persona?: string;
  /** En pantallas angostas la ficha es un panel que se abre y se cierra. */
  abierta: boolean;
  modal: boolean;
  onCerrar: () => void;
  onIr: (id: string) => void;
  onRegionales: () => void;
}) {
  const cerrar = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (modal) cerrar.current?.focus({ preventScroll: true });
  }, [modal, id]);

  const info = NODOS.get(id);
  if (!info) return null;
  const n = info.nodo;
  const padre = info.padre ? NODOS.get(info.padre)?.nodo : undefined;
  const equipo = EQUIPOS[id] ?? [];
  const lateral = padre?.laterales?.some((l) => l.id === id);
  const junta = n.muestraJunta ? JUNTA : [];
  const enJunta = !!persona && junta.some((j) => j.nombre === persona);
  const enEquipo = !!persona && equipo.some((g) => g.gente.some((m) => m.nombre === persona));
  const buscando = enJunta || enEquipo;

  return (
    <aside className={`org-panel t-${n.tipo}${abierta ? " is-open" : ""}`} aria-label={`Ficha: ${n.area}`} role={modal ? "dialog" : undefined} aria-modal={modal || undefined}>
      <button ref={cerrar} type="button" className="org-cerrar" onClick={onCerrar} aria-label="Cerrar la ficha">
        <X size={16} aria-hidden />
      </button>
      <div className="org-panel-in" key={`${id}|${persona ?? ""}`}>
        <p className="org-tipo">{TIPOS[n.tipo]}</p>
        <h2 className="org-p-titulo">{n.area}</h2>

        {n.persona && (
          <div className="org-p-persona">
            <span className="org-av" aria-hidden>{iniciales(n.persona)}</span>
            <span>
              <strong>{n.persona}</strong>
              <small>{n.cargo}</small>
            </span>
          </div>
        )}
        {!n.persona && n.cargo && <p className="org-p-cargo">{n.cargo}</p>}

        <p className="org-p-texto">{n.resumen}</p>
        {n.perfil && <p className="org-p-texto org-p-perfil">{n.perfil}</p>}
        {n.aviso && (
          <p className="org-aviso">
            <TriangleAlert size={15} aria-hidden />
            <span>{n.aviso}</span>
          </p>
        )}

        {(n.correo || n.lugar || n.horario || n.actualizado) && (
          <ul className="org-datos">
            {n.correo && (
              <li><Mail size={14} aria-hidden /><Correo correo={n.correo} /></li>
            )}
            {n.lugar && (
              <li><MapPin size={14} aria-hidden /><span>{n.lugar}</span></li>
            )}
            {n.horario && (
              <li><Clock size={14} aria-hidden /><span>{n.horario}</span></li>
            )}
            {n.actualizado && (
              <li><CalendarCheck size={14} aria-hidden /><span>Dato del {n.actualizado}</span></li>
            )}
          </ul>
        )}

        {n.verRegionales && (
          <button type="button" className="org-p-cta" onClick={onRegionales}>
            Ver las 15 unidades regionales <ArrowRight size={14} aria-hidden />
          </button>
        )}

        {junta.length > 0 && (
          <Plegable titulo={`Integrantes · ${junta.length}`} abierto>
            <ul className="org-gente">
              {junta.map((j) => (
                <Persona key={j.nombre} nombre={j.nombre} detalle={j.region} insignia={j.rol} marcada={persona === j.nombre} />
              ))}
            </ul>
          </Plegable>
        )}

        {n.secciones?.map((s, i) => (
          <Plegable key={s.titulo} titulo={s.titulo} abierto={i === 0 && !buscando}>
            <ul className="org-lista">
              {s.items.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </Plegable>
        ))}

        {equipo.map((g) => (
          <Plegable key={g.titulo} titulo={`${g.titulo} · ${g.gente.length}`} abierto={persona ? g.gente.some((m) => m.nombre === persona) : g.gente.length <= 10}>
            <ul className="org-gente">
              {g.gente.map((m) => (
                <Persona key={m.nombre} nombre={m.nombre} detalle={`${m.cargo} · ${m.lugar}`} marcada={persona === m.nombre} />
              ))}
            </ul>
          </Plegable>
        ))}

        {!!n.hijos?.length && (
          <>
            <p className="org-p-sub">{n.hijos.length > 1 ? "Áreas a su cargo" : "Le sigue"}</p>
            <div className="org-chips">
              {n.hijos.map((h) => (
                <button type="button" key={h.id} className="org-chip" onClick={() => onIr(h.id)}>{h.area}</button>
              ))}
            </div>
          </>
        )}
        {padre && (
          <>
            <p className="org-p-sub">{lateral ? "Junto a" : "Depende de"}</p>
            <div className="org-chips">
              <button type="button" className="org-chip" onClick={() => onIr(padre.id)}>{padre.area}</button>
            </div>
          </>
        )}

        {!!n.fuentes?.length && (
          <ul className="org-p-fuentes">
            {n.fuentes.map((f) => (
              <li key={f.texto}><FileText size={13} aria-hidden /><Fuente f={f} /></li>
            ))}
          </ul>
        )}
      </div>
    </aside>
  );
}
