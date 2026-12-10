-- HUMAN.exe: predicciones (adivina el % antes del reveal)

alter table public.experiments
  add column predict_question text,
  add column reveal_value smallint check (reveal_value between 0 and 100);

update public.experiments
set predict_question = '¿Qué % de las billeteras con MUCHO dinero crees que fueron devueltas?',
    reveal_value = 72
where slug = 'wallet';

create table public.predictions (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  guess smallint not null check (guess between 0 and 100),
  created_at timestamptz not null default now(),
  unique (room_id, user_id)
);
create index predictions_user_id_idx on public.predictions (user_id);

create function private.can_predict(p_room uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1
    from public.rooms r
    join public.participants p on p.room_id = r.id and p.user_id = (select auth.uid())
    where r.id = p_room and r.status = 'round1'
  );
$$;
revoke all on function private.can_predict(uuid) from public, anon;
grant execute on function private.can_predict(uuid) to authenticated;

alter table public.predictions enable row level security;
revoke all on public.predictions from anon, authenticated;
grant select, insert on public.predictions to authenticated;

create policy predictions_select on public.predictions for select to authenticated
  using (private.is_room_member(room_id) or private.is_room_host(room_id));
create policy predictions_insert on public.predictions for insert to authenticated
  with check (user_id = (select auth.uid()) and private.can_predict(room_id));

alter publication supabase_realtime add table public.predictions;
