/* ChronOS project site. Plain JS, no build step.
   Data: data/{content,short,leaderboard,findings_detail,manifest,manifest_b}.json, fetched at load.
   Under file:// (or if fetch fails) falls back to window.LDB_INLINE from data/inline.js. */
(function () {
  "use strict";
  var U = window.LDB_UI;
  var store = (function () { try { localStorage.setItem("__t", "1"); localStorage.removeItem("__t"); return localStorage; } catch (e) { return null; } })();
  var S = { lang: (store && store.getItem("ldb-lang")) || ((navigator.language || "").toLowerCase().indexOf("zh") === 0 ? "zh" : "en"),
    tab: 0, sort: "rank", dir: 1, D: {} };

  // {scored} and {n:<category>} in copy are filled from data (data/suites.json counts, the taxonomy's per-category counts)
  function fill(x) {
    if (x.indexOf("{") < 0) return x;
    var sc = S.D.suites && S.D.suites.counts && S.D.suites.counts.scored;
    return x.replace(/\{scored\}/g, sc != null ? sc : "").replace(/\{n:(\w+)\}/g, function (m, c) { var f = (tax() || []).filter(function (k) { return k.category_id === c; })[0]; return f ? f.n_tasks : m; });
  }
  function t(o) { if (o == null) return ""; if (typeof o === "string") return fill(o); return fill(o[S.lang] || o.en || o.zh || ""); }
  function L(k) { return t(U.t[k]); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function asset(p) { return p ? "assets/" + String(p).replace(/^\.?\//, "") : ""; }

  // ---------- data ----------
  var FILES = ["content", "short", "leaderboard", "findings_detail", "manifest", "manifest_b", "figures", "tasks", "task_media", "task_details", "suites", "runs", "wall"];
  function getJSON(name) {
    if (location.protocol === "file:") return Promise.resolve(null);
    return fetch("data/" + name + ".json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
  }
  function load() {
    var inl = window.LDB_INLINE || {};
    return Promise.all(FILES.map(getJSON)).then(function (r) {
      FILES.forEach(function (f, i) { S.D[f] = r[i] || inl[f] || null; });
      // captions from the curated manifests; media from data/task_media.json (assets/tasks/*)
      var caps = {}, order = [];
      [S.D.manifest, S.D.manifest_b].forEach(function (m) {
        (m && m.clips || []).forEach(function (c) { if (c && c.task && !caps[c.task]) { caps[c.task] = c.what_happens || null; order.push(c.task); } });
      });
      function rel(p) { return p ? String(p).replace(/^\.?\//, "").replace(/^assets\//, "") : null; }
      var tm = S.D.task_media, list = Array.isArray(tm) ? tm : ((tm && (tm.clips || tm.tasks)) || []);
      var byTask = {}, clips = [];
      list.forEach(function (m) {
        if (!m || !m.task || (U.media_exclude || []).indexOf(m.task) >= 0) return;
        byTask[m.task] = { task: m.task, mp4: rel(m.mp4) || "tasks/" + m.task + ".mp4", poster: rel(m.poster) || "tasks/" + m.task + ".jpg",
          what_happens: caps[m.task] || null, w: m.w, h: m.h, tall: m.h > m.w };
      });
      order.forEach(function (k) { if (byTask[k]) clips.push(byTask[k]); });
      Object.keys(byTask).forEach(function (k) { if (order.indexOf(k) < 0) clips.push(byTask[k]); });
      var figs = {};
      S.clips = clips; S.figs = figs; S.byTask = byTask; S.media = byTask;
    });
  }
  function secOf(src, id) { var ss = (src && src.sections) || []; for (var i = 0; i < ss.length; i++) if (ss[i].id === id) return ss[i]; return null; }
  function sec(id) { return secOf(S.D.short, id) || secOf(S.D.content, id); }
  function tax() { return (S.D.content && S.D.content.taxonomy) || []; }
  function taxShort(id) { var tx = (S.D.short && S.D.short.taxonomy) || []; for (var i = 0; i < tx.length; i++) if (tx[i].category_id === id) return tx[i]; return null; }
  function findTask(id) {
    var tx = tax();
    for (var i = 0; i < tx.length; i++) for (var j = 0; j < (tx[i].tasks || []).length; j++) if (tx[i].tasks[j].id === id) return { task: tx[i].tasks[j], cat: tx[i] };
    return null;
  }
  function taskName(id) { var f = findTask(id); return f ? t(f.task.name) : String(id).replace(/[-_]+/g, " ").replace(/\b\w/g, function (c) { return c.toUpperCase(); }); }
  function catName(k) { return U.cat_short[k] ? t(U.cat_short[k]) : k; }
  // ---------- pieces ----------
  function vid(c, hover) {
    if (!c) return "";
    if (c.mp4) return '<video muted loop playsinline preload="none" data-src="' + esc(asset(c.mp4)) + '"' + (c.poster ? ' poster="' + esc(asset(c.poster)) + '"' : "") +
      (c.gif ? ' data-gif="' + esc(asset(c.gif)) + '"' : "") + (hover ? " data-hover" : "") + "></video>";
    return '<img loading="lazy" alt="" src="' + esc(asset(c.gif)) + '">';
  }
  function sechead(eb, h, sub) {
    return '<div class="sechead rv"><p class="eb">' + esc(eb) + '</p><h2 class="h2">' + h + "</h2>" + (sub ? '<p class="sub">' + esc(sub) + "</p>" : "") + "</div>";
  }
  var IC = {
    paper: '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M4 0h5.5L14 4.5V15a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V1a1 1 0 0 1 1-1Zm5 1.5V5h3.5L9 1.5ZM5 8v1h6V8H5Zm0 2.5v1h6v-1H5Zm0 2.5v1h4v-1H5Z"/></svg>',
    code: '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0a8 8 0 0 0-2.53 15.59c.4.07.55-.17.55-.38v-1.33c-2.23.48-2.7-1.07-2.7-1.07-.36-.92-.89-1.17-.89-1.17-.73-.5.06-.49.06-.49.8.06 1.23.83 1.23.83.72 1.22 1.87.87 2.33.67.07-.52.28-.87.5-1.07-1.78-.2-3.65-.89-3.65-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.28.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48v2.2c0 .21.15.46.55.38A8 8 0 0 0 8 0Z"/></svg>',
    lb: '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M1 9h3.5v6H1V9Zm5.25-4h3.5v10h-3.5V5ZM11.5 1H15v14h-3.5V1Z"/></svg>',
    grid: '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M1 1h6v6H1V1Zm8 0h6v6H9V1ZM1 9h6v6H1V9Zm8 0h6v6H9V9Z"/></svg>',
    data: '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 1C4.1 1 1.5 2.3 1.5 3.75v8.5C1.5 13.7 4.1 15 8 15s6.5-1.3 6.5-2.75v-8.5C14.5 2.3 11.9 1 8 1Zm0 1.5c3.1 0 5 .95 5 1.25S11.1 5 8 5 3 4.05 3 3.75 4.9 2.5 8 2.5ZM3 5.6C4.2 6.2 6 6.5 8 6.5s3.8-.3 5-.9V8c0 .3-1.9 1.25-5 1.25S3 8.3 3 8V5.6Zm0 4.25c1.2.6 3 .9 5 .9s3.8-.3 5-.9v2.4c0 .3-1.9 1.25-5 1.25S3 12.55 3 12.25v-2.4Z"/></svg>'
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

  // ---------- sections ----------
  function hero() {
    // title, the approved motivation line split into a lede and a smaller line, then the links; behind it the task wall
    var a = sec("motivation"), lead = a && a.lead ? t(a.lead) : "";
    var cut = lead.search(/[.。]\s*/), l1 = cut > 0 ? lead.slice(0, cut + 1) : lead, l2 = cut > 0 ? lead.slice(cut + 1).trim() : "";
    var btns = linkBtns(true) + '<a class="btn" href="#results">' + IC.lb + esc(L("nav_results")) + "</a>" +
      '<a class="btn" href="#tasks">' + IC.grid + esc(L("nav_tasks")) + "</a>";
    return '<section class="hero" id="top">' + heroWall() +
      '<div class="hero-c"><h1 class="title">Chron<em>OS</em></h1>' +
      (l1 ? '<p class="lede">' + esc(l1) + "</p>" : "") + (l2 ? '<p class="lede2">' + esc(l2).replace(/([^，]+，?)/g, '<span class="cl">$1</span>') + "</p>" : "") +
      '<div class="btns">' + btns + "</div></div></section>";
  }
  // data/wall.json (scripts/make_wall.py): a cols x rows grid of task tiles, encoded as block x block videos.
  // The wall is decorative (aria-hidden, out of the tab order); a click on a tile opens that task.
  function heroWall() {
    var W = S.D.wall; if (!W || !W.tiles) return "";
    var nb = W.cols / W.block;
    var Q = W.quiet || [-1, -1, -1, -1];
    // the middle block columns load first; the outer ones lazily (on phones they are off-screen)
    var blocks = W.blocks.map(function (b, i) {
      var outer = i % nb === 0 || i % nb === nb - 1;
      return '<div class="wbk"><img alt="" ' + (outer ? 'loading="lazy"' : 'fetchpriority="high"') + ' decoding="async" src="assets/wall/' + b + '.jpg"><video class="wv" muted loop playsinline preload="none" data-src="assets/wall/' + b + '.mp4"></video></div>';
    }).join("");
    var tiles = W.tiles.map(function (id, i) {
      var r = Math.floor(i / W.cols), c = i % W.cols, q = r >= Q[0] && r <= Q[1] && c >= Q[2] && c <= Q[3];
      return '<a href="#/task/' + esc(id) + '" tabindex="-1"' + (q ? ' class="q"' : "") + "><span>" + esc(taskName(id)) + "</span></a>";
    }).join("");
    return '<div class="wall" aria-hidden="true" style="--wc:' + W.cols + ";--wr:" + W.rows + ";--wb:" + nb + '"><div class="wblk">' + blocks + '</div><div class="wtil">' + tiles + "</div></div>";
  }

  /* ---------- suites (one tile per suite; suites and the 9 categories are separate dimensions) ---------- */
  // data/suites.json is the single source for suites: order, names, cover clip, large tiles and membership.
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
  // the suites in data/suites.json, in its order
  function coverSuites() { return suiteOrder().filter(function (su) { return !!SU(su); }); }
  function stats() {
    var total = 0; tax().forEach(function (c) { total += c.n_tasks || (c.tasks || []).length; });
    var nAg = (S.D.leaderboard && S.D.leaderboard.rows || []).length, nSu = coverSuites().length;
    function st(v, k) { return '<div class="stat"><b>' + v + "</b><span>" + esc(L(k)) + "</span></div>"; }
    return '<div class="sec" style="padding-top:0;padding-bottom:0"><div class="in stats rv">' + st(total || Object.keys((S.D.tasks && S.D.tasks.tasks) || {}).length, "stat_tasks") + st(nSu, "stat_suites") + st(nAg || 9, "stat_agents") + "</div></div>";
  }
  function overview() {
    var wb = sec("what_we_built");
    return '<section class="sec" id="overview"><div class="in">' + sechead(L("eb_overview"), esc(L("h_overview")), wb && wb.lead ? t(wb.lead) : "") + FG.teaser() + '<p class="figcap">' + esc(t(U.fig_cap.teaser)) + "</p></div></section>";
  }
  function tasks() {
    // suite first: one row per suite, each task shown by its featured clip; a click opens the task page
    var byTask = {}; S.clips.forEach(function (c, i) { byTask[c.task] = i; });
    var rows = coverSuites().map(function (su) {
      var ids = suiteTasks(su).filter(function (x) { return byTask[x] != null; }); if (!ids.length) return "";
      var si = suiteInfo(su);
      return '<div class="tsu rv"><div class="tsuh"><h3><a href="#/suite/' + esc(su) + '">' + esc(t(si.name)) + '</a></h3><span class="n">' + esc(nTasks(suiteTasks(su).length)) + "</span>" +
        '<a class="lnk" href="#/suite/' + esc(su) + '">' + esc(L("vw_suite_all")) + " →</a></div>" +
        '<div class="grid">' + ids.map(function (x) {
          var c = S.clips[byTask[x]];
          return '<a class="clip' + (c.tall ? " tall" : "") + '" href="#/task/' + esc(x) + '">' + vid(c, true) +
            '<span class="cap"><b>' + esc(taskName(c.task)) + "</b></span></a>";
        }).join("") + "</div></div>";
    }).join("");
    return '<section class="sec" id="tasks"><div class="in">' + sechead(L("eb_tasks"), esc(L("h_tasks")), L("sub_tasks")) + rows + "</div></section>";
  }
  function method() {
    var s = sec("infra");
    return '<section class="sec" id="method"><div class="in">' + sechead(L("eb_method"), esc(t(s && s.title) || ""), s && s.lead ? t(s.lead) : "") +
      '<div class="method">' + U.method.map(function (m) { return '<div class="mrow"><h3 class="rv">' + esc(t(m.h)) + "</h3>" + FG[m.fig]() + '<p class="figcap">' + esc(t(U.fig_cap[m.fig])) + "</p></div>"; }).join("") + "</div></div></section>";
  }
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
    function th(key, label, cls) { var on = k === key; return '<th class="' + (cls || "") + (on ? " on" : "") + '" data-sort="' + key + '" scope="col" aria-sort="' + (on ? (dir > 0 ? "ascending" : "descending") : "none") + '">' + label + (on ? '<span class="ar">' + (dir > 0 ? "↑" : "↓") + "</span>" : "") + "</th>"; }
    function f2(v) { return v == null ? "–" : Number(v).toFixed(2); }
    function heat(v, sel) { if (v == null) return '<td class="hm' + (sel ? " sel" : "") + '">–</td>'; var p = Math.max(0, Math.min(1, (v - 0.1) / 0.8)); return '<td class="hm' + (sel ? " sel" : "") + '" style="--p:' + Math.round(p * 100) + '%"' + (p > 0.6 ? " data-hi" : "") + ">" + f2(v) + "</td>"; }
    var head = "<tr>" + th("rank", esc(L("lb_rank"))) + th("agent", esc(L("lb_agent"))) + th("harness", esc(L("lb_harness"))) + th("score", esc(L("lb_score"))) + (cat === "overall" ? th("last_round", esc(L("lb_rounds"))) : "") +
      cats.map(function (c) { return th("cat:" + c, esc(catName(c)).replace(/ &amp; /g, "&nbsp;&amp; "), "hmh" + (c === cat ? " sel" : "")); }).join("") + "</tr>";
    var body = rows.map(function (r) {
      var d = (r.last_round != null && r.round1 != null) ? r.last_round - r.round1 : 0;
      return '<tr class="' + (r.rank === 1 ? "first" : "") + (S.lbhl && (S.lbhl === r.key || S.lbhl === r.agent) ? " hl" : "") + '"><td class="rk">' + r.rank + '</td><td class="ag">' + esc(r.agent) + '</td><td class="hn">' + esc(r.harness) + "</td>" +
        '<td class="sc"><div class="scw"><span class="bar" title="95% CI ' + f2(r.lo) + "–" + f2(r.hi) + '"><span class="fill" style="width:' + (r.score * 100) + '%"></span><span class="ci" style="left:' + (r.lo * 100) + "%;width:" + Math.max(0.6, (r.hi - r.lo) * 100) + '%"></span><span class="pt" style="left:' + (r.score * 100) + '%"></span></span><b>' + f2(r.score) + "</b></div></td>" +
        (cat === "overall" ? '<td class="rd">' + f2(r.round1) + ' → <b class="' + (d > 0.005 ? "up" : d < -0.005 ? "dn" : "") + '">' + f2(r.last_round) + "</b></td>" : "") +
        cats.map(function (c) { return heat((r.cats || {})[c], c === cat); }).join("") + "</tr>";
    }).join("");
    return '<div class="lbwrap rv on"><div class="lbscroll"><table class="lb"><thead>' + head + "</thead><tbody>" + body + "</tbody></table></div>" +
      '<div class="lbfoot"><span>' + esc(cat === "overall" ? L("lb_note") : L("lb_cat_note") + " " + L("lb_note")) + '</span><span class="k">0.1 <span class="ramp"></span> 0.9 · ' + esc(L("lb_sort")) + "</span></div></div>";
  }
  var CAPK = { overall: "leaderboard", capability: "capability_breakdown", rounds: "round_boards", human_ref: "human_reference", harness: "harness_ablation" };
  function results() {
    var tabs = U.fig_tabs;
    return '<section class="sec" id="results"><div class="in">' + sechead(L("eb_results"), esc(L("h_results")), "") + lbTabs() + '<div id="lbslot">' + lbTable() + "</div>" +
      '<div class="tabs" role="tablist" aria-label="' + esc(L("eb_figs")) + '">' + tabs.map(function (x, i) { return '<button class="tab" role="tab" type="button" data-t="' + i + '" aria-selected="' + (i === S.tab) + '">' + esc(t(x.label)) + "</button>"; }).join("") + "</div>" +
      tabs.map(function (x, i) { return '<div class="tabpanel" role="tabpanel"' + (i === S.tab ? "" : " hidden") + ">" + FG[x.fig]() + '<p class="figcap">' + esc(t(U.fig_cap[CAPK[x.fig]] || "")) + "</p></div>"; }).join("") + "</div></section>";
  }
  function agentName(k) { var a = ((S.D.tasks && S.D.tasks.agents) || []).filter(function (x) { return x.key === k; })[0]; return a ? a.name : k; }
  function agentId(k) { var a = ((S.D.tasks && S.D.tasks.agents) || []).filter(function (x) { return x.key === k; })[0]; return a ? a.id : k; }
  function fmtNum(v) { if (v == null) return "–"; var a = Math.abs(v); return a >= 1000 ? Math.round(v).toLocaleString("en-US") : a >= 10 ? v.toFixed(1) : v.toFixed(2); }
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
  function findings() {
    var fd = (S.D.findings_detail && S.D.findings_detail.findings) || [];
    if (!fd.length) return "";
    return '<section class="sec" id="findings"><div class="in"><div class="sechead rv"><p class="eb">' + esc(L("eb_findings")) + '</p><h2 class="h2">' + esc(L("h_findings")) + "</h2>" +
      '<p class="note"><span class="pill">' + esc(L("interim")) + "</span>" + esc(L("findings_note")) + "</p></div>" +
      '<div class="finds">' + fd.map(function (f) {
        return '<article class="find rv"><div class="v">' + esc(f.value) + '</div><div class="l">' + esc(t(f.label)) + '</div><div class="d">' + esc(t(f.detail)) + "</div></article>";
      }).join("") + "</div></div></section>";
  }
  function cite() {
    return '<section class="sec" id="cite"><div class="in">' + sechead(L("eb_cite"), "BibTeX", "") +
      '<div class="bib rv"><pre id="bibtext">' + esc(U.bibtex) + '</pre><button class="copy" id="copy" type="button">' + esc(L("copy")) + "</button></div></div></section>" +
      '<footer><div class="in"><span>' + esc(L("footer")) + '</span><nav>' + linkBtns(false) + '<a href="#top">' + esc(L("top")) + " ↑</a></nav></div></footer>";
  }

  /* ---------- suites (#/suites, #/suite/<id>), task pages (#/task/<id>) and trial pages (#/run/<slug>) ---------- */
  // The hierarchy follows the suite: all suites -> one suite and its tasks -> one task (its best round, its facts,
  // every trial and round) -> one trial. Rounds and trials come from data/runs.json; a round's video is hosted at
  // runs.base + runs.prefix/<h>/<slug>/round<k>.mp4 and is offered only when the round has a version (v) there.
  function TDx() { return (S.D.task_details && S.D.task_details.tasks) || {}; }
  function suiteInfo(s) { var e = SU(s); if (e) return e; return ((S.D.task_details && S.D.task_details.suites) || {})[s] || { name: { en: s }, desc: null }; }
  function fmt(k, o) { var s = L(k); for (var x in o) s = s.replace("{" + x + "}", o[x]); return s; }
  function tagL(v) { var m = U.tag_labels || {}; return m[v] ? t(m[v]) : v; }
  function secs(s) { if (s == null) return "–"; s = +s; if (s % 60 === 0 && s >= 60) return (s / 60) + (S.lang === "zh" ? " 分钟" : " min"); return s + (S.lang === "zh" ? " 秒" : " s"); }
  function tdName(id) { var d = TDx()[id]; var f = findTask(id); return f ? t(f.task.name) : (d ? t(d.name) : taskName(id)); }
  function tkCard(id) {
    var d = TDx()[id] || {}, clip = S.byTask && S.byTask[id], tl = tallyL(tallyOf(id));
    return '<a class="tk tkl" href="#/task/' + esc(id) + '">' + (clip && clip.poster ? '<img loading="lazy" alt="" src="' + esc(asset(clip.poster)) + '">' : '<span class="noimg"></span>') +
      '<span class="tkb"><b>' + esc(tdName(id)) + '</b><span class="tks1">' + esc(t(d.summary)) + "</span>" + (tl ? '<span class="tkc2"><i class="tly">' + esc(tl) + "</i></span>" : "") + "</span></a>";
  }
  function crumb(parts) {
    return '<p class="crumb">' + parts.map(function (p) { return p[1] ? '<a href="' + p[1] + '">' + esc(p[0]) + "</a>" : "<span>" + esc(p[0]) + "</span>"; }).join("<span>/</span>") + "</p>";
  }
  function pager(prev, next, pl, nl, mid) {
    return '<nav class="tdpn">' + (prev ? '<a href="' + prev[0] + '"><span>← ' + esc(L(pl)) + "</span><b>" + esc(prev[1]) + "</b></a>" : "<span></span>") +
      '<span class="tdpos">' + esc(mid || "") + "</span>" + (next ? '<a class="nx" href="' + next[0] + '"><span>' + esc(L(nl)) + " →</span><b>" + esc(next[1]) + "</b></a>" : "<span></span>") + "</nav>";
  }
  function suitesPage() {
    var ss = coverSuites(), n = 0; ss.forEach(function (su) { n += suiteTasks(su).length; });
    var cards = ss.map(function (su) {
      var si = suiteInfo(su), id = suiteClip(su), c = S.byTask && S.byTask[id], k = suiteTasks(su).length;
      return '<a class="su" href="#/suite/' + esc(su) + '">' + (c && c.poster ? '<img loading="lazy" alt="" src="' + esc(asset(c.poster)) + '">' : '<span class="noimg"></span>') +
        '<span class="sub2"><b>' + esc(t(si.name)) + '</b><i>' + esc(nTasks(k)) + "</i>" + (si.desc ? "<span>" + esc(t(si.desc)) + "</span>" : "") + "</span></a>";
    }).join("");
    return '<section class="sec tp"><div class="in"><div class="sechead"><p class="eb">' + esc(L("tp_eb")) + '</p><h1 class="h2">' + esc(L("tp_h")) + '</h1><p class="sub">' +
      esc(fmt("tp_sub", { n: n, s: ss.length })) + '</p></div><div class="sug">' + cards + "</div></div></section>";
  }
  function suitePage(su) {
    var ss = coverSuites(), i = ss.indexOf(su);
    if (i < 0) return suitesPage();
    var si = suiteInfo(su), ids = suiteTasks(su), up = (SU(su) || {}).upcoming || [];
    var prev = i > 0 ? ["#/suite/" + ss[i - 1], t(suiteInfo(ss[i - 1]).name)] : null, next = i < ss.length - 1 ? ["#/suite/" + ss[i + 1], t(suiteInfo(ss[i + 1]).name)] : null;
    return '<section class="sec tp"><div class="in">' + crumb([[L("td_back"), "#/suites"], [t(si.name)]]) +
      '<div class="sechead"><p class="eb">' + esc(L("su_eb")) + " · " + esc(nTasks(ids.length)) + '</p><h1 class="h2">' + esc(t(si.name)) + "</h1>" + (si.desc ? '<p class="sub">' + esc(t(si.desc)) + "</p>" : "") + "</div>" +
      '<div class="tks">' + ids.map(tkCard).join("") + up.map(function (u) {
        return '<span class="tk tkup"><span class="noimg"></span><span class="tkb"><b>' + esc(t(u.name)) + '</b><span class="tkc2">' + esc(L("vw_upcoming")) + (tallyL(u.tally) ? " · " + esc(tallyL(u.tally)) : "") + "</span></span></span>";
      }).join("") + "</div>" + pager(prev, next, "su_prev", "su_next", (i + 1) + " / " + ss.length) + "</div></section>";
  }
  // ---- trials and rounds ----
  function RUNS(id) { var R = S.D.runs && S.D.runs.tasks; return (R && R[id]) || null; }
  function roundSrc(tr, r, ext) { var R = S.D.runs; return R.base + R.prefix + "/" + tr.h + "/" + tr.slug + "/round" + r.k + "." + ext + "?v=" + encodeURIComponent(r.v); }
  function agentColor(k) { return U.agent_colors[agentId(k)] || "#8F929C"; }
  function roundTile(tr, r, label) {
    var on = !!r.v;
    if (!on) return '<figure class="rd nov"><figcaption>' + label + "</figcaption></figure>";
    return '<figure class="rd">' + (on ? '<button type="button" class="rdv" data-src="' + esc(roundSrc(tr, r, "mp4")) + '" aria-label="' + esc(L("rn_play") + " · " + label.replace(/<[^>]+>/g, "")) + '">' +
        '<img loading="lazy" alt="" src="' + esc(roundSrc(tr, r, "jpg")) + '"><span class="rdp" aria-hidden="true"></span></button>'
      : "") +
      "<figcaption>" + label + "</figcaption></figure>";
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
          '<span class="rdm"><a href="#/run/' + esc(p[0].slug) + '">' + esc(fmt("rn_trial", { n: p[0].n }) + oppL(p[0])) + "</a> · " + esc(fmt("rn_round", { k: p[1].k })) + "</span>" + scoreL(p[1].score));
      }).join("") + "</div>";
    } else {
      var groups = [], at = {};
      T.trials.forEach(function (tr) { if (at[tr.agent] == null) { at[tr.agent] = groups.length; groups.push([tr.agent, []]); } groups[at[tr.agent]][1].push(tr); });
      body = groups.map(function (g) {
        var a = ((S.D.tasks && S.D.tasks.agents) || []).filter(function (x) { return x.key === g[0]; })[0] || {};
        return '<div class="rna"><h4><i class="dot" style="background:' + agentColor(g[0]) + '"></i>' + esc(agentName(g[0])) + (a.harness ? "<small>" + esc(a.harness) + "</small>" : "") + "</h4>" +
          g[1].map(function (tr) {
            return '<div class="rnt"><a class="rntl" href="#/run/' + esc(tr.slug) + '">' + esc(fmt("rn_trial", { n: tr.n }) + oppL(tr)) + ' <span aria-hidden="true">→</span></a><div class="rnr">' +
              tr.rounds.map(function (r) { return roundTile(tr, r, '<span class="rdm">' + esc(fmt("rn_round", { k: r.k })) + "</span>" + scoreL(r.score)); }).join("") + "</div></div>";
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
  function runPage(slug) {
    var f = findRun(slug);
    if (!f) return '<section class="sec tp"><div class="in"><p class="empty">' + esc(L("rn_notfound")) + '</p><p><a class="lnk" href="#/suites">← ' + esc(L("td_back")) + "</a></p></div></section>";
    var id = f.task, tr = f.tr, su = suiteOf(id), si = suiteInfo(su), nm = agentName(tr.agent);
    var lab = function (x) { return agentName(x.agent) + " · " + fmt("rn_trial", { n: x.n }); };
    var prev = f.i > 0 ? ["#/run/" + f.all[f.i - 1].slug, lab(f.all[f.i - 1])] : null, next = f.i < f.all.length - 1 ? ["#/run/" + f.all[f.i + 1].slug, lab(f.all[f.i + 1])] : null;
    return '<section class="sec tp td"><div class="in">' + crumb([[L("td_back"), "#/suites"], [t(si.name), "#/suite/" + su], [tdName(id), "#/task/" + id], [fmt("rn_trial", { n: tr.n })]]) +
      '<h1 class="h2">' + esc(tdName(id)) + '</h1><p class="sub"><i class="dot" style="background:' + agentColor(tr.agent) + '"></i>' + esc(nm) + " · " + esc(fmt("rn_trial", { n: tr.n }) + oppL(tr)) + "</p>" +
      '<div class="rnr big">' + tr.rounds.map(function (r) { return roundTile(tr, r, '<span class="rdm">' + esc(fmt("rn_round", { k: r.k })) + "</span>" + scoreL(r.score)); }).join("") + "</div>" +
      pager(prev, next, "rn_prev", "rn_next", (f.i + 1) + " / " + f.all.length) + '<p class="tdback"><a class="lnk" href="#/task/' + esc(id) + '#trials">← ' + esc(L("rn_back")) + "</a></p></div></section>";
  }
  function taskPage(id) {
    var d = TDx()[id], r = ((S.D.tasks && S.D.tasks.tasks) || {})[id];
    if (!d || !r) return '<section class="sec tp"><div class="in"><p class="empty">' + esc(L("td_notfound")) + '</p><p><a class="lnk" href="#/suites">← ' + esc(L("td_back")) + "</a></p></div></section>";
    var rsu = suiteOf(id), ids = suiteTasks(rsu);
    var i = ids.indexOf(id), prev = i > 0 ? ids[i - 1] : null, next = i < ids.length - 1 ? ids[i + 1] : null;
    var si = suiteInfo(rsu), clip = S.byTask && S.byTask[id], back = "#/suite/" + rsu;
    // the featured clip: the task's best round over every agent's trials (scripts/build_rounds.py), shown without a caption
    var media = clip && clip.mp4 ? '<video class="tdv" controls autoplay muted loop playsinline' + (clip.poster ? ' poster="' + esc(asset(clip.poster)) + '"' : "") + ' src="' + esc(asset(clip.mp4)) + '"></video>'
      : '<img class="tdv" alt="" src="assets/thumbs/' + esc(r.category) + '.jpg">';
    function fact(k, v) { return v ? "<div><dt>" + esc(L(k)) + "</dt><dd>" + esc(v) + "</dd></div>" : ""; }
    var tg = d.tags || {};
    var facts = '<dl class="tdf">' + fact("td_suite", t(si.name)) + fact("td_tally", tallyL(tallyOf(id))) + fact("td_rounds_f", String(d.rounds)) + fact("td_round_len", secs(d.round_s)) +
      fact("td_practice", d.practice_s ? secs(d.practice_s) : "") + fact("td_seats", d.seats > 1 ? String(d.seats) : "") + fact("td_iface", tg.interface ? tagL(tg.interface) : "") +
      fact("td_input", (tg.input || []).map(tagL).join(" · ")) + fact("td_window", tg.decision_window ? tagL(tg.decision_window) : "") + fact("td_pressure", tg.time_pressure ? tagL(tg.time_pressure) : "") +
      fact("td_opp", tg.opponent ? tagL(tg.opponent) : "") + "</dl>";
    function block(k, f) { var v = t(d[f]); return v ? '<div class="tdblk"><h3>' + esc(L(k)) + "</h3><p>" + esc(v) + "</p></div>" : ""; }
    var pn = ids.length > 1 ? pager(prev ? ["#/task/" + prev, tdName(prev)] : null, next ? ["#/task/" + next, tdName(next)] : null, "td_prev", "td_next", fmt("td_of", { i: i + 1, n: ids.length })) : "";
    return '<section class="sec tp td"><div class="in">' + crumb([[L("td_back"), "#/suites"], [t(si.name), back], [tdName(id)]]) +
      '<h1 class="h2">' + esc(tdName(id)) + '</h1><p class="sub">' + esc(t(d.summary)) + "</p>" +
      '<div class="tdtop"><div class="tdmedia">' + media + "</div>" + facts + "</div>" +
      '<div class="tdbody">' + block("td_overview", "overview") + block("td_observe", "observe") + block("td_act", "act") + block("td_scoring", "scoring") + block("td_setup", "setup") + "</div>" +
      '<div id="rnslot">' + trialsBlock(id) + "</div>" + pn + '<p class="tdback"><a class="lnk" href="' + back + '">← ' + esc(t(si.name)) + "</a></p></div></section>";
  }
  function wireRounds() {
    var main = $("#main");
    if (main.__rw) return; main.__rw = true;
    main.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest(".rdv[data-src]");
      if (b) {
        $$("#main .rd video").forEach(function (v) { v.pause(); });
        var v = document.createElement("video");
        v.controls = true; v.playsInline = true; v.preload = "metadata"; v.src = b.getAttribute("data-src");
        var wrap = document.createElement("div"); wrap.className = "rdv"; wrap.appendChild(v);
        b.replaceWith(wrap); var p = v.play(); if (p && p.catch) p.catch(function () {});
        return;
      }
      var s = e.target.closest && e.target.closest("[data-rsort]");
      if (s) { S.rsort = s.getAttribute("data-rsort"); var m = (location.hash || "").match(/^#\/task\/([\w.-]+)/); if (m) $("#rnslot").innerHTML = trialsBlock(m[1]); }
    });
  }
  function route() {
    var h = location.hash || ""; try { h = decodeURIComponent(h); } catch (e) { /* malformed escape: use raw hash */ }
    if (!S.sub) S.homeY = window.scrollY;
    var m = h.match(/^#\/task\/([\w.-]+)(#trials)?/);
    if (m) return renderSub(taskPage(m[1]), m[2] ? "trials" : null, tdName(m[1]));
    m = h.match(/^#\/run\/([\w.-]+)/);
    if (m) { var f = findRun(m[1]); return renderSub(runPage(m[1]), null, f ? tdName(f.task) : ""); }
    m = h.match(/^#\/suite\/([\w-]+)/);
    if (m && coverSuites().indexOf(m[1]) < 0) { history.replaceState(null, "", "#/suites"); return renderSub(suitesPage(), null, L("tp_h")); }
    if (m) return renderSub(suitePage(m[1]), null, t(suiteInfo(m[1]).name));
    // #/suites; the earlier #/tasks, #/tasks/<suite> and #/tasks/<category>[/<suite>] addresses land on the suites
    m = h.match(/^#\/(?:suites|tasks)(?:\/([\w-]+))?(?:\/([\w-]+))?/);
    if (m) {
      var su = [m[2], m[1]].filter(function (x) { return x && coverSuites().indexOf(x) >= 0; })[0];
      if (su) { history.replaceState(null, "", "#/suite/" + su); return renderSub(suitePage(su), null, t(suiteInfo(su).name)); }
      if (h !== "#/suites") history.replaceState(null, "", "#/suites");
      return renderSub(suitesPage(), null, L("tp_h"));
    }
    var wasSub = S.sub; S.sub = false; S.lastHash = null;
    renderHome(wasSub);
    var el = h && h.length > 1 && document.getElementById(h.slice(1));
    if (el && wasSub) el.scrollIntoView({ behavior: "instant" }); else if (wasSub) window.scrollTo({ top: S.homeY || 0, behavior: "instant" });
  }
  function renderSub(html, anchor, title) {
    S.sub = true;
    document.title = (title ? title + " · " : "") + "ChronOS";
    document.documentElement.lang = S.lang === "zh" ? "zh" : "en";
    $("#navlinks").innerHTML = NAV.map(function (x) { return '<a href="#' + (x[0] === "alltasks" ? "/suites" : x[0]) + '"' + (x[0] === "alltasks" ? ' class="on"' : "") + ">" + esc(L(x[1])) + "</a>"; }).join("");
    var same = S.lastHash === location.hash, y = window.scrollY;
    S.lastHash = location.hash;
    $("#main").innerHTML = html;
    wireRounds();
    var el = anchor && document.getElementById(anchor);
    var I = { behavior: "instant" };
    if (same) window.scrollTo({ top: y, behavior: "instant" }); else if (el) el.scrollIntoView(I); else window.scrollTo({ top: 0, behavior: "instant" });
    var v = $("#main video.tdv"); if (v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  }

  /* ---------- interactive teaser: hover previews, click opens the clip / the category / the leaderboard row ---------- */
  var canHover = window.matchMedia ? window.matchMedia("(hover: hover) and (pointer: fine)").matches : false;
  function lazyPlay(v) { if (!v) return; if (!v.getAttribute("src")) v.src = v.getAttribute("data-src"); v.classList.add("on"); var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  function wireTeaser() {
    $$(".tz .tzv").forEach(function (b) {
      var v = $("video", b); if (!v) return;
      if (canHover) {
        b.addEventListener("mouseenter", function () { lazyPlay(v); });
        b.addEventListener("mouseleave", function () { v.pause(); v.classList.remove("on"); });
      }
    });
    $$(".tz [data-tz]").forEach(function (b) { b.addEventListener("click", function () { openTeaserClip(b.getAttribute("data-tz")); }); });
    $$(".tz .ml[data-ag]").forEach(function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        S.lbhl = a.getAttribute("data-ag"); S.lbcat = "overall"; S.sort = "rank"; S.dir = 1;
        $$(".lbt").forEach(function (x) { x.setAttribute("aria-selected", String(x.getAttribute("data-c") === "overall")); });
        $("#lbslot").innerHTML = lbTable(); wireTable();
        var r = document.getElementById("results"); if (r) r.scrollIntoView();
      });
    });
  }
  function openTeaserClip(id) {
    var d = TDx()[id] || {}, clip = (S.byTask && S.byTask[id]) || { mp4: "tasks/" + id + ".mp4", poster: "tasks/" + id + ".jpg" };
    var lb = $("#lightbox"); lb.className = "tzlb";
    $(".lb-body", lb).innerHTML = '<video class="native" controls autoplay muted loop playsinline preload="auto" poster="' + esc(asset(clip.poster)) + '" src="' + esc(asset(clip.mp4)) + '"></video>' +
      '<p class="lb-cap"><b>' + esc(tdName(id)) + "</b>" + esc(t(d.summary)) + "</p>" +
      '<p class="lb-more"><a class="lnk" href="#/task/' + esc(id) + '">' + esc(L("tz_details")) + " →</a></p>";
    lb.hidden = false; S.lbFrom = document.activeElement; $(".lb-close", lb).focus();
    $$("a[href^='#/']", lb).forEach(function (a) { a.addEventListener("click", function () { closeLB(); }); });
  }

  // ---------- render ----------
  var NAV = [["overview", "nav_overview"], ["tasks", "nav_tasks"], ["method", "nav_method"], ["results", "nav_results"], ["alltasks", "nav_all"], ["findings", "nav_findings"], ["cite", "nav_cite"]];
  var FG = null;
  function render() { route(); }
  function renderHome(fresh) {
    var y = fresh ? 0 : window.scrollY;
    document.documentElement.lang = S.lang === "zh" ? "zh" : "en";
    var m = (S.D.content && S.D.content.meta) || {};
    document.title = t(m.title) || "ChronOS";
    $("#navlinks").innerHTML = NAV.map(function (x) { return '<a href="#' + (x[0] === "alltasks" ? "/suites" : x[0]) + '">' + esc(L(x[1])) + "</a>"; }).join("");
    FG = window.LDB_FIGS.make({ t: t, esc: esc, D: S.D, taskName: taskName });
    $("#main").innerHTML = hero() + stats() + overview() + tasks() + method() + results() + findings() + cite();
    wire(); observe();
    window.scrollTo(0, y);
  }

  // ---------- media + reveal ----------
  var vio = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { var v = e.target; if (e.isIntersecting) { if (!v.hasAttribute("data-hover")) play(v); } else if (!v.paused) v.pause(); });
  }, { threshold: 0.15 }) : null;
  function play(v) { if (!v.getAttribute("src") && v.getAttribute("data-src")) v.src = v.getAttribute("data-src"); var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  var rio = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("on"); rio.unobserve(e.target); } });
  }, { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }) : null;
  var sio = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) $$("#navlinks a").forEach(function (a) { a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id); }); });
  }, { rootMargin: "-45% 0px -50% 0px" }) : null;
  function observe() {
    // the hero wall stays on its posters on phones, with reduced motion, or with Save-Data
    var still = (window.matchMedia && matchMedia("(max-width: 720px), (prefers-reduced-motion: reduce)").matches) || !!(navigator.connection && navigator.connection.saveData);
    $$("video[data-src]").forEach(function (v) {
      if (still && v.classList.contains("wv")) { v.remove(); return; }
      v.addEventListener("error", function () { var g = v.getAttribute("data-gif"); if (!g) return; var img = document.createElement("img"); img.src = g; img.alt = ""; v.replaceWith(img); });
      if (vio) vio.observe(v); else if (!v.hasAttribute("data-hover")) play(v);
    });
    $$(".rv").forEach(function (el) { if (rio) rio.observe(el); else el.classList.add("on"); });
    NAV.forEach(function (x) { var el = document.getElementById(x[0]); if (el && sio) sio.observe(el); });
  }

  // ---------- interactions ----------
  function wireTable() {
    $$("table.lb th[data-sort]").forEach(function (h) {
      h.addEventListener("click", function () {
        var key = h.getAttribute("data-sort");
        if (S.sort === key) S.dir = -S.dir; else { S.sort = key; S.dir = (key === "rank" || key === "agent" || key === "harness") ? 1 : -1; }
        $("#lbslot").innerHTML = lbTable(); wireTable();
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
  function wire() {
    wireLbTabs(); wireCharts();
    wireTeaser();
    $$(".clip").forEach(function (b) {
      var v = $("video", b);
      if (v) {
        b.addEventListener("mouseenter", function () { play(v); });
        b.addEventListener("mouseleave", function () { v.pause(); });
        b.addEventListener("focus", function () { play(v); });
        b.addEventListener("blur", function () { v.pause(); });
      }
    });
    $$(".tab").forEach(function (b) {
      b.addEventListener("click", function () {
        S.tab = +b.getAttribute("data-t");
        $$(".tab").forEach(function (x, i) { x.setAttribute("aria-selected", String(i === S.tab)); });
        $$(".tabpanel").forEach(function (p, i) { p.hidden = i !== S.tab; if (i === S.tab) $$(".rv", p).forEach(function (el) { el.classList.add("on"); }); });
      });
    });
    wireTable();
    var cp = $("#copy");
    if (cp) cp.addEventListener("click", function () {
      var txt = $("#bibtext").textContent;
      function done() { cp.textContent = L("copied"); setTimeout(function () { cp.textContent = L("copy"); }, 1600); }
      function fallback() { var r = document.createRange(); r.selectNodeContents($("#bibtext")); var s = getSelection(); s.removeAllRanges(); s.addRange(r); try { document.execCommand("copy"); done(); } catch (e) {} }
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(done, fallback); else fallback();
    });
  }
  function closeLB() { var lb = $("#lightbox"); if (lb.hidden) return; lb.hidden = true; $(".lb-body", lb).innerHTML = ""; var f = S.lbFrom; S.lbFrom = null; if (f && f.focus && document.contains(f)) f.focus(); }
  function setLang(l) { S.lang = l; if (store) store.setItem("ldb-lang", l); render(); }

  function boot() {
    document.documentElement.lang = S.lang;
    $("#btn-lang").addEventListener("click", function () { setLang(S.lang === "zh" ? "en" : "zh"); });
    $("#lightbox").addEventListener("click", function (e) {
      if (e.target.id === "lightbox" || e.target.classList.contains("lb-close")) closeLB();
      var o = e.target.closest && e.target.closest("[data-open]"); if (o) { closeLB(); location.hash = "#/task/" + o.getAttribute("data-open"); }
    });
    document.addEventListener("keydown", function (e) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (/INPUT|TEXTAREA|SELECT/.test((e.target && e.target.tagName) || "")) return;
      if (e.key === "Escape") closeLB();
      else if (e.key === "l" || e.key === "L") setLang(S.lang === "zh" ? "en" : "zh");
    });
    var nav = $("#nav");
    function onScroll() { nav.classList.toggle("solid", window.scrollY > 40); }
    window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
    window.addEventListener("beforeprint", function () { $$(".rv").forEach(function (el) { el.classList.add("on"); }); });
    load().then(function () {
      render();
      var h = location.hash && location.hash.indexOf("#/") !== 0 && document.getElementById(location.hash.slice(1));
      if (h) h.scrollIntoView();
      window.addEventListener("hashchange", function () { if (!S.sub && (location.hash || "").indexOf("#/") !== 0) return; closeLB(); route(); });
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
