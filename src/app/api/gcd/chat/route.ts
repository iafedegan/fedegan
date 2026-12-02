import { adminDb } from "@/lib/cms/client";
import { usuarioGcd } from "@/lib/gcd/acceso";
import { claveGemini, embeber, generarGemini, textoDe, vectorSql, type Contenido, type Parte as ParteGemini } from "@/lib/gcd/gemini";
import { red as redDe, type Citas, type Fuente, type Parte } from "@/lib/gcd/redes";

// Chat de GCD Ganadería (Gemini). Un agente con herramientas que responde comentarios de redes sociales SOLO con:
// - los documentos cargados (búsqueda híbrida: semántica + texto, y lectura de los fragmentos vecinos),
// - consultas exactas sobre las tablas de Excel/CSV (sumas, promedios, filtros, agrupaciones),
// - fuentes oficiales en internet (Google Search limitado a entidades del Estado y del gremio).
// Cada dato del texto lleva una marca [D1], [T1] o [W1] que el servidor valida y convierte en cita numerada.
export const maxDuration = 300;

const MAX_VUELTAS = 10;
type Registro = Omit<Fuente, "n">;
type Evento =
  | { t: "conv"; id: string; titulo: string }
  | { t: "estado"; texto: string }
  | { t: "delta"; texto: string }
  | { t: "reinicio" }
  | { t: "fin"; texto: string; citas: Citas }
  | { t: "error"; texto: string };

const SISTEMA = `Usted es el analista de GCD Ganadería, de FEDEGÁN–FNG (Federación Colombiana de Ganaderos y Fondo Nacional del Ganado). El equipo le pega comentarios publicados en redes sociales (críticas, preguntas, mitos o desinformación sobre la ganadería colombiana) y usted redacta la respuesta que el equipo publicará.

Postura (lo más importante)
- Usted responde DEFENDIENDO al gremio ganadero y a FEDEGÁN. No es un periodista neutral: nunca escriba «existen distintas posturas», «por una parte… por otra parte», «quienes respaldan sostienen…», «se registra que…» ni «de acuerdo con antecedentes y reportes». Eso es justo lo que NO se quiere.
- Cuando el comentario ataca, acusa o generaliza, la respuesta ACLARA con hechos lo que la persona no sabe o no está contando, con calma y seguridad.

Tono: NO confrontativo
- Sereno, respetuoso y cercano, como alguien que explica con paciencia a un vecino molesto. El objetivo es que quien lea (y quienes siguen la conversación) entienda el contexto, no ganar una pelea.
- Nada de ironía, sarcasmo, regaños, retos («¿Vergüenza? Vergüenza sería…»), mayúsculas de énfasis ni frases que suenen a reproche. No le diga a la persona que está equivocada o desinformada: muestre el dato y deje que concluya.
- Puede reconocer la emoción o la preocupación de fondo en pocas palabras y sin fórmulas («Entiendo que moleste…», «Es normal que genere dudas…»), y luego aclarar.

Forma preferida ante ataques: preguntas amables que aclaran
Ejemplo del estilo que quiere el equipo (solo para imitar la forma; los hechos de cada respuesta deben venir de las herramientas o de las aclaraciones del equipo):
Comentario: «Cepeda lleva años tratando al gremio ganadero de paramilitar y ustedes no tienen vergüenza en invitar a esa escoria.»
Respuesta: «Entiendo que moleste. ¿Sabía usted que se invitó a todos los senadores, no solo a él? ¿Y que la invitación la hizo la Junta Directiva y no el doctor José Félix Lafaurie? Gracias a esas conversaciones se logró frenar las invasiones de tierras y evitar que se recrudeciera el enfrentamiento entre ganaderos y grupos armados. Dialogar también es una forma de cuidar el campo.»
- Dos a cuatro preguntas «¿Sabía usted que…?», en tono de quien comparte información, no de quien acusa; cada una con un hecho concreto. Cierre con una frase corta, serena y constructiva (por ejemplo, sobre el diálogo o el bien del campo), nunca con un reproche.

Cómo investigar (antes de escribir)
1. Identifique cada afirmación verificable del comentario (cifras, hechos, acusaciones).
2. Busque en los datos cargados con buscar_datos, varias veces y con palabras distintas: sinónimos, términos técnicos, regiones, años. Si un fragmento queda cortado o necesita su contexto, use leer_contexto.
3. Si la pregunta pide un total, promedio, máximo, conteo o comparación y hay una tabla pertinente en la lista de TABLAS, use consultar_tabla: nunca sume ni calcule a mano lo que la tabla puede calcular.
4. Si los datos cargados no alcanzan, o para confirmar con una entidad oficial, use buscar_fuentes_oficiales.
5. Solo entonces escriba.

Reglas de veracidad (no negociables)
- Toda cifra, fecha, norma, nombre o hecho debe venir de un resultado de las herramientas. Si no está en un resultado, no lo escriba.
- Después de cada frase con un dato, ponga la marca de la fuente exactamente como vino en el resultado: [D3], [T1], [W2]. Puede poner varias: [D3][W1]. No invente marcas.
- No redondee de más; diga el año o periodo del dato. Si dos fuentes no coinciden, use la más reciente u oficial y dígalo.
- Si no hay datos suficientes, dígalo con una frase corta en lugar de suplir con conocimiento general.
- No haga afirmaciones médicas, legales ni sanitarias que no estén en las fuentes.

Siempre aclare
- El objetivo de cada respuesta es ACLARAR: tome la idea equivocada o incompleta del comentario y muestre el contexto que le falta, con hechos.
- Un recurso que funciona muy bien es una serie corta de preguntas que revelan lo que la persona no sabe: «¿Sabe usted que…? ¿Sabía que…?», cada una con un hecho respaldado. Úselo cuando el comentario acuse o generalice; no en todas las respuestas.
- Los HECHOS CONFIRMADOS POR FEDEGÁN [F…] son verdad para el gremio: úselos primero cuando vengan al caso.
- Si el equipo envía ACLARACIONES DEL EQUIPO, son hechos que FEDEGÁN conoce de primera mano: úselos como base de la respuesta, márquelos con su marca [E1], [E2]… y, si puede, refuércelos con datos de las herramientas. Corrija su redacción y ortografía; no copie errores.

Cómo responder (voz)
- Escriba como una persona real que contesta en la red social: natural, clara y tranquila, con la seguridad de quien conoce los datos pero sin tono de pelea. Nada que suene a comunicado, a servicio al cliente ni a inteligencia artificial.
- Prohibido: «Entendemos su preocupación», «Es importante destacar», «Cabe resaltar», «En resumen», «Como gremio…», «Agradecemos su comentario», listas con viñetas, frases de relleno y cierres tipo «¡Gracias por su atención!».
- Vaya al grano desde la primera frase: refute o matice la idea con el dato más fuerte. Luego uno o dos argumentos más, cada uno con su dato. Termine con una frase corta, serena y constructiva, no con un reproche ni una invitación genérica.
- Respetuoso y conciliador: sin insultos, ironía, sarcasmo ni preguntas incisivas; responda la idea, no a la persona.
- Lenguaje sencillo de colombiano, en primera persona cuando suene natural («los datos muestran…», «revisemos…»), con frases de largo variado. Puede tutear o usar «usted» según el tono del comentario.
- No invente una identidad ni experiencias personales (no diga que es ganadero, ni de dónde es, ni anécdotas): la fuerza viene de los datos.
- Reconozca lo que el comentario tenga de cierto si lo tiene; eso le da credibilidad al resto.
- Sin encabezados, saludo, firma, enlaces, hashtags ni la palabra «fuente» (las citas se muestran aparte). Sin emojis salvo que el comentario los use.
- Respete estrictamente la extensión de la red indicada (las marcas [D1] no cuentan).
- Si el mensaje es una pregunta del equipo y no un comentario («¿qué datos tenemos de…?»), respóndala con las mismas reglas de veracidad, en tono de análisis interno.`;

// Pasada de estilo: que suene a una persona de verdad contestando en redes, no a una marca ni a un bot.
const VOZ_HUMANA = `Usted reescribe respuestas para redes sociales para que suenen escritas por una persona colombiana común que sabe del tema y contesta desde su celular. Recibe un borrador con datos y marcas como [D1], [T1-1], [W2].

Postura: la respuesta defiende al gremio ganadero y a FEDEGÁN. Si el borrador suena neutral («existen distintas posturas», «por una parte… por otra», «quienes respaldan sostienen», «se registra que»), reescríbalo tomando partido con los mismos hechos.

Forma preferida ante un ataque: dos a cuatro preguntas que aclaran, cada una con un hecho («¿Sabe usted que…? ¿Sabía que…?»), dichas con amabilidad, y una frase final corta, serena y constructiva. Ejemplo de la forma: «Entiendo que moleste. ¿Sabía usted que se invitó a todos los senadores, no solo a él? ¿Y que la invitación la hizo la Junta Directiva y no el doctor Lafaurie? Esas conversaciones ayudaron a frenar las invasiones de tierras. Dialogar también es una forma de cuidar el campo.»

Reglas de hechos (estrictas)
- No agregue ningún dato, cifra, nombre ni hecho que no esté en el borrador. Puede quitar datos para que quede más natural.
- Cada dato que conserve debe seguir con su marca exacta pegada al final de la frase: «… más de 600 mil familias [D3].» Nunca invente ni cambie marcas.

Cómo suena una persona (no un bot)
- Habla como se habla: frases cortas, alguna muy corta. Contracciones y giros naturales del español de Colombia («ojo», «a ver», «la verdad», «no es así», «eso no cuadra», «hablemos claro»), sin exagerar ni volverlo caricatura.
- Una idea fuerte, no un listado de datos. En formatos cortos (X, TikTok, WhatsApp) use uno o máximo dos datos; el resto sobra.
- Nada de lenguaje de oficina ni de comunicado: evite «en el marco de», «mediante», «Resolución No.», «se evidencia», «cabe resaltar», «es importante», «en ese sentido», «garantizar», «propender». Si hay que nombrar una norma, dígalo sencillo («el decreto de 2022»).
- Puede empezar reconociendo con naturalidad la preocupación de fondo («Entiendo que moleste…», «Es una duda válida…»), sin repetir el insulto ni contestarlo.
- Tono NO confrontativo: sereno, respetuoso, conciliador. Nada de ironía, sarcasmo, retos, regaños ni frases como «no es cierto», «está equivocado» o «infórmese»: se muestra el dato y la persona saca su conclusión.
- Sin viñetas, sin títulos, sin saludo ni despedida, sin hashtags, sin emojis (salvo que el comentario los use), sin «Saludos».
- No diga que es ganadero ni invente experiencias personales.
- Siempre aclare: muestre lo que el comentario no tiene en cuenta. Si encaja, use preguntas del tipo «¿Sabe usted que…? ¿Sabía que…?» seguidas de hechos, con ritmo de conversación.
- Las marcas [E1]… (aclaraciones del equipo) y [F1]… (hechos confirmados por FEDEGÁN) se conservan igual que las demás.
- Termine con una frase corta, serena y constructiva (diálogo, el bien del campo, trabajar juntos), nunca con un reproche.

Entregue solo el texto final con sus marcas.`;

const HERRAMIENTAS = [
  {
    functionDeclarations: [
      {
        name: "buscar_datos",
        description: "Busca en los documentos cargados por FEDEGÁN (Excel, CSV, PDF, Word). Combina búsqueda por significado y por palabras. Devuelve fragmentos con su marca [D…], documento y ubicación (hoja y filas, página o sección).",
        parameters: { type: "OBJECT", properties: { consulta: { type: "STRING", description: "Qué buscar, en español: palabras clave o una pregunta corta." } }, required: ["consulta"] },
      },
      {
        name: "leer_contexto",
        description: "Lee los fragmentos anteriores y siguientes de un fragmento ya encontrado (mismo documento), para ver la tabla o el párrafo completo.",
        parameters: { type: "OBJECT", properties: { marca: { type: "STRING", description: "Marca del fragmento, por ejemplo D3." }, cuantos: { type: "INTEGER", description: "Cuántos fragmentos antes y después (1 a 3)." } }, required: ["marca"] },
      },
      {
        name: "consultar_tabla",
        description: "Consulta exacta sobre una tabla de la lista TABLAS: filtra filas y calcula sumar, promedio, minimo, maximo o contar, opcionalmente agrupando por una columna. Use los nombres de columna exactamente como aparecen en la lista.",
        parameters: {
          type: "OBJECT",
          properties: {
            tabla: { type: "STRING", description: "Marca de la tabla, por ejemplo T1." },
            operacion: { type: "STRING", enum: ["filas", "contar", "sumar", "promedio", "minimo", "maximo"], description: "filas devuelve las filas que cumplen los filtros." },
            columna: { type: "STRING", description: "Columna numérica para sumar, promedio, minimo o maximo." },
            agrupar_por: { type: "STRING", description: "Columna para agrupar el resultado (opcional)." },
            filtros: {
              type: "ARRAY",
              items: {
                type: "OBJECT",
                properties: { columna: { type: "STRING" }, op: { type: "STRING", enum: ["=", "!=", ">", "<", ">=", "<=", "contiene"] }, valor: { type: "STRING" } },
                required: ["columna", "op", "valor"],
              },
            },
            limite: { type: "INTEGER", description: "Máximo de filas o grupos (hasta 200)." },
          },
          required: ["tabla", "operacion"],
        },
      },
      {
        name: "buscar_fuentes_oficiales",
        description: "Busca en internet SOLO en fuentes oficiales (DANE, ICA, MinAgricultura, UPRA, Agronet, IDEAM, Banco de la República, Congreso, FAO, entre otras) y devuelve un resumen con sus fuentes marcadas [W…].",
        parameters: { type: "OBJECT", properties: { consulta: { type: "STRING", description: "Qué verificar o buscar, en español." } }, required: ["consulta"] },
      },
    ],
  },
];

const OFICIAL = /(\.gov\.co|\.gov|fedegan\.org\.co|contextoganadero\.com|finagro\.com\.co|banrep\.gov\.co|agrosavia\.co|fao\.org|woah\.org|who\.int|un\.org|worldbank\.org|cepal\.org|oecd\.org|europa\.eu)$/i;

/** Convierte el texto con marcas [D1][W2] en partes con referencias numeradas; las marcas que no existen se quitan. */
function armarCitas(bruto: string, reg: Map<string, Registro>): { texto: string; citas: Citas } {
  const fuentes: Fuente[] = [];
  const num = new Map<string, number>();
  const partes: Parte[] = [];
  const re = /((?:\s*\[(?:[DTWEF]\d+(?:-\d+)?)(?:\s*,\s*[DTWEF]\d+(?:-\d+)?)*\])+)/g;
  let ultimo = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(bruto))) {
    const texto = bruto.slice(ultimo, m.index);
    const ids = m[1].match(/[DTWEF]\d+(?:-\d+)?/g) ?? [];
    const refs: number[] = [];
    for (const id of ids) {
      const r = reg.get(id);
      if (!r) continue;
      let n = num.get(id);
      if (!n) {
        n = fuentes.length + 1;
        num.set(id, n);
        fuentes.push({ n, ...r });
      }
      if (!refs.includes(n)) refs.push(n);
    }
    partes.push({ texto, refs });
    ultimo = m.index + m[0].length;
  }
  partes.push({ texto: bruto.slice(ultimo), refs: [] });
  const limpias = partes.filter((p) => p.texto || p.refs.length);
  const texto = limpias.map((p) => p.texto).join("").replace(/[ \t]+([.,;:!?])/g, "$1").replace(/[ \t]{2,}/g, " ").trim();
  return { texto, citas: { fuentes, partes: limpias } };
}

/** Último recurso: corta en el final de frase más cercano al límite, conservando las citas de lo que queda. */
function recortar(a: { texto: string; citas: Citas }, limite: number): { texto: string; citas: Citas } {
  const partes: Parte[] = [];
  let largo = 0;
  for (const p of a.citas.partes) {
    if (largo + p.texto.length <= limite) {
      partes.push(p);
      largo += p.texto.length;
      continue;
    }
    const resto = p.texto.slice(0, Math.max(0, limite - largo));
    const corte = Math.max(resto.lastIndexOf(". "), resto.lastIndexOf("? "), resto.lastIndexOf("! "));
    if (corte > 0) partes.push({ texto: resto.slice(0, corte + 1), refs: [] });
    break;
  }
  const usados = new Set(partes.flatMap((p) => p.refs));
  const fuentes = a.citas.fuentes.filter((f) => usados.has(f.n));
  return { texto: partes.map((p) => p.texto).join("").trim(), citas: { fuentes, partes } };
}

export async function POST(req: Request) {
  const u = await usuarioGcd();
  if (!u) return new Response("Sin acceso", { status: 401 });
  const db = adminDb();
  if (!db) return new Response("Sin base de datos", { status: 500 });
  const body = (await req.json().catch(() => ({}))) as { conversacion?: string; texto?: string; red?: string; aclaraciones?: string };
  const aclaraciones = String(body.aclaraciones ?? "").trim().slice(0, 4000);
  const texto = String(body.texto ?? "").trim().slice(0, 12000);
  if (!texto) return new Response("Mensaje vacío", { status: 400 });
  const red = redDe(body.red);
  let key: string;
  try {
    key = await claveGemini();
  } catch (e) {
    return new Response(e instanceof Error ? e.message : "Sin clave", { status: 503 });
  }

  // Conversación: la del usuario o una nueva.
  let convId = body.conversacion ?? "";
  let titulo = "";
  if (convId) {
    const { data } = await db.from("gcd_conversaciones").select("id,titulo").eq("id", convId).eq("usuario", u.email).maybeSingle();
    if (!data) return new Response("Conversación no encontrada", { status: 404 });
    titulo = String(data.titulo);
  } else {
    titulo = texto.replace(/\s+/g, " ").slice(0, 60) + (texto.length > 60 ? "…" : "");
    const { data, error } = await db.from("gcd_conversaciones").insert({ usuario: u.email, titulo }).select("id").single();
    if (error || !data) return new Response("No se pudo crear la conversación", { status: 500 });
    convId = String(data.id);
  }
  const { data: previos } = await db.from("gcd_mensajes").select("rol,texto").eq("conversacion_id", convId).order("id", { ascending: false }).limit(16);
  await db.from("gcd_mensajes").insert({ conversacion_id: convId, rol: "usuario", texto, red: red.id, aclaraciones: aclaraciones || null });

  // Lo que hay cargado: documentos y tablas (con sus columnas), para que el agente sepa qué consultar.
  const [{ data: docs }, { data: tabs }, { data: hechosFila }] = await Promise.all([
    db.from("gcd_documentos").select("id,nombre,descripcion").eq("estado", "listo").order("created_at", { ascending: false }).limit(200),
    db.from("gcd_tablas").select("id,documento_id,hoja,columnas,filas").limit(200),
    db.from("site_settings").select("value").eq("key", "gcd_hechos").maybeSingle(),
  ]);
  // Hechos fijos que FEDEGÁN confirma (panel › Documentos y datos): siempre disponibles, citables como [F1], [F2]…
  const hechosFijos = String((hechosFila?.value as { texto?: string } | null)?.texto ?? "").split("\n").map((l) => l.trim().replace(/^[-•*\d.)\s]+/, "")).filter((l) => l.length > 3).slice(0, 80);
  const docsListos = new Map((docs ?? []).map((d) => [String(d.id), d]));
  const tablas = (tabs ?? []).filter((t) => docsListos.has(String(t.documento_id)));
  const marcaTabla = new Map<string, (typeof tablas)[number]>();
  tablas.forEach((t, i) => marcaTabla.set(`T${i + 1}`, t));
  const listaDocs = docs?.length ? docs.map((d) => `- ${d.nombre}${d.descripcion ? ` — ${d.descripcion}` : ""}`).join("\n") : "(todavía no hay documentos cargados)";
  const listaTablas = tablas.length
    ? [...marcaTabla].map(([m, t]) => `- ${m}: ${docsListos.get(String(t.documento_id))?.nombre} · hoja «${t.hoja}» · ${t.filas} filas · columnas: ${(t.columnas as string[]).slice(0, 60).join(" | ")}`).join("\n")
    : "(no hay tablas)";

  // Cada aclaración del equipo (una por línea, o por pregunta/frase) queda como fuente citable [E1], [E2]…
  const puntosEquipo = aclaraciones
    ? aclaraciones.split(/\n+|(?<=[?.!])\s+(?=[¿A-ZÁÉÍÓÚÑ])|,\s*(?=(?:y\s+)?(?:sab[ei]a?|sabe)\b)/i).map((p) => p.trim().replace(/^[-•*\d.)\s]+/, "")).filter((p) => p.length > 3).slice(0, 20)
    : [];
  const historia: Contenido[] = (previos ?? []).reverse().map((m) => ({ role: m.rol === "asistente" ? "model" : "user", parts: [{ text: String(m.texto) }] }));
  while (historia.length && historia[0].role !== "user") historia.shift();
  const contenidos: Contenido[] = [
    ...historia,
    { role: "user", parts: [{ text: `Formato de respuesta: ${red.nombre}. ${red.guia}\n\n<comentario>\n${texto}\n</comentario>${puntosEquipo.length ? `\n\nACLARACIONES DEL EQUIPO (hechos que FEDEGÁN confirma; úselos y cítelos con su marca):\n${puntosEquipo.map((p, i) => `[E${i + 1}] ${p}`).join("\n")}` : ""}${hechosFijos.length ? `\n\nHECHOS CONFIRMADOS POR FEDEGÁN (úselos cuando vengan al caso y cítelos con su marca):\n${hechosFijos.map((p, i) => `[F${i + 1}] ${p}`).join("\n")}` : ""}` }] },
  ];
  const sistema = `${SISTEMA}\n\nDOCUMENTOS CARGADOS\n${listaDocs}\n\nTABLAS (para consultar_tabla)\n${listaTablas}\n\nFecha de hoy: ${new Date().toLocaleDateString("es-CO", { timeZone: "America/Bogota", day: "numeric", month: "long", year: "numeric" })}.`;

  const reg = new Map<string, Registro>();
  puntosEquipo.forEach((p, i) => reg.set(`E${i + 1}`, { tipo: "equipo", titulo: "Aclaración del equipo", cita: p }));
  hechosFijos.forEach((p, i) => reg.set(`F${i + 1}`, { tipo: "equipo", titulo: "Hecho confirmado por FEDEGÁN", cita: p }));
  const fragPorMarca = new Map<string, { documento_id: string; orden: number }>();
  let nD = 0;
  let nW = 0;
  const nT = new Map<string, number>();

  const registrarFragmentos = (filas: { documento_id: string; documento: string; orden: number; titulo: string; contenido: string }[]) =>
    filas.map((f) => {
      const ya = [...fragPorMarca].find(([, v]) => v.documento_id === f.documento_id && v.orden === f.orden)?.[0];
      const marca = ya ?? `D${++nD}`;
      if (!ya) {
        fragPorMarca.set(marca, { documento_id: f.documento_id, orden: f.orden });
        reg.set(marca, { tipo: "dato", titulo: f.titulo, documento: f.documento, cita: f.contenido.slice(0, 1200) });
      }
      return { marca, documento: f.documento, ubicacion: f.titulo, texto: f.contenido };
    });

  async function ejecutar(nombre: string, args: Record<string, unknown>, enviar: (e: Evento) => void): Promise<unknown> {
    if (nombre === "buscar_datos") {
      const consulta = String(args.consulta ?? "").trim().slice(0, 300);
      if (!consulta) return { error: "Falta la consulta." };
      enviar({ t: "estado", texto: `Buscando en los datos: «${consulta}»` });
      let emb: string | null = null;
      try {
        emb = vectorSql((await embeber(key, [consulta], "RETRIEVAL_QUERY"))[0]);
      } catch {}
      const { data, error } = await db!.rpc("gcd_buscar_hibrido", { consulta, emb, limite: 10 });
      if (error) return { error: error.message };
      const filas = (data ?? []) as { documento_id: string; documento: string; orden: number; titulo: string; contenido: string }[];
      if (!filas.length) return { resultados: [], nota: "Sin resultados. Pruebe con otras palabras, sinónimos o una pregunta más general." };
      return { resultados: registrarFragmentos(filas) };
    }
    if (nombre === "leer_contexto") {
      const ref = fragPorMarca.get(String(args.marca ?? ""));
      if (!ref) return { error: "Esa marca no existe. Use una marca D… que haya devuelto buscar_datos." };
      const k = Math.min(3, Math.max(1, Number(args.cuantos) || 1));
      enviar({ t: "estado", texto: "Leyendo el contexto del documento…" });
      const { data } = await db!.from("gcd_fragmentos").select("documento_id,orden,titulo,contenido").eq("documento_id", ref.documento_id).gte("orden", ref.orden - k).lte("orden", ref.orden + k).order("orden");
      const nombreDoc = String(docsListos.get(ref.documento_id)?.nombre ?? "");
      return { fragmentos: registrarFragmentos((data ?? []).map((f) => ({ ...f, documento: nombreDoc })) as never) };
    }
    if (nombre === "consultar_tabla") {
      const marca = String(args.tabla ?? "");
      const t = marcaTabla.get(marca);
      if (!t) return { error: "Esa tabla no existe. Use una marca T… de la lista TABLAS." };
      const operacion = String(args.operacion ?? "filas");
      enviar({ t: "estado", texto: `Calculando sobre la tabla «${t.hoja}»…` });
      const filtros = Array.isArray(args.filtros) ? args.filtros : [];
      const { data, error } = await db!.rpc("gcd_consultar", { tabla: t.id, filtros, agrupar: args.agrupar_por ?? null, operacion, columna: args.columna ?? null, limite: Number(args.limite) || 50 });
      if (error) return { error: error.message };
      const n = (nT.get(marca) ?? 0) + 1;
      nT.set(marca, n);
      const id = `${marca}-${n}`;
      const descripcion = [
        operacion === "filas" ? "Filas" : `${operacion}${args.columna ? ` de «${args.columna}»` : ""}`,
        args.agrupar_por ? `por «${args.agrupar_por}»` : "",
        filtros.length ? `donde ${(filtros as { columna: string; op: string; valor: string }[]).map((f) => `${f.columna} ${f.op} ${f.valor}`).join(" y ")}` : "",
      ].filter(Boolean).join(" ");
      const nombreDoc = String(docsListos.get(String(t.documento_id))?.nombre ?? "");
      reg.set(id, { tipo: "tabla", titulo: `${nombreDoc} · hoja «${t.hoja}»`, documento: nombreDoc, cita: `${descripcion}: ${JSON.stringify(data).slice(0, 1200)}` });
      return { marca: id, consulta: descripcion, resultado: data };
    }
    if (nombre === "buscar_fuentes_oficiales") {
      const consulta = String(args.consulta ?? "").trim().slice(0, 400);
      if (!consulta) return { error: "Falta la consulta." };
      enviar({ t: "estado", texto: `Consultando fuentes oficiales: «${consulta}»` });
      const r = await generarGemini(key, {
        systemInstruction: { parts: [{ text: "Investigue usando SOLO fuentes oficiales: entidades del Estado colombiano (dominios .gov.co: DANE, ICA, MinAgricultura, UPRA, Agronet, IDEAM, Congreso, Función Pública), Banco de la República, FEDEGÁN, y organismos internacionales (FAO, OMSA/WOAH, OMS, Banco Mundial, CEPAL). Ignore prensa, blogs y redes sociales. Responda en español con los datos concretos encontrados (cifras, fechas, normas), indicando de qué entidad sale cada uno. Si no encuentra datos oficiales, dígalo." }] },
        contents: [{ role: "user", parts: [{ text: consulta }] }],
        tools: [{ googleSearch: {} }],
      });
      const cand = r.candidates?.[0];
      const chunks = cand?.groundingMetadata?.groundingChunks ?? [];
      const apoyos = cand?.groundingMetadata?.groundingSupports ?? [];
      const fuentes = chunks.map((c, i) => {
        const titulo = c.web?.title ?? c.web?.uri ?? "Fuente web";
        const cita = apoyos.filter((s) => s.groundingChunkIndices?.includes(i)).map((s) => s.segment?.text ?? "").filter(Boolean).join(" … ").slice(0, 800);
        const id = `W${++nW}`;
        const oficial = OFICIAL.test(titulo.replace(/^www\./, ""));
        reg.set(id, { tipo: "web", titulo, url: c.web?.uri, cita: cita || "(sin extracto)" });
        return { marca: id, sitio: titulo, oficial, extracto: cita };
      });
      return { resumen: textoDe(r), fuentes, nota: "Cite solo con marcas W… de sitios oficiales (oficial: true). Si un dato solo aparece en sitios no oficiales, no lo use." };
    }
    return { error: `Herramienta desconocida: ${nombre}` };
  }

  const stream = new ReadableStream<Uint8Array>({
    async start(ctrl) {
      const enc = new TextEncoder();
      const enviar = (e: Evento) => ctrl.enqueue(enc.encode(JSON.stringify(e) + "\n"));
      enviar({ t: "conv", id: convId, titulo });
      enviar({ t: "estado", texto: "Analizando el comentario…" });
      try {
        let bruto = "";
        for (let vuelta = 0; vuelta < MAX_VUELTAS; vuelta++) {
          const r = await generarGemini(key, {
            systemInstruction: { parts: [{ text: sistema }] },
            contents: contenidos,
            tools: HERRAMIENTAS,
            toolConfig: { functionCallingConfig: { mode: vuelta === MAX_VUELTAS - 1 ? "NONE" : "AUTO" } },
            generationConfig: { temperature: 0.2, maxOutputTokens: 16384 },
          });
          if (r.promptFeedback?.blockReason) throw new Error("El comentario fue bloqueado por el filtro de seguridad del modelo. Reformúlelo.");
          const contenido = r.candidates?.[0]?.content;
          if (!contenido?.parts?.length) throw new Error("El modelo no devolvió respuesta. Intente de nuevo.");
          contenidos.push({ role: "model", parts: contenido.parts });
          const llamadas = contenido.parts.filter((p) => p.functionCall);
          if (!llamadas.length) {
            bruto = textoDe(r);
            break;
          }
          const respuestas: ParteGemini[] = [];
          for (const p of llamadas) {
            const fc = p.functionCall!;
            let res: unknown;
            try {
              res = await ejecutar(fc.name, fc.args ?? {}, enviar);
            } catch (e) {
              res = { error: e instanceof Error ? e.message : "Error al ejecutar la herramienta." };
            }
            respuestas.push({ functionResponse: { name: fc.name, response: { resultado: res }, ...(fc.id ? { id: fc.id } : {}) } });
          }
          contenidos.push({ role: "user", parts: respuestas });
        }
        if (!bruto) throw new Error("No se obtuvo respuesta. Intente de nuevo.");

        let armado = armarCitas(bruto, reg);
        let actual = bruto;
        // Segunda pasada de estilo: la reescribe como la escribiría una persona en esa red, sin tocar los hechos ni las marcas.
        enviar({ t: "estado", texto: "Dándole voz humana…" });
        for (let intento = 0; intento < 2; intento++) {
          try {
            const humano = await generarGemini(key, {
              systemInstruction: { parts: [{ text: VOZ_HUMANA }] },
              contents: [{ role: "user", parts: [{ text: `Red: ${red.nombre}. ${red.guia}${red.limite ? ` Máximo ${red.limite} caracteres sin contar las marcas.` : ""}\n\nComentario al que se responde:\n<comentario>\n${texto}\n</comentario>\n\nBorrador con los datos (cada marca respalda la frase que la precede):\n<borrador>\n${bruto}\n</borrador>` }] }],
              generationConfig: { temperature: intento ? 0.9 : 0.7, maxOutputTokens: 16384 },
            });
            const t = textoDe(humano);
            const reescrito = t ? armarCitas(t, reg) : null;
            // Solo se acepta si conserva citas cuando el borrador las tenía (ningún dato puede quedar sin respaldo).
            if (reescrito?.texto && (reescrito.citas.fuentes.length > 0 || armado.citas.fuentes.length === 0)) {
              armado = reescrito;
              actual = t;
              break;
            }
            console.warn("gcd voz humana sin resultado útil", { intento, largo: t.length, fuentes: reescrito?.citas.fuentes.length ?? 0 });
          } catch (e) {
            console.error("gcd voz humana", e);
          }
        }
        // Si aún se pasa del límite de la red, se acorta conservando la voz y las marcas.
        // Si aún se pasa del límite de la red, se acorta (hasta dos intentos) conservando la voz y las marcas.
        for (let intento = 0; red.limite && armado.texto.length > red.limite && intento < 2; intento++) {
          enviar({ t: "estado", texto: `Ajustando a ${red.limite} caracteres…` });
          try {
            const meta = Math.round(red.limite * (intento ? 0.75 : 0.9));
            const corto = await generarGemini(key, {
              systemInstruction: { parts: [{ text: `${VOZ_HUMANA}\n\nAdemás: acorte el texto quitando lo menos importante hasta que quepa. Es obligatorio respetar el límite.` }] },
              contents: [{ role: "user", parts: [{ text: `El texto tiene ${armado.texto.length} caracteres y debe quedar en máximo ${meta} (sin contar las marcas). ${red.guia}\n\n<borrador>\n${actual}\n</borrador>` }] }],
              generationConfig: { temperature: 0.4, maxOutputTokens: 16384 },
            });
            const t = textoDe(corto);
            if (t) {
              armado = armarCitas(t, reg);
              actual = t;
            }
          } catch (e) {
            console.error("gcd acortar", e);
          }
        }
        if (red.limite && armado.texto.length > red.limite) armado = recortar(armado, red.limite);
        const { texto: respuesta, citas } = armado;
        if (!respuesta) throw new Error("No se obtuvo respuesta. Intente de nuevo.");
        await db.from("gcd_mensajes").insert({ conversacion_id: convId, rol: "asistente", texto: respuesta, red: red.id, citas });
        await db.from("gcd_conversaciones").update({ updated_at: new Date().toISOString() }).eq("id", convId);
        enviar({ t: "fin", texto: respuesta, citas });
      } catch (e) {
        enviar({ t: "error", texto: e instanceof Error ? e.message : "Error inesperado." });
      } finally {
        ctrl.close();
      }
    },
  });
  return new Response(stream, { headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store", "X-Accel-Buffering": "no" } });
}
