# Matriz de cumplimiento — TDR Ecosistema FEDEGÁN V5.0

Revisión requisito por requisito de los Términos de Referencia contra el portal. Sirve como lista de evidencias para la aprobación formal de entregables (TDR §9).

**Estados**: ✅ cumple · 🟡 cumple en el código, falta una decisión, cuenta o credencial de FEDEGÁN · 🔶 parcial · ⚪ módulo opcional sin contratar.

Última revisión: 16 de diciembre de 2026.

## 4.1 Alcance funcional mínimo

| Requisito | Estado | Evidencia |
|---|---|---|
| Home con bloques configurables, noticias destacadas, accesos directos, publicaciones y secciones | ✅ | `/` · `/admin/diseno` (borrador, vista previa, publicar, deshacer) · seis plantillas de portada en `src/components/home/` |
| Menú principal orientado a tareas, reorganizable | ✅ | Menú administrable (`nav_items`, `/admin/arbol`) · menú de celular por grupos (`src/lib/menu-movil.ts`) |
| Secciones base: quiénes somos, normatividad, programas, noticias, publicaciones, eventos, contacto, preguntas frecuentes | ✅ | `/quienes-somos`, `/seccion/normatividad`, `/seccion/programas`, `/noticias`, `/publicaciones`, `/eventos`, `/contacto`, `/preguntas-frecuentes` |
| Buscador sobre páginas, artículos, publicaciones y demás contenido del CMS | ✅ | `/buscador`: noticias, publicaciones, eventos, 305 páginas migradas, **páginas creadas en el árbol del CMS y preguntas frecuentes** (`src/lib/search-index.ts`, `src/content/legacy/search.ts`) |
| Sistema de diseño y librería de componentes | ✅ | `src/components/ui`, `src/components/blocks`, [`sistema-de-diseno.md`](sistema-de-diseno.md) |
| Catálogo visual navegable de componentes | ✅ | `/componentes` · [`inventario-componentes.md`](inventario-componentes.md) (`npm run inventario`) |
| Migración de contenidos y archivos con verificación de integridad y 301 | 🟡 | 305 páginas en `src/content/legacy/portal.json`, 299 redirecciones generadas (`redirects.ts`), `tests/paginas-migradas.test.mjs`, `tests/redirects.test.mjs`. Falta el inventario completo de URLs del Drupal actual |
| Landing pages hacia servicios existentes | ✅ | `/servicios`, `/accesos`, `/avisos`, `/directorio`, `/tvgan`, `/escuela-virtual` |
| Base para área autenticada y membresías | ✅ | `/ingresar`, `/mi-fedegan`, roles en `src/lib/access.ts` |

## 4.2 Integraciones de esta fase

| Requisito | Estado | Evidencia |
|---|---|---|
| CMS visual con operación autónoma y publicación programada | ✅ | `/admin` · campo «Publicar desde» · tarea diaria `/api/cron/publicar` (`vercel.json`) |
| Convergencia con Contexto Ganadero | ✅ | Noticias por API (`src/lib/contexto.ts`), claves en `/admin/apis` |
| Accesos a servicios por enlaces, iframes o API | ✅ | Pagos incrustados cuando el sitio lo permite (`src/lib/pagos-embed.ts`), videos y tableros incrustados desde el constructor |
| Identidad interna (Entra ID) — opcional | 🟡 | `src/auth.ts` con Microsoft Entra ID; falta registrar la aplicación en Azure ([`traspaso.md`](traspaso.md)) |
| Identidad externa (CIAM) — opcional | 🔶 | Cuentas de ganaderos y aliados con correo (`009-cuentas-ganaderos-aliados.sql`); sin teléfono ni proveedor social (módulo B) |
| Analítica, SEO, automatización e IA — opcional | 🔶 | Ver módulos D, E y F |

## 5.1 Arquitectura de información y experiencia

| Requisito | Estado | Evidencia |
|---|---|---|
| Navegación clara, corta y administrable | ✅ | Barra con 9 opciones y «Más», administrable |
| Page builder con bloques configurables | ✅ | Constructor de arrastrar y soltar: 36 elementos en 7 grupos, 10 plantillas de arranque ([`manual-editor.md`](manual-editor.md)) |
| Tarjetas, banners, listados, galerías, encabezados, multimedia, llamadas a la acción | ✅ | Elementos *Texto*, *Acciones*, *Medios*, *Contenido* del constructor (`src/lib/cms/elementos.ts`) |
| Páginas responsivas y consistentes | ✅ | Probado de 320 a 1920 px, horizontal y tableta |
| Accesos a servicios, campañas y beneficios | ✅ | Accesos rápidos, barra de inicio (`/admin/barra-inicio`), avisos y campañas |
| Publicación inmediata y programada | ✅ | Ver 4.2 |

## 5.2 Componibilidad y evolución

| Requisito | Estado | Evidencia |
|---|---|---|
| Separación contenido / presentación / composición | ✅ | Contenido en Supabase y `src/content/`, piezas en `src/components`, composición en `site_settings.design_layout` y en los bloques de cada página |
| Plantillas, bloques y componentes compartidos | ✅ | `src/components/ui`, `blocks`, plantillas de página y de portada |
| Cambiar layouts y crear landings con bajo impacto | ✅ | Árbol del sitio + constructor; editor de diseño |
| Inventario con variantes, reglas de uso y gobernanza | ✅ | [`inventario-componentes.md`](inventario-componentes.md) y [`sistema-de-diseno.md`](sistema-de-diseno.md) (variantes, reglas, gobierno) |
| Demostración de al menos tres cambios de layout sin desarrollo | ✅ | Tres escenarios descritos en [`sistema-de-diseno.md`](sistema-de-diseno.md#demostración-tdr-52-tres-cambios-de-layout-sin-desarrollo) y demostración viva en `/componentes` |

## 5.3 Contenido y migración

| Requisito | Estado | Evidencia |
|---|---|---|
| Migración programática de contenidos, taxonomías, imágenes y documentos | ✅ | `portal.json` (páginas y secciones), `documentos.json`, `scripts/sembrar-paginas.mjs` |
| Transformación al formato nativo del CMS, editable | ✅ | Páginas migradas editables en `/admin/paginas` con el mismo constructor |
| Tabla de equivalencias de URLs y 301 | 🟡 | `legacyRedirects` en `next.config.ts` + generadas; `npm run verificar:redirecciones -- <url>`. Falta cargar el inventario del Drupal |
| Verificación de completitud e integridad | ✅ | Pruebas automáticas en el CI · verificación de redirecciones · lista de [`lanzamiento.md`](lanzamiento.md) |

## 5.4 Búsqueda y acceso a servicios

| Requisito | Estado | Evidencia |
|---|---|---|
| Buscador con resultados relevantes | ✅ | Relevancia por título, palabra completa, frase y tipo; sin tildes (`tests/search.test.mjs`) |
| Evolución a buscador federado | ✅ | El índice recibe fuentes (`buildSearchIndex(…, extra)`): sumar un sistema es agregar otra lista de resultados o cambiar `search()` por un servicio externo sin tocar la página |
| Accesos visibles a sistemas externos | ✅ | `/servicios`, `/accesos`, barra de inicio |

## 5.5 Identidad y membresías (opcional)

| Requisito | Estado | Evidencia |
|---|---|---|
| SSO interno con panel de aplicaciones | 🟡 | Entra ID listo, `/mi-fedegan`; falta el registro en Azure |
| Registro y autenticación externa (correo, celular, social) | 🔶 | Correo sí; celular y redes no |
| Perfilamiento y panel de usuarios con exportación | 🔶 | Cuentas y estudiantes en `/admin/estudiantes`; exportación de inscritos y respuestas en CSV |

## 6. Requerimientos no funcionales

| Requisito | Estado | Evidencia |
|---|---|---|
| HTTPS, certificados gestionados, sesiones seguras | ✅ | Vercel (TLS automático), HSTS, sesiones firmadas de Auth.js |
| Hardening, permisos mínimos, respaldo y recuperación | ✅ | CSP, `X-Frame-Options`, RLS en todas las tablas, claves de API cifradas (AES-256-GCM), [`operacion.md`](operacion.md) (respaldos y prueba de restauración) |
| Datos personales (Ley 1581) | ✅ | `/privacidad`, banner de consentimiento, autorización explícita en el **boletín** (se guarda texto y fecha, `028-boletin.sql`) y en los formularios |
| Superficie de ataque reducida | ✅ | Páginas estáticas, escritura solo desde el servidor, `poweredByHeader: false`, `/admin` y `/api` fuera de `robots.txt` |
| Mobile-first, conectividad variable | ✅ | PWA con página sin conexión (`/offline`), imágenes AVIF/WebP, fuentes propias |
| CDN | ✅ | Vercel Edge Network; caché de imágenes de 30 días |
| Core Web Vitals (LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1) | ✅ | `rendimiento.yml` (Lighthouse semanal), `/api/vitals` con datos reales |
| Disponibilidad ≥ 99,5 % | 🟡 | `salud.yml` cada 30 min; el SLA lo define el contrato. Se recomienda un monitor externo por minuto |
| Accesibilidad: teclado, semántica, buenas prácticas | ✅ | «Saltar al contenido», foco visible, `prefers-reduced-motion`, un `h1` por página, `lang="es"`; Lighthouse exige ≥ 0,9 |
| Sitemap, robots, metaetiquetas, canonical, 301 | ✅ | `sitemap.xml`, `robots.txt`, canonical por página, **descripción propia por página** (incluidas las 305 migradas, publicaciones y eventos) y **Open Graph con el título y la dirección de cada página**, datos estructurados |
| GTM y GA4 con consentimiento | 🟡 | `NEXT_PUBLIC_GTM_ID`, carga solo tras aceptar cookies; falta crear el contenedor |
| Monitoreo, logging, alertas y dashboards | ✅ | `/api/salud`, logs de Vercel, alertas de GitHub, `/admin/estadisticas` y `/admin/actividad` |

## 7. Lineamientos de arquitectura

| Requisito | Estado | Evidencia |
|---|---|---|
| Arquitectura desacoplada o híbrida | ✅ | Next.js + Supabase como CMS ([`arquitectura.md`](arquitectura.md)) |
| Nube con automatización, despliegue continuo y observabilidad | ✅ | GitHub Actions + Vercel |
| Estático o pre-renderizado con servicios bajo demanda | ✅ | ISR con invalidación por etiqueta al editar; vista previa en `/vista-previa` |
| Componentes versionables | ✅ | Git; historial de versiones en [`sistema-de-diseno.md`](sistema-de-diseno.md) |
| Exportación de contenido y activos | ✅ | `npm run exportar` (y `-- --archivos`) |
| Compatibilidad con identidad y membresías futuras | ✅ | Roles y proveedores OIDC en `src/auth.ts` |

## 8. Entregables por fase

| Entregable | Estado | Evidencia |
|---|---|---|
| E1 Arquitectura compartida y sistema de diseño | ✅ | `/componentes`, `sistema-de-diseno.md`, `inventario-componentes.md` |
| E2 Navegación, estructura y páginas base | ✅ | Menú, pie, `/mapa-del-sitio`, páginas legales |
| E3 Home, secciones, listados, buscador, accesos | ✅ | Ver 4.1 |
| E4 Migración de contenido | 🟡 | Ver 5.3 |
| E5 Infraestructura y despliegue automatizado | ✅ | `.github/workflows/`, `vercel.json`, `operacion.md` |
| E6 Producción y lanzamiento | 🟡 | [`lanzamiento.md`](lanzamiento.md); depende del dominio y del DNS |
| E7 Capacitación y transferencia | ✅ | [`manual-editor.md`](manual-editor.md) (plan de capacitación), [`traspaso.md`](traspaso.md), [`estabilizacion.md`](estabilizacion.md) |

## Módulos opcionales

| Módulo | Estado | Qué hay y qué falta |
|---|---|---|
| A. SSO internos | 🟡 | Código listo; registrar la aplicación en Entra ID e informe de compatibilidad por aplicación |
| B. Registro de externos | 🔶 | Registro con correo; faltan celular, redes sociales y CIAM administrada |
| C. Accesibilidad WCAG 2.1 AA | 🔶 | Buenas prácticas aplicadas y medidas con Lighthouse; falta la auditoría formal AA y la guía editorial de accesibilidad |
| D. Analítica | 🟡 | GTM con consentimiento y evento `web_vitals`; falta el contenedor, GA4 y los eventos clave |
| E. SEO tooling | 🟡 | Artefactos técnicos completos; falta la herramienta de seguimiento (costo de FEDEGÁN) |
| F. Automatizaciones con IA | 🔶 | Claves de Claude y Gemini en `/admin/apis`, Studio de la Escuela Virtual y asistente GCD; faltan resúmenes y metadatos SEO automáticos en el editor |

## Elementos del anexo (flujo y mockup del home)

| Elemento | Estado | Evidencia |
|---|---|---|
| Buscador global en la barra | ✅ | Encabezado → `/buscador` |
| CTA «Iniciar sesión» | ✅ | Encabezado, menú de celular |
| Accesos rápidos (Trámites, Escuela Virtual, Contexto Ganadero, TVGAN, Mi FEDEGÁN) | ✅ | Plantilla institucional de la portada |
| Noticias, publicaciones y eventos en la portada | ✅ | Plantilla institucional |
| «Agregar a mi calendario» en eventos | ✅ | Descarga un `.ics` (`/eventos/<evento>/calendario`) desde la portada y el detalle del evento |
| Boletín en el pie | 🟡 | Guarda el correo con su autorización; lista y CSV en `/admin/boletin`. Requiere ejecutar `028-boletin.sql` |
| Enlaces legales del pie (privacidad, términos, mapa del sitio, transparencia) | ✅ | Pie de página |

## Pendientes que dependen de FEDEGÁN

1. Dominio definitivo y DNS (E6).
2. Registro de la aplicación en Entra ID (módulo A).
3. Contenedor de GTM / GA4 (módulo D).
4. Inventario de URLs del Drupal actual para completar las 301 (E4).
5. Ejecutar `docs/migraciones/028-boletin.sql` en Supabase.
6. Decidir qué módulos opcionales (B, C, E, F) se contratan.
