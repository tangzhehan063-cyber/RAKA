// 01_qris.js: "Bayar QRIS Nggak Kerasa", opening struk kecil menumpuk + bip (tanpa tokoh), Potong di Puncak, komikJingga. Helper dari 20-23.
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

// s01 0-2.0: struk KOPI
registerShot('s01', { draw(g, t, info) { const c = P(); bg(g, c.paper, c.a, 0.22, 40); const tk = rel('kopi', info, 0.6);
  struk(g, c, 540, 960, 'KOPI', 'Rp 18rb', pop(t, tk - 0.1, 0.25), -0.04, 520); } });
// s01b 2.0-4.3: PARKIR dan GORENGAN menumpuk
registerShot('s01b', { draw(g, t, info) { const c = P(); bg(g, c.paper, c.a, 0.22, 40); const tp = rel('parkir', info, 0.4), tg = rel('gorengan', info, 1.4);
  struk(g, c, 540, 1060, 'KOPI', 'Rp 18rb', 1, -0.04, 520); struk(g, c, 560, 800, 'PARKIR', 'Rp 5rb', pop(t, tp - 0.1, 0.25), 0.05, 520); struk(g, c, 520, 540, 'GORENGAN', 'Rp 12rb', pop(t, tg - 0.1, 0.25), -0.03, 520);
  label(g, 'SELASA', 190, 240, 52, c.d, INK, -0.04, pop(t, 0.05, 0.22)); } });
// s02 4.3-6.3: OJEK
registerShot('s02', { draw(g, t, info) { const c = P(); bg(g, c.paper, c.a, 0.22, 40); const to = rel('ojek', info, 0.6);
  [['KOPI', 'Rp 18rb', 1180, -0.04], ['PARKIR', 'Rp 5rb', 920, 0.05], ['GORENGAN', 'Rp 12rb', 660, -0.03]].forEach(([n, h, y, r]) => struk(g, c, 540, y, n, h, 1, r, 500)); struk(g, c, 560, 400, 'OJEK', 'Rp 27rb', pop(t, to - 0.1, 0.25), 0.04, 500);
  label(g, 'RABU', 190, 200, 52, c.d, INK, -0.04, pop(t, 0.05, 0.22)); } });
// s03 6.3-8.4: Sari bayar pakai scan di kasir
registerShot('s03', { draw(g, t, info) { const c = P(); kasir(g, c); const ts = rel('scan', info, 1.3);
  const o = { x: 330, y: GY2, s: 2.6, outfit: SARI, pose: breathe(POSES.holdFront, t, 0.6, 2), expr: 'happy' }; fig(g, o);
  label(g, 'SARI', 270, 560, 56, c.d, INK, -0.03, pop(t, 0.1, 0.22)); label(g, 'BAYAR SCAN', 560, 380, 56, c.c, INK, 0.03, pop(t, ts - 0.2, 0.22)); } });
// s04 8.4-12.0: bip bip bip
registerShot('s04', { draw(g, t, info) { const c = P(); bg(g, c.paper, c.c, 0.2); const bs = [0.19, 1.39, 2.6];
  qr(g, 540, 800, 560, 5); const k = bs.filter((b) => t > b).length; const last = bs.filter((b) => t > b).slice(-1)[0] ?? -1;
  if (last >= 0 && t - last < 0.3) { g.fillStyle = alpha(c.d, 0.55 * (1 - (t - last) / 0.3)); g.fillRect(0, 0, E.W, E.H); }
  for (let i = 0; i < k; i++) sticker(g, 'BIP!', 230 + i * 310, 1070 + (i % 2) * 60, 110, c.hot, (i - 1) * 0.06, slamK(t, bs[i])); } });
// s05 12.0-14.6: Minggu malam, buka riwayat saldo
registerShot('s05', { draw(g, t, info) { const c = P(); bg(g, c.night, c.blue, 0.2); FX.moon(g, 850, 300, 70, '#ffe9a8');
  hpBody(g, 540, 1000, 760, 1200, c.paper); saldoPanel(g, c, 540, 780, 0.92); label(g, 'MINGGU MALAM', 400, 330, 56, c.d, INK, -0.03, pop(t, 0.1, 0.22)); riwayat(g, c, 540, 1060, ROWS.slice(0, 3)); } });
// s06 14.6-17.5: tinggal separuh, belum sebulan
registerShot('s06', { draw(g, t, info) { const c = P(); bg(g, c.night, c.blue, 0.2); const ts = rel('separuh', info, 0.5), tb = rel('sebulan', info, 2.0);
  hpBody(g, 540, 1000, 760, 1200, c.paper); const f = 0.92 - 0.45 * ease.inOut(prog(t, ts - 0.4, ts + 0.5)); saldoPanel(g, c, 540, 780, f);
  sticker(g, 'TINGGAL SEPARUH', 500, 1130, 62, c.hot, -0.03, slamK(t, ts + 0.3));
  g.save(); g.translate(300, 330); const k = pop(t, tb - 0.2, 0.25); g.scale(k, k); rr(g, -190 + 8, -70 + 10, 380, 140, 20); g.fillStyle = INK; g.fill(); rr(g, -190, -70, 380, 140, 20); g.fillStyle = c.paper; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); g.font = `900 40px "${FONTS.ui}"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = INK; g.fillText('GAJIAN BELUM', 0, -18); g.fillText('SEBULAN', 0, 30); g.restore(); } });
// s07 17.5-20.2: nggak ngerasa ngeluarin apa-apa
registerShot('s07', { draw(g, t, info) { const c = P(); bg(g, c.c, c.paper, 0.22); const tn = rel('ngerasa', info, 1.4);
  bigFace(g, 540, 900, 250, { outfit: SARI, expr: t > tn ? 'thinking' : 'worried', look: [0, -0.2], blink: 0 });
  const k = pop(t, tn - 0.2, 0.3); think(g, 360, 330, 600, 280, k); if (k > 0.5) { g.font = `900 52px "${FONTS.ui}"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = INK; g.fillText('KOK NGGAK KERASA?', 360, 330); } sweat(g, 850, 700, pop(t, 0.3, 0.3)); } });
// s08 20.2-26.3: scroll ke bawah, satu baris bikin diem; FREEZE + TERPUTUS
registerShot('s08', { draw(g, t, info) { const c = P(); const tF = 3.1, tt = Math.min(t, tF); bg(g, c.night, c.blue, 0.2);
  hpBody(g, 540, 1000, 760, 1300, c.paper); g.save(); rr(g, 540 - 354, 1000 - 620, 708, 1240, 40); g.clip(); const sc = ease.inOut(prog(tt, 0.3, 2.6)) * 560; riwayat(g, c, 540, 560 - sc + 0, ROWS, 9, ease.out(prog(tt, 2.4, 3.1))); g.restore();
  rr(g, 540 - 340, 1000 - 618, 680, 80, 30); g.fillStyle = c.a; g.fill(); g.font = `900 46px "${FONTS.ui}"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = INK; g.fillText('RIWAYAT', 540, 1000 - 576);
  if (t > tF) { const r = rng(Math.floor(t * 14) + 3); g.fillStyle = alpha(INK, 0.5); g.fillRect(0, 0, E.W, E.H); for (let i = 0; i < 6; i++) { g.fillStyle = alpha(i % 2 ? c.hot : c.blue, 0.4); g.fillRect(r() * 200 - 100, r() * E.H, E.W, 6 + r() * 24); } stamp(g, 'TERPUTUS', 540, 760, 140, c.hot, -0.06, slamK(t, tF + 0.15)); label(g, 'SATU BARIS APA INI?', 540, 1120, 54, c.d, INK, 0.03, pop(t, tF + 1.2, 0.3)); } } });
// s09 26.3-30.9: eksperimen lama: kartu mau bayar lebih mahal
registerShot('s09', { draw(g, t, info) { const c = P(); bg(g, c.paper, c.b, 0.25); const tk = rel('kartu', info, 1.6), base = 1150;
  label(g, 'EKSPERIMEN LAMA', 540, 230, 62, c.d, INK, -0.03, pop(t, 0.1, 0.25));
  const bar = (x, h, col, ttl, k, kb) => { if (k <= 0) return; label(g, ttl, x, base + 80, 52, col, '#fffbe8', 0, k); const hh = Math.max(10, h * kb); rr(g, x - 150 + 10, base - hh + 12, 300, hh, 24); g.fillStyle = INK; g.fill(); rr(g, x - 150, base - hh, 300, hh, 24); g.fillStyle = col; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); };
  bar(300, 360, c.blue, 'TUNAI', pop(t, 0.3, 0.25), ease.out(prog(t, 0.4, 1.2))); bar(780, 600, c.hot, 'KARTU', pop(t, tk - 0.2, 0.25), ease.out(prog(t, tk, tk + 0.9)));
  g.fillStyle = INK; g.fillRect(100, base, 880, 10); sticker(g, 'MAU BAYAR LEBIH', 700, base - 700, 56, c.paper, 0.04, slamK(t, tk + 0.8)); } });
// s10 30.9-34.2: rasa sakit membayar lebih ringan (katanya)
registerShot('s10', { draw(g, t, info) { const c = P(); bg(g, c.a, c.paper, 0.25); const ts = rel('sakit', info, 1.2), tr = rel('ringan', info, 2.4);
  label(g, 'PENJELASAN POPULER', 540, 230, 56, c.paper, INK, -0.03, pop(t, 0.1, 0.25));
  const col = (x, ttl, h, fill, k) => { label(g, ttl, x, 700, 50, fill, '#fffbe8', 0, pop(t, 0.3, 0.25)); rr(g, x - 150 + 10, 1150 - h + 12, 300, h, 24); g.fillStyle = INK; g.fill(); rr(g, x - 150, 1150 - h, 300, h, 24); g.fillStyle = fill; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); };
  col(300, 'TUNAI: AUH!', 360 * ease.out(prog(t, ts - 0.2, ts + 0.6)), c.hot); col(780, 'SCAN: BIP', Math.max(20, 360 - 240 * ease.out(prog(t, tr - 0.2, tr + 0.6))) * ease.out(prog(t, ts - 0.2, ts + 0.6)), c.blue);
  g.fillStyle = INK; g.fillRect(100, 1150, 880, 10); sticker(g, 'RASA SAKIT MEMBAYAR', 540, 420, 56, c.paper, -0.02, slamK(t, ts)); } });
// s11 34.2-38.9: bukti campur, efek kecil yang melemah
registerShot('s11', { draw(g, t, info) { const c = P(); bg(g, c.paper, c.a, 0.25); const tm = rel('melemah', info, 3.2), base = 1150;
  stamp(g, 'BUKTI CAMPUR', 540, 300, 100, c.hot, -0.05, slamK(t, 0.1));
  label(g, 'TINJAUAN BESAR: EFEK KECIL', 540, 560, 46, c.d, INK, 0.02, pop(t, rel('tinjauan', info, 1.8) - 0.1, 0.22));
  [0, 1, 2, 3].forEach((i) => { const h = 300 - i * 62 * ease.out(prog(t, 1.9 + i * 0.28, 2.3 + i * 0.28)); const x = 240 + i * 200, hh = Math.max(40, h) * pop(t, 1.9 + i * 0.28, 0.25); rr(g, x - 70 + 8, base - hh + 10, 140, hh, 16); g.fillStyle = INK; g.fill(); rr(g, x - 70, base - hh, 140, hh, 16); g.fillStyle = shade(c.blue, i * 0.08); g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); });
  g.fillStyle = INK; g.fillRect(100, base, 880, 10); sticker(g, 'MAKIN MELEMAH', 540, 740, 66, c.hot, -0.03, slamK(t, tm - 0.1)); } });
// s12 38.9-41.4: penelitian ulang nggak nemuin efeknya
registerShot('s12', { draw(g, t, info) { const c = P(); bg(g, c.b, c.paper, 0.25); const te = rel('efeknya', info, 1.6);
  label(g, 'PENELITIAN ULANG', 540, 260, 62, c.paper, INK, -0.03, pop(t, 0.1, 0.25));
  rr(g, 340 + 10, 520 + 12, 400, 560, 24); g.fillStyle = INK; g.fill(); rr(g, 340, 520, 400, 560, 24); g.fillStyle = c.paper; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); seg(g, [[370, 1030], [710, 1030]], 8, alpha(INK, 0.3));
  sticker(g, '?', 540, 760, 260, alpha(INK, 0.3), -0.05, pop(t, 0.5, 0.3)); sticker(g, 'EFEKNYA NGGAK KETEMU', 540, 1160, 56, c.hot, 0.03, slamK(t, te - 0.1)); } });
// s13 41.4-47.2: QRIS: belum ada eksperimen, baru survei (hubungan, bukan sebab)
registerShot('s13', { draw(g, t, info) { const c = P(); bg(g, c.paper, c.c, 0.2); const tq = rel('qris', info, 0.2), ts = rel('survei', info, 3.0), th = rel('hubungan', info, 4.6);
  const panel = (x, y, ttl, k, body) => { if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); rr(g, -400 + 10, -220 + 12, 800, 440, 28); g.fillStyle = INK; g.fill(); rr(g, -400, -220, 800, 440, 28); g.fillStyle = c.paper; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); g.font = `900 52px "${FONTS.ui}"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = INK; g.fillText(ttl, 0, -150); body(); g.restore(); };
  panel(540, 560, 'EKSPERIMEN QRIS', pop(t, tq, 0.28), () => { g.font = `900 220px "${FONTS.ui}"`; g.fillStyle = alpha(INK, 0.3); g.fillText('?', 0, 30); });
  panel(540, 1060, 'SURVEI', pop(t, ts - 0.2, 0.28), () => { circle(g, -180, 40, 40, INK); circle(g, 180, 40, 40, INK); seg(g, [[-140, 40], [140, 40]], 10, c.hot); g.font = `800 40px "${FONTS.ui}"`; g.fillStyle = INK; g.fillText('HUBUNGAN', 0, 110); });
  if (t > th) sticker(g, 'BUKAN SEBAB', 540, 280, 74, c.hot, -0.03, slamK(t, th)); } });
// s14 47.2-51.2: LANJUT: baris kopi lima kali seminggu
registerShot('s14', { draw(g, t, info) { const c = P(); bg(g, c.night, c.blue, 0.2); const tk = rel('kopi', info, 2.0);
  hpBody(g, 540, 1000, 760, 1300, c.paper); const kopiRows = [['KOPI', '-18rb'], ['KOPI', '-18rb'], ['KOPI', '-18rb'], ['KOPI', '-18rb'], ['KOPI', '-18rb']];
  riwayat(g, c, 540, 560, kopiRows.map((r, i) => r), t > tk ? 0 : -1, 0); kopiRows.forEach((r, i) => { const k = pop(t, tk - 0.1 + i * 0.15, 0.2); if (k > 0) check(g, 900, 560 + i * 130, 22, c.hot, k); });
  sticker(g, 'LANJUT', 540, 300, 120, c.paper, -0.04, slamK(t, 0.05) * (1 - prog(t, 0.9, 1.2))); label(g, 'KOPI 5X SEMINGGU', 540, 300, 56, c.d, INK, 0.03, pop(t, 1.2, 0.22)); } });
// s15 51.2-56.7: nggak nyalahin QRIS, satu aturan
registerShot('s15', { draw(g, t, info) { const c = P(); bg(g, c.a, c.paper, 0.25); const tl = rel('aturan', info, 1.8);
  fig(g, { x: 300, y: 1250, s: 2.2, outfit: SARI, pose: breathe(POSES.stand, t, 0.5, 2), expr: 'determined' });
  label(g, 'NGGAK NYALAHIN QRIS', 540, 240, 56, c.paper, INK, -0.03, pop(t, 0.2, 0.25));
  g.save(); g.translate(720, 780); g.rotate(0.05); const k = pop(t, tl - 0.2, 0.3); g.scale(k, k); rr(g, -300 + 10, -300 + 12, 600, 600, 12); g.fillStyle = INK; g.fill(); rr(g, -300, -300, 600, 600, 12); g.fillStyle = c.d; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); g.font = `900 70px "${FONTS.ui}"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = INK; g.fillText('SATU ATURAN', 0, -190); g.font = `900 56px "${FONTS.ui}"`; g.fillText('TIAP MALAM:', 0, -40); g.fillText('LIHAT TOTAL', 0, 40); g.fillText('RIWAYAT', 0, 120); circle(g, 0, -290, 22, c.hot); g.restore(); } });
// s16 56.7-62.3: besoknya scan lagi, bip, kali ini lihat angkanya (balik ke opening: struk)
registerShot('s16', { draw(g, t, info) { const c = P(); const tb = rel('bip', info, 2.2), tk = rel('angkanya', info, 4.2);
  bg(g, c.paper, c.c, 0.2); qr(g, 540, 560, 460, 5); const fl = t > tb && t < tb + 0.3 ? 0.5 * (1 - (t - tb) / 0.3) : 0; if (fl > 0) { g.fillStyle = alpha(c.d, fl); g.fillRect(0, 0, E.W, E.H); }
  sticker(g, 'BIP!', 540, 900, 120, c.hot, -0.04, slamK(t, tb));
  const k = ease.out(prog(t, tb + 0.5, tb + 1.2)); if (k > 0) { g.save(); g.globalAlpha = k; saldoPanel(g, c, 540, 1150, 0.5, 'SALDO: KELIHATAN'); g.restore(); }
  struk(g, c, 800, 1620, 'KOPI', 'Rp 18rb', pop(t, 0.2, 0.25), 0.05, 380); label(g, 'KALI INI, KELIHATAN', 540, 220, 56, c.d, INK, -0.03, pop(t, tk - 0.2, 0.25)); } });
