// =====================================================================
// js/battle/ai.js
// =====================================================================

// --- AI ศัตรู และการหาเส้นทางอ้อมกำแพง (playerField) ---
// ===== เทิร์นของศัตรู =====
// ระยะเดินจริงจากฝั่งเราไปยังทุกช่อง (หลบกำแพงและป่า) ใช้ให้ศัตรูหาทางอ้อม
function playerField() {
  const F = Array.from({ length: ROWS }, () => Array(COLS).fill(Infinity));
  const open = [];
  for (const p of alive().filter(p => p.team === 'player')) {
    F[p.y][p.x] = 0;
    open.push([p.x, p.y]);
  }
  while (open.length) {
    let bi = 0;
    for (let i = 1; i < open.length; i++)
      if (F[open[i][1]][open[i][0]] < F[open[bi][1]][open[bi][0]]) bi = i;
    const [x, y] = open.splice(bi, 1)[0];
    const d = F[y][x];
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS) continue;
      const tc = TERRAIN[MAP[ny][nx]].cost;
      if (tc === Infinity) continue;
      const nd = d + tc;
      if (nd < F[ny][nx]) {
        F[ny][nx] = nd;
        open.push([nx, ny]);
      }
    }
  }
  return F;
}

function enemyAct(e) {
  const players = alive().filter(p => p.team === 'player');
  if (!players.length) return '';

  const weakest = list => list.slice().sort((a, b) => a.hp - b.hp)[0];

  const inRange = players.filter(p => dist(e, p) <= e.rng);
  if (inRange.length) return combat(e, weakest(inRange));

  // เดินไปตามเส้นทางที่ใกล้เป้าหมายที่สุด (อ้อมกำแพงได้)
  const F = playerField();
  let best = null, bestF = F[e.y][e.x], bestD = Infinity;
  for (const s of computeReach(e)) {
    const [x, y] = s.split(',').map(Number);
    const f = F[y][x];
    if (f === Infinity) continue;
    const d = Math.min(...players.map(p => Math.abs(x - p.x) + Math.abs(y - p.y)));
    if (f < bestF || (best && f === bestF && d < bestD)) {
      bestF = f;
      bestD = d;
      best = [x, y];
    }
  }
  let moveDelay = 0;
  if (best) {
    const steps = Math.min(3, Math.max(1, Math.abs(best[0] - e.x) + Math.abs(best[1] - e.y)));
    if (typeof SFX !== 'undefined') {
      for (let s = 0; s < steps; s++) setTimeout(() => SFX.step(), s * 105);
    }
    moveDelay = steps * 105 + 60;
    e.x = best[0];
    e.y = best[1];
  }

  const after = players.filter(p => dist(e, p) <= e.rng);
  if (after.length) return `${e.name} เดินเข้าหา / ` + combat(e, weakest(after), moveDelay);
  return `${e.name} เดินเข้าหา`;
}


// --- การสลับเทิร์นและการจบเทิร์นศัตรู ---
function endTurn() {
  if (phase !== 'player') return;
  if (typeof SFX !== 'undefined') SFX.endTurn();
  selected = null;
  reach = new Set();
  phase = 'enemy';
  info('ศัตรูกำลังเคลื่อนที่...');
  draw();

  const enemies = units.filter(u => u.team === 'enemy');
  let i = 0;
  const step = () => {
    if (battleEnded) return;
    if (i >= enemies.length) {
      // เทิร์นศัตรูจบ เลื่อนกล้องกลับมาที่ฝั่งเรา
      const pl = alive().filter(p => p.team === 'player');
      if (pl.length) {
        const ax = Math.round(pl.reduce((a, p) => a + p.x, 0) / pl.length);
        const ay = Math.round(pl.reduce((a, p) => a + p.y, 0) / pl.length);
        panTo(ax, ay, 450);
      }
      setTimeout(finishEnemy, 500);
      return;
    }
    const e = enemies[i++];
    if (e.dead) return setTimeout(step, 0);
    // เลื่อนกล้องไปดูศัตรูตัวนี้ ก่อนมันเดิน
    panTo(e.x, e.y, 400);
    setTimeout(() => {
      if (battleEnded) return;
      if (!e.dead) info(enemyAct(e));
      draw();
      if (!e.dead) panTo(e.x, e.y, 350);
      if (checkOver()) return;
      setTimeout(step, 800);
    }, 450);
  };
  setTimeout(() => { if (typeof SFX !== 'undefined' && !battleEnded) SFX.enemyTurn(); step(); }, 300);
}

function finishEnemy() {
  if (battleEnded) return;
  turn++;
  units.forEach(u => {
    if (u.team === 'player' && u.wineTurns > 0) {
      u.wineTurns--;
      if (u.wineTurns === 0) u.str -= 3;
    }
  });
  units.forEach(u => {
    if (u.team === 'player') { u.acted = false; u.moved = false; u.guard = false; u.qi = Math.min(MAX_QI, u.qi + 2); }
  });
  phase = 'player';
  if (typeof SFX !== 'undefined') SFX.playerTurn();
  info(`เทิร์นที่ ${turn} แตะหน่วยสีฟ้าเพื่อเดิน`);
  draw();
}

document.getElementById('endTurn').onclick = endTurn;
document.getElementById('endTurn2').onclick = endTurn;

