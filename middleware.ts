// Front desk middleware (Node runtime):
//  - /desk/embed: CSP frame-ancestors = the tenant's allowed_origins, so only
//    the business's own site(s) can show the chat iframe.
//  - /desk/dashboard, /desk/login: refresh the Supabase Auth session cookie.
// The rest of the site never runs this (see matcher).

import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { tenantBySiteKey } from "@/lib/desk/db";
import { frameAncestors } from "@/lib/desk/origin";

export const config = {
  runtime: "nodejs",
  matcher: ["/desk/embed", "/desk/dashboard/:path*", "/desk/login"],
};

export async function middleware(req: NextRequest) {
  if (req.nextUrl.pathname === "/desk/embed") {
    const key = req.nextUrl.searchParams.get("key") ?? "";
    const site = await tenantBySiteKey(key).catch(() => null);
    const res = NextResponse.next();
    // 'self' lets the app's own pages (e.g. a preview) frame it; unknown keys can't be framed at all.
    res.headers.set("Content-Security-Policy", frameAncestors(site?.allowedOrigins ?? null));
    return res;
  }

  // Dashboard: keep the Supabase session fresh (official @supabase/ssr pattern).
  let res = NextResponse.next({ request: req });
  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (cookies) => {
        cookies.forEach(({ name, value }) => req.cookies.set(name, value));
        res = NextResponse.next({ request: req });
        cookies.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
      },
    },
  });
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user && req.nextUrl.pathname.startsWith("/desk/dashboard")) {
    const login = req.nextUrl.clone();
    login.pathname = "/desk/login";
    login.search = "";
    return NextResponse.redirect(login);
  }
  return res;
}
