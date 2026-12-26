create table public.prendas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nombre text not null check (char_length(nombre) between 1 and 60),
  tipo text not null check (tipo in ('bodyC','bodyL','remC','remL','ent','pan','sho','abr','med','zap','gor','som','man','toa','pel','jug','otro')),
  talle text not null default '' check (char_length(talle) <= 20),
  cantidad smallint not null default 1 check (cantidad between 1 and 99),
  tela text not null default '' check (char_length(tela) <= 30),
  ocasiones text[] not null default '{}' check (ocasiones <@ array['Diario','Salida','Dormir','Especial']),
  abrigo text not null default 'Media estación' check (abrigo in ('Fresco','Media estación','Abrigado')),
  estado text not null default 'En uso' check (estado in ('En uso','Guardada','Para donar')),
  color text not null default '' check (char_length(color) <= 30),
  color_hex text not null default '#d9cbe0' check (color_hex ~ '^#[0-9a-fA-F]{6}$'),
  estampado text not null default '' check (estampado in ('','ray','lun','otro')),
  lugar text not null default '' check (char_length(lugar) <= 60),
  notas text not null default '' check (char_length(notas) <= 500),
  foto text, original text, mascara text,
  calce jsonb not null default '{}',
  creado timestamptz not null default now(),
  actualizado timestamptz not null default now()
);
create index prendas_user_id_idx on public.prendas (user_id);

create table public.outfits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  prendas uuid[] not null check (cardinality(prendas) between 1 and 12),
  creado timestamptz not null default now()
);
create index outfits_user_id_idx on public.outfits (user_id);

create table public.ajustes (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  nacimiento date,
  objetivos jsonb not null default '{}'
);

alter table public.prendas enable row level security;
alter table public.outfits enable row level security;
alter table public.ajustes enable row level security;
create policy "solo el dueño" on public.prendas for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "solo el dueño" on public.outfits for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "solo el dueño" on public.ajustes for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
revoke all on public.prendas, public.outfits, public.ajustes from anon;
grant select, insert, update, delete on public.prendas, public.outfits, public.ajustes to authenticated;

create schema if not exists privado;
revoke all on schema privado from public, anon, authenticated;
create function privado.tocar_actualizado() returns trigger language plpgsql set search_path = '' as $$
begin new.actualizado := now(); return new; end $$;
create trigger prendas_actualizado before update on public.prendas for each row execute function privado.tocar_actualizado();

-- Uso personal: con una cuenta confirmada, no se aceptan registros nuevos
create function privado.una_sola_cuenta() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from auth.users where email_confirmed_at is not null) then
    raise exception 'registro cerrado';
  end if;
  return new;
end $$;
grant usage on schema privado to supabase_auth_admin;
revoke all on function privado.una_sola_cuenta() from public;
grant execute on function privado.una_sola_cuenta() to supabase_auth_admin;
create trigger una_sola_cuenta before insert on auth.users for each row execute function privado.una_sola_cuenta();

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos','fotos',false,5242880,array['image/webp','image/png','image/jpeg']);
create policy "fotos: ver las propias" on storage.objects for select to authenticated using (bucket_id = 'fotos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "fotos: subir las propias" on storage.objects for insert to authenticated with check (bucket_id = 'fotos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "fotos: borrar las propias" on storage.objects for delete to authenticated using (bucket_id = 'fotos' and (storage.foldername(name))[1] = (select auth.uid())::text);
