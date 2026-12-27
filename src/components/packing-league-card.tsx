import { Bebas_Neue } from "next/font/google";
import { seniorPortrait } from "@/data/senior-profiles";
import { isYouthSide } from "@/data/senior-teams";

const cardNameFont = Bebas_Neue({
  subsets: ["latin"],
  weight: "400",
});

export function packingLeagueBadge(side: string, youthCard = false) {
  if (youthCard || isYouthSide(side)) {
    return { src: "/logo.webp", alt: "Bristol Futsal League" };
  }
  if (side === "Seniors") {
    return { src: "/leagues/nfs.jpg", alt: "FA Futsal National Futsal Series" };
  }
  if (side === "Reserves" || side === "Development") {
    return { src: "/leagues/nfl.jpg", alt: "National Futsal League" };
  }
  return { src: "/logo.webp", alt: "Bristol Futsal League" };
}

function NameFlourish({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      className={`packing-league-card-flourish${flip ? " is-flip" : ""}`}
      viewBox="0 0 34 14"
      aria-hidden="true"
    >
      <path d="M1.2 12.2 7.4 1.8h2.4L3.6 12.2H1.2Zm8.1 0L15.5 1.8h2.4L11.7 12.2H9.3Zm8.1 0L23.6 1.8H26L19.8 12.2h-2.4Z" />
      <path d="M28.4 7 31.6 2.4h1.8L30.2 7l3.2 4.6h-1.8L28.4 7Z" />
    </svg>
  );
}

export function PackingLeagueCard({
  name,
  side,
  image,
  overall,
  youthCard = false,
  compact = false,
  mini = false,
}: {
  name: string;
  side: string;
  image?: string | null;
  overall?: number | null;
  youthCard?: boolean;
  compact?: boolean;
  mini?: boolean;
}) {
  const youth = youthCard || isYouthSide(side);
  const league = packingLeagueBadge(side, youth);
  const parts = name.trim().split(/\s+/).filter(Boolean);

  return (
    <figure className={`packing-league-card${youth ? " is-youth" : ""}${compact || mini ? " is-compact" : ""}${mini ? " is-mini" : ""}`}>
      <div className="packing-league-card-stage" aria-hidden="true" />
      <div className="packing-league-card-frame">
        <div className="packing-league-card-sheen" aria-hidden="true" />
        <img src="/f360-logo.webp" alt="" width={72} height={72} className="packing-league-card-mark" />
        <img src={league.src} alt={league.alt} width={120} height={120} className="packing-league-card-badge" />
        {image ? (
          <div className="packing-league-card-portrait">
            <img src={image} alt="" width={320} height={384} className="packing-league-card-photo" />
          </div>
        ) : (
          <div className="packing-league-card-fallback">{(parts[0] ?? name).slice(0, 1)}</div>
        )}
        {overall != null ? (
          <p className="packing-league-card-ovr">
            <span>OVR</span>
            <strong>{overall}</strong>
          </p>
        ) : null}
      </div>
      <figcaption className={`${cardNameFont.className} packing-league-card-name`}>
        <span className="packing-league-card-nameplate">
          <NameFlourish />
          <span className="packing-league-card-fullname">{name}</span>
          <NameFlourish flip />
        </span>
        {youth ? <span className="packing-league-card-side">{side}</span> : null}
      </figcaption>
    </figure>
  );
}

export function PackingLeagueFace({
  name,
  side,
  overall,
}: {
  name: string;
  side: string;
  overall?: number | null;
}) {
  return (
    <span className="packing-league-face">
      <span className="packing-league-face-scale">
        <PackingLeagueCard name={name} side={side} image={seniorPortrait(name)} overall={overall} mini />
      </span>
    </span>
  );
}
