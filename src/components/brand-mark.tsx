import Image from "next/image";

export function BrandMark({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <Image
      src="/logo.png"
      alt=""
      width={984}
      height={984}
      className={className}
    />
  );
}
