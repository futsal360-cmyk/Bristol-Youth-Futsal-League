"use client";

import { useLayoutEffect, useState, useSyncExternalStore } from "react";
import { PlayerCard } from "@/components/player-card";
import { cardDesignKey } from "@/lib/card-design";
import type { PlayerProfile } from "@/data/players";

function designFromKey(key: string): { honour: "month" | "week" | "totw" | null; level?: number } {
  if (key === "month" || key === "week" || key === "totw") return { honour: key };
  const level = Number(key.replace("level:", ""));
  return { honour: null, level: Number.isFinite(level) ? level : 1 };
}

function storageKey(playerId: string) {
  return `byfl-card-design:${playerId}`;
}

function readSeen(playerId: string) {
  try {
    return localStorage.getItem(storageKey(playerId)) ?? "";
  } catch {
    return "";
  }
}

function subscribeSeen() {
  return () => {};
}

function subscribeReducedMotion(onStoreChange: () => void) {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", onStoreChange);
  return () => media.removeEventListener("change", onStoreChange);
}

function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function CardChangeReveal({ player }: { player: PlayerProfile }) {
  const current = cardDesignKey(player);
  const seen = useSyncExternalStore(subscribeSeen, () => readSeen(player.id), () => null);
  const reduced = useSyncExternalStore(subscribeReducedMotion, reducedMotion, () => false);
  const [phase, setPhase] = useState<"from" | "to">("from");
  const [finished, setFinished] = useState(false);
  const changing = seen !== null && seen !== "" && seen !== current && !reduced && !finished;

  useLayoutEffect(() => {
    const remember = () => {
      try {
        localStorage.setItem(storageKey(player.id), current);
      } catch {
        return;
      }
    };
    if (seen === null) return;
    if (!changing) {
      remember();
      return;
    }
    const flip = window.setTimeout(() => setPhase("to"), 720);
    const done = window.setTimeout(() => {
      setFinished(true);
      remember();
    }, 1600);
    return () => {
      window.clearTimeout(flip);
      window.clearTimeout(done);
    };
  }, [changing, current, player.id, seen]);

  const design = changing && phase === "from" && seen ? designFromKey(seen) : designFromKey(current);

  return (
    <div
      className={`card-change-stage ${changing && phase === "from" ? "is-leaving" : changing && phase === "to" ? "is-arriving" : ""}`}
      style={{ visibility: seen === null ? "hidden" : "visible" }}
    >
      <PlayerCard
        player={player}
        featured
        watchLevel={false}
        honour={design.honour}
        level={design.level}
      />
    </div>
  );
}
