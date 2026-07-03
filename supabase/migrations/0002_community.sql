-- ===========================================================================
-- clav · Anonymous Garden (community)
--
-- A gentle, anonymous community wall: short gratitude / encouragement posts,
-- positive-only reactions, and lightweight moderation (report → soft-hide).
-- Everyone participates via Supabase anonymous auth, so posts are owned (for
-- edit/delete + rate care) but never identify anyone.
-- ===========================================================================

-- --- posts -----------------------------------------------------------------
create table if not exists public.garden_posts (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users (id) on delete cascade,
  body         text not null check (char_length(body) between 1 and 280),
  tag          text not null default 'gratitude' check (tag in ('gratitude', 'encouragement')),
  hidden       boolean not null default false,
  report_count int not null default 0,
  created_at   timestamptz not null default now()
);
create index if not exists garden_posts_created_idx on public.garden_posts (created_at desc);

-- --- reactions (one positive reaction per user per post) -------------------
create table if not exists public.post_reactions (
  post_id    uuid not null references public.garden_posts (id) on delete cascade,
  user_id    uuid not null references auth.users (id) on delete cascade,
  kind       text not null check (kind in ('heart', 'hug', 'sprout', 'star')),
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);
create index if not exists post_reactions_post_idx on public.post_reactions (post_id);

-- --- reports (one per user per post) ---------------------------------------
create table if not exists public.post_reports (
  post_id    uuid not null references public.garden_posts (id) on delete cascade,
  user_id    uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

-- --- moderation: soft-hide after enough reports ----------------------------
create or replace function public.handle_post_report()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.garden_posts
     set report_count = report_count + 1,
         hidden = (report_count + 1) >= 3
   where id = new.post_id;
  return new;
end;
$$;

drop trigger if exists on_post_report on public.post_reports;
create trigger on_post_report
  after insert on public.post_reports
  for each row execute function public.handle_post_report();

-- --- Row-Level Security ----------------------------------------------------
alter table public.garden_posts enable row level security;
alter table public.post_reactions enable row level security;
alter table public.post_reports enable row level security;

-- posts: anyone signed-in sees non-hidden; you manage only your own
drop policy if exists "read visible posts" on public.garden_posts;
create policy "read visible posts" on public.garden_posts
  for select using (hidden = false or auth.uid() = user_id);

drop policy if exists "insert own posts" on public.garden_posts;
create policy "insert own posts" on public.garden_posts
  for insert with check (auth.uid() = user_id);

drop policy if exists "update own posts" on public.garden_posts;
create policy "update own posts" on public.garden_posts
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "delete own posts" on public.garden_posts;
create policy "delete own posts" on public.garden_posts
  for delete using (auth.uid() = user_id);

-- reactions: counts are public; you write only your own
drop policy if exists "read reactions" on public.post_reactions;
create policy "read reactions" on public.post_reactions for select using (true);

drop policy if exists "write own reactions" on public.post_reactions;
create policy "write own reactions" on public.post_reactions
  for insert with check (auth.uid() = user_id);

drop policy if exists "update own reactions" on public.post_reactions;
create policy "update own reactions" on public.post_reactions
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "delete own reactions" on public.post_reactions;
create policy "delete own reactions" on public.post_reactions
  for delete using (auth.uid() = user_id);

-- reports: you write only your own; you can see only your own
drop policy if exists "insert own reports" on public.post_reports;
create policy "insert own reports" on public.post_reports
  for insert with check (auth.uid() = user_id);

drop policy if exists "read own reports" on public.post_reports;
create policy "read own reports" on public.post_reports
  for select using (auth.uid() = user_id);

-- --- aggregated feed view (RLS-aware) --------------------------------------
drop view if exists public.garden_feed;
create view public.garden_feed
with (security_invoker = true)
as
  select
    p.id,
    p.user_id,
    p.body,
    p.tag,
    p.created_at,
    coalesce(
      jsonb_object_agg(rc.kind, rc.cnt) filter (where rc.kind is not null),
      '{}'::jsonb
    ) as reactions,
    coalesce(sum(rc.cnt), 0)::int as reaction_total
  from public.garden_posts p
  left join (
    select post_id, kind, count(*)::int as cnt
    from public.post_reactions
    group by post_id, kind
  ) rc on rc.post_id = p.id
  where p.hidden = false
  group by p.id;

grant select on public.garden_feed to anon, authenticated;

-- --- realtime --------------------------------------------------------------
do $$
begin
  alter publication supabase_realtime add table public.garden_posts;
exception when duplicate_object then null;
end $$;
do $$
begin
  alter publication supabase_realtime add table public.post_reactions;
exception when duplicate_object then null;
end $$;
