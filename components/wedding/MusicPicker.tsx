"use client";

import { useEffect, useRef, useState } from "react";
import { MUSIC_TRACKS, musicPath } from "@/lib/wedding/music";

/** Listen and choose. `value` is a track's path, or null for no music. */
export default function MusicPicker({ value, onChange, name = "music" }: { value: string | null; onChange: (url: string | null) => void; name?: string }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState<string | null>(null);

  useEffect(() => {
    const player = audio.current;
    return () => player?.pause();
  }, []);

  const toggle = (url: string) => {
    const player = audio.current;
    if (!player) return;
    if (playing === url) {
      player.pause();
      return setPlaying(null);
    }
    player.src = url;
    player.volume = 0.7;
    setPlaying(url);
    player.play().catch(() => setPlaying(null));
  };

  return (
    <div className="wd-tracks">
      <audio ref={audio} preload="none" onEnded={() => setPlaying(null)} />
      {MUSIC_TRACKS.map((t) => {
        const url = musicPath(t.id);
        const on = playing === url;
        return (
          <div key={t.id} className="wd-track" data-on={value === url || undefined}>
            <button type="button" onClick={() => toggle(url)} aria-label={`${on ? "Pause" : "Listen to"} ${t.name}`}>
              <svg viewBox="0 0 16 16" width="15" height="15" fill="currentColor" aria-hidden="true">
                {on ? <path d="M3 2h3.5v12H3zM9.5 2H13v12H9.5z" /> : <path d="M4 1.5v13l10.5-6.5z" />}
              </svg>
            </button>
            <label>
              <input type="radio" name={name} checked={value === url} onChange={() => onChange(url)} />
              <span>
                <strong>{t.name}</strong>
                <small>{t.description}</small>
              </span>
            </label>
          </div>
        );
      })}
      <div className="wd-track" data-on={value === null || undefined}>
        <label>
          <input type="radio" name={name} checked={value === null} onChange={() => onChange(null)} />
          <span>
            <strong>No music</strong>
            <small>The invitation plays silently</small>
          </span>
        </label>
      </div>
    </div>
  );
}
