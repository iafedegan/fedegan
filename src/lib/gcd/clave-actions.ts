"use server";

import { adminDb } from "@/lib/cms/client";
import { hashPassword, verifyPassword } from "@/lib/lms/password";
import { usuarioGcd } from "./acceso";

/** La persona cambia su propia contraseña de GCD (obligatorio si entró con la contraseña inicial). */
export async function cambiarMiClaveGcd(actual: string, nueva: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const u = await usuarioGcd();
  const db = adminDb();
  if (!u || !db) return { ok: false, error: "Su sesión terminó. Ingrese de nuevo." };
  const { data } = await db.from("gcd_usuarios").select("password_hash").eq("email", u.email).maybeSingle();
  if (!data) return { ok: false, error: "Su contraseña la administra el portal, no GCD." };
  if (!(await verifyPassword(actual, String(data.password_hash)))) return { ok: false, error: "La contraseña actual no es correcta." };
  if (nueva.length < 8) return { ok: false, error: "La nueva contraseña debe tener al menos 8 caracteres." };
  if (nueva === actual) return { ok: false, error: "La nueva contraseña debe ser distinta de la actual." };
  const { error } = await db.from("gcd_usuarios").update({ password_hash: await hashPassword(nueva), debe_cambiar: false }).eq("email", u.email);
  return error ? { ok: false, error: "No se pudo guardar. Intente de nuevo." } : { ok: true };
}

/** ¿Debe cambiar la contraseña inicial antes de usar el chat? */
export async function debeCambiarClaveGcd(email: string): Promise<boolean> {
  const db = adminDb();
  if (!db) return false;
  const { data } = await db.from("gcd_usuarios").select("debe_cambiar").eq("email", email).maybeSingle();
  return Boolean(data?.debe_cambiar);
}
