import type { HighlightClip } from "@/data/veo-highlights";

export function HighlightReel({
  clips,
  tone = "dark",
}: {
  clips: (HighlightClip & { label: string })[];
  tone?: "dark" | "light";
}) {
  if (clips.length === 0) return null;
  const title = tone === "dark" ? "text-white" : "text-brand";
  const card = tone === "dark" ? "border-white/10 bg-white/5" : "border-line bg-soft";
  const caption = tone === "dark" ? "text-white" : "text-brand";

  return (
    <div className={tone === "dark" ? "mt-12" : "mt-6"}>
      {tone === "dark" ? <h2 className={`text-2xl font-semibold tracking-tight ${title}`}>Highlights</h2> : null}
      {tone === "dark" ? (
        <p className="mt-2 max-w-2xl text-sm leading-6 text-white/70">
          Goal and save clips from Veo, matched to a registered player.
        </p>
      ) : (
        <p className="text-sm font-semibold text-brand">Veo highlights</p>
      )}
      <ul className={`${tone === "dark" ? "mt-4" : "mt-3"} grid gap-4 lg:grid-cols-2`}>
        {clips.map((clip) => (
          <li key={clip.id} className={`overflow-hidden rounded-[1.5rem] border ${card}`}>
            <video
              controls
              playsInline
              preload="metadata"
              poster={clip.thumbnailUrl ?? undefined}
              src={clip.videoUrl}
              className="aspect-video w-full bg-black"
            />
            <p className={`px-5 py-4 text-sm font-semibold ${caption}`}>{clip.label}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
