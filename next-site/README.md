# Bende Continuity 2027: Next.js version

The same campaign site as `../site`, built with Next.js 16 (App Router), React 19 and three.js.

## Run it

```bash
npm install
npm run dev          # http://localhost:3000 while editing
npm run build && npm start   # production
```

Set `PORT` (or pass `-- -p 3100`) if port 3000 is taken.

## Settings to change

| What | Where |
| --- | --- |
| Election date and time (drives the countdown and every printed date) | `ELECTION_ISO` in `lib/config.ts` |
| Campaign video (hidden while empty) | `YOUTUBE_ID` in `lib/config.ts` |
| Public address for share links and social previews | `NEXT_PUBLIC_SITE_URL` in `.env.local` |
| Where volunteer sign-ups are stored | `JOIN_STORAGE_DIR` env var (default `./storage`) |
| Projects and ward photos | `data/projects.json`, `data/ward-photos.json` |

## Where things are

- `app/page.tsx`: the page, section by section
- `app/api/join/route.ts`: the sign-up form backend (replaces `feedbacks.php`, same fields and rules)
- `components/WardStage.tsx`: the 3D ward columns; shows 2D bars when WebGL is unavailable
- `components/Wards.tsx`: the ward explorer (chips, sector filters, search, photos)
- `components/Hero.tsx`: the cream hero and its entrance
- `components/Reveals.tsx`: scroll entrance animations, driven by `data-r` / `data-stagger` / `data-count` attributes
- `app/globals.css`: the full design system (same stylesheet as the static site)

## Volunteer data

Sign-ups contain names, phone numbers and emails. They are written to `storage/submissions.json` and
`storage/uploads/`, outside `public/`, so they cannot be opened from the web, and `storage/` is in
`.gitignore`. On hosts with a read-only or temporary filesystem (Vercel, Netlify), point the route at
a database or form service instead, or every sign-up will be lost on redeploy.
