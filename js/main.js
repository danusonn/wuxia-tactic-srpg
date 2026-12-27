// =====================================================================
// js/main.js
// =====================================================================

// --- จุดเริ่มต้นแอป (Init) (original lines 1399-1413) ---
// ===== เริ่มต้น =====
save = loadSave() || newSave();
if (!save.testBonus) { save.gold += 4000; save.testBonus = true; }
if (!save.testBonus2) { save.gold += 10700; save.testBonus2 = true; }
if (!save.testBook) { ['sword', 'blade', 'spear', 'fist', 'qinggong', 'internal'].forEach(id => setCount(id, getCount(id) + 1)); save.testBook = true; }
if (!save.testPotion) { ['bandage', 'qi', 'wine', 'antidote', 'bone'].forEach(id => setCount(id, getCount(id) + 3)); save.testPotion = true; }
persist();
showLobby(`เล่นต่อจากชั้น ${save.floor}`);
// navbar อยู่ระดับ body เพื่อให้ปรากฏทุกหน้า และไม่ทำงานระหว่างการรบหรือก่อนเริ่มเกม
document.body.appendChild(document.getElementById('navbar'));
document.querySelectorAll('#navbar button').forEach(b => {
  const f = b.onclick;
  b.onclick = () => { if (save && !document.getElementById('battle').classList.contains('on')) f(); };
});
// ปุ่ม navbar ของหน้าปัจจุบันจะค้างในสถานะกดลง

// --- ผูก Event Listeners ปุ่มนำทางหลัก (original lines 1415-1425) ---
const showBase = show;
show = function (id) {
  showBase(id);
    document.body.classList.toggle('battle-on', id === 'battle');
  document.querySelectorAll('#navbar .nav-btn').forEach(b => b.classList.toggle('active', b.id === NAV_FOR[id]));
};

// เติมช่องว่างให้ตารางร้าน 8 คอลัมน์ × 8 แถว (64 ช่อง)
const shopGrid = document.getElementById('shopGrid');
const storeGrid = document.getElementById('storeGrid');
for (let i = 0; i < 70; i++) storeGrid.insertAdjacentHTML('beforeend', i === 0 ? '<div class="slot"><span class="icon">🎒</span><span class="nm">เสบียง</span></div>' : '<div class="slot empty"></div>');

// --- ผูก Event Listeners แท็บคลังไอเทม (original lines 1427-1432) ---
Object.keys(TAB_KEYS).forEach(id => {
  document.getElementById(id).onclick = () => {
    if (typeof SFX !== 'undefined') SFX.buttonClick();
    document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.id === id));
    renderStore(TAB_KEYS[id]);
  };
});

