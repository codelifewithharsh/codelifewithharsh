import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ArchHero from "@/components/wedding/invite/ArchHero";
import Countdown from "@/components/wedding/invite/Countdown";
import EventChapter from "@/components/wedding/invite/EventChapter";
import Gallery from "@/components/wedding/invite/Gallery";
import InviteFilm from "@/components/wedding/invite/InviteFilm";
import Notice from "@/components/wedding/invite/Notice";
import ReplayButton from "@/components/wedding/invite/ReplayButton";
import RsvpForm from "@/components/wedding/invite/RsvpForm";
import Divider from "@/components/wedding/ornaments/Divider";
import MandalaCorner from "@/components/wedding/ornaments/MandalaCorner";
import { CreditsScene, TitleScene } from "@/components/wedding/scenery/scenes";
import { isAdmin } from "@/lib/wedding/admin-auth";
import { WEDDING_PRODUCT } from "@/lib/wedding/config";
import { parseDemoParams } from "@/lib/wedding/demo";
import { formatLongDate, formatShortDate, formatTime, isPastDeadline } from "@/lib/wedding/dates";
import { getInvite, mainEvent, personaliseDemo } from "@/lib/wedding/queries";
import { inviteUrl, weddingOrigin } from "@/lib/wedding/site-url";
import type { Wedding } from "@/lib/wedding/types";

type Props = { params: Promise<{ token: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

async function loadInvite({ params, searchParams }: Props) {
  const invite = await getInvite((await params).token);
  return invite && personaliseDemo(invite, parseDemoParams(await searchParams));
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const invite = await loadInvite(props);
  const metadataBase = new URL(await weddingOrigin());
  if (!invite || invite.wedding.status !== "live") return { metadataBase, title: "Wedding invitation", description: "A personal wedding invitation" };
  const { wedding, guest } = invite;
  const title = `${wedding.bride_name} & ${wedding.groom_name} — You're invited`;
  const description = `A personal invitation for ${guest.display_name}`;
  return {
    metadataBase,
    title,
    description,
    openGraph: { title, description, type: "website", siteName: WEDDING_PRODUCT.name },
    twitter: { card: "summary_large_image", title, description },
  };
}

function motifLine(w: Wedding): string | null {
  if (w.motif === "ganesh") return "॥ श्री गणेशाय नमः ॥";
  if (w.motif === "ik_onkar") return "ੴ";
  return w.motif === "custom" ? w.motif_text : null;
}

export default async function InvitePage(props: Props) {
  const { token } = await props.params;
  const invite = await loadInvite(props);
  if (!invite) notFound();
  const { guest, wedding, events, hero, gallery, demoId } = invite;

  if (wedding.status === "archived") {
    return (
      <Notice title="Thank you for being part of our celebration">
        With love, {wedding.bride_name} &amp; {wedding.groom_name}
      </Notice>
    );
  }
  if (wedding.status === "draft" && !(await isAdmin())) {
    return <Notice title="This invitation isn't ready yet">The family is still adding the finishing touches. Please check back soon.</Notice>;
  }

  const hosts = wedding.hosted_by || "Our families";
  const motif = motifLine(wedding);
  const main = mainEvent(events);
  const link = await inviteUrl(token);
  const tz = wedding.timezone;

  return (
    <InviteFilm token={token} demoId={demoId} guestName={guest.display_name} couple={`${wedding.bride_name} & ${wedding.groom_name}`} musicUrl={wedding.music_url}>
      <section className="wd-title" data-scene="title">
        <div className="wd-stage">
          <div className="wd-set">
            <div className="wd-camera">
              <TitleScene />
            </div>
          </div>
          <div className="wd-credits-open">
            {motif && <p className="wd-indic wd-motif">{motif}</p>}
            <p className="wd-presents">
              {hosts}
              <span>invite you to the wedding of</span>
            </p>
            <h1 className="wd-foil">
              <span>{wedding.bride_name}</span> <span className="wd-amp">&amp;</span> <span>{wedding.groom_name}</span>
            </h1>
            {main && <p className="wd-title-date">{formatLongDate(main.starts_at, tz)}</p>}
          </div>
        </div>
      </section>

      <section className="wd-page wd-zari" data-stop="6500">
        <MandalaCorner className="wd-corner wd-corner-tl" />
        <MandalaCorner className="wd-corner wd-corner-br" />
        <div className="wd-page-inner wd-letter">
          <h2 className="wd-heading wd-dear">Dear {guest.display_name},</h2>
          <p className="wd-letter-text">
            {wedding.invite_line || `With the blessings of our elders, ${hosts.replace(/^(The|Our) /, (w) => w.toLowerCase())} joyfully invite you to celebrate the wedding of ${wedding.bride_name} and ${wedding.groom_name}.`}
          </p>
          <ArchHero photo={hero} bride={wedding.bride_name} groom={wedding.groom_name} />
          {main && <Countdown to={main.starts_at} now={Date.now()} label={main.is_main ? "Until the wedding" : `Until the ${main.name}`} />}
        </div>
      </section>

      {events.map((event, i) => (
        <EventChapter key={event.id} event={event} wedding={wedding} link={link} flip={i % 2 === 1} />
      ))}

      {(wedding.story || gallery.length > 0) && (
        <section className="wd-page wd-zari" data-stop="6500">
          <MandalaCorner className="wd-corner wd-corner-tl" />
          <div className="wd-page-inner wd-story">
            <Divider className="w-[260px] mx-auto mb-6" />
            <h2 className="wd-heading text-4xl">{wedding.story ? "Our story" : "Our moments"}</h2>
            {wedding.story && <p className="mt-5 whitespace-pre-line">{wedding.story}</p>}
            {gallery.length > 0 && <Gallery photos={gallery} />}
          </div>
        </section>
      )}

      <div data-ending>
        {events.length > 0 && (
          <section id="rsvp" className="wd-page wd-zari" data-stop="0" aria-labelledby="rsvp-heading">
            <MandalaCorner className="wd-corner wd-corner-br" />
            <div className="wd-page-inner">
            <Divider className="w-[260px] mx-auto mb-6" />
            <h2 id="rsvp-heading" className="wd-heading text-4xl mb-3">
              Will you join us?
            </h2>
            <RsvpForm
              token={token}
              demoId={demoId}
              guestName={guest.display_name}
              maxPax={guest.max_pax}
              events={events.map((e) => ({ id: e.id, name: e.name, when: `${formatShortDate(e.starts_at, tz)}, ${formatTime(e.starts_at, tz)}`, rsvp: e.rsvp, pax: e.pax }))}
              message={guest.rsvp_message ?? ""}
              responded={guest.responded_at !== null}
              deadline={wedding.rsvp_deadline ? formatShortDate(wedding.rsvp_deadline, tz) : null}
              closed={isPastDeadline(wedding.rsvp_deadline)}
            />
            </div>
          </section>
        )}

        <footer className="wd-end wd-zari" data-scene="credits">
          <div className="wd-set">
            <div className="wd-camera">
              <CreditsScene />
            </div>
          </div>
          <div className="wd-end-credits">
            <dl>
              <div>
                <dt>Starring</dt>
                <dd className="wd-names">
                  {wedding.bride_name} &amp; {wedding.groom_name}
                </dd>
              </div>
              <div>
                <dt>With a special appearance by</dt>
                <dd>{guest.display_name}</dd>
              </div>
              <div>
                <dt>With love</dt>
                <dd>{hosts}</dd>
              </div>
            </dl>
            <ReplayButton />
            <p className="wd-made-by">
              <a href={WEDDING_PRODUCT.basePath} target="_top">Invitation by {WEDDING_PRODUCT.name}</a>
            </p>
          </div>
        </footer>
      </div>
    </InviteFilm>
  );
}
