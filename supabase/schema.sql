-- Run this in Supabase Dashboard → SQL Editor → New query → Run
-- Then add to .env.local:
--   NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
--   SUPABASE_SERVICE_ROLE_KEY=eyJ...  (Settings → API → service_role — server only, never commit)

create table if not exists public.saved_trips (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  title text not null default 'Trip',
  destination text,
  messages jsonb not null
);

create index if not exists saved_trips_created_at_idx on public.saved_trips (created_at desc);

comment on table public.saved_trips is 'Chat transcripts saved from Travel AI Guide (service role inserts).';
