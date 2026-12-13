import Image from "next/image";

export function BrandMark({
  className = "h-10 w-10",
  priority = false,
}: {
  className?: string;
  priority?: boolean;
}) {
  return (
    <Image
      src="/logo.webp"
      alt=""
      width={80}
      height={80}
      priority={priority}
      className={className}
    />
  );
}
