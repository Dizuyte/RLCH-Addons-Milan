# Changelog

## v1.8.0

- For **RL Career Hub 0.2.0-beta.38** and RLC Hub Addon Manager **v1.3**: every addon checked on the new game version
  (2 full seasons, manager and player careers, with and without Filiphi's Modifier, UI windows, betting odds, 1v1/2v2
  match preview and full time). Each addon says it is made for 0.2.0-beta.38 now (new patch version for the updater).
- **Pro presets** 1.3.2: the game now dresses the bots with Matiyo's presets itself, in every save. The addon is hidden on
  the new-career screen and does nothing on 0.2.0-beta.38 (it removes its old hook if one is left). Older saves that use
  it still open.
- **Monthly expenses mail** 1.3.2 (with **RLC staff** 1.3.2): the mail now says what the wages cost each week and if the
  wage budget covers them ("covered by your wage budget, nothing came out of the bank") or by how much it is overspent
  (the board takes the overspend from the bank on the 1st).

## v1.7.0

- For **RL Career Hub 0.2.0-beta.36** and RLC Hub Addon Manager **v1.2.1**: every addon checked on the new game version
  (2 full seasons, manager and player careers, with and without Filiphi's Modifier, UI windows). Nothing to change in the
  code: each addon only says it is made for 0.2.0-beta.36 now (new patch version so the updater picks it up).
- Conflicts with Filiphi's **Modifier** pack, so two addons doing the same job are never on in the same save (the one
  turned on last wins):
  - **Better betting** 1.0.1 and *Modifier: Betting*;
  - **Scout levels** 1.3.1 and *Modifier: Club*;
  - **Facility rent**, **Club business** and **My career** 1.3.1 and *Modifier: Late game*.

## v1.6.0

- **1v1 & 2v2 titles** (new, manager and player careers): the winners of the game's own 1v1 and 2v2 events (RL Career
  Hub 0.2.0-beta.34+) get a title above their car: RLCS 1v1/2v2 World Champion and RLCS 1v1/2v2 Regional Champion.
  Added to a save that is already going, the 1v1/2v2 already won get their titles too.

## v1.5.0

- For RL Career Hub **0.2.0-beta.35**, with RLC Hub Addon Manager **v1.2** (v1.1 works too).
- **RLCS 1v1 & 2v2** and **Esports World Cup** (rlc-events 1.4.0): your matches work like the game's 3v3 matches.
  - *Play match* / *Watch match* opens the match preview first: the pitch with 1, 2 or 3 players, your line-up and the
    opponent's, then Rocket League starts from there.
  - After the series, the full-time screen shows each game with the score sheets (points, goals, assists, saves, shots),
    the shots and the saves. It also shows after a simulated series (*Full time* button).

## v1.4.0

- For RL Career Hub **0.2.0-beta.35** (and .34), with RLC Hub Addon Manager **v1.1**.
- Every addon says if it works in manager and/or player careers (`careers`); the manager greys out the others.
- **Better betting** (new): combos of 2 to 10 picks, and bets on the 1v1 / 2v2 / EWC matches.
- **RLCS 1v1 & 2v2**: turns off the game's own 1v1/2v2 (new in beta.34) in the save, these ones run instead.
- **Club offers**: offers depend on your reputation as a manager over several seasons; at most one level above
  your club, world-class clubs only after a Major or Worlds win, champions do not look for a manager.
- **rlc-events**: with Better betting, brackets are drawn the day before an event.
- **Archives**: the RLCS ranking has its card background again; the tab also shows in player careers.

## v1.3.0

- First version as RLC Hub Addon Manager addons: every feature of RLC Enhancer v1.3, one addon each (19 folders, 2 of them shared
  libraries). "Facility upkeep" is now "Facility rent"; the World editor replacement is its own addon.
