"use client";

import { useState, type FormEvent } from "react";
import { signIn } from "next-auth/react";
import { Building2, MessagesSquare } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

const body = "flex flex-col gap-3 p-5 sm:p-6";
const campo = "w-full rounded-[var(--radius-md)] border border-[var(--border,#d8ded3)] bg-white px-4 py-3 text-base text-[#16251b] outline-none focus:border-[#2c6a14]";
const iconBox =
  "flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-md)] border border-[rgba(var(--acc-rgb),0.5)] bg-[rgba(var(--acc-rgb),0.12)] text-[rgb(var(--acc-rgb))]";

function MicrosoftMark() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className="shrink-0">
      <rect width="7.5" height="7.5" fill="#f25022" />
      <rect x="8.5" width="7.5" height="7.5" fill="#7fba00" />
      <rect y="8.5" width="7.5" height="7.5" fill="#00a4ef" />
      <rect x="8.5" y="8.5" width="7.5" height="7.5" fill="#ffb900" />
    </svg>
  );
}

export function SignInPanel({ entra }: { entra: boolean }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function entrar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    const r = await signIn("admin", { email: String(fd.get("email")), password: String(fd.get("password")), redirect: false });
    if (r?.error) {
      setError("Correo o contraseña incorrectos. Tras cinco intentos se bloquea 10 minutos.");
      setBusy(false);
    } else window.location.assign("/ingresar");
  }

  async function go() {
    setBusy(true);
    await signIn("microsoft-entra-id", { redirectTo: "/ingresar" });
    setBusy(false);
  }

  return (
    <div className="flex flex-col gap-4">
      <Card hover={false}>
        <section id="funcionarios" className={body}>
          <div className="flex items-center gap-4">
            <span className={iconBox}>
              <Building2 size={21} />
            </span>
            <div className="flex flex-col items-start gap-1.5">
              <Badge tone="green">Acceso con contraseña</Badge>
              <h2 className="text-xl font-bold leading-tight text-[var(--text)]">Funcionarios FEDEGÁN</h2>
            </div>
          </div>
          <p className="text-sm leading-relaxed text-[var(--text-muted)]">
            Ingrese con su cuenta de funcionario. Al ingresar pasará directo al panel del portal si su perfil lo permite; si no, a sus aplicaciones.
          </p>
          <form onSubmit={entrar} className="flex flex-col gap-2.5">
            <input name="email" type="email" required autoComplete="username" placeholder="Correo institucional" aria-label="Correo institucional" className={campo} />
            <input name="password" type="password" required autoComplete="current-password" placeholder="Contraseña" aria-label="Contraseña" className={campo} />
            {error && <p role="alert" className="text-sm font-semibold text-[#c0392b]">{error}</p>}
            <Button type="submit" disabled={busy} className="w-full">{busy ? "Ingresando…" : "Ingresar"}</Button>
          </form>
          {entra && (
            <Button disabled={busy} onClick={go} className="w-full">
              <MicrosoftMark /> Ingresar con cuenta institucional
            </Button>
          )}
        </section>
      </Card>

      <Card hover={false} accent="92,205,134">
        <section id="gcd" className={body}>
          <div className="flex items-center gap-4">
            <span className={iconBox}>
              <MessagesSquare size={21} />
            </span>
            <div className="flex flex-col items-start gap-1.5">
              <Badge tone="green">Acceso exclusivo</Badge>
              <h2 className="text-xl font-bold leading-tight text-[var(--text)]">GCD Ganadería</h2>
            </div>
          </div>
          <p className="text-sm leading-relaxed text-[var(--text-muted)]">
            Para el equipo de redes: responda comentarios con los datos del gremio y fuentes oficiales, siempre con citas. Ingrese con el usuario que le asignó el administrador.
          </p>
          <Button href="/gcd" className="w-full">
            <MessagesSquare size={16} /> Ingresar a GCD Ganadería
          </Button>
        </section>
      </Card>
    </div>
  );
}
