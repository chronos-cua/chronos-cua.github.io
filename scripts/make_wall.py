"""Make the hero wall: a flat 16 x 16 grid of task clips behind the title, written to assets/wall/ and data/wall.json.

Every featured task clip in assets/tasks/ (data/task_media.json) is cut to a 6 s, 240 x 135 tile. Tiles are packed in
blocks of 4 x 4, and each block is one silent 960 x 540 H.264 loop (wall/b<r><c>.mp4) plus a JPEG poster, so the page
plays 16 small videos instead of 256. The layout puts the big game suites (CS2, Dota 2, Minecraft, robots, ...) on the ring
around the title (the tiles right under it are dimmed by its scrim), never repeats a task within 3 tiles, keeps tasks of one family (all CS2 maps, all Atari
games, ...) apart, and spreads intrinsically dark clips. Dark clips get a gamma lift so the wall reads bright.
The clips in assets/tasks/ are the ones already cleared for the site (Steam names blurred by build_rounds.py).

Run from anywhere:  python3 scripts/make_wall.py [--jobs 8]   (needs ffmpeg; rerun after assets/tasks/ changes)
"""
import argparse, json, os, random, subprocess
from concurrent.futures import ThreadPoolExecutor

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
wall = os.path.join(root, "assets", "wall")
tasks_dir = os.path.join(root, "assets", "tasks")
COLS = ROWS = 16
B = 4                      # block = B x B tiles = one video
TW, TH = 240, 135          # tile size in the encoded video
START, DUR, FPS = 3.0, 6.0, 10
QUIET = (4, 11, 4, 11)     # rows r0..r1, cols c0..c1 under the title: dimmed by the scrim, labels hidden on the page

# middle of the wall, nearest the title first
FEATURED = ["cs2-5v5-dust2", "dota2-vs-bots", "minecraft-zombie-arena", "robot-foosball", "cs2-dm-mirage", "dota2-last-hit",
            "minecraft-build", "doom-deathmatch", "fighter-versus", "robot-drone-gates", "cs2-5v5-inferno", "dota2-stack-camps",
            "minecraft-lumberjack", "ddnet-hook-it", "kitchen-coop", "robot-goalkeeper", "cs2-dm-nuke", "air-traffic",
            "minecraft-techtree", "robot-humanoid-slalom", "atari-ms-pacman", "fighter-vs-cpu", "cs2-5v5-mirage", "platformer",
            "robot-dog-course", "minecraft-craft-rush", "doom-coop", "trading-terminal", "cctv-shift", "robot-table-soccer",
            "cs2-dm-dust2", "minecraft-coop-build", "doom-arena", "robot-libero-goals", "cs2-5v5-nuke", "atari-seaquest"]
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
    """Mean luma (0-255) of a clip, sampled at 1 fps on a small copy."""
    out = subprocess.run(["nice", "-n", "15", "ffmpeg", "-v", "info", "-i", os.path.join(tasks_dir, t + ".mp4"), "-vf",
                          "fps=1,scale=160:-2,signalstats,metadata=print:key=lavfi.signalstats.YAVG", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    v = [float(l.split("=")[1]) for l in out.splitlines() if "YAVG=" in l]
    return sum(v) / len(v) if v else 100.0


def layout(media, dark):
    """Row-major list of COLS*ROWS task ids."""
    rnd = random.Random(20261207)
    ids = [m["task"] for m in media]
    feat = [t for t in FEATURED if t in ids]
    rest = [t for t in ids if t not in feat]
    rnd.shuffle(rest)
    quota = {t: (3 if t in feat else 2) for t in ids}
    cy, cx = (ROWS - 1) / 2, (COLS - 1) / 2
    # the visible window is wider than tall, so distance is measured in tile-heights
    cells = sorted(((r, c) for r in range(ROWS) for c in range(COLS)), key=lambda p: ((p[0] - cy) * 1.0) ** 2 + ((p[1] - cx) * 0.62) ** 2)
    # the featured games go on the ring just outside the title, where they stay bright; the tiles under the title come last
    quiet = lambda p: QUIET[0] <= p[0] <= QUIET[1] and QUIET[2] <= p[1] <= QUIET[3]
    cells = [p for p in cells if not quiet(p)] + [p for p in cells if quiet(p)]
    grid = {}
    def ok(t, r, c, near):
        for (rr, cc), u in grid.items():
            d = max(abs(rr - r), abs(cc - c))
            if u == t and d < near:
                return False
            if d == 1 and family(u) == family(t) and near > 1:
                return False
            if t in dark and u in dark and abs(rr - r) + abs(cc - c) == 1 and near > 2:
                return False
        return True
    for i, (r, c) in enumerate(cells):
        inner = i < 56                    # the ring around the title
        pool = (feat + rest) if inner else sorted(feat + rest, key=lambda t: -quota[t] + rnd.random())
        pick = None
        for near in (5, 4, 3, 2, 1):
            pick = next((t for t in pool if quota[t] > 0 and ok(t, r, c, near)), None)
            if pick:
                break
        if pick is None:
            pick = next(t for t in pool if ok(t, r, c, 1))
        grid[(r, c)] = pick
        quota[pick] -= 1
        if inner and pick in feat:        # rotate so the middle mixes suites instead of draining the list in order
            feat.remove(pick); feat.append(pick)
    return [grid[(r, c)] for r in range(ROWS) for c in range(COLS)]


def tile_filter(i, t, m, dark):
    portrait = m["h"] > m["w"]
    g = "[%d:v]fps=%d,setpts=PTS-STARTPTS," % (i, FPS)
    if portrait:  # a phone screen: fit the height, fill the sides with a blurred copy
        g += "split[a%d][b%d];[a%d]scale=%d:%d:force_original_aspect_ratio=increase,crop=%d:%d,boxblur=8:2[bg%d];" \
             "[b%d]scale=-2:%d[fg%d];[bg%d][fg%d]overlay=(W-w)/2:0," % (i, i, i, TW, TH, TW, TH, i, i, TH, i, i, i)
    else:
        g += "scale=%d:%d:flags=lanczos," % (TW, TH)
    lum = dark.get(t)
    if lum is not None:  # lift shadows; stronger for the darkest clips
        g += "eq=gamma=%.2f:saturation=1.2:contrast=1.04," % (1.25 + max(0, 50 - lum) / 80)
    else:
        g += "eq=saturation=1.1,"
    return g + "format=yuv444p[t%d]" % i  # odd tile height: stack in 4:4:4, subsample once at the end


def block(br, bc, order, by, dark):
    ids = [order[(br * B + r) * COLS + bc * B + c] for r in range(B) for c in range(B)]
    name = "b%d%d" % (br, bc)
    mp4, jpg, tmp = (os.path.join(wall, name + e) for e in (".mp4", ".jpg", ".tmp.mp4"))
    ins = []
    for t in ids:
        ins += ["-ss", "%.2f" % START, "-t", "%.2f" % DUR, "-i", os.path.join(tasks_dir, t + ".mp4")]
    lay = "|".join("%d_%d" % (c * TW, r * TH) for r in range(B) for c in range(B))
    fg = ";".join(tile_filter(i, t, by[t], dark) for i, t in enumerate(ids))
    fg += ";" + "".join("[t%d]" % i for i in range(len(ids))) + "xstack=inputs=%d:layout=%s:fill=black,format=yuv420p[v]" % (len(ids), lay)
    ff(*ins, "-filter_complex", fg, "-map", "[v]", "-an", "-map_metadata", "-1", "-map_chapters", "-1",
       "-c:v", "libx264", "-preset", "slow", "-crf", "38", "-g", str(FPS * 3), "-pix_fmt", "yuv420p", "-movflags", "+faststart",
       "-fflags", "+bitexact", tmp)
    ff("-i", tmp, "-map", "0", "-map_metadata", "-1", "-metadata:s:v", "encoder=", "-c", "copy",
       "-bsf:v", "filter_units=remove_types=6", "-movflags", "+faststart", "-fflags", "+bitexact", mp4)
    ff("-ss", "1", "-i", tmp, "-frames:v", "1", "-update", "1", "-map_metadata", "-1", "-q:v", "8", "-fflags", "+bitexact", "-flags", "+bitexact", jpg)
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
        lum = dict(zip(by, ex.map(luma, by)))
    dark = {t: v for t, v in lum.items() if v < 60}
    order = layout(media, dark)
    for f in os.listdir(wall):
        os.remove(os.path.join(wall, f))
    with ThreadPoolExecutor(a.jobs) as ex:
        names = list(ex.map(lambda rc: block(rc[0], rc[1], order, by, dark), [(r, c) for r in range(ROWS // B) for c in range(COLS // B)]))
    out = {"_note": "Generated by scripts/make_wall.py. Hero wall: tiles are row-major task ids; block b<r><c> covers tiles "
                    "rows 4r..4r+3, cols 4c..4c+3.", "cols": COLS, "rows": ROWS, "block": B, "quiet": QUIET, "blocks": names, "tiles": order}
    json.dump(out, open(os.path.join(root, "data", "wall.json"), "w"), separators=(",", ":"))
    size = sum(os.path.getsize(os.path.join(wall, f)) for f in os.listdir(wall))
    print("%d tiles (%d tasks) in %d blocks, %.2f MB in assets/wall" % (len(order), len(set(order)), len(names), size / 1e6))


if __name__ == "__main__":
    main()
