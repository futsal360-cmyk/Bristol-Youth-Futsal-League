import localFont from "next/font/local";
import { isCheltenhamSpaGirlsTeam, kitArtwork, teamKit, type TeamKit } from "@/data/team-kits";

const kitLetterFont = localFont({
  src: "../fonts/letter-jacket.woff2",
  display: "swap",
});

const kitOutlineFont = localFont({
  src: "../fonts/letter-jacket-outline.woff2",
  display: "swap",
});

const lightInk = "#f7f7f7";
const darkInk = "#141414";

type Lettering = {
  top: string;
  mid: string;
  bottom: string;
  edge: string;
  shadow: string;
};

function channel(hex: string, start: number) {
  return parseInt(hex.slice(start, start + 2), 16) / 255;
}

function linear(value: number) {
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

function luminance(hex: string) {
  const raw = hex.replace("#", "");
  const red = linear(channel(raw, 0));
  const green = linear(channel(raw, 2));
  const blue = linear(channel(raw, 4));
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrast(left: string, right: string) {
  const lighter = Math.max(luminance(left), luminance(right));
  const darker = Math.min(luminance(left), luminance(right));
  return (lighter + 0.05) / (darker + 0.05);
}

function weakestContrast(ink: string, colours: string[]) {
  return Math.min(...colours.map((colour) => contrast(ink, colour)));
}

function channels(hex: string) {
  const raw = hex.replace("#", "");
  return [parseInt(raw.slice(0, 2), 16), parseInt(raw.slice(2, 4), 16), parseInt(raw.slice(4, 6), 16)] as const;
}

// Gold, yellow, and other light shirts need dark print. Mid greens and dark kits read better as silver with a dark keyline.
function needsDarkPrint(colours: string[]) {
  return colours.some((colour) => {
    if (luminance(colour) >= 0.5) return true;
    const [red, green, blue] = channels(colour);
    return luminance(colour) >= 0.33 && red >= 170 && green >= 120 && blue <= 130;
  });
}

// Shirt numbers and names use the ink that stays readable on every colour the print crosses.
function letteringForColours(colours: string[]): Lettering {
  const usable = colours.filter((colour) => /^#[0-9a-fA-F]{6}$/.test(colour));
  const grounds = usable.length > 0 ? usable : ["#1a1a1a"];
  const darkPrint =
    needsDarkPrint(grounds) || weakestContrast(darkInk, grounds) >= weakestContrast(lightInk, grounds) + 2.8;
  if (darkPrint) {
    return {
      top: "#5c5c5c",
      mid: "#2c2c2c",
      bottom: "#101010",
      edge: "#f6f6f6",
      shadow: "drop-shadow(0.014em 0.046em 0.03em rgb(0 0 0 / 0.48))",
    };
  }
  return {
    top: "#ffffff",
    mid: "#f1f1f1",
    bottom: "#cfcfcf",
    edge: "#141414",
    shadow: "drop-shadow(0 0.01em 0 rgb(255 255 255 / 0.16)) drop-shadow(0.012em 0.048em 0.032em rgb(0 0 0 / 0.5))",
  };
}

function kitLettering(kit: TeamKit | null, fallback: string): Lettering {
  if (!kit) return letteringForColours([fallback]);
  const colours = [kit.shirt];
  if (kit.trim && (kit.pattern === "stripes" || kit.pattern === "hoops" || kit.pattern === "waves")) colours.push(kit.trim);
  return letteringForColours(colours);
}

function photoLettering(src: string): Lettering {
  if (src.includes("example-green-gold")) return letteringForColours(["#008f2f", "#14c450"]);
  if (src.includes("f360-back")) return letteringForColours(["#3e018c", "#7210c7"]);
  if (src.includes("valley-futsal")) return letteringForColours(["#23211d", "#c9a227"]);
  if (src.includes("g4a-elite")) return letteringForColours(["#d0122d"]);
  return letteringForColours(["#1a1a1a"]);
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
    return (
      <PhotoShirt
        src={kitImage}
        number={number}
        name={name}
        className={className}
        label="Green and gold shirt"
        lettering={photoLettering(kitImage)}
        badge={badge}
      />
    );
  }
  if (team && isFutsal360Team(team)) {
    return <Futsal360Shirt number={number} name={name} className={className} badge={badge} />;
  }
  if (team && isG4ATeam(team) && typeof number !== "number") {
    return (
      <PhotoShirt
        src="/kits/g4a-elite.png"
        number={number}
        name={name}
        className={className}
        label="G4A Elite shirt"
        lettering={photoLettering("/kits/g4a-elite.png")}
      />
    );
  }
  const kit = team ? teamKit(team) : null;
  const src =
    team && isG4ATeam(team)
      ? "/kits/cuffs-d0122d-f7f7f7.png"
      : team && isDevelopTeam(team) && !kit
        ? "/kits/solid-1a1a1a.png"
        : kitArtwork(team ?? "", color);
  const lettering = team && isValleyFutsalTeam(team) ? photoLettering(src) : kitLettering(kit, color);
  return (
    <PhotoShirt
      src={src}
      number={number}
      name={name}
      className={className}
      label="Club shirt"
      lettering={lettering}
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
  return (
    <PhotoShirt
      src="/f360-back.webp"
      number={number}
      name={name}
      className={className}
      label="Futsal 360 shirt"
      lettering={photoLettering("/f360-back.webp")}
      badge={badge}
    />
  );
}

function nameSize(name: string) {
  if (name.length > 12) return "5.6cqw";
  if (name.length > 11) return "6cqw";
  if (name.length > 9) return "6.8cqw";
  if (name.length > 7) return "7.8cqw";
  if (name.length > 5) return "8.8cqw";
  return "10.4cqw";
}

function KitPrint({
  text,
  lettering,
  className,
  style,
}: {
  text: string;
  lettering: Lettering;
  className: string;
  style: { top?: string; fontSize: string; letterSpacing: string };
}) {
  const face = {
    fontSize: style.fontSize,
    letterSpacing: style.letterSpacing,
  };

  return (
    <span
      className={`pointer-events-none absolute left-1/2 -translate-x-1/2 ${className}`}
      style={{
        top: style.top,
        filter: lettering.shadow,
      }}
    >
      <span className="inline-grid whitespace-nowrap leading-none">
        <span
          className={`${kitLetterFont.className} col-start-1 row-start-1`}
          style={{
            ...face,
            lineHeight: 1,
            backgroundImage: `linear-gradient(180deg, ${lettering.top} 0%, ${lettering.mid} 46%, ${lettering.bottom} 100%)`,
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
            WebkitTextFillColor: "transparent",
          }}
        >
          {text}
        </span>
        <span
          aria-hidden="true"
          className={`${kitOutlineFont.className} col-start-1 row-start-1`}
          style={{ ...face, lineHeight: 1, color: lettering.edge }}
        >
          {text}
        </span>
      </span>
    </span>
  );
}

function PhotoShirt({
  src,
  number,
  name,
  className,
  label,
  lettering,
  badge,
}: {
  src: string;
  number?: number;
  name?: string;
  className: string;
  label: string;
  lettering: Lettering;
  badge?: string | null;
}) {
  const digits = typeof number === "number" ? String(number) : "";
  const printed = shirtName(name);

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
        <KitPrint
          text={printed}
          lettering={lettering}
          className="max-w-[84%] text-center uppercase leading-none"
          style={{
            top: "18%",
            fontSize: nameSize(printed),
            letterSpacing: "0",
          }}
        />
      ) : null}
      {digits ? (
        <KitPrint
          text={digits}
          lettering={lettering}
          className="-translate-y-1/2 leading-none"
          style={{
            top: "53%",
            fontSize: digits.length > 1 ? "38cqw" : "46cqw",
            letterSpacing: "0.02em",
          }}
        />
      ) : null}
    </div>
  );
}
