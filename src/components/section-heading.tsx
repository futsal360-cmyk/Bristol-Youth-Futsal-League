export function SectionHeading({
  eyebrow,
  title,
  description,
  id,
  onDark = false,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  id: string;
  onDark?: boolean;
}) {
  return (
    <div className="max-w-2xl">
      <p className={`text-sm font-semibold uppercase tracking-[0.18em] ${onDark ? "text-[#f0b45a]" : "text-accent-deep"}`}>
        {eyebrow}
      </p>
      <h2 id={id} className={`mt-3 text-3xl font-semibold tracking-tight sm:text-4xl ${onDark ? "text-white" : "text-brand"}`}>
        {title}
      </h2>
      {description ? (
        <p className={`mt-4 text-lg leading-8 ${onDark ? "text-white/70" : "text-muted"}`}>{description}</p>
      ) : null}
    </div>
  );
}
