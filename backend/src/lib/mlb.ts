import { z } from "zod";

const searchResponse = z.object({
  people: z.array(z.object({
    id: z.number().nullish(),
    fullName: z.string().nullish(),
    mlbDebutDate: z.string().nullish(),
    primaryPosition: z.object({ abbreviation: z.string().nullish() }).nullish(),
    currentTeam: z.object({ name: z.string().nullish() }).nullish(),
  })),
});

async function getPlayers(path: string) {
  const response = await fetch(`https://statsapi.mlb.com/api/v1/people/${path}`, {
    signal: AbortSignal.timeout(5000),
  });
  if (response.status === 404) return [];
  if (!response.ok) throw new Error(`MLB returned HTTP ${response.status}`);

  const { people } = searchResponse.parse(await response.json());
  return people.filter(player => player.id && player.fullName && player.mlbDebutDate);
}

export async function matchesMlbPlayer(id: number, name: string) {
  const players = await getPlayers(String(id));
  return players.some(player => player.id === id && player.fullName === name);
}

export async function searchPlayers(search: string) {
  const params = new URLSearchParams({
    names: search,
    sportIds: "1",
    hydrate: "currentTeam",
  });
  const people = await getPlayers(`search?${params}`);
  return people.slice(0, 10).map((player) => ({
    mlb_player_id: player.id ?? null,
    player_name: player.fullName ?? null,
    position: player.primaryPosition?.abbreviation ?? null,
    current_team: player.currentTeam?.name ?? null,
  }));
}
