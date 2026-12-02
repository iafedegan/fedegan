import type { Metadata } from "next";
import { ConfigNotice } from "@/components/admin/ConfigNotice";
import { GcdUsuarios, type UsuarioGcd } from "@/components/gcd/GcdUsuarios";
import { adminDb } from "@/lib/cms/client";

export const metadata: Metadata = { title: "GCD Ganadería · Usuarios", robots: { index: false } };

export default async function GcdUsuariosPage() {
  const db = adminDb();
  if (!db) return <ConfigNotice />;
  const { data } = await db.from("gcd_usuarios").select("id,email,nombre,cargo,activo,ultimo_ingreso,locked_until,created_at").order("created_at", { ascending: false });
  return (
    <div className="flex flex-col gap-6">
      <header>
        <p className="ad-eyebrow">GCD Ganadería</p>
        <h1 className="text-3xl font-bold sm:text-4xl">Usuarios</h1>
        <p className="mt-1.5 text-[#5d6e65]">Personas que pueden entrar al chat en <a href="/gcd" target="_blank" className="font-semibold text-[#165a43] underline">/gcd</a>. No hay registro abierto: solo entra quien usted dé de alta.</p>
      </header>
      <GcdUsuarios usuarios={(data ?? []) as UsuarioGcd[]} />
    </div>
  );
}
