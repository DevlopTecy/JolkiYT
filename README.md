# JolkiYT

A lightweight static website for sharing YouTube videos alongside downloadable companion files, powered directly by GitHub with no backend server or user accounts.

- **Channel:** [youtube.com/@JolkiYT/videos](https://www.youtube.com/@JolkiYT/videos)
- **Repository:** [github.com/DevlopTecy/JolkiYT](https://github.com/DevlopTecy/JolkiYT)
- **Live site:** `https://devloptecy.github.io/JolkiYT/` (once GitHub Pages is enabled)

## How it works

- Visitors read posts from `data/posts.json` via `raw.githubusercontent.com` and download attached files stored under `files/` (or external links).
- Only you can post, edit, pin, or delete entries using the **Owner** panel (`#/admin`) unlocked with your own fine-grained GitHub personal access token. The token is stored only in your browser and is never committed to the repository.
- GitHub Actions builds and deploys the site to GitHub Pages when site code changes, ignoring commits under `data/**` and `files/**` so new posts appear without rebuilding the app.

## First-time setup

### 1. Enable GitHub Pages
1. Open **Settings → Pages** in `DevlopTecy/JolkiYT`.
2. Under **Build and deployment → Source**, choose **GitHub Actions**.
3. Push to `main` (or trigger the **Deploy GitHub Pages** workflow manually).

### 2. Create a fine-grained GitHub token (for posting)
1. Go to GitHub → **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**.
2. Set **Repository access** to **Only select repositories → `DevlopTecy/JolkiYT`**.
3. Under **Permissions → Repository permissions**, set **Contents** to **Read and write**.
4. Copy the generated token, open your site's **Owner** icon (`#/admin`), paste it, and click **Unlock**.

## File limits

- Uploaded files are capped at **50 MB** per file in the Owner panel (with a heads-up above 25 MB that uploads take a moment).
- External URLs can also be attached for larger files or mirrors.
- The Owner panel shows total uploaded repository storage so you can keep the repo lean.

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
