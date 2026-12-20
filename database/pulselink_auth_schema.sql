create extension if not exists "pgcrypto";

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  phone text not null unique,
  password_hash text not null,
  blood_group text not null,
  city text not null,
  privacy_mode text not null default 'masked',
  two_factor_enabled boolean not null default false,
  is_verified boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists auth_login_audit (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete set null,
  phone text not null,
  event_type text not null check (event_type in ('signup', 'login_success', 'login_failed', 'logout')),
  auth_method text not null default 'password+otp',
  device_label text,
  created_at timestamptz not null default now()
);

create index if not exists idx_audit_phone_time on auth_login_audit (phone, created_at desc);
create index if not exists idx_audit_user_time on auth_login_audit (user_id, created_at desc);
