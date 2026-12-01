# Troubleshooting Guide

## 1. `next/font` error during `npm run build` (`EAI_AGAIN fonts.googleapis.com`)

**Cause:** `next/font/google` fetches Google Fonts over HTTPS at build time. Build environments without outbound network access will fail font fetching.  
**Fix:** Ensure outbound HTTPS access to `fonts.googleapis.com` and `fonts.gstatic.com` during `npm run build`.

---

## 2. `connect ECONNREFUSED 127.0.0.1:5432`

**Cause:** PostgreSQL is not running or `DATABASE_URI` in `.env` points to the wrong host/port.  
**Fix:**
- Start PostgreSQL: `docker compose up -d postgres` or `sudo service postgresql start`
- Verify `DATABASE_URI` in `.env` matches your database credentials.

---

## 3. Payload CMS Studio (`/cms-studio`) shows missing component errors

**Cause:** The Payload import map is outdated or missing.  
**Fix:** Regenerate the import map and rebuild:
```bash
npx payload generate:importmap
npm run build
```

---

## 4. Database tables missing or schema mismatch

**Cause:** Payload migrations have not been applied.  
**Fix:**
```bash
npm run migrate
npm run seed
```

---

## 5. `npm install` shows `EBADENGINE` warning for Node version

**Cause:** Payload 3.94.x declares `^22.23.5 || ^24.22.3 || >=26.13.1`.  
**Resolution:** Node v24.21.0+ runs cleanly; upgrade to `>=24.22.3` if you wish to silence the npm warning.
