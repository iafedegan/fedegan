"use client";

import { useActionState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { suscribirBoletin, type BoletinEstado } from "@/lib/cms/boletin-actions";

/** Suscripción al boletín (pie de página): guarda el correo y la autorización de datos en el CMS. */
export function NewsletterForm() {
  const [estado, enviar, enviando] = useActionState<BoletinEstado, FormData>(suscribirBoletin, {});
  const origen = usePathname();
  if (estado.ok) {
    return (
      <p role="status" className="rounded-[var(--radius-sm)] border border-white/25 bg-white/10 px-3.5 py-3 text-sm font-semibold text-white">
        {estado.mensaje}
      </p>
    );
  }
  return (
    <form action={enviar} className="flex flex-col gap-2">
      <input type="hidden" name="origen" value={origen} />
      {/* Campo trampa para robots: oculto a la vista y a los lectores de pantalla. */}
      <input type="text" name="sitio_web" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] h-px w-px opacity-0" />
      <input
        type="email"
        name="email"
        required
        autoComplete="email"
        placeholder="Su correo electrónico"
        aria-label="Correo electrónico"
        className="rounded-[var(--radius-sm)] bg-white/10 border border-white/20 px-3.5 py-2.5 text-sm text-white placeholder:text-white/50 outline-none focus:border-[var(--fg-lime-500)]"
      />
      <label className="flex items-start gap-2 text-[0.72rem] leading-snug text-white/75">
        <input type="checkbox" name="autorizo" value="si" required className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--fg-lime-500)]" />
        <span>
          Autorizo el tratamiento de mi correo para recibir el boletín, según la{" "}
          <Link href="/privacidad" className="font-semibold text-white underline underline-offset-2">Política de privacidad</Link>.
        </span>
      </label>
      <Button variant="lime" type="submit" size="sm" disabled={enviando}>
        {enviando ? "Enviando…" : "Suscribirme"}
      </Button>
      {estado.mensaje && (
        <p role="alert" className="text-xs font-semibold text-[#ffd9a8]">{estado.mensaje}</p>
      )}
    </form>
  );
}
