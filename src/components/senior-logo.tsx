export function SeniorLogo({ className = "h-24 w-24" }: { className?: string }) {
  return (
    <img
      src="/f360-logo.png"
      alt="Futsal 360"
      width={1009}
      height={1024}
      className={`shrink-0 object-contain drop-shadow-[0_8px_16px_rgba(0,0,0,0.35)] ${className}`}
    />
  );
}
