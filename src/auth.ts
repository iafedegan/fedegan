import NextAuth, { type DefaultSession } from "next-auth";
import MicrosoftEntraID from "next-auth/providers/microsoft-entra-id";
import Credentials from "next-auth/providers/credentials";
import { ROLES } from "@/lib/access";
import { adminDb } from "@/lib/cms/client";
import { verifyPassword } from "@/lib/lms/password";

declare module "next-auth" {
  interface Session {
    user: { roles: string[] } & DefaultSession["user"];
  }
}

export const entraConfigured = Boolean(
  process.env.AUTH_MICROSOFT_ENTRA_ID_ID &&
    process.env.AUTH_MICROSOFT_ENTRA_ID_SECRET &&
    process.env.AUTH_MICROSOFT_ENTRA_ID_ISSUER,
);

const providers = [];

if (entraConfigured) {
  providers.push(MicrosoftEntraID({ id: "microsoft-entra-id" }));
}

// Administradores del portal: correo y contraseña (tabla portal_admins), con bloqueo tras varios intentos fallidos.
providers.push(
  Credentials({
    id: "admin",
    name: "Administrador del portal",
    credentials: { email: {}, password: {} },
    async authorize(credentials) {
      const db = adminDb();
      const email = String(credentials?.email ?? "").trim().toLowerCase();
      const password = String(credentials?.password ?? "");
      if (!db || !email || !password) return null;
      const { data } = await db.from("portal_admins").select("*").eq("email", email).maybeSingle();
      if (!data || !data.activo) return null;
      if (data.locked_until && new Date(data.locked_until) > new Date()) return null;
      if (!(await verifyPassword(password, String(data.password_hash)))) {
        const failed = (data.failed_count ?? 0) + 1;
        await db.from("portal_admins").update({ failed_count: failed >= 5 ? 0 : failed, locked_until: failed >= 5 ? new Date(Date.now() + 10 * 60_000).toISOString() : null }).eq("email", email);
        return null;
      }
      await db.from("portal_admins").update({ failed_count: 0, locked_until: null, ultimo_ingreso: new Date().toISOString() }).eq("email", email);
      return { id: `adm-${email}`, name: String(data.nombre), email, roles: [ROLES.funcionario, ROLES.portalAdmin] } as never;
    },
  }),
);

// Ingreso de ganaderos y aliados (Escuela Virtual): correo y contraseña propios, con bloqueo breve tras varios intentos fallidos.
providers.push(
  Credentials({
    id: "ganadero",
    name: "Ganaderos y aliados",
    credentials: { email: {}, password: {} },
    async authorize(credentials) {
      const db = adminDb();
      const email = String(credentials?.email ?? "").trim().toLowerCase();
      const password = String(credentials?.password ?? "");
      if (!db || !email || !password) return null;
      const { data } = await db.from("lms_accounts").select("*").eq("email", email).maybeSingle();
      if (!data) return null;
      if (data.locked_until && new Date(data.locked_until) > new Date()) return null;
      if (!(await verifyPassword(password, String(data.password_hash)))) {
        const failed = (data.failed_count ?? 0) + 1;
        await db.from("lms_accounts").update({ failed_count: failed >= 5 ? 0 : failed, locked_until: failed >= 5 ? new Date(Date.now() + 10 * 60_000).toISOString() : null }).eq("email", email);
        return null;
      }
      if (data.failed_count) await db.from("lms_accounts").update({ failed_count: 0, locked_until: null }).eq("email", email);
      return { id: `gan-${email}`, name: String(data.name), email, roles: [String(data.kind)] } as never;
    },
  }),
);

// GCD Ganadería: usuarios que da de alta el administrador (sin registro abierto), con el mismo bloqueo por intentos fallidos.
providers.push(
  Credentials({
    id: "gcd",
    name: "GCD Ganadería",
    credentials: { email: {}, password: {} },
    async authorize(credentials) {
      const db = adminDb();
      const email = String(credentials?.email ?? "").trim().toLowerCase();
      const password = String(credentials?.password ?? "");
      if (!db || !email || !password) return null;
      const { data } = await db.from("gcd_usuarios").select("*").eq("email", email).maybeSingle();
      if (!data || !data.activo) return null;
      if (data.locked_until && new Date(data.locked_until) > new Date()) return null;
      if (!(await verifyPassword(password, String(data.password_hash)))) {
        const failed = (data.failed_count ?? 0) + 1;
        await db.from("gcd_usuarios").update({ failed_count: failed >= 5 ? 0 : failed, locked_until: failed >= 5 ? new Date(Date.now() + 10 * 60_000).toISOString() : null }).eq("email", email);
        return null;
      }
      await db.from("gcd_usuarios").update({ failed_count: 0, locked_until: null, ultimo_ingreso: new Date().toISOString() }).eq("email", email);
      return { id: `gcd-${email}`, name: String(data.nombre), email, roles: ["gcd.usuario"] } as never;
    },
  }),
);

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers,
  trustHost: true,
  session: { strategy: "jwt", maxAge: 60 * 60 * 8 },
  pages: { signIn: "/ingresar" },
  callbacks: {
    jwt({ token, user, profile }) {
      const t = token as typeof token & { roles?: string[] };
      // Las sesiones del antiguo ingreso simulado dejan de valer.
      if (/^demo-/.test(String(t.sub ?? ""))) return null;
      if (user && "roles" in user) t.roles = (user as { roles: string[] }).roles;
      if (profile && Array.isArray((profile as { roles?: unknown }).roles)) {
        t.roles = (profile as { roles: string[] }).roles;
      }
      return t;
    },
    session({ session, token }) {
      session.user.roles = (token as { roles?: string[] }).roles ?? [];
      return session;
    },
  },
});
