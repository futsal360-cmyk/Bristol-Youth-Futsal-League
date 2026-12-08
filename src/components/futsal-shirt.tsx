import { teamKit } from "@/data/team-kits";

function channel(hex: string, start: number) {
  return parseInt(hex.slice(start, start + 2), 16);
}

function numberInk(hex: string) {
  const brightness = channel(hex, 1) * 0.299 + channel(hex, 3) * 0.587 + channel(hex, 5) * 0.114;
  return brightness > 165 ? "#0b1016" : "#ffffff";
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
  const ink = kit?.trim ?? numberInk(shirt);
  const shadow = kit
    ? "0 1px 1px rgba(0, 0, 0, 0.55)"
    : ink === "#ffffff"
      ? "0 1px 1px rgba(20, 8, 28, 0.45)"
      : "0 1px 0 rgba(255, 255, 255, 0.45)";

  return (
    <div
      className={`relative isolate aspect-[787/946] ${className}`}
      style={{ containerType: "inline-size" }}
      role="img"
      aria-label={digits ? `Football shirt, number ${digits}` : "Football shirt"}
    >
      <div
        className="absolute inset-0"
        style={{
          backgroundColor: shirt,
          ...shirtMask,
        }}
      />
      {kit ? (
        <>
          <div className="absolute inset-0" style={{ backgroundColor: kit.trim, clipPath: "inset(30% 80% 58% 2%)", ...shirtMask }} />
          <div className="absolute inset-0" style={{ backgroundColor: kit.trim, clipPath: "inset(30% 2% 58% 80%)", ...shirtMask }} />
        </>
      ) : null}
      <img
        src="/kit-shirt.png"
        alt=""
        className="pointer-events-none absolute inset-0 h-full w-full object-contain mix-blend-multiply"
      />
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
