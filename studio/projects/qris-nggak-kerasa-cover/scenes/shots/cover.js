// cover.js: sampul "Bayar QRIS Nggak Kerasa" (adegan stickman + pita judul), komikJingga. Helper dari video.
import { E, S, registerShot, wordTime, ease, prog, lerp, clamp, alpha, shade, rr, seg, circle, poly, text, FONTS, shake, rng } from '/engine/core.js';
import { drawFigure, POSES, breathe, posesAt, walkPose, bigFace } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import { HERO } from '../cast.js';
const shade2 = shade;
const INK = '#14121a';
const PALS = {
  komik: { a: '#ffd400', b: '#4cc9f0', c: '#ff7ab6', d: '#7cf29c', hot: '#ff4d2e', blue: '#2f6bff', night: '#3b2f8f', paper: '#fffbe8' },
  komikMalam: { a: '#2b1b6b', b: '#6a3df0', c: '#ff3d9a', d: '#b6ff3d', hot: '#ffd400', blue: '#46d2ff', night: '#120a3a', paper: '#fff3d6' },
  komikJingga: { a: '#ff8a5b', b: '#2ec4b6', c: '#ffd166', d: '#b8f26b', hot: '#e63946', blue: '#1d4ed8', night: '#1b3a4b', paper: '#fff6e5' },
  komikMint: { a: '#b8f2d8', b: '#ffd6a5', c: '#ff9eb5', d: '#fff27a', hot: '#ff5a36', blue: '#2563eb', night: '#2b3a67', paper: '#fffdf5' },
};
const P = () => PALS[E.styleId] || PALS.komik;
const rel = (w, info, fb) => (wordTime(w, info.shot.start - 0.1) ?? info.shot.start + fb) - info.shot.start;
const pop = (t, at, d = 0.28) => ease.outBack(prog(t, at, at + d));
const lite = (c) => { const m = c.match(/#(..)(..)(..)/); return m ? (parseInt(m[1], 16) * 299 + parseInt(m[2], 16) * 587 + parseInt(m[3], 16) * 114) / 1000 > 140 : true; };
const onBg = (bg) => (lite(bg) ? INK : '#fffbe8');
const bg = (g, col, ht = null, a = 0.3, step = 36) => {
  g.fillStyle = col; g.fillRect(0, 0, E.W, E.H);
  if (ht) { g.save(); g.fillStyle = alpha(ht, a); for (let y = 0; y < E.H; y += step) for (let x = ((y / step) % 2) * step / 2; x < E.W; x += step) { g.beginPath(); g.arc(x, y, 3 + 4 * (y / E.H), 0, 6.3); g.fill(); } g.restore(); }
};
const burst = (g, cx, cy, r0, r1, n, col, rot = 0) => {
  const pts = []; for (let i = 0; i < n * 2; i++) { const a = rot + i * Math.PI / n, r = i % 2 ? r0 : r1; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
  poly(g, pts, col); g.lineWidth = 10; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke();
};
const sticker = (g, str, x, y, size, col, rot = 0, k = 1) => {
  if (k <= 0) return; g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k);
  g.font = `900 ${size}px "${FONTS.ui}"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.lineWidth = size * 0.17; g.strokeStyle = INK; g.strokeText(str, 9, 11); g.fillStyle = INK; g.fillText(str, 9, 11);
  g.strokeText(str, 0, 0); g.fillStyle = col; g.fillText(str, 0, 0); g.restore();
};
const slamK = (t, at) => { const k = prog(t, at, at + 0.2); return k <= 0 ? 0 : k < 1 ? lerp(2.4, 1, ease.outBack(k)) : 1; };
const label = (g, str, x, y, size, fill, tcol, rot = 0, k = 1) => {
  if (k <= 0) return; g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k);
  g.font = `900 ${size}px "${FONTS.ui}"`; const w = g.measureText(str).width + size * 0.9, h = size * 1.5;
  rr(g, -w / 2 + 8, -h / 2 + 9, w, h, size * 0.3); g.fillStyle = INK; g.fill();
  rr(g, -w / 2, -h / 2, w, h, size * 0.3); g.fillStyle = fill; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = tcol; g.fillText(str, 0, 3); g.restore();
};
const hpBody = (g, cx, cy, w, h, screen) => {
  rr(g, cx - w / 2 + 14, cy - h / 2 + 16, w, h, 70); g.fillStyle = INK; g.fill();
  rr(g, cx - w / 2, cy - h / 2, w, h, 70); g.fillStyle = '#2a2733'; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke();
  rr(g, cx - w / 2 + 26, cy - h / 2 + 30, w - 52, h - 60, 46); g.fillStyle = screen; g.fill();
  rr(g, cx - 60, cy - h / 2 + 12, 120, 14, 7); g.fillStyle = INK; g.fill();
};
const shk = (t, at, dur = 0.3, amp = 22) => (t > at && t < at + dur ? shake(t, amp, 40) : [0, 0]);
const floorBg = (g, col, y, c) => { g.fillStyle = shade(col, -0.12); g.fillRect(0, y, E.W, E.H - y); g.fillStyle = INK; g.fillRect(0, y, E.W, 10); };
const GY = 1130;
const check = (g, x, y, s, col, k) => { if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); seg(g, [[-s, 0], [-s * 0.3, s * 0.7], [s, -s * 0.8]], 24, INK); seg(g, [[-s, 0], [-s * 0.3, s * 0.7], [s, -s * 0.8]], 12, col); g.restore(); };
const bubble = (g, x, y, w, h, str, fill, tcol, k, size = 44, who = null) => {
  if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k);
  rr(g, -w / 2 + 6, -h / 2 + 8, w, h, 36); g.fillStyle = INK; g.fill();
  rr(g, -w / 2, -h / 2, w, h, 36); g.fillStyle = fill; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  g.font = `900 ${size}px "${FONTS.ui}"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = tcol; g.fillText(str, 0, 3);
  if (who) { g.font = `800 ${size * 0.55}px "${FONTS.ui}"`; g.textAlign = 'left'; g.fillStyle = INK; g.fillText(who, -w / 2 + 8, -h / 2 - 22); }
  g.restore(); };
const clockFace = (g, x, y, r, mins, c) => { circle(g, x + 8, y + 10, r, INK); circle(g, x, y, r, c.paper); g.lineWidth = 8; g.strokeStyle = INK; g.beginPath(); g.arc(x, y, r, 0, 6.3); g.stroke();
  const a = (mins % 60) / 60 * 6.283 - 1.5708, b = ((mins / 60) % 12) / 12 * 6.283 - 1.5708; seg(g, [[x, y], [x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8]], 8, INK); seg(g, [[x, y], [x + Math.cos(b) * r * 0.5, y + Math.sin(b) * r * 0.5]], 12, INK); circle(g, x, y, 10, c.hot); };
const fig = (g, o) => drawFigure(g, { facing: 1, rim: null, shadow: false, ...o });
const sweat = (g, x, y, k) => { if (k <= 0) return; g.save(); g.translate(x, y + 30 * (1 - k)); g.scale(k, k); poly(g, [[0, -34], [-16, 4], [16, 4]], '#7fd4ff'); circle(g, 0, 8, 16, '#7fd4ff'); g.lineWidth = 5; g.strokeStyle = INK; g.beginPath(); g.arc(0, 8, 16, 0, 6.3); g.stroke(); g.restore(); };
const stamp = (g, str, x, y, size, col, rot, k) => { if (k <= 0) return; g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k); g.font = `900 ${size}px "${FONTS.ui}"`; const w = g.measureText(str).width + size * 0.8, h = size * 1.4; g.lineWidth = 12; g.strokeStyle = col; rr(g, -w / 2, -h / 2, w, h, 18); g.stroke(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(str, 0, 3); g.restore(); };
const think = (g, x, y, w, h, k) => { if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); circle(g, -w * 0.34, h * 0.72, 12, INK); circle(g, -w * 0.28, h * 0.5, 20, INK); g.beginPath(); g.ellipse(6, 8, w / 2, h / 2, 0, 0, 6.3); g.fillStyle = INK; g.fill(); g.beginPath(); g.ellipse(0, 0, w / 2, h / 2, 0, 0, 6.3); g.fillStyle = '#fffbe8'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); circle(g, -w * 0.34, h * 0.72, 9, '#fffbe8'); circle(g, -w * 0.28, h * 0.5, 15, '#fffbe8'); g.restore(); };
const bub2 = (g, x, y, w, lines, side, fill, tcol, k, size = 40, who = null) => { if (k <= 0) return; const lh = size * 1.25, h = lines.length * lh + 44;
  g.save(); g.translate(x, y); g.scale(k, k); rr(g, -w / 2 + 6, -h / 2 + 8, w, h, 30); g.fillStyle = INK; g.fill(); rr(g, -w / 2, -h / 2, w, h, 30); g.fillStyle = fill; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  poly(g, side === 'l' ? [[-w / 2 + 40, h / 2 - 4], [-w / 2 + 12, h / 2 + 34], [-w / 2 + 80, h / 2 - 4]] : [[w / 2 - 40, h / 2 - 4], [w / 2 - 12, h / 2 + 34], [w / 2 - 80, h / 2 - 4]], fill); g.stroke();
  g.font = `900 ${size}px "${FONTS.ui}"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = tcol; lines.forEach((l, i) => g.fillText(l, 0, -h / 2 + 22 + lh * (i + 0.5) + 2));
  if (who) { g.font = `800 ${size * 0.62}px "${FONTS.ui}"`; g.textAlign = 'left'; g.fillStyle = shade(fill, -0.55); g.fillText(who, -w / 2 + 8, -h / 2 - 22); } g.restore(); };
const hand = (g, x, y, k = 1, rot = 0) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k); rr(g, -26 + 6, -80 + 8, 52, 130, 26); g.fillStyle = INK; g.fill(); rr(g, -26, -80, 52, 130, 26); g.fillStyle = '#f2c9a0'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.restore(); };

// ---------- set & properti ----------
const SARI = { top: 'tshirt', color: '#2ec4b6', head: 'none' };
const GY2 = 1330;
const dustB = (g, c, t) => { FX.dust(g, t, { color: '#fffbe8' }); };
// struk kecil
const struk = (g, c, x, y, nama, harga, k, rot = 0, w = 420) => { if (k <= 0) return; g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k);
  const h = 230; rr(g, -w / 2 + 9, -h / 2 + 11, w, h, 10); g.fillStyle = INK; g.fill(); rr(g, -w / 2, -h / 2, w, h, 10); g.fillStyle = c.paper; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  for (let i = 0; i < 9; i++) { poly(g, [[-w / 2 + i * (w / 9), h / 2], [-w / 2 + (i + 0.5) * (w / 9), h / 2 + 18], [-w / 2 + (i + 1) * (w / 9), h / 2]], c.paper); }
  g.font = `900 60px "${FONTS.ui}"`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = INK; g.fillText(nama, -w / 2 + 30, -35); g.font = `800 48px "${FONTS.ui}"`; g.fillStyle = c.hot; g.fillText(harga, -w / 2 + 30, 45);
  seg(g, [[-w / 2 + 30, 98], [w / 2 - 30, 98]], 5, alpha(INK, 0.25)); g.restore(); };
// kode QR deterministik
const qr = (g, x, y, s, seed = 7) => { const r = rng(seed); g.save(); g.translate(x - s / 2, y - s / 2); rr(g, 10, 12, s, s, 14); g.fillStyle = INK; g.fill(); rr(g, 0, 0, s, s, 14); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); const n = 13, u = (s - 40) / n; g.fillStyle = INK;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const inEye = (i < 4 && j < 4) || (i > n - 5 && j < 4) || (i < 4 && j > n - 5); if (inEye ? (i % 3 === 0 || j % 3 === 0 || (i === 1 || i === n - 2) && (j === 1 || j === n - 2)) && true : r() > 0.5) g.fillRect(20 + i * u, 20 + j * u, u - 1, u - 1); } g.restore(); };
// saldo: batang horizontal di layar HP
const saldoPanel = (g, c, cx, cy, frac, ttl = 'SALDO') => { rr(g, cx - 330 + 8, cy - 150 + 10, 660, 300, 28); g.fillStyle = INK; g.fill(); rr(g, cx - 330, cy - 150, 660, 300, 28); g.fillStyle = c.paper; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  g.font = `900 52px "${FONTS.ui}"`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = INK; g.fillText(ttl, cx - 290, cy - 80);
  rr(g, cx - 290, cy - 20, 580, 90, 20); g.fillStyle = alpha(INK, 0.15); g.fill(); rr(g, cx - 290, cy - 20, Math.max(24, 580 * frac), 90, 20); g.fillStyle = frac > 0.55 ? c.b : c.hot; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; rr(g, cx - 290, cy - 20, 580, 90, 20); g.stroke(); };
const riwayat = (g, c, cx, y0, rows, hi = -1, hk = 0) => { rows.forEach((r, i) => { const y = y0 + i * 130; rr(g, cx - 330 + 6, y - 50 + 8, 660, 100, 20); g.fillStyle = INK; g.fill(); rr(g, cx - 330, y - 50, 660, 100, 20); g.fillStyle = i === hi ? shade(c.c, 0.1 - 0.1 * hk) : c.paper; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  g.font = `900 46px "${FONTS.ui}"`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = INK; g.fillText(r[0], cx - 296, y + 2); g.textAlign = 'right'; g.fillStyle = c.hot; g.fillText(r[1], cx + 296, y + 2); }); };
const ROWS = [['KOPI', '-18rb'], ['PARKIR', '-5rb'], ['GORENGAN', '-12rb'], ['OJEK', '-27rb'], ['KOPI', '-18rb'], ['KOPI', '-18rb'], ['ES TEH', '-8rb'], ['KOPI', '-18rb'], ['PARKIR', '-5rb'], ['KOPI', '-18rb']];
const kasir = (g, c) => { g.fillStyle = shade(c.a, 0.5); g.fillRect(0, 0, E.W, E.H); g.fillStyle = alpha(shade(c.a, 0.2), 0.6); for (let x = 0; x < E.W; x += 90) g.fillRect(x, 0, 36, GY2 - 200);
  g.fillStyle = shade(c.c, -0.08); g.fillRect(0, GY2, E.W, E.H - GY2); g.fillStyle = INK; g.fillRect(0, GY2, E.W, 10);
  rr(g, 600 + 10, GY2 - 330 + 12, 440, 330, 12); g.fillStyle = INK; g.fill(); rr(g, 600, GY2 - 330, 440, 330, 12); g.fillStyle = c.b; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); qr(g, 810, GY2 - 520, 260, 5); seg(g, [[810, GY2 - 390], [810, GY2 - 330]], 14, INK); };


const box = (g, x, y, w, h, fill, rot = 0, r = 22) => { g.save(); g.translate(x, y); g.rotate(rot); rr(g, -w / 2 + 9, -h / 2 + 11, w, h, r); g.fillStyle = INK; g.fill(); rr(g, -w / 2, -h / 2, w, h, r); g.fillStyle = fill; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke(); g.restore(); };
const txt = (g, str, x, y, size, col, rot = 0) => { g.save(); g.translate(x, y); g.rotate(rot); g.font = `900 ${size}px "${FONTS.ui}"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(str, 0, 3); g.restore(); };
// SAMPUL KOMIK: kasir dengan kode QR, Sari bingung, struk menumpuk. Judul di pita tengah (aman crop 3:4).
registerShot('c01', { draw(g, t) { const c = P();
  kasir(g, c);
  fig(g, { x: 300, y: GY2, s: 2.6, outfit: SARI, pose: POSES.stand, expr: 'thinking' });
  sticker(g, 'BIP!', 790, 1010, 110, c.hot, -0.05);
  struk(g, c, 800, 1220, 'KOPI', 'Rp 18rb', 1, 0.05, 360); struk(g, c, 700, 1470, 'PARKIR', 'Rp 5rb', 1, -0.04, 360); struk(g, c, 290, 1520, 'OJEK', 'Rp 27rb', 1, 0.03, 340);
  box(g, 540, 250, 480, 120, c.c, -0.02); txt(g, 'RAKA', 470, 236, 86, c.hot, -0.02); txt(g, 'EDISI KOMIK', 600, 280, 30, INK, -0.02);
  sticker(g, 'BAYAR', 540, 430, 140, c.paper, -0.04); sticker(g, 'NGGAK KERASA?', 540, 580, 92, c.c, 0.025);
  box(g, 540, 1750, 800, 104, c.paper, -0.015); txt(g, 'POPULER, TAPI BELUM PASTI', 540, 1752, 42, c.hot, -0.015);
} });
