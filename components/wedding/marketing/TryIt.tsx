"use client";

import { useRef, useState } from "react";
import { DEFAULT_INVITE_TEMPLATE } from "@/lib/wedding/config";
import { cleanName, DEMO_KEYS, demoInvitePath, writeDemo, YOU, type DemoVisitor } from "@/lib/wedding/demo";
import { MUSIC_TRACKS, musicPath } from "@/lib/wedding/music";
import { renderTemplate, whatsAppUrl } from "@/lib/wedding/whatsapp";

/**
 * The real invite and the real dashboard, side by side, with the visitor's own
 * names. They share the visitor's browser storage, so a reply on one shows on
 * the other. See lib/wedding/demo.ts.
 */
export default function TryIt() {
  const [form, setForm] = useState({ bride: "", groom: "", family: "", music: musicPath(MUSIC_TRACKS[0].id) as string });
  const [made, setMade] = useState<{ visitor: DemoVisitor; path: string; n: number } | null>(null);
  const [view, setView] = useState<"phone" | "dashboard">("phone");
  const stage = useRef<HTMLDivElement>(null);
  const path = made?.path ?? "/invite/demo";

  const bind = (name: keyof typeof form) => ({
    className: "wd-control",
    value: form[name],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm({ ...form, [name]: e.target.value }),
  });

  const make = (e: React.FormEvent) => {
    e.preventDefault();
    const visitor: DemoVisitor = {
      bride: cleanName(form.bride, 24) ?? "Meera",
      groom: cleanName(form.groom, 24) ?? "Aarav",
      family: cleanName(form.family) ?? "Sharma Ji & Family",
      music: form.music || null,
    };
    // The dashboard frame picks this up and puts the family on its list.
    writeDemo(DEMO_KEYS.visitor, visitor);
    setMade((old) => ({ visitor, path: demoInvitePath({ to: visitor.family, bride: visitor.bride, groom: visitor.groom, music: visitor.music, id: YOU }), n: (old?.n ?? 0) + 1 }));
    setView("phone");
    requestAnimationFrame(() => stage.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  return (
    <>
      <form className="wd-try-form" onSubmit={make}>
        <label>
          Bride&apos;s name
          <input {...bind("bride")} placeholder="Meera" maxLength={24} autoComplete="off" />
        </label>
        <label>
          Groom&apos;s name
          <input {...bind("groom")} placeholder="Aarav" maxLength={24} autoComplete="off" />
        </label>
        <label>
          A family you&apos;d invite
          <input {...bind("family")} placeholder="Sharma Ji & Family" maxLength={40} autoComplete="off" />
        </label>
        <label>
          Music
          <select {...bind("music")}>
            {MUSIC_TRACKS.map((t) => (
              <option key={t.id} value={musicPath(t.id)}>{t.name}</option>
            ))}
            <option value="">No music</option>
          </select>
        </label>
        <button type="submit" className="wd-btn wd-btn-primary">
          {made ? "Update my invitation" : "Make my invitation"}
        </button>
      </form>

      <div ref={stage} className="wd-try-stage" data-view={view}>
        <div className="wd-try-switch" role="group" aria-label="Show">
          <button type="button" aria-pressed={view === "phone"} onClick={() => setView("phone")}>
            Your guest&apos;s phone
          </button>
          <button type="button" aria-pressed={view === "dashboard"} onClick={() => setView("dashboard")}>
            Your dashboard
          </button>
        </div>

        <figure className="wd-try-phone">
          <figcaption>
            <strong>What {made ? made.visitor.family : "your guest"} sees</strong>
            <a className="wd-textlink" href={path} target="_blank" rel="noopener">
              Full screen
            </a>
          </figcaption>
          <div className="wd-phone">
            <iframe key={made?.n ?? 0} src={path} title="Sample invitation" loading="lazy" allow="autoplay" />
          </div>
        </figure>

        <figure className="wd-try-desk">
          <figcaption>
            <strong>What you see</strong>
            <a className="wd-textlink" href="/weddings/host/demo" target="_blank" rel="noopener">
              Full screen
            </a>
          </figcaption>
          <div className="wd-window">
            <iframe src="/weddings/host/demo" title="Sample family dashboard" loading="lazy" />
          </div>
        </figure>
      </div>

      <div className="wd-try-next">
        <p>
          Open the doors, reply at the end, and watch <strong>{made ? made.visitor.family : "Sharma Ji & Family"}</strong> change from Sent to Opened to Replied on the dashboard. The headcount moves too.
        </p>
        {made && (
          <a
            className="wd-btn wd-btn-whatsapp"
            href="#"
            target="_blank"
            rel="noopener"
            ref={(a) => {
              // Built in the browser so the link uses the address you're on.
              if (a) a.href = whatsAppUrl(null, renderTemplate(DEFAULT_INVITE_TEMPLATE, { guest: made.visitor.family, bride: made.visitor.bride, groom: made.visitor.groom, hosted_by: "our families", link: window.location.origin + made.path, deadline: "" }));
            }}
          >
            Send it to yourself on WhatsApp
          </a>
        )}
      </div>
    </>
  );
}
