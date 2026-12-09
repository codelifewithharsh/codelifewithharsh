"use client";

import { useEffect, useState } from "react";

/** `now` comes from the server so the first render matches. */
export default function Countdown({ to, now: initial, label }: { to: string; now: number; label: string }) {
  const [now, setNow] = useState(initial);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const id = setInterval(tick, 15_000);
    return () => clearInterval(id);
  }, []);

  const minutes = Math.floor((new Date(to).getTime() - now) / 60_000);
  if (minutes < 0) return null;
  const parts = [
    [Math.floor(minutes / 1440), "days"],
    [Math.floor((minutes % 1440) / 60), "hours"],
    [minutes % 60, "minutes"],
  ] as const;

  return (
    <div>
      <p className="wd-eyebrow">{label}</p>
      <dl className="wd-countdown">
        {parts.map(([value, unit]) => (
          <div key={unit}>
            <dt>{unit}</dt>
            <dd className="wd-heading">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
