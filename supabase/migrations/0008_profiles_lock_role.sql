-- Security: "profiles self update" let any signed-in customer change their
-- own row, including `role`, so anyone could make themselves admin through
-- the public Supabase API. Customers may now only edit name and phone.
-- Roles change only via the service role (Supabase dashboard / server code).

revoke update on public.profiles from anon, authenticated;
grant update (full_name, phone) on public.profiles to authenticated;
