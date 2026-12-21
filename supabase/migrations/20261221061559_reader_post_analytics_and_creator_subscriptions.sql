create table if not exists private.reader_feed_post_events (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.reader_feed_posts(id) on delete cascade,
  author_id uuid not null references auth.users(id) on delete cascade,
  viewer_id uuid references auth.users(id) on delete set null,
  session_id uuid not null,
  event_type text not null check (event_type in ('impression','outbound_click','share')),
  source_type text not null default 'direct' check (source_type in ('direct','internal','external')),
  referrer_host text, link_host text, utm_source text, utm_medium text, utm_campaign text,
  occurred_at timestamptz not null default now()
);
create index if not exists reader_feed_post_events_post_time_idx on private.reader_feed_post_events(post_id,occurred_at desc);
create index if not exists reader_feed_post_events_author_time_idx on private.reader_feed_post_events(author_id,occurred_at desc);
create unique index if not exists reader_feed_post_events_impression_once_idx on private.reader_feed_post_events(post_id,session_id,event_type) where event_type='impression';
revoke all on private.reader_feed_post_events from public,anon,authenticated;
create or replace function private.track_reader_feed_post_event(
 target_post_id uuid,target_event_type text,target_session_id uuid,target_source_type text default 'direct',
 target_referrer_host text default null,target_link_host text default null,target_utm_source text default null,
 target_utm_medium text default null,target_utm_campaign text default null
) returns boolean language plpgsql security definer set search_path='' as $function$
declare post_author uuid; post_visibility text; current_user_id uuid := auth.uid();
begin
 if target_post_id is null or target_session_id is null or target_event_type not in ('impression','outbound_click','share')
   or target_source_type not in ('direct','internal','external') then return false; end if;
 select p.author_id,p.visibility into post_author,post_visibility from public.reader_feed_posts p where p.id=target_post_id;
 if post_author is null then return false; end if;
 if post_visibility <> 'public' and not (current_user_id=post_author or (post_visibility='followers' and exists(
   select 1 from public.reader_follows f where f.follower_id=current_user_id and f.followed_id=post_author))) then return false; end if;
 if current_user_id=post_author then return false; end if;
 insert into private.reader_feed_post_events(post_id,author_id,viewer_id,session_id,event_type,source_type,referrer_host,link_host,utm_source,utm_medium,utm_campaign)
 values(target_post_id,post_author,current_user_id,target_session_id,target_event_type,target_source_type,
   left(nullif(lower(trim(target_referrer_host)),''),180),left(nullif(lower(trim(target_link_host)),''),180),
   left(nullif(trim(target_utm_source),''),120),left(nullif(trim(target_utm_medium),''),120),left(nullif(trim(target_utm_campaign),''),160))
 on conflict(post_id,session_id,event_type) where event_type='impression' do nothing;
 return true;
end;$function$;
revoke all on function private.track_reader_feed_post_event(uuid,text,uuid,text,text,text,text,text,text) from public;
grant usage on schema private to anon,authenticated;
grant execute on function private.track_reader_feed_post_event(uuid,text,uuid,text,text,text,text,text,text) to anon,authenticated;
create or replace function public.track_reader_feed_post_event(
 target_post_id uuid,target_event_type text,target_session_id uuid,target_source_type text default 'direct',
 target_referrer_host text default null,target_link_host text default null,target_utm_source text default null,
 target_utm_medium text default null,target_utm_campaign text default null
) returns boolean language sql security invoker set search_path='' as $function$
 select private.track_reader_feed_post_event(target_post_id,target_event_type,target_session_id,target_source_type,
 target_referrer_host,target_link_host,target_utm_source,target_utm_medium,target_utm_campaign);
$function$;
revoke all on function public.track_reader_feed_post_event(uuid,text,uuid,text,text,text,text,text,text) from public;
grant execute on function public.track_reader_feed_post_event(uuid,text,uuid,text,text,text,text,text,text) to anon,authenticated;
create or replace function private.get_reader_feed_post_analytics(target_post_id uuid)
returns table(total_impressions bigint,unique_viewers bigint,outbound_clicks bigint,shares bigint,direct_impressions bigint,internal_impressions bigint,external_impressions bigint,top_referrers jsonb,daily_impressions jsonb)
language plpgsql stable security definer set search_path='' as $function$
declare post_author uuid;
begin
 select p.author_id into post_author from public.reader_feed_posts p where p.id=target_post_id;
 if post_author is null or auth.uid() is null or auth.uid()<>post_author then
   raise exception 'Only the post author can view post analytics.' using errcode='42501';
 end if;
 return query select
  count(*) filter(where e.event_type='impression'),
  count(distinct coalesce(e.viewer_id::text,'anon:'||e.session_id::text)) filter(where e.event_type='impression'),
  count(*) filter(where e.event_type='outbound_click'),count(*) filter(where e.event_type='share'),
  count(*) filter(where e.event_type='impression' and e.source_type='direct'),
  count(*) filter(where e.event_type='impression' and e.source_type='internal'),
  count(*) filter(where e.event_type='impression' and e.source_type='external'),
  coalesce((select jsonb_agg(jsonb_build_object('host',r.referrer_host,'views',r.views) order by r.views desc)
   from (select e2.referrer_host,count(*) views from private.reader_feed_post_events e2
    where e2.post_id=target_post_id and e2.event_type='impression' and e2.referrer_host is not null
    group by e2.referrer_host order by count(*) desc limit 8) r),'[]'::jsonb),
  coalesce((select jsonb_agg(jsonb_build_object('day',d.event_day,'views',d.views) order by d.event_day)
   from (select date_trunc('day',e3.occurred_at)::date event_day,count(*) views
    from private.reader_feed_post_events e3 where e3.post_id=target_post_id and e3.event_type='impression'
     and e3.occurred_at>=now()-interval '30 days'
    group by date_trunc('day',e3.occurred_at)::date order by 1) d),'[]'::jsonb)
 from private.reader_feed_post_events e where e.post_id=target_post_id;
end;$function$;
revoke all on function private.get_reader_feed_post_analytics(uuid) from public,anon;
grant execute on function private.get_reader_feed_post_analytics(uuid) to authenticated;
create or replace function public.get_reader_feed_post_analytics(target_post_id uuid)
returns table(total_impressions bigint,unique_viewers bigint,outbound_clicks bigint,shares bigint,direct_impressions bigint,internal_impressions bigint,external_impressions bigint,top_referrers jsonb,daily_impressions jsonb)
language sql stable security invoker set search_path='' as $function$
 select * from private.get_reader_feed_post_analytics(target_post_id);
$function$;
revoke all on function public.get_reader_feed_post_analytics(uuid) from public,anon;
grant execute on function public.get_reader_feed_post_analytics(uuid) to authenticated;

create table if not exists public.reader_creator_subscriptions(
 creator_id uuid not null references auth.users(id) on delete cascade,
 subscriber_id uuid not null references auth.users(id) on delete cascade,
 tier text not null check(tier in ('free','paid')),
 status text not null default 'active' check(status in ('pending','active','cancelled','expired')),
 pledge_amount_minor bigint,currency text not null default 'NGN' check(currency in ('NGN','USD')),
 pledge_frequency text not null default 'monthly' check(pledge_frequency in ('monthly','one_time')),
 provider text,provider_reference text,created_at timestamptz not null default now(),updated_at timestamptz not null default now(),
 primary key(creator_id,subscriber_id),constraint reader_creator_subscription_not_self check(creator_id<>subscriber_id),
 constraint reader_creator_paid_pledge_amount check((tier='free' and pledge_amount_minor is null) or (tier='paid' and pledge_amount_minor is not null and pledge_amount_minor>0))
);
create index if not exists reader_creator_subscriptions_creator_idx on public.reader_creator_subscriptions(creator_id,status,tier);
create index if not exists reader_creator_subscriptions_subscriber_idx on public.reader_creator_subscriptions(subscriber_id,status);
alter table public.reader_creator_subscriptions enable row level security;
revoke all on public.reader_creator_subscriptions from anon,authenticated;
grant select,insert,delete on public.reader_creator_subscriptions to authenticated;
create policy "Readers view creator subscriptions they are party to" on public.reader_creator_subscriptions for select to authenticated
 using(subscriber_id=(select auth.uid()) or creator_id=(select auth.uid()));
create policy "Readers can subscribe to creators for free" on public.reader_creator_subscriptions for insert to authenticated
 with check(subscriber_id=(select auth.uid()) and tier='free' and status='active' and pledge_amount_minor is null);
create policy "Readers can cancel their own free subscriptions" on public.reader_creator_subscriptions for delete to authenticated
 using(subscriber_id=(select auth.uid()) and tier='free' and status='active');
create or replace function private.get_reader_creator_subscription_counts(target_creator_id uuid)
returns table(total_subscribers bigint,free_subscribers bigint,paid_subscribers bigint)
language sql stable security definer set search_path='' as $function$
 select count(*)::bigint,count(*) filter(where tier='free')::bigint,count(*) filter(where tier='paid')::bigint
 from public.reader_creator_subscriptions where creator_id=target_creator_id and status='active';
$function$;
revoke all on function private.get_reader_creator_subscription_counts(uuid) from public;
grant execute on function private.get_reader_creator_subscription_counts(uuid) to anon,authenticated;
create or replace function public.get_reader_creator_subscription_counts(target_creator_id uuid)
returns table(total_subscribers bigint,free_subscribers bigint,paid_subscribers bigint)
language sql stable security invoker set search_path='' as $function$
 select * from private.get_reader_creator_subscription_counts(target_creator_id);
$function$;
revoke all on function public.get_reader_creator_subscription_counts(uuid) from public;
grant execute on function public.get_reader_creator_subscription_counts(uuid) to anon,authenticated;
