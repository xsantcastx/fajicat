-- Instagram → gallery sync.
-- instagram_media: every post/reel/story pulled from @faji_cat, copied to
-- Vercel Blob. Nothing shows on /galeria until an admin approves it.
-- instagram_account: the connected account's long-lived token (server only).

do $$ begin
  create type public.gallery_status as enum ('pending', 'approved', 'hidden');
exception when duplicate_object then null; end $$;

create table if not exists public.instagram_media (
  id uuid primary key default gen_random_uuid(),
  ig_id text not null unique,              -- Instagram media id (carousel children use their own id)
  source text not null default 'post',     -- 'post' | 'story'
  media_type text not null,                -- 'image' | 'video'
  url text not null,                       -- Blob URL of the image / video file
  poster_url text,                         -- Blob URL of the video thumbnail
  width int not null default 1080,
  height int not null default 1350,
  caption text,
  permalink text,
  taken_at timestamptz,
  status public.gallery_status not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists instagram_media_status_taken
  on public.instagram_media (status, taken_at desc);

drop trigger if exists trg_instagram_media_updated on public.instagram_media;
create trigger trg_instagram_media_updated before update on public.instagram_media
  for each row execute function public.set_updated_at();

alter table public.instagram_media enable row level security;

drop policy if exists "instagram_media public approved" on public.instagram_media;
create policy "instagram_media public approved" on public.instagram_media
  for select using (status = 'approved');

drop policy if exists "instagram_media admin all" on public.instagram_media;
create policy "instagram_media admin all" on public.instagram_media
  for all using (public.is_admin()) with check (public.is_admin());

-- Single row (id = 1). Only the service-role client touches it: RLS on, no policies.
create table if not exists public.instagram_account (
  id int primary key default 1 check (id = 1),
  ig_user_id text,
  username text,
  access_token text not null,
  token_expires_at timestamptz,
  last_sync_at timestamptz,
  last_sync_error text,
  updated_at timestamptz not null default now()
);

alter table public.instagram_account enable row level security;
