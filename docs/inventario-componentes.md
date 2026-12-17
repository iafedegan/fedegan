# Inventario de componentes

> Generado con `npm run inventario` a partir de `src/components`. No editar a mano: edite el comentario de la primera línea de cada componente y vuelva a generar. Catálogo visual interactivo: ruta `/componentes`. Reglas de uso: [`sistema-de-diseno.md`](sistema-de-diseno.md).

## Panel de administración (`admin`)

| Componente | Archivo | Descripción |
|---|---|---|
| `AdminContainer` | `src/components/admin/AdminContainer.tsx` | Ancho del contenido del panel: todas las pantallas usan todo el ancho disponible. |
| `AdminSidebar` | `src/components/admin/AdminSidebar.tsx` | Menú lateral del panel: riel de íconos que se despliega al acercar el mouse; cajón en móvil. |
| `ApiTestButton`, `ApiKeyForm` | `src/components/admin/ApiForms.tsx` | Botón de prueba de conexión y formulario de cambio de clave de las APIs (panel). |
| `ArbolEncabezado` | `src/components/admin/ArbolEncabezado.tsx` | Cabecera de /admin/arbol: ruta, título, avisos del servidor y las tres cifras en una sola franja. |
| `ArbolSitio` | `src/components/admin/ArbolSitio.tsx` | Las zonas del sitio, en el mismo orden en que se ven en la página: cada una agrupa lo que se edita allí. |
| `BarraInicioEditor` | `src/components/admin/BarraInicioEditor.tsx` |  |
| `ConfigNotice` | `src/components/admin/ConfigNotice.tsx` | Aviso de modo solo lectura que indica qué variables de entorno detecta el servidor. |
| `CopiaDocumentos` | `src/components/admin/CopiaDocumentos.tsx` | Copia los documentos migrados al depósito de Supabase, por lotes, mostrando el avance. Se puede cerrar y retomar: lo ya copiado queda registrado. |
| `CourseTabs` | `src/components/admin/CourseTabs.tsx` | Pestañas de administración de un curso (currículo, estudiantes). |
| `DeleteButton` | `src/components/admin/DeleteButton.tsx` | Botón de eliminar con confirmación. `menu`: se muestra como un elemento de texto dentro de un menú de acciones. |
| `DesignEditor` | `src/components/admin/DesignEditor.tsx` | Tamaño virtual de cada pantalla: el sitio se dibuja a ese ancho y se escala para caber en el marco. |
| `FormularioConstructor` | `src/components/admin/FormularioConstructor.tsx` | Constructor de formularios: a la izquierda el lienzo (título y preguntas como tarjetas, al estilo de Google Forms y Tally), |
| `FormularioEvento` | `src/components/admin/FormularioEvento.tsx` | Editor del formulario de inscripción de un evento: las preguntas se arman a la izquierda y la vista previa |
| `FormularioPestanas` | `src/components/admin/FormularioPestanas.tsx` | Encabezado común de un formulario en el panel: ruta, título y pestañas Constructor · Dashboard · Respuestas. |
| `NodoForm` | `src/components/admin/NodoForm.tsx` | Edita una página, sección o enlace creado en el árbol del sitio. Una página se arma arrastrando elementos |
| `NuevoFormulario` | `src/components/admin/NuevoFormulario.tsx` |  |
| `PaginaForm` | `src/components/admin/PaginaForm.tsx` | Documentos que el sitio actual muestra y la copia migrada no trae, y aviso de los que están dentro de tablas incrustadas. |
| `RecordForm` | `src/components/admin/RecordForm.tsx` | Formulario genérico de edición de contenido, generado desde la definición de cada tipo. |
| `RestaurarButton` | `src/components/admin/RestaurarButton.tsx` | «Restaurar el original» de una página migrada, con confirmación: descarta lo publicado y vuelve al texto copiado del portal anterior. |
| `RowMenu` | `src/components/admin/RowMenu.tsx` | Menú «⋯» de una fila: agrupa las acciones secundarias (orden, publicar, eliminar) para que la fila quede limpia. |
| `StudioAdmin` | `src/components/admin/StudioAdmin.tsx` | Genera los materiales del Studio (resumen, mapa mental, tarjetas…) de todas las lecciones y cursos, de a tres, y los guarda en Supabase. |
| `AreaChart`, `Donut` | `src/components/admin/charts.tsx` | Gráficas SVG sencillas, renderizadas en el servidor (sin librerías). |

## Panel de administración (`admin`)

| Componente | Archivo | Descripción |
|---|---|---|
| `BarraPublicar` | `src/components/admin/constructor/BarraPublicar.tsx` |  |
| `CampoRico` | `src/components/admin/constructor/CampoRico.tsx` | Campo de texto con negrita y enlaces que se ven como son, sin símbolos: el editor trabaja sobre el texto ya formateado |
| `Constructor` | `src/components/admin/constructor/Constructor.tsx` | Constructor de páginas: a la izquierda los elementos disponibles; a la derecha la página, donde se sueltan, |
| `EditorElemento` | `src/components/admin/constructor/Editores.tsx` | Formularios de cada elemento del constructor: se abren al seleccionar el elemento en la página. |

## Bloques (`blocks`): secciones de página componibles

| Componente | Archivo | Descripción |
|---|---|---|
| `AccessHub`, `CampaignWall`, `AvisosGrouped`, `PresidentQuote`, `PresidentColumn`, `QuickRail` | `src/components/blocks/Accesos.tsx` | Aviso: ficha vertical de tamaño fijo; el cartel completo se abre al hacer clic. |
| `AccountStrip` | `src/components/blocks/AccountStrip.tsx` | Invitación breve a Mi FEDEGÁN, en lugar de un banner grande con maqueta. |
| `ContactChannels` | `src/components/blocks/ContactChannels.tsx` | Canales de contacto (teléfonos, correos y sede). |
| `ContactForm` | `src/components/blocks/ContactForm.tsx` | Formulario de contacto / PQRSD. |
| `EventCard` | `src/components/blocks/EventCard.tsx` | Evento como ficha con ola: la fecha en grande arriba; al pasar el cursor, la hora y el lugar. |
| `EventsExplorer` | `src/components/blocks/EventsExplorer.tsx` | Agenda de eventos con filtros y búsqueda. |
| `EventsGrid` | `src/components/blocks/EventsGrid.tsx` | Cuadrícula de eventos próximos. |
| `FaqAccordion` | `src/components/blocks/FaqAccordion.tsx` | Acordeón de preguntas frecuentes. |
| `HeroNews` | `src/components/blocks/HeroNews.tsx` | Cabecera con las noticias de portada de CONtexto. |
| `InfoLinksRow` | `src/components/blocks/InfoLinksRow.tsx` | Fila de tres accesos informativos con ícono. |
| `LayoutSwitchDemo` | `src/components/blocks/LayoutSwitchDemo.tsx` | Demostración de cambio de layout (vitrina, lista, destacado) sin tocar el contenido. |
| `MallArt` | `src/components/blocks/MallArt.tsx` | Curva cerrada y orgánica (tipo curva de nivel) suavizada con Catmull-Rom. |
| `MallDirectory` | `src/components/blocks/MallDirectory.tsx` | Directorio: cada local del portal como una ficha con foto, descripción y entrada directa. |
| `MallRibbon` | `src/components/blocks/MallRibbon.tsx` | Cinta de locales del gremio con tarjetas. |
| `MembershipBanner` | `src/components/blocks/MembershipBanner.tsx` | Banner de invitación a Mi FEDEGÁN / membresía. |
| `NewsCarousel` | `src/components/blocks/NewsCarousel.tsx` | Carrusel de noticias con avance automático y control de pausa. |
| `NewsGrid` | `src/components/blocks/NewsGrid.tsx` | Últimas noticias en formato editorial: una nota grande y una lista con las siguientes. |
| `NewsUnavailable` | `src/components/blocks/NewsUnavailable.tsx` | Estado de «noticias no disponibles» cuando CONtexto no responde. |
| `NewsletterForm` | `src/components/blocks/NewsletterForm.tsx` | Formulario de suscripción al boletín. |
| `NoticiaCard` | `src/components/blocks/NoticiaCard.tsx` | Nota de CONtexto como ficha con foto y ola: la sección y el título abajo; al pasar el cursor, la bajada. |
| `NoticiaDestacada`, `NoticiaFila` | `src/components/blocks/NoticiaDestacada.tsx` | Nota principal de la portada de noticias: foto grande a la izquierda, texto a la derecha. |
| `PaymentsBand` | `src/components/blocks/PaymentsBand.tsx` | Portada: una sola franja con todo lo que se paga, en lugar de un banner por cada pago. |
| `PortalJourney` | `src/components/blocks/PortalJourney.tsx` | Recorrido scroll por los locales del directorio y las noticias, con fotos reales de finca. |
| `PortalesAliados` | `src/components/blocks/PortalesAliados.tsx` | Franja de portales aliados con logos enlazados. |
| `PublicationsExplorer` | `src/components/blocks/PublicationsExplorer.tsx` | Biblioteca de publicaciones con filtros por tipo y búsqueda. |
| `PublicationsGrid` | `src/components/blocks/PublicationsGrid.tsx` | Cuadrícula de publicaciones destacadas. |
| `RulesExplorer` | `src/components/blocks/RulesExplorer.tsx` | Listado buscable de normatividad con insignias por tipo de norma. |
| `SearchClient` | `src/components/blocks/SearchClient.tsx` | Buscador del portal con resultados ordenados por relevancia. |
| `SignInPanel` | `src/components/blocks/SignInPanel.tsx` | Panel de ingreso: cuenta institucional (Microsoft) y acceso de ganaderos y aliados. |
| `StatsStrip` | `src/components/blocks/StatsStrip.tsx` | Franja de cifras del sector. |
| `VoiceAndAgenda` | `src/components/blocks/VoiceAndAgenda.tsx` | Dos voces en una sola franja: la columna del presidente y los próximos eventos. |

## Diseño editable (`design`): ticker, anuncios y ventana emergente

| Componente | Archivo | Descripción |
|---|---|---|
| `AdSlot` | `src/components/design/AdSlot.tsx` | Zona de publicidad: imagen enlazada a un anuncio. Los anuncios llevan etiqueta «Publicidad». |
| `CountUp` | `src/components/design/CountUp.tsx` | Cifra que sube hasta su valor al entrar en pantalla (sin animación si se prefiere menos movimiento). |
| `ElementEdits` | `src/components/design/ElementEdits.tsx` |  |
| `ScrollRail` | `src/components/design/ScrollRail.tsx` | Carril horizontal con ajuste por tarjeta y botones; en pantallas táctiles se desliza con el dedo. |
| `SitePopup` | `src/components/design/SitePopup.tsx` | Ventana emergente: una vez por sesión, con retardo configurable, cierre con Esc y devolución del foco. |
| `Spotlight` | `src/components/design/Spotlight.tsx` | Brillo que sigue al cursor sobre las tarjetas .mx-card hijas (delegación de eventos). |
| `Ticker` | `src/components/design/Ticker.tsx` | Cintillo de titulares con mensajes propios del editor. Se detiene si hay preferencia de movimiento reducido. |

## diagramas

| Componente | Archivo | Descripción |
|---|---|---|
| `Diagrama` | `src/components/diagramas/Diagrama.tsx` | Diagramas que en el portal anterior eran imágenes. Todos se leen en cualquier ancho: los de varias columnas |

## eventos

| Componente | Archivo | Descripción |
|---|---|---|
| `FormInscripcion` | `src/components/eventos/FormInscripcion.tsx` | Formulario público de inscripción: nombre y correo siempre, y las preguntas que el equipo arma para cada evento. |

## formularios

| Componente | Archivo | Descripción |
|---|---|---|
| `FormularioPublico` | `src/components/formularios/FormularioPublico.tsx` | Formulario público (y vista previa del constructor), organizado en secciones con barra de progreso. |

## gcd

| Componente | Archivo | Descripción |
|---|---|---|
| `ChatGcd` | `src/components/gcd/ChatGcd.tsx` |  |
| `GcdCambiarClave` | `src/components/gcd/GcdCambiarClave.tsx` |  |
| `GcdDocumentos` | `src/components/gcd/GcdDocumentos.tsx` |  |
| `GcdHechos` | `src/components/gcd/GcdHechos.tsx` |  |
| `GcdLogin` | `src/components/gcd/GcdLogin.tsx` |  |
| `GcdUsuarios` | `src/components/gcd/GcdUsuarios.tsx` |  |

## home

| Componente | Archivo | Descripción |
|---|---|---|
| `HeroCarousel` | `src/components/home/HeroCarousel.tsx` | Carrusel de la portada. Todo se maneja en Admin → Diseño → Publicidad → «Carrusel de portada»: |
| `HERO`, `HeroText` | `src/components/home/HeroText.tsx` | Texto de la sección principal: sale de Admin → Diseño → Publicidad → «Banner de portada» (con valores por defecto). |
| `HomeAurora` | `src/components/home/HomeAurora.tsx` | AURORA — la portada es un panel de control: búsqueda con acciones rápidas, indicadores, las secciones en una fila |
| `HomeBento` | `src/components/home/HomeBento.tsx` | BENTO — la portada es un tablero de módulos: bienvenida con buscador, noticia principal, cifras, pagos, |
| `HomeBrutal` | `src/components/home/HomeBrutal.tsx` | BRUTALISTA — la portada es un afiche: cinta de texto en movimiento, titular gigante, las secciones como filas enormes, |
| `HomeCampo` | `src/components/home/HomeCampo.tsx` | CAMPO — la portada cuenta el día de un ganadero: bienvenida con foto en arco, «el camino» en cuatro pasos, |
| `HomeEditorial` | `src/components/home/HomeEditorial.tsx` | EDITORIAL — la portada es la primera plana de un periódico: nota principal con columna «Lo último», |
| `HomeInstitucional` | `src/components/home/HomeInstitucional.tsx` | Portada institucional: hero con dos botones, accesos rápidos, noticias, publicaciones, agenda, tres bloques de información y Mi FEDEGÁN. |
| `HomeView` | `src/components/home/HomeView.tsx` | La portada de cada plantilla: no solo cambian los colores, cambia la composición de la página. |
| `Pic` | `src/components/home/Pic.tsx` |  |

## Estructura (`layout`): encabezado, pie y marco del sitio

| Componente | Archivo | Descripción |
|---|---|---|
| `AccesosRapidos` | `src/components/layout/AccesosRapidos.tsx` | Cada acceso es una foto con su nombre encima. Las fotos son las mismas de las cabeceras de cada sección del portal. |
| `Analytics` | `src/components/layout/Analytics.tsx` | Google Tag Manager (que a su vez despliega GA4) se inyecta solo con consentimiento; si la persona lo |
| `BackToTop` | `src/components/layout/BackToTop.tsx` | Botón flotante «volver arriba». |
| `ChromeGate` | `src/components/layout/ChromeGate.tsx` | Oculta partes del marco del sitio en ciertas rutas: por defecto el pie de página en las pantallas de acceso |
| `CifrasBar` | `src/components/layout/CifrasBar.tsx` | Cintillo superior con cifras ganaderas del sistema de estadísticas de FEDEGÁN (precios, inventario…): el último dato de cada |
| `ConsentBanner` | `src/components/layout/ConsentBanner.tsx` | Permiso para personalizar el orden del recorrido según el uso. Se pregunta una vez y puede cambiarse en |
| `EscuelaSubnav` | `src/components/layout/EscuelaSubnav.tsx` | Barra propia de la Escuela Virtual: va justo debajo del encabezado del portal (el mismo en todo el sitio) y solo trae lo suyo: |
| `Footer` | `src/components/layout/Footer.tsx` | Pie de página: mismo verde de la barra de navegación, con el logo de FEDEGÁN y los portales aliados con sus logos. |
| `FooterAccess` | `src/components/layout/FooterAccess.tsx` | Acceso a la cuenta como un enlace más del pie: «Ingresar», o «Mi FEDEGÁN» con la sesión iniciada. |
| `Header` | `src/components/layout/Header.tsx` | Primeras opciones visibles según el ancho; el resto va en «Más». |
| `LoginMenu` | `src/components/layout/LoginMenu.tsx` | Acceso de cuenta del encabezado (ingreso o menú de aplicaciones). |
| `Logo` | `src/components/layout/Logo.tsx` | Logo institucional enlazado al inicio. |
| `MarketBar` | `src/components/layout/MarketBar.tsx` | Cintillo de mercado arriba del encabezado: dólar, petróleo, bolsas, oro y ganado en pie, en movimiento continuo. |
| `Masthead` | `src/components/layout/Masthead.tsx` | Cabecera de periódico: nombre en serif con degradado dorado, lema y fecha, entre filetes finos. |
| `MastheadActions` | `src/components/layout/MastheadActions.tsx` | Barra de la app en el celular: «volver» a la izquierda (fuera de la portada) con zona táctil de 44 px y el menú a la derecha. |
| `MastheadLados` | `src/components/layout/MastheadLados.tsx` | Cabezote en escritorio: redes sociales a la izquierda y el ingreso a la derecha, a los lados del logo. |
| `MastheadMarca` | `src/components/layout/MastheadMarca 2.tsx` | Cabecera: el emblema con «FEDEGAN» al lado (la lupa y el ingreso van en la barra) y, en móvil, la fecha y los accesos. |
| `MastheadMarca` | `src/components/layout/MastheadMarca.tsx` | Cabecera: el emblema con «FEDEGAN» al lado (la lupa y el ingreso van en la barra) y, en móvil, la fecha y los accesos. |
| `MastheadTools` | `src/components/layout/MastheadTools.tsx` | Accesos pequeños de la cabecera en móvil: tono claro/oscuro y cuenta. |
| `MenuMovil` | `src/components/layout/MenuMovil.tsx` | El menú único de celular y tableta: una hoja que sube desde abajo con el buscador, los accesos de un toque, |
| `MobileTabBar` | `src/components/layout/MobileTabBar.tsx` | Barra inferior del celular: un círculo grande con el escudo al centro (como en CONtexto) que abre la hoja con todas las secciones, |
| `PrivacyButton` | `src/components/layout/PrivacyButton.tsx` | Botón para abrir y cambiar el consentimiento de cookies. |
| `Providers` | `src/components/layout/Providers.tsx` | Proveedores de contexto del cliente (sesión). |
| `PwaRegister` | `src/components/layout/PwaRegister.tsx` | Registra el service worker (solo en producción) y avisa cuando no hay conexión. |
| `SignOutButton` | `src/components/layout/SignOutButton.tsx` | Botón de cerrar sesión. |
| `SiteChrome` | `src/components/layout/SiteChrome.tsx` | Carga las tipografías de una plantilla cuando se activa (en el editor de diseño la plantilla cambia sin recargar). |
| `ThemeRoute` | `src/components/layout/ThemeRoute.tsx` | Aplica el tono según la página al navegar sin recargar (la misma regla que ThemeScript): |
| `ThemeScript` | `src/components/layout/ThemeScript.tsx` | Tono del sitio antes del primer pintado (evita el parpadeo): |
| `ThemeToggle` | `src/components/layout/ThemeToggle.tsx` | Cambio de tono claro / oscuro. La elección se recuerda; el script del <head> la aplica antes de pintar. |
| `UniversityShell` | `src/components/layout/UniversityShell.tsx` | Marco propio de la Escuela Virtual: se ve como un sitio aparte, sin el encabezado, el menú ni el pie del portal de |
| `UsageTracker` | `src/components/layout/UsageTracker.tsx` | Cuenta una visita cada vez que la persona entra a una sección del recorrido (solo con su permiso). |
| `WebVitals` | `src/components/layout/WebVitals.tsx` | Mide LCP, INP, CLS, FCP y TTFB de visitantes reales y las envía a /api/vitals (y al dataLayer de GTM si existe). |

## Contenido migrado (`legacy`)

| Componente | Archivo | Descripción |
|---|---|---|
| `ArticleTools` | `src/components/legacy/ArticleTools.tsx` | Acciones de la página: imprimir y copiar el enlace. |
| `BLOQUES`, `BloqueRico` | `src/components/legacy/BloquesRicos.tsx` | Los elementos del constructor de páginas, tal como se ven en el sitio. Los datos se leen con `elementoDeBloque` |
| `DocCard` | `src/components/legacy/DocCard.tsx` | Cómo se muestra cada archivo dentro del portal. El archivo pasa por /api/documentos/ver, que lo entrega con su tipo correcto |
| `DocList` | `src/components/legacy/DocList.tsx` | Listas de documentos (Excel, PDF, Word…): se muestran como tarjetas con el tipo de archivo y botones de descarga, |
| `ElementoExtra` | `src/components/legacy/ElementosExtra.tsx` | Los elementos descritos por esquema (src/lib/cms/elementos.ts), tal como se ven en el sitio. Reciben los datos ya limpios |
| `CuentaRegresiva`, `Comparacion` | `src/components/legacy/ElementosInteractivos.tsx` | Los elementos que necesitan el navegador: la cuenta regresiva y la comparación «antes y después». |
| `EntryExplorer` | `src/components/legacy/EntryExplorer.tsx` | Ficha de publicación: año en grande, título, autores y un extracto; toda la ficha es el enlace. |
| `Fila` | `src/components/legacy/Fila.tsx` | Una fila de la página: se divide en columnas (sobre 12) y cada columna es un contenedor, así los elementos de adentro |
| `Galeria` | `src/components/legacy/Galeria.tsx` | Cuadrícula de fotos; al pulsar una se abre grande, con flechas para pasar a la siguiente. |
| `Inline` | `src/components/legacy/Inline.tsx` |  |
| `LegacyContent` | `src/components/legacy/LegacyContent.tsx` | Celdas con varias líneas: los enlaces sueltos van como lista y el resto como párrafos. |
| `LegacySectionPage` | `src/components/legacy/LegacySectionPage.tsx` | Resuelve las rutas del menú en el servidor para no enviar el contenido migrado al navegador. |
| `ListaPaginas` | `src/components/legacy/ListaPaginas.tsx` | Lista de las páginas de un tema (o de una sección entera): con muchas páginas trae un filtro que no distingue tildes, muestra |
| `NavTree` | `src/components/legacy/NavTree.tsx` | Menú lateral de una sección, con el mismo estilo que el de la portada (numerado, barra guinda, tema activo en verde): |
| `Pestanas` | `src/components/legacy/Pestanas.tsx` | Textos en pestañas: se ve uno a la vez; se navega con el ratón o con las flechas del teclado. |
| `SeccionExplorador` | `src/components/legacy/SeccionExplorador.tsx` | Portada de sección: el menú de temas va en vertical, numerado, y la página elegida se muestra ahí mismo, al lado, |
| `SectionMenu` | `src/components/legacy/SectionMenu.tsx` | Menú de la sección en pantalla completa (como el menú del sitio de referencia): el árbol completo, |
| `SectionSearch`, `SectionTiles`, `PrevNext` | `src/components/legacy/SectionParts.tsx` | Buscador de la sección: lleva al buscador del portal con el término escrito. |
| `TemasGrid`, `TemasLista` | `src/components/legacy/TemasGrid.tsx` | Fichas de los temas de una sección. Cada ficha lleva a la página del tema y, si el tema trae más páginas, muestra las |
| `TocRail` | `src/components/legacy/TocRail.tsx` | «En esta página»: lista de títulos que marca el apartado que se está leyendo. |
| `UploadDocs` | `src/components/legacy/UploadDocs.tsx` | Botón para que el visitante cargue documentos. En la vista previa del editor no envía nada. |
| `VistaExcel`, `VistaWord` | `src/components/legacy/VistaDocumento.tsx` | Vistas previas hechas por el propio portal (sin visores de terceros): Excel como tabla y Word como texto con formato. |
| `Vinculo`, `Parrafos` | `src/components/legacy/comun.tsx` | Piezas que comparten los elementos del constructor de páginas al pintarse en el sitio (BloquesRicos y ElementosExtra). |

## Escuela Virtual (`lms`)

| Componente | Archivo | Descripción |
|---|---|---|
| `CatalogExplorer` | `src/components/lms/CatalogExplorer.tsx` | Catálogo de cursos con filtros. |
| `CourseAssistant` | `src/components/lms/CourseAssistant.tsx` | Ayuda contextual dentro del aula de un curso. |
| `PrintButton` | `src/components/lms/PrintButton.tsx` | Botón de imprimir. |
| `ProfileView` | `src/components/lms/ProfileView.tsx` | Perfil de la persona estudiante. |
| `QuizForm` | `src/components/lms/QuizForm.tsx` | Formulario de evaluación de una lección. |
| `Rich` | `src/components/lms/Rich.tsx` | Renderiza el contenido enriquecido de una lección. |
| `StudentCard` | `src/components/lms/StudentCard.tsx` | Carnet de la persona estudiante con código verificable. |
| `Confeti`, `Estrellas` | `src/components/lms/StudioEfectos.tsx` |  |
| `JuegoHud` | `src/components/lms/StudioHud.tsx` |  |
| `JUEGOS`, `JuegoMemoria`, `JuegoRelampago`, `JuegoVF`, `JuegoOrdena`, `JuegoClasifica`, `VistaJuego` | `src/components/lms/StudioJuegos.tsx` | Cinco juegos para repasar con lo ya generado: memoria, reto relámpago, verdadero o falso, ordenar pasos y clasificar ideas. |
| `StudioPanel` | `src/components/lms/StudioPanel.tsx` | Panel de creación y edición de cursos. |
| `Texto`, `Visor`, `VistaResumen`, `VistaGuia`, `VistaInforme`, `VistaMapa`, `VistaTarjetas`, `VistaCuestionario`, `VistaFaq`, `VistaLinea`, `VistaGlosario` | `src/components/lms/StudioVistas.tsx` | Vistas de cada material del Studio. Reciben el contenido ya guardado (nada se genera aquí) y lo hacen interactivo: |
| `Leer`, `Dictar`, `AudioLeccion` | `src/components/lms/StudioVoz.tsx` | Voz del Studio con lo que trae el navegador (sin costo): leer en voz alta, dictar respuestas y una audio-lección narrada. |
| `UniversityLogin` | `src/components/lms/UniversityLogin.tsx` | Ingreso a la Escuela Virtual. |

## Observatorio ganadero (`observatorio`)

| Componente | Archivo | Descripción |
|---|---|---|
| `CifrasFedegan` | `src/components/observatorio/CifrasFedegan.tsx` | Cifras del sistema de estadísticas de FEDEGÁN: un conjunto por pestaña; a la izquierda la lista de indicadores |
| `IndicatorChart` | `src/components/observatorio/IndicatorChart.tsx` | Gráfica interactiva de un indicador: periodo, tipo de gráfica, series, tabla y exportación a CSV. |
| `IndicatorTabs` | `src/components/observatorio/IndicatorTabs.tsx` | Varios indicadores de un mismo tema con pestañas; cada uno con su propia gráfica interactiva. |
| `Observatorio` | `src/components/observatorio/Observatorio.tsx` | Observatorio ganadero: indicadores y gráficas por periodo. |
| `ObservatorioNav` | `src/components/observatorio/ObservatorioNav.tsx` | Menú «En esta página»: vertical y fijo a la izquierda en pantallas grandes (resalta la sección que se está |
| `TerritorialExplorer` | `src/components/observatorio/TerritorialExplorer.tsx` | Inventario por departamento, año tras año: barra de años con reproducción, puesto de cada departamento y hato por orientación. |

## organigrama

| Componente | Archivo | Descripción |
|---|---|---|
| `Arbol` | `src/components/organigrama/Arbol.tsx` |  |
| `Buscador` | `src/components/organigrama/Buscador.tsx` |  |
| `Fuente`, `Ficha` | `src/components/organigrama/Ficha.tsx` |  |
| `Organigrama` | `src/components/organigrama/Organigrama.tsx` |  |
| `Regionales` | `src/components/organigrama/Regionales.tsx` |  |

## Zona de pagos (`pagos`)

| Componente | Archivo | Descripción |
|---|---|---|
| `FechasLimite` | `src/components/pagos/FechasLimite.tsx` | Fechas límite de consignación: la próxima por vencer queda resaltada y las pasadas se atenúan. |
| `PasosInstructivo`, `InstructivosDesplegables`, `InstructivoTabs` | `src/components/pagos/InstructivoTabs.tsx` | Instructivo paso a paso del botón de pago PSE, uno para leche y otro para carne. |
| `NextDeadline` | `src/components/pagos/NextDeadline.tsx` | Próxima fecha límite de consignación con los días que faltan. |
| `PagueAquiPse`, `RecaudoCfgl` | `src/components/pagos/RecaudoCfgl.tsx` | Página «Recaudo de la Cuota de Fomento Ganadero y Lechero» (sección FNG), con la misma estructura de la del portal |
| `Field`, `PrimaryButton` | `src/components/pagos/ui.tsx` | Piezas de formulario compartidas por las pantallas del sistema de pago. |

## Recorrido de la portada (`scroll-world`)

| Componente | Archivo | Descripción |
|---|---|---|
| `PortadaTactil` | `src/components/scroll-world/PortadaTactil.tsx` | Portada para celular y tableta (menos de 1024 px): el carrusel de portada que se maneja en Admin → Diseño → Publicidad |
| `ScrollWorld` | `src/components/scroll-world/ScrollWorld.tsx` | El recorrido con scroll solo corre en escritorio; celular y tableta usan la portada táctil. |

## Base (`ui`): piezas reutilizables del sistema de diseño

| Componente | Archivo | Descripción |
|---|---|---|
| `Badge` | `src/components/ui/Badge.tsx` | Etiqueta de estado o categoría (variantes de tono). |
| `Button` | `src/components/ui/Button.tsx` | Botón y enlace con aspecto de botón (variantes primario, secundario, fantasma, oro). |
| `Card`, `CardBody` | `src/components/ui/Card.tsx` | Tarjeta de vidrio con acento de color y efecto al pasar el mouse. |
| `Container` | `src/components/ui/Container.tsx` | Contenedor centrado con ancho máximo y márgenes responsivos. |
| `Section`, `PrincipleList`, `Timeline`, `PhotoTile`, `CtaBand` | `src/components/ui/Editorial.tsx` | Piezas editoriales compartidas por las páginas interiores. |
| `FilterToolbar`, `EmptyResults` | `src/components/ui/FilterToolbar.tsx` | Barra de filtros de las listas: chips por categoría y, opcionalmente, un buscador. |
| `Input` | `src/components/ui/Input.tsx` | Campo de texto con el estilo del sistema. |
| `LegalPage` | `src/components/ui/LegalPage.tsx` | Plantilla de las páginas legales del pie: texto resumido + enlace a los documentos oficiales. |
| `PageHeader` | `src/components/ui/PageHeader.tsx` | Cabecera de las páginas interiores. Tiene tres composiciones: |
| `PhotoCard` | `src/components/ui/PhotoCard.tsx` | "r,g,b" → versión más oscura para el degradado de la ola. |
| `Pictogram` | `src/components/ui/Pictogram.tsx` | Pictogramas propios del campo colombiano, dibujados a línea con un toque de relleno dorado. |
| `SectionHeading`, `Eyebrow` | `src/components/ui/SectionHeading.tsx` | Encabezado de sección con rótulo, título y enlace de acción. |
| `FacebookIcon`, `XIcon`, `InstagramIcon`, `YoutubeIcon`, `LinkedinIcon` | `src/components/ui/SocialIcons.tsx` | Íconos de redes sociales (Facebook, X, Instagram, YouTube, LinkedIn). |
| `WaveCard` | `src/components/ui/WaveCard.tsx` | Colores de marca (manual de CONtexto): esmeralda, oro y niebla verde. |

**Total:** 235 componentes en 17 carpetas.
