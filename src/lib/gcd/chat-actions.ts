"use server";

import { adminDb } from "@/lib/cms/client";
import { usuarioGcd } from "./acceso";
import type { Citas, ContextoEnlace } from "./redes";

export type Conversacion = { id: string; titulo: string; updated_at: string };
export type Mensaje = { id: number; rol: "usuario" | "asistente"; texto: string; red: string | null; citas: Citas | null; aclaraciones?: string | null; enlace?: string | null; contexto?: ContextoEnlace | null; created_at: string };

export async function listarConversaciones(): Promise<Conversacion[]> {
  const u = await usuarioGcd();
  const db = adminDb();
  if (!u || !db) return [];
  const { data } = await db.from("gcd_conversaciones").select("id,titulo,updated_at").eq("usuario", u.email).order("updated_at", { ascending: false }).limit(100);
  return (data ?? []) as Conversacion[];
}

export async function mensajesDe(id: string): Promise<Mensaje[]> {
  const u = await usuarioGcd();
  const db = adminDb();
  if (!u || !db) return [];
  const { data: c } = await db.from("gcd_conversaciones").select("id").eq("id", id).eq("usuario", u.email).maybeSingle();
  if (!c) return [];
  const { data } = await db.from("gcd_mensajes").select("id,rol,texto,red,citas,aclaraciones,enlace,contexto,created_at").eq("conversacion_id", id).order("id");
  return ((data ?? []) as Mensaje[]).map((m) => ({ ...m, citas: m.citas && !Array.isArray(m.citas) ? m.citas : null }));
}

export async function borrarConversacion(id: string): Promise<void> {
  const u = await usuarioGcd();
  const db = adminDb();
  if (!u || !db) return;
  await db.from("gcd_conversaciones").delete().eq("id", id).eq("usuario", u.email);
}
