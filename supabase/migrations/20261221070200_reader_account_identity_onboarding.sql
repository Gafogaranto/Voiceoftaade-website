-- Reader identity, required onboarding, official follow, and avatar storage read policy.
alter table public.profiles
  add column if not exists username text,
  add column if not exists profile_completed boolean not null default false;

with source as (
  select id,
    case
      when id = '70c70f60-5e28-42bd-9054-5077dc2ce27f'::uuid then 'voiceoftaade'
      else coalesce(
        nullif(trim(both '-' from left(regexp_replace(lower(coalesce(display_name, 'reader')), '[^a-z0-9]+', '-', 'g'), 24)), ''),
        'reader-' || left(replace(id::text, '-', ''), 6)
      )
    end as base
  from public.profiles
), numbered as (
  select id, base, row_number() over (partition by base order by id) as duplicate_no
  from source
), usernames as (
  select id,
    case when duplicate_no = 1 then base
         else left(base, 18) || '-' || left(replace(id::text, '-', ''), 5)
    end as username
  from numbered
)
update public.profiles p
set username = u.username
from usernames u
where p.id = u.id and (p.username is null or btrim(p.username) = '');

update public.profiles
set profile_completed = (
  username is not null
  and nullif(btrim(coalesce(location, '')), '') is not null
  and nullif(btrim(coalesce(education, '')), '') is not null
  and nullif(btrim(coalesce(city, '')), '') is not null
  and nullif(btrim(coalesce(country, '')), '') is not null
)
where profile_completed = false;

create unique index if not exists profiles_username_lower_unique
  on public.profiles (lower(username))
  where username is not null;

alter table public.profiles
  drop constraint if exists profiles_username_format_check,
  add constraint profiles_username_format_check
    check (username is null or (username = lower(username) and username ~ '^[a-z0-9][a-z0-9_-]{2,23}$')),
  drop constraint if exists profiles_required_fields_when_complete_check,
  add constraint profiles_required_fields_when_complete_check
    check (
      not profile_completed
      or (
        username is not null
        and nullif(btrim(coalesce(location, '')), '') is not null
        and nullif(btrim(coalesce(education, '')), '') is not null
        and nullif(btrim(coalesce(city, '')), '') is not null
        and nullif(btrim(coalesce(country, '')), '') is not null
      )
    );

create or replace function private.is_reader_username_available(candidate text)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $function$
declare
  v_username text := lower(btrim(coalesce(candidate, '')));
  v_user_id uuid := auth.uid();
  v_owner_id uuid := '70c70f60-5e28-42bd-9054-5077dc2ce27f'::uuid;
begin
  if v_user_id is null
     or v_username !~ '^[a-z0-9][a-z0-9_-]{2,23}$' then
    return false;
  end if;

  if v_username in ('admin','administrator','support','help','moderator','official')
     or (v_username = 'voiceoftaade' and v_user_id <> v_owner_id) then
    return false;
  end if;

  return not exists (
    select 1
    from public.profiles p
    where lower(p.username) = v_username
      and p.id <> v_user_id
  );
end;
$function$;

revoke all on function private.is_reader_username_available(text) from public, anon;
grant usage on schema private to authenticated;
grant execute on function private.is_reader_username_available(text) to authenticated;

create or replace function public.is_reader_username_available(candidate text)
returns boolean
language sql
stable
security invoker
set search_path = ''
as $function$
  select private.is_reader_username_available(candidate);
$function$;
revoke all on function public.is_reader_username_available(text) from public, anon;
grant execute on function public.is_reader_username_available(text) to authenticated;

create or replace function private.get_public_reader_usernames(target_user_ids uuid[])
returns table(id uuid, username text)
language sql
stable
security definer
set search_path = ''
as $function$
  select p.id, p.username
  from public.profiles p
  where p.id = any(coalesce(target_user_ids, array[]::uuid[]))
    and p.username is not null
    and (
      auth.uid() = p.id
      or private.can_view_reader_profile(p.id)
      or exists (
        select 1
        from public.reader_feed_posts fp
        where fp.author_id = p.id
          and (
            fp.visibility = 'public'
            or (
              fp.visibility = 'followers'
              and (
                fp.author_id = auth.uid()
                or exists (
                  select 1 from public.reader_follows rf
                  where rf.follower_id = auth.uid()
                    and rf.followed_id = p.id
                )
              )
            )
          )
      )
    );
$function$;
revoke all on function private.get_public_reader_usernames(uuid[]) from public, anon;
grant execute on function private.get_public_reader_usernames(uuid[]) to authenticated, anon;

create or replace function public.get_public_reader_usernames(target_user_ids uuid[])
returns table(id uuid, username text)
language sql
stable
security invoker
set search_path = ''
as $function$
  select * from private.get_public_reader_usernames(target_user_ids);
$function$;
revoke all on function public.get_public_reader_usernames(uuid[]) from public;
grant execute on function public.get_public_reader_usernames(uuid[]) to authenticated, anon;

create or replace function public.handle_new_reader_account()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_owner_id uuid := '70c70f60-5e28-42bd-9054-5077dc2ce27f'::uuid;
  v_username text := lower(btrim(coalesce(new.raw_user_meta_data ->> 'username', '')));
begin
  if v_username !~ '^[a-z0-9][a-z0-9_-]{2,23}$'
     or v_username in ('admin','administrator','support','help','moderator','official','voiceoftaade')
     or exists (select 1 from public.profiles p where lower(p.username) = v_username) then
    v_username := null;
  end if;

  insert into public.profiles (
    id, display_name, username, location, education, city, country, profile_completed
  ) values (
    new.id,
    nullif(btrim(coalesce(new.raw_user_meta_data ->> 'display_name', new.raw_user_meta_data ->> 'full_name', '')), ''),
    v_username,
    nullif(btrim(coalesce(new.raw_user_meta_data ->> 'location', '')), ''),
    nullif(btrim(coalesce(new.raw_user_meta_data ->> 'education', '')), ''),
    nullif(btrim(coalesce(new.raw_user_meta_data ->> 'city', '')), ''),
    nullif(btrim(coalesce(new.raw_user_meta_data ->> 'country', '')), ''),
    false
  )
  on conflict (id) do nothing;

  if new.id <> v_owner_id then
    insert into public.reader_follows (follower_id, followed_id)
    values (new.id, v_owner_id)
    on conflict do nothing;
  end if;

  return new;
end;
$function$;
revoke all on function public.handle_new_reader_account() from public, anon, authenticated;

drop trigger if exists on_auth_user_created_reader_profile on auth.users;
create trigger on_auth_user_created_reader_profile
  after insert on auth.users
  for each row execute function public.handle_new_reader_account();

drop policy if exists "Users can view their own reader avatar" on storage.objects;
create policy "Users can view their own reader avatar"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'reader-avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "Readers can unfollow themselves" on public.reader_follows;
drop policy if exists "Readers can unfollow themselves outward" on public.reader_follows;
create policy "Readers can unfollow themselves except official account"
  on public.reader_follows for delete to authenticated
  using (
    follower_id = (select auth.uid())
    and followed_id <> '70c70f60-5e28-42bd-9054-5077dc2ce27f'::uuid
  );
