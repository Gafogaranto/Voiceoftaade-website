create or replace function private.get_reader_feed_post_attribution(target_post_id uuid)
returns table(top_campaigns jsonb,top_link_hosts jsonb)
language plpgsql stable security definer set search_path='' as $function$
declare post_author uuid;
begin
 select p.author_id into post_author from public.reader_feed_posts p where p.id=target_post_id;
 if post_author is null or auth.uid() is null or auth.uid()<>post_author then
  raise exception 'Only the post author can view post attribution.' using errcode='42501';
 end if;
 return query select
  coalesce((select jsonb_agg(jsonb_build_object('source',c.utm_source,'medium',c.utm_medium,'campaign',c.utm_campaign,'visits',c.visits) order by c.visits desc)
   from (select e.utm_source,e.utm_medium,e.utm_campaign,count(*) visits
    from private.reader_feed_post_events e where e.post_id=target_post_id and e.event_type='impression'
     and (e.utm_source is not null or e.utm_medium is not null or e.utm_campaign is not null)
    group by e.utm_source,e.utm_medium,e.utm_campaign order by count(*) desc limit 8) c),'[]'::jsonb),
  coalesce((select jsonb_agg(jsonb_build_object('host',l.link_host,'clicks',l.clicks) order by l.clicks desc)
   from (select e2.link_host,count(*) clicks from private.reader_feed_post_events e2
    where e2.post_id=target_post_id and e2.event_type='outbound_click' and e2.link_host is not null
    group by e2.link_host order by count(*) desc limit 8) l),'[]'::jsonb);
end;$function$;
revoke all on function private.get_reader_feed_post_attribution(uuid) from public,anon;
grant execute on function private.get_reader_feed_post_attribution(uuid) to authenticated;
create or replace function public.get_reader_feed_post_attribution(target_post_id uuid)
returns table(top_campaigns jsonb,top_link_hosts jsonb)
language sql stable security invoker set search_path='' as $function$
 select * from private.get_reader_feed_post_attribution(target_post_id);
$function$;
revoke all on function public.get_reader_feed_post_attribution(uuid) from public,anon;
grant execute on function public.get_reader_feed_post_attribution(uuid) to authenticated;
