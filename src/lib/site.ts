export const SITE_URL =
	import.meta.env.VITE_SITE_URL ?? "https://headpat.games";

export const SPACE_URL = "https://headpat.space";

export const LINKS = {
	space: SPACE_URL,
	gameServers: `${SPACE_URL}/services/game-servers`,
	games: `${SPACE_URL}/games`,
	imprint: `${SPACE_URL}/imprint`,
	privacy: `${SPACE_URL}/privacy`,
	discord: "https://discord.gg/EaQTEKRg2A",
} as const;
