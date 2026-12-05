interface LogoMarkProps {
  size?: number;
  className?: string;
}

// invariant: mesmo desenho de src/app/icon.svg (favicon) — se mudar um, mude o outro
// e regere os PNGs de public/icons (ver docs/07-design-system.md).
export function LogoMark({ size = 32, className }: LogoMarkProps): JSX.Element {
  return (
    <svg
      className={["logo-mark", className].filter(Boolean).join(" ")}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      aria-hidden="true"
      focusable="false"
    >
      <rect width="64" height="64" rx="14" fill="var(--steel-900)" />
      <path
        d="M14 46 32 16 50 46Z M32 16v30 M21.5 34h21"
        fill="none"
        stroke="#f3f6f7"
        strokeWidth="4.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <circle cx="32" cy="34" r="5.5" fill="var(--brass-400)" />
      <circle cx="14" cy="46" r="3.5" fill="var(--brass-400)" />
      <circle cx="50" cy="46" r="3.5" fill="var(--brass-400)" />
      <circle cx="32" cy="16" r="3.5" fill="var(--brass-400)" />
    </svg>
  );
}

interface LogoProps {
  size?: number;
  className?: string;
}

export function Logo({ size = 32, className }: LogoProps): JSX.Element {
  return (
    <span className={["logo", className].filter(Boolean).join(" ")}>
      <LogoMark size={size} />
      <span className="logo-word">
        eteron<span className="logo-accent">hub</span>
      </span>
    </span>
  );
}
