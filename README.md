# Bende Continuity 2027

Campaign website for Rt. Hon. Benjamin Okezie Kalu, APC candidate for the House of Representatives, Bende Federal Constituency.

The site exists in two versions with the same content and design:

| Folder | What it is | How to run |
| --- | --- | --- |
| `next-site/` | Next.js 16 version (the one deployed to Vercel) | `cd next-site && npm install && npm run dev` |
| `site/` | Plain HTML, CSS and JavaScript, with a PHP form handler (`feedbacks.php`) | Any PHP host, or `php -S 127.0.0.1:8090 -t site` |

See `next-site/README.md` for settings (election date, campaign video, site address) and for where volunteer sign-ups are stored.
