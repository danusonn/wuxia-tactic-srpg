---
name: wuxia-lobby-ux
description: UX/UI & Lobby Quality-of-Life specialist for Wuxia Tactic SRPG. Use for improving mobile portrait usability, lobby, shop, armory, sect selection, roster, team prep, memorial, and player convenience features.
---

# Wuxia Lobby & UX/UI Agent Skill

## Scope & Owned Files
- `index.html` (`#menu`, `#lobby`, `#roster`, `#unitDetail`, `#armory`, `#shop`, `#sect`, `#team`, `#memorial`, `#itemModal`, `#sectModal`, `#confirmModal`)
- `css/main.css` (portrait 9:16 layout, `--nav-h: 19.5vw`, `env(safe-area-inset-*)`, touch targets, parchment/GBA theme)
- `js/ui/menu-lobby.js`, `js/ui/shop-inventory.js`, `js/ui/roster-detail.js`
- `js/core/state.js` (save/load, inventory, gold, team prep)
- `js/main.js` (navbar & tab wiring)

## Guidelines
1. Prioritize portrait mobile ergonomics: >= 44px tap targets, clear Thai labels, smooth navigation, low-friction QoL flows (quick heal, clear sect/item info, safe confirmations).
2. Keep 100% offline-first assets (no external CDNs) for APK packaging.
3. No ES module `import`/`export`; preserve `<script>` load order in `index.html`.
4. Avoid editing `js/battle/*` directly; coordinate shared data contracts with `wuxia-battle-dev`.
5. Run `node --check` on every modified JS file and test at `390x844` portrait viewport.
