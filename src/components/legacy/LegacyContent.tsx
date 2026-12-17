import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, Download, ExternalLink } from "lucide-react";
import type { LegacyBlock } from "@/content/legacy";
import { Inline, linkClass } from "./Inline";
import { BLOQUES_RICOS, BloqueRico } from "./BloquesRicos";
import { UploadDocs } from "./UploadDocs";
import { EntryExplorer, type ExplorerEntry } from "./EntryExplorer";
import { DocList, tarjetasDeDocumentos } from "./DocList";
import { DocCard } from "./DocCard";
import { Diagrama } from "@/components/diagramas/Diagrama";
import { diagramaDeIncrustado } from "@/content/diagramas";
import { piezasDeParrafo, tarjetasDeTextos, tipoDeUrl } from "@/lib/cms/documentos-tarjetas";

// Celdas con varias líneas: los enlaces sueltos van como lista y el resto como párrafos.
function CellLines({ text }: { text: string }) {
  const lines = text.split("\n").filter(Boolean);
  if (lines.length <= 1) return <Inline text={text} />;
  return (
    <>
      {lines.map((ln, n) => {
        const onlyLink = /^\[[^\]]+\]\([^)]+\)$/.test(ln);
        return (
          <span key={n} className={onlyLink ? "block" : "mt-1 block"}>
            <Inline text={ln} />
          </span>
        );
      })}
    </>
  );
}

/** Si el párrafo es solo «[nombre](enlace a un documento)» (con o sin negrita), devuelve ese enlace sin la negrita. */
function soloDocumento(texto: string | undefined): string | null {
  const m = /^\s*(?:\*\*)?\s*(?:[-–•]\s+)?(\[[^\]\n]+\]\(https?:\/\/[^)\s]+\))(?:\*\*)?\s*$/.exec(texto ?? "");
  const url = m ? /\((https?:\/\/[^)\s]+)\)/.exec(m[1])?.[1] : undefined;
  return m && url && tipoDeUrl(url) ? m[1] : null;
}

/** «Tab_gestion_documental-2022.html» → «Tab gestion documental 2022». */
function nombreDeUrl(href: string): string {
  try {
    const f = decodeURIComponent(new URL(href).pathname.split("/").pop() ?? "").replace(/\.[a-z0-9]{2,5}$/i, "").replace(/[_-]+/g, " ").trim();
    return f || "Documento";
  } catch {
    return "Documento";
  }
}

type EmbedInfo = { kind: "video" | "link"; src: string; href: string; title: string; hint: string };

// Los marcos incrustados del portal actual: los videos se incrustan (sin cookies); el resto, como tarjeta con enlace.
function embedInfo(raw: string): EmbedInfo {
  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    return { kind: "link", src: raw, href: raw, title: "Contenido relacionado", hint: "Se abre en una pestaña nueva." };
  }
  const host = u.hostname.replace(/^www\./, "");
  if (host.endsWith("youtube.com") && u.pathname.startsWith("/embed/")) {
    const id = u.pathname.split("/")[2];
    const list = u.searchParams.get("list");
    const src = id && id !== "videoseries" ? `https://www.youtube-nocookie.com/embed/${id}` : `https://www.youtube-nocookie.com/embed/videoseries?list=${list ?? ""}`;
    const href = id && id !== "videoseries" ? `https://www.youtube.com/watch?v=${id}` : `https://www.youtube.com/playlist?list=${list ?? ""}`;
    return { kind: "video", src, href, title: "Video", hint: "Ver en YouTube" };
  }
  if (host === "docs.google.com" && u.searchParams.get("url")) {
    const file = u.searchParams.get("url")!;
    return { kind: "link", src: raw, href: file, title: "Documento", hint: decodeURIComponent(file.split("/").pop() ?? "Abrir documento") };
  }
  // El visor de Office envuelve el archivo en «src»: se usa el archivo real (si no, la tarjeta se llamaba «embed»).
  if (host === "view.officeapps.live.com" && u.searchParams.get("src")) {
    const file = u.searchParams.get("src")!;
    return { kind: "link", src: raw, href: file, title: "Documento", hint: decodeURIComponent(file.split("/").pop() ?? "Abrir documento") };
  }
  if (host.includes("slideshare")) return { kind: "link", src: raw, href: raw, title: "Presentación", hint: "Se abre en SlideShare." };
  if (host.includes("heyzine")) return { kind: "link", src: raw, href: raw, title: "Publicación interactiva", hint: "Se abre en una pestaña nueva." };
  if (host.endsWith("tableau.com")) return { kind: "link", src: raw, href: raw, title: "Tablero interactivo", hint: "Indicadores de seguimiento · se abre en Tableau Public." };
  if (host.startsWith("estadisticas.fedegan")) return { kind: "link", src: raw, href: raw, title: "Tablero interactivo", hint: "Se abre en el sitio de estadísticas de FEDEGÁN." };
  return { kind: "link", src: raw, href: raw, title: "Documento", hint: "Se abre en una pestaña nueva." };
}

// Párrafo que es únicamente un enlace (a veces en negrita) y enlaces dentro de un párrafo.
const SOLO_ENLACE = /^\s*(?:\*\*)?\[([^\]]+)\]\((\/[^)\s]*|https?:\/\/[^)\s]+)\)(?:\*\*)?\s*$/;
const ENLACE_G = /\[([^\]]*)\]\((https?:\/\/[^)\s]+|\/[^)\s]*)\)/g;
const ARCHIVO = /\.(pdf|docx?|xlsx?|pptx?|zip|rar)(?:\?|$)/i;

const isLabel = (b: LegacyBlock | undefined) => b?.t === "p" && /:$/.test(b.text ?? "") && (b.text ?? "").length <= 26;


type Entry = { title: string; meta: [string, string][]; desc: string[] };

const LINK_ONLY = /^\[([^\]]+)\]\((https?:\/\/[^)\s]+|\/[^)\s]*)\)$/;
const MORE = /\[más›\]\([^)]*\)|más›/gi;
const CODE = /^([A-Z]{1,5}[-–]\d{2,4}[-–]\d{4})\s*[:\-–]\s*(.+)$/;

// Agrupa «título enlazado + datos + descripción» (publicaciones, cartas, comunicados) para pintarlos como lista.
function takeEntries(blocks: LegacyBlock[], from: number): { entries: Entry[]; next: number } | null {
  const entries: Entry[] = [];
  let i = from;
  while (i < blocks.length && blocks[i].t === "h3" && LINK_ONLY.test((blocks[i].text ?? "").trim())) {
    const e: Entry = { title: (blocks[i].text ?? "").trim(), meta: [], desc: [] };
    i++;
    while (i < blocks.length && blocks[i].t === "p") {
      const t = (blocks[i].text ?? "").trim();
      const nx = blocks[i + 1];
      if (isLabel(blocks[i]) && nx?.t === "p" && !isLabel(nx)) {
        e.meta.push([t.replace(/:$/, ""), (nx.text ?? "").trim()]);
        i += 2;
        continue;
      }
      const clean = t.replace(MORE, "").trim();
      if (clean) e.desc.push(clean);
      i++;
    }
    entries.push(e);
  }
  return entries.length >= 2 ? { entries, next: i } : null;
}

const plain = (s: string) => s.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/\*\*/g, "").replace(/\s+/g, " ").trim();

function toExplorer(entries: Entry[]): ExplorerEntry[] {
  return entries.map((e) => {
    const m = LINK_ONLY.exec(e.title)!;
    const parsed = CODE.exec(m[1].trim());
    return {
      title: parsed ? parsed[2] : m[1].trim(),
      code: parsed?.[1],
      href: m[2],
      desc: plain(e.desc.join(" ")),
      meta: e.meta.map(([k, v]) => [k, plain(v)] as [string, string]),
    };
  });
}

// Pinta el texto copiado (títulos, párrafos, listas, tablas y tableros) con el estilo del portal.
// `libre`: páginas armadas en el constructor. Cada elemento se pinta tal cual, sin las reglas que reagrupan el texto copiado
// del portal actual (primer párrafo destacado, fichas por subtítulo, listas de publicaciones), para que la página se vea
// igual que en el editor. `preview`: vista previa dentro del editor (sin anclas ni movimiento).
export function LegacyContent({ blocks, lead: allowLead = true, preview = false, libre = false, offset = 0 }: { blocks: LegacyBlock[]; lead?: boolean; preview?: boolean; libre?: boolean; offset?: number }) {
  const nodes: ReactNode[] = [];
  let leadDone = !allowLead || libre;
  // Páginas con varios apartados de tercer nivel (programas, servicios…): cada apartado va en su propia ficha.
  const grouped3 = allowLead && !libre && blocks.filter((x) => x.t === "h3").length >= 3;
  for (let i = 0; i < blocks.length; i++) {
    let b = blocks[i];
    const key = `b${i}`;

    if (BLOQUES_RICOS.has(b.t)) {
      nodes.push(<BloqueRico key={key} b={b} preview={preview} />);
      continue;
    }

    if (b.t === "h3" && !libre) {
      const grouped = takeEntries(blocks, i);
      if (grouped) {
        nodes.push(<EntryExplorer key={key} entries={toExplorer(grouped.entries)} />);
        i = grouped.next - 1;
        continue;
      }
    }

    if (b.t === "h3" && grouped3) {
      let j = i + 1;
      while (j < blocks.length && !/^h[1-6]$/.test(blocks[j].t)) j++;
      nodes.push(
        <section key={key} className="ed-item">
          <h3 id={preview ? undefined : `s${offset + i}`} className="font-[var(--font-display)] text-xl font-bold leading-snug text-[var(--text)]">
            <Inline text={b.text ?? ""} />
          </h3>
          <LegacyContent blocks={blocks.slice(i + 1, j)} lead={false} libre={libre} />
        </section>,
      );
      i = j - 1;
      continue;
    }

    if (b.t === "li") {
      const items: LegacyBlock[] = [];
      while (i < blocks.length && blocks[i].t === "li") items.push(blocks[i++]);
      i--;
      const docs = tarjetasDeDocumentos(items);
      if (docs) {
        nodes.push(<DocList key={key} tarjetas={docs} />);
        continue;
      }
      nodes.push(
        <ul key={key} className="my-5 flex max-w-4xl flex-col gap-2.5 pl-1">
          {items.map((it, n) => (
            <li key={n} className="read relative pl-6 text-[1.05rem] leading-relaxed text-[var(--text-muted)] before:absolute before:left-1 before:top-[0.7em] before:h-1.5 before:w-1.5 before:rounded-full before:bg-[var(--fg-lime-500)]">
              <Inline text={it.text ?? ""} />
            </li>
          ))}
        </ul>,
      );
      continue;
    }

    // Tabla cuyas celdas solo traen enlaces «> Ver más» (las fotos del sitio viejo se perdieron): tarjetas con el nombre de cada página.
    if (b.t === "table" && !libre) {
      const celdas = (b.rows ?? []).flat().filter((c) => c && c.trim());
      const destinos = celdas.map((c) => /\[\s*>?\s*Ver m[aá]s\s*\]\((\/[^)\s]+)\)/i.exec(c)?.[1]).filter((h): h is string => Boolean(h));
      if (celdas.length > 0 && destinos.length === celdas.length) {
        const nombre = (h: string) => {
          const t = decodeURIComponent(h.split("/").filter(Boolean).pop() ?? "").replace(/-/g, " ");
          const menores = new Set(["de", "del", "la", "las", "el", "los", "y", "en"]);
          return t.split(" ").map((w, n) => (n > 0 && menores.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1))).join(" ");
        };
        nodes.push(
          <ul key={key} className="mb-grid">
            {destinos.map((h, n) => (
              <li key={h}>
                <Link href={h} className="mb-card" style={{ ["--n" as string]: n % 4 }}>
                  <span className="mb-ico" aria-hidden>{nombre(h).replace(/^C[aá]mara Gremial (de la |del |de )?/i, "").charAt(0)}</span>
                  <span className="mb-name">{nombre(h)}</span>
                  <span className="mb-go">Ver más <ArrowRight size={15} aria-hidden /></span>
                </Link>
              </li>
            ))}
          </ul>,
        );
        continue;
      }
    }

    if (b.t === "table") {
      const rows = b.rows ?? [];
      // Celdas largas o con varias líneas: son tarjetas (programas, enlaces); se apilan en pantallas angostas.
      const cards = rows.some((r) => r.some((c) => c.includes("\n") || c.length > 90));
      nodes.push(
        cards ? (
          <ul key={key} className="my-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {rows.flat().filter(Boolean).map((c, n) => (
              <li key={n} className="mx-card mx-lift flex flex-col gap-1.5 !p-5 leading-relaxed text-[var(--text-muted)]">
                <CellLines text={c} />
              </li>
            ))}
          </ul>
        ) : (
          <div key={key} className="my-6 overflow-x-auto rounded-[var(--radius-md)] border border-[var(--border-strong)]">
            <table className="w-full border-collapse text-left text-sm">
              <tbody>
                {rows.map((r, n) => (
                  <tr key={n} className="border-b border-[var(--border)] last:border-0 odd:bg-[var(--surface-2)]">
                    {r.map((c, m) => (
                      <td key={m} className="p-3 align-top leading-relaxed text-[var(--text-muted)]">
                        <CellLines text={c} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ),
      );
      continue;
    }

    if (b.t === "upload") {
      nodes.push(<UploadDocs key={key} label={b.text ?? "Cargar documentos"} preview={preview} />);
      continue;
    }

    if (b.t === "embed" && diagramaDeIncrustado(b.text ?? "")) {
      nodes.push(<Diagrama key={key} id={diagramaDeIncrustado(b.text ?? "")!} />);
      continue;
    }

    if (b.t === "embed") {
      const e = embedInfo(b.text ?? "");
      nodes.push(
        e.kind === "video" ? (
          <div key={key} className="my-6 max-w-[40rem]">
            <div className="aspect-video overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-black">
              <iframe
                src={e.src}
                title="Video de FEDEGÁN"
                loading="lazy"
                allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
                className="h-full w-full"
              />
            </div>
            <a href={e.href} target="_blank" rel="noopener noreferrer" className={`${linkClass} mt-2 inline-block text-sm`}>
              {e.hint}
            </a>
          </div>
        ) : e.title === "Documento" || e.title === "Tablero interactivo" ? (
          // Un documento o tablero suelto se ve como el resto de los documentos: tarjeta con «Vista previa» y botón.
          <ul key={key} className="doc-grid" role="list">
            <DocCard
              titulo={nombreDeUrl(e.href)}
              docs={[{ url: e.href, etiqueta: "", clave: tipoDeUrl(e.href)?.clave ?? "web", sigla: tipoDeUrl(e.href)?.sigla ?? "WEB", nombre: tipoDeUrl(e.href)?.nombre ?? "Página web" }]}
            />
          </ul>
        ) : (
          <a
            key={key}
            href={e.href}
            target="_blank"
            rel="noopener noreferrer"
            className="group my-5 flex items-center justify-between gap-4 rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface-2)] p-4 transition-colors hover:border-[var(--fg-lime-500)] sm:p-5"
          >
            <span className="min-w-0">
              <span className="block font-[var(--font-display)] text-lg font-bold text-[var(--text)]">{e.title}</span>
              <span className="mt-0.5 block truncate text-sm text-[var(--text-muted)]">{e.hint}</span>
            </span>
            <ExternalLink size={20} className="shrink-0 text-[var(--fg-lime-400)] transition-transform group-hover:translate-x-0.5" />
          </a>
        ),
      );
      continue;
    }

    if (/^h[2-6]$/.test(b.t)) {
      const big = b.t === "h2";
      const Tag = (big ? "h2" : "h3") as "h2" | "h3";
      nodes.push(
        <Tag
          key={key}
          id={preview ? undefined : `s${offset + i}`}
          className={
            big
              ? "mb-3 mt-10 font-[var(--font-display)] text-2xl font-bold leading-snug text-[var(--text)] first:mt-0 sm:text-[1.7rem]"
              : "mb-2 mt-8 font-[var(--font-display)] text-xl font-bold leading-snug text-[var(--text)] first:mt-0"
          }
        >
          <Inline text={b.text ?? ""} />
        </Tag>,
      );
      continue;
    }

    // etiqueta + valor ("Autor:" / "José …") en una sola línea
    if (!libre && isLabel(b) && blocks[i + 1]?.t === "p" && !isLabel(blocks[i + 1])) {
      nodes.push(
        <p key={key} className="my-1.5 max-w-4xl leading-relaxed text-[var(--text-muted)]">
          <span className="mr-2 text-[0.72rem] font-bold uppercase tracking-[0.14em] text-[var(--text-faint)]">{b.text}</span>
          <Inline text={blocks[i + 1].text ?? ""} />
        </p>,
      );
      i++;
      continue;
    }

    // Párrafos seguidos que son solo un enlace a un documento (a veces en negrita): una tarjeta por documento.
    if (b.t === "p" && soloDocumento(b.text)) {
      const textos: string[] = [];
      let j = i;
      while (j < blocks.length && blocks[j].t === "p" && soloDocumento(blocks[j].text)) textos.push(soloDocumento(blocks[j++].text)!);
      const docs = tarjetasDeTextos(textos);
      if (docs) {
        nodes.push(<DocList key={key} tarjetas={docs} />);
        i = j - 1;
        continue;
      }
    }

    // Párrafo con títulos y enlaces a documentos (índice de una revista…): títulos de grupo y tarjetas con vista previa.
    const piezas = b.t === "p" ? piezasDeParrafo(b.text ?? "") : null;
    if (piezas) {
      nodes.push(
        <div key={key} className="doc-indice">
          {piezas.map((pz, n) =>
            pz.t === "docs" ? (
              <DocList key={n} tarjetas={pz.tarjetas} />
            ) : pz.nivel === 1 ? (
              <h3 key={n} className="doc-grupo">{pz.texto}</h3>
            ) : (
              <h4 key={n} className="doc-subgrupo">{pz.texto}</h4>
            ),
          )}
        </div>,
      );
      continue;
    }

    // Párrafo corto que termina en «:» justo antes de una lista de enlaces: rótulo del grupo.
    if (b.t === "p" && !libre && /:\s*$/.test(b.text ?? "") && (b.text ?? "").length < 160 && SOLO_ENLACE.test(blocks[i + 1]?.text ?? "") && blocks[i + 1]?.t === "p") {
      nodes.push(
        <p key={key} className="lk-intro">
          <Inline text={(b.text ?? "").replace(/:\s*$/, "")} />
        </p>,
      );
      continue;
    }

    // Párrafos seguidos que son solo un enlace a otra página (capítulos, apartados…): tarjetas numeradas en cuadrícula.
    if (b.t === "p" && !libre && SOLO_ENLACE.test(b.text ?? "")) {
      const enlaces: { label: string; href: string }[] = [];
      let j = i;
      while (j < blocks.length && blocks[j].t === "p") {
        const m = SOLO_ENLACE.exec(blocks[j].text ?? "");
        if (!m) break;
        enlaces.push({ label: m[1].replace(/\*\*/g, ""), href: m[2] });
        j++;
      }
      nodes.push(
        <ol key={key} className={`lk-grid ${enlaces.length === 1 ? "is-one" : ""}`}>
          {enlaces.map((e, n) => {
            const interno = e.href.startsWith("/");
            const dentro = (
              <>
                <span className="lk-no" aria-hidden>{String(n + 1).padStart(2, "0")}</span>
                <span className="lk-name">{e.label}</span>
                <span className="lk-go" aria-hidden>{interno ? <ArrowRight size={16} /> : <ExternalLink size={15} />}</span>
              </>
            );
            return (
              <li key={`${e.href}-${n}`}>
                {interno ? (
                  <Link href={e.href} className="lk-card">{dentro}</Link>
                ) : (
                  <a href={e.href} target="_blank" rel="noopener noreferrer" className="lk-card">{dentro}</a>
                )}
              </li>
            );
          })}
        </ol>,
      );
      i = j - 1;
      continue;
    }

    // Párrafo corto con un único enlace a un archivo («puede descargar el PDF en este enlace»): aviso de descarga con botón.
    const arch = b.t === "p" && !libre ? [...(b.text ?? "").matchAll(ENLACE_G)] : [];
    if (arch.length === 1 && ARCHIVO.test(arch[0][2]) && plain(b.text ?? "").length < 220) {
      const ext = (ARCHIVO.exec(arch[0][2])?.[1] ?? "archivo").toUpperCase();
      const frase = (b.text ?? "").replace(arch[0][0], arch[0][1]).replace(/\*\*/g, "");
      nodes.push(
        <div key={key} className="dl-call">
          <span className="dl-ico" aria-hidden><Download size={22} /></span>
          <p className="dl-txt">{frase}</p>
          <a href={arch[0][2]} target="_blank" rel="noopener noreferrer" className="dl-btn">Descargar {ext}</a>
        </div>,
      );
      continue;
    }

    // Párrafo que empieza con un año («1963. El 13 de diciembre…» o «**1963**. …»): hito de la línea de tiempo.
    // Párrafo vacío o solo con asteriscos (restos del sitio viejo): se omite.
    if (b.t === "p" && /^[\s*]*$/.test(b.text ?? "")) continue;

    // Párrafo que es solo un texto en negrita corto («**Antecedentes**»): es un subtítulo.
    const tituloNegrita = b.t === "p" && !libre ? /^\s*\*\*([^*\n]{2,70}?)\*\*\s*:?\s*$/.exec(b.text ?? "") : null;
    if (tituloNegrita) {
      nodes.push(
        <h2 key={key} id={preview ? undefined : `s${offset + i}`} className="mb-3 mt-10 font-[var(--font-display)] text-2xl font-bold leading-snug text-[var(--text)] first:mt-0 sm:text-[1.7rem]">
          {tituloNegrita[1]}
        </h2>,
      );
      continue;
    }

    // Párrafo con renglones que empiezan con viñeta («• …»): lista con marcas.
    const renglones = b.t === "p" && !libre ? (b.text ?? "").split("\n").map((x) => x.trim()).filter(Boolean) : [];
    if (renglones.length >= 2 && renglones.every((x) => /^[•·▪●\-–]\s+/.test(x))) {
      nodes.push(
        <ul key={key} className="ck-list">
          {renglones.map((x, n) => (
            <li key={n}><Inline text={x.replace(/^[•·▪●\-–]\s+/, "")} /></li>
          ))}
        </ul>,
      );
      continue;
    }

    // Los textos migrados traen cortes de renglón del original («ani- males», «moder- nización»): se unen.
    if (b.t === "p" && b.text && !libre) b = { ...b, text: b.text.replace(/([a-záéíóúñ])- ([a-záéíóúñ])/g, "$1$2") };
    const anio = b.t === "p" ? /^\s*(?:\*\*)?((?:19|20)\d{2})(?:\*\*)?\s*[.:–-]\s+([\s\S]+)$/.exec(b.text ?? "") : null;
    if (anio && !libre) {
      nodes.push(
        <div key={key} className="tl-item">
          <span className="tl-year">{anio[1]}</span>
          <p className="tl-txt read">
            <Inline text={anio[2]} />
          </p>
        </div>,
      );
      continue;
    }

    const lead = !leadDone && b.t === "p" && plain(b.text ?? "").length > 60;
    if (lead) leadDone = true;
    nodes.push(
      <p key={key} className={lead ? "ix-lead read my-4 max-w-4xl" : "read my-4 max-w-4xl text-[1.08rem] leading-[1.7] text-[var(--text-muted)]"}>
        <Inline text={b.text ?? ""} />
      </p>,
    );
  }
  return <div className="min-w-0">{nodes}</div>;
}
