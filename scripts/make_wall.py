"""Make the cover clips in assets/wall/ for the cover task of every suite in data/suites.json.

Each cover is a 640x360, 12 s, silent H.264 copy of assets/tasks/<task>.mp4 plus a 640x360 poster, with all
metadata stripped. Clips that are no longer a cover are removed. Needs ffmpeg on PATH.
Run from anywhere:  python3 scripts/make_wall.py
"""
import json, os, subprocess

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
wall = os.path.join(root, "assets", "wall")
os.makedirs(wall, exist_ok=True)
covers = [s["cover"] for s in json.load(open(os.path.join(root, "data", "suites.json")))["suites"]]


def ff(*args):
    subprocess.run(["ffmpeg", "-v", "error", "-y", *args], check=True)


for tid in covers:
    src = os.path.join(root, "assets", "tasks", tid)
    mp4, jpg, tmp = (os.path.join(wall, tid + ext) for ext in (".mp4", ".jpg", ".tmp.mp4"))
    if not os.path.exists(mp4):
        ff("-i", src + ".mp4", "-map_metadata", "-1", "-map_chapters", "-1", "-vf", "scale=640:360:flags=lanczos,format=yuv420p",
           "-c:v", "libx264", "-preset", "slow", "-crf", "30", "-an", "-movflags", "+faststart", "-fflags", "+bitexact", tmp)
        ff("-i", tmp, "-map", "0", "-map_metadata", "-1", "-metadata:s:v", "encoder=", "-c", "copy",
           "-bsf:v", "filter_units=remove_types=6", "-movflags", "+faststart", "-fflags", "+bitexact", mp4)
        os.remove(tmp)
    if not os.path.exists(jpg):
        ff("-i", src + ".jpg", "-map_metadata", "-1", "-vf", "scale=640:360", "-q:v", "5", "-fflags", "+bitexact", "-flags", "+bitexact", jpg)
for f in os.listdir(wall):
    if os.path.splitext(f)[0] not in covers:
        os.remove(os.path.join(wall, f))
print(f"{len(covers)} covers in assets/wall")
