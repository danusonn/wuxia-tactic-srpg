// =====================================================================
// js/core/sfx.js — 16-bit Wuxia SRPG Synthesizer (25 Sounds, Web Audio API)
// =====================================================================
const SFX = (() => {
  let ctx = null;
  let masterGain = null;
  let muted = false;
  let volume = 0.8;

  function init() {
    try {
      if (!ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        ctx = new AudioCtx();
        masterGain = ctx.createGain();
        masterGain.gain.value = muted ? 0 : volume;
        masterGain.connect(ctx.destination);
      }
      if (ctx.state === 'suspended') ctx.resume();
    } catch (e) {
      // Browser may block audio until user gesture
    }
  }

  function createNoiseBuffer(duration = 0.2) {
    const length = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
    return buffer;
  }

  return {
    init,
    setMuted(val) {
      muted = Boolean(val);
      if (masterGain && ctx) masterGain.gain.setValueAtTime(muted ? 0 : volume, ctx.currentTime);
    },
    setVolume(val) {
      volume = Math.max(0, Math.min(1, Number(val)));
      if (masterGain && ctx && !muted) masterGain.gain.setValueAtTime(volume, ctx.currentTime);
    },
    isMuted: () => muted,

    // 1. กดปุ่มทั่วไป / แท็บ
    buttonClick() {
      if (muted) return;
      init();
      if (!ctx) return;
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(680, t);
      osc.frequency.exponentialRampToValueAtTime(320, t + 0.045);
      gain.gain.setValueAtTime(0.22, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(t);
      osc.stop(t + 0.055);

      const noise = ctx.createBufferSource();
      noise.buffer = createNoiseBuffer(0.02);
      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(1400, t);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.09, t);
      nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.02);
      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(masterGain);
      noise.start(t);
    },

    // 2. เปิดเมนู / หน้าต่างป๊อปอัป
    menuOpen() {
      if (muted) return;
      init();
      if (!ctx) return;
      const t = ctx.currentTime;
      const noise = ctx.createBufferSource();
      noise.buffer = createNoiseBuffer(0.14);
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(900, t);
      filter.frequency.exponentialRampToValueAtTime(2600, t + 0.13);
      filter.Q.value = 1.8;
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.18, t);
      nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(masterGain);
      noise.start(t);

      const osc = ctx.createOscillator();
      const oGain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, t);
      osc.frequency.exponentialRampToValueAtTime(660, t + 0.1);
      oGain.gain.setValueAtTime(0.07, t);
      oGain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      osc.connect(oGain);
      oGain.connect(masterGain);
      osc.start(t);
      osc.stop(t + 0.13);
    },

    // 3. สลับความเร็ว (เผื่อผูกปุ่มเร่งความเร็วในอนาคต)
    speedToggle() {
      if (muted) return;
      init();
      if (!ctx) return;
      const t = ctx.currentTime;
      [740, 1108].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = i === 0 ? 'sine' : 'triangle';
        const start = t + i * 0.055;
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.18, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.075);
        osc.connect(gain);
        gain.connect(masterGain);
        osc.start(start);
        osc.stop(start + 0.08);
      });
    },

    // 4. กดไม่ได้ / เงินไม่พอ / ยังไม่เปิดใช้
    error() {
      if (muted) return;
      init();
      if (!ctx) return;
      const t = ctx.currentTime;
      [195, 145].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        const start = t + i * 0.085;
        osc.frequency.setValueAtTime(freq, start);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(520, start);
        gain.gain.setValueAtTime(0.18, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.075);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(masterGain);
        osc.start(start);
        osc.stop(start + 0.085);
      });
    },

    // 5. เลื่อนเคอร์เซอร์ / เลือกยูนิต
    cursor() {
      if (muted) return;
      init();
      if (!ctx) return;
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(520, t);
      osc.frequency.exponentialRampToValueAtTime(780, t + 0.04);
      gain.gain.setValueAtTime(0.18, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(t);
      osc.stop(t + 0.055);
    },

    // 6. ยืนยัน / ตกลง
    confirm() {
      if (muted) return;
      init();
      if (!ctx) return;
      const t = ctx.currentTime;
      [587.33, 880].forEach((f, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        const start = t + i * 0.055;
        osc.frequency.setValueAtTime(f, start);
        gain.gain.setValueAtTime(0.1, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.12);
        osc.connect(gain);
        gain.connect(masterGain);
        osc.start(start);
        osc.stop(start + 0.13);
      });
    },

    // 7. ยกเลิก / ย้อนกลับ / ปิดหน้าต่าง
    cancel() {
      if (muted) return;
      init();
      if (!ctx) return;
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(320, t);
      osc.frequency.exponentialRampToValueAtTime(160, t + 0.09);
      gain.gain.setValueAtTime(0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(t);
      osc.stop(t + 0.11);
    },

    // 8. ใช้ไอเทม
    useItem() {
      if (muted) return;
      init();
      if (!ctx) return;
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(380, t);
      osc.frequency.exponentialRampToValueAtTime(920, t + 0.09);
      gain.gain.setValueAtTime(0.24, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(t);
      osc.stop(t + 0.11);

      const noise = ctx.createBufferSource();
      noise.buffer = createNoiseBuffer(0.04);
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1800, t);
      filter.Q.value = 3.0;
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.14, t);
      nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(masterGain);
      noise.start(t);
    },

    // 9. ฟื้นฟูพลังชีวิต / รักษา
    heal() {
      if (muted) return;
      init();
      if (!ctx) return;
      const t = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const shimmer = ctx.createOscillator();
        const gain = ctx.createGain();
        const start = t + i * 0.065;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);
        shimmer.type = 'triangle';
        shimmer.frequency.setValueAtTime(freq * 2, start);
        const sGain = ctx.createGain();
        sGain.gain.setValueAtTime(0.05, start);
        gain.gain.setValueAtTime(0.16, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.28);
        osc.connect(gain);
        shimmer.connect(sGain);
        sGain.connect(gain);
        gain.connect(masterGain);
        osc.start(start);
        shimmer.start(start);
        osc.stop(start + 0.3);
        shimmer.stop(start + 0.3);
      });
    },

    // 10. ตั้งท่าป้องกัน
    guard() {
      if (muted) return;
      init();
      if (!ctx) return;
      const t = ctx.currentTime;
      [420, 980].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = idx === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, t);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.94, t + 0.16);
        gain.gain.setValueAtTime(idx === 0 ? 0.22 : 0.11, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
        osc.connect(gain);
        gain.connect(masterGain);
        osc.start(t);
        osc.stop(t + 0.19);
      });
      const thump = ctx.createOscillator();
      const tGain = ctx.createGain();
      thump.type = 'sine';
      thump.frequency.setValueAtTime(140, t);
      thump.frequency.exponentialRampToValueAtTime(52, t + 0.09);
      tGain.gain.setValueAtTime(0.32, t);
      tGain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
      thump.connect(tGain);
      tGain.connect(masterGain);
      thump.start(t);
      thump.stop(t + 0.11);
    },

    // 11. รอ / ข้ามเทิร์นตัวละคร
    wait() {
      if (muted) return;
      init();
      if (!ctx) return;
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(440, t);
      osc.frequency.exponentialRampToValueAtTime(330, t + 0.17);
      gain.gain.setValueAtTime(0.18, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(t);
      osc.stop(t + 0.19);
    },

    // 12. เหรียญ / ซื้อของ / รางวัลทอง
    coin() {
      if (muted) return;
      init();
      if (!ctx) return;
      const t = ctx.currentTime;
      [987.77, 1318.51].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        const start = t + i * 0.065;
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.2, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.24);
        osc.connect(gain);
        gain.connect(masterGain);
        osc.start(start);
        osc.stop(start + 0.25);
      });
    },

    // 13. ก้าวเท้าเดิน
    step() {
      if (muted) return;
      init();
      if (!ctx) return;
      const t = ctx.currentTime;
      const noise = ctx.createBufferSource();
      noise.buffer = createNoiseBuffer(0.06);
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(420, t);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.28, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(masterGain);
      noise.start(t);
    },

    // 14. จบเทิร์น
    endTurn() {
      if (muted) return;
      init();
      if (!ctx) return;
      const t = ctx.currentTime;
      const tom = ctx.createOscillator();
      const tomGain = ctx.createGain();
      tom.type = 'triangle';
      tom.frequency.setValueAtTime(160, t);
      tom.frequency.exponentialRampToValueAtTime(75, t + 0.14);
      tomGain.gain.setValueAtTime(0.36, t);
      tomGain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      tom.connect(tomGain);
      tomGain.connect(masterGain);
      tom.start(t);
      tom.stop(t + 0.17);

      const chime = ctx.createOscillator();
      const cGain = ctx.createGain();
      chime.type = 'sine';
      const s = t + 0.11;
      chime.frequency.setValueAtTime(523.25, s);
      cGain.gain.setValueAtTime(0.2, s);
      cGain.gain.exponentialRampToValueAtTime(0.001, s + 0.18);
      chime.connect(cGain);
      cGain.connect(masterGain);
      chime.start(s);
      chime.stop(s + 0.19);
    },

    // 15. เริ่มเทิร์นฝ่ายเรา
    playerTurn() {
      if (muted) return;
      init();
      if (!ctx) return;
      const t = ctx.currentTime;
      [523.25, 659.25, 783.99].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        const start = t + i * 0.06;
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.18, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.3);
        osc.connect(gain);
        gain.connect(masterGain);
        osc.start(start);
        osc.stop(start + 0.32);
      });
    },

    // 16. เริ่มเทิร์นศัตรู
    enemyTurn() {
      if (muted) return;
      init();
      if (!ctx) return;
      const t = ctx.currentTime;
      [0, 0.16].forEach((offset) => {
        const drum = ctx.createOscillator();
        const dGain = ctx.createGain();
        const start = t + offset;
        drum.type = 'sine';
        drum.frequency.setValueAtTime(110, start);
        drum.frequency.exponentialRampToValueAtTime(42, start + 0.18);
        dGain.gain.setValueAtTime(0.38, start);
        dGain.gain.exponentialRampToValueAtTime(0.001, start + 0.2);
        drum.connect(dGain);
        dGain.connect(masterGain);
        drum.start(start);
        drum.stop(start + 0.22);
      });

      [165, 146].forEach((freq, i) => {
        const horn = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const hGain = ctx.createGain();
        const start = t + i * 0.16;
        horn.type = 'sawtooth';
        horn.frequency.setValueAtTime(freq, start);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(480, start);
        hGain.gain.setValueAtTime(0.12, start);
        hGain.gain.exponentialRampToValueAtTime(0.001, start + 0.22);
        horn.connect(filter);
        filter.connect(hGain);
        hGain.connect(masterGain);
        horn.start(start);
        horn.stop(start + 0.24);
      });
    },

    // 17. ชนะการรบ
    victory() {
      if (muted) return;
      init();
      if (!ctx) return;
      const t = ctx.currentTime;
      const melody = [523.25, 659.25, 783.99, 880, 1046.5];
      melody.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        const start = t + i * 0.08;
        const dur = i === melody.length - 1 ? 0.55 : 0.22;
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.19, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
        osc.connect(gain);
        gain.connect(masterGain);
        osc.start(start);
        osc.stop(start + dur + 0.02);
      });
      [523.25, 783.99].forEach((freq) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        const start = t + 0.32;
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.11, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.55);
        osc.connect(gain);
        gain.connect(masterGain);
        osc.start(start);
        osc.stop(start + 0.57);
      });
    },

    // 18. แพ้การรบ
    defeat() {
      if (muted) return;
      init();
      if (!ctx) return;
      const t = ctx.currentTime;
      const notes = [392, 349.23, 311.13, 261.63];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        const start = t + i * 0.14;
        const dur = i === notes.length - 1 ? 0.5 : 0.22;
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.2, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
        osc.connect(gain);
        gain.connect(masterGain);
        osc.start(start);
        osc.stop(start + dur + 0.02);
      });
    },

    // 19. ทะลวงขั้นพลัง / เลเวลอัป
    breakthrough() {
      if (muted) return;
      init();
      if (!ctx) return;
      const t = ctx.currentTime;
      const notes = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        const start = t + i * 0.07;
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.2, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.25);
        osc.connect(gain);
        gain.connect(masterGain);
        osc.start(start);
        osc.stop(start + 0.26);
      });
    },

    // 20. กวัดแกว่งพลอง / ไม้กระบอง
    staffSwing() {
      if (muted) return;
      init();
      if (!ctx) return;
      const t = ctx.currentTime;
      const noise = ctx.createBufferSource();
      noise.buffer = createNoiseBuffer(0.2);
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1100, t);
      filter.frequency.exponentialRampToValueAtTime(220, t + 0.19);
      filter.Q.value = 1.2;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.42, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(masterGain);
      noise.start(t);
    },

    // 21. โจมตีพลาด (Miss)
    miss() {
      if (muted) return;
      init();
      if (!ctx) return;
      const t = ctx.currentTime;
      const noise = ctx.createBufferSource();
      noise.buffer = createNoiseBuffer(0.13);
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1800, t);
      filter.frequency.exponentialRampToValueAtTime(700, t + 0.12);
      filter.Q.value = 2.0;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.2, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(masterGain);
      noise.start(t);
    },

    // 22. คริติคอล (Critical Hit) — ต่อเติมให้ครบจากจุดที่ข้อความถูกตัด
    critHit() {
      if (muted) return;
      init();
      if (!ctx) return;
      const t = ctx.currentTime;
      // Heavy bass slam
      const slam = ctx.createOscillator();
      const sGain = ctx.createGain();
      slam.type = 'triangle';
      slam.frequency.setValueAtTime(150, t);
      slam.frequency.exponentialRampToValueAtTime(34, t + 0.26);
      sGain.gain.setValueAtTime(0.48, t);
      sGain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      slam.connect(sGain);
      sGain.connect(masterGain);
      slam.start(t);
      slam.stop(t + 0.3);

      // Sharp crack noise burst
      const noise = ctx.createBufferSource();
      noise.buffer = createNoiseBuffer(0.14);
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(2200, t);
      filter.frequency.exponentialRampToValueAtTime(520, t + 0.13);
      filter.Q.value = 1.6;
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.32, t);
      nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(masterGain);
      noise.start(t);

      // Metallic critical ring
      const ring = ctx.createOscillator();
      const rGain = ctx.createGain();
      ring.type = 'square';
      ring.frequency.setValueAtTime(1174.66, t);
      ring.frequency.exponentialRampToValueAtTime(1760, t + 0.06);
      rGain.gain.setValueAtTime(0.11, t);
      rGain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      ring.connect(rGain);
      rGain.connect(masterGain);
      ring.start(t);
      ring.stop(t + 0.24);
    },

    // 23. ฟันกระบี่ (นำกลับจาก sfx.js ชุดเดิม ปรับเข้า masterGain)
    swordSlash() {
      if (muted) return;
      init();
      if (!ctx) return;
      const t = ctx.currentTime;
      const noise = ctx.createBufferSource();
      noise.buffer = createNoiseBuffer(0.18);
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(2400, t);
      filter.frequency.exponentialRampToValueAtTime(400, t + 0.16);
      filter.Q.value = 1.5;
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.28, t);
      nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(masterGain);
      noise.start(t);

      const osc = ctx.createOscillator();
      const oGain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1600, t);
      osc.frequency.exponentialRampToValueAtTime(600, t + 0.08);
      oGain.gain.setValueAtTime(0.08, t);
      oGain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
      osc.connect(oGain);
      oGain.connect(masterGain);
      osc.start(t);
      osc.stop(t + 0.09);
    },

    // 24. หมัด / ไม้กระบองกระแทก (นำกลับจาก sfx.js ชุดเดิม ปรับเข้า masterGain)
    hitImpact() {
      if (muted) return;
      init();
      if (!ctx) return;
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(180, t);
      osc.frequency.exponentialRampToValueAtTime(45, t + 0.14);
      gain.gain.setValueAtTime(0.4, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(t);
      osc.stop(t + 0.15);

      const noise = ctx.createBufferSource();
      noise.buffer = createNoiseBuffer(0.09);
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(900, t);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.25, t);
      nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(masterGain);
      noise.start(t);
    },

    // 25. ปลดปล่อยลมปราณ / ใช้วิชา (นำกลับจาก sfx.js ชุดเดิม ปรับเข้า masterGain)
    qiCast() {
      if (muted) return;
      init();
      if (!ctx) return;
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(220, t);
      osc.frequency.exponentialRampToValueAtTime(880, t + 0.3);
      gain.gain.setValueAtTime(0.01, t);
      gain.gain.linearRampToValueAtTime(0.2, t + 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(t);
      osc.stop(t + 0.35);
    }
  };
})();

// ปลดล็อก AudioContext ครั้งแรกเมื่อผู้เล่นแตะหน้าจอ (รองรับมือถือ iOS / Android)
document.addEventListener('pointerdown', () => SFX.init(), { once: true, capture: true });

// ดักปุ่ม #menuBtn ทั้ง 2 ตำแหน่ง (hotspot ประตู และปุ่มข้อความ) ให้เล่นเสียงยกเลิกครั้งเดียว
document.addEventListener('click', (e) => {
  const btn = e.target.closest('#menuBtn');
  if (btn && !btn.disabled) SFX.cancel();
}, true);
