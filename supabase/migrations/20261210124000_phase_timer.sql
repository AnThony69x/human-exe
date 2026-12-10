-- Fase actual: marca de inicio fijada en servidor al cambiar status.
alter table public.rooms add column phase_started_at timestamptz not null default now();

create function private.touch_phase_started_at() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  if new.status is distinct from old.status then
    new.phase_started_at := now();
  end if;
  return new;
end $$;

revoke all on function private.touch_phase_started_at() from public, anon;

create trigger rooms_touch_phase_started_at before update on public.rooms
  for each row execute function private.touch_phase_started_at();
