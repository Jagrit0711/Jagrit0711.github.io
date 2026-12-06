# jagrit.info — Jagrit Sachdev's portfolio

**Live:** https://jagrit0711.github.io (repo: `Jagrit0711/jagrit0711.github.io`, deployed via `.github/workflows/pages.yml` on every push to `main`)

Dark code-editor portfolio (sidebar + line numbers + index rail, inspired by the
Jaxon Cruz reference) fused with a working terminal (inspired by designbyCC):
type `/help`, `/projects`, `/secret`… even `/sudo` if you're feeling brave.

Pure vanilla HTML/CSS/JS. No build step, no dependencies.

## Run it

```bash
# just open it
open index.html

# or serve it properly
python3 -m http.server 8000   # → http://localhost:8000
```

## Put your photos in

Drop the 6 fun photos into `photos/` with the exact names listed in
[`photos/README.md`](photos/README.md). Refresh — they appear automatically.
(Tab placeholders say exactly which filename is missing.)

## Real CV button

Drop your résumé PDF at `assets/cv.pdf` — both "Download CV" buttons detect it
and download the real file. Without it, they fall back to an email-to-you link.

## Deploy anywhere (pick one)

- **Netlify / Vercel / Cloudflare Pages:** drag this `portfolio/` folder in, done.
- **GitHub Pages:** push this folder to a repo, enable Pages →
  *Settings → Pages → Deploy from branch*. Or rename the repo to
  `Jagrit0711.github.io` and it lives at jagrit0711.github.io.
- **Custom domain:** point `jagrit.info` DNS at whichever host above; update the
  `<title>`/OG tags in `index.html` if you pick a different name.

## Edit content

Everything is hand-written in `index.html`; terminal answers live in
`script.js` (search `COMMANDS`). Phone number from the résumé is deliberately
**not** printed on the public page — email + socials only. Add it back in the
sidebar if you want it public.

Built from: résumé PDF + github.com/Jagrit0711 profile & repos.
