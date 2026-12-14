// Índices del organigrama: nodos por id, iniciales y buscador (áreas, personas, Junta, regionales y sedes).
import { JUNTA, ORGANIGRAMA, TIPOS, type Nodo } from "@/content/organigrama";
import { CARGO_REGIONAL, EQUIPOS, REGIONALES } from "@/content/organigrama-personal";

export type Info = { nodo: Nodo; padre?: string; /** Ids de los antecesores, desde la raíz. */ camino: string[] };

function recorrer(n: Nodo, camino: string[], out: Map<string, Info>) {
  const padre = camino[camino.length - 1];
  out.set(n.id, { nodo: n, padre, camino });
  for (const l of n.laterales ?? []) out.set(l.id, { nodo: l, padre: n.id, camino: [...camino, n.id] });
  for (const h of n.hijos ?? []) recorrer(h, [...camino, n.id], out);
}

export const NODOS = new Map<string, Info>();
recorrer(ORGANIGRAMA, [], NODOS);

/** Minúsculas y sin tildes, para comparar lo que la persona escribe. */
export const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, " ").trim();

const PARTICULAS = new Set(["de", "del", "la", "las", "los", "y"]);

/** Iniciales del primer nombre y del primer apellido. */
export function iniciales(nombre: string) {
  const p = nombre.split(/\s+/).filter((w) => !PARTICULAS.has(w.toLowerCase()));
  return `${p[0]?.[0] ?? ""}${(p.length >= 4 ? p[2] : p[1])?.[0] ?? ""}`.toUpperCase();
}

export type Hallazgo = {
  id: string;
  clase: string;
  titulo: string;
  detalle: string;
  /** Texto normalizado donde se busca. */
  texto: string;
  orden: number;
  nodo?: string;
  regional?: string;
  persona?: string;
  sede?: string;
};

function indexar(): Hallazgo[] {
  const out: Hallazgo[] = [];
  const poner = (h: Omit<Hallazgo, "id" | "texto">, extra = "") => out.push({ ...h, id: `h${out.length}`, texto: norm(`${h.titulo} ${h.detalle} ${extra}`) });

  for (const [id, { nodo: n }] of NODOS) {
    poner({ clase: "Área", orden: 0, nodo: id, titulo: n.area, detalle: n.persona ? `${n.persona} · ${n.cargo ?? TIPOS[n.tipo]}` : (n.cargo ?? TIPOS[n.tipo]) });
    for (const g of EQUIPOS[id] ?? [])
      for (const m of g.gente) poner({ clase: "Equipo", orden: 5, nodo: id, persona: m.nombre, titulo: m.nombre, detalle: `${m.cargo} · ${n.area}` }, m.lugar);
  }
  for (const j of JUNTA) poner({ clase: "Junta", orden: 4, nodo: "junta", persona: j.nombre, titulo: j.nombre, detalle: `Junta Directiva Nacional · ${j.region}` });
  for (const r of REGIONALES) {
    const c = r.coordinador;
    poner({ clase: "Regional", orden: 1, regional: r.id, titulo: `Unidad regional ${r.nombre}`, detalle: `Coordina ${c.nombre} · ${c.sede}` }, "urdg");
    poner({ clase: "Coordinación", orden: 2, regional: r.id, persona: c.nombre, titulo: c.nombre, detalle: `Coordinación regional · ${r.nombre}` }, c.sede);
    for (const s of r.sedes) {
      poner({ clase: "Sede", orden: 3, regional: r.id, sede: s.sede, titulo: s.sede, detalle: `Sede de la regional ${r.nombre}` }, "municipio");
      for (const [nombre, cargo] of s.gente) poner({ clase: "En región", orden: 6, regional: r.id, sede: s.sede, persona: nombre, titulo: nombre, detalle: `${CARGO_REGIONAL[cargo]} · ${s.sede} (${r.nombre})` });
    }
  }
  return out;
}

let indice: Hallazgo[] | undefined;

export function buscar(consulta: string, max = 8): Hallazgo[] {
  const t = norm(consulta);
  if (t.length < 2) return [];
  indice ??= indexar();
  const partes = t.split(" ");
  const puntos = (h: Hallazgo) => {
    const titulo = norm(h.titulo);
    if (titulo.startsWith(t)) return 0;
    if (titulo.split(" ").some((w) => w.startsWith(partes[0]))) return 1;
    return titulo.includes(t) ? 2 : 3;
  };
  return indice
    .filter((h) => partes.every((p) => h.texto.includes(p)))
    .map((h) => ({ h, p: puntos(h) }))
    .sort((a, b) => a.p - b.p || a.h.orden - b.h.orden)
    .slice(0, max)
    .map((x) => x.h);
}
