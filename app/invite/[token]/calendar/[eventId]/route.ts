import { isAdmin } from "@/lib/wedding/admin-auth";
import { calendarEntry } from "@/lib/wedding/calendar";
import { buildIcs } from "@/lib/wedding/ics";
import { getInvite } from "@/lib/wedding/queries";
import { inviteUrl } from "@/lib/wedding/site-url";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ token: string; eventId: string }> }) {
  const { token, eventId } = await params;
  const invite = await getInvite(token);
  const event = invite?.events.find((e) => e.id === eventId);
  if (!invite || !event || (invite.wedding.status !== "live" && !(await isAdmin()))) return new Response("Not found", { status: 404 });

  const { wedding } = invite;
  const slug = `${event.name}-${wedding.bride_name}-${wedding.groom_name}`.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  return new Response(buildIcs(calendarEntry(event, wedding, await inviteUrl(token))), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="${slug || "invitation"}.ics"`,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
