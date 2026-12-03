// 02_komik.js: "Lomba Sabar" sebagai KOMIK BERGERAK v2. Setiap panel = panel(scene, letters): 22% atas = pita lettering (teks), 78% bawah = gambar.
// Aturan anti-bug (lihat brand/cek-bug.md "Kode adegan"): teks hanya di pita, tokoh duduk SELALU di atas bangku, warna kostum tidak boleh sama dengan ink kepala.
import { registerShot, ease, prog, lerp, alpha, shade, rr, seg, circle, ring, poly, text, FONTS, rng } from '/engine/core.js';
import { POSES, breathe, posesAt, bigFace } from '/engine/rig2d.js';
import { INK, P, pop, fig, dots, speed, sfxT, makeWebtoon, panel, lettering } from '../sets/webtoon.js';
import { ROWS } from '../sets/rows.js';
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

// ---------- panel: panel(scene, letters) ----------
const c_ = () => P();
const PAN = {};
PAN.p1 = panel((g, tl, w, h) => { bgKel(g, w, h, tl, { time: 'subuh' }); bench(g, w * 0.06, w * 0.46, h); seated(g, w * 0.22, h, { outfit: DEDI, pose: sit(tl, 1), expr: 'neutral', look: [0.9, 0] }); },
  lettering({ narr: 'JAM 05.00', sfx: [{ t: 'TUTUP', size: 80, at: 0.9 }] }));
PAN.p2 = panel((g, tl, w, h) => { g.fillStyle = c_().b; g.fillRect(0, 0, w, h); dots(g, w, h, c_().a, 0.5, 24, 4); g.fillStyle = '#e9d9b4'; g.fillRect(w * 0.08, h * 0.06, w * 0.84, h * 0.88); g.lineWidth = 8; g.strokeStyle = INK; g.strokeRect(w * 0.08, h * 0.06, w * 0.84, h * 0.88);
  g.fillStyle = '#7a8696'; g.fillRect(w * 0.16, h * 0.2, w * 0.68, h * 0.4); g.strokeRect(w * 0.16, h * 0.2, w * 0.68, h * 0.4); for (let i = 0; i < 9; i++) seg(g, [[w * 0.16, h * (0.215 + i * 0.043)], [w * 0.84, h * (0.215 + i * 0.043)]], 5, alpha(INK, 0.45));
  const k = pop(tl, 0.9, 0.3); g.save(); g.translate(w * 0.7, h * 0.78); g.scale(k, k); rr(g, -40, -52, 80, 104, 4); g.fillStyle = '#fffdf5'; g.fill(); g.lineWidth = 5; g.stroke(); g.fillStyle = c_().hot; g.fillRect(-40, -52, 80, 26); text(g, 'MINGGU', 0, 10, { size: 17, color: c_().hot, font: FONTS.ui, weight: 900 }); g.restore(); },
  lettering({ sfx: [{ t: 'TUTUP', size: 76, at: 0.3 }] }));
PAN.p3 = panel((g, tl, w, h) => { faceBg(g, w, h, c_().a); face(g, w, h, DEDI, { expr: 'neutral', look: [0.5, 0.05], blink: (tl % 2.2 > 2.0) ? 1 : 0 }); }, lettering({ bub: { lines: ['...'], thought: true, tail: 'l', at: 0.6, size: 40 } }));
PAN.p4 = panel((g, tl, w, h) => { bgKel(g, w, h, tl, { time: 'subuh' }); bench(g, w * 0.04, w * 0.5, h); seated(g, w * 0.16, h, { outfit: DEDI, pose: sit(tl, 1), expr: 'neutral', look: [0.9, 0] }); const x = lerp(-40, w * 0.36, ease.out(prog(tl, 0.1, 0.9)));
  if (tl < 0.9) stood(g, x, h, { outfit: HASAN, pose: breathe(POSES.stand, tl, 0.2, 2), expr: 'neutral', look: [0.9, 0] }); else seated(g, x, h, { outfit: HASAN, pose: sit(tl, 2), expr: 'neutral', look: [0.9, 0] }); },
  lettering({ narr: '5 MENIT KEMUDIAN', sfx: [{ t: 'DUK', size: 80, at: 0.9, col: P().blue }] }));
PAN.p5 = panel((g, tl, w, h) => { faceBg(g, w, h, c_().d); face(g, w, h, DEDI, { expr: 'determined', look: [1, 0] }); [0, 1, 2].forEach((i) => { const k = pop(tl, 0.5 + i * 0.25, 0.2); if (k > 0) { g.save(); g.translate(w * (0.18 + i * 0.1), h * 0.14); g.scale(k, k); seg(g, [[0, 0], [0, 46]], 8, INK); g.restore(); } }); }, lettering({ narr: 'HITUNG' }));
PAN.p6 = panel((g, tl, w, h) => { faceBg(g, w, h, c_().c); face(g, w, h, HASAN, { expr: 'determined', look: [-1, 0] }); [0, 1].forEach((i) => { const k = pop(tl, 0.7 + i * 0.25, 0.2); if (k > 0) { g.save(); g.translate(w * (0.18 + i * 0.1), h * 0.14); g.scale(k, k); seg(g, [[0, 0], [0, 46]], 8, INK); g.restore(); } }); }, lettering({ sfx: [{ t: '?!', size: 90, at: 1.6 }] }));
PAN.p7 = panel((g, tl, w, h) => { bgKel(g, w, h, tl, { time: 'pagi', cal: false }); const k = ease.out(prog(tl, 0.4, 1.1)); tikar(g, w * 0.04, FL(h) + 2, w * 0.7 * k); stood(g, w * 0.16 + w * 0.5 * k * 0, h, { outfit: DEDI, pose: posesAt(tl, [[0, 'kneel'], [1.2, 'kneel']], 0.2), expr: 'smirk', look: [1, 0.2] }); },
  lettering({ narr: 'JAM 07.00', sfx: [{ t: 'SREEET', size: 70, at: 0.5, col: P().blue }] }));
PAN.p8 = panel((g, tl, w, h) => { bgKel(g, w, h, tl, { time: 'pagi', cal: false }); bench(g, w * 0.04, w * 0.62, h); seated(g, w * 0.2, h, { outfit: HASAN, pose: sit(tl, 2), expr: 'smirk' }); const seatY = FL(h) - SEAT * S(h) + 6, y = lerp(-20, seatY, ease.in(prog(tl, 0.3, 0.8))); bantal(g, w * 0.46, y, 1.0); },
  lettering({ sfx: [{ t: 'PLUK', size: 90, at: 0.8 }] }));
PAN.p9 = panel((g, tl, w, h) => { bgKel(g, w, h, tl, { time: 'siang', cal: false }); const k = ease.outBack(prog(tl, 0.35, 0.65)); tenda(g, w * 0.3, FL(h), 1.1 * k, '#ffd166'); stood(g, w * 0.1, h, { outfit: DEDI, pose: breathe(POSES.reach, tl, 0.3, 1), expr: 'determined' }); },
  lettering({ narr: 'JAM 09.00', sfx: [{ t: 'BRUK!', size: 100, at: 0.7 }] }));
PAN.p10 = panel((g, tl, w, h) => { bgKel(g, w, h, tl, { time: 'siang', cal: false }); tenda(g, w * 0.1, FL(h), 0.7, '#ffd166'); const k = ease.outBack(prog(tl, 0.3, 0.7)); tenda(g, w * 0.46, FL(h) + 6, 2.4 * k, '#2ec4b6'); stood(g, w * 0.9, h, { outfit: HASAN, facing: -1, pose: breathe(POSES.cheer, tl, 0.4, 2), expr: 'smirk' }); speed(g, w * 0.5, h * 0.5, w, h, tl, 0.25, 26); },
  lettering({ sfx: [{ t: 'BRUUUK!!', size: 120, at: 0.6, trem: 9 }] }));
PAN.p11 = panel((g, tl, w, h) => { bgKel(g, w, h, tl, { time: 'siang', cal: false }); bench(g, w * 0.04, w * 0.5, h); seated(g, w * 0.2, h, { outfit: DEDI, pose: posesAt(tl, [[0, 'sit'], [0.6, 'holdFront']], 0.3), expr: 'smile' }); const k = pop(tl, 0.5, 0.25); g.save(); g.translate(w * 0.34, FL(h) - SEAT * S(h) - 34); g.scale(k, k); rr(g, -34, -18, 68, 36, 6); g.fillStyle = '#e63946'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); rr(g, -30, -26, 60, 14, 6); g.fillStyle = '#fffdf5'; g.fill(); g.stroke(); g.restore(); },
  lettering({ narr: 'JAM 12.00', sfx: [{ t: 'NYAM', size: 80, at: 0.9 }] }));
PAN.p12 = panel((g, tl, w, h) => { bgKel(g, w, h, tl, { time: 'siang', cal: false }); bench(g, w * 0.4, w * 0.98, h); seated(g, w * 0.82, h, { outfit: HASAN, facing: -1, pose: sit(tl, 2), expr: 'smirk' }); rantang(g, w * 0.6, FL(h) - SEAT * S(h) + 6, Math.min(4, 1 + Math.floor(tl * 2.2)), 1.2); },
  lettering({ sfx: [{ t: 'GLUDUK', size: 90, at: 0.5, trem: 6 }] }));
PAN.p13 = panel((g, tl, w, h) => { bgKel(g, w, h, tl, { time: 'sore', cal: false }); tenda(g, w * 0.14, FL(h), 0.9, '#ffd166'); tenda(g, w * 0.36, FL(h), 1.5, '#2ec4b6'); tikar(g, w * 0.02, FL(h) + 14, w * 0.4); for (let i = 0; i < 3; i++) { const k = (tl * 0.25 + i * 0.3) % 1; text(g, 'zzz', w * (0.2 + i * 0.1), h * 0.3 - k * 50, { size: 30, color: INK, font: FONTS.ui, weight: 900, alpha: 1 - k }); } },
  lettering({ narr: 'LOKET TETAP TUTUP' }));
PAN.p14 = panel((g, tl, w, h) => { bgKel(g, w, h, tl, { time: 'sore', cal: false }); bench(g, w * 0.02, w * 0.5, h); const cough = { ...POSES.sit, hF: [24, -150], eF: [18, -118] }; seated(g, w * 0.2, h, { outfit: DEDI, pose: tl > 0.4 ? cough : sit(tl, 1), rot: tl > 0.4 ? Math.sin(tl * 24) * 0.04 * (1 - prog(tl, 0.4, 1.6)) : 0, expr: 'worried' }); },
  lettering({ sfx: [{ t: 'UHUK!', size: 100, at: 0.5, trem: 8 }] }));
PAN.p15 = panel((g, tl, w, h) => { bgKel(g, w, h, tl, { time: 'sore', cal: false }); bench(g, w * 0.02, w * 0.9, h); seated(g, w * 0.18, h, { outfit: DEDI, pose: sit(tl, 1), expr: 'worried', look: [1, 0] }); const give = { ...POSES.sit, eF: [34, -112], hF: [70, -118] }; seated(g, w * 0.7, h, { outfit: HASAN, facing: -1, pose: tl > 0.3 ? give : sit(tl, 2), expr: 'smirk' }); const k = pop(tl, 0.5, 0.25); botol(g, w * 0.7 - 70 * S(h) * 1, FL(h) - 118 * S(h) - 10, 0.1 * k); },
  lettering({ sfx: [{ t: 'NIH', size: 80, at: 0.6, col: P().blue }] }));
PAN.p16 = panel((g, tl, w, h) => { faceBg(g, w, h, c_().hot); speed(g, w / 2, h * 0.55, w, h, tl, 0.35, 34); face(g, w, h, DEDI, { expr: 'angry', look: [0.6, 0] }); const k = pop(tl, 0.3, 0.2); g.save(); g.translate(w * 0.84, h * 0.5); g.scale(k, k); g.rotate(-0.15); rr(g, -34, -60, 68, 110, 14); g.fillStyle = '#ffe3c0'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.restore(); },
  lettering({ sfx: [{ t: 'TIDAK!', size: 80, at: 0.4, col: P().paper }] }));
PAN.p17 = panel((g, tl, w, h) => { faceBg(g, w, h, c_().d); face(g, w, h, DEDI, { expr: tl > 0.5 ? 'happy' : 'worried', look: [0.6, 0.2] }); botol(g, w * 0.84, h * 0.58, 0.2 - ease.out(prog(tl, 0, 0.6)) * 0.4); }, lettering({ sfx: [{ t: 'GLEK', size: 90, at: 0.6 }] }));
PAN.p18 = panel((g, tl, w, h) => { bgKel(g, w, h, tl, { time: 'malam', cal: false }); bench(g, w * 0.04, w * 0.36, h); bench(g, w * 0.64, w * 0.96, h); kompor(g, w * 0.5, FL(h), tl, 1.3);
  seated(g, w * 0.16, h, { outfit: DEDI, pose: posesAt(tl, [[0, 'sit'], [1.5, 'talk'], [3.5, 'sit']], 0.3), expr: 'smile' }); seated(g, w * 0.84, h, { outfit: HASAN, facing: -1, pose: posesAt(tl, [[0, 'sit'], [2.5, 'talk'], [4.5, 'sit']], 0.3), expr: 'smile' });
  [[0.18, 1.4, CUCU], [0.8, 3.4, { ...CUCU, color: '#46d2ff' }]].forEach(([x, at, o]) => { const a = pop(tl, at, 0.3); if (a > 0) { g.save(); g.translate(w * x, 58); g.scale(a * 0.8, a * 0.8); rr(g, -56, -48, 112, 96, 40); g.fillStyle = '#fffdf5'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); fig(g, { x: 0, y: 40, s: 0.28, outfit: o, pose: POSES.cheer, expr: 'happy', rim: null, shadow: false }); g.restore(); } }); },
  lettering({ narr: 'MALAM' }));
PAN.p19 = panel((g, tl, w, h) => { bgKel(g, w, h, tl, { time: 'malam', lit: true, cal: false }); bench(g, w * 0.04, w * 0.46, h); seated(g, w * 0.14, h, { outfit: DEDI, pose: sit(tl, 1), expr: 'surprised', look: [1, 0] }); seated(g, w * 0.32, h, { outfit: HASAN, pose: sit(tl, 2), expr: 'surprised', look: [1, 0] }); speed(g, w * 0.7, h * 0.5, w, h, tl, 0.3, 30); },
  lettering({ sfx: [{ t: 'KLIK!', size: 110, at: 0.05, trem: 9 }] }));
PAN.p20 = panel((g, tl, w, h) => { bgKel(g, w, h, tl, { time: 'malam', lit: true, cal: false }); bench(g, w * 0.04, w * 0.46, h); stood(g, w * 0.14, h, { outfit: DEDI, pose: posesAt(tl, [[0, 'sit'], [0.15, 'stand']], 0.2), expr: 'surprised', look: [1, 0] }); stood(g, w * 0.32, h, { outfit: HASAN, pose: posesAt(tl, [[0, 'sit'], [0.15, 'stand']], 0.2), expr: 'surprised', look: [1, 0] }); },
  lettering({ sfx: [{ t: 'HUP!', size: 100, at: 0.15 }] }));
PAN.p21 = panel((g, tl, w, h) => { faceBg(g, w, h, c_().a); face(g, w, h, DEDI, { expr: 'determined', look: [1, 0], tilt: Math.sin(tl * 5) * 0.03 * (1 - prog(tl, 0, 1.2)) }); }, lettering({ narr: 'MERAPIKAN PECI' }));
PAN.p22 = panel((g, tl, w, h) => { faceBg(g, w, h, c_().b); face(g, w, h, HASAN, { expr: 'determined', look: [-1, 0], tilt: Math.sin(tl * 5) * 0.03 * (1 - prog(tl, 0, 1.2)) }); }, lettering({ narr: 'MERAPIKAN BAJU' }));
PAN.p23 = panel((g, tl, w, h) => { bgKel(g, w, h, tl, { time: 'malam', lit: true, cal: false }); stood(g, w * 0.1, h, { outfit: DEDI, pose: POSES.stand, expr: 'surprised', look: [1, 0] }); stood(g, w * 0.26, h, { outfit: HASAN, pose: POSES.stand, expr: 'surprised', look: [1, 0] }); const k = ease.outBack(prog(tl, 0.4, 0.4)); stood(g, lerp(w * 0.9, w * 0.8, k), h, { outfit: PETUGAS, facing: -1, pose: tl < 1 ? POSES.stand : breathe(POSES.crossArms, tl, 0.3, 3), expr: 'neutral' }); },
  lettering({ bub: { lines: ['?'], tail: 'r', at: 1.2, size: 60 } }));
PAN.p24 = panel((g, tl, w, h) => { bgKel(g, w, h, tl, { time: 'malam', lit: true, cal: false }); const bx = w * 0.5, wx = bx + (w - bx) * 0.1, ww = (w - bx) * 0.62, wy = h * 0.36, wh = h * 0.3, k = ease.out(prog(tl, 0.4, 1.0)); g.save(); g.translate(wx + ww / 2, wy + wh / 2); g.rotate(-0.04); g.scale(0.7 * k, 0.7 * k); rr(g, -90, -62, 180, 124, 4); g.fillStyle = '#fffdf5'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); for (let i = 0; i < 4; i++) seg(g, [[-60, -34 + i * 24], [50 - (i % 2) * 36, -34 + i * 24]], 5, alpha(INK, 0.3)); g.restore();
  stood(g, w * 0.88, h, { outfit: PETUGAS, facing: -1, pose: tl < 1.6 ? POSES.reach : POSES.stand, expr: 'neutral' }); stood(g, w * 0.1, h, { outfit: DEDI, pose: POSES.stand, look: [1, 0] }); stood(g, w * 0.26, h, { outfit: HASAN, pose: POSES.stand, look: [1, 0] }); },
  lettering({ sfx: [{ t: 'TEK', size: 90, at: 0.9, col: P().blue }] }));
PAN.p25 = panel((g, tl, w, h) => { faceBg(g, w, h, c_().d); const eyeK = ease.inOut(prog(tl, 0.3, 2.2)); face(g, w, h, DEDI, { expr: 'neutral', look: [lerp(-0.9, 0.9, eyeK), 0] }); }, lettering({ narr: 'MEMBACA PELAN' }));
PAN.p26 = panel((g, tl, w, h) => { faceBg(g, w, h, c_().c); const eyeK = ease.inOut(prog(tl, 0.2, 2.6)); face(g, w, h, HASAN, { expr: 'neutral', look: [lerp(-0.9, 0.9, eyeK * 0.8), 0] }); }, lettering({ narr: 'LEBIH PELAN LAGI' }));
// p27: punchline tersembunyi. Pita atas + bagian atas kertas terlihat saat 'peek'; baris besar "TUTUP." ada di bagian bawah, terbuka oleh gulir.
PAN.p27 = panel((g, tl, w, h) => { const c = c_(); g.fillStyle = c.a; g.fillRect(0, 0, w, h); dots(g, w, h, c.c, 0.5, 22, 4.2); speed(g, w / 2, h * 0.6, w, h, tl, 0.3, 40); g.save(); g.translate(w / 2, h * 0.5); g.rotate(-0.025); rr(g, -w * 0.42 + 9, -h * 0.44 + 11, w * 0.84, h * 0.88, 8); g.fillStyle = INK; g.fill(); rr(g, -w * 0.42, -h * 0.44, w * 0.84, h * 0.88, 8); g.fillStyle = '#fffdf5'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
  seg(g, [[-w * 0.3, -h * 0.3], [w * 0.3, -h * 0.3]], 6, alpha(INK, 0.25)); seg(g, [[-w * 0.3, -h * 0.22], [w * 0.2, -h * 0.22]], 6, alpha(INK, 0.2)); const k = pop(tl, 1.0, 0.3); g.save(); g.scale(k, k); text(g, 'TUTUP.', 0, -h * 0.02, { size: 190, color: c.hot, font: FONTS.ui, weight: 900 }); text(g, 'BUKA HARI SENIN', 0, h * 0.14, { size: 70, color: INK, font: FONTS.ui, weight: 900 }); g.restore(); g.restore(); },
  lettering({ narr: 'PEMBERITAHUAN' }));
PAN.p28 = panel((g, tl, w, h) => { const c = c_(); g.fillStyle = c.b; g.fillRect(0, 0, w, h); dots(g, w, h, c.a, 0.5, 22, 4); g.save(); g.translate(w * 0.5, h * 0.52); g.rotate(-0.03); const u = h / 520; g.scale(u, u); rr(g, -150, -200, 300, 380, 8); g.fillStyle = '#fffdf5'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); g.fillStyle = c.hot; g.fillRect(-150, -200, 300, 110); text(g, 'DESEMBER', 0, -172, { size: 28, color: '#fffdf5', font: FONTS.ui, weight: 900 }); text(g, 'MINGGU', 0, -128, { size: 44, color: '#fffdf5', font: FONTS.ui, weight: 900 }); text(g, '7', 0, -10, { size: 170, color: INK, font: FONTS.ui, weight: 900 }); const k = ease.outBack(prog(tl, 0.7, 1.1)); ring(g, 0, -10, 110 * k, 10, c.hot); g.restore(); },
  lettering({ sfx: [{ t: 'ASTAGA', size: 80, at: 0.9, col: P().paper }] }));
PAN.p29 = panel((g, tl, w, h) => { faceBg(g, w, h, c_().c); face(g, w, h, HASAN, { expr: 'happy', look: [0, 0], tilt: Math.sin(tl * 14) * 0.05 }); }, lettering({ sfx: [{ t: 'HAHAHA', size: 90, at: 0.2, trem: 8 }] }));
PAN.p30 = panel((g, tl, w, h) => { faceBg(g, w, h, c_().d); face(g, w, h, DEDI, { expr: tl > 0.4 ? 'happy' : 'neutral', look: [0, 0], tilt: Math.sin(tl * 14) * 0.05 }); }, lettering({ sfx: [{ t: 'HEHEHE', size: 90, at: 0.5, col: P().blue, trem: 8 }] }));
PAN.p31 = panel((g, tl, w, h) => { bgKel(g, w, h, tl, { time: 'subuh' }); bench(g, w * 0.06, w * 0.46, h); seated(g, w * 0.22, h, { outfit: DEDI, pose: sit(tl, 1), expr: 'neutral', look: [0.9, 0] }); },
  lettering({ narr: 'BESOKNYA · 05.00', sfx: [{ t: 'TUTUP', size: 70, at: 0.9 }] }));
PAN.p32 = panel((g, tl, w, h) => { bgKel(g, w, h, tl, { time: 'subuh' }); bench(g, w * 0.04, w * 0.66, h); seated(g, w * 0.2, h, { outfit: DEDI, pose: sit(tl, 1), expr: 'smile', look: [0.9, 0] }); const k = ease.out(prog(tl, 0.2, 1.6)), x = lerp(w * 1.02, w * 0.5, k);
  const arms = tl < 1.7 ? POSES.holdFront : posesAt(tl - 1.7, [[0, 'holdFront'], [0.3, 'reach']], 0.3); stood(g, x, h, { outfit: HASAN, facing: -1, pose: arms, expr: 'smile' }); [0, 1].forEach((i) => tikar(g, x - 90 + i * 14, FL(h) - 120 * S(h) - i * 20, 110)); },
  lettering({ sfx: [{ t: 'DUA!', size: 100, at: 1.7, trem: 7 }] }));

// ---------- shot: satu per baris strip ----------
const W = makeWebtoon(ROWS, PAN);
ROWS.forEach((_, i) => registerShot(`s${String(i + 1).padStart(2, '0')}`, { draw(g, t, info) { W.strip(g, info.shot.start + t); } }));
