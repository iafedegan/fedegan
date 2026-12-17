// Diagramas que en el portal anterior eran imágenes (organigramas, ciclos, mapas de procesos, líneas de tiempo y tablas).
// Aquí quedan como datos: el portal los pinta en HTML, legibles en cualquier pantalla, con lector de pantalla y buscables.
// Cada imagen se reconoce por el nombre de su archivo (o de su página incrustada); si un editor la vuelve a subir con el
// mismo nombre, se sigue mostrando el diagrama.

export type Caja = { titulo: string; nota?: string };
export type Paso = { titulo: string; etiqueta?: string };

export type Diagrama =
  | { tipo: "niveles"; titulo: string; versiones: { etiqueta: string; niveles: Caja[][]; apoyo?: { despues: number; caja: Caja } }[] }
  | { tipo: "tarjetas"; titulo: string; tono: "verde" | "azul" | "color"; tarjetas: { titulo: string; cifra?: string; texto: string; icono?: string }[] }
  | { tipo: "ciclo"; titulo: string; centro: string; pasos: Paso[]; notas?: string[] }
  | { tipo: "fases"; titulo: string; fases: { titulo: string; pasos: string[] }[] }
  | {
      tipo: "procesos";
      titulo: string;
      entradas: [string, string][];
      salidas: [string, string][];
      grupos: { titulo: string; clase: "estrategico" | "misional" | "apoyo"; procesos: { nombre: string; href?: string; principal?: boolean }[] }[];
    }
  | { tipo: "linea"; titulo: string; hitos: { anio: string; puntos: { cifra: string; texto: string }[] }[] }
  | { tipo: "tabla"; titulo: string; columnas: string[]; filas: (string | string[])[][]; agrupar?: boolean; nota?: string }
  | { tipo: "cadena"; titulo: string; origen: string; enlace: string; eslabones: { nombre: string; productos: string }[] }
  | { tipo: "ejes"; titulo: string; actores: string[]; centro: string; ejes: { titulo: string; texto: string }[] }
  | { tipo: "comparativa"; titulo: string; antes: string; despues: string; filas: { indicador: string; antes: string; despues: string; a: number; b: number; nota?: string }[]; nota?: string }
  | { tipo: "iniciativas"; titulo: string; iniciativas: { titulo: string; ejes: { eje: string; lineas: string[] }[] }[] }
  /** La imagen repetía otro diagrama de la misma página: no se pinta. */
  | { tipo: "oculto" };

const RUTA_SIG = "/seccion/sistema-integrado-de-gestion";

export const DIAGRAMAS: Record<string, Diagrama> = {
  // ── Fondo de Estabilización de Precios ───────────────────────────────
  "fep-organigrama": {
    tipo: "niveles",
    titulo: "Organigrama del Fondo de Estabilización de Precios (FEP)",
    versiones: [
      {
        etiqueta: "2018 – 2019",
        niveles: [
          [{ titulo: "Comité Directivo" }],
          [{ titulo: "Presidencia Ejecutiva" }],
          [{ titulo: "Secretaría Técnica" }],
          [{ titulo: "Coordinación Operativa" }, { titulo: "Coordinación de Comercio" }],
          [{ titulo: "Un Profesional I" }, { titulo: "Cuatro Profesionales II" }],
        ],
      },
      {
        etiqueta: "2016 – 2017",
        niveles: [
          [{ titulo: "Comité Directivo" }],
          [{ titulo: "Presidencia Ejecutiva" }],
          [{ titulo: "Secretaría Técnica" }],
          [{ titulo: "Coordinación Operativa" }, { titulo: "Tres Profesionales II" }, { titulo: "Un Profesional III" }],
        ],
        apoyo: { despues: 2, caja: { titulo: "Asistente Administrativa", nota: "Apoyo" } },
      },
    ],
  },

  // ── Salud animal: estructura de los ciclos de vacunación ─────────────
  "salud-nivel-central": {
    tipo: "tarjetas",
    titulo: "Nivel central: coordinación estratégica",
    tono: "verde",
    tarjetas: [
      { titulo: "Equipo permanente", cifra: "18", texto: "profesionales del FNG dedicados a la coordinación" },
      { titulo: "Apoyo técnico", cifra: "4", texto: "profesionales que aportan conocimiento especializado" },
      { titulo: "Gestión administrativa", texto: "Personal dedicado a los procesos administrativos" },
    ],
  },
  "salud-nivel-regional": {
    tipo: "tarjetas",
    titulo: "Nivel regional: ejecución operativa",
    tono: "azul",
    tarjetas: [
      { titulo: "Coordinadores regionales", cifra: "15", texto: "coordinadores lideran la gestión territorial y supervisan las operaciones en cada proyecto local" },
      { titulo: "Profesionales de desarrollo", cifra: "95", texto: "profesionales de desarrollo ganadero lideran los proyectos locales e implementan las acciones técnicas en campo" },
      { titulo: "Asistentes administrativas", cifra: "95", texto: "asistentes gestionan los procesos administrativos y logísticos en cada proyecto local" },
    ],
  },

  // ── Sistema de Gestión de Calidad: mapa de procesos ──────────────────
  "mapa-procesos": {
    tipo: "procesos",
    titulo: "Mapa de procesos del Fondo Nacional del Ganado",
    entradas: [
      ["Partes interesadas", "Necesidades y expectativas"],
      ["Clientes", "Requisitos y expectativas"],
    ],
    salidas: [
      ["Partes interesadas", "Resultados"],
      ["Clientes", "Satisfacción"],
    ],
    grupos: [
      {
        titulo: "Macroproceso estratégico",
        clase: "estrategico",
        procesos: [{ nombre: "Direccionamiento y planeación" }, { nombre: "Control de gestión y mejoramiento" }],
      },
      {
        titulo: "Macroproceso misional",
        clase: "misional",
        procesos: [
          { nombre: "Recaudo y administración de la Cuota de Fomento Ganadero y Lechero", href: "/seccion/fng/recaudo-de-la-cuota-de-fomento-ganadero-y-lechero", principal: true },
          { nombre: "Salud animal", href: "/seccion/programas/salud-animal" },
          { nombre: "Ciencia, tecnología e innovación", href: "/seccion/programas/programa/ciencia-y-tecnologia" },
          { nombre: "Fomento al consumo", href: "/seccion/programas/programa/fomento-al-consumo" },
        ],
      },
      {
        titulo: "Macroproceso de apoyo",
        clase: "apoyo",
        procesos: [
          { nombre: "Gestión humana" },
          { nombre: "Gestión financiera" },
          { nombre: "Gestión de recursos físicos" },
          { nombre: "Gestión de las tecnologías de la información" },
          { nombre: "Gestión jurídica" },
          { nombre: "Gestión documental" },
          { nombre: "Gestión logística" },
          { nombre: "Gestión enlace regional" },
          { nombre: "Gestión de la información estadística y aseguramiento de la calidad", href: `${RUTA_SIG}/sistema-de-gestion-de-la-calidad-estadistica` },
        ],
      },
    ],
  },

  // ── Calidad estadística (NTC PE 1000, modelo GSBPM) ──────────────────
  "ciclo-estadistico": {
    tipo: "ciclo",
    titulo: "Ciclo del proceso estadístico (fase «Hacer»)",
    centro: "Hacer",
    pasos: [
      { titulo: "Detección y análisis de necesidades" },
      { titulo: "Diseño" },
      { titulo: "Construcción" },
      { titulo: "Recolección / acopio" },
      { titulo: "Procesamiento" },
      { titulo: "Análisis" },
      { titulo: "Difusión" },
      { titulo: "Evaluación" },
    ],
    notas: [
      "La mejora vuelve sobre el diseño, la construcción, la recolección, el procesamiento y el análisis.",
      "Las salidas (la información producida) son la fuente u origen de la difusión.",
    ],
  },
  "fases-gsbpm": {
    tipo: "fases",
    titulo: "Gestión de calidad y gestión de metadatos: fases y subprocesos",
    fases: [
      {
        titulo: "Especificación de necesidades",
        pasos: [
          "Identificación de necesidades",
          "Consulta y confirmación de necesidades",
          "Definición de objetivos",
          "Identificación de conceptos",
          "Comprobación de la disponibilidad de datos",
          "Exploración de la metodología estadística",
          "Elaboración del plan general",
        ],
      },
      {
        titulo: "Diseño",
        pasos: [
          "Diseño temático",
          "Diseño estadístico",
          "Diseño de la recolección / acopio",
          "Diseño del procesamiento y análisis",
          "Diseño de la difusión y comunicación",
          "Diseño de la evaluación",
          "Diseño de los sistemas de producción y de los flujos de trabajo",
        ],
      },
      {
        titulo: "Construcción",
        pasos: [
          "Conformación del marco muestral y selección de la muestra",
          "Construcción de instrumentos de recolección / acopio",
          "Construcción o mejora de componentes para procesamiento y análisis",
          "Construcción o mejora de componentes de difusión y comunicación",
          "Configuración de flujos de trabajo",
          "Pruebas al sistema de producción",
          "Prueba piloto del proceso estadístico",
          "Evaluación de diseño y construcción",
          "Finalización del sistema de producción",
        ],
      },
      {
        titulo: "Recolección / acopio",
        pasos: ["Preparación de la recolección / acopio", "Ejecución de la recolección / acopio", "Cierre de la recolección / acopio", "Evaluación de la recolección / acopio"],
      },
      {
        titulo: "Procesamiento",
        pasos: [
          "Integración de datos",
          "Clasificación y codificación",
          "Revisión y validación",
          "Edición e imputación",
          "Derivación de nuevas variables y unidades",
          "Cálculo de ponderadores",
          "Cálculo de agregaciones",
          "Finalización de los archivos de datos",
          "Evaluación del procesamiento",
        ],
      },
      {
        titulo: "Análisis",
        pasos: [
          "Preparación de borradores de resultados",
          "Validación de los resultados",
          "Interpretación y explicación de los resultados",
          "Aplicación del control a la divulgación",
          "Finalización de resultados",
          "Evaluación del análisis",
        ],
      },
      {
        titulo: "Difusión",
        pasos: [
          "Actualización de sistemas de salida",
          "Generación de productos de difusión y comunicación",
          "Gestión de la publicación de productos de difusión y comunicación",
          "Promoción de productos de difusión y comunicación",
          "Gestión de soporte a usuarios",
          "Evaluación de la difusión y comunicación",
        ],
      },
      { titulo: "Evaluación", pasos: ["Concentración de insumos para la evaluación", "Evaluación", "Determinación de un plan de acción"] },
    ],
  },

  // ── Seguridad y Salud en el Trabajo ──────────────────────────────────
  "sst-objetivos": {
    tipo: "tarjetas",
    titulo: "Objetivos del SG-SST",
    tono: "color",
    tarjetas: [
      { titulo: "Asegurar los recursos necesarios", texto: "", icono: "recursos" },
      { titulo: "Prevenir las lesiones, enfermedades, incidentes y accidentes laborales", texto: "", icono: "prevenir" },
      { titulo: "Fortalecer las competencias en SST", texto: "", icono: "competencias" },
      { titulo: "Promover en los empleados el autocuidado", texto: "", icono: "autocuidado" },
      { titulo: "Trabajar en la prevención y control de emergencias", texto: "", icono: "emergencias" },
      { titulo: "Cumplir la normatividad legal nacional vigente", texto: "", icono: "norma" },
    ],
  },
  "sst-tabla": {
    tipo: "tabla",
    titulo: "Compromisos de la política de SST y objetivos específicos del SG-SST",
    columnas: ["Compromiso / objetivo de la política de Seguridad y Salud en el Trabajo", "Objetivo específico del SG-SST"],
    filas: [
      [
        "Asegurar los recursos necesarios para el establecimiento, implementación, mantenimiento y mejora del Sistema de Gestión en Seguridad y Salud en el Trabajo.",
        "Definir y ejecutar el presupuesto para la aplicación del SG-SST.",
      ],
      [
        "Prevenir las lesiones, enfermedades, incidentes y accidentes laborales, así como eventos que puedan generar daños y/o pérdidas en los bienes e instalaciones, mediante la identificación de peligros, valoración de los riesgos, su control y gestión permanente.",
        "Identificar los peligros, valorar y evaluar los riesgos para definir los controles que gestionen y minimicen la probabilidad de ocurrencia de accidentes de trabajo y enfermedades laborales a través de los diferentes planes de gestión.",
      ],
      [
        "Fortalecer las competencias en Seguridad y Salud en el Trabajo, fomentando una cultura de autocuidado en las partes interesadas de la organización.",
        "Promover el desarrollo de las competencias en Seguridad y Salud en el Trabajo de los empleados del Fondo Nacional del Ganado.",
      ],
      [
        "Promover en los empleados la seguridad y la salud en los entornos de trabajo a través de prácticas de autocuidado.",
        "Promover el bienestar laboral de los empleados, a través de actividades que fomenten los estilos de vida y trabajo saludable.",
      ],
      [
        "Cumplir con la normatividad legal nacional vigente aplicable y los otros requisitos que voluntariamente o de manera contractual asuma la organización en materia de riesgos laborales.",
        ["Cumplir con la normatividad legal y contractual en seguridad y salud en el trabajo.", "Contar con la evaluación y la rendición de cuentas del SG-SST a las partes interesadas."],
      ],
      [
        "Trabajar en la prevención y la preparación para atender las emergencias.",
        ["Capacitar en la prevención de emergencias y contingencias a los empleados de la organización.", "Contar con una brigada integral de emergencias capacitada y dotada."],
      ],
    ],
  },

  // ── Programa de Fortalecimiento Gremial Regional ─────────────────────
  "pfgr-fases": {
    tipo: "ciclo",
    titulo: "Fases de implementación del Programa de Fortalecimiento Gremial Regional",
    centro: "PFGR",
    pasos: [
      { titulo: "Actualización del diagnóstico" },
      { titulo: "Generación de capacidades" },
      { titulo: "Identificación de oportunidades de negocio" },
      { titulo: "Materialización y desarrollo de negocios" },
      { titulo: "Seguimiento" },
    ].map((p, i) => ({ ...p, etiqueta: `Fase ${i + 1}` })),
  },

  // ── Educación sanitaria ──────────────────────────────────────────────
  "educacion-linea": {
    tipo: "linea",
    titulo: "Formación del personal de FEDEGÁN-FNG, 2020 – 2025",
    hitos: [
      { anio: "2020", puntos: [{ cifra: "153 profesionales", texto: "del FNG se capacitaron en la metodología de gestión de conocimiento como herramienta para realizar los eventos de educación sanitaria." }] },
      {
        anio: "2021",
        puntos: [
          { cifra: "87 profesionales", texto: "se capacitaron en la medición de indicadores de bienestar animal en predios ganaderos." },
          { cifra: "91 profesionales", texto: "de la SSBA asistieron al V Simposio Internacional de Bienestar Animal." },
        ],
      },
      {
        anio: "2022",
        puntos: [
          { cifra: "644 personas", texto: "se capacitaron en el manejo y la red de frío del biológico durante los ciclos de vacunación." },
          { cifra: "37 profesionales", texto: "del FNG se capacitaron en la medición de indicadores de bienestar animal." },
        ],
      },
      {
        anio: "2023",
        puntos: [
          { cifra: "82 profesionales", texto: "del FNG se formaron en el buen uso de antimicrobianos." },
          { cifra: "110 profesionales", texto: "del FNG se capacitaron y certificaron en bienestar animal de acuerdo con la Resolución 253 de 2020 del MADR." },
          { cifra: "56 profesionales", texto: "participaron en el 1.er Congreso Latinoamericano de Una Salud y Un Bienestar." },
        ],
      },
      {
        anio: "2024",
        puntos: [
          { cifra: "15 profesionales", texto: "del FNG participaron en el VI Simposio de Bienestar Animal." },
          { cifra: "47 profesionales", texto: "se capacitaron en la metodología oficial para la medición del bienestar animal." },
          { cifra: "63 profesionales", texto: "se capacitaron en prevención, preparación, reducción y manejo de riesgos y emergencias en ganadería." },
        ],
      },
      {
        anio: "2025",
        puntos: [
          { cifra: "27 profesionales", texto: "del FNG participaron en el I Congreso Internacional de Bienestar Animal Aplicado a la Producción Pecuaria (CIPAB)." },
          { cifra: "54 profesionales", texto: "se capacitaron en prevención, preparación, reducción y manejo de riesgos y emergencias en ganadería." },
        ],
      },
    ],
  },

  // ── Programa de Transformación Productiva (sector carne bovina) ──────
  "ptp-cadena": {
    tipo: "cadena",
    titulo: "Segmentos involucrados en el Plan de Desarrollo Sectorial",
    origen: "Sector de carne bovina",
    enlace: "Comercialización",
    eslabones: [
      { nombre: "Producción primaria", productos: "Ganado en pie proveniente de fincas de cría, levante y ceba, o de fincas integrales." },
      { nombre: "Frigoríficos", productos: "Carne en canal, carne deshuesada, carne con hueso, coproductos, cuero, sebo, harinas de carne y hueso, y otros coproductos." },
      { nombre: "Industria cárnica", productos: "Embutidos y otros productos cárnicos de valor agregado." },
      { nombre: "Distribución y venta", productos: "Carne y productos cárnicos listos para el consumidor final." },
    ],
  },
  "ptp-segmentos": {
    tipo: "tabla",
    titulo: "Segmentos cárnicos que comprende el estudio sectorial",
    columnas: ["Clasificación", "Segmento", "Producto que incluye la Agenda Prospectiva"],
    agrupar: true,
    filas: [
      ["Carne deshuesada", "Convencional", "Todos los tipos de cortes"],
      ["Carne deshuesada", "Premium (1)", "Cortes finos, carnes aprobadas (por ejemplo, kosher y halal)"],
      ["Carne para procesamiento industrial", "Convencional", "Carne usada como insumo para la industria procesadora"],
      ["Carne para procesamiento industrial", "Premium", "Carne con certificación premium usada como insumo para la industria procesadora"],
      [
        "Carne procesada",
        "Convencional",
        [
          "Carnes enlatadas: productos de conveniencia (corned beef, precocidos para microondas)",
          "Carne con procesamiento no térmico: embutidos",
          "Carnes reestructuradas y preformadas: carne liofilizada",
        ],
      ],
      ["Carne procesada", "Premium", "Lo mismo que la convencional, pero con carne con certificación premium"],
      ["Coproductos", "Coproductos", ["Cuero", "Cerdas", "Sangre y hueso", "Vísceras rojas", "Cachos", "Vísceras blancas", "Sebo", "Otros coproductos"]],
    ],
    nota: "(1) Entiéndase por premium: carne natural, orgánica o étnica.",
  },
  "ptp-ejes": {
    tipo: "ejes",
    titulo: "Ejes temáticos para el planteamiento y desarrollo de las iniciativas y sus líneas",
    actores: ["Ministerio de Comercio, Industria y Turismo (directores transversales)", "Ministerio de Agricultura y Desarrollo Rural"],
    centro: "FEDEGÁN",
    ejes: [
      { titulo: "Desarrollo de capital humano", texto: "Pertinencia; aumentar la aptitud, disposición y retención en la industria; bilingüismo; promover alianzas universidad-empresa." },
      { titulo: "Normatividad y regulación", texto: "Adecuar la normatividad y la regulación a las necesidades de la industria." },
      { titulo: "Fortalecimiento de la industria y promoción", texto: "Atracción de inversión extranjera; fortalecer el sector, sus gremios y su capacidad de gestión y promoción." },
      { titulo: "Infraestructura", texto: "Gestionar la disponibilidad de la infraestructura adecuada que requiere el sector." },
      { titulo: "Innovación", texto: "Desarrollo, adaptación, adopción y transferencia de tecnología para las empresas del sector." },
      { titulo: "Sostenibilidad", texto: "Garantizar la viabilidad ambiental de la producción de carne." },
    ],
  },
  "ptp-frentes": {
    tipo: "tabla",
    titulo: "Estrategia del sector en cuatro frentes para alcanzar los objetivos de 2032",
    columnas: ["Visión", "Objetivo", "Estrategia del sector"],
    filas: [
      [
        "Convertirnos en un jugador importante en el mercado mundial de carne con una cartera diversificada de mercados, apalancándonos en nuestras óptimas condiciones de producción a pasto, el alto potencial de crecimiento del hato colombiano, el gran crecimiento de la demanda de carne de países emergentes y los bajos costos de producción a lo largo de la cadena.",
        "1. Estar dentro de los principales 10 productores y 5 exportadores de carne a nivel mundial en 2032, con una diversificada cartera de mercados y una gran variedad de productos.",
        "Alcanzar el cumplimiento de la normativa sanitaria para mercados atractivos.",
      ],
      [
        "Mejorar las condiciones de sostenibilidad social, generando mayor empleo y desarrollo rural, y asegurando la rentabilidad de las empresas del sector.",
        "2. Fortalecer el desarrollo socioeconómico de las zonas rurales aumentando los empleos directos del sector de 833.140 a cerca de 1.100.000.",
        "Hacer crecer el sector aumentando la oferta de carne a menor costo.",
      ],
      ["Fortalecer el consumo interno.", "3. Aumentar el consumo per cápita a cerca de 30 kg por habitante.", "Promover el consumo interno de carne ofreciendo productos diferenciados a zonas de altos y bajos ingresos."],
      [
        "Mejorar las condiciones de sostenibilidad ambiental.",
        "4. Lograr que la industria bovina colombiana sea reconocida mundialmente por prácticas amigables con el medio ambiente.",
        "Hacer crecer el sector minimizando su impacto ambiental.",
      ],
    ],
  },
  "ptp-implicaciones": {
    tipo: "comparativa",
    titulo: "Implicaciones de la estrategia en el sector",
    antes: "Actual",
    despues: "Futura: 2032",
    filas: [
      { indicador: "Hato (millones de cabezas)", antes: "aprox. 24", despues: "42", a: 24, b: 42 },
      { indicador: "Tasa de extracción", antes: "17,2 %", despues: "21 %", a: 17.2, b: 21 },
      { indicador: "Producción de carne", antes: "aprox. 879.000 t en canal", despues: "aprox. 2.200.000 t en canal", a: 879, b: 2200 },
      { indicador: "Porcentaje de la producción exportada", antes: "aprox. 0 %", despues: "aprox. 27 %", a: 0, b: 27 },
      { indicador: "Tasa de natalidad", antes: "52 %", despues: "65 %", a: 52, b: 65 },
    ],
  },
  "ptp-estrategia": {
    tipo: "tabla",
    titulo: "La estrategia del sector se desarrolla a través de seis iniciativas alineadas con la visión",
    columnas: ["Estrategia del sector", "Iniciativas"],
    filas: [
      [
        "Alcanzar el cumplimiento de la normativa sanitaria para mercados atractivos",
        ["1. Aumentar la productividad en el eslabón primario e industrial", "2. Promover exportaciones de carne colombiana", "3. Reducir costos de producción en el eslabón primario e industrial"],
      ],
      ["Hacer crecer el sector aumentando la oferta de carne a menor costo", ["4. Aplicar la normatividad sanitaria de manera rigurosa"]],
      ["Promover el consumo interno de carne ofreciendo productos diferenciados a zonas de altos y bajos ingresos", ["5. Promocionar el consumo de carne en Colombia"]],
      ["Hacer crecer el sector minimizando su impacto ambiental", ["6. Promover sistemas de producción amigables con el medio ambiente (por ejemplo, silvopastoreo)"]],
    ],
  },
  "ptp-iniciativas": {
    tipo: "iniciativas",
    titulo: "Las iniciativas y sus líneas de acción",
    iniciativas: [
      {
        titulo: "Aumentar la productividad en el eslabón primario e industrial",
        ejes: [
          {
            eje: "Fortalecimiento sectorial",
            lineas: [
              "Promocionar la adopción de un sistema de pagos que vincule el precio del novillo gordo con su calidad y rendimiento en canal, con el fin de reducir la edad de sacrificio.",
              "Crear mecanismos efectivos para diseminar buenas prácticas en las empresas ganaderas; por ejemplo, divulgar mejores prácticas para la alimentación animal.",
              "Promover el uso de sistemas de producción primaria más eficientes para aumentar las UGG por hectárea.",
              "Fomentar la formalización y la «empresarización» del eslabón primario.",
            ],
          },
          {
            eje: "Capital humano",
            lineas: [
              "Desarrollar y fortalecer la pertinencia educativa y el acceso a la educación para dar respuesta a las necesidades de la cadena.",
              "Formar capital humano para liderar la innovación tecnológica en el sector.",
            ],
          },
          {
            eje: "Innovación",
            lineas: [
              "Fortalecer el programa de mejoramiento genético orientado a aumentar la productividad de las diferentes razas, teniendo en cuenta las condiciones agroecológicas del país y los mercados estratégicos definidos para el sector.",
              "Adoptar, adaptar y transferir tecnologías de mejoramiento de pastos, sistemas productivos, BPA, salud, inocuidad y bienestar animal para mejorar los indicadores productivos y reproductivos.",
            ],
          },
        ],
      },
      {
        titulo: "Promover exportaciones de carne colombiana",
        ejes: [
          {
            eje: "Fortalecimiento sectorial",
            lineas: [
              "Crear y/o adecuar compartimientos de producción para carne orgánica y natural a lo largo de la cadena, acorde con las exigencias del mercado mundial.",
              "Gestionar la adopción del sistema de trazabilidad SINIGAN en Colombia.",
              "Promocionar la adopción del Sistema Nacional de Identificación e Información del Ganado Bovino como programa de trazabilidad oficial de Colombia.",
            ],
          },
          {
            eje: "Promoción",
            lineas: [
              "Alinear la agenda de negociaciones comerciales con la estrategia de entrada a los diez mercados objetivo del sector.",
              "Fortalecer la diplomacia sanitaria.",
              "Fortalecer alianzas público-privadas para posicionar una marca de carne colombiana reconocida internacionalmente.",
              "Promocionar la marca de carne colombiana para exportación, apalancada en sistemas de producción amigables con el medio ambiente y un animal de alta calidad.",
            ],
          },
        ],
      },
      {
        titulo: "Reducir costos de producción y aumentar la integración entre los eslabones de la cadena",
        ejes: [
          {
            eje: "Fortalecimiento sectorial",
            lineas: [
              "Promover la instalación de nuevos frigoríficos localizados en zonas de producción.",
              "Diseñar estrategias para ampliar la oferta de insumos para la ganadería.",
              "Estimular la adopción de mercados a futuro para la compra de novillo gordo, para fomentar exportaciones.",
              "Promover la integración horizontal y vertical de los diferentes eslabones de la cadena.",
              "Facilitar la consolidación de clústeres y alinearlos con mercados estratégicos.",
            ],
          },
          {
            eje: "Infraestructura",
            lineas: [
              "Gestionar la mejora de vías primarias, secundarias y terciarias en zonas de producción prioritarias para exportar a corto plazo (por ejemplo, la zona Caribe) y luego seguir mejorando las zonas de producción de mediano y largo plazo (departamentos del interior del país).",
              "Disminuir el precio de la energía para las empresas del sector a través de negociaciones con empresas comercializadoras de energía.",
            ],
          },
        ],
      },
      {
        titulo: "Aplicar la normatividad sanitaria de manera rigurosa",
        ejes: [
          {
            eje: "Fortalecimiento sectorial",
            lineas: [
              "Mejorar el cumplimiento de la normatividad exigida por los mercados atractivos por parte de los actores privados de la cadena.",
              "Asegurar que los entes gubernamentales (DIAN, Policía, Ejército, Invima, ICA, entidades territoriales de salud, etc.) hagan cumplir la normatividad nacional.",
            ],
          },
          {
            eje: "Infraestructura",
            lineas: [
              "Fortalecer la infraestructura necesaria para garantizar las actividades de inspección, vigilancia y control a lo largo de toda la cadena y el cumplimiento de la normatividad por parte de los actores que la conforman.",
            ],
          },
        ],
      },
      {
        titulo: "Promover el aumento del consumo de carne en Colombia",
        ejes: [
          {
            eje: "Promoción",
            lineas: [
              "Implementar estrategias para aumentar el consumo interno de carne de calidad e impartir educación sobre la preparación de carne (por ejemplo, refrigerada y cortes más apropiados).",
              "Fomentar el consumo interno de carne económica en los estratos 1, 2 y 3 y en mercados institucionales (por ejemplo, «Carne pa’ ti, carne pa’ mí»).",
            ],
          },
          { eje: "Innovación", lineas: ["Adoptar, adaptar y transferir tecnologías para desarrollar nuevos productos cárnicos para el mercado interno."] },
        ],
      },
      {
        titulo: "Promover sistemas de producción amigables con el ambiente",
        ejes: [
          {
            eje: "Sostenibilidad",
            lineas: [
              "Incentivar la implementación de sistemas de producción amigables con el medio ambiente (por ejemplo, silvopastoriles) con líneas de crédito especiales, asistencia técnica, implementación del pago por servicios ambientales, etc.",
            ],
          },
        ],
      },
    ],
  },
  "ptp-estructura": {
    tipo: "niveles",
    titulo: "Estructura del Programa de Transformación Productiva, sector carne bovina",
    versiones: [
      {
        etiqueta: "PTP",
        niveles: [
          [{ titulo: "Programa de Transformación Productiva", nota: "Sectores de clase mundial" }],
          [{ titulo: "PTP Carne Bovina" }],
          [
            { titulo: "FEDEGÁN", nota: "Gerencia privada" },
            { titulo: "Ministerio de Agricultura y Desarrollo Rural", nota: "Gerencia pública" },
          ],
          [{ titulo: "Plan de Desarrollo Sectorial 2032", nota: "26 líneas de acción" }],
          [
            { titulo: "Fortalecimiento sectorial, promoción e innovación" },
            { titulo: "Capital humano" },
            { titulo: "Infraestructura y sostenibilidad" },
            { titulo: "Marco normativo y regulatorio" },
          ],
        ],
      },
    ],
  },
  oculto: { tipo: "oculto" },
};

/** Final de la dirección de la imagen (carpeta y archivo) → diagrama que la reemplaza. */
const POR_ARCHIVO: Record<string, string> = {
  "Salud-Bienestar-Animal/nivel-central.png": "salud-nivel-central",
  "Salud-Bienestar-Animal/nivel-regional.png": "salud-nivel-regional",
  "SIG/Mapa-Procesos-V5.png": "mapa-procesos",
  "SIG/cuadro-1.jpg": "ciclo-estadistico",
  "SIG/gestion-calidad-metadatos.jpg": "fases-gsbpm",
  "documentos-agosto-2023/Objetivos.png": "sst-objetivos",
  "documentos-agosto-2023/tabla.png": "sst-tabla",
  "s3fs-public/fases.jpg": "pfgr-fases",
  "Salud-Bienestar-Animal/linea-tiempo.png": "educacion-linea",
  "s3fs-public/ptp_figura_01.jpg": "ptp-cadena",
  "s3fs-public/ptp_figura_02.jpg": "ptp-segmentos",
  "s3fs-public/ptp_figura_03.jpg": "ptp-ejes",
  "s3fs-public/ptp_figura_04.jpg": "ptp-frentes",
  "s3fs-public/ptp_figura_05.jpg": "ptp-implicaciones",
  "s3fs-public/ptp_figura_06.jpg": "ptp-estrategia",
  "s3fs-public/ptp_figura_07.jpg": "ptp-iniciativas",
  // Las figuras 8 a 12 eran las tablas de las iniciativas 2 a 6, ya incluidas en el explorador de la figura 7;
  // la 13 repetía la cadena de la figura 1.
  "s3fs-public/ptp_figura_08.jpg": "oculto",
  "s3fs-public/ptp_figura_09.jpg": "oculto",
  "s3fs-public/ptp_figura_10.jpg": "oculto",
  "s3fs-public/ptp_figura_11.jpg": "oculto",
  "s3fs-public/ptp_figura_12.jpg": "oculto",
  "s3fs-public/ptp_figura_13.jpg": "oculto",
  "s3fs-public/ptp_figura_14.jpg": "ptp-estructura",
};

/** Páginas incrustadas del portal anterior que eran solo un organigrama en imagen. */
const POR_INCRUSTADO: Record<string, string> = {
  "Tab_fep_organigrama-2022.html": "fep-organigrama",
};

/** Las dos últimas partes de la dirección («carpeta/archivo»), sin consulta ni fragmento. */
const finDeRuta = (url: string) => {
  try {
    return decodeURIComponent(url.split(/[?#]/)[0]).split("/").slice(-2).join("/");
  } catch {
    return "";
  }
};

/** Identificador del diagrama que reemplaza una imagen, o null si la imagen se muestra tal cual. */
export function diagramaDeImagen(src: string): string | null {
  return POR_ARCHIVO[finDeRuta(src)] ?? null;
}

export function diagramaDeIncrustado(url: string): string | null {
  return POR_INCRUSTADO[finDeRuta(url).split("/").pop() ?? ""] ?? null;
}
