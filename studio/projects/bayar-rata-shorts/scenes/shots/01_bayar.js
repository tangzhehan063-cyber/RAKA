// 01_bayar.js — "Bayar Rata": formula DIALOG + NARATOR (brand/formula-dialog.md). Opening overhead meja (beda dari #22 layar HP, #23 insert tangan).
// Narator = kotak narasi komik; waktu beku = desaturasi kecuali Raka. Mulut tokoh bergerak hanya saat dia bicara (config.dialog).
import { E, registerShot, wordTime, ease, prog, lerp, clamp, alpha, shade, rr, seg, circle, poly, FONTS, shake, rng, talkAmount } from '/engine/core.js';
import { drawFigure, POSES, breathe, bigFace } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
const INK = '#14121a';
const PALS = {
  komik: { a: '#ffd400', b: '#4cc9f0', c: '#ff7ab6', d: '#7cf29c', hot: '#ff4d2e', blue: '#2f6bff', night: '#3b2f8f', paper: '#fffbe8' },
  komikMalam: { a: '#2b1b6b', b: '#6a3df0', c: '#ff3d9a', d: '#b6ff3d', hot: '#ffd400', blue: '#46d2ff', night: '#120a3a', paper: '#fff3d6' },
  komikJingga: { a: '#ff8a5b', b: '#2ec4b6', c: '#ffd166', d: '#b8f26b', hot: '#e63946', blue: '#1d4ed8', night: '#1b3a4b', paper: '#fff6e5' },
  komikMint: { a: '#b8f2d8', b: '#ffd6a5', c: '#ff9eb5', d: '#fff27a', hot: '#ff5a36', blue: '#2563eb', night: '#2b3a67', paper: '#fffdf5' },
};
const P = () => PALS[E.styleId] || PALS.komik;
// rel: waktu (lokal shot) dari kata ke-n setelah awal shot; fb = cadangan bila kata tak ada
const rel = (w, info, fb) => (wordTime(w, info.shot.start - 0.1) ?? info.shot.start + fb) - info.shot.start;
const pop = (t, at, d = 0.28) => ease.outBack(prog(t, at, at + d));
const slamK = (t, at) => { const k = prog(t, at, at + 0.2); return k <= 0 ? 0 : k < 1 ? lerp(2.4, 1, ease.outBack(k)) : 1; };
const shk = (t, at, dur = 0.3, amp = 22) => (t > at && t < at + dur ? shake(t, amp, 40) : [0, 0]);
const bg = (g, col, ht = null, a = 0.3, step = 36) => {
  g.fillStyle = col; g.fillRect(0, 0, E.W, E.H);
  if (ht) { g.save(); g.fillStyle = alpha(ht, a); for (let y = 0; y < E.H; y += step) for (let x = ((y / step) % 2) * step / 2; x < E.W; x += step) { g.beginPath(); g.arc(x, y, 3 + 4 * (y / E.H), 0, 6.3); g.fill(); } g.restore(); }
};
const sticker = (g, str, x, y, size, col, rot = 0, k = 1) => {
  if (k <= 0) return; g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k);
  g.font = `900 ${size}px "${FONTS.ui}"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.lineWidth = size * 0.17; g.strokeStyle = INK; g.strokeText(str, 9, 11); g.fillStyle = INK; g.fillText(str, 9, 11);
  g.strokeText(str, 0, 0); g.fillStyle = col; g.fillText(str, 0, 0); g.restore();
};
const label = (g, str, x, y, size, fill, tcol, rot = 0, k = 1) => {
  if (k <= 0) return; g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k);
  g.font = `900 ${size}px "${FONTS.ui}"`; const w = g.measureText(str).width + size * 0.9, h = size * 1.5;
  rr(g, -w / 2 + 8, -h / 2 + 9, w, h, size * 0.3); g.fillStyle = INK; g.fill();
  rr(g, -w / 2, -h / 2, w, h, size * 0.3); g.fillStyle = fill; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = tcol; g.fillText(str, 0, 3); g.restore();
};
const think = (g, x, y, w, h, k, tail = -1) => { if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); const tx = tail * w * 0.3;
  circle(g, tx * 1.15 + 5, h * 0.78 + 6, 11, INK); circle(g, tx + 5, h * 0.56 + 6, 17, INK); g.beginPath(); g.ellipse(6, 8, w / 2, h / 2, 0, 0, 6.3); g.fillStyle = INK; g.fill();
  g.beginPath(); g.ellipse(0, 0, w / 2, h / 2, 0, 0, 6.3); g.fillStyle = '#fffbe8'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  circle(g, tx * 1.15, h * 0.78, 8, '#fffbe8'); circle(g, tx, h * 0.56, 13, '#fffbe8'); g.restore(); };
const bub2 = (g, x, y, w, lines, side, fill, tcol, k, size = 40) => { if (k <= 0) return; const lh = size * 1.25, h = lines.length * lh + 44;
  g.save(); g.translate(x, y); g.scale(k, k); rr(g, -w / 2 + 6, -h / 2 + 8, w, h, 30); g.fillStyle = INK; g.fill(); rr(g, -w / 2, -h / 2, w, h, 30); g.fillStyle = fill; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  poly(g, side === 'l' ? [[-w / 2 + 40, h / 2 - 4], [-w / 2 + 12, h / 2 + 34], [-w / 2 + 80, h / 2 - 4]] : [[w / 2 - 40, h / 2 - 4], [w / 2 - 12, h / 2 + 34], [w / 2 - 80, h / 2 - 4]], fill); g.stroke();
  g.font = `900 ${size}px "${FONTS.ui}"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = tcol; lines.forEach((l, i) => g.fillText(l, 0, -h / 2 + 22 + lh * (i + 0.5) + 2)); g.restore(); };
const sweat = (g, x, y, k) => { if (k <= 0) return; g.save(); g.translate(x, y + 30 * (1 - k)); g.scale(k, k); poly(g, [[0, -34], [-16, 4], [16, 4]], '#7fd4ff'); circle(g, 0, 8, 16, '#7fd4ff'); g.lineWidth = 5; g.strokeStyle = INK; g.beginPath(); g.arc(0, 8, 16, 0, 6.3); g.stroke(); g.restore(); };
const hand = (g, x, y, k = 1, rot = 0, sleeve = null) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k);
  if (sleeve) { rr(g, -30 + 6, 30 + 8, 60, 400, 24); g.fillStyle = INK; g.fill(); rr(g, -30, 30, 60, 400, 24); g.fillStyle = sleeve; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); }
  rr(g, -26 + 6, -60 + 8, 52, 110, 26); g.fillStyle = INK; g.fill(); rr(g, -26, -60, 52, 110, 26); g.fillStyle = '#f2c9a0'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.restore(); };
const fig = (g, o) => drawFigure(g, { facing: 1, rim: null, shadow: false, ...o });
const text = (g, str, x, y, size, col, align = 'center', w = 900) => { g.font = `${w} ${size}px "${FONTS.ui}"`; g.textAlign = align; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(str, x, y); };

// ---------- dialog: siapa yang sedang bicara (config.dialog dari tools/dialog_timeline.py) ----------
const speaking = (who, gt) => (E.cfg.dialog || []).some(([a, b, s]) => s === who && gt >= a - 0.05 && gt <= b + 0.05);
const talkOf = (who, info, t) => { const gt = info.shot.start + t; return speaking(who, gt) ? (talkAmount(gt) || 0.4 + 0.4 * Math.abs(Math.sin(gt * 15))) : 0; };

// ---------- tokoh ----------
const RAKA = { top: 'hoodie', color: '#d64a33', head: 'none' };
const DINDA = { top: 'tshirt', color: '#14a3a0', head: 'ponytail', headColor: '#3a2620' };
const TEMAN = [
  { top: 'tshirt', color: '#3a6ea5', head: 'cap', headColor: '#f2c21a' },
  { top: 'jersey', color: '#7b4bd6', head: 'curly', headColor: '#2b1d14' },
  { top: 'tshirt', color: '#2f9e44', head: 'bun', headColor: '#2b1d14' },
  { top: 'hoodie', color: '#e8a33d', head: 'spiky', headColor: '#2b1d14' },
];
// posisi 6 kursi (layar lebar): x, outfit, siapa. Muat x<=870 (zona tombol kanan TikTok).
const SEAT = [[130, TEMAN[0], 'T1'], [270, TEMAN[1], 'T2'], [410, RAKA, 'RAKA'], [560, DINDA, 'DINDA'], [700, TEMAN[2], 'T3'], [840, TEMAN[3], 'T4']];
const TABLE_Y = 1040, FEET = 1300;   // meja menutup dari pinggul (FEET-100*s) sampai lantai

// ---------- set kafe ----------
const lampu = (g, c, x, y, on = 1) => { seg(g, [[x, 0], [x, y - 40]], 6, INK); poly(g, [[x - 70, y + 10], [x + 70, y + 10], [x + 36, y - 44], [x - 36, y - 44]], c.night); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  if (on) { g.save(); g.globalAlpha = 0.18 * on; poly(g, [[x - 70, y + 10], [x + 70, y + 10], [x + 240, y + 620], [x - 240, y + 620]], '#fff6c0'); g.restore(); } circle(g, x, y + 14, 16, '#fff6c0'); };
const papanMenu = (g, c, x, y, w, h) => { rr(g, x + 10, y + 12, w, h, 16); g.fillStyle = INK; g.fill(); rr(g, x, y, w, h, 16); g.fillStyle = '#23302a'; g.fill(); g.lineWidth = 9; g.strokeStyle = shade(c.a, -0.45); g.stroke();
  text(g, 'MENU', x + w / 2, y + 48, 46, c.a); const L = [['Nasi goreng', '25'], ['Iga bakar', '90'], ['Steak 300 g', '145'], ['Jus alpukat', '20']];
  L.forEach(([n, p], i) => { text(g, n, x + 26, y + 112 + i * 50, 29, '#f1f1e8', 'left', 800); text(g, p + 'rb', x + w - 22, y + 112 + i * 50, 29, c.d, 'right', 900); }); };
const kafe = (g, c, t, o = {}) => {
  g.fillStyle = shade(c.a, 0.55); g.fillRect(0, 0, E.W, E.H);
  g.fillStyle = alpha(shade(c.a, 0.15), 0.55); for (let y = 0; y < TABLE_Y; y += 70) g.fillRect(0, y, E.W, 30);   // panel dinding
  if (o.menu !== false) papanMenu(g, c, 520, 250, 360, 330);
  g.fillStyle = shade(c.c, 0.1); rr(g, 120, 300, 300, 200, 20); g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); text(g, 'KAFE', 270, 400, 64, INK);   // papan nama
  lampu(g, c, 250, 160, o.lamp ?? 1); lampu(g, c, 760, 160, o.lamp ?? 1);
  g.fillStyle = shade(c.b, -0.05); g.fillRect(0, FEET, E.W, E.H - FEET); g.fillStyle = INK; g.fillRect(0, FEET, E.W, 10);
};
const meja = (g, c, items = {}, tf = 0) => {   // meja panjang tampak depan + piring
  rr(g, 40 + 10, TABLE_Y + 12, 860, 60, 16); g.fillStyle = INK; g.fill(); rr(g, 40, TABLE_Y, 860, 60, 16); g.fillStyle = '#b5713a'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
  const ph = FEET - 10 - TABLE_Y - 60; g.fillStyle = '#8a5428'; g.fillRect(48, TABLE_Y + 60, 844, ph); g.fillStyle = INK; g.fillRect(40, TABLE_Y + 60, 8, ph); g.fillRect(892, TABLE_Y + 60, 8, ph);
  g.fillStyle = alpha(INK, 0.25); g.fillRect(48, TABLE_Y + 60, 844, 18);
  SEAT.forEach(([x, , who]) => { const it = items[who]; g.beginPath(); g.ellipse(x, TABLE_Y + 6, 58, 14, 0, 0, 6.3); g.fillStyle = '#fffbe8'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); if (it) makanan(g, it, x, TABLE_Y - 8, 0.62, tf); });
};
// makanan di piring / stiker besar
const steak = (g, x, y, s = 1) => { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.ellipse(6, 8, 120, 70, -0.1, 0, 6.3); g.fillStyle = INK; g.fill(); g.beginPath(); g.ellipse(0, 0, 120, 70, -0.1, 0, 6.3); g.fillStyle = '#8b3a1e'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  g.strokeStyle = '#5a2210'; g.lineWidth = 9; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(-70 + i * 30, -40); g.lineTo(-20 + i * 30, 44); g.stroke(); } g.beginPath(); g.ellipse(-50, -18, 22, 12, 0, 0, 6.3); g.fillStyle = '#f2e6c8'; g.fill(); g.restore(); };
const iga = (g, x, y, s = 1) => { g.save(); g.translate(x, y); g.scale(s, s); for (let i = 0; i < 3; i++) { const yy = -36 + i * 36; rr(g, -110 + 6, yy - 16 + 8, 220, 32, 16); g.fillStyle = INK; g.fill(); rr(g, -110, yy - 16, 220, 32, 16); g.fillStyle = '#a0461f'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); circle(g, 116, yy, 14, '#f2e6c8'); g.lineWidth = 5; g.beginPath(); g.arc(116, yy, 14, 0, 6.3); g.stroke(); } g.restore(); };
const nasgor = (g, x, y, s = 1) => { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.ellipse(6, 10, 110, 58, 0, Math.PI, 0); g.fillStyle = INK; g.fill(); g.beginPath(); g.ellipse(0, 0, 110, 58, 0, Math.PI, 0); g.fillStyle = '#e5a64a'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); const r = rng(5); for (let i = 0; i < 14; i++) circle(g, -80 + r() * 160, -40 + r() * 36, 6, i % 3 ? '#c2410c' : '#65a30d'); g.beginPath(); g.ellipse(20, -46, 34, 20, 0, 0, 6.3); g.fillStyle = '#fff'; g.fill(); g.stroke(); circle(g, 20, -46, 11, '#fbbf24'); g.restore(); };
const jus = (g, x, y, s = 1) => { g.save(); g.translate(x, y); g.scale(s, s); poly(g, [[-48 + 6, -120 + 8], [48 + 6, -120 + 8], [36 + 6, 40 + 8], [-36 + 6, 40 + 8]], INK); poly(g, [[-48, -120], [48, -120], [36, 40], [-36, 40]], '#9ccc65'); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); seg(g, [[10, -120], [40, -190]], 12, INK); seg(g, [[10, -120], [40, -190]], 6, '#ff7ab6'); g.restore(); };
const makanan = (g, it, x, y, s, tf) => { ({ steak, iga, nasgor, jus }[it] || nasgor)(g, x, y, s * 0.55); if (tf != null && it !== 'jus') uap(g, x, y - 22, s * 0.6, tf); };
const uap = (g, x, y, s, t) => { g.save(); g.strokeStyle = alpha('#ffffff', 0.7); g.lineWidth = 4; g.lineCap = 'round'; for (let i = -1; i <= 1; i++) { g.beginPath(); for (let k = 0; k <= 5; k++) { const yy = y - k * 9 * s - ((t * 40) % 30), xx = x + i * 22 * s + Math.sin(k * 0.7 + t * 3 + i) * 9 * s; k ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke(); } g.restore(); };

// orang di meja (berdiri di belakang meja; meja menutup kaki). fr = waktu beku (orang lain diam), skip = siapa yang digambar terpisah
const orang = (g, c, t, info, o = {}) => SEAT.forEach(([x, outfit, who], i) => {
  if (o.skip?.includes(who)) return; const tt = o.fr != null ? o.fr : t; const st = o.state?.[who] || {};
  const facing = st.facing ?? (x < 480 ? 1 : -1);
  fig(g, { x: st.x ?? x, y: FEET, s: 2.5, facing, outfit, pose: breathe(POSES[st.pose || 'relaxed'], tt + i, 0.5, 2), expr: st.expr || 'neutral', talk: o.fr != null ? 0 : talkOf(who, info, t), blink: o.fr != null ? 0 : undefined });
});
const menuDi = (g, c, x, y, rot, k = 1, txt = 'MENU') => { if (k <= 0) return; g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k); rr(g, -60 + 6, -80 + 8, 120, 160, 10); g.fillStyle = INK; g.fill(); rr(g, -60, -80, 120, 160, 10); g.fillStyle = c.hot; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); text(g, txt, 0, -40, 24, '#fffbe8'); for (let i = 0; i < 4; i++) { g.fillStyle = alpha('#fffbe8', 0.8); g.fillRect(-40, -12 + i * 20, 80, 8); } g.restore(); };

// ---------- waktu beku + kotak narasi ----------
// freeze(k): seluruh kanvas jadi abu kebiruan; lalu fnColor() menggambar yang tetap berwarna (Raka)
const freeze = (g, k, fnColor) => { if (k > 0) { g.save(); g.globalAlpha = k; g.globalCompositeOperation = 'saturation'; g.fillStyle = '#808080'; g.fillRect(0, 0, E.W, E.H); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#c3cff5'; g.fillRect(0, 0, E.W, E.H); g.restore(); } if (fnColor) fnColor(); };
const kotakNarasi = (g, str, k = 1, y = 210, size = 64) => { if (k <= 0) return; const yy = lerp(-140, y, ease.outBack(clamp(k)));
  g.save(); g.font = `900 ${size}px "${FONTS.ui}"`; const w = Math.min(860, g.measureText(str).width + 110), h = size * 1.7, x = 540 - w / 2 + 20;
  g.fillStyle = INK; g.fillRect(x + 10, yy - h / 2 + 12, w, h); g.fillStyle = '#ffe14d'; g.fillRect(x, yy - h / 2, w, h); g.lineWidth = 8; g.strokeStyle = INK; g.strokeRect(x, yy - h / 2, w, h);
  g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(str, x + w / 2, yy + 4); g.restore(); };
const rakaOnly = (g, info, t, st, clipY = TABLE_Y) => { g.save(); g.beginPath(); g.rect(0, 0, E.W, clipY); g.clip(); fig(g, { x: st.x ?? 410, y: FEET, s: st.s ?? 2.5, facing: st.facing ?? 1, outfit: RAKA, pose: st.pose, expr: st.expr, talk: talkOf('RAKA', info, t), look: st.look }); g.restore(); };
const ITEMS0 = { T1: 'nasgor', T2: 'jus', RAKA: null, DINDA: null, T3: 'nasgor', T4: 'jus' };
const ITEMS1 = { T1: 'iga', T2: 'steak', RAKA: 'iga', DINDA: 'steak', T3: 'steak', T4: 'iga' };
const TF = 0.7;   // fase uap saat beku

// ===================== SHOTS =====================
// s01: OVERHEAD meja dari atas, 6 tangan memegang menu; menu Dinda terangkat di "rata"
registerShot('s01', { draw(g, t, info) { const c = P(); bg(g, shade(c.b, -0.05), c.paper, 0.18); const tr = rel('rata', info, 0.5);
  rr(g, 170 + 14, 330 + 16, 740, 1000, 60); g.fillStyle = INK; g.fill(); rr(g, 170, 330, 740, 1000, 60); g.fillStyle = '#b5713a'; g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
  g.strokeStyle = alpha('#8a5428', 0.7); g.lineWidth = 6; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(220, 400 + i * 160); g.bezierCurveTo(400, 380 + i * 160, 700, 440 + i * 160, 860, 410 + i * 160); g.stroke(); }
  const spots = [[320, 470, -1, 0.2], [320, 830, -1, 0], [320, 1190, -1, -0.2], [760, 470, 1, -0.2], [760, 830, 1, 0], [760, 1190, 1, 0.2]];
  const sleeves = [TEMAN[0].color, RAKA.color, TEMAN[1].color, TEMAN[2].color, DINDA.color, TEMAN[3].color];
  spots.forEach(([x, y, side, rot], i) => { circle(g, x + 6, y + 8, 92, INK); circle(g, x, y, 92, '#fffbe8'); g.lineWidth = 6; g.strokeStyle = INK; g.beginPath(); g.arc(x, y, 92, 0, 6.3); g.stroke(); g.beginPath(); g.arc(x, y, 64, 0, 6.3); g.strokeStyle = alpha(INK, 0.2); g.stroke(); });
  spots.forEach(([x, y, side, rot], i) => { const isD = i === 4, up = isD ? ease.outBack(prog(t, tr - 0.15, tr + 0.25)) : 0, wob = Math.sin(t * 3 + i) * 0.04;
    const mx = x + side * (lerp(170, 60, up)), my = y - up * 90, k = 1 + up * 0.45;
    hand(g, x + side * 330, y + 10, 1.1, side * 1.57, sleeves[i]); menuDi(g, c, mx, my, rot + wob + side * up * 0.2, k * 1.15, isD ? 'RATA!' : 'MENU'); });
  if (t > tr) sticker(g, 'BAGI RATA!', 540, 230, 96, c.a, -0.05, slamK(t, tr)); } });

// s02: Raka pilih nasi goreng (yang hemat)
registerShot('s02', { draw(g, t, info) { const c = P(); kafe(g, c, t); const tn = rel('nasi', info, 0.8);
  orang(g, c, t, info, { state: { RAKA: { pose: 'talk', expr: 'smile', facing: 1 }, DINDA: { facing: -1, expr: 'happy' } } }); meja(g, c, ITEMS0, t);
  if (t > tn - 0.1) { g.save(); g.translate(410, 680); const k = pop(t, tn - 0.1, 0.25); g.scale(k, k); nasgor(g, 0, 0, 0.9); g.restore(); label(g, 'NASI GORENG 25rb', 330, 560, 40, c.d, INK, -0.04, pop(t, tn, 0.22)); } } });

// s03: Dinda pesan steak 300 g ke pelayan (tangan + nota dari kanan atas)
registerShot('s03', { draw(g, t, info) { const c = P(); kafe(g, c, t); const ts = rel('steak', info, 0.9);
  orang(g, c, t, info, { state: { RAKA: { expr: 'neutral' }, DINDA: { pose: 'pointUp', facing: 1, expr: 'joy' } } }); meja(g, c, ITEMS0, t);
  const hk = ease.out(prog(t, 0, 0.4)); g.save(); g.translate(lerp(1180, 880, hk), 640); rr(g, -70 + 6, -90 + 8, 140, 180, 8); g.fillStyle = INK; g.fill(); rr(g, -70, -90, 140, 180, 8); g.fillStyle = '#fffbe8'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); for (let i = 0; i < 4; i++) { g.fillStyle = alpha(INK, 0.3); g.fillRect(-50, -60 + i * 30, 100, 6); } g.restore(); hand(g, lerp(1240, 960, hk), 720, 1, -0.4, '#2a2733');
  if (t > ts - 0.1) { const k = slamK(t, ts - 0.1), [sx, sy] = shk(t, ts, 0.3, 14); g.save(); g.translate(440 + sx, 600 + sy); g.scale(k, k); steak(g, 0, 0, 1.6); g.restore(); label(g, 'STEAK 300 G · 145rb', 440, 430, 46, c.hot, '#fffbe8', -0.03, pop(t, ts + 0.15, 0.22)); } } });

// s04: bigFace Raka "Steak?"
registerShot('s04', { draw(g, t, info) { const c = P(); bg(g, c.a, c.paper, 0.25); const z = 1 + 0.15 * ease.out(prog(t, 0, 0.3)); g.save(); g.translate(540, 760); g.scale(z, z); g.translate(-540, -760);
  bigFace(g, 540, 760, 240, { outfit: RAKA, expr: 'shocked', look: [0.4, 0], talk: talkOf('RAKA', info, t) }); g.restore(); sticker(g, 'STEAK?', 540, 1120, 120, c.paper, -0.04, slamK(t, 0.05)); } });

// s05: Raka mencoret nasi goreng, ganti iga bakar + jus alpukat; teman di latar ikut membalik menu
registerShot('s05', { draw(g, t, info) { const c = P(); kafe(g, c, t, { menu: false }); const ti = rel('iga', info, 1.6), tj = rel('jus', info, 2.6), tg = rel('ganti', info, 0.9);
  orang(g, c, t, info, { state: { RAKA: { pose: 'holdFront', expr: 'smirk' }, DINDA: { expr: 'happy' }, T1: { pose: 'holdFront' }, T4: { pose: 'holdFront', facing: -1 } } }); meja(g, c, ITEMS0, t);
  menuDi(g, c, 175, 900, Math.sin(t * 5) * 0.3, 1, 'MENU'); menuDi(g, c, 805, 900, -Math.sin(t * 5 + 1) * 0.3, 1, 'MENU');
  // menu besar di depan Raka
  g.save(); g.translate(470, 560); rr(g, -260 + 10, -170 + 12, 520, 340, 18); g.fillStyle = INK; g.fill(); rr(g, -260, -170, 520, 340, 18); g.fillStyle = '#fffbe8'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
  text(g, 'Nasi goreng', -220, -100, 44, INK, 'left', 900); text(g, 'Iga bakar', -220, -20, 44, INK, 'left', 900); text(g, 'Jus alpukat', -220, 60, 44, INK, 'left', 900);
  const kc = prog(t, tg - 0.1, tg + 0.35); if (kc > 0) seg(g, [[-230, -98], [lerp(-230, 120, kc), -98 + Math.sin(kc * 9) * 6]], 12, c.hot);
  if (t > ti) { g.lineWidth = 9; g.strokeStyle = c.hot; g.beginPath(); g.ellipse(-120, -20, 140 * pop(t, ti - 0.05, 0.2), 44, 0, 0, 6.3); g.stroke(); }
  if (t > tj) { g.lineWidth = 9; g.strokeStyle = c.hot; g.beginPath(); g.ellipse(-110, 60, 150 * pop(t, tj - 0.05, 0.2), 44, 0, 0, 6.3); g.stroke(); } g.restore();
  if (t > ti - 0.1) { g.save(); g.translate(760, 300); const k = pop(t, ti - 0.1, 0.25); g.scale(k, k); iga(g, 0, 0, 0.8); g.restore(); }
  if (t > tj - 0.1) { g.save(); g.translate(540, 290); const k = pop(t, tj - 0.1, 0.25); g.scale(k, k); jus(g, 0, 40, 0.8); g.restore(); } } });

// s06: "Tahan." FREEZE: warna memudar kecuali Raka, kotak narasi turun
const kafeBeku = (g, c, t, info, items, st = {}) => { kafe(g, c, TF, { lamp: 1 }); orang(g, c, t, info, { fr: TF, skip: ['RAKA'], state: { DINDA: { pose: 'pointUp', facing: 1, expr: 'joy' }, ...st } }); meja(g, c, items, TF); };
registerShot('s06', { draw(g, t, info) { const c = P(); const k = ease.out(prog(t, 0, 0.35));
  kafeBeku(g, c, t, info, ITEMS1); fig(g, { x: 410, y: FEET, s: 2.5, facing: 1, outfit: RAKA, pose: POSES.holdFront, expr: 'smirk', talk: 0, blink: 0 }); meja(g, c, ITEMS1, TF);
  freeze(g, k, () => rakaOnly(g, info, t, { pose: POSES.holdFront, expr: t > 0.5 ? 'surprised' : 'smirk' }));
  kotakNarasi(g, 'TAHAN.', prog(t, 0.0, 0.3), 220, 84); } });

// s07: Raka sadar semua diam, melambai di depan wajah Dinda
registerShot('s07', { draw(g, t, info) { const c = P(); kafeBeku(g, c, t, info, ITEMS1); freeze(g, 1, () => {
  const wav = Math.sin(t * 9) * 0.5; rakaOnly(g, info, t, { x: 470, facing: 1, pose: { ...POSES.wave, hF: [POSES.wave.hF[0] + wav * 20, POSES.wave.hF[1]] }, expr: 'confused', look: [Math.sin(t * 2.4), 0] }); });
  kotakNarasi(g, 'TAHAN.', 1, 220, 84); } });

// s08: kamera menyapu wajah teman yang beku (pan)
registerShot('s08', { draw(g, t, info) { const c = P(); const px = lerp(-160, 160, ease.inOut(prog(t, 0.2, info.shot.end - info.shot.start - 0.1)));
  g.save(); g.translate(540, 1290); g.scale(1.6, 1.6); g.translate(-540 - px, -1290); kafeBeku(g, c, t, info, ITEMS1); freeze(g, 1, () => rakaOnly(g, info, t, { pose: POSES.think, expr: 'thinking' })); g.restore();
  kotakNarasi(g, 'INTIP ISI KEPALA', 1, 220, 56); } });

// s09: 4 gelembung pikiran serentak "toh dibagi 6" (angle: semua mikir sama)
const gelembung4 = (g, c, k) => { [[130, 'T1'], [270, 'T2'], [560, 'DINDA'], [700, 'T3']].forEach(([x], i) => { const kk = k(i); if (kk <= 0) return; think(g, x + (i < 2 ? 40 : -10), 640 - (i % 2) * 110, 250, 130, kk, i < 2 ? -1 : 1); g.save(); g.translate(x + (i < 2 ? 40 : -10), 640 - (i % 2) * 110); g.scale(kk, kk); text(g, 'toh dibagi 6', 0, 4, 38, INK); g.restore(); }); };
registerShot('s09', { draw(g, t, info) { const c = P(); const td = rel('dibagi', info, 1.1);
  kafeBeku(g, c, t, info, ITEMS1); freeze(g, 1, () => rakaOnly(g, info, t, { pose: POSES.stand, expr: t > td ? 'shocked' : 'surprised' }));
  gelembung4(g, c, (i) => pop(t, td - 0.1 + i * 0.07, 0.25)); kotakNarasi(g, 'SEMUA MIKIR SAMA', pop(t, td + 0.5, 0.3), 220, 56); } });

// s10: "Kamu juga." gelembung ke-5 di Raka; iga 90rb dipotong 6, lima irisan terbang ke teman
registerShot('s10', { draw(g, t, info) { const c = P(); const tk = rel('kamu', info, 0.1), ti = rel('iga', info, 0.9), ts = rel('sisanya', info, 3.2);
  if (t < ti - 0.1) { kafeBeku(g, c, t, info, ITEMS1); freeze(g, 1, () => rakaOnly(g, info, t, { pose: POSES.stand, expr: 'nervous' })); gelembung4(g, c, () => 1);
    think(g, 470, 520, 250, 130, pop(t, tk, 0.25), 1); if (t > tk + 0.15) text(g, 'toh dibagi 6', 470, 524, 38, INK); kotakNarasi(g, 'KAMU JUGA.', pop(t, tk, 0.3), 220, 64); return; }
  bg(g, c.paper, c.b, 0.22); kotakNarasi(g, 'CUMA BAYAR 1/6', 1, 210, 60);
  const cx = 540, cy = 720, R = 230; circle(g, cx + 10, cy + 12, R, INK); circle(g, cx, cy, R, '#fffbe8'); g.lineWidth = 8; g.strokeStyle = INK; g.beginPath(); g.arc(cx, cy, R, 0, 6.3); g.stroke();
  const cut = ease.out(prog(t, ti + 0.2, ti + 0.8)); if (cut < 0.5) label(g, 'IGA BAKAR 90rb', cx, cy - R - 40, 46, c.hot, '#fffbe8', -0.02, pop(t, ti - 0.05, 0.22)); else label(g, '90rb ÷ 6 = 15rb', cx, cy - R - 40, 50, c.d, INK, 0.02, 1);
  const dests = [[130, 1260], [270, 1260], [700, 1260], [840, 1260], [540, 1300]];
  for (let i = 0; i < 6; i++) { const a0 = -Math.PI / 2 + i * Math.PI / 3; const sep = cut * 22; let x = cx + Math.cos(a0 + Math.PI / 6) * sep, y = cy + Math.sin(a0 + Math.PI / 6) * sep;
    const fly = i > 0 ? ease.inOut(prog(t, ts - 0.6 + i * 0.12, ts + 0.2 + i * 0.12)) : 0; let sc = 1;
    if (i > 0) { const [dx, dy] = dests[i - 1]; x = lerp(x, dx, fly); y = lerp(y, dy - 200, fly) - Math.sin(fly * Math.PI) * 160; sc = lerp(1, 0.45, fly); }
    g.save(); g.translate(x, y); g.scale(sc, sc); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R - 30, a0, a0 + Math.PI / 3); g.closePath(); g.fillStyle = i === 0 ? '#c2410c' : '#a0461f'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); g.restore(); }
  [130, 270, 700, 840].forEach((x, i) => fig(g, { x, y: 1250, s: 1.1, facing: x < 540 ? 1 : -1, outfit: TEMAN[i], pose: POSES.stand, expr: 'happy', talk: 0 }));
  if (t > ts + 0.2) label(g, 'SISANYA DITANGGUNG MEREKA', 540, 1010, 42, c.c, INK, -0.02, pop(t, ts + 0.2, 0.22)); } });

// s11: Raka protes, menengadah ke kotak narasi
registerShot('s11', { draw(g, t, info) { const c = P(); g.save(); g.translate(540, 1290); g.scale(1.25, 1.25); g.translate(-540, -1290); kafeBeku(g, c, t, info, ITEMS1);
  freeze(g, 1, () => rakaOnly(g, info, t, { pose: POSES.shrug, expr: 'angry', look: [0.2, -1] })); g.restore();
  kotakNarasi(g, '...', 1, 220, 64); sticker(g, 'ADIL!', 300, 520, 90, c.d, -0.06, slamK(t, rel('adil', info, 0.6) - 0.05)); } });

// s12: kartu riset: Economic Journal 2004 (bingkai kuning = suara narator)
const panelNarator = (g, c, col) => { bg(g, col, c.paper, 0.15); g.lineWidth = 26; g.strokeStyle = '#ffe14d'; g.strokeRect(40, 150, 1000, 1110); g.lineWidth = 8; g.strokeStyle = INK; g.strokeRect(27, 137, 1026, 1136); };
registerShot('s12', { draw(g, t, info) { const c = P(); panelNarator(g, c, c.night); const k = ease.outBack(prog(t, 0.1, 0.55));
  g.save(); g.translate(540, lerp(-400, 640, k)); g.rotate(-0.04); rr(g, -280 + 12, -330 + 14, 560, 660, 16); g.fillStyle = INK; g.fill(); rr(g, -280, -330, 560, 660, 16); g.fillStyle = '#fffbe8'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
  g.fillStyle = c.blue; g.fillRect(-280, -330, 560, 120); text(g, 'THE ECONOMIC', 0, -295, 40, '#fffbe8'); text(g, 'JOURNAL', 0, -245, 40, '#fffbe8');
  text(g, 'The Inefficiency of', 0, -130, 40, INK, 'center', 800); text(g, 'Splitting the Bill', 0, -80, 40, INK, 'center', 800); text(g, 'Gneezy, Haruvy & Yafe', 0, -10, 32, alpha(INK, 0.7), 'center', 700);
  for (let i = 0; i < 6; i++) { g.fillStyle = alpha(INK, 0.15); g.fillRect(-220, 60 + i * 40, 440 - (i % 3) * 60, 14); } g.restore();
  sticker(g, '2004', 540, 235, 110, '#ffe14d', -0.04, pop(t, rel('2004', info, 0.6) - 0.05, 0.25));
  label(g, 'RESTORAN SUNGGUHAN', 540, 1100, 50, c.d, INK, 0.02, pop(t, rel('ngajak', info, 1.4), 0.22)); } });

// s13: restoran riset (Israel): meja bulat, 6 kursi terisi satu per satu
registerShot('s13', { draw(g, t, info) { const c = P(); panelNarator(g, c, shade(c.blue, -0.25)); const te = rel('enam', info, 2.2);
  label(g, 'ISRAEL', 540, 260, 56, '#ffe14d', INK, -0.03, pop(t, rel('israel', info, 0.9) - 0.1, 0.22));
  const cx = 540, cy = 760;
  g.beginPath(); g.ellipse(cx + 10, cy + 12, 220, 150, 0, 0, 6.3); g.fillStyle = INK; g.fill(); g.beginPath(); g.ellipse(cx, cy, 220, 150, 0, 0, 6.3); g.fillStyle = '#fffbe8'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
  for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + i * Math.PI / 3, x = cx + Math.cos(a) * 300, y = cy + Math.sin(a) * 230; const k = pop(t, te - 0.4 + i * 0.13, 0.25);
    circle(g, x + 6, y + 8, 58, INK); circle(g, x, y, 58, shade(c.night, 0.25)); if (k > 0) { g.save(); g.translate(x, y); g.scale(k, k); circle(g, 0, -10, 34, '#fffbe8'); g.lineWidth = 6; g.strokeStyle = INK; g.beginPath(); g.arc(0, -10, 34, 0, 6.3); g.stroke(); rr(g, -40, 20, 80, 50, 24); g.fillStyle = [c.c, c.d, c.a, c.b, c.hot, '#fffbe8'][i]; g.fill(); g.stroke(); g.restore(); } }
  label(g, '6 ORANG / MEJA', 540, 1110, 56, c.d, INK, 0.02, pop(t, te + 0.35, 0.22)); } });

// s14: tiga meja: tumpukan piring SENDIRI < RATA < DITRAKTIR (urutan, tanpa angka)
registerShot('s14', { draw(g, t, info) { const c = P(); panelNarator(g, c, c.paper); const t1 = rel('sedikit', info, 1.6), t2 = rel('lebih', info, 3.0), t3 = rel('ditraktir', info, 4.6);
  const cols = [[220, 'BAYAR', 'SENDIRI', 3, t1, c.b], [540, 'BAGI', 'RATA', 5, t2, c.a], [860 - 20, 'DITRAK-', 'TIR', 9, t3, c.c]];
  cols.forEach(([x, a, b, n, at, col]) => { const shown = Math.floor(clamp((t - at + 0.15) / 0.09, 0, n)); label(g, a, x, 300, 44, col, INK, 0, pop(t, at - 0.3, 0.22)); label(g, b, x, 370, 44, col, INK, 0, pop(t, at - 0.3, 0.22));
    rr(g, x - 130 + 8, 1080 + 10, 260, 40, 12); g.fillStyle = INK; g.fill(); rr(g, x - 130, 1080, 260, 40, 12); g.fillStyle = '#b5713a'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
    for (let i = 0; i < shown; i++) { const y = 1060 - i * 62; g.beginPath(); g.ellipse(x + 5, y + 7, 100, 26, 0, 0, 6.3); g.fillStyle = INK; g.fill(); g.beginPath(); g.ellipse(x, y, 100, 26, 0, 0, 6.3); g.fillStyle = '#fffbe8'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.ellipse(x, y - 6, 60, 13, 0, 0, 6.3); g.fillStyle = i % 2 ? '#a0461f' : '#e5a64a'; g.fill(); } });
  if (t > t3 + 0.9) sticker(g, 'PALING BANYAK', 760, 450, 54, c.hot, 0.04, slamK(t, t3 + 0.9)); } });

// s15: kembali ke kafe beku; Raka melirik Dinda (steak di depannya), keringat
registerShot('s15', { draw(g, t, info) { const c = P(); g.save(); g.translate(485, 1290); g.scale(1.7, 1.7); g.translate(-485, -1290); kafeBeku(g, c, t, info, ITEMS1, { DINDA: { pose: 'pointUp', facing: 1, expr: 'joy' } });
  freeze(g, 1, () => rakaOnly(g, info, t, { pose: POSES.stand, facing: 1, expr: 'nervous', look: [1, 0] })); sweat(g, 350, 760, pop(t, 0.6, 0.3)); g.restore(); kotakNarasi(g, '...', 1, 220, 64); } });

// s16: 10 ikon orang, 8 angkat tangan "lebih suka bayar sendiri" (±80%, via sekunder; tidak diucapkan)
registerShot('s16', { draw(g, t, info) { const c = P(); panelNarator(g, c, c.paper); const ts = rel('suka', info, 2.4);
  label(g, 'LEBIH SUKA', 540, 390, 60, c.d, INK, -0.02, pop(t, ts - 0.4, 0.22)); label(g, 'BAYAR SENDIRI', 540, 490, 60, c.d, INK, 0.02, pop(t, ts - 0.3, 0.22));
  for (let i = 0; i < 10; i++) { const x = 150 + (i % 5) * 190, y = i < 5 ? 850 : 1190, up = i < 8 && t > ts + i * 0.08; fig(g, { x, y, s: 1.15, facing: 1, outfit: { top: 'tshirt', color: up ? c.blue : '#9aa0aa', head: 'none' }, pose: up ? POSES.pointUp : POSES.stand, expr: up ? 'happy' : 'neutral', talk: 0 }); }
  kotakNarasi(g, 'LUCUNYA...', 1, 215, 56); } });

// s17: Raka memegang kepala "Terus kenapa tetap ngikut?"
registerShot('s17', { draw(g, t, info) { const c = P(); bg(g, shade(c.a, 0.3), c.paper, 0.2); freeze(g, 1, () => {
  fig(g, { x: 540, y: 1250, s: 3.0, facing: 1, outfit: RAKA, pose: POSES.facepalm, expr: 'confused', talk: talkOf('RAKA', info, t), rot: Math.sin(t * 6) * 0.03 }); });
  sticker(g, '?!', 780, 520, 140, c.hot, 0.08, slamK(t, 0.3)); } });

// s18: tiap orang ngitung buat dirinya sendiri; struk kasir terus memanjang sampai lantai
registerShot('s18', { draw(g, t, info) { const c = P(); panelNarator(g, c, c.night); const tt = rel('tiap', info, 0.1), tu = rel('ujungnya', info, 2.4);
  for (let i = 0; i < 6; i++) { const x = 150 + i * 150, k = pop(t, tt + 0.2 + i * 0.1, 0.22); if (k <= 0) continue; g.save(); g.translate(x, 330); g.scale(k, k); rr(g, -60 + 5, -46 + 6, 120, 92, 14); g.fillStyle = INK; g.fill(); rr(g, -60, -46, 120, 92, 14); g.fillStyle = '#fffbe8'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); text(g, '+1/6', 0, 2, 34, INK); g.restore(); }
  const L = ease.in(prog(t, tu - 1.2, info.shot.end - info.shot.start)) * 700;   // struk keluar dari printer
  rr(g, 300 + 10, 470 + 12, 480, 150, 20); g.fillStyle = INK; g.fill(); rr(g, 300, 470, 480, 150, 20); g.fillStyle = '#2a2733'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); g.fillStyle = INK; g.fillRect(370, 600, 340, 18);
  g.save(); g.beginPath(); g.rect(0, 610, E.W, E.H); g.clip(); const sw = Math.sin(t * 4) * 8; g.fillStyle = '#fffbe8'; g.beginPath(); g.moveTo(390, 610); g.lineTo(690, 610); g.lineTo(690 + sw, 620 + L); g.lineTo(390 + sw, 620 + L); g.closePath(); g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
  for (let y = 660; y < 620 + L - 20; y += 44) { g.fillStyle = alpha(INK, 0.35); g.fillRect(410 + sw * (y - 610) / L, y, 180 + ((y * 7) % 60), 10); g.fillRect(620 + sw * (y - 610) / L, y, 46, 10); } g.restore();
  if (t > tu) sticker(g, 'TOTAL NAIK', 540, 1150, 90, c.hot, -0.04, slamK(t, tu)); kotakNarasi(g, 'SEMUA RUGI BARENG', pop(t, tu + 0.2, 0.3), 215, 54); } });

// s19: "Oke. Jalan lagi." warna kembali, kotak narasi naik dan hilang
registerShot('s19', { draw(g, t, info) { const c = P(); const tj = rel('jalan', info, 0.6), k = 1 - ease.inOut(prog(t, tj, tj + 0.6));
  kafe(g, c, t); orang(g, c, t, info, { fr: k > 0.5 ? TF : null, state: { RAKA: { pose: 'stand', expr: 'determined' }, DINDA: { pose: 'pointUp', facing: 1, expr: 'joy' } } }); meja(g, c, ITEMS1, k > 0.5 ? TF : t);
  if (k > 0) { g.save(); g.beginPath(); g.arc(410, 900, (1 - k) * 1500 + 1, 0, 6.3); g.rect(E.W, 0, -E.W, E.H); g.clip('evenodd'); freeze(g, 1, null); g.restore(); }
  kotakNarasi(g, 'JALAN LAGI.', 1 - prog(t, tj + 0.4, tj + 0.8), 220, 72); } });

// s20: Raka usul: cara bayar diundi, tapi habis pesan (toples undian)
registerShot('s20', { draw(g, t, info) { const c = P(); kafe(g, c, t); const tu = rel('diundi', info, 1.6);
  orang(g, c, t, info, { state: { RAKA: { pose: 'pointUp', expr: 'determined' }, DINDA: { facing: -1, expr: 'confused' }, T2: { expr: 'surprised' }, T3: { expr: 'surprised' } } }); meja(g, c, ITEMS1, t);
  const k = pop(t, tu - 0.1, 0.3); if (k > 0) { g.save(); g.translate(480, 650); g.scale(k, k); rr(g, -90 + 8, -110 + 10, 180, 220, 40); g.fillStyle = INK; g.fill(); rr(g, -90, -110, 180, 220, 40); g.fillStyle = alpha('#dff6ff', 0.95); g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); rr(g, -70, -140, 140, 40, 10); g.fillStyle = c.hot; g.fill(); g.stroke();
    const r = rng(9); for (let i = 0; i < 9; i++) { g.save(); g.translate(-50 + r() * 100, -40 + r() * 120); g.rotate(r() * 3); rr(g, -26, -9, 52, 18, 9); g.fillStyle = ['#fffbe8', c.a, c.c][i % 3]; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); g.restore(); } g.restore(); }
  label(g, 'DIUNDI SETELAH PESAN', 470, 470, 48, c.d, INK, -0.02, pop(t, rel('habis', info, 2.3) - 0.1, 0.22)); } });

// s21: Dinda menurunkan menu pelan: steak batal, nasi goreng aja (satu teman ikut)
registerShot('s21', { draw(g, t, info) { const c = P(); g.save(); g.translate(520, 1290); g.scale(1.45, 1.45); g.translate(-520, -1290); kafe(g, c, t);
  const tb = rel('batal', info, 0.9), tn = rel('nasi', info, 1.6); const items = { ...ITEMS1, DINDA: t > tn ? 'nasgor' : 'steak', T3: t > tn + 0.5 ? 'nasgor' : 'steak' };
  orang(g, c, t, info, { state: { RAKA: { pose: 'relaxed', expr: 'smirk' }, DINDA: { pose: t > tb ? 'relaxed' : 'think', facing: -1, expr: 'thinking' }, T3: { facing: -1, expr: 'thinking' } } }); meja(g, c, items, t); g.restore();
  g.save(); g.translate(620, 560); rr(g, -200 + 8, -70 + 10, 400, 140, 16); g.fillStyle = INK; g.fill(); rr(g, -200, -70, 400, 140, 16); g.fillStyle = '#fffbe8'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); text(g, 'STEAK 300 G', 0, -18, 50, INK);
  const kc = prog(t, tb - 0.1, tb + 0.3); if (kc > 0) seg(g, [[-180, -18], [lerp(-180, 180, kc), -18]], 12, c.hot); if (t > tn) text(g, 'nasi goreng', 0, 42, 44, c.hot, 'center', 900); g.restore(); } });

// s22: Raka ke kamera: tim bagi rata atau bayar sendiri? lalu tilt ke overhead (loop ke s01)
registerShot('s22', { draw(g, t, info) { const c = P(); const tr = rel('rata', info, 1.0), ts = rel('sendiri', info, 2.3), dur = info.shot.end - info.shot.start;
  g.fillStyle = c.a; g.fillRect(0, 0, 540, E.H); g.fillStyle = c.b; g.fillRect(540, 0, 540, E.H); seg(g, [[540, 0], [540, E.H]], 12, INK);
  label(g, 'BAGI RATA', 280, 330, 62, '#fffbe8', INK, -0.04, pop(t, tr - 0.1, 0.22)); label(g, 'BAYAR', 800, 300, 62, '#fffbe8', INK, 0.04, pop(t, ts - 0.2, 0.22)); label(g, 'SENDIRI', 800, 400, 62, '#fffbe8', INK, 0.04, pop(t, ts - 0.1, 0.22));
  sticker(g, 'vs', 540, 360, 90, c.hot, 0, pop(t, ts - 0.2, 0.2));
  bigFace(g, 540, 820, 230, { outfit: RAKA, expr: 'smirk', look: [0, 0], talk: talkOf('RAKA', info, t) });
  const k = ease.inOut(prog(t, dur - 0.55, dur)); if (k > 0) { g.save(); g.globalAlpha = k; g.fillStyle = shade(c.b, -0.05); g.fillRect(0, 0, E.W, E.H); rr(g, 170, 330 + (1 - k) * 300, 740, 1000, 60); g.fillStyle = '#b5713a'; g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke(); g.restore(); } } });
