-- Administradores del portal que ingresan con correo y contraseña (reemplaza el ingreso simulado).
-- La contraseña se guarda cifrada (scrypt); se crea o cambia con «node scripts/clave-admin.mjs».
-- Con RLS activo y sin políticas: solo el servidor (clave de servicio) lee y escribe.
create table if not exists public.portal_admins (
  email text primary key check (email = lower(email)),
  nombre text not null,
  password_hash text not null,
  activo boolean not null default true,
  failed_count integer not null default 0,
  locked_until timestamptz,
  ultimo_ingreso timestamptz,
  created_at timestamptz not null default now()
);
alter table public.portal_admins enable row level security;
