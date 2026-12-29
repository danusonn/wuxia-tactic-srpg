// =====================================================================
// js/ui/menu-lobby.js
// =====================================================================

// --- การสลับหน้าจอ เมนู Lobby สำนัก เลือกทีม และอนุสรณ์ ---
// --- การสลับหน้าจอ เมนู Lobby สำนัก เลือกทีม และอนุสรณ์ (original lines 78-240) ---
// ===== สลับหน้าจอ =====
function show(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id));
  document.body.classList.toggle('menu-on', id === 'menu');
}

// ===== หน้าเมนู =====
function initMenu(msg = '') {
  show('menu');
  document.getElementById('continueBtn').disabled = !loadSave();
  document.getElementById('menuMsg').textContent = msg;
}

document.getElementById('newBtn').onclick = () => {
  if (typeof SFX !== 'undefined') SFX.confirm();
  save = newSave();
  persist();
  showLobby('เริ่มการเดินทางใหม่ ตัวละครเริ่มต้นพร้อมแล้ว');
};

document.getElementById('continueBtn').onclick = () => {
  save = loadSave();
  if (!save) { if (typeof SFX !== 'undefined') SFX.error(); return initMenu('ไม่พบข้อมูลที่บันทึกไว้'); }
  if (typeof SFX !== 'undefined') SFX.confirm();
  showLobby('');
};

document.getElementById('howBtn').onclick = () => {
  if (typeof SFX !== 'undefined') SFX.buttonClick();
  const h = document.getElementById('how');
  h.style.display = h.style.display === 'none' ? 'block' : 'none';
};

// ===== หน้า Lobby =====
function showLobby(msg = '') {
  show('lobby');
  document.getElementById('floorLbl').textContent = `ด่านที่ ${save.floor}`;
  document.getElementById('resLbl').textContent = `ทอง ${save.gold} · เสบียง ${save.supplies}`;
  const total = save.roster.length;
  const injured = save.roster.filter(r => {
    const max = typeof effStats === 'function' ? effStats(r).hp : SPEC[r.cls].hp;
    return r.hp < max;
  }).length;
  const hpLbl = document.getElementById('teamHpLbl');
  if (hpLbl) {
    hpLbl.textContent = total === 0 ? 'ไม่มีจอมยุทธ์' : injured === 0 ? `ทีมพร้อมรบ (${total}/${total})` : `บาดเจ็บ ${injured}/${total}`;
  }
  document.getElementById('lobbyMsg').textContent = msg;

  const qDeploy = document.getElementById('quickDeployBtn');
  if (qDeploy) {
    qDeploy.textContent = `🗺️ ออกท่องยุทธภพ · ด่าน ${save.floor}`;
    qDeploy.disabled = total === 0;
  }
  const qHeal = document.getElementById('quickHealBtn');
  if (qHeal) {
    const canHeal = save.supplies >= 1 && injured > 0;
    qHeal.disabled = !canHeal;
    qHeal.textContent = save.supplies < 1
      ? '✚ รักษาทีม (เสบียงหมด)'
      : injured === 0
        ? '✚ ทีม HP เต็มแล้ว'
        : '✚ รักษาทีม (1 เสบียง)';
  }

  const healBtn = document.getElementById('healBtn');
  if (healBtn) healBtn.disabled = save.supplies < 1;
  const buyBtn = document.getElementById('buyBtn');
  if (buyBtn) buyBtn.disabled = save.gold < 50;

  const list = document.getElementById('rosterList');
  list.innerHTML = '';
  for (const r of save.roster) {
    const s = SPEC[r.cls];
    const div = document.createElement('div');
    div.className = 'card';
    div.textContent = `${thName(r.cls)} · HP ${r.hp}/${s.hp} · ภายนอก ${s.str} · ภายใน ${s.mag} · กระบวนท่า ${s.dex} · ตัวเบา ${s.spd} · กายาเหล็ก ${s.def} · ลมปราณ ${s.res}`;
    list.appendChild(div);
  }
  if (!save.roster.length) list.textContent = 'ไม่มีหน่วยเหลืออยู่';
}

function goDeploy() {
  if (!save.roster.length) { if (typeof SFX !== 'undefined') SFX.error(); return showLobby('ไม่มีหน่วยเหลือให้ลงรบ'); }
  if (typeof SFX !== 'undefined') SFX.menuOpen();
  showTeamSelect();
}

function healTeamFromLobby() {
  if (save.supplies < 1) { if (typeof SFX !== 'undefined') SFX.error(); return showLobby('เสบียงไม่พอ'); }
  const injured = save.roster.some(r => r.hp < (typeof effStats === 'function' ? effStats(r).hp : SPEC[r.cls].hp));
  if (!injured) { if (typeof SFX !== 'undefined') SFX.error(); return showLobby('พลังชีวิตทั้งทีมเต็มอยู่แล้ว'); }
  if (typeof SFX !== 'undefined') SFX.heal();
  save.supplies--;
  for (const r of save.roster) {
    const max = typeof effStats === 'function' ? effStats(r).hp : SPEC[r.cls].hp;
    r.hp = Math.min(max, r.hp + Math.ceil(max * 0.4));
  }
  persist();
  showLobby('ใช้เสบียงรักษาทั้งทีมแล้ว');
}

const deployBtnEl = document.getElementById('deployBtn');
if (deployBtnEl) deployBtnEl.onclick = goDeploy;
const quickDeployBtnEl = document.getElementById('quickDeployBtn');
if (quickDeployBtnEl) quickDeployBtnEl.onclick = goDeploy;
document.getElementById('quickHealBtn').onclick = healTeamFromLobby;
document.getElementById('quickShopBtn').onclick = () => {
  if (typeof SFX !== 'undefined') SFX.menuOpen();
  show('shop');
  if (typeof renderShop === 'function') renderShop();
};
document.getElementById('quickSectBtn').onclick = () => {
  if (typeof SFX !== 'undefined') SFX.menuOpen();
  renderSect();
  show('sect');
};
document.getElementById('quickMenuBtn').onclick = () => { if (typeof SFX !== 'undefined') SFX.cancel(); initMenu(); };

const healBtnEl = document.getElementById('healBtn');
if (healBtnEl) healBtnEl.onclick = healTeamFromLobby;

const buyBtnEl = document.getElementById('buyBtn');
if (buyBtnEl) buyBtnEl.onclick = () => {
  if (save.gold < 50) { if (typeof SFX !== 'undefined') SFX.error(); return; }
  if (typeof SFX !== 'undefined') SFX.coin();
  save.gold -= 50;
  save.supplies++;
  persist();
  showLobby('ซื้อเสบียงแล้ว 1 ชุด');
};

const armoryBtnEl = document.getElementById('armoryBtn');
if (armoryBtnEl) armoryBtnEl.onclick = () => {
  if (typeof SFX !== 'undefined') SFX.menuOpen();
  show('armory');
  document.querySelectorAll('#armory .tab').forEach(t => t.classList.toggle('active', t.id === 'tabUse'));
  if (typeof renderStore === 'function') renderStore('use');
};

const memBtnEl = document.getElementById('memBtn');
if (memBtnEl) memBtnEl.onclick = () => { if (typeof SFX !== 'undefined') SFX.menuOpen(); showMemorial(); };
const hsDoor = document.getElementById('hsDoor');
if (hsDoor) hsDoor.onclick = () => { if (typeof SFX !== 'undefined') SFX.cancel(); initMenu(); };

// ===== หน้าสำนัก: แสดงข้อมูลสำนักทั้งหมด และสำนักที่ตัวละครสังกัด =====
function renderSect() {
  document.getElementById('sectList').innerHTML = Object.keys(TEN_GREAT_SECTS).map((id) =>
    `<div class="sect-card"><img class="sect-badge" src="${SECT_BADGE[id]}" alt="${TEN_GREAT_SECTS[id].name}"></div>`
  ).join('');
}

// ===== เลือกสำนักจากหน้ารายละเอียดตัวละคร =====
function sectRankName(r) {
  const s = getCult(r).stage;
  return s >= 8 ? 'ผู้อาวุโส' : s >= 6 ? 'ศิษย์สืบทอด' : s >= 4 ? 'ศิษย์ใน' : 'ศิษย์นอก';
}
function sectBlock(r, id) {
  if (r.sect === id) return 'อยู่สำนักนี้แล้ว';
  if (getCult(r).stage < 2) return 'ต้องถึงขั้นใหญ่ 2 ขึ้นไป';
  const g = TEN_GREAT_SECTS[id].gender;
  if (g && CHAR_GENDER[r.cls] !== g) return 'ไม่ตรงเงื่อนไขของสำนัก';
  return null;
}
function showSectChooser() {
  const r = save.roster[udIndex];
  const box = document.getElementById('sectChoices');
  box.innerHTML = Object.keys(TEN_GREAT_SECTS).map((id) => {
    const why = sectBlock(r, id);
    return `<button class="tgt" data-id="${id}" ${why ? 'disabled' : ''}>${TEN_GREAT_SECTS[id].name}${why ? ' · ' + why : ''}</button>`;
  }).join('');
  document.getElementById('sectModal').classList.add('on');
  if (typeof SFX !== 'undefined') SFX.menuOpen();
  box.querySelectorAll('button:not([disabled])').forEach((b) => {
    b.onclick = () => {
      if (typeof SFX !== 'undefined') SFX.confirm();
      document.getElementById('sectModal').classList.remove('on');
      r.sect = b.dataset.id;
      persist();
      udDir = 0;
      renderUnitDetail();
    };
  });
}
document.getElementById('unitDetail').addEventListener('click', (e) => {
  if (e.target.closest('.ud-sectbtn')) showSectChooser();
});
document.getElementById('sectModal').addEventListener('click', (e) => {
  if (e.target.id === 'sectModal') { if (typeof SFX !== 'undefined') SFX.cancel(); e.currentTarget.classList.remove('on'); }
});

// ===== หน้าเลือกด่านบนแผนที่ =====
// ลงรบด้วยหน่วยสูงสุด 6 ตัวแรกในคลัง (ไม่มีหน้าเลือกตัวละคร)
function showTeamSelect() {
  show('team');
}

document.querySelectorAll('#team .node').forEach((b) => {
  b.onclick = () => { if (typeof SFX !== 'undefined') SFX.confirm(); startBattle(save.roster.slice(0, 6).map((r) => r.id)); };
});

// ===== หน้าอนุสรณ์ =====
function showMemorial() {
  show('memorial');
  const list = document.getElementById('memList');
  list.innerHTML = '';
  if (!save.memorial.length) {
    list.innerHTML = '<div class="card">ยังไม่มีหน่วยที่ล้มลง</div>';
  }
  for (const m of save.memorial) {
    const div = document.createElement('div');
    div.className = 'card dead';
    div.textContent = `${m.name} · ล้มลงที่ชั้น ${m.floor}`;
    list.appendChild(div);
  }
}
document.getElementById('memBack').onclick = () => { if (typeof SFX !== 'undefined') SFX.cancel(); showLobby(); };

// ปุ่มบนรูป: เคาน์เตอร์เปิดหน้าร้านค้า และ ย้อนกลับจากร้านค้า
const hsShopEl = document.getElementById('hsShop');
if (hsShopEl) hsShopEl.onclick = () => { if (typeof SFX !== 'undefined') SFX.menuOpen(); show('shop'); };


// ปุ่ม navbar
document.getElementById('navDeploy').onclick = goDeploy;
document.getElementById('navMenu').onclick = () => { if (typeof SFX !== 'undefined') SFX.cancel(); showLobby(); };
document.getElementById('navShop').onclick = () => { if (typeof SFX !== 'undefined') SFX.menuOpen(); show('armory'); };
document.getElementById('navMem').onclick = () => { if (typeof SFX !== 'undefined') SFX.menuOpen(); showMemorial(); };
document.getElementById('navChar').onclick = () => { if (typeof SFX !== 'undefined') SFX.menuOpen(); showRoster(); };
document.getElementById('rosterBack').onclick = () => { if (typeof SFX !== 'undefined') SFX.cancel(); showLobby(); };



