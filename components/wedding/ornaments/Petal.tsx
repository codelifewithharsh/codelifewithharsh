// One marigold petal for the falling and burst animations.

export default function Petal({ className = "", color = "var(--wd-marigold)" }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 20 28" className={`wd-ornament ${className}`} aria-hidden="true">
      <path d="M10 27C3 21 0 12 3 5C5 1 8 3 10 1C12 3 15 1 17 5C20 12 17 21 10 27Z" fill={color} />
      <path d="M10 25C9 18 9 11 10 5M7 19C5 15 5 11 6 8M13 19C15 15 15 11 14 8" fill="none" stroke="#b85c00" strokeOpacity="0.4" strokeWidth="0.9" strokeLinecap="round" />
    </svg>
  );
}
