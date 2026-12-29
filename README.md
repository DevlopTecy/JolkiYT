# JolkiYT

A lightweight static website for sharing YouTube videos alongside downloadable companion files, using GitHub as the data and file store with no backend or login UI.

- **Channel:** [youtube.com/@JolkiYT/videos](https://www.youtube.com/@JolkiYT/videos)
- **Repository:** [github.com/DevlopTecy/JolkiYT](https://github.com/DevlopTecy/JolkiYT)
- **Live site:** [devloptecy.github.io/JolkiYT](https://devloptecy.github.io/JolkiYT/)

## How it works

- Visitors load posts from `data/posts.json` via `raw.githubusercontent.com` and download companion files from `files/` (or external links).
- GitHub Actions deploys site updates to GitHub Pages when app code changes, ignoring commits under `data/**` and `files/**` so new posts go live without rebuilding the site.

## Adding or updating posts

Posts live in `data/posts.json` and downloadable files (under 50 MB each) live under `files/<post-id>/`. Send your YouTube link, optional notes, and files directly to update them and push to `main`.

## Local development

```bash
npm install
npm run dev
```

Verify types, tests, and production build:

```bash
npm run typecheck
npm test
npm run build
```
