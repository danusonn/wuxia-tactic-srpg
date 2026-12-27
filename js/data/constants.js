// =====================================================================
// js/data/constants.js
// =====================================================================

// --- ชื่อตัวละคร พาธสไปร์ท ค่าคงที่ แผนที่ และสเปกอาชีพ (original lines 1-49) ---
const NAME_TH = { 'อัศวิน': 'หลิวชิงหยุน', 'นักธนู': 'หลินเฟิง', 'นักบวช': 'ไป๋อวิ๋น' };
function thName(n) { return NAME_TH[n] || n; }
var BLOB_19b8f86daa7726493092f554e0787c07='assets/sprites/sprite_008.webp';
var BLOB_26a280429e3ce26275e712a048a7b3e7='assets/sprites/sprite_009.webp';
var BLOB_2e55fb9529c0b3495db275b34d45b0d2='assets/sprites/sprite_010.webp';
var BLOB_4bd32a95c91cf400a9ccb6e9adcee8ef='assets/sprites/sprite_011.webp';
var BLOB_5b4cdc9cfed098ea66ecb5043d6b71d0='assets/sprites/sprite_012.webp';
var BLOB_5b932820935e6f7efa234e2c3dd2747b='assets/sprites/sprite_013.webp';
var BLOB_6bbf766881eea5e2a2838f33d7928ccd='assets/sprites/sprite_014.webp';
var BLOB_71890b66b8c820de20a9ebea1a34c1c0='assets/sprites/sprite_015.webp';
var BLOB_91ce28ea3736b8d6eb1252041eae74f8='assets/sprites/sprite_016.webp';
var BLOB_b16042155a318a0ea76ec51b7bbe51f6='assets/sprites/sprite_017.webp';
var BLOB_ba2f0e682d46018f43b77d987d4d29da='assets/sprites/sprite_018.webp';
var BLOB_bcbe067468a3dc557b2099783ca3deb6='assets/sprites/sprite_019.webp';
var BLOB_c472db3aba6980723d3507a8aa7f4496='assets/sprites/sprite_020.webp';
var BLOB_cdb867c6ac13387a37e668e85534f25d='assets/sprites/sprite_021.webp';
var battleImgs = {};
var BLOB_sword_battle='assets/sprites/sprite_022_nosect_f_outer.webp?v=1.0.7';
var BLOB_male='assets/sprites/sprite_023.webp';
var BLOB_male_battle='assets/sprites/sprite_024_nosect_m_outer.webp?v=1.0.7';
const BATTLE_SHEETS = { 'อัศวิน': BLOB_sword_battle, 'นักธนู': BLOB_male_battle, 'นักบวช': BLOB_male_battle };
const POSE_ROW = { idle: 0, selected: 1, left: 2, right: 3, down: 4, up: 5 };
var BLOB_sword='assets/sprites/sprite_025.webp';
var BLOB_f67ce2d2950d10816cbfee7f7afb0a20='assets/sprites/sprite_026.webp';

// ===== ค่าคงที่ =====
let COLS = 12, ROWS = 12;
const TOWER_TOP = 100;
const SAVE_KEY = 'srpg_tower_v1';

// แผนที่: 0 = ทุ่งหญ้า, 1 = ป่า, 2 = กำแพง
let MAP = [];

const TERRAIN = {
  0: { cost: 1,        color: '#5a8f4e', bonus: 0 },
  1: { cost: 2,        color: '#2f5e35', bonus: 1 },
  2: { cost: Infinity, color: '#6b6b6b', bonus: 0 },
};

// HP, STR, MAG, DEX, SPD, DEF, RES, MOV, RNG
const SPEC = {
  'อัศวิน':     { hp: 24, str: 9,  mag: 0,  dex: 6, spd: 6, def: 6, res: 2, mov: 4, rng: 1 },
  'นักธนู':     { hp: 18, str: 8,  mag: 0,  dex: 9, spd: 8, def: 2, res: 1, mov: 5, rng: 2 },
  'นักบวช':     { hp: 18, str: 2,  mag: 8,  dex: 6, spd: 6, def: 2, res: 6, mov: 4, rng: 2 },
  'ทหารศัตรู':  { hp: 18, str: 7,  mag: 0,  dex: 5, spd: 5, def: 4, res: 1, mov: 3, rng: 1 },
  'โจร':        { hp: 16, str: 8,  mag: 0,  dex: 6, spd: 9, def: 2, res: 0, mov: 4, rng: 1 },
  'ผู้บัญชาการ': { hp: 26, str: 10, mag: 0,  dex: 7, spd: 6, def: 7, res: 3, mov: 3, rng: 1 },
};


// --- ข้อมูลสิบสำนักใหญ่ สัญลักษณ์สำนัก และความสัมพันธ์สายวิชา (original lines 503-536) ---
const CLASS_SECT = {};
// เพศของตัวละคร (ใช้ภายในเท่านั้น ไม่แสดงบนจอ)
const CHAR_GENDER = { 'อัศวิน': 'female', 'นักธนู': 'male', 'นักบวช': 'male' };
function sectStyle(name) {
  const id = CLASS_SECT[name];
  const s = TEN_GREAT_SECTS[id];
  return s ? s.type : null;
}

const TEN_GREAT_SECTS = {
  shaolin:   { name: "วัดเส้าหลิน",   type: "hard", gender: "male",  color: "#d97706", weapon: "staff", growth: { hp: 0.95, qi: 0.65, atk: 0.65, spd: 0.40, def: 0.90 } },
  beggar:    { name: "พรรคกระยาจก",  type: "hard",  color: "#84a98c", weapon: "staff", growth: { hp: 0.85, qi: 0.60, atk: 0.75, spd: 0.60, def: 0.65 } },
  kongtong:  { name: "สำนักคงท้ง",    type: "hard",  color: "#b91c1c", weapon: "fist",  growth: { hp: 0.80, qi: 0.55, atk: 0.90, spd: 0.50, def: 0.60 } },
  wudang:    { name: "สำนักบู๊ตึ๊ง",   type: "soft",  color: "#1e3a8a", weapon: "sword", growth: { hp: 0.70, qi: 0.90, atk: 0.65, spd: 0.70, def: 0.65 } },
  emei:      { name: "สำนักง้อไบ๊",   type: "soft", gender: "female",  color: "#c084fc", weapon: "sword", growth: { hp: 0.60, qi: 0.95, atk: 0.55, spd: 0.75, def: 0.55 } },
  zhongnan:  { name: "สำนักจงหนาน",   type: "soft",  color: "#475569", weapon: "sword", growth: { hp: 0.75, qi: 0.85, atk: 0.65, spd: 0.60, def: 0.70 } },
  huashan:   { name: "สำนักหัวซาน",  type: "agile", color: "#e11d48", weapon: "sword", growth: { hp: 0.60, qi: 0.75, atk: 0.80, spd: 0.90, def: 0.40 } },
  kunlun:    { name: "สำนักคุนหลุน",   type: "agile", color: "#0284c7", weapon: "sword", growth: { hp: 0.65, qi: 0.80, atk: 0.70, spd: 0.85, def: 0.45 } },
  taishan:   { name: "สำนักไท่ซาน",   type: "agile", color: "#4f46e5", weapon: "sword", growth: { hp: 0.55, qi: 0.70, atk: 0.85, spd: 0.90, def: 0.35 } },
  qingcheng: { name: "สำนักชิงเฉิง",  type: "agile", color: "#0d9488", weapon: "sword", growth: { hp: 0.60, qi: 0.70, atk: 0.75, spd: 0.95, def: 0.40 } }
};
const SECT_BADGE = {
  shaolin: 'assets/sprites/sprite_027.webp',
  wudang: 'assets/sprites/sprite_028.webp',
  beggar: 'assets/sprites/sprite_029.webp',
  kongtong: 'assets/sprites/sprite_030.webp',
  emei: 'assets/sprites/sprite_031.webp',
  zhongnan: 'assets/sprites/sprite_032.webp',
  huashan: 'assets/sprites/sprite_033.webp',
  kunlun: 'assets/sprites/sprite_034.webp',
  taishan: 'assets/sprites/sprite_035.webp',
  qingcheng: 'assets/sprites/sprite_036.webp'
};
const STYLE_BEATS = { soft: 'hard', hard: 'agile', agile: 'soft' };

// --- รายการไอเทมที่ใช้ในสนามรบ (original lines 1217-1221) ---
const BATTLE_ITEMS = [
  { id: 'bandage', name: 'ยาสมานแผล', desc: 'ฟื้น HP 10 ให้ตัวละคร 1 คน', on: true },
  { id: 'qi', name: 'ยาเม็ดรวมปราณ', desc: 'ลมปราณ +8 ให้ตัวละคร 1 คน', on: true },
  { id: 'wine', name: 'สุราพยัคฆ์คำราม', desc: 'STR +3 นาน 3 เทิร์น', on: true },
];

// --- แมปปุ่มเมนูนำทางหลัก (original lines 1414-1414) ---
const NAV_FOR = { lobby: 'navMenu', roster: 'navChar', unitDetail: 'navChar', team: 'navDeploy', armory: 'navShop', shop: 'navShop', sect: 'navDeploy', memorial: 'navMem' };

// --- แมปแท็บคลังไอเทม (original lines 1426-1426) ---
const TAB_KEYS = { tabUse: 'use', tabBook: 'book', tabKey: 'key' };

// --- ข้อมูลและลำดับไอเทมทั้งหมด (original lines 1457-1465) ---
const ITEM_DATA = {
  supply: { icon: BLOB_2e55fb9529c0b3495db275b34d45b0d2, name: 'ห่อเสบียงเดินทาง', desc: 'หมั่นโถวห่อใบไผ่และน้ำสะอาดจากลำธาร ช่วยคลายความเหนื่อยล้าให้จอมยุทธ์ทั้งคณะ ฟื้นฟูพลังชีวิตทุกคนในทีม 40% ของพลังชีวิตสูงสุด', usage: 'ใช้ได้เฉพาะในโรงเตี๊มหรือระหว่างพักเดินทาง', usable: true },
  bandage: { icon: BLOB_19b8f86daa7726493092f554e0787c07, name: 'ยาสมานแผล', desc: 'โอสถสมุนไพรป่าสูตรพื้นฐาน ช่วยห้ามเลือดและสมานบาดแผลภายนอกได้อย่างรวดเร็ว ฟื้นฟูพลังชีวิต 10 หน่วยให้กับจอมยุทธ์ 1 คน', usage: 'ใช้ได้ทั้งในโรงเตี๊มและในฉากต่อสู้', usable: true },
  qi: { icon: BLOB_c472db3aba6980723d3507a8aa7f4496, name: 'ยาเม็ดรวมปราณ', desc: 'ยาลูกกลอนสกัดจากโสมร้อยปี ช่วยกระตุ้นจุดชีพจรให้ลมปราณไหลเวียน พร้อมออกกระบวนท่า ฟื้นฟูค่าลมปราณ (Qi) 8 หน่วยให้กับจอมยุทธ์ 1 คน', usage: 'ใช้ได้ทั้งในโรงเตี๊มและในฉากต่อสู้', usable: false, battleOnly: true },
  wine: { icon: BLOB_6bbf766881eea5e2a2838f33d7928ccd, name: 'สุราพยัคส์คำราม', desc: 'สุราหมักสมุนไพรฤทธิ์ร้อนแรง ดื่มแล้วเลือดลมสูบฉีด ออกแรงฟาดฟันได้ดุดันขึ้น เพิ่มค่ากำลังภายนอก (STR) +3 เป็นเวลา 3 เทิร์น', usage: 'ใช้ได้เฉพาะในฉากต่อสู้', usable: false, battleOnly: true },
  antidote: { icon: BLOB_5b932820935e6f7efa234e2c3dd2747b, name: 'โอสถถอนพิษร้อยลี้', desc: 'โอสถกลั่นจากว่านรางจืดและหยกเย็น ช่วยขับพิษร้ายออกจากเส้นลมปราณได้ชะชัด ล้างสถานะติดพิษและอาการลดเลือดต่อเนื่องทั้งหมดให้กับจอมยุทธ์ 1 คน', usage: 'ใช้ได้เฉพาะในฉากต่อสู้', usable: false, battleOnly: true },
  bone: { icon: BLOB_91ce28ea3736b8d6eb1252041eae74f8, name: 'โอสถไขกระดูกมังกร', desc: 'ยอดโอสถล้ำค่าที่หลอมจากไขกระดูกสัตว์วิเศษ ช่วยผลัดเปลี่ยนเส้นเอ็นและเสริมรากฐานร่างกายให้แกร่งกล้า เพิ่มพลังชีวิตสูงสุด (Max HP) +3 ถาวร ให้กับจอมยุทธ์ 1 คน', usage: 'ใช้ได้เฉพาะในโรงเตี๊ยม', usable: true },
};
const ITEM_ORDER = ['supply', 'bandage', 'qi', 'wine', 'antidote', 'bone'];

// --- คำอธิบายย่อของไอเทม (original lines 1498-1506) ---
const SHORT_DESC = {
  supply: '<b>ใช้รักษาทั้งทีมและฟื้นฟูกำลังระหว่างพัก</b><br>• ฟื้นฟู HP 40% ให้กับจอมยุทธ์ทุกคนในทีม<br>• ใช้ได้ในโรงเตี๊มหรือระหว่างพักเดินทาง<br><i>หมั่นโถวห่อใบไผ่และน้ำสะอาดจากลำธาร</i>',
  bandage: '<b>ใช้รักษาบาดแผลและฟื้นฟูพลังชีวิต</b><br>• ฟื้นฟู HP 10 หน่วย ให้กับจอมยุทธ์ 1 คน<br>• ใช้ได้ทั้งในโรงเตี๊ยมและฉากต่อสู้<br><i>โอสถปรุงจากสมุนไพรป่าสมานแผลภายนอกได้อย่างรวดเร็ว</i>',
  qi: '<b>ใช้ฟื้นฟูลมปราณ</b><br>• ฟื้นฟูค่าลมปราณ (Qi) 8 หน่วย ให้กับจอมยุทธ์ 1 คน<br>• ใช้ได้ทั้งในโรงเตี๊ยมและฉากต่อสู้<br><i>ยาลูกกลอนสกัดจากโสมร้อยปี</i>',
  wine: '<b>เพิ่มพลังโจมตีชั่วคราว</b><br>• เพิ่มกำลังภายนอก (STR) +3 เป็นเวลา 3 เทิร์น<br>• ใช้ได้เฉพาะในฉากต่อสู้<br><i>สุราหมักสมุนไพรฤทธิ์ร้อนแรง</i>',
  antidote: '<b>ถอนพิษและล้างสถานะผิดปกติ</b><br>• ล้างสถานะติดพิษและอาการลดเลือดต่อเนื่อง 1 คน<br>• ใช้ได้เฉพาะในฉากต่อสู้<br><i>โอสถกลั่นจากว่านรางจืดและหยกเย็น</i>',
  bone: '<b>เพิ่มพลังชีวิตสูงสุดถาวร</b><br>• เพิ่ม Max HP +3 ถาวร ให้กับจอมยุทธ์ 1 คน<br>• ใช้ได้เฉพาะในโรงเตี๊ยม<br><i>ยอดโอสถล้ำค่าที่หลอมจากไขกระดูกสัตว์วิเศษ</i>',
};


// --- ไอคอนสกุลเงิน (original lines 1546-1549) ---
const COIN_ICON = BLOB_f67ce2d2950d10816cbfee7f7afb0a20;
const SILVER_ICON = BLOB_71890b66b8c820de20a9ebea1a34c1c0;
const GOLD_ICON = BLOB_b16042155a318a0ea76ec51b7bbe51f6;


// --- สต็อกสินค้าในร้านค้า (original lines 1564-1573) ---
const SHOP_STOCK = {
  'ของใช้': [
    { id: 'supply', price: 50, desc: 'ฟื้น HP ทั้งทีม 40%' },
    { id: 'bandage', price: 30, desc: 'ฟื้น HP +10' },
    { id: 'qi', price: 40, desc: 'ฟื้น Qi +8' },
  ],
  'ศาสตรา': [],
  'คัมภีร์': [],
};


// --- ลำดับคัมภีร์ (original lines 1638-1640) ---
const BOOK_ORDER = ['sword', 'blade', 'spear', 'fist', 'qinggong', 'internal'];

// แสดงช่องตามแท็บ: ของใช้ / สมุดวิชา

// --- คำอธิบายคัมภีร์และแมปสไปร์ท (original lines 1656-1673) ---
const BOOK_SHOP_DESC = {
  sword: 'วิชาพื้นฐานสายกระบี่',
  blade: 'วิชาพื้นฐานสายดาบ',
  spear: 'วิชาพื้นฐานสายทวน',
  fist: 'วิชาพื้นฐานสายหมัด',
  qinggong: 'วิชาพื้นฐานการเคลื่อนไหว',
  internal: 'วิชาพื้นฐานพลังภายใน',
};
SHOP_STOCK['คัมภีร์'] = BOOK_ORDER.map(id => ({ id, price: 2000, desc: BOOK_SHOP_DESC[id] }));
// หน้าตัวละคร: แสดงท่ายืน idle ของแต่ละตัว
const SPRITES = {
  'อัศวิน': BLOB_sword,
  'นักธนู': BLOB_male,
  'นักบวช': BLOB_male,
};
// หน้าตัวละคร: แถวเดียว สูงสุด 3 ตัว มีชื่ออยู่ใต้
// กดตัวละครเพื่อดูข้อมูล และปุ่มย้อนกลับ
Object.assign(NAV_FOR, { unitDetail: 'navChar' });

// --- ค่าคงที่ระบบขั้นพลัง (Cultivation) (original lines 1753-1772) ---
// ===== ระบบขั้นพลัง (Cultivation) =====
// ขั้นย่อย 1-9 ต่อขั้นหลัก ใช้แต้มเท่ากันทุกขั้นย่อยในขั้นหลักนั้น (ยังไม่ใช้ตัวคูณ)
// ขึ้นขั้นย่อยแต่ละครั้งสุ่มจำนวนครั้ง 1-3 และแต่ละครั้งสุ่ม stat +1 (จากกลุ่ม STR MAG DEX SPD DEF RES)
// ผ่านขั้นหลักแล้วได้โบนัสถาวรตามตาราง
const CULT_STAGE_NAMES = { 1: 'ขัดเกลาเนื้อหนัง', 2: 'ก่อเกิดปราณ', 3: 'หลอมรวมปราณ', 4: 'ก่อตั้งแก่นแท้', 5: 'แก่นทองคำ', 6: 'จิตวิญญาณแรกกำเนิด', 7: 'แปรเปลี่ยนเทพเจ้า', 8: 'ราชันไร้เทียมทาน' };
// ล็อกหลอด EXP ไว้ที่ 100 แต้มต่อขั้นย่อยทุกขั้นใหญ่ (Grind ด้วยตัวคูณความหนืดแบบ FE GBA)
const CULT_COST = { 1: 100, 2: 100, 3: 100, 4: 100, 5: 100, 6: 100, 7: 100, 8: 100 };
const CULT_EXP_MULT = { 1: 1.25, 2: 1.00, 3: 0.85, 4: 0.80, 5: 0.70, 6: 0.65, 7: 0.55, 8: 0.50 };
const CULT_MAJOR = {
  1: { hp: 10, str: 2, def: 2 },
  2: { qi: 8 },
  3: { hp: 18, str: 4, mag: 4, mov: 1 },
  4: { qi: 15 },
  5: { hp: 30, str: 4, mag: 4, dex: 4, spd: 4, def: 4, res: 4 },
  6: { rng: 1 },
  7: { mov: 1, str: 8, mag: 8, dex: 8, spd: 8, def: 8, res: 8 },
  8: {},
};
const CULT_RANDOM = ['str', 'mag', 'dex', 'spd', 'def', 'res'];
const CULT_KILL_EXP = 25;
const CULT_FIGHT_EXP = 8;


