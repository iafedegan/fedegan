// Personal de la Dirección Técnica y de las 15 unidades regionales (URDG).
// Fuente: «Listado de personal regional – planta FNG», publicado por FEDEGÁN-FNG en 2026 (ver DIRECTORIO_XLSX).
// Se publican nombres y cargos; los correos solo de coordinadores regionales. Para actualizar, vuelva a generar este archivo desde el listado oficial.

export type CargoRegional = "P" | "A";
export const CARGO_REGIONAL: Record<CargoRegional, string> = { P: "Profesional regional de desarrollo ganadero", A: "Asistente administrativo regional" };

export type Sede = { sede: string; gente: [nombre: string, cargo: CargoRegional][] };
export type Regional = { id: string; nombre: string; coordinador: { nombre: string; correo: string; sede: string }; sedes: Sede[] };

export const DIRECTORIO_XLSX = "https://storage.googleapis.com/static-fedegan/publicaciones/2026/Directorio-URDG-2026/LISTADO-PERSONAL-REGIONAL-PLANTA-FNG.xlsx";

export const REGIONALES: Regional[] = [
  {
    id: "antioquia", nombre: "Antioquia",
    coordinador: {"nombre": "Alejandro Cadavid Londoño", "correo": "alejandro.cadavid@fedegan-fng.org.co", "sede": "Medellín"},
    sedes: [
      { sede: "Medellín", gente: [["Iván Parra Serna", "P"], ["Luz Aída Arias Almeida", "A"]] },
      { sede: "Caucasia", gente: [["Yorjan Amado Martínez Osorio", "P"], ["Yenis María Díaz Bracamonte", "A"]] },
      { sede: "Chigorodó", gente: [["Emiromel José Llorente Martínez", "P"], ["Erika Xiómara Echeverría Oquendo", "A"]] },
      { sede: "La Ceja", gente: [["Laura Cristina Ardila Serna", "P"], ["Nora Emilce Morales Grisales", "A"]] },
      { sede: "La Pintada", gente: [["Juan Manuel Cardona Osorio", "P"], ["Jenny Alejandra Piedrahita Gil", "A"]] },
      { sede: "Nordeste", gente: [["Daniel Gustavo Cadavid Gómez", "P"], ["Lina Verónica Estrada Porras", "A"]] },
      { sede: "Puerto Berrío", gente: [["Omar José Bohórquez Duenas", "P"], ["Lina María Delgado Villa", "A"]] },
      { sede: "Santa Fé de Antioquia", gente: [["Carlos Alberto Palacios Agudelo", "P"], ["Marloy Johana Fernández Serna", "A"]] },
      { sede: "Santa Rosa de Osos", gente: [["Luis Fernando Yepes Alvárez", "P"], ["Vanesa Andrea Preciado Pérez", "A"]] },
    ],
  },
  {
    id: "arauca-casanare", nombre: "Arauca – Casanare",
    coordinador: {"nombre": "Villamil Torres Corse", "correo": "villamil.torres@fedegan-fng.org.co", "sede": "Yopal"},
    sedes: [
      { sede: "Yopal", gente: [["Antonio Chaparro Cristancho", "P"], ["Gustavo Adolfo Oliveros Rosas", "A"]] },
      { sede: "Arauca", gente: [["Óscar Mauricio Vargas Corzo", "P"], ["Yeimy Yulieth Romero Colina", "A"]] },
      { sede: "Hato Corozal", gente: [["Luisa Fernanda Medina Uva", "P"], ["Enny Yusleidy Carrillo Prada", "A"]] },
      { sede: "Monterrey", gente: [["Luis Alejandro Nocua Cantillo", "P"], ["Rosmare Romero Duarte", "A"]] },
      { sede: "Paz de Ariporo", gente: [["Juan Gabriel Abril Abril", "P"], ["Leidy Ermenza Rodríguez Torres", "A"]] },
      { sede: "Saravena", gente: [["Alexander Herrera García", "P"], ["Shirley Sánchez García", "A"]] },
      { sede: "Tame", gente: [["Veney Antonio Romero Ivica", "P"], ["Yulimar Medina Vera", "A"]] },
      { sede: "Tauramena", gente: [["Víctor Alexis Avendaño Rodríguez", "P"], ["Deicy Paola Pineda Gutiérrez", "A"]] },
      { sede: "Trinidad", gente: [["Jairo Medina Sánchez", "P"], ["Jorge Eduardo Betancourt Cala", "A"]] },
    ],
  },
  {
    id: "atlantico-magdalena", nombre: "Atlántico – Magdalena",
    coordinador: {"nombre": "Pedro Felipe Lora Zura", "correo": "pedro.lora@fedegan-fng.org.co", "sede": "Barranquilla"},
    sedes: [
      { sede: "Barranquilla", gente: [["Javier Andrés Díaz Alonso", "P"], ["Miryan Cecilia Romo Erazo", "A"]] },
      { sede: "Ariguaní", gente: [["Hugo Alberto Contreras Dávila", "P"], ["Yolanis Paola Caballero Acuna", "A"]] },
      { sede: "El Banco", gente: [["Deud Alejandro Numa Urrea", "P"], ["Claudia Marcela Valencia Rodríguez", "A"]] },
      { sede: "Fundación", gente: [["Francisco José Sánchez Andrade", "P"], ["Hercilia María García Passo", "A"]] },
      { sede: "Pivijay", gente: [["Augusto Fabio Campo Bornacelli", "P"], ["Andrea Milena Manga Mozo", "A"]] },
      { sede: "Plato", gente: [["Alejandro Maestre Farfán", "P"], ["Viviana del Carmen Ricaurte Pomarico", "A"]] },
      { sede: "Santa Ana", gente: [["Paolo Andrés Rodríguez Benavides", "P"], ["Adriana María Pinto Castro", "A"]] },
    ],
  },
  {
    id: "bolivar-sucre", nombre: "Bolívar – Sucre",
    coordinador: {"nombre": "Jesús Marceliano Zapata Obregón", "correo": "jesus.zapata@fedegan-fng.org.co", "sede": "Magangué"},
    sedes: [
      { sede: "Magangué", gente: [["Juan Carlos Henríquez de Arcos", "P"], ["Mayra Alejandra Martínez Jerez", "A"]] },
      { sede: "Cartagena", gente: [["Carlos David Arciniegas Villegas", "P"], ["Astrid Johana Velásquez Beltrán", "A"]] },
      { sede: "La Mojana", gente: [["Nadir David Tapia Cárdenas", "P"], ["Esmeralda María Cáceres Zambrano", "A"]] },
      { sede: "San Juan Nepomuceno", gente: [["Ayleen Yasid Escorcia Caraballo", "P"], ["Liuvis Mercedes Castellar Moreno", "A"]] },
      { sede: "San Marcos", gente: [["Darinel Enrique Regino Ricardo", "P"], ["Yaqueline Esther Carriazo Regino", "A"]] },
      { sede: "San Pedro", gente: [["Jaider Rafael Andrades Beltran", "P"], ["María Cecilia Coley Penaloza", "A"]] },
      { sede: "Sincé", gente: [["Férez Alberto Aguilera Meza", "P"], ["María Alejandra Hernández Guerra", "A"]] },
      { sede: "Sincelejo", gente: [["Jorge Eliecer Pérez Buelvas", "P"], ["Yindris Karina Monterroza Parra", "A"]] },
    ],
  },
  {
    id: "boyaca", nombre: "Boyacá",
    coordinador: {"nombre": "Cristhian Fabián Virgüez", "correo": "cristian.virguez@fedegan-fng.org.co", "sede": "Chiquinquirá"},
    sedes: [
      { sede: "Chiquinquirá", gente: [["José Reinaldo Suárez Urrutia", "P"], ["Laura Vanesa Muñoz Villamil", "A"]] },
      { sede: "Paipa", gente: [["Claudia Yaned Heredia Ortiz", "P"], ["Yesenia Estefania Solano Balaguera", "A"]] },
      { sede: "Provincia Norte", gente: [["María Isabel Veloza López", "P"], ["Dana Carolina Lizarazo Gallo", "A"]] },
      { sede: "Puerto Boyacá", gente: [["Yadir Fernando Cotame Hernández", "P"], ["Yhasnery Garzón Henao", "A"]] },
      { sede: "Tunja", gente: [["Ramón Fernando Quintero Torres", "P"], ["Leidy Yoana Mancipe Peña", "A"]] },
    ],
  },
  {
    id: "caqueta", nombre: "Caquetá",
    coordinador: {"nombre": "Mónica Marcela Rivera Trujillo", "correo": "monica.rivera@fedegan-fng.org.co", "sede": "Florencia"},
    sedes: [
      { sede: "Florencia", gente: [["Óscar Javier Tolosa Yépez", "P"], ["Olga Lucía Rojas Chaux", "A"]] },
      { sede: "San Vicente del Caguán", gente: [["José Alexander Hoyos Sepulveda", "P"], ["Ana María Cardona Ortiz", "A"]] },
    ],
  },
  {
    id: "cauca-valle", nombre: "Cauca – Valle del Cauca",
    coordinador: {"nombre": "Pablo Felipe Echeverri López", "correo": "pablo.echeverri@fedegan-fng.org.co", "sede": "Tuluá"},
    sedes: [
      { sede: "Tuluá", gente: [["Cristhian David Ladino Pareja", "P"], ["Norma Lorena Varela Rudas", "A"]] },
      { sede: "Cartago", gente: [["Sara Viviana Sepúlveda Mena", "P"], ["Deyisney Díaz Castaneda", "A"]] },
      { sede: "Popayán", gente: [["Nelson Alverdy Calambas Yotengo", "P"], ["Yurany Sofía Agredo Salazar", "A"]] },
    ],
  },
  {
    id: "cesar-guajira", nombre: "Cesar – La Guajira",
    coordinador: {"nombre": "Rafael Eduardo Rumbo Castro", "correo": "rafael.rumbo@fedegan-fng.org.co", "sede": "Valledupar"},
    sedes: [
      { sede: "Valledupar", gente: [["Alfonso Daza Daza", "P"], ["Gilma María Henríquez Villa", "A"]] },
      { sede: "Aguachica", gente: [["Óscar Ortiz Agudelo", "P"], ["Kelly Alexandra Quintero Guerrero", "A"]] },
      { sede: "Becerril", gente: [["Mario Carmelo Muñoz Humanez", "P"], ["Jéssica Paola Basa Sánchez", "A"]] },
      { sede: "Bosconia", gente: [["Eudes Antonio Garzón Acosta", "P"], ["Stefany Tereza Salcedo Solano", "A"]] },
      { sede: "Chiriguaná", gente: [["María del Carmen Maestre Yanez", "P"], ["Sandra Marcela Lazala Hereira", "A"]] },
      { sede: "Codazzi", gente: [["Mateo Sánchez Silva", "P"], ["Leidys Escobar Hernández", "A"]] },
      { sede: "Fonseca", gente: [["Nelder Jesús Mejía Díaz", "P"], ["Norledis Ester Padilla Trocha", "A"]] },
      { sede: "Maicao", gente: [["Javier Porfirio Suárez Redondo", "P"], ["Susana del Carmen Cordero Ramírez", "A"]] },
      { sede: "Pailitas", gente: [["Jhon Trino Remolina Martínez", "P"], ["Marjori Amariz Ramírez", "A"]] },
      { sede: "Riohacha", gente: [["Diovides Armenta Peña", "P"], ["Karen Margarita García Rodríguez", "A"]] },
      { sede: "San Juan del César", gente: [["Lácides Alberto Calderón Daza", "P"], ["Liliana Patricia Orozco Gámez", "A"]] },
    ],
  },
  {
    id: "cordoba", nombre: "Córdoba",
    coordinador: {"nombre": "Leonardo Fabio de las Salas Ruiz", "correo": "leonardo.delasalas@fedegan-fng.org.co", "sede": "Montería"},
    sedes: [
      { sede: "Montería", gente: [["Nicolas Daniel Acuna Posada", "P"], ["Dorly Nieto Ariz", "A"]] },
      { sede: "Arboletes", gente: [["José David Reyes Durango", "P"], ["Luz Kelly Pérez Pérez", "A"]] },
      { sede: "Cereté", gente: [["Felipe Tadeo Begambre Begambre", "P"], ["Irene del Socorro Carvajal Petro", "A"]] },
      { sede: "Lorica", gente: [["Wilmer de Jesús Garcés Naar", "P"], ["Mercedes Beatriz Burgos Ortega", "A"]] },
      { sede: "Montelíbano", gente: [["Elkin de Jesús Arango Jaramillo", "P"], ["Dolores María de la Ossa Ávila", "A"]] },
      { sede: "Planeta Rica", gente: [["Luz Ángela Hoyos García", "P"], ["Yarleidis Vergara Morales", "A"]] },
      { sede: "Sahagún", gente: [["Wendy Sierra Vertel", "P"], ["Gina Marcela Alvarado de la Ossa", "A"]] },
      { sede: "Valencia", gente: [["Greys de Jesús Espitia Espitia", "P"], ["Mary Anni Pastrana Doria", "A"]] },
    ],
  },
  {
    id: "cundinamarca", nombre: "Cundinamarca",
    coordinador: {"nombre": "Juan Sebastián Carrillo Castillo", "correo": "juan.carrillo@fedegan-fng.org.co", "sede": "Facatativá"},
    sedes: [
      { sede: "Facatativá", gente: [["Diego Stivenson Verbel Téllez", "P"], ["Diana Constanza Martínez Velandia", "A"]] },
      { sede: "Girardot", gente: [["Javier Gilberto Sanabria Criales", "P"], ["Carolina Salázar Órtiz", "A"]] },
      { sede: "Guavio", gente: [["Juan Diego Rivera Tóvar", "P"], ["Fabían Arturo Rodríguez Moreno", "A"]] },
      { sede: "Ubaté", gente: [["Francisco Alberto Wiesner Gracia", "P"], ["Luz Teresa Duarte Espitia", "A"]] },
      { sede: "Zipaquirá", gente: [["Yeni Márquez Orozco", "P"], ["Ana María García Beltrán", "A"]] },
    ],
  },
  {
    id: "eje-cafetero", nombre: "Eje Cafetero",
    coordinador: {"nombre": "Johanna Echeverry de los Ríos", "correo": "johana.echeverry@fedegan-fng.org.co", "sede": "Pereira"},
    sedes: [
      { sede: "Pereira", gente: [["John Elkin Castano Carmona", "P"], ["Olga Lucía Largo Garzón", "A"]] },
      { sede: "Armenia", gente: [["Juan Sebastián Puerta Mejía", "P"], ["Luisa Fernanda Mejía Cabrera", "A"]] },
      { sede: "La Dorada", gente: [["Carlos Mario Zuluaga Trejos", "P"], ["Edith Ávila Espitia", "A"]] },
      { sede: "Manizales", gente: [["Carlos Alberto Gutiérrez Yermanos", "P"], ["Daniel Alberto Ramírez Arenas", "A"]] },
    ],
  },
  {
    id: "meta-guaviare-vichada", nombre: "Meta – Guaviare – Vichada",
    coordinador: {"nombre": "Ariel Fernando Galvis Camacho", "correo": "ariel.galvis@fedegan-fng.org.co", "sede": "Villavicencio"},
    sedes: [
      { sede: "Villavicencio", gente: [["Patricia Eugenia Guio Reina", "P"], ["Luz Andrea Rojas Sánchez", "A"]] },
      { sede: "Granada", gente: [["Carlos Alberto Sepulveda Antolínez", "P"], ["Ginna Paola Orozco Barrera", "A"]] },
      { sede: "La Macarena", gente: [["Elizabeth Arenas Salazar", "P"], ["Johana Imbus Castro", "A"]] },
      { sede: "La Primavera", gente: [["Jaime Antonio Rangel Mendoza", "P"], ["Dennis Laudice Franco Cuevas", "A"]] },
      { sede: "Puerto Gaitán", gente: [["James Arley Bueno Gaviria", "P"], ["Erika Marcela Serrano Rivera", "A"]] },
      { sede: "Puerto López", gente: [["Dumar José Forero Osuna", "P"], ["Katherine Aponte Mantilla", "A"]] },
      { sede: "San José del Guaviare", gente: [["Diana Lucía Restrepo Gualteros", "P"], ["Erika Andrea Tabares Herrera", "A"]] },
      { sede: "San Martín", gente: [["Marco Antonio Serna Pérez", "P"], ["Diana Patricia Salcedo Ramírez", "A"]] },
    ],
  },
  {
    id: "narino-putumayo", nombre: "Nariño – Putumayo",
    coordinador: {"nombre": "Álvaro Hernán Arturo Chaves", "correo": "alvaro.arturo@fedegan-fng.org.co", "sede": "Pasto"},
    sedes: [
      { sede: "Pasto", gente: [["Myriam Luz María Rueda Vela", "P"], ["Daissy Maryory Bastidas Realpe", "A"]] },
      { sede: "Guachucal", gente: [["Gustavo Adolfo Santacruz Silva", "P"], ["Hélmer Armando Malte Escobar", "A"]] },
      { sede: "Ipiales", gente: [["Lorena Maritza Mora Coral", "P"], ["Paola Andrea Rosero Vallejo", "A"]] },
      { sede: "Puerto Asís", gente: [["Manuel Ortíz Cabrera", "P"], ["Carol Viviana Román López", "A"]] },
    ],
  },
  {
    id: "santanderes", nombre: "Santanderes",
    coordinador: {"nombre": "Clara Mercedes Torres Herrera", "correo": "clara.torres@fedegan-fng.org.co", "sede": "Bucaramanga"},
    sedes: [
      { sede: "Bucaramanga", gente: [["Yamile Mejía Cristancho", "P"], ["Leidy Julieth Ortiz Rodríguez", "A"]] },
      { sede: "Barrancabermeja", gente: [["Esther Prince Durán", "P"], ["Ingrid Rocío Mendoza González", "A"]] },
      { sede: "Cimitarra", gente: [["Luis Manuel Espitia Pinzón", "P"], ["Rosalba Chacón Pardo", "A"]] },
      { sede: "Cúcuta", gente: [["Henry Alonso Rivera Claro", "P"], ["Sayra Cathalina Mancipe Gutiérrez", "A"]] },
      { sede: "Ocaña", gente: [["Tulio Genaro Pineda Orrego", "P"], ["Windy Carolina Cáceres García", "A"]] },
      { sede: "San Gil", gente: [["Juan David Díaz Acuña", "P"], ["Judith Duarte Durán", "A"]] },
      { sede: "Socorro", gente: [["José Javier Aguilar Galvis", "P"], ["Leidy Yurley Díaz Afanador", "A"]] },
      { sede: "Sur de Bolívar", gente: [["Carlos Andrés Espinel Salazar", "P"], ["Maira Alejandra Guevara Carrascal", "A"]] },
    ],
  },
  {
    id: "tolima-huila", nombre: "Tolima – Huila",
    coordinador: {"nombre": "Gustavo Adolfo Trujillo Lancheros", "correo": "gustavo.trujillo@fedegan-fng.org.co", "sede": "Neiva"},
    sedes: [
      { sede: "Neiva", gente: [["Eduar Ramírez Ospina", "P"], ["Perla Jasmín Cuevas Leal", "A"]] },
      { sede: "Garzón", gente: [["Jorge Andrés Ramírez Díaz", "P"], ["Magaly Andrea Ayala Oyone", "A"]] },
      { sede: "Ibagué", gente: [["Jorge Iván Santos Galeano", "P"], ["Edelmira Suárez Monroy", "A"]] },
      { sede: "Purificación", gente: [["Juan Sebastián Arroyo Gómez", "P"], ["Yamile Pacheco Penagos", "A"]] },
    ],
  },
];

export type MiembroCentral = { nombre: string; cargo: string; lugar: string };
/** Equipos del nivel central por área (sin la cabeza del área, que va en el organigrama). */
export const EQUIPOS: Record<string, { titulo: string; gente: MiembroCentral[] }[]> = {
  "dir-tecnica": [
    { titulo: "Equipo", gente: [{"nombre": "Sandra Chacón Chacón Jiménez", "cargo": "Asistente administrativo II · dirección técnica", "lugar": "Bogotá"}, {"nombre": "Diego Armando Sánchez Heredia", "cargo": "Profesional de proyectos encadenamiento y formación", "lugar": "Bogotá"}, {"nombre": "Hernando Barahona Sastoque", "cargo": "Profesional apoyo mejoramiento genético", "lugar": "Bogotá"}, {"nombre": "Isabella Serpa Mesa", "cargo": "Técnico administrativo", "lugar": "Bogotá"}, {"nombre": "Lesly Carolina Hurtado Palacios", "cargo": "Analista proyecto mejoramiento genético", "lugar": "Bogotá"}, {"nombre": "Luis Domingo Rodríguez Castro", "cargo": "Profesional apoyo proyectos y programas dirección técnica", "lugar": "Valledupar"}, {"nombre": "Raúl Gustavo García Agudelo", "cargo": "Profesional IV · comunidad ganadera", "lugar": "Bogotá"}] },
  ],
  "sub-salud": [
    { titulo: "Equipo", gente: [{"nombre": "Meibi Elizabeth Ojeda Buitrago", "cargo": "Profesional III · programas sanitarios", "lugar": "Bogotá"}, {"nombre": "Shirley del Rocío Sanmiguel Santos", "cargo": "Profesional III · gestión de información", "lugar": "Bogotá"}, {"nombre": "Astrid Juliana Garzón Poloche", "cargo": "Profesional I · sistema de información sanitario", "lugar": "Bogotá"}, {"nombre": "Juan Sebastián Sánchez Cárdenas", "cargo": "Profesional I · sistema geográfico", "lugar": "Bogotá"}, {"nombre": "María Eugenia Buitrago Guillén", "cargo": "Profesional I · programas sanitarios", "lugar": "Bogotá"}, {"nombre": "Luisa Fernanda Lara Guerrero", "cargo": "Profesional I salud animal", "lugar": "Bogotá"}, {"nombre": "Dana Valentina Micán Serrato", "cargo": "Analista de proceso estadístico", "lugar": "Bogotá"}] },
  ],
  "sub-operacion": [
    { titulo: "Equipo", gente: [{"nombre": "Margely Jazmín Corredor Forero", "cargo": "Profesional III · análisis financiero", "lugar": "Bogotá"}, {"nombre": "Jorge Leonardo Rosales Suárez", "cargo": "Profesional III · gestión de proyectos", "lugar": "Bogotá"}, {"nombre": "Camilo Andrés Corrales Ortiz", "cargo": "Profesional logística", "lugar": "Urumita"}, {"nombre": "Jaime Andrés Vargas Gómez", "cargo": "Profesional I · operación y logística", "lugar": "Bogotá"}, {"nombre": "Jhon Fredy Palomino Beltrán", "cargo": "Técnico I · operación y logística", "lugar": "Bogotá"}] },
  ],
  "sub-cti": [
    { titulo: "Equipo", gente: [{"nombre": "Andrea Carolina Daza López", "cargo": "Profesional III · proyectos ciencia tecnología e innovación (CTI)", "lugar": "Bogotá"}, {"nombre": "Luisa Jerzy Llanos Salamanca", "cargo": "Profesional III · proyectos ciencia tecnología e innovación (CTI)", "lugar": "Bogotá"}, {"nombre": "Ricardo Enrique Arenas Ovalle", "cargo": "Profesional III · proyectos ciencia, tecnología e innovación", "lugar": "Bogotá"}, {"nombre": "Sandra Patricia Huertas Rojas", "cargo": "Profesional formulación proyectos", "lugar": "Bogotá"}, {"nombre": "Aracely Piñeros Jácome", "cargo": "Asistente administrativa II", "lugar": "Bogotá"}, {"nombre": "Asly Marisela Carvajal López", "cargo": "Profesional apoyo técnico proyectos", "lugar": "Bogotá"}, {"nombre": "Martha Isabel Ducon Salcedo", "cargo": "Profesional de apoyo técnico proyectos", "lugar": "Tunja"}, {"nombre": "Gustavo Rojas Baquero", "cargo": "Profesional apoyo técnico CTeI", "lugar": "Urumita"}, {"nombre": "Carlos Antonio Torres Seoanes", "cargo": "Profesional de apoyo técnico", "lugar": "Valledupar"}] },
    { titulo: "Secretarios técnicos ganaderos (Tecnigán)", gente: [{"nombre": "Anaís Cristina Hernández Villamizar", "cargo": "Secretario técnico ganadero", "lugar": "Cúcuta"}, {"nombre": "Comité Departamental de Ganaderos del Caquetá", "cargo": "Secretario técnico ganadero", "lugar": "Florencia"}, {"nombre": "Daniel Alfonso Zambrano Neira", "cargo": "Secretario técnico ganadero", "lugar": "Yopal"}, {"nombre": "Fernando Pérez Solano", "cargo": "Secretario técnico ganadero", "lugar": "Tame"}, {"nombre": "Gabriel Antonio Pineda Pupo", "cargo": "Secretario técnico ganadero", "lugar": "Montería"}, {"nombre": "Harold Niño Castillo", "cargo": "Secretario técnico ganadero", "lugar": "Valledupar"}, {"nombre": "Héctor Augusto Pachón Pachón", "cargo": "Secretario técnico ganadero", "lugar": "Villavicencio"}, {"nombre": "Javier Enrique Rodríguez Pacheco", "cargo": "Secretario técnico ganadero", "lugar": "Tunja"}, {"nombre": "Javier Felipe Ruiz Rodríguez", "cargo": "Secretario técnico ganadero", "lugar": "Barranquilla"}, {"nombre": "Jhon Jairo Muñoz Quiceno", "cargo": "Secretario técnico ganadero", "lugar": "Popayán"}, {"nombre": "José Daniel Amaranto Castillo Flórez", "cargo": "Secretario técnico ganadero", "lugar": "Cartagena"}, {"nombre": "José Gregorio Navarro Vergara", "cargo": "Secretario técnico ganadero", "lugar": "San Pedro"}, {"nombre": "José María Díaz Támara", "cargo": "Secretario técnico ganadero", "lugar": "Pivijay"}, {"nombre": "Juan Manuel Herrera Yepes", "cargo": "Secretario técnico ganadero", "lugar": "Bogotá"}, {"nombre": "María Fernanda Vargas Gómez", "cargo": "Secretario técnico ganadero", "lugar": "Aguachica"}, {"nombre": "Melissa Restrepo González", "cargo": "Secretario técnico ganadero", "lugar": "Caucasia"}, {"nombre": "Miriam Cecilia Santacruz Martínez", "cargo": "Secretario técnico ganadero", "lugar": "Pasto"}, {"nombre": "Olga Ximena Aguilar Galvis", "cargo": "Secretario técnico ganadero", "lugar": "Socorro"}, {"nombre": "Paula Andrea Quintero Agudelo", "cargo": "Secretario técnico ganadero", "lugar": "Pereira"}, {"nombre": "Rodrigo Suárez Rojas", "cargo": "Secretario técnico ganadero", "lugar": "Neiva"}, {"nombre": "Rodrigo Andrés Botero Herrera", "cargo": "Secretario técnico ganadero", "lugar": "La Dorada"}, {"nombre": "Santiago Acosta Moreno", "cargo": "Secretario técnico ganadero", "lugar": "Medellín"}] },
  ],
  "enlace": [
    { titulo: "Equipo", gente: [{"nombre": "Ana Delgado Pinzón", "cargo": "Profesional apoyo enlace regional", "lugar": "Bogotá"}, {"nombre": "Federico Rafael Severini Jure", "cargo": "Enlace regional", "lugar": "Barranquilla"}] },
  ],
};
