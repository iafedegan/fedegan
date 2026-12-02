import "server-only";
import { auth } from "@/auth";
import { ROLES, hasAnyRole } from "@/lib/access";

/** Rol que reciben las personas dadas de alta en GCD Ganadería. */
export const ROL_GCD = "gcd.usuario";

/** Quién usa el chat: usuarios GCD y administradores del portal. Devuelve su correo (llave de sus conversaciones) o null. */
export async function usuarioGcd(): Promise<{ email: string; nombre: string } | null> {
  const s = await auth();
  if (!s?.user) return null;
  if (!hasAnyRole(s.user.roles, [ROL_GCD, ROLES.portalAdmin, ROLES.portalEditor])) return null;
  const email = (s.user.email ?? "").toLowerCase();
  if (!email) return null;
  return { email, nombre: s.user.name ?? email };
}
