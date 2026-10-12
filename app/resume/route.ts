import { NextRequest, NextResponse } from "next/server";
import { getSiteSettings } from "@/lib/settings";

export const revalidate = 300;

export async function GET(req: NextRequest) {
  const { resumeUrl } = await getSiteSettings();
  return NextResponse.redirect(new URL(resumeUrl, req.url), 307);
}
