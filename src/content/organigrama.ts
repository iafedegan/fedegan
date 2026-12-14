// Organigrama de FEDEGÁN y del Fondo Nacional del Ganado (FNG).
// Fuentes de 2026: las 13 fichas «Funciones por área» del FNG (texto resumido), el directorio de la Dirección Técnica
// (ver organigrama-personal.ts), el comunicado de la Junta Directiva Nacional del 4 de noviembre y, para la Presidencia,
// la prensa del 12 de diciembre. La jerarquía se deduce de las funciones publicadas: no es un organigrama oficial.
// Para cambiar un nombre o un cargo basta con editar este archivo.
import { DIRECTORIO_XLSX } from "./organigrama-personal";

export type TipoNodo = "gobierno" | "presidencia" | "oficina" | "direccion" | "subdireccion" | "enlace" | "organo";

export const TIPOS: Record<TipoNodo, string> = {
  gobierno: "Gobierno gremial",
  presidencia: "Presidencia",
  oficina: "Oficina",
  direccion: "Dirección",
  subdireccion: "Subdirección",
  enlace: "Coordinación",
  organo: "Fondo Nacional del Ganado",
};

export type Seccion = { titulo: string; items: string[] };
export type Enlace = { texto: string; url?: string };

export type Nodo = {
  id: string;
  tipo: TipoNodo;
  area: string;
  /** Cargo de quien encabeza el área. */
  cargo?: string;
  persona?: string;
  correo?: string;
  resumen: string;
  perfil?: string;
  secciones?: Seccion[];
  lugar?: string;
  horario?: string;
  /** Fecha de la ficha o del dato (dd/mm/aaaa). */
  actualizado?: string;
  aviso?: string;
  fuentes?: Enlace[];
  hijos?: Nodo[];
  /** Órganos o cargos asociados, unidos con línea punteada. */
  laterales?: Nodo[];
  /** Los hijos se apilan bajo la tarjeta (solo cuando son hojas). */
  pila?: boolean;
  /** La ficha lleva un botón a las unidades regionales. */
  verRegionales?: boolean;
  /** La ficha lista a los integrantes de la Junta Directiva Nacional. */
  muestraJunta?: boolean;
};

const SEDE = "Bogotá D.C., Calle 37 No 14-31";
const HORARIO = "Lunes a viernes, 8:00 a. m. a 5:30 p. m.";
const correo = (u: string) => `${u}@fedegan-fng.org.co`;
const FICHAS = "https://storage.googleapis.com/static-fedegan/FNG-Update-04012022";
const ficha = (ruta: string): Enlace[] => [{ texto: "Ficha oficial del área (PDF)", url: `${FICHAS}/${ruta}` }];
const ESTATUTOS = "/seccion/quienes-somos/quienes-somos/estatutos-de-la-federacon-colombiana-de-ganaderos-fedegan";
const PORTAFOLIO = "https://www.portafolio.co/economia/agro/fedegan-tiene-nuevo-presidente-augusto-beltran-segrera-asume-el-cargo-con-trayectoria-ligada-al-comercio-exterior-508166";
const AGRONEGOCIOS = "https://www.agronegocios.co/agricultura/augusto-beltran-sera-el-nuevo-presidente-ejecutivo-de-fedegan-tras-la-salida-de-lafaurie-4545119";

/** Lo común a las áreas del nivel central. */
const area = (piso: string, actualizado: string) => ({ lugar: piso ? `${SEDE}, ${piso}` : SEDE, horario: HORARIO, actualizado });

const subdireccionesAdmin: Nodo[] = [
  {
    id: "sub-finanzas", tipo: "subdireccion", area: "Finanzas y Adquisiciones", cargo: "Subdirector de Finanzas y Adquisiciones",
    persona: "Óscar Quiroga Jiménez", correo: correo("oscar.quiroga"), ...area("piso 3", "15/09/2026"),
    resumen: "Compras, almacén, presupuesto y rendición de cuentas.",
    secciones: [
      { titulo: "Funciones del área", items: [
        "Atender oportunamente los requerimientos de bienes y servicios de todas las áreas.",
        "Garantizar los controles en la adquisición de bienes y servicios.",
        "Administrar de manera óptima los recursos financieros de la entidad.",
      ] },
      { titulo: "Deberes", items: [
        "Atender los requerimientos con calidad, oportunidad, eficiencia y razonabilidad.",
        "Administrar el almacén: ingresos, custodia, entrega y baja de elementos y bienes.",
        "Responder por la información financiera y presupuestal.",
        "Consolidar y enviar los informes de rendición de cuentas a las entidades de gobierno y control.",
      ] },
    ],
    fuentes: ficha("INFORMACION-ENTIDAD/FNG-por-area/Sub.%20Finanzas%20y%20Adquisiciones.pdf"),
  },
  {
    id: "sub-tecnologia", tipo: "subdireccion", area: "Tecnología", cargo: "Subdirector de Tecnología",
    persona: "Carlos Arturo Díaz Royert", correo: correo("carlos.diaz"), ...area("piso 3", "09/06/2026"),
    resumen: "Sistemas, soporte, seguridad de la información y transformación digital.",
    secciones: [
      { titulo: "Función del área", items: [
        "Planear, gestionar, implementar y soportar las soluciones de tecnologías de la información y las comunicaciones (TIC) que fortalecen los procesos de la organización.",
      ] },
      { titulo: "Deberes", items: [
        "Gestionar las estrategias y soluciones TIC que apoyan la misión y los objetivos institucionales.",
        "Apoyar las políticas y buenas prácticas de uso seguro y responsable de los recursos tecnológicos.",
        "Administrar plataformas, aplicaciones, infraestructura y herramientas tecnológicas.",
        "Velar por la disponibilidad, integridad, confidencialidad y continuidad de los servicios y la información.",
        "Acompañar a las áreas en sus necesidades tecnológicas y en la implementación de soluciones.",
        "Promover la transformación digital y la optimización de procesos.",
        "Atender incidentes, requerimientos y solicitudes de los usuarios.",
        "Hacer seguimiento a proveedores, contratos y servicios tecnológicos.",
        "Fomentar la cultura de seguridad de la información y de uso de herramientas digitales.",
      ] },
    ],
    fuentes: ficha("PLANEACION-PRESUPUESTOS-E-INFORMES/Sub.%20de%20Tecnologi%CC%81a%202026.pdf"),
  },
  {
    id: "sub-recaudo", tipo: "subdireccion", area: "Recaudo y Cartera", cargo: "Subdirector de Recaudo y Cartera",
    persona: "Orlando Vargas", correo: correo("orlando.vargas"), ...area("piso 4", "16/06/2026"),
    resumen: "Pago, recaudo y cartera de la Cuota de Fomento Ganadero y Lechero.",
    secciones: [
      { titulo: "Funciones del área", items: [
        "Recibir, verificar, controlar y registrar el pago de la Cuota de Fomento Ganadero y Lechero que reportan los obligados.",
        "Identificar y actualizar la información de las personas y empresas obligadas a recaudar la cuota.",
      ] },
      { titulo: "Deberes", items: [
        "Verificar la liquidación, el pago, la consignación y la contabilización de la contribución parafiscal.",
        "Registrar el pago y la información del recaudo de la cuota.",
        "Gestionar el cobro y administrar la cartera por las vías administrativas y legales.",
      ] },
    ],
    fuentes: ficha("PLANEACION-PRESUPUESTOS-E-INFORMES/Subdireccio%CC%81n%20de%20Recaudo%20y%20Cartera.pdf"),
  },
  {
    id: "sub-humana", tipo: "subdireccion", area: "Gestión Humana", cargo: "Subdirectora de Gestión Humana",
    persona: "Teresita Isaza", correo: correo("teresita.isaza"), ...area("piso 3", "16/06/2026"),
    resumen: "Selección, bienestar, seguridad y salud en el trabajo y nómina.",
    secciones: [
      { titulo: "Función del área", items: [
        "Vincular y desarrollar el talento humano de FEDEGÁN-FNG con procesos que propicien permanencia, productividad, bienestar y un ambiente de trabajo seguro.",
      ] },
      { titulo: "Deberes", items: [
        "Gestionar la selección y el desarrollo del personal.",
        "Diseñar planes de capacitación, bienestar, comunicaciones y reconocimiento.",
        "Prevenir y manejar los riesgos laborales (Sistema de Gestión de Seguridad y Salud en el Trabajo).",
        "Administrar la contratación de personal.",
        "Liquidar la nómina y las acreencias laborales y gestionar la seguridad social.",
        "Atender los servicios laborales y las novedades de personal.",
      ] },
    ],
    fuentes: ficha("INFORMACION-ENTIDAD/FNG-por-area/Responsabilidades%20Gestio%CC%81n%20Humana.pdf"),
  },
];

const areasTecnicas: Nodo[] = [
  {
    id: "sub-salud", tipo: "subdireccion", area: "Salud y Bienestar Animal", cargo: "Subdirectora de Salud y Bienestar Animal",
    persona: "Eliana Mireya Gallo Castro", correo: correo("eliana.gallo"), ...area("piso 2", "29/05/2026"),
    resumen: "Fiebre aftosa, brucelosis y rabia silvestre; bienestar animal.",
    secciones: [
      { titulo: "Funciones del área", items: [
        "Prevenir las enfermedades de control oficial (fiebre aftosa, brucelosis bovina y rabia de origen silvestre) y sostener el estatus sanitario del país, en especial el de libre de aftosa con vacunación.",
        "Mejorar los sistemas productivos con salud y bienestar animal y uso responsable de medicamentos veterinarios (resistencia a los antimicrobianos).",
        "Capacitar a productores y profesionales en cultura sanitaria y buenas prácticas ganaderas.",
        "Apoyar la admisibilidad sanitaria y la competitividad de la carne, la leche y la genética bovina colombianas.",
        "Gestionar y ejecutar proyectos de productividad y sostenibilidad de las explotaciones ganaderas.",
      ] },
      { titulo: "Deberes", items: [
        "Ejecutar los ciclos de vacunación contra aftosa, brucelosis bovina y rabia silvestre.",
        "Administrar las bases de datos de predios, bovinos y proyectos del FNG.",
        "Promover el bienestar animal como valor agregado de la ganadería colombiana.",
        "Interactuar con las entidades responsables de la sanidad y la inocuidad.",
        "Gestionar recursos con entidades cofinanciadoras.",
        "Operar los proyectos con cofinanciación externa.",
        "Verificar los resultados de los proyectos en cada región.",
        "Mantener la certificación ISO 9001 del ciclo de vacunación y la calidad estadística del inventario bovino y bufalino.",
      ] },
    ],
    fuentes: ficha("PLANEACION-PRESUPUESTOS-E-INFORMES/Sub.%20Salud%20y%20Bienestar%20Animal%202026.pdf"),
  },
  {
    id: "sub-operacion", tipo: "subdireccion", area: "Operación y Logística", cargo: "Subdirector de Operación y Logística",
    persona: "José Leonardo Maya Corrales", correo: correo("jose.maya"), ...area("piso 2", "01/06/2026"),
    resumen: "Logística de los ciclos de vacunación, biológico y red de frío.",
    secciones: [
      { titulo: "Función del área", items: [
        "Garantizar la operación y la logística de los programas de Salud y Bienestar Animal con las organizaciones gremiales, apoyando a coordinadores y profesionales regionales.",
      ] },
      { titulo: "Deberes", items: [
        "Planear a nivel nacional los ciclos de vacunación.",
        "Coordinar con entidades públicas y privadas los ciclos de vacunación y de salud animal.",
        "Coordinar la contratación con las entidades gremiales regionales.",
        "Dar las instrucciones al personal que participa en los ciclos.",
        "Resolver solicitudes, quejas y reclamos de los ganaderos sobre la vacunación.",
        "Elaborar y seguir el presupuesto de los programas sanitarios.",
        "Contratar y seguir la empresa temporal de vacunadores, programadores, digitadores y veterinarios.",
        "Coordinar la capacitación del personal de campo.",
        "Gestionar con los laboratorios la entrega del biológico y cuidar la red de frío.",
        "Adquirir y distribuir la dotación de los proyectos locales.",
        "Girar oportunamente los recursos a cada proyecto local.",
      ] },
    ],
    fuentes: ficha("PLANEACION-PRESUPUESTOS-E-INFORMES/Sub.%20de%20Operacio%CC%81n%20y%20Lo%CC%81gistica%202026.pdf"),
  },
  {
    id: "sub-cti", tipo: "subdireccion", area: "Ciencia, Tecnología e Innovación", cargo: "Subdirector de Ciencia, Tecnología e Innovación",
    persona: "Olber Arturo Ayala Duarte", correo: correo("olber.ayala"), ...area("piso 2", "06/07/2026"),
    resumen: "Investigación, transferencia de tecnología, sostenibilidad e innovación.",
    secciones: [
      { titulo: "Funciones del área", items: [
        "Gestionar e implementar estrategias, programas y proyectos de ciencia, tecnología e innovación (CTeI) para el sector ganadero (artículo 4 de la Ley 89 de 1993).",
        "Promover la modernización del sector con investigación, transferencia de tecnología y apropiación del conocimiento, fortaleciendo la asociatividad y las cadenas de carne y leche.",
      ] },
      { titulo: "Deberes", items: [
        "Diseñar e implementar programas y proyectos de CTeI para la competitividad y la sostenibilidad.",
        "Participar en las mesas interinstitucionales de CTeI para las cadenas cárnica y láctea.",
        "Promover la asociatividad de los ganaderos y su acceso a extensión, asistencia técnica, mercados y financiación.",
        "Ejecutar proyectos de tecnificación, productividad y empresarización de las fincas.",
        "Impulsar la sostenibilidad, la adaptación al cambio climático y el uso eficiente de los recursos naturales.",
        "Gestionar alianzas con universidades, centros de investigación y organismos de cooperación.",
        "Identificar y gestionar fuentes de financiación y cooperación.",
        "Transferir conocimiento con formación, divulgación e intercambio de experiencias.",
        "Impulsar la transformación digital: analítica de datos y uso adecuado de la inteligencia artificial.",
      ] },
    ],
    fuentes: ficha("INFORMACION-ENTIDAD/FNG-por-area/Funciones%20Sub.%20CTeI.pdf"),
  },
  {
    id: "enlace", tipo: "enlace", area: "Enlace Regional", cargo: "Profesional IV de Enlace Regional",
    persona: "Camilo Andrés Sandoval Rodríguez", correo: correo("camilo.sandoval"), ...area("piso 2", "29/05/2026"),
    resumen: "Une el nivel central con las 15 unidades regionales y los gremios.",
    verRegionales: true,
    secciones: [
      { titulo: "Función del área", items: [
        "Articular el nivel central de FEDEGÁN-FNG con las coordinaciones regionales y los gremios ganaderos, con información oportuna, seguimiento a compromisos y atención a la comunidad ganadera.",
      ] },
      { titulo: "Deberes", items: [
        "Canalizar y hacer seguimiento a las solicitudes del nivel central a las coordinaciones regionales.",
        "Consolidar la agenda de actividades de las regiones y del nivel central.",
        "Gestionar la relación con los gremios ganaderos regionales.",
        "Articular con las entidades que gestionan proyectos de desarrollo ganadero en las regiones.",
      ] },
    ],
    fuentes: ficha("PLANEACION-PRESUPUESTOS-E-INFORMES/Enlace%20Regional%202026.pdf"),
  },
];

const areas: Nodo[] = [
  {
    id: "planeacion", tipo: "oficina", area: "Planeación y Estudios Económicos", cargo: "Jefe de la Oficina de Planeación y Estudios Económicos",
    persona: "Óscar Cubillos Pedraza", correo: correo("oscar.cubillos"), ...area("piso 4", "05/08/2026"),
    resumen: "Cifras del sector, política sectorial, calidad, riesgos y PQRSD.",
    secciones: [
      { titulo: "Funciones del área", items: [
        "Dar apoyo en información a las demás áreas del Fondo Nacional del Ganado y analizar el sector ganadero en materia económica.",
        "Coordinar el Sistema Integrado de Gestión de Calidad y de Riesgos y Oportunidades.",
        "Producir cifras, estadísticas, análisis sectorial y documentos de política sectorial.",
        "Hacer seguimiento a proyectos y programas del FNG con un cuadro de mando (Balanced Scorecard).",
      ] },
      { titulo: "Deberes", items: [
        "Consolidar, analizar y divulgar la información del proceso investigativo del sector ganadero.",
        "Suministrar información cualitativa y cuantitativa de calidad a clientes internos y externos del FNG.",
        "Participar ante la institucionalidad pública y privada en los asuntos que inciden en el sector agropecuario, en especial el pecuario.",
        "Desarrollar auditorías internas de calidad y gestionar el sistema de PQRSD.",
      ] },
    ],
    fuentes: ficha("INFORMACION-ENTIDAD/FNG-por-area/Of.%20Planeacio%CC%81n%20y%20Est%20Econo%CC%81micos.pdf"),
  },
  {
    id: "promocion", tipo: "oficina", area: "Promoción y Divulgación", cargo: "Jefe de la Oficina de Promoción y Divulgación",
    persona: "Octavio Vargas Daza", correo: correo("octavio.vargas"), ...area("", "17/07/2026"),
    resumen: "Comunicación, eventos y fomento al consumo de carne y leche.",
    secciones: [
      { titulo: "Funciones del área", items: [
        "Diseñar y ejecutar estrategias de promoción y divulgación que fortalezcan el posicionamiento del FNG y el desarrollo del sector.",
        "Ejecutar el componente asistencial del Programa de Fomento al Consumo, con donación de carne y leche a poblaciones vulnerables.",
        "Desarrollar campañas para promover el consumo de carne y leche colombianas.",
        "Elaborar y difundir contenidos técnicos, institucionales y educativos en medios impresos, digitales y audiovisuales.",
        "Divulgar los programas, proyectos y resultados del FNG.",
        "Apoyar la organización de eventos, ferias, congresos y exposiciones.",
        "Gestionar las relaciones con medios de comunicación, gremios, entidades y demás actores estratégicos.",
        "Apoyar la producción de material gráfico, audiovisual, editorial y publicitario.",
        "Promover alianzas con entidades públicas, privadas y académicas, nacionales e internacionales.",
      ] },
      { titulo: "Deberes", items: [
        "Planear y ejecutar estrategias de promoción, divulgación y mercadeo social.",
        "Producir y difundir contenidos que den a conocer los programas y proyectos del FNG.",
        "Ejecutar el Fomento al Consumo asistencial: donación de carne y leche, atención a damnificados y campañas especiales.",
      ] },
    ],
    fuentes: ficha("INFORMACION-ENTIDAD/FNG-por-area/Oficina%20de%20Promocio%CC%81n%20y%20Divulgacio%CC%81n.pdf"),
  },
  {
    id: "juridica", tipo: "direccion", area: "Dirección Jurídica", cargo: "Director Jurídico",
    persona: "Roberto Bruce Becerra", correo: correo("roberto.bruce"), ...area("piso 2, casa 1", "27/05/2026"),
    horario: "Lunes a viernes, 7:00 a. m. a 4:30 p. m.",
    resumen: "Asesoría jurídica, contratos y cobro judicial de la cuota.",
    secciones: [
      { titulo: "Función del área", items: ["Atender las necesidades jurídicas de las áreas del Fondo Nacional del Ganado."] },
      { titulo: "Procesos judiciales y contratación", items: [
        "Vincular a los abogados externos que cobran por vía ejecutiva las cuotas de fomento no transferidas (leyes 101 y 89 de 1993).",
        "Vigilar, con Recaudo y Cartera, los procesos ejecutivos y las denuncias penales contra quienes evaden la contribución parafiscal.",
        "Atender las acciones constitucionales contra FEDEGÁN-FNG como administrador de la cuota.",
        "Vigilar los procesos contencioso-administrativos en defensa del FNG y sus finanzas.",
        "Elaborar los contratos, acuerdos y convenios que pidan las demás direcciones.",
      ] },
      { titulo: "Acompañamiento y asesoría", items: [
        "Velar por el cumplimiento de las normas que rigen el Fondo Nacional del Ganado.",
        "Asesorar las reuniones de la Junta Directiva del FNG y la ejecución de sus decisiones.",
        "Asesorar de forma permanente a las direcciones y subdirecciones.",
        "Analizar normas, jurisprudencia y hechos de interés para el gremio ganadero.",
      ] },
      { titulo: "Cooperación", items: [
        "Gestionar cooperación interinstitucional para los objetivos de la Ley 89 de 1993.",
        "Responder a las autoridades que vigilan las cuotas, según el contrato de administración No. 20190001 del 4 de enero de 2019.",
        "Participar ante la institucionalidad pública y privada en los asuntos del sector pecuario.",
      ] },
    ],
    fuentes: ficha("PLANEACION-PRESUPUESTOS-E-INFORMES/Direccio%CC%81n%20Juri%CC%81dica%202026.pdf"),
  },
  {
    id: "dir-admin", tipo: "direccion", area: "Dirección Administrativa y Financiera", cargo: "Directora Administrativa y Financiera",
    persona: "Marcela Ordóñez", correo: correo("marcela.ordonez"), ...area("piso 3", "05/08/2026"),
    resumen: "Recursos financieros, talento humano, tecnología y recaudo de la cuota.",
    pila: true,
    hijos: subdireccionesAdmin,
    secciones: [
      { titulo: "Funciones del área", items: [
        "Administrar los recursos financieros para que las áreas misionales los reciban a tiempo.",
        "Atraer, formar, evaluar, retener y compensar al personal que requieren FEDEGÁN, el FNG y el FEP.",
        "Fortalecer el uso de las tecnologías de la información y las comunicaciones.",
        "Recibir, verificar, controlar y registrar el pago de la Cuota de Fomento Ganadero y Lechero.",
      ] },
      { titulo: "Deberes", items: [
        "Enviar los informes de rendición de cuentas financieras y de programas de inversión a las entidades de gobierno y control.",
        "Gestionar la selección y el desarrollo del personal según las competencias clave.",
        "Apoyar las políticas de uso adecuado y eficiente de la tecnología.",
        "Verificar la liquidación, el pago, el recaudo y la contabilización de la contribución parafiscal.",
      ] },
    ],
    fuentes: ficha("INFORMACION-ENTIDAD/FNG-por-area/Dir.%20Admon%20y%20Financiera.pdf"),
  },
  {
    id: "dir-tecnica", tipo: "direccion", area: "Dirección Técnica", cargo: "Director Técnico",
    persona: "José Gustavo de Silvestri Pájaro", correo: correo("jose.desilvestri"), ...area("piso 2", "05/06/2026"),
    resumen: "Sanidad animal, ciclos de vacunación, ciencia y tecnología y regiones.",
    pila: true,
    hijos: areasTecnicas,
    secciones: [
      { titulo: "Funciones del área", items: [
        "Liderar la ciencia, la tecnología y la innovación del FNG para modernizar la ganadería y encadenar a los productores en las cadenas sostenibles de carne y leche.",
        "Garantizar la operación y la logística de los programas de Salud y Bienestar Animal con las organizaciones gremiales, apoyando a coordinadores y profesionales regionales.",
        "Definir los lineamientos para prevenir y controlar las enfermedades de control oficial y mantener los estatus sanitarios del país.",
      ] },
      { titulo: "Deberes", items: [
        "Gestionar iniciativas que faciliten la adopción de conocimiento y tecnologías en las cadenas de carne y leche.",
        "Garantizar la planeación nacional de los ciclos de vacunación.",
        "Orientar la articulación con las autoridades en sanidad animal, admisibilidad sanitaria y competitividad.",
        "Coordinar el nivel central, las coordinaciones regionales y los gremios: requerimientos, información, compromisos y programación en el territorio.",
      ] },
    ],
    fuentes: ficha("PLANEACION-PRESUPUESTOS-E-INFORMES/Dir.%20Te%CC%81cnica%202026.pdf"),
  },
];

export const ORGANIGRAMA: Nodo = {
  id: "congreso",
  tipo: "gobierno",
  area: "Congreso Nacional de Ganaderos",
  resumen: "Reunión de los ganaderos del país, cada dos años. Elige a la Junta Directiva Nacional.",
  fuentes: [{ texto: "Estatutos de FEDEGÁN", url: ESTATUTOS }],
  hijos: [
    {
      id: "junta",
      tipo: "gobierno",
      area: "Junta Directiva Nacional",
      cargo: "Presidente de la Junta",
      persona: "Antonio Mauricio Moreno Roa",
      resumen: "La elige el Congreso Nacional de Ganaderos y ella elige al Presidente Ejecutivo. Vicepresidente: Carlos Tomás Severini Caballero.",
      muestraJunta: true,
      fuentes: [{ texto: "Comunicado de la Junta Directiva Nacional, 4 de noviembre de 2026" }, { texto: "Estatutos de FEDEGÁN", url: ESTATUTOS }],
      hijos: [
        {
          id: "presidencia",
          tipo: "presidencia",
          area: "Presidencia Ejecutiva",
          cargo: "Presidente Ejecutivo",
          persona: "Augusto Beltrán Segrera",
          resumen: "Representante legal de la Federación y vocero de los ganaderos. Elegido por la Junta Directiva Nacional el 11 de diciembre de 2026, según informó la prensa.",
          perfil: "Economista nacido en Cartagena y ganadero de quinta generación. Fue secretario técnico del Fondo de Estabilización de Precios (FEP) y miembro de la junta del Secretariado Internacional de la Carne (IMS).",
          actualizado: "11/12/2026",
          fuentes: [
            { texto: "Portafolio, diciembre de 2026", url: PORTAFOLIO },
            { texto: "Agronegocios, diciembre de 2026", url: AGRONEGOCIOS },
          ],
          hijos: areas,
          laterales: [
            {
              id: "representacion-fng",
              tipo: "organo",
              area: "Representación legal del FNG",
              cargo: "Representante legal del Fondo Nacional del Ganado",
              persona: "Jaime Rafael Daza Almendrales",
              resumen: "Representa legalmente al Fondo Nacional del Ganado.",
              aviso: "Vigencia por confirmar: es el cargo que registra el comunicado de la Junta Directiva del 4 de noviembre de 2026.",
              fuentes: [{ texto: "Comunicado de la Junta Directiva Nacional, 4 de noviembre de 2026" }],
            },
            {
              id: "junta-fng",
              tipo: "organo",
              area: "Junta Directiva del FNG",
              cargo: "La preside el Ministro de Agricultura o su delegado",
              resumen: "Órgano directivo del Fondo Nacional del Ganado, la cuenta especial que maneja la cuota de fomento ganadero y lechero. FEDEGÁN la administra por contrato con el Ministerio de Agricultura.",
              secciones: [
                { titulo: "Conformación (Ley 89 de 1993, artículo 5)", items: [
                  "El Ministro de Agricultura o su delegado, quien la preside.",
                  "Un representante de ANALAC (Asociación Nacional de Productores de Leche).",
                  "Un representante de las cooperativas que participen en el Fondo.",
                  "El Gerente General del ICA o su delegado.",
                  "El Presidente de FEDEGÁN.",
                  "Un representante de UNAGA (Unión Nacional de Asociaciones Ganaderas).",
                  "Un representante de FEDEFONDOS (Federación Nacional de Fondos Ganaderos).",
                  "Dos representantes elegidos por la Junta Directiva de FEDEGÁN: uno del sector de carne y otro del lechero.",
                  "Un representante de los pequeños ganaderos, nombrado por el Ministro de Agricultura de ternas de las asociaciones campesinas.",
                ] },
              ],
              fuentes: [{ texto: "Junta Directiva del FNG", url: "/seccion/fng" }],
            },
          ],
        },
      ],
    },
  ],
};

export type Integrante = { nombre: string; region: string; rol?: "Presidente" | "Vicepresidente" };

/** Integrantes que registra el comunicado del 4 de noviembre de 2026 (no distingue principales de suplentes). */
export const JUNTA: Integrante[] = [
  { nombre: "Antonio Mauricio Moreno Roa", region: "Santander", rol: "Presidente" },
  { nombre: "Carlos Tomás Severini Caballero", region: "Magdalena", rol: "Vicepresidente" },
  { nombre: "Ricardo Rosales Zambrano", region: "Atlántico" },
  { nombre: "Miguel Eduardo Torres Badín", region: "Bolívar y Archipiélago de San Andrés y Providencia" },
  { nombre: "Rafael Torrijos Rivera", region: "Caquetá" },
  { nombre: "Óscar Silvestre Daza Laverde", region: "Cesar" },
  { nombre: "Carlos Alfonso Luque Barriga", region: "Meta, Guaviare, Guainía y Vichada" },
  { nombre: "Pedro Luis Jaller Dumar", region: "Córdoba" },
  { nombre: "Patricia Echeverry Gutiérrez", region: "Antioquia y Chocó" },
  { nombre: "Carlos Enrique Stiefken Hollman", region: "Asociaciones Nacionales" },
  { nombre: "Alfredo Enrique de la Ossa Steer", region: "Sucre" },
  { nombre: "Yasid Pushiana Rojas", region: "La Guajira" },
  { nombre: "William Orlando Cristancho Tarache", region: "Casanare" },
  { nombre: "Hernando Valderrama Carvajal", region: "Huila" },
  { nombre: "Pablo Londoño Aristizábal", region: "Magdalena Medio" },
  { nombre: "Andrés Fernando Arenas Gamboa", region: "Tolima" },
  { nombre: "Rodrigo Alberto Mejía Arango", region: "Asociaciones Nacionales" },
  { nombre: "Liderman Salazar Cárdenas", region: "Putumayo" },
  { nombre: "Climaco Eduardo Nates López", region: "Cauca" },
  { nombre: "Víctor Manuel Fajardo Becerra", region: "Boyacá" },
  { nombre: "Julio César Salazar Libreros", region: "Valle del Cauca" },
  { nombre: "Carlos Jairo Gómez Torres", region: "Cundinamarca" },
  { nombre: "Giovany Galindo Tíjaro", region: "Eje Cafetero" },
  { nombre: "Rafael Alfonso Sarmiento Cuellar", region: "Arauca" },
  { nombre: "Andrés Ignacio Hoyos Arenas", region: "Norte de Santander" },
  { nombre: "Pedro Antonio Muriel Meneses", region: "Nariño" },
];

export const AVISO_JERARQUIA = "La jerarquía se arma a partir de las funciones que publica cada área; no es un organigrama aprobado formalmente.";

export const FUENTES: Enlace[] = [
  { texto: "Fichas «Funciones por área» del Fondo Nacional del Ganado (mayo a septiembre de 2026)", url: "/seccion/fng/funciones-por-area" },
  { texto: "Directorio de la Dirección Técnica: personal regional y nivel central (2026)", url: DIRECTORIO_XLSX },
  { texto: "Comunicado de la Junta Directiva Nacional (4 de noviembre de 2026)" },
  { texto: "Elección del Presidente Ejecutivo (Portafolio, diciembre de 2026)", url: PORTAFOLIO },
  { texto: "Estatutos de FEDEGÁN", url: ESTATUTOS },
  { texto: "Junta Directiva del FNG (Ley 89 de 1993, artículo 5)", url: "/seccion/fng" },
];
