"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

type TeamRadarScope = {
  showTeamAverage: boolean;
  setPartner: (name: string) => void;
};

const TeamRadarContext = createContext<TeamRadarScope>({
  showTeamAverage: true,
  setPartner: () => {},
});

export function TeamRadarProvider({ children }: { children: ReactNode }) {
  const [partner, setPartner] = useState("");
  const value = useMemo(() => ({ showTeamAverage: partner.length === 0, setPartner }), [partner]);
  return <TeamRadarContext.Provider value={value}>{children}</TeamRadarContext.Provider>;
}

export function useTeamRadarScope() {
  return useContext(TeamRadarContext);
}
