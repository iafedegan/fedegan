// Formatos de respuesta del chat GCD: dónde se va a publicar define qué tan larga puede ser.

export type RedId = "whatsapp" | "x" | "facebook" | "instagram" | "tiktok" | "linkedin" | "completa";

export const REDES: { id: RedId; nombre: string; corto: string; limite: number | null; guia: string }[] = [
  { id: "x", nombre: "X (Twitter)", corto: "X", limite: 280, guia: "Máximo 280 caracteres. Reconocimiento muy corto, una o dos preguntas con dato y un cierre de pocas palabras." },
  { id: "whatsapp", nombre: "WhatsApp", corto: "WhatsApp", limite: 500, guia: "Máximo 500 caracteres. Conversacional, como se le escribe a un conocido." },
  { id: "tiktok", nombre: "TikTok", corto: "TikTok", limite: 300, guia: "Máximo 300 caracteres. Muy directo y sencillo." },
  { id: "facebook", nombre: "Facebook", corto: "Facebook", limite: 800, guia: "Máximo 800 caracteres. Caben dos o tres preguntas con dato." },
  { id: "instagram", nombre: "Instagram", corto: "Instagram", limite: 1000, guia: "Máximo 1.000 caracteres. Cercano y claro." },
  { id: "linkedin", nombre: "LinkedIn", corto: "LinkedIn", limite: 1500, guia: "Hasta 1.500 caracteres. Algo más de contexto, con el mismo tono humano." },
  { id: "completa", nombre: "Respuesta completa", corto: "Completa", limite: null, guia: "Sin límite fijo: todos los hechos que vengan al caso, con el mismo tono humano y sin relleno." },
];

export const red = (id: string | null | undefined) => REDES.find((r) => r.id === id) ?? REDES[1];

export type Fuente = { n: number; tipo: "dato" | "tabla" | "web" | "equipo"; titulo: string; cita: string; url?: string; documento?: string };
export type Parte = { texto: string; refs: number[] };
/** Una de las respuestas posibles, con su enfoque, sus citas y lo que hay que revisar antes de publicarla. */
export type Opcion = { enfoque: string; texto: string; fuentes: Fuente[]; partes: Parte[]; avisos?: string[] };
/**
 * Citas de una respuesta (las de la primera opción, para mensajes viejos y el historial), más cómo se razonó,
 * el modelo que la escribió, lo que el ganadero debe revisar y las opciones cuando se generan varias.
 */
export type Citas = { fuentes: Fuente[]; partes: Parte[]; analisis?: string; avisos?: string[]; modelo?: string; opciones?: Opcion[] };

export type TextoAutor = { autor?: string; texto: string };
/**
 * Lo que se leyó del enlace que pegó el ganadero: el comentario, la publicación a la que responde (y la citada o la
 * anterior en el hilo) o, en páginas en general, su contenido. `nota` explica por qué no se pudo leer.
 */
export type ContextoEnlace = {
  url: string;
  sitio: string;
  ok: boolean;
  comentario?: TextoAutor;
  publicacion?: TextoAutor;
  anterior?: TextoAutor;
  citada?: TextoAutor;
  pagina?: { titulo?: string; texto: string };
  nota?: string;
};
