export const statuses = {
  watching: "Watching",
  contacted: "Contacted",
  offer_made: "Offer made",
  acquired: "Acquired",
  passed: "Passed",
};

export type Player = {
  mlb_player_id: number | null;
  player_name: string | null;
  current_team: string | null;
  position: string | null;
};

export type Target = Player & {
  notes: string | null;
  id: string;
  priority: number;
  status: keyof typeof statuses;
};
