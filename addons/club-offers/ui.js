/* Club offers - addon for RLC Hub Addon Manager - (c) 2026 Milan. All rights reserved.
   Taken from RLC Enhancer v1.3. Game window: the offers card and window.
   No copy, reuse or redistribution without Milan's written permission. */
(function () {
  var rlcMod = {
    acceptJob: function (id) { return hubPlus.call("club-offers", "accept", Number(id)).then(function (r) { if (!r || !r.ok) throw new Error((r && r.error) || "RLC Hub Addon Manager"); return Object.assign({}, r.snapshot || S || {}, r.result || {}); }); },
    declineJob: function (id) { return hubPlus.call("club-offers", "decline", id == null ? null : Number(id)).then(function (r) { if (!r || !r.ok) throw new Error((r && r.error) || "RLC Hub Addon Manager"); return Object.assign({}, r.snapshot || S || {}, r.result || {}); }); },
    ensureJobs: function () { return hubPlus.call("club-offers", "ensure", null).then(function (r) { if (!r || !r.ok) throw new Error((r && r.error) || "RLC Hub Addon Manager"); return Object.assign({}, r.snapshot || S || {}, r.result || {}); }); }
  };
;/* ===== RLC ENHANCER (Claude) : offres de clubs (UI) ===== */
(function () {
  "use strict";
  var ui = { open: false, confirm: null, busy: false, ensured: false };
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function career() { return S && S.career ? S.career : null; }
  function offers() { var c = career(); return c && c.rlcJobs && Array.isArray(c.rlcJobs.offers) ? c.rlcJobs.offers : []; }
  function date(d) { try { return fmtDateShort(d); } catch (e) { return d; } }
  function offerCard(o, sacked) {
    var c1 = (o.colors && o.colors[0]) || "#444", c2 = (o.colors && o.colors[1]) || "#fff";
    var confirming = ui.confirm === o.id;
    var meta = [esc(tl(o.regionName)), esc(tl(o.label))];
    if (o.regionPos) meta.push(esc(tl("{pos} of {n} in their region", { pos: ordinal(o.regionPos), n: o.regionN })));
    return (
      '<div class="rlc-offer" style="border:1px solid var(--line,#5c3878);border-radius:var(--r-lg,10px);padding:12px 14px;margin:10px 0;text-align:left;background:var(--panel-2,#4b2764);color:var(--text,#fff)">' +
      '<div style="display:flex;align-items:center;gap:10px">' +
      '<span aria-hidden="true" style="width:28px;height:28px;border-radius:6px;flex:none;background:linear-gradient(135deg,' + esc(c1) + " 50%," + esc(c2) + ' 50%)"></span>' +
      '<div style="flex:1;min-width:0"><div style="font-weight:700;font-size:16px">' + esc(o.name) + "</div>" +
      '<div style="opacity:.7;font-size:12px">' + meta.join(" · ") + "</div></div></div>" +
      '<div style="display:flex;gap:18px;margin:10px 0 6px;font-size:13px;flex-wrap:wrap">' +
      '<div><div style="opacity:.6">' + esc(tl("Transfer budget")) + "</div><b>" + esc(o.budgetText) + "</b></div>" +
      '<div><div style="opacity:.6">' + esc(tl("Wage budget")) + "</div><b>" + esc(tl("{amount} a week", { amount: o.wageText })) + "</b></div>" +
      (o.expires && !sacked ? '<div><div style="opacity:.6">&nbsp;</div><span>' + esc(tl("Expires {date}", { date: date(o.expires) })) + "</span></div>" : "") +
      "</div>" +
      (o.lineup && o.lineup.length ? '<div style="font-size:12px;opacity:.75">' + esc(tl("Starters: {names}", { names: o.lineup.join(", ") })) + "</div>" : "") +
      (o.why ? '<div style="font-size:12px;opacity:.6;margin-top:4px">' + esc(tl(o.why)) + "</div>" : "") +
      '<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap">' +
      '<button class="btn primary" data-rlc-accept="' + o.id + '"' + (ui.busy ? " disabled" : "") + ">" +
      esc(confirming ? tl("Confirm: sign for {club}", { club: o.name }) : tl("Accept")) + "</button>" +
      (sacked ? "" : '<button class="btn" data-rlc-decline="' + o.id + '"' + (ui.busy ? " disabled" : "") + ">" + esc(tl("Decline")) + "</button>") +
      "</div></div>"
    );
  }
  function repLine(c) {
    var r = c && c.rlcJobs && c.rlcJobs.rep, v = r && r.value;
    if (v == null) return "";
    var lv = v >= 0.9 ? "World-class" : v >= 0.7 ? "Big club" : v >= 0.4 ? "Mid-table" : v >= 0.2 ? "Small club" : "Bottom of the table";
    return '<div style="opacity:.7;font-size:13px;margin-top:4px">' + esc(tl("Your reputation as a manager: {level}", { level: tl(lv) })) + "</div>";
  }
  function modalHtml() {
    var c = career(), list = offers(), me = c ? (c.teams || []).find(function (t) { return t.id === c.userTeamId; }) : null;
    return (
      '<div style="position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:99998;display:flex;align-items:center;justify-content:center" data-rlc-close="1">' +
      '<div class="card" role="dialog" aria-modal="true" aria-labelledby="rlc-jobs-title" style="width:min(560px,92vw);max-height:86vh;overflow:auto;padding:18px 20px;background:var(--panel,#3f2054);color:var(--text,#fff);border-radius:var(--r-sm,4px)">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><h2 id="rlc-jobs-title" style="margin:0;font-size:20px">' + esc(tl("Club offers")) + "</h2>" +
      '<button class="btn" data-rlc-close="1" aria-label="' + esc(tl("Close")) + '">✕</button></div>' +
      '<div style="opacity:.7;font-size:13px;margin-top:4px">' + esc(tl("Clubs want you as their manager. If you move, your player comes with you.")) + "</div>" +
      repLine(c) +
      list.map(function (o) { return offerCard(o, false); }).join("") +
      '<button class="btn" style="width:100%;margin-top:6px" data-rlc-decline-all="1">' + esc(tl("Stay at {club}", { club: me ? me.name : "" })) + "</button>" +
      "</div></div>"
    );
  }
  function syncUi() {
    var c = career();
    var show = !!(c && !c.sacked && c.pendingMatch == null && offers().length);
    var fab = document.getElementById("rlc-jobs-fab");
    if (!fab) {
      fab = document.createElement("button");
      fab.id = "rlc-jobs-fab";
      fab.className = "btn primary";
      fab.setAttribute("data-rlc-open", "1");
      fab.style.cssText = "position:fixed;right:18px;bottom:18px;z-index:99990;box-shadow:0 6px 20px rgba(0,0,0,.4)";
      document.body.appendChild(fab);
    }
    fab.style.display = show ? "" : "none";
    fab.textContent = "📨 " + tl("Club offers ({n})", { n: offers().length });
    var m = document.getElementById("rlc-jobs-modal");
    if (!m) { m = document.createElement("div"); m.id = "rlc-jobs-modal"; document.body.appendChild(m); }
    if (!show) ui.open = false;
    m.innerHTML = show && ui.open ? modalHtml() : "";
  }
  try {
    var origRender = render;
    render = function () {
      var r = origRender.apply(this, arguments);
      try { syncUi(); } catch (e) { console.error("[hub+] jobs ui", e); }
      return r;
    };
  } catch (e) { console.error("[hub+] render hook", e); }
  try {
    var origSacked = sackedHtml;
    sackedHtml = function () {
      var html = origSacked.apply(this, arguments);
      var list = offers();
      if (!list.length && !ui.ensured && rlcMod) {
        ui.ensured = true;
        rlcMod.ensureJobs().then(function (s) { if (s) { S = s; render(); } }).catch(function () {});
      }
      if (!list.length) return html;
      // Le bloc va DANS la carte "Career over", au-dessus de "Start a new career" (sinon il flotte sur le fond).
      var block =
        '<div class="rlc-sacked-offers" style="text-align:left;margin:4px 0 18px;padding-top:16px;border-top:1px solid var(--line)">' +
        '<div style="font-size:var(--f-sub,16px);font-weight:800;text-transform:uppercase;letter-spacing:.08em;margin-bottom:4px">' + esc(tl("Bounce back elsewhere")) + "</div>" +
        '<div style="color:var(--text-dim);font-size:var(--f-small,12px);line-height:1.45">' + esc(tl("These clubs near the bottom of the table are ready to give you a fresh start. Your player comes with you.")) + "</div>" +
        list.map(function (o) { return offerCard(o, true); }).join("") + "</div>";
      var anchor = '<button class="btn primary" data-action="reset-career-confirm"';
      return html.indexOf(anchor) >= 0 ? html.replace(anchor, block + anchor) : html + block;
    };
  } catch (e) { console.error("[hub+] sacked hook", e); }
  async function act(fn) {
    if (ui.busy) return;
    ui.busy = true; syncUi();
    try {
      var res = await fn();
      if (res) {
        S = res;
        if (res.rlc && res.rlc.ok && res.rlc.club) showToast(tl("Welcome to {club}!", { club: res.rlc.club }));
        else if (res.rlc && res.rlc.ok === false) showToast(res.rlc.error ? tl(res.rlc.error) : tl("That did not work."), "error");
      }
    } catch (e) { showToast(tl("Error: {message}", { message: e.message }), "error"); }
    ui.busy = false; ui.confirm = null;
    render();
  }
  document.addEventListener("click", function (ev) {
    var t = ev.target;
    if (!t || !t.closest) return;
    var el;
    if ((el = t.closest("[data-rlc-open]"))) { ev.preventDefault(); ev.stopPropagation(); ui.open = true; ui.confirm = null; syncUi(); return; }
    if ((el = t.closest("[data-rlc-accept]"))) {
      ev.preventDefault(); ev.stopPropagation();
      var id = Number(el.getAttribute("data-rlc-accept"));
      if (ui.confirm !== id) { ui.confirm = id; render(); return; }
      ui.open = false;
      act(function () { return rlcMod.acceptJob(id); });
      return;
    }
    if ((el = t.closest("[data-rlc-decline]"))) {
      ev.preventDefault(); ev.stopPropagation();
      var did = Number(el.getAttribute("data-rlc-decline"));
      act(function () { return rlcMod.declineJob(did); });
      return;
    }
    if ((el = t.closest("[data-rlc-decline-all]"))) {
      ev.preventDefault(); ev.stopPropagation(); ui.open = false;
      act(function () { return rlcMod.declineJob(null); });
      return;
    }
    if ((el = t.closest("[data-rlc-close]")) && (el.tagName === "BUTTON" || t === el)) { ev.preventDefault(); ev.stopPropagation(); ui.open = false; syncUi(); return; }
  }, true);
  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape" && ui.open) { ui.open = false; syncUi(); }
  }, true);
})();
})();
