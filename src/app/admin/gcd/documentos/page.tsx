import type { Metadata } from "next";
import { ConfigNotice } from "@/components/admin/ConfigNotice";
import { GcdDocumentos, type DocumentoGcd } from "@/components/gcd/GcdDocumentos";
import { GcdHechos } from "@/components/gcd/GcdHechos";
import { adminDb } from "@/lib/cms/client";

export const metadata: Metadata = { title: "GCD Ganadería · Documentos", robots: { index: false } };

export default async function GcdDocumentosPage() {
  const db = adminDb();
  if (!db) return <ConfigNotice />;
  const { data: hechos } = await db.from("site_settings").select("value").eq("key", "gcd_hechos").maybeSingle();
  const { data } = await db.from("gcd_documentos").select("id,nombre,tipo,tamano,descripcion,estado,error,fragmentos,caracteres,filas,semantica,subido_por,created_at").order("created_at", { ascending: false });
  return (
    <div className="flex flex-col gap-6">
      <header>
        <p className="ad-eyebrow">GCD Ganadería</p>
        <h1 className="text-3xl font-bold sm:text-4xl">Documentos y datos</h1>
        <p className="mt-1.5 max-w-3xl text-[#5d6e65]">Lo que cargue aquí es la base de conocimiento del chat. Cada archivo se parte en fragmentos con búsqueda semántica y por palabras, y las hojas de Excel/CSV quedan como tablas para cálculos exactos (sumas, promedios, filtros). El chat responde solo con esto y con fuentes oficiales, y cita cada dato. Formatos: Excel (.xlsx), CSV, PDF, Word (.docx), PowerPoint (.pptx), JSON y texto. Una base de datos (.db, Access) se exporta primero a Excel o CSV.</p>
      </header>
      <GcdHechos inicial={String((hechos?.value as { texto?: string } | null)?.texto ?? "")} />
      <GcdDocumentos documentos={(data ?? []) as DocumentoGcd[]} />
    </div>
  );
}
