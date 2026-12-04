# Vercel Environment Setup — ZERO & ONE

This document lists the environment variables that must be configured in the Vercel
project dashboard for production deployment.

## Instructions

1. Go to your Vercel project dashboard → Settings → Environment Variables.
2. Add each variable below for the **Production** environment.
3. Variables prefixed with `NEXT_PUBLIC_` are exposed to the browser; all others are server-side only.
4. Click **Save** and redeploy.

## Required Variables

| Variable | Environment | Value Source | Notes |
|----------|-------------|--------------|-------|
| `NEXT_PUBLIC_SITE_URL` | Production | Your Vercel domain or custom domain | No trailing slash. Example: `https://zeroandonetech.example.com` |
| `NEXT_PUBLIC_APP_NAME` | Production | `"ZERO & ONE"` | Required |
| `PORT` | Production | `3000` | Vercel sets this automatically; kept for parity |
| `PAYLOAD_SECRET` | Production | Locally generated (64 hex chars) | See `.env.production` — **never commit** |
| `MFA_ENCRYPTION_KEY` | Production | Locally generated (64 hex chars) | See `.env.production` — **never commit** |
| `ADMIN_SEED_EMAIL` | Production | Your admin email | Seed account created on first deploy |
| `ADMIN_SEED_PASSWORD` | Production | Strong password | Change immediately after first login |
| `DATABASE_URI` | Production | Neon pooled connection string | From Neon Console → SQL/Pooler tab |
| `STORAGE_DRIVER` | Production | `s3` | Enables Backblaze B2 storage |
| `S3_ENDPOINT` | Production | B2 S3 endpoint | Format: `https://s3.REGION.backblazeb2.com` |
| `S3_BUCKET` | Production | Your B2 bucket name | From Backblaze B2 Console |
| `S3_REGION` | Production | Your B2 region | Example: `us-west-004` |
| `S3_ACCESS_KEY` | Production | B2 Application Key ID | From Backblaze B2 Console |
| `S3_SECRET_KEY` | Production | B2 Application Key | From Backblaze B2 Console |
| `S3_FORCE_PATH_STYLE` | Production | `true` | Required for B2 S3 compatibility |
| `NEXT_PUBLIC_UMAMI_SCRIPT_URL` | Production | (Optional) | Leave blank to disable Umami |
| `NEXT_PUBLIC_UMAMI_WEBSITE_ID` | Production | (Optional) | Leave blank to disable Umami |
| `METRICS_AUTH_TOKEN` | Production | (Optional) | Prometheus scrape token |
| `RATE_LIMIT_WINDOW_MS` | Production | `60000` | Rate limit window in ms |
| `RATE_LIMIT_LOGIN_MAX` | Production | `5` | Max login attempts per window |
| `RATE_LIMIT_API_MAX` | Production | `120` | Max API requests per window |

## Build-Time Dependencies (Important)

Do **not** add `NODE_ENV` as a Vercel project environment variable.

Next.js sets the correct environment (`NODE_ENV=production`) automatically during
`next build`. If `NODE_ENV=production` is present in the Vercel project environment,
npm skips `devDependencies` during installation. This project needs those packages at
build time:

- `eslint` and `eslint-config-next` — Next.js build-time lint validation.
- `@types/qrcode` — TypeScript declarations for the runtime `qrcode` package.
- `typescript`, `@types/node`, and the React type packages — type-checking and build.

Leave the Vercel Install Command at its default, because Vercel installs
`devDependencies` by default. If a custom Install Command is absolutely required, use
`npm install --include=dev`; never use `--omit=dev` or `--production` for this project.

## Variable Classification

### Server-Side Only (not exposed to browser)
- `PAYLOAD_SECRET`
- `MFA_ENCRYPTION_KEY`
- `ADMIN_SEED_EMAIL`
- `ADMIN_SEED_PASSWORD`
- `DATABASE_URI`
- `STORAGE_DRIVER`
- `S3_ENDPOINT`
- `S3_BUCKET`
- `S3_REGION`
- `S3_ACCESS_KEY`
- `S3_SECRET_KEY`
- `S3_FORCE_PATH_STYLE`
- `METRICS_AUTH_TOKEN`
- `RATE_LIMIT_WINDOW_MS`
- `RATE_LIMIT_LOGIN_MAX`
- `RATE_LIMIT_API_MAX`

### Public (exposed to browser via `NEXT_PUBLIC_*` prefix)
- `NEXT_PUBLIC_SITE_URL`
- `NEXT_PUBLIC_APP_NAME`
- `PORT`
- `NEXT_PUBLIC_UMAMI_SCRIPT_URL`
- `NEXT_PUBLIC_UMAMI_WEBSITE_ID`

## Security Notes

- **Never** commit `.env.production` to Git. It is gitignored.
- **Never** paste secrets into GitHub issues, PRs, or chat.
- Rotate `PAYLOAD_SECRET` and `MFA_ENCRYPTION_KEY` if ever accidentally exposed.
- The `.env.production.example` file is safe to commit (placeholders only).

## Missing Information

The following Backblaze B2 values were **not provided** and must be obtained from the B2 Console before deployment:

- `S3_BUCKET` — the actual bucket name
- `S3_ENDPOINT` — the S3-compatible endpoint for your bucket's region
- `S3_REGION` — the region code (e.g., `us-west-004`)

Log in to [Backblaze B2 Console](https://secure.backblaze.com/), navigate to your `zero-one-production-storage` bucket, and copy these values from the bucket details page.

## Neon Database

The production `DATABASE_URI` has been configured locally in `.env.production`. Copy it to the Vercel dashboard from the Neon Console → SQL/Pooler connection string.

## Deployment Order

1. Configure the environment variables above in the Vercel dashboard (do not add `NODE_ENV`).
2. Connect the GitHub repository: `https://github.com/zeroandonetechsolution/zos.git`
3. Deploy on Vercel.
4. After first deploy, run Payload migrations against the production Neon database:
   ```
   npx payload migrate
   ```
5. Log in to CMS Studio at `https://your-domain.vercel.app/cms-studio` using `ADMIN_SEED_EMAIL` / `ADMIN_SEED_PASSWORD` and change the password immediately.
