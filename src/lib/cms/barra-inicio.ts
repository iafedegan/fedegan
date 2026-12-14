import "server-only";
import { publicDb } from "./client";
import { BARRA_KEY, BARRA_VACIA, normalizarBarra, type BarraInicio } from "@/lib/barra-inicio";

/** Configuración publicada de la barra de inicio (lectura pública con la caché y la etiqueta del CMS). Sin ella: todo como siempre. */
export async function getBarraInicio(): Promise<BarraInicio> {
  const db = publicDb();
  if (!db) return BARRA_VACIA;
  const { data, error } = await db.from("site_settings").select("value").eq("key", BARRA_KEY).maybeSingle();
  if (error || !data) return BARRA_VACIA;
  return normalizarBarra((data as { value: unknown }).value);
}
