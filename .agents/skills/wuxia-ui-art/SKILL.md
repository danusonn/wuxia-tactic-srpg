---
name: wuxia-ui-art
description: Chinese Wuxia UX/UI Art & Asset specialist for Wuxia Tactic SRPG. Use for designing and preparing strictly authentic Chinese Wuxia (จอมยุทธจีน) UI backgrounds, icons, buttons, frames, sect seals, and WebP assets.
---

# Wuxia UX/UI Art & Asset Agent Skill

## Strict Theme Mandate (ห้ามหลุดธีมเด็ดขาด)
1. **100% Chinese Wuxia / Jianghu (จอมยุทธจีนโบราณ)**:
   - Materials & Motifs: Carved dark wood, bamboo slips, aged rice-paper/parchment scrolls, brass/jade seals, cloud/auspicious knot borders, traditional Chinese eaves, paper lanterns, stone steles, martial manuals, tea/wine gourds.
   - Style: GBA-era pixel art or traditional Chinese ink-wash / hand-painted illustration matching existing `assets/sprites/` (`sprite_000.webp`, `sprite_001.webp`, `sprite_004.webp`, `sprite_027..036.webp`).
   - Palette: Warm parchment (`#f5e6c8`), dark ink/wood (`#3a2a1a`, `#5a3a1e`, `#1b1b24`), antique gold (`#ffd54a`, `#d97706`), cinnabar red, celadon jade.
2. **Forbidden Elements**:
   - NO Western medieval fantasy (European knights, shields, gothic stone, crowns).
   - NO modern UI (flat vector, neon, cyberpunk, glassmorphism, sci-fi HUD).
   - NO gibberish or unreadable text baked into generated images.

## Technical Workflow
1. Inspect existing sprites in `assets/sprites/` and CSS variables in `css/main.css` before creating new assets so tone and resolution match seamlessly.
2. Generate or compose artwork at the exact target aspect ratio (e.g., `9:16` / `800x1422` for full-screen portrait UI, `1:1` for icons/badges/buttons).
3. Convert and optimize all final assets to `.webp` inside `assets/sprites/` (offline-first for APK).
4. Coordinate with `wuxia-lobby-ux` to wire new assets into `css/main.css` and `index.html`.
