import { teamCrest } from "@/components/futsal-shirt";

export function TeamName({
  name,
  className = "",
  crestClassName = "h-6 w-6",
}: {
  name: string;
  className?: string;
  crestClassName?: string;
}) {
  const crest = teamCrest(name);
  return (
    <span className={`inline-flex max-w-full items-center gap-2 ${className}`}>
      {crest ? <img src={crest} alt="" className={`${crestClassName} shrink-0 object-contain`} /> : null}
      <span className="min-w-0">{name}</span>
    </span>
  );
}
