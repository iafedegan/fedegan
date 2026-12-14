"use client";

import { useId, useMemo, useState, type KeyboardEvent } from "react";
import { Search } from "lucide-react";
import { buscar, type Hallazgo } from "./datos";

export function Buscador({ onElegir }: { onElegir: (h: Hallazgo) => void }) {
  const [q, setQ] = useState("");
  const [abierto, setAbierto] = useState(false);
  const [activo, setActivo] = useState(0);
  const id = useId();
  const lista = useMemo(() => buscar(q), [q]);
  const visible = abierto && q.trim().length >= 2;

  const elegir = (h: Hallazgo, campo?: HTMLInputElement) => {
    setAbierto(false);
    setQ("");
    campo?.blur();
    onElegir(h);
  };
  const teclas = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") return setAbierto(false);
    if (!visible || !lista.length) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setActivo((a) => (a + (e.key === "ArrowDown" ? 1 : lista.length - 1)) % lista.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      elegir(lista[activo], e.currentTarget);
    }
  };

  return (
    <div className="org-buscar org-buscar-todo" onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setAbierto(false)}>
      <Search size={15} aria-hidden />
      <input
        type="search"
        role="combobox"
        aria-label="Buscar un área, una persona o un municipio"
        aria-expanded={visible}
        aria-controls={`${id}-lista`}
        aria-autocomplete="list"
        aria-activedescendant={visible && lista[activo] ? `${id}-${activo}` : undefined}
        placeholder="Buscar área, persona o municipio"
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setActivo(0);
          setAbierto(true);
        }}
        onFocus={() => setAbierto(true)}
        onKeyDown={teclas}
      />
      {visible && (
        <ul className="org-res" id={`${id}-lista`} role="listbox">
          {lista.map((h, i) => (
            <li key={h.id} id={`${id}-${i}`} role="option" aria-selected={i === activo}>
              <button type="button" tabIndex={-1} onMouseDown={(e) => e.preventDefault()} onClick={() => elegir(h)}>
                <span>{h.clase}</span>
                <strong>{h.titulo}</strong>
                <small>{h.detalle}</small>
              </button>
            </li>
          ))}
          {!lista.length && <li className="org-res-nada">Sin resultados para «{q}».</li>}
        </ul>
      )}
    </div>
  );
}
