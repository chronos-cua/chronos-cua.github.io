"""Make the hero wall: a flat 8 x 6 grid of task clips behind the title, written to assets/wall/ and data/wall.json.

A few large tiles, each a different task and only real software and games (PRIMARY, then SECONDARY): every clip in
assets/tasks/ (data/task_media.json) is cut to a 6 s, 280 x 210 tile cropped from the middle of the frame. Tiles are packed in
blocks of 4 x 6, and each block is one silent 1120 x 1260 H.264 loop (wall/b<r><c>.mp4) plus a JPEG poster, so the page
plays 2 videos instead of 48. The layout puts the strongest scenes (CS2, Dota 2, Minecraft, robots, ...) on the visible
ring around the title, keeps tasks of one family (all CS2 maps, all Atari games, ...) from touching, and spreads
intrinsically dark clips. Dark clips get a gamma lift so the wall reads bright.
The clips in assets/tasks/ are the ones already cleared for the site (Steam names blurred by build_rounds.py).

Run from anywhere:  python3 scripts/make_wall.py [--jobs 8]   (needs ffmpeg; rerun after assets/tasks/ changes)
"""
import argparse, json, os, random, subprocess
from concurrent.futures import ThreadPoolExecutor

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
wall = os.path.join(root, "assets", "wall")
tasks_dir = os.path.join(root, "assets", "tasks")
COLS, ROWS = 8, 6          # about 6 x 5 of them show on a 1440 x 900 screen, 2 x 5 on a phone
BC, BR = 4, 6              # block = BC x BR tiles = one video
TW, TH = 280, 210          # tile size in the encoded video (4:3, cropped from the middle of the 16:9 clip)
START, DUR, FPS = 3.0, 6.0, 12
QUIET = (2, 3, 2, 5)       # rows r0..r1, cols c0..c1 under the title (dimmed by its scrim)
EDGE = (0, ROWS - 1)       # rows off-screen on most desktops: the weaker scenes go there

# Only real software and games go on the wall (owner, 12-07): commercial and open-source games, real Atari ROMs, robot
# simulators, the Android emulator and the polished desk apps. The simple hand-made arcade clones, the cognitive-test
# boards and the form-like apps stay off it. Weight = how many tiles a task may take; repeats use different clip segments.
PRIMARY = ["cs2-5v5-dust2", "dota2-vs-bots", "minecraft-zombie-arena", "robot-foosball", "dota2-last-hit",
           "minecraft-build", "doom-deathmatch", "robot-drone-gates", "cs2-5v5-inferno", "dota2-stack-camps",
           "ddnet-hook-it", "atari-ms-pacman", "robot-goalkeeper", "cs2-dm-nuke", "minecraft-techtree",
           "robot-humanoid-slalom", "fighter-vs-cpu", "cs2-5v5-mirage", "robot-dog-course", "doom-coop",
           "atari-seaquest", "robot-table-soccer", "minecraft-coop-build", "doom-arena", "robot-libero-goals",
           "cs2-5v5-nuke", "atari-qbert", "atari-enduro", "atari-battle-zone", "fighter-combo-trial", "cs2-5v5",
           "atari-montezuma", "atari-private-eye", "atari-frostbite", "atari-name-this-game", "atari-venture",
           "doom-coop-bot", "cs2-dm-inferno", "atari-asteroids", "atari-breakout", "cs2-dm-mirage", "cs2-dm-dust2", "cs2-dm"]
SECONDARY = ["trading-terminal", "cctv-shift", "kline-trader", "options-desk", 
             "mobile-shop", "iv-backprop", "perp-desk", "market-watch",
             "mobile-flash-deals", "courier-app"]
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
    """Row-major list of COLS*ROWS task ids, each task at most once: the strongest real-game scenes on the visible ring
    around the title, then under the title, the other real software on the rows that are off-screen on most desktops."""
    have = {m["task"] for m in media}
    tasks = [t for t in PRIMARY + SECONDARY if t in have]
    assert len(tasks) >= ROWS * COLS, "not enough tasks for the wall"
    cy, cx = (ROWS - 1) / 2, (COLS - 1) / 2
    quiet = lambda p: QUIET[0] <= p[0] <= QUIET[1] and QUIET[2] <= p[1] <= QUIET[3]
    edge = lambda p: p[0] in EDGE
    near = sorted(((r, c) for r in range(ROWS) for c in range(COLS)), key=lambda p: (p[0] - cy) ** 2 + ((p[1] - cx) * 0.75) ** 2)
    cells = [p for p in near if not quiet(p) and not edge(p)] + [p for p in near if quiet(p)] + [p for p in near if edge(p)]
    grid, left = {}, list(tasks)
    def ok(t, r, c, strict):
        for (rr, cc), u in grid.items():
            d = abs(rr - r) + abs(cc - c)
            if d == 1 and family(u) == family(t):
                return False
            if strict and t in dark and u in dark and d == 1:
                return False
        return True
    for (r, c) in cells:
        pick = next((t for t in left if ok(t, r, c, True)), None) or next((t for t in left if ok(t, r, c, False)), None) or left[0]
        grid[(r, c)] = pick
        left.remove(pick)
    return [grid[(r, c)] for r in range(ROWS) for c in range(COLS)]


def tile_filter(i, t, m, dark):
    portrait = m["h"] > m["w"]
    g = "[%d:v]fps=%d,setpts=PTS-STARTPTS," % (i, FPS)
    if portrait:  # a phone screen: fit the height, fill the sides with a blurred copy
        g += "split[a%d][b%d];[a%d]scale=%d:%d:force_original_aspect_ratio=increase,crop=%d:%d,boxblur=8:2[bg%d];" \
             "[b%d]scale=-2:%d[fg%d];[bg%d][fg%d]overlay=(W-w)/2:0," % (i, i, i, TW, TH, TW, TH, i, i, TH, i, i, i)
    else:
        g += "scale=%d:%d:force_original_aspect_ratio=increase:flags=lanczos,crop=%d:%d," % (TW, TH, TW, TH)
    lum = dark.get(t)
    if lum is not None:  # lift shadows; stronger for the darkest clips
        g += "eq=gamma=%.2f:saturation=1.2:contrast=1.04," % (1.25 + max(0, 50 - lum) / 80)
    else:
        g += "eq=saturation=1.1,"
    return g + "format=yuv444p[t%d]" % i  # odd tile height: stack in 4:4:4, subsample once at the end


def block(br, bc, order, by, dark):
    cells = [(br * BR + r) * COLS + bc * BC + c for r in range(BR) for c in range(BC)]
    ids = [order[i] for i in cells]
    name = "b%d%d" % (br, bc)
    mp4, jpg, tmp = (os.path.join(wall, name + e) for e in (".mp4", ".jpg", ".tmp.mp4"))
    ins = []
    for i, t in zip(cells, ids):   # the k-th tile of a task (in row-major order) plays the k-th segment of its clip
        ins += ["-ss", "%.2f" % START, "-t", "%.2f" % DUR, "-i", os.path.join(tasks_dir, t + ".mp4")]
    lay = "|".join("%d_%d" % (c * TW, r * TH) for r in range(BR) for c in range(BC))
    fg = ";".join(tile_filter(i, t, by[t], dark) for i, t in enumerate(ids))
    fg += ";" + "".join("[t%d]" % i for i in range(len(ids))) + "xstack=inputs=%d:layout=%s:fill=black,format=yuv420p[v]" % (len(ids), lay)
    ff(*ins, "-filter_complex", fg, "-map", "[v]", "-an", "-map_metadata", "-1", "-map_chapters", "-1",
       "-c:v", "libx264", "-preset", "slow", "-crf", "36", "-g", str(FPS * 3), "-pix_fmt", "yuv420p", "-movflags", "+faststart",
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
