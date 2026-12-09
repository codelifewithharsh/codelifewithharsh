"use client";

import { useEffect, useState } from "react";
import { guestLocalTime } from "@/lib/wedding/dates";

/** "(your time: …)", only for guests whose clock differs from the venue's. */
export default function LocalTime({ iso, timezone }: { iso: string; timezone: string }) {
  const [text, setText] = useState<string | null>(null);
  useEffect(() => setText(guestLocalTime(iso, timezone, Intl.DateTimeFormat().resolvedOptions().timeZone)), [iso, timezone]);
  return text && <p className="wd-muted text-sm">(your time: {text})</p>;
}
