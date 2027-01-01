"use client";

import { useEffect, useState } from "react";
import { cardSwatch, PlayerCard } from "@/components/player-card";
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
        {cards.map((card) => {
          const swatch = cardSwatch(card.kind, card.level);
          return (
            <li key={card.id}>
              <button
                type="button"
                className="unlocked-card-btn"
                onClick={() => setOpen(card)}
                aria-label={`${card.label}, ${card.detail}`}
              >
                <span
                  className="unlocked-card-swatch"
                  style={{
                    background: `linear-gradient(160deg, ${swatch.face[0]}, ${swatch.face[1]} 52%, ${swatch.face[2]})`,
                    borderColor: swatch.border,
                    boxShadow: `0 0 0 1px ${swatch.glow}33`,
                  }}
                />
                <span className="unlocked-card-label">{card.label}</span>
                <span className="unlocked-card-detail">{card.detail}</span>
              </button>
            </li>
          );
        })}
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
