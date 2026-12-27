// =====================================================================
// js/core/state.js
// =====================================================================

// --- ระบบเซฟและโหลดข้อมูล (localStorage) (original lines 50-77) ---
// ===== ข้อมูลความคืบหน้า (บันทึกลง localStorage ของผู้เล่นคนนี้) =====
let save = null;   // { floor, gold, supplies, roster: [{id, cls, hp}], memorial: [{name, floor}] }

const rid = () => Math.random().toString(36).slice(2, 10);

function newSave() {
  return {
    floor: 1, gold: 0, supplies: 1,
    roster: ['อัศวิน', 'นักธนู', 'นักบวช'].map(cls => ({ id: rid(), cls, hp: SPEC[cls].hp })),
    memorial: [],
  };
}

function persist() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* บันทึกไม่ได้ก็ยังเล่นต่อได้ */ }
}

function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) { return null; }
}

function clearSave() {
  try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
}


// --- ตัวนับและการจัดการจำนวนไอเทม (original lines 1466-1497) ---
let currentItemId = null;
if (save && !save.items) { save.items = { bandage: 1, qi: 1, wine: 1, antidote: 1, bone: 1 }; persist(); }

function getCount(id) {
  return id === 'supply' ? save.supplies : ((save.items && save.items[id]) || 0);
}
function setCount(id, n) {
  if (id === 'supply') save.supplies = n;
  else { save.items = save.items || {}; save.items[id] = n; }
}

// แสดงเฉพาะรูปไอคอนและจำนวนที่มุมช่อง


// ใช้ได้เฉพาะห่อเสบียงในโรงเตี๊มก่อน (เป็นการรักษาทั้งทีม)
document.getElementById('miUse').onclick = () => {
  if (document.getElementById('miUse').dataset.pick) { if (typeof SFX !== 'undefined') SFX.cancel(); return closeItem(); }
  if (currentItemId === 'supply') {
    if (getCount('supply') < 1) { if (typeof SFX !== 'undefined') SFX.error(); return closeItem(); }
    if (typeof SFX !== 'undefined') {
      SFX.useItem();
      setTimeout(() => SFX.heal(), 100);
    }
    setCount('supply', getCount('supply') - 1);
    for (const r of save.roster) {
      const max = effStats(r).hp;
      r.hp = Math.min(max, r.hp + Math.ceil(max * 0.4));
    }
    persist();
    closeItem();
    renderStore('use');
    return;
  }
  if (currentItemId === 'bandage' || currentItemId === 'bone') {
    if (typeof SFX !== 'undefined') SFX.buttonClick();
    showTargetPicker(currentItemId);
  }
};
// คำอธิบายสั้นแบบหัวข้อ + สรรพคุณ + การใช้งาน + คำบรรยายสั้น

// --- ตัวจัดรูปแบบเงิน (อีแปะ/ตำลึงเงิน/ตำลึงทอง) (original lines 1550-1561) ---
function fmtMoney(n, full = false) {
  const g = Math.floor(n / 10000);
  const s = Math.floor((n % 10000) / 1000);
  const c = n % 1000;
  const parts = [];
  if (full || g > 0) parts.push(`<span class="cur"><img src="${GOLD_ICON}" alt=""> ${g}</span>`);
  if (full || g > 0 || s > 0) parts.push(`<span class="cur"><img src="${SILVER_ICON}" alt=""> ${s}</span>`);
  if (full || c > 0 || parts.length === 0) parts.push(`<span class="cur"><img src="${COIN_ICON}" alt=""> ${c}</span>`);
  return parts.join(' ');
}

// หน้าร้านค้าแบบใหม่: หัว + เงิน + แท็บ + รายการสินค้า

// --- ฟังก์ชันคำนวณขั้นพลัง โบนัสค่าพลัง และการทะลวงขั้น (original lines 1773-1825) ---
function getCult(r) {
  if (!r.cult) r.cult = { stage: 1, sub: 1, points: 0 };
  if (r.cult.sub < 1) r.cult.sub = 1;
  return r.cult;
}
function getBonus(r) {
  if (!r.bonus) r.bonus = {};
  return r.bonus;
}
function effStats(r) {
  const base = SPEC[r.cls];
  const b = r.bonus || {};
  const out = {};
  for (const k of ['hp', 'str', 'mag', 'dex', 'spd', 'def', 'res', 'mov', 'rng']) out[k] = base[k] + (b[k] || 0);
  return out;
}
function applyMajor(r, stage) {
  const b = getBonus(r);
  for (const [k, v] of Object.entries(CULT_MAJOR[stage] || {})) {
    b[k] = (b[k] || 0) + v;
    if (k === 'hp') r.hp += v;
  }
}
function processCultivation(r) {
  const c = getCult(r);
  const b = getBonus(r);
  const beforeStats = effStats(r);
  const beforeTxt = cultText(c);
  const beforeStage = c.stage;
  while (c.stage <= 8 && c.points >= CULT_COST[c.stage]) {
    c.points -= CULT_COST[c.stage];
    c.sub++;
    const times = 1 + Math.floor(Math.random() * 3);
    for (let i = 0; i < times; i++) {
      const k = CULT_RANDOM[Math.floor(Math.random() * CULT_RANDOM.length)];
      b[k] = (b[k] || 0) + 1;
    }
    if (c.sub > 9) {
      applyMajor(r, c.stage);
      c.stage++;
      c.sub = 1;
    }
  }
  recordLevelUp(r, c, beforeStats, beforeTxt, beforeStage);
}

// ให้แต้มหลังจบการรบ แล้วประมวลผลการขึ้นขั้น

// นำโบนัสขั้นพลังเข้าไปในการรบ

// แสดงค่าสถานะและขั้นพลังที่รวมโบนัสแล้วในหน้าข้อมูล
// ชื่อขั้นพลังอยู่เหนือหลอด HP และหลอด EXP อยู่ด้านล่างของข้อมูลตัวละคร
// ฟังก์ชันแสดงหน้าข้อมูลตัวละครฉบับสมบูรณ์ (แทนที่ชั้นซ้อนก่อนหน้าทั้งหมด)
// รวมชื่อ ขั้นพลัง HP ลมปราณ EXP ค่าสถานะ และแอนิเมชันการปัด ไว้ในที่เดียว

