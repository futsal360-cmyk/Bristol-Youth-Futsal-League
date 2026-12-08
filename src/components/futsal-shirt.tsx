function channel(hex: string, start: number) {
  return parseInt(hex.slice(start, start + 2), 16);
}

function numberInk(hex: string) {
  const brightness = channel(hex, 1) * 0.299 + channel(hex, 3) * 0.587 + channel(hex, 5) * 0.114;
  return brightness > 165 ? "#1c1428" : "#ffffff";
}

function shirtName(name?: string) {
  const last = name?.trim().split(/\s+/).at(-1);
  return last ? last.toUpperCase() : "";
}

export function FutsalShirt({
  number,
  color,
  name,
  className = "w-28",
}: {
  number: number;
  color: string;
  name?: string;
  className?: string;
}) {
  const digits = String(number);
  const label = shirtName(name);
  const ink = numberInk(color);
  const shadow =
    ink === "#ffffff" ? "0 1px 1px rgba(20, 8, 28, 0.45)" : "0 1px 0 rgba(255, 255, 255, 0.45)";

  return (
    <div
      className={`relative isolate aspect-[787/946] ${className}`}
      style={{ containerType: "inline-size" }}
      role="img"
      aria-label={`Football shirt, number ${digits}`}
    >
      <div
        className="absolute inset-0"
        style={{
          backgroundColor: color,
          maskImage: "url(/kit-shirt.png)",
          WebkitMaskImage: "url(/kit-shirt.png)",
          maskRepeat: "no-repeat",
          WebkitMaskRepeat: "no-repeat",
          maskPosition: "center",
          WebkitMaskPosition: "center",
          maskSize: "contain",
          WebkitMaskSize: "contain",
        }}
      />
      <img
        src="/kit-shirt.png"
        alt=""
        className="pointer-events-none absolute inset-0 h-full w-full object-contain mix-blend-multiply"
      />
      <div className="pointer-events-none absolute inset-x-[12%] top-[36%] flex flex-col items-center text-center">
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
        <span
          className="font-black leading-[0.85]"
          style={{
            color: ink,
            fontFamily: "Arial, Helvetica, sans-serif",
            fontSize: digits.length > 1 ? "30cqw" : "38cqw",
            marginTop: "1.5cqw",
            textShadow: shadow,
          }}
        >
          {digits}
        </span>
      </div>
    </div>
  );
}
