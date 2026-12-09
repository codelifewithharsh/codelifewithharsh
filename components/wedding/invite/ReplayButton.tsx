"use client";

import { REPLAY_EVENT } from "./InviteFilm";

export default function ReplayButton() {
  return (
    <button type="button" className="wd-btn wd-btn-ghost" onClick={() => window.dispatchEvent(new Event(REPLAY_EVENT))}>
      Watch again
    </button>
  );
}
