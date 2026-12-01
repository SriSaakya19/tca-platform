
export type IPLPlayerMapping = {
  battingPlayerId?: string;
  bowlingPlayerId?: string;
};

export const iplPlayerMapping: Record<string, IPLPlayerMapping> = {
  "shubman-gill": {
    battingPlayerId: "b4b99816",
  },

  "nitish-kumar-reddy": {
    battingPlayerId: "aad0c365",
    bowlingPlayerId: "aad0c365",
  },
};
