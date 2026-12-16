import Link from "next/link";
import { ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost" | "lime";
type Size = "sm" | "md";

const base =
  "inline-flex items-center justify-center gap-2 rounded-[var(--radius-sm)] font-bold uppercase tracking-[0.08em] transition-all duration-300 [transition-timing-function:var(--ease-lux)] disabled:opacity-50 disabled:pointer-events-none";

const variants: Record<Variant, string> = {
  primary:
    "bg-[var(--fg-green-700)] text-[var(--on-accent)] hover:bg-[var(--fg-green-800)] hover:-translate-y-0.5 shadow-[var(--shadow-sm)] hover:shadow-[var(--shadow-md)]",
  secondary:
    "bg-[var(--surface-solid)] text-[var(--fg-green-800)] border border-[var(--border-strong)] hover:border-[var(--fg-green-700)] hover:-translate-y-0.5",
  ghost:
    "bg-transparent text-[var(--fg-green-800)] hover:bg-[var(--bg-muted)]",
  lime: "bg-[var(--fg-lime-500)] text-[var(--fg-green-900)] hover:brightness-110 hover:-translate-y-0.5 shadow-[var(--shadow-sm)]",
};

const sizes: Record<Size, string> = {
  sm: "text-[0.72rem] px-3.5 py-2 pointer-coarse:min-h-11",
  md: "text-[0.8rem] px-5 py-3 pointer-coarse:min-h-12",
};

interface ButtonProps {
  children: ReactNode;
  href?: string;
  /** Abre el enlace en una pestaña nueva (sitios externos). */
  external?: boolean;
  /** Descarga el archivo del enlace (por ejemplo un .ics) en vez de navegar. */
  download?: boolean;
  variant?: Variant;
  size?: Size;
  className?: string;
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
}

export function Button({
  children,
  href,
  external,
  download,
  variant = "primary",
  size = "md",
  className = "",
  onClick,
  type = "button",
  disabled,
}: ButtonProps) {
  const cls = `${base} ${variants[variant]} ${sizes[size]} ${className}`;
  if (href && download) {
    return (
      <a href={href} download className={cls}>
        {children}
      </a>
    );
  }
  if (href && external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
        {children}
      </a>
    );
  }
  if (href) {
    return (
      <Link href={href} className={cls}>
        {children}
      </Link>
    );
  }
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={cls}>
      {children}
    </button>
  );
}
