import { Monitor, Moon, Sun } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { cn } from "#/lib/utils";

type Theme = "light" | "dark" | "system";

function applyTheme(theme: Theme) {
	const root = document.documentElement;
	const dark =
		theme === "dark" ||
		(theme === "system" &&
			window.matchMedia("(prefers-color-scheme: dark)").matches);
	root.classList.toggle("dark", dark);
}

export function ThemeToggle({ className }: { className?: string }) {
	const [theme, setTheme] = useState<Theme>("system");

	useEffect(() => {
		const stored = localStorage.getItem("theme");
		if (stored === "light" || stored === "dark" || stored === "system") {
			setTheme(stored);
		}
	}, []);

	useEffect(() => {
		if (theme !== "system") return;
		const mq = window.matchMedia("(prefers-color-scheme: dark)");
		const handler = () => applyTheme("system");
		mq.addEventListener("change", handler);
		return () => mq.removeEventListener("change", handler);
	}, [theme]);

	const cycle = useCallback(() => {
		const order: Theme[] = ["light", "dark", "system"];
		const next = order[(order.indexOf(theme) + 1) % order.length];
		setTheme(next);
		localStorage.setItem("theme", next);
		applyTheme(next);
	}, [theme]);

	const label =
		theme === "light"
			? "Switch to dark theme"
			: theme === "dark"
				? "Use system theme"
				: "Switch to light theme";

	return (
		<button
			type="button"
			onClick={cycle}
			aria-label={label}
			title={label}
			className={cn(
				"inline-flex items-center justify-center rounded-md p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
				className,
			)}
		>
			{theme === "light" ? (
				<Sun aria-hidden="true" className="size-4" />
			) : theme === "dark" ? (
				<Moon aria-hidden="true" className="size-4" />
			) : (
				<Monitor aria-hidden="true" className="size-4" />
			)}
		</button>
	);
}
