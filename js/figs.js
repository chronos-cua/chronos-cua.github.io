/* Natively drawn figures (HTML/CSS + inline SVG), all labels via LDB_UI.fig.
   window.LDB_FIGS.make(ctx) returns renderers; ctx = { t, esc, D, taskName }. */
(function () {
  "use strict";
  window.LDB_FIGS = { make: function (ctx) {
    var U = window.LDB_UI, F = U.fig, t = ctx.t, esc = ctx.esc, D = ctx.D;
    var FD = D.figures || {};
    function f(k, vars) { var s = t(F[k]); if (vars) Object.keys(vars).forEach(function (v) { s = s.split("{" + v + "}").join(vars[v]); }); return esc(s); }
    function col(id) { return U.agent_colors[id] || "#8F929C"; }
    function pct(v) { return (Math.max(0, Math.min(1, v)) * 100).toFixed(2) + "%"; }
    function agents() { return FD.agents || []; }
    function lbRows() { return (D.leaderboard && D.leaderboard.rows) || []; }
    var ICON = {
      term: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2.5" y="4" width="19" height="16" rx="3"/><path d="M7 10l3 2.5L7 15M12.5 15.5h4.5"/></svg>',
      cursor: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 3l14 8.2-6.2 1.4 3.6 6.6-2.6 1.4-3.6-6.6L5 19z"/></svg>',
      code: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/></svg>',
      net: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="5" cy="6" r="2.2"/><circle cx="5" cy="18" r="2.2"/><circle cx="19" cy="12" r="2.2"/><path d="M7 7l10 4.2M7 17l10-4.2M5 8.2v7.6"/></svg>',
      clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></svg>',
      nolat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M6 6l12 12M9 8h6l-6 8h6"/></svg>',
      keys: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="6" width="15" height="12" rx="2"/><path d="M5 10h1M8 10h1M11 10h1M14 10h0M5 14h9"/><rect x="18.5" y="7" width="4" height="7" rx="2"/></svg>'
    };

    /* shared legend; clicking toggles agents in its chart */
    function legend(ids, on) {
      return '<div class="lg" role="group">' + ids.map(function (a) {
        var ag = agents().filter(function (x) { return x.id === a; })[0] || { name: a };
        return '<button type="button" class="lgi" data-a="' + esc(a) + '" aria-pressed="' + (on ? on.indexOf(a) >= 0 : true) + '"><span class="sw" style="background:' + col(a) + '"></span>' + esc(ag.name) + "</button>";
      }).join("") + "</div>";
    }
    function axisTicks(ticks, fmt) {
      return '<div class="ax">' + ticks.map(function (v) { return '<span style="left:' + pct(v[0]) + '">' + (fmt ? fmt(v[1]) : v[1]) + "</span>"; }).join("") + "</div>";
    }
    function grid(ticks) { return ticks.map(function (v) { return '<i class="gl" style="left:' + pct(v[0]) + '"></i>'; }).join(""); }
    var T01 = [[0, "0"], [0.25, ".25"], [0.5, ".5"], [0.75, ".75"], [1, "1"]];

    /* ---------- teaser ---------- */
    function teaser() {
      var tz = FD.teaser || { tasks: 114, cpus: 4, mem_gib: 8, games: [], strip: [] };
      var rows = lbRows().slice().sort(function (a, b) { return a.rank - b.rank; });
      var mini = rows.map(function (r) {
        return '<a class="ml" href="#results" data-ag="' + esc(r.key || r.agent) + '"><span class="mk">' + r.rank + '</span><span class="mn">' + esc(r.agent) + '</span><span class="mt">' + grid(T01) +
          '<i class="ci" style="left:' + pct(r.lo) + ";width:" + pct(r.hi - r.lo) + '"></i><i class="dt" style="left:' + pct(r.score) + '"></i></span><span class="mv">' + r.score.toFixed(2) + "</span></a>";
      }).join("");
      var games = (tz.games || []).map(function (g) {
        var tid = (U.teaser_tasks || {})[g.id], nm = esc(t((F.games || {})[g.id]) || g.label);
        if (!tid) return '<figure class="tg"><img loading="lazy" src="assets/' + esc(g.thumb) + '" alt=""><figcaption>' + nm + "</figcaption></figure>";
        return '<figure class="tg"><button type="button" class="tzv" data-tz="' + esc(tid) + '" aria-label="' + nm + " · " + esc(t(U.t.tz_play)) + '"><img loading="lazy" src="assets/' + esc(g.thumb) + '" alt="">' +
          '<video muted loop playsinline preload="none" data-src="assets/tasks/' + esc(tid) + '.mp4"></video><span class="tzp" aria-hidden="true"></span></button><figcaption>' + nm + "</figcaption></figure>";
      }).join("");
      var strip = (tz.strip || []).map(function (s) {
        var tid = (U.teaser_tasks || {})[s.id];
        return '<a class="ts tzv" href="#/tasks/' + esc(s.id) + '"><span class="tsm"><img loading="lazy" src="assets/' + esc(s.thumb) + '" alt="">' +
          (tid ? '<video muted loop playsinline preload="none" data-src="assets/tasks/' + esc(tid) + '.mp4"></video>' : "") + '</span><span>' + esc(t(F.strip[s.id])) + "</span></a>";
      }).join("");
      return '<div class="tz rv">' +
        '<div class="tz-a">' +
          '<div class="s2"><span class="ic">' + ICON.term + '</span><div><b>' + f("s2") + "</b><span>" + f("s2_name") + "</span><em>" + f("s2_sub") + "</em></div></div>" +
          '<div class="down"><span>' + f("chooses") + "</span></div>" +
          '<div class="s1"><div class="s1h"><b>' + f("s1") + "</b><span>" + f("s1_mix") + "</span></div>" +
            "<ul><li>" + ICON.cursor + f("s1_direct") + "</li><li>" + ICON.code + f("s1_prog") + "</li><li>" + ICON.net + f("s1_model") + "</li></ul></div>" +
          '<p class="own">' + f("own", { cpus: tz.cpus, mem: tz.mem_gib }) + "</p>" +
        "</div>" +
        '<div class="tz-io" aria-hidden="true"><div class="io in"><span>' + f("frames") + '</span><i></i></div><div class="io out"><span>' + f("inputs") + "</span><i></i></div></div>" +
        '<div class="tz-b"><div class="tgs">' + games + '</div><div class="props"><span>' + ICON.clock + f("p_clock") + "</span><span>" + ICON.nolat + f("p_lat") + "</span><span>" + ICON.keys + f("p_input") + "</span></div></div>" +
        '<div class="tz-c"><div class="mini">' + mini + '</div><div class="mini-ax"><span></span><span></span>' + axisTicks(T01) + '<span></span></div><p class="mcap">' + f("rel_over", { n: tz.tasks }) + "</p></div>" +
        '<div class="tz-d">' + strip + "</div>" +
      "</div>";
    }

    /* ---------- overall: dot + CI per agent, with round 1 -> last marker ---------- */
    function overall() {
      var rows = lbRows().slice().sort(function (a, b) { return a.rank - b.rank; });
      var body = rows.map(function (r) {
        var id = (agents().filter(function (a) { return a.name === r.agent || r.agent.indexOf(a.name) === 0; })[0] || {}).id;
        var c = col(id);
        return '<div class="dr"><span class="dl"><b>' + r.rank + "</b>" + esc(r.agent) + '<em>' + esc(r.harness) + '</em></span><span class="dtk">' + grid(T01) +
          '<i class="ci" style="left:' + pct(r.lo) + ";width:" + pct(r.hi - r.lo) + ";background:" + c + '"></i><i class="dt big" style="left:' + pct(r.score) + ";background:" + c + '"></i></span><span class="dv">' + r.score.toFixed(2) + "</span></div>";
      }).join("");
      return '<div class="chart dots rv">' + body + '<div class="dr axr"><span class="dl"></span>' + axisTicks(T01) + '<span class="dv"></span></div><p class="axl">' + f("rel") + "</p></div>";
    }

    /* ---------- capability breakdown ---------- */
    function capability() {
      var ids = agents().map(function (a) { return a.id; });
      var html = (FD.capability || []).map(function (ax) {
        return '<div class="cgh">' + esc(t(F.axes[ax.key])) + "</div>" + ax.groups.map(function (g) {
          var vals = ids.map(function (a) { return g.scores[a]; }).filter(function (v) { return v != null; });
          var lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
          return '<div class="dr"><span class="dl">' + esc(t(F.groups[g.group]) || g.group) + ' <em>(' + g.tasks + ')</em></span><span class="dtk">' + grid(T01) +
            '<i class="rg" style="left:' + pct(lo) + ";width:" + pct(hi - lo) + '"></i>' +
            ids.map(function (a) { var v = g.scores[a]; return v == null ? "" : '<i class="dt" data-a="' + a + '" style="left:' + pct(v) + ";background:" + col(a) + '" title="' + esc(a) + " " + v.toFixed(2) + '"></i>'; }).join("") +
            '</span><span class="dv"></span></div>';
        }).join("");
      }).join("");
      return '<div class="chart dots cap rv" data-chart>' + legend(ids) + html + '<div class="dr axr"><span class="dl"></span>' + axisTicks(T01) + '<span class="dv"></span></div><p class="axl">' + f("rel") + '</p><p class="hint">' + f("legend_hint") + "</p></div>";
    }

    /* ---------- round boards: small multiples ---------- */
    function rounds() {
      var ids = agents().map(function (a) { return a.id; }), on = ids.slice(0, 4);
      var W = 300, H = 170, L = 8, R = 8, T = 10, B = 10;
      function x(i) { return L + i * (W - L - R) / 2; }
      function y(v) { return T + (1 - v) * (H - T - B); }
      var panels = (FD.rounds || []).map(function (g) {
        var name = g.key === "overall" ? t(F.overall) : t(U.cat_short[g.key]) || g.key;
        var gl = [0, 0.25, 0.5, 0.75, 1].map(function (v) { return '<line class="g" x1="' + L + '" x2="' + (W - R) + '" y1="' + y(v) + '" y2="' + y(v) + '"/>'; }).join("");
        var lines = ids.map(function (a) {
          var r = g.rows[a]; if (!r) return "";
          var pts = r.map(function (v, i) { return v == null ? null : [x(i), y(v)]; }).filter(Boolean);
          return '<g data-a="' + a + '" class="ln' + (on.indexOf(a) >= 0 ? "" : " off") + '" style="--c:' + col(a) + '"><polyline points="' + pts.map(function (p) { return p.join(","); }).join(" ") + '"/>' +
            pts.map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3.2"/>'; }).join("") + "</g>";
        }).join("");
        return '<figure class="sm' + (g.key === "overall" ? " ov" : "") + '"><figcaption>' + esc(name) + " <em>" + f("tasks_n", { n: g.tasks }) + '</em></figcaption><div class="smb"><div class="yt"><span>1</span><span>.75</span><span>.5</span><span>.25</span><span>0</span></div>' +
          '<svg viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="none" aria-hidden="true">' + gl + lines + '</svg></div><div class="xt"><span>' + f("first") + "</span><span>" + f("middle") + "</span><span>" + f("last") + "</span></div></figure>";
      }).join("");
      return '<div class="chart rounds rv" data-chart data-svg>' + legend(ids, on) + '<div class="sms">' + panels + '</div><p class="hint">' + f("legend_hint") + "</p></div>";
    }

    /* ---------- human reference: log ratio per task ---------- */
    function humanRef() {
      var ids = agents().map(function (a) { return a.id; });
      var LO = -2.5, HI = 2.5; // log10 range 0.003 .. 300
      function lx(v) { if (v == null) return null; if (v <= 0) return { p: 0, clip: true }; var l = Math.log(v) / Math.LN10; if (l < LO) return { p: 0, clip: true }; return { p: Math.min(1, (l - LO) / (HI - LO)), clip: false }; }
      var ticks = [[0.01, "0.01"], [0.1, "0.1"], [1, "1"], [10, "10"], [100, "100"]].map(function (v) { return [(Math.log(v[0]) / Math.LN10 - LO) / (HI - LO), v[1]]; });
      var groups = [[false, "hr_nocode", "nocode"], [true, "hr_code", "code"]];
      var sum = FD.human_ref_summary || {};
      var html = groups.map(function (gg) {
        var rows = (FD.human_ref || []).filter(function (r) { return r.code === gg[0]; });
        var s = sum[gg[2]];
        return '<div class="cgh">' + f(gg[1]) + (s ? ' <em>' + f("hr_sum", { a: s.at_or_above, p: s.pairs }) + "</em>" : "") + "</div>" + rows.map(function (r) {
          return '<div class="dr"><span class="dl">' + esc(ctx.taskName(r.task)) + '</span><span class="dtk">' + grid(ticks) + '<i class="ref" style="left:' + pct(ticks[2][0]) + '"></i>' +
            ids.map(function (a) { var p = lx(r.ratios[a]); if (!p) return ""; return '<i class="dt' + (p.clip ? " hol" : "") + '" data-a="' + a + '" style="left:' + pct(p.p) + ";--c:" + col(a) + '" title="' + (r.ratios[a] == null ? "" : r.ratios[a].toFixed(3)) + '"></i>'; }).join("") +
            '</span><span class="dv"></span></div>';
        }).join("");
      }).join("");
      return '<div class="chart dots hr rv" data-chart>' + legend(ids) + html + '<div class="dr axr"><span class="dl"></span>' + axisTicks(ticks) + '<span class="dv"></span></div><p class="axl">' + f("hr_axis") + ' · <span class="refk"></span>' + f("hr_ref") + '</p><p class="hint">' + f("legend_hint") + "</p></div>";
    }

    /* ---------- harness ablation ---------- */
    function harness() {
      var cc = col("claude_code-opus_5_5-max");
      var rows = FD.harness || [], out = "", prevFast = null;
      rows.forEach(function (r) {
        if (r.fast !== prevFast) { out += '<div class="cgh">' + f(r.fast ? "ha_fast" : "ha_slow") + "</div>"; prevFast = r.fast; }
        out += '<div class="dr hb"><span class="dl">' + esc(t(F.ha_tasks[r.task]) || r.label) + '</span><span class="bars">' + grid(T01) +
          '<i class="b cc" style="width:' + pct(r.cc) + ";background:" + cc + '"></i><i class="b gui" style="width:' + pct(r.gui) + '"></i></span><span class="dv">' + (r.gui * 100).toFixed(r.gui < 0.1 ? 1 : 0) + "%</span></div>";
      });
      return '<div class="chart dots ha rv"><div class="lg static"><span class="lgi"><span class="sw" style="background:' + cc + '"></span>' + f("ha_cc") + '</span><span class="lgi"><span class="sw gui"></span>' + f("ha_gui") + "</span></div>" + out +
        '<div class="dr axr"><span class="dl"></span>' + axisTicks(T01) + '<span class="dv"></span></div><p class="axl">' + f("ha_axis") + "</p></div>";
    }

    /* ---------- framework diagram ---------- */
    function framework() {
      var p = FD.framework || { cpus: 4, mem_gib: 8, disk_gib: 20, screen_w: 1280, screen_h: 720, reflect_s: 300 };
      var a = '<div class="fw rv"><p class="fwh">' + f("fw_a") + '</p><div class="fwa">' +
        '<div class="fw-l"><div class="fw-top"><div class="bx sm"><b>' + f("fw_endpoints") + "</b><span>" + f("fw_endpoints_s") + '</span></div><div class="bx sm"><b>' + f("fw_internet") + "</b><span>" + f("fw_internet_s") + "</span></div></div>" +
          '<div class="vlinks" aria-hidden="true"><i></i><i></i></div>' +
          '<div class="bx ct"><b>' + f("fw_container") + '</b><div class="pill s2p">' + f("fw_s2") + '</div><div class="pill s1p">' + f("fw_s1") + "</div><span>" + f("fw_persist") + '</span><span class="mono">' + f("fw_res", { cpus: p.cpus, mem: p.mem_gib, disk: p.disk_gib }) + "</span></div></div>" +
        '<div class="fw-m"><b class="fw-mh">' + f("fw_iface") + "</b>" +
          '<div class="ar r"><span>' + f("fw_keys") + "</span><i></i><em>" + f("fw_keys_s") + "</em></div>" +
          '<div class="ar l"><span>' + f("fw_frames", { w: p.screen_w, h: p.screen_h }) + "</span><i></i></div>" +
          '<div class="ar l dim"><span>' + f("fw_meta") + "</span><i></i></div></div>" +
        '<div class="fw-r bx"><b>' + f("fw_desk") + '</b><img loading="lazy" src="assets/thumbs/desktop.jpg" alt=""><span>' + f("fw_desk_1") + '</span><span class="mute">' + f("fw_desk_2") + "</span></div>" +
      "</div>";
      var seg = function (cls, top, sub) { return '<div class="seg ' + cls + '"><b>' + top + "</b>" + (sub ? "<span>" + sub + "</span>" : "") + "</div>"; };
      var b = '<p class="fwh">' + f("fw_b") + '</p><div class="fwb"><div class="tl">' +
        seg("setup", f("fw_setup"), f("fw_setup_s")) + '<div class="start"><span>' + f("fw_start") + "</span></div>" +
        seg("rnd", f("fw_round", { n: 1 }), f("fw_seed", { n: 1 })) + seg("rf", f("fw_reflect"), f("fw_reflect_s", { s: p.reflect_s })) +
        seg("rnd", f("fw_round", { n: 2 }), f("fw_seed", { n: 2 })) + seg("rf", f("fw_reflect"), f("fw_reflect_s", { s: p.reflect_s })) +
        seg("rnd", f("fw_round", { n: 3 }), f("fw_seed", { n: 3 })) + "</div>" +
        '<div class="tln"><span class="br">' + f("fw_same") + '</span><span class="keep">' + f("fw_keep") + "</span></div>" +
        '<p class="cmp">' + f("fw_cmp") + "</p></div></div>";
      return a + b;
    }

    /* ---------- paradigm diagram ---------- */
    function paradigm() {
      var calls = [0, 1, 2, 3].map(function (i) { return '<span class="call" style="left:' + (4 + i * 24) + '%">' + f("pd_call") + "</span>"; }).join("");
      var acts = [0, 1, 2, 3].map(function (i) { return '<i class="tick" style="left:' + (24 + i * 24) + '%"></i>'; }).join("");
      var paused = [0, 1, 2, 3].map(function (i) { return '<i class="hz" style="left:' + (4 + i * 24) + "%;width:19%\"></i><i class=\"run\" style=\"left:" + (23 + i * 24) + '%;width:4%"></i>'; }).join("");
      var dense = ""; for (var k = 0; k < 64; k++) dense += '<i class="tick s" style="left:' + (38 + k * 0.96) + '%"></i>';
      var direct = '<i class="tick" style="left:8%"></i><i class="tick" style="left:11%"></i><span class="lbl" style="left:13%">' + f("pd_direct") + "</span>";
      return '<div class="pd rv">' +
        '<div class="pdp"><p class="pdh"><b>' + f("pd_a") + "</b><span>" + f("pd_a_s") + "</span></p>" +
          '<div class="lane"><span class="ln-l">' + f("pd_model") + '</span><div class="ln-t">' + calls + "</div></div>" +
          '<div class="lane"><span class="ln-l">' + f("pd_actions") + '</span><div class="ln-t">' + acts + "</div></div>" +
          '<div class="lane"><span class="ln-l">' + f("pd_task") + '</span><div class="ln-t task">' + paused + "</div></div>" +
          '<p class="pdc">' + f("pd_paused") + "</p></div>" +
        '<div class="pdp hi"><p class="pdh"><b>' + f("pd_b") + "</b><span>" + f("pd_b_s") + "</span></p>" +
          '<div class="lane"><span class="ln-l">' + f("s2") + '</span><div class="ln-t"><span class="blk" style="left:2%;width:12%">' + f("pd_plan") + '</span><span class="blk" style="left:16%;width:20%">' + f("pd_write") + '</span><span class="blk" style="left:62%;width:12%">' + f("pd_watch") + '</span><span class="blk" style="left:76%;width:18%">' + f("pd_revise") + "</span></div></div>" +
          '<div class="lane"><span class="ln-l">' + f("s1") + '</span><div class="ln-t">' + direct + dense + "</div></div>" +
          '<div class="lane"><span class="ln-l">' + f("pd_task") + '</span><div class="ln-t task"><i class="run full"></i></div></div>' +
          '<p class="pdc">' + f("pd_wall") + "</p></div>" +
      "</div>";
    }

    return { teaser: teaser, overall: overall, capability: capability, rounds: rounds, human_ref: humanRef, harness: harness, framework: framework, paradigm: paradigm };
  } };
})();
