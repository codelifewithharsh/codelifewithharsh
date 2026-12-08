import type { Guest, GuestEvent, GuestStatus, Rsvp } from "./types";

export function guestStatus(g: Pick<Guest, "responded_at" | "first_opened_at" | "sent_at">): GuestStatus {
  if (g.responded_at) return "replied";
  if (g.first_opened_at) return "opened";
  if (g.sent_at) return "sent";
  return "not_sent";
}

export type Headcount = {
  invitedFamilies: number;
  yesFamilies: number;
  /** Confirmed people: the caterer's number. */
  yesPeople: number;
  noFamilies: number;
  pendingFamilies: number;
  /** People if every invited family brought everyone they're allowed. */
  maxPossible: number;
};

export function eventHeadcount(
  eventId: string,
  guests: Pick<Guest, "id" | "max_pax">[],
  guestEvents: Pick<GuestEvent, "guest_id" | "event_id" | "rsvp" | "pax">[]
): Headcount {
  const maxPax = new Map(guests.map((g) => [g.id, g.max_pax]));
  const total: Headcount = {
    invitedFamilies: 0,
    yesFamilies: 0,
    yesPeople: 0,
    noFamilies: 0,
    pendingFamilies: 0,
    maxPossible: 0,
  };
  for (const ge of guestEvents) {
    const allowance = maxPax.get(ge.guest_id);
    if (ge.event_id !== eventId || allowance === undefined) continue;
    total.invitedFamilies += 1;
    total.maxPossible += allowance;
    if (ge.rsvp === "yes") {
      total.yesFamilies += 1;
      total.yesPeople += ge.pax;
    } else if (ge.rsvp === "no") {
      total.noFamilies += 1;
    } else {
      total.pendingFamilies += 1;
    }
  }
  return total;
}

/** "yes" needs 1..maxPax people; anything else means 0. Null = reject the request. */
export function validPax(rsvp: Rsvp, pax: number, maxPax: number): number | null {
  if (rsvp !== "yes") return 0;
  return Number.isInteger(pax) && pax >= 1 && pax <= maxPax ? pax : null;
}
