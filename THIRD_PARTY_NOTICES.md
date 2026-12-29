# Third-Party Notices

This site uses the following open-source libraries, self-hosted fonts, icons, and third-party brand marks. Versions and licenses match the installed `package.json` files in `node_modules/`.

## Runtime dependencies

| Package | Version | License | Purpose |
| --- | --- | --- | --- |
| `react` | 19.3.1 | MIT | UI rendering library |
| `react-dom` | 19.3.1 | MIT | DOM renderer for React |
| `lucide-react` | 1.96.0 | ISC | Interface icons |
| `@fontsource/bricolage-grotesque` | 6.0.2 | OFL-1.1 | Self-hosted display/heading typeface (Bricolage Grotesque) |
| `@fontsource/inter` | 6.0.1 | OFL-1.1 | Self-hosted body typeface (Inter) |

## Build and test dependencies

| Package | Version | License | Purpose |
| --- | --- | --- | --- |
| `vite` | 8.4.6 | MIT | Static build tool and dev server |
| `@vitejs/plugin-react` | 6.4.0 | MIT | React plugin for Vite |
| `typescript` | 7.1.2 | Apache-2.0 | Static type checking |
| `vitest` | 5.1.2 | MIT | Unit test runner |

## Brand assets and media

- **JolkiYT logo and favicon:** Provided by the site owner (`public/logo.png`, `public/favicon.png`, rendered via `src/components/BrandLogo.tsx`).
- **YouTube icon:** Unaltered YouTube play-button trademark (`src/components/YouTubeIcon.tsx`), used solely on links that navigate directly to YouTube, in accordance with YouTube brand guidelines. YouTube is a trademark of Google LLC. JolkiYT is an independent site, not affiliated with or endorsed by YouTube or Google.
- **Video thumbnails and embeds:** Loaded directly from YouTube (`i.ytimg.com` and click-to-load `www.youtube-nocookie.com`) for videos published by JolkiYT on YouTube.

## License notes

- **SIL Open Font License 1.1 (OFL-1.1):** Self-hosted font binaries from `@fontsource/bricolage-grotesque` and `@fontsource/inter` may be bundled and served directly with this site.
- **ISC / MIT / Apache-2.0:** Standard permissive open-source licenses; full texts are included in each package's directory inside `node_modules/`.
