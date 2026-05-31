# Startmining Control — deployment

> Fork: https://github.com/TIBSP/paperclip-startmining (upstream: paperclipai/paperclip)
> Deployed: 2026-05-30 by Boti

## Overview

- Host: Hostinger srv761953 (`root@100.82.142.44`)
- App dir: `/opt/paperclip/`
- Reverse proxy: Traefik (shared `traefik-network`)

## Files
- `docker/docker-compose.traefik.yml` — Traefik-integrated compose (this deployment)
- `.env` — secrets (do not commit, mode 600). See `.env.example` for the keys.

## URL
https://paperclip.srv761953.hstgr.cloud
(planned DNS: `control.srv761953.hstgr.cloud`)

## Operations

### Start
```sh
cd /opt/paperclip/docker
docker compose -f docker-compose.traefik.yml --env-file ../.env up -d
```

### Stop
```sh
docker compose -f docker-compose.traefik.yml --env-file ../.env down
```

### Logs
```sh
docker compose -f docker-compose.traefik.yml --env-file ../.env logs -f server
```

### Update (pull + rebuild)
```sh
cd /opt/paperclip
git pull
cd docker
docker compose -f docker-compose.traefik.yml --env-file ../.env build
docker compose -f docker-compose.traefik.yml --env-file ../.env up -d
```

## Authentication

Paperclip uses Better Auth (email + password). **No native Google OAuth in upstream.**

### Initial onboarding
First boot creates a board claim URL in the logs:
```
/board-claim/<token>?code=<code>
```
Visit it once logged in (sign up first) to become instance admin.

### Allow-list (3 emails Startmining)
Sign-up is **enabled** at first boot to let the 3 admins register:
- thibaut@startmining.io
- saimi@startmining.io
- sima@startmining.io

**After all 3 have registered**, set `PAPERCLIP_AUTH_DISABLE_SIGN_UP=true` in `.env` and restart to lock the instance.

### Native Google OAuth (TODO)
Better Auth supports Google OAuth via the `socialProviders` config option, but Paperclip's `server/src/auth/better-auth.ts` does not wire it up. To add it (in the fork):
1. Google Cloud Console → create OAuth Client ID (Web application)
   - Authorized redirect URI: `https://paperclip.srv761953.hstgr.cloud/api/auth/callback/google`
2. Add `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` to `.env`
3. Patch `better-auth.ts` to add:
   ```ts
   socialProviders: {
     google: {
       clientId: process.env.GOOGLE_CLIENT_ID!,
       clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
     },
   },
   ```
4. Optionally add a sign-in hook to reject emails outside the 3-email allow-list.

## Axonaut MCP (Sales Bot)

Axonaut is a **company-level external MCP**, not installed at host. Configure it once logged into Startmining Control:

1. Company Settings → Secrets → add `AXONAUT_API_KEY` (value stored in 1Password / ops vault — **never** commit it).
2. When configuring the Sales Bot agent, add an MCP server pointing to an Axonaut MCP wrapper
   (no public one exists; will need to build/host one separately, or use HTTP plugin with API base `https://axonaut.com/api/v2`).
