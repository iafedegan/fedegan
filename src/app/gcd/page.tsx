import type { Metadata, Viewport } from "next";
import { ChatGcd } from "@/components/gcd/ChatGcd";
import { GcdLogin } from "@/components/gcd/GcdLogin";
import { GcdCambiarClave } from "@/components/gcd/GcdCambiarClave";
import { debeCambiarClaveGcd } from "@/lib/gcd/clave-actions";
import { usuarioGcd } from "@/lib/gcd/acceso";
import { listarConversaciones } from "@/lib/gcd/chat-actions";

export const metadata: Metadata = { title: "GCD Ganadería", robots: { index: false, follow: false } };
export const viewport: Viewport = { themeColor: "#0b3d2c" };

export default async function GcdPage({ searchParams }: { searchParams: Promise<{ clave?: string }> }) {
  const u = await usuarioGcd();
  if (!u) return <GcdLogin />;
  const obligatorio = await debeCambiarClaveGcd(u.email);
  if (obligatorio || (await searchParams).clave === "1") return <GcdCambiarClave obligatorio={obligatorio} nombre={u.nombre} />;
  return <ChatGcd usuario={u} iniciales={await listarConversaciones()} />;
}
