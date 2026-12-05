interface InstagramGlyphProps {
  size?: number;
  className?: string;
}

// The Instagram glyph as a tiny inline SVG. lucide-react 1.x dropped brand
// icons, and an inline SVG costs no image request. Decorative: the link or
// button around it carries the accessible name.
export default function InstagramGlyph({ size = 20, className }: InstagramGlyphProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
      <circle cx="12" cy="12" r="4.25" />
      <circle cx="17.4" cy="6.6" r="1.15" fill="currentColor" stroke="none" />
    </svg>
  );
}
