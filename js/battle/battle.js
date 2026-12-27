// =====================================================================
// js/battle/battle.js
// =====================================================================

// --- สถานะสนามรบ การสร้างศัตรู และการเริ่มการรบ ---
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
  setTimeout(() => { if (typeof SFX !== 'undefined' && !battleEnded && phase === 'player') SFX.playerTurn(); }, 220);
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


// --- การควบคุมจากการแตะ การเลือกยูนิต และสรุปผลการรบ ---
// ===== การควบคุมจากการแตะ =====
function onTap(tx, ty) {
  if (phase !== 'player') return;
  const u = at(tx, ty);

  if (selected) {
    if (u === selected) {
      if (typeof SFX !== 'undefined') SFX.cancel();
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
      if (typeof SFX !== 'undefined') SFX.error();
      info('เลือกคำสั่งจากเมนูด้านล่าง');
      return;
    }

    if (!u && reach.has(k(tx, ty))) {
      const mdx = tx - selected.x, mdy = ty - selected.y;
      if (mdx || mdy) {
        selected.walkDir = Math.abs(mdx) >= Math.abs(mdy) ? (mdx < 0 ? 'left' : 'right') : (mdy < 0 ? 'up' : 'down');
        selected.walkUntil = performance.now() + 600;
        if (typeof SFX !== 'undefined') {
          const steps = Math.min(4, Math.max(1, Math.abs(mdx) + Math.abs(mdy)));
          for (let s = 0; s < steps; s++) setTimeout(() => SFX.step(), s * 105);
        }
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
      if (typeof SFX !== 'undefined') SFX.error();
      info('ศัตรูอยู่นอกระยะโจมตี');
      return;
    }

    if (typeof SFX !== 'undefined') SFX.cancel();
    selected = null;
    reach = new Set();
    info('');
    draw();
    return;
  }

  if (u && u.team === 'player' && !u.acted) select(u);
}

function select(u) {
  if (typeof SFX !== 'undefined') SFX.cursor();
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
  if (typeof SFX !== 'undefined') {
    const lvOv = document.getElementById('lvOverlay');
    const lvOn = lvOv && lvOv.classList.contains('on');
    if (won) setTimeout(() => SFX.victory(), lvOn ? 500 : 0);
    else SFX.defeat();
  }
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
    if (typeof SFX !== 'undefined') SFX.coin();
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


// --- การใช้ไอเทมระหว่างการต่อสู้ ---
// --- การใช้ไอเทมระหว่างการต่อสู้ (original lines 1222-1257) ---
function openBattleItems() {
  if (phase !== 'player') { if (typeof SFX !== 'undefined') SFX.error(); return info('ยังใช้สิ่งของไม่ได้ในเทิร์นศัตรู'); }
  if (!selected) { if (typeof SFX !== 'undefined') SFX.error(); return info('เลือกตัวละครที่จะใช้สิ่งของก่อน'); }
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
  if (typeof SFX !== 'undefined') SFX.menuOpen();
}
function useBattleItem(it, target) {
  if (!target || getCount(it.id) < 1) { if (typeof SFX !== 'undefined') SFX.error(); return; }
  if (typeof SFX !== 'undefined') {
    SFX.useItem();
    if (it.id === 'bandage') setTimeout(() => SFX.heal(), 100);
    else if (it.id === 'qi') setTimeout(() => SFX.qiCast(), 100);
  }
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

document.getElementById('batItem').addEventListener('click', (e) => { if (e.target.id === 'batItem') { if (typeof SFX !== 'undefined') SFX.cancel(); e.currentTarget.classList.remove('on'); } });



