"use client";

import { useRef } from "react";

const photos = [
  {
    src: "/photos/action-purple-strike.jpg",
    alt: "A player in a purple Futsoul shirt strikes the ball as an opponent in orange closes in.",
  },
  {
    src: "/photos/action-girl-run.jpg",
    alt: "A player in a purple Futsoul shirt runs up the court.",
  },
  {
    src: "/photos/action-girls-play.jpg",
    alt: "Players contest the ball, with purple Futsoul shirts and a black and red shirt.",
  },
  {
    src: "/photos/action-purple-sprint.jpg",
    alt: "A player in a purple Futsoul shirt sprints past opponents in orange.",
  },
  {
    src: "/photos/action-blue-dribble.jpg",
    alt: "A player in a light blue Futsoul shirt watches the ball, with an opponent in orange and black nearby.",
  },
  {
    src: "/photos/team-purple-medals.jpg",
    alt: "A youth team in purple Futsoul shirts with medals, lined up in front of a futsal goal.",
  },
  {
    src: "/photos/team-red-medals.jpg",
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
    <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8" aria-labelledby="gallery-heading">
      <div className="flex items-center justify-between gap-4">
        <h2 id="gallery-heading" className="text-2xl font-semibold tracking-tight text-brand sm:text-3xl">
          League Action Shots
        </h2>
        <div className="flex gap-2">
          <button
            type="button"
            aria-label="Previous photos"
            onClick={() => move(-1)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line text-lg font-semibold text-brand transition hover:bg-brand hover:text-white"
          >
            ‹
          </button>
          <button
            type="button"
            aria-label="Next photos"
            onClick={() => move(1)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line text-lg font-semibold text-brand transition hover:bg-brand hover:text-white"
          >
            ›
          </button>
        </div>
      </div>
      <ul
        ref={scroller}
        className="mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {photos.map((photo) => (
          <li key={photo.src} className="h-44 w-64 shrink-0 snap-start overflow-hidden rounded-2xl bg-soft sm:h-52 sm:w-80">
            <img src={photo.src} alt={photo.alt} className="h-full w-full object-cover" />
          </li>
        ))}
      </ul>
    </section>
  );
}
