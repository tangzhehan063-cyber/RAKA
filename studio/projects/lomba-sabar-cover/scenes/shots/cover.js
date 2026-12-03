// 02_komik.js: "Lomba Sabar" sebagai KOMIK BERGERAK v2. Setiap panel = panel(scene, letters): 22% atas = pita lettering (teks), 78% bawah = gambar.
// Aturan anti-bug (lihat brand/cek-bug.md "Kode adegan"): teks hanya di pita, tokoh duduk SELALU di atas bangku, warna kostum tidak boleh sama dengan ink kepala.
import { registerShot, ease, prog, lerp, alpha, shade, rr, seg, circle, ring, poly, text, FONTS, rng } from '/engine/core.js';
import { POSES, breathe, posesAt, bigFace } from '/engine/rig2d.js';
import { INK, P, pop, fig, dots, speed, sfxT } from '../sets/webtoon.js';

import { DEDI, HASAN, PETUGAS, CUCU } from '../cast.js';

const SKY = { subuh: '#ffd2a6', pagi: '#bfe9ff', siang: '#9fe0ff', sore: '#ffb36b', malam: null };
const FL = (h) => h * 0.9;                        // garis lantai di area gambar
const S = (h) => h / 290;                         // skala tokoh dari tinggi area gambar (satu sumber)
const SEAT = 70;                                  // tinggi dudukan bangku (satuan tokoh) = pinggul pose 'sit'
const sit = (tl, seed = 1) => breathe(POSES.sit, tl, 0.5, seed);

// ---------- latar ----------
function bgKel(g, w, h, tl, o = {}) { const c = P(), t = o.time || 'pagi'; g.fillStyle = SKY[t] || c.night; g.fillRect(0, 0, w, h); dots(g, w, h * 0.6, t === 'malam' ? c.a : '#ffffff', t === 'malam' ? 0.5 : 0.45, 30, 4);
  if (t === 'malam') { const r = rng(4); for (let i = 0; i < 14; i++) circle(g, r() * w, r() * h * 0.4, 2 + r() * 3, '#fff6c8'); circle(g, w * 0.12, h * 0.16, 26, '#fff6c8'); }
  g.fillStyle = shade('#b8a98f', t === 'malam' ? -0.55 : 0); g.fillRect(0, FL(h) - 4, w, h); g.fillStyle = INK; g.fillRect(0, FL(h) - 4, w, 8);
  const bx = w * 0.5, by = h * 0.1, bh = FL(h) - by; g.fillStyle = t === 'malam' ? '#31425a' : '#e9d9b4'; g.fillRect(bx, by, w - bx + 20, bh); g.lineWidth = 8; g.strokeStyle = INK; g.strokeRect(bx, by, w - bx + 20, bh);
  rr(g, bx - 10, by - 4, w - bx + 40, h * 0.1, 6); g.fillStyle = c.hot; g.fill(); g.stroke(); text(g, 'KELURAHAN', bx + (w - bx) / 2, by + h * 0.05 - 4, { size: Math.max(20, h * 0.05), color: '#fffdf5', font: FONTS.ui, weight: 900 });
  const wx = bx + (w - bx) * 0.1, ww = (w - bx) * 0.62, wy = h * 0.36, wh = h * 0.3; g.fillStyle = o.lit ? '#fff2a8' : (t === 'malam' ? '#0f1a26' : '#7a8696'); g.fillRect(wx, wy, ww, wh); g.strokeRect(wx, wy, ww, wh);
  if (o.lit) { g.save(); g.globalAlpha = 0.3; poly(g, [[wx, wy + wh], [wx + ww, wy + wh], [wx + ww * 1.5, FL(h)], [wx - ww * 0.5, FL(h)]], '#fff2a8'); g.restore(); } else for (let i = 0; i < 7; i++) seg(g, [[wx, wy + (i + 0.5) * wh / 7], [wx + ww, wy + (i + 0.5) * wh / 7]], 4, alpha(INK, 0.45));
  text(g, 'LOKET', wx + ww / 2, wy - h * 0.04, { size: Math.max(18, h * 0.045), color: INK, font: FONTS.ui, weight: 900 });
  if (o.cal !== false) { const cx = bx + (w - bx) * 0.88, cy = h * 0.6; rr(g, cx - 20, cy - 30, 40, 56, 3); g.fillStyle = '#fffdf5'; g.fill(); g.lineWidth = 4; g.stroke(); g.fillStyle = c.hot; g.fillRect(cx - 20, cy - 30, 40, 14); text(g, 'MINGGU', cx, cy + 6, { size: 9, color: c.hot, font: FONTS.ui, weight: 900 }); }   // detail ditanam
  if (t === 'sore') { g.save(); g.globalAlpha = 0.16; g.fillStyle = '#ff7a2e'; g.fillRect(0, 0, w, h); g.restore(); } }
// bangku panjang: papan di tinggi pinggul pose 'sit'. x0..x1 = rentang papan.
const bench = (g, x0, x1, h) => { const s = S(h), y = FL(h) - SEAT * s + 6; g.fillStyle = '#c98a4b'; rr(g, x0, y, x1 - x0, 14 * s, 4); g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); [x0 + 16, x1 - 30].forEach((x) => seg(g, [[x, y + 14 * s], [x, FL(h)]], 9, INK)); };
const seated = (g, x, h, o) => fig(g, { x, y: FL(h), s: S(h), ...o });
const stood = (g, x, h, o) => fig(g, { x, y: FL(h), s: S(h), ...o });
// ---------- properti ----------
const tikar = (g, x, y, w) => { rr(g, x, y - 16, w, 18, 4); g.fillStyle = '#ff9a3c'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); for (let i = 1; i < 8; i++) seg(g, [[x + w * i / 8, y - 16], [x + w * i / 8, y + 2]], 3, '#d9702a'); };
const bantal = (g, x, y, k = 1) => { g.save(); g.translate(x, y); g.scale(k, k); rr(g, -38, -32, 76, 34, 16); g.fillStyle = '#fffdf5'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); g.restore(); };
const tenda = (g, x, y, s, col) => { g.save(); g.translate(x, y); g.scale(s, s); poly(g, [[-90, 0], [0, -110], [90, 0]], col); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); poly(g, [[-22, 0], [0, -56], [22, 0]], shade(col, -0.45)); seg(g, [[0, -110], [0, -130]], 6, INK); g.restore(); };
const rantang = (g, x, y, n, s = 1) => { g.save(); g.translate(x, y); g.scale(s, s); for (let i = 0; i < n; i++) { rr(g, -34, -30 - i * 30, 68, 28, 6); g.fillStyle = ['#e63946', '#ffd166', '#2ec4b6', '#ff8a5b'][i % 4]; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); } g.restore(); };
const kompor = (g, x, y, tl, s = 1) => { g.save(); g.translate(x, y); g.scale(s, s); rr(g, -46, -30, 92, 30, 8); g.fillStyle = '#9fb7d8'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); for (let i = -1; i <= 1; i++) { const f = 12 + Math.sin(tl * 14 + i * 2) * 4; poly(g, [[i * 16 - 8, -30], [i * 16, -30 - f - 12], [i * 16 + 8, -30]], '#46d2ff'); } rr(g, -28, -78, 56, 44, 8); g.fillStyle = '#fffdf5'; g.fill(); g.stroke(); g.restore();
  for (let i = 0; i < 3; i++) { const k = (tl * 0.6 + i * 0.33) % 1; g.save(); g.globalAlpha = 0.6 * (1 - k); circle(g, x + (i - 1) * 14 + Math.sin(tl * 3 + i) * 6, y - 90 * s - k * 80, 11 + k * 12, '#ffffff'); g.restore(); } };
const botol = (g, x, y, rot = 0) => { g.save(); g.translate(x, y); g.rotate(rot); rr(g, -20, -46, 40, 92, 12); g.fillStyle = '#9fe0ff'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); rr(g, -13, -62, 26, 18, 4); g.fillStyle = '#e63946'; g.fill(); g.stroke(); g.restore(); };
const faceBg = (g, w, h, col) => { g.fillStyle = col; g.fillRect(0, 0, w, h); dots(g, w, h, P().a, 0.4, 22, 4); };
const face = (g, w, h, who, o = {}) => bigFace(g, w * 0.5, h * 0.62, Math.min(w * 0.34, h * 0.42), { outfit: who, blink: 0, rimSide: who === HASAN ? 1 : -1, ...o });

const box2 = (g, x, y, w, h, fill, rot = 0, r = 14) => { g.save(); g.translate(x, y); g.rotate(rot); rr(g, -w / 2 + 9, -h / 2 + 11, w, h, r); g.fillStyle = INK; g.fill(); rr(g, -w / 2, -h / 2, w, h, r); g.fillStyle = fill; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke(); g.restore(); };
const sticker2 = (g, str, x, y, size, col, rot = 0) => { g.save(); g.translate(x, y); g.rotate(rot); g.font = `900 ${size}px "${FONTS.ui}"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = size * 0.17; g.strokeStyle = INK; g.strokeText(str, 8, 10); g.fillStyle = INK; g.fillText(str, 8, 10); g.strokeText(str, 0, 0); g.fillStyle = col; g.fillText(str, 0, 0); g.restore(); };
// SAMPUL: dua bapak di bangku depan loket tertutup, dua tenda. Judul di pita tengah (aman crop 3:4); gambar di bawah y=820.
registerShot('c01', { draw(g) { const c = P(), H = 1100; g.fillStyle = SKY.siang; g.fillRect(0, 0, 1080, 1920); dots(g, 1080, 700, '#ffffff', 0.45, 30, 4); g.save(); g.translate(0, 720); g.beginPath(); g.rect(0, 0, 1080, 1200); g.clip(); bgKel(g, 1080, H, 0.4, { time: 'siang', cal: false }); g.fillStyle = shade('#b8a98f', 0); g.fillRect(0, FL(H), 1080, 600);
  bench(g, 20, 590, H); seated(g, 130, H, { outfit: DEDI, pose: breathe(POSES.sit, 0.3, 0.5, 1), expr: 'determined', look: [0.9, 0] }); seated(g, 440, H, { outfit: HASAN, facing: -1, pose: breathe(POSES.sit, 0.3, 0.5, 2), expr: 'determined', look: [-0.9, 0] });
  tenda(g, 700, FL(H) - 4, 1.9, '#2ec4b6'); tenda(g, 930, FL(H) - 4, 1.2, '#ffd166'); g.restore(); speed(g, 540, 1100, 1080, 1400, 0.2, 0.15, 26);
  box2(g, 540, 250, 560, 120, c.c, -0.02); sticker2(g, 'RAKA', 470, 236, 86, c.hot, -0.02); text(g, 'FILM PENDEK', 650, 282, { size: 30, color: INK, font: FONTS.ui, weight: 900, align: 'center' });
  sticker2(g, 'SIAPA PALING', 540, 470, 112, c.paper, -0.04); sticker2(g, 'SABAR?', 540, 640, 170, c.hot, 0.025);
  box2(g, 540, 1790, 700, 96, c.paper, -0.015); text(g, 'LOMBA SABAR', 540, 1792, { size: 44, color: INK, font: FONTS.ui, weight: 900, align: 'center' }); } });
