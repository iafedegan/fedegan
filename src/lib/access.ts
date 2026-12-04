// Roles esperados en el token de Microsoft Entra ID (claim "roles", definidos como App roles
// del registro de la aplicación). Se pueden renombrar aquí sin tocar el resto del código.
export const ROLES = {
  funcionario: "funcionario",
  portalEditor: "portal.editor",
  portalAdmin: "portal.admin",
  contextoEditor: "contexto.editor",
  contextoAdmin: "contexto.admin",
} as const;

export type AppEntry = {
  id: string;
  nombre: string;
  descripcion: string;
  href: string;
  external?: boolean;
  icon: "shield" | "newspaper";
  anyOf: string[];
};

export const apps: AppEntry[] = [
  {
    id: "portal-admin",
    nombre: "Administrar portal FEDEGÁN",
    descripcion: "Contenido, menús y bloques del portal institucional.",
    href: "/admin",
    icon: "shield",
    anyOf: [ROLES.portalAdmin, ROLES.portalEditor],
  },
];

export function appsForRoles(roles: string[] | undefined) {
  const set = new Set(roles ?? []);
  return apps.filter((a) => a.anyOf.some((r) => set.has(r)));
}

/** Adónde va quien acaba de iniciar sesión: quien edita el portal pasa directo al panel; los demás, a Mi FEDEGÁN. */
export function destinoTrasIngresar(roles: string[] | undefined) {
  return hasAnyRole(roles, [ROLES.portalAdmin, ROLES.portalEditor]) ? "/admin" : "/mi-fedegan";
}

export function hasAnyRole(roles: string[] | undefined, allowed: string[]) {
  const set = new Set(roles ?? []);
  return allowed.some((r) => set.has(r));
}
