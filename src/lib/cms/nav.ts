export type AdminNavItem = { label: string; href: string; icon: string; external?: boolean };
export type AdminNavGroup = { group: string; items: AdminNavItem[] };

// Estructura del menú lateral del panel (los íconos se resuelven en el cliente por nombre).
export const adminNav: AdminNavGroup[] = [
  { group: "General", items: [{ label: "Resumen", href: "/admin", icon: "layout" }] },
  {
    group: "Escuela Virtual",
    items: [
      { label: "Cursos", href: "/admin/cursos", icon: "graduation" },
      { label: "Estudiantes", href: "/admin/estudiantes", icon: "users" },
    ],
  },
  {
    group: "GCD Ganadería",
    items: [
      { label: "Usuarios", href: "/admin/gcd", icon: "users" },
      { label: "Documentos y datos", href: "/admin/gcd/documentos", icon: "file" },
      { label: "Abrir el chat", href: "/gcd", icon: "chat", external: true },
    ],
  },
  {
    group: "Formularios",
    items: [
      { label: "Formularios", href: "/admin/formularios", icon: "form" },
      { label: "Boletín", href: "/admin/boletin", icon: "newspaper" },
    ],
  },
  {
    group: "Sitio",
    items: [
      { label: "Diseño del sitio", href: "/admin/diseno", icon: "palette" },
      { label: "Árbol del sitio", href: "/admin/arbol", icon: "tree" },
      { label: "Barra de inicio", href: "/admin/barra-inicio", icon: "rail" },
      { label: "Eventos", href: "/admin/eventos", icon: "calendar" },
      { label: "Cifras del sector", href: "/admin/estadisticas", icon: "chart" },
    ],
  },
  {
    group: "Enlaces",
    items: [
      { label: "Ver el sitio", href: "/", icon: "globe", external: true },
    ],
  },
];
