-- Install before releasing the new frontend. Existing v1 rows still work until
-- the first confirmed v2 write. No rows, grants or RLS policies are changed.
begin;
create or replace function public.nexgen_guard_workspace_format()
returns trigger language plpgsql set search_path = '' as $$
begin
  if old.payload->>'format' = '2'
     and new.payload->>'format' is distinct from '2' then
    raise exception 'Refresh NexGen Creators before saving this workspace.';
  end if;
  return new;
end;
$$;
drop trigger if exists nexgen_workspace_format on public.app_state;
create trigger nexgen_workspace_format
before update of payload on public.app_state
for each row execute function public.nexgen_guard_workspace_format();
commit;
