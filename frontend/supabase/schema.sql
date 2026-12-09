-- UpkaranHub Supabase PostgreSQL Schema
-- Run this SQL in your Supabase project's SQL Editor.

create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) >= 2),
  email text not null unique,
  password text not null,
  role text not null default 'student' check (role in ('student', 'manager')),
  phone text not null default '',
  department text not null default '',
  reset_password_token_hash text,
  reset_password_expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_users_reset_token_hash
  on public.users (reset_password_token_hash);

drop trigger if exists trg_users_updated_at on public.users;
create trigger trg_users_updated_at
  before update on public.users
  for each row execute function public.set_updated_at();

create table if not exists public.resources (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) >= 2),
  category text not null check (category in ('Computing', 'Photography', 'Presentation', 'Audio', 'Design')),
  description text not null check (char_length(trim(description)) >= 5),
  image text not null default '/images/equipment/macbook.jpg',
  location text not null default '',
  available boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_resources_category_available
  on public.resources (category, available);

create index if not exists idx_resources_name
  on public.resources (name);

drop trigger if exists trg_resources_updated_at on public.resources;
create trigger trg_resources_updated_at
  before update on public.resources
  for each row execute function public.set_updated_at();

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  resource_id uuid not null,
  booking_date date not null,
  return_date date not null,
  purpose text not null check (char_length(trim(purpose)) >= 3),
  status text not null default 'Pending' check (status in ('Pending', 'Approved', 'Rejected', 'Completed', 'Cancelled')),
  manager_response text not null default '',
  reviewed_by uuid,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint bookings_user_id_fkey foreign key (user_id) references public.users(id) on delete cascade,
  constraint bookings_resource_id_fkey foreign key (resource_id) references public.resources(id) on delete restrict,
  constraint bookings_reviewed_by_fkey foreign key (reviewed_by) references public.users(id) on delete set null,
  constraint bookings_dates_check check (return_date > booking_date)
);

create index if not exists idx_bookings_user_created
  on public.bookings (user_id, created_at desc);

create index if not exists idx_bookings_status_created
  on public.bookings (status, created_at desc);

create index if not exists idx_bookings_resource_overlap
  on public.bookings (resource_id, status, booking_date, return_date);

drop trigger if exists trg_bookings_updated_at on public.bookings;
create trigger trg_bookings_updated_at
  before update on public.bookings
  for each row execute function public.set_updated_at();

-- Keep tables private from browser anon key; Next.js server routes use SUPABASE_SERVICE_ROLE_KEY.
alter table public.users enable row level security;
alter table public.resources enable row level security;
alter table public.bookings enable row level security;

-- Grant explicit permissions to service_role so Next.js server routes can access tables.
grant usage on schema public to service_role;
grant all privileges on table public.users, public.resources, public.bookings to service_role;
grant all privileges on all sequences in schema public to service_role;
