export function SeniorLogo({ className = "h-24 w-24" }: { className?: string }) {
  return (
    <img
      src="/seniors/futsal-360-logo.png"
      alt="Futsal 360"
      width={1897}
      height={1925}
      className={`shrink-0 object-contain ${className}`}
    />
  );
}
