"use client";

import { useState } from "react";
import { MUSIC_TRACKS, musicPath } from "@/lib/wedding/music";
import MusicPicker from "../MusicPicker";

export default function MusicSampler() {
  const [value, setValue] = useState<string | null>(musicPath(MUSIC_TRACKS[0].id));
  return <MusicPicker value={value} onChange={setValue} name="sampler" />;
}
