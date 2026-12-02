// 01_pintu.js: "Masuk Kamar, Lupa Mau Ngapain", opening insert kaki melewati ambang pintu, Potong di Puncak, komikMalam. Helper dari 20-23.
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
const DIMAS = { top: 'tshirt', color: '#ffd400', head: 'none' };
const GF = 1330;   // lantai
const wallN = (c) => shade(c.night, 0.18);
const kulkas = (g, c, x, k) => {   // x = sisi kiri badan kulkas, k = bukaan pintu 0..1
  const w = 380, top = 380, h = GF - top;
  rr(g, x + 10, top + 12, w, h, 26); g.fillStyle = INK; g.fill();
  rr(g, x, top, w, h, 26); g.fillStyle = '#e6eef7'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
  if (k > 0.02) { // isi kulkas bercahaya
    rr(g, x + 26, top + 26, w - 52, h - 52, 14); g.fillStyle = '#fff6c8'; g.fill();
    for (let i = 1; i < 4; i++) { seg(g, [[x + 26, top + 26 + i * (h - 52) / 4], [x + w - 26, top + 26 + i * (h - 52) / 4]], 8, alpha(INK, 0.5)); }
    circle(g, x + 120, top + 130, 34, c.hot); circle(g, x + 250, top + 380, 30, c.c);   // isi: bulatan
  }
  // daun pintu: menutup penuh bila k=0, terbuka ke kiri bila k=1 (diperpendek)
  const dw = lerp(w, 70, ease.inOut(k)); rr(g, x + (w - dw) * 0 - (k > 0.02 ? 0 : 0), top, dw, h, 22); g.fillStyle = shade('#e6eef7', -0.08); g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
  if (k < 0.5) { rr(g, x + dw - 56, top + 330, 20, 150, 10); g.fillStyle = INK; g.fill(); } };
const gelow = (g, c, x, y, r, a) => { const gr = g.createRadialGradient(x, y, 10, x, y, r); gr.addColorStop(0, alpha('#fff6c8', a)); gr.addColorStop(1, alpha('#fff6c8', 0)); g.fillStyle = gr; g.fillRect(0, 0, E.W, E.H); };
const dapur = (g, c, t, kopen = 0, o = {}) => {
  g.fillStyle = wallN(c); g.fillRect(0, 0, E.W, GF); g.fillStyle = alpha(shade(c.b, 0.1), 0.3); for (let x = 0; x < E.W; x += 120) g.fillRect(x, 0, 40, GF);
  g.fillStyle = shade(c.night, 0.35); g.fillRect(0, GF, E.W, E.H - GF); g.fillStyle = INK; g.fillRect(0, GF, E.W, 10);
  if (o.pintu !== false) { rr(g, 40, 430, 200, GF - 430, 10); g.fillStyle = INK; g.fill(); rr(g, 54, 444, 172, GF - 444, 6); g.fillStyle = shade(c.night, -0.1); g.fill(); }
  kulkas(g, c, 600, kopen); if (kopen > 0.1) { FX.lightCone(g, 620, 900, { angle: Math.PI * 0.97, spread: 0.55, len: 900, color: '#fff6c8', a: 0.2 * kopen }); } };
const gelas = (g, x, y, s = 1, isi = 0, glow = 0) => { g.save(); g.translate(x, y); g.scale(s, s); if (glow > 0) circle(g, 0, -60, 120, alpha('#fff6c8', 0.25 * glow));
  poly(g, [[-50, -120], [50, -120], [40, 0], [-40, 0]], alpha('#bfe9ff', 0.55)); if (isi > 0) poly(g, [[-46 + 8 * (1 - isi), -120 + 120 * (1 - isi)], [46 - 8 * (1 - isi), -120 + 120 * (1 - isi)], [40, 0], [-40, 0]], '#46d2ff');
  g.lineWidth = 7; g.strokeStyle = INK; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-50, -120); g.lineTo(-40, 0); g.lineTo(40, 0); g.lineTo(50, -120); g.stroke(); g.restore(); };
const ambang = (g, c, cx, top, bot, w = 260) => { rr(g, cx - w / 2 + 10, top + 12, w, bot - top, 12); g.fillStyle = INK; g.fill(); rr(g, cx - w / 2, top, w, bot - top, 12); g.fillStyle = shade(c.night, 0.1); g.fill(); g.lineWidth = 12; g.strokeStyle = c.paper; g.stroke(); };
const lane = (g, c, y, title, col, door) => { rr(g, 80 + 8, y - 70 + 10, 920, 140, 24); g.fillStyle = INK; g.fill(); rr(g, 80, y - 70, 920, 140, 24); g.fillStyle = shade(col, 0.15); g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  if (door) { rr(g, 520, y - 70, 40, 140, 6); g.fillStyle = INK; g.fill(); rr(g, 526, y - 64, 28, 128, 4); g.fillStyle = c.paper; g.fill(); }
  g.font = `900 40px "${FONTS.ui}"`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = c.paper; g.fillText(title, 100, y - 104); };

// s01 0-2.6: OPENING INSERT: kaki melewati ambang pintu
registerShot('s01', { draw(g, t, info) { const c = P(); g.fillStyle = wallN(c); g.fillRect(0, 0, E.W, E.H);
  g.fillStyle = shade(c.b, -0.1); g.fillRect(0, 1180, 540, 740); g.fillStyle = shade(c.night, 0.35); g.fillRect(540, 1180, 540, 740); g.fillStyle = c.paper; g.fillRect(528, 1180, 24, 740);
  ambang(g, c, 540, 240, 1180, 520); label(g, 'KAMAR', 290, 1760, 54, c.d, INK, 0, pop(t, 0.1, 0.2)); label(g, 'DAPUR', 790, 1760, 54, c.c, INK, 0, pop(t, 0.2, 0.2));
  const k = ease.inOut(prog(t, 0.2, 2.4)), x = lerp(150, 900, k), lift = Math.max(0, Math.sin(k * Math.PI * 3)) * 80;
  seg(g, [[x - 40, 400], [x, 1200 - lift]], 70, INK); seg(g, [[x - 40, 400], [x, 1200 - lift]], 54, '#59507a'); rr(g, x - 60, 1200 - lift, 150, 70, 30); g.fillStyle = INK; g.fill();
  const k2 = ease.inOut(prog(t, 0.6, 2.4)), x2 = lerp(60, 810, k2), lift2 = Math.max(0, Math.sin(k2 * Math.PI * 3)) * 80; seg(g, [[x2 - 40, 420], [x2, 1200 - lift2]], 70, INK); seg(g, [[x2 - 40, 420], [x2, 1200 - lift2]], 54, '#3e3760'); rr(g, x2 - 60, 1200 - lift2, 150, 70, 30); g.fillStyle = INK; g.fill(); } });

// s01b 2.6-4.6: tiga langkah, satu pintu
registerShot('s01b', { draw(g, t, info) { const c = P(); g.fillStyle = wallN(c); g.fillRect(0, 0, E.W, E.H); g.fillStyle = shade(c.night, 0.3); g.fillRect(0, GF2(), E.W, E.H);
  const tp = rel('pintu', info, 1.0);
  for (let i = 0; i < 3; i++) { const k = pop(t, 0.1 + i * 0.38, 0.22); if (k <= 0) continue; g.save(); g.translate(180 + i * 220, GF2() - 40); g.scale(k, k); rr(g, -70 + 8, -40 + 10, 140, 80, 36); g.fillStyle = INK; g.fill(); rr(g, -70, -40, 140, 80, 36); g.fillStyle = c.hot; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.font = `900 52px "${FONTS.ui}"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = INK; g.fillText(String(i + 1), 0, 4); g.restore(); }
  const kd = pop(t, tp - 0.1, 0.3); if (kd > 0) { g.save(); g.translate(880, GF2() - 340); g.scale(kd, kd); ambang(g, c, 0, -240, 340, 220); g.restore(); sticker(g, 'PINTU', 880, 520, 80, c.paper, 0.04, slamK(t, tp)); } } });
function GF2() { return 1330; }
// s02 4.6-7.6: buka kulkas lebar-lebar
registerShot('s02', { draw(g, t, info) { const c = P(); const tk = ease.inOut(prog(t, 0.5, 1.8)); dapur(g, c, t, tk);
  const o = { x: 330, y: GF, s: 2.6, facing: 1, outfit: DIMAS, pose: breathe(POSES.reach, t, 0.6, 2), expr: tk > 0.8 ? 'happy' : 'neutral' }; fig(g, o);
  label(g, 'DIMAS', 300, 460, 56, c.d, INK, -0.03, pop(t, 0.1, 0.22)); gelow(g, c, 800, 900, 700, 0.35 * tk); } });
// s03 7.6-9.5: terus diam
registerShot('s03', { draw(g, t, info) { const c = P(); g.fillStyle = shade(c.night, 0.1); g.fillRect(0, 0, E.W, E.H); gelow(g, c, 540, 800, 900, 0.45); bg(g, alpha(shade(c.night, 0.1), 0), null);
  bigFace(g, 540, 880, 250, { outfit: DIMAS, expr: 'worried', look: [0, 0], blink: 0 }); sweat(g, 840, 700, pop(t, 0.5, 0.3)); label(g, 'TERUS DIAM', 540, 360, 60, c.d, INK, -0.03, pop(t, rel('diam', info, 0.9) - 0.2, 0.22)); } });
// s04 9.5-14.3: mau ngambil apa tadi? FREEZE + TERPUTUS
registerShot('s04', { draw(g, t, info) { const c = P(); const tF = 1.45, tt = Math.min(t, tF); dapur(g, c, tt, 1);
  fig(g, { x: 330, y: GF, s: 2.6, facing: 1, outfit: DIMAS, pose: POSES.shrug, expr: 'thinking' }); gelow(g, c, 800, 900, 700, 0.35);
  bub2(g, 330, 560, 520, ['MAU NGAMBIL', 'APA TADI?'], 'l', c.paper, INK, pop(tt, 0.1, 0.25), 54);
  if (t > tF) { const r = rng(Math.floor(t * 14) + 3); g.fillStyle = alpha(INK, 0.5); g.fillRect(0, 0, E.W, E.H); for (let i = 0; i < 6; i++) { g.fillStyle = alpha(i % 2 ? c.hot : c.blue, 0.4); g.fillRect(r() * 200 - 100, r() * E.H, E.W, 6 + r() * 24); } stamp(g, 'TERPUTUS', 540, 760, 140, c.hot, -0.06, slamK(t, tF + 0.15)); label(g, 'KENAPA LUPA?', 540, 1120, 54, c.d, INK, 0.03, pop(t, tF + 1.6, 0.3)); } } });
// s05 14.3-17.4: eksperimen, dua jalur
registerShot('s05', { draw(g, t, info) { const c = P(); bg(g, c.night, c.b, 0.15); sticker(g, 'EKSPERIMEN', 540, 280, 100, c.hot, -0.03, slamK(t, 0.1));
  lane(g, c, 700, 'JALUR 1: LEWAT PINTU', c.b, true); lane(g, c, 1000, 'JALUR 2: SATU RUANGAN', c.c, false);
  label(g, 'SAMA JAUH', 540, 1250, 56, c.d, INK, 0.02, pop(t, rel('dua', info, 1.4) - 0.1, 0.22)); } });
// s05b 17.4-20.6: dua tokoh berjalan
registerShot('s05b', { draw(g, t, info) { const c = P(); bg(g, c.night, c.b, 0.15); lane(g, c, 700, 'JALUR 1: LEWAT PINTU', c.b, true); lane(g, c, 1000, 'JALUR 2: SATU RUANGAN', c.c, false);
  const k = ease.inOut(prog(t, 0.2, 2.8)); fig(g, { x: lerp(160, 900, k), y: 745, s: 0.8, outfit: DIMAS, pose: walkPose(t * 2.4), expr: 'neutral' }); fig(g, { x: lerp(160, 900, k), y: 1045, s: 0.8, outfit: DIMAS, pose: walkPose(t * 2.4), expr: 'neutral' });
  label(g, 'LALU: DITANYA INGATAN', 540, 1250, 54, c.hot, INK, -0.02, pop(t, 1.9, 0.25)); } });
// s06 20.6-25.3: ingatan setelah pintu cenderung lebih buruk
registerShot('s06', { draw(g, t, info) { const c = P(); bg(g, c.night, c.b, 0.15); const tb = rel('buruk', info, 3.4), base = 1130;
  label(g, 'INGAT HAL DARI RUANGAN SEBELUMNYA', 540, 240, 40, c.paper, INK, -0.02, pop(t, 0.1, 0.25));
  const bar = (x, h, col, ttl, k, kb) => { if (k <= 0) return; label(g, ttl, x, base + 80, 46, col, INK, 0, k); const hh = Math.max(10, h * kb); rr(g, x - 150 + 10, base - hh + 12, 300, hh, 24); g.fillStyle = INK; g.fill(); rr(g, x - 150, base - hh, 300, hh, 24); g.fillStyle = col; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); };
  bar(300, 620, c.blue, 'SATU RUANGAN', pop(t, 0.3, 0.25), ease.out(prog(t, 0.4, 1.2))); bar(780, 380, c.hot, 'SETELAH PINTU', pop(t, 1.4, 0.25), ease.out(prog(t, 2.0, 3.0)));
  g.fillStyle = INK; g.fillRect(100, base, 880, 10); sticker(g, 'CENDERUNG LEBIH BURUK', 540, 400, 60, c.paper, -0.03, slamK(t, tb - 0.1)); } });
// s07 25.3-29.0: pintu = tanda ganti adegan di kepala
registerShot('s07', { draw(g, t, info) { const c = P(); bg(g, c.night, c.b, 0.15); const tg = rel('ganti', info, 1.6);
  label(g, 'PENJELASAN (DUGAAN)', 540, 220, 52, c.d, INK, -0.02, pop(t, 0.1, 0.22));
  const frame = (x, y, ttl, col, k) => { if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); rr(g, -230 + 10, -300 + 12, 460, 600, 20); g.fillStyle = INK; g.fill(); rr(g, -230, -300, 460, 600, 20); g.fillStyle = col; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); g.font = `900 46px "${FONTS.ui}"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = INK; g.fillText(ttl, 0, -240); g.restore(); };
  frame(300, 800, 'ADEGAN 1', c.b, pop(t, 0.3, 0.25)); frame(780, 800, 'ADEGAN 2', c.c, pop(t, tg - 0.2, 0.25));
  const d = pop(t, 0.6, 0.3); if (d > 0) { g.save(); g.translate(540, 800); g.scale(d, d); ambang(g, c, 0, -190, 190, 120); g.restore(); }
  sticker(g, 'PINTU = GANTI ADEGAN', 540, 1250, 56, c.hot, 0.02, slamK(t, tg)); } });
// s08 29.0-32.0: balik ke ruangan awal bikin ingat (katanya)
registerShot('s08', { draw(g, t, info) { const c = P(); dapur(g, c, t, 0); const ti = rel('ingat', info, 2.0), k = ease.inOut(prog(t, 0.3, 1.8));
  fig(g, { x: lerp(500, 170, k), y: GF, s: 2.6, facing: -1, outfit: DIMAS, pose: walkPose(t * 2.2), expr: 'smile' });
  label(g, 'KATANYA: BALIK = INGAT', 540, 300, 52, c.d, INK, -0.02, pop(t, 0.1, 0.25)); sticker(g, 'INGAT!', 700, 680, 100, c.hot, 0.05, slamK(t, ti - 0.1)); } });
// s09 32.0-34.1: di salah satu eksperimen, nggak
registerShot('s09', { draw(g, t, info) { const c = P(); bg(g, c.night, c.b, 0.15); stamp(g, 'SATU EKSPERIMEN', 540, 520, 80, c.hot, -0.05, slamK(t, 0.1));
  bigFace(g, 540, 980, 220, { outfit: DIMAS, expr: 'worried', look: [0, 0], blink: 0 }); sticker(g, 'TETAP LUPA', 540, 1280, 90, c.paper, -0.03, slamK(t, rel('nggak', info, 1.2) - 0.1)); } });
// s10 34.1-35.9: tapi buktinya campur
registerShot('s10', { draw(g, t, info) { const c = P(); bg(g, c.night, c.b, 0.15); stamp(g, 'BUKTI CAMPUR', 540, 760, 120, c.hot, -0.05, slamK(t, 0.1));
  sticker(g, '?', 300, 1100, 200, alpha(c.paper, 0.6), -0.05, pop(t, 0.5, 0.3)); sticker(g, '?', 780, 1100, 200, alpha(c.paper, 0.6), 0.05, pop(t, 0.7, 0.3)); } });
// s11 35.9-39.4: percobaan lain nggak nemuin efek pintu
registerShot('s11', { draw(g, t, info) { const c = P(); bg(g, c.night, c.b, 0.15); const te = rel('efek', info, 2.2), base = 1130;
  label(g, 'PERCOBAAN LAIN', 540, 240, 60, c.paper, INK, -0.03, pop(t, 0.1, 0.25));
  const bar = (x, col, ttl, k) => { if (k <= 0) return; label(g, ttl, x, base + 80, 46, col, INK, 0, k); const hh = 520 * k; rr(g, x - 150 + 10, base - hh + 12, 300, hh, 24); g.fillStyle = INK; g.fill(); rr(g, x - 150, base - hh, 300, hh, 24); g.fillStyle = col; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); };
  bar(300, c.blue, 'SATU RUANGAN', ease.out(prog(t, 0.3, 1.0))); bar(780, c.hot, 'LEWAT PINTU', ease.out(prog(t, 0.6, 1.3))); g.fillStyle = INK; g.fillRect(100, base, 880, 10);
  sticker(g, 'EFEK PINTU: NGGAK KETEMU', 540, 420, 52, c.paper, -0.02, slamK(t, te - 0.1)); } });
// s12 39.4-44.7: catatan: yang diukur ingatan benda
registerShot('s12', { draw(g, t, info) { const c = P(); bg(g, c.night, c.b, 0.15); const tb = rel('benda', info, 3.0), tn = rel('lupa', info, 4.2);
  label(g, 'SATU CATATAN', 540, 220, 64, c.d, INK, -0.03, pop(t, 0.1, 0.25));
  const note = (y, a, b, col, k, ok) => { if (k <= 0) return; g.save(); g.translate(470, y); g.scale(k, k); rr(g, -400 + 10, -130 + 12, 800, 260, 28); g.fillStyle = INK; g.fill(); rr(g, -400, -130, 800, 260, 28); g.fillStyle = col; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); g.font = `900 52px "${FONTS.ui}"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = INK; g.fillText(a, 50, -30); g.font = `800 42px "${FONTS.ui}"`; g.fillText(b, 50, 50); if (ok) check(g, -300, 0, 56, c.hot, 1); else { g.font = `900 140px "${FONTS.ui}"`; g.fillStyle = alpha(INK, 0.5); g.fillText('?', -300, 6); } g.restore(); };
  note(640, 'YANG DIUKUR', 'ingatan benda / informasi', c.b, pop(t, tb - 0.4, 0.28), true); note(1000, 'LUPA MAU NGAPAIN', 'beda, belum tentu sama', shade(c.c, 0.1), pop(t, tn - 0.3, 0.28), false); } });
// s13 44.7-46.4: LANJUT: nutup kulkas
registerShot('s13', { draw(g, t, info) { const c = P(); const k = 1 - ease.inOut(prog(t, 0.3, 1.1)); dapur(g, c, t, k);
  fig(g, { x: 330, y: GF, s: 2.6, facing: 1, outfit: DIMAS, pose: breathe(POSES.reach, t, 0.6, 2), expr: 'neutral' }); sticker(g, 'LANJUT', 540, 260, 130, c.paper, -0.04, slamK(t, 0.05) * (1 - prog(t, 1.1, 1.4))); } });
// s14 46.4-49.0: mata jatuh ke gelas kosong
registerShot('s14', { draw(g, t, info) { const c = P(); dapur(g, c, t, 0, { pintu: false });
  rr(g, 60 + 10, 1000 + 12, 600, 40, 10); g.fillStyle = INK; g.fill(); rr(g, 60, 1000, 600, 40, 10); g.fillStyle = shade(c.b, -0.1); g.fill(); seg(g, [[120, 1040], [120, GF]], 20, INK); seg(g, [[600, 1040], [600, GF]], 20, INK);
  gelas(g, 360, 1000, 1.8, 0, pop(t, 0.3, 0.4)); fig(g, { x: 800, y: GF, s: 2.4, facing: -1, outfit: DIMAS, pose: breathe(POSES.stand, t, 0.5, 2), expr: 'surprised' }); label(g, 'GELAS KOSONG', 360, 640, 52, c.d, INK, -0.03, pop(t, 0.5, 0.22)); } });
// s15 49.0-51.6: air! lampu ide
registerShot('s15', { draw(g, t, info) { const c = P(); bg(g, c.night, c.b, 0.15); bigFace(g, 540, 900, 230, { outfit: DIMAS, expr: 'happy', look: [0, -0.1], blink: 0 });
  sticker(g, 'AIR!', 540, 360, 160, c.hot, -0.04, slamK(t, rel('air', info, 0.1))); for (let i = 0; i < 7; i++) { const s = 0.5 + 0.5 * Math.sin(t * 5 + i * 1.7); FX.sparkle(g, 220 + (i * 140) % 700, 560 + (i * 90) % 520, 26 + 20 * s, '#ffffff', 0.9 * s); } } });
// s16 51.6-53.9: nggak tahu gara-gara pintu atau bukan
registerShot('s16', { draw(g, t, info) { const c = P(); dapur(g, c, t, 0); fig(g, { x: 560, y: GF, s: 2.6, facing: 1, outfit: DIMAS, pose: breathe(POSES.shrug, t, 0.5, 2), expr: 'thinking' });
  sticker(g, 'PINTU?', 300, 560, 110, c.paper, -0.05, slamK(t, rel('pintu', info, 1.0) - 0.1)); sticker(g, 'ATAU BUKAN?', 760, 720, 80, c.hot, 0.05, slamK(t, rel('bukan', info, 1.8) - 0.1)); } });
// s17 53.9-56.4: gelas di tangan
registerShot('s17', { draw(g, t, info) { const c = P(); dapur(g, c, t, 1); const o = { x: 330, y: GF, s: 2.6, facing: 1, outfit: DIMAS, pose: breathe(POSES.holdFront, t, 0.6, 2), expr: 'happy' }; fig(g, o);
  const hx = o.x + 78 * o.s * 0 + 130, hy = o.y - 330; gelas(g, hx + 90, hy + 80, 1.1, ease.out(prog(t, 0.3, 1.4)), 1); label(g, 'GELASNYA DI TANGAN', 540, 380, 50, c.d, INK, -0.02, pop(t, 0.2, 0.25)); gelow(g, c, 800, 900, 700, 0.3); } });
// s18 56.4-59.2: pintu kulkas masih kebuka (kembali ke pintu)
registerShot('s18', { draw(g, t, info) { const c = P(); dapur(g, c, t, 1); gelow(g, c, 800, 900, 800, 0.4);
  const k = ease.inOut(prog(t, 0.2, 2.2)); fig(g, { x: lerp(330, 160, k), y: GF, s: 2.6, facing: -1, outfit: DIMAS, pose: walkPose(t * 2.2), expr: 'smile' });
  sticker(g, 'PINTUNYA?', 540, 300, 110, c.paper, -0.04, slamK(t, rel('pintu', info, 0.3) - 0.1)); sticker(g, 'MASIH KEBUKA', 540, 470, 90, c.hot, 0.03, slamK(t, rel('kebuka', info, 1.6) - 0.1)); } });
