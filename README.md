# headpat.games

The apex page for `headpat.games`. The domain itself is DNS-only: game servers
hosted on [headpat.space](https://headpat.space) get a free subdomain under it,
published as an A (or CNAME) record plus an SRV record so players connect by
hostname without a port.

Nothing was ever served at the root, so this is what lives there now: a short
explanation of what the domain is for, and a server you can pat.

## Develop

```bash
bun install
bun run dev      # http://localhost:3002
```

```bash
bun run build
bun run start    # serves dist/ on :3002
bun test
bun run typecheck
bun run check
```

## Layout

- `src/lib/game.ts` - the game as a pure state machine. No React, no DOM, no
  timers. Tunables live at the top; the incident lines are a plain array.
- `src/lib/game.test.ts` - covers the rules, including that spending stamina
  deliberately has to outscore mashing.
- `src/components/game/` - presentation. One `requestAnimationFrame` loop drives
  `tick`, with the delta clamped so a backgrounded tab pauses rather than
  killing the run.
- `start.mjs` - production server: static files, brotli/gzip, per-request CSP
  with hashed inline scripts. The site makes no external requests, so the policy
  is `default-src 'none'` with nothing allowlisted.

## Deploy

```bash
docker build -t headpat-games .
```

`ALLOWED_HOSTS` restricts the Host header (comma separated, empty allows any).
`TRUST_PROXY=1` honours `X-Forwarded-Proto` behind a load balancer.
