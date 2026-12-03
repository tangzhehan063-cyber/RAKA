// 02_komik.js: "Kucing yang Sudah Pulang" sebagai KOMIK BERGERAK (webtoon): strip vertikal menggulir, panel muncul pada waktu VO, bubble, narasi, onomatope.
// Satu strip panjang digambar ulang tiap shot dari waktu global (gulir mulus). Motion: story/motion.md.
import { E, S, registerShot, wordTime, ease, prog, clamp, lerp, alpha, shade, mix, rr, seg, circle, ring, poly, text, FONTS, rng, shake } from '/engine/core.js';
import { drawFigure, POSES, breathe, posesAt, walkPose, bigFace } from '/engine/rig2d.js';
import { HERO, BURT, BAKSO, ANAK, HAJI, APOTEK } from '../cast.js';

const INK = '#14121a';
const PALS = {
  komik: { a: '#ffd400', b: '#4cc9f0', c: '#ff7ab6', d: '#7cf29c', hot: '#ff4d2e', blue: '#2f6bff', night: '#3b2f8f', paper: '#fffbe8' },
  komikMalam: { a: '#2b1b6b', b: '#6a3df0', c: '#ff3d9a', d: '#b6ff3d', hot: '#ffd400', blue: '#46d2ff', night: '#120a3a', paper: '#fff3d6' },
  komikJingga: { a: '#ff8a5b', b: '#2ec4b6', c: '#ffd166', d: '#b8f26b', hot: '#e63946', blue: '#1d4ed8', night: '#1b3a4b', paper: '#fff6e5' },
  komikMint: { a: '#b8f2d8', b: '#ffd6a5', c: '#ff9eb5', d: '#fff27a', hot: '#ff5a36', blue: '#2563eb', night: '#2b3a67', paper: '#fffdf5' },
};
const P = () => PALS[E.styleId] || PALS.komikMalam;
const pop = (t, at, d = 0.28) => ease.outBack(prog(t, at, at + d));
const fig = (g, o) => drawFigure(g, { facing: 1, rim: null, shadow: false, ...o });
const lite = (c) => { const m = c.match(/#(..)(..)(..)/); return m ? (parseInt(m[1], 16) * 299 + parseInt(m[2], 16) * 587 + parseInt(m[3], 16) * 114) / 1000 > 140 : true; };

// ---------- bahasa komik ----------
const dots = (g, w, h, col, a, step = 24, r0 = 3.2, ox = 0, oy = 0) => { g.save(); g.fillStyle = alpha(col, a); for (let y = oy; y < h + step; y += step) for (let x = ((Math.round(y / step) % 2) * step / 2) + ox; x < w + step; x += step) { g.beginPath(); g.arc(x, y, r0 * (0.7 + 0.5 * (y / h)), 0, 6.3); g.fill(); } g.restore(); };
const bub = (g, x, y, w, lines, tail, k, size = 40, thought = false) => { if (k <= 0) return; const lh = size * 1.25, h = lines.length * lh + 52; g.save(); g.translate(x, y); g.scale(k, k);
  const tx = tail === 'l' ? -w * 0.22 : tail === 'r' ? w * 0.22 : 0; if (!thought) { poly(g, [[tx - 26, h / 2 - 8], [tx + (tail === 'l' ? -30 : tail === 'r' ? 30 : 0), h / 2 + 56], [tx + 30, h / 2 - 8]], '#fffdf5'); }
  g.beginPath(); g.ellipse(0, 0, w / 2, h / 2, 0, 0, 6.3); g.fillStyle = '#fffdf5'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  if (!thought) { g.beginPath(); g.moveTo(tx - 26, h / 2 - 6); g.lineTo(tx + (tail === 'l' ? -30 : tail === 'r' ? 30 : 0), h / 2 + 56); g.lineTo(tx + 30, h / 2 - 6); g.stroke(); g.fillStyle = '#fffdf5'; g.fillRect(tx - 24, h / 2 - 12, 52, 12); }
  lines.forEach((l, i) => text(g, l, 0, -h / 2 + 26 + lh * (i + 0.5) + 4, { size, color: INK, font: FONTS.ui, weight: 900, align: 'center' })); g.restore(); };
const narr = (g, x, y, w, str, k, size = 30) => { if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); const h = size * 1.9; rr(g, 6, 7, w, h, 3); g.fillStyle = INK; g.fill(); rr(g, 0, 0, w, h, 3); g.fillStyle = '#ffe36a'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); text(g, str, w / 2, h / 2 + 3, { size, color: INK, font: FONTS.ui, weight: 900, align: 'center' }); g.restore(); };
const sfx = (g, str, x, y, size, col, rot, k) => { if (k <= 0) return; g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k); g.font = `900 ${size}px "${FONTS.ui}"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = size * 0.2; g.strokeStyle = INK; g.strokeText(str, 6, 7); g.fillStyle = INK; g.fillText(str, 6, 7); g.strokeText(str, 0, 0); g.fillStyle = col; g.fillText(str, 0, 0); g.restore(); };
const speed = (g, cx, cy, w, h, t, a = 0.55, n = 46) => { g.save(); const r = rng(5); g.strokeStyle = alpha(INK, a); for (let i = 0; i < n; i++) { const ang = r() * 6.28, d0 = 190 + r() * 120 + Math.sin(t * 20 + i) * 8, d1 = Math.max(w, h); g.lineWidth = 2 + r() * 5; g.beginPath(); g.moveTo(cx + Math.cos(ang) * d0, cy + Math.sin(ang) * d0); g.lineTo(cx + Math.cos(ang) * d1, cy + Math.sin(ang) * d1); g.stroke(); } g.restore(); };
const rainC = (g, w, h, tl, n = 44, a = 0.55) => { g.save(); g.strokeStyle = alpha('#dfe8ff', a); g.lineCap = 'round'; const r = rng(9); for (let i = 0; i < n; i++) { const x0 = r() * (w + 200) - 100, sp = 700 + r() * 500, L = 40 + r() * 50, y = ((r() * h * 1.4 + tl * sp) % (h + 120)) - 60; g.lineWidth = 3; g.beginPath(); g.moveTo(x0 + y * 0.18, y); g.lineTo(x0 + y * 0.18 + L * 0.18, y + L); g.stroke(); } g.restore(); };
const clockC = (g, x, y, r, mins) => { circle(g, x + 6, y + 7, r, INK); circle(g, x, y, r, '#fffdf5'); g.lineWidth = 7; g.strokeStyle = INK; g.beginPath(); g.arc(x, y, r, 0, 6.3); g.stroke(); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; seg(g, [[x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8], [x + Math.cos(a) * r * 0.92, y + Math.sin(a) * r * 0.92]], 5, INK); } const am = (mins % 60) / 60 * 6.283 - 1.5708, ah = ((mins / 60) % 12) / 12 * 6.283 - 1.5708; seg(g, [[x, y], [x + Math.cos(am) * r * 0.78, y + Math.sin(am) * r * 0.78]], 6, INK); seg(g, [[x, y], [x + Math.cos(ah) * r * 0.5, y + Math.sin(ah) * r * 0.5]], 9, INK); circle(g, x, y, 9, P().hot); };

const frame = (g, w, h) => { g.lineWidth = 10; g.strokeStyle = INK; g.strokeRect(0, 0, w, h); };
// ---------- kucing Oyen (prop kode, tanpa rig): duduk menghadap depan ----------
// o: { eyes: 'dot'|'judge'|'closed'|'wide', tilt, tail (fase), belly (0..1), crown }
const catC = (g, x, y, s, o = {}) => { const OR = '#ff9a3c', ST = '#d9702a'; g.save(); g.translate(x, y); g.rotate(o.tilt || 0); g.scale(s, s); g.lineJoin = 'round'; g.lineCap = 'round';
  const tw = Math.sin((o.tail ?? 0) * 3) * 0.18; seg(g, [[60, -40], [120, -50 + tw * 80], [140, -110 + tw * 120]], 22, INK); seg(g, [[60, -40], [120, -50 + tw * 80], [140, -110 + tw * 120]], 14, OR);
  g.beginPath(); g.ellipse(0, -62, 78 + 14 * (o.belly || 0), 82, 0, 0, 6.3); g.fillStyle = OR; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.ellipse(0, -44, 40, 54, 0, 0, 6.3); g.fillStyle = '#ffe8c4'; g.fill();
  [[-44, -110, -24], [-18, -128, -4], [-52, -86, -34]].forEach(([a, b, c]) => seg(g, [[a, b], [a + 16, b + 22]], 8, ST)); circle(g, -38, 2, 22, '#ffe8c4'); circle(g, 38, 2, 22, '#ffe8c4'); g.lineWidth = 5; g.strokeStyle = INK; g.beginPath(); g.arc(-38, 2, 22, 0, 6.3); g.stroke(); g.beginPath(); g.arc(38, 2, 22, 0, 6.3); g.stroke();
  poly(g, [[-50, -178], [-34, -226], [-8, -190]], OR); g.lineWidth = 7; g.stroke(); poly(g, [[50, -178], [34, -226], [8, -190]], OR); g.stroke(); poly(g, [[-42, -184], [-34, -208], [-20, -192]], '#ff9eb5'); poly(g, [[42, -184], [34, -208], [20, -192]], '#ff9eb5');
  g.beginPath(); g.ellipse(0, -150, 62, 54, 0, 0, 6.3); g.fillStyle = OR; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); seg(g, [[-10, -202], [-10, -184]], 5, ST); seg(g, [[10, -202], [10, -184]], 5, ST); seg(g, [[0, -204], [0, -182]], 5, ST);
  const eye = (ex) => { const e = o.eyes || 'dot'; if (e === 'closed') { seg(g, [[ex - 14, -150], [ex, -144], [ex + 14, -150]], 5, INK); return; } circle(g, ex, -152, e === 'wide' ? 17 : 15, '#fffdf5'); g.lineWidth = 4; g.strokeStyle = INK; g.beginPath(); g.arc(ex, -152, e === 'wide' ? 17 : 15, 0, 6.3); g.stroke(); circle(g, ex + 1, -150, e === 'wide' ? 9 : 8, INK);
    if (e === 'judge') { g.fillStyle = OR; g.fillRect(ex - 18, -170, 36, 20); g.lineWidth = 5; g.beginPath(); g.moveTo(ex - 18, -150); g.lineTo(ex + 18, -150); g.stroke(); } };
  eye(-24); eye(24); poly(g, [[-7, -134], [7, -134], [0, -125]], '#ff7a96'); seg(g, [[0, -125], [0, -116], [-10, -111]], 4, INK); seg(g, [[0, -116], [10, -111]], 4, INK);
  [[-1, -128], [-1, -120], [1, -128], [1, -120]].forEach(([d, yy], i) => seg(g, [[d * 36, yy - 4 + (i % 2) * 8], [d * 92, yy - 14 + (i % 2) * 22]], 3.5, INK));
  if (o.crown) { poly(g, [[-34, -196], [-36, -250], [-16, -224], [0, -262], [16, -224], [36, -250], [34, -196]], '#ffd400'); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); }
  g.restore(); };
const bowlC = (g, x, y, s, full) => { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.ellipse(0, 0, 110, 34, 0, 0, 6.3); g.fillStyle = '#9fb7d8'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.ellipse(0, -4, 84, 20, 0, 0, 6.3); g.fillStyle = full ? '#8a5a3a' : '#e9e2d4'; g.fill(); g.lineWidth = 4; g.stroke();
  if (!full) { g.fillStyle = alpha(INK, 0.5); [[-30, -6], [10, -2], [36, -8]].forEach(([a, b]) => circle(g, a, b, 3)); } g.restore(); };
const posterC = (g, x, y, s, k, o = {}) => { g.save(); g.translate(x, y); g.rotate(o.rot || 0); g.scale(s * k, s * k); rr(g, -150 + 8, -200 + 10, 300, 400, 4); g.fillStyle = INK; g.fill(); rr(g, -150, -200, 300, 400, 4); g.fillStyle = '#fffdf5'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  text(g, 'HILANG', 0, -150, { size: 74, color: P().hot, font: FONTS.ui, weight: 900 }); catC(g, 0, 100, 0.62, { eyes: 'dot' }); text(g, 'OYEN', 0, 138, { size: 56, color: INK, font: FONTS.ui, weight: 900 }); text(g, 'GENDUT · GALAK', 0, 178, { size: 24, color: INK, font: FONTS.ui, weight: 800 }); g.restore(); };

// ---------- latar ----------
function bgRoom(g, w, h, tl, o = {}) { const c = P(); g.fillStyle = o.night ? c.night : c.paper; g.fillRect(0, 0, w, h); dots(g, w, h * 0.7, o.night ? c.a : c.c, 0.35, 26, 3.6);
  g.fillStyle = shade(c.a, -0.1); g.fillRect(0, h * 0.78, w, h * 0.22); g.fillStyle = INK; g.fillRect(0, h * 0.78, w, 8);
  g.fillStyle = o.night ? '#0f2230' : '#bfe9ff'; rr(g, w * 0.62, h * 0.12, w * 0.3, h * 0.34, 6); g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); seg(g, [[w * 0.77, h * 0.12], [w * 0.77, h * 0.46]], 6, INK); seg(g, [[w * 0.62, h * 0.29], [w * 0.92, h * 0.29]], 6, INK);
  if (!o.night) { g.save(); g.globalAlpha = 0.5; circle(g, w * 0.82, h * 0.2, 26, '#fff7a8'); g.restore(); } }
function bgKampung(g, w, h, tl, o = {}) { const c = P(), t = o.time || 'pagi', sky = { pagi: '#ffe9b0', siang: '#9fe0ff', sore: '#ffb36b', malam: c.night }[t];
  g.fillStyle = sky; g.fillRect(0, 0, w, h); dots(g, w, h * 0.5, t === 'malam' ? c.a : '#ffffff', t === 'malam' ? 0.5 : 0.45, 30, 4);
  const r = rng(o.seed || 7); for (let i = 0; i < 7; i++) { const bx = i * (w / 6) - 40, bh = h * (0.2 + r() * 0.16); g.fillStyle = shade(t === 'malam' ? c.a : '#d9a37a', -0.18 * (i % 2)); g.fillRect(bx, h * 0.72 - bh, w / 6 - 8, bh); g.lineWidth = 6; g.strokeStyle = INK; g.strokeRect(bx, h * 0.72 - bh, w / 6 - 8, bh); poly(g, [[bx - 6, h * 0.72 - bh], [bx + (w / 12 - 4), h * 0.72 - bh - 46], [bx + w / 6 - 2, h * 0.72 - bh]], c.hot); g.stroke(); rr(g, bx + 22, h * 0.72 - bh + 26, 36, 40, 4); g.fillStyle = t === 'malam' && r() > 0.3 ? '#ffe36a' : '#8fd3ff'; g.fill(); g.lineWidth = 4; g.stroke(); }
  g.fillStyle = shade('#b8a98f', t === 'malam' ? -0.55 : 0); g.fillRect(0, h * 0.72, w, h * 0.28); g.fillStyle = INK; g.fillRect(0, h * 0.72, w, 8);
  if (o.pole !== false) { const px = o.px ?? w * 0.86; seg(g, [[px, h * 0.74], [px, h * 0.1]], 14, INK); seg(g, [[px - 70, h * 0.2], [px + 50, h * 0.2]], 10, INK); }
  if (t === 'sore') { g.save(); g.globalAlpha = 0.18; g.fillStyle = '#ff7a2e'; g.fillRect(0, 0, w, h); g.restore(); } }
const figA = (g, w, h, x, o) => fig(g, { x: w * x, y: h * (o.y ?? 0.93), s: h / (o.sc ?? 300), ...o });
const stand = (tl, seed = 1) => breathe(POSES.relaxed, tl, 0.5, seed);

const box2 = (g, x, y, w, h, fill, rot = 0, r = 14) => { g.save(); g.translate(x, y); g.rotate(rot); rr(g, -w / 2 + 9, -h / 2 + 11, w, h, r); g.fillStyle = INK; g.fill(); rr(g, -w / 2, -h / 2, w, h, r); g.fillStyle = fill; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke(); g.restore(); };
const sticker2 = (g, str, x, y, size, col, rot = 0) => { g.save(); g.translate(x, y); g.rotate(rot); g.font = `900 ${size}px "${FONTS.ui}"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = size * 0.17; g.strokeStyle = INK; g.strokeText(str, 8, 10); g.fillStyle = INK; g.fillText(str, 8, 10); g.strokeText(str, 0, 0); g.fillStyle = col; g.fillText(str, 0, 0); g.restore(); };
// SAMPUL: Raka kelelahan di kampung sore, Oyen raksasa menatap menghakimi. Judul di pita tengah (aman crop 3:4).
registerShot('c01', { draw(g, t) { const c = P(); bgKampung(g, E.W, E.H, 0.4, { time: 'sore', px: E.W * 0.5, seed: 5 });
  fig(g, { x: E.W * 0.2, y: E.H * 0.93, s: 3.0, facing: 1, outfit: HERO, pose: POSES.sad, expr: 'worried' });
  catC(g, E.W * 0.76, E.H * 0.95, 3.1, { eyes: 'judge', tail: 0.6 }); speed(g, E.W * 0.5, E.H * 0.42, E.W, E.H, 0.2, 0.22, 34);
  box2(g, E.W / 2, 250, 540, 120, c.c, -0.02); sticker2(g, 'RAKA', 470, 236, 86, c.hot, -0.02); text(g, 'FILM PENDEK', 640, 282, { size: 30, color: INK, font: FONTS.ui, weight: 900, align: 'center' });
  sticker2(g, 'KUCINGNYA', 540, 480, 140, c.paper, -0.04); sticker2(g, 'SUDAH PULANG?', 540, 660, 100, c.hot, 0.025);
  box2(g, E.W / 2, 1750, 880, 104, c.paper, -0.015); text(g, 'KUCING YANG SUDAH PULANG', E.W / 2, 1752, { size: 40, color: INK, font: FONTS.ui, weight: 900, align: 'center' }); } });
