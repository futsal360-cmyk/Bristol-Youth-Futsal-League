import { teamKit, type TeamKit } from "@/data/team-kits";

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

function patternFill(kit: TeamKit): { backgroundColor?: string; backgroundImage?: string } {
  if (kit.pattern === "hoops" && kit.trim) {
    return {
      backgroundImage: `repeating-linear-gradient(to bottom, ${kit.shirt} 0 8%, ${kit.trim} 8% 16%)`,
    };
  }
  if (kit.pattern === "stripes" && kit.trim) {
    return {
      backgroundImage: `repeating-linear-gradient(to right, ${kit.shirt} 0 8%, ${kit.trim} 8% 16%)`,
    };
  }
  return { backgroundColor: kit.shirt };
}

function waveLines(red: string, black: string) {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 80' preserveAspectRatio='none'><path d='M0 16 Q15 4 30 16 T60 16 T90 16 T120 16' fill='none' stroke='${red}' stroke-width='3.5'/><path d='M0 34 Q15 22 30 34 T60 34 T90 34 T120 34' fill='none' stroke='${black}' stroke-width='3.5'/><path d='M0 52 Q15 40 30 52 T60 52 T90 52 T120 52' fill='none' stroke='${red}' stroke-width='3.5'/><path d='M0 70 Q15 58 30 70 T60 70 T90 70 T120 70' fill='none' stroke='${black}' stroke-width='3.5'/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

const shirtMask = {
  maskImage: "url(/kit-shirt.png)",
  WebkitMaskImage: "url(/kit-shirt.png)",
  maskRepeat: "no-repeat",
  WebkitMaskRepeat: "no-repeat",
  maskPosition: "center",
  WebkitMaskPosition: "center",
  maskSize: "contain",
  WebkitMaskSize: "contain",
} as const;

function shirtName(name?: string) {
  const last = name?.trim().split(/\s+/).at(-1);
  return last ? last.toUpperCase() : "";
}

export function isFutsal360Team(team: string) {
  return /futsal\s*360|\bf360\b/i.test(team);
}

export function isManorFarmTeam(team: string) {
  return /manor\s*farm/i.test(team);
}

export function isDownendTeam(team: string) {
  return /\bdownend\b/i.test(team);
}

export function teamCrest(team: string) {
  if (isFutsal360Team(team)) return "/f360-logo.png";
  if (isManorFarmTeam(team)) return "/manor-farm-logo.png";
  if (isDownendTeam(team)) return "/downend-logo.png";
  return null;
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
  className = "w-28",
}: {
  number?: number;
  color: string;
  name?: string;
  team?: string;
  kitImage?: string;
  className?: string;
}) {
  if (kitImage) {
    return <PhotoShirt src={kitImage} number={number} name={name} className={className} label="Green and gold shirt" />;
  }
  if (team && isFutsal360Team(team)) {
    return <Futsal360Shirt number={number} name={name} className={className} />;
  }
  if (team && isDevelopTeam(team)) {
    return (
      <PhotoShirt
        src="/develop-kit-back.png"
        number={number}
        name={name}
        className={className}
        label="Develop shirt"
        ink="#1c1c1c"
      />
    );
  }

  const kit = team ? teamKit(team) : null;
  const shirt = kit?.shirt ?? color;
  const digits = typeof number === "number" ? String(number) : "";
  const label = shirtName(name);
  const ink = kit ? kitNumberInk(kit) : numberInk(shirt);
  const shadow =
    ink === "#ffffff" ? "0 1px 1px rgba(20, 8, 28, 0.45)" : "0 1px 0 rgba(255, 255, 255, 0.55)";

  return (
    <div
      className={`relative isolate aspect-[787/946] ${className}`}
      style={{ containerType: "inline-size" }}
      role="img"
      aria-label={digits ? `Football shirt, number ${digits}` : "Football shirt"}
    >
      <div className="absolute inset-0" style={{ ...(kit ? patternFill(kit) : { backgroundColor: shirt }), ...shirtMask }} />
      <img
        src="/kit-shirt.png"
        alt=""
        className="pointer-events-none absolute inset-0 h-full w-full object-contain mix-blend-multiply"
      />
      {kit?.pattern === "cuffs" && kit.trim ? (
        <>
          <div className="absolute inset-0" style={{ backgroundColor: kit.trim, clipPath: "inset(28% 74% 54% 0%)", ...shirtMask }} />
          <div className="absolute inset-0" style={{ backgroundColor: kit.trim, clipPath: "inset(28% 0% 54% 74%)", ...shirtMask }} />
        </>
      ) : null}
      {kit?.pattern === "waves" && kit.trim ? (
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: waveLines(kit.trim, "#1a1a1a"),
            backgroundRepeat: "no-repeat",
            backgroundPosition: "center 48%",
            backgroundSize: "58% 46%",
            ...shirtMask,
          }}
        />
      ) : null}
      <div className="pointer-events-none absolute inset-x-[12%] top-[40%] flex flex-col items-center text-center">
        {label ? (
          <span
            className="max-w-full font-bold uppercase leading-none"
            style={{
              color: ink,
              fontFamily: "Arial, Helvetica, sans-serif",
              fontSize: label.length > 6 ? "11cqw" : "13cqw",
              letterSpacing: "0.14em",
              textShadow: shadow,
            }}
          >
            {label}
          </span>
        ) : null}
        {digits ? (
          <span
            className="font-black leading-[0.85]"
            style={{
              color: ink,
              fontFamily: "Arial, Helvetica, sans-serif",
              fontSize: digits.length > 1 ? "30cqw" : "38cqw",
              marginTop: "4cqw",
              textShadow: shadow,
            }}
          >
            {digits}
          </span>
        ) : null}
      </div>
    </div>
  );
}

function Futsal360Shirt({ number, name, className }: { number?: number; name?: string; className: string }) {
  return <PhotoShirt src="/f360-back.png" number={number} name={name} className={className} label="Futsal 360 shirt" />;
}

function PhotoShirt({
  src,
  number,
  name,
  className,
  label,
  ink = "#ffffff",
}: {
  src: string;
  number?: number;
  name?: string;
  className: string;
  label: string;
  ink?: string;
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
      <img src={src} alt="" className="h-full w-full object-contain" />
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
