// =====================================================================
// js/ui/battle-ui.js
// =====================================================================

// --- การ์ดข้อมูลยูนิตและการซิงค์เมนูคำสั่งในสนามรบ ---
// --- การ์ดข้อมูลยูนิตและการซิงค์เมนูคำสั่ง (original lines 1086-1145) ---
// ===== เมนูคำสั่งของหน่วยที่เลือก =====
function updateUnitCard() {
  const card = document.getElementById('unitCard');
  const u = selected;
  if (!u || phase !== 'player' || battleEnded || u.acted) {
    if (card.dataset.k) { card.innerHTML = ''; card.dataset.k = ''; }
    card.classList.remove('on');
    return;
  }
  const rec = save && save.roster ? save.roster.find(r => r.id === u.rid) : null;
  const cult = rec ? getCult(rec) : null;
  const sectNm = rec && TEN_GREAT_SECTS[rec.sect] ? TEN_GREAT_SECTS[rec.sect].name + ' · ' : '';
  const cultLabel = cult ? `${sectNm}ขั้นพลัง: ${CULT_STAGE_NAMES[cult.stage] || ''} ${cult.sub}/9` : '';
  const st = (ic, n, v, bonus = 0) => `<div class="st"><span>${ic} ${n}</span><b>${v}${bonus > 0 ? ` <i class="buff">+${bonus}</i>` : ''}</b></div>`;
  const hp = Math.max(0, u.hp / u.maxHp * 100), qi = Math.max(0, u.qi / MAX_QI * 100);
  const html = `<div class="uc-top"><div class="uc-main">
    <div class="uc-name"><b>${thName(u.name)}</b><span>${cultLabel}</span></div>
    <div class="uc-bars">
      <div><div class="lbl">HP ${u.hp}/${u.maxHp}</div><div class="bar hp"><i style="width:${hp}%"></i></div></div>
      <div><div class="lbl">ลมปราณ ${u.qi}/${MAX_QI}</div><div class="bar qi"><i style="width:${qi}%"></i></div></div>
    </div>
    <div class="uc-stats">
      ${st('🔥', 'กำลังภายนอก', u.str, u.wineTurns > 0 ? 3 : 0)}${st('💧', 'กำลังภายใน', u.mag)}
      ${st('⚔️', 'กระบวนท่า', u.dex)}${st('🪶', 'ตัวเบา', u.spd)}
      ${st('🛡️', 'กายาเหล็ก', u.def)}${st('🔰', 'ลมปราณคุ้มกาย', u.res)}
      ${st('👣', 'เดิน', u.mov)}${st('📏', 'ระยะ', u.rng)}
    </div></div></div>`;
  if (card.dataset.k !== html) { card.innerHTML = html; card.dataset.k = html; }
  card.classList.add('on');
}
function syncMenu() {
  const on = phase === 'player' && selected && !selected.acted && !battleEnded;
  document.getElementById('actMenu').classList.toggle('on', !!on);
  updateUnitCard();
}
document.getElementById('actMenu').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b || !selected || phase !== 'player') return;
  const act = b.dataset.act;
  if (act === 'attack') {
    if (targetsIn(selected).length === 0) { if (typeof SFX !== 'undefined') SFX.error(); info('ไม่มีศัตรูในระยะโจมตี'); return; }
    if (typeof SFX !== 'undefined') SFX.cursor();
    selected.atkMode = true;
    info('เลือกศัตรูที่ต้องการโจมตี');
  } else if (act === 'skill') {
    if (typeof SFX !== 'undefined') SFX.error();
    info('ยังไม่เปิดใช้ทักษะ');
  } else if (act === 'item') {
    openBattleItems();
  } else {
    if (act === 'guard') { selected.guard = true; if (typeof SFX !== 'undefined') SFX.guard(); }
    else if (typeof SFX !== 'undefined') SFX.wait();
    info(`${thName(selected.name)} ${act === 'guard' ? 'ตั้งท่าป้องกัน' : 'รอ'}`);
    selected.acted = true;
    selected = null;
    reach = new Set();
    afterAction();
  }
});

// ทำให้กรอบแสงของตัวที่เลือกกะพริบต่อเนื่อง
setInterval(() => { if (selected && phase === 'player' && !battleEnded) draw(); }, 120);


