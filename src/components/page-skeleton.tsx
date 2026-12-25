export function PageSkeleton({
  label = "Loading",
  cards = 3,
  brand = "site",
  full = false,
}: {
  label?: string;
  cards?: number;
  brand?: "site" | "seniors" | "app";
  full?: boolean;
}) {
  const seniors = brand !== "site";
  const app = brand === "app";
  const loader = (
    <div
      className={`page-loader ${app ? "is-app" : seniors ? "is-seniors" : "is-site"}${full ? " is-full" : ""}`}
      aria-busy="true"
      aria-live="polite"
    >
      <div className="page-loader-brand">
        <span className="page-loader-mark">
          <img
            src={seniors ? "/f360-logo.webp" : "/logo.webp"}
            alt=""
            width={72}
            height={72}
          />
        </span>
        <div className="min-w-0">
          <p className="page-loader-kicker">{seniors ? "Futsal 360" : "Futsoul"}</p>
          <p className="page-loader-label">{label}</p>
        </div>
      </div>
      <div className="page-loader-bar" aria-hidden="true" />
      <div className="page-loader-cards">
        {Array.from({ length: cards }, (_, index) => (
          <div key={index} className="page-loader-card" />
        ))}
      </div>
    </div>
  );

  if (!full) return loader;

  return (
    <div className={`page-loader-stage${app ? " seniors-stage seniors-app-shell youth-pack-stage" : seniors ? " seniors-stage youth-pack-stage" : ""}`}>
      {loader}
    </div>
  );
}
