"""Build data/runs.json (every trial and round of every task), pick each task's featured round, and make its clip.

    python3 scripts/build_rounds.py --src rounds_src.json [--clips] [--stage DIR] [--check-hf]

--src      the round table of the run (kept outside this repository): {"agents": [...], "trials": [{"task", "agent"
           (a key of data/tasks.json agents), "trial" (trial id), "seat" (null, or the seat of a cross match),
           "rel", "data" (the trial's data folder), "rounds": [{"k", "score", "video", "t0", "t1"}]}]}. A round with
           no "video" has no recording; a round with a null score was not reached.
--clips    (re)make assets/tasks/<task>.mp4 and .jpg from the featured round where it changed (needs ffmpeg).
           Tasks listed in media_config.json "hold" keep the clip they have, unless named in --unhold.
--stage    lay out the per-round videos for the HF dataset under DIR/runs/<h2>/<slug>/round<k>.{mp4,jpg}, plus
           DIR/runs/index.json. Videos are hard links to the round recordings (copies across file systems); posters
           are one frame from the middle of the round. Tasks listed in media_config.json "stage_hold" are left out.
--check-hf list the dataset named in scripts/media_config.json and mark the rounds whose video is there (no account
           needed for a public dataset). Without it, data/runs.json keeps the marks it had.

The featured round of a task is the best round over every agent's trials: the highest raw round score (each task's
own unit, higher is better), among rounds that were reached and have a recording; ties go to the agent with the
higher relative score on the task, then to the site's agent order, the earlier trial and the earlier round. Its clip
is a 12 s excerpt: the 12 s of the round with the most input events from the agent (the middle of the round when no
input log exists), cropped to the screen (the recorder's status strip below it is cut), 1280x720 at most.
A task in media_config.json "featured_pin" features the round named there instead ("slug/round", optionally
"@start" for the clip's start in seconds into the round video). No two tasks may feature the same
round and no two featured clips may be the same file (checked on every run). The CS2 rounds carry their map.
"""
import argparse, bisect, hashlib, json, os, shutil, subprocess, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = lambda *a: os.path.join(root, *a)
load = lambda p: json.load(open(p, encoding="utf-8"))
CLIP_S = 12
JOBS = 4


def save(p, obj, compact=False):
    with open(p, "w", encoding="utf-8") as f:
        f.write(json.dumps(obj, ensure_ascii=False, separators=(",", ":")) if compact else json.dumps(obj, ensure_ascii=False, indent=1) + "\n")


def slug_of(tr):
    return "%s--%s%s" % (tr["task"], tr["trial"][-7:], "" if tr.get("seat") is None else "-s%d" % tr["seat"])


def h2(slug):
    return hashlib.sha1(slug.encode()).hexdigest()[:2]


def held(task, hold):
    return any(task == h or (h.endswith("*") and task.startswith(h[:-1])) for h in hold)


def ff(*args):
    subprocess.run(["nice", "-n", "15", "ffmpeg", "-v", "error", "-y", "-threads", "2", *args], check=True)


def probe(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height:format=duration",
                          "-of", "json", path], check=True, capture_output=True, text=True).stdout
    j = json.loads(out)
    return j["streams"][0]["width"], j["streams"][0]["height"], float(j["format"].get("duration") or 0)


def busiest(data_dir, t0, t1, dur):
    """Start (s into the round video) of the CLIP_S window with the most agent input events."""
    p = os.path.join(data_dir, "input.jsonl")
    hi = max(0.0, min(dur, t1 - t0) - CLIP_S - 1)
    ts = []
    if os.path.exists(p):
        with open(p) as f:
            for line in f:
                try:
                    t = json.loads(line).get("t")
                except ValueError:
                    continue
                if t is not None and t0 <= t <= t1:
                    ts.append(t - t0)
    if not ts or hi <= 1:
        return round(hi / 2, 2)
    ts.sort()
    best, at = -1, 1.0
    for s in sorted({max(1.0, min(x, hi)) for x in ts}):
        n = bisect.bisect_left(ts, s + CLIP_S) - bisect.bisect_left(ts, s)
        if n > best: best, at = n, s
    return round(at, 2)


def screen_crop(w, h):
    """The recorder draws a 76 px status strip under the screen (1280x720 -> 1280x796, a 720x1600 phone -> 720x1676):
    keep the screen only."""
    sh = h - 76
    return "crop=%d:%d:0:0," % (w, sh) if sh in (w * 9 // 16, w * 20 // 9) else ""


def blur_graph(chain, boxes):
    """A filter graph: chain, then each box (x, y, w, h on the 1280x720 screen) boxblurred in place."""
    if not boxes: return ["-vf", chain]
    g, last = "[0:v]%s[b0]" % chain, "b0"
    for i, (x, y, w, h) in enumerate(boxes):
        g += ";[%s]split[m%d][s%d];[s%d]crop=%d:%d:%d:%d,boxblur=12:4[r%d];[m%d][r%d]overlay=%d:%d[b%d]" % (last, i, i, i, w, h, x, y, i, i, i, x, y, i + 1)
        last = "b%d" % (i + 1)
    return ["-filter_complex", g, "-map", "[%s]" % last]


def make_clip(task, rnd, data_dir, boxes=(), ss=None):
    src = rnd["video"]
    w, h, dur = probe(src)
    if ss is None:
        ss = busiest(data_dir, rnd["t0"], rnd["t1"], dur)
    crop = screen_crop(w, h)
    mp4, jpg, tmp = P("assets", "tasks", task + ".mp4"), P("assets", "tasks", task + ".jpg"), P("assets", "tasks", task + ".tmp.mp4")
    sc = "scale='if(gt(iw,ih),min(1280,iw),-2)':'if(gt(iw,ih),-2,min(1280,ih))'"
    vf = blur_graph(crop + sc + ":flags=lanczos,fps=16", boxes)
    ff("-ss", "%.2f" % ss, "-i", src, "-t", str(CLIP_S), *(["-map", "0:v:0"] if vf[0] == "-vf" else []), "-map_metadata", "-1", "-map_chapters", "-1", *vf, "-pix_fmt", "yuv420p",
       "-threads", "2", "-c:v", "libx264", "-preset", "slow", "-crf", "28", "-an", "-movflags", "+faststart", "-fflags", "+bitexact", tmp)
    ff("-i", tmp, "-map", "0", "-map_metadata", "-1", "-metadata:s:v", "encoder=", "-c", "copy", "-bsf:v", "filter_units=remove_types=6",
       "-movflags", "+faststart", "-fflags", "+bitexact", mp4)
    os.remove(tmp)
    ff("-ss", "%.2f" % (ss + CLIP_S / 2), "-i", src, "-frames:v", "1", "-map_metadata", "-1", *blur_graph(crop + sc, boxes),
       "-q:v", "4", "-fflags", "+bitexact", "-flags", "+bitexact", jpg)
    cw, ch, _ = probe(mp4)
    return {"w": cw, "h": ch, "start": ss}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--src", required=True)
    ap.add_argument("--clips", action="store_true")
    ap.add_argument("--force", action="store_true", help="with --clips: remake every clip")
    ap.add_argument("--only", help="with --clips: only these tasks (comma-separated)")
    ap.add_argument("--stage")
    ap.add_argument("--check-hf", action="store_true")
    ap.add_argument("--unhold", help="with --clips: remake these held tasks' clips anyway (comma-separated; blur boxes apply, "
                                     "check every frame for account names before publishing)")
    a = ap.parse_args()

    cfg = load(P("scripts", "media_config.json"))
    hold = cfg.get("hold", [])
    pins = cfg.get("featured_pin", {})   # task -> "slug/round": the featured round chosen by hand
    stage_hold = cfg.get("stage_hold", [])
    src = load(a.src)
    site = load(P("data", "tasks.json"))
    order = [x["key"] for x in site["agents"]]
    live = [t for s in load(P("data", "suites.json"))["suites"] for t in s["tasks"]]
    suite_of = {t: s["suite"] for s in load(P("data", "suites.json"))["suites"] for t in s["tasks"]}
    old = load(P("data", "runs.json")) if os.path.exists(P("data", "runs.json")) else {"tasks": {}}
    hosted = {}   # path under prefix -> version, from the previous build unless --check-hf
    for tid, t in old.get("tasks", {}).items():
        for tr in t.get("trials", []):
            for r in tr["rounds"]:
                if r.get("v"):
                    hosted["%s/%s/round%d.mp4" % (h2(tr["slug"]), tr["slug"], r["k"])] = r["v"]
    if a.check_hf:
        hosted = {}
        url = "https://huggingface.co/api/datasets/%s/tree/main/%s?recursive=true&expand=false" % (cfg["repo"], cfg["prefix"])
        while url:
            try:
                with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "chronos-site"}), timeout=60) as r:
                    rows = json.load(r)
                    link = r.headers.get("Link") or ""
            except Exception as e:   # no dataset yet, or not public: nothing is hosted
                print("HF listing unavailable (%s): no round is marked hosted" % e)
                break
            for x in rows:
                if x.get("type") == "file" and x["path"].endswith(".mp4"):
                    hosted[x["path"][len(cfg["prefix"]) + 1:]] = ((x.get("lfs") or {}).get("oid") or x.get("oid") or "")[:8]
            url = link.split(";")[0].strip("<> ") if 'rel="next"' in link else None

    by_task = {}
    for tr in src["trials"]:
        if tr["task"] in live and tr["agent"] in order:
            by_task.setdefault(tr["task"], []).append(tr)
    out = {"_note": "Generated by scripts/build_rounds.py. Every trial and round per task; a round's video is at base + "
                    "runs/<h2>/<slug>/round<k>.mp4 (poster .jpg) when it has v (its content version on the dataset). Do not edit by hand.",
           "base": cfg["base"], "prefix": cfg["prefix"], "tasks": {}}
    featured = {}
    for task in live:
        trs = sorted(by_task.get(task, []), key=lambda x: (order.index(x["agent"]), x["trial"], x.get("seat") or 0))
        n_of, rows, cands = {}, [], []
        for tr in trs:
            n_of[tr["agent"]] = n_of.get(tr["agent"], 0) + 1
            slug = slug_of(tr)
            rr = []
            for r in tr["rounds"]:
                e = {"k": r["k"], "score": r.get("score")}
                if r.get("map"): e["map"] = r["map"]   # the CS2 tasks: the round's map
                v = hosted.get("%s/%s/round%d.mp4" % (h2(slug), slug, r["k"]))
                if v is not None and r.get("video"): e["v"] = v or "1"
                rr.append(e)
                if r.get("score") is not None and r.get("video"):
                    cands.append(((-r["score"], -(tr.get("rel") or 0), order.index(tr["agent"]), n_of[tr["agent"]], r["k"]), tr, r, slug))
            row = {"slug": slug, "h": h2(slug), "agent": tr["agent"], "n": n_of[tr["agent"]], "rounds": rr}
            if tr.get("opp"): row["opp"] = tr["opp"]
            rows.append(row)
        if not rows: continue
        out["tasks"][task] = {"trials": rows}
        if cands:
            cands.sort(key=lambda c: c[0])
            pin = pins.get(task)
            pick = [c for c in cands if pin and "%s/%d" % (c[3], c[2]["k"]) == pin.split("@")[0]] or cands
            _, tr, r, slug = pick[0]
            featured[task] = (tr, r, slug)
            out["tasks"][task]["featured"] = {"slug": slug, "k": r["k"]}

    # no two task pages may feature the same round
    seen = {}
    for task, (tr, r, slug) in featured.items():
        key = (r.get("video"), r["k"])
        if key in seen:
            sys.exit("featured round shared by %s and %s (%s round %d): pin another in media_config.json featured_pin" % (seen[key], task, slug, r["k"]))
        seen[key] = task

    # featured clips: assets/tasks/<task>.{mp4,jpg}, described in data/task_media.json
    tm = {m["task"]: m for m in load(P("data", "task_media.json"))}
    todo = [t for t, (tr, r, slug) in featured.items()
            if a.force or not os.path.exists(P("assets", "tasks", t + ".mp4")) or (tm.get(t, {}).get("run"), tm.get(t, {}).get("round")) != (slug, r["k"])]
    if a.only: todo = [t for t in todo if t in a.only.split(",")]
    unhold = (a.unhold or "").split(",")
    kept = sorted(t for t in todo if held(t, hold) and t not in unhold)
    todo = [t for t in todo if not held(t, hold) or t in unhold]
    if kept:
        print("held (Steam account names on screen; their earlier clip stays until the featured round is blurred and checked): " + ", ".join(kept))
    if a.clips and todo:
        print("making %d clips" % len(todo))
        def one(t):
            tr, r, slug = featured[t]
            boxes = [b for pat, bs in cfg.get("blur", {}).items() if held(t, [pat]) for b in bs]
            pin = pins.get(t, "")
            info = make_clip(t, r, tr["data"], boxes, float(pin.split("@")[1]) if "@" in pin else None)
            return t, {"task": t, "suite": suite_of[t], "run": slug, "round": r["k"], "start": info["start"], "seconds": CLIP_S,
                       "w": info["w"], "h": info["h"], "mp4": "tasks/%s.mp4" % t, "poster": "tasks/%s.jpg" % t}
        with ThreadPoolExecutor(JOBS) as ex:
            for t, m in ex.map(one, todo):
                tm[t] = m
                print("  ", t, m["run"], "round", m["round"])
    elif todo:
        print("%d featured clips out of date (run with --clips): %s" % (len(todo), ", ".join(sorted(todo))))
    if a.clips:
        save(P("data", "task_media.json"), [m for t, m in tm.items() if t in live])
    save(P("data", "runs.json"), out, compact=True)
    # and no two featured clips may be the same file
    by_hash = {}
    for m in load(P("data", "task_media.json")):
        f = P("assets", m["mp4"])
        if os.path.exists(f):
            by_hash.setdefault(hashlib.sha1(open(f, "rb").read()).hexdigest(), []).append(m["task"])
    dup = [v for v in by_hash.values() if len(v) > 1]
    if dup:
        sys.exit("identical featured clips: %s" % dup)

    if a.stage:
        base = os.path.join(a.stage, cfg["prefix"])
        jobs, index = [], []
        for tr in src["trials"]:
            if tr["task"] not in out["tasks"] or tr["agent"] not in order or held(tr["task"], stage_hold): continue
            slug = slug_of(tr)
            d = os.path.join(base, h2(slug), slug)
            for r in tr["rounds"]:
                if not r.get("video"): continue
                os.makedirs(d, exist_ok=True)
                mp4, jpg = os.path.join(d, "round%d.mp4" % r["k"]), os.path.join(d, "round%d.jpg" % r["k"])
                if not os.path.exists(mp4):
                    try: os.link(r["video"], mp4)
                    except OSError: shutil.copyfile(r["video"], mp4)
                if not os.path.exists(jpg): jobs.append((r, jpg))
            index.append({"slug": slug, "task": tr["task"], "agent": tr["agent"],
                          "rounds": [{"k": r["k"], "score": r.get("score"), "video": "round%d.mp4" % r["k"] if r.get("video") else None} for r in tr["rounds"]]})
        def poster(job):
            r, jpg = job
            _, h, dur = probe(r["video"])
            w = probe(r["video"])[0]
            ff("-ss", "%.2f" % (dur / 2), "-i", r["video"], "-frames:v", "1", "-map_metadata", "-1",
               "-vf", screen_crop(w, h) + "scale=480:-2", "-q:v", "5", "-fflags", "+bitexact", "-flags", "+bitexact", jpg)
        with ThreadPoolExecutor(JOBS) as ex:
            list(ex.map(poster, jobs))
        save(os.path.join(base, "index.json"), {"v": 1, "runs": index}, compact=True)
        n = sum(len([r for r in x["rounds"] if r["video"]]) for x in index)
        size = sum(os.path.getsize(os.path.join(dp, f)) for dp, _, fs in os.walk(base) for f in fs)
        print("stage: %d trials, %d round videos, %.1f GB under %s (held: %s)" % (len(index), n, size / 1e9, base, ", ".join(stage_hold) or "none"))

    nf = len(featured); nt = len(out["tasks"])
    nh = sum(1 for t in out["tasks"].values() for tr in t["trials"] for r in tr["rounds"] if r.get("v"))
    print("%d tasks with trials, %d with a featured round; %d live tasks without one: %s; hosted round videos: %d"
          % (nt, nf, len([t for t in live if t not in featured]), ", ".join(t for t in live if t not in featured), nh))


if __name__ == "__main__":
    sys.exit(main())
