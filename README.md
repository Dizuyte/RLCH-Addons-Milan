# RLCH Addons (Milan)

Every feature of **RLC Enhancer**, as separate addons for **[RLC Hub Addon Manager](https://github.com/Dizuyte/RLC-Hub-Addon-Manager)**,
the addon manager for RL Career Hub. By Milan (Dizuyte). Version **1.7.0**, for RL Career Hub **0.2.0-beta.36**.

Pick only what you want for each career: every addon is turned on or off for each save on the new-career screen.

## Install

1. Install [RLC Hub Addon Manager](https://github.com/Dizuyte/RLC-Hub-Addon-Manager/releases) first.
2. Download the addons from the [releases](https://github.com/Dizuyte/RLCH-Addons-Milan/releases): the full pack, or one zip per addon.
3. Unzip the folders into `Documents\RLC Hub Addon Manager\addons`, then restart RLC Hub Addon Manager.
4. Create a new career and turn the addons on above the Start button.

Each addon folder has its own `README.txt` (English + French) explaining what it does.

## The addons

| Addon | Folder | Author | What it does | Needs | Career |
|---|---|---|---|---|---|
| **Archives** | `archives` | Milan | Liquipedia-style Archives tab: every season, region and event of the save, the RLCS ranking and a page per team. | - | Manager & player |
| **Pro camera for the bots** | `bot-cam` | Milan | When you watch a match from a bot's view, you get a pro-style camera (FOV 110, distance 270, height 100, angle -4...). Needs BakkesMod. Start RLC Hub Addon Manager before Rocket League. | - | Manager & player |
| **Better betting** | `better-betting` | Milan | Combos in the Betting window (2 to 10 picks, the odds multiply), and the 1v1 / 2v2 / EWC matches of the other addons on the book. | - | Manager |
| **Club business** | `club-business` | Milan | Office > Club business: a club store (V-Hive style) and a stream studio that bring money and followers every week, and a bootcamp facility other clubs of your region rent. | - | Manager |
| **Club offers** | `club-offers` | Milan | Other clubs offer you their job during the transfer windows, depending on your reputation as a manager over several seasons; get sacked and the bottom clubs give you a new start. Accept or decline from Club offers. | - | Manager |
| **1v1 & 2v2 titles** | `duel-titles` | Milan | The winners of the game's own 1v1 and 2v2 events get a title above their car (RLCS 1v1/2v2 World Champion, Regional Champion). Player careers too; in a save with RLCS 1v1 & 2v2, that addon gives its own titles. | - | Manager & player |
| **Esports World Cup** | `ewc` | Milan | The 3v3 Esports World Cup between Major 2 and the LCQ, like IRL: 15 invited clubs, an EWC Last Chance Qualifier, 2 GSL groups then playoffs, and the real $1,000,000 prize pool. | `rlc-events` | Manager |
| **Facility rent** | `facility-rent` | Milan | Your biggest facility costs a rent of 1.5% of its price every month, shown on each facility card. | `rlc-staff` | Manager |
| **Media offers warning** | `media-warning` | Milan | A big red warning when a player you send to the media would miss an Open, a Major, the Worlds, a 1v1/2v2 event or a league match; accepting needs a second click. | `rlc-staff` | Manager |
| **Monthly expenses mail** | `monthly-expenses` | Milan | On the 1st of every month, the club accountant mails what the club paid: wages, coach, scouts, rent. | `rlc-staff` | Manager |
| **Multiple World Champion title** | `multi-world-champion` | Milan | A player who won the 3v3 Worlds several times shows "2x RLCS World Champion", "3x..." above his car. | - | Manager & player |
| **My career** | `my-career` | Milan | Office > My career: your clubs, dates, why you left, titles and ranking season by season. The save takes the name of your current club when you change club. | - | Manager |
| **Pro presets** | `pro-presets` | Matiyo | Every bot drives with one of its pro player's real presets: car, decal, wheels, boost, trail, goal explosion and paints, from ~78,000 pro replays (RLCareerProPresets by Matiyo). Settings in config.json. | - | Manager & player |
| **RLCS 1v1 & 2v2** | `rlcs-1v1-2v2` | Milan | RLCS 1v1 and 2v2 Opens in every region and 1v1/2v2 World Championships with 8 entries (every region represented), with players you pick in your squad, their own titles and board targets. | `rlc-events` | Manager |
| **Scout levels** | `scout-levels` | Milan | Scouts have levels 1 to 3 (wage and speed) that you choose in the Scouting window; new careers start with no scout. | `rlc-staff` | Manager |
| **Starting transfer budget** | `start-budget` | Milan | On the new-career screen, choose the club's transfer budget at the start: the club's own, $250K, $1M, $3M or any amount. | - | Manager |
| **In-game title pick** | `title-pick` | Jinxy | Choose which title each player of your club (and your own player) shows above his car in Rocket League, with a live scoreboard preview. | - | Manager & player |
| **Training coach** | `training-coach` | Milan | Hire a training coach ($750 a week) on the Training page: training runs by itself every week and he fills empty slots with the players who will improve the most. | `rlc-staff` | Manager |
| **World editor: automatic replacement** | `world-editor-autosub` | Milan | In the World editor, moving a player who already has a club makes the AI fill the hole he leaves with the closest free agent or pro. | - | Manager & player |

Shared libraries (not shown in the picker, turned on by the addons that need them; keep their folders):

- `rlc-events`: Shared engine of the RLCS 1v1 & 2v2 and Esports World Cup addons.
- `rlc-staff`: Shared code of the RLC Enhancer staff addons (training coach, scout levels, facility rent, monthly expenses, media warning).

## Credits

- **Pro presets**: [RLCareerProPresets](https://github.com/Managone/RLCareerProPresets) by **Matiyo** (MIT), ported to RLC Hub Addon Manager by Milan.
- **In-game title pick**: from [RL Career+](https://github.com/jinxy6/RL-Career-Plus) by **Jinxy** (MIT), ported to RLC Hub Addon Manager by Milan.
- Everything else: Milan, from RLC Enhancer v1.3.

## License

All rights reserved, see [LICENSE.txt](LICENSE.txt): the code can be read, and the addons used in RLC Hub Addon Manager, but not
reused elsewhere without Milan's written permission. Third-party parts keep their own MIT licenses.

---

## Français

Toutes les fonctionnalités de **RLC Enhancer**, en addons séparés pour **RLC Hub Addon Manager**. Installe d'abord RLC Hub Addon Manager, puis
dézippe les dossiers d'addons dans `Documents\RLC Hub Addon Manager\addons`, relance, et active-les en créant une nouvelle
carrière. Chaque dossier a son `README.txt` (anglais + français) qui explique ce qu'il fait. Les addons d'une save peuvent
être changés plus tard depuis l'onglet Setup, après deux avertissements (ça peut casser la save).
