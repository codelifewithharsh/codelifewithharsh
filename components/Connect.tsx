import ContactForm from "@/components/ContactForm";
import { ArrowOut } from "@/components/icons";
import { contactCopy } from "@/content/contact";
import { socials } from "@/content/site";
import { telHref, type SiteSettings } from "@/lib/settings";

/** Contact details and form. Used on the homepage, /contact and /services. */
export default function Connect({
  settings,
  id = "contact",
  heading = contactCopy.heading,
  sub = contactCopy.sub,
  headingLevel: Heading = "h2",
  defaultTopic,
}: {
  settings: SiteSettings;
  id?: string;
  heading?: string;
  sub?: string;
  headingLevel?: "h1" | "h2";
  defaultTopic?: string;
}) {
  const items = [
    { label: "Email", value: settings.email, href: `mailto:${settings.email}` },
    ...(settings.phone ? [{ label: "Phone", value: settings.phone, href: telHref(settings.phone) }] : []),
    { label: "LinkedIn", value: "code-life-with-harsh", href: socials.linkedin },
  ];

  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="bg-surface py-20 lg:py-28">
      <div className="wrap grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-[1fr_1.25fr] lg:gap-20">
        <div>
          <Heading id={`${id}-heading`} className={`display ${Heading === "h1" ? "h1" : "h2"}`}>{heading}</Heading>
          <p className="lead mt-5 max-w-[28em]">{sub}</p>
          {settings.calLink && (
            <a href={settings.calLink} target="_blank" rel="noopener noreferrer" className="btn btn-line mt-7">
              Book a free 20-minute call <ArrowOut />
            </a>
          )}
          <dl className="mt-9 border-t border-line">
            {items.map((it) => (
              <div key={it.label} className="flex flex-wrap gap-x-4 border-b border-line py-3.5 text-[17px]">
                <dt className="w-20 shrink-0 text-ink-2">{it.label}</dt>
                <dd className="min-w-0">
                  <a
                    href={it.href}
                    {...(it.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="break-words font-semibold underline-offset-4 hover:text-cobalt hover:underline"
                  >
                    {it.value}
                  </a>
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="rounded-[20px] bg-paper p-6 sm:p-9">
          <ContactForm email={settings.email} defaultTopic={defaultTopic} />
        </div>
      </div>
    </section>
  );
}
