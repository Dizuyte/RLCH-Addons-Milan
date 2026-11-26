/* Starting transfer budget - addon for RLC Hub Addon Manager - (c) 2026 Milan. All rights reserved.
   Taken from RLC Enhancer v1.3. Game window: the budget buttons above Start on the new-career screen.
   No copy, reuse or redistribution without Milan's written permission. */
(function () {
  var rlcMod = {
    setStartBudget: function (v) { return hubPlus.call("start-budget", "set-budget", v == null ? null : Number(v)).then(function (r) { if (!r || !r.ok) throw new Error((r && r.error) || "RLC Hub Addon Manager"); return Object.assign({}, r.snapshot || S || {}, r.result || {}); }); }
  };
;/* ===== RLC ENHANCER (Claude) : equipe sur mesure + budget de depart ===== */
(function () {
  "use strict";
  // ---------- 1. Budget transferts au depart de la carriere ----------
  var RLC_BUDGETS = [
    { id: "club", k: "Club's own", v: "Usual budget", vt: true },
    { id: "small", k: "Small", v: "$250K", value: 250000 },
    { id: "mid", k: "Mid", v: "$1M", value: 1000000 },
    { id: "big", k: "Big", v: "$3M", value: 3000000 },
    { id: "free", k: "Custom", v: "Any amount", vt: true },
  ];
  var rlcBudget = { mode: "club", free: "" };
  function rlcEsc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function rlcParseMoney(txt) {
    var s = String(txt || "").trim().toLowerCase().replace(/[$€\s]/g, "").replace(",", ".");
    if (!s) return null;
    var m = s.match(/^(\d+(?:\.\d+)?)(k|m|md|b)?$/);
    if (!m) return null;
    var n = parseFloat(m[1]);
    var mult = { k: 1e3, m: 1e6, md: 1e9, b: 1e9 }[m[2]] || 1;
    n = Math.round(n * mult);
    if (!isFinite(n) || n < 0) return null;
    return Math.min(n, 1e9);
  }
  function rlcFmt(n) {
    if (n >= 1e6) return "$" + (n / 1e6).toFixed(n >= 1e7 || n % 1e6 === 0 ? 0 : 1) + "M";
    if (n >= 1e3) return "$" + Math.round(n / 1e3) + "K";
    return "$" + n;
  }
  function rlcBudgetValue() {
    if (rlcBudget.mode === "free") return rlcParseMoney(rlcBudget.free);
    var b = RLC_BUDGETS.find(function (x) { return x.id === rlcBudget.mode; });
    return b && b.value != null ? b.value : null;
  }
  function rlcBudgetNote() {
    if (rlcBudget.mode === "club") return tl("The club keeps its usual transfer budget.");
    var v = rlcBudgetValue();
    if (v == null) return tl("Type an amount, for example 1500000, 750K or 2.5M.");
    return tl("Transfer budget at the start: {amount}.", { amount: rlcFmt(v) });
  }
  function rlcBudgetHtml() {
    return (
      '<div class="pre-field rlc-budget">' +
      '<span id="rlc-budget-label">' + rlcEsc(tl("Starting transfer budget")) + "</span>" +
      '<div class="pre-series" role="group" aria-labelledby="rlc-budget-label">' +
      RLC_BUDGETS.map(function (b) {
        var on = b.id === rlcBudget.mode;
        return (
          '<button class="pre-diff' + (on ? " on" : "") + '" data-action="rlc-budget" data-id="' + b.id +
          '" aria-pressed="' + on + '"><span class="pre-diff-k">' + rlcEsc(tl(b.k)) +
          '</span><span class="pre-diff-v">' + rlcEsc(b.vt ? tl(b.v) : b.v) + "</span></button>"
        );
      }).join("") +
      "</div>" +
      (rlcBudget.mode === "free"
        ? '<input id="rlc-budget-free" type="text" inputmode="decimal" maxlength="16" placeholder="' + rlcEsc(tl("e.g. 1.5M")) + '" value="' +
          rlcEsc(rlcBudget.free) + '" style="margin-top:8px">'
        : "") +
      '<div class="pre-note" id="rlc-budget-note" aria-live="polite">' + rlcEsc(rlcBudgetNote()) + "</div>" +
      "</div>"
    );
  }
  try {
    var rlcOrigStart = preStartHtml;
    preStartHtml = function () {
      var html = rlcOrigStart.apply(this, arguments);
      var anchor = '<button class="btn primary pre-go"';
      return html.indexOf(anchor) >= 0 ? html.replace(anchor, rlcBudgetHtml() + anchor) : html;
    };
  } catch (e) { console.error("[hub+] budget UI", e); }

  document.addEventListener("click", function (ev) {
    var el = ev.target && ev.target.closest ? ev.target.closest('[data-action="rlc-budget"]') : null;
    if (el) {
      ev.preventDefault(); ev.stopPropagation();
      rlcBudget.mode = el.dataset.id || "club";
      render();
      if (rlcBudget.mode === "free") setTimeout(function () { var i = document.getElementById("rlc-budget-free"); if (i) i.focus(); }, 0);
      return;
    }
    var go = ev.target && ev.target.closest ? ev.target.closest('[data-action="pre-start"]') : null;
    if (go && rlcMod) {
      if (rlcBudget.mode === "free" && rlcBudgetValue() == null) {
        ev.preventDefault(); ev.stopPropagation();
        showToast(tl("Invalid budget amount. Examples: 1500000, 750K, 2.5M"), "error");
        return;
      }
      try { rlcMod.setStartBudget(rlcBudgetValue()); } catch (e) { console.error("[hub+]", e); }
    }
  }, true);
  document.addEventListener("input", function (ev) {
    if (ev.target && ev.target.id === "rlc-budget-free") {
      rlcBudget.free = ev.target.value;
      var n = document.getElementById("rlc-budget-note");
      if (n) n.textContent = rlcBudgetNote();
    }
  }, true);
})();

})();
