---
name: wuxia-mobile-opt
description: Mobile Responsive & File-Size Optimization specialist for Wuxia Tactic SRPG. Use for adapting layouts across mobile screen sizes (including browser bars and safe areas), preventing stretched UI/images, auditing unused assets, and compressing WebP/CSS/JS to keep web and APK sizes small.
---

# Wuxia Mobile Responsive & Optimization Agent Skill

## Responsibilities
1. **Responsive Mobile Ergonomics**:
   - Support compact and tall portrait phones (`360×640`, `390×720`, `390×844`, `412×915`) and mobile browsers with dynamic address bars (`100dvh`/`100svh`, `env(safe-area-inset-*)`).
   - Prevent distortion on pixel-art UI frames by using CSS 9-slice (`border-image`) or `object-fit: contain` / `background-size: contain` instead of stretched `100% 100%`.
   - Keep touch targets `>= 44×44px`, prevent horizontal overflow, and preserve smooth scrolling (`touch-action: pan-y`).
2. **File-Size & Asset Optimization**:
   - Audit `assets/sprites/` and `assets/fonts/` for large files, oversized resolutions, and unused/orphan assets (always grep all references in `index.html`, `css/`, and `js/` before removing anything).
   - Re-encode/resize `.webp` sprites cleanly with Pillow while preserving pixel-art crispness and transparent backgrounds.
   - Report exact before/after asset sizes (KB/MB) and total repo footprint.
3. **Technical Guardrails**:
   - Keep 100% offline-first assets (no external CDNs) for Capacitor APK packaging.
   - Never introduce ES module `import`/`export`; preserve `<script>` load order in `index.html`.
   - Run `node --check` on every modified JS file and bump `?v=...` cache-busting params when editing CSS/JS/assets.
