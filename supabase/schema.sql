-- Run this in the Supabase SQL Editor.
-- 1) Create a private owner account in Supabase Authentication > Users.
-- 2) Copy that user's UUID and replace OWNER_USER_UUID below.
-- 3) Keep public sign-ups disabled in Authentication settings.

create table if not exists public.gallery_photos (
  id uuid primary key default gen_random_uuid(),
  shot_id text not null check (shot_id in (
    'extreme-long-shot','long-shot','medium-long-shot',
    'medium-close-up','close-up','extreme-close-up'
  )),
  slot integer not null check (slot in (1,2)),
  title text,
  image_url text not null,
  created_at timestamptz not null default now(),
  unique (shot_id, slot)
);

alter table public.gallery_photos enable row level security;

drop policy if exists "Gallery is viewable by everyone" on public.gallery_photos;
create policy "Gallery is viewable by everyone"
on public.gallery_photos for select using (true);

drop policy if exists "Only owner can add photos" on public.gallery_photos;
create policy "Only owner can add photos"
on public.gallery_photos for insert
to authenticated
with check (auth.uid() = 'OWNER_USER_UUID'::uuid);

drop policy if exists "Only owner can update photos" on public.gallery_photos;
create policy "Only owner can update photos"
on public.gallery_photos for update
to authenticated
using (auth.uid() = 'OWNER_USER_UUID'::uuid)
with check (auth.uid() = 'OWNER_USER_UUID'::uuid);

drop policy if exists "Only owner can delete photos" on public.gallery_photos;
create policy "Only owner can delete photos"
on public.gallery_photos for delete
to authenticated
using (auth.uid() = 'OWNER_USER_UUID'::uuid);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('mil-gallery', 'mil-gallery', true, 10485760, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = true;

drop policy if exists "Gallery images are public" on storage.objects;
create policy "Gallery images are public"
on storage.objects for select
using (bucket_id = 'mil-gallery');

drop policy if exists "Only owner can upload gallery images" on storage.objects;
create policy "Only owner can upload gallery images"
on storage.objects for insert to authenticated
with check (bucket_id = 'mil-gallery' and auth.uid() = 'OWNER_USER_UUID'::uuid);

drop policy if exists "Only owner can update gallery images" on storage.objects;
create policy "Only owner can update gallery images"
on storage.objects for update to authenticated
using (bucket_id = 'mil-gallery' and auth.uid() = 'OWNER_USER_UUID'::uuid)
with check (bucket_id = 'mil-gallery' and auth.uid() = 'OWNER_USER_UUID'::uuid);

drop policy if exists "Only owner can delete gallery images" on storage.objects;
create policy "Only owner can delete gallery images"
on storage.objects for delete to authenticated
using (bucket_id = 'mil-gallery' and auth.uid() = 'OWNER_USER_UUID'::uuid);
