alter table private.reader_feed_post_events enable row level security;
revoke all on private.reader_feed_post_events from public,anon,authenticated;
