import { memo } from "react";
import type { ModuleId } from "../types/career";

export const MiniIsoCubeMark = memo(function MiniIsoCubeMark({
  className = "w-7 h-7",
}: {
  className?: string;
}) {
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
        fillOpacity="0.9"
        stroke="var(--text-primary)"
        strokeOpacity="0.35"
        strokeWidth="1"
      />
      <polygon
        points="5,11.5 18,19 18,32 5,24.5"
        fill="var(--accent-navy)"
        fillOpacity="0.9"
        stroke="var(--text-primary)"
        strokeOpacity="0.35"
        strokeWidth="1"
      />
      <polygon
        points="31,11.5 18,19 18,32 31,24.5"
        fill="var(--accent-terracotta)"
        fillOpacity="0.9"
        stroke="var(--text-primary)"
        strokeOpacity="0.35"
        strokeWidth="1"
      />
    </svg>
  );
});

export const SubtleArchCornerAccent = memo(function SubtleArchCornerAccent() {
  return (
    <svg
      viewBox="0 0 120 72"
      className="w-28 h-16 shrink-0 opacity-90 hidden sm:block"
      aria-hidden="true"
    >
      <line x1="10" y1="62" x2="110" y2="62" stroke="var(--border-hairline)" strokeWidth="1" />
      <line
        x1="25"
        y1="54"
        x2="105"
        y2="54"
        stroke="var(--border-hairline)"
        strokeWidth="0.8"
        strokeDasharray="3 3"
      />
      <polygon
        points="34,54 46,47 58,54 46,61"
        fill="var(--bg-stone)"
        stroke="var(--border-hairline)"
        strokeWidth="0.9"
      />
      <polygon
        points="48,46 60,39 72,46 60,53"
        fill="var(--accent-sage)"
        fillOpacity="0.85"
        stroke="var(--text-primary)"
        strokeOpacity="0.25"
        strokeWidth="0.8"
      />
      <polygon
        points="62,36 74,29 86,36 74,43"
        fill="var(--accent-terracotta)"
        fillOpacity="0.85"
        stroke="var(--text-primary)"
        strokeOpacity="0.25"
        strokeWidth="0.8"
      />
      <polygon
        points="74,43 86,36 86,52 74,59"
        fill="var(--accent-navy)"
        fillOpacity="0.85"
        stroke="var(--text-primary)"
        strokeOpacity="0.25"
        strokeWidth="0.8"
      />
      <polygon
        points="62,36 74,43 74,59 62,52"
        fill="var(--accent-slate)"
        fillOpacity="0.8"
        stroke="var(--text-primary)"
        strokeOpacity="0.25"
        strokeWidth="0.8"
      />
    </svg>
  );
});

export const IsoModuleEmblem = memo(function IsoModuleEmblem({
  module,
  className = "w-9 h-9 shrink-0",
}: {
  module: ModuleId;
  className?: string;
}) {
  switch (module) {
    case "explorer":
      // Architectural city towers
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true" fill="none">
          <rect x="6" y="18" width="8" height="16" fill="var(--accent-slate)" fillOpacity="0.8" stroke="var(--text-primary)" strokeOpacity="0.3" />
          <rect x="16" y="10" width="9" height="24" fill="var(--accent-navy)" fillOpacity="0.85" stroke="var(--text-primary)" strokeOpacity="0.3" />
          <rect x="27" y="14" width="7" height="20" fill="var(--accent-sage)" fillOpacity="0.85" stroke="var(--text-primary)" strokeOpacity="0.3" />
          <line x1="4" y1="34" x2="36" y2="34" stroke="var(--border-hairline)" strokeWidth="1.2" />
        </svg>
      );
    case "assessment":
      // Modular geometric skill blocks
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true" fill="none">
          <polygon points="12,24 20,19 28,24 20,29" fill="var(--accent-sage)" stroke="var(--text-primary)" strokeOpacity="0.3" />
          <polygon points="12,17 20,12 28,17 20,22" fill="var(--accent-slate)" stroke="var(--text-primary)" strokeOpacity="0.3" />
          <polygon points="12,10 20,5 28,10 20,15" fill="var(--accent-terracotta)" stroke="var(--text-primary)" strokeOpacity="0.3" />
        </svg>
      );
    case "learning":
      // Architectural staircase
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true" fill="none">
          <path d="M6 32 H14 V25 H22 V18 H30 V11 H35 V32 Z" fill="var(--accent-sage)" fillOpacity="0.85" stroke="var(--text-primary)" strokeOpacity="0.3" />
          <line x1="6" y1="32" x2="36" y2="32" stroke="var(--border-hairline)" strokeWidth="1.2" />
        </svg>
      );
    case "projects":
      // Organized modular workspace grid
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true" fill="none">
          <rect x="6" y="8" width="12" height="10" fill="var(--bg-stone)" stroke="var(--text-primary)" strokeOpacity="0.35" />
          <rect x="22" y="8" width="12" height="10" fill="var(--accent-sage)" fillOpacity="0.85" stroke="var(--text-primary)" strokeOpacity="0.35" />
          <rect x="6" y="22" width="28" height="10" fill="var(--accent-terracotta)" fillOpacity="0.8" stroke="var(--text-primary)" strokeOpacity="0.35" />
        </svg>
      );
    case "resume":
      // Editorial structured document grid
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true" fill="none">
          <rect x="9" y="5" width="22" height="30" fill="var(--bg-surface)" stroke="var(--text-primary)" strokeOpacity="0.45" />
          <line x1="13" y1="12" x2="27" y2="12" stroke="var(--accent-terracotta)" strokeWidth="2" />
          <line x1="13" y1="18" x2="27" y2="18" stroke="var(--border-hairline)" strokeWidth="1.5" />
          <line x1="13" y1="23" x2="24" y2="23" stroke="var(--border-hairline)" strokeWidth="1.5" />
          <line x1="13" y1="28" x2="21" y2="28" stroke="var(--accent-sage)" strokeWidth="1.5" />
        </svg>
      );
    case "interviews":
      // Architectural conference pavilion
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true" fill="none">
          <polygon points="20,6 34,14 6,14" fill="var(--accent-terracotta)" fillOpacity="0.85" stroke="var(--text-primary)" strokeOpacity="0.3" />
          <rect x="10" y="14" width="4" height="16" fill="var(--bg-stone)" stroke="var(--text-primary)" strokeOpacity="0.3" />
          <rect x="18" y="14" width="4" height="16" fill="var(--accent-slate)" fillOpacity="0.8" stroke="var(--text-primary)" strokeOpacity="0.3" />
          <rect x="26" y="14" width="4" height="16" fill="var(--bg-stone)" stroke="var(--text-primary)" strokeOpacity="0.3" />
          <rect x="6" y="30" width="28" height="4" fill="var(--accent-navy)" fillOpacity="0.85" />
        </svg>
      );
    case "opportunities":
      // Structural plaza / bridge beacon
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true" fill="none">
          <circle cx="20" cy="20" r="12" stroke="var(--accent-slate)" strokeWidth="1.2" strokeDasharray="3 2" />
          <circle cx="20" cy="20" r="6" fill="var(--accent-terracotta)" fillOpacity="0.85" />
          <line x1="20" y1="4" x2="20" y2="36" stroke="var(--border-hairline)" strokeWidth="1" />
          <line x1="4" y1="20" x2="36" y2="20" stroke="var(--border-hairline)" strokeWidth="1" />
        </svg>
      );
    case "analytics":
      // Architectural proportional columns
      return (
        <svg viewBox="0 0 40 40" className={className} aria-hidden="true" fill="none">
          <rect x="6" y="22" width="6" height="12" fill="var(--accent-slate)" />
          <rect x="16" y="14" width="6" height="20" fill="var(--accent-sage)" />
          <rect x="26" y="8" width="6" height="26" fill="var(--accent-terracotta)" />
          <line x1="4" y1="34" x2="36" y2="34" stroke="var(--border-hairline)" strokeWidth="1.2" />
        </svg>
      );
    default:
      return <MiniIsoCubeMark className={className} />;
  }
});
