export function FutsalShirt({
  number,
  className = "h-28 w-24",
}: {
  number: number;
  className?: string;
}) {
  const digits = String(number);

  return (
    <svg
      viewBox="0 0 120 132"
      className={className}
      role="img"
      aria-label={`Futsal shirt, number ${digits}`}
    >
      <path d="M20 36 L2 50 L16 82 L36 64 Z" fill="#ffffff" />
      <path d="M100 36 L118 50 L104 82 L84 64 Z" fill="#ffffff" />
      <path d="M36 26 C48 18 72 18 84 26 L98 42 L94 118 C80 128 40 128 26 118 L22 42 Z" fill="#ffffff" />
      <path d="M46 27 C54 42 66 42 74 27" fill="#34115f" />
      <path d="M36 40 L22 50" fill="none" stroke="#14b84a" strokeWidth="4" strokeLinecap="round" />
      <path d="M84 40 L98 50" fill="none" stroke="#14b84a" strokeWidth="4" strokeLinecap="round" />
      <path d="M26 108 H94" fill="none" stroke="#14b84a" strokeWidth="3" strokeLinecap="round" />
      <text
        x="60"
        y="86"
        textAnchor="middle"
        fill="#34115f"
        fontSize={digits.length > 1 ? 32 : 40}
        fontWeight="700"
        fontFamily="inherit"
      >
        {digits}
      </text>
    </svg>
  );
}
