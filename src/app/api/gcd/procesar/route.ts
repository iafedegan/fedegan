import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { hasAnyRole } from "@/lib/access";
import { adminDb } from "@/lib/cms/client";
import { EDITOR_ROLES } from "@/lib/cms/guard";
import { extraer } from "@/lib/gcd/extraer";
import { claveGemini, embeber, vectorSql } from "@/lib/gcd/gemini";

// Lee el archivo ya subido y lo prepara para el chat:
// 1) fragmentos de texto con encabezado de contexto (documento, descripción, hoja/filas o sección),
// 2) embeddings de cada fragmento para la búsqueda semántica,
// 3) las tablas de Excel/CSV fila por fila para consultas exactas (sumas, promedios, filtros).
export const maxDuration = 300;

export async function POST(req: Request) {
  const s = await auth();
  if (!s?.user || !hasAnyRole(s.user.roles, EDITOR_ROLES)) return NextResponse.json({ ok: false, error: "Sin permiso." }, { status: 403 });
  const db = adminDb();
  if (!db) return NextResponse.json({ ok: false, error: "Sin base de datos." }, { status: 500 });
  const { id } = (await req.json().catch(() => ({}))) as { id?: string };
  const { data: doc } = await db.from("gcd_documentos").select("*").eq("id", id ?? "").maybeSingle();
  if (!doc) return NextResponse.json({ ok: false, error: "No existe el documento." }, { status: 404 });
  await db.from("gcd_documentos").update({ estado: "procesando", error: null }).eq("id", doc.id);
  try {
    const { data: archivo, error } = await db.storage.from("gcd").download(String(doc.ruta));
    if (error || !archivo) throw new Error("No se encontró el archivo subido.");
    const { fragmentos, tablas } = await extraer(String(doc.nombre), Buffer.from(await archivo.arrayBuffer()));
    if (!fragmentos.length) throw new Error("El archivo no tiene texto que se pueda leer.");

    // Embeddings con contexto: así un fragmento suelto («Fila 12: 3.100.000») se entiende por su documento y hoja.
    const contexto = (t: string, c: string) => `Documento: ${doc.nombre}${doc.descripcion ? `\nDescripción: ${doc.descripcion}` : ""}\nUbicación: ${t}\n\n${c}`;
    let vectores: number[][] | null = null;
    let avisoSemantica = "";
    try {
      vectores = await embeber(await claveGemini(), fragmentos.map((f) => contexto(f.titulo, f.contenido)), "RETRIEVAL_DOCUMENT");
    } catch (e) {
      avisoSemantica = e instanceof Error ? e.message : "sin embeddings";
    }

    await db.from("gcd_fragmentos").delete().eq("documento_id", doc.id);
    await db.from("gcd_tablas").delete().eq("documento_id", doc.id);
    for (let i = 0; i < fragmentos.length; i += 300) {
      const lote = fragmentos.slice(i, i + 300).map((f, j) => ({
        documento_id: doc.id,
        orden: i + j,
        titulo: f.titulo.slice(0, 300),
        contenido: f.contenido,
        ...(vectores?.[i + j] ? { embedding: vectorSql(vectores[i + j]) } : {}),
      }));
      const { error: e } = await db.from("gcd_fragmentos").insert(lote);
      if (e) throw new Error(e.message);
    }

    let filas = 0;
    for (const t of tablas) {
      const { data: tabla, error: e } = await db.from("gcd_tablas").insert({ documento_id: doc.id, hoja: t.hoja, columnas: t.columnas, filas: t.filas.length }).select("id").single();
      if (e || !tabla) throw new Error(e?.message ?? "No se pudo guardar la tabla.");
      for (let i = 0; i < t.filas.length; i += 1000) {
        const { error: e2 } = await db.from("gcd_filas").insert(t.filas.slice(i, i + 1000).map((datos, j) => ({ tabla_id: tabla.id, n: i + j + 2, datos })));
        if (e2) throw new Error(e2.message);
      }
      filas += t.filas.length;
    }

    const caracteres = fragmentos.reduce((n, f) => n + f.contenido.length, 0);
    await db.from("gcd_documentos").update({ estado: "listo", fragmentos: fragmentos.length, caracteres, filas, semantica: !!vectores, error: avisoSemantica ? `Sin búsqueda semántica (${avisoSemantica}); funciona con búsqueda por texto.` : null }).eq("id", doc.id);
    return NextResponse.json({ ok: true, fragmentos: fragmentos.length, filas, semantica: !!vectores });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "No se pudo procesar.";
    await db.from("gcd_documentos").update({ estado: "error", error: msg }).eq("id", doc.id);
    return NextResponse.json({ ok: false, error: msg }, { status: 400 });
  }
}
