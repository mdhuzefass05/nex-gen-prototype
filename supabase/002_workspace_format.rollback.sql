-- Only remove the guard after backing up and reconciling any v2 data.
-- This does not downgrade any payload or remove fields.
begin;
drop trigger if exists nexgen_workspace_format on public.app_state;
drop function if exists public.nexgen_guard_workspace_format();
commit;
