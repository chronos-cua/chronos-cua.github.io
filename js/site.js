/* ChronOS project site. Plain JS, no build step; one script for every page.
   Pages: / (home), leaderboard/, suites/, suite/?s=<suite>, task/?t=<task>, run/?r=<trial>, how/ and 404.html;
   body[data-page] says which page this is (the HTML of each is written by scripts/make_pages.py).
   Data: the data/*.json files a page needs (PAGE_FILES), fetched at load; under file:// (or if a fetch fails) data/inline.js, loaded on demand. */
(function () {
  "use strict";
  var U = window.LDB_UI;
  var PAGE = document.body.getAttribute("data-page") || "home";
  // the site root, from this script's own address (js/site.js), so the pages work at / and under a sub-path
  var BASE = (function () { var s = document.currentScript && document.currentScript.src; return s ? s.replace(/js\/site\.js(\?.*)?$/, "") : "./"; })();
  var VER = (function () { var s = document.currentScript && document.currentScript.src, m = s && s.match(/\?v=[\w.-]+/); return m ? m[0] : ""; })();
  var Q = new URLSearchParams(location.search);
  var S = { tab: 0, sort: "rank", dir: 1, D: {} };
  var P = {
    home: function (a) { return BASE + (a ? "#" + a : ""); },
    lb: function (a) { return BASE + "leaderboard/" + (a ? "#" + a : ""); },
    suites: function () { return BASE + "suites/"; },
    suite: function (s) { return BASE + "suite/?s=" + encodeURIComponent(s); },
    task: function (id, a) { return BASE + "task/?t=" + encodeURIComponent(id) + (a ? "#" + a : ""); },
    run: function (slug) { return BASE + "run/?r=" + encodeURIComponent(slug); },
    how: function (a) { return BASE + "how/" + (a ? "#" + a : ""); }
  };

  // {scored}, {suites}, {board} and {n:<category>} in copy are filled from data (data/suites.json, the leaderboard's task
  // count, the taxonomy's per-category counts), so no page can drift from the task set
  function fill(x) {
    if (x.indexOf("{") < 0) return x;
    var sd = S.D.suites || {}, sc = sd.counts && sd.counts.scored, ns = (sd.suites || []).length, nb = S.D.leaderboard && S.D.leaderboard.tasks_summed;
    return x.replace(/\{scored\}/g, sc != null ? sc : "").replace(/\{suites\}/g, ns || "").replace(/\{board\}/g, nb != null ? nb : "").replace(/\{n:(\w+)\}/g, function (m, c) { var f = (tax() || []).filter(function (k) { return k.category_id === c; })[0]; return f ? f.n_tasks : m; });
  }
  function t(o) { if (o == null) return ""; if (typeof o === "string") return fill(o); return fill(o.en || ""); }  // English only (owner, 12-08)
  function L(k) { return t(U.t[k]); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function asset(p) { return p ? BASE + "assets/" + String(p).replace(/^\.?\//, "").replace(/^assets\//, "") : ""; }
  function int(n) { return Number(n || 0).toLocaleString("en-US"); }

  // ---------- data ----------
  // each page fetches only the data it draws (the nav and footer need none); manifest*.json are not drawn by any page
  var COMMON = ["content", "short", "leaderboard", "tasks", "task_media", "suites"];
  var PAGE_FILES = { home: ["figures", "task_details", "runs", "wall"], leaderboard: ["findings_detail", "figures"], suites: [], how: ["figures"],
    suite: ["task_details", "runs"], task: ["task_details", "runs"], run: ["task_details", "runs"] };
  var FILES = COMMON.concat(PAGE_FILES[PAGE] || []);
  function getJSON(name) {
    if (location.protocol === "file:") return Promise.resolve(null);
    return fetch(BASE + "data/" + name + ".json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
  }
  // data/inline.js (every data file in one script, about 0.8 MB) is loaded only when a fetch fails, e.g. under file://
  function inline() {
    if (window.LDB_INLINE) return Promise.resolve(window.LDB_INLINE);
    return new Promise(function (ok) {
      var s = document.createElement("script"); s.src = BASE + "data/inline.js" + VER;
      s.onload = function () { ok(window.LDB_INLINE || {}); }; s.onerror = function () { ok({}); };
      document.head.appendChild(s);
    });
  }
  function load() {
    return Promise.all(FILES.map(getJSON)).then(function (r) {
      return (r.indexOf(null) >= 0 ? inline() : Promise.resolve({})).then(function (inl) { FILES.forEach(function (f, i) { S.D[f] = r[i] || inl[f] || null; }); });
    }).then(function () {
      // media from data/task_media.json (assets/tasks/*): each task's featured clip, its best round
      function rel(p) { return p ? String(p).replace(/^\.?\//, "").replace(/^assets\//, "") : null; }
      var tm = S.D.task_media, list = Array.isArray(tm) ? tm : ((tm && (tm.clips || tm.tasks)) || []);
      var byTask = {};
      list.forEach(function (m) {
        if (!m || !m.task || (U.media_exclude || []).indexOf(m.task) >= 0) return;
        byTask[m.task] = { task: m.task, mp4: rel(m.mp4) || "tasks/" + m.task + ".mp4", poster: rel(m.poster) || "tasks/" + m.task + ".jpg", w: m.w, h: m.h, tall: m.h > m.w };
      });
      S.byTask = byTask;
    });
  }
  function secOf(src, id) { var ss = (src && src.sections) || []; for (var i = 0; i < ss.length; i++) if (ss[i].id === id) return ss[i]; return null; }
  function sec(id) { return secOf(S.D.short, id) || secOf(S.D.content, id); }
  function tax() { return (S.D.content && S.D.content.taxonomy) || []; }
  function findTask(id) {
    var tx = tax();
    for (var i = 0; i < tx.length; i++) for (var j = 0; j < (tx[i].tasks || []).length; j++) if (tx[i].tasks[j].id === id) return { task: tx[i].tasks[j], cat: tx[i] };
    return null;
  }
  function taskName(id) { var f = findTask(id); return f ? t(f.task.name) : String(id).replace(/[-_]+/g, " ").replace(/\b\w/g, function (c) { return c.toUpperCase(); }); }
  function catName(k) { return U.cat_short[k] ? t(U.cat_short[k]) : k; }
  // ---------- pieces ----------
  function vid(c, hover) {
    if (!c || !c.mp4) return "";
    return '<video muted loop playsinline preload="none" data-src="' + esc(asset(c.mp4)) + '"' + (c.poster ? ' poster="' + esc(asset(c.poster)) + '"' : "") + (hover ? " data-hover" : "") + "></video>";
  }
  function sechead(eb, h, sub) {
    return '<div class="sechead rv">' + (eb ? '<p class="eb">' + esc(eb) + "</p>" : "") + '<h2 class="h2">' + h + "</h2>" + (sub ? '<p class="sub">' + esc(sub) + "</p>" : "") + "</div>";
  }
  function pagehead(kicker, h, lede) {
    return '<header class="phead"><div class="in"><p class="eb">' + esc(kicker) + '</p><h1 class="h2">' + esc(h) + "</h1>" + (lede ? '<p class="sub">' + esc(lede) + "</p>" : "") + "</div></header>";
  }
  function more(href, label) { return '<p class="more rv"><a class="lnk" href="' + esc(href) + '">' + esc(label) + ' <span aria-hidden="true">→</span></a></p>'; }
  var IC = {
    paper: '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M4 0h5.5L14 4.5V15a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V1a1 1 0 0 1 1-1Zm5 1.5V5h3.5L9 1.5ZM5 8v1h6V8H5Zm0 2.5v1h6v-1H5Zm0 2.5v1h4v-1H5Z"/></svg>',
    code: '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0a8 8 0 0 0-2.53 15.59c.4.07.55-.17.55-.38v-1.33c-2.23.48-2.7-1.07-2.7-1.07-.36-.92-.89-1.17-.89-1.17-.73-.5.06-.49.06-.49.8.06 1.23.83 1.23.83.72 1.22 1.87.87 2.33.67.07-.52.28-.87.5-1.07-1.78-.2-3.65-.89-3.65-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.28.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48v2.2c0 .21.15.46.55.38A8 8 0 0 0 8 0Z"/></svg>',
    data: '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 1C4.1 1 1.5 2.3 1.5 3.75v8.5C1.5 13.7 4.1 15 8 15s6.5-1.3 6.5-2.75v-8.5C14.5 2.3 11.9 1 8 1Zm0 1.5c3.1 0 5 .95 5 1.25S11.1 5 8 5 3 4.05 3 3.75 4.9 2.5 8 2.5ZM3 5.6C4.2 6.2 6 6.5 8 6.5s3.8-.3 5-.9V8c0 .3-1.9 1.25-5 1.25S3 8.3 3 8V5.6Zm0 4.25c1.2.6 3 .9 5 .9s3.8-.3 5-.9v2.4c0 .3-1.9 1.25-5 1.25S3 12.55 3 12.25v-2.4Z"/></svg>',
    lb: '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M1 9h3.5v6H1V9Zm5.25-4h3.5v10h-3.5V5ZM11.5 1H15v14h-3.5V1Z"/></svg>',
    grid: '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M1 1h6v6H1V1Zm8 0h6v6H9V1ZM1 9h6v6H1V9Zm8 0h6v6H9V9Z"/></svg>'
  };
  // Paper / Code / Data links come from U.links (js/i18n.js); a link is shown only once it has a real public target.
  var PRIVATE_LINK = /^https?:\/\/github\.com\/chronos-cua\/chronos-cua\/?$/i;
  function linkOK(u) { return !!u && u !== "#" && !PRIVATE_LINK.test(u); }
  function linkBtns(hero) {
    var L0 = U.links || {}, out = "";
    [["paper", "btn primary"], ["code", "btn"], ["data", "btn"]].forEach(function (x) {
      var u = L0[x[0]]; if (!linkOK(u)) return;
      out += "<a" + (hero ? ' class="' + x[1] + '"' : "") + ' href="' + esc(u) + '" rel="noopener">' + (hero ? IC[x[0]] : "") + esc(L(x[0])) + "</a>";
    });
    return out;
  }

  /* ---------- suites and tasks: data/suites.json is the single source for suites (order, names, cover, membership) ---------- */
  function SUL() { return (S.D.suites && S.D.suites.suites) || []; }
  function SU(su) { var l = SUL(); for (var i = 0; i < l.length; i++) if (l[i].suite === su) return l[i]; return null; }
  function suiteOf(id) {
    if (!S.suiteOf) { S.suiteOf = {}; SUL().forEach(function (e) { (e.tasks || []).forEach(function (x) { S.suiteOf[x] = e.suite; }); }); }
    return S.suiteOf[id] || (((S.D.tasks && S.D.tasks.tasks) || {})[id] || {}).suite;
  }
  function liveTasks() { var TD = (S.D.tasks && S.D.tasks.tasks) || {}, R = U.retired_tasks || []; return Object.keys(TD).filter(function (id) { return R.indexOf(id) < 0; }); }
  function suiteTasks(su) { return liveTasks().filter(function (id) { return suiteOf(id) === su; }); }
  function suiteOrder() {
    var seen = {}, out = [];
    SUL().forEach(function (e) { if (suiteTasks(e.suite).length && !seen[e.suite]) { seen[e.suite] = 1; out.push(e.suite); } });
    liveTasks().forEach(function (id) { var su = suiteOf(id); if (!seen[su]) { seen[su] = 1; out.push(su); } });
    return out;
  }
  function tallyOf(id) { var r = ((S.D.tasks && S.D.tasks.tasks) || {})[id]; return (r && r.tally) || "scored"; }
  function tallyL(x) { return x === "interface-check" ? L("tl_check") : x === "not-counted" ? L("tl_notcounted") : ""; }
  function suiteClip(su) { var e = SU(su), ids = suiteTasks(su), id = e && e.cover; if (!id || ids.indexOf(id) < 0) id = ids[0]; return id; }
  function nTasks(n) { return n === 1 ? L("tp_task_1") : fmt("tp_tasks_n", { n: n }); }
  function coverSuites() { return suiteOrder().filter(function (su) { return !!SU(su); }); }
  function TDx() { return (S.D.task_details && S.D.task_details.tasks) || {}; }
  function TR(id) { return ((S.D.tasks && S.D.tasks.tasks) || {})[id] || null; }
  function suiteInfo(s) { var e = SU(s); if (e) return e; return ((S.D.task_details && S.D.task_details.suites) || {})[s] || { name: { en: s }, desc: null }; }
  function catOf(id) { var r = TR(id); return r ? r.category : null; }
  function AG() { return (S.D.tasks && S.D.tasks.agents) || []; }
  function agentName(k) { var r = ((S.D.leaderboard && S.D.leaderboard.rows) || []).filter(function (x) { return x.key === k; })[0]; if (r) return r.agent; var a = AG().filter(function (x) { return x.key === k; })[0]; return a ? a.name : k; }
  function agentId(k) { var a = ((S.D.tasks && S.D.tasks.agents) || []).filter(function (x) { return x.key === k; })[0]; return a ? a.id : k; }
  function fmtNum(v) { if (v == null) return "–"; var a = Math.abs(v); return a >= 1000 ? Math.round(v).toLocaleString("en-US") : a >= 10 ? v.toFixed(1) : v.toFixed(2); }
  function agentColor(k) { return U.agent_colors[agentId(k)] || "#8F929C"; }
  function fmt(k, o) { var s = L(k); for (var x in o) s = s.split("{" + x + "}").join(o[x]); return s; }
  function tagL(v) { var m = U.tag_labels || {}; return m[v] ? t(m[v]) : v; }
  function secs(s) { if (s == null) return "–"; s = +s; if (s % 60 === 0 && s >= 60) return (s / 60) + " min"; return s + " s"; }
  function tdName(id) { var d = TDx()[id]; var f = findTask(id); return f ? t(f.task.name) : (d ? t(d.name) : taskName(id)); }
  // the counts every page agrees on: tasks in data/tasks.json (scored, interface checks, not counted), suites, agents, trials, rounds
  function totals() {
    if (S.tot) return S.tot;
    var ids = liveTasks(), sc = ids.filter(function (id) { return tallyOf(id) === "scored"; }).length;
    var R = (S.D.runs && S.D.runs.tasks) || {}, nT = 0, nR = 0, sec = 0;
    Object.keys(R).forEach(function (id) {
      var len = (TDx()[id] || {}).round_s || 0;
      (R[id].trials || []).forEach(function (tr) { nT++; nR += tr.rounds.length; sec += tr.rounds.length * len; });
    });
    // the benchmark's task set (data/suites.json counts) includes the newest tasks, listed on their suites without trials yet
    var C = (S.D.suites && S.D.suites.counts) || {}, up = 0;
    SUL().forEach(function (e) { up += (e.upcoming || []).length; });
    S.tot = { tasks: C.task_directories || ids.length + up, scored: C.scored || sc, live: ids.length, liveScored: sc, suites: coverSuites().length, agents: AG().length, trials: nT, rounds: nR, hours: Math.round(sec / 3600),
      cats: U.cat_order.length, board: (S.D.leaderboard && S.D.leaderboard.tasks_summed) || sc };
    return S.tot;
  }
  // an agent's mean per-task relative score over a set of scored tasks (data/tasks.json, rel = its share of wins on the task)
  function meanRel(ids) {
    var out = {};
    AG().forEach(function (a) {
      var s = 0, n = 0;
      ids.forEach(function (id) { var r = TR(id); if (!r || r.tally !== "scored") return; var x = r.agents && r.agents[a.key]; if (x && x.rel != null) { s += x.rel; n++; } });
      out[a.key] = n ? { v: s / n, n: n } : null;
    });
    return out;
  }

  /* ---------- shared tiles ---------- */
  // one suite = one tile: its cover task's clip (poster, plays on hover), name and task count; opens the suite's page
  function suiteCard(su, desc) {
    var si = suiteInfo(su), id = suiteClip(su), c = S.byTask && S.byTask[id], k = suiteTasks(su).length + ((SU(su) || {}).upcoming || []).length;
    return '<a class="su" href="' + esc(P.suite(su)) + '" data-su="' + esc(su) + '"><span class="sum' + (/^robot-/.test(id) ? " rb" : "") + '">' + (c && c.poster ? '<img loading="lazy" alt="" src="' + esc(asset(c.poster)) + '">' + vid(c, true) : '<span class="noimg"></span>') +
      '</span><span class="sub2"><b>' + esc(t(si.name)) + '</b><i>' + esc(nTasks(k)) + "</i>" + (desc && si.desc ? "<span>" + esc(t(si.desc)) + "</span>" : "") + "</span></a>";
  }
  // the scoring label on a card; the CS2 map tasks are shown plainly, without one (owner, 12-07)
  function cardTally(id) { return /^cs2-/.test(id) && tallyOf(id) === "not-counted" ? "" : tallyL(tallyOf(id)); }
  // "Round 2 · Dust II": the CS2 rounds carry their map (data/runs.json)
  var MAPS = { de_dust2: "Dust II", de_mirage: "Mirage", de_inferno: "Inferno", de_nuke: "Nuke" };
  function featuredRound(id) {
    var T = RUNS(id), f = T && T.featured; if (!f) return null;
    var tr = (T.trials || []).filter(function (x) { return x.slug === f.slug; })[0]; if (!tr) return null;
    var r = tr.rounds.filter(function (x) { return x.k === f.k; })[0];
    return r ? { tr: tr, r: r } : null;
  }
  function roundL(r) { return fmt("rn_round", { k: r.k }) + (r.map ? " · " + (MAPS[r.map] || r.map) : ""); }
  function tkCard(id) {
    var d = TDx()[id] || {}, clip = S.byTask && S.byTask[id], tl = cardTally(id);
    return '<a class="tk tkl" href="' + esc(P.task(id)) + '" data-id="' + esc(id) + '"><span class="tkm' + (/^robot-/.test(id) ? " rb" : "") + '">' + (clip && clip.poster ? '<img loading="lazy" alt="" src="' + esc(asset(clip.poster)) + '">' + vid(clip, true) : '<span class="noimg"></span>') + "</span>" +
      '<span class="tkb"><b>' + esc(tdName(id)) + '</b><span class="tks1">' + esc(t(d.summary)) + "</span>" + '<span class="tkc2">' + (tl ? '<i class="tly">' + esc(tl) + "</i>" : "") + "</span>" + "</span></a>";
  }
  // a ranked bar list: rows [{key, v (0-1), lo, hi, sub}] with the agent's colour; shared by the home board, suite and task results
  function bars(rows, opts) {
    opts = opts || {};
    var list = rows.filter(function (r) { return r.v != null; }).sort(function (a, b) { return a.rank != null && b.rank != null ? a.rank - b.rank : b.v - a.v; });
    if (!list.length) return "";
    var rank = 0, prev = null;
    return '<div class="rbars' + (opts.cls ? " " + opts.cls : "") + '">' + list.map(function (r, i) {
      if (r.v !== prev) { rank = i + 1; prev = r.v; }
      if (r.rank != null) rank = r.rank;
      var a = AG().filter(function (x) { return x.key === r.key; })[0] || {};
      a = { name: agentName(r.key), harness: a.harness };
      return '<div class="br"' + (opts.open ? ' role="button" tabindex="0" aria-expanded="false" data-k="' + esc(r.key) + '"' : "") + '><span class="rk">' + rank + '</span><span class="nm"><i class="dot" style="background:' + agentColor(r.key) + '"></i><span class="an">' + esc(a.name) + "</span>" +
        (a.harness ? "<small>" + esc(a.harness) + "</small>" : "") + (opts.open ? '<span class="chev" aria-hidden="true"></span>' : "") + '</span><span class="tr"><i class="fl" style="width:' + (r.v * 100).toFixed(1) + '%;background:' + agentColor(r.key) + '"></i>' +
        (r.lo != null ? '<i class="ci" style="left:' + (r.lo * 100).toFixed(1) + "%;width:" + Math.max(0.5, (r.hi - r.lo) * 100).toFixed(1) + '%"></i>' : "") + '</span><b class="vv">' + r.v.toFixed(2) + "</b>" +
        (r.sub ? '<span class="bsub">' + esc(r.sub) + "</span>" : "") + "</div>";
    }).join("") + '<div class="bax"><span></span><span class="ticks">' + [0, 0.25, 0.5, 0.75, 1].map(function (v) { return '<i style="left:' + v * 100 + '%">' + (v === 0 ? "0" : v === 1 ? "1" : String(v).slice(1)) + "</i>"; }).join("") + "</span><span></span></div></div>";
  }

  /* ---------- home ---------- */
  function hero() {
    // the wordmark and, under it, the rest of the paper title; then the links; behind it the task wall
    var full = t(((S.D.content && S.D.content.meta) || {}).title) || "ChronOS: Real-Time Computer Use at the Human Interface";
    var mm = full.match(/^\s*[^:：]+\s*[:：]\s*(.+)$/), sub = mm ? mm[1] : "";
    var btns = linkBtns(true) + '<a class="btn" href="' + esc(P.lb()) + '">' + IC.lb + esc(L("hero_lb")) + "</a>" +
      '<a class="btn" href="' + esc(P.suites()) + '">' + IC.grid + esc(L("hero_suites")) + "</a>";
    return '<section class="hero" id="top">' + heroWall() +
      '<div class="hero-c"><h1 class="title">Chron<em>OS</em>' + (sub ? '<span class="lede">' + esc(sub) + "</span>" : "") + "</h1>" +
      '<div class="btns">' + btns + "</div></div></section>";
  }
  // data/wall.json (scripts/make_wall.py): a cols x rows grid of task tiles, encoded as block x block videos.
  // The wall is decorative (aria-hidden, no links or focus stops inside); a click on a tile opens that task (wire()).
  function heroWall() {
    var W = S.D.wall; if (!W || !W.tiles) return "";
    var bc = W.bc || W.block, br = W.br || W.block, nbc = W.cols / bc, nbr = W.rows / br, Qz = W.quiet || [-1, -1, -1, -1];
    // the middle block columns load first; with more than two block columns the outer ones load lazily (off-screen on phones)
    var blocks = W.blocks.map(function (b, i) {
      var outer = nbc > 2 && (i % nbc === 0 || i % nbc === nbc - 1);
      return '<div class="wbk"><img alt="" ' + (outer ? 'loading="lazy"' : 'fetchpriority="high"') + ' src="' + BASE + "assets/wall/" + b + '.jpg"><video class="wv" muted loop playsinline preload="none" data-src="' + BASE + "assets/wall/" + b + '.mp4"></video></div>';
    }).join("");
    var tiles = W.tiles.map(function (id, i) {
      var r = Math.floor(i / W.cols), c = i % W.cols, q = r >= Qz[0] && r <= Qz[1] && c >= Qz[2] && c <= Qz[3];
      return '<div class="wt' + (q ? " q" : "") + '" data-href="' + esc(P.task(id)) + '"><span>' + esc(taskName(id)) + "</span></div>";
    }).join("");
    return '<div class="wall" aria-hidden="true" style="--wc:' + W.cols + ";--wr:" + W.rows + ";--wbc:" + nbc + ";--wbr:" + nbr + '"><div class="wblk">' + blocks + '</div><div class="wtil">' + tiles + "</div></div>";
  }
  // the agents' harnesses, from data/tasks.json: "Codex and Claude Code"
  function harnesses() { var hs = []; AG().forEach(function (a) { if (a.harness && hs.indexOf(a.harness) < 0) hs.push(a.harness); }); return hs.length > 1 ? hs.slice(0, -1).join(", ") + " and " + hs[hs.length - 1] : hs.join(""); }
  // the benchmark in numbers, every one counted from the data
  function statement() {
    var T = totals();
    function n(v, k, sub) { return '<div class="cnt"><dt>' + int(v) + "</dt><dd>" + esc(L(k)) + (sub ? "<small>" + esc(sub) + "</small>" : "") + "</dd></div>"; }
    return '<section class="sec counts" id="numbers"><div class="in"><dl class="cntrow rv">' +
      n(T.scored, "n_scored", fmt("n_scored_sub", { all: T.tasks, r: T.live })) + n(T.suites, "n_suites", fmt("n_suites_sub", { c: T.cats })) + n(T.agents, "n_agents", fmt("n_agents_sub", { h: harnesses() })) +
      n(T.trials, "n_trials", fmt("n_trials_sub", { r: int(T.rounds) })) + n(T.hours, "n_hours", L("n_hours_sub")) + "</dl>" +
      '<p class="cntnote rv">' + esc(fmt("nums_line", { n: T.board })) + "</p></div></section>";
  }
  // the leaderboard on the home page: overall or one category at a time; a click on an agent shows its categories
  function homeBoard() {
    var lb = S.D.leaderboard; if (!lb || !lb.rows) return "";
    var keys = ["overall"].concat(U.cat_order.filter(function (c) { return lb.categories && lb.categories[c]; }));
    return '<section class="sec" id="leaderboard"><div class="in">' + sechead("", esc(L("h_lb_home")), "") +
      '<div class="picker rv" role="group" aria-label="' + esc(L("lb_view")) + '" id="hbset">' + keys.map(function (k) {
        return '<button type="button" data-c="' + k + '" aria-pressed="' + (k === (S.hb || "overall")) + '">' + esc(k === "overall" ? L("lb_overall") : catName(k)) + "</button>";
      }).join("") + "</div>" + '<div id="hbslot" class="rv">' + homeBoardRows() + "</div>" + more(P.lb(), L("lb_full")) + "</div></section>";
  }
  function homeBoardRows() {
    var lb = S.D.leaderboard, c = S.hb || "overall", rows, n;
    if (c === "overall") { rows = lb.rows.map(function (r) { return { key: r.key, v: r.score, lo: r.lo, hi: r.hi, rank: r.rank }; }); n = lb.tasks_summed; }
    else { rows = lb.categories[c].rows.map(function (r) { return { key: r.key, v: r.score, lo: r.lo, hi: r.hi, rank: r.rank }; }); n = lb.categories[c].tasks; }
    return '<p class="boardnote">' + esc(c === "overall" ? fmt("hb_desc", { n: n, s: totals().liveScored }) : fmt("hb_desc_c", { n: n, c: catName(c) })) + "</p>" + bars(rows, { open: c === "overall", cls: "hbars" }) +
      (c === "overall" ? '<p class="tip">' + esc(L("hb_hint")) + "</p>" : "");
  }
  function agentCats(k) {
    var r = (S.D.leaderboard.rows || []).filter(function (x) { return x.key === k; })[0]; if (!r) return "";
    return '<div class="bdet">' + U.cat_order.map(function (c) {
      var v = (r.cats || {})[c]; if (v == null) return "";
      return '<div class="bdr"><span>' + esc(catName(c)) + '</span><span class="tr"><i class="fl" style="width:' + (v * 100).toFixed(1) + "%;background:" + agentColor(k) + '"></i></span><b>' + v.toFixed(2) + "</b></div>";
    }).join("") + "</div>";
  }
  // what the tasks are like: the nine categories, then how the tasks spread over interface, input, decision window and opponent
  function diversity() {
    var ids = liveTasks(), D = TDx();
    var cats = U.cat_order.map(function (c) {
      var n = ids.filter(function (id) { return catOf(id) === c; }).length;
      return n ? '<div class="dvc"><b>' + esc(catName(c)) + "</b><i>" + n + "<small>" + esc(nTasks(n).replace(/^\d+\s*/, "")) + "</small></i></div>" : "";
    }).join("");
    function axis(key, k, multi) {
      var cnt = {}, tot = 0;
      ids.forEach(function (id) { var g = (D[id] || {}).tags || {}, v = g[key]; if (v == null) return; (multi ? v : [v]).forEach(function (x) { cnt[x] = (cnt[x] || 0) + 1; }); tot++; });
      var ks = Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; });
      if (!ks.length) return "";
      var sum = 0; ks.forEach(function (x) { sum += cnt[x]; });
      // a thin bar split in proportion to the counts, then a plain key with the counts (statistics, nothing to click)
      var bar = '<div class="daxbar" aria-hidden="true">' + ks.map(function (x, i) { return '<i style="flex:' + cnt[x] + ";--i:" + i + '"></i>'; }).join("") + "</div>";
      return '<div class="dax"><h3>' + esc(L(k)) + "</h3>" + bar + '<div class="dst">' + ks.map(function (x, i) {
        return '<span class="ds" style="flex:' + cnt[x] + ";--i:" + i + '" title="' + esc(tagL(x) + ": " + cnt[x]) + '"><b>' + esc(tagL(x)) + "</b><i>" + cnt[x] + "</i></span>";
      }).join("") + "</div></div>";
    }
    return '<section class="sec" id="diversity"><div class="in">' + sechead("", esc(L("h_div")), fmt("div_sub", { n: ids.length, c: U.cat_order.length })) +
      '<div class="dvg rv">' + cats + "</div>" + '<div class="daxes rv">' + axis("interface", "td_iface") + axis("input", "td_input", true) + axis("decision_window", "td_window") + axis("time_pressure", "td_pressure") + axis("opponent", "td_opp") + "</div></div></section>";
  }
  function suitesSec() {
    return '<section class="sec" id="suites"><div class="in">' + sechead("", esc(L("h_suites_home")), fmt("tp_sub", { n: totals().scored, s: totals().suites })) +
      '<div class="sug rv">' + coverSuites().map(function (su) { return suiteCard(su); }).join("") + "</div></div></section>";
  }
  function howSec() {
    var wb = sec("what_we_built");
    return '<section class="sec" id="how"><div class="in">' + sechead("", esc(L("h_how_home")), wb && wb.lead ? t(wb.lead) : "") + FG.teaser() + '<p class="figcap">' + esc(t(U.fig_cap.teaser)) + "</p>" + more(P.how(), L("how_more")) + "</div></section>";
  }
  function homePage() { return hero() + statement() + homeBoard() + diversity() + suitesSec() + howSec(); }

  /* ---------- leaderboard page ---------- */
  function lbTabs() {
    var lb = S.D.leaderboard || {}, cs = lb.categories || {};
    var keys = ["overall"].concat(U.cat_order.filter(function (c) { return cs[c]; }));
    return '<div class="lbtabs" role="tablist">' + keys.map(function (k) {
      var n = k === "overall" ? (lb.tasks_summed || "") : cs[k].tasks;
      return '<button type="button" role="tab" class="lbt" data-c="' + k + '" aria-selected="' + ((S.lbcat || "overall") === k) + '">' + esc(k === "overall" ? L("lb_overall") : catName(k)) + (n ? '<span class="n">' + n + "</span>" : "") + "</button>";
    }).join("") + "</div>";
  }
  function lbTable() {
    var lb = S.D.leaderboard; if (!lb || !lb.rows || !lb.rows.length) return "";
    var cats = U.cat_order, k = S.sort, dir = S.dir, cat = S.lbcat || "overall";
    var base = lb.rows;
    if (cat !== "overall" && lb.categories && lb.categories[cat]) {
      var byKey = {}; lb.rows.forEach(function (r) { byKey[r.key] = r; });
      base = lb.categories[cat].rows.map(function (cr) { var r = byKey[cr.key] || {}; return { key: cr.key, agent: r.agent || cr.key, harness: r.harness || "", rank: cr.rank, score: cr.score, lo: cr.lo, hi: cr.hi, round1: null, last_round: null, cats: r.cats || {} }; });
    }
    var rows = base.slice().sort(function (a, b) {
      var va = k.indexOf("cat:") === 0 ? (a.cats || {})[k.slice(4)] : a[k], vb = k.indexOf("cat:") === 0 ? (b.cats || {})[k.slice(4)] : b[k];
      if (typeof va === "string") return dir * va.localeCompare(vb);
      return dir * ((va == null ? -9 : va) - (vb == null ? -9 : vb));
    });
    function th(key, label, cls, tip) { var on = k === key; return '<th class="' + (cls || "") + (on ? " on" : "") + '" data-sort="' + key + '"' + (tip ? ' title="' + esc(tip) + '"' : "") + ' scope="col" aria-sort="' + (on ? (dir > 0 ? "ascending" : "descending") : "none") + '"><button type="button" class="thb">' + label + (on ? '<span class="ar" aria-hidden="true">' + (dir > 0 ? "↑" : "↓") + "</span>" : "") + "</button></th>"; }
    function f2(v) { return v == null ? "–" : Number(v).toFixed(2); }
    function heat(v, sel) { if (v == null) return '<td class="hm' + (sel ? " sel" : "") + '">–</td>'; var p = Math.max(0, Math.min(1, (v - 0.1) / 0.8)); return '<td class="hm' + (sel ? " sel" : "") + '" style="--p:' + Math.round(p * 100) + '%"' + (p > 0.6 ? " data-hi" : "") + ">" + f2(v) + "</td>"; }
    var head = "<tr>" + th("rank", esc(L("lb_rank"))) + th("agent", esc(L("lb_agent"))) + th("harness", esc(L("lb_harness"))) + th("score", esc(L("lb_score"))) + (cat === "overall" ? th("last_round", esc(L("lb_rounds"))) : "") +
      cats.map(function (c) { return th("cat:" + c, esc((U.cat_col || {})[c] || catName(c)), "hmh" + (c === cat ? " sel" : ""), catName(c)); }).join("") + "</tr>";
    var body = rows.map(function (r) {
      var d = (r.last_round != null && r.round1 != null) ? r.last_round - r.round1 : 0;
      return '<tr class="' + (r.rank === 1 ? "first" : "") + (S.lbhl && (S.lbhl === r.key || S.lbhl === r.agent) ? " hl" : "") + '"><td class="rk">' + r.rank + '</td><td class="ag"><span class="rkm">' + r.rank + "</span>" + esc(r.agent) + '</td><td class="hn">' + esc(r.harness) + "</td>" +
        '<td class="sc"><div class="scw"><span class="bar" title="95% CI ' + f2(r.lo) + "–" + f2(r.hi) + '"><span class="fill" style="width:' + (r.score * 100) + '%"></span><span class="ci" style="left:' + (r.lo * 100) + "%;width:" + Math.max(0.6, (r.hi - r.lo) * 100) + '%"></span><span class="pt" style="left:' + (r.score * 100) + '%"></span></span><b>' + f2(r.score) + "</b></div></td>" +
        (cat === "overall" ? '<td class="rd">' + f2(r.round1) + ' → <b class="' + (d > 0.005 ? "up" : d < -0.005 ? "dn" : "") + '">' + f2(r.last_round) + "</b></td>" : "") +
        cats.map(function (c) { return heat((r.cats || {})[c], c === cat); }).join("") + "</tr>";
    }).join("");
    return '<div class="lbwrap rv on"><div class="lbsx"><div class="lbscroll"><table class="lb"><thead>' + head + "</thead><tbody>" + body + "</tbody></table></div></div>" +
      '<div class="lbfoot"><span>' + esc(cat === "overall" ? fmt("lb_note", { n: totals().board, s: totals().liveScored }) : L("lb_cat_note") + " " + fmt("lb_note", { n: totals().board, s: totals().liveScored })) + '</span><span class="k">0.1 <span class="ramp"></span> 0.9 · ' + esc(L("lb_sort")) + "</span></div></div>";
  }
  var CAPK = { overall: "leaderboard", capability: "capability_breakdown", rounds: "round_boards", human_ref: "human_reference", harness: "harness_ablation" };
  // suite by suite: each agent's mean relative score over a suite's scored tasks
  function suiteMatrix() {
    var ss = coverSuites().filter(function (su) { return suiteTasks(su).some(function (id) { return tallyOf(id) === "scored"; }); });
    var ags = ((S.D.leaderboard && S.D.leaderboard.rows) || []).map(function (r) { return r.key; });
    if (!ags.length) return "";
    var M = {}; ss.forEach(function (su) { M[su] = meanRel(suiteTasks(su)); });
    function cell(o) { if (!o) return '<td class="hm">–</td>'; var p = Math.max(0, Math.min(1, (o.v - 0.1) / 0.8)); return '<td class="hm" style="--p:' + Math.round(p * 100) + '%"' + (p > 0.6 ? " data-hi" : "") + ">" + o.v.toFixed(2) + "</td>"; }
    return '<div class="lbwrap rv"><div class="lbsx"><div class="lbscroll"><table class="lb sm2"><thead><tr><th scope="col">' + esc(L("td_suite")) + "</th>" + ags.map(function (k) { return '<th scope="col" class="hmh"><i class="dot" style="background:' + agentColor(k) + '"></i>' + esc(agentName(k)) + "</th>"; }).join("") + "</tr></thead><tbody>" +
      ss.map(function (su) {
        var n = suiteTasks(su).filter(function (id) { return tallyOf(id) === "scored"; }).length;
        return '<tr><td class="ag"><a href="' + esc(P.suite(su)) + '">' + esc(t(suiteInfo(su).name)) + "</a><small>" + esc(fmt("sm_n", { n: n })) + "</small></td>" + ags.map(function (k) { return cell(M[su][k]); }).join("") + "</tr>";
      }).join("") + '</tbody></table></div></div><div class="lbfoot"><span>' + esc(L("sm_note")) + '</span><span class="k">0.1 <span class="ramp"></span> 0.9</span></div></div>';
  }
  function findingsBlock() {
    var fd = (S.D.findings_detail && S.D.findings_detail.findings) || [];
    if (!fd.length) return "";
    return '<section class="sec" id="findings"><div class="in">' + sechead("", esc(L("h_findings")), L("findings_note")) +
      '<div class="finds">' + fd.map(function (f) {
        return '<article class="find rv"><div class="v">' + esc(f.value) + '</div><div class="l">' + esc(t(f.label)) + '</div><div class="d">' + esc(t(f.detail)) + "</div></article>";
      }).join("") + "</div></div></section>";
  }
  function leaderboardPage() {
    var tabs = U.fig_tabs;
    return pagehead(L("nav_results"), L("h_results"), fmt("lb_note", { n: totals().board, s: totals().liveScored })) +
      '<section class="sec tight" id="board"><div class="in">' + lbTabs() + '<div id="lbslot">' + lbTable() + "</div></div></section>" +
      '<section class="sec" id="by-suite"><div class="in">' + sechead("", esc(L("h_by_suite")), L("sub_by_suite")) + suiteMatrix() + "</div></section>" +
      '<section class="sec" id="figures"><div class="in">' + sechead("", esc(L("eb_figs")), "") +
      '<div class="tabs" role="tablist" aria-label="' + esc(L("eb_figs")) + '">' + tabs.map(function (x, i) { return '<button class="tab" role="tab" type="button" data-t="' + i + '" aria-selected="' + (i === S.tab) + '">' + esc(t(x.label)) + "</button>"; }).join("") + "</div>" +
      tabs.map(function (x, i) { return '<div class="tabpanel" role="tabpanel"' + (i === S.tab ? "" : " hidden") + ">" + FG[x.fig]() + '<p class="figcap">' + esc(t(U.fig_cap[CAPK[x.fig]] || "")) + "</p></div>"; }).join("") + "</div></section>" +
      findingsBlock();
  }

  /* ---------- suites page, suite page ---------- */
  function suitesPage() {
    return pagehead(L("tp_eb"), L("tp_h"), fmt("tp_sub", { n: totals().scored, s: totals().suites })) +
      '<section class="sec tight"><div class="in"><div class="sug" id="sugrid">' + coverSuites().map(function (su) { return suiteCard(su, true); }).join("") + "</div></div></section>";
  }
  function suitePage(su) {
    var ss = coverSuites(), i = ss.indexOf(su);
    if (i < 0) return notFound(L("su_notfound"));
    var si = suiteInfo(su), ids = suiteTasks(su), up = (SU(su) || {}).upcoming || [], id = suiteClip(su), c = S.byTask && S.byTask[id];
    var prev = i > 0 ? [P.suite(ss[i - 1]), t(suiteInfo(ss[i - 1]).name)] : null, next = i < ss.length - 1 ? [P.suite(ss[i + 1]), t(suiteInfo(ss[i + 1]).name)] : null;
    var cats = {}; ids.forEach(function (x) { var k = catOf(x); if (k) cats[k] = 1; });
    var nS = ids.filter(function (x) { return tallyOf(x) === "scored"; }).length, nT = 0, nR = 0;
    ids.forEach(function (x) { var r = RUNS(x); (r && r.trials || []).forEach(function (tr) { nT++; nR += tr.rounds.length; }); });
    function fact(k, v) { return v ? "<tr><th>" + esc(L(k)) + "</th><td>" + v + "</td></tr>" : ""; }
    var facts = '<table class="facts">' + fact("f_tasks", esc(nTasks(ids.length + up.length)) + " · " + esc((function (n) { return n === nS ? fmt("f_scored", { n: n }) : fmt("f_scored_rec", { n: n, r: nS }); })((SU(su) || {}).scored != null ? SU(su).scored : nS))) +
      fact("f_cats", Object.keys(cats).map(function (k) { return esc(catName(k)); }).join(" · ")) +
      fact("f_runs", nT ? esc(fmt("rn_count", { t: int(nT), r: int(nR) })) : "") + "</table>";
    var M = meanRel(ids), res = bars(AG().map(function (a) { var o = M[a.key]; return { key: a.key, v: o ? o.v : null }; }), { cls: "sb" });
    return '<header class="phead suh"><div class="in"><div class="suhg"><div>' + crumb([[L("td_back"), P.suites()], [t(si.name)]]) +
      '<p class="eb">' + esc(L("su_eb")) + '</p><h1 class="h2">' + esc(t(si.name)) + "</h1>" + (si.desc ? '<p class="sub">' + esc(t(si.desc)) + "</p>" : "") + facts + "</div>" +
      (c ? '<div class="sucov"><div class="vpv"><video class="tdv" muted loop autoplay playsinline poster="' + esc(asset(c.poster)) + '" src="' + esc(asset(c.mp4)) + '"></video></div><p class="figcap"><a class="sucl" href="' + esc(P.task(id)) + '">' + esc(tdName(id)) + ' <span aria-hidden="true">→</span></a></p></div>' : "") +
      "</div></div></header>" +
      (res ? '<section class="sec tight" id="results"><div class="in">' + sechead("", esc(L("su_results")), fmt("su_results_sub", { n: nS })) + res + more(P.lb("by-suite"), L("lb_full")) + "</div></section>" : "") +
      '<section class="sec" id="tasks"><div class="in">' + sechead("", esc(L("su_tasks")), nTasks(ids.length + up.length)) +
      '<div class="tks">' + ids.map(tkCard).join("") + "</div>" +
      // tasks without a recorded round yet: one plain line under the grid, not empty cards
      (up.length ? '<p class="tkupl"><b>' + esc(L("su_upnext")) + "</b> " + up.map(function (u) { return esc(t(u.name)); }).join(" · ") + "</p>" : "") + pager(prev, next, "su_prev", "su_next", (i + 1) + " / " + ss.length) + "</div></section>";
  }

  /* ---------- task page, run page ---------- */
  function crumb(parts) {
    return '<p class="crumb">' + parts.map(function (p) { return p[1] ? '<a href="' + p[1] + '">' + esc(p[0]) + "</a>" : "<span>" + esc(p[0]) + "</span>"; }).join("<span>/</span>") + "</p>";
  }
  function pager(prev, next, pl, nl, mid) {
    return '<nav class="tdpn">' + (prev ? '<a href="' + prev[0] + '"><span>← ' + esc(L(pl)) + "</span><b>" + esc(prev[1]) + "</b></a>" : "<span></span>") +
      '<span class="tdpos">' + esc(mid || "") + "</span>" + (next ? '<a class="nx" href="' + next[0] + '"><span>' + esc(L(nl)) + " →</span><b>" + esc(next[1]) + "</b></a>" : "<span></span>") + "</nav>";
  }
  function RUNS(id) { var R = S.D.runs && S.D.runs.tasks; return (R && R[id]) || null; }
  function roundSrc(tr, r, ext) { var R = S.D.runs; return R.base + R.prefix + "/" + tr.h + "/" + tr.slug + "/round" + r.k + "." + ext + "?v=" + encodeURIComponent(r.v); }
  function roundTile(tr, r, label) {
    if (!r.v) return '<figure class="rd nov"><figcaption>' + label + "</figcaption></figure>";
    return '<figure class="rd"><button type="button" class="rdv" data-src="' + esc(roundSrc(tr, r, "mp4")) + '" aria-label="' + esc(L("rn_play") + " · " + label.replace(/<[^>]+>/g, "")) + '">' +
      '<img loading="lazy" alt="" src="' + esc(roundSrc(tr, r, "jpg")) + '"><span class="rdp" aria-hidden="true"></span></button><figcaption>' + label + "</figcaption></figure>";
  }
  function oppL(tr) {
    if (!tr.opp || !tr.opp.length) return "";
    return " · " + fmt("rn_vs", { a: tr.opp.map(function (o) { return /idle/.test(o) ? L("rn_idle") : /random/.test(o) ? L("rn_random") : agentName(o); }).join(", ") });
  }
  function scoreL(v) { return '<b class="rsc">' + esc(v != null && v === Math.round(v) ? Math.round(v).toLocaleString("en-US") : fmtNum(v)) + "</b>"; }
  function trialsBlock(id) {
    var T = RUNS(id); if (!T || !T.trials || !T.trials.length) return "";
    var mode = S.rsort || "agent", nR = 0;
    T.trials.forEach(function (tr) { nR += tr.rounds.length; });
    var count = T.trials.length === 1 ? fmt("rn_count1", { r: nR }) : fmt("rn_count", { t: T.trials.length, r: nR });
    var body;
    if (mode === "score") {
      var all = [];
      T.trials.forEach(function (tr) { tr.rounds.forEach(function (r) { all.push([tr, r]); }); });
      all.sort(function (a, b) { var x = a[1].score, y = b[1].score; return (y == null ? -Infinity : y) - (x == null ? -Infinity : x); });
      body = '<div class="rnr flat">' + all.map(function (p) {
        return roundTile(p[0], p[1], '<span class="rdl"><i class="dot" style="background:' + agentColor(p[0].agent) + '"></i>' + esc(agentName(p[0].agent)) + "</span>" +
          '<span class="rdm"><a href="' + esc(P.run(p[0].slug)) + '">' + esc(fmt("rn_trial", { n: p[0].n }) + oppL(p[0])) + "</a> · " + esc(roundL(p[1])) + "</span>" + scoreL(p[1].score));
      }).join("") + "</div>";
    } else {
      var groups = [], at = {};
      T.trials.forEach(function (tr) { if (at[tr.agent] == null) { at[tr.agent] = groups.length; groups.push([tr.agent, []]); } groups[at[tr.agent]][1].push(tr); });
      body = groups.map(function (g) {
        var a = AG().filter(function (x) { return x.key === g[0]; })[0] || {};
        return '<div class="rna"><h4><i class="dot" style="background:' + agentColor(g[0]) + '"></i>' + esc(agentName(g[0])) + (a.harness ? "<small>" + esc(a.harness) + "</small>" : "") + "</h4>" +
          g[1].map(function (tr) {
            return '<div class="rnt"><a class="rntl" href="' + esc(P.run(tr.slug)) + '">' + esc(fmt("rn_trial", { n: tr.n }) + oppL(tr)) + ' <span aria-hidden="true">→</span></a><div class="rnr">' +
              tr.rounds.map(function (r) { return roundTile(tr, r, '<span class="rdm">' + esc(roundL(r)) + "</span>" + scoreL(r.score)); }).join("") + "</div></div>";
          }).join("") + "</div>";
      }).join("");
    }
    return '<section class="rn" id="trials"><div class="rnh"><div><h3>' + esc(L("rn_h")) + '</h3><p class="note">' + esc(L("rn_sub")) + " " + esc(count) + "</p></div>" +
      '<div class="rns" role="group" aria-label="' + esc(L("rn_sort")) + '">' + [["agent", "rn_by_agent"], ["score", "rn_by_score"]].map(function (x) {
        return '<button type="button" class="chip" data-rsort="' + x[0] + '" aria-pressed="' + (mode === x[0]) + '">' + esc(L(x[1])) + "</button>";
      }).join("") + "</div></div>" + body + "</section>";
  }
  function findRun(slug) {
    var R = (S.D.runs && S.D.runs.tasks) || {};
    for (var id in R) { var tt = R[id].trials || []; for (var i = 0; i < tt.length; i++) if (tt[i].slug === slug) return { task: id, i: i, tr: tt[i], all: tt }; }
    return null;
  }
  function notFound(msg) {
    return pagehead("404", msg || L("nf_h"), "") + '<section class="sec tight"><div class="in"><p class="nfl"><a class="btn" href="' + esc(P.home()) + '">' + esc(L("nf_home")) + '</a> <a class="btn" href="' + esc(P.suites()) + '">' + esc(L("tp_h")) + "</a></p></div></section>";
  }
  function taskPage(id) {
    var d = TDx()[id], r = TR(id);
    if (!d || !r || (U.retired_tasks || []).indexOf(id) >= 0) return notFound(L("td_notfound"));
    var rsu = suiteOf(id), ids = suiteTasks(rsu);
    var i = ids.indexOf(id), prev = i > 0 ? ids[i - 1] : null, next = i < ids.length - 1 ? ids[i + 1] : null;
    var si = suiteInfo(rsu), clip = S.byTask && S.byTask[id];
    // the featured clip: the task's best round over every agent's trials (scripts/build_rounds.py); on the CS2 tasks a line
    // under it names the map only (owner: no agent/round/score next to the featured clip)
    var fr = featuredRound(id);
    var media = clip && clip.mp4 ? '<div class="' + (clip.tall ? "vpt" : "vpv") + '"><video class="tdv" controls autoplay muted loop playsinline' + (clip.poster ? ' poster="' + esc(asset(clip.poster)) + '"' : "") + ' src="' + esc(asset(clip.mp4)) + '"></video></div>' +
      (fr && fr.r.map ? '<p class="tdfc">' + esc(fmt("td_featured", { m: MAPS[fr.r.map] || fr.r.map })) + "</p>" : "") : "";
    function fact(k, v) { return v ? "<div><dt>" + esc(L(k)) + "</dt><dd>" + v + "</dd></div>" : ""; }
    var tg = d.tags || {};
    var facts = '<dl class="tdf">' + fact("td_suite", '<a href="' + esc(P.suite(rsu)) + '">' + esc(t(si.name)) + "</a>") + fact("f_cat", r.category ? esc(catName(r.category)) : "") +
      fact("td_tally", esc(cardTally(id))) + fact("td_rounds_f", esc(String(d.rounds))) + fact("td_round_len", esc(secs(d.round_s))) +
      fact("td_practice", d.practice_s ? esc(secs(d.practice_s)) : "") + fact("td_seats", d.seats > 1 ? esc(String(d.seats)) : "") + fact("td_iface", tg.interface ? esc(tagL(tg.interface)) : "") +
      fact("td_input", esc((tg.input || []).map(tagL).join(" · "))) + fact("td_window", tg.decision_window ? esc(tagL(tg.decision_window)) : "") + fact("td_pressure", tg.time_pressure ? esc(tagL(tg.time_pressure)) : "") +
      fact("td_opp", tg.opponent ? esc(tagL(tg.opponent)) : "") + "</dl>";
    function block(k, f) { var v = t(d[f]); return v ? '<div class="tdblk"><h3>' + esc(L(k)) + "</h3><p>" + esc(v) + "</p></div>" : ""; }
    // results on this task: each agent's relative score (share of wins against the field) and its mean raw round score
    var res = r.tally === "scored" ? bars(AG().map(function (a) { var x = r.agents && r.agents[a.key]; return { key: a.key, v: x ? x.rel : null, sub: x && x.mean != null ? fmt("td_mean", { v: fmtNum(x.mean) }) : "" }; }), { cls: "tb" }) : "";
    var pn = ids.length > 1 ? pager(prev ? [P.task(prev), tdName(prev)] : null, next ? [P.task(next), tdName(next)] : null, "td_prev", "td_next", fmt("td_of", { i: i + 1, n: ids.length })) : "";
    // like the suite page: a page head, then bands (the task and its results; every trial)
    return '<header class="phead td"><div class="in">' + crumb([[L("td_back"), P.suites()], [t(si.name), P.suite(rsu)], [tdName(id)]]) +
      '<h1 class="h2">' + esc(tdName(id)) + '</h1><p class="sub">' + esc(t(d.summary)) + "</p></div></header>" +
      '<section class="sec tight td" id="task"><div class="in"><div class="tdtop"><div class="tdmedia">' + media + "</div>" + facts + "</div>" +
      '<div class="tdbody">' + block("td_overview", "overview") + block("td_observe", "observe") + block("td_act", "act") + block("td_scoring", "scoring") + block("td_setup", "setup") + "</div>" +
      (res ? '<section class="tdres"><h3>' + esc(L("td_results")) + '</h3><p class="note">' + esc(L("td_results_sub")) + "</p>" + res + "</section>" : "") + "</div></section>" +
      '<section class="sec td tdtr"><div class="in"><div id="rnslot">' + trialsBlock(id) + "</div>" + pn + "</div></section>";
  }

  function runPage(slug) {
    var f = findRun(slug);
    if (!f) return notFound(L("rn_notfound"));
    var id = f.task, tr = f.tr, su = suiteOf(id), si = suiteInfo(su), nm = agentName(tr.agent), d = TDx()[id] || {};
    var a = AG().filter(function (x) { return x.key === tr.agent; })[0] || {};
    var lab = function (x) { return agentName(x.agent) + " · " + fmt("rn_trial", { n: x.n }); };
    var prev = f.i > 0 ? [P.run(f.all[f.i - 1].slug), lab(f.all[f.i - 1])] : null, next = f.i < f.all.length - 1 ? [P.run(f.all[f.i + 1].slug), lab(f.all[f.i + 1])] : null;
    var sc = tr.rounds.map(function (r) { return r.score; }).filter(function (v) { return v != null; });
    // each round's bar is scaled to the best round any agent scored on this task
    var top = 0; f.all.forEach(function (x) { x.rounds.forEach(function (r) { if (r.score != null && r.score > top) top = r.score; }); });
    function rbar(v) { return top > 0 && v != null && v >= 0 ? '<span class="rbar"><i style="width:' + (100 * v / top).toFixed(1) + "%;background:" + agentColor(tr.agent) + '"></i></span>' : ""; }
    var best = sc.length ? Math.max.apply(null, sc) : null, mean = sc.length ? sc.reduce(function (x, y) { return x + y; }, 0) / sc.length : null;
    function fact(k, v) { return v ? "<div><dt>" + esc(L(k)) + "</dt><dd>" + v + "</dd></div>" : ""; }
    var others = f.all.filter(function (x) { return x !== tr && x.agent === tr.agent; });
    var side = '<dl class="tdf">' + fact("rn_agent", '<i class="dot" style="background:' + agentColor(tr.agent) + '"></i>' + esc(nm)) + fact("lb_harness", esc(a.harness || "")) +
      fact("rn_trial_f", esc(String(tr.n))) + fact("rn_opp", tr.opp && tr.opp.length ? esc(oppL(tr).replace(/^ · /, "")) : "") +
      fact("td_rounds_f", esc(String(tr.rounds.length))) + fact("td_round_len", d.round_s ? esc(secs(d.round_s)) : "") +
      fact("rn_best", best != null ? esc(best === Math.round(best) ? String(best) : fmtNum(best)) : "") + fact("rn_mean", mean != null ? esc(fmtNum(mean)) : "") +
      fact("td_suite", '<a href="' + esc(P.suite(su)) + '">' + esc(t(si.name)) + "</a>") + "</dl>" +
      (others.length ? '<p class="note">' + esc(L("rn_same")) + " " + others.map(function (x) { return '<a href="' + esc(P.run(x.slug)) + '">' + esc(fmt("rn_trial", { n: x.n })) + "</a>"; }).join(" · ") + "</p>" : "");
    return '<section class="sec tp td"><div class="in">' + crumb([[L("td_back"), P.suites()], [t(si.name), P.suite(su)], [tdName(id), P.task(id)], [fmt("rn_trial", { n: tr.n })]]) +
      '<h1 class="h2">' + esc(tdName(id)) + '</h1><p class="sub"><i class="dot" style="background:' + agentColor(tr.agent) + '"></i>' + esc(nm) + " · " + esc(fmt("rn_trial", { n: tr.n }) + oppL(tr)) + "</p>" +
      (t(d.summary) ? '<p class="rnsum">' + esc(t(d.summary)) + ' <a class="lnk" href="' + esc(P.task(id)) + '">' + esc(L("tz_details")) + " →</a></p>" : "") +
      '<div class="rung"><div><h3 class="rnh3">' + esc(L("rn_rounds")) + '</h3><p class="note">' + esc(L("rn_rounds_sub")) + '</p><div class="rnr big">' + tr.rounds.map(function (r) { return roundTile(tr, r, '<span class="rdm">' + esc(roundL(r)) + "</span>" + scoreL(r.score) + rbar(r.score)); }).join("") + "</div>" +
      (top > 0 ? '<p class="note">' + esc(fmt("rn_scale", { v: fmtNum(top) })) + "</p>" : "") + "</div>" +
      '<aside class="runside">' + side + "</aside></div>" +
      pager(prev, next, "rn_prev", "rn_next", (f.i + 1) + " / " + f.all.length) + '<p class="tdback"><a class="lnk" href="' + esc(P.task(id, "trials")) + '">← ' + esc(L("rn_back")) + "</a></p></div></section>";
  }

  /* ---------- how page: the framework, the method figures and the citation ---------- */
  function howPage() {
    var s = sec("infra"), wb = sec("what_we_built");
    return pagehead(L("nav_how"), L("h_how"), wb && wb.lead ? t(wb.lead) : "") +
      '<section class="sec tight" id="framework"><div class="in">' + FG.teaser() + '<p class="figcap">' + esc(t(U.fig_cap.teaser)) + "</p></div></section>" +
      '<section class="sec" id="method"><div class="in">' + sechead("", esc(t(s && s.title) || L("eb_method")), s && s.lead ? t(s.lead) : "") +
      '<div class="method">' + U.method.map(function (m) { return '<div class="mrow"><h3 class="rv">' + esc(t(m.h)) + "</h3>" + FG[m.fig]() + '<p class="figcap">' + esc(t(U.fig_cap[m.fig])) + "</p></div>"; }).join("") + "</div></div></section>" +
      '<section class="sec" id="cite"><div class="in">' + sechead("", "BibTeX", "") + '<div class="bib rv"><pre id="bibtext">' + esc(U.bibtex) + '</pre><button class="copy" id="copy" type="button">' + esc(L("copy")) + "</button></div></div></section>";
  }

  /* ---------- chrome: nav, footer ---------- */
  var NAV = [["leaderboard", "nav_results", function () { return P.lb(); }], ["suites", "nav_tasks", function () { return P.suites(); }], ["how", "nav_how", function () { return P.how(); }]];
  var NAV_ON = { leaderboard: "leaderboard", suites: "suites", suite: "suites", task: "suites", run: "suites", how: "how" };
  function chrome() {
    $(".brand").setAttribute("href", P.home());
    $("#navlinks").innerHTML = NAV.map(function (x) { return '<a href="' + esc(x[2]()) + '"' + (NAV_ON[PAGE] === x[0] ? ' class="on" aria-current="page"' : "") + ">" + esc(L(x[1])) + "</a>"; }).join("");
    var ft = $("#footer");
    if (ft) ft.innerHTML = '<div class="in"><span>' + esc(L("footer")) + "</span><nav>" + NAV.map(function (x) { return '<a href="' + esc(x[2]()) + '">' + esc(L(x[1])) + "</a>"; }).join("") +
      '<a href="' + esc(P.how("cite")) + '">' + esc(L("nav_cite")) + "</a>" + linkBtns(false) + "</nav></div>";
  }
  var TITLE = { leaderboard: "nav_results", suites: "tp_h", how: "h_how" };
  function render() {
    FG = window.LDB_FIGS.make({ t: t, esc: esc, D: S.D, taskName: taskName, base: BASE, P: P });
    S.tot = null;
    chrome();
    var html, title = "";
    if (PAGE === "home") { html = homePage(); title = t(((S.D.content && S.D.content.meta) || {}).title) || "ChronOS"; }
    else if (PAGE === "leaderboard") { S.lbhl = Q.get("a"); html = leaderboardPage(); }
    else if (PAGE === "suites") html = suitesPage();
    else if (PAGE === "suite") { var su = Q.get("s") || Q.get("id") || ""; html = suitePage(su); if (SU(su)) title = t(suiteInfo(su).name); }
    else if (PAGE === "task") { var id = Q.get("t") || ""; html = taskPage(id); if (TR(id) && liveTasks().indexOf(id) >= 0) title = tdName(id); }
    else if (PAGE === "run") { var f = findRun(Q.get("r") || ""); html = runPage(Q.get("r") || ""); if (f) title = tdName(f.task) + " · " + agentName(f.tr.agent); }
    else if (PAGE === "how") html = howPage();
    else html = notFound();
    if (!title && TITLE[PAGE]) title = L(TITLE[PAGE]);
    document.title = PAGE === "home" ? title : (title ? title + " · " : "") + "ChronOS";
    var y = window.scrollY;
    $("#main").innerHTML = html;
    wire(); observe(document);
    if (S.rendered) window.scrollTo(0, y);
    S.rendered = true;
  }

  // ---------- media + reveal ----------
  var vio = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { var v = e.target; if (e.isIntersecting) { if (!v.hasAttribute("data-hover")) play(v); } else if (!v.paused) v.pause(); });
  }, { threshold: 0.15 }) : null;
  function play(v) { if (!v.getAttribute("src") && v.getAttribute("data-src")) v.src = v.getAttribute("data-src"); v.classList.add("on"); var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  var rio = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("on"); rio.unobserve(e.target); } });
  }, { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }) : null;
  function observe(root) {
    // the hero wall stays on its posters on phones, with reduced motion, or with Save-Data
    var still = (window.matchMedia && matchMedia("(max-width: 720px), (prefers-reduced-motion: reduce)").matches) || !!(navigator.connection && navigator.connection.saveData);
    $$("video[data-src]", root).forEach(function (v) {
      if (still && v.classList.contains("wv")) { v.remove(); return; }
      if (v.hasAttribute("data-hover")) return;
      if (vio) vio.observe(v); else play(v);
    });
    $$(".rv", root).forEach(function (el) { if (rio) rio.observe(el); else el.classList.add("on"); });
  }
  // tiles with a clip play it while hovered or focused (pointer devices only)
  var canHover = window.matchMedia ? window.matchMedia("(hover: hover) and (pointer: fine)").matches : false;
  function wireHover(root) {
    if (!canHover) return;
    $$(".su, .tk, .tz .tzv", root).forEach(function (b) {
      var v = $("video[data-src]", b); if (!v || b.__h) return; b.__h = true;
      b.addEventListener("mouseenter", function () { play(v); });
      b.addEventListener("mouseleave", function () { v.pause(); v.classList.remove("on"); });
      b.addEventListener("focus", function () { play(v); });
      b.addEventListener("blur", function () { v.pause(); v.classList.remove("on"); });
    });
  }

  // ---------- interactions ----------
  // a wide table on a narrow screen: a fade on the right edge until it is scrolled to the end
  function edge(sc) { sc.parentNode.classList.toggle("more", sc.scrollLeft + sc.clientWidth < sc.scrollWidth - 2); }
  function wireScroll() {
    $$(".lbscroll").forEach(function (sc) {
      if (!sc.__s) { sc.__s = true; sc.addEventListener("scroll", function () { edge(sc); }, { passive: true }); }
      edge(sc);
    });
    // one resize listener for the page, over whichever tables are on it now
    if (!S.rsz) { S.rsz = true; window.addEventListener("resize", function () { $$(".lbscroll").forEach(edge); }); }
  }
  function wireTable() {
    wireScroll();
    $$("table.lb th[data-sort]").forEach(function (h) {
      h.addEventListener("click", function () {
        var key = h.getAttribute("data-sort");
        if (S.sort === key) S.dir = -S.dir; else { S.sort = key; S.dir = (key === "rank" || key === "agent" || key === "harness") ? 1 : -1; }
        $("#lbslot").innerHTML = lbTable(); wireTable();
        var nb = $('#lbslot th[data-sort="' + key + '"] button'); if (nb) nb.focus();
      });
    });
  }
  function wireLbTabs() {
    $$(".lbt").forEach(function (b) {
      b.addEventListener("click", function () {
        S.lbcat = b.getAttribute("data-c");
        if (S.lbcat !== "overall" && S.sort === "last_round") S.sort = "rank";
        S.sort = "rank"; S.dir = 1;
        $$(".lbt").forEach(function (x) { x.setAttribute("aria-selected", String(x === b)); });
        $("#lbslot").innerHTML = lbTable(); wireTable();
      });
    });
  }
  function wireCharts() {
    $$("[data-chart]").forEach(function (ch) {
      $$(".lgi[data-a]", ch).forEach(function (b) {
        b.addEventListener("click", function () {
          var a = b.getAttribute("data-a"), on = b.getAttribute("aria-pressed") !== "true";
          b.setAttribute("aria-pressed", String(on));
          $$('[data-a="' + a + '"]:not(.lgi)', ch).forEach(function (el) { el.classList.toggle("off", !on); });
        });
      });
    });
  }
  function openClip(id) {
    var d = TDx()[id] || {}, clip = (S.byTask && S.byTask[id]) || { mp4: "tasks/" + id + ".mp4", poster: "tasks/" + id + ".jpg" };
    var lb = $("#lightbox"); lb.className = "tzlb";
    $(".lb-body", lb).innerHTML = '<video class="native" controls autoplay muted loop playsinline preload="auto" poster="' + esc(asset(clip.poster)) + '" src="' + esc(asset(clip.mp4)) + '"></video>' +
      '<p class="lb-cap" data-id="' + esc(id) + '"><b>' + esc(tdName(id)) + "</b>" + esc(t(d.summary)) + "</p>" +
      '<p class="lb-more"><a class="lnk" href="' + esc(P.task(id)) + '">' + esc(L("tz_details")) + " →</a></p>";
    lb.hidden = false; S.lbFrom = document.activeElement; behind(true); $(".lb-close", lb).focus();
    // pages that do not load data/task_details.json (how/) fetch it the first time a clip opens, then fill in the summary
    if (!S.D.task_details) needDetails().then(function () {
      var cap = $(".lb-cap", lb), dd = TDx()[id];
      if (!lb.hidden && cap && dd && cap.getAttribute("data-id") === id) cap.insertAdjacentText("beforeend", t(dd.summary));
    });
  }
  function needDetails() {
    if (!S.pDet) S.pDet = getJSON("task_details").then(function (r) { return r || inline().then(function (inl) { return inl.task_details || null; }); })
      .then(function (r) { if (r) S.D.task_details = r; else S.pDet = null; });
    return S.pDet;
  }
  function wire() {
    var main = $("#main");
    wireHover(main);
    wireLbTabs(); wireCharts(); wireTable();
    $$(".tz [data-tz]").forEach(function (b) { b.addEventListener("click", function () { openClip(b.getAttribute("data-tz")); }); });
    $$(".tab").forEach(function (b) {
      b.addEventListener("click", function () {
        S.tab = +b.getAttribute("data-t");
        $$(".tab").forEach(function (x, i) { x.setAttribute("aria-selected", String(i === S.tab)); });
        $$(".tabpanel").forEach(function (p, i) { p.hidden = i !== S.tab; if (i === S.tab) $$(".rv", p).forEach(function (el) { el.classList.add("on"); }); });
      });
    });
    var wt = $(".wall .wtil");
    if (wt) wt.addEventListener("click", function (e) {
      var x = e.target.closest(".wt[data-href]"); if (!x) return;
      var u = x.getAttribute("data-href"); if (e.metaKey || e.ctrlKey) window.open(u, "_blank", "noopener"); else location.href = u;
    });
    var hb = $("#hbset");
    if (hb) hb.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-c]"); if (!b) return;
      S.hb = b.getAttribute("data-c");
      $$("button", hb).forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      $("#hbslot").innerHTML = homeBoardRows();
    });
    var slot = $("#hbslot");
    if (slot) {
      var toggle = function (row) {
        var was = row.getAttribute("aria-expanded") === "true";
        $$(".br[aria-expanded]", slot).forEach(function (x) { x.setAttribute("aria-expanded", "false"); });
        $$(".bdet", slot).forEach(function (x) { x.remove(); });
        if (was) return;
        row.setAttribute("aria-expanded", "true");
        row.insertAdjacentHTML("afterend", agentCats(row.getAttribute("data-k")));
      };
      slot.addEventListener("click", function (e) { var r = e.target.closest(".br[data-k]"); if (r) toggle(r); });
      slot.addEventListener("keydown", function (e) { var r = e.target.closest(".br[data-k]"); if (r && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); toggle(r); } });
    }
    // a round's video replaces its poster on click; the trial list re-sorts in place
    main.onclick = function (e) {
      var b = e.target.closest && e.target.closest(".rdv[data-src]");
      if (b) {
        $$("#main video").forEach(function (v) { v.pause(); });  // the featured clip too
        var v = document.createElement("video");
        v.controls = true; v.playsInline = true; v.preload = "metadata"; v.src = b.getAttribute("data-src");
        var wrap = document.createElement("div"); wrap.className = "rdv"; wrap.appendChild(v);
        b.replaceWith(wrap); var p = v.play(); if (p && p.catch) p.catch(function () {});
        return;
      }
      var s = e.target.closest && e.target.closest("[data-rsort]");
      if (s) { S.rsort = s.getAttribute("data-rsort"); $("#rnslot").innerHTML = trialsBlock(Q.get("t")); }
    };
    var cp = $("#copy");
    if (cp) cp.addEventListener("click", function () {
      var txt = $("#bibtext").textContent;
      function done() { cp.textContent = L("copied"); setTimeout(function () { cp.textContent = L("copy"); }, 1600); }
      function fallback() { var r = document.createRange(); r.selectNodeContents($("#bibtext")); var s = getSelection(); s.removeAllRanges(); s.addRange(r); try { document.execCommand("copy"); done(); } catch (e) {} }
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(done, fallback); else fallback();
    });
  }
  // while the viewer is open the page behind it takes no focus or clicks
  function behind(on) { [".skip", "#nav", "#main", "#footer"].forEach(function (s) { var e = $(s); if (e) e.inert = on; }); }
  function closeLB() { var lb = $("#lightbox"); if (lb.hidden) return; lb.hidden = true; behind(false); $(".lb-body", lb).innerHTML = ""; var f = S.lbFrom; S.lbFrom = null; if (f && f.focus && document.contains(f)) f.focus(); }

  // the earlier single-page addresses (#/suites, #/suite/<id>, #/task/<id>, #/run/<slug>, #results, ...) move to the pages
  function legacy() {
    var h = location.hash || ""; try { h = decodeURIComponent(h); } catch (e) { /* malformed escape: use raw hash */ }
    var m;
    if ((m = h.match(/^#\/task\/([\w.-]+)(#trials)?/))) return P.task(m[1], m[2] ? "trials" : "");
    if ((m = h.match(/^#\/run\/([\w.-]+)/))) return P.run(m[1]);
    if ((m = h.match(/^#\/(?:suite|suites|tasks)\/(?:[\w-]+\/)?([\w-]+)/)) && SU(m[1])) return P.suite(m[1]);
    if (/^#\/(suites|tasks)/.test(h)) return P.suites();
    if (PAGE !== "home") return null;
    var A = { "#results": P.lb(), "#findings": P.lb("findings"), "#method": P.how("method"), "#cite": P.how("cite"), "#overview": P.home("how"), "#tasks": P.home("suites") };
    return A[h] || null;
  }

  function boot() {
    $("#lightbox").addEventListener("click", function (e) { if (e.target.id === "lightbox" || e.target.classList.contains("lb-close")) closeLB(); });
    document.addEventListener("keydown", function (e) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (/INPUT|TEXTAREA|SELECT/.test((e.target && e.target.tagName) || "")) return;
      if (e.key === "Escape") closeLB();
    });
    var nav = $("#nav");
    function onScroll() { nav.classList.toggle("solid", window.scrollY > 40 || PAGE !== "home"); }
    window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
    window.addEventListener("beforeprint", function () { $$(".rv").forEach(function (el) { el.classList.add("on"); }); });
    load().then(function () {
      var to = legacy();
      if (to) { location.replace(to); return; }
      render();
      var h = location.hash && document.getElementById(location.hash.slice(1));
      if (h) h.scrollIntoView();
    });
  }
  var FG = null;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
