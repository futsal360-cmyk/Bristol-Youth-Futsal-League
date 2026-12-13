import { teamCrest } from "@/components/futsal-shirt";

export function TeamName({
  name,
  className = "",
  crestClassName = "h-6 w-6",
  champion = false,
}: {
  name: string;
  className?: string;
  crestClassName?: string;
  champion?: boolean;
}) {
  const crest = teamCrest(name);
  return (
    <span className={`inline-flex max-w-full items-center gap-2 ${className}`}>
      {crest ? <img src={crest} alt="" width={32} height={32} className={`${crestClassName} shrink-0 object-contain`} /> : null}
      <span className="min-w-0">{name}</span>
      {champion ? (
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" role="img" aria-label="Playoff final winners">
          <path
            fill="#e8a317"
            d="M7 3h10v2h3.2A2.8 2.8 0 0 1 18 9.6 6.2 6.2 0 0 1 13.2 14H13a4 4 0 0 1-2 .8V17h4v2H9v-2h4v-2.2A4 4 0 0 1 11 14h-.2A6.2 6.2 0 0 1 6 9.6 2.8 2.8 0 0 1 3.8 5H7V3zm0 4H5.5A1.2 1.2 0 0 0 6.6 8.4c.3.5.7.8 1.2 1 .1-.7.2-1.5.2-2.4zm10 0c0 .9.1 1.7.2 2.4.5-.2.9-.5 1.2-1A1.2 1.2 0 0 0 18.5 7H17z"
          />
        </svg>
      ) : null}
    </span>
  );
}
