---
name: wuxia-battle-dev
description: Stages & Battle Combat specialist for Wuxia Tactic SRPG. Use for map-node stage progression, enemy spawning, Dijkstra movement, combat formulas, sect style triangle, enemy AI, Canvas rendering, level-up, and battle HUD.
---

# Wuxia Battle & Stages Agent Skill

## Scope & Owned Files
- `js/battle/battle.js`, `js/battle/map-cam.js`, `js/battle/combat.js`, `js/battle/ai.js`, `js/battle/render.js`, `js/battle/levelup.js`
- `js/ui/battle-ui.js` (battle HUD, `#unitCard`, `#actMenu`, `#atkModal`, `#batItem`)
- `js/data/constants.js` (`SPEC`, `TERRAIN`, `TEN_GREAT_SECTS`, `STYLE_BEATS`, `BATTLE_ITEMS`, `POSE_ROW`)
- `js/core/sprite-reader.js`, `js/core/sfx.js`

## Guidelines
1. Preserve GBA Fire Emblem tactical feel adapted to Wuxia (10 Great Sects & `STYLE_BEATS` triangle, permadeath, turn-based phases, clear attack forecast).
2. Ensure Canvas camera, tile selection, and battle action menus work smoothly on portrait mobile touchscreens (`bottom: var(--nav-h)`).
3. Keep all player-facing text in Thai and all assets offline-first for APK packaging.
4. No ES module `import`/`export`; preserve `<script>` load order in `index.html`.
5. Run `node --check` on every modified JS file and test battle flows at `390x844` portrait viewport.
