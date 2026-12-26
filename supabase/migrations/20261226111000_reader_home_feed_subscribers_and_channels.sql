alter table public.reader_creator_subscriptions
  add column if not exists source_post_id uuid references public.reader_feed_posts(id) on delete set null;

create index if not exists reader_creator_subscriptions_source_post_idx
  on public.reader_creator_subscriptions(creator_id, source_post_id, status)
  where source_post_id is not null;

alter table public.reader_chat_groups
  add column if not exists creator_id uuid references auth.users(id) on delete cascade,
  add column if not exists channel_type text not null default 'group';

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname='reader_chat_groups_channel_type_check'
      and conrelid='public.reader_chat_groups'::regclass
  ) then
    alter table public.reader_chat_groups
      add constraint reader_chat_groups_channel_type_check
      check (channel_type in ('group','subscriber'));
  end if;
end;
$$;

create unique index if not exists reader_chat_groups_creator_subscriber_channel_uidx
  on public.reader_chat_groups(creator_id)
  where channel_type='subscriber' and creator_id is not null;

create or replace function private.ensure_reader_creator_chat_channel(target_creator_id uuid)
returns uuid language plpgsql security definer set search_path = ''
as $function$
declare channel_id uuid; creator_name text;
begin
  if target_creator_id is null then raise exception 'A creator account is required.'; end if;
  select coalesce(nullif(btrim(p.display_name),''),'Voiceoftaade reader') into creator_name
  from public.profiles p where p.id=target_creator_id;
  if creator_name is null then raise exception 'The creator profile is unavailable.'; end if;
  insert into public.reader_chat_groups(name,description,created_by,creator_id,channel_type,status)
  values(left(creator_name || ' Subscriber Chat',80),'Private conversations for active subscribers.',
    target_creator_id,target_creator_id,'subscriber','active')
  on conflict (creator_id) where channel_type='subscriber' and creator_id is not null do nothing;
  select g.id into channel_id from public.reader_chat_groups g
  where g.creator_id=target_creator_id and g.channel_type='subscriber' and g.status='active' limit 1;
  if channel_id is null then raise exception 'The subscriber channel could not be created.'; end if;
  insert into public.reader_chat_group_members(group_id,user_id,role)
  values(channel_id,target_creator_id,'admin') on conflict (group_id,user_id) do nothing;
  return channel_id;
end;
$function$;
revoke all on function private.ensure_reader_creator_chat_channel(uuid) from public,anon,authenticated;

create or replace function private.sync_reader_creator_subscription_chat_membership()
returns trigger language plpgsql security definer set search_path = ''
as $function$
declare target_creator uuid; target_subscriber uuid; channel_id uuid;
begin
  if tg_op='DELETE' then
    target_creator:=old.creator_id; target_subscriber:=old.subscriber_id;
    select g.id into channel_id from public.reader_chat_groups g
    where g.creator_id=target_creator and g.channel_type='subscriber' limit 1;
    if channel_id is not null then
      delete from public.reader_chat_group_members where group_id=channel_id and user_id=target_subscriber;
    end if;
    return old;
  end if;
  target_creator:=new.creator_id; target_subscriber:=new.subscriber_id;
  if new.status='active' then
    channel_id:=private.ensure_reader_creator_chat_channel(target_creator);
    insert into public.reader_chat_group_members(group_id,user_id,role)
    values(channel_id,target_subscriber,'member') on conflict (group_id,user_id) do nothing;
  else
    select g.id into channel_id from public.reader_chat_groups g
    where g.creator_id=target_creator and g.channel_type='subscriber' limit 1;
    if channel_id is not null then
      delete from public.reader_chat_group_members where group_id=channel_id and user_id=target_subscriber;
    end if;
  end if;
  return new;
end;
$function$;
revoke all on function private.sync_reader_creator_subscription_chat_membership() from public,anon,authenticated;
drop trigger if exists sync_reader_creator_subscription_chat_membership on public.reader_creator_subscriptions;
create trigger sync_reader_creator_subscription_chat_membership
after insert or update or delete on public.reader_creator_subscriptions
for each row execute function private.sync_reader_creator_subscription_chat_membership();

create or replace function public.subscribe_to_reader_from_post(target_creator_id uuid,target_post_id uuid default null)
returns boolean language plpgsql security definer set search_path = ''
as $function$
declare actor uuid:=auth.uid(); post_author uuid; post_visibility text;
begin
  if actor is null then raise exception 'Sign in to subscribe to a creator.' using errcode='42501'; end if;
  if target_creator_id is null or target_creator_id=actor then
    raise exception 'You cannot subscribe to your own account.' using errcode='22023';
  end if;
  if target_post_id is not null then
    select p.author_id,p.visibility into post_author,post_visibility
    from public.reader_feed_posts p where p.id=target_post_id;
    if post_author is null or post_author<>target_creator_id then raise exception 'This post is not published by that creator.'; end if;
    if not (post_visibility='public' or (
      post_visibility='followers' and exists(
        select 1 from public.reader_follows f where f.follower_id=actor and f.followed_id=target_creator_id
      )
    )) then raise exception 'This post is not available to your account.' using errcode='42501'; end if;
  elsif not private.can_view_reader_profile(target_creator_id) then
    raise exception 'This reader profile is not available to your account.' using errcode='42501';
  end if;
  insert into public.reader_creator_subscriptions(creator_id,subscriber_id,tier,status,pledge_amount_minor,source_post_id)
  values(target_creator_id,actor,'free','active',null,target_post_id)
  on conflict (creator_id,subscriber_id) do update
    set status='active',
        source_post_id=coalesce(public.reader_creator_subscriptions.source_post_id,excluded.source_post_id),
        updated_at=now()
    where public.reader_creator_subscriptions.tier='free';
  return exists(select 1 from public.reader_creator_subscriptions s
    where s.creator_id=target_creator_id and s.subscriber_id=actor and s.status='active');
end;
$function$;
revoke all on function public.subscribe_to_reader_from_post(uuid,uuid) from public,anon;
grant execute on function public.subscribe_to_reader_from_post(uuid,uuid) to authenticated;

create or replace function public.get_reader_feed_post_subscription_attribution(target_post_id uuid)
returns bigint language plpgsql stable security definer set search_path = ''
as $function$
declare actor uuid:=auth.uid(); post_author uuid; conversions bigint;
begin
  if actor is null then raise exception 'Sign in to view post insights.' using errcode='42501'; end if;
  select p.author_id into post_author from public.reader_feed_posts p where p.id=target_post_id;
  if post_author is null or post_author<>actor then
    raise exception 'Only the post author can view subscriber attribution.' using errcode='42501';
  end if;
  select count(*)::bigint into conversions from public.reader_creator_subscriptions s
  where s.creator_id=actor and s.source_post_id=target_post_id and s.status='active';
  return coalesce(conversions,0);
end;
$function$;
revoke all on function public.get_reader_feed_post_subscription_attribution(uuid) from public,anon;
grant execute on function public.get_reader_feed_post_subscription_attribution(uuid) to authenticated;

do $$
declare creator record; channel_id uuid; subscriber record;
begin
  for creator in select distinct s.creator_id from public.reader_creator_subscriptions s where s.status='active'
  loop
    channel_id:=private.ensure_reader_creator_chat_channel(creator.creator_id);
    for subscriber in select s.subscriber_id from public.reader_creator_subscriptions s
      where s.creator_id=creator.creator_id and s.status='active'
    loop
      insert into public.reader_chat_group_members(group_id,user_id,role)
      values(channel_id,subscriber.subscriber_id,'member') on conflict (group_id,user_id) do nothing;
    end loop;
  end loop;
end;
$$;
