import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/desk/auth";

export async function POST(req: Request) {
  const supabase = await supabaseServer();
  await supabase.auth.signOut();
  return NextResponse.redirect(new URL("/desk/login", new URL(req.url).origin), { status: 303 });
}
