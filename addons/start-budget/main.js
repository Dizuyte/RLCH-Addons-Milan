/* Starting transfer budget - addon for RLC Hub Addon Manager - (c) 2026 Milan. All rights reserved.
   Taken from RLC Enhancer v1.3. Main process: the budget picked on the new-career screen is given to the club when the save is created.
   No copy, reuse or redistribution without Milan's written permission. */

module.exports = function (hub) {
  const engine = hub.engine;
  let pendingBudget = null;
  // picked on the new-career screen, before the save exists
  hub.action("set-budget", (v) => {
    const n = Number(v);
    pendingBudget = v === null || v === undefined || v === "" || !Number.isFinite(n) ? null : Math.max(0, Math.min(1e9, Math.round(n)));
    return { ok: true, budget: pendingBudget, save: false };
  });
  const orig = engine.generateLeague;
  engine.generateLeague = function () {
    const st = orig.apply(this, arguments);
    try {
      if (pendingBudget != null && st && Array.isArray(st.teams)) {
        const t = st.teams.find((x) => x.id === st.userTeamId);
        if (t) {
          const before = t.budget;
          t.budget = pendingBudget;
          try {
            const a = engine.fmtMoney(before), b = engine.fmtMoney(pendingBudget);
            for (const m of st.inbox || []) {
              if (m && m.type === "board" && typeof m.body === "string" && m.body.indexOf(a) >= 0) { m.body = m.body.replace(a, b); break; }
            }
          } catch (_x) {}
          hub.log("start transfer budget " + t.name + " " + before + " -> " + pendingBudget);
        }
      }
    } catch (err) { hub.log("budget: " + err.message); }
    pendingBudget = null;
    return st;
  };
};
