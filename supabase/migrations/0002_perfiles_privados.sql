-- Privacidad: cada persona solo puede leer su propio perfil (nombre y foto).
-- Antes cualquiera con la clave pública podía listar todos los perfiles.
drop policy if exists "Perfiles visibles para todos" on public.perfiles;
create policy "Cada quien ve su perfil" on public.perfiles
  for select using ((select auth.uid()) = id);

-- Lo mismo con la lista de a quién sigue cada cuenta.
drop policy if exists "Seguimientos visibles para todos" on public.seguimientos;
create policy "Cada quien ve sus seguimientos" on public.seguimientos
  for select using ((select auth.uid()) = usuario_id);
