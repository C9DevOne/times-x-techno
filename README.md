# Times X Techno

Place techno classics on your timeline — a one-screen party game for DJs and ravers.

## Develop

```sh
npm install
npm run dev        # http://localhost:5173
npm test           # rules engine tests (src/lib/game/engine.test.ts)
npm run check      # type-check
node scripts/check-deck.ts   # does every deck track have a Deezer preview?
```

## Structure

| Path | What |
| --- | --- |
| `src/lib/game/engine.ts` | Pure game rules (no UI) — reusable for multiplayer later |
| `src/lib/decks/classics.ts` | Starter deck. `verified: false` = year not yet checked on Discogs |
| `src/lib/server/deezer.ts` | Server-side Deezer preview lookup + cache (signed URLs expire) |
| `src/routes/api/preview/[id]` | `GET` a fresh preview URL for a deck track |
| `src/lib/components/` | Setup, Game table, Timeline, MysteryTrack (vinyl player) |

## Deploy (Hetzner)

```sh
docker build -t times-x-techno .
docker run -d -p 3000:3000 --restart unless-stopped --name txt times-x-techno
```

Put Caddy/Coolify (and optionally Cloudflare's proxy) in front for TLS.
