import { FadeUp, SlideLeft, SlideRight } from "@/components/AnimatedSection";
import ContactForm from "@/components/ContactForm";
import { GitHubIcon, LinkedInIcon, MailIcon, PhoneIcon } from "@/components/SocialIcons";
import { contactCopy } from "@/content/contact";
import { socials } from "@/content/site";
import { telHref, type SiteSettings } from "@/lib/settings";

export default function Connect({ settings }: { settings: SiteSettings }) {
  const contactItems = [
    { label: "Email", value: settings.email, href: `mailto:${settings.email}`, Icon: MailIcon },
    ...(settings.phone
      ? [{ label: "Phone", value: settings.phone, href: telHref(settings.phone), Icon: PhoneIcon }]
      : []),
    { label: "LinkedIn", value: "code-life-with-harsh", href: socials.linkedin, Icon: LinkedInIcon },
    { label: "GitHub", value: "codelifewithharsh", href: socials.github, Icon: GitHubIcon },
  ];

  return (
    <section id="contact" className="bg-[#1d1d1f] py-16 px-4 sm:px-6 overflow-hidden scroll-mt-[52px]">
      <div className="max-w-[1200px] mx-auto rounded-[28px] overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-5">
          <SlideLeft className="lg:col-span-2 bg-[#272729] px-6 sm:px-8 py-16 lg:py-[80px] flex flex-col justify-center">
            <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#2997ff] mb-6">Contact</p>
            <h2 className="text-[36px] md:text-[44px] font-semibold text-white tracking-[-0.022em] leading-[1.1] mb-3">
              {contactCopy.heading}
            </h2>
            <p className="text-[16px] text-white/65 leading-[1.65] mb-8">{contactCopy.sub}</p>

            {settings.calLink && (
              <a
                href={settings.calLink}
                target="_blank"
                rel="noopener noreferrer"
                className="self-start inline-flex items-center gap-2 bg-[#0066cc] hover:bg-[#0071e3] text-white text-[15px] px-[22px] py-[11px] rounded-full transition-colors mb-10"
              >
                Book a 20-min call →
              </a>
            )}

            <ul className="flex flex-col gap-5">
              {contactItems.map(({ label, value, href, Icon }, i) => {
                const external = href.startsWith("http");
                return (
                  <li key={label}>
                    <FadeUp delay={0.1 + i * 0.06}>
                      <a
                        href={href}
                        target={external ? "_blank" : undefined}
                        rel={external ? "noopener noreferrer" : undefined}
                        className="flex items-start gap-3.5 group"
                      >
                        <span className="w-8 h-8 bg-white/[0.06] group-hover:bg-[#0066cc]/20 rounded-[9px] flex items-center justify-center text-white/60 group-hover:text-[#2997ff] transition-all duration-200 flex-shrink-0 mt-0.5">
                          <Icon />
                        </span>
                        <span>
                          <span className="block text-[11px] text-white/50 uppercase tracking-wide font-semibold mb-0.5">{label}</span>
                          <span className="block text-[14px] text-white/80 group-hover:text-white transition-colors duration-200 break-all">{value}</span>
                        </span>
                      </a>
                    </FadeUp>
                  </li>
                );
              })}
            </ul>
          </SlideLeft>

          <SlideRight delay={0.1} className="lg:col-span-3 bg-white px-6 sm:px-8 py-16 lg:py-[80px] flex flex-col justify-center relative">
            <h3 className="text-[24px] font-semibold text-[#1d1d1f] tracking-tight mb-2">Send a message</h3>
            <p className="text-[15px] text-[#1d1d1f]/60 mb-8">Pick a topic so I can get back to you faster.</p>
            <ContactForm email={settings.email} />
          </SlideRight>
        </div>
      </div>
    </section>
  );
}
