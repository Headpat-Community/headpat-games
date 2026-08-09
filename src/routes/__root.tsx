import {
	createRootRoute,
	HeadContent,
	Outlet,
	Scripts,
} from "@tanstack/react-router";
import { SiteFooter } from "#/components/site-footer";
import { ThemeToggle } from "#/components/theme-toggle";
import { SITE_URL, SPACE_URL } from "#/lib/site";
import appCss from "../styles.css?url";

const TITLE = "headpat.games";
const DESCRIPTION =
	"Nobody lives at the root of headpat.games. It holds DNS records for other people's game servers. There is a server here you can pat, though.";
const OG_IMAGE = `${SITE_URL}/og/default.png`;

const THEME_INIT = `(function(){try{var d=document.documentElement;var t=localStorage.getItem('theme');var sys=window.matchMedia('(prefers-color-scheme:dark)').matches;if(t==='dark'||((t==='system'||!t)&&sys)){d.classList.add('dark')}else{d.classList.remove('dark')}}catch(e){}})()`;

export const Route = createRootRoute({
	component: RootComponent,
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{ name: "viewport", content: "width=device-width, initial-scale=1" },
			{ title: TITLE },
			{ name: "description", content: DESCRIPTION },
			{ property: "og:type", content: "website" },
			{ property: "og:site_name", content: TITLE },
			{ property: "og:title", content: TITLE },
			{ property: "og:description", content: DESCRIPTION },
			{ property: "og:url", content: SITE_URL },
			{ property: "og:image", content: OG_IMAGE },
			{ property: "og:image:width", content: "1200" },
			{ property: "og:image:height", content: "630" },
			{ property: "og:image:alt", content: "Headpat" },
			{ name: "twitter:card", content: "summary_large_image" },
			{ name: "twitter:image", content: OG_IMAGE },
		],
		links: [
			{ rel: "stylesheet", href: appCss },
			{ rel: "canonical", href: SITE_URL },
			{
				rel: "icon",
				type: "image/png",
				href: "/favicon-96x96.png",
				sizes: "96x96",
			},
			{ rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
			{ rel: "shortcut icon", href: "/favicon.ico" },
			{
				rel: "apple-touch-icon",
				sizes: "180x180",
				href: "/apple-touch-icon.png",
			},
			{ rel: "manifest", href: "/site.webmanifest" },
		],
		scripts: [{ children: THEME_INIT }],
	}),
});

function RootComponent() {
	return (
		<html lang="en" suppressHydrationWarning>
			<head>
				<HeadContent />
				<meta
					name="theme-color"
					content="#e8e8e8"
					media="(prefers-color-scheme: light)"
				/>
				<meta
					name="theme-color"
					content="#18181b"
					media="(prefers-color-scheme: dark)"
				/>
			</head>
			<body className="min-h-screen bg-background antialiased">
				<a
					href="#main"
					className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-background focus:px-3 focus:py-2 focus:text-sm focus:shadow-lg focus:outline focus:outline-2 focus:outline-ring"
				>
					Skip to content
				</a>

				<header className="relative z-10">
					<div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4 sm:px-6">
						<a
							href={SPACE_URL}
							className="rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
							aria-label="Headpat Space"
						>
							<img
								src="/logos/space_light_x250.webp"
								alt=""
								width={250}
								height={93}
								className="hidden h-9 w-auto dark:block"
							/>
							<img
								src="/logos/space_dark_x250.webp"
								alt=""
								width={250}
								height={93}
								className="block h-9 w-auto dark:hidden"
							/>
						</a>
						<ThemeToggle />
					</div>
				</header>

				<main id="main" tabIndex={-1} className="focus:outline-none">
					<Outlet />
				</main>
				<SiteFooter />
				<Scripts />
			</body>
		</html>
	);
}
