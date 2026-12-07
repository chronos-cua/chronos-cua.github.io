"""Make the hero wall: a 12 x 9 grid of task clips behind the title, written to assets/wall/ and data/wall.json.

Every tile is a different task (owner, 12-07): the real games and simulators first (REAL, strongest first, around the
title), then the other tasks with clips in assets/tasks/ (less SKIP), each clip cut to 6 s of its brightest stretch and
to a 240 x 200 tile from the middle of the frame. Tiles are packed in blocks of 4 x 3; each block is one silent
960 x 600 H.264 loop (wall/b<r><c>.mp4) plus a JPEG poster, so the page plays 9 videos. The page sizes the tiles so the grid always
covers the hero (css/site.css .wall), hence no task shows twice on any screen. Tasks of one family (all CS2 maps, all
Atari games, the trading desks, ...) never share an edge, the strongest scenes sit outside the title area, and dark clips get a
gamma lift so the wall reads bright. The clips in assets/tasks/ are the ones already cleared for the site
(Steam names blurred by build_rounds.py, recorder marks cut by clean_clips.py).

Run from anywhere:  python3 scripts/make_wall.py [--jobs 8]   (needs ffmpeg; rerun after assets/tasks/ changes)
"""
import argparse, json, os, random, subprocess
from concurrent.futures import ThreadPoolExecutor

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
wall = os.path.join(root, "assets", "wall")
tasks_dir = os.path.join(root, "assets", "tasks")
COLS, ROWS = 12, 9         # 108 tiles, one task each; at 1440 x 900 exactly this grid fills the screen
BC, BR = 4, 3              # block = BC x BR tiles = one video
TW, TH = 240, 200          # tile size in the encoded video (6:5, cropped from the middle of the 16:9 clip)
DUR, FPS = 6.0, 10
SEGMENTS = [3.0, 0.5, 6.0, 1.75, 4.5, 5.25, 2.4]   # candidate clip starts (s); each tile plays the brightest one
QUIET = (3, 5, 3, 8)       # rows r0..r1, cols c0..c1 under the title (dimmed by its scrim): the weaker scenes go there

# Every tile a different task (owner, 12-07: dense small tiles; our own arcade games, apps and tests may fill it). The real
# games and simulators come first and take the cells around the title; the hand-made games and apps follow, and the
# cells under the title take the tail. Left off: tasks whose clip is mostly blank or plain text.
REAL = ["cs2-5v5-dust2", "dota2-vs-bots", "minecraft-zombie-arena", "robot-drone-gates", "doom-deathmatch", "dota2-last-hit",
        "minecraft-build", "cs2-5v5-inferno", "robot-goalkeeper", "atari-ms-pacman", "dota2-stack-camps", "ddnet-hook-it",
        "fighter-vs-cpu", "cs2-dm-nuke", "robot-humanoid-slalom", "minecraft-techtree", "atari-seaquest", "cs2-5v5-mirage",
        "robot-dog-course", "doom-coop", "trading-terminal", "atari-qbert", "minecraft-coop-build", "robot-libero-goals",
        "cs2-5v5-nuke", "atari-enduro", "atari-battle-zone", "kline-trader", "cs2-5v5", "atari-montezuma", "doom-arena",
        "atari-private-eye", "cctv-shift", "cs2-dm-inferno", "atari-frostbite", "options-desk", "minecraft-lumberjack",
        "atari-name-this-game", "cs2-dm-mirage", "iv-backprop", "atari-venture", "cs2-dm-dust2", "minecraft-craft-rush",
        "atari-breakout", "cs2-dm", "perp-desk", "minecraft-coop-build-bot", "market-watch", "robot-table-soccer",
        "fighter-versus", "fighter-combo-trial"]
SKIP = {"dino-run", "reaction-test", "trail-making-a", "trail-making-b", "hb-typing", "hb-aim", "onboarding-course",
        "symbol-digit", "doom-defend", "doom-coop-bot", "atari-asteroids"}
# clip starts picked by eye where the brightest stretch is a close-up or a damage flash (Doom arena: its first half has a
# "CRASHED" banner)
SEG_FIX = {"cs2-dm": 6.4, "cs2-5v5-nuke": 1.75, "cs2-dm-dust2": 6.0, "cs2-5v5-dust2": 0.5, "minecraft-lumberjack": 0.5, "doom-arena": 6.0}
DESKS = {"trading-terminal", "kline-trader", "options-desk", "perp-desk", "market-watch", "kline-spot", "margin-desk",
         "exec-vwap", "futures-cup", "prop-challenge", "trade-surveillance", "tender-offers", "live-betting", "bracket-desk"}


def family(t):
    return "desk" if t in DESKS else t.split("-")[0]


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
    """Row-major list of COLS*ROWS distinct task ids: the strongest tasks outside the title area, no two tasks of one
    family side by side (diagonally only when nothing else fits), and dark clips kept apart where possible."""
    have = [m["task"] for m in media]
    pick = ([t for t in REAL if t in have] + sorted(t for t in have if t not in REAL and t not in SKIP))[:COLS * ROWS]
    assert len(pick) == COLS * ROWS, "only %d eligible tasks with clips for %d tiles" % (len(pick), COLS * ROWS)
    quiet = lambda r, c: QUIET[0] <= r <= QUIET[1] and QUIET[2] <= c <= QUIET[3]
    cy, cx = (ROWS - 1) / 2, (COLS - 1) / 2   # strongest first, nearest the title
    near = sorted(((r, c) for r in range(ROWS) for c in range(COLS)), key=lambda p: (p[0] - cy) ** 2 + ((p[1] - cx) * 0.6) ** 2)
    cells = [p for p in near if not quiet(*p)] + [p for p in near if quiet(*p)]
    rnd = random.Random(20261207)
    for attempt in range(4000):
        grid, left, ok = {}, list(pick), True
        for r, c in cells:
            near = [grid[(rr, cc)] for rr in (r - 1, r, r + 1) for cc in (c - 1, c, c + 1) if (rr, cc) in grid]
            side = [grid[(rr, cc)] for rr, cc in ((r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1)) if (rr, cc) in grid]
            head = left[:6] if attempt else left[:1]   # mostly in strength order, with a little shuffle on retries
            cand = [t for t in rnd.sample(head, len(head)) + left[6:]
                    if all(family(u) != family(t) for u in side)]
            # diagonal neighbours of one family only when nothing else fits; then keep a family's tiles out of each
            # other's row and two-cell surroundings, so similar scenes (Dota maps, trading charts, Doom) spread out
            far = [u for (rr, cc), u in grid.items() if rr == r or (abs(rr - r) <= 2 and abs(cc - c) <= 2)]
            cand.sort(key=lambda t: (sum(family(u) == family(t) for u in near), t in dark and any(u in dark for u in side),
                                     sum(family(u) == family(t) for u in far)))
            if not cand:
                ok = False
                break
            grid[(r, c)] = cand[0]
            left.remove(cand[0])
        if ok:
            return spread([grid[(r, c)] for r in range(ROWS) for c in range(COLS)], dark, quiet, rnd)
    raise SystemExit("no layout keeps the families apart; relax the families")


def spread(order, dark, quiet, rnd):
    """Swap tiles while it lowers the cost: one family side by side 100, two dark clips side by side 20, diagonally 10, in one row or
    within two cells 1 each. Swaps keep each tile's side of the title area and its tier (real games stay near the title)."""
    pos = [(i // COLS, i % COLS) for i in range(len(order))]
    pairs = []
    for i in range(len(order)):
        for j in range(i + 1, len(order)):
            dr, dc = abs(pos[i][0] - pos[j][0]), abs(pos[i][1] - pos[j][1])
            if dr == 0 or (dr <= 2 and dc <= 2):
                pairs.append((i, j, dr, dc))
    def cost(o):
        k = 0
        for i, j, dr, dc in pairs:
            same = family(o[i]) == family(o[j])
            if dr + dc == 1 and same:
                k += 100
            elif dr + dc == 1 and o[i] in dark and o[j] in dark:
                k += 20
            elif same and dr == 1 and dc == 1:
                k += 10
            elif same:
                k += 1
        return k
    best = cost(order)
    for _ in range(4000):
        i, j = rnd.randrange(len(order)), rnd.randrange(len(order))
        if i == j or quiet(*pos[i]) != quiet(*pos[j]) or (order[i] in REAL) != (order[j] in REAL):
            continue
        order[i], order[j] = order[j], order[i]
        k = cost(order)
        if k <= best:
            best = k
        else:
            order[i], order[j] = order[j], order[i]
    return order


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
    for t in ids:   # each tile plays the brightest 6 s of its task's clip
        ins += ["-ss", "%.2f" % SEG[t][0], "-t", "%.2f" % DUR, "-i", os.path.join(tasks_dir, t + ".mp4")]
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
        cand = [t for t in by if t not in SKIP]
        lum = dict(zip(cand, ex.map(luma, cand)))
    global SEG
    SEG = {t: [SEG_FIX[t]] if t in SEG_FIX else segments(v) for t, v in lum.items()}
    lum = {t: sum(v) / len(v) for t, v in lum.items()}
    dark = {t: v for t, v in lum.items() if v < 60}
    order = layout(media, dark)
    for f in os.listdir(wall):
        os.remove(os.path.join(wall, f))
    with ThreadPoolExecutor(a.jobs) as ex:
        names = list(ex.map(lambda rc: block(rc[0], rc[1], order, by, dark), [(r, c) for r in range(ROWS // BR) for c in range(COLS // BC)]))
    out = {"_note": "Generated by scripts/make_wall.py. Hero wall: tiles are row-major task ids; block b<r><c> covers tiles "
                    "rows BR*r.., cols BC*c..; tiles are 6:5, one task each.", "cols": COLS, "rows": ROWS, "bc": BC, "br": BR, "quiet": QUIET, "aspect": [TW, TH], "blocks": names, "tiles": order}
    json.dump(out, open(os.path.join(root, "data", "wall.json"), "w"), separators=(",", ":"))
    size = sum(os.path.getsize(os.path.join(wall, f)) for f in os.listdir(wall))
    print("%d tiles (%d tasks) in %d blocks, %.2f MB in assets/wall" % (len(order), len(set(order)), len(names), size / 1e6))


if __name__ == "__main__":
    main()
