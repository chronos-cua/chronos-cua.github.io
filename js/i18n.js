/* UI labels and short display strings. Page content comes from data/*.json;
   this file holds interface text and presentation-length copy only. */
window.LDB_UI = {
  t: {
    nav_overview: { en: "Overview", zh: "概览" },
    nav_tasks: { en: "Tasks", zh: "任务" },
    nav_method: { en: "Method", zh: "方法" },
    nav_results: { en: "Leaderboard", zh: "排行榜" },
    nav_findings: { en: "Findings", zh: "发现" },
    nav_all: { en: "All tasks", zh: "全部任务" },
    eb_all: { en: "Per-task results", zh: "逐任务结果" },
    h_all: { en: "Every task, every agent", zh: "每个任务，每个智能体" },
    sub_all: { en: "Open a task for its description, a recording and how each agent scored.", zh: "打开任一任务，查看说明、录像与各智能体得分。" },
    search: { en: "Search tasks", zh: "搜索任务" },
    no_match: { en: "No task matches this filter.", zh: "没有符合条件的任务。" },
    td_rel: { en: "Relative standing on this task (0–1)", zh: "在该任务上的相对名次（0–1）" },
    td_mean: { en: "mean raw score", zh: "原始得分均值" },
    td_rounds: { en: "rounds", zh: "各轮" },
    td_none: { en: "No results for this task in the interim run.", zh: "阶段性评测中暂无该任务结果。" },
    td_open: { en: "Open task", zh: "打开任务" },
    rec_by: { en: "Recorded run: {a}, round {r}. 12 s at native resolution.", zh: "录像：{a}，第 {r} 轮。原生分辨率 12 秒。" },
    idle_note: { en: "Recording omitted: this run is an idle baseline and shows a mostly black screen.", zh: "未展示录像：该轮为空闲基线，画面几乎全黑。" },
    lb_overall: { en: "Overall", zh: "总榜" },
    lb_cat_note: { en: "Ranked by this category's relative score, with its 95% interval.", zh: "按该类别相对分排名，附 95% 区间。" },
    nav_cite: { en: "Cite", zh: "引用" },
    paper: { en: "Paper", zh: "论文" },
    code: { en: "Code", zh: "代码" },
    data: { en: "Data", zh: "数据" },
    clock: { en: "Thinking time is task time", zh: "思考的时间也是任务的时间" },
    stat_tasks: { en: "real-time tasks", zh: "个实时任务" },
    stat_cats: { en: "categories", zh: "个类别" },
    stat_agents: { en: "coding agents", zh: "个编程智能体" },
    stat_pauses: { en: "seconds of latency compensation", zh: "秒延迟补偿" },
    eb_overview: { en: "Overview", zh: "概览" },
    h_overview: { en: "The agent thinks slowly, then builds its own fast hands.", zh: "智能体慢思考，再亲手造出快动作。" },
    eb_tasks: { en: "Tasks", zh: "任务" },
    h_tasks: { en: "Nine kinds of pressure", zh: "九种实时压力" },
    sub_tasks: { en: "Pick a category to filter the recordings.", zh: "选择类别，筛选下方录像。" },
    all: { en: "All recordings", zh: "全部录像" },
    tasks_unit: { en: "tasks", zh: "个任务" },
    clips_unit: { en: "clips", zh: "段录像" },
    no_clips: { en: "No recordings in this category yet.", zh: "该类别暂无录像。" },
    eb_method: { en: "Method", zh: "方法" },
    eb_results: { en: "Leaderboard", zh: "排行榜" },
    h_results: { en: "Who keeps up with the clock", zh: "谁跟得上时钟" },
    lb_note: { en: "Relative score = expected win rate vs the field. Interim; run in progress.", zh: "相对分 = 对全场的期望胜率。阶段性结果，评测仍在进行。" },
    lb_rank: { en: "#", zh: "#" },
    lb_agent: { en: "Agent", zh: "智能体" },
    lb_harness: { en: "Harness", zh: "运行框架" },
    lb_score: { en: "Relative score", zh: "相对分" },
    lb_rounds: { en: "Round 1 → last", zh: "首轮 → 末轮" },
    lb_sort: { en: "Click a column to sort.", zh: "点击列名排序。" },
    eb_figs: { en: "Results", zh: "结果图" },
    eb_findings: { en: "Findings", zh: "发现" },
    h_findings: { en: "What the numbers say", zh: "数字说明了什么" },
    interim: { en: "Interim", zh: "阶段性" },
    findings_note: { en: "Snapshot of a run in progress; final numbers will replace these.", zh: "评测进行中的快照，最终数据将替换。" },
    eb_cite: { en: "Cite", zh: "引用" },
    copy: { en: "Copy", zh: "复制" },
    copied: { en: "Copied", zh: "已复制" },
    close: { en: "Close", zh: "关闭" },
    footer: { en: "ChronOS: real-time programming through human interface devices.", zh: "ChronOS：通过人机接口设备的实时编程。" },
    top: { en: "Back to top", zh: "回到顶部" }
  },
  method: [
    { fig: "framework", h: { en: "One desktop, one workspace, one wire between them", zh: "一个桌面、一个工作区、一根连线" } },
    { fig: "paradigm", h: { en: "Model as policy vs. coding agent", zh: "模型即策略 vs. 编程智能体" } }
  ],
  fig_tabs: [
    { fig: "overall", label: { en: "Overall", zh: "总榜" } },
    { fig: "capability", label: { en: "By capability", zh: "按能力" } },
    { fig: "rounds", label: { en: "Across rounds", zh: "各轮对比" } },
    { fig: "human_ref", label: { en: "Vs. humans", zh: "对比人类" } },
    { fig: "harness", label: { en: "Harness ablation", zh: "框架消融" } }
  ],
  fig_cap: {
    teaser: { en: "A coding agent acts as System 2 and chooses its own System 1: direct input, a program it writes, or a policy it trains.", zh: "编程智能体作为“系统 2”，自选“系统 1”：直接操作、自写程序或自训策略。" },
    framework: { en: "Three rounds per task on the same seeds, with a frozen reflection phase in between.", zh: "每个任务三轮、相同种子，轮间有冻结的反思阶段。" },
    paradigm: { en: "One action per model call, versus a workspace where the agent writes and runs its own controllers.", zh: "每次模型调用一个动作，对比智能体自写自跑控制器的工作区。" },
    leaderboard: { en: "Overall relative score with 95% intervals, and per-category scores (interim).", zh: "总相对分（95% 区间）与分类得分（阶段性）。" },
    capability_breakdown: { en: "Scores grouped by the task taxonomy (interim).", zh: "按任务分类汇总的得分（阶段性）。" },
    round_boards: { en: "First, middle and last round: who gains over a task (interim).", zh: "首轮、中轮、末轮：谁在任务中进步（阶段性）。" },
    human_reference: { en: "Agent scores against published human references (interim).", zh: "智能体对比公开的人类参考成绩（阶段性）。" },
    harness_ablation: { en: "Same model, same clock: Claude Code vs. a GUI-only harness.", zh: "同一模型、同一时钟：Claude Code 对纯 GUI 框架。" }
  },
  cat_short: {
    reflex2d: { en: "2D Action Control", zh: "2D 动作操控" }, game3d: { en: "3D Aiming & Navigation", zh: "3D 瞄准与导航" },
    planning: { en: "Planning & Strategy", zh: "规划与策略" }, multiagent: { en: "Multi-Agent Cooperation & Competition", zh: "多智能体协作与对抗" },
    money: { en: "High-Frequency Trading & Decision Making", zh: "高频交易决策" }, conversation: { en: "Conversational Interaction", zh: "对话交互" },
    work: { en: "On-Call Work & Monitoring", zh: "值班工作与监控" }, tests: { en: "Cognitive Tests & CAPTCHAs", zh: "认知测试与验证码" },
    robot: { en: "Robot Teleoperation", zh: "机器人遥操作" }
  },
  cat_order: ["reflex2d", "game3d", "planning", "work", "conversation", "money", "multiagent", "tests", "robot"],
  media_exclude: [],
  hint_map: { reflex: "reflex2d", market: "money", desk: "work", ops: "work", mobile: "work", live: "conversation",
    "Live coding": "work", "Live conversation": "conversation", Trading: "money", Mobile: "work", "Desk / office": "work",
    Atari: "reflex2d", Arcade: "reflex2d", DDNet: "reflex2d", Fighting: "multiagent", Doom: "game3d", Minecraft: "game3d",
    CAPTCHA: "tests", "Cognitive test": "tests" },

  /* labels for the natively drawn figures (js/figs.js) */
  fig: {
    s2: { en: "System 2", zh: "系统 2" }, s2_name: { en: "coding agent", zh: "编程智能体" }, s2_sub: { en: "harness + model", zh: "运行框架 + 模型" },
    chooses: { en: "chooses, revises", zh: "选择、修订" },
    s1: { en: "System 1", zh: "系统 1" }, s1_mix: { en: "one or a mix", zh: "任选或组合" },
    s1_direct: { en: "plays directly", zh: "直接操作" }, s1_prog: { en: "runs programs it writes", zh: "运行自写程序" }, s1_model: { en: "trains or downloads other models", zh: "训练或下载其他模型" },
    own: { en: "own computer: {cpus} CPU cores, {mem} GiB, no GPU, internet", zh: "自有电脑：{cpus} 核 CPU、{mem} GiB 内存、无 GPU、可联网" },
    frames: { en: "frames, sound", zh: "画面、声音" }, inputs: { en: "input events", zh: "输入事件" },
    p_clock: { en: "wall clock runs during inference", zh: "推理期间时钟照走" }, p_lat: { en: "no latency compensation", zh: "不补偿延迟" }, p_input: { en: "a human player's input path", zh: "与人类玩家相同的输入通路" },
    rel_over: { en: "relative score over the {n} tasks scored so far (interim)", zh: "目前已计分的 {n} 个任务上的相对分（阶段性）" },
    rel: { en: "Relative score", zh: "相对分" },
    strip: {
      reflex2d: { en: "2D Action Control", zh: "2D 动作操控" }, game3d: { en: "3D Aiming & Navigation", zh: "3D 瞄准与导航" },
      planning: { en: "Planning & Strategy", zh: "规划与策略" }, multiagent: { en: "Multi-Agent Cooperation & Competition", zh: "多智能体协作与对抗" },
      money: { en: "High-Frequency Trading & Decision Making", zh: "高频交易决策" }, conversation: { en: "Conversational Interaction", zh: "对话交互" },
      work: { en: "On-Call Work & Monitoring", zh: "值班工作与监控" }, tests: { en: "Cognitive Tests & CAPTCHAs", zh: "认知测试与验证码" },
      robot: { en: "Robot Teleoperation", zh: "机器人遥操作" }
    },
    games: { cs2: { en: "Counter-Strike 2", zh: "反恐精英 2" }, dota2: { en: "Dota 2", zh: "Dota 2" }, minecraft: { en: "Minecraft", zh: "我的世界" } },
    overall: { en: "Overall", zh: "总体" }, tasks_n: { en: "{n} tasks", zh: "{n} 个任务" },
    first: { en: "First", zh: "首轮" }, middle: { en: "Middle", zh: "中轮" }, last: { en: "Last", zh: "末轮" },
    legend_hint: { en: "Click an agent to show or hide it.", zh: "点击智能体以显示或隐藏。" },
    axes: { capability: { en: "Primary capability", zh: "主要能力" }, time_pressure: { en: "Time pressure", zh: "时间压力" }, horizon: { en: "Horizon", zh: "时间跨度" } },
    groups: {
      motor: { en: "motor", zh: "运动控制" }, planning: { en: "planning", zh: "规划" }, economic: { en: "economic", zh: "经济决策" },
      communication: { en: "communication", zh: "沟通" }, perception: { en: "perception", zh: "感知" }, "knowledge-work": { en: "knowledge work", zh: "知识工作" },
      "multi-agent": { en: "multi-agent", zh: "多智能体" }, learning: { en: "learning", zh: "学习" }, vigilance: { en: "vigilance", zh: "警觉" },
      hard: { en: "hard", zh: "强时间压力" }, soft: { en: "soft", zh: "弱时间压力" }, "self-paced": { en: "self-paced", zh: "自定节奏" },
      seconds: { en: "seconds", zh: "秒级" }, minutes: { en: "minutes", zh: "分钟级" }, session: { en: "session", zh: "整场" }
    },
    hr_nocode: { en: "No short program beats the reference", zh: "简单程序无法超越参考成绩" },
    hr_code: { en: "A program can beat the reference", zh: "程序可超越参考成绩" },
    hr_axis: { en: "Exam score ÷ published human reference (log scale)", zh: "考试得分 ÷ 公开的人类参考成绩（对数刻度）" },
    hr_ref: { en: "human reference", zh: "人类参考" },
    hr_sum: { en: "{a} of {p} agent results reach the reference", zh: "{p} 个智能体成绩中有 {a} 个达到参考" },
    ha_cc: { en: "Claude Code", zh: "Claude Code" }, ha_gui: { en: "GUI-only harness", zh: "纯 GUI 框架" },
    ha_axis: { en: "Mean round score, share of the better harness", zh: "平均每轮得分（占较优框架的比例）" },
    ha_fast: { en: "real-time arcade", zh: "实时街机" }, ha_slow: { en: "waits for the agent", zh: "会等待智能体" },
    ha_tasks: { tetris: { en: "Tetris", zh: "俄罗斯方块" }, snake: { en: "Snake", zh: "贪吃蛇" }, "mine-sweep": { en: "Minesweeper", zh: "扫雷" },
      "standup-meeting": { en: "Standup meeting", zh: "站会" }, "trading-terminal": { en: "Trading terminal", zh: "交易终端" }, "claim-mail": { en: "Claims mailbox", zh: "理赔邮箱" },
      "cctv-shift": { en: "CCTV shift", zh: "监控值班" }, "trail-making-a": { en: "Trail making A", zh: "连线测验 A" } },
    /* framework diagram */
    fw_a: { en: "Inside one round", zh: "单轮内部" }, fw_b: { en: "The rounds of a task", zh: "一个任务的多轮" },
    fw_endpoints: { en: "model endpoints", zh: "模型端点" }, fw_endpoints_s: { en: "hosted APIs or self-served", zh: "托管 API 或自部署" },
    fw_internet: { en: "internet", zh: "互联网" }, fw_internet_s: { en: "packages, models, data", zh: "软件包、模型、数据" },
    fw_container: { en: "agent's container", zh: "智能体容器" }, fw_s2: { en: "System 2: harness + model", zh: "系统 2：运行框架 + 模型" },
    fw_s1: { en: "System 1: direct play, programs, models", zh: "系统 1：直接操作、程序、模型" },
    fw_persist: { en: "files and programs persist across the rounds of a task", zh: "文件与程序在任务各轮之间保留" },
    fw_res: { en: "{cpus} CPU cores, {mem} GiB memory, {disk} GiB disk, no GPU", zh: "{cpus} 核 CPU、{mem} GiB 内存、{disk} GiB 磁盘、无 GPU" },
    fw_iface: { en: "desktop interface", zh: "桌面接口" },
    fw_keys: { en: "keys, mouse, touch, voice", zh: "键盘、鼠标、触控、语音" }, fw_keys_s: { en: "a human player's input path", zh: "与人类玩家相同的输入通路" },
    fw_frames: { en: "{w}×{h} frames, sound", zh: "{w}×{h} 画面、声音" }, fw_meta: { en: "instruction, clock, round scores", zh: "任务说明、时钟、每轮得分" },
    fw_desk: { en: "task's desktop", zh: "任务桌面" }, fw_desk_1: { en: "app or game with its own clock, phases and score", zh: "自带时钟、阶段与计分的应用或游戏" },
    fw_desk_2: { en: "shares nothing else with the agent's container", zh: "与智能体容器不共享其他任何东西" },
    fw_setup: { en: "setup", zh: "准备" }, fw_setup_s: { en: "untimed, task unknown", zh: "不计时、任务未知" }, fw_start: { en: "start call", zh: "开始调用" },
    fw_round: { en: "round {n}", zh: "第 {n} 轮" }, fw_seed: { en: "seed {n}", zh: "种子 {n}" },
    fw_reflect: { en: "reflection", zh: "反思" }, fw_reflect_s: { en: "≤{s} s, frozen", zh: "≤{s} 秒，冻结" },
    fw_same: { en: "the same seeds for every agent", zh: "所有智能体使用相同种子" }, fw_keep: { en: "files, programs and the session persist", zh: "文件、程序与会话保留" },
    fw_cmp: { en: "Each round's raw score is compared with the other agents' score on the same round.", zh: "每轮原始得分与其他智能体同一轮的得分比较。" },
    /* paradigm diagram */
    pd_a: { en: "Model as policy", zh: "模型即策略" }, pd_a_s: { en: "one action per model call", zh: "每次模型调用一个动作" },
    pd_b: { en: "Coding agent as System 2", zh: "编程智能体作为系统 2" }, pd_b_s: { en: "this benchmark", zh: "本基准" },
    pd_model: { en: "Model", zh: "模型" }, pd_actions: { en: "Actions", zh: "动作" }, pd_task: { en: "Task", zh: "任务" },
    pd_call: { en: "model call", zh: "模型调用" },
    pd_paused: { en: "paused (or a token clock) while the model thinks", zh: "模型思考时任务暂停（或按 token 计时）" },
    pd_plan: { en: "plan", zh: "规划" }, pd_write: { en: "write bot", zh: "编写程序" }, pd_watch: { en: "watch", zh: "观察" }, pd_revise: { en: "revise bot", zh: "修订程序" },
    pd_direct: { en: "direct play", zh: "直接操作" },
    pd_wall: { en: "wall clock runs during inference: programs act while the model thinks", zh: "推理期间时钟照走：模型思考时程序仍在行动" }
  },
  agent_colors: {
    "codex-gpt6_2_sol-max": "#79C2FF", "codex-gpt6_1_sol-max": "#3F82E6", "codex-gpt6_luna-max": "#A9BBDD",
    "claude_code-opus_5_5-max": "#E8789A", "claude_code-sonnet_5_5-max": "#F4B6C8",
    "claude_code-glm_5_3_flash-max": "#5FCB9C", "claude_code-deepseek_v4_1_flash-max": "#C99A5B",
    "claude_code-qwen3_8_flash_next-max": "#E6CB5C", "claude_code-muse_spark_1_3-max": "#AE91EE"
  },
  bibtex: "@article{chronos2026,\n  title   = {ChronOS: Real-Time Programming Through Human Interface Devices},\n  author  = {Anonymous},\n  journal = {arXiv preprint},\n  year    = {2026}\n}"
};

/* task browser (#/tasks) and per-task pages (#/task/<id>) */
(function (U) {
  var T = {
    tp_eb: { en: "Task browser", zh: "任务浏览" },
    tp_h: { en: "Every suite, every task", zh: "每个套件，每个任务" },
    tp_sub: { en: "{n} tasks in {s} suites, grouped by suite (the environment a task runs in). The chip on each card is its category (the skill it tests, one of {c}); a suite can span several categories.", zh: "共 {n} 个任务、{s} 个套件，按套件（任务所在的环境）分组。卡片上的标签是任务的类别（考察的能力，共 {c} 类）；一个套件可以横跨多个类别。" },
    tp_browse: { en: "Browse all tasks by suite", zh: "按套件浏览全部任务" },
    tp_tasks_n: { en: "{n} tasks", zh: "{n} 个任务" },
    tp_task_1: { en: "1 task", zh: "1 个任务" },
    td_back: { en: "All tasks", zh: "全部任务" },
    tp_showall: { en: "Show all tasks", zh: "显示全部任务" },
    vw_eb: { en: "Video wall", zh: "视频墙" },
    vw_h: { en: "Every suite at a glance", zh: "一览所有套件" },
    vw_sub: { en: "{s} suites, {n} tasks. One clip per suite; click a tile for its tasks.", zh: "{s} 个套件、{n} 个任务。每个套件一段录像，点击查看其中的任务。" },
    vw_suite_all: { en: "All tasks in this suite", zh: "查看该套件的全部任务" },
    td_suite: { en: "Suite", zh: "套件" },
    td_cat: { en: "Category", zh: "类别" },
    td_overview: { en: "Overview", zh: "任务概述" },
    td_observe: { en: "What the agent sees", zh: "智能体看到什么" },
    td_act: { en: "What the agent controls", zh: "智能体操控什么" },
    td_scoring: { en: "Scoring", zh: "计分" },
    td_setup: { en: "Setup and timeline", zh: "设置与时间线" },
    td_results: { en: "Results by agent", zh: "各智能体成绩" },
    td_res_note: { en: "Relative standing on this task (0–1, higher is better), with the mean and per-round raw scores in the task's own units.", zh: "本任务上的相对名次（0–1，越高越好），以及以任务自身单位计的原始均分与各轮得分。" },
    td_agent: { en: "Agent", zh: "智能体" },
    td_relh: { en: "Relative", zh: "相对名次" },
    td_meanh: { en: "Mean raw", zh: "原始均分" },
    td_roundh: { en: "Round {k}", zh: "第 {k} 轮" },
    td_prev: { en: "Previous", zh: "上一个" },
    td_next: { en: "Next", zh: "下一个" },
    td_rounds_f: { en: "Scored rounds", zh: "计分轮数" },
    td_round_len: { en: "Round length", zh: "每轮时长" },
    td_practice: { en: "Practice", zh: "练习" },
    td_seats: { en: "Seats", zh: "席位" },
    td_input: { en: "Input", zh: "输入" },
    td_window: { en: "Decision window", zh: "决策窗口" },
    td_pressure: { en: "Time pressure", zh: "时间压力" },
    td_opp: { en: "Opponent", zh: "对手" },
    td_iface: { en: "Interface", zh: "界面" },
    td_notfound: { en: "No such task.", zh: "未找到该任务。" },
    td_snap: { en: "Snapshot: {s}.", zh: "数据快照：{s}。" },
    tz_play: { en: "play clip", zh: "播放录像" },
    tz_details: { en: "Task details", zh: "任务详情" },
    td_of: { en: "{i} of {n} in this suite", zh: "本套件第 {i} / {n} 个" }
  };
  for (var k in T) U.t[k] = T[k];
  /* the task whose clip each teaser tile previews and opens */
  /* Hero and footer links. Leave a URL empty (or "#") to hide its button; the private code repo is never linked. */
  U.links = { paper: "", code: "", data: "" };
  /* Suites, strongest first: the hero shows the first U.hero_suites, the video wall all of them (one tile per suite). */
  U.suite_order = ["cs2", "dota2", "minecraft", "doom", "robot", "markets", "atari", "fighter", "arcade", "coop", "ddnet", "chess",
    "sim", "psych", "desk", "voice", "stream", "dispatch", "phone", "shop", "captcha", "interview", "learn", "monitor", "ops", "assist", "office"];
  U.hero_suites = 12;
  /* the clip that represents each suite (bright and typical of the suite) */
  U.suite_clip = { cs2: "cs2-dm", dota2: "dota2-last-hit", minecraft: "minecraft-zombie-arena", doom: "doom-arena", robot: "robot-foosball",
    markets: "trading-terminal", atari: "atari-ms-pacman", fighter: "fighter-versus", arcade: "platformer", coop: "kitchen-coop", ddnet: "ddnet-hook-it",
    chess: "chess-puzzles", sim: "air-traffic", psych: "hb-aim", desk: "live-betting", voice: "mock-interview", stream: "stream-live",
    dispatch: "ems-dispatch", phone: "mobile-2fa-signup", shop: "shop-and-return", captcha: "captcha-gauntlet", interview: "iv-design",
    learn: "control-room", monitor: "cctv-shift", ops: "oncall-incident", assist: "calendar-assistant", office: "spreadsheet-ops" };
  /* tasks retired from the benchmark: list ids here to drop them from suite tiles, counts and the task browser */
  U.retired_tasks = [];
  /* hero tiles whose footage is intrinsically dark; they get a mild brightness lift (css: .wall .tile.lift) */
  U.hero_dark = ["doom-arena", "dota2-last-hit"];
  U.teaser_tasks = { cs2: "cs2-5v5-dust2", dota2: "dota2-vs-bots", minecraft: "minecraft-zombie-arena",
    reflex2d: "platformer", game3d: "doom-arena", planning: "tetris", multiagent: "kitchen-coop", money: "kline-trader",
    conversation: "refund-chat", work: "oncall-incident", tests: "hb-aim", robot: "robot-foosball" };
  U.tag_labels = {
    "desktop-app": { en: "desktop app", zh: "桌面应用" }, "game-2d": { en: "2D game", zh: "2D 游戏" }, web: { en: "web app", zh: "网页应用" },
    "game-3d": { en: "3D game", zh: "3D 游戏" }, phone: { en: "phone", zh: "手机" },
    mouse: { en: "mouse", zh: "鼠标" }, keys: { en: "keyboard", zh: "键盘" }, "mouse-rel": { en: "relative mouse", zh: "相对鼠标" },
    voice: { en: "voice", zh: "语音" }, touch: { en: "touch", zh: "触屏" },
    hard: { en: "hard real time", zh: "硬实时" }, soft: { en: "soft real time", zh: "软实时" }, "self-paced": { en: "clock-bound, self-paced", zh: "限时、自定节奏" },
    "sub-second": { en: "under a second", zh: "一秒以内" }, seconds: { en: "seconds", zh: "数秒" }, slow: { en: "tens of seconds", zh: "数十秒" }, minute: { en: "about a minute", zh: "约一分钟" },
    none: { en: "none", zh: "无" }, bot: { en: "scripted bots", zh: "脚本机器人" }, agent: { en: "another agent", zh: "另一智能体" }
  };
})(window.LDB_UI);
