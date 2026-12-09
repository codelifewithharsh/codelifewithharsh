import { requireAdminPage } from "@/lib/wedding/admin-auth";
import { listLeads } from "@/lib/wedding/admin-queries";
import { WEDDING_PRODUCT } from "@/lib/wedding/config";
import { formatLongDate, formatTime } from "@/lib/wedding/dates";
import { formatPhone, toE164 } from "@/lib/wedding/phone";
import { whatsAppUrl } from "@/lib/wedding/whatsapp";

export default async function LeadsPage() {
  await requireAdminPage();
  const leads = await listLeads();
  const tz = WEDDING_PRODUCT.defaultTimezone;

  return (
    <>
      <h1 className="wd-heading text-4xl mb-5">Enquiries</h1>
      <ul className="wd-card wd-rows px-5 sm:px-7">
        {leads.map((lead) => {
          const phone = lead.phone && toE164(lead.phone);
          const facts = [lead.wedding_date && `Wedding on ${formatLongDate(`${lead.wedding_date}T12:00:00Z`, "UTC")}`, lead.city, lead.guest_estimate && `About ${lead.guest_estimate} guests`].filter(Boolean);
          return (
            <li key={lead.id}>
              <h2 className="wd-heading text-2xl">{lead.name}</h2>
              <p className="wd-muted text-sm">{formatLongDate(lead.created_at, tz)}, {formatTime(lead.created_at, tz)} IST</p>
              {facts.length > 0 && <p className="mt-1">{facts.join(" · ")}</p>}
              {lead.message && <p className="mt-2 whitespace-pre-line break-words">{lead.message}</p>}
              <p className="wd-actions">
                {phone ? (
                  <a className="wd-textlink" href={whatsAppUrl(phone, `Namaste ${lead.name}, this is Harsh from ${WEDDING_PRODUCT.name}. Thank you for your enquiry!`)} target="_blank" rel="noopener noreferrer">
                    WhatsApp {formatPhone(phone)}
                  </a>
                ) : (
                  lead.phone && <span className="py-2.5">{lead.phone}</span>
                )}
                {lead.email && <a className="wd-textlink" href={`mailto:${lead.email}`}>{lead.email}</a>}
              </p>
            </li>
          );
        })}
        {leads.length === 0 && <li>No enquiries yet. They&apos;ll appear here when someone fills in the form on the /weddings page.</li>}
      </ul>
    </>
  );
}
