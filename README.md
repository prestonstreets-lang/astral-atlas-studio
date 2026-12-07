# Astral Atlas — Alter Ego Studio

An interactive studio for learning, design, and creative work, published as a plain
static site: no build step, no dependencies to install.

## Running it

Open `index.html` directly, or serve the folder:

```bash
python3 -m http.server 8000
```

Then visit <http://localhost:8000>.

## How it is laid out

- `index.html` — the studio home: the identity study, the "mission tunnel" work
  selector, and the "mission files" project archive with status filters and search.
- `studio.css`, `cases.css`, `transition.css` — styles.
- `studio.js`, `catalog.js`, `transition.js`, `visitor-store.js` — the studio
  behaviour, project catalog, transitions, and the visitor's browser-side store.
- `art/` — portraits used by the identity study.
- `assets/` — the display font.
- `apps/afterhours/` — an "afterhours" floor scene.
- `apps/learning/` — a learning section.
- `public-tools/apps/` — standalone pieces: `astral-type-lab`, `atlas-scroll-lab`,
  `design-kit` (brand CSS, fonts, icons, theme), `kinetic-scroll-concept`,
  `slash-cards`, `visual-mastery-skills`.
