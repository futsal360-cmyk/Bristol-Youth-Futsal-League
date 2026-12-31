import { isCheltenhamSpaGirlsTeam, kitArtwork, teamKit, type TeamKit } from "@/data/team-kits";

function channel(hex: string, start: number) {
  return parseInt(hex.slice(start, start + 2), 16);
}

function brightness(hex: string) {
  return channel(hex, 1) * 0.299 + channel(hex, 3) * 0.587 + channel(hex, 5) * 0.114;
}

function numberInk(hex: string) {
  return brightness(hex) > 150 ? "#0b1016" : "#ffffff";
}

function kitNumberInk(kit: TeamKit) {
  if (kit.number) return kit.number;
  if (kit.pattern === "hoops" || kit.pattern === "stripes") return "#0b1016";
  const body = numberInk(kit.shirt);
  if (kit.pattern === "cuffs" && kit.trim && body === "#ffffff" && brightness(kit.trim) > 120) return kit.trim;
  return body;
}

function KitBadge({ src, wide }: { src: string; wide: boolean }) {
  return (
    <span className={`kit-badge${wide ? " kit-badge-wide" : ""}`} aria-hidden="true">
      <img src={src} alt="" width={128} height={128} />
    </span>
  );
}

function shirtName(name?: string) {
  const last = name?.trim().split(/\s+/).at(-1);
  return last ? last.toUpperCase() : "";
}

export function isFutsal360Team(team: string) {
  if (isCheltenhamSpaGirlsTeam(team)) return false;
  return /futsal\s*360|\bf360\b/i.test(team);
}

export function isManorFarmTeam(team: string) {
  return /manor\s*farm/i.test(team);
}

export function isDownendTeam(team: string) {
  return /\bdownend\b/i.test(team);
}

export function isBristolFutsalTeam(team: string) {
  return /bristol\s+futsal/i.test(team);
}

export function isValleyFutsalTeam(team: string) {
  return /valley\s*futsal|futsal\s*valley/i.test(team);
}

export function isG4ATeam(team: string) {
  return /\bg4a\b/i.test(team);
}

export function isBradleyStokeTeam(team: string) {
  return /bradley\s*stoke/i.test(team);
}

export function teamCrest(team: string) {
  if (isCheltenhamSpaGirlsTeam(team)) return "/cheltenham-spa-logo.png";
  if (isFutsal360Team(team)) return "/f360-logo.webp";
  if (isManorFarmTeam(team)) return "/manor-farm-logo.png";
  if (isDownendTeam(team)) return "/downend-logo.png";
  if (isDevelopTeam(team)) return "/develop-logo.png";
  if (isBristolFutsalTeam(team)) return "/bristol-futsal-logo.png";
  if (isValleyFutsalTeam(team)) return "/valley-futsal-logo.png";
  if (isG4ATeam(team)) return "/g4a-elite-logo.png";
  if (isBradleyStokeTeam(team)) return "/bradley-stoke-logo.png";
  return null;
}

export function kitBadge(team: string) {
  if (isDevelopTeam(team)) return "/badges/develop.png";
  if (isDownendTeam(team)) return "/badges/downend.png";
  return teamCrest(team);
}

export function isDevelopTeam(team: string) {
  return /\bdevelop\b/i.test(team);
}

export function FutsalShirt({
  number,
  color,
  name,
  team,
  kitImage,
  badge,
  className = "w-28",
}: {
  number?: number;
  color: string;
  name?: string;
  team?: string;
  kitImage?: string;
  badge?: string | null;
  className?: string;
}) {
  if (kitImage) {
    return <PhotoShirt src={kitImage} number={number} name={name} className={className} label="Green and gold shirt" badge={badge} />;
  }
  if (team && isFutsal360Team(team)) {
    return <Futsal360Shirt number={number} name={name} className={className} badge={badge} />;
  }
  if (team && isG4ATeam(team) && typeof number !== "number") {
    return <PhotoShirt src="/kits/g4a-elite.png" number={number} name={name} className={className} label="G4A Elite shirt" />;
  }
  const kit = team ? teamKit(team) : null;
  const src =
    team && isG4ATeam(team)
      ? "/kits/cuffs-d0122d-f7f7f7.png"
      : team && isDevelopTeam(team) && !kit
        ? "/kits/solid-1a1a1a.png"
        : kitArtwork(team ?? "", color);
  const ink = kit ? kitNumberInk(kit) : numberInk(color);
  return (
    <PhotoShirt
      src={src}
      number={number}
      name={name}
      className={className}
      label="Club shirt"
      ink={ink}
      badge={badge}
    />
  );
}

function Futsal360Shirt({
  number,
  name,
  className,
  badge,
}: {
  number?: number;
  name?: string;
  className: string;
  badge?: string | null;
}) {
  return <PhotoShirt src="/f360-back.webp" number={number} name={name} className={className} label="Futsal 360 shirt" badge={badge} />;
}

function PhotoShirt({
  src,
  number,
  name,
  className,
  label,
  ink = "#ffffff",
  badge,
}: {
  src: string;
  number?: number;
  name?: string;
  className: string;
  label: string;
  ink?: string;
  badge?: string | null;
}) {
  const digits = typeof number === "number" ? String(number) : "";
  const printed = shirtName(name);
  const shadow = ink === "#ffffff" ? "0 1px 0 rgba(0, 0, 0, 0.35)" : "0 1px 0 rgba(255, 255, 255, 0.45)";

  return (
    <div
      className={`relative isolate aspect-[780/819] ${className}`}
      style={{ containerType: "inline-size" }}
      role="img"
      aria-label={printed ? `${label}, ${printed}, number ${digits}` : `${label}, number ${digits}`}
    >
      <img src={src} alt="" width={780} height={819} className="h-full w-full object-contain" />
      {badge ? <KitBadge src={badge} wide={badge.includes("develop")} /> : null}
      {printed ? (
        <span
          className="pointer-events-none absolute left-1/2 -translate-x-1/2 font-bold uppercase leading-none"
          style={{
            top: "21%",
            color: ink,
            fontFamily: "Arial, Helvetica, sans-serif",
            fontSize: printed.length > 8 ? "8cqw" : "11cqw",
            letterSpacing: "0.16em",
            textShadow: shadow,
          }}
        >
          {printed}
        </span>
      ) : null}
      {digits ? (
        <span
          className="pointer-events-none absolute left-1/2 -translate-x-1/2 -translate-y-1/2 font-black leading-none"
          style={{
            top: "50%",
            color: ink,
            fontFamily: "Arial Black, Arial, Helvetica, sans-serif",
            fontSize: digits.length > 1 ? "34cqw" : "42cqw",
            letterSpacing: "-0.04em",
            textShadow: shadow,
          }}
        >
          {digits}
        </span>
      ) : null}
    </div>
  );
}
