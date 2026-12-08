"""Write the site's HTML pages and its files for crawlers, all from one template and data/*.json.

Pages (each a thin shell; js/site.js draws it from body[data-page]):
  index.html, leaderboard/, suites/, suite/ (?s=<suite>), task/ (?t=<task>), run/ (?r=<trial>), how/, 404.html
  tasks/ is only a redirect for old links: to suite/?s=<suite> when the link names a suite, else to suites/ (tasks are reached through their suites).
Crawler files: sitemap.xml, robots.txt, llms.txt (a short guide to the site) and llms-full.txt (every suite and task).

Run from anywhere after changing data/ or the CSS/JS:  python3 scripts/make_pages.py [--v 20261207b]
--v sets the ?v= cache-busting stamp on the CSS and JS links (default: keep the one in index.html).
"""
import argparse, json, os, re

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = "https://chronos-cua.github.io/"
TITLE = "ChronOS: Real-Time Computer Use at the Human Interface"

PAGES = [  # (path, data-page, title, description)
    ("", "home", TITLE, "ChronOS gives coding agents only a person's screen, speakers, mouse and keyboard and measures how they program "
                        "their way through real-time tasks: games, trading desks, calls, monitoring shifts and robot teleoperation."),
    ("leaderboard/", "leaderboard", "Leaderboard · ChronOS", "How the coding agents rank on ChronOS: relative scores overall, by capability category and suite by suite."),
    ("suites/", "suites", "Suites · ChronOS", "Every ChronOS suite, one environment each, with its tasks."),
    ("suite/", "suite", "Suite · ChronOS", "A ChronOS suite: its tasks and how each agent scores on them."),
    ("task/", "task", "Task · ChronOS", "A ChronOS task: what the agent sees and controls, how it is scored, its best recorded round and every trial."),
    ("run/", "run", "Trial · ChronOS", "One agent's trial on a ChronOS task, round by round."),
    ("how/", "how", "How ChronOS works", "The ChronOS framework: a coding agent as System 2 picks its own System 1, on a desktop it reaches only through human interface devices."),
    ("404.html", "404", "Page not found · ChronOS", "This page does not exist."),
]

TEMPLATE = """<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:image" content="{site}assets/og.jpg">
<meta property="og:url" content="{site}{path}">
{canon}<meta name="theme-color" content="{theme}">
<link rel="icon" href="{p}assets/favicon.svg" type="image/svg+xml">
<link rel="preload" href="{p}assets/fonts/inter-tight-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="{p}assets/fonts/jetbrains-mono-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{p}css/site.css?v={v}">
</head>
<body data-page="{page}">
<a class="skip" href="#main">Skip to content</a>
<header id="nav">
  <a class="brand" href="{p}"><span class="pulse" aria-hidden="true"></span><span>Chron<span class="os">OS</span></span></a>
  <nav class="links" id="navlinks" aria-label="Pages"></nav>
</header>

<main id="main"><div class="boot" aria-busy="true"></div><noscript><p class="nojs">{desc} <a href="{p}llms-full.txt">Text version of the site.</a></p></noscript></main>
<footer id="footer"></footer>

<div id="lightbox" hidden role="dialog" aria-modal="true" aria-label="Viewer">
  <button class="lb-close" type="button" aria-label="Close">&times;</button>
  <div class="lb-body"></div>
</div>

<script src="{p}js/i18n.js?v={v}"></script>
<script src="{p}js/figs.js?v={v}"></script>
<script src="{p}js/site.js?v={v}"></script>
</body>
</html>
"""


# the retired flat task list: old /tasks/ links land on the suites (or on the suite they named)
REDIRECT = """<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Suites · ChronOS</title>
<meta name="robots" content="noindex">
<link rel="canonical" href="{site}suites/">
<script>(function () {{ var s = new URLSearchParams(location.search).get("s"); location.replace(s ? "../suite/?s=" + encodeURIComponent(s) : "../suites/"); }})();</script>
<noscript><meta http-equiv="refresh" content="0; url=../suites/"></noscript>
</head>
<body><p>Tasks are listed on their suites: <a href="../suites/">every suite</a>.</p></body>
</html>
"""


def J(name):
    return json.load(open(os.path.join(root, "data", name + ".json"), encoding="utf-8"))


def en(x):
    return (x or {}).get("en", "") if isinstance(x, dict) else (x or "")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--v")
    a = ap.parse_args()
    v = a.v
    if not v:
        m = re.search(r"\?v=([\w.-]+)", open(os.path.join(root, "index.html"), encoding="utf-8").read())
        v = m.group(1) if m else "1"
    for path, page, title, desc in PAGES:
        if path == "404.html":   # served for any missing address, at any depth: absolute links
            p, out, canon = "/", os.path.join(root, "404.html"), '<meta name="robots" content="noindex">\n'
        else:
            p = "../" * path.count("/")
            out = os.path.join(root, path, "index.html")
            canon = '<link rel="canonical" href="%s%s">\n' % (SITE, path)
        os.makedirs(os.path.dirname(out), exist_ok=True)
        html = TEMPLATE.format(title=title, desc=desc, site=SITE, path="" if path == "404.html" else path, canon=canon, p=p or "./", v=v, page=page,
                              theme="#0B0C10" if page == "home" else "#FFFFFF")  # home opens on the dark hero wall; the rest is white
        open(out, "w", encoding="utf-8").write(html)
    os.makedirs(os.path.join(root, "tasks"), exist_ok=True)
    open(os.path.join(root, "tasks", "index.html"), "w", encoding="utf-8").write(REDIRECT.format(site=SITE))

    suites, tasks, details, lb = J("suites")["suites"], J("tasks"), J("task_details")["tasks"], J("leaderboard")
    T = tasks["tasks"]
    live = [t for s in suites for t in s["tasks"] if t in T]
    scored = [t for t in live if T[t].get("tally") == "scored"]
    runs = J("runs")["tasks"]
    n_trials = sum(len(r["trials"]) for r in runs.values())
    n_rounds = sum(len(tr["rounds"]) for r in runs.values() for tr in r["trials"])
    agents = tasks["agents"]
    C = J("suites").get("counts", {})
    n_all, n_scored = C.get("task_directories", len(live)), C.get("scored", len(scored))

    # sitemap: the pages, then one address per suite and per task
    urls = [""] + [p for p, *_ in PAGES if p.endswith("/") and p not in ("suite/", "task/", "run/")]
    urls += ["suite/?s=%s" % s["suite"] for s in suites] + ["task/?t=%s" % t for t in live]
    with open(os.path.join(root, "sitemap.xml"), "w", encoding="utf-8") as f:
        f.write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n')
        for u in urls:
            f.write("  <url><loc>%s%s</loc></url>\n" % (SITE, u.replace("&", "&amp;")))
        f.write("</urlset>\n")
    with open(os.path.join(root, "robots.txt"), "w", encoding="utf-8") as f:
        f.write("# ChronOS project site: everything here is public and may be crawled, indexed and quoted.\n"
                "User-agent: *\nAllow: /\n\nSitemap: %ssitemap.xml\n" % SITE)

    board = "\n".join("%d. %s (%s): %.2f [95%% interval %.2f to %.2f]" % (r["rank"], r["agent"], r["harness"], r["score"], r["lo"], r["hi"]) for r in lb["rows"])
    head = (
        "# ChronOS\n\n"
        "> %s. A benchmark for coding agents that may use a computer only the way a person does: they see its screen, hear "
        "its speakers and act through mouse and keyboard (touch and voice where a task has them), on tasks that keep running in "
        "real time. The agent decides how to play: directly, through programs it writes, or through models it trains.\n\n"
        "## In numbers\n\n"
        "- %d scored tasks in %d suites (%d tasks in the task set, counting interface checks and not-counted tasks), %d capability categories; %d tasks have recorded trials.\n"
        "- %d coding agents (model + harness), %s trials, %s recorded rounds.\n"
        "- The leaderboard ranks agents by relative score over the %d tasks in the current leaderboard: an agent's expected share of wins against the others.\n\n"
        "## Leaderboard\n\n%s\n\n"
        "## Pages\n\n"
        "- Home: %s\n- Leaderboard (overall, by category, suite by suite, figures, findings): %sleaderboard/\n"
        "- Suites (one environment each): %ssuites/ ; one suite: %ssuite/?s=<suite id>\n"
        "- One task (description, scoring, best round, every trial): %stask/?t=<task id>\n"
        "- One trial, round by round: %srun/?r=<trial id>\n- How it works (framework, method, citation): %show/\n"
        "- Every suite and task in text: %sllms-full.txt\n"
    ) % (TITLE, n_scored, len(suites), n_all, len(lb.get("categories", {})), len(live), len(agents), "{:,}".format(n_trials), "{:,}".format(n_rounds),
         lb.get("tasks_summed", len(scored)), board, SITE, SITE, SITE, SITE, SITE, SITE, SITE, SITE)
    open(os.path.join(root, "llms.txt"), "w", encoding="utf-8").write(head)
    full = [head, "\n## Suites and tasks\n"]
    for s in suites:
        ids = [t for t in s["tasks"] if t in T]
        ups = s.get("upcoming", [])
        full.append("\n### %s (%d tasks) - %ssuite/?s=%s\n" % (en(s["name"]), len(ids) + len(ups), SITE, s["suite"]))
        if en(s.get("desc")):
            full.append("\n%s\n" % en(s["desc"]))
        full.append("\n")
        for t in ids:
            d = details.get(t, {})
            tl = T[t].get("tally", "scored")
            full.append("- %s (%s%s): %s %stask/?t=%s\n" % (en(d.get("name")) or t, t, "" if tl == "scored" else ", " + tl.replace("-", " "),
                                                             en(d.get("summary")), SITE, t))
        for u in ups:
            tl = u.get("tally", "scored")
            full.append("- %s (%s, new task%s)\n" % (en(u.get("name")) or u.get("id"), u.get("id"), "" if tl == "scored" else ", " + tl.replace("-", " ")))
    open(os.path.join(root, "llms-full.txt"), "w", encoding="utf-8").write("".join(full))
    print("pages: %d, sitemap urls: %d, v=%s" % (len(PAGES), len(urls), v))


if __name__ == "__main__":
    main()
