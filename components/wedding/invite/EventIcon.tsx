import type { SceneKey } from "@/lib/wedding/event-theme";

const ICONS: Record<SceneKey, React.ReactNode> = {
  // Marigold
  haldi: (
    <>
      {Array.from({ length: 8 }, (_, i) => (
        <path key={i} d="M16 12C12.5 9 12.5 5 16 3C19.5 5 19.5 9 16 12Z" transform={`rotate(${i * 45} 16 16)`} />
      ))}
      <circle cx="16" cy="16" r="3.5" />
    </>
  ),
  // Paisley
  mehndi: (
    <>
      <path d="M19 4C9 6 5 14 8 21C10 27 18 29 23 24C27 19 24 13 19 14C15 15 15 20 19 20" />
      <path d="M12 20C11 14 13 10 17 8" />
      <circle cx="23" cy="6" r="1.5" />
    </>
  ),
  // Dholak
  sangeet: (
    <>
      <path d="M8 9C13 6 19 6 24 9V23C19 26 13 26 8 23Z" />
      <ellipse cx="8" cy="16" rx="3" ry="7" />
      <ellipse cx="24" cy="16" rx="3" ry="7" />
      <path d="M11 10L16 23L21 10" />
    </>
  ),
  // Kalash
  wedding: (
    <>
      <path d="M10 14C4 19 8 28 13 28H19C24 28 28 19 22 14Z" />
      <path d="M9 14H23M12 14C10 10 8 9 5 9C6 13 9 14 12 14M20 14C22 10 24 9 27 9C26 13 23 14 20 14" />
      <path d="M12 13C12 8 14 6 16 4C18 6 20 8 20 13M11 21H21" />
    </>
  ),
  // Stars
  reception: (
    <>
      <path d="M14 5C15 13 17 15 25 16C17 17 15 19 14 27C13 19 11 17 3 16C11 15 13 13 14 5Z" />
      <path d="M25 3C25.5 6.5 26 7 29 7.5C26 8 25.5 8.5 25 12C24.5 8.5 24 8 21 7.5C24 7 24.5 6.5 25 3Z" />
    </>
  ),
  // Diya
  other: (
    <>
      <path d="M4 18C7 27 25 27 28 18C20 20 12 20 4 18Z" />
      <path d="M16 5C20 10 20 14 16 16C12 14 12 10 16 5Z" />
    </>
  ),
};

export default function EventIcon({ scene }: { scene: SceneKey }) {
  return (
    <svg viewBox="0 0 32 32" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICONS[scene]}
    </svg>
  );
}
