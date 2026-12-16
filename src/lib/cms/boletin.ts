import "server-only";
import { adminDb } from "./client";

// Texto de la autorización que se muestra junto al formulario del boletín y que se guarda con cada suscripción.
export const AUTORIZACION_BOLETIN =
  "Autorizo el tratamiento de mi correo para recibir el boletín, según la Política de privacidad de FEDEGÁN–FNG (Ley 1581 de 2012).";

export type Suscripcion = { id: string; email: string; origen: string | null; autorizado_at: string; baja_at: string | null };

/** Suscripciones al boletín, de la más reciente a la más antigua (solo panel). Sin tabla o sin CMS: lista vacía. */
export async function suscripcionesBoletin(): Promise<{ lista: Suscripcion[]; disponible: boolean }> {
  const db = adminDb();
  if (!db) return { lista: [], disponible: false };
  const { data, error } = await db.from("boletin_suscripciones").select("id,email,origen,autorizado_at,baja_at").order("created_at", { ascending: false }).limit(5000);
  if (error) return { lista: [], disponible: false };
  return { lista: (data ?? []) as Suscripcion[], disponible: true };
}
