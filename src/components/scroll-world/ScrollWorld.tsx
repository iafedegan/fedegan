"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronUp } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { warp } from "./timing";
import { PortadaTactil } from "./PortadaTactil";
import type { AdConfig } from "@/lib/design/regions";
import { HeroCarousel } from "@/components/home/HeroCarousel";
import { instantaneaUso, ordenarPorUso, parseUso, registrarUso, suscribirUso } from "@/lib/uso";

export interface JourneySub {
  label: string;
  href: string;
  external?: boolean;
}

export interface JourneyScene {
  id: string;
  nombre: string;
  rubro: string;
  descripcion: string;
  tags: string[];
  href: string;
  external?: boolean;
  /** Destacado bajo la descripción (p. ej. la noticia del día). */
  extra?: { etiqueta: string; texto: string; href?: string };
  /** Opciones de segundo nivel que se despliegan al elegir la escena. */
  subs?: JourneySub[];
  /** Triple RGB "r,g,b" del local. */
  accent: string;
  image: string;
  pos: string;
  alt: string;
}

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const two = (n: number) => String(n).padStart(2, "0");

// El recorrido con scroll solo corre en escritorio; celular y tableta usan la portada táctil.
const ESCRITORIO = "(min-width: 1024px)";
const suscribirAncho = (cb: () => void) => {
  const mq = window.matchMedia(ESCRITORIO);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const esEscritorio = () => window.matchMedia(ESCRITORIO).matches;

function SubLink({ sub }: { sub: JourneySub }) {
  return sub.external ? (
    <a href={sub.href} target="_blank" rel="noopener noreferrer" className="sw-sub">
      {sub.label}
    </a>
  ) : (
    <Link href={sub.href} className="sw-sub">
      {sub.label}
    </Link>
  );
}

function EnterLink({ scene, className }: { scene: JourneyScene; className?: string }) {
  const content = (
    <>
      Entrar <ArrowRight size={15} aria-hidden />
    </>
  );
  return scene.external ? (
    <a href={scene.href} target="_blank" rel="noreferrer" className={className}>
      {content}
    </a>
  ) : (
    <Link href={scene.href} className={className}>
      {content}
    </Link>
  );
}

// Recorrido a pantalla completa por los locales del portal: el scroll conduce una cámara que
// avanza de foto en foto (cada una real, de finca), con un empuje continuo entre escenas.
export function ScrollWorld({ scenes: base, banners = [], ordenPorUso = true }: { scenes: JourneyScene[]; banners?: AdConfig[]; /** Con permiso de la persona, sube las secciones que más visita. El panel (Barra de inicio) lo puede apagar. */ ordenPorUso?: boolean }) {
  // Con permiso de la persona, las secciones que más visita pasan primero en el recorrido y en la lista.
  const usoTxt = useSyncExternalStore(suscribirUso, instantaneaUso, () => "");
  // «Inicio» queda siempre de primero; el resto se reordena por uso.
  const scenes = useMemo(() => {
    const ord = ordenPorUso ? ordenarPorUso(base, parseUso(usoTxt)) : base;
    const fijas = ["inicio", "pagos"];
    return [...fijas.flatMap((id) => ord.filter((s) => s.id === id)), ...ord.filter((s) => !fijas.includes(s.id))];
  }, [base, usoTxt, ordenPorUso]);
  const K = scenes.length - 1;
  // Orden de la lista lateral: «Zona de pagos» arriba de «Inicio», ambas fijas (no se reordenan por uso). El recorrido, en cambio,
  // sigue empezando por «Inicio»: solo cambia cómo se muestran en la lista (cada botón conserva el número de su escena).
  const ordenLista = useMemo(() => {
    const peso = (i: number) => (scenes[i].id === "pagos" ? -2 : scenes[i].id === "inicio" ? -1 : i);
    return scenes.map((_, i) => i).sort((x, y) => peso(x) - peso(y));
  }, [scenes]);
  const desk = useSyncExternalStore(suscribirAncho, esEscritorio, () => true);
  const hayBanner = banners.some((b) => b.on !== false && b.image);
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const layerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const dotRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const chipRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const barRef = useRef<HTMLSpanElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const router = useRouter();
  // Escena cuyas opciones están desplegadas; «pending» evita cerrarla mientras el scroll llega a ella.
  const [open, setOpen] = useState<number | null>(null);
  const [current, setCurrent] = useState(0);
  // La indicación de deslizar se va en cuanto la persona empieza a desplazarse.
  const [desliza, setDesliza] = useState(false);
  useEffect(() => {
    // Se arma tras un instante para ignorar el desplazamiento de carga o de restauración de la página.
    if (!desk) return;
    let ini = window.scrollY;
    let armado = false;
    const t = window.setTimeout(() => { ini = window.scrollY; armado = true; }, 800);
    const listo = () => { if (armado && Math.abs(window.scrollY - ini) > 24) setDesliza(true); };
    window.addEventListener("scroll", listo, { passive: true });
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("scroll", listo);
    };
  }, [desk]);
  // Escritorio: la tarjeta aparece mientras se apunta a una sección de la lista…
  const [hover, setHover] = useState<number | null>(null);
  const hoverTimer = useRef<number | undefined>(undefined);
  const verCard = useCallback((i: number) => {
    window.clearTimeout(hoverTimer.current);
    setHover(i);
  }, []);
  const ocultarCard = useCallback(() => {
    window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => setHover(null), 250);
  }, []);
  // …y, al desplazarse, cada sección se anuncia con un aviso pequeño (sin botón) que se retira solo.
  const [aviso, setAviso] = useState(false);
  const avisoTimer = useRef<number | undefined>(undefined);
  const avisoArmado = useRef(false);
  useEffect(() => {
    if (!desk) return;
    // Se arma tras un instante para no anunciar la escena de carga o de restauración de la página.
    const t = window.setTimeout(() => { avisoArmado.current = true; }, 900);
    return () => {
      window.clearTimeout(t);
      window.clearTimeout(avisoTimer.current);
      avisoArmado.current = false;
    };
  }, [desk]);
  const anunciar = useCallback(() => {
    if (!avisoArmado.current) return;
    setAviso(true);
    window.clearTimeout(avisoTimer.current);
    avisoTimer.current = window.setTimeout(() => setAviso(false), 3200);
  }, []);
  const shown = hover ?? current;
  const sc = scenes[shown];
  const openRef = useRef<number | null>(null);
  const pending = useRef<number | null>(null);

  useEffect(() => {
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!desk || !track || !stage || K < 1) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let target = 0;
    let current = -1;
    let raf = 0;
    let last = 0;
    let activeIdx = -1;

    const header = document.querySelector("header");
    // En celular la cabecera «FEDEGÁN FNG» también queda fija: la escena se ancla debajo de ella y de la barra.
    const mh = document.querySelector<HTMLElement>(".mh");
    const setTop = () => {
      const fija = mh && getComputedStyle(mh).position === "sticky" ? mh.getBoundingClientRect().height : 0;
      // Barra lateral fija (plantilla Aurora): no resta altura a la escena. Los márgenes de una barra flotante sí cuentan.
      const hs = header ? getComputedStyle(header) : null;
      const lateral = hs?.position === "fixed";
      const margen = hs ? parseFloat(hs.marginTop) + parseFloat(hs.marginBottom) : 0;
      track.style.setProperty("--sw-top", `${lateral ? 0 : fija + (header ? header.getBoundingClientRect().height + margen : 72)}px`);
    };
    setTop();

    const paint = (pv: number) => {
      const s = warp(pv, K) * K;

      layerRefs.current.forEach((el, i) => {
        if (!el) return;
        const u = s - i;
        const hidden = u < -0.85 || u > 1.15;
        el.style.visibility = hidden ? "hidden" : "visible";
        if (hidden) return;
        const cu = clamp(u, -1, 1);
        const dir = i % 2 ? 1 : -1;
        el.style.opacity = String(i === 0 ? 1 : smooth(-0.68, -0.32, u));
        el.style.transform = `translate3d(${(-dir * cu * 1.4).toFixed(3)}%, ${(-cu * 0.9).toFixed(3)}%, 0) scale(${(1 + 0.1 * u).toFixed(4)})`;
        // Sin desenfoque por cuadro: un filtro sobre fotos de pantalla completa traba el scroll.
      });

      if (barRef.current) barRef.current.style.transform = `scaleX(${pv.toFixed(4)})`;
      const idx = clamp(Math.round(s), 0, K);
      if (idx !== activeIdx) {
        activeIdx = idx;
        setCurrent(idx);
        anunciar();
        if (pending.current !== null) {
          if (pending.current === idx) pending.current = null;
        } else if (openRef.current !== null && openRef.current !== idx) {
          openRef.current = null;
          setOpen(null);
        }
        stage.style.setProperty("--acc", scenes[idx].accent);
        if (counterRef.current) counterRef.current.textContent = `${two(idx + 1)} / ${two(K + 1)}`;
        dotRefs.current.forEach((d, j) => d?.classList.toggle("is-active", j === idx));
        chipRefs.current.forEach((d, j) => d?.classList.toggle("is-active", j === idx));
        const chip = chipRefs.current[idx];
        const strip = chip?.parentElement;
        if (chip && strip) strip.scrollTo({ left: chip.offsetLeft - (strip.clientWidth - chip.offsetWidth) / 2, behavior: "smooth" });
      }
    };

    const readProgress = () => {
      const run = track.offsetHeight - stage.offsetHeight;
      return run > 0 ? clamp(-track.getBoundingClientRect().top / run) : 0;
    };

    const tick = (now: number) => {
      raf = 0;
      const dt = Math.min(0.1, (now - (last || now)) / 1000);
      last = now;
      current += (target - current) * (1 - Math.exp(-dt * 6));
      if (Math.abs(target - current) < 0.0002) current = target;
      paint(current);
      if (current !== target) raf = requestAnimationFrame(tick);
      else last = 0;
    };

    const onScroll = () => {
      target = readProgress();
      if (current < 0) current = target;
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const ro = new ResizeObserver(() => {
      setTop();
      onScroll();
    });
    ro.observe(stage);
    if (header) ro.observe(header);
    if (mh) ro.observe(mh);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [K, scenes, desk, anunciar]);

  // Mientras la escena aún no está anclada, su parte baja queda fuera de la pantalla: la lista y la card se suben
  // esa cantidad para que siempre se vean completas.
  useEffect(() => {
    const stage = stageRef.current;
    if (!desk || !stage) return;
    const medir = () => stage.style.setProperty("--sw-cut", `${Math.max(0, Math.round(stage.getBoundingClientRect().bottom - window.innerHeight))}px`);
    medir();
    window.addEventListener("scroll", medir, { passive: true });
    window.addEventListener("resize", medir);
    window.addEventListener("load", medir);
    // Anuncios, ticker o cabecera que cargan después mueven la escena sin que haya scroll: se vuelve a medir.
    const ro = new ResizeObserver(medir);
    ro.observe(document.body);
    ro.observe(stage);
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", medir);
      window.removeEventListener("resize", medir);
      window.removeEventListener("load", medir);
    };
  }, [desk]);

  const goTo = useCallback(
    (i: number) => {
      const track = trackRef.current;
      const stage = stageRef.current;
      if (!track || !stage) return;
      const run = track.offsetHeight - stage.offsetHeight;
      const top = track.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: top + (i / K) * run, behavior: "smooth" });
    },
    [K],
  );

  const navigate = useCallback(
    (s: JourneyScene | JourneySub) => {
      if ("id" in s) registrarUso(s.id);
      if (s.external) window.open(s.href, "_blank", "noopener,noreferrer");
      else router.push(s.href);
    },
    [router],
  );

  // Primer toque: lleva la cámara a la escena y despliega sus opciones. Segundo toque sobre la misma: abre la sección.
  const pick = useCallback(
    (i: number) => {
      // Un solo clic: las secciones sin submenú abren su página directo (Inicio solo lleva la cámara a la primera escena).
      if (!scenes[i].subs?.length) {
        if (scenes[i].id === "inicio") goTo(0);
        else navigate(scenes[i]);
        return;
      }
      if (openRef.current === i) {
        // Zona de pagos solo despliega sus opciones: un segundo clic cierra el menú en vez de abrir la página.
        if (scenes[i].id === "pagos") {
          openRef.current = null;
          setOpen(null);
        } else navigate(scenes[i]);
        return;
      }
      pending.current = i;
      window.setTimeout(() => {
        if (pending.current === i) pending.current = null;
      }, 1800);
      openRef.current = i;
      setOpen(i);
      goTo(i);
    },
    [goTo, navigate, scenes],
  );

  return (
    <>
    {/* Celular y tableta: portada táctil. Va fuera de .sw para heredar los colores del tema, no los de la escena oscura. */}
    <PortadaTactil scenes={scenes} banners={banners} />
    <section className="sw" data-region="hero" aria-label="Recorrido por los locales del portal">
      <div ref={trackRef} className="sw-track" style={{ "--sw-k": K } as React.CSSProperties}>
        <div ref={stageRef} className="sw-stage" style={{ "--acc": scenes[0].accent } as React.CSSProperties}>
          {scenes.map((s, i) => (
            <div
              key={s.id}
              ref={(el) => {
                layerRefs.current[i] = el;
              }}
              className="sw-layer"
              style={i === 0 ? undefined : { visibility: "hidden", opacity: 0 }}
            >
              {/* Solo se piden la escena actual y las dos siguientes (antes bajaban las 14 fotos al abrir la portada). */}
              {i <= current + 2 && <Image
                src={s.image}
                alt={s.alt}
                fill
                sizes="100vw"
                priority={i === 0}
                unoptimized={s.image.startsWith("http")}
                style={{ objectFit: "cover", objectPosition: s.pos, ...(s.id === "inicio" ? { transform: "translateY(-10%) scale(1.22)" } : {}) }}
              />}
            </div>
          ))}
          {/* Escritorio: el carrusel de portada (Admin → Diseño → Publicidad) es la primera escena. Se ve mientras «Inicio» es la escena actual. */}
          {hayBanner && (
            <div className="sw-banner" data-on={current === 0 ? "si" : "no"} inert={current !== 0}>
              <HeroCarousel initial={banners} fallback={null} />
            </div>
          )}
          <div className="sw-shade" aria-hidden />
          <span ref={barRef} className="sw-bar" aria-hidden />
          {!desliza && <p className="sw-swipe" aria-hidden><ChevronUp size={22} />Deslice hacia arriba</p>}


          <nav className="sw-chips" aria-label="Locales del recorrido">
            {scenes.map((s, i) => (
              <button
                key={s.id}
                ref={(el) => {
                  chipRefs.current[i] = el;
                }}
                type="button"
                onClick={() => pick(i)}
                className={`sw-chip${i === 0 ? " is-active" : ""}`}
                aria-expanded={open === i}
              >
                {s.nombre}
              </button>
            ))}
          </nav>

          {open !== null && scenes[open].subs && scenes[open].subs.length > 0 && (
            <div className="sw-msubs" style={{ "--acc": scenes[open].accent } as React.CSSProperties}>
              <ul>
                {scenes[open].subs!.map((sub) => (
                  <li key={sub.href + sub.label}>
                    <SubLink sub={sub} />
                  </li>
                ))}
              </ul>
            </div>
          )}


          {/* En «Inicio» con carrusel no hay tarjeta: el texto y los botones son los de la diapositiva. «Zona de pagos» tampoco lleva tarjeta: sus opciones salen del botón del índice. */}
          <div className={`sw-center${hover === null ? (aviso ? " is-aviso" : " is-idle") : ""}`} hidden={(hayBanner && shown === 0) || sc.id === "pagos"} onMouseEnter={() => verCard(shown)} onMouseLeave={ocultarCard}>
            <div
              className="sw-panel"
              style={{ "--acc": sc.accent } as React.CSSProperties}
              onClick={() => { if (window.matchMedia("(max-width: 767px)").matches) navigate(sc); }}
            >
              <p className="sw-p-kicker" key={`k-${sc.id}`}>
                <span>{two(shown + 1)} / {two(K + 1)}</span>
                {sc.rubro}
              </p>
              <h2 className="sw-p-title" key={`t-${sc.id}`}>{sc.nombre}</h2>
              <p className="sw-cta-desc" key={sc.id}>{sc.descripcion}</p>
              {sc.extra && (() => {
                const x = sc.extra!;
                const body = (
                  <>
                    <span>{x.etiqueta}</span>
                    <b>{x.texto}</b>
                  </>
                );
                const href = x.href ?? sc.href;
                return href.startsWith("/") ? (
                  <Link href={href} className="sw-extra" key={`x-${sc.id}`}>
                    {body}
                  </Link>
                ) : (
                  <a href={href} target="_blank" rel="noopener noreferrer" className="sw-extra" key={`x-${sc.id}`}>
                    {body}
                  </a>
                );
              })()}
              {sc.id !== "inicio" && (
                <button type="button" onClick={() => navigate(sc)} className="sw-cta">
                  {sc.external ? "Visitar sitio" : "Entrar a la sección"}
                  <ArrowRight size={16} aria-hidden />
                </button>
              )}
            </div>
          </div>

          <nav className="sw-rail" aria-label="Secciones del portal">
            <span ref={counterRef} className="sw-counter" aria-hidden>
              {two(1)} / {two(K + 1)}
            </span>
            {ordenLista.map((i) => {
              const s = scenes[i];
              return (
              <div key={s.id} data-id={s.id} className="sw-item" style={{ "--acc": s.accent } as React.CSSProperties} onMouseEnter={() => verCard(i)} onMouseLeave={ocultarCard} onFocus={() => verCard(i)} onBlur={ocultarCard}>
                <button
                  ref={(el) => {
                    dotRefs.current[i] = el;
                  }}
                  type="button"
                  onClick={() => pick(i)}
                  className={`sw-dot${i === 0 ? " is-active" : ""}`}
                  data-open={open === i}
                  aria-expanded={open === i}
                >
                  <span className="sw-dot-label">{s.nombre}</span>
                </button>
                {open === i && (
                  <ul className="sw-subs">
                    {s.subs?.map((sub) => (
                      <li key={sub.href + sub.label}>
                        <SubLink sub={sub} />
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Respaldo sin movimiento (preferencia de movimiento reducido). */}
      <div className="sw-static">
        <Container>
          <ol className="grid gap-4 py-12 sm:grid-cols-2 lg:grid-cols-3">
            {scenes.map((s) => (
              <li key={s.id} className="overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface-solid)]">
                <div className="relative aspect-[16/9]">
                  <Image src={s.image} alt={s.alt} fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" style={{ objectFit: "cover", objectPosition: s.pos }} />
                </div>
                <div className="p-6">
                  <span className="eyebrow">{s.rubro}</span>
                  <h3 className="mt-3 font-[var(--font-display)] text-2xl font-bold text-[var(--text)]">{s.nombre}</h3>
                  <p className="mt-2 text-[var(--text-muted)]">{s.descripcion}</p>
                  <EnterLink scene={s} className="sw-enter mt-5" />
                </div>
              </li>
            ))}
          </ol>
        </Container>
      </div>
    </section>
    </>
  );
}
