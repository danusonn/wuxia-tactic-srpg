---
name: wuxia-srpg-dev
description: Specialized skill for developing, balancing, debugging, and preparing APK builds for Wuxia Tactic SRPG (SRPG Tower), a portrait mobile GBA-style Fire Emblem Wuxia SRPG in vanilla HTML/CSS/JS.
---

# Wuxia Tactic SRPG Developer Skill

Use this skill when adding features, fixing bugs, balancing combat/sects, adjusting portrait mobile UI, or preparing the game for Android APK packaging.

## Project Location & Structure
- Root: `/home/antigravity/wuxia-tactic-srpg/Wuxia tactic SRPG/`
- `index.html` — Screen containers (`#menu`, `#lobby`, `#roster`, `#unitDetail`, `#armory`, `#shop`, `#sect`, `#team`, `#memorial`, `#battle`) and modals (`#itemModal`, `#sectModal`, `#atkModal`, `#batItem`, `#confirmModal`).
- `css/main.css` — Portrait mobile layout, safe-area insets, `--nav-h: 19.5vw`, `Itim` font, paper/parchment theme.
- `js/data/constants.js` — `SPEC`, `TEN_GREAT_SECTS`, `SECT_BADGE`, `STYLE_BEATS`, `BATTLE_ITEMS`, `TERRAIN`, `POSE_ROW`.
- `js/core/state.js` — Save/load (`SAVE_KEY = 'srpg_tower_v1'`), inventory, gold, power tiers.
- `js/core/sprite-reader.js` — 22-frame sprite sheet slicing and sect outfit mapping.
- `js/core/sfx.js` — Web Audio sound effects.
- `js/battle/` — `battle.js` (state/spawning/selection), `map-cam.js` (map/camera/Dijkstra movement), `combat.js` (damage/style triangle/forecast), `ai.js` (enemy AI & turn switching), `render.js` (canvas rendering), `levelup.js` (EXP & level-up popup).
- `js/ui/` — `menu-lobby.js`, `battle-ui.js`, `shop-inventory.js`, `roster-detail.js`.
- `js/main.js` — App initialization and navbar/tab event wiring.

## Development Workflows

### 1. Adding or Modifying Sects / Units / Items / Stages
- **Sects**: Edit `TEN_GREAT_SECTS` and `SECT_BADGE` in `js/data/constants.js`. Ensure `type` is one of `hard`, `soft`, or `agile`, and check `sprite-reader.js` for sect outfit sprite mappings.
- **Items**: Add battle items to `BATTLE_ITEMS` in `js/data/constants.js` and handle effects in `js/battle/battle.js` and `js/ui/shop-inventory.js`.
- **Global Scope Rule**: Never use `import`/`export`. All functions/variables are shared globally in the `<script>` load order defined in `index.html`. If you add a new `.js` file, add its `<script>` tag to `index.html` in the proper dependency order.

### 2. Portrait Mobile UI & Canvas Changes
- Target portrait mobile screens (`390x844` / `9:16`).
- Keep `#navbar` fixed at the bottom (`height: var(--nav-h)`), and ensure `.screen` and `#battle canvas` respect `bottom: var(--nav-h)`.
- Use touch-friendly tap targets (>= 44px) and avoid hover-only interactions.
- Keep all assets local (`assets/sprites/`, `assets/fonts/`) for offline APK compatibility.

### 3. APK Packaging Readiness (Capacitor)
When the user is ready to export to APK:
1. Verify zero external network requests (no CDN fonts/scripts/images).
2. Remove or gate any debug/test bonuses in `js/main.js` (e.g. `testBonus`, `testBonus2`, `testBook`, `testPotion`) if building for release.
3. Wrap with Capacitor (`npx cap init`, `npx cap add android`, copy web assets to `www/`, `npx cap sync android`).

### 4. Verification Checklist
After any code edit:
1. Run `node --check` on every modified `.js` file.
2. Start a local server (`python3 -m http.server 8000` in the game directory) and test in a portrait mobile viewport (`390x844`), verifying there are no console errors or broken asset paths.
