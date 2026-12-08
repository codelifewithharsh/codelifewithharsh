"use client";

import { useEffect, useRef } from "react";

/** Plays a scene only while it's on screen. */
export default function LiveScene({ scene, className = "", children }: { scene: string; className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const watch = new IntersectionObserver(([entry]) => el.toggleAttribute("data-live", entry.isIntersecting));
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  return (
    <div ref={ref} data-scene={scene} className={className}>
      <div className="wd-stage">
        <div className="wd-set">
          <div className="wd-camera">{children}</div>
        </div>
      </div>
    </div>
  );
}
