import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DIAGRAMAS, diagramaDeImagen, diagramaDeIncrustado } from "../src/content/diagramas.ts";

const portal = JSON.parse(readFileSync(new URL("../src/content/legacy/portal.json", import.meta.url), "utf8"));
const bloques = Object.values(portal.pages).flatMap((p) => p.blocks);

test("cada imagen reemplazada apunta a un diagrama que existe", () => {
  const imagenes = bloques.filter((b) => b.t === "image").map((b) => b.data.src);
  const reemplazadas = imagenes.filter((s) => diagramaDeImagen(s));
  // 9 de páginas institucionales y 14 figuras del Programa de Transformación Productiva.
  assert.equal(reemplazadas.length, 23);
  for (const s of reemplazadas) assert.ok(DIAGRAMAS[diagramaDeImagen(s)], s);
});

test("el organigrama del FEP incrustado se pinta como diagrama", () => {
  const incrustados = bloques.filter((b) => b.t === "embed").map((b) => b.text);
  const fep = incrustados.filter((u) => diagramaDeIncrustado(u));
  assert.equal(fep.length, 1);
  assert.equal(DIAGRAMAS[diagramaDeIncrustado(fep[0])].tipo, "niveles");
});

test("una imagen con el mismo nombre en otra carpeta no se reemplaza", () => {
  assert.equal(diagramaDeImagen("https://storage.googleapis.com/otra-carpeta/tabla.png"), null);
  assert.equal(diagramaDeImagen("https://storage.googleapis.com/static-fedegan/SIG/documentos-agosto-2023/tabla.png?v=2"), "sst-tabla");
});

test("ningún diagrama queda sin datos", () => {
  for (const [id, d] of Object.entries(DIAGRAMAS)) {
    if (d.tipo === "oculto") continue;
    assert.ok(d.titulo.length > 5, id);
    const partes = { niveles: d.versiones, tarjetas: d.tarjetas, ciclo: d.pasos, fases: d.fases, procesos: d.grupos, linea: d.hitos, tabla: d.filas, cadena: d.eslabones, ejes: d.ejes, comparativa: d.filas, iniciativas: d.iniciativas }[d.tipo];
    assert.ok(Array.isArray(partes) && partes.length > 0, id);
  }
});
