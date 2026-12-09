import { guestListCsv } from "@/lib/wedding/dashboard";
import { getDashboard } from "@/lib/wedding/host-queries";

export const dynamic = "force-dynamic";

export async function GET(_: Request, { params }: { params: Promise<{ hostToken: string }> }) {
  const dashboard = await getDashboard((await params).hostToken);
  if (!dashboard) return new Response("Not found", { status: 404 });
  return new Response(guestListCsv(dashboard.data), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="guest-list-${dashboard.slug}.csv"`,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
