# ============================================================
# ZERO & ONE Platform — Production Dockerfile
# Multi-stage build for minimal image footprint
# ============================================================

FROM node:24-alpine AS base
WORKDIR /app
ENV NODE_ENV=production

# ── Dependencies Stage ─────────────────────────────────────
FROM base AS deps
RUN apk add --no-cache libc6-compat python3 make g++
COPY package.json package-lock.json* ./
# Install all dependencies, including devDependencies required for linting,
# type-checking, and the Next.js build. --include=dev overrides the
# NODE_ENV=production set above, which would otherwise make npm omit devDependencies.
# Engine warnings are warnings only; do not mask install failures.
RUN npm ci --include=dev --ignore-scripts

# ── Builder Stage ──────────────────────────────────────────
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Generate Payload types before build
ENV PAYLOAD_SECRET=build-time-placeholder
ENV DATABASE_URI=postgresql://placeholder:placeholder@placeholder:5432/placeholder
RUN node --run build 2>&1 || npm run build

# ── Runner Stage ───────────────────────────────────────────
FROM node:24-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

RUN apk add --no-cache vips-dev libc6-compat && \
    addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

# Copy standalone output
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public

RUN chown -R nextjs:nodejs /app

USER nextjs
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=10s --start-period=30s --retries=3 \
  CMD wget -qO- http://localhost:3000/api/metrics || exit 1

CMD ["node", "server.js"]
