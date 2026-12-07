-- GCD: usuarios creados con una contraseña inicial común deben cambiarla en su primer ingreso.
alter table public.gcd_usuarios add column if not exists debe_cambiar boolean not null default false;
