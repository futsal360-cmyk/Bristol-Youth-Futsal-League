import type { ReactNode } from "react";

export function PageBand({
  children,
  width = "max-w-7xl",
}: {
  children: ReactNode;
  width?: string;
}) {
  return (
    <section className="band-a">
      <div className={`mx-auto w-full ${width} px-5 py-14 sm:px-8 sm:py-20`}>{children}</div>
    </section>
  );
}
