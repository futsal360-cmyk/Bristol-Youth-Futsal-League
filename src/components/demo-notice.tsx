export function DemoNotice({ detail }: { detail: string }) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm font-semibold uppercase tracking-[0.14em] text-amber-800">
        Demonstration data
      </p>
      <p className="text-sm leading-6 text-amber-900">{detail}</p>
    </div>
  );
}
