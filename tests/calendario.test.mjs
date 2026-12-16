import test from "node:test";
import assert from "node:assert/strict";
import { archivoIcs, fechaValida, horasDe } from "../src/lib/calendario.ts";

const base = { slug: "webinar", title: "Perspectivas, 2026; sector", startsOn: "2026-10-14", place: "Virtual", description: "Línea 1\nLínea 2", url: "https://www.fedegan.org.co/eventos/webinar" };

test("lee la hora en el formato del portal", () => {
  assert.deepEqual(horasDe("10:00 a. m. – 12:00 m."), { inicio: { h: 10, m: 0 }, fin: { h: 12, m: 0 } });
  assert.deepEqual(horasDe("7:30 a. m. – 2:00 p. m."), { inicio: { h: 7, m: 30 }, fin: { h: 14, m: 0 } });
  assert.equal(horasDe("Todo el día"), null);
});

test("convierte la hora de Bogotá a UTC", () => {
  const ics = archivoIcs({ ...base, time: "7:30 a. m. – 2:00 p. m." }, new Date("2026-01-01T00:00:00Z"));
  assert.match(ics, /DTSTART:20261014T123000Z/);
  assert.match(ics, /DTEND:20261014T190000Z/);
  assert.match(ics, /BEGIN:VCALENDAR\r\n/);
});

test("sin hora legible queda de día completo", () => {
  const ics = archivoIcs({ ...base, time: "Por confirmar" });
  assert.match(ics, /DTSTART;VALUE=DATE:20261014/);
  assert.match(ics, /DTEND;VALUE=DATE:20261015/);
});

test("escapa comas, punto y coma y saltos de línea", () => {
  const ics = archivoIcs({ ...base, time: "10:00 a. m." });
  assert.match(ics, /SUMMARY:Perspectivas\\, 2026\; sector/);
  assert.match(ics, /DESCRIPTION:Línea 1\\nLínea 2/);
  for (const linea of ics.split("\r\n")) assert.ok(new TextEncoder().encode(linea).length <= 75, linea);
});

test("solo acepta fechas AAAA-MM-DD", () => {
  assert.ok(fechaValida("2026-10-14"));
  assert.ok(!fechaValida(""));
  assert.ok(!fechaValida("14/10/2026"));
});
