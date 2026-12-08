/* UI labels and short display strings. Page content comes from data/*.json;
   this file holds interface text and presentation-length copy only. */
window.LDB_UI = {
  t: {
    nav_overview: { en: "Overview" },
    nav_tasks: { en: "Suites" },
    nav_method: { en: "Method" },
    nav_results: { en: "Leaderboard" },
    nav_findings: { en: "Findings" },
    nav_all: { en: "All suites" },
    idle_note: { en: "Recording omitted: this run is an idle baseline and shows a mostly black screen." },
    lb_overall: { en: "Overall" },
    lb_cat_note: { en: "Ranked by this category's relative score, with its 95% interval." },
    nav_cite: { en: "Cite" },
    paper: { en: "Paper" },
    code: { en: "Code" },
    data: { en: "Data" },
    stat_tasks: { en: "scored tasks" },
    stat_suites: { en: "suites" },
    stat_agents: { en: "coding agents" },
    eb_overview: { en: "Overview" },
    h_overview: { en: "The agent thinks slowly, then builds its own fast hands." },
    eb_tasks: { en: "Tasks" },
    h_tasks: { en: "Suites and their tasks" },
    sub_tasks: { en: "Each suite is one environment. Every task shows its best recorded round; open a task for its description and all of its rounds." },
    tasks_unit: { en: "tasks" },
    eb_method: { en: "Method" },
    eb_results: { en: "Leaderboard" },
    h_results: { en: "How the agents rank" },
    lb_note: { en: "Relative score = expected win rate against the other agents, over the {n} tasks in the current leaderboard, out of {s} scored tasks with recorded trials." },
    lb_rank: { en: "#" },
    lb_agent: { en: "Agent" },
    lb_harness: { en: "Harness" },
    lb_score: { en: "Relative score" },
    lb_rounds: { en: "Round 1 → last" },
    lb_sort: { en: "Click a column to sort." },
    eb_figs: { en: "Results" },
    eb_findings: { en: "Findings" },
    h_findings: { en: "What the numbers say" },
    
    findings_note: { en: "From the current leaderboard, plus controlled comparisons: a slowed-down world, GUI-only actions and an idle seat on the trading tasks." },
    eb_cite: { en: "Cite" },
    copy: { en: "Copy" },
    copied: { en: "Copied" },
    close: { en: "Close" },
    footer: { en: "ChronOS: real-time computer use at the human interface." },
    top: { en: "Back to top" }
  },
  method: [
    { fig: "framework", h: { en: "One desktop, one workspace, one wire between them" } },
    { fig: "paradigm", h: { en: "Model as policy vs. coding agent" } }
  ],
  fig_tabs: [
    { fig: "overall", label: { en: "Overall" } },
    { fig: "capability", label: { en: "By capability" } },
    { fig: "rounds", label: { en: "Across rounds" } },
    { fig: "harness", label: { en: "Harness ablation" } }
  ],
  fig_cap: {
    teaser: { en: "A coding agent acts as System 2 and chooses its own System 1: direct input, a program it writes, or a policy it trains." },
    framework: { en: "Tasks run in real time on a shared desktop; the agent observes the screen and audio and acts through mouse, keyboard and voice." },
    paradigm: { en: "One action per model call, versus a workspace where the agent writes and runs its own controllers." },
    leaderboard: { en: "Overall relative score with 95% intervals, over the {board} tasks in the current leaderboard." },
    capability_breakdown: { en: "Scores grouped by the task taxonomy." },
    round_boards: { en: "First, middle and last round: who gains over a task." },
    human_reference: { en: "Agent scores against published human references." },
    harness_ablation: { en: "Same model, same tasks: Claude Code vs. a GUI-only harness." }
  },
  cat_short: {
    reflex2d: { en: "2D Action Control" }, game3d: { en: "3D Aiming & Navigation" },
    planning: { en: "Planning & Strategy" }, multiagent: { en: "Multi-Agent Cooperation & Competition" },
    money: { en: "High-Frequency Trading & Decision Making" }, conversation: { en: "Conversational Interaction" },
    work: { en: "On-Call Work & Monitoring" }, tests: { en: "Cognitive Tests & CAPTCHAs" },
    robot: { en: "Robot Teleoperation" }
  },
  /* short column heads for the leaderboard table (the full name is its tooltip) */
  cat_col: { reflex2d: "2D Action", game3d: "3D Aiming", planning: "Planning", work: "On-Call", conversation: "Conversation",
    money: "Trading", multiagent: "Multi-Agent", tests: "Tests & CAPTCHAs", robot: "Robot" },
  cat_order: ["reflex2d", "game3d", "planning", "work", "conversation", "money", "multiagent", "tests", "robot"],
  media_exclude: [],
  hint_map: { reflex: "reflex2d", market: "money", desk: "work", ops: "work", mobile: "work", live: "conversation",
    "Live coding": "work", "Live conversation": "conversation", Trading: "money", Mobile: "work", "Desk / office": "work",
    Atari: "reflex2d", Arcade: "reflex2d", DDNet: "reflex2d", Fighting: "multiagent", Doom: "game3d", Minecraft: "game3d",
    CAPTCHA: "tests", "Cognitive test": "tests" },

  /* labels for the natively drawn figures (js/figs.js) */
  fig: {
    s2: { en: "System 2" }, s2_name: { en: "coding agent" }, s2_sub: { en: "harness + model" },
    chooses: { en: "chooses, revises" },
    s1: { en: "System 1" }, s1_mix: { en: "one or a mix" },
    s1_direct: { en: "plays directly" }, s1_prog: { en: "runs programs it writes" }, s1_model: { en: "trains or downloads other models" },
    own: { en: "own computer: {cpus} CPU cores, {mem} GiB, no GPU, internet" },
    tz_tasks: { en: "Tasks · {n} scored, {s} suites" }, tz_lb: { en: "Leaderboard" },
    frames: { en: "frames, sound" }, inputs: { en: "input events" },
    rel_over: { en: "relative score over the {n} tasks in the current leaderboard" },
    rel: { en: "Relative score" },
    strip: {
      reflex2d: { en: "2D Action Control" }, game3d: { en: "3D Aiming & Navigation" },
      planning: { en: "Planning & Strategy" }, multiagent: { en: "Multi-Agent Cooperation & Competition" },
      money: { en: "High-Frequency Trading & Decision Making" }, conversation: { en: "Conversational Interaction" },
      work: { en: "On-Call Work & Monitoring" }, tests: { en: "Cognitive Tests & CAPTCHAs" },
      robot: { en: "Robot Teleoperation" }
    },
    games: { cs2: { en: "Counter-Strike 2" }, dota2: { en: "Dota 2" }, minecraft: { en: "Minecraft" } },
    overall: { en: "Overall" }, tasks_n: { en: "{n} tasks" },
    first: { en: "First" }, middle: { en: "Middle" }, last: { en: "Last" },
    legend_hint: { en: "Click an agent to show or hide it." },
    axes: { capability: { en: "Primary capability" }, time_pressure: { en: "Time pressure" }, horizon: { en: "Horizon" } },
    groups: {
      motor: { en: "motor" }, planning: { en: "planning" }, economic: { en: "economic" },
      communication: { en: "communication" }, perception: { en: "perception" }, "knowledge-work": { en: "knowledge work" },
      "multi-agent": { en: "multi-agent" }, learning: { en: "learning" }, vigilance: { en: "vigilance" },
      hard: { en: "hard" }, soft: { en: "soft" }, "self-paced": { en: "self-paced" },
      seconds: { en: "seconds" }, minutes: { en: "minutes" }, session: { en: "session" }
    },
    hr_nocode: { en: "No short program beats the reference" },
    hr_code: { en: "A program can beat the reference" },
    hr_axis: { en: "Exam score ÷ published human reference (log scale)" },
    hr_ref: { en: "human reference" },
    hr_sum: { en: "{a} of {p} agent results reach the reference" },
    ha_cc: { en: "Claude Code" }, ha_gui: { en: "GUI-only harness" },
    ha_axis: { en: "Mean round score, share of the better harness" },
    ha_fast: { en: "fast arcade games" }, ha_slow: { en: "waits for the agent" },
    ha_tasks: { tetris: { en: "Tetris" }, snake: { en: "Snake" }, "mine-sweep": { en: "Minesweeper" },
      "standup-meeting": { en: "Standup meeting" }, "trading-terminal": { en: "Trading terminal" }, 
      "cctv-shift": { en: "CCTV shift" }, "trail-making-a": { en: "Trail making A" } },
    /* framework diagram */
    fw_endpoints: { en: "model endpoints" }, fw_endpoints_s: { en: "hosted APIs or self-served" },
    fw_internet: { en: "internet" }, fw_internet_s: { en: "packages, models, data" },
    fw_container: { en: "agent's container" }, fw_s2: { en: "System 2: harness + model" },
    fw_s1: { en: "System 1: direct play, programs, models" },
    fw_persist: { en: "files and programs persist across the rounds of a task" },
    fw_res: { en: "{cpus} CPU cores, {mem} GiB memory, {disk} GiB disk, no GPU" },
    fw_iface: { en: "desktop interface" },
    fw_keys: { en: "keys, mouse, touch, voice" }, fw_keys_s: { en: "the input path of a physical mouse and keyboard" },
    fw_frames: { en: "{w}×{h} frames, sound" }, fw_meta: { en: "instruction, round scores" },
    fw_desk: { en: "task's desktop" }, fw_desk_alt: { en: "A task running on its own desktop" }, fw_desk_1: { en: "app or game with its own phases and score" },
    fw_desk_2: { en: "shares nothing else with the agent's container" },
    /* paradigm diagram */
    pd_a: { en: "Model as policy" }, pd_a_s: { en: "one action per model call" },
    pd_b: { en: "Coding agent as System 2" }, pd_b_s: { en: "this benchmark" },
    pd_model: { en: "Model" }, pd_actions: { en: "Actions" }, pd_task: { en: "Task" },
    pd_call: { en: "model call" },
    pd_paused: { en: "model and task take turns" },
    pd_plan: { en: "plan" }, pd_write: { en: "write bot" }, pd_watch: { en: "watch" }, pd_revise: { en: "revise bot" },
    pd_direct: { en: "direct play" },
    pd_wall: { en: "programs act between model calls" }
  },
  /* agent colours, set for the white page body: each mark is at least 3:1 against white */
  agent_colors: {
    "codex-gpt6_2_sol-max": "#1D5FD6", "codex-gpt6_1_sol-max": "#1C8FBF", "codex-gpt6_luna-max": "#5B74A8",
    "claude_code-opus_5_5-max": "#D64572", "claude_code-sonnet_5_5-max": "#C9668B",
    "claude_code-glm_5_3_flash-max": "#1F8A5C", "claude_code-deepseek_v4_1_flash-max": "#A86B24",
    "claude_code-qwen3_8_flash_next-max": "#A88300", "claude_code-muse_spark_1_3-max": "#7350C9"
  },
  bibtex: "@article{chronos2026,\n  title   = {ChronOS: Real-Time Computer Use at the Human Interface},\n  author  = {Anonymous},\n  journal = {arXiv preprint},\n  year    = {2026}\n}"
};

/* suites (#/suites, #/suite/<id>), task pages (#/task/<id>) and trial pages (#/run/<slug>) */
(function (U) {
  var T = {
    tp_eb: { en: "Suites" },
    tp_h: { en: "Every suite" },
    tp_sub: { en: "{n} scored tasks in {s} suites. A suite is the environment its tasks run in; open one for its tasks." },
    su_eb: { en: "Suite" },
    su_prev: { en: "Previous suite" },
    su_next: { en: "Next suite" },
    rn_h: { en: "Every trial, every round" },
    rn_sub: { en: "Each agent's trials on this task, with every round and its raw score in the task's own units." },
    rn_sort: { en: "Order" },
    rn_by_agent: { en: "By agent" },
    rn_by_score: { en: "By score" },
    rn_trial: { en: "Trial {n}" },
    rn_round: { en: "Round {k}" }, td_featured: { en: "Map: {m}" },
    rn_vs: { en: "vs {a}" },
    rn_idle: { en: "idle baseline" },
    rn_random: { en: "random baseline" },
    rn_play: { en: "Play round" },
    rn_count: { en: "{t} trials · {r} rounds" },
    rn_count1: { en: "1 trial · {r} rounds" },
    rn_prev: { en: "Previous trial" },
    rn_next: { en: "Next trial" },
    rn_back: { en: "Every trial of this task" },
    rn_notfound: { en: "No such trial." },
    tp_tasks_n: { en: "{n} tasks" },
    tp_task_1: { en: "1 task" },
    td_back: { en: "All suites" },
    vw_upcoming: { en: "new task" }, su_upnext: { en: "Also in this suite, not yet recorded:" },
    tl_check: { en: "interface check, not scored" },
    tl_notcounted: { en: "not counted" },
    td_tally: { en: "Scoring" },
    vw_suite_all: { en: "All tasks in this suite" },
    td_suite: { en: "Suite" },
    td_overview: { en: "Overview" },
    td_observe: { en: "What the agent sees" },
    td_act: { en: "What the agent controls" },
    td_scoring: { en: "Scoring" },
    td_setup: { en: "Setup and timeline" },
    td_prev: { en: "Previous" },
    td_next: { en: "Next" },
    td_rounds_f: { en: "Scored rounds" },
    td_round_len: { en: "Round length" },
    td_practice: { en: "Practice" },
    td_seats: { en: "Seats" },
    td_input: { en: "Input" },
    td_window: { en: "Decision window" },
    td_pressure: { en: "Time pressure" },
    td_opp: { en: "Opponent" },
    td_iface: { en: "Interface" },
    td_notfound: { en: "No such task." },
    tz_play: { en: "play clip" },
    tz_details: { en: "Task details" },
    td_of: { en: "{i} of {n} in this suite" }
  };
  for (var k in T) U.t[k] = T[k];
  /* the task whose clip each teaser tile previews and opens */
  /* Hero and footer links. Leave a URL empty (or "#") to hide its button; the private code repo is never linked. */
  U.links = { paper: "", code: "", data: "" };
  /* Suites (names, grouping, cover clip, order) live in data/suites.json. */
  /* tasks retired from the benchmark: list ids here to drop them from suite tiles, counts and the task browser */
  U.retired_tasks = ["robot-foosball"];
  U.teaser_panel = ["cs2-5v5-dust2", "dota2-vs-bots", "minecraft-zombie-arena", "robot-libero-goals", "trading-terminal", "cctv-shift"];
  U.teaser_tasks = { cs2: "cs2-5v5-dust2", dota2: "dota2-vs-bots", minecraft: "minecraft-zombie-arena",
    reflex2d: "platformer", game3d: "doom-arena", planning: "tetris", multiagent: "kitchen-coop", money: "kline-trader",
    conversation: "mock-interview", work: "oncall-incident", tests: "hb-aim", robot: "robot-goalkeeper" };
  U.tag_labels = {
    "desktop-app": { en: "desktop app" }, "game-2d": { en: "2D game" }, web: { en: "web app" },
    "game-3d": { en: "3D game" }, phone: { en: "phone" },
    mouse: { en: "mouse" }, keys: { en: "keyboard" }, "mouse-rel": { en: "relative mouse" },
    voice: { en: "voice" }, touch: { en: "touch" },
    hard: { en: "hard real time" }, soft: { en: "soft real time" }, "self-paced": { en: "self-paced" },
    "sub-second": { en: "under a second" }, seconds: { en: "seconds" }, slow: { en: "tens of seconds" }, minute: { en: "about a minute" },
    none: { en: "none" }, bot: { en: "scripted bots" }, agent: { en: "another agent" }
  };
})(window.LDB_UI);

/* the multi-page site: home sections, leaderboard, suites, tasks, run and how pages */
(function (U) {
  var T = {
    nav_how: { en: "How it works" },
    hero_lb: { en: "See the leaderboard" }, hero_suites: { en: "Browse the suites" },
    n_tasks: { en: "tasks" }, n_tasks_sub: { en: "{s} of them scored" },
    n_scored: { en: "scored tasks" }, n_scored_sub: { en: "{all} tasks in the task set; {r} with recorded trials" },
    n_suites: { en: "suites" }, n_suites_sub: { en: "across {c} capability categories" },
    n_agents: { en: "coding agents" }, n_agents_sub: { en: "on {h}" },
    n_trials: { en: "trials" }, n_trials_sub: { en: "{r} recorded rounds" },
    n_hours: { en: "hours of real-time play" }, n_hours_sub: { en: "summed over the recorded rounds" },
    nums_line: { en: "Every agent works through the same screen, speakers, mouse and keyboard." },
    h_lb_home: { en: "Leaderboard" }, lb_view: { en: "View" }, lb_full: { en: "Full leaderboard" },
    hb_desc: { en: "Relative score over the {n} tasks in the current leaderboard, out of {s} scored tasks with recorded trials: an agent's expected share of wins against the others, with its 95% interval." },
    hb_desc_c: { en: "{c}: relative score over its {n} tasks." },
    hb_hint: { en: "Open a row for that agent's category scores." },
    h_div: { en: "Task diversity" },
    div_sub: { en: "The {n} tasks with recorded trials, in {c} capability categories, with decisions due in under a second to about a minute." },
    h_suites_home: { en: "The suites" },
    h_how_home: { en: "The unified framework" }, how_more: { en: "How ChronOS works" },
    h_how: { en: "How ChronOS works" },
    h_by_suite: { en: "Suite by suite" },
    sub_by_suite: { en: "Each agent's mean relative score over the scored tasks of a suite." },
    sm_note: { en: "Mean of per-task relative scores; a dash means no scored result." },
    filter: { en: "Filter" }, all: { en: "All" },
    su_notfound: { en: "No such suite." },
    f_tasks: { en: "Tasks" }, f_scored: { en: "{n} scored" }, f_scored_rec: { en: "{n} scored, {r} with recorded trials" }, f_cats: { en: "Categories" }, f_cat: { en: "Category" },
    f_runs: { en: "Recorded" },
    su_results: { en: "Results" }, su_results_sub: { en: "Mean relative score over this suite's {n} scored tasks with recorded trials." }, sm_n: { en: "{n} scored with trials" },
    su_tasks: { en: "Tasks" },
    nf_h: { en: "Page not found" }, nf_home: { en: "Home" },
    td_results: { en: "Results on this task" },
    td_results_sub: { en: "Relative score: the agent's share of wins against every other agent on this task, round by round. Ranks follow these pairwise win rates, not the mean round scores." },
    td_mean: { en: "mean round score {v}" },
    rn_agent: { en: "Agent" }, rn_trial_f: { en: "Trial" }, rn_opp: { en: "Opponent" },
    rn_best: { en: "Best round" }, rn_mean: { en: "Mean round" },
    rn_same: { en: "Same agent, other trials:" },
    rn_scale: { en: "Bars are scaled to the best round any agent scored on this task ({v})." },
    rn_rounds: { en: "Rounds" },
    rn_rounds_sub: { en: "Each round's raw score, in the task's own units." }
  };
  for (var k in T) U.t[k] = T[k];
})(window.LDB_UI);
