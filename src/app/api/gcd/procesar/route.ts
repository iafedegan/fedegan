import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { hasAnyRole } from "@/lib/access";
import { adminDb } from "@/lib/cms/client";
import { EDITOR_ROLES } from "@/lib/cms/guard";
import { extraerFragmentos } from "@/lib/gcd/extraer";

// Lee el archivo ya subido, lo parte en fragmentos y los guarda para la búsqueda del chat. Un PDF largo puede tardar.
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
    const frags = await extraerFragmentos(String(doc.nombre), Buffer.from(await archivo.arrayBuffer()));
    if (!frags.length) throw new Error("El archivo no tiene texto que se pueda leer.");
    await db.from("gcd_fragmentos").delete().eq("documento_id", doc.id);
    for (let i = 0; i < frags.length; i += 500) {
      const lote = frags.slice(i, i + 500).map((f, j) => ({ documento_id: doc.id, orden: i + j, titulo: f.titulo.slice(0, 300), contenido: f.contenido }));
      const { error: e } = await db.from("gcd_fragmentos").insert(lote);
      if (e) throw new Error(e.message);
    }
    const caracteres = frags.reduce((n, f) => n + f.contenido.length, 0);
    await db.from("gcd_documentos").update({ estado: "listo", fragmentos: frags.length, caracteres }).eq("id", doc.id);
    return NextResponse.json({ ok: true, fragmentos: frags.length });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "No se pudo procesar.";
    await db.from("gcd_documentos").update({ estado: "error", error: msg }).eq("id", doc.id);
    return NextResponse.json({ ok: false, error: msg }, { status: 400 });
  }
}
