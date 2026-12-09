# Production image for a VPS. Build:  docker build -t zx-global .
# Run with docker-compose.prod.yml (includes Postgres and persistent upload storage).

FROM node:24-alpine AS base
RUN apk add --no-cache libc6-compat
# Download the pnpm version pinned in package.json ("packageManager") once, here, so the later stages
# reuse it instead of each fetching it again during the build.
WORKDIR /app
COPY package.json ./
RUN corepack enable pnpm && corepack install

FROM base AS deps
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN pnpm i --frozen-lockfile

FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
# No database is available during the image build: pages render on first request, then are cached.
ENV SKIP_BUILD_STATIC=1
# Build-time placeholders only; the real values come from the runtime environment.
ENV DATABASE_URL=postgres://build:build@localhost:5432/build
ARG NEXT_PUBLIC_SITE_URL
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL
ARG NEXT_PUBLIC_TURNSTILE_SITE_KEY
ENV NEXT_PUBLIC_TURNSTILE_SITE_KEY=$NEXT_PUBLIC_TURNSTILE_SITE_KEY
RUN pnpm run build

FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
RUN addgroup --system --gid 1001 nodejs && adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
# SQL migrations, applied automatically when the server starts.
COPY --from=builder /app/drizzle ./drizzle

# Uploaded images, documents and enquiry attachments (mounted as a volume so files survive redeploys).
ENV UPLOAD_DIR=/app/uploads
RUN mkdir -p uploads .next/cache && chown -R nextjs:nodejs uploads .next

USER nextjs
EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
CMD ["node", "server.js"]
