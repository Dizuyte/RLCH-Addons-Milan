/* Pro presets - addon for RLC Hub Addon Manager - (c) 2026 Milan. All rights reserved.
   Taken from RLC Enhancer v1.3. Main process: puts the RLCareerProPresets hook in the copy's start_match.py (once) and turns it on or off for each save before a match.
   RL Career Hub 0.2.0-beta.38 has the presets built in: the addon then does nothing (kept so older saves still open with it).
   No copy, reuse or redistribution without Milan's written permission. */

const fs = require("fs");
const path = require("path");
module.exports = function (hub) {
  const BEGIN = "# >>> RLC Hub Addon Manager pro presets hook (addon pro-presets, delete this block to disable) >>>";
  const END = "# <<< RLC Hub Addon Manager pro presets hook <<<";
  const ANCHORS = ["# <<< RLCareerBotMixer hook <<<", 'spec = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))'];
  const flag = path.join(hub.dir, "ON");
  let native = false;
  function setFlag(yes) {
    try { if (yes) fs.writeFileSync(flag, "1"); else if (fs.existsSync(flag)) fs.unlinkSync(flag); } catch (e) { hub.log("flag: " + e.message); }
  }
  // the hook finds this addon's folder from start_match.py's own place (no user name written in the game files)
  function installHook() {
    const target = hub.gameDir ? path.join(hub.gameDir, "..", "rlbot", "start_match.py") : null;
    if (!target || !fs.existsSync(target)) { hub.log("start_match.py not found, presets off"); return; }
    const rel = path.relative(path.dirname(target), hub.dir).split(path.sep).map((x) => JSON.stringify(x)).join(", ");
    const raw = fs.readFileSync(target, "utf8");
    const eol = raw.indexOf("\r\n") >= 0 ? "\r\n" : "\n";
    const lines = raw.split(eol);
    const start = lines.findIndex((l) => l.trim() === BEGIN);
    if (start >= 0) {
      const end = lines.findIndex((l, i) => i > start && l.trim() === END);
      lines.splice(start, (end >= 0 ? end : start) - start + 1);
    }
    // RL Career Hub 0.2.0-beta.38+ dresses the bots with Matiyo's presets itself (rlbot/pro_liveries.py): no hook, nothing to do
    if (fs.existsSync(path.join(path.dirname(target), "pro_liveries.py"))) {
      native = true;
      const clean = lines.join(eol);
      if (clean !== raw) { fs.writeFileSync(target + ".tmp", clean, "utf8"); fs.renameSync(target + ".tmp", target); }
      hub.log("pro presets are built into this game version: addon not needed, it does nothing");
      return;
    }
    let at = -1;
    for (const a of ANCHORS) { at = lines.findIndex((l) => l.trim() === a); if (at >= 0) break; }
    if (at < 0) at = lines.findIndex((l) => /^\s*spec\s*=\s*json\.loads?\(/.test(l));
    if (at < 0) { hub.log("start_match.py changed, presets off"); return; }
    const indent = lines[at].slice(0, lines[at].length - lines[at].trimStart().length);
    const hook = [
      BEGIN,
      "try:",
      "    import os as _os, sys as _sys",
      "    _liv_home = _os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), " + rel + "))",
      '    if _os.path.isfile(_os.path.join(_liv_home, "liveries.py")) and _os.path.isfile(_os.path.join(_liv_home, "ON")):',
      "        _sys.path.insert(0, _liv_home)",
      "        import liveries",
      "        spec = liveries.dress(spec)",
      "except Exception as _exc:  # an addon must never stop a match from starting",
      '    print(f"[liveries] skipped: {_exc!r}", flush=True)',
      END,
    ];
    lines.splice(at + 1, 0, ...hook.map((l) => indent + l));
    const out = lines.join(eol);
    if (out === raw) return;
    fs.writeFileSync(target + ".tmp", out, "utf8");
    fs.renameSync(target + ".tmp", target);
    hub.log("hook written in start_match.py");
  }
  try { installHook(); } catch (e) { hub.log("hook: " + e.message); }
  // before every match the game launches: on for saves with this addon, off for the others
  try {
    const prev = hub.get("main", "playMatch");
    if (typeof prev === "function" && !prev.__hubPresets) {
      const wrapped = function () { setFlag(!native && hub.isOn()); return prev.apply(this, arguments); };
      wrapped.__hubPresets = true;
      hub.set("main", "playMatch", wrapped);
    }
  } catch (e) { hub.log("playMatch hook: " + e.message); }
  setFlag(false);
};
