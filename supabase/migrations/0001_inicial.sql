-- StarDex · Fase 1: usuarios, estrellas y seguimientos

-- Perfil público de cada usuario (se crea solo al registrarse)
create table public.perfiles (
  id uuid primary key references auth.users (id) on delete cascade,
  usuario text unique,
  nombre text,
  avatar_url text,
  creado_en timestamptz not null default now()
);

create function public.crear_perfil()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.perfiles (id, nombre, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data ->> 'avatar_url'
  );
  return new;
end;
$$;

create trigger al_registrar_usuario
  after insert on auth.users
  for each row execute function public.crear_perfil();

-- Estrellas: copia local de cada famoso o talento que alguien visita
create table public.estrellas (
  id bigint generated always as identity primary key,
  slug text not null unique,          -- clave de Wikipedia, p. ej. "Frida_Kahlo"
  nombre text not null,
  descripcion text,
  foto text,
  categoria text not null default 'otro'
    check (categoria in ('musica', 'cine', 'deporte', 'literatura', 'ciencia', 'tecnologia', 'arte', 'otro')),
  deezer_id bigint,
  visitas integer not null default 0,
  actualizado_en timestamptz not null default now()
);

create index estrellas_visitas_idx on public.estrellas (visitas desc);

-- Usuario sigue a estrella (se usa a partir de la fase 3)
create table public.seguimientos (
  usuario_id uuid not null references public.perfiles (id) on delete cascade,
  estrella_id bigint not null references public.estrellas (id) on delete cascade,
  creado_en timestamptz not null default now(),
  primary key (usuario_id, estrella_id)
);

-- Seguridad por filas
alter table public.perfiles enable row level security;
alter table public.estrellas enable row level security;
alter table public.seguimientos enable row level security;

create policy "Perfiles visibles para todos" on public.perfiles
  for select using (true);
create policy "Cada quien edita su perfil" on public.perfiles
  for update using ((select auth.uid()) = id);

-- Las estrellas solo las escribe el servidor (service role); todos pueden leerlas
create policy "Estrellas visibles para todos" on public.estrellas
  for select using (true);

create policy "Seguimientos visibles para todos" on public.seguimientos
  for select using (true);
create policy "Cada quien sigue por sí mismo" on public.seguimientos
  for insert with check ((select auth.uid()) = usuario_id);
create policy "Cada quien deja de seguir por sí mismo" on public.seguimientos
  for delete using ((select auth.uid()) = usuario_id);

-- Registra una visita y guarda/actualiza los datos de la estrella en un solo paso
create function public.registrar_visita(
  p_slug text, p_nombre text, p_descripcion text, p_foto text, p_categoria text, p_deezer_id bigint
)
returns void
language sql
security definer set search_path = ''
as $$
  insert into public.estrellas (slug, nombre, descripcion, foto, categoria, deezer_id, visitas)
  values (p_slug, p_nombre, p_descripcion, p_foto, p_categoria, p_deezer_id, 1)
  on conflict (slug) do update set
    nombre = excluded.nombre,
    descripcion = excluded.descripcion,
    foto = excluded.foto,
    categoria = excluded.categoria,
    deezer_id = excluded.deezer_id,
    visitas = public.estrellas.visitas + 1,
    actualizado_en = now();
$$;

revoke execute on function public.registrar_visita from public, anon, authenticated;
grant execute on function public.registrar_visita to service_role;
