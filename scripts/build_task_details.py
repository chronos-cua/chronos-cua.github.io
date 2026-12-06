#!/usr/bin/env python3
"""Build data/task_details.json: one public description per task on the site.

Draft fields are parsed from the task sources (instruction.md: the brief the agent
itself receives; task.toml: timeline and taxonomy metadata). Hand-polished text in
scripts/task_details_polish.json (per task, per field, {"en","zh"}) overrides the
drafts. Nothing is read from solution/ or tests/, and reference-score metadata,
seeds and solver notes in task.toml are ignored on purpose.

    python3 scripts/build_task_details.py /path/to/chronos-cua
"""
import json, re, sys, tomllib
from pathlib import Path

SITE = Path(__file__).resolve().parent.parent
POLISH = SITE / "scripts" / "task_details_polish.json"
OUT = SITE / "data" / "task_details.json"


def sections(md):
    out, cur = {}, None
    for line in md.splitlines():
        m = re.match(r"^## (.+)", line)
        if m:
            cur = m.group(1).strip(); out[cur] = []
        elif cur:
            out[cur].append(line)
    return {k: "\n".join(v).strip() for k, v in out.items()}


def plain(s):
    s = re.sub(r"`([^`]*)`", r"\1", s)
    s = re.sub(r"\*\*([^*]+)\*\*", r"\1", s)
    s = re.sub(r"\s+", " ", s)
    return s.strip()


def first_para(s):
    paras = [p for p in re.split(r"\n\s*\n", s) if p.strip() and not p.lstrip().startswith(("- ", "|"))]
    return plain(paras[0]) if paras else ""


def sentences(s, n):
    parts = re.split(r"(?<=[.!?])\s+(?=[A-Z])", s)
    return " ".join(parts[:n])


def glance(sec):
    g = plain(sec.get("At a glance", ""))
    goal = re.search(r"Goal:\s*(.*?)(?:\s*Scoring:|$)", g)
    score = re.search(r"Scoring:\s*(.*?)(?:\s*- See, act|\s*See, act|$)", g)
    return (goal.group(1).strip() if goal else ""), (score.group(1).strip() if score else "")


def controls(sec):
    rows = []
    for line in sec.get("Controls", "").splitlines():
        if line.startswith("|") and not re.match(r"^\|\s*-", line):
            cells = [c.strip() for c in line.strip("|").split("|")]
            if cells and cells[0] not in ("You", ""):
                rows.append(plain(cells[0]))
    return rows


def screen_note(sec):
    for line in sec.get("Task", "").split("\n- "):
        line = plain(line)
        if line.lower().startswith("the screen"):
            return line
    return ""


def fmt_s(s):
    s = int(s)
    return f"{s // 60} min" if s % 60 == 0 and s >= 60 else f"{s} s"


def main(src):
    tasks_json = json.loads((SITE / "data" / "tasks.json").read_text())["tasks"]
    polish = json.loads(POLISH.read_text()) if POLISH.exists() else {}
    polish_suites = polish.pop("_suites", {})
    out = {"tasks": {}, "suites": polish_suites}
    for tid, info in tasks_json.items():
        d = Path(src) / "tasks" / info["suite"] / tid
        md = (d / "instruction.md").read_text()
        meta = tomllib.loads((d / "task.toml").read_text()).get("metadata", {})
        tx = meta.get("taxonomy", {})
        sec = sections(md)
        title = re.sub(r"\s+—.*$", "", md.splitlines()[0].lstrip("# ")).strip()
        goal, score = glance(sec)
        task_p = first_para(sec.get("Task", ""))
        rounds = int(meta.get("rounds", 1) or 1)
        seats = int(meta.get("seats", 1) or 1)
        practice, exam, ready = meta.get("practice_s"), meta.get("exam_s"), meta.get("ready_max_s")
        setup = []
        if practice: setup.append(f"up to {fmt_s(practice)} of unscored practice")
        if exam: setup.append(f"{rounds} scored round{'s' if rounds > 1 else ''} of {fmt_s(exam)} each")
        if ready and rounds > 1: setup.append(f"up to {fmt_s(ready)} between rounds to review and fix code")
        timescale = meta.get("timescale", 1)
        draft = {
            "summary": goal,
            "overview": sentences(task_p, 4),
            "observe": screen_note(sec) or "Screenshots or short clips of the live screen through the cua interface.",
            "act": "; ".join(controls(sec)[:8]),
            "scoring": score,
            "setup": "; ".join(setup).capitalize() + "." if setup else "",
        }
        p = polish.get(tid, {})
        rec = {"id": tid, "name": p.get("name") or {"en": title}, "suite": info["suite"], "category": info["category"],
               "rounds": rounds, "seats": seats, "round_s": exam, "practice_s": practice, "timescale": timescale,
               "tags": {k: tx.get(k) for k in ("interface", "input", "time_pressure", "decision_window", "horizon", "opponent", "senses") if tx.get(k)}}
        for k, v in draft.items():
            rec[k] = p.get(k) or {"en": v}
        out["tasks"][tid] = rec
    OUT.write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n")
    bad = [t for t, r in out["tasks"].items() if not all(r[k].get("en") for k in ("overview", "act", "scoring", "observe"))]
    print(f"wrote {OUT.relative_to(SITE)}: {len(out['tasks'])} tasks; polished {sum(1 for t in out['tasks'] if t in polish)}; incomplete {bad}")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "../chronos-cua")
