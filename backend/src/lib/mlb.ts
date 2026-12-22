import { z } from "zod";

const statGroup = z.object({
  group: z.object({ displayName: z.string() }),
  splits: z.array(z.object({
    season: z.string(),
    gameType: z.string(),
    stat: z.record(z.string(), z.unknown()),
  })),
});

const searchResponse = z.object({
  people: z.array(z.object({
    id: z.number().nullish(),
    fullName: z.string().nullish(),
    mlbDebutDate: z.string().nullish(),
    currentAge: z.number().nullish(),
    batSide: z.object({ code: z.string() }).nullish(),
    pitchHand: z.object({ code: z.string() }).nullish(),
    stats: z.array(statGroup).optional(),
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

export async function getPlayerProfile(id: number) {
  const season = new Date().getUTCFullYear();
  const params = new URLSearchParams({
    hydrate: `stats(group=[hitting,pitching],type=[season],season=${season},gameType=[R],sportId=1)`,
  });
  const [player] = await getPlayers(`${id}?${params}`);
  if (!player) return null;

  function seasonLine(group: string) {
    return player.stats?.find(item => item.group.displayName === group)?.splits
      .find(split => split.season === String(season) && split.gameType === "R")?.stat;
  }
  const bat = seasonLine("hitting");
  const pitch = seasonLine("pitching");
  return {
    age: player.currentAge ?? null,
    bats: player.batSide?.code ?? null,
    throws: player.pitchHand?.code ?? null,
    debut: player.mlbDebutDate,
    headshot: `https://img.mlbstatic.com/mlb-photos/image/upload/w_240,q_auto:good/v1/people/${id}/headshot/67/current`,
    season,
    hitting: bat ? { AVG: bat.avg, OPS: bat.ops, HR: bat.homeRuns } : null,
    pitching: pitch ? {
      ERA: pitch.era, WHIP: pitch.whip, IP: pitch.inningsPitched, SO: pitch.strikeOuts,
    } : null,
  };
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
