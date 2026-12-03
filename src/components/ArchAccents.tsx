// Subtle miniature isometric architectural & geometric visual accents (never oversized)

export function MiniIsoCubeMark({ className = "w-7 h-7" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      className={className}
      aria-hidden="true"
      fill="none"
    >
      <polygon
        points="18,4 31,11.5 18,19 5,11.5"
        fill="var(--accent-sage)"
        fillOpacity="0.85"
        stroke="var(--text-primary)"
        strokeOpacity="0.35"
        strokeWidth="1"
      />
      <polygon
        points="5,11.5 18,19 18,32 5,24.5"
        fill="var(--accent-navy)"
        fillOpacity="0.85"
        stroke="var(--text-primary)"
        strokeOpacity="0.35"
        strokeWidth="1"
      />
      <polygon
        points="31,11.5 18,19 18,32 31,24.5"
        fill="var(--accent-terracotta)"
        fillOpacity="0.85"
        stroke="var(--text-primary)"
        strokeOpacity="0.35"
        strokeWidth="1"
      />
    </svg>
  );
}

export function SubtleArchCornerAccent() {
  return (
    <svg
      viewBox="0 0 120 72"
      className="w-28 h-16 shrink-0 opacity-85 hidden sm:block"
      aria-hidden="true"
    >
      {/* Clean geometric blueprint lines */}
      <line x1="10" y1="62" x2="110" y2="62" stroke="var(--border-hairline)" strokeWidth="1" />
      <line x1="25" y1="54" x2="105" y2="54" stroke="var(--border-hairline)" strokeWidth="0.8" strokeDasharray="3 3" />
      {/* Miniature ascending isometric step blocks */}
      <polygon points="34,54 46,47 58,54 46,61" fill="var(--bg-stone)" stroke="var(--border-hairline)" strokeWidth="0.9" />
      <polygon points="48,46 60,39 72,46 60,53" fill="var(--accent-sage)" fillOpacity="0.75" stroke="var(--text-primary)" strokeOpacity="0.25" strokeWidth="0.8" />
      <polygon points="62,36 74,29 86,36 74,43" fill="var(--accent-terracotta)" fillOpacity="0.8" stroke="var(--text-primary)" strokeOpacity="0.25" strokeWidth="0.8" />
      <polygon points="74,43 86,36 86,52 74,59" fill="var(--accent-navy)" fillOpacity="0.8" stroke="var(--text-primary)" strokeOpacity="0.25" strokeWidth="0.8" />
      <polygon points="62,36 74,43 74,59 62,52" fill="var(--accent-slate)" fillOpacity="0.75" stroke="var(--text-primary)" strokeOpacity="0.25" strokeWidth="0.8" />
    </svg>
  );
}
