// =====================================================================
// js/core/sprite-reader.js
// =====================================================================

// --- ตัวอ่านและตัดสไปร์ทชีต 22 เฟรม และชุดศิษย์ตามขั้นพลัง (original lines 1258-1398) ---
// ===== ชุดศิษย์ตามขั้นพลังหลัก (2-3 นอก, 4-5 ใน, 6-7 สืบทอด, 8 ผู้อาวุโส) =====
const ASSET_VER = '1.0.9'; // เปลี่ยนเลขนี้จุดเดียวเมื่ออัปเดตภาพสไปร์ท
const IMG_CACHE = {};
function makeLazySprite(src) {
  const fullSrc = `assets/sprites/${src}?v=${ASSET_VER}`;
  const im = new Image();
  im.layout22 = false;
  im.dataset = { src: fullSrc };
  im._loaded = false;
  im.ensureLoaded = function () {
    if (!this._loaded) {
      this._loaded = true;
      this.src = fullSrc;
    }
    return this;
  };
  return im;
}

const TIER_SRC = [
  'sprite_037_wudang_m_outer.webp',
  'sprite_038.webp',
  'sprite_039.webp',
  'sprite_040.webp'
];
const TIER_IMGS = TIER_SRC.map(src => makeLazySprite(src));

// ชุดสไปรต์ศิษย์นอกเพิ่มเติม (หัวซาน, คุนหลุน, ชิงเฉิง, จงหนาน, ง๊อไบ๊)
const makeSpriteImg = (src) => makeLazySprite(src);
const HUASHAN_F_OUTER = makeSpriteImg('sprite_045_huashan_f_outer.webp');
const HUASHAN_M_OUTER = makeSpriteImg('sprite_046_huashan_m_outer.webp');
const KUNLUN_F_OUTER = makeSpriteImg('sprite_047_kunlun_f_outer.webp');
const KUNLUN_M_OUTER = makeSpriteImg('sprite_048_kunlun_m_outer.webp');
const QINGCHENG_F_OUTER = makeSpriteImg('sprite_049_qingcheng_f_outer.webp');
const QINGCHENG_M_OUTER = makeSpriteImg('sprite_050_qingcheng_m_outer.webp');
const ZHONGNAN_F_OUTER = makeSpriteImg('sprite_051_zhongnan_f_outer.webp');
const ZHONGNAN_M_OUTER = makeSpriteImg('sprite_052_zhongnan_m_outer.webp');
const EMEI_F_OUTER = makeSpriteImg('sprite_053_emei_f_outer.webp');
const BEGGAR_F_OUTER = makeSpriteImg('sprite_054_beggar_f_outer.webp');
const BEGGAR_M_OUTER = makeSpriteImg('sprite_055_beggar_m_outer.webp');
const TAISHAN_F_OUTER = makeSpriteImg('sprite_056_taishan_f_outer.webp');
const TAISHAN_M_OUTER = makeSpriteImg('sprite_057_taishan_m_outer.webp');
const KONGTONG_F_OUTER = makeSpriteImg('sprite_058_kongtong_f_outer.webp');
const KONGTONG_M_OUTER = makeSpriteImg('sprite_059_kongtong_m_outer.webp');
const SHAOLIN_M_OUTER = makeSpriteImg('sprite_060_shaolin_m_outer.webp');

// ชุดสไปรต์ของแต่ละสำนัก (ชาย)
const SECT_IMG_SETS = {
  wudang: TIER_IMGS,
  huashan: [HUASHAN_M_OUTER, HUASHAN_M_OUTER, HUASHAN_M_OUTER, HUASHAN_M_OUTER],
  kunlun: [KUNLUN_M_OUTER, KUNLUN_M_OUTER, KUNLUN_M_OUTER, KUNLUN_M_OUTER],
  qingcheng: [QINGCHENG_M_OUTER, QINGCHENG_M_OUTER, QINGCHENG_M_OUTER, QINGCHENG_M_OUTER],
  zhongnan: [ZHONGNAN_M_OUTER, ZHONGNAN_M_OUTER, ZHONGNAN_M_OUTER, ZHONGNAN_M_OUTER],
  beggar: [BEGGAR_M_OUTER, BEGGAR_M_OUTER, BEGGAR_M_OUTER, BEGGAR_M_OUTER],
  taishan: [TAISHAN_M_OUTER, TAISHAN_M_OUTER, TAISHAN_M_OUTER, TAISHAN_M_OUTER],
  kongtong: [KONGTONG_M_OUTER, KONGTONG_M_OUTER, KONGTONG_M_OUTER, KONGTONG_M_OUTER],
  shaolin: [SHAOLIN_M_OUTER, SHAOLIN_M_OUTER, SHAOLIN_M_OUTER, SHAOLIN_M_OUTER],
};
// ชุดสไปรต์หญิงบู๊ตึ๊ง (ศิษย์นอก)
const WUDANG_F_OUTER = makeSpriteImg('sprite_044_wudang_f_outer.webp');
// กติกาเลือกภาพตัวละคร: เพศ → สำนัก → ระดับขั้นพลัง (ใช้ตัวเดียวกันทั้งการรบและการ์ด)
function spriteRule(u) {
  if (u.team !== 'player') return { img: battleImgs[u.name], rule: 'enemy' };
  const rec = save && save.roster ? save.roster.find(r => r.id === u.rid) : null;
  if (CHAR_GENDER[u.name] === 'female') {
    if (rec && rec.sect === 'wudang') return { img: WUDANG_F_OUTER.ensureLoaded(), rule: 'female-wudang-outer' };
    if (rec && rec.sect === 'huashan') return { img: HUASHAN_F_OUTER.ensureLoaded(), rule: 'female-huashan-outer' };
    if (rec && rec.sect === 'kunlun') return { img: KUNLUN_F_OUTER.ensureLoaded(), rule: 'female-kunlun-outer' };
    if (rec && rec.sect === 'qingcheng') return { img: QINGCHENG_F_OUTER.ensureLoaded(), rule: 'female-qingcheng-outer' };
    if (rec && rec.sect === 'zhongnan') return { img: ZHONGNAN_F_OUTER.ensureLoaded(), rule: 'female-zhongnan-outer' };
    if (rec && rec.sect === 'emei') return { img: EMEI_F_OUTER.ensureLoaded(), rule: 'female-emei-outer' };
    if (rec && rec.sect === 'beggar') return { img: BEGGAR_F_OUTER.ensureLoaded(), rule: 'female-beggar-outer' };
    if (rec && rec.sect === 'taishan') return { img: TAISHAN_F_OUTER.ensureLoaded(), rule: 'female-taishan-outer' };
    if (rec && rec.sect === 'kongtong') return { img: KONGTONG_F_OUTER.ensureLoaded(), rule: 'female-kongtong-outer' };
    return { img: battleImgs[u.name], rule: 'female' };
  }
  const set = rec && SECT_IMG_SETS[rec.sect];
  if (!set) return { img: battleImgs[u.name], rule: 'nosect' };
  const c = rec ? getCult(rec) : null;
  const tier = c ? Math.max(0, Math.min(3, Math.floor((c.stage - 2) / 2))) : 0;
  const chosen = set[tier];
  if (chosen && chosen.ensureLoaded) chosen.ensureLoaded();
  return { img: chosen, rule: 'sect-tier' + tier };
}
function tierImg(u) {
  return spriteRule(u).img;
}

// ===== ตัดชีต 22 เฟรมตามโครงสร้างจริง (แนวคิดจาก Sprite Sheet Auto-Slicer) =====
// ซ้าย: ยืน 3 ท่า (idle) | ขวา: 5 แถว = ready 3 ท่า, เดินซ้าย/ขวา/ลง/ขึ้น แถวละ 4 ท่า
const SHEET22_CACHE = new WeakMap();
function sheetSegs(proj, minSize) {
  const segs = [];
  let inSeg = false, start = 0;
  for (let i = 0; i < proj.length; i++) {
    if (proj[i] > 0 && !inSeg) { inSeg = true; start = i; }
    else if (proj[i] === 0 && inSeg) {
      inSeg = false;
      if (i - start >= minSize) segs.push({ start, end: i - 1 });
    }
  }
  if (inSeg && proj.length - start >= minSize) segs.push({ start, end: proj.length - 1 });
  return segs;
}
function sheetTight(alpha, w, x0, y0, x1, y1) {
  let minX = x1, minY = y1, maxX = x0, maxY = y0, found = false;
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++)
      if (alpha[y * w + x] > 40) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        found = true;
      }
  if (!found) return { x: x0, y: y0, w: Math.max(1, x1 - x0), h: Math.max(1, y1 - y0) };
  return { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
}
function sliceSheet22(img) {
  if (SHEET22_CACHE.has(img)) return SHEET22_CACHE.get(img);
  const w = img.naturalWidth, h = img.naturalHeight;
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const g = cv.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, 0, 0);
  const data = g.getImageData(0, 0, w, h).data;
  const alpha = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) alpha[i] = data[i * 4 + 3];

  // แยกคอลัมน์ซ้ายออกจากส่วนขวาด้วยช่องว่างแนวตั้ง
  const colProj = new Uint32Array(w);
  for (let x = 0; x < w; x++) {
    let n = 0;
    for (let y = 0; y < h; y++) if (alpha[y * w + x] > 40) n++;
    colProj[x] = n;
  }
  const xCols = sheetSegs(colProj, Math.max(8, Math.floor(w * 0.02)));
  let splitX = Math.floor(w * 0.22);
  if (xCols.length >= 2) splitX = Math.floor((xCols[0].end + xCols[1].start) / 2);

  const out = { idle: [], ready: [], walk_left: [], walk_right: [], walk_down: [], walk_up: [] };

  // ซ้าย: ท่ายืน 3 ท่าซ้อนกัน
  const leftRowProj = new Uint32Array(h);
  for (let y = 0; y < h; y++) {
    let n = 0;
    for (let x = 0; x < splitX; x++) if (alpha[y * w + x] > 40) n++;
    leftRowProj[y] = n;
  }
  let idleBands = sheetSegs(leftRowProj, Math.max(10, Math.floor(h * 0.03)));
  if (idleBands.length !== 3) {
    const top = idleBands.length ? idleBands[0].start : Math.floor(h * 0.02);
    const bot = idleBands.length ? idleBands[idleBands.length - 1].end : Math.floor(h * 0.98);
    const bh = (bot - top) / 3;
    idleBands = [0, 1, 2].map(i => ({ start: Math.floor(top + i * bh), end: Math.floor(top + (i + 1) * bh - 1) }));
  }
  idleBands.forEach(b => out.idle.push(sheetTight(alpha, w, 0, b.start, splitX - 1, b.end)));

  // ขวา: 5 แถว
  const rightRowProj = new Uint32Array(h);
  for (let y = 0; y < h; y++) {
    let n = 0;
    for (let x = splitX; x < w; x++) if (alpha[y * w + x] > 40) n++;
    rightRowProj[y] = n;
  }
  let rowBands = sheetSegs(rightRowProj, Math.max(10, Math.floor(h * 0.025)));
  if (rowBands.length !== 5) {
    const top = rowBands.length ? rowBands[0].start : Math.floor(h * 0.02);
    const bot = rowBands.length ? rowBands[rowBands.length - 1].end : Math.floor(h * 0.98);
    const bh = (bot - top) / 5;
    rowBands = [0, 1, 2, 3, 4].map(i => ({ start: Math.floor(top + i * bh), end: Math.floor(top + (i + 1) * bh - 1) }));
  }
  const keys = ['ready', 'walk_left', 'walk_right', 'walk_down', 'walk_up'];
  const counts = [3, 4, 4, 4, 4];
  rowBands.forEach((band, r) => {
    const key = keys[r], n = counts[r];
    const sub = new Uint32Array(w - splitX);
    for (let x = splitX; x < w; x++) {
      let c = 0;
      for (let y = band.start; y <= band.end; y++) if (alpha[y * w + x] > 40) c++;
      sub[x - splitX] = c;
    }
    let xs = sheetSegs(sub, Math.max(6, Math.floor(w * 0.015)));
    if (xs.length !== n) {
      const minX = xs.length ? xs[0].start : 0;
      const maxX = xs.length ? xs[xs.length - 1].end : (w - splitX - 1);
      const cw = (maxX - minX) / n;
      xs = Array.from({ length: n }, (_, i) => ({ start: Math.floor(minX + i * cw), end: Math.floor(minX + (i + 1) * cw - 1) }));
    }
    xs.forEach(seg => out[key].push(sheetTight(alpha, w, splitX + seg.start, band.start, splitX + seg.end, band.end)));
  });

  // ขนาดอ้างอิงเดียวกันทั้งชีต เพื่อให้ตัวละครไม่กระพริบขนาดตอนเปลี่ยนท่า
  let maxH = 1;
  for (const k of Object.keys(out)) for (const b of out[k]) if (b.h > maxH) maxH = b.h;
  out.gh = {};
  for (const k of ['idle', 'ready', 'walk_left', 'walk_right', 'walk_down', 'walk_up'])
    out.gh[k] = Math.max(1, ...out[k].map(b => b.h));   // ความสูงอ้างอิงของแต่ละกลุ่มท่า
  out.maxH = maxH;
  SHEET22_CACHE.set(img, out);
  return out;
}


