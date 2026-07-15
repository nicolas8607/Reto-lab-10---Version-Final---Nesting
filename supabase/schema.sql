-- ============================================================
-- Nido — esquema Supabase: leads, perfiles, progreso + RLS
-- Aplicado el 2026-07-11 (migración: nido_leads_perfiles_progreso).
-- Guardado aquí como referencia versionada; para recrearlo en otro
-- proyecto, pegar en Supabase → SQL Editor → New query → Run.
-- ============================================================

-- 1) LEADS ----------------------------------------------------
create table if not exists public.leads (
  id            uuid primary key default gen_random_uuid(),
  papa          text,
  mama          text,
  email         text not null,
  bebe          text,
  nacimiento    date,
  registrado_en timestamptz not null default now()
);

alter table public.leads enable row level security;

-- Cualquier visitante (anon) puede crear un lead...
create policy "leads_insert_todos"
  on public.leads for insert
  to anon, authenticated
  with check (true);
-- ...y NADIE puede leerlos desde el cliente: al no crear policy de
-- SELECT, las lecturas quedan bloqueadas. Los leads se revisan desde
-- el panel de Supabase (service_role), no desde el navegador.

-- 2) PERFILES -------------------------------------------------
create table if not exists public.perfiles (
  id             uuid primary key references auth.users(id) on delete cascade,
  nombre         text,
  bebe           text,
  nacimiento     date,
  actualizado_en timestamptz not null default now()
);

alter table public.perfiles enable row level security;

create policy "perfiles_select_propio"
  on public.perfiles for select to authenticated
  using (auth.uid() = id);

create policy "perfiles_insert_propio"
  on public.perfiles for insert to authenticated
  with check (auth.uid() = id);

create policy "perfiles_update_propio"
  on public.perfiles for update to authenticated
  using (auth.uid() = id) with check (auth.uid() = id);

-- 3) PROGRESO -------------------------------------------------
create table if not exists public.progreso (
  user_id        uuid primary key references auth.users(id) on delete cascade,
  dias           int[] not null default '{}',
  actualizado_en timestamptz not null default now()
);

alter table public.progreso enable row level security;

create policy "progreso_select_propio"
  on public.progreso for select to authenticated
  using (auth.uid() = user_id);

create policy "progreso_insert_propio"
  on public.progreso for insert to authenticated
  with check (auth.uid() = user_id);

create policy "progreso_update_propio"
  on public.progreso for update to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 4) FUSIÓN ATÓMICA DE PROGRESO -------------------------------
-- Une los días recibidos con los que el usuario ya tenga en la nube y
-- devuelve el resultado. Se usa al iniciar sesión para fusionar el
-- progreso del invitado con el de la cuenta sin poder sobrescribirlo
-- (evita el read-modify-write del cliente ante una carrera de token).
create or replace function public.merge_progreso(p_dias int[])
returns int[]
language plpgsql
security invoker
set search_path = ''
as $$
declare
  resultado int[];
begin
  if auth.uid() is null then
    raise exception 'no autenticado';
  end if;

  insert into public.progreso (user_id, dias, actualizado_en)
  values (auth.uid(), coalesce(p_dias, '{}'), now())
  on conflict (user_id) do update
    set dias = (
      select array(
        select distinct v
        from unnest(public.progreso.dias || coalesce(excluded.dias, '{}')) as v
        order by v
      )
    ),
    actualizado_en = now()
  returning dias into resultado;

  return resultado;
end;
$$;
