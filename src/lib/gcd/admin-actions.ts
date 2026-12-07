"use server";

import { revalidatePath } from "next/cache";
import { adminDb } from "@/lib/cms/client";
import { requireEditorActor } from "@/lib/cms/guard";
import { hashPassword } from "@/lib/lms/password";

// Administración de GCD Ganadería: alta de usuarios y carga de documentos. Solo editores del portal.

type R = { ok: true; clave?: string } | { ok: false; error: string };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function claveTemporal() {
  const a = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  return Array.from(bytes, (b) => a[b % a.length]).join("");
}

export async function crearUsuarioGcd(d: { nombre: string; email: string; cargo: string; clave: string }): Promise<R> {
  const actor = await requireEditorActor();
  const db = adminDb();
  if (!db) return { ok: false, error: "El servidor no tiene conexión con la base de datos." };
  const email = d.email.trim().toLowerCase();
  const nombre = d.nombre.trim();
  if (!nombre) return { ok: false, error: "Escriba el nombre." };
  if (!EMAIL.test(email)) return { ok: false, error: "El correo no es válido." };
  const clave = d.clave.trim() || claveTemporal();
  if (clave.length < 8) return { ok: false, error: "La contraseña debe tener al menos 8 caracteres." };
  const { error } = await db.from("gcd_usuarios").insert({ nombre, email, cargo: d.cargo.trim() || null, password_hash: await hashPassword(clave), created_by: actor });
  if (error) return { ok: false, error: error.code === "23505" ? "Ya existe un usuario con ese correo." : error.message };
  revalidatePath("/admin/gcd");
  return { ok: true, clave };
}

export type ResultadoLote = { email: string; nombre: string; estado: "creado" | "existia" | "invalido"; clave?: string };

/** Alta de varios usuarios a la vez (p. ej. desde un Excel): cada uno recibe una contraseña temporal propia.
 *  Los que ya existían no se tocan (su contraseña no cambia). */
export async function crearUsuariosGcdLote(lista: { nombre: string; email: string; cargo?: string }[], claveInicial = ""): Promise<{ ok: true; resultados: ResultadoLote[] } | { ok: false; error: string }> {
  const actor = await requireEditorActor();
  const db = adminDb();
  if (!db) return { ok: false, error: "El servidor no tiene conexión con la base de datos." };
  if (lista.length > 500) return { ok: false, error: "Cargue máximo 500 personas a la vez." };
  const comun = claveInicial.trim();
  if (comun && comun.length < 8) return { ok: false, error: "La contraseña inicial debe tener al menos 8 caracteres." };
  const vistos = new Set<string>();
  const limpios = lista.map((p) => ({ nombre: String(p.nombre ?? "").trim().slice(0, 160), email: String(p.email ?? "").trim().toLowerCase(), cargo: String(p.cargo ?? "").trim().slice(0, 160) }));
  const { data: ya } = await db.from("gcd_usuarios").select("email").in("email", limpios.map((p) => p.email).filter(Boolean));
  const existentes = new Set((ya ?? []).map((u) => String(u.email)));
  const resultados: ResultadoLote[] = [];
  const nuevos: Record<string, unknown>[] = [];
  for (const p of limpios) {
    if (!p.nombre || !EMAIL.test(p.email)) { resultados.push({ email: p.email, nombre: p.nombre, estado: "invalido" }); continue; }
    if (existentes.has(p.email) || vistos.has(p.email)) { resultados.push({ email: p.email, nombre: p.nombre, estado: "existia" }); continue; }
    vistos.add(p.email);
    // Con contraseña inicial común, cada persona debe cambiarla al entrar; sin ella, recibe una temporal propia.
    const clave = comun || claveTemporal();
    nuevos.push({ nombre: p.nombre, email: p.email, cargo: p.cargo || null, password_hash: await hashPassword(clave), created_by: actor, ...(comun ? { debe_cambiar: true } : {}) });
    resultados.push({ email: p.email, nombre: p.nombre, estado: "creado", ...(comun ? {} : { clave }) });
  }
  if (nuevos.length) {
    const { error } = await db.from("gcd_usuarios").insert(nuevos);
    if (error) return { ok: false, error: error.message };
  }
  revalidatePath("/admin/gcd");
  return { ok: true, resultados };
}

export async function editarUsuarioGcd(id: string, d: { nombre?: string; cargo?: string; activo?: boolean }): Promise<R> {
  await requireEditorActor();
  const db = adminDb();
  if (!db) return { ok: false, error: "Sin base de datos." };
  const cambios: Record<string, unknown> = {};
  if (d.nombre !== undefined) cambios.nombre = d.nombre.trim();
  if (d.cargo !== undefined) cambios.cargo = d.cargo.trim() || null;
  if (d.activo !== undefined) Object.assign(cambios, { activo: d.activo, failed_count: 0, locked_until: null });
  const { error } = await db.from("gcd_usuarios").update(cambios).eq("id", id);
  if (error) return { ok: false, error: error.message };
  revalidatePath("/admin/gcd");
  return { ok: true };
}

export async function restablecerClaveGcd(id: string, clave?: string): Promise<R> {
  await requireEditorActor();
  const db = adminDb();
  if (!db) return { ok: false, error: "Sin base de datos." };
  const nueva = clave?.trim() || claveTemporal();
  if (nueva.length < 8) return { ok: false, error: "La contraseña debe tener al menos 8 caracteres." };
  const { error } = await db.from("gcd_usuarios").update({ password_hash: await hashPassword(nueva), failed_count: 0, locked_until: null }).eq("id", id);
  if (error) return { ok: false, error: error.message };
  return { ok: true, clave: nueva };
}

export async function borrarUsuarioGcd(id: string): Promise<R> {
  await requireEditorActor();
  const db = adminDb();
  if (!db) return { ok: false, error: "Sin base de datos." };
  const { error } = await db.from("gcd_usuarios").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };
  revalidatePath("/admin/gcd");
  return { ok: true };
}

/** Crea el registro del documento y una dirección firmada para que el navegador suba el archivo directo al almacenamiento. */
export async function prepararSubidaGcd(d: { nombre: string; tipo: string; tamano: number; descripcion: string }): Promise<{ ok: true; id: string; url: string } | { ok: false; error: string }> {
  const actor = await requireEditorActor();
  const db = adminDb();
  if (!db) return { ok: false, error: "Sin base de datos." };
  if (d.tamano > 50 * 1024 * 1024) return { ok: false, error: "El archivo pasa de 50 MB." };
  const id = crypto.randomUUID();
  const limpio = d.nombre.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\w.-]+/g, "_");
  const ruta = `${id}/${limpio}`;
  const { data, error } = await db.storage.from("gcd").createSignedUploadUrl(ruta);
  if (error || !data) return { ok: false, error: error?.message ?? "No se pudo preparar la subida." };
  const ins = await db.from("gcd_documentos").insert({ id, nombre: d.nombre, tipo: d.tipo || "", tamano: d.tamano, ruta, descripcion: d.descripcion.trim() || null, estado: "subiendo", subido_por: actor });
  if (ins.error) return { ok: false, error: ins.error.message };
  return { ok: true, id, url: data.signedUrl };
}

export async function borrarDocumentoGcd(id: string): Promise<R> {
  await requireEditorActor();
  const db = adminDb();
  if (!db) return { ok: false, error: "Sin base de datos." };
  const { data } = await db.from("gcd_documentos").select("ruta").eq("id", id).maybeSingle();
  if (data?.ruta) await db.storage.from("gcd").remove([String(data.ruta)]);
  const { error } = await db.from("gcd_documentos").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };
  revalidatePath("/admin/gcd/documentos");
  return { ok: true };
}

/** Hechos y posiciones que FEDEGÁN confirma: el chat los usa siempre que apliquen (uno por línea). */
export async function guardarHechosGcd(texto: string): Promise<R> {
  const actor = await requireEditorActor();
  const db = adminDb();
  if (!db) return { ok: false, error: "Sin base de datos." };
  const { error } = await db.from("site_settings").upsert({ key: "gcd_hechos", value: { texto: texto.trim().slice(0, 20000) }, updated_at: new Date().toISOString(), updated_by: actor });
  if (error) return { ok: false, error: error.message };
  revalidatePath("/admin/gcd/documentos");
  return { ok: true };
}
