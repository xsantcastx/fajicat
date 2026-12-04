-- Per-client (wholesale) prices by size, e.g. {"M": 17000, "L": 18500}.
-- Sizes not listed use the product's normal price.
alter table public.clients
  add column if not exists prices jsonb not null default '{}'::jsonb;
