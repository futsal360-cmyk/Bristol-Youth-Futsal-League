import Link from "next/link";

export function PlaceholderPage({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <section className="mx-auto flex min-h-[50vh] w-full max-w-3xl flex-col justify-center px-5 py-24 sm:px-8">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-accent-deep">
        {eyebrow}
      </p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-brand">{title}</h1>
      <p className="mt-5 text-lg leading-8 text-muted">{description}</p>
      <Link
        href="/"
        className="mt-8 inline-flex w-fit rounded-full bg-brand px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-deep"
      >
        Back to homepage
      </Link>
    </section>
  );
}
