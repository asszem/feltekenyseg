# Jealousy guide

Run `./run-local.sh` from the repository root, then open
<http://127.0.0.1:8000/>. The script requires Node.js and Python 3. It builds
the site into `dist/` and serves it on loopback. Run `node scripts/build.mjs`
after editing to refresh the output while the server is running.

## Edit the site content

Edit the Hungarian copy in [`content/`](content/). The
[content specification](docs/specification/feltekenyseg-weboldal-tartalmi-specifikacio.md)
provides editorial background.

| File or folder | What to edit |
|---|---|
| `content/*/page.json` | Page titles, introductions, cards, warnings, and embedded questions. Start with `content/about/page.json` for the **Rólam** page |
| `content/exercises/bodies/*.json` | Exercise instructions, examples, and sorting cards, one file per exercise |
| `content/exercises/exercises.json` | Exercise titles, durations, prompts, sample answers, and related links |
| `content/personal-guide/emotional-first-aid.json` | First-aid introduction, seven guided steps, and check-in labels |
| `content/reflection/questions.json` | Standalone self-knowledge question groups and sample answers |
| `content/resources/resources.json` | Resource titles, descriptions, and URLs |
| `content/understanding/understanding-recommendations.json` | One resource, support card, exercise, and relationship technique ID per understanding topic |
| `content/journey.json` | Header labels and guide chapter order |
| `content/shared-site-content.json` | Header and footer text, update date, metadata, buttons, status messages, and accessible labels |

Edit the JSON values. Keep the keys, existing IDs, question order, and tokens
such as `{answered}` and `{total}`. Pair each prompt with a sample answer in
the same position. Keep inline emphasis within its paragraph or list item
where possible. The HTML templates in `src/` place links and shared labels.

For each understanding topic, set one ID per recommendation category. The
build looks up the current titles and destinations and rejects missing or
unknown references.

Page and exercise-body values named `paragraph-N`, `item-N`, or
`introduction` support `**bold**`, `*italic*`, and JSON line breaks (`\n`).
The same formatting works in exercise previews, resource types and summaries,
and in the first-aid introduction, step paragraphs, and closing note. For
example, `"Első sor.\nEz **fontos**, ez pedig *hangsúlyos*."` displays on two
lines. Use `\n\n` for a blank line within the same block. HTML tags in content
are displayed as text.

Set `siteUrl` in `content/shared-site-content.json` to the public base URL, including its
trailing slash. The QR presentation page, page metadata, and export footers
use this value. Set `exportFooterTitle` in the same file to edit the title
shown above the URL in HTML downloads and printouts.

Run `node scripts/build.mjs` after saving your changes. The generated
homepage is `dist/index.html`, with each topic in its own subdirectory.

## Release

GitHub Pages publishes `dist/` through the manually triggered Pages workflow.
Select GitHub Actions as the Pages source before the first deployment.

With GitHub CLI installed and authenticated, run `./deploy.sh` to dispatch
the workflow for the current branch, or `./deploy.sh <branch>` to select
another branch. The workflow deploys the version already pushed to GitHub.
Follow the run in the repository's Actions tab.

Before each publication, recheck the resource links and the audience, hours,
and contact channels for the support providers against their official pages.
Update the displayed footer date in `content/shared-site-content.json`. The last source review was
December 10, 2026. All public HTTPS links returned HTTP 200 on that date.

## Guide flow and saved exercise answers

Run `node scripts/build.mjs` followed by `node tests/guide-build.test.mjs`
for the guide build regression checks.

`content/journey.json` sets the chapter order and labels for the menus,
homepage start link, and previous/next links. Set `showInMenu` to `false` to omit a chapter from the header menu while keeping it in the guide sequence. The build rejects duplicate or unknown
chapter IDs and empty labels. Keep existing section IDs stable for bookmarks.
Browsers with the Navigation API keep the header mounted during internal page
navigation. Each route also remains a standalone HTML page for direct links,
reloads, and browsers without the API.
The `exercises/` page includes the self-knowledge questions and shared
relationship practices. The previous `reflection/` and `together/` URLs
redirect to their sections on that page.

The header's Színtéma menu previews each palette on hover or keyboard focus.
Activate a choice to save it in this browser across chapters. Theme colors live
in `assets/css/variables.css` and theme names in `content/shared-site-content.json`.

Writing exercises can be saved once every writing field has an answer. Saved
exercise answers are stored in the browser and appear in the exercise tab of
Válaszaim.
