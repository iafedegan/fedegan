/** Texto plano a partir del texto de las páginas: sin marcas de negrita, enlaces ni viñetas. */
export function textoPlano(texto: string | undefined | null): string {
  return (texto ?? "")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[*_`#>]+/g, "")
    .replace(/^\s*[-•]\s+/, "")
    .replace(/\s+/g, " ")
    .trim();
}

// Metadescripción de una página (TDR §6.4): texto plano de hasta 160 caracteres.
export function metaDescripcion(texto: string | undefined | null, max = 160): string | undefined {
  const limpio = textoPlano(texto);
  if (limpio.length < 20) return undefined;
  if (limpio.length <= max) return limpio;
  const corte = limpio.slice(0, max - 1);
  const espacio = corte.lastIndexOf(" ");
  return `${(espacio > max * 0.6 ? corte.slice(0, espacio) : corte).replace(/[\s,.;:–-]+$/, "")}…`;
}
