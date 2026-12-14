import { getNav, getPartners, getPisos } from "@/lib/cms/content";
import { getBarraInicio } from "@/lib/cms/barra-inicio";
import { aplicarBarra, hayBarraConfigurada } from "@/lib/barra-inicio";
import { getHomeNews, getSecciones } from "@/lib/contexto";
import { getPublishedDesign } from "@/lib/design/store";
import { journeyPhotos } from "@/content/scroll-world";
import { getLegacyPage, legacyHref } from "@/content/legacy";
import menuData from "@/content/legacy/mainmenu.json";
import { ScrollWorld, type JourneyScene, type JourneySub } from "@/components/scroll-world/ScrollWorld";

// Recorrido scroll por los locales del directorio y las noticias, con fotos reales de finca.
// Los textos salen del CMS; la foto, de journeyPhotos (o la del propio local si no hay).
// Escena → opción del menú principal del portal actual.
const MENU_OF: Record<string, string> = {
  programas: "Programas",
  normatividad: "Normatividad",
  publicaciones: "Publicaciones",
  cifras: "Cifras del Sector",
  fng: "FNG",
  fep: "FEP",
  sig: "Sistema Integrado de Gestión",
};

const menu = menuData as { label: string; href: string; subs: { label: string; href: string }[] }[];

// Opciones de segundo nivel de cada escena: las mismas del menú desplegable del portal anterior.
// Todas se abren dentro del portal; la que no tenga página copiada no se ofrece (no se enlaza al sitio viejo).
function subsOf(id: string): JourneySub[] {
  const item = menu.find((m) => m.label === MENU_OF[id]);
  if (!item) return [];
  const seen = new Set<string>();
  const out: JourneySub[] = [];
  for (const sub of item.subs) {
    const key = sub.href.replace(/^https?:\/\/(www\.)?fedegan\.org\.co\//, "").replace(/\/$/, "");
    const page = getLegacyPage(key);
    const slug = page?.sections[0];
    if (!page || !slug) continue;
    const entry: JourneySub = { label: sub.label, href: legacyHref(slug, key) };
    if (!seen.has(entry.href)) {
      seen.add(entry.href);
      out.push(entry);
    }
  }
  return out;
}

const GANADERIA_SOSTENIBLE_URL = "https://static.fedegan.org.co/ganaderia-sostenible/index.html";

/** Las secciones del recorrido (CMS + orden del editor de diseño): las usan la portada clásica y las portadas de las plantillas. */
export async function getJourneyScenes(): Promise<JourneyScene[]> {
  const [pisos, news, design, secciones, aliados] = await Promise.all([getPisos(), getHomeNews(), getPublishedDesign(), getSecciones(), getPartners()]);
  const scenes: JourneyScene[] = [];
  for (const l of pisos.flatMap((p) => p.locales)) {
    const photo = journeyPhotos[l.id];
    const image = photo?.src ?? l.imagen;
    if (!image) continue;
    scenes.push({
      id: l.id,
      nombre: l.nombre,
      rubro: l.rubro,
      descripcion: l.descripcion,
      tags: l.tags ?? [],
      href: l.href,
      external: l.external,
      // «Cifras del sector» abre directo el Observatorio: sin segundo nivel.
      subs: l.id === "cifras" ? [] : subsOf(l.id),
      accent: l.accent ?? "216,181,88",
      image,
      pos: photo?.pos ?? l.imagenPos ?? "50% 50%",
      alt: photo?.alt ?? l.nombre,
    });
  }

  // Zona de pagos: cuota de fomento, planilla y biológico, a un clic desde el recorrido.
  scenes.push({
    id: "pagos",
    nombre: "Zona de pagos",
    rubro: "Servicios en línea",
    descripcion: "Pague la cuota de fomento ganadero y lechero, presente la planilla de recaudo y solicite el biológico, todo en un solo lugar. Elija quién es usted, qué necesita y siga los pasos.",
    tags: ["Cuota de fomento", "Planilla", "Biológico"],
    href: "/seccion/fng/recaudo-de-la-cuota-de-fomento-ganadero-y-lechero",
    subs: [
      { label: "Cuota de fomento · Carne o Leche", href: "/seccion/fng/recaudo-de-la-cuota-de-fomento-ganadero-y-lechero" },
      { label: "Recaudo biológico", href: "https://micrositios.goupagos.com.co/fedegan-ma", external: true },
    ],
    accent: "92,205,134",
    image: "/headers/ia-pagos.jpg",
    pos: "50% 50%",
    alt: "Productor ganadero revisando un pago en línea desde su finca",
  });

  // Noticias cierra el recorrido: usa la foto de la última nota con imagen (sin las generadas con IA).
  const lead = news.carousel.find((n) => n.image && !n.imageAlt?.toLowerCase().startsWith("imagen generada con ia"));
  scenes.push({
    id: "noticias",
    nombre: "Contexto Ganadero",
    rubro: "Actualidad",
    descripcion: "¿Quiere estar súper informado de lo que pasa en el sector? Entre a CONtexto Ganadero: periodismo del sector ganadero y agropecuario de Colombia, con verificación humana en cada nota, análisis y datos al día.",
    extra: news.carousel[0] ? { etiqueta: "La noticia del día", texto: news.carousel[0].title, href: `/noticias/${news.carousel[0].slug}` } : undefined,
    tags: ["CONtexto Ganadero"],
    href: "/noticias",
    subs: secciones.map((c) => ({ label: c.nombre, href: `/noticias?categoria=${c.slug}` })),
    accent: "216,181,88",
    image: lead?.image ?? "/headers/campo.jpg",
    pos: lead?.image ? "50% 50%" : "20% 45%",
    alt: lead?.imageAlt ?? "Vacas pastando en un potrero con cerca de alambre y árboles",
  });

  // Precio del ganado: acceso directo a los precios en el Observatorio de cifras.
  scenes.push({
    id: "precio-ganado",
    nombre: "Precio del ganado",
    rubro: "Mercado",
    descripcion: "Consulte el precio del ganado gordo, de la leche y de los insumos, con su variación frente al periodo anterior. Datos oficiales de FEDEGÁN en el Observatorio ganadero.",
    tags: ["Precios", "Mercado"],
    href: "/seccion/cifras-del-sector#precios",
    accent: "216,181,88",
    image: "/journey/cifras.jpg",
    pos: "50% 50%",
    alt: "Ganado en una pradera, referencia de los precios del mercado ganadero",
  });

  // Opinión: columnas y voces del sector (ya no va en el menú, se llega desde este índice).
  scenes.push({
    id: "opinion",
    nombre: "Opinión",
    rubro: "Columnas",
    descripcion: "Columnas y análisis de voces del sector ganadero: lea la opinión del presidente ejecutivo y de expertos sobre los temas que mueven al gremio.",
    tags: ["Columnas", "Análisis"],
    href: "/opinion",
    subs: [],
    accent: "216,181,88",
    image: "/headers/ia-cartas.jpg",
    pos: "50% 50%",
    alt: "Cartas y columnas de opinión sobre una mesa",
  });

  // Frases de invitación para cada sección (reemplazan la descripción neutra del directorio).
  const FRASES: Record<string, string> = {
    programas: "FEDEGÁN, el Fondo Nacional del Ganado, el Fondo de Estabilización de Precios, Fundagán y el proyecto Ganadería Colombiana Sostenible: conozca los programas con los que el gremio impulsa una ganadería más sostenible, sana y competitiva, y fomenta el consumo de carne y leche.",
    normatividad: "Leyes, decretos y resoluciones que rigen el sector ganadero, desde la Ley 89 de 1993 de la cuota de fomento hasta las normas sanitarias vigentes. ¿Busca una norma? Encuéntrela con el buscador y consúltela completa.",
    publicaciones: "Libros, cartillas, la revista Carta Fedegán, cuadernos ganaderos y presentaciones del gremio: material técnico y de consulta para productores, estudiantes e investigadores, con filtros por tema y por año.",
    cifras: "El Observatorio ganadero reúne precios del ganado, inventario por departamento, sacrificio, consumo, mercado internacional y costos de producción. Datos oficiales de FEDEGÁN, con gráficas que puede explorar y descargar.",
    fng: "El Fondo Nacional del Ganado administra la cuota de fomento ganadero y lechero y la invierte en sanidad, ciencia y tecnología, y consumo. Conozca su junta directiva, la información de transparencia y los canales de atención.",
    fep: "El Fondo de Estabilización de Precios respalda la exportación de carne, leche y sus derivados. Consulte su estructura, funciones, normatividad, información financiera, contratación y atención al ciudadano.",
    sig: "El Sistema Integrado de Gestión reúne la gestión de calidad, la seguridad y salud en el trabajo y la calidad estadística de FEDEGÁN. Conozca las políticas, los procesos y los reglamentos que guían la operación del gremio.",
  };
  for (const sc of scenes) if (FRASES[sc.id]) sc.descripcion = FRASES[sc.id];

  // Portales aliados: cierran el recorrido, cada uno con su escena y su enlace externo.
  const ALIADOS: Record<string, { texto: string; image: string; pos: string; acc: string; alt: string; extra?: JourneyScene["extra"] }> = {
    tvgan: { texto: "Mire la televisión del campo. Tu Vitrina Ganadera, el programa de TvGan, se emite de lunes a viernes desde las 6:00 p. m.: no se desconecte de lo que pasa en el sector.", image: "/journey/tvgan.jpg", pos: "50% 50%", acc: "230,160,108", alt: "Equipo de televisión grabando en un potrero con ganado al atardecer", extra: { etiqueta: "Compra y vende ganado", texto: "¿Quiere comprar o vender ganado? Hágalo fácil, rápido y seguro con TvGan.", href: "https://bit.ly/VERLOTESAQUI" } },
    fundagan: { texto: "La Fundación Colombia Ganadera trabaja por la ganadería, los derechos humanos y la responsabilidad social. Conozca sus proyectos y cómo acompaña a las comunidades ganaderas del país.", image: "/journey/fundagan.jpg", pos: "50% 50%", acc: "92,205,134", alt: "Familia campesina y un técnico caminando por una vereda verde con un ternero" },
    bursagan: { texto: "Bursagán es la bolsa ganadera del sector: un espacio para el comercio y la información del mercado de ganado en Colombia.", image: "/journey/bursagan.jpg", pos: "50% 50%", acc: "112,214,196", alt: "Compradores de sombrero en la baranda de un corral de subasta ganadera" },
    "maestro-de-la-carne": { texto: "Maestro de la Carne, de Friogán, promueve la carne colombiana de calidad y la lleva a más mesas. Descubra el sello del gremio para la mesa de los consumidores.", image: "/journey/maestro-de-la-carne.jpg", pos: "50% 50%", acc: "216,181,88", alt: "Maestro carnicero cortando carne de res fresca sobre una mesa de madera" },
    "ganaderia-sostenible": { texto: "Ganadería Colombiana Sostenible, de FEDEGÁN: el proyecto que impulsa una ganadería más productiva, amable con el ambiente y con las familias del campo.", image: "/journey/programas.jpg", pos: "50% 50%", acc: "143,209,79", alt: "Ganado en un sistema silvopastoril de Colombia" },
    "colombian-beef": { texto: "Colombian Beef presenta la carne de res colombiana alimentada con pasto (grass-fed), para mostrarla en el mundo con la garantía del gremio.", image: "/headers/campo.jpg", pos: "50% 60%", acc: "190,222,203", alt: "Novillos de raza cebú pastando en un potrero con cerca de alambre" },
  };
  for (const a of aliados) {
    if (/contexto/i.test(a.nombre)) continue;
    const nombreKey = a.nombre.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const key = /sostenible/.test(nombreKey) ? "ganaderia-sostenible" : nombreKey;
    const info = ALIADOS[key];
    if (!info) continue;
    scenes.push({
      id: `aliado-${key}`,
      nombre: a.nombre,
      rubro: "Portal aliado",
      descripcion: info.texto,
      tags: [],
      href: key === "ganaderia-sostenible" ? GANADERIA_SOSTENIBLE_URL : a.href,
      external: true,
      extra: info.extra,
      accent: info.acc,
      image: info.image,
      pos: info.pos,
      alt: info.alt,
    });
  }

  // Ganadería Sostenible siempre va en el índice, aunque el aliado no esté cargado en el panel.
  if (!scenes.some((x) => x.id === "aliado-ganaderia-sostenible")) {
    const g = ALIADOS["ganaderia-sostenible"];
    scenes.push({ id: "aliado-ganaderia-sostenible", nombre: "Ganadería Sostenible", rubro: "Portal aliado", descripcion: g.texto, tags: [], href: GANADERIA_SOSTENIBLE_URL, external: true, accent: g.acc, image: g.image, pos: g.pos, alt: g.alt });
  }

  if (design.order.length) {
    const rank = (id: string) => {
      const i = design.order.indexOf(id);
      return i === -1 ? design.order.length : i;
    };
    scenes.sort((a, b) => rank(a.id) - rank(b.id));
  }

  return scenes;
}

/**
 * Lo que ya está en el menú principal no se repite en el recorrido (ni en su índice lateral ni con su foto).
 * FNG y FEP se quedan en el índice lateral aunque estén en el menú: pidieron tenerlos ahí.
 */
export const yaEnMenuPrincipal = (sc: { id: string; href: string; nombre: string }, nav: { href: string; label: string }[]) =>
  !["fng", "fep", "pagos"].includes(sc.id) && nav.some((n) => n.href === sc.href || n.label.toLowerCase() === sc.nombre.toLowerCase());

export async function PortalJourney() {
  const scenes = await getJourneyScenes();
  if (scenes.length < 2) return null;
  const [nav, design, barra] = await Promise.all([getNav(), getPublishedDesign(), getBarraInicio()]);
  const enMenu = (sc: JourneyScene) => yaEnMenuPrincipal(sc, nav);
  const porDefecto = scenes.filter((sc) => !enMenu(sc));
  // Lo que se configuró en el panel (Admin → Barra de inicio) manda: las secciones apagadas no salen, las prendidas salen
  // aunque estén en el menú, y el orden es el guardado. Si se apagara todo, se vuelve a lo de siempre.
  const configurada = hayBarraConfigurada(barra);
  const elegidas = configurada ? aplicarBarra(scenes, barra, (sc) => !enMenu(sc)) : porDefecto;
  const visibles = elegidas;
  // «Inicio» abre siempre el recorrido con la foto de los novillos en la pradera, sea cual sea la primera sección.
  const inicio: JourneyScene = {
    id: "inicio",
    nombre: "Inicio",
    rubro: "FEDEGÁN",
    descripcion: "Bienvenido a FEDEGÁN, la Federación Colombiana de Ganaderos. Recorra las secciones del portal: noticias, normatividad, opinión y los programas y aliados del gremio.",
    tags: [],
    href: "/",
    subs: [],
    accent: "190,222,203",
    image: "/journey/colombian-beef.jpg",
    pos: "50% 100%",
    alt: "Novillos de pasto en una pradera verde de Colombia al amanecer",
  };
  const resto = configurada ? (visibles.length ? visibles : porDefecto) : visibles.length >= 2 ? visibles : scenes;
  // Los banners del carrusel de portada (Admin → Diseño → Publicidad): el banner de portada y los adicionales. La primera foto
  // del carrusel es también la foto de «Inicio» en escritorio.
  const banners = [design.ads.portada, ...(design.banners ?? [])].filter((b): b is NonNullable<typeof b> => Boolean(b));
  const primera = banners.find((b) => b.on !== false && b.image)?.image;
  if (primera) { inicio.image = primera; inicio.pos = "50% 50%"; }
  // «Zona de pagos» va justo después de Inicio, destacada en el índice.
  const orden = [...resto.filter((sc) => sc.id === "pagos"), ...resto.filter((sc) => sc.id !== "pagos" && sc.id !== "inicio")];
  return <ScrollWorld scenes={[inicio, ...orden]} banners={banners} ordenPorUso={barra.porUso} />;
}
