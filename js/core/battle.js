// =====================================================================
// js/core/battle.js
// =====================================================================

// --- ระบบสนามรบ แผนที่ กล้อง และการเดิน (Dijkstra) (original lines 241-502) ---
// =====================================================================
// ===== ระบบการรบ =====
// =====================================================================

let units = [];
let selected = null;
let reach = new Set();
let phase = 'player';   // 'player' | 'enemy' | 'over'
let turn = 1;
let battleEnded = false;

const alive = () => units.filter(u => !u.dead);
const at = (x, y) => alive().find(u => u.x === x && u.y === y);
const dist = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
const k = (x, y) => x + ',' + y;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const info = t => document.getElementById('info').textContent = t;
const targetsIn = u => alive().filter(o => o.team !== u.team && dist(u, o) <= u.rng);
const statLine = u => `HP ${u.hp}/${u.maxHp} · กำลังภายนอก ${u.str} · กำลังภายใน ${u.mag} · กระบวนท่า ${u.dex} · ตัวเบา ${u.spd} · กายาเหล็ก ${u.def} · ลมปราณคุ้มกาย ${u.res} · ลมปราณ ${u.qi}/${MAX_QI} · เดิน ${u.mov} · ระยะ ${u.rng}`;

const MAX_QI = 10;
function U(team, name, x, y, hp, rid) {
  const s = SPEC[name];
  return { team, name, x, y, ...s, hp: hp ?? s.hp, maxHp: s.hp, qi: MAX_QI, rid, acted: false, moved: false, dead: false };
}

// สร้างศัตรูตามชั้น: ชั้นยิ่งสูงยิ่งเยอะและแข็งแรงขึ้น ทุก 10 ชั้นมีผู้บัญชาการ
function makeEnemies(floor) {
  const mult = 1 + (floor - 1) * 0.04;
  const pool = ['โจร', 'ทหารศัตรู', 'โจร', 'ทหารศัตรู', 'ทหารศัตรู', 'โจร'];
  const names = pool.slice(0, clamp(2 + Math.floor(floor / 5), 2, 6));
  if (floor % 10 === 0) names.push('ผู้บัญชาการ');

  const spots = SPAWN.enemySpots.slice();
  spots.sort(() => Math.random() - 0.5);

  return names.map((name, i) => {
    const [x, y] = spots[i];
    const e = U('enemy', name, x, y);
    e.hp = e.maxHp = Math.round(e.maxHp * mult);
    e.str = Math.round(e.str * mult);
    e.mag = Math.round(e.mag * mult);
    e.def = Math.round(e.def * mult);
    e.res = Math.round(e.res * mult);
    return e;
  });
}

function startBattle(rids) {
  const floor = save.floor;
  COLS = ROWS = Math.min(40, 12 + Math.floor((floor - 1) / 2));
  generateMap();
  computeSpawns();
  const players = save.roster.filter(r => rids.includes(r.id)).map((r, i) => {
    // วางหน่วยฝ่ายเราที่ขอบซ้ายตามลำดับ
    const pos = SPAWN.playerSpots[i];
    return U('player', r.cls, pos[0], pos[1], r.hp, r.id);
  });

  units = [...players, ...makeEnemies(floor)];
  for (const u of players) if (!spriteRule(u).img) console.warn('ไม่พบภาพตัวละคร', u.name, spriteRule(u).rule);
  selected = null;
  reach = new Set();
  phase = 'player';
  turn = 1;
  battleEnded = false;

  show('battle');
  camReady = false;
  resize();
  focusOn(SPAWN.playerSpots[0][0], SPAWN.playerSpots[0][1]);
  camReady = true;
  draw();
  info(`ชั้น ${floor} · เทิร์นที่ 1 แตะหน่วยสีฟ้าเพื่อเดิน`);
  // ใส่โบนัสขั้นพลังให้หน่วยฝ่ายเรา
  for (const u of units) {
    if (u.team !== 'player') continue;
    const r = save.roster.find((x) => x.id === u.rid);
    if (!r) continue;
    const b = r.bonus || {};
    for (const k of ['str', 'mag', 'dex', 'spd', 'def', 'res', 'mov', 'rng']) u[k] += b[k] || 0;
    u.maxHp += b.hp || 0;
    u.qi += b.qi || 0;
  }
}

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

// ===== สูตรปะทะ =====
const atkType = u => (u.mag > u.str ? 'magic' : 'physical');
const hitChance = (a, d) => clamp(85 + a.dex * 2 - d.spd * 2, 10, 100);
const critChance = a => a.dex * 1.5;
const isDouble = (a, d) => a.spd - d.spd >= 4;

function damageOf(a, d) {
  const bonus = TERRAIN[MAP[d.y][d.x]].bonus;
  const raw = atkType(a) === 'magic' ? a.mag - (d.res + bonus) : a.str - (d.def + bonus);
  return Math.max(1, raw);
}

// สำนักและสายวิชา: อ่อนชนะแข็ง แข็งชนะคล่องตัว คล่องตัวชนะอ่อน

// --- สูตรปะทะ การควบคุม AI ศัตรู การวาด Canvas และตัวอย่างการโจมตี (original lines 537-1085) ---
function styleRel(a, d) {
  const sa = sectStyle(a.name);
  const sd = sectStyle(d.name);
  if (!sa || !sd) return 0;
  if (STYLE_BEATS[sa] === sd) return 1;
  if (STYLE_BEATS[sd] === sa) return -1;
  return 0;
}
function styleMul(a, d) {
  const r = styleRel(a, d);
  return r === 1 ? 1.25 : r === -1 ? 0.8 : 1;
}
// โอกาสคริติคอลเพิ่ม/ลดตามสายวิชา (+15% ได้เปรียบ, -10% เสียเปรียบ)
function styleCritBonus(a, d) {
  const r = styleRel(a, d);
  return r === 1 ? 15 : r === -1 ? -10 : 0;
}

// ดาเมจและคริติคอลสุทธิ (ใช้ร่วมกันระหว่างการโจมตีจริงและหน้าตัวอย่าง)
function calcDmg(a, d) {
  let dmg = Math.max(1, Math.round(damageOf(a, d) * styleMul(a, d)));
  if (d.guard) dmg = Math.max(1, Math.round(dmg / 2));
  return dmg;
}
const critTotal = (a, d) => clamp(critChance(a) + styleCritBonus(a, d), 0, 100);

function strike(a, d, log) {
  if (a.dead || d.dead) return;
  if (Math.random() * 100 >= hitChance(a, d)) {
    log.push(`${thName(a.name)} โจมตี ${thName(d.name)} แต่พลาด`);
    return;
  }
  let dmg = calcDmg(a, d);
  const crit = Math.random() * 100 < critTotal(a, d);
  if (crit) dmg *= 3;
  d.hp -= dmg;
  log.push(`${thName(a.name)} โจมตี ${thName(d.name)} ${dmg} ดาเมจ${crit ? ' (คริติคอล!)' : ''}`);
  if (d.hp <= 0) { d.dead = true; a.kills = (a.kills || 0) + 1; awardKill(a); log.push(`${thName(d.name)} ล้มลง`); }
}

function combat(a, d) {
  const log = [];
  strike(a, d, log);
  if (!d.dead && dist(a, d) <= d.rng) strike(d, a, log);
  if (isDouble(a, d) && !a.dead && !d.dead) strike(a, d, log);
  if (!d.dead && a.team === 'player') a.fights = (a.fights || 0) + 1;
  return log.join(' / ');
}

// ===== การควบคุมจากการแตะ =====
function onTap(tx, ty) {
  if (phase !== 'player') return;
  const u = at(tx, ty);

  if (selected) {
    if (u === selected) {
      selected = null;
      reach = new Set();
      info('ยกเลิกการเลือก');
      draw();
      return;
    }

    if (u && u.team === 'enemy' && dist(selected, u) <= selected.rng) {
      openAttackPreview(selected, u);
      return;
    }

    if (selected.moved) {
      info('เลือกคำสั่งจากเมนูด้านล่าง');
      return;
    }

    if (!u && reach.has(k(tx, ty))) {
      const mdx = tx - selected.x, mdy = ty - selected.y;
      if (mdx || mdy) {
        selected.walkDir = Math.abs(mdx) >= Math.abs(mdy) ? (mdx < 0 ? 'left' : 'right') : (mdy < 0 ? 'up' : 'down');
        selected.walkUntil = performance.now() + 600;
      }
      selected.x = tx;
      selected.y = ty;
      selected.moved = true;
      reach = new Set();

      info(`${thName(selected.name)} เดินมาแล้ว เลือกคำสั่งจากเมนูด้านล่าง`);
      draw();
      return;
    }

    if (u && u.team === 'player' && !u.acted) {
      select(u);
      return;
    }

    if (u && u.team === 'enemy') {
      info('ศัตรูอยู่นอกระยะโจมตี');
      return;
    }

    selected = null;
    reach = new Set();
    info('');
    draw();
    return;
  }

  if (u && u.team === 'player' && !u.acted) select(u);
}

function select(u) {
  selected = u;
  u.atkMode = false;
  reach = u.moved ? new Set() : computeReach(u);
  info('แตะช่องสีฟ้าเพื่อเดิน แตะศัตรูในระยะเพื่อโจมตี หรือเลือกคำสั่งด้านล่าง');
  draw();
}

function afterAction() {
  draw();
  if (checkOver()) return;
  if (units.filter(u => u.team === 'player' && !u.dead).every(u => u.acted)) {
    setTimeout(endTurn, 600);
  }
}

// ตรวจจบการรบ แล้วส่งผลลัพธ์กลับ Lobby
function checkOver() {
  if (battleEnded) return true;
  if (!alive().some(u => u.team === 'enemy')) { endBattle(true); return true; }
  if (!alive().some(u => u.team === 'player')) { endBattle(false); return true; }
  return false;
}

function endBattle(won) {
  battleEnded = true;
  phase = 'over';
  info(won ? '🎉 ชนะแล้ว!' : '💀 แพ้แล้ว');
  draw();
  setTimeout(() => settle(won), 1400);
}

// อัปเดตผลการรบลงความคืบหน้า: หน่วยที่ตายจะหายถาวรและไปอนุสรณ์
function settle(won) {
  // EXP รายตัว: ปราบศัตรู 40 EXP คูณ 1.2 ต่อชั้น และสู้แต่ไม่ปราบ 5 EXP ต่อครั้ง
  const expPerKill = Math.round(CULT_KILL_EXP * Math.pow(1.2, save.floor - 1));
  for (const u of units) {
    if (u.team !== 'player') continue;
    const r = save.roster.find((x) => x.id === u.rid);
    if (r) getCult(r).points += (u.fights || 0) * CULT_FIGHT_EXP;
  }
  const floor = save.floor;

  for (const u of units) {
    if (u.team !== 'player') continue;
    const idx = save.roster.findIndex(r => r.id === u.rid);
    if (idx === -1) continue;
    if (u.dead) {
      save.memorial.push({ name: thName(u.name), floor });
      save.roster.splice(idx, 1);
    } else {
      save.roster[idx].hp = Math.max(1, u.hp);
    }
  }

  for (const r of save.roster) processCultivation(r);
  if (won) {
    const reward = 100 + floor * 10;
    save.gold += reward;
    save.supplies += 1;
    save.floor = Math.min(TOWER_TOP, floor + 1);
    persist();
    if (floor === TOWER_TOP) {
      clearSave();
      return initMenu('🏆 พิชิตหอคอยสำเร็จ!');
    }
    return showLobby(`ผ่านชั้น ${floor} ได้รับ ${reward} ทอง และ 1 เสบียง`);
  }

  if (!save.roster.length) {
    clearSave();
    save = newSave();
    persist();
    return showLobby('ไม่มีหน่วยเหลือ เริ่มการเดินทางใหม่ตั้งแต่ชั้น 1');
  }
  persist();
  showLobby(`พ่ายแพ้ที่ชั้น ${floor} ลองใหม่อีกครั้ง`);
}

// ===== เทิร์นของศัตรู =====
// ระยะเดินจริงจากฝั่งเราไปยังทุกช่อง (หลบกำแพงและป่า) ใช้ให้ศัตรูหาทางอ้อม
function playerField() {
  const F = Array.from({ length: ROWS }, () => Array(COLS).fill(Infinity));
  const open = [];
  for (const p of alive().filter(p => p.team === 'player')) {
    F[p.y][p.x] = 0;
    open.push([p.x, p.y]);
  }
  while (open.length) {
    let bi = 0;
    for (let i = 1; i < open.length; i++)
      if (F[open[i][1]][open[i][0]] < F[open[bi][1]][open[bi][0]]) bi = i;
    const [x, y] = open.splice(bi, 1)[0];
    const d = F[y][x];
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS) continue;
      const tc = TERRAIN[MAP[ny][nx]].cost;
      if (tc === Infinity) continue;
      const nd = d + tc;
      if (nd < F[ny][nx]) {
        F[ny][nx] = nd;
        open.push([nx, ny]);
      }
    }
  }
  return F;
}

function enemyAct(e) {
  const players = alive().filter(p => p.team === 'player');
  if (!players.length) return '';

  const weakest = list => list.slice().sort((a, b) => a.hp - b.hp)[0];

  const inRange = players.filter(p => dist(e, p) <= e.rng);
  if (inRange.length) return combat(e, weakest(inRange));

  // เดินไปตามเส้นทางที่ใกล้เป้าหมายที่สุด (อ้อมกำแพงได้)
  const F = playerField();
  let best = null, bestF = F[e.y][e.x], bestD = Infinity;
  for (const s of computeReach(e)) {
    const [x, y] = s.split(',').map(Number);
    const f = F[y][x];
    if (f === Infinity) continue;
    const d = Math.min(...players.map(p => Math.abs(x - p.x) + Math.abs(y - p.y)));
    if (f < bestF || (best && f === bestF && d < bestD)) {
      bestF = f;
      bestD = d;
      best = [x, y];
    }
  }
  if (best) { e.x = best[0]; e.y = best[1]; }

  const after = players.filter(p => dist(e, p) <= e.rng);
  if (after.length) return `${e.name} เดินเข้าหา / ` + combat(e, weakest(after));
  return `${e.name} เดินเข้าหา`;
}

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

function endTurn() {
  if (phase !== 'player') return;
  selected = null;
  reach = new Set();
  phase = 'enemy';
  info('ศัตรูกำลังเคลื่อนที่...');
  draw();

  const enemies = units.filter(u => u.team === 'enemy');
  let i = 0;
  const step = () => {
    if (battleEnded) return;
    if (i >= enemies.length) {
      // เทิร์นศัตรูจบ เลื่อนกล้องกลับมาที่ฝั่งเรา
      const pl = alive().filter(p => p.team === 'player');
      if (pl.length) {
        const ax = Math.round(pl.reduce((a, p) => a + p.x, 0) / pl.length);
        const ay = Math.round(pl.reduce((a, p) => a + p.y, 0) / pl.length);
        panTo(ax, ay, 450);
      }
      setTimeout(finishEnemy, 500);
      return;
    }
    const e = enemies[i++];
    if (e.dead) return setTimeout(step, 0);
    // เลื่อนกล้องไปดูศัตรูตัวนี้ ก่อนมันเดิน
    panTo(e.x, e.y, 400);
    setTimeout(() => {
      if (battleEnded) return;
      if (!e.dead) info(enemyAct(e));
      draw();
      if (!e.dead) panTo(e.x, e.y, 350);
      if (checkOver()) return;
      setTimeout(step, 800);
    }, 450);
  };
  setTimeout(step, 300);
}

function finishEnemy() {
  if (battleEnded) return;
  turn++;
  units.forEach(u => {
    if (u.team === 'player' && u.wineTurns > 0) {
      u.wineTurns--;
      if (u.wineTurns === 0) u.str -= 3;
    }
  });
  units.forEach(u => {
    if (u.team === 'player') { u.acted = false; u.moved = false; u.guard = false; u.qi = Math.min(MAX_QI, u.qi + 2); }
  });
  phase = 'player';
  info(`เทิร์นที่ ${turn} แตะหน่วยสีฟ้าเพื่อเดิน`);
  draw();
}

document.getElementById('endTurn').onclick = endTurn;
document.getElementById('endTurn2').onclick = endTurn;

// ===== การวาดภาพ =====
function battlePose(u) {
  if (u.walkUntil && performance.now() < u.walkUntil && u.walkDir) return u.walkDir;
  if (u === selected) return 'selected';
  return 'idle';
}
// ช่องที่ตีได้: ถ้ายังไม่เดินคิดจากทุกช่องที่เดินไปได้ ถ้าเดินแล้วคิดจากตำแหน่งปัจจุบัน
function attackZone() {
  if (!selected || selected.team !== 'player' || selected.acted) return null;
  const origins = selected.moved
    ? [[selected.x, selected.y]]
    : [[selected.x, selected.y], ...[...reach].map(s2 => s2.split(',').map(Number))];
  const tiles = new Set();
  for (const [ax, ay] of origins)
    for (let y = 0; y < ROWS; y++)
      for (let x = 0; x < COLS; x++) {
        const d = Math.abs(x - ax) + Math.abs(y - ay);
        if (d >= 1 && d <= selected.rng) tiles.add(k(x, y));
      }
  const enemies = alive().filter(e => e.team === 'enemy' && tiles.has(k(e.x, e.y)));
  return { tiles, enemies };
}

function rr(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function draw() {
  if (!ctx || !W) return;
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#1b1b24';
  ctx.fillRect(0, 0, W, H);

  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      ctx.fillStyle = TERRAIN[MAP[y][x]].color;
      ctx.fillRect(ox + x * T + 1, oy + y * T + 1, T - 2, T - 2);
    }
  }

  ctx.fillStyle = 'rgba(100,180,255,0.45)';
  for (const s of reach) {
    const [x, y] = s.split(',').map(Number);
    const br = 0.5 + 0.5 * Math.sin(performance.now() / 80);
    const sc = 0.8 + 0.06 * br;
    const ins = (1 - sc) / 2 * T;
    rr(ox + x * T + ins, oy + y * T + ins, T * sc, T * sc, T * 0.14);
    ctx.fillStyle = `rgba(70, 190, 230, ${0.25 + 0.2 * br})`;
    ctx.fill();
    ctx.strokeStyle = `rgba(150, 235, 255, ${0.7 + 0.3 * br})`;
    ctx.lineWidth = Math.max(2, T * 0.04);
    ctx.stroke();
  }

  // ช่องระยะตีสีแดง แสดงหลังเดินเสร็จ ใช้จังหวะหายใจเหมือนช่องเดิน
  const az = attackZone();
  if (az) {
    const br = 0.5 + 0.5 * Math.sin(performance.now() / 80);
    const sc = 0.8 + 0.06 * br;
    const ins = (1 - sc) / 2 * T;
    for (let y = 0; y < ROWS; y++)
      for (let x = 0; x < COLS; x++) {
        if (!az.tiles.has(k(x, y)) || reach.has(k(x, y))) continue;
        rr(ox + x * T + ins, oy + y * T + ins, T * sc, T * sc, T * 0.14);
        ctx.fillStyle = `rgba(230, 70, 70, ${0.25 + 0.2 * br})`;
        ctx.fill();
        ctx.strokeStyle = `rgba(255, 150, 150, ${0.7 + 0.3 * br})`;
        ctx.lineWidth = Math.max(2, T * 0.04);
        ctx.stroke();
      }
  }

  for (const u of alive()) {
    const cx = ox + (u.x + 0.5) * T;
    const cy = oy + (u.y + 0.5) * T;
    const r = T * 0.38;

    ctx.shadowBlur = 0;
    if (u === selected) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 220, 90, 0.95)';
      ctx.lineWidth = Math.max(3, T * 0.07);
      ctx.beginPath();
      ctx.ellipse(cx, cy + T * 0.38, T * 0.4, T * 0.14, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    const bimg = tierImg(u);
    if (u.team === 'player' && bimg && bimg.complete && bimg.naturalWidth) {
      const S = T * 1.5;
      if (u.acted) { ctx.save(); ctx.filter = 'grayscale(1) brightness(1.5)'; ctx.globalAlpha = 0.6; }
      if (bimg.layout22) {
        const sh = sliceSheet22(bimg);
        const pose = battlePose(u);
        let gname, bx;
        if (pose === 'idle') { gname = 'idle'; bx = sh.idle[spriteFrame % 3]; }
        else if (pose === 'selected') { gname = 'ready'; bx = sh.ready[spriteFrame % 3]; }
        else { gname = { left: 'walk_left', right: 'walk_right', down: 'walk_down', up: 'walk_up' }[pose] || 'walk_down'; bx = sh[gname][spriteFrame % 4]; }
        const sc = (T * 1.25) / sh.gh[gname];   // ความสูงตัวละครเท่ากันทุกกลุ่มท่า
        const dw = bx.w * sc, dh = bx.h * sc;
        ctx.drawImage(bimg, bx.x, bx.y, bx.w, bx.h, cx - dw / 2, cy + T * 0.42 - dh, dw, dh);
      } else {
        const cs = 200, S0 = T * 1.1 * 1.25;   // ชุดไร้สำนักเดิม: ตาราง 200 พิกเซล
        ctx.drawImage(bimg, spriteFrame * cs, POSE_ROW[battlePose(u)] * cs, cs, cs, cx - S0 / 2, cy + T / 2 - S0 * 0.98, S0, S0);
      }
      if (u.acted) ctx.restore();
    } else {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = u.team === 'player' ? '#4a90e2' : '#e05a5a';
      ctx.fill();
    }

    if (u === selected) {
      ctx.lineWidth = 4 * (devicePixelRatio || 1);
      ctx.strokeStyle = '#ffd54a';
      ctx.stroke();
    }

    ctx.fillStyle = '#fff';
    ctx.font = `bold ${T * 0.3}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (!(u.team === 'player' && battleImgs[u.name] && battleImgs[u.name].complete)) ctx.fillText(thName(u.name)[0], cx, cy);

    const bw = T * 0.7;
    ctx.fillStyle = '#333';
    ctx.fillRect(cx - bw / 2, cy + r + 2, bw, 4);
    ctx.fillStyle = '#6f6';
    ctx.fillRect(cx - bw / 2, cy + r + 2, bw * (u.hp / u.maxHp), 4);

  }

  // กรอบสี่เหลี่ยมสีเหลืองรอบศัตรูที่อยู่ในช่องระยะตี
  const azF = attackZone();
  if (azF && azF.enemies.length) {
    ctx.save();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#ffd54a';
    ctx.lineCap = 'butt';
    ctx.lineJoin = 'miter';
    ctx.lineWidth = Math.max(3.5, T * 0.09);
    for (const e of azF.enemies) {
      const m = T * 0.1, L = T * 0.3;
      const x0 = ox + e.x * T + m, y0 = oy + e.y * T + m;
      const x1 = ox + (e.x + 1) * T - m, y1 = oy + (e.y + 1) * T - m;
      ctx.beginPath();
      ctx.moveTo(x0, y0 + L); ctx.lineTo(x0, y0); ctx.lineTo(x0 + L, y0);
      ctx.moveTo(x1 - L, y0); ctx.lineTo(x1, y0); ctx.lineTo(x1, y0 + L);
      ctx.moveTo(x0, y1 - L); ctx.lineTo(x0, y1); ctx.lineTo(x0 + L, y1);
      ctx.moveTo(x1 - L, y1); ctx.lineTo(x1, y1); ctx.lineTo(x1, y1 - L);
      ctx.stroke();
    }
    ctx.restore();
  }

  document.getElementById('hudFloor').textContent = `SRPG Tower · ชั้น ${save ? save.floor : ''}`;
  document.getElementById('turn').textContent = `เทิร์น ${turn} (${phase === 'player' ? 'ฝ่ายเรา' : phase === 'enemy' ? 'ศัตรู' : 'จบการรบ'})`;
  syncMenu();
}


// ===== หน้าตัวอย่างผลการโจมตีก่อนยืนยัน =====
let pendingAtk = null;
function openAttackPreview(a, d) {
  pendingAtk = { a, d };
  const hits = isDouble(a, d) ? 2 : 1;
  const dmg = calcDmg(a, d);
  const counter = dist(a, d) <= d.rng;
  const cdmg = counter ? calcDmg(d, a) : 0;
  const set = (id, t) => { document.getElementById(id).textContent = t; };
  set('atkMeSide', 'ฝ่ายเรา · ' + thName(a.name));
  set('atkMeHp', a.hp);
  set('atkMeSub', `HP ปัจจุบัน / ${a.maxHp}`);
  set('atkMeDmg', `โจมตี ${dmg}${hits > 1 ? ' × ' + hits : ''}`);
  set('atkMeHit', `Hit ${Math.round(hitChance(a, d))}%`);
  set('atkMeCrit', `Crit ${Math.round(critTotal(a, d))}%`);
  set('atkFoeSide', 'ศัตรู · ' + thName(d.name));
  set('atkFoeHp', d.hp);
  set('atkFoeSub', `HP ปัจจุบัน / ${d.maxHp}`);
  set('atkFoeDmg', counter ? `สวนกลับ ${cdmg}` : 'สวนกลับ -');
  set('atkFoeHit', counter ? `Hit ${Math.round(hitChance(d, a))}%` : 'Hit -');
  set('atkFoeCrit', counter ? `Crit ${Math.round(critTotal(d, a))}%` : 'Crit -');
  const v = document.getElementById('atkVerdict');
  const maxHit = dmg * hits;
  const maxCrit = dmg * 3 + dmg * (hits - 1);
  v.className = '';
  if (maxHit >= d.hp) v.textContent = 'มีโอกาสกำจัดศัตรูได้ในการโจมตีชุดนี้';
  else if (critTotal(a, d) > 0 && maxCrit >= d.hp) v.textContent = 'หากคริติคอล มีโอกาสกำจัดศัตรูได้';
  else { v.className = 'mid'; v.textContent = 'ศัตรูจะรอดจากการโจมตีชุดนี้'; }
  if (counter && cdmg >= a.hp && maxHit < d.hp) { v.className = 'warn'; v.textContent = 'ระวัง: ถูกสวนกลับอาจตาย'; }
  document.getElementById('atkModal').classList.add('on');
}
function closeAttackPreview() {
  document.getElementById('atkModal').classList.remove('on');
  pendingAtk = null;
}
document.getElementById('atkNo').onclick = closeAttackPreview;
document.getElementById('atkModal').addEventListener('click', (e) => { if (e.target.id === 'atkModal') closeAttackPreview(); });
document.getElementById('atkOk').onclick = () => {
  if (!pendingAtk) return;
  const { a, d } = pendingAtk;
  closeAttackPreview();
  info(combat(a, d));
  a.acted = true;
  selected = null;
  reach = new Set();
  afterAction();
};


// --- ป๊อปอัปเลเวลอัปและการให้ค่าประสบการณ์เมื่อกำจัดศัตรู (original lines 1146-1216) ---
// ===== ป๊อปอัปเลเวลอัปกลางจอ (ผูกกับการขึ้นขั้นพลัง) =====
const LV_LABEL = { hp: 'HP', str: 'กำลังภายนอก', mag: 'กำลังภายใน', dex: 'กระบวนท่า', spd: 'ตัวเบา', def: 'กายาเหล็ก', res: 'ลมปราณคุ้มกาย', mov: 'เดิน', rng: 'ระยะ' };
let levelUpQueue = [];

function cultText(c) {
  return `${CULT_STAGE_NAMES[c.stage] || ''} ${c.sub}/9`;
}

function recordLevelUp(r, c, beforeStats, beforeTxt, beforeStage) {
  const after = effStats(r);
  const afterTxt = cultText(c);
  if (afterTxt === beforeTxt) return;
  const changes = Object.keys(LV_LABEL)
    .filter(k => after[k] !== beforeStats[k])
    .map(k => ({ label: LV_LABEL[k], from: beforeStats[k], to: after[k] }));
  levelUpQueue.push({
    name: thName(r.cls),
    major: c.stage !== beforeStage,
    fromTxt: beforeTxt,
    toTxt: afterTxt,
    changes,
  });
}

function showLevelUpQueue() {
  if (!levelUpQueue.length) return;
  const ev = levelUpQueue.shift();
  let ov = document.getElementById('lvOverlay');
  if (!ov) {
    ov = document.createElement('div');
    ov.id = 'lvOverlay';
    document.body.appendChild(ov);
  }
  const rows = ev.changes.length
    ? ev.changes.map(c => `<div class="lvRow"><span>${c.label}</span><b>${c.from} → <em>${c.to}</em><i>▲${c.to - c.from}</i></b></div>`).join('')
    : '<div class="lvRow"><span>ค่าสถานะคงเดิม</span></div>';
  ov.innerHTML = `<div class="lvCard">
    <div class="lvBanner">${ev.major ? 'ทะลวงขั้นหลัก!' : 'LEVEL UP!'}</div>
    <div class="lvSub">${ev.major ? 'ขึ้นขั้นพลังใหม่' : 'ขึ้นขั้นย่อย'}</div>
    <div class="lvName">${ev.name}</div>
    <div class="lvStage">${ev.fromTxt} <span>→</span> ${ev.toTxt}</div>
    <div class="lvRows">${rows}</div>
    <div class="lvHint">${levelUpQueue.length ? `แตะเพื่อดูอีก ${levelUpQueue.length} รายการ` : 'แตะเพื่อดำเนินการต่อ'}</div>
  </div>`;
  ov.classList.add('on');
  ov.onclick = () => {
    ov.classList.remove('on');
    setTimeout(showLevelUpQueue, 180);
  };
}

// ปราบศัตรูแล้วได้ EXP ทันที และป๊อปอัปขึ้นกลางสนามเลย
function awardKill(a) {
  if (!a || a.team !== 'player') return;
  const r = save.roster.find(x => x.id === a.rid);
  if (!r) return;
  const expPerKill = Math.round(CULT_KILL_EXP * Math.pow(1.2, save.floor - 1));
  getCult(r).points += expPerKill;
  processCultivation(r);
  const ov = document.getElementById('lvOverlay');
  if (levelUpQueue.length && !(ov && ov.classList.contains('on'))) showLevelUpQueue();
}

// หลังกลับเข้าล็อบบี้ ค่อยแสดงป๊อปอัปที่ค้างอยู่
const _showLobbyBase = showLobby;
showLobby = function (...args) {
  const res = _showLobbyBase.apply(this, args);
  if (levelUpQueue.length) setTimeout(showLevelUpQueue, 250);
  return res;
};


// --- การใช้ไอเทมระหว่างการต่อสู้ (original lines 1222-1257) ---
function openBattleItems() {
  if (phase !== 'player') return info('ยังใช้สิ่งของไม่ได้ในเทิร์นศัตรู');
  if (!selected) return info('เลือกตัวละครที่จะใช้สิ่งของก่อน');
  const box = document.getElementById('batItemList');
  const owned = BATTLE_ITEMS.filter((it) => it.on && getCount(it.id) > 0);
  if (owned.length === 0) {
    box.innerHTML = '<div class="bi-empty">ไม่มีสิ่งของที่ใช้ได้ในการรบ</div>';
  } else {
    box.innerHTML = owned.map((it, i) => {
      const n = getCount(it.id);
      return `<button class="bi-row" data-i="${i}"><img src="${ITEM_DATA[it.id].icon}" alt=""><span>${it.name} <b>x${n}</b><small>${it.desc}</small></span></button>`;
    }).join('');
    box.querySelectorAll('button').forEach((b) => {
      b.onclick = () => useBattleItem(owned[+b.dataset.i], selected);
    });
  }
  document.getElementById('batItem').classList.add('on');
}
function useBattleItem(it, target) {
  if (!target || getCount(it.id) < 1) return;
  if (it.id === 'bandage') target.hp = Math.min(target.maxHp, target.hp + 10);
  if (it.id === 'qi') target.qi = Math.min(MAX_QI, target.qi + 8);
  if (it.id === 'wine') { if (!target.wineTurns) target.str += 3; target.wineTurns = 3; }
  setCount(it.id, getCount(it.id) - 1);
  const actor = selected;
  actor.acted = true;
  selected = null;
  reach = new Set();
  document.getElementById('batItem').classList.remove('on');
  info(`${thName(actor.name)} ใช้${it.name} กับ ${thName(target.name)}`);
  afterAction();
}

document.getElementById('batItem').addEventListener('click', (e) => { if (e.target.id === 'batItem') e.currentTarget.classList.remove('on'); });



