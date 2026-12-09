"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { changeGuestList } from "@/lib/wedding/actions/host";
import { applyChange, type Change, type Dashboard } from "@/lib/wedding/dashboard";
import { applyActivity, DEMO_KEYS, readDemo, withVisitor, writeDemo, type DemoActivity, type DemoVisitor } from "@/lib/wedding/demo";

const REFRESH_MS = 60_000;
const DEMO_LIFETIME_MS = 24 * 60 * 60 * 1000;

export type Run = (change: Change, done?: string) => Promise<string | null>;

/**
 * Changes show at once. For a real wedding they're then saved on the server and
 * undone if that fails; in the demo they stay in this browser.
 */
export function useDashboard(hostToken: string, server: Dashboard, isDemo: boolean) {
  const router = useRouter();
  const [data, setData] = useState(server);
  const [notice, setNotice] = useState<{ text: string; bad?: boolean; n: number } | null>(null);
  const waiting = useRef(0);
  const latest = useRef(server);

  const show = useCallback((next: Dashboard) => {
    latest.current = next;
    setData(next);
  }, []);
  const tell = useCallback((text: string, bad = false) => setNotice((old) => ({ text, bad, n: (old?.n ?? 0) + 1 })), []);

  // Fresh data from the server, unless a change is still on its way there.
  useEffect(() => {
    if (!isDemo && waiting.current === 0) show(server);
  }, [server, isDemo, show]);

  useEffect(() => {
    if (isDemo) return;
    const refresh = () => document.visibilityState === "visible" && router.refresh();
    const timer = setInterval(refresh, REFRESH_MS);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [isDemo, router]);

  const save = useCallback(
    (next: Dashboard) => {
      show(next);
      writeDemo(DEMO_KEYS.dashboard, { savedAt: Date.now(), data: next });
    },
    [show]
  );

  // Demo: start from what this visitor did earlier, then follow the invite and
  // the names form, which run in other frames or tabs.
  useEffect(() => {
    if (!isDemo) return;
    const load = () => {
      const saved = readDemo<{ savedAt: number; data: Dashboard }>(DEMO_KEYS.dashboard);
      // Function ids change if the demo is rebuilt; older copies would be useless.
      const usable = saved && Date.now() - saved.savedAt < DEMO_LIFETIME_MS && saved.data.events.map((e) => e.id).join() === server.events.map((e) => e.id).join();
      return usable ? saved.data : server;
    };
    const follow = (base: Dashboard) => {
      const visitor = readDemo<DemoVisitor>(DEMO_KEYS.visitor);
      const activity = readDemo<DemoActivity[]>(DEMO_KEYS.activity) ?? [];
      let next = base;
      if (visitor) {
        next = withVisitor(next, visitor, new Date().toISOString());
        writeDemo(DEMO_KEYS.visitor, null);
      }
      if (activity.length) {
        next = applyActivity(next, activity);
        writeDemo(DEMO_KEYS.activity, null);
        const last = activity[activity.length - 1];
        const guest = next.guests.find((g) => g.token === last.id);
        if (guest) tell(last.type === "reply" ? `${guest.name} just replied` : `${guest.name} just opened their invitation`);
      }
      if (next !== base) save(next);
      else show(base);
    };
    follow(load());
    const onStorage = (e: StorageEvent) => {
      if (e.newValue === null && e.key !== DEMO_KEYS.dashboard) return;
      if (e.key === DEMO_KEYS.dashboard) show(load());
      else if (e.key === DEMO_KEYS.visitor || e.key === DEMO_KEYS.activity) follow(latest.current);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [isDemo, server, save, show, tell]);

  /** Resolves to an error message, or null when it worked. */
  const run: Run = useCallback(
    async (change, done) => {
      if (isDemo) {
        save(applyChange(latest.current, change));
        if (done) tell(done);
        return null;
      }
      // New families need their links from the server, so those aren't shown early.
      const before = latest.current;
      if (change.type !== "add") show(applyChange(before, change));
      waiting.current += 1;
      let error: string | null = null;
      try {
        const result = await changeGuestList(hostToken, change);
        if (!result.ok) error = result.error;
      } catch {
        error = "Couldn't reach the server. Please check your connection and try again.";
      }
      waiting.current -= 1;
      if (error) {
        if (waiting.current === 0) show(before);
        tell(error, true);
      } else if (done) tell(done);
      router.refresh();
      return error;
    },
    [hostToken, isDemo, router, save, show, tell]
  );

  const resetDemo = useCallback(() => {
    Object.values(DEMO_KEYS).forEach((key) => writeDemo(key, null));
    show(server);
    tell("The demo is back to how it started");
  }, [server, show, tell]);

  return { data, run, notice, tell, resetDemo, refresh: () => router.refresh() };
}
