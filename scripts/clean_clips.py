"""Crop the recorder's marks off the featured clips and posters in assets/tasks/.

The round recordings carry a thin green frame, the harness status line along the top ("EXAM 2/3 01:37 ... SCORE"),
a key/mouse input box in the top-right corner and, in a few tasks, harness text drawn into the game itself. This script
cuts a band off the top (landscape clips keep 16:9 by trimming both sides alike), crops inside the frame, fills the few
in-game text boxes from their surroundings (ffmpeg delogo) and re-encodes the clip and its poster in place.

Settings are in scripts/media_config.json "clean": "landscape" / "portrait" are the default bands (fractions of the
frame), "tasks" holds per-task overrides (keys are task ids or patterns such as "robot-*"): "y0" / "y1" (top / bottom of the kept band), "cx" (its horizontal centre)
and "fill" (boxes [x0, y0, x1, y1] as fractions of the original frame to paint over before cropping).
A cleaned clip is marked "clean": <version> in data/task_media.json and skipped next time; scripts/build_rounds.py
--clips writes fresh clips without the mark, so run this after it.

    python3 scripts/clean_clips.py [--only TASK ...] [--force]     (needs ffmpeg; one job at a time, nice 15)
"""
import argparse, fnmatch, json, os, subprocess

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = lambda *a: os.path.join(root, *a)
VERSION = 1


def ff(*args):
    subprocess.run(["nice", "-n", "15", "ffmpeg", "-v", "error", "-y", *args], check=True)


def even(v):
    return int(v) // 2 * 2


def graph(m, cfg):
    w, h = m["w"], m["h"]
    portrait = h > w
    o = dict(cfg["portrait" if portrait else "landscape"])
    for pat, v in cfg.get("tasks", {}).items():   # task ids or patterns such as "robot-*"
        if fnmatch.fnmatch(m["task"], pat):
            o.update(v)
    g = []
    for x0, y0, x1, y1 in o.get("fill", []):
        X0, Y0 = max(1, int(x0 * w)), max(1, int(y0 * h))
        X1, Y1 = min(w - 2, int(x1 * w)), min(h - 2, int(y1 * h))
        g.append("delogo=x=%d:y=%d:w=%d:h=%d" % (X0, Y0, X1 - X0, Y1 - Y0))
    y0, y1 = int(o["y0"] * h), int(o["y1"] * h)
    ch = even(y1 - y0)
    if portrait:
        b = int(o.get("x", 0.004) * w)
        cw, cx0 = even(w - 2 * b), b
        out = (cw, ch)
    else:  # keep 16:9: the kept width follows the kept height, centred on cx
        cw = even(ch * 16 / 9)
        cx0 = min(max(0, int(o.get("cx", 0.5) * w - cw / 2)), w - cw)
        out = (w, h)
    g.append("crop=%d:%d:%d:%d" % (cw, ch, cx0, y0))
    g.append("scale=%d:%d:flags=lanczos" % (even(out[0]), even(out[1])))
    return ",".join(g), (even(out[0]), even(out[1]))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--only", nargs="*")
    ap.add_argument("--force", action="store_true", help="clean again even if marked (only on fresh, uncropped clips!)")
    a = ap.parse_args()
    cfg = json.load(open(P("scripts", "media_config.json"), encoding="utf-8"))["clean"]
    mp = P("data", "task_media.json")
    media = json.load(open(mp, encoding="utf-8"))
    for m in media:
        if a.only and m["task"] not in a.only:
            continue
        if m.get("clean") == VERSION and not a.force:
            continue
        vf, (W, H) = graph(m, cfg)
        mp4, jpg = P("assets", m["mp4"]), P("assets", m["poster"])
        tmp = mp4[:-4] + ".tmp.mp4"
        ff("-i", mp4, "-vf", vf, "-an", "-map_metadata", "-1", "-threads", "4", "-c:v", "libx264", "-preset", "slow", "-crf", "26",
           "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-fflags", "+bitexact", "-flags:v", "+bitexact", tmp)
        ff("-i", jpg, "-vf", vf, "-q:v", "4", "-map_metadata", "-1", "-fflags", "+bitexact", "-flags", "+bitexact", jpg[:-4] + ".tmp.jpg")
        os.replace(tmp, mp4)
        os.replace(jpg[:-4] + ".tmp.jpg", jpg)
        m["w"], m["h"], m["clean"] = W, H, VERSION
        print("cleaned", m["task"], flush=True)
        with open(mp, "w", encoding="utf-8") as f:
            json.dump(media, f, ensure_ascii=False, indent=1)
            f.write("\n")


if __name__ == "__main__":
    main()
