// 01_chat.js: "Chat Duluan", opening INSERT laci + foto, Potong di Puncak. Helper dari 20-23.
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

// s01 0-2.65: OPENING INSERT: laci terbuka, tangan mengambil foto
registerShot('s01', { draw(g, t, info) { const c = P(); bg(g, shade(c.b, -0.05), c.paper, 0.2, 40);
  g.save(); zoomAt(g, 540, 960, 1 + 0.06 * ease.out(prog(t, 0, 2.65)));
  rr(g, 60 + 12, 230 + 14, 960, 1500, 36); g.fillStyle = INK; g.fill(); rr(g, 60, 230, 960, 1500, 36); g.fillStyle = shade(WOOD, -0.25); g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
  rr(g, 110, 280, 860, 1400, 24); g.fillStyle = shade(WOOD, -0.45); g.fill();
  seg(g, [[200, 420], [520, 360]], 26, INK); seg(g, [[200, 420], [520, 360]], 14, c.hot); circle(g, 800, 440, 46, INK); circle(g, 800, 440, 36, c.d); circle(g, 800, 440, 14, INK); rr(g, 650, 1400, 220, 90, 16); g.fillStyle = INK; g.fill(); rr(g, 640, 1388, 220, 90, 16); g.fillStyle = c.c; g.fill(); circle(g, 260, 1450, 60, INK); circle(g, 260, 1450, 48, c.paper); circle(g, 260, 1450, 20, INK);
  seg(g, [[700, 1180], [880, 1120]], 20, INK); seg(g, [[700, 1180], [880, 1120]], 10, c.blue);
  const k = ease.inOut(prog(t, 0.5, 1.9)); foto(g, c, 540, lerp(900, 800, k), lerp(0.72, 0.9, k), -0.08 + 0.05 * k, t);
  const hk = ease.out(prog(t, 0.0, 0.7)); hand(g, lerp(1100, 800, hk), lerp(1900, 1420 - 120 * k, hk), 3.0, -0.35 + 0.1 * k);
  g.restore(); dustBeam(g, c, t, 980, 0); } });

// s02 2.65-6.1: foto membesar, dua stickman ketawa
registerShot('s02', { draw(g, t, info) { const c = P(); bg(g, c.a, c.paper, 0.25); const z = 0.95 + 0.12 * ease.out(prog(t, 0, 3.4));
  foto(g, c, 540, 900, 1.45 * z, -0.04, t); label(g, 'SMA', 270, 330, 60, c.d, INK, -0.05, pop(t, 0.2, 0.25));
  const tk = rel('ketawa', info, 1.6); sticker(g, 'HAHAHA', 760, 270, 80, c.hot, 0.07, slamK(t, tk - 0.1)); } });

// s03 6.1-7.7: tiga tahun nggak ngobrol
registerShot('s03', { draw(g, t, info) { const c = P(); bg(g, c.b, c.paper, 0.25); const tg = rel('tiga', info, 0.1);
  sticker(g, '3 TAHUN', 540, 360, 150, c.hot, -0.04, slamK(t, tg));
  g.fillStyle = shade(c.b, -0.12); g.fillRect(0, GY2 - 150, E.W, E.H); g.fillStyle = INK; g.fillRect(0, GY2 - 150, E.W, 10);
  fig(g, { x: 500, y: GY2 - 150, s: 2.4, outfit: RAKA, pose: breathe(POSES.sad, t, 0.5, 2), expr: 'sad' });
  g.save(); g.translate(790, GY2 - 330); g.rotate(0.12); rr(g, -70, -90, 140, 180, 8); g.fillStyle = '#fffdf5'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); rr(g, -56, -76, 112, 110, 4); g.fillStyle = shade(c.b, 0.2); g.fill(); g.restore(); } });

// s04 7.7-9.6: saling like story
registerShot('s04', { draw(g, t, info) { const c = P(); bg(g, c.paper, c.c, 0.2); const tl = rel('like', info, 0.9);
  hpBody(g, 540, 980, 700, 1280, c.a);
  rr(g, 250, 540, 580, 560, 30); g.fillStyle = shade(c.b, 0.1); g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); circle(g, 340, 620, 36, c.paper); g.font = `900 36px "${FONTS.ui}"`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = INK; g.fillText('dio', 395, 622);
  seg(g, [[300, 760], [780, 760]], 8, alpha(INK, 0.3)); seg(g, [[300, 850], [700, 850]], 8, alpha(INK, 0.3));
  const hk = pop(t, tl, 0.3); g.save(); g.translate(540, 1280); g.scale(hk, hk); g.beginPath(); g.moveTo(0, 60); g.bezierCurveTo(-120, -30, -80, -110, 0, -50); g.bezierCurveTo(80, -110, 120, -30, 0, 60); g.fillStyle = c.hot; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); g.restore();
  label(g, 'CUMA LIKE', 540, 330, 66, c.d, INK, -0.03, pop(t, 0.1, 0.22)); } });

// s05 9.6-13.9 & s06 13.9-18.0: ngetik, hapus
const chatShot = (str, nama) => (g, t, info) => { const c = P(); bg(g, c.b, c.paper, 0.2); const t0 = rel('ngetik', info, 0.9), tH = rel('hapus', info, 3.4);
  const n = typedLen(t, t0, tH, str.length); const ph = chatPhone(g, c, { typed: str.slice(0, n), t, sendHot: 0 });
  if (t > tH && t < tH + 0.5) label(g, 'HAPUS', 540, 360, 74, c.hot, '#fffbe8', -0.04, pop(t, tH, 0.18)); };
registerShot('s05', { draw: chatShot('Dio, apa kabar?') });
registerShot('s06', { draw(g, t, info) { chatShot('Eh, nemu foto lama nih.')(g, t, info);
  const c = P(); const tl = rel('lagi', info, 3.0); if (t > tl) label(g, 'LAGI?', 540, 480, 66, c.c, INK, 0.03, pop(t, tl, 0.2)); } });

// s07 18.0-22.7: cemas: pasti udah lupa, canggung
registerShot('s07', { draw(g, t, info) { const c = P(); bg(g, c.c, c.paper, 0.22); const tl = rel('lupa', info, 1.6), tc = rel('canggung', info, 3.6);
  bigFace(g, 540, 900, 250, { outfit: RAKA, expr: t > tc ? 'worried' : 'thinking', look: [0, -0.2], blink: 0 });
  const k = pop(t, tl - 0.2, 0.3); think(g, 350, 340, 560, 280, k); if (k > 0.5) { g.font = `900 52px "${FONTS.ui}"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = INK; g.fillText('DIO UDAH LUPA?', 350, 340); }
  sticker(g, 'CANGGUNG', 540, 1300, 130, c.paper, -0.03, slamK(t, tc - 0.1)); sweat(g, 840, 700, pop(t, tc, 0.3)); } });

// s08 22.7-27.8: jempol di atas tombol kirim, FREEZE + TERPUTUS + hening
registerShot('s08', { draw(g, t, info) { const c = P(); const tF = 2.0, tt = Math.min(t, tF); bg(g, c.b, c.paper, 0.2);
  g.save(); const z = 1 + 0.35 * ease.out(prog(tt, 0, 2.0)); zoomAt(g, 800, 1250, z);
  const ph = chatPhone(g, c, { typed: 'Eh, nemu foto lama nih.', t: tt, caret: false, sendHot: 0 });
  const hv = Math.sin(tt * 5) * 8 * (1 - prog(tt, 1.6, 2.0)); jempol(g, ph.sendX + 120 - 40 * ease.out(prog(tt, 0, 1.2)), ph.sendY + 80 + hv - 60 * ease.out(prog(tt, 0, 1.2)) + 220, 1.0, -0.5);
  g.restore();
  if (t > tF) { const r = rng(Math.floor(t * 14) + 3); g.fillStyle = alpha(INK, 0.5); g.fillRect(0, 0, E.W, E.H); for (let i = 0; i < 6; i++) { g.fillStyle = alpha(i % 2 ? c.hot : c.blue, 0.4); g.fillRect(r() * 200 - 100, r() * E.H, E.W, 6 + r() * 24); }
    stamp(g, 'TERPUTUS', 540, 760, 140, c.hot, -0.06, slamK(t, tF + 0.15));
    label(g, 'KIRIM... ATAU TIDAK?', 540, 1120, 54, c.d, INK, 0.03, pop(t, tF + 1.2, 0.3)); } } });

// s09 27.8-31.0: penelitian: orang menghubungi kenalan lama
registerShot('s09', { draw(g, t, info) { const c = P(); bg(g, c.paper, c.b, 0.25); label(g, 'PENELITIAN', 540, 260, 74, c.d, INK, -0.03, pop(t, 0.1, 0.25));
  g.fillStyle = shade(c.b, -0.1); g.fillRect(0, GY2, E.W, E.H - GY2); g.fillStyle = INK; g.fillRect(0, GY2, E.W, 10);
  orang(g, 250, GY2, 2.0, RAKA, 'smile', t); orang(g, 830, GY2, 2.0, DIO, 'neutral', t + 0.3);
  const k = ease.inOut(prog(t, 0.5, 2.0)); bub2(g, lerp(330, 750, k), 760 - 80 * Math.sin(k * 3.14), 330, ['Halo!'], 'l', c.b, INK, pop(t, 0.4, 0.22), 54);
  label(g, 'KENALAN LAMA', 830, 560, 46, c.c, INK, 0.03, pop(t, rel('kenalan', info, 1.8) - 0.1, 0.22)); } });

// s10 31.0-35.0: pertanyaan: dia bakal seneng seberapa?
registerShot('s10', { draw(g, t, info) { const c = P(); bg(g, c.d, c.paper, 0.25); const ts = rel('seneng', info, 2.6), base = 1100;
  label(g, 'MENURUTMU DIA SENENG...?', 540, 250, 52, c.paper, INK, -0.02, pop(t, 0.1, 0.25));
  rr(g, 300 + 10, base - 700 + 12, 480, 700, 24); g.fillStyle = INK; g.fill(); rr(g, 300, base - 700, 480, 700, 24); g.fillStyle = c.paper; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
  const h = 330 * ease.out(prog(t, ts - 0.6, ts + 0.6)); if (h > 4) { rr(g, 320, base - h - 20, 440, h, 16); g.fillStyle = c.b; g.fill(); g.lineWidth = 6; g.stroke(); }
  sticker(g, '?', 540, base - 380, 260, alpha(INK, 0.35), -0.05, pop(t, 0.4, 0.3)); label(g, 'TEBAKANMU', 540, base + 80, 56, c.hot, '#fffbe8', 0, pop(t, 0.3, 0.25)); } });

// s11 35.0-40.4: yang ngontak meremehkan, reaksi asli lebih tinggi
registerShot('s11', { draw(g, t, info) { const c = P(); bg(g, c.paper, c.a, 0.3); const tm = rel('meremehkan', info, 2.0), ts = rel('senang', info, 3.4), base = 1100;
  const bar = (x, h, col, ttl, k, kb) => { if (k <= 0) return; label(g, ttl, x, base + 80, 50, col, '#fffbe8', 0, k); const hh = Math.max(10, h * kb); rr(g, x - 150 + 10, base - hh + 12, 300, hh, 24); g.fillStyle = INK; g.fill(); rr(g, x - 150, base - hh, 300, hh, 24); g.fillStyle = col; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); };
  bar(300, 340, c.hot, 'TEBAKAN', pop(t, 0.1, 0.25), ease.out(prog(t, 0.2, 0.8))); bar(780, 760, c.blue, 'REAKSI ASLI', pop(t, ts - 0.9, 0.25), ease.out(prog(t, ts - 0.8, ts + 0.3)));
  g.fillStyle = INK; g.fillRect(100, base, 880, 10);
  sticker(g, 'MEREMEHKAN', 300, base - 520, 62, c.hot, -0.05, slamK(t, tm - 0.1)); sticker(g, 'LEBIH SENANG', 780, base - 930, 56, c.blue, 0.04, slamK(t, ts)); } });

// s12 40.4-46.6: pengirim sibuk canggung, penerima kaget senang
registerShot('s12', { draw(g, t, info) { const c = P(); bg(g, c.b, c.paper, 0.22); const tk = rel('kaget', info, 1.9), tc = rel('canggungnya', info, 5.2);
  g.fillStyle = alpha(c.paper, 0.5); g.fillRect(540 - 4, 200, 8, 1300);
  label(g, 'YANG NGIRIM', 290, 250, 50, c.hot, '#fffbe8', -0.03, pop(t, 0.1, 0.22)); label(g, 'YANG NERIMA', 800, 250, 50, c.blue, '#fffbe8', 0.03, pop(t, tk - 0.3, 0.22));
  bigFace(g, 290, 800, 170, { outfit: RAKA, expr: 'worried', look: [0.2, -0.2], blink: 0 }); bigFace(g, 800, 800, 170, { outfit: DIO, expr: t > tk ? 'surprised' : 'neutral', look: [0, 0], blink: 0 });
  for (let i = 0; i < 4; i++) { const k = pop(t, 0.3 + i * 0.5, 0.25); sticker(g, '?', 170 + i * 80, 560 - (i % 2) * 60, 90, c.hot, 0.1 * (i - 1.5), k); }
  const kk = pop(t, tk, 0.3); sticker(g, '!', 800, 520, 200, c.d, 0.05, kk); for (let i = 0; i < 5; i++) { const s = 0.5 + 0.5 * Math.sin(t * 4 + i * 1.7); if (kk > 0.5) FX.sparkle(g, 640 + i * 90, 1060 + (i % 2) * 50, 24 + 18 * s, '#ffffff', 0.9 * s); }
  label(g, 'MIKIR CANGGUNG', 290, 1100, 46, c.paper, INK, 0.02, pop(t, 0.8, 0.22)); label(g, 'KAGET YANG ENAK', 800, 1180, 46, c.paper, INK, -0.02, pop(t, tk + 0.1, 0.22)); } });

// s13 46.6-51.8: catatan: riwayat baik, belum diuji untuk yang berantem
registerShot('s13', { draw(g, t, info) { const c = P(); bg(g, c.paper, c.c, 0.2); const tb = rel('riwayatnya', info, 1.6), tr = rel('berantem', info, 3.7);
  label(g, 'SATU CATATAN', 540, 250, 66, c.d, INK, -0.03, pop(t, 0.1, 0.25));
  const note = (y, txt, col, k, ok) => { if (k <= 0) return; g.save(); g.translate(470, y); g.scale(k, k); rr(g, -400 + 10, -130 + 12, 800, 260, 28); g.fillStyle = INK; g.fill(); rr(g, -400, -130, 800, 260, 28); g.fillStyle = col; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); g.font = `900 54px "${FONTS.ui}"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = INK; g.fillText(txt[0], 50, -30); g.font = `800 44px "${FONTS.ui}"`; g.fillText(txt[1], 50, 50);
    if (ok) check(g, -300, 0, 56, c.hot, 1); else { g.font = `900 140px "${FONTS.ui}"`; g.fillStyle = alpha(INK, 0.55); g.fillText('?', -300, 6); } g.restore(); };
  note(640, ['RIWAYAT BAIK', 'yang diuji'], c.b, pop(t, tb - 0.2, 0.28), true); note(1000, ['PERNAH BERANTEM', 'belum diuji'], shade(c.a, 0.1), pop(t, tr - 0.3, 0.28), false); } });

// s14 51.8-53.5: LANJUT: tekan kirim
registerShot('s14', { draw(g, t, info) { const c = P(); bg(g, c.b, c.paper, 0.2); const tk = rel('kirim', info, 0.9); const k = ease.out(prog(t, tk, tk + 0.35));
  const press = t > tk - 0.15 && t < tk + 0.1 ? 1 : 0;
  const ph = chatPhone(g, c, { typed: t > tk ? '' : 'Eh, nemu foto lama nih.', t, caret: false, sendHot: press, last: 'online', msgs: [{ who: 'me', text: 'Eh, nemu foto lama nih.', k: k, tick: t > tk + 0.5 ? 2 : 1 }] });
  jempol(g, ph.sendX + 80, ph.sendY + 280 - 40 * press, 1.0, -0.5);
  sticker(g, 'LANJUT', 540, 300, 120, c.paper, -0.04, slamK(t, 0.05) * (1 - prog(t, 1.0, 1.4))); } });

// s15 53.5-57.0: balasan Dio masuk
registerShot('s15', { draw(g, t, info) { const c = P(); bg(g, c.b, c.paper, 0.2); const td = rel('raka', info, 0.2) + 0.1, [sx, sy] = shk(t, td, 0.4, 14);
  g.save(); g.translate(sx, sy); chatPhone(g, c, { t, caret: false, last: 'online', msgs: [{ who: 'me', text: 'Eh, nemu foto lama nih.', k: 1, tick: 2 }, { who: 'dio', text: 'RAKA?!', k: pop(t, td, 0.25) }, { who: 'dio', text: 'Ini beneran kamu?', k: pop(t, rel('beneran', info, 1.4) - 0.3, 0.25) }] }); g.restore();
  label(g, 'SEMENIT KEMUDIAN', 540, 200, 58, c.d, INK, -0.03, pop(t, 0.05, 0.25) * (1 - prog(t, 1.2, 1.6))); } });

// s16 57.0-59.6: layar HP Dio: foto yang sama
registerShot('s16', { draw(g, t, info) { const c = P(); bg(g, c.d, c.paper, 0.22); const tf = rel('foto', info, 1.6);
  label(g, 'DI HP DIO', 540, 250, 66, c.paper, INK, -0.03, pop(t, 0.1, 0.25));
  hpBody(g, 540, 1000, 760, 1300, '#222'); foto(g, c, 540, 1000, 1.25, 0.0, t);
  const gl = 0.3 + 0.2 * Math.sin(t * 5); g.fillStyle = alpha('#fff', gl * 0.2 * prog(t, tf - 0.2, tf + 0.3)); g.fillRect(0, 0, E.W, E.H); } });

// s17 59.6-64.44: foto yang sama, dua orang ketawa; kembali ke opening
registerShot('s17', { draw(g, t, info) { const c = P(); bg(g, c.a, c.paper, 0.25); const tb = rel('berani', info, 3.4);
  const z = 1.0 + 0.1 * ease.out(prog(t, 0, 4.8)); foto(g, c, 540, 820, 1.55 * z, -0.04, t);
  bub2(g, 540, 230, 800, ['Tinggal nunggu berani.'], 'l', c.paper, INK, pop(t, rel('tinggal', info, 2.8) - 0.1, 0.25), 54, 'DIO');
  const k = ease.inOut(prog(t, 3.9, 4.6)); if (k > 0) { g.fillStyle = alpha(shade(c.b, -0.05), k); g.fillRect(0, 0, E.W, E.H); } } });
