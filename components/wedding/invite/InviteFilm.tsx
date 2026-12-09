"use client";

// Directs the invite as a film: the door opening, the self-playing camera
// (scroll), and parallax. The scenes themselves are static
// server markup; this only sets attributes and CSS variables on them.

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { recordDemoActivity } from "@/lib/wedding/demo";
import Petal from "../ornaments/Petal";
import Opening from "./Opening";

type Phase = "closed" | "opening" | "open";

const OPENING_MS = 3400;
export const REPLAY_EVENT = "wd:replay";

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const jumpTo = (top: number) => window.scrollTo({ top, behavior: "instant" });

/** Where the camera rests: the top of each section, and the end of any taller than the screen. */
function stopsIn(main: HTMLElement): { top: number; hold: number }[] {
  const limit = document.documentElement.scrollHeight - window.innerHeight;
  return [...main.querySelectorAll<HTMLElement>("[data-stop]")].flatMap((el) => {
    const { top: y, height } = el.getBoundingClientRect();
    const top = y + window.scrollY;
    const hold = Number(el.dataset.stop);
    const rest = height - window.innerHeight;
    if (!hold || rest < 24) return [{ top: Math.min(top, limit), hold }];
    return [{ top, hold: hold * 0.6 }, { top: top + rest, hold: hold * 0.6 }];
  });
}

export default function InviteFilm({ token, demoId, guestName, couple, musicUrl, children }: { token: string; /** Who this is on the demo dashboard. */ demoId?: string; guestName: string; couple: string; musicUrl: string | null; children: React.ReactNode }) {
  const [phase, setPhase] = useState<Phase>("closed");
  const [playing, setPlaying] = useState(false);
  const [dockHidden, setDockHidden] = useState(false);
  const [muted, setMuted] = useState(false);
  const main = useRef<HTMLDivElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const openedKey = `wd-opened-${token}`;

  // A refresh skips the doors.
  useLayoutEffect(() => {
    try {
      if (!demoId && sessionStorage.getItem(openedKey)) setPhase("open");
    } catch {}
  }, [openedKey, demoId]);

  useEffect(() => {
    const root = document.documentElement;
    const locked = phase === "closed";
    root.style.overflow = locked ? "hidden" : "";
    main.current?.toggleAttribute("inert", locked);
    return () => {
      root.style.overflow = "";
    };
  }, [phase]);

  const open = useCallback(() => {
    if (demoId) recordDemoActivity({ id: demoId, type: "opened", at: new Date().toISOString() });
    try {
      sessionStorage.setItem(openedKey, "1");
    } catch {}
    jumpTo(0);
    if (audio.current) {
      audio.current.volume = 0.6;
      audio.current.play().then(() => setMuted(false), () => setMuted(true));
    }
    const still = prefersReducedMotion();
    setPhase("opening");
    window.setTimeout(() => {
      setPhase("open");
      main.current?.focus({ preventScroll: true });
      if (!still) setPlaying(true);
    }, still ? 500 : OPENING_MS);
  }, [openedKey, demoId]);

  useEffect(() => {
    const replay = () => {
      setPlaying(false);
      jumpTo(0);
      setPhase("closed");
    };
    window.addEventListener(REPLAY_EVENT, replay);
    return () => window.removeEventListener(REPLAY_EVENT, replay);
  }, []);

  // Music shouldn't keep playing after the guest switches apps.
  useEffect(() => {
    const onHidden = () => {
      if (!document.hidden || !audio.current || audio.current.paused) return;
      audio.current.pause();
      setMuted(true);
    };
    document.addEventListener("visibilitychange", onHidden);
    return () => document.removeEventListener("visibilitychange", onHidden);
  }, []);

  // Animate only what's on screen, and drive the parallax.
  useEffect(() => {
    const el = main.current;
    if (!el) return;
    const live = new Set<HTMLElement>();
    let frame = 0;
    const draw = () => {
      frame = 0;
      for (const scene of live) {
        const p = -scene.getBoundingClientRect().top / window.innerHeight;
        scene.style.setProperty("--p", Math.max(-1, Math.min(1.4, p)).toFixed(3));
      }
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(draw);
    };
    const scenes = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        const scene = target as HTMLElement;
        scene.toggleAttribute("data-live", isIntersecting);
        if (isIntersecting) live.add(scene);
        else live.delete(scene);
      }
      onScroll();
    });
    const dock = new IntersectionObserver((entries) => setDockHidden(entries.some((e) => e.isIntersecting)), { rootMargin: "0px 0px -35% 0px" });

    el.querySelectorAll("[data-scene]").forEach((n) => scenes.observe(n));
    const ending = el.querySelector("[data-ending]");
    if (ending) dock.observe(ending);
    if (!prefersReducedMotion()) window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      scenes.disconnect();
      dock.disconnect();
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  // The camera: glide to each stop, hold, move on. Any touch hands over control.
  useEffect(() => {
    if (!playing || !main.current) return;
    const stops = stopsIn(main.current);
    let frame = 0;
    let timer = 0;

    const next = () => {
      const from = window.scrollY;
      const stop = stops.find((s) => s.top > from + 8);
      if (!stop) return setPlaying(false);
      const distance = stop.top - from;
      const duration = Math.min(2600, Math.max(1200, distance * 2.2));
      let start = 0;
      const step = (now: number) => {
        start ||= now;
        const t = Math.min(1, (now - start) / duration);
        jumpTo(from + distance * (0.5 - Math.cos(Math.PI * t) / 2));
        if (t < 1) frame = requestAnimationFrame(step);
        else if (!stop.hold) setPlaying(false);
        else timer = window.setTimeout(next, stop.hold);
      };
      frame = requestAnimationFrame(step);
    };

    const handOver = (e: Event) => {
      const onControls = e.target instanceof Element && e.target.closest("[data-film-control]");
      if (e.type === "wheel" || !onControls) setPlaying(false);
    };
    const onHidden = () => document.hidden && setPlaying(false);
    const inputs = ["pointerdown", "touchstart", "wheel", "keydown"] as const;
    inputs.forEach((name) => window.addEventListener(name, handOver, { passive: true }));
    document.addEventListener("visibilitychange", onHidden);
    timer = window.setTimeout(next, window.scrollY < 8 ? 4200 : 300);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      inputs.forEach((name) => window.removeEventListener(name, handOver));
      document.removeEventListener("visibilitychange", onHidden);
    };
  }, [playing]);

  // Count an open once per session, only when a person can see the page.
  useEffect(() => {
    if (demoId || new URLSearchParams(window.location.search).has("preview")) return;
    const key = `wd-counted-${token}`;
    const send = () => {
      if (document.visibilityState !== "visible") return;
      document.removeEventListener("visibilitychange", send);
      try {
        if (sessionStorage.getItem(key)) return;
        sessionStorage.setItem(key, "1");
      } catch {}
      fetch("/api/wedding/open", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token }), keepalive: true }).catch(() => {});
    };
    document.addEventListener("visibilitychange", send);
    send();
    return () => document.removeEventListener("visibilitychange", send);
  }, [token, demoId]);

  return (
    <div className="wd-film" data-phase={phase} data-playing={playing || undefined}>
      {/* Runs before the first paint, so a refresh never flashes the doors. The demo always starts at the doors. */}
      {!demoId && (
      <script
        dangerouslySetInnerHTML={{
          __html: `try{if(sessionStorage.getItem(${JSON.stringify(openedKey).replace(/</g, "\\u003c")})){var s=document.createElement("style");s.id="wd-skip";s.textContent=".wd-root .wd-film[data-phase=closed] .wd-opening{display:none}";document.head.appendChild(s);addEventListener("load",function(){setTimeout(function(){s.remove()},1500)})}}catch(e){}`,
        }}
      />
      )}
      <noscript>
        <style>{`.wd-root .wd-opening,.wd-root .wd-dock{display:none}`}</style>
      </noscript>

      <main ref={main} tabIndex={-1} className="wd-reel">
        {children}
      </main>

      {phase !== "open" && <Opening guestName={guestName} couple={couple} onOpen={open} opening={phase === "opening"} />}

      {phase !== "closed" && (
        <div className="wd-petals" aria-hidden="true">
          {Array.from({ length: 16 }, (_, i) => (
            <span key={i} style={{ left: `${(i * 41) % 100}%`, animationDelay: `${0.8 + ((i * 0.37) % 2)}s`, animationDuration: `${3.6 + (i % 5) * 0.5}s`, "--drift": `${((i * 53) % 120) - 60}px` } as React.CSSProperties}>
              <Petal color={i % 3 ? "#f2a007" : "#d6274a"} />
            </span>
          ))}
        </div>
      )}

      {phase === "open" && (
        <div className="wd-dock" data-hidden={(dockHidden && !playing) || undefined} data-film-control>
          <button type="button" onClick={() => setPlaying(!playing)}>
            <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor" aria-hidden="true">
              {playing ? <path d="M3 2h3.5v12H3zM9.5 2H13v12H9.5z" /> : <path d="M3 1.5v13l11-6.5z" />}
            </svg>
            {playing ? "Pause" : "Play"}
          </button>
          <a href="#rsvp" onClick={() => setPlaying(false)}>
            RSVP
          </a>
          {musicUrl && (
            <button
              type="button"
              aria-pressed={muted}
              onClick={() => {
                const track = audio.current;
                if (!track) return;
                if (muted) track.play().catch(() => {});
                else track.pause();
                setMuted(!muted);
              }}
            >
              {muted ? "Music on" : "Mute"}
            </button>
          )}
        </div>
      )}
      {musicUrl && <audio ref={audio} src={musicUrl} loop preload="none" />}
    </div>
  );
}
