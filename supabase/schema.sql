-- Photo Card — Supabase PostgreSQL Schema
-- Run this SQL once inside your Supabase Dashboard -> SQL Editor -> New Query -> Run.

create table if not exists public.pc_users (
  id text primary key,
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
  id text primary key,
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
  id text primary key,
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

create table if not exists public.pc_coupons (
  id text primary key,
  code text unique not null,
  discount_pct integer not null default 20,
  active boolean not null default true,
  used_count integer not null default 0,
  created_at bigint not null
);

-- Default starter coupon (20% off)
insert into public.pc_coupons (id, code, discount_pct, active, used_count, created_at)
values ('default-welcome20', 'WELCOME20', 20, true, 0, (extract(epoch from now()) * 1000)::bigint)
on conflict (code) do nothing;

-- Enable Row Level Security (server uses service_role key, blocking direct public access)
alter table public.pc_users enable row level security;
alter table public.pc_licenses enable row level security;
alter table public.pc_payment_orders enable row level security;
alter table public.pc_coupons enable row level security;

-- Grant full server-side privileges to service_role (required on modern Supabase projects)
grant usage on schema public to service_role;
grant all on table public.pc_users to service_role;
grant all on table public.pc_licenses to service_role;
grant all on table public.pc_payment_orders to service_role;
grant all on table public.pc_coupons to service_role;
