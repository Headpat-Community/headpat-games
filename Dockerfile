FROM oven/bun:1-alpine AS deps
WORKDIR /app
COPY package.json bun.lock* bun.lockb* ./
RUN bun install --frozen-lockfile

FROM oven/bun:1-alpine AS build
WORKDIR /app
# Public origin for absolute SEO URLs (canonical, sitemap, OG).
ARG VITE_SITE_URL=https://headpat.games
ENV VITE_SITE_URL=${VITE_SITE_URL:-https://headpat.games}
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN bun run build

# The SSR bundle externalises react and @tanstack/*, so node_modules ships too.
FROM oven/bun:1-alpine AS prod-deps
WORKDIR /app
COPY package.json bun.lock* bun.lockb* ./
RUN bun install --frozen-lockfile --production

FROM oven/bun:1-alpine AS runtime
WORKDIR /app
# A cached base layer can be months old; take Alpine's security fixes now.
RUN apk upgrade --no-cache
ENV NODE_ENV=production
COPY --chown=bun:bun --from=build /app/dist ./dist
COPY --chown=bun:bun --from=build /app/start.mjs ./start.mjs
COPY --chown=bun:bun --from=build /app/package.json ./package.json
COPY --chown=bun:bun --from=prod-deps /app/node_modules ./node_modules
USER bun

EXPOSE 3002
ENV PORT=3002 HOSTNAME=0.0.0.0
CMD ["bun", "start.mjs"]
