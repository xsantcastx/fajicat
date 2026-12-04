-- Stock follows orders automatically.
--
-- An order "consumes" stock while its status is paid / shipped / delivered.
-- orders.stock_applied records whether this order's items are currently
-- subtracted, so every path (web checkout webhook, admin invoices, status
-- changes, invoice edits, deletes) stays symmetric:
--   * becomes paid/shipped/delivered  -> subtract its items
--   * goes back to pending/cancelled  -> add them back
--   * deleted while applied           -> add them back
--   * items added/removed/changed while applied -> adjust by the difference
--
-- Orders that existed before this migration keep stock_applied = false: their
-- stock was set by hand, so they are never subtracted or restored.
-- Stock may go negative (oversold) so restores are always exact.

alter table public.orders
  add column if not exists stock_applied boolean not null default false;

create or replace function public.order_consumes_stock(s public.order_status)
returns boolean language sql immutable as $$
  select s in ('paid', 'shipped', 'delivered');
$$;

-- sign = -1 subtracts the order's items, +1 adds them back.
create or replace function public.apply_order_stock(p_order_id uuid, sign int)
returns void language sql security definer set search_path = public as $$
  update public.product_variants v
  set stock_qty = v.stock_qty + sign * t.qty
  from (
    select variant_id, sum(quantity)::int as qty
    from public.order_items
    where order_id = p_order_id and variant_id is not null
    group by variant_id
  ) t
  where v.id = t.variant_id;
$$;

create or replace function public.trg_orders_stock()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    -- Items are inserted after the order; the items trigger subtracts them.
    new.stock_applied := public.order_consumes_stock(new.status);
    return new;
  elsif tg_op = 'UPDATE' then
    if public.order_consumes_stock(new.status)
       and not public.order_consumes_stock(old.status)
       and not old.stock_applied then
      perform public.apply_order_stock(new.id, -1);
      new.stock_applied := true;
    elsif not public.order_consumes_stock(new.status) and old.stock_applied then
      perform public.apply_order_stock(new.id, 1);
      new.stock_applied := false;
    end if;
    return new;
  else -- DELETE (runs before order_items cascade away)
    if old.stock_applied then
      perform public.apply_order_stock(old.id, 1);
    end if;
    return old;
  end if;
end;
$$;

drop trigger if exists trg_orders_stock on public.orders;
create trigger trg_orders_stock
  before insert or update of status or delete on public.orders
  for each row execute function public.trg_orders_stock();

create or replace function public.trg_order_items_stock()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  applied boolean;
begin
  if tg_op in ('UPDATE', 'DELETE') then
    select stock_applied into applied from public.orders where id = old.order_id;
    -- Parent gone (cascade delete) -> the orders trigger already restored.
    if coalesce(applied, false) and old.variant_id is not null then
      update public.product_variants set stock_qty = stock_qty + old.quantity
      where id = old.variant_id;
    end if;
  end if;
  if tg_op in ('INSERT', 'UPDATE') then
    select stock_applied into applied from public.orders where id = new.order_id;
    if coalesce(applied, false) and new.variant_id is not null then
      update public.product_variants set stock_qty = stock_qty - new.quantity
      where id = new.variant_id;
    end if;
  end if;
  return null;
end;
$$;

drop trigger if exists trg_order_items_stock on public.order_items;
create trigger trg_order_items_stock
  after insert or update or delete on public.order_items
  for each row execute function public.trg_order_items_stock();
