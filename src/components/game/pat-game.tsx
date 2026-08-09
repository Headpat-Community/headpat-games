import { ArrowRight, RotateCcw } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import {
	createGame,
	formatClock,
	type GameState,
	grade,
	HAND_COST,
	HAND_MAX,
	type Incident,
	PAT_RESTORE,
	type Phase,
	pat,
	RUN_SECONDS,
	score,
	start,
	tick,
	UPTIME_MAX,
} from "#/lib/game";
import { useReducedMotion } from "#/lib/reduced-motion";
import { LINKS } from "#/lib/site";
import { cn } from "#/lib/utils";
import { Meter } from "./meter";
import { type Mood, ServerTower } from "./server-tower";

const BEST_KEY = "headpat-games:best";

interface View {
	phase: Phase;
	remaining: number;
	uptime: number;
	hand: number;
	combo: number;
	pats: number;
	ticker: Incident[];
	score: number;
	elapsed: number;
}

function snapshot(s: GameState): View {
	return {
		phase: s.phase,
		remaining: Math.max(0, RUN_SECONDS - s.elapsed),
		uptime: s.uptime,
		hand: s.hand,
		combo: s.combo,
		pats: s.pats,
		ticker: [...s.ticker],
		score: score(s),
		elapsed: s.elapsed,
	};
}

function moodFor(v: View): Mood {
	if (v.phase === "lost") return "dead";
	if (v.phase === "won") return "happy";
	if (v.phase === "idle") return "idle";
	if (v.uptime < 35) return "panic";
	if (v.uptime < 70) return "worried";
	if (v.combo >= 1.3) return "happy";
	return "content";
}

interface Puff {
	id: number;
	x: number;
	y: number;
	text: string | null;
}

export function PatGame() {
	const reduced = useReducedMotion();
	const stateRef = useRef<GameState>(createGame());
	const [view, setView] = useState<View>(() => snapshot(stateRef.current));
	const [puffs, setPuffs] = useState<Puff[]>([]);
	const [best, setBest] = useState<number | null>(null);
	const towerRef = useRef<HTMLButtonElement>(null);
	const bodyRef = useRef<SVGGElement>(null);
	const puffId = useRef(0);

	useEffect(() => {
		const stored = Number(localStorage.getItem(BEST_KEY));
		if (Number.isFinite(stored) && stored > 0) setBest(stored);
	}, []);

	useEffect(() => {
		if (view.phase !== "running") return;
		let raf = 0;
		let last = performance.now();
		const loop = (now: number) => {
			const dt = (now - last) / 1000;
			last = now;
			tick(stateRef.current, dt);
			setView(snapshot(stateRef.current));
			raf = requestAnimationFrame(loop);
		};
		raf = requestAnimationFrame(loop);
		return () => cancelAnimationFrame(raf);
	}, [view.phase]);

	useEffect(() => {
		if (view.phase !== "won") return;
		if (best !== null && best >= view.score) return;
		setBest(view.score);
		localStorage.setItem(BEST_KEY, String(view.score));
	}, [view.phase, view.score, best]);

	// Timer rather than animationend: reduced motion disables the keyframes
	// outright, and a puff waiting on an event that never fires never leaves.
	const addPuff = useCallback((x: number, y: number, text: string | null) => {
		const id = ++puffId.current;
		setPuffs((prev) => [...prev.slice(-5), { id, x, y, text }]);
		setTimeout(() => setPuffs((prev) => prev.filter((p) => p.id !== id)), 800);
	}, []);

	const doPat = useCallback(
		(x: number, y: number) => {
			const s = stateRef.current;
			if (s.phase === "idle") {
				start(s);
				setView(snapshot(s));
				return;
			}
			const result = pat(s);
			if (result === "ignored") return;
			setView(snapshot(s));

			if (result === "tired") {
				addPuff(x, y, "your wrist.");
				return;
			}
			addPuff(x, y, `+${(PAT_RESTORE * s.combo).toFixed(1)}`);
			if (!reduced) {
				bodyRef.current?.animate(
					[
						{ transform: "scale(1, 1)" },
						{ transform: "scale(1.07, 0.93)" },
						{ transform: "scale(1, 1)" },
					],
					{ duration: 190, easing: "ease-out" },
				);
			}
		},
		[addPuff, reduced],
	);

	const onTowerClick = useCallback(
		(e: React.MouseEvent<HTMLButtonElement>) => {
			const rect = e.currentTarget.getBoundingClientRect();
			// detail 0 means the click came from Enter/Space, which carries no
			// pointer position - centre the effect instead of pinning it to 0,0.
			const fromKeyboard = e.detail === 0;
			doPat(
				fromKeyboard ? rect.width / 2 : e.clientX - rect.left,
				fromKeyboard ? rect.height / 2 : e.clientY - rect.top,
			);
		},
		[doPat],
	);

	useEffect(() => {
		if (view.phase !== "running") return;
		const handler = (e: KeyboardEvent) => {
			if (e.key !== " " && e.key !== "Enter") return;
			if (e.target === towerRef.current) return;
			e.preventDefault();
			const rect = towerRef.current?.getBoundingClientRect();
			doPat((rect?.width ?? 0) / 2, (rect?.height ?? 0) / 2);
		};
		window.addEventListener("keydown", handler);
		return () => window.removeEventListener("keydown", handler);
	}, [view.phase, doPat]);

	const restart = useCallback(() => {
		stateRef.current = createGame();
		start(stateRef.current);
		setPuffs([]);
		setView(snapshot(stateRef.current));
	}, []);

	const finished = view.phase === "won" || view.phase === "lost";
	const danger = view.phase === "running" && view.uptime < 35;
	// Gives "your wrist." a visible cause instead of a refusal out of nowhere.
	const spent = view.phase === "running" && view.hand < HAND_COST;

	return (
		<div className="rounded-2xl border border-border bg-card/60 p-4 shadow-sm backdrop-blur-sm sm:p-6">
			<div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 font-mono text-xs text-muted-foreground">
				<span className="tabular-nums">{formatClock(view.remaining)} left</span>
				<div className="flex items-center gap-4 tabular-nums">
					{view.phase !== "idle" && <span>avg {view.score.toFixed(1)}%</span>}
					<span>{view.pats} pats</span>
					<span className={cn(view.combo > 1.05 && "text-primary")}>
						combo x{view.combo.toFixed(2)}
					</span>
				</div>
			</div>

			<div className="mt-4 space-y-2">
				<Meter
					label="uptime"
					value={view.uptime}
					max={UPTIME_MAX}
					readout={`${view.uptime.toFixed(1)}%`}
					tone={danger ? "danger" : "primary"}
				/>
				<Meter
					label="hand"
					value={view.hand}
					max={HAND_MAX}
					size="sm"
					readout={spent ? "spent" : "ready"}
					tone={spent ? "danger" : "muted"}
				/>
			</div>

			<div className="relative mt-6 flex flex-col items-center">
				<button
					ref={towerRef}
					type="button"
					onClick={onTowerClick}
					disabled={finished}
					aria-label={
						view.phase === "idle"
							? "Start the run"
							: `Pat the server. Uptime ${view.uptime.toFixed(0)} percent.`
					}
					className={cn(
						"relative touch-manipulation select-none rounded-xl p-2 transition-transform",
						"focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
						!finished && "active:scale-[0.98] cursor-pointer",
						finished && "cursor-default opacity-70",
					)}
				>
					<div
						className={cn("h-44 w-36 sm:h-52 sm:w-44", !reduced && "tower-bob")}
					>
						<ServerTower mood={moodFor(view)} bodyRef={bodyRef} />
					</div>

					{puffs.map((p) => (
						<span
							key={p.id}
							aria-hidden="true"
							className="pointer-events-none absolute"
							style={{ left: p.x, top: p.y }}
						>
							<span className="pat-ring absolute -left-8 -top-8 block size-16 rounded-full border-2 border-primary" />
							{p.text && (
								<span className="float-up absolute -top-2 left-0 block whitespace-nowrap font-mono text-xs font-medium text-primary">
									{p.text}
								</span>
							)}
						</span>
					))}
				</button>

				{view.phase === "idle" && (
					<p className="mt-2 max-w-sm text-center text-sm text-muted-foreground">
						click the server to begin. keep it up for {RUN_SECONDS} seconds.
						patting costs your hand, so pace it.
					</p>
				)}
				{view.phase === "running" && (
					<p className="mt-2 font-mono text-xs text-muted-foreground">
						{spent
							? "let your hand refill. pats do nothing while it is spent."
							: "click, tap, or press space"}
					</p>
				)}
			</div>

			<ul
				aria-live="polite"
				aria-label="Incidents"
				className="mt-6 min-h-28 space-y-1.5 border-t border-border pt-4 font-mono text-xs"
			>
				{view.ticker.length === 0 && (
					<li className="text-muted-foreground/60">nothing is on fire yet.</li>
				)}
				{view.ticker.map((incident, i) => (
					<li
						key={incident.id}
						className={cn(
							"incident-in flex gap-2",
							i === 0 ? "text-foreground" : "text-muted-foreground",
							i > 1 && "opacity-60",
						)}
					>
						<span aria-hidden="true" className="text-destructive">
							!
						</span>
						{incident.text}
					</li>
				))}
			</ul>

			{finished && (
				<output className="mt-4 block rounded-xl border border-border bg-background/80 p-4">
					{view.phase === "won" ? (
						<>
							<p className="font-medium">the server is fine.</p>
							<p className="mt-1 text-sm text-muted-foreground">
								it was always fine. it just wanted attention.
							</p>
						</>
					) : (
						<>
							<p className="font-medium text-destructive">
								SLA breached at {formatClock(view.elapsed)}.
							</p>
							<p className="mt-1 text-sm text-muted-foreground">
								your server has left to find someone who pats back.
							</p>
						</>
					)}

					{view.phase === "won" && (
						<>
							<dl className="mt-4 flex flex-wrap items-baseline gap-x-6 gap-y-1 font-mono text-sm">
								<div className="flex items-baseline gap-2">
									<dt className="text-muted-foreground">average uptime</dt>
									<dd className="tabular-nums text-primary">
										{view.score.toFixed(2)}%
									</dd>
								</div>
								{best !== null && (
									<div className="flex items-baseline gap-2">
										<dt className="text-muted-foreground">best</dt>
										<dd className="tabular-nums">{best.toFixed(2)}%</dd>
									</div>
								)}
							</dl>
							<p className="mt-2 text-sm text-muted-foreground">
								{grade(view.score)}
							</p>
							<p className="mt-3 text-xs text-muted-foreground">
								averaged across the whole minute, the way an SLA is. the meter
								above is just where you happened to finish.
							</p>
						</>
					)}

					<div className="mt-5 flex flex-col gap-2 sm:flex-row">
						<button
							type="button"
							onClick={restart}
							className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
						>
							<RotateCcw aria-hidden="true" className="size-4" />
							again
						</button>
						<a
							href={LINKS.gameServers}
							className="inline-flex items-center justify-center gap-2 rounded-lg border border-border px-5 py-2.5 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
						>
							get one that pats itself
							<ArrowRight aria-hidden="true" className="size-4" />
						</a>
					</div>
				</output>
			)}
		</div>
	);
}
