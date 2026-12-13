-- Rasa — Supabase schema, security policies and storage bucket.
-- Run this once in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.
-- It is written to be idempotent, so re-running it is safe.

-- ---------------------------------------------------------------------------
-- 1. Favourites table
--    One row per (user, meal). Holds the lightweight meal summary plus the
--    twist's personal note and a reference to the uploaded photo.
-- ---------------------------------------------------------------------------
create table if not exists public.favourites (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade default auth.uid(),
  meal_id     text not null,
  name        text not null,
  thumbnail   text,
  note        text,
  photo_path  text,                       -- object path in the recipe-photos bucket
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (user_id, meal_id)
);

-- Keep updated_at fresh on every change.
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists favourites_set_updated_at on public.favourites;
create trigger favourites_set_updated_at
  before update on public.favourites
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 2. Row-Level Security — a user may only see and change their own rows.
-- ---------------------------------------------------------------------------
alter table public.favourites enable row level security;

drop policy if exists "favourites are owner-only (select)" on public.favourites;
create policy "favourites are owner-only (select)"
  on public.favourites for select
  using (auth.uid() = user_id);

drop policy if exists "favourites are owner-only (insert)" on public.favourites;
create policy "favourites are owner-only (insert)"
  on public.favourites for insert
  with check (auth.uid() = user_id);

drop policy if exists "favourites are owner-only (update)" on public.favourites;
create policy "favourites are owner-only (update)"
  on public.favourites for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "favourites are owner-only (delete)" on public.favourites;
create policy "favourites are owner-only (delete)"
  on public.favourites for delete
  using (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- 3. Storage bucket for favourite photos (private).
--    Files are stored under a per-user folder: "<user_id>/<file>.jpg".
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('recipe-photos', 'recipe-photos', false)
on conflict (id) do nothing;

drop policy if exists "recipe photos are owner-only (select)" on storage.objects;
create policy "recipe photos are owner-only (select)"
  on storage.objects for select
  using (bucket_id = 'recipe-photos' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "recipe photos are owner-only (insert)" on storage.objects;
create policy "recipe photos are owner-only (insert)"
  on storage.objects for insert
  with check (bucket_id = 'recipe-photos' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "recipe photos are owner-only (update)" on storage.objects;
create policy "recipe photos are owner-only (update)"
  on storage.objects for update
  using (bucket_id = 'recipe-photos' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "recipe photos are owner-only (delete)" on storage.objects;
create policy "recipe photos are owner-only (delete)"
  on storage.objects for delete
  using (bucket_id = 'recipe-photos' and (storage.foldername(name))[1] = auth.uid()::text);

-- ---------------------------------------------------------------------------
-- 4. Storage bucket for profile photos (public).
--    Public read (so avatars show without signed URLs); each user may only
--    write to their own folder: "<user_id>/avatar.jpg".
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

drop policy if exists "avatars are public (select)" on storage.objects;
create policy "avatars are public (select)"
  on storage.objects for select
  using (bucket_id = 'avatars');

drop policy if exists "avatars are owner-writable (insert)" on storage.objects;
create policy "avatars are owner-writable (insert)"
  on storage.objects for insert
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "avatars are owner-writable (update)" on storage.objects;
create policy "avatars are owner-writable (update)"
  on storage.objects for update
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "avatars are owner-writable (delete)" on storage.objects;
create policy "avatars are owner-writable (delete)"
  on storage.objects for delete
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
