# Wuxia Tactic SRPG — Project Rules

## Overview
- **Genre**: Portrait Mobile Wuxia Tactical SRPG (GBA Fire Emblem-inspired), **node-based world map progression** (`#team` with `sprite_043.webp` map nodes: battle, boss, rest, treasure, event), permadeath (memorial), no gacha. (Note: legacy code/save still uses `save.floor` internally as the stage counter, but the game is NOT a tower—UI and gameplay must treat progression as stages/nodes along the Jianghu map.)
- **Target Platform**: Mobile Portrait (`9:16`, `env(safe-area-inset-*)`, touch-first) — developed in vanilla HTML/CSS/JS and designed to be packaged as an Android **APK** (e.g., via Capacitor).
- **Language**: All player-facing UI, names, descriptions, and comments are in **Thai**.

## Architecture & Critical Constraints
1. **No ES Modules (`import`/`export`)**: Scripts are loaded via `<script>` tags in `index.html` in strict dependency order so the game works on both `file://` and HTTP servers/Capacitor WebView:
   1. `js/data/constants.js` (constants, `SPEC`, `TEN_GREAT_SECTS`, `STYLE_BEATS`, `BATTLE_ITEMS`, `NAV_FOR`)
   2. `js/core/sfx.js`, `js/core/state.js` (`localStorage` key `srpg_tower_v1`), `js/core/sprite-reader.js`
   3. `js/battle/battle.js`, `map-cam.js`, `combat.js`, `ai.js`, `render.js`, `levelup.js`
   4. `js/ui/menu-lobby.js`, `battle-ui.js`, `shop-inventory.js`, `roster-detail.js`
   5. `js/main.js` (init & global event bindings)
2. **Offline-First for APK**:
   - Never reference external CDNs, Google Fonts URLs, or remote images. Use local `assets/fonts/Itim-Regular.ttf` and `assets/sprites/*.webp`.
   - Keep all persistence in `localStorage` via `persist()` / `loadSave()` in `js/core/state.js`.
3. **Portrait Mobile Layout (`css/main.css`)**:
   - Respect `--nav-h: 19.5vw`, `env(safe-area-inset-top/bottom)`, `touch-action: none`, and `overscroll-behavior: none`.
   - Keep interactive buttons/hotspots touch-friendly and test at mobile portrait viewports (e.g., `390x844`).
4. **Core Wuxia Mechanics**:
   - **10 Great Sects (`TEN_GREAT_SECTS`)** replace traditional Fire Emblem class promotion, divided into 3 styles: `hard` (แข็งแกร่ง), `soft` (อ่อนหยุ่น), `agile` (คล่องแคล่ว) with triangle `STYLE_BEATS = { soft: 'hard', hard: 'agile', agile: 'soft' }`.
   - **Sprites**: 22-frame sprite sheets (`POSE_ROW` in `constants.js`, sliced by `sprite-reader.js`).
   - When modifying JS/CSS files, bump the cache-busting query param (`?v=...`) in `index.html` if needed.

## Verification
- Run `node --check <file.js>` on modified JS files to catch syntax errors.
- Serve locally with `python3 -m http.server 8000` and verify in a mobile portrait viewport with zero console errors.

## Specialized Agents
- **`wuxia-lobby-ux`**: Owns UX/UI, mobile portrait ergonomics, Lobby, Roster, Unit Detail, Armory, Shop, Sect selection, Team prep, Memorial, and QoL features (`css/main.css`, `index.html`, `js/ui/menu-lobby.js`, `js/ui/shop-inventory.js`, `js/ui/roster-detail.js`, `js/core/state.js`, `js/main.js`).
- **`wuxia-battle-dev`**: Owns tower stages, maps, enemy spawning, Dijkstra movement, combat formulas, `STYLE_BEATS`, enemy AI, Canvas rendering, level-ups, and battle HUD (`js/battle/*`, `js/ui/battle-ui.js`, `js/data/constants.js`, `js/core/sprite-reader.js`, `js/core/sfx.js`).
- **`wuxia-ui-art`**: Owns strictly authentic Chinese Wuxia (จอมยุทธจีน) UX/UI artwork — backgrounds, buttons, frames, icons, sect seals, and optimized `.webp` assets in `assets/sprites/` matching the game's parchment/wood/GBA aesthetic.
- **`wuxia-mobile-opt`**: Owns responsive mobile adaptation across screen sizes (including browser bars & safe areas, preventing UI/image stretching) and file-size optimization (auditing unused assets, compressing/resizing `.webp` sprites and resources for fast web/APK builds).


