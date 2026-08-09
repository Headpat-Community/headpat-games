import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
	BASE_DRAIN,
	COMBO_MAX,
	createGame,
	formatClock,
	type GameState,
	grade,
	HAND_COST,
	HAND_MAX,
	INCIDENTS,
	MAX_CONCURRENT,
	MAX_DELTA,
	PAT_RESTORE,
	pat,
	type Rng,
	RUN_SECONDS,
	score,
	start,
	tick,
	UPTIME_MAX,
} from "./game";

/** Weakest incidents the tunables allow, so runs are reproducible. */
const gentle = () => 0;

/** mulberry32, so strategy comparisons face identical incident sequences. */
function seeded(seed: number): Rng {
	let a = seed;
	return () => {
		a = (a + 0x6d2b79f5) | 0;
		let t = Math.imul(a ^ (a >>> 15), 1 | a);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

function running(rng = gentle): GameState {
	const state = createGame(rng);
	start(state);
	return state;
}

/** Plays a full run, patting whenever the hand allows. */
function playWell(state: GameState, rng = gentle): void {
	for (let i = 0; i < RUN_SECONDS / MAX_DELTA + 10; i++) {
		if (state.phase !== "running") break;
		pat(state);
		tick(state, MAX_DELTA, rng);
	}
}

describe("tick", () => {
	test("does nothing before the run starts", () => {
		const state = createGame(gentle);
		tick(state, 1, gentle);
		assert.equal(state.elapsed, 0);
		assert.equal(state.uptime, UPTIME_MAX);
	});

	test("drains at the base rate before any incident spawns", () => {
		const state = running();
		tick(state, MAX_DELTA, gentle);
		assert.equal(state.uptime, UPTIME_MAX - BASE_DRAIN * MAX_DELTA);
	});

	test("clamps oversized deltas so a backgrounded tab cannot kill the run", () => {
		const state = running();
		tick(state, 30, gentle);
		assert.equal(state.elapsed, MAX_DELTA);
	});

	test("never exceeds the concurrent incident cap", () => {
		const state = running();
		for (let i = 0; i < RUN_SECONDS / MAX_DELTA; i++) {
			pat(state);
			tick(state, MAX_DELTA, gentle);
			assert.ok(state.incidents.length <= MAX_CONCURRENT);
		}
	});

	test("ends exactly on the run length, not past it", () => {
		const state = running();
		playWell(state);
		assert.equal(state.phase, "won");
		assert.equal(state.elapsed, RUN_SECONDS);
	});

	test("ends the run when uptime is exhausted", () => {
		const state = running();
		for (let i = 0; i < RUN_SECONDS / MAX_DELTA; i++)
			tick(state, MAX_DELTA, gentle);
		assert.equal(state.phase, "lost");
		assert.equal(state.uptime, 0);
		assert.ok(state.elapsed < RUN_SECONDS);
	});
});

describe("pat", () => {
	test("restores uptime and spends hand stamina", () => {
		const state = running();
		tick(state, MAX_DELTA, gentle);
		const before = state.uptime;
		assert.equal(pat(state), "patted");
		assert.equal(state.hand, HAND_MAX - HAND_COST);
		assert.ok(state.uptime > before);
	});

	test("is refused once the hand is spent", () => {
		const state = running();
		let result = pat(state);
		while (result === "patted") result = pat(state);
		assert.equal(result, "tired");
	});

	test("does nothing outside a running game", () => {
		assert.equal(pat(createGame(gentle)), "ignored");
	});

	test("cannot push uptime above the maximum", () => {
		const state = running();
		pat(state);
		assert.equal(state.uptime, UPTIME_MAX);
	});

	test("builds a combo when pats chain, and drops it when they stop", () => {
		const state = running();
		for (let i = 0; i < 40; i++) {
			pat(state);
			tick(state, MAX_DELTA, gentle);
		}
		assert.equal(state.combo, COMBO_MAX);

		tick(state, MAX_DELTA, gentle);
		for (let i = 0; i < 10; i++) tick(state, MAX_DELTA, gentle);
		assert.equal(state.combo, 1);
	});

	test("the combo multiplies what a pat is worth", () => {
		const state = running();
		for (let i = 0; i < 40; i++) {
			pat(state);
			tick(state, MAX_DELTA, gentle);
		}
		state.uptime = 50;
		state.hand = HAND_MAX;
		pat(state);
		assert.equal(state.uptime, 50 + PAT_RESTORE * COMBO_MAX);
	});
});

describe("score", () => {
	test("is the full uptime before anything has happened", () => {
		assert.equal(score(createGame(gentle)), UPTIME_MAX);
	});

	test("the top grade is reachable, and a perfect 100 is not", () => {
		const state = running();
		playWell(state);
		const value = score(state);
		assert.equal(grade(value), "the status page will say 100 anyway.");
		assert.ok(value < UPTIME_MAX);
	});

	test("an unattended run grades badly", () => {
		const state = running();
		for (let i = 0; i < RUN_SECONDS / MAX_DELTA; i++)
			tick(state, MAX_DELTA, gentle);
		assert.ok(score(state) < 95);
	});

	// The whole point of the stamina meter: pats that would be clamped away are
	// wasted, so spending deliberately has to beat mashing. If this inverts, the
	// game is a mash toy and the meter is decoration.
	test("banking stamina outscores mashing", () => {
		const play = (bank: boolean, rng: Rng) => {
			const state = createGame(rng);
			start(state);
			while (state.phase === "running") {
				if (!bank || state.uptime < UPTIME_MAX - PAT_RESTORE * state.combo) {
					pat(state);
				}
				tick(state, MAX_DELTA, rng);
			}
			return score(state);
		};

		let banked = 0;
		let mashed = 0;
		for (let seed = 1; seed <= 40; seed++) {
			banked += play(true, seeded(seed));
			mashed += play(false, seeded(seed));
		}
		assert.ok(banked > mashed, `bank ${banked / 40} vs mash ${mashed / 40}`);
	});
});

describe("incident deck", () => {
	test("deals every line before repeating any", () => {
		const state = createGame(Math.random);
		assert.deepEqual(
			[...state.deck].sort((a, b) => a - b),
			INCIDENTS.map((_, i) => i),
		);
	});
});

describe("formatClock", () => {
	test("formats minutes and padded seconds", () => {
		assert.equal(formatClock(0), "0:00");
		assert.equal(formatClock(34.9), "0:34");
		assert.equal(formatClock(60), "1:00");
		assert.equal(formatClock(-5), "0:00");
	});
});

describe("grade", () => {
	test("maps each band to its verdict", () => {
		assert.equal(grade(100), "the status page will say 100 anyway.");
		assert.equal(grade(98), "the status page will say 100 anyway.");
		assert.equal(grade(96), "two nines, if nobody looks closely.");
		assert.equal(grade(92), "your players noticed.");
		assert.equal(grade(85), "there is a Discord thread about you.");
		assert.equal(grade(12), "refunds were mentioned.");
	});
});
