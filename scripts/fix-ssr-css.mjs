// Tailwind v4 (@tailwindcss/vite) hashes the client and SSR build passes
// independently, so the SSR's `import "../styles.css?url"` resolves to a
// styles-<hash>.css that the client build never emits. The render-blocking
// <link> in the SSR head then 404s and styling only appears after the client
// JS loads it (a flash of unstyled content). Repoint the SSR's reference at
// the real client CSS file so the stylesheet is render-blocking again.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const clientAssets = join("dist", "client", "assets");
const cssFile = readdirSync(clientAssets).find(
	(f) => f.startsWith("styles-") && f.endsWith(".css"),
);
if (!cssFile) {
	console.error("[fix-ssr-css] no dist/client/assets/styles-*.css found");
	process.exit(1);
}

const serverDir = join("dist", "server");
let patched = 0;
const walk = (dir) => {
	for (const entry of readdirSync(dir, { withFileTypes: true })) {
		const p = join(dir, entry.name);
		if (entry.isDirectory()) {
			walk(p);
		} else if (entry.name.endsWith(".js")) {
			const src = readFileSync(p, "utf8");
			const next = src.replace(/styles-[A-Za-z0-9_-]+\.css/g, cssFile);
			if (next !== src) {
				writeFileSync(p, next);
				patched++;
			}
		}
	}
};
walk(serverDir);
console.log(`[fix-ssr-css] SSR css -> ${cssFile} (${patched} file(s) patched)`);
