// sets/lot.js: halaman parkir minimarket malam hujan (2D) + motor + helper. Warna dari mood()/S().
import { E, V, S, mood, layer, backdrop, wordTime, ease, prog, clamp, lerp, alpha, shade, mix, glow, rr, seg, circle, ring, poly, linGrad, text, FONTS, rng } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';

export const rel = (w, info, fb) => (wordTime(w, info.shot.start - 0.1) ?? info.shot.start + fb) - info.shot.start;
export const pop = (t, at, d = 0.28) => ease.outBack(prog(t, at, at + d));
export const GYL = () => E.H * 0.69;

export function lot(g, t, cam, o = {}) {
  const M = mood(o.mood || 'night'), GY = GYL(), CX = E.W / 2;
  layer(g, cam, 0.12, (g) => {   // langit hujan + kota jauh
    backdrop(g, M.sky); FX.clouds(g, { y: 140, h: 360, color: M.fog, a: 0.16, seed: 4 });
    FX.skyline(g, { x: -E.W, y: GY - 560, w: E.W * 3, minH: 90, maxH: 360, color: shade(M.dark, 0.05), windowColor: alpha(M.practical, 0.45), lit: 0.14, seed: 11 });
  });
  layer(g, cam, 0.55, (g) => {   // minimarket + pos + tiang lampu
    const top = GY - 720, left = -220, w = 880;
    g.fillStyle = linGrad(g, 0, top, 0, GY, [shade(M.wall, -0.2), shade(M.wall, -0.45)]); g.fillRect(left, top, w, GY - top + 6);
    g.fillStyle = shade(M.dark, -0.2); g.fillRect(left, top - 20, w, 26);
    const wy = top + 170, wh = 400;   // etalase kaca menyala
    g.fillStyle = linGrad(g, 0, wy, 0, wy + wh, [M.practical, shade(M.practical, -0.35)]); g.fillRect(left + 40, wy, w - 80, wh);
    for (let i = 0; i < 4; i++) { g.fillStyle = alpha(M.dark, 0.5); g.fillRect(left + 40, wy + 90 + i * 80, w - 80, 8); } for (let i = 0; i < 18; i++) { g.fillStyle = alpha(shade(M.dark, i % 3 * 0.1), 0.6); g.fillRect(left + 70 + i * 44, wy + 60 + (i % 4) * 80, 20, 30); }
    seg(g, [[left + 40 + (w - 80) / 2, wy], [left + 40 + (w - 80) / 2, wy + wh]], 8, shade(M.dark, -0.3));
    rr(g, left + 200, top + 30, 480, 100, 14); g.fillStyle = shade(M.dark, -0.3); g.fill(); text(g, 'MINIMART', left + 440, top + 82, { size: 66, color: M.practical, font: FONTS.ui, weight: 900, glow: 20, glowColor: alpha(M.practical, 0.6) });
    glow(g, left + w / 2, wy + wh / 2, 720, M.practical, 0.16);
    const px = 760, pw = 250, ph = 330;   // pos parkir
    rr(g, px, GY - ph, pw, ph, 8); g.fillStyle = shade(M.wall, -0.5); g.fill(); g.fillStyle = shade(M.dark, -0.4); g.beginPath(); g.moveTo(px - 30, GY - ph); g.lineTo(px + pw / 2, GY - ph - 70); g.lineTo(px + pw + 30, GY - ph); g.closePath(); g.fill();
    g.fillStyle = M.practical; g.fillRect(px + 40, GY - ph + 70, 110, 100); glow(g, px + 95, GY - ph + 120, 200, M.practical, 0.35); seg(g, [[px + 40, GY - ph + 120], [px + 150, GY - ph + 120]], 5, shade(M.dark, -0.3));
    const lx = 1010; seg(g, [[lx, GY], [lx, GY - 760]], 14, shade(M.dark, 0.1)); seg(g, [[lx, GY - 760], [lx - 90, GY - 790]], 12, shade(M.dark, 0.1)); circle(g, lx - 94, GY - 786, 22, M.practical);
    glow(g, lx - 94, GY - 786, 330, M.practical, 0.5); FX.lightCone(g, lx - 94, GY - 780, { angle: Math.PI * 0.5, spread: 0.7, len: 900, color: M.practical, a: 0.2 });
  });
  layer(g, cam, 0.9, (g) => {   // aspal basah + pantulan
    g.fillStyle = linGrad(g, 0, GY, 0, GY + 700, [shade(M.floor, 0.08), shade(M.dark, -0.3)]); g.fillRect(-E.W, GY, E.W * 3, E.H * 2);
    FX.floorLines(g, GY, GY + 700, 'rgba(0,0,0,.35)', 0.07);
    g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = linGrad(g, 0, GY, 0, GY + 420, [alpha(M.practical, 0.22), alpha(M.practical, 0)]); g.fillRect(-100, GY, 780, 420); g.fillStyle = linGrad(g, 0, GY, 0, GY + 520, [alpha(M.practical, 0.26), alpha(M.practical, 0)]); g.fillRect(880, GY, 160, 520); g.restore();
    FX.pool(g, 920, GY + 90, 460, 70, M.practical, 0.28);
  });
  return { GY, M, CX };
}
export const rain = (g, t, o = {}) => FX.rain(g, t, { count: 320, a: 0.3, ...o });

// motor tampak samping menghadap kanan: kind vario (scooter putih) / supra (bebek tua) / nmax (scooter hitam)
export function motor(g, x, y, s, kind, o = {}) {
  const M = mood('night'), col = kind === 'vario' ? '#e9eff6' : kind === 'supra' ? '#8a2f2a' : '#171a22', rimC = o.rim || M.rim, tilt = o.tilt || 0;
  g.save(); g.translate(x, y); g.rotate(tilt); g.scale(s, s);
  const wheel = (cx) => { circle(g, cx, -52, 52, '#0b0c12'); ring(g, cx, -52, 52, 5, alpha(rimC, 0.55)); circle(g, cx, -52, 24, shade(col, -0.45)); circle(g, cx, -52, 8, '#0b0c12'); };
  wheel(-96); wheel(96);
  if (kind === 'supra') { seg(g, [[-96, -52], [-40, -120], [30, -120], [96, -52]], 12, shade(col, -0.2)); rr(g, -130, -140, 100, 30, 12); g.fillStyle = '#16151c'; g.fill(); rr(g, -50, -160, 110, 70, 18); g.fillStyle = col; g.fill(); seg(g, [[70, -110], [78, -200]], 12, shade(col, -0.2)); }
  else { rr(g, -140, -150, 170, 82, 36); g.fillStyle = col; g.fill(); rr(g, -150, -170, 120, 30, 14); g.fillStyle = shade(col, -0.35); g.fill(); poly(g, [[34, -62], [58, -200], [92, -204], [104, -62]], col); }
  seg(g, [[72, -200], [48, -236], [104, -232]], 9, shade('#2a2d38', -0.2)); seg(g, [[60, -236], [44, -282]], 6, shade('#2a2d38', -0.1)); rr(g, 22, -306, 40, 28, 8); g.fillStyle = shade(M.dark, -0.2); g.fill();
  if (o.crack) { seg(g, [[28, -300], [44, -288], [38, -280], [56, -274]], 3, alpha(M.rim, 0.9)); }
  circle(g, 104, -176, 17, o.light ?? M.practical); if (o.light !== false) glow(g, 106, -176, 90, M.practical, 0.5);
  rr(g, -150, -88, 70, 30, 6); g.fillStyle = '#e8d84a'; g.fill(); text(g, o.plate || 'B 4821 KXA', -115, -73, { size: 15, color: '#14121a', font: FONTS.ui, weight: 900 });
  seg(g, [[-125, -150], [28, -150]], 4, alpha(rimC, 0.6)); g.restore();
}
export const clockFace = (g, x, y, r, mins, c) => {   // mins = menit sejak 00:00
  const M = mood('night'); circle(g, x, y, r + 8, '#0b0d14'); circle(g, x, y, r, '#e9edf4'); ring(g, x, y, r, r * 0.05, '#14161f');
  for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; seg(g, [[x + Math.cos(a) * r * 0.82, y + Math.sin(a) * r * 0.82], [x + Math.cos(a) * r * 0.93, y + Math.sin(a) * r * 0.93]], r * 0.04, '#14161f'); }
  const am = (mins % 60) / 60 * Math.PI * 2 - Math.PI / 2, ah = ((mins / 60) % 12) / 12 * Math.PI * 2 - Math.PI / 2;
  seg(g, [[x, y], [x + Math.cos(am) * r * 0.78, y + Math.sin(am) * r * 0.78]], r * 0.05, '#14161f'); seg(g, [[x, y], [x + Math.cos(ah) * r * 0.5, y + Math.sin(ah) * r * 0.5]], r * 0.08, '#14161f'); circle(g, x, y, r * 0.07, '#d64a33'); };
export const bubble2 = (g, x, y, w, lines, side, k, size = 40) => { if (k <= 0) return; const S2 = S(), lh = size * 1.3, h = lines.length * lh + 50;
  g.save(); g.translate(x, y); g.scale(k, k); rr(g, -w / 2, -h / 2, w, h, 30); g.fillStyle = 'rgba(244,239,230,0.96)'; g.fill();
  poly(g, side === 'l' ? [[-w / 2 + 50, h / 2 - 4], [-w / 2 + 24, h / 2 + 36], [-w / 2 + 90, h / 2 - 4]] : [[w / 2 - 50, h / 2 - 4], [w / 2 - 24, h / 2 + 36], [w / 2 - 90, h / 2 - 4]], 'rgba(244,239,230,0.96)');
  lines.forEach((l, i) => text(g, l, 0, -h / 2 + 25 + lh * (i + 0.5), { size, color: '#1c1a24', font: FONTS.ui, weight: 800, align: 'center' })); g.restore(); };
