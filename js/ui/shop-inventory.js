// คัมภีร์ (สมุดวิชา) — โหลดไว้บนสุดเพื่อป้องกัน TypeError ตอนเรนเดอร์
Object.assign(ITEM_DATA, {
  sword: { icon: BLOB_cdb867c6ac13387a37e668e85534f25d, name: 'คัมภีร์เพลงกระบี่', usable: false, usage: '' },
  blade: { icon: BLOB_5b4cdc9cfed098ea66ecb5043d6b71d0, name: 'คัมภีร์เพลงดาบ', usable: false, usage: '' },
  spear: { icon: BLOB_4bd32a95c91cf400a9ccb6e9adcee8ef, name: 'คัมภีร์เพลงทวน', usable: false, usage: '' },
  fist: { icon: BLOB_ba2f0e682d46018f43b77d987d4d29da, name: 'คัมภีร์วิชาหมัด', usable: false, usage: '' },
  qinggong: { icon: BLOB_bcbe067468a3dc557b2099783ca3deb6, name: 'คัมภีร์วิชาตัวเบา', usable: false, usage: '' },
  internal: { icon: BLOB_26a280429e3ce26275e712a048a7b3e7, name: 'คัมภีร์กำลังภายใน', usable: false, usage: '' },
});
Object.assign(SHORT_DESC, {
  sword: '<b>วิชาสายกระบี่</b><br>• ใช้เรียนรู้เพลงกระบี่พื้นฐาน',
  blade: '<b>วิชาสายดาบ</b><br>• ใช้เรียนรู้เพลงดาบพื้นฐาน',
  spear: '<b>วิชาสายทวน</b><br>• ใช้เรียนรู้เพลงทวนพื้นฐาน',
  fist: '<b>วิชาสายหมัด</b><br>• ใช้เรียนรู้วิชาหมัดพื้นฐาน',
  qinggong: '<b>วิชาตัวเบา</b><br>• ใช้เรียนรู้วิชาเบากายและการหลบหลีก',
  internal: '<b>วิชากำลังภายใน</b><br>• ใช้เรียนรู้พลังภายในพื้นฐาน',
});

// =====================================================================
// js/ui/shop-inventory.js
// =====================================================================

// --- คลังไอเทม คัมภีร์ ร้านค้า และกล่องยืนยันการซื้อ ---
// --- การปิดหน้าต่างไอเทมและแท็บคลัง (original lines 1433-1456) ---
let activeTab = 'use';

// วาดช่องคลังตามแท็บ (แทนฟังชันเดิม)


function closeItem() { document.getElementById('itemModal').classList.remove('on'); }

document.getElementById('itemModal').addEventListener('click', e => { if (e.target.id === 'itemModal') { if (typeof SFX !== 'undefined') SFX.cancel(); closeItem(); } });

// กดใช้เสบียงจากคลัง: รักษาทั้งทีม และลดจำนวน

document.getElementById('storeGrid').addEventListener('click', e => {
  const slot = e.target.closest('.slot');
  if (!slot || !slot.dataset.item) return;
  openItem(slot.dataset.item);
});

// ปุ่มถุงใน navbar: เปิดคลังเก็บของ และรีเฟรชรายการ
document.getElementById('navShop').onclick = () => {
  if (!save) return;
  if (typeof SFX !== 'undefined') SFX.menuOpen();
  show('armory');
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.id === 'tabUse'));
  renderStore('use');
};

// --- หน้าต่างรายละเอียดไอเทม (original lines 1507-1545) ---
function openItem(id) {
  currentItemId = id;
  const d = ITEM_DATA[id];
  document.getElementById('miIcon').innerHTML = `<img src="${d.icon}" alt="">`;
  document.getElementById('miName').textContent = `${d.name} x${getCount(id)}`;
  document.getElementById('miDesc').innerHTML = SHORT_DESC[id];
  const use = document.getElementById('miUse');
  use.textContent = 'ใช้';
  delete use.dataset.pick;
  const note = document.getElementById('miNote');
  use.style.display = d.usable && activeTab === 'use' && getCount(id) > 0 ? 'block' : 'none';
  note.style.display = d.usable ? 'none' : 'flex';
  note.textContent = d.usable ? '' : (d.battleOnly ? 'ใช้ได้เฉพาะในการรบ' : 'ยังไม่เปิดใช้งาน');
  document.getElementById('itemModal').classList.add('on');
  if (typeof SFX !== 'undefined') SFX.menuOpen();
}
// ร้านค้า: โชว์เป็นกริด และบอกราคาใต้กริด
const shopBuyBtn = document.getElementById('buyBtn');
shopBuyBtn.innerHTML = '<img class="icon" src=BLOB_2e55fb9529c0b3495db275b34d45b0d2 alt="">';
const shopPriceEl = document.createElement('p');
shopPriceEl.id = 'shopPrice';
shopPriceEl.className = 'msg';
document.getElementById('shopGrid').insertAdjacentElement('afterend', shopPriceEl);


shopBuyBtn.onclick = () => {
  if (save.gold < 50) { if (typeof SFX !== 'undefined') SFX.error(); return renderShopPrice('ทองไม่พอ'); }
  if (typeof SFX !== 'undefined') SFX.coin();
  save.gold -= 50;
  save.supplies += 1;
  persist();
  renderShopPrice('ซื้อสำเร็จ');
};

// เปิดร้านค้าจากเคาน์เตอร์
document.getElementById('hsShop').onclick = () => {
  if (!save) return;
  if (typeof SFX !== 'undefined') SFX.menuOpen();
  show('shop');
  renderShopPrice();
};
// สกุลเงิน: 1000 อีแปะ = 1 ตำลึงเงิน, 10 ตำลึงเงิน = 1 ตำลึงทอง (save.gold เก็บเป็นหน่วยอีแปะ)

// --- สถานะแท็บร้านค้า (original lines 1562-1563) ---
let shopTab = 'ของใช้';
let shopMsg = '';

// --- หน้าร้านค้า กล่องยืนยัน และการซื้อของ (original lines 1574-1637) ---
function renderShop() {
  const shop = document.getElementById('shop');
  const list = (SHOP_STOCK[shopTab] || []).filter(it => ITEM_DATA[it.id]);
  const rows = list.length ? list.map(it => {
    const d = ITEM_DATA[it.id];
    const ok = save.gold >= it.price;
    return `<div class="shop-row"><img class="shop-icon" src="${d.icon}" alt=""><div class="shop-info"><b>${d.name}</b><span>${it.desc}</span></div><button class="shop-buy${ok ? ' ok' : ''}" data-id="${it.id}">${fmtMoney(it.price)}</button></div>`;
  }).join('') : '<p class="sub">ยังไม่มีสินค้าในหมวดนี้</p>';
  const tabs = Object.keys(SHOP_STOCK).map(t => `<button class="tab${t === shopTab ? ' active' : ''}" data-tab="${t}">${t}</button>`).join('');
  shop.innerHTML = `<div class="shop-head"><h2>ร้านค้าและเสบียง</h2><div class="shop-money">${fmtMoney(save.gold, true)}</div></div><div class="tabs">${tabs}</div><div class="shop-list">${rows}</div><p class="shop-msg">${shopMsg}</p><button id="healBtn" style="display:none"></button><button id="buyBtn" style="display:none"></button>`;
}


document.getElementById('shop').addEventListener('click', e => {
  const tab = e.target.closest('.tab');
  if (tab) { if (typeof SFX !== 'undefined') SFX.buttonClick(); shopTab = tab.dataset.tab; shopMsg = ''; return renderShop(); }
  const buy = e.target.closest('.shop-buy');
  if (buy) buyShop(buy.dataset.id);
});

function renderShopPrice() { renderShop(); }
renderShop();
// ป็อปอัพยืนยันการซื้อ
function askConfirm(text, onYes, opts = {}) {
  document.getElementById('confirmText').textContent = text;
  const modal = document.getElementById('confirmModal');
  modal.classList.add('on');
  if (typeof SFX !== 'undefined') SFX.menuOpen();
  const close = () => modal.classList.remove('on');
  document.getElementById('confirmNo').onclick = () => { if (typeof SFX !== 'undefined') SFX.cancel(); close(); };
  document.getElementById('confirmYes').onclick = () => {
    if (!opts.customSfx && typeof SFX !== 'undefined') SFX.confirm();
    close();
    onYes();
  };
  modal.onclick = e => { if (e.target === modal) { if (typeof SFX !== 'undefined') SFX.cancel(); close(); } };
}

// ซื้อสินค้า: ถามก่อนแล้วค่อยซื้อ
function buyShop(id) {
  const it = SHOP_STOCK[shopTab].find(x => x.id === id);
  if (!it) return;
  if (save.gold < it.price) {
    if (typeof SFX !== 'undefined') SFX.error();
    shopMsg = 'เงินไม่พอ';
    return renderShop();
  }
  askConfirm('ต้องการซื้อสินค้านี้หรือไม่', () => {
    if (save.gold < it.price) {
      if (typeof SFX !== 'undefined') SFX.error();
      shopMsg = 'เงินไม่พอ';
      return renderShop();
    }
    save.gold -= it.price;
    if (id === 'supply') save.supplies += 1; else setCount(id, getCount(id) + 1);
    if (typeof SFX !== 'undefined') SFX.coin();
    persist();
    shopMsg = `ซื้อ ${ITEM_DATA[id].name} สำเร็จ`;
    renderShop();
  }, { customSfx: true });
}


// --- หน้าคลังไอเทม/คัมภีร์ (original lines 1641-1655) ---
function renderStore(tab) {
  activeTab = tab;
  const storeGrid = document.getElementById('storeGrid');
  storeGrid.innerHTML = '';
  const pool = tab === 'use' ? ITEM_ORDER : tab === 'book' ? BOOK_ORDER : [];
  const list = save ? pool.filter(id => getCount(id) > 0 && ITEM_DATA[id]) : [];
  for (let i = 0; i < 70; i++) {
    const id = list[i];
    if (id) {
      storeGrid.insertAdjacentHTML('beforeend', `<div class="slot" data-item="${id}"><img class="icon" src="${ITEM_DATA[id].icon}" alt=""><span class="cnt">x${getCount(id)}</span></div>`);
    } else {
      storeGrid.insertAdjacentHTML('beforeend', '<div class="slot empty"></div>');
    }
  }
}
// ขายคัมภีร์ในแท็บ "คัมภีร์" ในร้านค้า (ราคาชั่วคราว 120 อีแปะ)

