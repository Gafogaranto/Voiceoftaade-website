create or replace function private.get_public_reader_feed_author_cards(target_user_ids uuid[])
returns table(id uuid, display_name text, avatar_url text, bio text, created_at timestamptz)
language sql stable security definer set search_path=''
as $$
  select p.id, coalesce(nullif(trim(p.display_name),''),'Voiceoftaade reader'),
         p.avatar_url, coalesce(p.bio,''), p.created_at
  from public.profiles p
  where p.id = any(coalesce(target_user_ids, array[]::uuid[]))
    and (auth.uid() is not null or current_setting('request.jwt.claim.role', true) = 'anon')
    and exists (
      select 1 from public.reader_feed_posts fp
      where fp.author_id = p.id
        and (fp.visibility = 'public'
          or (fp.visibility = 'followers' and (
            fp.author_id = auth.uid()
            or exists (select 1 from public.reader_follows rf
                       where rf.follower_id = auth.uid() and rf.followed_id = p.id)
          )))
    );
$$;
create or replace function private.get_public_reader_feed_profile(target_user_id uuid)
returns table(id uuid, display_name text, avatar_url text, bio text, created_at timestamptz)
language sql stable security definer set search_path=''
as $$
  select p.id, coalesce(nullif(trim(p.display_name),''),'Voiceoftaade reader'),
         p.avatar_url, coalesce(p.bio,''), p.created_at
  from public.profiles p
  where p.id = target_user_id
    and (auth.uid() is not null or current_setting('request.jwt.claim.role', true) = 'anon')
    and exists (
      select 1 from public.reader_feed_posts fp
      where fp.author_id = p.id
        and (fp.visibility = 'public'
          or (fp.visibility = 'followers' and (
            fp.author_id = auth.uid()
            or exists (select 1 from public.reader_follows rf
                       where rf.follower_id = auth.uid() and rf.followed_id = p.id)
          )))
    );
$$;