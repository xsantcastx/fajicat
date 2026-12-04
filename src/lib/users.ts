import type { User } from "@supabase/supabase-js";
import { createAdminClient } from "@/lib/supabase/admin";

// Server-only: uses the service role. Never export this from a "use server"
// file, or it becomes a public action that leaks every customer's email.

/** Every auth user (the shop has few; stops at 10k as a safety net). */
export async function listAuthUsers(): Promise<User[]> {
  const admin = createAdminClient();
  const all: User[] = [];
  for (let page = 1; page <= 10; page++) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) throw error;
    all.push(...data.users);
    if (data.users.length < 1000) break;
  }
  return all;
}
