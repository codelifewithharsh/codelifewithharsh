"use client";

import { regenerateHostLink, setWeddingStatus } from "@/lib/wedding/actions/admin";
import type { WeddingStatus } from "@/lib/wedding/types";
import CopyButton from "./CopyButton";
import { useAction } from "./useAction";

const STATUSES: [WeddingStatus, string, string][] = [
  ["draft", "Draft", "Guests who open a link see “This invitation isn't ready yet”. Only you can preview it."],
  ["live", "Live", "Guests can open their invitations and reply."],
  ["archived", "Archived", "Guests see a thank-you page, and replies are closed."],
];

export default function StatusPanel({ weddingId, status, hostUrl, previewUrl }: { weddingId: string; status: WeddingStatus; hostUrl: string; previewUrl: string }) {
  const { run, pending, error } = useAction();
  return (
    <>
      <div className="wd-segments mt-4" role="group" aria-label="Invitation status">
        {STATUSES.map(([value, label]) => (
          <button key={value} type="button" aria-pressed={status === value} disabled={pending} onClick={() => status !== value && run(() => setWeddingStatus(weddingId, value))}>
            {label}
          </button>
        ))}
      </div>
      <p className="mt-2" aria-live="polite">{STATUSES.find(([value]) => value === status)?.[2]}</p>
      {error && <p role="alert" className="wd-problem">{error}</p>}
      <p className="mt-5">
        {/* Plain link: the invite needs a full page load (see PrivateWeddingRoot). */}
        <a className="wd-btn wd-btn-primary wd-btn-small" href={previewUrl} target="_blank" rel="noopener">
          Preview the invite
        </a>
      </p>
      <h3 className="font-medium mt-6">The family&apos;s private link</h3>
      <p className="wd-muted text-sm">Anyone with this link can see and change the guest list, so send it only to the family.</p>
      <p className="wd-actions">
        <CopyButton text={hostUrl} label="Copy host link" />
        <a className="wd-textlink" href={hostUrl} target="_blank" rel="noopener">
          Open dashboard
        </a>
        <button
          type="button"
          className="wd-textlink wd-danger"
          disabled={pending}
          onClick={() => {
            if (window.confirm("Make a new host link? The old one stops working straight away, so you'll need to send the family the new one. Guests' links don't change.")) run(() => regenerateHostLink(weddingId));
          }}
        >
          Make a new link
        </button>
      </p>
    </>
  );
}
