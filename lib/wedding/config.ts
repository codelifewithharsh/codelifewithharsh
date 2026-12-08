// Product name, contact number and default copy. Rename the product here.

export const WEDDING_PRODUCT = {
  name: "Nimantran",
  tagline: "Digital wedding invitations",
  basePath: "/weddings",
  invitePath: "/invite",
  /** Digits only, with country code. */
  contactWhatsApp: process.env.NEXT_PUBLIC_WEDDING_WHATSAPP || "917717418723",
  defaultTimezone: "Asia/Kolkata",
  defaultCountry: "IN",
} as const;

/** Placeholders: {guest} {bride} {groom} {hosted_by} {link} {deadline} */
export const DEFAULT_INVITE_TEMPLATE = `Namaste {guest} 🙏

With great joy, {hosted_by} invite you to celebrate the wedding of {bride} & {groom}. 🌸

Your personal invitation 💌
{link}

Please open it and let us know if you can join us.`;

export const DEFAULT_REMINDER_TEMPLATE = `Hi {guest} 🙏 A gentle reminder to RSVP for {bride} & {groom}'s wedding celebrations — it takes 10 seconds:
{link}
{deadline}`;

export const MAX_PAX_LIMIT = 50;
export const MAX_GALLERY_PHOTOS = 8;
