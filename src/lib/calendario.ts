// «Agregar a mi calendario»: arma un archivo .ics (iCalendar, RFC 5545) que abren Google Calendar, Outlook y el
// calendario del celular. La hora del evento se escribe en texto libre («10:00 a. m. – 12:00 m.»): se interpreta en
// hora de Bogotá (UTC−5, sin horario de verano); si no se entiende, el evento queda de día completo.

export type EventoCalendario = { slug: string; title: string; startsOn: string; time: string; place: string; description: string; url: string };

type Hora = { h: number; m: number };

/** «10:00 a. m.», «2 p.m.», «12:00 m.», «14:30» → hora de 0 a 23. */
function leerHora(texto: string): Hora | null {
  const r = /(\d{1,2})(?::(\d{2}))?\s*(a\.?\s*m\.?|p\.?\s*m\.?|m\.?)?/i.exec(texto);
  if (!r) return null;
  let h = Number(r[1]);
  const m = Number(r[2] ?? 0);
  const suf = (r[3] ?? "").replace(/[\s.]/g, "").toLowerCase();
  if (suf === "pm" && h < 12) h += 12;
  if (suf === "am" && h === 12) h = 0;
  if (h > 23 || m > 59) return null;
  return { h, m };
}

/** Las horas de inicio y fin del texto, si las hay. */
export function horasDe(time: string): { inicio: Hora; fin: Hora | null } | null {
  const partes = time.split(/\s*(?:–|—|-|a(?=\s+\d)|hasta)\s*/i).filter(Boolean);
  const inicio = partes[0] ? leerHora(partes[0]) : null;
  if (!inicio) return null;
  const fin = partes[1] ? leerHora(partes[1]) : null;
  return { inicio, fin };
}

const dos = (n: number) => String(n).padStart(2, "0");

/** Fecha y hora de Bogotá → UTC en formato iCalendar (20261028T150000Z). */
function utc(fecha: string, h: Hora): string {
  const [y, mo, d] = fecha.split("-").map(Number);
  const t = new Date(Date.UTC(y, mo - 1, d, h.h + 5, h.m));
  return `${t.getUTCFullYear()}${dos(t.getUTCMonth() + 1)}${dos(t.getUTCDate())}T${dos(t.getUTCHours())}${dos(t.getUTCMinutes())}00Z`;
}

/** Texto seguro para iCalendar: escapa \ ; , y saltos de línea. */
const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");

/** Parte las líneas largas a 75 octetos, como pide la norma. */
function plegar(linea: string): string {
  const bytes = new TextEncoder().encode(linea);
  if (bytes.length <= 75) return linea;
  const out: string[] = [];
  let actual = "";
  let largo = 0;
  for (const ch of linea) {
    const n = new TextEncoder().encode(ch).length;
    if (largo + n > (out.length ? 74 : 75)) {
      out.push(actual);
      actual = "";
      largo = 0;
    }
    actual += ch;
    largo += n;
  }
  out.push(actual);
  return out.join("\r\n ");
}

export function fechaValida(fecha: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(fecha) && !Number.isNaN(Date.parse(`${fecha}T00:00:00Z`));
}

export function archivoIcs(e: EventoCalendario, ahora = new Date()): string {
  const horas = horasDe(e.time);
  let cuando: string[];
  if (horas) {
    const fin = horas.fin && horas.fin.h * 60 + horas.fin.m > horas.inicio.h * 60 + horas.inicio.m ? horas.fin : { h: Math.min(horas.inicio.h + 1, 23), m: horas.inicio.m };
    cuando = [`DTSTART:${utc(e.startsOn, horas.inicio)}`, `DTEND:${utc(e.startsOn, fin)}`];
  } else {
    const [y, mo, d] = e.startsOn.split("-").map(Number);
    const sig = new Date(Date.UTC(y, mo - 1, d + 1));
    cuando = [`DTSTART;VALUE=DATE:${e.startsOn.replace(/-/g, "")}`, `DTEND;VALUE=DATE:${sig.getUTCFullYear()}${dos(sig.getUTCMonth() + 1)}${dos(sig.getUTCDate())}`];
  }
  const sello = ahora.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const lineas = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//FEDEGAN-FNG//Portal institucional//ES",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${e.slug}@fedegan.org.co`,
    `DTSTAMP:${sello}`,
    ...cuando,
    `SUMMARY:${esc(e.title)}`,
    `DESCRIPTION:${esc(`${e.description}\n\n${e.url}`)}`,
    `LOCATION:${esc(e.place)}`,
    `URL:${e.url}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lineas.map(plegar).join("\r\n") + "\r\n";
}
