"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Mail, Search } from "lucide-react";
import { CARGO_REGIONAL, REGIONALES } from "@/content/organigrama-personal";
import { iniciales, norm } from "./datos";

export type FocoRegional = { id: string; persona?: string; sede?: string; n: number };

/** Las unidades regionales de desarrollo ganadero: quién coordina cada una, sus sedes y su gente. */
export function Regionales({ inicial }: { inicial: FocoRegional | null }) {
  const [q, setQ] = useState("");
  const [abierta, setAbierta] = useState<string | null>(inicial?.id ?? null);
  const destino = useRef<HTMLLIElement>(null);
  const t = norm(q);

  useEffect(() => {
    if (!inicial) return;
    const r = requestAnimationFrame(() => destino.current?.scrollIntoView({ block: "start", behavior: "smooth" }));
    return () => cancelAnimationFrame(r);
  }, [inicial]);

  const lista = useMemo(
    () =>
      REGIONALES.map((r) => {
        const sedes = t ? r.sedes.filter((s) => norm(s.sede).includes(t)).map((s) => s.sede) : [];
        const gente = t ? r.sedes.flatMap((s) => s.gente.filter(([nombre]) => norm(nombre).includes(t)).map(([nombre]) => `${nombre} · ${s.sede}`)) : [];
        const propia = !t || norm(`${r.nombre} ${r.coordinador.nombre} ${r.coordinador.sede}`).includes(t);
        return { r, sedes, gente, ver: propia || sedes.length > 0 || gente.length > 0 };
      }).filter((x) => x.ver),
    [t],
  );

  return (
    <section className="org-regiones" aria-label="Unidades regionales">
      <div className="org-regiones-cab">
        <p>Las Unidades Regionales de Desarrollo Ganadero (URDG) llevan el trabajo del Fondo Nacional del Ganado al territorio.</p>
        <label className="org-buscar">
          <Search size={15} aria-hidden />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filtrar por municipio, regional o nombre" aria-label="Filtrar las unidades regionales por municipio, regional o nombre" />
        </label>
      </div>

      {lista.length === 0 && <p className="org-vacio">No hay regionales ni sedes que coincidan con «{q}».</p>}

      <ul className="org-reg">
        {lista.map(({ r, sedes, gente }) => {
          const abre = abierta === r.id;
          const c = r.coordinador;
          return (
            <li key={r.id} ref={inicial?.id === r.id ? destino : undefined} className={abre ? "is-open" : undefined}>
              <div className="org-reg-cab">
                <h3>{r.nombre}</h3>
                <span>{r.sedes.length} sedes</span>
              </div>
              <div className={`org-reg-coord${inicial?.persona === c.nombre ? " es-buscado" : ""}`}>
                <span className="org-av" aria-hidden>{iniciales(c.nombre)}</span>
                <span>
                  <strong>{c.nombre}</strong>
                  <small>Coordinación regional · {c.sede}</small>
                  <a href={`mailto:${c.correo}`}><Mail size={11} aria-hidden /> {c.correo}</a>
                </span>
              </div>

              {!abre && (
                <p className="org-reg-chips">
                  {r.sedes.map((s) => (
                    <span key={s.sede} className={sedes.includes(s.sede) || (inicial?.id === r.id && inicial.sede === s.sede) ? "es-buscado" : undefined}>{s.sede}</span>
                  ))}
                </p>
              )}
              {!abre && gente.length > 0 && (
                <ul className="org-reg-coincide">
                  {gente.slice(0, 4).map((g) => (
                    <li key={g}>{g}</li>
                  ))}
                </ul>
              )}

              {abre && (
                <ul className="org-sedes">
                  {r.sedes.map((s) => (
                    <li key={s.sede} className={sedes.includes(s.sede) || (inicial?.id === r.id && inicial.sede === s.sede) ? "es-buscado" : undefined}>
                      <h4>{s.sede}</h4>
                      <ul>
                        {s.gente.map(([nombre, cargo]) => (
                          <li key={nombre} className={inicial?.persona === nombre ? "es-buscado" : undefined}>
                            <strong>{nombre}</strong>
                            <small>{CARGO_REGIONAL[cargo]}</small>
                          </li>
                        ))}
                      </ul>
                    </li>
                  ))}
                </ul>
              )}

              <button type="button" className="org-reg-mas" aria-expanded={abre} onClick={() => setAbierta(abre ? null : r.id)}>
                {abre ? "Ocultar el equipo" : "Ver el equipo"} <ChevronDown size={14} aria-hidden />
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
