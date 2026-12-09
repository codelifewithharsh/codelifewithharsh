import { notFound } from "next/navigation";
import "@/components/wedding/invite/invite.css";
import DeleteWedding from "@/components/wedding/admin/DeleteWedding";
import EventsEditor from "@/components/wedding/admin/EventsEditor";
import MediaManager from "@/components/wedding/admin/MediaManager";
import StatusPanel from "@/components/wedding/admin/StatusPanel";
import WeddingForm from "@/components/wedding/admin/WeddingForm";
import { requireAdminPage } from "@/lib/wedding/admin-auth";
import { getWeddingDetails } from "@/lib/wedding/admin-queries";
import { PREVIEW_PREFIX } from "@/lib/wedding/queries";
import { weddingOrigin } from "@/lib/wedding/site-url";

export default async function EditWeddingPage({ params }: { params: Promise<{ weddingId: string }> }) {
  await requireAdminPage();
  const details = await getWeddingDetails((await params).weddingId);
  if (!details || details.wedding.is_demo) notFound();
  const { wedding, events, media, families } = details;
  const origin = await weddingOrigin();

  return (
    <>
      <h1 className="wd-heading text-4xl mb-5">{wedding.bride_name} &amp; {wedding.groom_name}</h1>
      <section className="wd-card wd-panel">
        <h2 className="wd-heading">Sharing</h2>
        <StatusPanel key={events.length} weddingId={wedding.id} status={wedding.status} hostUrl={`${origin}/weddings/host/${wedding.host_token}`} previewUrl={`/invite/${PREVIEW_PREFIX}${wedding.id}`} />
      </section>
      <section className="wd-card wd-panel">
        <h2 className="wd-heading">Functions</h2>
        <EventsEditor weddingId={wedding.id} timezone={wedding.timezone} events={events} families={families} />
      </section>
      <section className="wd-card wd-panel">
        <h2 className="wd-heading">Photos</h2>
        <MediaManager weddingId={wedding.id} media={media} bride={wedding.bride_name} groom={wedding.groom_name} />
      </section>
      <section className="wd-card wd-panel">
        <h2 className="wd-heading">Details</h2>
        <WeddingForm wedding={wedding} year={new Date().getFullYear()} hasEvents={events.length > 0} />
      </section>
      <section className="wd-card wd-panel">
        <DeleteWedding weddingId={wedding.id} slug={wedding.slug} />
      </section>
    </>
  );
}
