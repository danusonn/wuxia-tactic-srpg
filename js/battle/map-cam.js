// =====================================================================
// js/battle/map-cam.js
// =====================================================================

// --- แผนที่ จุดเกิด กล้อง Canvas และการเดิน Dijkstra ---
// ===== แผนที่ 32×32 สุ่มทุกครั้งที่เข้าการรบ =====
const SPAWN = { playerSpots: [], enemySpots: [] };
let camReady = false;
const passableCode = c => c === 0 || c === 1;   // หญ้า ป่า เดินได้ กำแพงเดินไม่ได้

function generateMap() {
  const LO = Math.min(6, Math.floor(COLS / 3));
  const m = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  for (let i = 0; i < 22; i++) {                 // กลุ่มป่า
    const cx = rnd(LO, COLS - 1 - LO), cy = rnd(0, ROWS - 1), r = rnd(1, 3);
    for (let y = cy - r; y <= cy + r; y++)
      for (let x = cx - r; x <= cx + r; x++)
        if (x >= 0 && y >= 0 && x < COLS && y < ROWS && (x - cx) ** 2 + (y - cy) ** 2 <= r * r) m[y][x] = 1;
  }
  for (let i = 0; i < 10; i++) {                 // กำแพงสั้น ๆ
    let x = rnd(LO, COLS - 1 - LO), y = rnd(0, ROWS - 1);
    const len = rnd(3, 6), horiz = Math.random() < 0.5;
    for (let s2 = 0; s2 < len; s2++) {
      if (x >= 0 && y >= 0 && x < COLS && y < ROWS) m[y][x] = 2;
      if (horiz) x++; else y++;
    }
  }
  for (let y = 0; y < ROWS; y++)                 // เคลียร์โซนเริ่มต้นของสองฝั่ง
    for (let x = 0; x < COLS; x++)
      if ((x <= 5 || x >= COLS - 6) && m[y][x] === 2) m[y][x] = 0;
  MAP = m;
}

// เลือกช่องที่อยู่รวมกลุ่มกันรอบจุดสุ่มหนึ่งจุด
function pickNear(cells, n) {
  let best = null;
  for (let t = 0; t < 200; t++) {
    const a = cells[Math.floor(Math.random() * cells.length)];
    const near = cells.filter(c => Math.abs(c[0] - a[0]) + Math.abs(c[1] - a[1]) <= 3);
    if (near.length >= n) return near.sort(() => Math.random() - 0.5).slice(0, n);
    if (!best || near.length > best.length) best = near;
  }
  return (best || cells).slice(0, n);
}

// จำนวนช่องรอบตัวที่เดินเข้าได้ ใช้กันไม่ให้หน่วยเริ่มต้นถูกล้อมจนขยับไม่ได้
function openNeighbors(x, y) {
  let n = 0;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const nx = x + dx, ny = y + dy;
    if (nx >= 0 && ny >= 0 && nx < COLS && ny < ROWS && passableCode(MAP[ny][nx])) n++;
  }
  return n;
}

function computeSpawns() {
  const pc = [], ec = [];
  for (let y = 0; y < ROWS; y++)
    for (let x = 0; x < COLS; x++)
      if (passableCode(MAP[y][x])) {
        if (x <= 5 && openNeighbors(x, y) >= 2) pc.push([x, y]);
        if (x >= COLS - 6 && openNeighbors(x, y) >= 2) ec.push([x, y]);
      }
  SPAWN.playerSpots = pickNear(pc, 6);
  SPAWN.enemySpots = pickNear(ec, 7);
  if (SPAWN.playerSpots.length < 6) SPAWN.playerSpots = pc.slice(0, 6);
  if (SPAWN.enemySpots.length < 7) SPAWN.enemySpots = ec.slice(0, 7);
}

// ===== Canvas =====
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
let W, H, T, ox, oy;
function viewTop() { return 56 * (devicePixelRatio || 1); }
function viewBottom() { return H - 300 * (devicePixelRatio || 1); }
function centerCam() {
  ox = (W - T * COLS) / 2;
  oy = (viewTop() + viewBottom()) / 2 - T * ROWS / 2;
}
function clampCam() {
  const bw = T * COLS, bh = T * ROWS;
  ox = bw <= W ? (W - bw) / 2 : Math.min(0, Math.max(W - bw, ox));
  const vt = viewTop(), vb = viewBottom();
  oy = bh <= vb - vt ? (vt + vb) / 2 - bh / 2 : Math.min(vt, Math.max(vb - bh, oy));
}
function focusOn(x, y) {
  ox = W / 2 - (x + 0.5) * T;
  oy = (viewTop() + viewBottom()) / 2 - (y + 0.5) * T;
  clampCam();
}

function resize() {
  const dpr = devicePixelRatio || 1;
  W = canvas.width = innerWidth * dpr;
  H = canvas.height = (innerHeight - innerWidth * 0.195) * dpr;
  T = 44 * dpr;
  if (!camReady) centerCam();
  clampCam();
  draw();
}
addEventListener('resize', resize);

let drag = null;
canvas.addEventListener('pointerdown', e => {
  panToken++;
  drag = { x: e.clientX, y: e.clientY, ox, oy, moved: false, id: e.pointerId };
});
canvas.addEventListener('pointermove', e => {
  if (!drag || drag.id !== e.pointerId) return;
  const dpr = devicePixelRatio || 1;
  const dx = (e.clientX - drag.x) * dpr, dy = (e.clientY - drag.y) * dpr;
  if (!drag.moved && Math.hypot(dx, dy) < 8 * dpr) return;
  drag.moved = true;
  ox = drag.ox + dx;
  oy = drag.oy + dy;
  clampCam();
  draw();
});
canvas.addEventListener('pointerup', e => {
  if (!drag || drag.id !== e.pointerId) return;
  const d = drag;
  drag = null;
  if (d.moved || phase === 'over') return;
  const dpr = devicePixelRatio || 1;
  const tx = Math.floor((d.x * dpr - d.ox) / T);
  const ty = Math.floor((d.y * dpr - d.oy) / T);
  if (tx < 0 || ty < 0 || tx >= COLS || ty >= ROWS) return;
  onTap(tx, ty);
});
canvas.addEventListener('pointercancel', () => { drag = null; });

// ===== การเดิน (Dijkstra แบบง่าย) =====
function computeReach(u) {
  const cost = Array.from({ length: ROWS }, () => Array(COLS).fill(Infinity));
  cost[u.y][u.x] = 0;
  const open = [[u.x, u.y]];

  while (open.length) {
    let bi = 0;
    for (let i = 1; i < open.length; i++) {
      const [a, b] = open[i], [c, d] = open[bi];
      if (cost[b][a] < cost[d][c]) bi = i;
    }
    const [x, y] = open.splice(bi, 1)[0];

    for (const [dx, dy] of [[1,0], [-1,0], [0,1], [0,-1]]) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS) continue;
      const tc = TERRAIN[MAP[ny][nx]].cost;
      if (tc === Infinity) continue;
      if (alive().some(o => o.team !== u.team && o.x === nx && o.y === ny)) continue;
      const nc = cost[y][x] + tc;
      if (nc <= u.mov && nc < cost[ny][nx]) {
        cost[ny][nx] = nc;
        open.push([nx, ny]);
      }
    }
  }

  const set = new Set();
  for (let y = 0; y < ROWS; y++)
    for (let x = 0; x < COLS; x++)
      if (cost[y][x] <= u.mov && (!at(x, y) || (x === u.x && y === u.y)))
        set.add(k(x, y));
  return set;
}


// --- กล้องเลื่อนนุ่มนวล (panTo) ---
// ===== กล้องเลื่อนนุ่มนวล (ใช้ตอนศัตรูเดิน) =====
let panToken = 0;
function camTargetFor(x, y) {
  const save = [ox, oy];
  focusOn(x, y);
  const to = { x: ox, y: oy };
  [ox, oy] = save;
  return to;
}
function panTo(x, y, ms = 400) {
  const token = ++panToken;
  const from = { x: ox, y: oy };
  const to = camTargetFor(x, y);
  const t0 = performance.now();
  const frame = now => {
    if (token !== panToken) return;
    const p = Math.min(1, (now - t0) / ms);
    const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
    ox = from.x + (to.x - from.x) * e;
    oy = from.y + (to.y - from.y) * e;
    draw();
    if (p < 1) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

