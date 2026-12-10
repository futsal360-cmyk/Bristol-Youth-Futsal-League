import Link from "next/link";

function VideoCamera() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 fill-current">
      <path d="M4 7.5A2.5 2.5 0 0 1 6.5 5h7A2.5 2.5 0 0 1 16 7.5V9l4.2-2.1a1 1 0 0 1 1.3.95v8.3a1 1 0 0 1-1.3.95L16 15v1.5a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 4 16.5v-9Z" />
    </svg>
  );
}

export function WatchCamera({
  href,
  home,
  away,
  className = "",
  tone = "brand",
}: {
  href: string | null;
  home: string;
  away: string;
  className?: string;
  tone?: "brand" | "orange";
}) {
  const cameraClass =
    tone === "orange"
      ? "inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--club,#e89020)] text-[var(--club-ink,#1a1204)] transition hover:brightness-110"
      : "inline-flex h-8 w-8 items-center justify-center rounded-full bg-brand text-white transition hover:bg-brand-deep";
  const classes = `${cameraClass} ${className}`;
  if (!href) {
    return (
      <Link href="/login" aria-label={`Sign in to watch ${home} against ${away}`} className={classes}>
        <VideoCamera />
      </Link>
    );
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Watch ${home} against ${away} on Veo`}
      className={classes}
    >
      <VideoCamera />
    </a>
  );
}
