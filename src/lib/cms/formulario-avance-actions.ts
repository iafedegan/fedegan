"use server";

import { createHash, randomInt } from "node:crypto";
import { adminDb } from "./client";
import { SLUG_VALIDO, type Valor } from "./formulario-esquema";

// Avance de un formulario guardado en el servidor, por correo: permite seguir en otro navegador o equipo. El correo no basta para
// leerlo (cualquiera podría escribir el de un compañero): hace falta además un código personal que el sistema entrega a quien
// empieza. En la base solo quedan el correo y el código «picados» (hash) y el avance.

export type AvanceResultado = { ok: boolean; codigo?: string; valores?: Record<string, Valor>; error?: "codigo" | "datos" | "servidor" | "no_hay" };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const ALFABETO = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const MAX_BYTES = 600_000;

const sha = (s: string) => createHash("sha256").update(s).digest("hex");
const hCorreo = (email: string, slug: string) => sha(`${email.trim().toLowerCase()}|${slug}|${process.env.AUTH_SECRET ?? ""}`);
const hCodigo = (codigo: string) => sha(`codigo|${codigo.replace(/[^A-Za-z0-9]/g, "").toUpperCase()}|${process.env.AUTH_SECRET ?? ""}`);
const nuevoCodigo = () => Array.from({ length: 8 }, () => ALFABETO[randomInt(ALFABETO.length)]).join("").replace(/(.{4})/, "$1-");

async function formularioPublico(slug: string) {
  const db = adminDb();
  if (!db || !SLUG_VALIDO.test(slug)) return null;
  const { data } = await db.from("forms").select("id").eq("slug", slug).eq("status", "publicado").maybeSingle();
  return data ? db : null;
}

/** Guarda (o crea) el avance de este correo. La primera vez entrega el código personal; después hay que presentarlo. */
export async function guardarAvance(input: { slug: string; email: string; codigo?: string; valores: Record<string, Valor> }): Promise<AvanceResultado> {
  const email = String(input.email ?? "").trim().toLowerCase().slice(0, 120);
  if (!EMAIL.test(email) || !input.valores || typeof input.valores !== "object") return { ok: false, error: "datos" };
  const texto = JSON.stringify(input.valores);
  if (texto.length > MAX_BYTES) return { ok: false, error: "datos" };
  const db = await formularioPublico(input.slug);
  if (!db) return { ok: false, error: "servidor" };
  const clave = hCorreo(email, input.slug);
  const { data: actual, error: e1 } = await db.from("form_drafts").select("id,code_hash").eq("form_slug", input.slug).eq("email_hash", clave).maybeSingle();
  if (e1) return { ok: false, error: "servidor" };
  if (!actual) {
    const codigo = nuevoCodigo();
    const { error } = await db.from("form_drafts").insert({ form_slug: input.slug, email_hash: clave, code_hash: hCodigo(codigo), data: input.valores });
    return error ? { ok: false, error: "servidor" } : { ok: true, codigo };
  }
  if (!input.codigo || hCodigo(input.codigo) !== actual.code_hash) return { ok: false, error: "codigo" };
  const { error } = await db.from("form_drafts").update({ data: input.valores, updated_at: new Date().toISOString() }).eq("id", actual.id);
  return error ? { ok: false, error: "servidor" } : { ok: true };
}

/** Trae el avance de otro equipo: correo y código deben coincidir. El mensaje de error no dice cuál de los dos falló. */
export async function recuperarAvance(input: { slug: string; email: string; codigo: string }): Promise<AvanceResultado> {
  const email = String(input.email ?? "").trim().toLowerCase().slice(0, 120);
  if (!EMAIL.test(email) || !input.codigo) return { ok: false, error: "datos" };
  const db = await formularioPublico(input.slug);
  if (!db) return { ok: false, error: "servidor" };
  const { data } = await db.from("form_drafts").select("code_hash,data").eq("form_slug", input.slug).eq("email_hash", hCorreo(email, input.slug)).maybeSingle();
  if (!data || hCodigo(input.codigo) !== data.code_hash) return { ok: false, error: "no_hay" };
  return { ok: true, valores: data.data as Record<string, Valor> };
}

/** Borra el avance guardado (al enviar el formulario o al empezar de nuevo). */
export async function borrarAvance(input: { slug: string; email: string; codigo?: string }): Promise<AvanceResultado> {
  const email = String(input.email ?? "").trim().toLowerCase().slice(0, 120);
  const db = await formularioPublico(input.slug);
  if (!db || !EMAIL.test(email) || !input.codigo) return { ok: false, error: "datos" };
  await db.from("form_drafts").delete().eq("form_slug", input.slug).eq("email_hash", hCorreo(email, input.slug)).eq("code_hash", hCodigo(input.codigo));
  return { ok: true };
}
