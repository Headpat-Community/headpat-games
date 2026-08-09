import { useSyncExternalStore } from "react";

function query(): MediaQueryList | null {
	return typeof window !== "undefined" && "matchMedia" in window
		? window.matchMedia("(prefers-reduced-motion: reduce)")
		: null;
}

function subscribe(onChange: () => void): () => void {
	const mq = query();
	mq?.addEventListener("change", onChange);
	return () => mq?.removeEventListener("change", onChange);
}

export function useReducedMotion(): boolean {
	return useSyncExternalStore(
		subscribe,
		() => query()?.matches === true,
		() => false,
	);
}
