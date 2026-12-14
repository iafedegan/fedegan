-- Barra de inicio: la configuración de la barra lateral de la portada (qué secciones se ven y en qué orden)
-- se guarda en site_settings con la clave 'home_rail' y se edita desde /admin/barra-inicio. Idempotente.
-- El público la lee (la portada la necesita); solo la clave de servicio la escribe.
drop policy if exists "barra de inicio es publica" on public.site_settings;
create policy "barra de inicio es publica" on public.site_settings
  for select using (key = 'home_rail');
