// Row types for the wed_* tables (supabase/migrations/*_wedding_init.sql).
// Timestamps are ISO strings, as PostgREST returns them.

export type Motif = "none" | "ganesh" | "ik_onkar" | "custom";
export type WeddingStatus = "draft" | "live" | "archived";
export type Side = "bride" | "groom" | "both";
export type Rsvp = "pending" | "yes" | "no";
export type GuestStatus = "not_sent" | "sent" | "opened" | "replied";

export type Wedding = {
  id: string;
  slug: string;
  bride_name: string;
  groom_name: string;
  hosted_by: string | null;
  invite_line: string | null;
  motif: Motif;
  motif_text: string | null;
  theme: string;
  story: string | null;
  music_url: string | null;
  timezone: string;
  default_country: string;
  rsvp_deadline: string | null;
  whatsapp_template: string | null;
  reminder_template: string | null;
  host_token: string;
  status: WeddingStatus;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
};

export type WeddingEvent = {
  id: string;
  wedding_id: string;
  name: string;
  local_name: string | null;
  starts_at: string;
  ends_at: string | null;
  venue_name: string | null;
  venue_address: string | null;
  map_url: string | null;
  dress_code: string | null;
  notes: string | null;
  sort_order: number;
  is_main: boolean;
  created_at: string;
};

/** One row = one family or household. */
export type Guest = {
  id: string;
  wedding_id: string;
  display_name: string;
  phone: string | null;
  side: Side;
  group_label: string | null;
  max_pax: number;
  invite_token: string;
  sent_at: string | null;
  last_reminded_at: string | null;
  first_opened_at: string | null;
  last_opened_at: string | null;
  open_count: number;
  responded_at: string | null;
  rsvp_message: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type GuestEvent = {
  guest_id: string;
  event_id: string;
  rsvp: Rsvp;
  pax: number;
  updated_at: string;
};

export type WeddingMedia = {
  id: string;
  wedding_id: string;
  kind: "hero" | "gallery";
  url_large: string;
  url_thumb: string;
  width: number | null;
  height: number | null;
  focal_x: number;
  focal_y: number;
  alt: string | null;
  sort_order: number;
  created_at: string;
};

export type WeddingLead = {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  wedding_date: string | null;
  city: string | null;
  guest_estimate: number | null;
  message: string | null;
  source: string;
  created_at: string;
};
