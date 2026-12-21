grant usage on schema private to anon;
alter table public.profiles
  drop constraint if exists profiles_reserved_username_check,
  add constraint profiles_reserved_username_check
  check (
    username is null
    or username not in ('admin','administrator','support','help','moderator','official')
    and (username <> 'voiceoftaade' or id = '70c70f60-5e28-42bd-9054-5077dc2ce27f'::uuid)
  );