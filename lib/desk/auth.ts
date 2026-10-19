// Owner dashboard auth: Supabase Auth (magic link) identifies the user;
// desk.memberships says which tenants they may see. All dashboard reads
// then go through withTenant() as desk_app, under the same RLS as the chat.

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { tenantsForUser } from "./db";

export async function supabaseServer() {
  const store = await cookies();
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // Called from a Server Component: middleware refreshes the session instead.
        }
      },
    },
  });
}

export type DashboardAccess = {
  user: { id: string; email: string | null };
  tenants: { id: string; slug: string; name: string }[];
  current: { id: string; slug: string; name: string } | null;
};

/** null when not signed in. `current` is null when the user has no memberships. */
export async function getDashboardAccess(requestedSlug?: string): Promise<DashboardAccess | null> {
  const supabase = await supabaseServer();
  // getUser() verifies the token with Supabase Auth (getSession() would trust the cookie).
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const tenants = await tenantsForUser(user.id);
  const current = tenants.find((t) => t.slug === requestedSlug) ?? tenants[0] ?? null;
  return { user: { id: user.id, email: user.email ?? null }, tenants, current };
}
