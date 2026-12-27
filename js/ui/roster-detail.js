// =====================================================================
// js/ui/roster-detail.js
// =====================================================================

// --- หน้ารายชื่อตัวละคร หน้ารายละเอียดตัวละคร และอนิเมชันสไปร์ท ---
// --- หน้ารายชื่อตัวละคร หน้ารายละเอียดตัวละคร และอนิเมชันสไปร์ท (original lines 1674-1752) ---
function showRoster() {
  show('roster');
  const list = document.getElementById('rosterScreenList');
  list.innerHTML = '';
  if (!save.roster.length) { list.textContent = 'ไม่มีหน่วยเหลืออยู่'; return; }
  const row = document.createElement('div');
  row.className = 'roster-row';
  for (const r of save.roster.slice(0, 3)) {
    const sImg = typeof spriteRule === 'function' ? spriteRule({ team: 'player', name: r.cls, rid: r.id }).img : battleImgs[r.cls];
    const sUrl = (sImg && (sImg.src || (sImg.dataset && sImg.dataset.src))) || BATTLE_SHEETS[r.cls] || SPRITES[r.cls];
    const slot = document.createElement('div');
    slot.className = 'unit-slot';
    slot.innerHTML = `<div class="usp idle-f1" style="background-image:url('${sUrl}')"></div><b>${thName(r.cls)}</b>`;
    slot.onclick = () => { if (typeof SFX !== 'undefined') SFX.menuOpen(); showUnit(r.id); };
    row.appendChild(slot);
  }
  list.appendChild(row);
}
// หน้ารายละเอียดตัวละครแบบใหม่: สลับตัวได้ด้านบน หน้าตัวอยู่ประแจก และปุ่มย้อนกลับ
let udIndex = 0;
function showUnit(id) {
  const i = save.roster.findIndex(x => x.id === id);
  if (i < 0) return showRoster();
  udIndex = i;
  renderUnitDetail();
  show('unitDetail');
}
// ปัดซ้าย-ขวาเพื่อดูตัวถัดไป
let udStartX = null;
const udEl = document.getElementById('unitDetail');
udEl.addEventListener('pointerdown', e => { udStartX = e.clientX; });
udEl.addEventListener('__unused', e => {
  if (udStartX === null || save.roster.length < 2) { udStartX = null; return; }
  const dx = e.clientX - udStartX;
  udStartX = null;
  if (Math.abs(dx) < 50) return;
  if (dx < 0) udIndex = (udIndex + 1) % save.roster.length;
  else udIndex = (udIndex - 1 + save.roster.length) % save.roster.length;
  renderUnitDetail();
});
// ปัดซ้าย-ขวา (รองรับทั้งสัมผัสและเมาส์)
let udTouchX = null;
udEl.addEventListener('touchstart', e => { udTouchX = e.touches[0].clientX; }, { passive: true });
udEl.addEventListener('touchend', e => {
  if (udTouchX === null) return;
  const dx = e.changedTouches[0].clientX - udTouchX;
  udTouchX = null;
  if (Math.abs(dx) >= 100) udSwipe(dx);
}, { passive: true });
let udMouseX = null;
udEl.addEventListener('mousedown', e => { udMouseX = e.clientX; });
udEl.addEventListener('mouseup', e => {
  if (udMouseX === null) return;
  const dx = e.clientX - udMouseX;
  udMouseX = null;
  if (Math.abs(dx) >= 100) udSwipe(dx);
});
// อนิเมชั่นสไลดเบา ๆ ตอนปัด (ใช้ transform กับ opacity เท่านั้น เบาเครื่อง)
let udDir = 0;
function udSwipe(dx) {
  if (save.roster.length < 2) return;
  const n = save.roster.length;
  if (typeof SFX !== 'undefined') SFX.cursor();
  udDir = dx < 0 ? 1 : -1;
  udIndex = dx < 0 ? (udIndex + 1) % n : (udIndex - 1 + n) % n;
  renderUnitDetail();
}
// ตัวฝ่ายเรา ใช้โมเดลพิกเซล 4 เฟรมแทนวงกลมที่หน้าตารางรบ
var spriteFrame = 0;
for (const [cls, uri] of Object.entries(BATTLE_SHEETS)) {
  const im = new Image();
  im.onload = () => { if (typeof draw === 'function') draw(); };
  im.src = uri;
  battleImgs[cls] = im;
}
setInterval(() => {
  spriteFrame = (spriteFrame + 1) % 4;
  const b = document.getElementById('battle');
  if (b && b.classList.contains('on') && typeof draw === 'function') draw();
}, 220);
// ค่าสถานะใช้กรอบรูปใหม่: วางตัวเลขลงตามตำแหน่งช่องของกรอบ

// --- การเรนเดอร์หน้ารายละเอียดตัวละครและการใช้ไอเทมกับตัวละคร (original lines 1826-1899) ---
function renderUnitDetail() {
  const det = document.getElementById('unitDetail');
  const r = save.roster[udIndex];
  if (!det) return;
  if (!r) return showRoster();
  const e = effStats(r);
  const b = r.bonus || {};
  const c = getCult(r);
  const qiMax = MAX_QI + (b.qi || 0);
  const sImg = typeof spriteRule === 'function' ? spriteRule({ team: 'player', name: r.cls, rid: r.id }).img : battleImgs[r.cls];
  const sUrl = (sImg && (sImg.src || (sImg.dataset && sImg.dataset.src))) || BATTLE_SHEETS[r.cls] || SPRITES[r.cls];
  const hpPct = Math.max(0, Math.min(100, Math.round((r.hp / e.hp) * 100)));
  const full = c.stage > 8;
  const stageText = full ? 'ครบทุกขั้นแล้ว' : `${CULT_STAGE_NAMES[c.stage]} • ขั้น ${Math.min(Math.max(c.sub, 1), 9)}`;
  const expPct = full ? 100 : Math.min(100, Math.round((c.points / CULT_COST[c.stage]) * 100));
  const expText = full ? 'EXP เต็ม' : `EXP ${c.points}/${CULT_COST[c.stage]} · ขั้นย่อย ${Math.min(Math.max(c.sub, 1), 9)}/9`;
  const cells = [
    [e.str, 43.8, 29.4], [e.def, 85.0, 29.4],
    [e.mag, 43.8, 48.0], [e.res, 85.0, 48.0],
    [e.dex, 43.8, 66.2], [e.mov, 85.0, 66.2],
    [e.spd, 43.8, 84.4], [e.rng, 85.0, 84.4],
  ];
  det.innerHTML = `<div class="ud-inner">
    <div class="ud-top">
      <div class="ud-portrait"><div class="usp idle-f1" style="background-image:url('${sUrl}')"></div><div class="ud-bar ud-exp-in"><div class="ud-track"><i class="exp" style="width:${expPct}%"></i></div></div></div>
      <div class="ud-info">
        <div class="ud-name">${thName(r.cls)}</div>
        <div class="ud-stage">${stageText}</div>
      <div class="ud-sect"><span class="ud-sectname">${r.sect ? `สำนัก: ${TEN_GREAT_SECTS[r.sect].name} • ${sectRankName(r)}` : 'สำนัก: ยังไม่สังกัด'}</span>${r.sect ? '' : '<button class="tgt ud-sectbtn">เลือกสำนัก</button>'}</div>
        <div class="ud-bar"><div class="ud-track"><i class="hp" style="width:${hpPct}%"></i><b class="ud-txt">HP ${r.hp}/${e.hp}</b></div></div>
        <div class="ud-bar"><div class="ud-track"><i class="qi" style="width:100%"></i><b class="ud-txt">ลมปราณ ${qiMax}/${qiMax}</b></div></div>
      </div>
    </div>
    <div class="ud-statframe">${cells.map(([v, x, y]) => `<span class="sv" style="left:${x}%;top:${y - 2.4}%">${v}</span>`).join('')}</div>
    <div class="ud-equip">${[0, 1, 2, 3].map((i) => `<div class="eq-slot" style="left:${i % 2 ? 51.7 : 6.8}cqw;top:${(i < 2 ? 31 : 61) * 0.383}cqw"><span class="eq-ico"></span><span class="eq-name">ว่าง</span></div>`).join('')}</div>
    </div>`;
    if (udDir !== 0 && det.animate) {
    det.firstElementChild.animate(
      [{ transform: `translateX(${udDir * 28}px)` }, { transform: 'translateX(0)' }],
      { duration: 200, easing: 'ease-out' }
    );
  }
  udDir = 0;
}
// ตัวตรวจข้อผิดพลาด: ถ้าเกิดข้อผิดพลาดตอนแสดงหน้า จะแสดงข้อความแทนที่บนจอ

// เลือกตัวละครเป้าหมายสำหรับไอเทมที่มีผลต่อ 1 คน
function showTargetPicker(id) {
  const desc = document.getElementById('miDesc');
  const use = document.getElementById('miUse');
  use.textContent = 'ยกเลิก';
  use.dataset.pick = '1';
  use.style.display = 'block';
  document.getElementById('miNote').style.display = 'none';
  desc.innerHTML = '<div class="tgt-title">เลือกตัวละคร</div><div class="tgt-list">' +
    save.roster.map((r, i) => `<button class="tgt" data-i="${i}">${thName(r.cls)}</button>`).join('') + '</div>';
  desc.querySelectorAll('.tgt').forEach((b) => {
    b.onclick = () => useOnUnit(id, save.roster[+b.dataset.i]);
  });
}

// ใช้ไอเทมกับตัวละครที่เลือก
function useOnUnit(id, r) {
  if (!r || getCount(id) < 1) { if (typeof SFX !== 'undefined') SFX.error(); return closeItem(); }
  if (typeof SFX !== 'undefined') {
    SFX.useItem();
    setTimeout(() => SFX.heal(), 100);
  }
  if (id === 'bandage') {
    r.hp = Math.min(effStats(r).hp, r.hp + 10);
  } else if (id === 'bone') {
    getBonus(r).hp = (getBonus(r).hp || 0) + 3;
    r.hp += 3;
  }
  setCount(id, getCount(id) - 1);
  persist();
  closeItem();
  renderStore('use');
}

