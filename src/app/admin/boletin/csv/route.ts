import { getEditor } from "@/lib/cms/guard";
import { suscripcionesBoletin } from "@/lib/cms/boletin";

const cel = (v: string | null) => {
  let s = (v ?? "").replace(/"/g, '""');
  if (/^[=+\-@]/.test(s)) s = `'${s}`; // evita fórmulas al abrir en Excel
  return `"${s}"`;
};

/** Suscripciones activas del boletín en CSV (solo editores). */
export async function GET() {
  const ed = await getEditor();
  if (!ed) return new Response("No autorizado", { status: 403 });
  const { lista } = await suscripcionesBoletin();
  const filas = lista.filter((s) => !s.baja_at).map((s) => [s.email, s.autorizado_at, s.origen].map(cel).join(","));
  const csv = "﻿" + [["Correo", "Autorizó", "Página de origen"].map(cel).join(","), ...filas].join("\r\n");
  return new Response(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="boletin.csv"' } });
}
