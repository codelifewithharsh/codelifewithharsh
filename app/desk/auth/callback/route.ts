// Magic-link landing: exchange the one-time code for a session cookie.
import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/desk/auth";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  if (code) {
    const supabase = await supabaseServer();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL("/desk/dashboard", url.origin));
  }
  return NextResponse.redirect(new URL("/desk/login?error=link", url.origin));
}
