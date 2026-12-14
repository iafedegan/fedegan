// Barra de inicio: el índice lateral de la portada. Qué secciones se muestran y en qué orden se decide en el panel
// (Admin → Barra de inicio). «Inicio» y «Zona de pagos» van siempre fijas arriba y no entran en el orden.

export type BarraInicio = {
  /** Orden de las secciones que se pueden mover (sin «Inicio» ni «Zona de pagos»). */
  orden: string[];
  /** Secciones prendidas (true) o apagadas (false) a mano. Las que no aparecen siguen la regla de siempre. */
  estado: Record<string, boolean>;
  /** Con permiso de la persona, el recorrido sube las secciones que más visita. */
  porUso: boolean;
};

export const BARRA_KEY = "home_rail";
export const BARRA_VACIA: BarraInicio = { orden: [], estado: {}, porUso: true };
/** Siempre arriba y fijas: no se reordenan (ni por el panel ni por uso). «Inicio» tampoco se puede apagar. */
export const FIJAS = ["pagos", "inicio"];

const ID = /^[\w-]{1,80}$/;

export function normalizarBarra(raw: unknown): BarraInicio {
  const o = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const orden = Array.isArray(o.orden) ? [...new Set(o.orden.filter((x): x is string => typeof x === "string" && ID.test(x) && !FIJAS.includes(x)))].slice(0, 80) : [];
  const estado: Record<string, boolean> = {};
  if (o.estado && typeof o.estado === "object") {
    for (const [k, v] of Object.entries(o.estado as Record<string, unknown>)) if (ID.test(k) && k !== "inicio" && typeof v === "boolean") estado[k] = v;
  }
  return { orden, estado, porUso: o.porUso !== false };
}

export const hayBarraConfigurada = (b: BarraInicio) => b.orden.length > 0 || Object.keys(b.estado).length > 0;

/**
 * Las secciones que la barra muestra, en el orden guardado. Lo que se apagó a mano no sale; lo que se prendió a mano sale
 * aunque ya esté en el menú principal; el resto sigue la regla de siempre (`activaPorDefecto`). Las secciones nuevas, que
 * todavía no están en el orden guardado, van al final en su orden de siempre.
 */
export function aplicarBarra<T extends { id: string }>(todas: T[], barra: BarraInicio, activaPorDefecto: (s: T) => boolean): T[] {
  const rango = (id: string) => {
    const i = barra.orden.indexOf(id);
    return i === -1 ? barra.orden.length : i;
  };
  return todas
    .map((s, i) => ({ s, i }))
    .filter(({ s }) => barra.estado[s.id] ?? activaPorDefecto(s))
    .sort((a, b) => rango(a.s.id) - rango(b.s.id) || a.i - b.i)
    .map(({ s }) => s);
}
