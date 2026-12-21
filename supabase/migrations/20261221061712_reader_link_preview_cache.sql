create table if not exists public.reader_link_previews(
 canonical_url text primary key check(length(canonical_url)<=2048),
 resolved_url text not null check(length(resolved_url)<=2048),
 title text not null check(length(title)<=240),
 description text not null default '' check(length(description)<=420),
 image_url text,
 site_name text not null default '' check(length(site_name)<=120),
 fetched_at timestamptz not null default now(),
 expires_at timestamptz not null
);
alter table public.reader_link_previews enable row level security;
revoke all on public.reader_link_previews from anon,authenticated;
grant select on public.reader_link_previews to anon,authenticated;
create policy "Link previews are publicly readable" on public.reader_link_previews for select to anon,authenticated using(true);
create index if not exists reader_link_previews_expiry_idx on public.reader_link_previews(expires_at);
