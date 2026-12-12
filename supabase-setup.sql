-- Jalankan sekali di Supabase: SQL Editor -> New query -> tempel semua -> Run.
-- Sebelumnya aktifkan: Authentication -> Sign In / Providers -> "Allow anonymous sign-ins".

-- 1) Tabel testimoni: satu baris per pengunjung (user_id anonim).
create table if not exists public.testimoni (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  name       text check (name is null or char_length(name) <= 60),
  role       text check (role is null or char_length(role) <= 60),
  kind       text not null check (kind in ('text','video')),
  text       text check (text is null or char_length(text) <= 600),
  vid_path   text check (vid_path is null or vid_path ~ '^[A-Za-z0-9_-]+/[A-Za-z0-9._-]+$'),
  cap        text check (cap is null or char_length(cap) <= 140),
  consent    boolean not null check (consent = true),
  created_at timestamptz not null default now(),
  check (
    (kind = 'text'  and char_length(coalesce(text,'')) >= 10) or
    (kind = 'video' and vid_path is not null)
  )
);

alter table public.testimoni enable row level security;

drop policy if exists "testimoni dibaca semua" on public.testimoni;
drop policy if exists "testimoni tulis sendiri" on public.testimoni;
drop policy if exists "testimoni ubah sendiri" on public.testimoni;
drop policy if exists "testimoni hapus sendiri" on public.testimoni;

create policy "testimoni dibaca semua" on public.testimoni
  for select to anon, authenticated using (true);
create policy "testimoni tulis sendiri" on public.testimoni
  for insert to authenticated with check (auth.uid() = user_id);
create policy "testimoni ubah sendiri" on public.testimoni
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "testimoni hapus sendiri" on public.testimoni
  for delete to authenticated using (auth.uid() = user_id);

-- Izin Data API (wajib di proyek Supabase baru; tanpa ini muncul "permission denied for table testimoni").
grant usage on schema public to anon, authenticated;
grant select on public.testimoni to anon, authenticated;
grant insert, update, delete on public.testimoni to authenticated;

-- 2) Bucket video (publik untuk dibaca, maks 25 MB, hanya video).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('testimoni-video', 'testimoni-video', true, 26214400, array['video/*'])
on conflict (id) do update
  set public = true, file_size_limit = 26214400, allowed_mime_types = array['video/*'];

drop policy if exists "video unggah ke folder sendiri" on storage.objects;
drop policy if exists "video hapus milik sendiri" on storage.objects;

create policy "video unggah ke folder sendiri" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'testimoni-video' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "video hapus milik sendiri" on storage.objects
  for delete to authenticated
  using (bucket_id = 'testimoni-video' and (storage.foldername(name))[1] = auth.uid()::text);

-- Moderasi: hapus testimoni tidak pantas lewat Table Editor -> testimoni -> pilih baris -> Delete.
