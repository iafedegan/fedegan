"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import { signIn } from "next-auth/react";
import { Eye, EyeOff, Lock, Mail } from "lucide-react";

const campo = "w-full rounded-xl border border-[#d5ddd8] bg-white py-3.5 pl-11 pr-4 text-[#17251e] outline-none transition focus:border-[#128c4a] focus:ring-2 focus:ring-[#128c4a]/20";

/** Ingreso a GCD Ganadería: solo personas dadas de alta por el administrador. */
export function GcdLogin() {
  const [email, setEmail] = useState("");
  const [clave, setClave] = useState("");
  const [ver, setVer] = useState(false);
  const [error, setError] = useState("");
  const [pend, start] = useTransition();

  const entrar = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    start(async () => {
      const r = await signIn("gcd", { email, password: clave, redirect: false });
      if (r?.error) setError("Correo o contraseña incorrectos, o el usuario está inactivo. Tras 5 intentos fallidos la cuenta se bloquea 10 minutos.");
      else window.location.reload();
    });
  };

  return (
    <main className="flex min-h-dvh items-center justify-center bg-[linear-gradient(160deg,#0b3d2c_0%,#0f5a3d_55%,#e9efe9_55%)] px-4 py-10">
      <div className="w-full max-w-md rounded-2xl bg-white p-7 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.45)] sm:p-9">
        <div className="flex items-center gap-3">
          <Image src="/brand/fedegan-icon-round.png" alt="" width={44} height={44} unoptimized className="rounded-full" />
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#128c4a]">FEDEGÁN · FNG</p>
            <h1 className="text-2xl font-bold text-[#0b3d2c]">GCD Ganadería</h1>
          </div>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-[#5d6e65]">Responda comentarios de redes sociales con los datos del gremio y fuentes oficiales, siempre con citas. Ingrese con el usuario que le asignó el administrador.</p>
        <form onSubmit={entrar} className="mt-6 flex flex-col gap-4" noValidate>
          <label className="relative block">
            <span className="sr-only">Correo electrónico</span>
            <Mail size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#128c4a]" />
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="Correo electrónico" className={campo} required />
          </label>
          <label className="relative block">
            <span className="sr-only">Contraseña</span>
            <Lock size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#128c4a]" />
            <input type={ver ? "text" : "password"} value={clave} onChange={(e) => setClave(e.target.value)} autoComplete="current-password" placeholder="Contraseña" className={`${campo} pr-12`} required />
            <button type="button" onClick={() => setVer(!ver)} aria-label={ver ? "Ocultar contraseña" : "Mostrar contraseña"} className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#7b8a82]">
              {ver ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </label>
          {error && <p role="alert" className="rounded-lg bg-[#fdecea] px-3 py-2 text-sm text-[#a2271c]">{error}</p>}
          <button type="submit" disabled={pend || !email || !clave} className="rounded-xl bg-[#128c4a] py-3.5 font-bold text-white transition hover:bg-[#0f7a40] disabled:opacity-50">
            {pend ? "Ingresando…" : "Ingresar"}
          </button>
        </form>
        <p className="mt-5 text-xs text-[#8a978f]">¿No tiene usuario? Solicítelo al administrador del portal.</p>
      </div>
    </main>
  );
}
