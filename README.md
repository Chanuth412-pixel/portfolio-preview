# Chanuth Abeynayake · Engineering Portfolio

A static Next.js portfolio built with TypeScript, Tailwind CSS, Motion, and Lucide. The site can be deployed from the `out/` directory.

## Run locally

Use Node.js 20.9 or later. Install with `npm ci` when `package-lock.json` exists, or use `npm install` to create it on the first install.

```sh
npm run dev
```

Open `http://localhost:3000` for development. Build and serve the production export for browser and Lighthouse checks.

```sh
npm run build
npm run typecheck
```

The production build expects a `/portfolio-preview/` URL prefix. To preview it locally, copy the contents of `out/` into a `portfolio-preview/` subdirectory of a temporary preview directory. From that temporary parent directory, run `npx --yes serve . --listen 4173` and open `http://localhost:4173/portfolio-preview/`.

Run Chrome DevTools Lighthouse in mobile mode. The portfolio targets at least 90 for performance and 95 for accessibility. Record the actual scores from the production export. Verify both themes with a mouse, touch and keyboard. Confirm keyboard navigation, the ID card, toolkit, project disclosures, diagram buttons, copied email, and résumé download. Check the smallest supported viewport for horizontal scrolling. On desktop and mobile, confirm that scrolling away and back keeps the character in the final pose or idle loop without replaying the entrance. Check the static portrait with reduced motion enabled.

## Project structure

| Path | Purpose |
| --- | --- |
| `src/app/` | Page layout, metadata, and site styles |
| `src/components/` | Hero playback, pull cord, navigation, ID card, toolkit, work showcase, diagrams, and contact controls |
| `src/content/portfolio.ts` | Typed biography, skills, projects, contribution snapshots, timeline, and contact links |
| `src/content/media.ts` | Source media discovery and browser URL mapping |
| `public/character/` | Source media and transparent delivery assets |
| `public/resume.pdf` | The original PDF offered by the résumé download link |

## Update content

Edit `src/content/portfolio.ts` and rebuild. Project entries support repository, live-site, and write-up links. Architecture diagrams are optional. Each diagram connection references a node ID, and each illustrative diagram carries a visible label.

Pull request states are recorded as verified snapshots. Update `status` and `verifiedOn` after checking the original pull request. The website uses the saved data at build time and links to GitHub for the live state. Technology marks use pinned Devicon assets in their original colors with a local icon fallback when the asset is unavailable.

## Character assets

The hero overlays the character on the oversized name. Its transparent assets come from the existing footage. The video format changes with browser support. Both delivery formats use the same crop and frames.

| Files in `public/character/` | Role |
| --- | --- |
| `entrance.mp4`, `idle-loop.mp4`, `idle.mp4` | Original footage and eased ping-pong master |
| `entrance-optimized.mp4`, `idle-loop-optimized.mp4` | Source encodes used for background removal |
| `hero-entrance.webm`, `hero-idle.webm` | 512 × 720, 24 fps, silent VP9 with alpha |
| `hero-entrance-packed.mp4`, `hero-idle-packed.mp4` | WebKit and other compatibility encodes with a 384 × 540 image on the left and its synchronized grayscale opacity matte on the right |
| `hero-entrance-poster.webp`, `hero-idle-poster.webp` | Transparent first-frame posters. Reduced motion displays the idle pose |
| `portrait.jpg` | Developer ID photograph |

The entrance plays once at 1.25? and holds its final frame until idle starts. Both clips pause when the character is offscreen or the tab is hidden. If the browser blocks autoplay, the matching poster stays visible until a trusted click, tap or keypress lets playback resume.

To replace the footage, use the same framing across the entrance and idle clips. The current 1280 × 720 sources use a centered 512 × 720 crop. Generate a temporal person matte for each clip, keeping the original color of opaque foreground pixels. Encode the resulting RGBA frames either as VP9 with alpha or as the packed H.264 format above. Export a new transparent WebP from the first frame of each clip, then check the handoff and silhouette against both themes.

## Deploy to GitHub Pages

1. Include `package-lock.json` in the repository. If needed, run `npm install` locally to generate it. The workflow uses `npm ci` on Node.js 24.
2. In the repository settings, open **Pages** and select **GitHub Actions** as the source under **Build and deployment**.
3. Push the project files to `main`. The workflow builds and publishes the `out/` directory, including `public/character/` and `public/resume.pdf`.
4. Once the workflow succeeds, open the [portfolio on GitHub Pages](https://chanuth412-pixel.github.io/portfolio-preview/) and verify the entrance video, résumé download, and fonts.

Next.js applies `/portfolio-preview` to production framework assets. The same base path prefixes the local media URLs. Development uses the root path.
