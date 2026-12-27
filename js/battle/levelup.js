// =====================================================================
// js/battle/levelup.js
// =====================================================================

// --- ป๊อปอัปเลเวลอัปและการให้ค่าประสบการณ์เมื่อกำจัดศัตรู ---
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
  if (typeof SFX !== 'undefined') setTimeout(() => SFX.breakthrough(), 220);
  ov.onclick = () => {
    if (typeof SFX !== 'undefined') SFX.buttonClick();
    ov.classList.remove('on');
    setTimeout(showLevelUpQueue, 180);
  };
}

// ปราบศัตรูแล้วได้ EXP ทันที และป๊อปอัปขึ้นกลางสนามเลย
function getEffectiveLevel(stage, sub) {
  return (Math.max(1, stage) - 1) * 9 + Math.max(1, sub);
}

function awardKill(a, enemy = null) {
  if (!a || a.team !== 'player') return;
  const r = save.roster.find(x => x.id === a.rid);
  if (!r) return;
  const c = getCult(r);
  const playerEffLv = getEffectiveLevel(c.stage, c.sub);
  // ถ้าไม่ระบุศัตรู ให้ประมาณเลเวลศัตรูจากชั้นหอคอย
  const enemyEffLv = enemy && enemy.stage
    ? getEffectiveLevel(enemy.stage, enemy.sub || 1)
    : Math.max(1, save.floor * 2 + 1);
  const diff = enemyEffLv - playerEffLv;
  const rankMult = (typeof CULT_EXP_MULT !== 'undefined' && CULT_EXP_MULT[c.stage]) || 1.0;
  const modeMult = 0.7; // ตัวคูณด่านหอคอย
  const baseHit = (24 + diff) / 3;
  let killExp = baseHit + diff + 17;
  if (enemy && enemy.isBoss) killExp += 30;
  const expPerKill = Math.min(100, Math.max(2, Math.floor(killExp * rankMult * modeMult)));
  c.points += expPerKill;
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


