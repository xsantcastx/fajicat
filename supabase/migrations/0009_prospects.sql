-- Potential B2B clients (clinics, pet shops, groomers) to contact by WhatsApp.
-- The admin page builds the message and a wa.me link; a person sends it from
-- their own WhatsApp and then marks the row as sent.

create table if not exists public.prospects (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  kind text not null default 'clinica'
    check (kind in ('clinica', 'tienda', 'peluqueria', 'otro')),
  city text check (char_length(city) <= 80),
  -- Colombian mobile, 10 digits, no country code.
  whatsapp text not null check (whatsapp ~ '^3[0-9]{9}$'),
  source_url text check (source_url ~* '^https?://' and char_length(source_url) <= 300),
  -- Optional fact seen on the business's own page, used in the message.
  personal_line text check (char_length(personal_line) <= 200),
  status text not null default 'pendiente'
    check (status in (
      'pendiente', 'enviado', 'respondio', 'interesado',
      'cliente', 'no_interesado', 'no_contactar'
    )),
  contacted_at timestamptz,
  contacted_by text,
  notes text check (char_length(notes) <= 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- One row per number: stops the same business being written to twice.
create unique index if not exists prospects_whatsapp_key on public.prospects (whatsapp);
create index if not exists prospects_status_idx on public.prospects (status);

drop trigger if exists trg_prospects_updated on public.prospects;
create trigger trg_prospects_updated before update on public.prospects
  for each row execute function public.set_updated_at();

alter table public.prospects enable row level security;
drop policy if exists "prospects admin all" on public.prospects;
create policy "prospects admin all" on public.prospects
  for all using (public.is_admin()) with check (public.is_admin());

-- Explicit, because newer Supabase projects no longer grant new tables to the
-- API roles. The daily job uses service_role and may only read and add rows.
revoke all on public.prospects from anon, authenticated, service_role;
grant select, insert, update on public.prospects to authenticated;
grant select, insert on public.prospects to service_role;
