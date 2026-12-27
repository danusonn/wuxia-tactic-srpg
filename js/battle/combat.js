// =====================================================================
// js/battle/combat.js
// =====================================================================

// --- สูตรคำนวณดาเมจ ความสัมพันธ์สายวิชา และฟังก์ชันปะทะ ---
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

function playAttackSwing(a) {
  if (typeof SFX === 'undefined') return;
  if (atkType(a) === 'magic') { SFX.qiCast(); return; }
  if (a.team === 'player') {
    const rec = save && save.roster ? save.roster.find(r => r.id === a.rid) : null;
    const sect = rec && rec.sect && TEN_GREAT_SECTS[rec.sect];
    if (!sect || sect.weapon === 'staff') { SFX.staffSwing(); return; }
    if (sect.weapon === 'fist') { SFX.hitImpact(); return; }
    SFX.swordSlash();
    return;
  }
  if (a.name === 'โจร') SFX.staffSwing();
  else SFX.swordSlash();
}

function strike(a, d, log, delayMs = 0) {
  if (a.dead || d.dead) return;
  const isMagic = atkType(a) === 'magic';
  const hitWait = isMagic ? 170 : 100;
  setTimeout(() => playAttackSwing(a), delayMs);
  if (Math.random() * 100 >= hitChance(a, d)) {
    setTimeout(() => { if (typeof SFX !== 'undefined') SFX.miss(); }, delayMs + hitWait);
    log.push(`${thName(a.name)} โจมตี ${thName(d.name)} แต่พลาด`);
    return;
  }
  let dmg = calcDmg(a, d);
  const crit = Math.random() * 100 < critTotal(a, d);
  if (crit) dmg *= 3;
  setTimeout(() => {
    if (typeof SFX === 'undefined') return;
    if (crit) SFX.critHit();
    else SFX.hitImpact();
  }, delayMs + hitWait);
  d.hp -= dmg;
  log.push(`${thName(a.name)} โจมตี ${thName(d.name)} ${dmg} ดาเมจ${crit ? ' (คริติคอล!)' : ''}`);
  if (d.hp <= 0) { d.dead = true; a.kills = (a.kills || 0) + 1; awardKill(a); log.push(`${thName(d.name)} ล้มลง`); }
}

function combat(a, d, startDelayMs = 0) {
  const log = [];
  let delay = startDelayMs;
  const gap = 360;
  strike(a, d, log, delay);
  delay += gap;
  if (!d.dead && dist(a, d) <= d.rng) { strike(d, a, log, delay); delay += gap; }
  if (isDouble(a, d) && !a.dead && !d.dead) strike(a, d, log, delay);
  if (!d.dead && a.team === 'player') a.fights = (a.fights || 0) + 1;
  return log.join(' / ');
}


// --- หน้าตัวอย่างผลการโจมตีก่อนยืนยัน ---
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
  if (typeof SFX !== 'undefined') SFX.menuOpen();
}
function closeAttackPreview(playCancel = false) {
  if (playCancel && typeof SFX !== 'undefined') SFX.cancel();
  document.getElementById('atkModal').classList.remove('on');
  pendingAtk = null;
}
document.getElementById('atkNo').onclick = () => closeAttackPreview(true);
document.getElementById('atkModal').addEventListener('click', (e) => { if (e.target.id === 'atkModal') closeAttackPreview(true); });
document.getElementById('atkOk').onclick = () => {
  if (!pendingAtk) return;
  if (typeof SFX !== 'undefined') SFX.confirm();
  const { a, d } = pendingAtk;
  closeAttackPreview(false);
  info(combat(a, d));
  a.acted = true;
  selected = null;
  reach = new Set();
  afterAction();
};


