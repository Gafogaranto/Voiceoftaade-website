-- Public community contributions should have a discoverable, minimal author identity.
-- This does not expose private profile fields or private profile collections.
create or replace function public.get_public_reader_feed_author_cards(target_user_ids uuid[])
returns table(id uuid, display_name text, avatar_url text, bio text, created_at timestamptz)
language sql stable security definer set search_path=''
as $$
  select p.id,
         coalesce(nullif(trim(p.display_name),''),'Voiceoftaade reader'),
         p.avatar_url,
         coalesce(p.bio,''),
         p.created_at
  from public.profiles p
  where p.id = any(coalesce(target_user_ids, array[]::uuid[]))
    and exists (
      select 1 from public.reader_feed_posts fp
      where fp.author_id = p.id and fp.visibility = 'public'
    );
$$;
revoke all on function public.get_public_reader_feed_author_cards(uuid[]) from public;
grant execute on function public.get_public_reader_feed_author_cards(uuid[]) to anon, authenticated;

create or replace function public.get_public_reader_feed_profile(target_user_id uuid)
returns table(id uuid, display_name text, avatar_url text, bio text, created_at timestamptz)
language sql stable security definer set search_path=''
as $$
  select p.id,
         coalesce(nullif(trim(p.display_name),''),'Voiceoftaade reader'),
         p.avatar_url,
         coalesce(p.bio,''),
         p.created_at
  from public.profiles p
  where p.id = target_user_id
    and exists (
      select 1 from public.reader_feed_posts fp
      where fp.author_id = p.id and fp.visibility = 'public'
    );
$$;
revoke all on function public.get_public_reader_feed_profile(uuid) from public;
grant execute on function public.get_public_reader_feed_profile(uuid) to anon, authenticated;
