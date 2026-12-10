-- Modo global sin salas: una fila por usuario anónimo (sin PII).
create table public.global_votes (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  experiment_id uuid not null references public.experiments (id) on delete cascade,
  first_option smallint not null check (first_option >= 0),
  guess smallint check (guess between 0 and 100),
  second_option smallint check (second_option >= 0),
  reason text check (char_length(btrim(reason)) between 1 and 280),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index global_votes_experiment_id_idx on public.global_votes (experiment_id);

alter table public.global_votes enable row level security;
revoke all on public.global_votes from anon, authenticated;
grant select, insert on public.global_votes to authenticated;
grant update (guess, second_option, reason) on public.global_votes to authenticated;

create policy global_votes_select on public.global_votes for select to authenticated using (true);
create policy global_votes_insert on public.global_votes for insert to authenticated
  with check (user_id = (select auth.uid()) and guess is null and second_option is null and reason is null);
create policy global_votes_update on public.global_votes for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create function private.global_votes_guard() returns trigger
language plpgsql security invoker set search_path = '' as $$
declare n int;
begin
  select cardinality(options) into n from public.experiments where id = new.experiment_id;
  if new.first_option >= n or (new.second_option is not null and new.second_option >= n) then
    raise exception 'option out of range' using errcode = '22023';
  end if;
  if tg_op = 'UPDATE' then
    new.updated_at := now();
    if old.guess is not null and new.guess is distinct from old.guess then
      raise exception 'guess already set' using errcode = '23514';
    end if;
    if old.second_option is not null
       and (new.second_option is distinct from old.second_option or new.reason is distinct from old.reason) then
      raise exception 'vote already finished' using errcode = '23514';
    end if;
    if (new.second_option is null) <> (new.reason is null) then
      raise exception 'second_option and reason must be set together' using errcode = '23514';
    end if;
    if new.second_option is not null and old.guess is null then
      raise exception 'guess required first' using errcode = '23514';
    end if;
  end if;
  return new;
end $$;

revoke all on function private.global_votes_guard() from public, anon;

create trigger global_votes_guard before insert or update on public.global_votes
  for each row execute function private.global_votes_guard();

alter publication supabase_realtime add table public.global_votes;
