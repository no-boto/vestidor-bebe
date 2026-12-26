drop trigger una_sola_cuenta on auth.users;
drop function privado.una_sola_cuenta();
drop policy "fotos: ver las propias" on storage.objects;
drop policy "fotos: subir las propias" on storage.objects;
drop policy "fotos: borrar las propias" on storage.objects;
drop policy "solo el dueño" on public.prendas;
drop policy "solo el dueño" on public.outfits;
drop policy "solo el dueño" on public.ajustes;

create table public.hogares (
  id uuid primary key default gen_random_uuid(),
  codigo text not null unique default upper(encode(extensions.gen_random_bytes(5), 'hex')),
  creado timestamptz not null default now()
);
create table public.miembros (
  user_id uuid primary key references auth.users(id) on delete cascade,
  hogar_id uuid not null references public.hogares(id) on delete cascade
);
create index miembros_hogar_idx on public.miembros (hogar_id);

create function privado.mi_hogar() returns uuid language sql stable security definer set search_path = '' as
$$ select hogar_id from public.miembros where user_id = (select auth.uid()) $$;
revoke all on function privado.mi_hogar() from public;
grant usage on schema privado to authenticated;
grant execute on function privado.mi_hogar() to authenticated;

alter table public.prendas drop column user_id, add column hogar_id uuid not null default privado.mi_hogar() references public.hogares(id) on delete cascade;
alter table public.outfits drop column user_id, add column hogar_id uuid not null default privado.mi_hogar() references public.hogares(id) on delete cascade;
alter table public.ajustes drop column user_id, add column hogar_id uuid primary key default privado.mi_hogar() references public.hogares(id) on delete cascade;
create index prendas_hogar_idx on public.prendas (hogar_id);
create index outfits_hogar_idx on public.outfits (hogar_id);

alter table public.hogares enable row level security;
alter table public.miembros enable row level security;
revoke all on public.hogares, public.miembros from anon, authenticated;
grant select on public.hogares, public.miembros to authenticated;
create policy "mi hogar" on public.hogares for select to authenticated using (id = (select privado.mi_hogar()));
create policy "mi hogar" on public.miembros for select to authenticated using (hogar_id = (select privado.mi_hogar()));
create policy "mi hogar" on public.prendas for all to authenticated using (hogar_id = (select privado.mi_hogar())) with check (hogar_id = (select privado.mi_hogar()));
create policy "mi hogar" on public.outfits for all to authenticated using (hogar_id = (select privado.mi_hogar())) with check (hogar_id = (select privado.mi_hogar()));
create policy "mi hogar" on public.ajustes for all to authenticated using (hogar_id = (select privado.mi_hogar())) with check (hogar_id = (select privado.mi_hogar()));
create policy "fotos: ver las del hogar" on storage.objects for select to authenticated using (bucket_id = 'fotos' and (storage.foldername(name))[1] = (select privado.mi_hogar())::text);
create policy "fotos: subir al hogar" on storage.objects for insert to authenticated with check (bucket_id = 'fotos' and (storage.foldername(name))[1] = (select privado.mi_hogar())::text);
create policy "fotos: borrar las del hogar" on storage.objects for delete to authenticated using (bucket_id = 'fotos' and (storage.foldername(name))[1] = (select privado.mi_hogar())::text);

-- La primera cuenta abre el inventario. Las siguientes necesitan el código de invitación, que sirve una sola vez.
create function privado.alta_de_cuenta() returns trigger language plpgsql security definer set search_path = '' as $$
declare h uuid; c text := upper(trim(coalesce(new.raw_user_meta_data->>'codigo', '')));
begin
  if c <> '' then
    update public.hogares set codigo = upper(encode(extensions.gen_random_bytes(5), 'hex')) where codigo = c returning id into h;
    if h is null then raise exception 'codigo invalido'; end if;
  elsif exists (select 1 from auth.users where email_confirmed_at is not null and id <> new.id) then
    raise exception 'registro cerrado';
  else
    insert into public.hogares default values returning id into h;
  end if;
  insert into public.miembros (user_id, hogar_id) values (new.id, h);
  return new;
end $$;
revoke all on function privado.alta_de_cuenta() from public;
grant execute on function privado.alta_de_cuenta() to supabase_auth_admin;
create trigger alta_de_cuenta after insert on auth.users for each row execute function privado.alta_de_cuenta();

-- Suma atómica: si las dos personas tocan + a la vez, no se pisa ninguna
create function public.sumar(prenda uuid, delta int) returns smallint language sql security invoker set search_path = '' as
$$ update public.prendas set cantidad = greatest(1, least(99, cantidad + delta)) where id = prenda returning cantidad $$;
revoke all on function public.sumar(uuid, int) from public, anon;
grant execute on function public.sumar(uuid, int) to authenticated;
