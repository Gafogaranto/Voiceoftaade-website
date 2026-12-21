
alter table public.reader_profile_privacy
  add column if not exists share_profile_visits boolean not null default false;

create table if not exists private.reader_profile_view_events (
  profile_id uuid not null references auth.users(id) on delete cascade,
  viewer_id uuid not null references auth.users(id) on delete cascade,
  viewed_on date not null default (now() at time zone 'utc')::date,
  first_viewed_at timestamptz not null default now(),
  last_viewed_at timestamptz not null default now(),
  view_count integer not null default 1 check (view_count > 0),
  primary key (profile_id, viewer_id, viewed_on),
  check (profile_id <> viewer_id)
);

alter table private.reader_profile_view_events enable row level security;
revoke all on table private.reader_profile_view_events from public, anon, authenticated;

create or replace function private.track_reader_profile_view(target_profile_id uuid)
returns boolean language plpgsql security definer set search_path = ''
as $$
declare v_viewer uuid := auth.uid();
begin
  if v_viewer is null or target_profile_id is null or target_profile_id = v_viewer then return false; end if;
  if not private.can_view_reader_profile(target_profile_id) then return false; end if;
  if not exists (select 1 from public.reader_profile_privacy p where p.user_id=v_viewer and p.share_profile_visits=true) then return false; end if;
  insert into private.reader_profile_view_events(profile_id,viewer_id,viewed_on,first_viewed_at,last_viewed_at,view_count)
  values(target_profile_id,v_viewer,(now() at time zone 'utc')::date,now(),now(),1)
  on conflict(profile_id,viewer_id,viewed_on) do update
  set last_viewed_at=excluded.last_viewed_at,view_count=private.reader_profile_view_events.view_count+1;
  return true;
end;
$$;

create or replace function public.track_reader_profile_view(target_profile_id uuid)
returns boolean language sql security invoker set search_path = ''
as $$ select private.track_reader_profile_view(target_profile_id); $$;

create or replace function private.get_reader_profile_insights(target_profile_id uuid)
returns jsonb language plpgsql stable security definer set search_path = ''
as $$
declare v_user uuid := auth.uid(); v_result jsonb;
begin
  if v_user is null or v_user <> target_profile_id then
    raise exception 'You can only view your own creator insights' using errcode='42501';
  end if;
  select jsonb_build_object(
    'profile_views_30d',coalesce((select sum(e.view_count)::bigint from private.reader_profile_view_events e where e.profile_id=target_profile_id and e.viewed_on >= (now() at time zone 'utc')::date-29),0),
    'unique_viewers_30d',coalesce((select count(distinct e.viewer_id)::bigint from private.reader_profile_view_events e where e.profile_id=target_profile_id and e.viewed_on >= (now() at time zone 'utc')::date-29),0),
    'recent_viewers',coalesce((select jsonb_agg(x.viewer order by x.last_seen desc) from (
      select jsonb_build_object('id',p.id,'display_name',coalesce(p.display_name,'Voiceoftaade reader'),'username',p.username,'avatar_url',p.avatar_url,'last_viewed_at',v.last_seen,'views_30d',v.views_30d) as viewer,v.last_seen
      from (select e.viewer_id,max(e.last_viewed_at) as last_seen,sum(e.view_count)::bigint as views_30d from private.reader_profile_view_events e where e.profile_id=target_profile_id and e.viewed_on >= (now() at time zone 'utc')::date-29 group by e.viewer_id order by max(e.last_viewed_at) desc limit 50) v
      join public.profiles p on p.id=v.viewer_id
    ) x),'[]'::jsonb),
    'subscribers',coalesce((select jsonb_agg(x.subscriber order by x.created_at desc) from (
      select jsonb_build_object('id',p.id,'display_name',coalesce(p.display_name,'Voiceoftaade reader'),'username',p.username,'avatar_url',p.avatar_url,'tier',s.tier,'since',s.created_at) as subscriber,s.created_at
      from public.reader_creator_subscriptions s join public.profiles p on p.id=s.subscriber_id
      where s.creator_id=target_profile_id and s.status='active' order by s.created_at desc limit 100
    ) x),'[]'::jsonb),
    'free_subscribers',(select count(*)::bigint from public.reader_creator_subscriptions s where s.creator_id=target_profile_id and s.status='active' and s.tier='free'),
    'paid_subscribers',(select count(*)::bigint from public.reader_creator_subscriptions s where s.creator_id=target_profile_id and s.status='active' and s.tier='paid')
  ) into v_result;
  return v_result;
end;
$$;

create or replace function public.get_reader_profile_insights(target_profile_id uuid)
returns jsonb language sql stable security invoker set search_path = ''
as $$ select private.get_reader_profile_insights(target_profile_id); $$;

create or replace function private.set_reader_follow(target_user_id uuid,should_follow boolean)
returns boolean language plpgsql security definer set search_path = ''
as $$
declare v_user uuid:=auth.uid();
begin
  if v_user is null then raise exception 'Sign in to manage reader connections' using errcode='42501'; end if;
  if target_user_id is null or target_user_id=v_user then raise exception 'You cannot follow your own account' using errcode='22023'; end if;
  if should_follow then
    insert into public.reader_follows(follower_id,followed_id) values(v_user,target_user_id) on conflict(follower_id,followed_id) do nothing;
  else
    if target_user_id='70c70f60-5e28-42bd-9054-5077dc2ce27f'::uuid then raise exception 'The official Voiceoftaade account must remain followed' using errcode='42501'; end if;
    delete from public.reader_follows where follower_id=v_user and followed_id=target_user_id;
  end if;
  return exists(select 1 from public.reader_follows where follower_id=v_user and followed_id=target_user_id);
end;
$$;

create or replace function public.set_reader_follow(target_user_id uuid,should_follow boolean)
returns boolean language sql security invoker set search_path = ''
as $$ select private.set_reader_follow(target_user_id,should_follow); $$;

create or replace function private.get_reader_creator_subscription_total(target_creator_id uuid)
returns bigint language sql stable security definer set search_path = ''
as $$ select count(*)::bigint from public.reader_creator_subscriptions s where s.creator_id=target_creator_id and s.status='active'; $$;

drop function if exists public.get_reader_creator_subscription_counts(uuid);
create function public.get_reader_creator_subscription_counts(target_creator_id uuid)
returns table(total_subscribers bigint) language sql stable security invoker set search_path = ''
as $$ select private.get_reader_creator_subscription_total(target_creator_id); $$;

grant usage on schema private to anon,authenticated;
grant execute on function private.track_reader_profile_view(uuid) to authenticated;
grant execute on function private.get_reader_profile_insights(uuid) to authenticated;
grant execute on function private.set_reader_follow(uuid,boolean) to authenticated;
grant execute on function private.get_reader_creator_subscription_total(uuid) to anon,authenticated;
revoke all on function public.track_reader_profile_view(uuid) from public,anon;
revoke all on function public.get_reader_profile_insights(uuid) from public,anon;
revoke all on function public.set_reader_follow(uuid,boolean) from public,anon;
grant execute on function public.track_reader_profile_view(uuid) to authenticated;
grant execute on function public.get_reader_profile_insights(uuid) to authenticated;
grant execute on function public.set_reader_follow(uuid,boolean) to authenticated;
revoke all on function public.get_reader_creator_subscription_counts(uuid) from public;
grant execute on function public.get_reader_creator_subscription_counts(uuid) to anon,authenticated;

-- Retire the previous helper that returned public free/paid subscription breakdowns.
drop function if exists private.get_reader_creator_subscription_counts(uuid);
