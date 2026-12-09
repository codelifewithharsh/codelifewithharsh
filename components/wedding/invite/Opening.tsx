"use client";

import ArchDoor from "../ornaments/ArchDoor";
import Toran from "../ornaments/Toran";
import { Diya } from "../scenery/parts";

// The doorway is a real hole in the wall, so the title scene shows through it
// as the camera moves in. Same outline as the two ArchDoor panels together.
const DOORWAY = "M2 558V190C2 112 92 92 150 46C172 29 188 14 200 2C212 14 228 29 250 46C308 92 398 112 398 190V558Z";
const FRAME = "M-16 560V186C-16 100 80 80 138 33C164 12 184 -8 200 -26C216 -8 236 12 262 33C320 80 416 100 416 186V560";

export default function Opening({ guestName, couple, opening, onOpen }: { guestName: string; couple: string; opening: boolean; onOpen: () => void }) {
  return (
    <div className="wd-opening" role="dialog" aria-modal="true" aria-label="Your invitation">
      <div className="wd-opening-camera">
        <div className="wd-doorway">
          <div className="wd-doorway-glow" />
          <div className="wd-door wd-door-left">
            <ArchDoor side="left" />
          </div>
          <div className="wd-door wd-door-right">
            <ArchDoor side="right" />
          </div>
          <svg className="wd-wall" viewBox="0 0 400 560" aria-hidden="true">
            <defs>
              <pattern id="wd-jali" width="44" height="44" patternUnits="userSpaceOnUse">
                <path d="M22 2C30 12 32 14 42 22C32 30 30 32 22 42C14 32 12 30 2 22C12 14 14 12 22 2Z" fill="none" stroke="#c79a2b" strokeOpacity=".16" />
                <circle cx="22" cy="22" r="3" fill="#c79a2b" fillOpacity=".16" />
              </pattern>
              <radialGradient id="wd-wall-light" gradientUnits="userSpaceOnUse" cx="200" cy="420" r="640">
                <stop offset="0" stopColor="#8a2036" />
                <stop offset=".5" stopColor="#4a0d20" />
                <stop offset="1" stopColor="#1f0510" />
              </radialGradient>
            </defs>
            <path fillRule="evenodd" d={`M-2600 -1600H3000V2200H-2600Z${DOORWAY}`} fill="url(#wd-wall-light)" />
            <path fillRule="evenodd" d={`M-2600 -1600H3000V560H-2600Z${DOORWAY}`} fill="url(#wd-jali)" />
            <path d={FRAME} fill="none" stroke="#c79a2b" strokeWidth="3" />
            <path d={FRAME} fill="none" stroke="#e9cf86" strokeWidth="16" strokeDasharray="1 15" strokeLinecap="round" strokeOpacity=".35" />
            <path d="M-2600 558H3000V2200H-2600Z" fill="#2a0714" />
            <path d="M-60 558H460V574H-60ZM-90 590H490V606H-90Z" fill="#6b1423" />
            <path d="M-60 558H460V561H-60ZM-90 590H490V593H-90Z" fill="#c79a2b" />
            <Diya x={-38} y={560} s={1.15} />
            <Diya x={438} y={560} s={1.15} />
          </svg>
        </div>
      </div>
      <Toran className="wd-opening-toran" />
      <p className="wd-opening-title">
        The wedding of
        <span>{couple}</span>
      </p>
      <div className="wd-opening-card">
        <p className="wd-eyebrow">For</p>
        <p className="wd-heading">{guestName}</p>
      </div>
      <button type="button" className="wd-btn wd-opening-button" onClick={onOpen} disabled={opening}>
        Open invitation
      </button>
    </div>
  );
}
