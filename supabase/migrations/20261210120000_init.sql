-- HUMAN.exe: esquema inicial + RLS + realtime + seed

create table public.experiments (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  question text not null,
  options text[] not null,
  reveal_title text not null,
  reveal_body text not null,
  created_at timestamptz not null default now()
);

create table public.rooms (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[A-Z]{5}$'),
  host_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  experiment_id uuid not null references public.experiments (id),
  status text not null default 'waiting'
    check (status in ('waiting','round1','reveal','round2','results')),
  created_at timestamptz not null default now()
);
create index rooms_experiment_id_idx on public.rooms (experiment_id);
create index rooms_host_id_idx on public.rooms (host_id);

create table public.participants (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (room_id, user_id)
);
create index participants_user_id_idx on public.participants (user_id);

create table public.responses (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  round smallint not null check (round in (1,2)),
  option smallint not null check (option >= 0),
  created_at timestamptz not null default now(),
  unique (room_id, user_id, round)
);
create index responses_user_id_idx on public.responses (user_id);

-- Helpers en esquema no expuesto (security definer evita recursión de RLS)
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

create function private.is_room_host(p_room uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.rooms r where r.id = p_room and r.host_id = (select auth.uid()));
$$;

create function private.is_room_member(p_room uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.participants p where p.room_id = p_room and p.user_id = (select auth.uid()));
$$;

-- Puede votar: participante propio, sala en 'round'||ronda y opción válida
create function private.can_vote(p_room uuid, p_round smallint, p_option smallint) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1
    from public.rooms r
    join public.experiments e on e.id = r.experiment_id
    join public.participants p on p.room_id = r.id and p.user_id = (select auth.uid())
    where r.id = p_room
      and r.status = 'round' || p_round::text
      and p_option < cardinality(e.options)
  );
$$;

revoke all on function private.is_room_host(uuid), private.is_room_member(uuid),
  private.can_vote(uuid, smallint, smallint) from public, anon;
grant execute on function private.is_room_host(uuid), private.is_room_member(uuid),
  private.can_vote(uuid, smallint, smallint) to authenticated;

-- RLS
alter table public.experiments enable row level security;
alter table public.rooms enable row level security;
alter table public.participants enable row level security;
alter table public.responses enable row level security;

revoke all on public.experiments, public.rooms, public.participants, public.responses from anon, authenticated;
grant select on public.experiments, public.rooms, public.participants, public.responses to authenticated;
grant insert on public.rooms, public.participants, public.responses to authenticated;
grant update (status) on public.rooms to authenticated;

create policy experiments_select on public.experiments for select to authenticated using (true);

create policy rooms_select on public.rooms for select to authenticated using (true);
create policy rooms_insert on public.rooms for insert to authenticated
  with check (host_id = (select auth.uid()));
create policy rooms_update on public.rooms for update to authenticated
  using (host_id = (select auth.uid())) with check (host_id = (select auth.uid()));

create policy participants_select on public.participants for select to authenticated using (true);
create policy participants_insert on public.participants for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy responses_select on public.responses for select to authenticated
  using (private.is_room_member(room_id) or private.is_room_host(room_id));
create policy responses_insert on public.responses for insert to authenticated
  with check (user_id = (select auth.uid()) and private.can_vote(room_id, round, option));

-- Realtime
alter publication supabase_realtime add table public.rooms, public.participants, public.responses;

-- Seed
insert into public.experiments (slug, question, options, reveal_title, reveal_body) values (
  'wallet',
  'Encuentras en la calle una billetera con $100 y una tarjeta con el contacto del dueño. ¿Qué haces?',
  array['La devuelvo intacta','Devuelvo la billetera, me quedo el dinero','Me la quedo'],
  'Los humanos son más honestos de lo que creen',
  'En 2019, Cohn et al. (Science) "perdieron" unas 17.000 billeteras en 40 países. Las que contenían más dinero se devolvieron más a menudo: ≈51% sin dinero frente a ≈72% con una suma grande. Casi nadie lo predijo, ni siquiera los expertos.'
) on conflict (slug) do nothing;
