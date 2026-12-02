"use server";

import { createHash } from "node:crypto";
import { adminDb } from "./client";
import { SLUG_VALIDO, type Valor } from "./formulario-esquema";

// Avance de un formulario guardado en el servidor, por correo: quien vuelve a escribir su correo retoma donde quedó, desde cualquier
// navegador o equipo. En la base el correo queda «picado» (hash), no en claro.

export type AvanceResultado = { ok: boolean; valores?: Record<string, Valor> | null };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX_BYTES = 600_000;
const hCorreo = (email: string, slug: string) => createHash("sha256").update(`${email.trim().toLowerCase()}|${slug}|${process.env.AUTH_SECRET ?? ""}`).digest("hex");

async function formularioPublico(slug: string) {
  const db = adminDb();
  if (!db || !SLUG_VALIDO.test(slug)) return null;
  const { data } = await db.from("forms").select("id").eq("slug", slug).eq("status", "publicado").maybeSingle();
  return data ? db : null;
}
const correoDe = (v: unknown) => {
  const e = String(v ?? "").trim().toLowerCase().slice(0, 120);
  return EMAIL.test(e) ? e : "";
};

/** Guarda (o actualiza) el avance de este correo. */
export async function guardarAvance(input: { slug: string; email: string; valores: Record<string, Valor> }): Promise<AvanceResultado> {
  const email = correoDe(input.email);
  if (!email || !input.valores || typeof input.valores !== "object" || JSON.stringify(input.valores).length > MAX_BYTES) return { ok: false };
  const db = await formularioPublico(input.slug);
  if (!db) return { ok: false };
  const { error } = await db.from("form_drafts").upsert(
    { form_slug: input.slug, email_hash: hCorreo(email, input.slug), code_hash: "", data: input.valores, updated_at: new Date().toISOString() },
    { onConflict: "form_slug,email_hash" },
  );
  return { ok: !error };
}

/** Trae el avance de ese correo, si lo hay. */
export async function recuperarAvance(input: { slug: string; email: string }): Promise<AvanceResultado> {
  const email = correoDe(input.email);
  if (!email) return { ok: false };
  const db = await formularioPublico(input.slug);
  if (!db) return { ok: false };
  const { data } = await db.from("form_drafts").select("data").eq("form_slug", input.slug).eq("email_hash", hCorreo(email, input.slug)).maybeSingle();
  return { ok: true, valores: (data?.data as Record<string, Valor> | undefined) ?? null };
}

/** Borra el avance (al enviar el formulario). */
export async function borrarAvance(input: { slug: string; email: string }): Promise<AvanceResultado> {
  const email = correoDe(input.email);
  const db = await formularioPublico(input.slug);
  if (!db || !email) return { ok: false };
  await db.from("form_drafts").delete().eq("form_slug", input.slug).eq("email_hash", hCorreo(email, input.slug));
  return { ok: true };
}
