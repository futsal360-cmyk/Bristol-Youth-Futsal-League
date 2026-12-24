import type { HighlightClip } from "@/data/veo-highlights";

export function HighlightReel({
  clips,
  tone = "dark",
}: {
  clips: (HighlightClip & { label: string })[];
  tone?: "dark" | "light";
}) {
  if (clips.length === 0) return null;
  const card = tone === "dark" ? "border-white/10 bg-black/30" : "border-line bg-soft";
  const caption = tone === "dark" ? "text-white" : "text-brand";

  return (
    <div className={tone === "dark" ? "mt-6 overflow-hidden rounded-3xl border border-white/10 bg-[radial-gradient(circle_at_top,#2a3850_0%,#202b3d_72%)] p-4 sm:p-5" : "mt-6"}>
      {tone === "dark" ? <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#e8b84a]">Highlights</h2> : null}
      {tone === "dark" ? (
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#9aa6b6]">
          Goal and save clips from Veo, matched to a registered player.
        </p>
      ) : (
        <p className="text-sm font-semibold text-brand">Veo highlights</p>
      )}
      <ul className={`${tone === "dark" ? "mt-4" : "mt-3"} grid gap-4 lg:grid-cols-2`}>
        {clips.map((clip) => (
          <li key={clip.id} className={`overflow-hidden rounded-2xl border ${card}`}>
            <video
              controls
              playsInline
              preload="metadata"
              poster={clip.thumbnailUrl ?? undefined}
              src={clip.videoUrl}
              className="aspect-video w-full bg-black"
            />
            <p className={`px-4 py-3 text-sm font-semibold ${caption}`}>{clip.label}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
