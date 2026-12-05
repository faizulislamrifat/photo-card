-- Photo Card — Supabase PostgreSQL Schema
-- Run this SQL once inside your Supabase SQL Editor when deploying to production.

create table if not exists public.pc_users (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  identifier text unique not null,
  avatar text,
  bio text,
  password_hash text not null,
  salt text not null,
  plan text not null default 'free',
  license_key text,
  expires_at bigint,
  created_at bigint not null
);

create table if not exists public.pc_licenses (
  id uuid primary key default gen_random_uuid(),
  key text unique not null,
  plan text not null,
  status text not null default 'active',
  customer_name text not null,
  customer_phone text default '',
  payment_method text default 'bkash',
  trx_id text default '',
  amount integer not null default 500,
  max_devices integer not null default 2,
  used_devices jsonb not null default '[]'::jsonb,
  created_at bigint not null,
  expires_at bigint,
  note text default ''
);

create table if not exists public.pc_payment_orders (
  id uuid primary key default gen_random_uuid(),
  plan_name text not null,
  plan text not null,
  amount integer not null,
  method text not null,
  customer_name text not null,
  customer_phone text default '',
  trx_id text default '',
  status text not null default 'pending',
  license_key text,
  created_at bigint not null
);

alter table public.pc_users enable row level security;
alter table public.pc_licenses enable row level security;
alter table public.pc_payment_orders enable row level security;
