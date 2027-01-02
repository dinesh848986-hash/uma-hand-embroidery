-- =============================================================================
-- Uma Hand Embroidery — Supabase PostgreSQL Schema & Row Level Security (RLS)
-- =============================================================================
-- Run this entire script in your Supabase Dashboard -> SQL Editor.
-- Tables:
--   1. public.hoops              (public read, owner write)
--   2. public.encrypted_notes    (owner only — zero-knowledge E2EE ciphertext)
--   3. public.custom_inquiries   (public insert, owner read/update/delete)
-- Storage:
--   - bucket: hoop-photos        (public read, owner upload/update/delete)
--
-- IMPORTANT: Replace OWNER_EMAIL check or configure your single artist account
-- in Supabase Auth -> Users -> Add user. After creating your user, you can also
-- restrict write policies strictly to your account UUID using public.app_admins.
-- =============================================================================

create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- 0. Owner / Admin Allowlist
--    Using an allowlist ensures only Uma's authenticated Supabase account can
--    modify hoops, read custom inquiries, upload photos, or access the vault
--    (even if public signups were accidentally left enabled in Supabase Auth).
-- -----------------------------------------------------------------------------
create table if not exists public.studio_owners (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.studio_owners enable row level security;

create policy "Owners can view their own studio_owners entry"
  on public.studio_owners
  for select
  to authenticated
  using (auth.uid() = user_id);

-- Helper function used across RLS policies
create or replace function public.is_studio_owner()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.studio_owners
    where user_id = auth.uid()
  );
$$;

-- -----------------------------------------------------------------------------
-- 1. public.hoops (Portfolio Gallery & Project Tracker)
-- -----------------------------------------------------------------------------
create table if not exists public.hoops (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null check (category in ('Floral', 'Lotus', 'Traditional', 'Custom Gift')),
  image_url text not null,
  instagram_reel_url text,
  hoop_size text not null default '6-inch wooden hoop',
  fabric_type text not null default 'Raw Ivory Cotton Linen',
  colors_used text not null default '',
  description text not null default '',
  status text not null default 'Ready'
    check (status in ('Idea', 'Tracing', 'Stitching', 'Ready', 'Poster')),
  price numeric(10, 2),
  featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists hoops_category_idx on public.hoops (category);
create index if not exists hoops_status_idx on public.hoops (status);
create index if not exists hoops_featured_idx on public.hoops (featured) where featured = true;

alter table public.hoops enable row level security;

create policy "Anyone can view hoops"
  on public.hoops
  for select
  to anon, authenticated
  using (true);

create policy "Only studio owner can insert hoops"
  on public.hoops
  for insert
  to authenticated
  with check (public.is_studio_owner());

create policy "Only studio owner can update hoops"
  on public.hoops
  for update
  to authenticated
  using (public.is_studio_owner())
  with check (public.is_studio_owner());

create policy "Only studio owner can delete hoops"
  on public.hoops
  for delete
  to authenticated
  using (public.is_studio_owner());

-- Keep updated_at fresh
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_hoops_updated_at on public.hoops;
create trigger set_hoops_updated_at
  before update on public.hoops
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 2. public.encrypted_notes (Zero-Knowledge E2EE Private Vault)
--    Encrypted inside the browser with Web Crypto API:
--      AES-GCM 256-bit + PBKDF2-SHA256 (250,000 iterations, per-note salt).
--    ONLY ciphertext, iv, and salt are stored here. Never plaintext.
-- -----------------------------------------------------------------------------
create table if not exists public.encrypted_notes (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  ciphertext text not null,
  iv text not null,
  salt text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists encrypted_notes_owner_idx on public.encrypted_notes (owner_id, created_at desc);

alter table public.encrypted_notes enable row level security;

create policy "Only owner can select own encrypted notes"
  on public.encrypted_notes
  for select
  to authenticated
  using (public.is_studio_owner() and auth.uid() = owner_id);

create policy "Only owner can insert own encrypted notes"
  on public.encrypted_notes
  for insert
  to authenticated
  with check (public.is_studio_owner() and auth.uid() = owner_id);

create policy "Only owner can update own encrypted notes"
  on public.encrypted_notes
  for update
  to authenticated
  using (public.is_studio_owner() and auth.uid() = owner_id)
  with check (public.is_studio_owner() and auth.uid() = owner_id);

create policy "Only owner can delete own encrypted notes"
  on public.encrypted_notes
  for delete
  to authenticated
  using (public.is_studio_owner() and auth.uid() = owner_id);

drop trigger if exists set_encrypted_notes_updated_at on public.encrypted_notes;
create trigger set_encrypted_notes_updated_at
  before update on public.encrypted_notes
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 3. public.custom_inquiries (Custom Order / Contact Requests)
-- -----------------------------------------------------------------------------
create table if not exists public.custom_inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  contact_info text not null default '',
  delivery_address text not null default '',
  occasion text not null default 'Custom Gift',
  preferred_colors text not null default '',
  hoop_size text not null default '6-inch wooden hoop',
  message text not null,
  status text not null default 'New'
    check (status in ('New', 'In Progress', 'Completed')),
  created_at timestamptz not null default now()
);

create index if not exists custom_inquiries_created_idx on public.custom_inquiries (created_at desc);

alter table public.custom_inquiries enable row level security;

create policy "Visitors can submit custom inquiries"
  on public.custom_inquiries
  for insert
  to anon, authenticated
  with check (
    char_length(trim(name)) between 1 and 120
    and char_length(trim(message)) between 3 and 2000
  );

create policy "Only studio owner can view custom inquiries"
  on public.custom_inquiries
  for select
  to authenticated
  using (public.is_studio_owner());

create policy "Only studio owner can update custom inquiries"
  on public.custom_inquiries
  for update
  to authenticated
  using (public.is_studio_owner())
  with check (public.is_studio_owner());

create policy "Only studio owner can delete custom inquiries"
  on public.custom_inquiries
  for delete
  to authenticated
  using (public.is_studio_owner());

-- -----------------------------------------------------------------------------
-- 4. Storage Bucket: hoop-photos (Public read, owner write)
-- -----------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('hoop-photos', 'hoop-photos', true)
on conflict (id) do nothing;

create policy "Public can view hoop photos"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'hoop-photos');

create policy "Only studio owner can upload hoop photos"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'hoop-photos' and public.is_studio_owner());

create policy "Only studio owner can update hoop photos"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'hoop-photos' and public.is_studio_owner());

create policy "Only studio owner can delete hoop photos"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'hoop-photos' and public.is_studio_owner());

-- =============================================================================
-- FINAL ONE-TIME STEP AFTER CREATING UMA'S AUTH USER:
-- In Supabase Dashboard -> Authentication -> Users -> Add user (email/password).
-- Then run (replacing the email below):
--
--   insert into public.studio_owners (user_id)
--   select id from auth.users where email = 'uma@example.com'
--   on conflict (user_id) do nothing;
--
-- Tip: Disable public signups under Authentication -> Providers -> Email
-- if this site is strictly for one artist!
--
-- UPGRADING AN EXISTING DATABASE?
-- Run these lines in SQL Editor to update hoops categories/statuses and inquiries:
--
--   alter table public.hoops drop constraint if exists hoops_category_check;
--   update public.hoops set category = 'Lotus' where category = 'Lotus & Traditional';
--   update public.hoops set category = 'Custom Gift' where category = 'Custom Gifts';
--   alter table public.hoops
--     add constraint hoops_category_check
--     check (category in ('Floral', 'Lotus', 'Traditional', 'Custom Gift'));
--
--   alter table public.hoops drop constraint if exists hoops_status_check;
--   update public.hoops set status = 'Ready' where status = 'Ready / Posted';
--   alter table public.hoops
--     add constraint hoops_status_check
--     check (status in ('Idea', 'Tracing', 'Stitching', 'Ready', 'Poster'));
--   alter table public.hoops
--     add column if not exists price numeric(10, 2);
--
--   alter table public.custom_inquiries
--     add column if not exists delivery_address text not null default '';
--
--   alter table public.custom_inquiries
--     drop constraint if exists custom_inquiries_status_check;
--
--   update public.custom_inquiries set status = 'In Progress' where status in ('Replied', 'Booked');
--   update public.custom_inquiries set status = 'Completed' where status = 'Archived';
--
--   alter table public.custom_inquiries
--     add constraint custom_inquiries_status_check
--     check (status in ('New', 'In Progress', 'Completed'));
-- =============================================================================

