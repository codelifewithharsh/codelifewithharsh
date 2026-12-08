import Link from "next/link";
import CopyButton from "@/components/wedding/admin/CopyButton";
import { requireAdminPage } from "@/lib/wedding/admin-auth";
import { listWeddings } from "@/lib/wedding/admin-queries";
import { formatLongDate } from "@/lib/wedding/dates";
import { PREVIEW_PREFIX } from "@/lib/wedding/queries";
import { weddingOrigin } from "@/lib/wedding/site-url";

const STATUS = { draft: "Draft", live: "Live", archived: "Archived" };

export default async function AdminWeddingsPage() {
  await requireAdminPage();
  const [weddings, origin] = await Promise.all([listWeddings(), weddingOrigin()]);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <h1 className="wd-heading text-4xl">Weddings</h1>
        <Link href="/weddings/admin/new" className="wd-btn wd-btn-primary">New wedding</Link>
      </div>
      <ul className="wd-card wd-rows px-5 sm:px-7">
        {weddings.map((w) => {
          const hostUrl = `${origin}/weddings/host/${w.host_token}`;
          return (
            <li key={w.id}>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <h2 className="wd-heading text-2xl">{w.bride_name} &amp; {w.groom_name}</h2>
                <span className="wd-pill" data-tone={w.is_demo ? "demo" : w.status}>{w.is_demo ? "Demo" : STATUS[w.status]}</span>
              </div>
              <p>{w.mainDate ? formatLongDate(w.mainDate, w.timezone) : "No functions yet"}</p>
              <p className="wd-muted">
                {w.families === 1 ? "1 family" : `${w.families} families`}
                {w.families > 0 && `, ${Math.round((w.replied / w.families) * 100)}% replied`}
              </p>
              <p className="wd-actions">
                {!w.is_demo && <Link href={`/weddings/admin/${w.id}`} className="wd-textlink">Edit</Link>}
                <a className="wd-textlink" href={`/invite/${w.is_demo ? "demo" : `${PREVIEW_PREFIX}${w.id}`}`} target="_blank" rel="noopener">Preview invite</a>
                <a className="wd-textlink" href={hostUrl} target="_blank" rel="noopener">Open dashboard</a>
                <CopyButton text={hostUrl} label="Copy host link" />
              </p>
            </li>
          );
        })}
        {weddings.length === 0 && <li>No weddings yet. Create the first one to get started.</li>}
      </ul>
    </>
  );
}
