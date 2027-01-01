"use client";

import { useEffect, useState } from "react";
import { PlayerCard } from "@/components/player-card";
import { playerForSavedCard, type SavedCard } from "@/lib/card-design";
import type { PlayerProfile } from "@/data/players";

export function UnlockedCards({ player, cards }: { player: PlayerProfile; cards: SavedCard[] }) {
  const [open, setOpen] = useState<SavedCard | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (cards.length === 0) return null;

  return (
    <section className="unlocked-cards" aria-labelledby={`unlocked-cards-${player.id}`}>
      <h3 id={`unlocked-cards-${player.id}`} className="unlocked-cards-title">
        Unlocked cards
      </h3>
      <ul className="unlocked-cards-row">
        {cards.map((card) => (
          <li key={card.id}>
            <button type="button" className="unlocked-card-btn" onClick={() => setOpen(card)}>
              <PlayerCard
                player={playerForSavedCard(player, card)}
                mini
                watchLevel={false}
                honour={card.kind === "level" ? null : card.kind}
                level={card.level}
              />
              <span className="unlocked-card-label">{card.label}</span>
              <span className="unlocked-card-detail">{card.detail}</span>
            </button>
          </li>
        ))}
      </ul>
      {open ? (
        <div className="unlocked-card-overlay" role="presentation" onClick={() => setOpen(null)}>
          <div
            className="unlocked-card-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby={`unlocked-card-open-${player.id}`}
            onClick={(event) => event.stopPropagation()}
          >
            <p id={`unlocked-card-open-${player.id}`} className="unlocked-card-dialog-title">
              {open.label}
            </p>
            <p className="unlocked-card-dialog-detail">{open.detail}</p>
            <PlayerCard
              player={playerForSavedCard(player, open)}
              featured
              watchLevel={false}
              honour={open.kind === "level" ? null : open.kind}
              level={open.level}
            />
            <button type="button" className="unlocked-card-close" onClick={() => setOpen(null)}>
              Close
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
