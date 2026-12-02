"use client";

import { useState, useTransition } from "react";
import { Check, ShieldCheck } from "lucide-react";
import { guardarHechosGcd } from "@/lib/gcd/admin-actions";

/** Hechos y posiciones confirmados por FEDEGÁN, que el chat usa en todas las respuestas cuando vienen al caso. */
export function GcdHechos({ inicial }: { inicial: string }) {
  const [texto, setTexto] = useState(inicial);
  const [estado, setEstado] = useState("");
  const [pend, start] = useTransition();
  const lineas = texto.split("\n").filter((l) => l.trim()).length;
  return (
    <div className="ad-card flex flex-col gap-3 p-5">
      <div className="flex items-start gap-3">
        <ShieldCheck size={22} className="mt-0.5 shrink-0 text-[#7a3fb0]" />
        <div>
          <p className="font-semibold">Hechos y posiciones de FEDEGÁN</p>
          <p className="text-sm text-[#5d6e65]">Lo que el gremio confirma de primera mano y quiere que se aclare siempre. Uno por línea. El chat los usa cuando vienen al caso y los cita como «Hecho confirmado por FEDEGÁN».</p>
        </div>
      </div>
      <textarea className="ad-input min-h-[10rem] font-normal" value={texto} onChange={(e) => { setTexto(e.target.value); setEstado(""); }} placeholder={"Ej.: A la reunión con el Gobierno se invitó a todos los senadores, no solo a Iván Cepeda.\nLa invitación la hizo la Junta Directiva de FEDEGÁN, no el presidente José Félix Lafaurie."} />
      <div className="flex items-center gap-3">
        <button type="button" className="ad-btn ad-btn-primary" disabled={pend} onClick={() => start(async () => { const r = await guardarHechosGcd(texto); setEstado(r.ok ? "Guardado" : r.error); })}>Guardar hechos</button>
        <span className="text-sm text-[#5d6e65]">{lineas} hechos</span>
        {estado && <span className={`inline-flex items-center gap-1 text-sm ${estado === "Guardado" ? "text-[#165a43]" : "text-[#a2271c]"}`}>{estado === "Guardado" && <Check size={14} />}{estado}</span>}
      </div>
    </div>
  );
}
