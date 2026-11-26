// Better betting - game window part (c) 2026 Milan. All rights reserved.
// Adds a "Combo" box under the game's bet slip: pick a match and a side like for a normal bet, add it to the
// combo, repeat, then place the combo. Also lists your combos. Modded matches appear in the game's own list.
(function () {
  "use strict";
  let legs = []; // { kind, ref, teamId } while the window is open
  let stake = "";

  const money = (v) => { try { return fmtMoney(v); } catch (e) { return "$" + Math.round(v); } };
  const book = () => { try { return betBook(); } catch (e) { return (S && S.bets) || { cards: [] }; } };
  const keyOf = (l) => l.kind + ":" + l.ref;
  const cardOf = (l) => (book().cards || []).find((c) => c.kind === l.kind && c.ref === l.ref) || null;
  const nameOf = (id) => { try { return (teamById(id) || {}).name || "?"; } catch (e) { return "?"; } };
  const info = () => (S && S.betterBetting) || { combos: [], maxLegs: 10, maxOdds: 1000 };

  function pickName(card, teamId) {
    if (card.rlc) return teamId === card.homeId ? card.rlc.home : card.rlc.away;
    return nameOf(teamId);
  }
  function matchName(card) {
    if (card.kind === "event") return card.name || card.eventName || "";
    if (card.rlc) return card.rlc.home + " v " + card.rlc.away;
    return nameOf(card.homeId) + " v " + nameOf(card.awayId);
  }
  function totalOdds() {
    let o = 1;
    for (const l of legs) { const c = cardOf(l); if (c && c.odds[l.teamId]) o *= c.odds[l.teamId]; }
    return Math.min(info().maxOdds || 1000, o);
  }
  const stakeNum = () => Math.round(Number(String(stake).replace(/[^0-9]/g, "")) || 0);

  function comboHtml() {
    const b = book();
    let cur = null, side = null;
    try { cur = betPick != null ? betCardByKey(betPick) : null; side = betSide; } catch (e) {}
    let add = "";
    if (cur && side != null && cur.odds && cur.odds[side]) {
      const inIt = legs.some((l) => keyOf(l) === cur.kind + ":" + cur.ref);
      add = '<button class="bt-place" style="margin-top:8px"' + (inIt || legs.length >= (info().maxLegs || 10) ? " disabled" : "") + ' data-bb-add="1">' +
        esc(inIt ? tl("Already in the combo") : tl("Add {pick} at {odds} to the combo", { pick: pickName(cur, side), odds: Number(cur.odds[side]).toFixed(2) })) + "</button>";
    } else {
      add = '<div class="bt-slip-note">' + esc(tl("Pick a match and a side above, then add it to the combo.")) + "</div>";
    }
    const rows = legs.map((l, i) => {
      const c = cardOf(l);
      const odds = c && c.odds[l.teamId];
      return '<div class="bt-open-row" style="display:flex;gap:8px;align-items:center">' +
        '<div style="flex:1;min-width:0"><div class="bt-open-team">' + esc(c ? pickName(c, l.teamId) : "?") + "</div>" +
        '<div class="bt-open-note" style="opacity:.7;font-size:12px">' + esc(c ? matchName(c) : tl("No longer on the board")) + "</div></div>" +
        '<div class="bt-open-odds">' + (odds ? Number(odds).toFixed(2) : "-") + "</div>" +
        '<button class="btn" style="padding:2px 8px" data-bb-del="' + i + '" aria-label="' + esc(tl("Remove")) + '">✕</button></div>';
    }).join("");
    const n = stakeNum(), odds = totalOdds();
    const ok = legs.length >= 2 && legs.every((l) => { const c = cardOf(l); return c && c.odds[l.teamId]; }) && n >= (b.min || 0) && n <= (b.budget || Infinity);
    const body = legs.length
      ? rows +
        '<div style="display:flex;justify-content:space-between;margin:8px 0 4px"><span>' + esc(tl("Total odds")) + "</span><b>" + odds.toFixed(2) + "</b></div>" +
        '<div class="bt-stake"><label class="bt-stake-k" for="bb-stake">' + esc(tl("Stake")) + "</label>" +
        '<input id="bb-stake" class="bt-stake-in" type="text" inputmode="numeric" value="' + esc(stake) + '" placeholder="' + (b.min || 0) + '">' +
        '<div class="bt-stake-out" id="bb-out">' + esc(n ? tl("Return if it comes in") + ": " + money(Math.round(n * odds)) : "") + "</div></div>" +
        '<div style="display:flex;gap:8px"><button class="bt-place" style="flex:1"' + (ok ? "" : " disabled") + ' data-bb-place="1">' + esc(tl("Place the combo")) + "</button>" +
        '<button class="btn" data-bb-clear="1">' + esc(tl("Clear")) + "</button></div>"
      : "";
    return '<div class="bt-slip bb-combo" style="margin-top:12px">' +
      '<div class="bt-slip-kind">' + esc(tl("Combo")) + (legs.length ? " · " + legs.length : "") + "</div>" +
      '<div class="bt-slip-note" style="opacity:.6;font-size:12px">' + esc(tl("{n} picks, odds capped at {max}", { n: info().maxLegs || 10, max: info().maxOdds || 1000 })) + "</div>" +
      body + add + historyHtml() + "</div>";
  }
  function historyHtml() {
    const list = (info().combos || []).slice(0, 8);
    if (!list.length) return "";
    return '<div class="bt-open" style="margin-top:12px"><div class="bt-open-k">' + esc(tl("Your combos")) + "</div>" +
      list.map((c) => {
        const st = !c.settled ? tl("Running") : c.won ? tl("Won {money}", { money: money(c.returned) }) : tl("Lost");
        const marks = c.legs.map((l) => (l.result === "won" ? "✓" : l.result === "lost" ? "✗" : l.result === "void" ? "↺" : "•") + " " + l.pick).join(" · ");
        return '<div class="bt-open-row"><div style="display:flex;justify-content:space-between;gap:8px"><span>' +
          esc(money(c.stake) + " @ " + Number(c.odds).toFixed(2)) + "</span><b>" + esc(st) + "</b></div>" +
          '<div class="bt-open-note" style="opacity:.7;font-size:12px">' + esc(marks) + "</div></div>";
      }).join("") + "</div>";
  }

  const origSlip = betSlipHtml;
  betSlipHtml = function () {
    const html = origSlip.apply(this, arguments);
    try {
      legs = legs.filter((l) => cardOf(l)); // matches already played leave the combo
      return html + comboHtml();
    } catch (e) { return html; }
  };

  document.addEventListener("input", (ev) => {
    const t = ev.target;
    if (!t || t.id !== "bb-stake") return;
    stake = String(t.value || "").replace(/[^0-9]/g, "");
    if (t.value !== stake) t.value = stake;
    const out = document.getElementById("bb-out");
    const n = stakeNum();
    if (out) out.textContent = n ? tl("Return if it comes in") + ": " + money(Math.round(n * totalOdds())) : "";
    const btn = document.querySelector("[data-bb-place]");
    const b = book();
    if (btn) btn.disabled = !(legs.length >= 2 && n >= (b.min || 0) && n <= (b.budget || Infinity));
  });
  document.addEventListener("click", async (ev) => {
    const el = ev.target.closest && ev.target.closest("[data-bb-add],[data-bb-del],[data-bb-clear],[data-bb-place]");
    if (!el) return;
    ev.preventDefault();
    ev.stopPropagation();
    if (el.hasAttribute("data-bb-add")) {
      let cur = null, side = null;
      try { cur = betCardByKey(betPick); side = betSide; } catch (e) {}
      if (!cur || side == null) return;
      if (!legs.some((l) => keyOf(l) === cur.kind + ":" + cur.ref)) legs.push({ kind: cur.kind, ref: cur.ref, teamId: Number(side) });
      render();
      return;
    }
    if (el.hasAttribute("data-bb-del")) { legs.splice(Number(el.getAttribute("data-bb-del")), 1); render(); return; }
    if (el.hasAttribute("data-bb-clear")) { legs = []; render(); return; }
    if (el.hasAttribute("data-bb-place")) {
      el.disabled = true;
      const res = await hubPlus.call("better-betting", "place", { legs, stake: stakeNum() });
      if (!res || !res.ok) { showToast((res && res.error) || "Error", "error"); el.disabled = false; return; }
      if (res.snapshot) S = res.snapshot;
      const odds = res.result && res.result.combo ? res.result.combo.odds : totalOdds();
      legs = []; stake = "";
      render();
      showToast(tl("Combo on at {odds}.", { odds: Number(odds).toFixed(2) }));
    }
  }, true);
})();
