// cover.js: sampul "Chat Duluan" (adegan stickman + pita judul), warna komikMint. Helper dari video.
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
const dustBeam = (g, c, t, x0 = 800, y0 = 300) => { FX.lightCone(g, x0, y0, { angle: Math.PI * 0.68, spread: 0.45, len: 1100, color: c.c, a: 0.22 }); FX.dust(g, t, { color: '#fffbe8' }); };
const RAKA = { top: 'tshirt', color: '#d64a33', head: 'none' };
const DIO = { top: 'tshirt', color: '#2563eb', head: 'none' };
const SMA = { top: 'tshirt', color: '#f4f1ea', head: 'none' };
const SKIN = '#f2c9a0', WOOD = '#c98a4b';
const wallC = (c) => shade(c.a, 0.45);
const zoomAt = (g, x, y, z) => { g.translate(x, y); g.scale(z, z); g.translate(-x, -y); };
const typedLen = (t, t0, tH, len) => { if (t < t0) return 0; if (t < tH - 0.25) return Math.floor(len * ease.out(prog(t, t0, tH - 0.25)) + 0.001); if (t < tH) return len; return Math.max(0, Math.floor(len * (1 - prog(t, tH, tH + 0.35)))); };

// foto lama: polaroid, dua stickman SMA ketawa
const foto = (g, c, cx, cy, sc = 1, rot = 0, t = 0) => {
  g.save(); g.translate(cx, cy); g.rotate(rot); g.scale(sc, sc);
  rr(g, -230 + 12, -290 + 14, 460, 580, 14); g.fillStyle = INK; g.fill(); rr(g, -230, -290, 460, 580, 14); g.fillStyle = '#fffdf5'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  g.save(); rr(g, -200, -262, 400, 440, 8); g.clip(); g.fillStyle = shade(c.b, 0.1); g.fillRect(-200, -262, 400, 440); g.fillStyle = alpha('#fff', 0.5); g.beginPath(); g.ellipse(-90, -170, 90, 30, 0, 0, 6.3); g.fill(); g.beginPath(); g.ellipse(110, -140, 70, 24, 0, 0, 6.3); g.fill();
  g.fillStyle = shade(c.d, -0.1); g.fillRect(-200, 100, 400, 80);
  fig(g, { x: -78, y: 150, s: 1.15, facing: 1, outfit: RAKA, pose: breathe(POSES.stand, t, 0.8, 1.5), expr: 'happy' });
  fig(g, { x: 78, y: 150, s: 1.15, facing: -1, outfit: DIO, pose: breathe(POSES.stand, t + 0.4, 0.8, 1.5), expr: 'happy' });
  g.restore(); g.font = `900 40px "${FONTS.ui}"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = INK; g.fillText('SMA', 0, 235); g.restore(); };

// layar chat di HP
const chatPhone = (g, c, o) => {
  const { cx = 515, cy = 960, w = 740, h = 1480 } = o; hpBody(g, cx, cy, w, h, '#fffdf5');
  const x0 = cx - w / 2 + 26, y0 = cy - h / 2 + 30, sw = w - 52;
  g.save(); rr(g, x0, y0, sw, h - 60, 46); g.clip();
  g.fillStyle = c.a; g.fillRect(x0, y0, sw, 190); circle(g, x0 + 110, y0 + 118, 52, c.paper); g.lineWidth = 6; g.strokeStyle = INK; g.beginPath(); g.arc(x0 + 110, y0 + 118, 52, 0, 6.3); g.stroke();
  g.font = `900 52px "${FONTS.ui}"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = INK; g.fillText('D', x0 + 110, y0 + 122); g.textAlign = 'left'; g.fillText('Dio', x0 + 190, y0 + 118);
  g.fillStyle = alpha(INK, 0.35); g.font = `800 34px "${FONTS.ui}"`; g.fillText(o.last || 'terakhir dilihat 3 tahun lalu', x0 + 190, y0 + 160);
  let my = y0 + 300;
  (o.msgs || []).forEach((m) => { if (m.k <= 0) return; g.font = `900 46px "${FONTS.ui}"`; const bw = Math.min(sw - 120, g.measureText(m.text).width + 80), bh = 100, bx = m.who === 'me' ? x0 + sw - 40 - bw / 2 : x0 + 40 + bw / 2;
    g.save(); g.translate(bx, my); g.scale(m.k, m.k); rr(g, -bw / 2 + 6, -bh / 2 + 8, bw, bh, 36); g.fillStyle = INK; g.fill(); rr(g, -bw / 2, -bh / 2, bw, bh, 36); g.fillStyle = m.who === 'me' ? c.b : c.paper; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
    g.font = `900 46px "${FONTS.ui}"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = INK; g.fillText(m.text, 0, 3);
    if (m.tick) { g.font = `900 30px "${FONTS.ui}"`; g.textAlign = 'right'; g.fillStyle = m.tick === 2 ? c.blue : alpha(INK, 0.45); g.fillText(m.tick === 2 ? '✓✓' : '✓', bw / 2 - 18, bh / 2 + 28); } g.restore(); my += 150; });
  const by = cy + h / 2 - 150; rr(g, x0 + 24, by, sw - 190, 100, 50); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  const typed = o.typed || ''; g.font = `800 46px "${FONTS.ui}"`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = INK; g.fillText(typed, x0 + 58, by + 53);
  if (o.caret !== false && Math.floor((o.t || 0) * 3) % 2 === 0) { const tw = g.measureText(typed).width; g.fillRect(x0 + 62 + tw, by + 22, 5, 62); }
  const bx = x0 + sw - 70, byy = by + 50, bk = 1 + (o.sendHot || 0) * 0.12; circle(g, bx + 5, byy + 7, 60 * bk, INK); circle(g, bx, byy, 60 * bk, c.hot); poly(g, [[bx - 20, byy - 24], [bx + 28, byy], [bx - 20, byy + 24], [bx - 10, byy]], '#fffbe8');
  g.restore(); return { sendX: x0 + sw - 70, sendY: cy + h / 2 - 150 + 50 }; };
const jempol = (g, x, y, k = 1, rot = -0.5) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k); rr(g, -50 + 10, -40 + 12, 100, 420, 50); g.fillStyle = INK; g.fill(); rr(g, -50, -40, 100, 420, 50); g.fillStyle = SKIN; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); rr(g, -26, -22, 52, 60, 22); g.fillStyle = shade(SKIN, -0.12); g.fill(); g.restore(); };
const orang = (g, x, y, s, outfit, expr, t) => fig(g, { x, y, s, facing: 1, outfit, pose: breathe(POSES.stand, t, 0.6, 2), expr });
const GY2 = 1330;


const box = (g, x, y, w, h, fill, rot = 0, r = 22) => { g.save(); g.translate(x, y); g.rotate(rot); rr(g, -w / 2 + 9, -h / 2 + 11, w, h, r); g.fillStyle = INK; g.fill(); rr(g, -w / 2, -h / 2, w, h, r); g.fillStyle = fill; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke(); g.restore(); };
const txt = (g, str, x, y, size, col, rot = 0) => { g.save(); g.translate(x, y); g.rotate(rot); g.font = `900 ${size}px "${FONTS.ui}"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(str, 0, 3); g.restore(); };
// SAMPUL KOMIK: kamar, Raka cemas, bubble chat "Dio, apa kabar?" dicoret, foto lama. Judul di pita tengah (aman crop 3:4).
registerShot('c01', { draw(g, t) { const c = P();
  g.fillStyle = wallC(c); g.fillRect(0, 0, E.W, E.H); g.fillStyle = alpha(shade(c.a, 0.2), 0.6); for (let x = 0; x < E.W; x += 90) g.fillRect(x, 0, 36, E.H);
  g.fillStyle = shade(c.b, -0.1); g.fillRect(0, GY2 + 40, E.W, E.H); g.fillStyle = INK; g.fillRect(0, GY2 + 40, E.W, 10);
  fig(g, { x: 330, y: GY2 + 40, s: 2.6, outfit: RAKA, pose: POSES.stand, expr: 'worried' });
  g.save(); g.translate(660, 1030); g.rotate(0.05); rr(g, -330 + 9, -80 + 11, 640, 160, 40); g.fillStyle = INK; g.fill(); rr(g, -330, -80, 640, 160, 40); g.fillStyle = c.paper; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); g.font = `900 50px "${FONTS.ui}"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = INK; g.fillText('Dio, apa kabar?', -10, 4); seg(g, [[-280, 8], [260, -6]], 10, c.hot); g.restore();
  sweat(g, 500, 900, 1);
  foto(g, c, 790, 1290, 0.5, 0.14, 0);
  box(g, 540, 250, 480, 120, c.c, -0.02); txt(g, 'RAKA', 470, 236, 86, c.hot, -0.02); txt(g, 'EDISI KOMIK', 600, 280, 30, INK, -0.02);
  sticker(g, 'CHAT', 540, 470, 150, c.paper, -0.04); sticker(g, 'DULUAN?', 540, 650, 140, c.c, 0.025);
  box(g, 540, 1580, 800, 104, c.paper, -0.015); txt(g, 'RAGU KIRIM KE TEMAN LAMA?', 540, 1582, 42, c.hot, -0.015);
} });
