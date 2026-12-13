export function SeniorLogo({ className = "h-24 w-24" }: { className?: string }) {
  return (
    <img
      src="/f360-logo.webp"
      alt="Futsal 360"
      width={252}
      height={256}
      className={`shrink-0 object-contain drop-shadow-[0_4px_8px_rgba(0,0,0,0.28)] ${className}`}
    />
  );
}
