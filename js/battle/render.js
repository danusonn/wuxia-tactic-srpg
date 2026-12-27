
// คำนวณจุดกึ่งกลางแนวนอนจริง (center_x) ของแต่ละเฟรมในกริด 4x6 (200x200) เพื่อไม่ให้ตัวละครเลื่อนซ้าย-ขวา
const GRID_CENTER_CACHE = new WeakMap();
function getFrameCenterX(img, col, row, cs) {
  let table = GRID_CENTER_CACHE.get(img);
  if (!table) {
    table = {};
    GRID_CENTER_CACHE.set(img, table);
    try {
      const w = img.naturalWidth, h = img.naturalHeight;
      const cv = document.createElement('canvas');
      cv.width = w; cv.height = h;
      const g = cv.getContext('2d', { willReadFrequently: true });
      g.drawImage(img, 0, 0);
      const data = g.getImageData(0, 0, w, h).data;
      const cols = Math.floor(w / cs), rows = Math.floor(h / cs);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          let minX = cs, maxX = -1;
          for (let y = 0; y < cs; y++) {
            const rowOff = (r * cs + y) * w;
            for (let x = 0; x < cs; x++) {
              if (data[(rowOff + c * cs + x) * 4 + 3] > 40) {
                if (x < minX) minX = x;
                if (x > maxX) maxX = x;
              }
            }
          }
          table[`${r},${c}`] = maxX >= minX ? (minX + maxX) / 2 : cs / 2;
        }
      }
    } catch (e) {}
  }
  return table[`${row},${col}`] !== undefined ? table[`${row},${col}`] : cs / 2;
}

// =====================================================================
// js/battle/render.js
// =====================================================================

// --- การวาดสนามรบ ช่องเดิน/ระยะตี ยูนิต และกรอบเป้าหมายบน Canvas ---
// ===== การวาดภาพ =====
function battlePose(u) {
  if (u.walkUntil && performance.now() < u.walkUntil && u.walkDir) return u.walkDir;
  if (u === selected) return 'selected';
  return 'idle';
}
// ช่องที่ตีได้: ถ้ายังไม่เดินคิดจากทุกช่องที่เดินไปได้ ถ้าเดินแล้วคิดจากตำแหน่งปัจจุบัน
function attackZone() {
  if (!selected || selected.team !== 'player' || selected.acted) return null;
  const origins = selected.moved
    ? [[selected.x, selected.y]]
    : [[selected.x, selected.y], ...[...reach].map(s2 => s2.split(',').map(Number))];
  const tiles = new Set();
  for (const [ax, ay] of origins)
    for (let y = 0; y < ROWS; y++)
      for (let x = 0; x < COLS; x++) {
        const d = Math.abs(x - ax) + Math.abs(y - ay);
        if (d >= 1 && d <= selected.rng) tiles.add(k(x, y));
      }
  const enemies = alive().filter(e => e.team === 'enemy' && tiles.has(k(e.x, e.y)));
  return { tiles, enemies };
}

function rr(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function draw() {
  if (!ctx || !W) return;
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#1b1b24';
  ctx.fillRect(0, 0, W, H);

  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      ctx.fillStyle = TERRAIN[MAP[y][x]].color;
      ctx.fillRect(ox + x * T + 1, oy + y * T + 1, T - 2, T - 2);
    }
  }

  ctx.fillStyle = 'rgba(100,180,255,0.45)';
  for (const s of reach) {
    const [x, y] = s.split(',').map(Number);
    const br = 0.5 + 0.5 * Math.sin(performance.now() / 80);
    const sc = 0.8 + 0.06 * br;
    const ins = (1 - sc) / 2 * T;
    rr(ox + x * T + ins, oy + y * T + ins, T * sc, T * sc, T * 0.14);
    ctx.fillStyle = `rgba(70, 190, 230, ${0.25 + 0.2 * br})`;
    ctx.fill();
    ctx.strokeStyle = `rgba(150, 235, 255, ${0.7 + 0.3 * br})`;
    ctx.lineWidth = Math.max(2, T * 0.04);
    ctx.stroke();
  }

  // ช่องระยะตีสีแดง แสดงหลังเดินเสร็จ ใช้จังหวะหายใจเหมือนช่องเดิน
  const az = attackZone();
  if (az) {
    const br = 0.5 + 0.5 * Math.sin(performance.now() / 80);
    const sc = 0.8 + 0.06 * br;
    const ins = (1 - sc) / 2 * T;
    for (let y = 0; y < ROWS; y++)
      for (let x = 0; x < COLS; x++) {
        if (!az.tiles.has(k(x, y)) || reach.has(k(x, y))) continue;
        rr(ox + x * T + ins, oy + y * T + ins, T * sc, T * sc, T * 0.14);
        ctx.fillStyle = `rgba(230, 70, 70, ${0.25 + 0.2 * br})`;
        ctx.fill();
        ctx.strokeStyle = `rgba(255, 150, 150, ${0.7 + 0.3 * br})`;
        ctx.lineWidth = Math.max(2, T * 0.04);
        ctx.stroke();
      }
  }

  for (const u of alive()) {
    const cx = ox + (u.x + 0.5) * T;
    const cy = oy + (u.y + 0.5) * T;
    const r = T * 0.38;

    ctx.shadowBlur = 0;
    if (u === selected) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 220, 90, 0.95)';
      ctx.lineWidth = Math.max(3, T * 0.07);
      ctx.beginPath();
      ctx.ellipse(cx, cy + T * 0.38, T * 0.4, T * 0.14, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    const bimg = tierImg(u);
    if (u.team === 'player' && bimg && bimg.complete && bimg.naturalWidth) {
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      if (u.acted) { ctx.filter = 'grayscale(1) brightness(1.5)'; ctx.globalAlpha = 0.6; }
      if (bimg.layout22) {
        const sh = sliceSheet22(bimg);
        const pose = battlePose(u);
        let gname, bx;
        if (pose === 'idle') { gname = 'idle'; bx = sh.idle[spriteFrame % 3]; }
        else if (pose === 'selected') { gname = 'ready'; bx = sh.ready[spriteFrame % 3]; }
        else { gname = { left: 'walk_left', right: 'walk_right', down: 'walk_down', up: 'walk_up' }[pose] || 'walk_down'; bx = sh[gname][spriteFrame % 4]; }
        // ใช้ความสูงอ้างอิงเดียวทั้งชีต (sh.maxH) และปัดเศษพิกัด เพื่อไม่ให้ตัวละครเด้งเล็ก-ใหญ่ตามท่า
        const sc = (T * 1.25) / sh.maxH;
        const dw = Math.round(bx.w * sc), dh = Math.round(bx.h * sc);
        const dx = Math.round(cx - dw / 2), dy = Math.round(cy + T * 0.42 - dh);
        ctx.drawImage(bimg, bx.x, bx.y, bx.w, bx.h, dx, dy, dw, dh);
      } else {
        const cs = 200, S0 = Math.round(T * 1.1 * 1.25);   // ชุดกริด 4x6: ตาราง 200 พิกเซล
        const pRow = POSE_ROW[battlePose(u)];
        const fcx = getFrameCenterX(bimg, spriteFrame, pRow, cs);
        const offsetX = Math.round((cs / 2 - fcx) * (S0 / cs));
        ctx.drawImage(bimg, spriteFrame * cs, pRow * cs, cs, cs, Math.round(cx - S0 / 2) + offsetX, Math.round(cy + T / 2 - S0 * 0.98), S0, S0);
      }
      ctx.restore();
    } else {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = u.team === 'player' ? '#4a90e2' : '#e05a5a';
      ctx.fill();
    }

    if (u === selected) {
      ctx.lineWidth = 4 * (devicePixelRatio || 1);
      ctx.strokeStyle = '#ffd54a';
      ctx.stroke();
    }

    ctx.fillStyle = '#fff';
    ctx.font = `bold ${T * 0.3}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (!(u.team === 'player' && bimg && bimg.complete && bimg.naturalWidth)) ctx.fillText(thName(u.name)[0], cx, cy);

    const bw = T * 0.7;
    ctx.fillStyle = '#333';
    ctx.fillRect(cx - bw / 2, cy + r + 2, bw, 4);
    ctx.fillStyle = '#6f6';
    ctx.fillRect(cx - bw / 2, cy + r + 2, bw * (u.hp / u.maxHp), 4);

  }

  // กรอบสี่เหลี่ยมสีเหลืองรอบศัตรูที่อยู่ในช่องระยะตี
  const azF = attackZone();
  if (azF && azF.enemies.length) {
    ctx.save();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#ffd54a';
    ctx.lineCap = 'butt';
    ctx.lineJoin = 'miter';
    ctx.lineWidth = Math.max(3.5, T * 0.09);
    for (const e of azF.enemies) {
      const m = T * 0.1, L = T * 0.3;
      const x0 = ox + e.x * T + m, y0 = oy + e.y * T + m;
      const x1 = ox + (e.x + 1) * T - m, y1 = oy + (e.y + 1) * T - m;
      ctx.beginPath();
      ctx.moveTo(x0, y0 + L); ctx.lineTo(x0, y0); ctx.lineTo(x0 + L, y0);
      ctx.moveTo(x1 - L, y0); ctx.lineTo(x1, y0); ctx.lineTo(x1, y0 + L);
      ctx.moveTo(x0, y1 - L); ctx.lineTo(x0, y1); ctx.lineTo(x0 + L, y1);
      ctx.moveTo(x1 - L, y1); ctx.lineTo(x1, y1); ctx.lineTo(x1, y1 - L);
      ctx.stroke();
    }
    ctx.restore();
  }

  document.getElementById('hudFloor').textContent = `SRPG Tower · ชั้น ${save ? save.floor : ''}`;
  document.getElementById('turn').textContent = `เทิร์น ${turn} (${phase === 'player' ? 'ฝ่ายเรา' : phase === 'enemy' ? 'ศัตรู' : 'จบการรบ'})`;
  syncMenu();
}


