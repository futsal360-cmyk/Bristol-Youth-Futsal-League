export function PageSkeleton({ label = "Loading", cards = 3 }: { label?: string; cards?: number }) {
  return (
    <div className="mx-auto w-full max-w-7xl px-5 py-12 sm:px-8 sm:py-16" aria-busy="true" aria-live="polite">
      <p className="sr-only">{label}</p>
      <div className="animate-pulse">
        <div className="h-3 w-28 rounded-full bg-[#e4d7f2]" />
        <div className="mt-4 h-10 w-72 max-w-full rounded-2xl bg-[#e4d7f2]" />
        <div className="mt-3 h-4 w-full max-w-xl rounded-full bg-[#efe6f6]" />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: cards }, (_, index) => (
            <div key={index} className="h-36 rounded-3xl border border-[#eadff3] bg-[#f7f2fb] shadow-sm" />
          ))}
        </div>
      </div>
    </div>
  );
}
