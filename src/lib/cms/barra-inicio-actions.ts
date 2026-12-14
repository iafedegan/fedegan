"use server";

import { updateTag } from "next/cache";
import { adminDb, CMS_TAG } from "./client";
import { getEditor } from "./guard";
import { BARRA_KEY, normalizarBarra } from "@/lib/barra-inicio";

export type BarraResultado = { ok: true } | { ok: false; error: string };

/** Guarda qué secciones se ven en la barra lateral de la portada y en qué orden. Se nota en el sitio de inmediato. */
export async function guardarBarraInicio(raw: unknown): Promise<BarraResultado> {
  const ed = await getEditor();
  if (!ed) return { ok: false, error: "Sin permiso para editar la portada." };
  const db = adminDb();
  if (!db) return { ok: false, error: "El servidor no tiene la clave de servicio de Supabase." };
  const barra = normalizarBarra(raw);
  const { error } = await db.from("site_settings").upsert({ key: BARRA_KEY, value: barra, updated_at: new Date().toISOString(), updated_by: ed.actor });
  if (error) return { ok: false, error: `No se pudo guardar: ${error.message}. ¿Ejecutó docs/migraciones/027-barra-de-inicio.sql?` };
  const apagadas = Object.values(barra.estado).filter((v) => v === false).length;
  await db.from("audit_log").insert({ actor: ed.actor, action: "editar", entity: "barra-inicio", summary: `Barra de inicio: ${barra.orden.length} secciones ordenadas, ${apagadas} apagadas${barra.porUso ? "" : ", sin orden por uso"}` });
  updateTag(CMS_TAG);
  return { ok: true };
}

/** Vuelve la barra a como era antes: el orden y las secciones de siempre. */
export async function restablecerBarraInicio(): Promise<BarraResultado> {
  const ed = await getEditor();
  if (!ed) return { ok: false, error: "Sin permiso para editar la portada." };
  const db = adminDb();
  if (!db) return { ok: false, error: "El servidor no tiene la clave de servicio de Supabase." };
  const { error } = await db.from("site_settings").delete().eq("key", BARRA_KEY);
  if (error) return { ok: false, error: `No se pudo restablecer: ${error.message}` };
  await db.from("audit_log").insert({ actor: ed.actor, action: "editar", entity: "barra-inicio", summary: "Barra de inicio restablecida al orden original" });
  updateTag(CMS_TAG);
  return { ok: true };
}
