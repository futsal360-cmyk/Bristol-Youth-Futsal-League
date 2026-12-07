export function CourtGraphic() {
  return (
    <svg
      viewBox="0 0 640 420"
      role="img"
      aria-label="Illustration of an indoor futsal court"
      className="h-auto w-full"
    >
      <defs>
        <linearGradient id="court-floor" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#4a1d86" />
          <stop offset="100%" stopColor="#2a0d4e" />
        </linearGradient>
        <pattern id="court-grain" width="18" height="18" patternUnits="userSpaceOnUse">
          <path d="M0 18L18 0" stroke="#ffffff" strokeOpacity="0.05" />
        </pattern>
      </defs>
      <rect x="16" y="16" width="608" height="388" rx="28" fill="url(#court-floor)" />
      <rect x="16" y="16" width="608" height="388" rx="28" fill="url(#court-grain)" />
      <rect x="48" y="46" width="544" height="328" rx="8" fill="none" stroke="#ffffff" strokeOpacity="0.85" strokeWidth="3" />
      <line x1="320" y1="46" x2="320" y2="374" stroke="#ffffff" strokeOpacity="0.85" strokeWidth="3" />
      <circle cx="320" cy="210" r="52" fill="none" stroke="#ffffff" strokeOpacity="0.85" strokeWidth="3" />
      <circle cx="320" cy="210" r="5" fill="#14b84a" />
      <rect x="48" y="132" width="78" height="156" fill="none" stroke="#ffffff" strokeOpacity="0.85" strokeWidth="3" />
      <rect x="514" y="132" width="78" height="156" fill="none" stroke="#ffffff" strokeOpacity="0.85" strokeWidth="3" />
      <path d="M126 168a42 42 0 0 1 0 84" fill="none" stroke="#ffffff" strokeOpacity="0.7" strokeWidth="3" />
      <path d="M514 168a42 42 0 0 0 0 84" fill="none" stroke="#ffffff" strokeOpacity="0.7" strokeWidth="3" />
      <circle cx="168" cy="210" r="16" fill="#14b84a" />
      <path d="M160 214c4 3 12 3 16-1" fill="none" stroke="#12301c" strokeWidth="1.4" />
      <path d="M163 206h10" stroke="#12301c" strokeWidth="1.2" />
      <g fill="#ffffff">
        <circle cx="214" cy="154" r="11" />
        <path d="M198 188c2-16 12-24 16-24s14 8 16 24c8 2 18 8 18 18v18h-68v-18c0-10 10-16 18-18z" />
        <circle cx="430" cy="246" r="11" />
        <path d="M414 280c2-16 12-24 16-24s14 8 16 24c8 2 18 8 18 18v18h-68v-18c0-10 10-16 18-18z" />
      </g>
      <g fill="#14b84a">
        <circle cx="250" cy="262" r="11" />
        <path d="M234 296c2-16 12-24 16-24s14 8 16 24c8 2 18 8 18 18v18h-68v-18c0-10 10-16 18-18z" />
      </g>
    </svg>
  );
}
