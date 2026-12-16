# Sistema de diseño — reglas de uso y gobierno

- **Tokens** en `src/app/globals.css` (colores `--fg-*`, tipografías `--font-display`/`--font-body`, radios y bordes de 1 px). No use colores sueltos: use variables.
- **Componentes base** `src/components/ui` (Button, Card, Badge, Input, PageHeader, WaveCard, PhotoCard…); **bloques** `src/components/blocks` componen páginas. Catálogo vivo en `/componentes` e inventario completo en [`inventario-componentes.md`](inventario-componentes.md) (se genera con `npm run inventario`).
- **Páginas interiores**: `PageHeader` + `Container`; título en español, una acción primaria por vista.
- **Responsive**: móvil primero; sin scroll horizontal; objetivos táctiles ≥ 40 px (regla `pointer: coarse` en el pie).
- **Accesibilidad**: contraste AA, foco visible, `aria-label` en botones de icono, respetar `prefers-reduced-motion`.
- **Versionado**: cambios al sistema van en un PR propio y se anotan aquí con fecha.

## Variantes de los componentes base

| Componente | Variantes | Cuándo usar cada una |
|---|---|---|
| `Button` | `variant`: `primary`, `secondary`, `ghost`, `lime` · `size`: `sm`, `md` · `href`, `external`, `download` | `primary` para la acción principal (una por vista); `secondary` para la alternativa; `ghost` en barras y listas; `lime` sobre fondos oscuros (pie, bandas). `external` abre otra pestaña (sitios de terceros); `download` descarga un archivo (p. ej. el `.ics` de un evento) |
| `Badge` | `tone`: `green`, `lime`, `teal`, `neutral`, `alert` | Tipo de contenido o estado. `alert` solo para avisos urgentes; `neutral` por defecto en listados |
| `Card` | `hover` (sí/no) · `accent` (color RGB) | `hover` cuando toda la tarjeta es un enlace; `accent` para distinguir categorías (tipos de evento, locales) con la paleta de `ACCENTS` |
| `PageHeader` | `variant`: `full`, `strip`, `band` | `full` en páginas de contenido; `band` en páginas de servicio con datos clave o acciones; `strip` cuando la página pinta su propio titular |
| `Input` | — | Siempre con `<label>` visible o `aria-label` |

## Gobierno

| Tema | Regla |
|---|---|
| Quién decide | Comunicaciones de FEDEGÁN–FNG aprueba lo visual (marca, colores, tipografías); la Subdirección de Tecnología aprueba lo técnico (nuevas dependencias, rendimiento, seguridad) |
| Cambiar contenido o composición | Lo hace el equipo editorial en `/admin` (constructor, árbol, editor de diseño). No requiere desarrollo ni aprobación técnica |
| Nuevo elemento del constructor | Se describe en `src/lib/cms/elementos.ts` y se dibuja en `src/components/legacy/ElementosExtra.tsx`; PR con captura en celular y escritorio |
| Nuevo componente o variante | Primero revisar el catálogo (`/componentes`): si algo existente sirve con una variante, se extiende en lugar de duplicar. Comentario de una línea al inicio del archivo (alimenta el inventario) y `npm run inventario` |
| Criterios de aceptación de un PR | Usa tokens (sin colores sueltos), funciona de 320 a 1920 px y en horizontal, se usa con teclado, pasa `npm run lint`, `npm test` y `npm run build` (CI) |
| Retiro | Un componente sin uso se borra en un PR propio y se regenera el inventario |
| Registro | Cada cambio al sistema se anota en la tabla de versiones de abajo |

## Demostración (TDR 5.2): tres cambios de layout sin desarrollo

Los tres se hacen desde el panel, con borrador y vista previa, sin tocar código ni contenido:

1. **Cambiar la composición de la portada** — `/admin/diseno` → *Plantilla*: la misma portada (mismas noticias, eventos, publicaciones y accesos) pasa entre seis composiciones: Bento, Editorial, Aurora, Brutalista, Campo y Marca FEDEGÁN. *Vista previa* la muestra antes de *Publicar*; *Deshacer* vuelve atrás.
2. **Reordenar, ocultar y ajustar las zonas** — `/admin/diseno` → zonas (*Encabezado*, *Recorrido*, *Noticias de portada*, *Tarjetas*, *Cuerpo*, *Pie de página*): ocultar una zona o cambiar su color, tipografía, tamaño y ancho máximo; reordenar las opciones del menú principal; elegir entre tres encabezados (Clásico, Compacta, Centrada) y tres pies (Completo, Sin contacto, Mínimo).
3. **Armar o reorganizar una página o landing** — `/admin/arbol` → *Crear y armar la página* (o el lápiz de una existente): arrancar de una de las diez plantillas y subir, bajar, duplicar o quitar elementos y partes automáticas; cambiar el lugar de la página entre sus hermanas en el árbol.

Además, `/componentes` → *Demostración: cambio de layout* muestra en vivo los mismos datos en vitrina, lista editorial y destacado.

| Versión | Fecha | Cambio |
|---|---|---|
| 1.0 | 2026-10-23 | Reglas iniciales documentadas |
| 1.1 | 2026-10-26 | Inventario de componentes generado automáticamente |
| 1.2 | 2026-12-16 | Variantes, gobierno y demostración de cambios de layout (TDR 5.2); `Button` con `download` |
