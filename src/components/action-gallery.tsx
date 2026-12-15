"use client";

import { useRef } from "react";

const photos = [
  {
    src: "/photos/action-purple-strike.jpg",
    width: 1100,
    height: 825,
    alt: "A player in a purple Futsoul shirt strikes the ball as an opponent in orange closes in.",
  },
  {
    src: "/photos/action-girl-run.jpg",
    width: 1100,
    height: 733,
    alt: "A player in a purple Futsoul shirt runs up the court.",
  },
  {
    src: "/photos/action-girls-play.jpg",
    width: 1100,
    height: 733,
    alt: "Players contest the ball, with purple Futsoul shirts and a black and red shirt.",
  },
  {
    src: "/photos/action-purple-sprint.jpg",
    width: 1100,
    height: 733,
    alt: "A player in a purple Futsoul shirt sprints past opponents in orange.",
  },
  {
    src: "/photos/action-blue-dribble.jpg",
    width: 1100,
    height: 733,
    alt: "A player in a light blue Futsoul shirt watches the ball, with an opponent in orange and black nearby.",
  },
  {
    src: "/photos/team-purple-medals.jpg",
    width: 786,
    height: 1100,
    alt: "A youth team in purple Futsoul shirts with medals, lined up in front of a futsal goal.",
  },
  {
    src: "/photos/team-red-medals.jpg",
    width: 1100,
    height: 839,
    alt: "A youth team in red shirts with medals, lined up in front of a futsal goal.",
  },
];

export function ActionGallery() {
  const scroller = useRef<HTMLUListElement>(null);

  function move(direction: -1 | 1) {
    const list = scroller.current;
    const item = list?.querySelector("li");
    if (!list || !item) return;
    const gap = 12;
    list.scrollBy({ left: direction * (item.getBoundingClientRect().width + gap), behavior: "smooth" });
  }

  return (
    <section className="band-b" aria-labelledby="gallery-heading">
      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#f3d48a]">Gallery</p>
          <h2 id="gallery-heading" className="mt-2 text-4xl font-black uppercase tracking-tight text-white sm:text-5xl">
            League action
          </h2>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            aria-label="Previous photos"
            onClick={() => move(-1)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white text-lg font-black text-[#1a1204] transition hover:bg-[#f3d48a]"
          >
            ‹
          </button>
          <button
            type="button"
            aria-label="Next photos"
            onClick={() => move(1)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white text-lg font-black text-[#1a1204] transition hover:bg-[#f3d48a]"
          >
            ›
          </button>
        </div>
      </div>
      <ul
        ref={scroller}
        role="list"
        className="mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {photos.map((photo) => (
          <li key={photo.src} className="aspect-[3/2] w-[78vw] max-w-sm shrink-0 snap-start overflow-hidden rounded-[1.75rem] border border-white/10 shadow-[0_18px_40px_rgba(0,0,0,0.28)] sm:w-80">
            <img src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} loading="lazy" className="h-full w-full object-cover object-center" />
          </li>
        ))}
      </ul>
      </div>
    </section>
  );
}
