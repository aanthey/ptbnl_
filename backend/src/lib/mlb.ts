import { z } from "zod";

const searchResponse = z.object({
  people: z.array(z.object({
    id: z.number().nullish(),
    fullName: z.string().nullish(),
    primaryPosition: z.object({ abbreviation: z.string().nullish() }).nullish(),
    currentTeam: z.object({ name: z.string().nullish() }).nullish(),
  })),
});

export async function searchPlayers(search: string) {
  const params = new URLSearchParams({
    names: search,
    sportIds: "1",
    hydrate: "currentTeam",
  });
  const response = await fetch(`https://statsapi.mlb.com/api/v1/people/search?${params}`, {
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error(`MLB returned HTTP ${response.status}`);

  const { people } = searchResponse.parse(await response.json());
  return people.slice(0, 10).map((player) => ({
    mlb_player_id: player.id ?? null,
    player_name: player.fullName ?? null,
    position: player.primaryPosition?.abbreviation ?? null,
    current_team: player.currentTeam?.name ?? null,
  }));
}
