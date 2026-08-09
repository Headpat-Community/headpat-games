import { LINKS } from "#/lib/site";

const LEFT = [
	{ label: "headpat.space", href: LINKS.space },
	{ label: "game servers", href: LINKS.gameServers },
	{ label: "discord", href: LINKS.discord },
];

const RIGHT = [
	{ label: "imprint", href: LINKS.imprint },
	{ label: "privacy", href: LINKS.privacy },
];

export function SiteFooter() {
	return (
		<footer className="relative z-10 border-t border-border">
			<div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
				<nav
					aria-label="Footer"
					className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 text-sm"
				>
					<ul className="flex flex-wrap items-center gap-x-5 gap-y-2">
						{LEFT.map((link) => (
							<li key={link.href}>
								<a
									href={link.href}
									className="rounded-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
								>
									{link.label}
								</a>
							</li>
						))}
					</ul>
					<ul className="flex flex-wrap items-center gap-x-5 gap-y-2">
						{RIGHT.map((link) => (
							<li key={link.href}>
								<a
									href={link.href}
									className="rounded-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
								>
									{link.label}
								</a>
							</li>
						))}
					</ul>
				</nav>

				<p className="mt-8 text-xs text-muted-foreground">
					your best score is kept in this browser. it is the only thing this
					site stores, and nobody else ever sees it.
				</p>
				<p className="mt-2 text-xs text-muted-foreground">
					&copy; {new Date().getFullYear()} Headpat. the server is fine.
				</p>
			</div>
		</footer>
	);
}
