import { Backdrop } from "#/components/backdrop";

export function NotFound() {
	return (
		<section className="relative overflow-hidden px-4 py-24 sm:px-6">
			<Backdrop intensity="hero" />
			<div className="relative z-10 mx-auto max-w-2xl text-center">
				<p className="font-mono text-sm text-muted-foreground">NXDOMAIN</p>
				<h1 className="mt-4 text-3xl font-bold tracking-tight text-balance sm:text-4xl">
					this one really is empty.
				</h1>
				<p className="mt-4 text-muted-foreground text-pretty">
					the root at least has a server on it. try that one.
				</p>
				<a
					href="/"
					className="mt-8 inline-flex items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
				>
					go to the root
				</a>
			</div>
		</section>
	);
}
