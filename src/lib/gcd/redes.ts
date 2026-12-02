// Formatos de respuesta del chat GCD: dónde se va a publicar define qué tan larga puede ser.

export type RedId = "whatsapp" | "x" | "facebook" | "instagram" | "tiktok" | "linkedin" | "completa";

export const REDES: { id: RedId; nombre: string; corto: string; limite: number | null; guia: string }[] = [
  { id: "x", nombre: "X (Twitter)", corto: "X", limite: 280, guia: "Máximo 280 caracteres en total, incluidos espacios. Una sola idea, directa. Sin hashtags salvo que el comentario los use." },
  { id: "whatsapp", nombre: "WhatsApp", corto: "WhatsApp", limite: 500, guia: "Entre 2 y 4 frases, máximo 500 caracteres. Tono conversacional y cercano." },
  { id: "tiktok", nombre: "TikTok", corto: "TikTok", limite: 300, guia: "Máximo 300 caracteres. Muy directo, frases cortas, lenguaje sencillo." },
  { id: "facebook", nombre: "Facebook", corto: "Facebook", limite: 800, guia: "Uno o dos párrafos cortos, máximo 800 caracteres." },
  { id: "instagram", nombre: "Instagram", corto: "Instagram", limite: 1000, guia: "Máximo 1.000 caracteres. Párrafos cortos y amables; se puede cerrar con una invitación a informarse." },
  { id: "linkedin", nombre: "LinkedIn", corto: "LinkedIn", limite: 1500, guia: "Hasta 1.500 caracteres. Tono profesional, con el dato principal primero y luego el contexto." },
  { id: "completa", nombre: "Respuesta completa", corto: "Completa", limite: null, guia: "Respuesta completa y ordenada, con todos los datos pertinentes. Puede usar listas cortas. Sin límite fijo de extensión, pero sin relleno." },
];

export const red = (id: string | null | undefined) => REDES.find((r) => r.id === id) ?? REDES[1];

export type Fuente = { n: number; tipo: "dato" | "tabla" | "web" | "equipo"; titulo: string; cita: string; url?: string; documento?: string };
export type Parte = { texto: string; refs: number[] };
export type Citas = { fuentes: Fuente[]; partes: Parte[] };
