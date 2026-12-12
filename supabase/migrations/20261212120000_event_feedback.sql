-- Event feedback from the club website's /feedback page.
--
-- Visitors (anon) can only INSERT a rating. Nobody can read individual rows
-- through the public API; the club reads them in the Supabase dashboard.
-- Event pages show the public aggregate from the event_rating_summary view.

create table if not exists public.event_feedback (
  id            bigint generated always as identity primary key,
  event_slug    text        not null check (event_slug ~ '^[a-z0-9][a-z0-9-]{0,79}$'),
  overall       smallint    not null check (overall between 1 and 5),
  content       smallint             check (content between 1 and 5),
  organisation  smallint             check (organisation between 1 and 5),
  recommend     text                 check (recommend in ('yes', 'maybe', 'no')),
  comment       text                 check (char_length(comment) <= 3200),
  created_at    timestamptz not null default now()
);

create index if not exists event_feedback_event_slug_idx on public.event_feedback (event_slug);

alter table public.event_feedback enable row level security;

drop policy if exists "anyone can submit feedback" on public.event_feedback;
create policy "anyone can submit feedback"
  on public.event_feedback
  for insert
  to anon, authenticated
  with check (true);

-- No select/update/delete policies: rows are write-only for the public.
revoke all on public.event_feedback from anon, authenticated;
grant insert (event_slug, overall, content, organisation, recommend, comment) on public.event_feedback to anon, authenticated;

-- Public, aggregate-only view. It runs with the owner's rights, so it can
-- count rows that anon itself cannot select, but it exposes only totals.
create or replace view public.event_rating_summary as
select
  event_slug,
  round(avg(overall)::numeric, 2)            as average_rating,
  count(*)::int                              as ratings,
  count(*) filter (where overall = 5)::int   as five,
  count(*) filter (where overall = 4)::int   as four,
  count(*) filter (where overall = 3)::int   as three,
  count(*) filter (where overall = 2)::int   as two,
  count(*) filter (where overall = 1)::int   as one
from public.event_feedback
group by event_slug;

grant select on public.event_rating_summary to anon, authenticated;
