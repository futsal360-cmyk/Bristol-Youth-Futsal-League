import { TeamName } from "@/components/team-name";
import type { LeagueAlbum } from "@/data/league-photos";

export function ClubPhotos({ albums }: { albums: LeagueAlbum[] }) {
  if (albums.length === 0) return null;
  return (
    <section className="mt-6 sm:mt-10" aria-labelledby="club-photos-heading">
      <h2 id="club-photos-heading" className="club-section-title text-lg font-semibold tracking-tight text-white sm:text-xl">
        Photos
      </h2>
      <div className="mt-4 grid gap-5 sm:mt-6 sm:gap-8">
        {albums.map((album) => (
          <div key={album.team}>
            <h3 className="text-lg font-semibold text-white">
              <TeamName name={album.team} crestClassName="h-8 w-8" />
            </h3>
            <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {album.photos.map((photo) => (
                <li key={photo.id} className="overflow-hidden rounded-2xl border border-[color-mix(in_srgb,var(--club,#f0b45a)_35%,transparent)] shadow-[0_12px_28px_rgba(0,0,0,0.28)]">
                  <a href={photo.src.replace("=w1200", "=w2400")} target="_blank" rel="noreferrer">
                    <img src={photo.src} alt="" width={1200} height={800} loading="lazy" className="aspect-[3/2] w-full object-cover" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
