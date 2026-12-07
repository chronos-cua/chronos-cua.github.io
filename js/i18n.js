/* UI labels and short display strings. Page content comes from data/*.json;
   this file holds interface text and presentation-length copy only. */
window.LDB_UI = {
  t: {
    nav_overview: { en: "Overview", zh: "概览" },
    nav_tasks: { en: "Suites", zh: "套件" },
    nav_method: { en: "Method", zh: "方法" },
    nav_results: { en: "Leaderboard", zh: "排行榜" },
    nav_findings: { en: "Findings", zh: "发现" },
    nav_all: { en: "All suites", zh: "全部套件" },
    idle_note: { en: "Recording omitted: this run is an idle baseline and shows a mostly black screen.", zh: "未展示录像：该轮为空闲基线，画面几乎全黑。" },
    lb_overall: { en: "Overall", zh: "总榜" },
    lb_cat_note: { en: "Ranked by this category's relative score, with its 95% interval.", zh: "按该类别相对分排名，附 95% 区间。" },
    nav_cite: { en: "Cite", zh: "引用" },
    paper: { en: "Paper", zh: "论文" },
    code: { en: "Code", zh: "代码" },
    data: { en: "Data", zh: "数据" },
    stat_tasks: { en: "scored tasks", zh: "项计分任务" },
    stat_suites: { en: "suites", zh: "个套件" },
    stat_agents: { en: "coding agents", zh: "个编程智能体" },
    eb_overview: { en: "Overview", zh: "概览" },
    h_overview: { en: "The agent thinks slowly, then builds its own fast hands.", zh: "智能体慢思考，再亲手造出快动作。" },
    eb_tasks: { en: "Tasks", zh: "任务" },
    h_tasks: { en: "Suites and their tasks", zh: "套件与任务" },
    sub_tasks: { en: "Each suite is one environment. Every task shows its best recorded round; open a task for its description and all of its rounds.", zh: "每个套件是一个环境。每个任务展示其得分最高的一轮录像；打开任务可查看说明与全部轮次。" },
    tasks_unit: { en: "tasks", zh: "个任务" },
    eb_method: { en: "Method", zh: "方法" },
    eb_results: { en: "Leaderboard", zh: "排行榜" },
    h_results: { en: "How the agents rank", zh: "智能体排名" },
    lb_note: { en: "Relative score = expected win rate against the other agents, over the {n} tasks in the current leaderboard.", zh: "相对分 = 对其他智能体的期望胜率，按当前排行榜的 {n} 个任务计算。" },
    lb_rank: { en: "#", zh: "#" },
    lb_agent: { en: "Agent", zh: "智能体" },
    lb_harness: { en: "Harness", zh: "运行框架" },
    lb_score: { en: "Relative score", zh: "相对分" },
    lb_rounds: { en: "Round 1 → last", zh: "首轮 → 末轮" },
    lb_sort: { en: "Click a column to sort.", zh: "点击列名排序。" },
    eb_figs: { en: "Results", zh: "结果图" },
    eb_findings: { en: "Findings", zh: "发现" },
    h_findings: { en: "What the numbers say", zh: "数字说明了什么" },
    
    findings_note: { en: "Every number is computed over the scored tasks in the leaderboard table.", zh: "所有数字均基于排行榜所汇总的计分任务。" },
    eb_cite: { en: "Cite", zh: "引用" },
    copy: { en: "Copy", zh: "复制" },
    copied: { en: "Copied", zh: "已复制" },
    close: { en: "Close", zh: "关闭" },
    footer: { en: "ChronOS: real-time computer use at the human interface.", zh: "ChronOS：人机接口上的实时计算机使用。" },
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
    { fig: "harness", label: { en: "Harness ablation", zh: "框架消融" } }
  ],
  fig_cap: {
    teaser: { en: "A coding agent acts as System 2 and chooses its own System 1: direct input, a program it writes, or a policy it trains.", zh: "编程智能体作为“系统 2”，自选“系统 1”：直接操作、自写程序或自训策略。" },
    framework: { en: "Tasks run in real time on a shared desktop; the agent observes the screen and audio and acts through mouse, keyboard and voice.", zh: "任务在共享桌面上实时运行；智能体观察屏幕与音频，并通过鼠标、键盘和语音行动。" },
    paradigm: { en: "One action per model call, versus a workspace where the agent writes and runs its own controllers.", zh: "每次模型调用一个动作，对比智能体自写自跑控制器的工作区。" },
    leaderboard: { en: "Overall relative score with 95% intervals, and per-category scores.", zh: "总相对分（95% 区间）与分类得分。" },
    capability_breakdown: { en: "Scores grouped by the task taxonomy.", zh: "按任务分类汇总的得分。" },
    round_boards: { en: "First, middle and last round: who gains over a task.", zh: "首轮、中轮、末轮：谁在任务中进步。" },
    human_reference: { en: "Agent scores against published human references.", zh: "智能体对比公开的人类参考成绩。" },
    harness_ablation: { en: "Same model, same tasks: Claude Code vs. a GUI-only harness.", zh: "同一模型、同样任务：Claude Code 对纯 GUI 框架。" }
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
    tz_tasks: { en: "Tasks · {n} scored, {s} suites", zh: "任务 · {n} 个计分、{s} 个套件" }, tz_lb: { en: "Leaderboard", zh: "排行榜" },
    frames: { en: "frames, sound", zh: "画面、声音" }, inputs: { en: "input events", zh: "输入事件" },
    rel_over: { en: "relative score over the {n} tasks in the current leaderboard", zh: "当前排行榜 {n} 个任务上的相对分" },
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
    ha_fast: { en: "fast arcade games", zh: "快节奏街机游戏" }, ha_slow: { en: "waits for the agent", zh: "会等待智能体" },
    ha_tasks: { tetris: { en: "Tetris", zh: "俄罗斯方块" }, snake: { en: "Snake", zh: "贪吃蛇" }, "mine-sweep": { en: "Minesweeper", zh: "扫雷" },
      "standup-meeting": { en: "Standup meeting", zh: "站会" }, "trading-terminal": { en: "Trading terminal", zh: "交易终端" }, 
      "cctv-shift": { en: "CCTV shift", zh: "监控值班" }, "trail-making-a": { en: "Trail making A", zh: "连线测验 A" } },
    /* framework diagram */
    fw_endpoints: { en: "model endpoints", zh: "模型端点" }, fw_endpoints_s: { en: "hosted APIs or self-served", zh: "托管 API 或自部署" },
    fw_internet: { en: "internet", zh: "互联网" }, fw_internet_s: { en: "packages, models, data", zh: "软件包、模型、数据" },
    fw_container: { en: "agent's container", zh: "智能体容器" }, fw_s2: { en: "System 2: harness + model", zh: "系统 2：运行框架 + 模型" },
    fw_s1: { en: "System 1: direct play, programs, models", zh: "系统 1：直接操作、程序、模型" },
    fw_persist: { en: "files and programs persist across the rounds of a task", zh: "文件与程序在任务各轮之间保留" },
    fw_res: { en: "{cpus} CPU cores, {mem} GiB memory, {disk} GiB disk, no GPU", zh: "{cpus} 核 CPU、{mem} GiB 内存、{disk} GiB 磁盘、无 GPU" },
    fw_iface: { en: "desktop interface", zh: "桌面接口" },
    fw_keys: { en: "keys, mouse, touch, voice", zh: "键盘、鼠标、触控、语音" }, fw_keys_s: { en: "the input path of a physical mouse and keyboard", zh: "与实体鼠标键盘相同的输入通路" },
    fw_frames: { en: "{w}×{h} frames, sound", zh: "{w}×{h} 画面、声音" }, fw_meta: { en: "instruction, round scores", zh: "任务说明、每轮得分" },
    fw_desk: { en: "task's desktop", zh: "任务桌面" }, fw_desk_1: { en: "app or game with its own phases and score", zh: "自带阶段与计分的应用或游戏" },
    fw_desk_2: { en: "shares nothing else with the agent's container", zh: "与智能体容器不共享其他任何东西" },
    /* paradigm diagram */
    pd_a: { en: "Model as policy", zh: "模型即策略" }, pd_a_s: { en: "one action per model call", zh: "每次模型调用一个动作" },
    pd_b: { en: "Coding agent as System 2", zh: "编程智能体作为系统 2" }, pd_b_s: { en: "this benchmark", zh: "本基准" },
    pd_model: { en: "Model", zh: "模型" }, pd_actions: { en: "Actions", zh: "动作" }, pd_task: { en: "Task", zh: "任务" },
    pd_call: { en: "model call", zh: "模型调用" },
    pd_paused: { en: "model and task take turns", zh: "模型与任务轮流进行" },
    pd_plan: { en: "plan", zh: "规划" }, pd_write: { en: "write bot", zh: "编写程序" }, pd_watch: { en: "watch", zh: "观察" }, pd_revise: { en: "revise bot", zh: "修订程序" },
    pd_direct: { en: "direct play", zh: "直接操作" },
    pd_wall: { en: "programs act between model calls", zh: "模型调用之间，程序照常行动" }
  },
  agent_colors: {
    "codex-gpt6_2_sol-max": "#79C2FF", "codex-gpt6_1_sol-max": "#3F82E6", "codex-gpt6_luna-max": "#A9BBDD",
    "claude_code-opus_5_5-max": "#E8789A", "claude_code-sonnet_5_5-max": "#F4B6C8",
    "claude_code-glm_5_3_flash-max": "#5FCB9C", "claude_code-deepseek_v4_1_flash-max": "#C99A5B",
    "claude_code-qwen3_8_flash_next-max": "#E6CB5C", "claude_code-muse_spark_1_3-max": "#AE91EE"
  },
  bibtex: "@article{chronos2026,\n  title   = {ChronOS: Real-Time Computer Use at the Human Interface},\n  author  = {Anonymous},\n  journal = {arXiv preprint},\n  year    = {2026}\n}"
};

/* suites (#/suites, #/suite/<id>), task pages (#/task/<id>) and trial pages (#/run/<slug>) */
(function (U) {
  var T = {
    tp_eb: { en: "Suites", zh: "套件" },
    tp_h: { en: "Every suite", zh: "全部套件" },
    tp_sub: { en: "{n} scored tasks in {s} suites. A suite is the environment its tasks run in; open one for its tasks.", zh: "共 {n} 个计分任务、{s} 个套件。套件即任务运行的环境；打开套件查看其中的任务。" },
    su_eb: { en: "Suite", zh: "套件" },
    su_prev: { en: "Previous suite", zh: "上一个套件" },
    su_next: { en: "Next suite", zh: "下一个套件" },
    rn_h: { en: "Every trial, every round", zh: "全部试次与轮次" },
    rn_sub: { en: "Each agent's trials on this task, with every round and its raw score in the task's own units.", zh: "各智能体在本任务上的试次，列出每一轮及其以任务自身单位计的原始得分。" },
    rn_sort: { en: "Order", zh: "排序" },
    rn_by_agent: { en: "By agent", zh: "按智能体" },
    rn_by_score: { en: "By score", zh: "按得分" },
    rn_trial: { en: "Trial {n}", zh: "试次 {n}" },
    rn_round: { en: "Round {k}", zh: "第 {k} 轮" },
    rn_vs: { en: "vs {a}", zh: "对 {a}" },
    rn_idle: { en: "idle baseline", zh: "静止基线" },
    rn_random: { en: "random baseline", zh: "随机基线" },
    rn_play: { en: "Play round", zh: "播放本轮" },
    rn_count: { en: "{t} trials · {r} rounds", zh: "{t} 个试次 · {r} 轮" },
    rn_count1: { en: "1 trial · {r} rounds", zh: "1 个试次 · {r} 轮" },
    rn_prev: { en: "Previous trial", zh: "上一个试次" },
    rn_next: { en: "Next trial", zh: "下一个试次" },
    rn_back: { en: "Every trial of this task", zh: "本任务的全部试次" },
    rn_notfound: { en: "No such trial.", zh: "未找到该试次。" },
    tp_tasks_n: { en: "{n} tasks", zh: "{n} 个任务" },
    tp_task_1: { en: "1 task", zh: "1 个任务" },
    td_back: { en: "All suites", zh: "全部套件" },
    vw_upcoming: { en: "new task", zh: "新任务" }, su_upnext: { en: "Also in this suite, not yet recorded:", zh: "本套件另含（尚无录像）：" },
    tl_check: { en: "interface check, not scored", zh: "接口检查，不计分" },
    tl_notcounted: { en: "not counted", zh: "不计入总分" },
    td_tally: { en: "Scoring", zh: "计分" },
    vw_suite_all: { en: "All tasks in this suite", zh: "查看该套件的全部任务" },
    td_suite: { en: "Suite", zh: "套件" },
    td_overview: { en: "Overview", zh: "任务概述" },
    td_observe: { en: "What the agent sees", zh: "智能体看到什么" },
    td_act: { en: "What the agent controls", zh: "智能体操控什么" },
    td_scoring: { en: "Scoring", zh: "计分" },
    td_setup: { en: "Setup and timeline", zh: "设置与时间线" },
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
    tz_play: { en: "play clip", zh: "播放录像" },
    tz_details: { en: "Task details", zh: "任务详情" },
    td_of: { en: "{i} of {n} in this suite", zh: "本套件第 {i} / {n} 个" }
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
    "desktop-app": { en: "desktop app", zh: "桌面应用" }, "game-2d": { en: "2D game", zh: "2D 游戏" }, web: { en: "web app", zh: "网页应用" },
    "game-3d": { en: "3D game", zh: "3D 游戏" }, phone: { en: "phone", zh: "手机" },
    mouse: { en: "mouse", zh: "鼠标" }, keys: { en: "keyboard", zh: "键盘" }, "mouse-rel": { en: "relative mouse", zh: "相对鼠标" },
    voice: { en: "voice", zh: "语音" }, touch: { en: "touch", zh: "触屏" },
    hard: { en: "hard real time", zh: "硬实时" }, soft: { en: "soft real time", zh: "软实时" }, "self-paced": { en: "self-paced", zh: "自定节奏" },
    "sub-second": { en: "under a second", zh: "一秒以内" }, seconds: { en: "seconds", zh: "数秒" }, slow: { en: "tens of seconds", zh: "数十秒" }, minute: { en: "about a minute", zh: "约一分钟" },
    none: { en: "none", zh: "无" }, bot: { en: "scripted bots", zh: "脚本机器人" }, agent: { en: "another agent", zh: "另一智能体" }
  };
})(window.LDB_UI);

/* the multi-page site: home sections, leaderboard, suites, tasks, run and how pages */
(function (U) {
  var T = {
    nav_tasks2: { en: "Tasks", zh: "任务" }, nav_how: { en: "How it works", zh: "工作原理" },
    hero_lb: { en: "See the leaderboard", zh: "查看排行榜" }, hero_tasks: { en: "Browse the tasks", zh: "浏览任务" }, hero_suites: { en: "Browse the suites", zh: "浏览套件" },
    n_tasks: { en: "tasks", zh: "个任务" }, n_tasks_sub: { en: "{s} of them scored", zh: "其中 {s} 个计分" },
    n_scored: { en: "scored tasks", zh: "个计分任务" }, n_scored_sub: { en: "{all} tasks in the task set; {r} with recorded trials", zh: "任务集共 {all} 个任务；{r} 个已有录制试次" },
    n_suites: { en: "suites", zh: "个套件" }, n_suites_sub: { en: "across {c} capability categories", zh: "覆盖 {c} 个能力类别" },
    n_agents: { en: "coding agents", zh: "个编程智能体" },
    n_trials: { en: "trials", zh: "个试次" }, n_trials_sub: { en: "{r} recorded rounds", zh: "共 {r} 轮录制" },
    n_hours: { en: "hours of real-time play", zh: "小时实时操作" },
    nums_line: { en: "Every agent works through the same screen, speakers, mouse and keyboard.", zh: "所有智能体都通过同样的屏幕、扬声器、鼠标和键盘工作。" },
    h_lb_home: { en: "Leaderboard", zh: "排行榜" }, lb_view: { en: "View", zh: "视图" }, lb_full: { en: "Full leaderboard", zh: "完整排行榜" },
    hb_desc: { en: "Relative score over the {n} tasks in the current leaderboard: an agent's expected share of wins against the others, with its 95% interval.", zh: "当前排行榜 {n} 个任务上的相对分：智能体对其他智能体的期望胜率，附 95% 区间。" },
    hb_desc_c: { en: "{c}: relative score over its {n} tasks.", zh: "{c}：该类别 {n} 个任务上的相对分。" },
    hb_hint: { en: "Open a row for that agent's nine category scores.", zh: "展开一行，查看该智能体的九项类别得分。" },
    h_div: { en: "Task diversity", zh: "任务多样性" },
    div_sub: { en: "The {n} tasks with recorded trials, in {c} capability categories, with decisions due in under a second to about a minute.", zh: "已有录制试次的 {n} 个任务，分属 {c} 个能力类别，决策窗口从一秒以内到约一分钟。" },
    h_suites_home: { en: "The suites", zh: "全部套件" }, suites_all: { en: "Every suite", zh: "所有套件" },
    h_how_home: { en: "The unified framework", zh: "统一框架" }, how_more: { en: "How ChronOS works", zh: "ChronOS 如何运作" },
    h_how: { en: "How ChronOS works", zh: "ChronOS 如何运作" },
    h_by_suite: { en: "Suite by suite", zh: "逐个套件" },
    sub_by_suite: { en: "Each agent's mean relative score over the scored tasks of a suite.", zh: "各智能体在每个套件计分任务上的平均相对分。" },
    sm_note: { en: "Mean of per-task relative scores; a dash means no scored result.", zh: "按任务相对分取平均；短横表示无计分结果。" },
    filter: { en: "Filter", zh: "筛选" }, all: { en: "All", zh: "全部" },
    su_notfound: { en: "No such suite.", zh: "未找到该套件。" },
    f_tasks: { en: "Tasks", zh: "任务" }, f_scored: { en: "{n} scored", zh: "{n} 个计分" }, f_cats: { en: "Categories", zh: "类别" }, f_cat: { en: "Category", zh: "类别" },
    f_runs: { en: "Recorded", zh: "录制" },
    su_results: { en: "Results", zh: "结果" }, su_results_sub: { en: "Mean relative score over this suite's {n} scored tasks with recorded trials.", zh: "本套件 {n} 个已有录制试次的计分任务上的平均相对分。" }, sm_n: { en: "{n} scored with trials", zh: "{n} 个已有试次的计分任务" },
    su_tasks: { en: "Tasks", zh: "任务" },
    tk_h: { en: "Every task", zh: "全部任务" }, tk_sub: { en: "The benchmark has {sc} scored tasks. {n} tasks have recorded trials and are listed here ({s} of them scored); the newest are on their suite pages. Search by name, or filter by suite and scoring.", zh: "基准共 {sc} 个计分任务。此处列出已有录制试次的 {n} 个任务（其中 {s} 个计分）；最新任务见各套件页面。可按名称搜索，或按套件与计分方式筛选。" },
    tk_search: { en: "Search tasks", zh: "搜索任务" }, all_suites: { en: "All suites", zh: "全部套件" }, all_tally: { en: "Any scoring", zh: "任意计分方式" },
    tl_scored: { en: "scored", zh: "计分" }, tk_n: { en: "{n} of the {all} tasks with recorded trials", zh: "已有录制试次的 {all} 个任务中的 {n} 个" }, tk_none: { en: "No task matches.", zh: "没有匹配的任务。" },
    nf_h: { en: "Page not found", zh: "页面不存在" }, nf_home: { en: "Home", zh: "首页" },
    td_results: { en: "Results on this task", zh: "本任务结果" },
    td_results_sub: { en: "Relative score: the agent's share of wins against every other agent on this task, round by round. Ranks follow these pairwise win rates, not the mean round scores.", zh: "相对分：智能体在本任务上逐轮对其他智能体的胜率。排名依据这些两两胜率，而非平均每轮得分。" },
    td_mean: { en: "mean round score {v}", zh: "平均每轮得分 {v}" },
    rn_agent: { en: "Agent", zh: "智能体" }, rn_trial_f: { en: "Trial", zh: "试次" }, rn_opp: { en: "Opponent", zh: "对手" },
    rn_best: { en: "Best round", zh: "最佳一轮" }, rn_mean: { en: "Mean round", zh: "平均每轮" },
    rn_same: { en: "Same agent, other trials:", zh: "同一智能体的其他试次：" },
    rn_scale: { en: "Bars are scaled to the best round any agent scored on this task ({v}).", zh: "条形按任一智能体在本任务上的最佳一轮（{v}）缩放。" },
    rn_rounds: { en: "Rounds", zh: "各轮" },
    tk_var1: { en: "+1 variant", zh: "另有 1 个变体" }, tk_varn: { en: "+{n} variants", zh: "另有 {n} 个变体" },
    td_variants: { en: "Variants, not counted:", zh: "变体（不计入总分）：" }, td_variant_of: { en: "A not-counted variant of", zh: "不计分变体，主任务：" }, rn_rounds_sub: { en: "Each round's raw score, in the task's own units.", zh: "每轮的原始得分，以任务自身单位计。" }
  };
  for (var k in T) U.t[k] = T[k];
})(window.LDB_UI);
