import { isFutsal360Team, isManorFarmTeam } from "@/components/futsal-shirt";

export function TeamName({
  name,
  className = "",
  crestClassName = "h-6 w-6",
}: {
  name: string;
  className?: string;
  crestClassName?: string;
}) {
  return (
    <span className={`inline-flex max-w-full items-center gap-2 ${className}`}>
      {isFutsal360Team(name) ? (
        <img src="/f360-logo.png" alt="" className={`${crestClassName} shrink-0 object-contain`} />
      ) : isManorFarmTeam(name) ? (
        <img src="/manor-farm-logo.png" alt="" className={`${crestClassName} shrink-0 object-contain`} />
      ) : null}
      <span className="min-w-0">{name}</span>
    </span>
  );
}
