# Project instructions

Follow the global agentic development instructions. This file records conventions specific to this repository.

## Purpose

This site is a Hungarian-language guide to understanding and working with jealousy in relationships. It includes guidance for readers and their partners, exercises, reflection questions, and links to resources and support. Use the [Hungarian content specification](docs/specification/feltekenyseg-weboldal-tartalmi-specifikacio.md) for editorial context and the [README](README.md) for local setup and release procedures.

## Source and build

- `index.html` is the shared page template. Section and exercise HTML templates live in `src/sections/` and `src/exercise-bodies/`. Each page has a folder in `content/` with its template copy in `page.json` and related JSON alongside it. Site-wide JSON stays at the root of `content/`. Edit the JSON values for editorial changes. See the README for the file map.
- `scripts/build.mjs` uses Node.js built-ins to generate the homepage and one directory per topic in `dist/`. `scripts/render-content.mjs` renders the JSON records into HTML. Edit the sources and regenerate the ignored output.
- Numbered fragments build in filename order. Each starts with a uniquely identified `<section>`. The build uses the template basename without its numeric prefix to find the page folder and pairs each exercise body with JSON of the same basename. It checks that every template key has a string value. Topic routes derive from section IDs, and the build rewrites fragment links into relative links between pages. Preserve existing route and anchor IDs when editing content and check legacy homepage hash links if navigation changes.
- `content/journey.json` defines chapter order and labels. The build validates the chapter IDs against the content sources. Design tokens stay in the CSS that consumes them.
- `assets/css/` contains the reset, design tokens, and site styles. `assets/js/` contains native JavaScript modules for navigation and exercise interactions. The build copies assets to `dist/assets/`.

## Implementation and editorial conventions

- Use semantic HTML, modern vanilla CSS, and native browser features. Add vanilla JavaScript when HTML and CSS cannot provide the interaction. Introduce frameworks only when explicitly requested. Ask before adding an npm package, an external font, or a third-party CDN link.
- Check existing tokens and utility classes before adding styles. Define and reuse `:root` tokens in `assets/css/variables.css` for colors, spacing, type sizes, and radii. Use generous whitespace, clean typography, and subtle transitions.
- Build mobile-first for 320 px through 1440 px and wider, without horizontal scrolling. Maintain WCAG AA contrast, keyboard operability, and visible `:focus-visible` styles. Provide descriptive alt text for informative images and empty alt text for decorative images.
- Prefer optimized WebP or SVG images, lazy-load off-screen images, keep markup shallow, and avoid render-blocking scripts. Keep files at or below 500 lines. At that threshold, split into focused files while preserving behavior.
- Keep website copy in Hungarian and code identifiers, comments, and communication with the user in English. Match the language of the specification or section when editing documentation. Get permission before replacing existing copy or deleting existing assets.

## Local verification and publishing

- Run `node scripts/build.mjs` from the repository root. CI uses Node.js 24.
- Run `./run-local.sh` to build and serve `dist/` at `http://127.0.0.1:8000/`. The server requires Python 3. Rebuild after edits to refresh the running preview.
- After building, run `node tests/guide-build.test.mjs` to check the generated chapter flow and exercise answer controls. For rendered-site changes, build and check the affected pages for valid HTML, console errors, and correct layout at mobile and desktop widths. Exercise affected interactions and verify links when routes or anchors change. Apply the global lightweight verification rules for instruction-only changes.
- The manually dispatched GitHub Pages workflow builds and publishes `dist/`. `deploy.sh` dispatches that workflow for an already-pushed branch. Follow the README release procedure for checking resource links and support-provider details against official sources and recording the review date in the footer.
