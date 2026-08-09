export const RUN_SECONDS = 60;
export const UPTIME_MAX = 100;
export const BASE_DRAIN = 1.2;
export const PAT_RESTORE = 2.2;
export const COMBO_STEP = 0.06;
export const COMBO_MAX = 1.6;
export const COMBO_WINDOW = 0.9;
export const HAND_MAX = 100;
export const HAND_COST = 12;
export const HAND_REGEN = 26;
export const MAX_CONCURRENT = 5;
export const MAX_DELTA = 0.1;
export const TICKER_LENGTH = 4;

const SPAWN_INTERVAL_START = 5;
const SPAWN_INTERVAL_END = 1.15;
const FIRST_SPAWN_DELAY = 3;
const DRAIN_MIN = 1.8;
const DRAIN_MAX = 4.2;
const DURATION_MIN = 3;
const DURATION_MAX = 7;

export const INCIDENTS = [
	"someone joined and immediately asked for op",
	"a chunk loaded. loudly.",
	"the modpack updated itself",
	"TPS: 19.9 (a lie)",
	"someone is running /fill in creative",
	"the backup is restoring the backup",
	"port 25565 is having feelings",
	"the AFK farm, six hours in",
	"your friend's ISP",
	"someone asked if there's a map",
	"a 40,000 block cobblestone tower",
	"the whitelist has opinions",
	"someone typed the ip wrong and blamed you",
	"a redstone contraption achieved sentience",
	"two players are arguing about spawn chunks",
	"the world border moved. nobody moved it.",
	"someone found the command block",
	"a hopper chain, 400 deep",
	"the seed was cursed all along",
	"someone is speedrunning the storage system",
	"garbage collection, dramatically",
	"a plugin updated for a version you don't run",
	"someone built a lag machine to test the lag",
	"the console is scrolling faster than you can read",
	"someone renamed the server and expects dns to keep up",
] as const;

export type Phase = "idle" | "running" | "won" | "lost";

export type Rng = () => number;

export interface Incident {
	id: number;
	text: string;
	drain: number;
	remaining: number;
	duration: number;
}

export interface GameState {
	phase: Phase;
	elapsed: number;
	uptime: number;
	hand: number;
	combo: number;
	pats: number;
	incidents: Incident[];
	ticker: Incident[];
	uptimeIntegral: number;
	nextIncidentIn: number;
	sinceLastPat: number;
	nextId: number;
	deck: number[];
	deckPos: number;
}

export type PatResult = "patted" | "tired" | "ignored";

function shuffled(count: number, rng: Rng): number[] {
	const out = Array.from({ length: count }, (_, i) => i);
	for (let i = out.length - 1; i > 0; i--) {
		const j = Math.floor(rng() * (i + 1));
		[out[i], out[j]] = [out[j], out[i]];
	}
	return out;
}

export function createGame(rng: Rng = Math.random): GameState {
	return {
		phase: "idle",
		elapsed: 0,
		uptime: UPTIME_MAX,
		hand: HAND_MAX,
		combo: 1,
		pats: 0,
		incidents: [],
		ticker: [],
		uptimeIntegral: 0,
		nextIncidentIn: FIRST_SPAWN_DELAY,
		sinceLastPat: Number.POSITIVE_INFINITY,
		nextId: 1,
		deck: shuffled(INCIDENTS.length, rng),
		deckPos: 0,
	};
}

export function start(state: GameState): void {
	state.phase = "running";
}

function drawIncidentText(state: GameState, rng: Rng): string {
	if (state.deckPos >= state.deck.length) {
		state.deck = shuffled(INCIDENTS.length, rng);
		state.deckPos = 0;
	}
	return INCIDENTS[state.deck[state.deckPos++]];
}

function spawnInterval(elapsed: number): number {
	const progress = Math.min(1, elapsed / RUN_SECONDS);
	return (
		SPAWN_INTERVAL_START +
		(SPAWN_INTERVAL_END - SPAWN_INTERVAL_START) * progress
	);
}

function spawn(state: GameState, rng: Rng): void {
	const duration = DURATION_MIN + rng() * (DURATION_MAX - DURATION_MIN);
	const incident: Incident = {
		id: state.nextId++,
		text: drawIncidentText(state, rng),
		drain: DRAIN_MIN + rng() * (DRAIN_MAX - DRAIN_MIN),
		remaining: duration,
		duration,
	};
	state.incidents.push(incident);
	state.ticker.unshift(incident);
	if (state.ticker.length > TICKER_LENGTH) state.ticker.length = TICKER_LENGTH;
}

/** Advances the run by `dt` seconds. Mutates `state`. */
export function tick(
	state: GameState,
	dt: number,
	rng: Rng = Math.random,
): void {
	if (state.phase !== "running") return;

	const step = Math.min(dt, MAX_DELTA);
	// The final tick is trimmed to land exactly on RUN_SECONDS, otherwise the
	// score integral picks up a sliver of overtime and a perfect run reads 99.98.
	const remainingRun = RUN_SECONDS - state.elapsed;
	const d = Math.min(step, remainingRun);

	state.elapsed += d;
	state.sinceLastPat += d;
	if (state.sinceLastPat > COMBO_WINDOW) state.combo = 1;

	state.hand = Math.min(HAND_MAX, state.hand + HAND_REGEN * d);

	let drain = BASE_DRAIN;
	for (const incident of state.incidents) drain += incident.drain;

	state.uptime = Math.max(0, state.uptime - drain * d);
	state.uptimeIntegral += state.uptime * d;

	for (const incident of state.incidents) incident.remaining -= d;
	state.incidents = state.incidents.filter((i) => i.remaining > 0);

	state.nextIncidentIn -= d;
	if (state.nextIncidentIn <= 0) {
		if (state.incidents.length < MAX_CONCURRENT) spawn(state, rng);
		state.nextIncidentIn = spawnInterval(state.elapsed);
	}

	if (state.uptime <= 0) {
		state.phase = "lost";
		return;
	}
	if (state.elapsed >= RUN_SECONDS) state.phase = "won";
}

export function pat(state: GameState): PatResult {
	if (state.phase !== "running") return "ignored";
	if (state.hand < HAND_COST) return "tired";

	state.combo =
		state.sinceLastPat <= COMBO_WINDOW
			? Math.min(COMBO_MAX, state.combo + COMBO_STEP)
			: 1;
	state.sinceLastPat = 0;
	state.hand -= HAND_COST;
	state.uptime = Math.min(UPTIME_MAX, state.uptime + PAT_RESTORE * state.combo);
	state.pats++;
	return "patted";
}

/** Time-weighted average uptime across the run so far, as a percentage. */
export function score(state: GameState): number {
	if (state.elapsed <= 0) return UPTIME_MAX;
	return state.uptimeIntegral / state.elapsed;
}

export function grade(value: number): string {
	if (value >= 98) return "the status page will say 100 anyway.";
	if (value >= 95) return "two nines, if nobody looks closely.";
	if (value >= 90) return "your players noticed.";
	if (value >= 80) return "there is a Discord thread about you.";
	return "refunds were mentioned.";
}

export function formatClock(seconds: number): string {
	const total = Math.max(0, Math.floor(seconds));
	return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}
