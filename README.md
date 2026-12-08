# ChronOS project site

Static project page for *ChronOS: Real-Time Computer Use at the Human Interface*.
Live at https://chronos-cua.github.io.
Plain HTML, CSS and JS with no build step, served as-is by GitHub Pages. The only external requests are the per-round videos on the task pages, once they are hosted (see `data/runs.json` below).

- Pages: `index.html` (home), `leaderboard/`, `suites/`, `suite/?s=<suite>`, `tasks/`, `task/?t=<task>`, `run/?r=<trial>`, `how/`, `404.html`.
  Each is a thin shell written by `python3 scripts/make_pages.py` (which also writes `sitemap.xml`, `robots.txt`, `llms.txt` and
  `llms-full.txt` from `data/`, and sets the `?v=` stamp with `--v`); `js/site.js` draws the page named by `body[data-page]`.
  Old `#/suite/…`, `#/task/…`, `#/run/…` links redirect to these pages.
- `css/site.css`, `js/site.js`: the look and the drawing of every page. `js/i18n.js` holds UI labels (the site is English-only; the Chinese strings are unused) and `U.links`, the Paper / Code / Data URLs (an empty URL hides its button).
- `data/*.json`: page content, leaderboard and findings. After editing, run `python3 scripts/make_inline.py`
  to refresh `data/inline.js` (used when the page is opened from disk).
- `data/suites.json`: the suites (order, EN/ZH names, membership, cover task) used by the task browser.
- `data/wall.json` + `assets/wall/`: the hero wall, an 8 x 6 grid with a different task on every tile (real software and games only), encoded as 4 block videos with posters;
  after `assets/tasks/` changes, run `python3 scripts/make_wall.py` (then `make_inline.py`).
- `data/runs.json`: every trial and round of every task (agent, trial, round, raw score), written by
  `python3 scripts/build_rounds.py --src <round table>` (see its docstring). The same script picks each task's featured round
  (the best raw round score over all agents' trials) and with `--clips` makes its 12 s clip in `assets/tasks/`.
  Then run `python3 scripts/clean_clips.py`: it crops the recorder's frame, status line and input box off new clips and posters
  (bands per task in `scripts/media_config.json` "clean"; cleaned clips are marked in `data/task_media.json`).
  Round videos are not in this repository: each is at `base + runs/<h>/<slug>/round<k>.mp4` (poster `.jpg`), with `base` the one
  value in `scripts/media_config.json` (default: the public HF dataset `chronos-cua/chronos-cua-runs`). `--stage DIR` lays the files out for
  upload; after uploading, `--check-hf` marks the hosted rounds and the task pages show their players.
- `assets/`: figures, video clips with posters, and self-hosted fonts (SIL Open Font License, see `assets/fonts/`).

Preview locally: `python3 -m http.server` in this folder, then open http://localhost:8000/.
