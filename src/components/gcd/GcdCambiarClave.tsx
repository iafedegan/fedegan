"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import { signOut } from "next-auth/react";
import { KeyRound } from "lucide-react";
import { cambiarMiClaveGcd } from "@/lib/gcd/clave-actions";

const campo = "w-full rounded-xl border border-[#d5ddd8] bg-white px-4 py-3.5 text-[#17251e] outline-none transition focus:border-[#128c4a] focus:ring-2 focus:ring-[#128c4a]/20";

/** Cambio de contraseña: obligatorio tras la contraseña inicial, o voluntario desde el chat. */
export function GcdCambiarClave({ obligatorio, nombre }: { obligatorio: boolean; nombre: string }) {
  const [actual, setActual] = useState("");
  const [nueva, setNueva] = useState("");
  const [repetida, setRepetida] = useState("");
  const [error, setError] = useState("");
  const [pend, start] = useTransition();
  const guardar = (e: React.FormEvent) => {
    e.preventDefault();
    if (nueva !== repetida) return setError("Las contraseñas nuevas no coinciden.");
    setError("");
    start(async () => {
      const r = await cambiarMiClaveGcd(actual, nueva);
      if (!r.ok) setError(r.error);
      else window.location.assign("/gcd");
    });
  };
  return (
    <main className="flex min-h-dvh items-center justify-center bg-[linear-gradient(160deg,#0b3d2c_0%,#0f5a3d_55%,#e9efe9_55%)] px-4 py-10">
      <div className="w-full max-w-md rounded-2xl bg-white p-7 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.45)] sm:p-9">
        <div className="flex items-center gap-3">
          <Image src="/brand/fedegan-icon-round.png" alt="" width={44} height={44} unoptimized className="rounded-full" />
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#128c4a]">GCD Ganadería</p>
            <h1 className="flex items-center gap-2 text-2xl font-bold text-[#0b3d2c]"><KeyRound size={22} /> Cambiar contraseña</h1>
          </div>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-[#5d6e65]">
          {obligatorio ? `Hola, ${nombre}. Está usando la contraseña inicial: antes de continuar, elija una propia.` : "Elija una contraseña nueva de al menos 8 caracteres."}
        </p>
        <form onSubmit={guardar} className="mt-6 flex flex-col gap-3">
          <input type="password" value={actual} onChange={(e) => setActual(e.target.value)} autoComplete="current-password" placeholder="Contraseña actual" aria-label="Contraseña actual" className={campo} required />
          <input type="password" value={nueva} onChange={(e) => setNueva(e.target.value)} autoComplete="new-password" placeholder="Contraseña nueva (mínimo 8 caracteres)" aria-label="Contraseña nueva" className={campo} minLength={8} required />
          <input type="password" value={repetida} onChange={(e) => setRepetida(e.target.value)} autoComplete="new-password" placeholder="Repita la contraseña nueva" aria-label="Repita la contraseña nueva" className={campo} required />
          {error && <p role="alert" className="rounded-lg bg-[#fdecea] px-3 py-2 text-sm text-[#a2271c]">{error}</p>}
          <button type="submit" disabled={pend || !actual || nueva.length < 8 || !repetida} className="rounded-xl bg-[#128c4a] py-3.5 font-bold text-white transition hover:bg-[#0f7a40] disabled:opacity-50">
            {pend ? "Guardando…" : "Guardar contraseña"}
          </button>
        </form>
        <div className="mt-5 flex justify-between text-sm">
          {obligatorio ? <span /> : <a href="/gcd" className="font-semibold text-[#128c4a]">Volver al chat</a>}
          <button type="button" onClick={() => signOut({ callbackUrl: "/gcd" })} className="text-[#7b8a82] hover:text-[#17251e]">Salir</button>
        </div>
      </div>
    </main>
  );
}
