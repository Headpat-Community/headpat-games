import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Backdrop } from "#/components/backdrop";
import { PatGame } from "#/components/game/pat-game";
import { LINKS } from "#/lib/site";

export const Route = createFileRoute("/")({
	component: Home,
});

const STEPS = [
	"you spin up a game server on headpat.space.",
	"its name gets lowercased and trimmed into a dns label.",
	"an A record points at your node, and an SRV record parked next to it carries the port.",
];

function Home() {
	return (
		<>
			<section className="relative overflow-hidden px-4 pb-10 pt-8 sm:px-6 sm:pt-12">
				<Backdrop intensity="hero" />
				<div className="relative z-10 mx-auto max-w-3xl">
					<p className="inline-flex items-center gap-1 rounded-full border border-border bg-muted/50 px-3 py-1 font-mono text-xs text-muted-foreground">
						headpat.games/
						<span aria-hidden="true" className="animate-pulse">
							_
						</span>
					</p>

					<h1 className="mt-6 text-4xl font-bold tracking-tight text-balance sm:text-5xl">
						you're at the root.
						<span className="block text-muted-foreground">
							nobody lives here.
						</span>
					</h1>

					<p className="mt-6 max-w-xl text-lg text-muted-foreground text-pretty">
						this domain holds DNS records for other people's game servers. you
						almost certainly wanted{" "}
						<span className="font-mono text-foreground">
							something.headpat.games
						</span>
						, and you are missing the something.
					</p>

					<p className="mt-4 max-w-xl text-lg text-pretty">
						since you're here though, the server would like a pat.
					</p>
				</div>
			</section>

			<section className="relative px-4 pb-16 sm:px-6">
				<div className="relative z-10 mx-auto max-w-3xl">
					<PatGame />
				</div>
			</section>

			<section className="relative overflow-hidden border-t border-border px-4 py-16 sm:px-6">
				<Backdrop />
				<div className="relative z-10 mx-auto max-w-3xl">
					<h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
						what this domain actually does
					</h2>
					<p className="mt-4 max-w-xl text-muted-foreground text-pretty">
						game servers hosted on headpat.space get a subdomain here, free. it
						is two records and a small amount of smugness.
					</p>

					<pre className="mt-8 overflow-x-auto rounded-xl border border-border bg-card p-4 font-mono text-xs leading-relaxed sm:text-sm">
						<code>
							<span className="text-muted-foreground">
								$ dig +short A mycoolsmp.headpat.games
							</span>
							{"\n"}198.51.100.42{"\n\n"}
							<span className="text-muted-foreground">
								$ dig +short SRV _minecraft._tcp.mycoolsmp.headpat.games
							</span>
							{"\n"}0 0 25565 mycoolsmp.headpat.games.
						</code>
					</pre>

					<ol className="mt-8 space-y-4">
						{STEPS.map((step, i) => (
							<li key={step} className="flex gap-4">
								<span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 font-mono text-xs text-primary">
									{i + 1}
								</span>
								<span className="text-muted-foreground text-pretty">
									{step}
								</span>
							</li>
						))}
					</ol>

					<p className="mt-8 text-lg text-pretty">
						your friends type{" "}
						<span className="font-mono text-primary">
							mycoolsmp.headpat.games
						</span>
						. no port. no ip. no "wait what was it again".
					</p>

					<p className="mt-4 text-sm text-muted-foreground text-pretty">
						only for games that agree on an SRV name, which in practice means
						the one you are already thinking of. everything else still gets a
						perfectly good ip and port, like it's 2011.
					</p>

					<div className="mt-10 flex flex-col gap-3 sm:flex-row">
						<a
							href={LINKS.gameServers}
							className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:bg-primary/90 hover:shadow-xl hover:shadow-primary/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
						>
							get a game server
							<ArrowRight aria-hidden="true" className="size-4" />
						</a>
						<a
							href={LINKS.games}
							className="inline-flex items-center justify-center rounded-lg border border-border px-6 py-3 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
						>
							see what we run
						</a>
					</div>
				</div>
			</section>
		</>
	);
}
