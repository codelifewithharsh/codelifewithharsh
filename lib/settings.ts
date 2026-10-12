// Live settings from the Supabase `site_settings` table (single row, id = 1).
// Editable in the Supabase dashboard without redeploying; cached for 5 minutes.
// If Supabase is unreachable every field falls back to null (UI hides itself),
// except `email` and `resumeUrl`, which always resolve.

export const FALLBACK_EMAIL = "harshgoyal1415@gmail.com";
export const FALLBACK_RESUME_URL = "/Harsh_Goyal_Resume.pdf";
export const SETTINGS_REVALIDATE_SECONDS = 300;

export type SiteSettings = {
  phone: string | null;
  email: string;
  calLink: string | null;
  resumeUrl: string;
  abn: string | null;
  availability: string | null;
  nourishInstalls: string | null;
};

type SiteSettingsRow = {
  phone: string | null;
  email: string | null;
  cal_link: string | null;
  resume_url: string | null;
  abn: string | null;
  availability: string | null;
  nourish_installs: string | null;
};

function clean(value: string | null | undefined): string | null {
  const v = value?.trim();
  return v ? v : null;
}

function fromRow(row: Partial<SiteSettingsRow> | null): SiteSettings {
  return {
    phone: clean(row?.phone),
    email: clean(row?.email) ?? FALLBACK_EMAIL,
    calLink: clean(row?.cal_link),
    resumeUrl: clean(row?.resume_url) ?? FALLBACK_RESUME_URL,
    abn: clean(row?.abn),
    availability: clean(row?.availability),
    nourishInstalls: clean(row?.nourish_installs),
  };
}

export async function getSiteSettings(): Promise<SiteSettings> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return fromRow(null);

  try {
    const res = await fetch(
      `${url}/rest/v1/site_settings?id=eq.1&select=phone,email,cal_link,resume_url,abn,availability,nourish_installs`,
      {
        headers: { apikey: key, Authorization: `Bearer ${key}` },
        next: { revalidate: SETTINGS_REVALIDATE_SECONDS, tags: ["site-settings"] },
        signal: AbortSignal.timeout(4000),
      }
    );
    if (!res.ok) return fromRow(null);
    const rows = (await res.json()) as SiteSettingsRow[];
    return fromRow(rows[0] ?? null);
  } catch (err) {
    console.error("site_settings fetch failed:", err);
    return fromRow(null);
  }
}

export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}
