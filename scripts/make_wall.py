"""Make the hero wall: a flat 16 x 12 grid of task clips behind the title, written to assets/wall/ and data/wall.json.

Only real software and games (PRIMARY, then SECONDARY; WEIGHT = tiles per task): every clip in assets/tasks/
(data/task_media.json) is cut to 6 s, 240 x 180 tiles cropped from the middle of the frame, a task's repeats taking
different segments of its clip. Tiles are packed in blocks of 4 x 6; each block is one silent 960 x 1080 H.264 loop
(wall/b<r><c>.mp4) plus a JPEG poster, so the page plays 8 videos instead of 192. The strongest scenes (CS2, Dota 2,
Minecraft, robots, ...) fill the visible ring around the title, a task never repeats within two tiles, tasks of one family
do not touch, and intrinsically dark clips are spread and get a gamma lift so the wall reads bright.
The clips in assets/tasks/ are the ones already cleared for the site (Steam names blurred by build_rounds.py).

Run from anywhere:  python3 scripts/make_wall.py [--jobs 8]   (needs ffmpeg; rerun after assets/tasks/ changes)
"""
import argparse, json, os, random, subprocess
from concurrent.futures import ThreadPoolExecutor

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
wall = os.path.join(root, "assets", "wall")
tasks_dir = os.path.join(root, "assets", "tasks")
COLS, ROWS = 16, 12        # about 13 x 11 of them show on a 1440 x 900 screen, 4 x 11 on a phone
BC, BR = 4, 6              # block = BC x BR tiles = one video
TW, TH = 240, 180          # tile size in the encoded video (4:3, cropped from the middle of the 16:9 clip)
DUR, FPS = 6.0, 10
SEGMENTS = [3.0, 0.5, 6.0, 1.75, 4.5, 5.25]   # clip start (s) of a task's 1st, 2nd, ... tile
QUIET = (4, 7, 4, 11)      # rows r0..r1, cols c0..c1 under the title (dimmed by its scrim)
EDGE = (0, ROWS - 1)       # rows off-screen on most desktops: the weaker scenes go there

# Only real software and games go on the wall (owner, 12-07): commercial and open-source games, real Atari ROMs, robot
# simulators, the Android emulator and the polished desk apps. The simple hand-made arcade clones, the cognitive-test
# boards and the form-like apps stay off it. Weight = how many tiles a task may take; repeats use different clip segments.
PRIMARY = ["cs2-5v5-dust2", "dota2-vs-bots", "minecraft-zombie-arena", "dota2-last-hit",
           "minecraft-build", "doom-deathmatch", "robot-drone-gates", "cs2-5v5-inferno", "dota2-stack-camps",
           "ddnet-hook-it", "atari-ms-pacman", "robot-goalkeeper", "cs2-dm-nuke", "minecraft-techtree",
           "robot-humanoid-slalom", "fighter-vs-cpu", "cs2-5v5-mirage", "robot-dog-course", "doom-coop",
           "atari-seaquest", "robot-table-soccer", "minecraft-coop-build", "robot-libero-goals",
           "cs2-5v5-nuke", "atari-qbert", "atari-enduro", "atari-battle-zone", "fighter-versus", "cs2-5v5",
           "atari-montezuma", "atari-private-eye", "atari-frostbite", "atari-name-this-game", "atari-venture",
           "doom-coop-bot", "cs2-dm-inferno", "atari-asteroids", "atari-breakout", "cs2-dm-mirage", "cs2-dm-dust2", "cs2-dm",
           "minecraft-lumberjack", "minecraft-craft-rush", "minecraft-coop-build-bot", "doom-defend"]
# tiles per task: the big 3D games and robots most, Atari a little less, the weaker scenes and desk apps least
WEIGHT = {t: (6 if t.startswith("dota2") else 6 if t.startswith("cs2") else 5 if t.startswith("minecraft") else 4 if t.split("-")[0] in ("cs2", "minecraft", "doom", "robot", "fighter", "ddnet")
              else 2) for t in PRIMARY}
for t in ["minecraft-lumberjack", "minecraft-craft-rush", "minecraft-coop-build-bot", "doom-defend"]:
    WEIGHT[t] = 1
SECONDARY = ["trading-terminal", "cctv-shift", "kline-trader", "options-desk", 
             "mobile-shop", "iv-backprop", "perp-desk", "market-watch",
             "mobile-flash-deals", "courier-app"]
WEIGHT.update({t: 2 for t in SECONDARY})
FAMILIES = ["cs2", "dota2", "minecraft", "robot", "doom", "fighter", "atari", "hb", "iv", "mock-interview", "kitchen-coop",
            "mobile", "phone", "captcha", "kline", "trail-making", "flash-deals"]


def family(t):
    for f in FAMILIES:
        if t == f or t.startswith(f + "-"):
            return f
    return t


def ff(*args):
    subprocess.run(["nice", "-n", "15", "ffmpeg", "-v", "error", "-y", *args], check=True)


def luma(t):
    """Per-second mean luma (0-255) of a clip, on a small copy."""
    out = subprocess.run(["nice", "-n", "15", "ffmpeg", "-v", "info", "-i", os.path.join(tasks_dir, t + ".mp4"), "-vf",
                          "fps=1,scale=160:-2,signalstats,metadata=print:key=lavfi.signalstats.YAVG", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    v = [float(l.split("=")[1]) for l in out.splitlines() if "YAVG=" in l]
    return v or [100.0]


def segments(lum):
    """SEGMENTS ordered brightest first, so a task's first tiles show its clearest stretch."""
    def mean(s0):
        w = lum[int(s0):int(s0 + DUR)] or lum
        return sum(w) / len(w)
    return sorted(SEGMENTS, key=lambda s0: -mean(s0))


def layout(media, dark):
    """Row-major list of COLS*ROWS task ids. The strongest scenes fill the visible ring around the title first, then the
    tiles under it, then the rows that are off-screen on most desktops; a task never repeats within two tiles, tasks of one
    family (all CS2 maps, all Atari games, ...) do not touch, and dark clips are spread."""
    rnd = random.Random(20261207)
    have = {m["task"] for m in media}
    order = [t for t in PRIMARY + SECONDARY if t in have]
    quota = {t: WEIGHT[t] for t in order}
    assert sum(quota.values()) >= ROWS * COLS, "not enough tiles in WEIGHT"
    cy, cx = (ROWS - 1) / 2, (COLS - 1) / 2
    quiet = lambda p: QUIET[0] <= p[0] <= QUIET[1] and QUIET[2] <= p[1] <= QUIET[3]
    edge = lambda p: p[0] in EDGE
    near = sorted(((r, c) for r in range(ROWS) for c in range(COLS)), key=lambda p: (p[0] - cy) ** 2 + ((p[1] - cx) * 0.7) ** 2)
    cells = [p for p in near if not quiet(p) and not edge(p)] + [p for p in near if quiet(p)] + [p for p in near if edge(p)]
    grid = {}
    def ok(t, r, c, level):
        for (rr, cc), u in grid.items():
            d = max(abs(rr - r), abs(cc - c))
            if u == t and d < 3:
                return False
            if level < 2 and d == 1 and abs(rr - r) + abs(cc - c) == 1 and family(u) == family(t):
                return False
            if level < 1 and t in dark and u in dark and abs(rr - r) + abs(cc - c) == 1:
                return False
        return True
    for i, (r, c) in enumerate(cells):
        # strongest first, but rotate so neighbouring cells draw on different tasks
        pool = sorted([t for t in order if quota[t] > 0], key=lambda t: (-quota[t] / WEIGHT[t], order.index(t) + rnd.random() * 12))
        pick = None
        for level in (0, 1, 2):
            pick = next((t for t in pool if ok(t, r, c, level)), None)
            if pick:
                break
        if pick is None:
            pick = next(t for t in sorted(order, key=lambda t: -quota[t]) if ok(t, r, c, 2))
        grid[(r, c)] = pick
        quota[pick] -= 1
    return [grid[(r, c)] for r in range(ROWS) for c in range(COLS)]


def tile_filter(i, t, m, dark):
    portrait = m["h"] > m["w"]
    g = "[%d:v]fps=%d,setpts=PTS-STARTPTS," % (i, FPS)   # the clips are already cleaned (scripts/clean_clips.py)
    if portrait:  # a phone screen: fit the height, fill the sides with a blurred copy
        g += "split[a%d][b%d];[a%d]scale=%d:%d:force_original_aspect_ratio=increase,crop=%d:%d,boxblur=8:2[bg%d];" \
             "[b%d]scale=-2:%d[fg%d];[bg%d][fg%d]overlay=(W-w)/2:0," % (i, i, i, TW, TH, TW, TH, i, i, TH, i, i, i)
    else:
        if t.startswith("robot-"):  # the robot screens keep their control panel on the right: show the scene (left 70%)
            g += "crop=iw*0.7:ih:0:0,"
        g += "scale=%d:%d:force_original_aspect_ratio=increase:flags=lanczos,crop=%d:%d," % (TW, TH, TW, TH)
    lum = dark.get(t)
    if lum is not None:  # lift shadows; stronger for the darkest clips
        g += "eq=gamma=%.2f:saturation=1.28:contrast=1.05," % (1.25 + max(0, 50 - lum) / 80)
    else:
        g += "eq=saturation=1.22:contrast=1.04:brightness=0.015,"
    return g + "format=yuv444p[t%d]" % i  # odd tile height: stack in 4:4:4, subsample once at the end


def block(br, bc, order, by, dark):
    cells = [(br * BR + r) * COLS + bc * BC + c for r in range(BR) for c in range(BC)]
    ids = [order[i] for i in cells]
    name = "b%d%d" % (br, bc)
    mp4, jpg, tmp = (os.path.join(wall, name + e) for e in (".mp4", ".jpg", ".tmp.mp4"))
    ins = []
    for i, t in zip(cells, ids):   # the k-th tile of a task (in row-major order) plays the k-th segment of its clip
        k = order[:i].count(t)   # the k-th tile of a task plays its k-th brightest segment
        ins += ["-ss", "%.2f" % SEG[t][k % len(SEGMENTS)], "-t", "%.2f" % DUR, "-i", os.path.join(tasks_dir, t + ".mp4")]
    lay = "|".join("%d_%d" % (c * TW, r * TH) for r in range(BR) for c in range(BC))
    fg = ";".join(tile_filter(i, t, by[t], dark) for i, t in enumerate(ids))
    fg += ";" + "".join("[t%d]" % i for i in range(len(ids))) + "xstack=inputs=%d:layout=%s:fill=black,format=yuv420p[v]" % (len(ids), lay)
    ff(*ins, "-filter_complex", fg, "-map", "[v]", "-an", "-map_metadata", "-1", "-map_chapters", "-1",
       "-c:v", "libx264", "-preset", "slow", "-crf", "38", "-g", str(FPS * 3), "-pix_fmt", "yuv420p", "-movflags", "+faststart",
       "-fflags", "+bitexact", tmp)
    ff("-i", tmp, "-map", "0", "-map_metadata", "-1", "-metadata:s:v", "encoder=", "-c", "copy",
       "-bsf:v", "filter_units=remove_types=6", "-movflags", "+faststart", "-fflags", "+bitexact", mp4)
    ff("-ss", "3", "-i", tmp, "-frames:v", "1", "-update", "1", "-map_metadata", "-1", "-q:v", "8", "-fflags", "+bitexact", "-flags", "+bitexact", jpg)
    os.remove(tmp)
    return name


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--jobs", type=int, default=8)
    a = ap.parse_args()
    os.makedirs(wall, exist_ok=True)
    media = [m for m in json.load(open(os.path.join(root, "data", "task_media.json")))
             if os.path.exists(os.path.join(tasks_dir, m["task"] + ".mp4"))]
    by = {m["task"]: m for m in media}
    with ThreadPoolExecutor(a.jobs) as ex:
        lum = dict(zip([t for t in by if t in PRIMARY + SECONDARY], ex.map(luma, [t for t in by if t in PRIMARY + SECONDARY])))
    global SEG
    SEG = {t: segments(v) for t, v in lum.items()}
    lum = {t: sum(v) / len(v) for t, v in lum.items()}
    dark = {t: v for t, v in lum.items() if v < 60}
    order = layout(media, dark)
    for f in os.listdir(wall):
        os.remove(os.path.join(wall, f))
    with ThreadPoolExecutor(a.jobs) as ex:
        names = list(ex.map(lambda rc: block(rc[0], rc[1], order, by, dark), [(r, c) for r in range(ROWS // BR) for c in range(COLS // BC)]))
    out = {"_note": "Generated by scripts/make_wall.py. Hero wall: tiles are row-major task ids; block b<r><c> covers tiles "
                    "rows BR*r.., cols BC*c..; tiles are 4:3.", "cols": COLS, "rows": ROWS, "bc": BC, "br": BR, "quiet": QUIET, "blocks": names, "tiles": order}
    json.dump(out, open(os.path.join(root, "data", "wall.json"), "w"), separators=(",", ":"))
    size = sum(os.path.getsize(os.path.join(wall, f)) for f in os.listdir(wall))
    print("%d tiles (%d tasks) in %d blocks, %.2f MB in assets/wall" % (len(order), len(set(order)), len(names), size / 1e6))


if __name__ == "__main__":
    main()
