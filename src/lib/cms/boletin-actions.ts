"use server";

import { revalidatePath } from "next/cache";
import { adminDb } from "./client";
import { requireEditorActor } from "./guard";
import { AUTORIZACION_BOLETIN } from "./boletin";

export type BoletinEstado = { ok?: boolean; mensaje?: string };

const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Suscripción pública desde el pie: exige correo válido y la autorización de datos; si ya estaba, la reactiva. */
export async function suscribirBoletin(_prev: BoletinEstado, fd: FormData): Promise<BoletinEstado> {
  // Campo trampa: los robots lo llenan, las personas no lo ven.
  if (String(fd.get("sitio_web") ?? "").trim()) return { ok: true, mensaje: "¡Listo! Quedó suscrito al boletín." };
  const email = String(fd.get("email") ?? "").trim().toLowerCase().slice(0, 160);
  if (!CORREO.test(email)) return { mensaje: "Escriba un correo válido." };
  if (fd.get("autorizo") !== "si") return { mensaje: "Para suscribirse debe autorizar el tratamiento de su correo." };
  const db = adminDb();
  if (!db) return { mensaje: "El boletín aún no está habilitado. Intente más tarde." };
  const origen = String(fd.get("origen") ?? "").slice(0, 200) || null;
  const { data: previa } = await db.from("boletin_suscripciones").select("id").ilike("email", email).maybeSingle();
  const fila = { email, autorizacion_texto: AUTORIZACION_BOLETIN, autorizado_at: new Date().toISOString(), origen, baja_at: null };
  const { error } = previa ? await db.from("boletin_suscripciones").update(fila).eq("id", previa.id) : await db.from("boletin_suscripciones").insert(fila);
  if (error) return { mensaje: "No pudimos guardar su suscripción. Intente de nuevo en unos minutos." };
  return { ok: true, mensaje: previa ? "Su suscripción quedó activa de nuevo." : "¡Listo! Quedó suscrito al boletín." };
}

/** Panel: marca la baja de una persona (derecho de supresión); no borra el registro de la autorización. */
export async function darDeBaja(fd: FormData) {
  await requireEditorActor();
  const db = adminDb();
  const id = String(fd.get("id") ?? "");
  if (!db || !id) return;
  await db.from("boletin_suscripciones").update({ baja_at: new Date().toISOString() }).eq("id", id);
  revalidatePath("/admin/boletin");
}
