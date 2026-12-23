"use client";

import { useState } from "react";
import Link from "next/link";
import { Arrow } from "@/components/icons";
import { themeClass } from "@/components/theme";
import type { CardTheme } from "@/content/case-studies";

export type WalletCard = {
  id: string;
  name: string;
  issuer: string;
  figure: string;
  figureLabel: string;
  href: string;
  linkLabel: string;
  theme: CardTheme;
};

/**
 * The hero's stack of project cards. The last card in `order` is at the front;
 * picking another one's strip brings it forward. All content is server-rendered,
 * and cards behind the front one are inert apart from their strip button.
 */
export default function Wallet({ cards }: { cards: WalletCard[] }) {
  const [order, setOrder] = useState(() => cards.map((c) => c.id));
  const front = order[order.length - 1];

  return (
    <ul className="wallet" style={{ "--n": cards.length } as React.CSSProperties} aria-label="Selected projects">
      {cards.map((card) => {
        const isFront = card.id === front;
        return (
          <li
            key={card.id}
            data-front={isFront}
            style={{ "--i": order.indexOf(card.id) } as React.CSSProperties}
            className={`wallet-card ${themeClass[card.theme]}`}
          >
            <button
              type="button"
              aria-pressed={isFront}
              onClick={() => setOrder((o) => [...o.filter((id) => id !== card.id), card.id])}
              className="wallet-strip flex w-full items-center justify-between gap-4 px-5 text-left"
            >
              <span className="truncate text-[16px] font-bold tracking-[-0.01em]">{card.name}</span>
              <span className="shrink-0 text-[14px] font-medium">{card.issuer}</span>
            </button>
            <div inert={!isFront} className="absolute inset-x-0 bottom-0 top-[var(--strip)] flex flex-col justify-between px-5 pb-5 pt-1">
              <svg viewBox="0 0 44 32" className="h-7 w-auto self-start opacity-80" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
                <rect x="1" y="1" width="42" height="30" rx="6" />
                <path d="M1 11h13v10H1M43 11H30v10h13M14 1v30M30 1v30" />
              </svg>
              <p>
                <span className="display block text-[clamp(2.4rem,11vw,3.5rem)] tabular-nums">{card.figure}</span>
                <span className="mt-1.5 block text-[15px] leading-snug">{card.figureLabel}</span>
              </p>
              <Link href={card.href} className="inline-flex items-center gap-2 self-start text-[16px] font-bold underline decoration-2 underline-offset-4">
                {card.linkLabel}
                <Arrow />
              </Link>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
