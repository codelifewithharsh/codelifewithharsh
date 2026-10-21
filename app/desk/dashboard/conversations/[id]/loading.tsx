import { Bone, LoadingRegion } from "../../../_components/Skeleton";

// Shown instantly while a conversation loads: alternating chat bubbles.

const bubbles = [
  { mine: true, width: "w-2/5" },
  { mine: false, width: "w-4/5", lines: 3 },
  { mine: true, width: "w-1/3" },
  { mine: false, width: "w-3/4", lines: 2 },
];

export default function ConversationLoading() {
  return (
    <LoadingRegion label="Loading conversation…" className="mx-auto w-full max-w-2xl px-4 pb-16 pt-8">
      <Bone className="h-4 w-32" />
      <Bone className="mt-4 h-6 w-40" />
      <Bone className="mt-2 h-3 w-36" />
      <div className="mt-6 space-y-3">
        {bubbles.map((b, i) => (
          <div
            key={i}
            className={`${b.width} rounded-2xl px-4 py-3 ${b.mine ? "ml-auto rounded-br-md bg-[var(--color-focus-blue)]/25" : "rounded-bl-md bg-[var(--color-dark-tile)]"}`}
          >
            {Array.from({ length: b.lines ?? 1 }, (_, j) => (
              <Bone key={j} className={`h-3 ${j > 0 ? "mt-2" : ""} ${j === (b.lines ?? 1) - 1 && j > 0 ? "w-2/3" : "w-full"}`} />
            ))}
          </div>
        ))}
      </div>
    </LoadingRegion>
  );
}
