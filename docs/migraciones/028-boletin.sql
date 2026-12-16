-- Boletín del portal: personas que se suscriben desde el pie de página.
-- Guarda la autorización de tratamiento de datos (Ley 1581 de 2012): cuándo se dio, desde qué página y con qué texto.
-- Con RLS activo y sin políticas: solo el servidor (clave de servicio) lee y escribe.
create table if not exists public.boletin_suscripciones (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  autorizacion_texto text not null,
  autorizado_at timestamptz not null default now(),
  origen text,
  baja_at timestamptz,
  created_at timestamptz not null default now()
);
create unique index if not exists boletin_suscripciones_email on public.boletin_suscripciones (lower(email));
create index if not exists boletin_suscripciones_fecha on public.boletin_suscripciones (created_at desc);
alter table public.boletin_suscripciones enable row level security;
