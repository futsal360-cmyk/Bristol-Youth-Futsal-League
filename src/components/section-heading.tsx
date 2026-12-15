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
      <p className={`font-bold uppercase ${onDark ? "text-xs tracking-[0.22em] text-[#f3d48a]" : "text-sm tracking-[0.18em] text-accent-deep"}`}>
        {eyebrow}
      </p>
      <h2 id={id} className={`mt-2 tracking-tight ${onDark ? "text-4xl font-black uppercase text-white sm:text-5xl" : "mt-3 text-3xl font-semibold text-brand sm:text-4xl"}`}>
        {title}
      </h2>
      {description ? (
        <p className={onDark ? "mt-3 max-w-2xl text-sm leading-6 text-[#9aa6b6]" : "mt-4 text-lg leading-8 text-muted"}>{description}</p>
      ) : null}
    </div>
  );
}
