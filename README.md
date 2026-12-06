# ChronOS project site

Static project page for *ChronOS: Real-Time Programming Through Human Interface Devices*.
Live at https://chronos-cua.github.io.
Plain HTML, CSS and JS with no build step and no external requests; served as-is by GitHub Pages.

- `index.html`, `css/site.css`, `js/site.js`: the page. `js/i18n.js` holds UI labels (English / Chinese) and `U.links`, the Paper / Code / Data URLs (an empty URL hides its button).
- `data/*.json`: page content, leaderboard and findings. After editing, run `python3 scripts/make_inline.py`
  to refresh `data/inline.js` (used when the page is opened from disk).
- `data/suites.json`: the suites (order, EN/ZH names, membership, cover task, large tiles) used by the cover and the task browser;
  after changing a cover, run `python3 scripts/make_wall.py` to refresh `assets/wall/`.
- `assets/`: figures, video clips with posters, and self-hosted fonts (SIL Open Font License, see `assets/fonts/`).

Preview locally: `python3 -m http.server` in this folder, then open http://localhost:8000/.
