import type { Metadata, Viewport } from "next";
import { ChatGcd } from "@/components/gcd/ChatGcd";
import { GcdLogin } from "@/components/gcd/GcdLogin";
import { usuarioGcd } from "@/lib/gcd/acceso";
import { listarConversaciones } from "@/lib/gcd/chat-actions";

export const metadata: Metadata = { title: "GCD Ganadería", robots: { index: false, follow: false } };
export const viewport: Viewport = { themeColor: "#0b3d2c" };

export default async function GcdPage() {
  const u = await usuarioGcd();
  if (!u) return <GcdLogin />;
  return <ChatGcd usuario={u} iniciales={await listarConversaciones()} />;
}
