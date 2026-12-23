// Vector redraw of the CH mark in public/logo.png, so it stays sharp and works
// on light and dark backgrounds (the PNG has a black box baked in).
export default function BrandMark({ className = "h-7 w-auto" }: { className?: string }) {
  return (
    <svg viewBox="262 26 482 314" className={className} aria-hidden="true">
      <path
        fill="currentColor"
        d="M560 34H386L269 118v128l117 86h144l-45-50H386l-68-66v-64l68-65h131z"
      />
      <path className="fill-cobalt in-[.on-dark]:fill-periwinkle" d="M550 101v78h146v-49l41-13v64l-41 41H552v96l-43-46V145zM696 230h41v67l-41 21z" />
    </svg>
  );
}
