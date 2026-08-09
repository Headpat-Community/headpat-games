import { createHash, randomBytes } from "node:crypto";
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join } from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { fileURLToPath } from "node:url";
import { constants, createBrotliCompress, createGzip } from "node:zlib";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
const clientDir = join(__dirname, "dist", "client");

const { default: app } = await import("./dist/server/server.js");

const port = process.env.PORT || 3002;
const trustProxy = process.env.TRUST_PROXY === "1";
const allowedHosts = new Set(
	(process.env.ALLOWED_HOSTS || "")
		.split(",")
		.map((s) => s.trim().toLowerCase())
		.filter(Boolean),
);

const MIME_TYPES = {
	".html": "text/html",
	".js": "text/javascript",
	".mjs": "text/javascript",
	".css": "text/css",
	".json": "application/json",
	".png": "image/png",
	".jpg": "image/jpeg",
	".jpeg": "image/jpeg",
	".gif": "image/gif",
	".svg": "image/svg+xml",
	".ico": "image/x-icon",
	".woff": "font/woff",
	".woff2": "font/woff2",
	".ttf": "font/ttf",
	".webp": "image/webp",
	".txt": "text/plain",
	".xml": "application/xml",
	".webmanifest": "application/manifest+json",
};

const COMPRESSIBLE = new Set([
	"text/html",
	"text/javascript",
	"text/css",
	"text/plain",
	"application/json",
	"application/xml",
	"image/svg+xml",
	"application/manifest+json",
]);

function isCompressible(contentType) {
	if (!contentType) return false;
	return COMPRESSIBLE.has(contentType.split(";")[0].trim().toLowerCase());
}

function pickEncoding(acceptEncoding) {
	const header = String(acceptEncoding || "").toLowerCase();
	if (header.includes("br")) return "br";
	if (header.includes("gzip")) return "gzip";
	return null;
}

// Node's brotli default is quality 11, a build-time setting that burns hundreds
// of ms of CPU per request. Quality 5 stays gzip-fast and still beats gzip.
function createCompressStream(encoding) {
	return encoding === "br"
		? createBrotliCompress({ params: { [constants.BROTLI_PARAM_QUALITY]: 5 } })
		: createGzip();
}

// This site talks to nothing: no API, no analytics, no fonts, no embeds. The
// policy says so rather than inheriting marketing's allowances.
function buildCsp({ hashes = null, nonce = null } = {}) {
	const scriptSrc = [
		"'strict-dynamic'",
		nonce ? `'nonce-${nonce}'` : null,
		"'self'",
		...(hashes ?? []).map((h) => `'sha256-${h}'`),
	]
		.filter(Boolean)
		.join(" ");
	return [
		"default-src 'none'",
		"img-src 'self' data:",
		"font-src 'self'",
		// The meters and pat effects position themselves from runtime values,
		// which React serialises as inline style attributes.
		"style-src 'self' 'unsafe-inline'",
		`script-src ${scriptSrc}`,
		"object-src 'none'",
		"connect-src 'self'",
		"manifest-src 'self'",
		"frame-ancestors 'none'",
		"base-uri 'self'",
		"form-action 'none'",
	].join("; ");
}

const securityHeaders = {
	"Content-Security-Policy": buildCsp(),
	"Strict-Transport-Security": "max-age=31536000; includeSubDomains; preload",
	"X-Content-Type-Options": "nosniff",
	"X-Frame-Options": "DENY",
	"Referrer-Policy": "strict-origin-when-cross-origin",
	"Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=()",
	"Cross-Origin-Opener-Policy": "same-origin",
	"Cross-Origin-Resource-Policy": "same-origin",
};

function isPathAllowed(pathname) {
	if (pathname.includes("/.")) return false;
	if (pathname.endsWith(".map")) return false;
	return true;
}

function tryServeStatic(req, res) {
	if (req.method !== "GET" && req.method !== "HEAD") return false;

	const url = new URL(req.url || "/", `http://localhost:${port}`);
	if (!isPathAllowed(url.pathname)) return false;

	const filePath = join(clientDir, url.pathname);
	if (!filePath.startsWith(clientDir)) return false;
	if (!existsSync(filePath)) return false;
	const stat = statSync(filePath);
	if (!stat.isFile()) return false;

	const ext = extname(filePath);
	const contentType = MIME_TYPES[ext] || "application/octet-stream";
	const etag = `W/"${stat.size.toString(16)}-${stat.mtimeMs.toString(16)}"`;
	const headers = {
		"Content-Type": contentType,
		ETag: etag,
		"Last-Modified": stat.mtime.toUTCString(),
		...securityHeaders,
	};

	// Only /assets/ is content-hashed. Favicons and logos keep their names
	// across deploys and need revalidation instead.
	headers["Cache-Control"] = url.pathname.startsWith("/assets/")
		? "public, max-age=31536000, immutable"
		: "public, max-age=3600, must-revalidate";

	if (isCompressible(contentType)) headers.Vary = "Accept-Encoding";

	if (req.headers["if-none-match"] === etag) {
		res.writeHead(304, headers);
		res.end();
		return true;
	}

	const encoding = isCompressible(contentType)
		? pickEncoding(req.headers["accept-encoding"])
		: null;

	if (encoding) {
		headers["Content-Encoding"] = encoding;
	} else {
		headers["Content-Length"] = stat.size;
	}

	res.writeHead(200, headers);
	if (req.method === "HEAD") {
		res.end();
		return true;
	}

	const source = createReadStream(filePath);
	if (!encoding) {
		source.pipe(res);
		return true;
	}

	pipeline(source, createCompressStream(encoding), res).catch(() => {
		if (!res.writableEnded) res.destroy();
	});
	return true;
}

function resolveProtocol(req) {
	if (!trustProxy) return "http";
	const v = req.headers["x-forwarded-proto"];
	const value = Array.isArray(v) ? v[0] : v;
	return value === "https" ? "https" : "http";
}

function validateHost(rawHost) {
	if (!rawHost) return null;
	const host = String(rawHost).toLowerCase();
	if (allowedHosts.size === 0) return host;
	return allowedHosts.has(host) ? host : null;
}

// undici's Request constructor throws on the fetch spec's forbidden methods, so
// a TRACE probe has to be answered before one is ever built.
const FORBIDDEN_METHODS = new Set(["CONNECT", "TRACE", "TRACK"]);

async function handleRequest(req, res) {
	if (FORBIDDEN_METHODS.has((req.method || "").toUpperCase())) {
		res.writeHead(405, { ...securityHeaders, Allow: "GET, HEAD, OPTIONS" });
		res.end();
		return;
	}

	// Served here rather than from public/: isPathAllowed rejects anything
	// containing "/." so the dotfile guard stays strict, and Expires (required
	// by RFC 9116) rolls forward instead of silently going stale.
	if (req.url?.split("?")[0] === "/.well-known/security.txt") {
		const expires = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000);
		const body = [
			"Contact: mailto:contact@headpat.space",
			`Expires: ${expires.toISOString()}`,
			"Preferred-Languages: en",
			"Canonical: https://headpat.games/.well-known/security.txt",
			"",
		].join("\n");
		res.writeHead(200, {
			...securityHeaders,
			"Content-Type": "text/plain; charset=utf-8",
			"Cache-Control": "public, max-age=86400",
			"Content-Length": Buffer.byteLength(body),
		});
		res.end(req.method === "HEAD" ? undefined : body);
		return;
	}

	if (tryServeStatic(req, res)) return;

	const host = validateHost(req.headers.host);
	if (!host) {
		res.writeHead(400, securityHeaders);
		res.end("Bad Request: host not allowed");
		return;
	}
	const url = new URL(req.url || "/", `${resolveProtocol(req)}://${host}`);

	let body;
	if (req.method !== "GET" && req.method !== "HEAD") {
		const chunks = [];
		for await (const chunk of req) chunks.push(chunk);
		body = chunks.length > 0 ? Buffer.concat(chunks) : undefined;
	}

	const response = await app.fetch(
		new Request(url, {
			method: req.method,
			headers: Object.fromEntries(
				Object.entries(req.headers).filter(([, v]) => v != null),
			),
			body,
			duplex: "half",
		}),
	);

	// Hash whatever inline scripts this document rendered so the strict policy
	// needs no build-time manifest. Hashes survive React re-creating the head
	// scripts during hydration, which a nonce attribute does not.
	const isHtml = (response.headers.get("content-type") || "").includes(
		"text/html",
	);
	let htmlBody = null;
	let inlineHashes = null;
	let nonce = null;
	if (isHtml && response.body) {
		const html = await response.text();
		inlineHashes = [
			...html.matchAll(/<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/gi),
		].map((m) => createHash("sha256").update(m[1], "utf8").digest("base64"));
		nonce = randomBytes(16).toString("base64");
		htmlBody = Buffer.from(
			html.replaceAll(
				/<script(?![^>]*\snonce=)/gi,
				`<script nonce="${nonce}"`,
			),
			"utf8",
		);
	}

	const responseHeaders = {
		...Object.fromEntries(response.headers.entries()),
		...securityHeaders,
	};
	if (inlineHashes) {
		responseHeaders["Content-Security-Policy"] = buildCsp({
			hashes: inlineHashes,
			nonce,
		});
	}

	if (!response.headers.has("cache-control")) {
		responseHeaders["Cache-Control"] = "public, max-age=0, must-revalidate";
	}

	const encoding =
		!response.headers.has("content-encoding") &&
		isCompressible(response.headers.get("content-type"))
			? pickEncoding(req.headers["accept-encoding"])
			: null;

	if (encoding) {
		responseHeaders["Content-Encoding"] = encoding;
		responseHeaders["Vary"] = "Accept-Encoding";
		delete responseHeaders["content-length"];
		delete responseHeaders["Content-Length"];
	}

	if (htmlBody) {
		delete responseHeaders["content-length"];
		delete responseHeaders["Content-Length"];
		if (!encoding) {
			responseHeaders["Content-Length"] = htmlBody.length;
			res.writeHead(response.status, responseHeaders);
			res.end(htmlBody);
			return;
		}
		res.writeHead(response.status, responseHeaders);
		try {
			await pipeline(
				Readable.from(htmlBody),
				createCompressStream(encoding),
				res,
			);
		} catch {
			if (!res.writableEnded) res.destroy();
		}
		return;
	}

	if (!response.body) {
		res.writeHead(response.status, responseHeaders);
		res.end();
		return;
	}

	if (!encoding) {
		res.writeHead(response.status, responseHeaders);
		const reader = response.body.getReader();
		while (true) {
			const { done, value } = await reader.read();
			if (done) break;
			res.write(value);
		}
		res.end();
		return;
	}

	res.writeHead(response.status, responseHeaders);
	try {
		await pipeline(
			Readable.fromWeb(response.body),
			createCompressStream(encoding),
			res,
		);
	} catch {
		if (!res.writableEnded) res.destroy();
	}
}

// A rejected async handler is an unhandled rejection, which Node exits on. No
// single request may take the server down.
const server = createServer((req, res) => {
	handleRequest(req, res).catch((err) => {
		console.error("[headpat-games] request failed:", err);
		if (res.headersSent) {
			res.destroy();
			return;
		}
		res.writeHead(500, securityHeaders);
		res.end("Internal Server Error");
	});
});

server.listen(port, () => {
	console.log(`headpat.games listening on http://localhost:${port}`);
});
