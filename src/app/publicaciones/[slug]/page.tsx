import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Download } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { publicationCovers } from "@/content/site";
import { getPublication, getPublications } from "@/lib/cms/content";
import { metaDescripcion } from "@/lib/seo";

export async function generateStaticParams() {
  return (await getPublications()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const pub = await getPublication(slug);
  if (!pub) return { title: "Publicación" };
  return { title: pub.title, description: metaDescripcion(`${pub.type}. ${pub.dek}`), openGraph: pub.coverImage ? { images: [{ url: pub.coverImage }] } : undefined };
}

export default async function PublicacionDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const pub = await getPublication(slug);
  if (!pub) notFound();
  const c = publicationCovers[pub.type] ?? publicationCovers.Informe;

  return (
    <>
      <PageHeader
        eyebrow={pub.type}
        title={pub.title}
        breadcrumbs={[{ label: "Publicaciones", href: "/publicaciones" }, { label: pub.type }]}
      />
      <Container className="grid items-center gap-8 py-5 sm:py-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
        <div className="gl" style={{ ["--acc-rgb" as string]: c.accent }}>
          <div className="gl-face">
            <div className="relative aspect-[4/5] overflow-hidden">
              <Image src={pub.coverImage ?? c.image} alt="" fill sizes="(min-width: 1024px) 34vw, 100vw" className="object-cover" style={{ objectPosition: pub.coverImage ? "50% 50%" : c.pos }} />
              <span aria-hidden className="absolute inset-0 bg-[linear-gradient(0deg,var(--card-b)_0%,transparent_60%),linear-gradient(135deg,rgba(var(--acc-rgb),0.28),transparent_55%)]" />
              <Badge tone="lime" className="absolute left-4 top-4">{pub.type}</Badge>
            </div>
          </div>
        </div>
        <div className="flex flex-col items-start gap-5">
          <p className="text-xl leading-relaxed text-[var(--text)]">{pub.dek}</p>
          <p className="text-[var(--text-muted)]">
            Documento en formato digital, publicado por FEDEGÁN–FNG para consulta pública del sector ganadero.
          </p>
          {pub.fileUrl ? (
            <Button href={pub.fileUrl} variant="primary">
              <Download size={16} /> Descargar PDF
            </Button>
          ) : (
            <p className="text-sm text-[var(--text-faint)]">El archivo para descarga estará disponible próximamente.</p>
          )}
        </div>
      </Container>
    </>
  );
}
