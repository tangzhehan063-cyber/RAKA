// 01_pintu.js (v2 sinematik): "Masuk Kamar, Lupa Mau Ngapain". Gaya GrowKaz: cahaya kulkas sebagai sumber utama, rim light, latar depan buram,
// riset dengan diagram blueprint yang berbeda tiap beat (denah, ingatan, film strip, timbangan, grafik datar, dua kepala). Warna dari mood()/S().
import { E, V, S, registerShot, layer, blurLayer, veil, mood, backdrop, ease, prog, clamp, lerp, wordTime, alpha, shade, mix, glow, rr, seg, circle, ring, poly, linGrad, text, FONTS, shake } from '/engine/core.js';
import { drawFigure, POSES, breathe, bigFace, posesAt, walkPose } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import * as UI from '/engine/ui2d.js';
import { HERO } from '../cast.js';

const rel = (w, info, fb) => (wordTime(w, info.shot.start - 0.1) ?? info.shot.start + fb) - info.shot.start;
const pop = (t, at, d = 0.28) => ease.outBack(prog(t, at, at + d));
const GYk = () => E.H * 0.68;
const FRZ = { c: '#bcd4ff' };

// ---------- dapur malam: kulkas = sumber cahaya utama ----------
function kulkas(g, M, x, GY, k) {   // x = tengah, k = bukaan 0..1
  const w = 360, h = 760, top = GY - h, left = x - w / 2;
  rr(g, left + 8, top + 8, w, h, 14); g.fillStyle = shade(M.dark, -0.4); g.fill();
  rr(g, left, top, w, h, 14); g.fillStyle = shade(M.wall, 0.35); g.fill();
  if (k > 0.02) {   // isi kulkas bercahaya
    rr(g, left + 22, top + 22, w - 44, h - 44, 8); g.fillStyle = linGrad(g, 0, top, 0, GY, [M.practical, shade(M.practical, -0.25)]); g.fill();
    for (let i = 1; i < 4; i++) seg(g, [[left + 22, top + 22 + i * (h - 44) / 4], [left + w - 22, top + 22 + i * (h - 44) / 4]], 6, alpha(M.dark, 0.55));
    circle(g, left + 110, top + 140, 30, shade(M.practical, 0.3)); rr(g, left + 200, top + 300, 90, 60, 10); g.fillStyle = alpha(M.dark, 0.35); g.fill(); circle(g, left + 120, top + 500, 36, alpha(M.dark, 0.3));
  }
  const dw = lerp(w, 56, ease.inOut(k)); rr(g, left, top, dw, h, 12); g.fillStyle = shade(M.wall, 0.18); g.fill(); g.strokeStyle = shade(M.dark, -0.2); g.lineWidth = 4; g.stroke();
  if (k < 0.45) { rr(g, left + dw - 40, top + 330, 14, 170, 7); g.fillStyle = shade(M.dark, 0.1); g.fill(); }
}
function dapur(g, t, cam, o = {}) {
  const M = mood('interiorCool'), GY = GYk(), FX_X = E.W * 0.74, kb = o.kulkas ?? 0;
  layer(g, cam, 0.5, (g) => {   // dinding + jendela malam + pintu ke kamar
    g.fillStyle = linGrad(g, 0, 0, 0, GY, [shade(M.wall, -0.45), shade(M.wall, -0.15), M.wall]); g.fillRect(-E.W, -E.H, E.W * 3, GY + E.H + 4);
    FX.windowFrame(g, { x: 330, y: GY - 1050, w: 330, h: 420, cols: 2, rows: 2, frame: shade(M.dark, -0.2), bar: 10 }, (g, x, y, w, h) => { backdrop(g, M.sky, [x, y, w, h]); FX.stars(g, t * 0.2, { area: [x, y, w, h * 0.7], count: 30 }); g.fillStyle = alpha(M.practical, 0.5); for (let i = 0; i < 9; i++) g.fillRect(x + 20 + i * 34, y + h - 40 - (i % 4) * 14, 12, 20 + (i % 4) * 14); });
    glow(g, 495, GY - 840, 300, M.key, 0.1);
    rr(g, 20, GY - 640, 230, 640, 8); g.fillStyle = shade(M.dark, -0.6); g.fill(); g.strokeStyle = alpha(M.key, 0.22); g.lineWidth = 6; g.stroke();   // ambang pintu ke kamar (gelap)
    FX.counter(g, { x: 280, y: GY, w: 330, h: 300, color: shade(M.wall, -0.35), top: shade(M.wall, 0.05), doors: 3 });
    rr(g, 300, GY - 960 + 300, 280, 110, 8); g.fillStyle = shade(M.wall, -0.3); g.fill();   // lemari gantung
  });
  layer(g, cam, 0.85, (g) => { kulkas(g, M, FX_X, GY, kb); });
  layer(g, cam, 0.9, (g) => {   // lantai
    g.fillStyle = linGrad(g, 0, GY, 0, GY + 700, [shade(M.floor, 0.1), shade(M.dark, -0.1)]); g.fillRect(-E.W, GY, E.W * 3, E.H * 2); FX.floorLines(g, GY, GY + 700, 'rgba(0,0,0,.3)', 0.07);
    if (kb > 0.05) { FX.pool(g, FX_X - 280, GY + 60, 520, 90, M.practical, 0.35 * kb); }
  });
  if (kb > 0.05) { glow(g, FX_X - 60, GY - 380, 520, M.practical, 0.35 * kb); FX.lightCone(g, FX_X - 130, GY - 380, { angle: Math.PI * 0.97, spread: 0.6, len: 1000, color: M.practical, a: 0.22 * kb }); }
  return { GY, M, FX_X };
}
const rimR = (M) => ({ color: M.practical, dir: [1, -0.2], w: 4.5 });
const dimas = (g, o, M) => drawFigure(g, { s: 2.5, facing: 1, outfit: HERO, rim: rimR(M), shadow: true, ...o });
const fgBlur = (g, M, t, side = 1) => blurLayer(g, 12, (g) => { const x = side > 0 ? E.W + 40 : -40; rr(g, x - 200, E.H * 0.25, 280, E.H * 0.5, 120); g.fillStyle = shade(M.dark, -0.55); g.fill(); });

// ---------- helper diagram blueprint ----------
const UIc = () => S().ui;
const bpText = (g, str, x, y, size, col, a = 1) => text(g, str, x, y, { size, color: col || UIc().cream, font: FONTS.ui, weight: 900, align: 'center', alpha: a, glow: 10, glowColor: alpha(col || UIc().cream, 0.4) });
const plan = (g, t, cy, sc, doorWall, k) => {   // denah atas; doorWall true = dua ruang berpintu, false = satu ruang
  const ui = UIc(), W = 880 * sc, H = 330 * sc, x0 = E.W / 2 - W / 2, y0 = cy - H / 2;
  g.strokeStyle = ui.blueprint; g.lineWidth = 5; g.lineJoin = 'round'; g.strokeRect(x0, y0, W, H);
  if (doorWall) { const mx = E.W / 2; seg(g, [[mx, y0], [mx, cy - 50 * sc]], 5, ui.blueprint); seg(g, [[mx, cy + 50 * sc], [mx, y0 + H]], 5, ui.blueprint); g.strokeStyle = ui.gold; g.lineWidth = 4; g.beginPath(); g.arc(mx, cy - 50 * sc, 100 * sc, Math.PI / 2, Math.PI * 0.05, true); g.stroke(); text(g, 'KAMAR', x0 + W * 0.25, y0 + 36 * sc, { size: 30 * sc, color: alpha(ui.text, 0.8), font: FONTS.ui, weight: 900 }); text(g, 'DAPUR', x0 + W * 0.75, y0 + 36 * sc, { size: 30 * sc, color: alpha(ui.text, 0.8), font: FONTS.ui, weight: 900 }); }
  else text(g, 'SATU RUANGAN', E.W / 2, y0 + 36 * sc, { size: 30 * sc, color: alpha(ui.text, 0.8), font: FONTS.ui, weight: 900 });
  const px0 = x0 + 60 * sc, px1 = x0 + W - 60 * sc, p = ease.inOut(k); g.setLineDash([14, 12]); seg(g, [[px0, cy], [lerp(px0, px1, p), cy]], 5, ui.gold); g.setLineDash([]);
  circle(g, lerp(px0, px1, p), cy, 14, ui.gold); return { px0, px1, x0, y0, W, H };
};
const icon = (g, kind, x, y, s, col, a = 1) => { g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(s, s); g.strokeStyle = col; g.lineWidth = 5; g.lineJoin = 'round'; g.lineCap = 'round';
  if (kind === 'gelas') { g.beginPath(); g.moveTo(-26, -34); g.lineTo(-20, 30); g.lineTo(20, 30); g.lineTo(26, -34); g.closePath(); g.stroke(); }
  else if (kind === 'kunci') { g.beginPath(); g.arc(-16, 0, 16, 0, 6.3); g.stroke(); seg(g, [[0, 0], [38, 0]], 5, col); seg(g, [[28, 0], [28, 14]], 5, col); seg(g, [[38, 0], [38, 14]], 5, col); }
  else { g.strokeRect(-26, -32, 52, 64); seg(g, [[-26, -14], [26, -14]], 5, col); } g.restore(); };
const ITEMS = ['gelas', 'kunci', 'buku'];

// ---------- adegan ----------
// s01 0-2.6: INSERT macro lantai: kaki melewati ambang, cahaya kulkas tumpah dari dapur
registerShot('s01', { draw(g, t, info) { const M = mood('interiorCool'), cam = { z: 1.08, x: lerp(-60, 60, t / 2.6), y: 120 };
  layer(g, cam, 0.5, (g) => { g.fillStyle = linGrad(g, 0, 0, 0, E.H, [shade(M.wall, -0.5), shade(M.dark, -0.2)]); g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3); });
  layer(g, cam, 0.9, (g) => { const y = 1180; g.fillStyle = linGrad(g, 0, y, 0, E.H + 200, [shade(M.floor, 0.1), shade(M.dark, -0.3)]); g.fillRect(-E.W, y, E.W * 3, E.H); FX.floorLines(g, y, E.H + 200, 'rgba(0,0,0,.35)', 0.07);
    g.fillStyle = shade(M.dark, -0.5); g.fillRect(E.W / 2 - 18, y, 36, E.H); FX.pool(g, E.W * 0.75, y + 280, 800, 240, M.practical, 0.5); FX.pool(g, E.W * 0.75, y + 120, 420, 120, M.practical, 0.3); });
  glow(g, E.W * 0.85, 760, 700, M.practical, 0.28); FX.lightCone(g, E.W * 0.95, 700, { angle: Math.PI * 0.98, spread: 0.7, len: 1300, color: M.practical, a: 0.2 });
  const k = ease.inOut(prog(t, 0.1, 2.4)), x = lerp(120, 940, k), x2 = lerp(-40, 760, ease.inOut(prog(t, 0.45, 2.4))), l1 = Math.max(0, Math.sin(k * Math.PI * 3)) * 70, l2 = Math.max(0, Math.sin(prog(t, 0.45, 2.4) * Math.PI * 3)) * 70;
  const shoe = (xx, ll, c) => { seg(g, [[xx - 30, 780], [xx, 1260 - ll]], 74, shade(M.dark, -0.5)); seg(g, [[xx + 24, 790], [xx + 28, 1240 - ll]], 5, alpha(M.rim, 0.5)); rr(g, xx - 62, 1250 - ll, 160, 76, 34); g.fillStyle = shade(M.dark, -0.55); g.fill(); seg(g, [[xx + 30, 1262 - ll], [xx + 92, 1262 - ll]], 6, alpha(M.rim, 0.7)); };
  shoe(x2, l2); shoe(x, l1); FX.dust(g, t, { count: 40, color: M.practical, a: 0.3 }); } });

// s01b 2.6-4.6: denah atas: tiga langkah, satu pintu
registerShot('s01b', { draw(g, t, info) { UI.blueprint(g, {}); const ui = UIc(), k = prog(t, 0.1, 1.7), tp = rel('pintu', info, 1.0);
  const P = plan(g, t, 940, 1, true, k);
  [0, 1, 2].forEach((i) => { const kk = pop(t, 0.15 + i * 0.4, 0.22); if (kk > 0) { const x = lerp(P.px0, P.px1, (i + 0.5) / 3); g.save(); g.translate(x, 940 - 90); g.scale(kk, kk); circle(g, 0, 0, 34, ui.gold); text(g, String(i + 1), 0, 4, { size: 38, color: ui.bpBg, font: FONTS.ui, weight: 900, align: 'center' }); g.restore(); } });
  UI.callout(g, t, { at: [E.W / 2, 940 - 50], to: [E.W / 2 + 190, 640], str: 'PINTU', start: tp - 0.1 }); bpText(g, 'TIGA LANGKAH', E.W / 2, 560, 56, ui.gold, pop(t, 0.15, 0.25)); } });

// s02 4.6-7.6: buka kulkas lebar-lebar (cahaya tumpah, rim dari kulkas)
registerShot('s02', { draw(g, t, info) { const k = ease.inOut(prog(t, 0.5, 1.9)), cam = { z: 1 + 0.07 * ease.inOut(t / 3), x: 40 - 50 * t / 3 };
  const { GY, M } = dapur(g, t, cam, { kulkas: k });
  layer(g, cam, 1, (g) => { dimas(g, { x: E.W * 0.38, y: GY, pose: breathe(posesAt(t, [[0, 'stand'], [0.5, 'reach']], 0.35), t, 0.5, 1.5), expr: k > 0.7 ? 'surprised' : 'neutral' }, M); });
  fgBlur(g, M, t, -1); FX.dust(g, t, { count: 50, color: M.practical, a: 0.3 }); FX.lensStreak(g, E.W * 0.7, GY - 380, E.W, M.practical, 0.18 * k); } });

// s03 7.6-9.5: bigFace Dimas diam, wajah disinari kulkas
registerShot('s03', { draw(g, t, info) { const M = mood('interiorCool'); blurLayer(g, 14, (g) => dapur(g, t, { z: 1.5, x: 120, y: -140 }, { kulkas: 1 })); veil(g, M.dark, 0.4);
  const r = 330 * (1 + 0.04 * t); bigFace(g, E.W * 0.45, E.H * 0.52, r, { outfit: HERO, expr: 'worried', look: [0.4, 0], rimColor: M.practical, rimSide: 1 }); glow(g, E.W * 0.9, E.H * 0.5, 600, M.practical, 0.25);
  const tt = rel('diam', info, 0.9); if (t > tt - 0.2) UI.bigLine(g, t - (tt - 0.2), { str: '...', dur: 1.8, y: E.H * 0.86, size: 100 }); } });

// s04 9.5-14.3: mau ngambil apa tadi? FREEZE (flash) + hening
registerShot('s04', { draw(g, t, info) { const tF = 1.45, tt = Math.min(t, tF), M = mood('interiorCool'), cam = { z: 1.06, x: 20 };
  const { GY } = dapur(g, tt, cam, { kulkas: 1 });
  layer(g, cam, 1, (g) => dimas(g, { x: E.W * 0.38, y: GY, pose: posesAt(tt, [[0, 'reach'], [0.6, 'shrug']], 0.35), expr: 'thinking' }, M));
  UI.bubble(g, E.W * 0.38 + 230, GY - 680, { w: 260, h: 150, str: '?' }); const bp = pop(tt, 0.2, 0.3);
  text(g, 'MAU NGAMBIL APA TADI?', E.W / 2, 330, { size: 64, color: UIc().cream, font: FONTS.ui, weight: 900, align: 'center', alpha: bp, glow: 18, glowColor: alpha(M.practical, 0.5) });
  if (t > tF) { const a = ease.out(prog(t, tF, tF + 0.25)); g.save(); g.globalAlpha = 0.9 * (1 - prog(t, tF, tF + 0.12)); g.fillStyle = '#fff'; g.fillRect(0, 0, E.W, E.H); g.restore(); veil(g, FRZ.c, 0.16 * a); veil(g, '#0a1224', 0.38 * a);
    FX.rings(g, E.W * 0.38, GY - 480, t - tF, { count: 3, r0: 80, r1: 520, speed: 0.5, color: '#cfe0ff', a: 0.4 }); FX.dust(g, 0.5, { count: 60, color: '#cfe0ff', a: 0.5 });
    text(g, 'TERPUTUS', E.W / 2, 440, { size: 120, color: UIc().accent, font: FONTS.ui, weight: 900, align: 'center', alpha: a, glow: 30, glowColor: alpha(UIc().accent, 0.6) });
    const tp = prog(t, tF + 1.4, tF + 2.6); text(g, 'KENAPA LUPA?'.slice(0, Math.floor(tp * 12) + 0), E.W / 2, 540, { size: 56, color: UIc().cream, font: FONTS.ui, weight: 900, align: 'center' }); } } });

// s05 14.3-17.4: eksperimen: dua denah, sama jauh
registerShot('s05', { draw(g, t, info) { UI.blueprint(g, {}); const ui = UIc(), td = rel('dua', info, 1.4);
  text(g, 'EKSPERIMEN', E.W / 2, 300, { size: 84, color: ui.gold, font: FONTS.ui, weight: 900, align: 'center', glow: 18, glowColor: alpha(ui.gold, 0.5), alpha: pop(t, 0.1, 0.3) });
  g.save(); g.globalAlpha = pop(t, 0.4, 0.3); plan(g, t, 700, 0.9, true, 0); g.restore(); g.save(); g.globalAlpha = pop(t, td - 0.2, 0.3); plan(g, t, 1080, 0.9, false, 0); g.restore();
  UI.dimension(g, t, { x1: E.W / 2 - 360, y1: 1330, x2: E.W / 2 + 360, y2: 1330, str: 'SAMA JAUH', start: td + 0.2 }); } });

// s05b 17.4-20.6: dua tokoh garis berjalan: lewat pintu vs satu ruangan
registerShot('s05b', { draw(g, t, info) { UI.blueprint(g, {}); const ui = UIc(), k = ease.inOut(prog(t, 0.2, 2.6));
  const A = plan(g, t, 700, 0.9, true, k), B = plan(g, t, 1080, 0.9, false, k);
  UI.lineFigure(g, { x: lerp(A.px0, A.px1, k), y: 700 + 60, s: 0.55, pose: walkPose(t * 6), color: ui.cream }); UI.lineFigure(g, { x: lerp(B.px0, B.px1, k), y: 1080 + 60, s: 0.55, pose: walkPose(t * 6), color: ui.cream });
  const q = pop(t, 2.0, 0.3); text(g, 'LALU: DITANYA INGATAN', E.W / 2, 1350, { size: 54, color: ui.gold, font: FONTS.ui, weight: 900, align: 'center', alpha: q, glow: 14, glowColor: alpha(ui.gold, 0.5) }); } });

// s06 20.6-25.3: ingatan benda: tiga benda, satu jalur utuh, jalur berpintu memudar (bukan batang)
registerShot('s06', { draw(g, t, info) { UI.blueprint(g, {}); const ui = UIc(), tb = rel('buruk', info, 3.4);
  const col = (cx, ttl, fade, k) => { if (k <= 0) return; g.save(); g.globalAlpha = k; bubble(g, cx, 760, 400, 520); text(g, ttl, cx, 440, { size: 44, color: ui.cream, font: FONTS.ui, weight: 900, align: 'center' });
    ITEMS.forEach((it, i) => { const f = fade[i]; icon(g, it, cx - 100 + (i % 2) * 200, 640 + Math.floor(i / 2) * 230, 1.8, ui.gold, f); if (f < 0.6) text(g, '?', cx - 100 + (i % 2) * 200 + 36, 640 + Math.floor(i / 2) * 230 - 40, { size: 56, color: ui.accent, font: FONTS.ui, weight: 900, align: 'center', alpha: 1 - f }); }); g.restore(); };
  function bubble(g, x, y, w, h) { rr(g, x - w / 2, y - h / 2, w, h, 60); g.fillStyle = alpha(ui.bpBg, 0.6); g.fill(); g.strokeStyle = ui.blueprint; g.lineWidth = 4; g.stroke(); }
  const fd = ease.out(prog(t, 1.3, 2.8)); col(300, 'SATU RUANGAN', [1, 1, 1], pop(t, 0.2, 0.3)); col(780, 'SETELAH PINTU', [1 - 0.15 * fd, 1 - 0.55 * fd, 1 - 0.7 * fd], pop(t, 1.0, 0.3));
  text(g, 'INGAT HAL DARI RUANGAN SEBELUMNYA', E.W / 2, 300, { size: 40, color: ui.text, font: FONTS.ui, weight: 900, align: 'center', alpha: pop(t, 0.1, 0.25) });
  UI.callout(g, t, { at: [780, 1020], to: [640, 1260], str: 'CENDERUNG LEBIH BURUK', start: tb - 0.2 }); } });

// s07 25.3-29.0: penjelasan: pintu = ganti adegan (film strip)
registerShot('s07', { draw(g, t, info) { UI.blueprint(g, {}); const ui = UIc(), tg = rel('ganti', info, 1.6);
  text(g, 'PENJELASAN (DUGAAN)', E.W / 2, 280, { size: 52, color: ui.gold, font: FONTS.ui, weight: 900, align: 'center', alpha: pop(t, 0.1, 0.25) });
  const y = 760, off = lerp(0, -330, ease.inOut(prog(t, tg - 0.3, tg + 0.6))); g.save(); g.translate(off, 0);
  rr(g, -200, y - 270, 1700, 540, 10); g.fillStyle = shade(ui.bpBg, 0.2); g.fill(); g.strokeStyle = ui.blueprint; g.lineWidth = 4; g.stroke();
  for (let i = 0; i < 12; i++) { rr(g, -170 + i * 140, y - 252, 60, 34, 6); g.fillStyle = ui.bpBg; g.fill(); rr(g, -170 + i * 140, y + 218, 60, 34, 6); g.fill(); }
  [['ADEGAN 1', 'KAMAR', 0], ['ADEGAN 2', 'DAPUR', 1]].forEach(([a, b, i]) => { const x = 130 + i * 680; rr(g, x, y - 200, 560, 400, 12); g.fillStyle = alpha(ui.blueprint, 0.1 + 0.12 * i); g.fill(); g.strokeStyle = ui.blueprint; g.lineWidth = 3; g.stroke(); text(g, a, x + 280, y - 150, { size: 38, color: ui.gold, font: FONTS.ui, weight: 900, align: 'center' }); text(g, b, x + 280, y + 10, { size: 70, color: ui.cream, font: FONTS.ui, weight: 900, align: 'center' }); });
  g.restore(); seg(g, [[E.W / 2, y - 320], [E.W / 2, y + 320]], 4, ui.accent); text(g, 'PINTU = GANTI ADEGAN DI KEPALA', E.W / 2, 1220, { size: 46, color: ui.gold, font: FONTS.ui, weight: 900, align: 'center', alpha: pop(t, tg, 0.3), glow: 14, glowColor: alpha(ui.gold, 0.5) }); } });

// s08 29.0-32.0: katanya balik ke ruangan awal bikin ingat: Dimas berjalan balik
registerShot('s08', { draw(g, t, info) { const k = ease.inOut(prog(t, 0.1, 2.4)), cam = { z: 1.04, x: lerp(120, -120, k) };
  const { GY, M } = dapur(g, t, cam, { kulkas: 0.2 }); layer(g, cam, 1, (g) => dimas(g, { x: lerp(E.W * 0.62, E.W * 0.12, k), y: GY, facing: -1, pose: walkPose(t * 7.5), expr: 'smile' }, M));
  fgBlur(g, M, t, 1); const ti = rel('ingat', info, 2.0); if (t > ti - 0.2) UI.bubble(g, E.W * 0.34, GY - 800, { w: 300, h: 160, str: 'INGAT!' }); text(g, 'KATANYA: BALIK = INGAT', E.W / 2, 240, { size: 52, color: UIc().cream, font: FONTS.ui, weight: 900, align: 'center', alpha: pop(t, 0.1, 0.25), glow: 14, glowColor: alpha(M.practical, 0.5) }); } });

// s09 32.0-34.1: di salah satu eksperimen, nggak: berhenti di ambang, tetap lupa
registerShot('s09', { draw(g, t, info) { const M = mood('interiorCool'), cam = { z: 1.06, x: -110 }; const { GY } = dapur(g, t, cam, { kulkas: 0.2 }); veil(g, FRZ.c, 0.07);
  layer(g, cam, 1, (g) => dimas(g, { x: E.W * 0.12, y: GY, facing: 1, pose: breathe(POSES.shrug, t, 0.5, 2), expr: 'thinking' }, M)); fgBlur(g, M, t, 1);
  UI.bubble(g, E.W * 0.12 + 200, GY - 780, { w: 220, h: 140, str: '?' }); text(g, 'DI SATU EKSPERIMEN: TETAP LUPA', E.W / 2, 240, { size: 46, color: UIc().cream, font: FONTS.ui, weight: 900, align: 'center', alpha: pop(t, 0.2, 0.3) }); } });

// s10 34.1-35.9: tapi buktinya campur: timbangan seimbang goyang
registerShot('s10', { draw(g, t, info) { UI.blueprint(g, {}); const ui = UIc(), cx = E.W / 2, cy = 820, tilt = Math.sin(t * 5) * 0.12 * (1 - prog(t, 0.2, 1.7)) + Math.sin(t * 3) * 0.03;
  seg(g, [[cx, cy + 420], [cx, cy - 40]], 10, ui.blueprint); seg(g, [[cx - 140, cy + 430], [cx + 140, cy + 430]], 10, ui.blueprint);
  g.save(); g.translate(cx, cy - 40); g.rotate(tilt); seg(g, [[-380, 0], [380, 0]], 10, ui.gold);
  [[-380, 'ADA EFEK', 0], [380, 'NGGAK ADA', 1]].forEach(([x, lab, i]) => { g.save(); g.translate(x, 0); g.rotate(-tilt); seg(g, [[0, 0], [-90, 200]], 4, ui.blueprint); seg(g, [[0, 0], [90, 200]], 4, ui.blueprint); rr(g, -130, 200, 260, 40, 20); g.fillStyle = alpha(ui.blueprint, 0.25); g.fill(); g.strokeStyle = ui.blueprint; g.lineWidth = 4; g.stroke(); text(g, lab, 0, 146, { size: 40, color: ui.cream, font: FONTS.ui, weight: 900, align: 'center' }); g.restore(); }); g.restore();
  text(g, 'BUKTI CAMPUR', E.W / 2, 330, { size: 110, color: ui.accent, font: FONTS.ui, weight: 900, align: 'center', glow: 26, glowColor: alpha(ui.accent, 0.6), alpha: pop(t, 0.1, 0.3) }); } });

// s11 35.9-39.4: percobaan lain: grafik datar
registerShot('s11', { draw(g, t, info) { UI.blueprint(g, {}); const ui = UIc(), te = rel('efek', info, 2.2), x0 = 130, x1 = 950, y0 = 1130, y1 = 520, p = ease.out(prog(t, 0.3, 2.0));
  text(g, 'PERCOBAAN LAIN', E.W / 2, 300, { size: 64, color: ui.cream, font: FONTS.ui, weight: 900, align: 'center', alpha: pop(t, 0.1, 0.25) });
  seg(g, [[x0, y0], [x1, y0]], 4, ui.blueprint); seg(g, [[x0, y0], [x0, y1]], 4, ui.blueprint); text(g, 'INGATAN', x0, y1 - 26, { size: 32, color: ui.text, font: FONTS.ui, weight: 900, align: 'left' }); text(g, 'SATU RUANGAN        LEWAT PINTU', E.W / 2, y0 + 56, { size: 30, color: ui.text, font: FONTS.ui, weight: 900, align: 'center' });
  g.strokeStyle = ui.gold; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= 80; i++) { const u = (i / 80) * p, x = lerp(x0 + 60, x1 - 40, u), y = 820 + Math.sin(i * 1.7) * 10 + Math.sin(i * 0.5) * 6; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  g.setLineDash([10, 12]); seg(g, [[x0 + 60, 820], [x1 - 40, 820]], 3, alpha(ui.accent, 0.8)); g.setLineDash([]);
  text(g, 'EFEK PINTU: NGGAK KETEMU', E.W / 2, 960, { size: 52, color: ui.accent, font: FONTS.ui, weight: 900, align: 'center', alpha: pop(t, te - 0.1, 0.3), glow: 14, glowColor: alpha(ui.accent, 0.5) }); } });

// s12 39.4-44.7: catatan: yang diukur ingatan benda, bukan niat
registerShot('s12', { draw(g, t, info) { UI.blueprint(g, {}); const ui = UIc(), tb = rel('benda', info, 3.0), tn = rel('lupa', info, 4.2);
  text(g, 'SATU CATATAN', E.W / 2, 280, { size: 66, color: ui.gold, font: FONTS.ui, weight: 900, align: 'center', alpha: pop(t, 0.1, 0.25) });
  const head = (x, y, ttl, a) => { g.save(); g.globalAlpha = a; text(g, ttl, x + 30, y - 190, { size: 38, color: ui.gold, font: FONTS.ui, weight: 900, align: 'center' }); UI.bubble(g, x + 30, y - 40, { w: 400, h: 230, color: 'rgba(14,52,40,0.92)', dots: false }); UI.lineFigure(g, { x: x - 20, y: y + 380, s: 0.8, pose: POSES.stand, color: ui.cream }); g.restore(); };
  head(300, 640, 'YANG DIUKUR', pop(t, tb - 0.4, 0.3)); const a1 = pop(t, tb - 0.2, 0.3); icon(g, 'gelas', 250, 600, 1.4, ui.gold, a1); icon(g, 'kunci', 360, 610, 1.1, ui.gold, a1); icon(g, 'buku', 440, 600, 0.9, ui.gold, a1); text(g, 'INGATAN BENDA', 330, 1210, { size: 40, color: ui.cream, font: FONTS.ui, weight: 900, align: 'center', alpha: a1 });
  head(780, 640, 'LUPA MAU NGAPAIN', pop(t, tn - 0.4, 0.3)); const a2 = pop(t, tn - 0.2, 0.3); text(g, '?', 810, 650, { size: 150, color: ui.accent, font: FONTS.ui, weight: 900, align: 'center', alpha: a2 }); text(g, 'BEDA, BELUM TENTU SAMA', 810, 1210, { size: 36, color: ui.cream, font: FONTS.ui, weight: 900, align: 'center', alpha: a2 });
  g.setLineDash([10, 12]); seg(g, [[460, 800], [650, 800]], 4, alpha(ui.gold, pop(t, tn, 0.3))); g.setLineDash([]); } });

// s13 44.7-46.4: LANJUT: flash lalu kulkas menutup, cahaya mengecil
registerShot('s13', { draw(g, t, info) { const k = 1 - ease.inOut(prog(t, 0.3, 1.2)), cam = { z: 1.05 - 0.04 * t / 1.7, x: 30 }; const { GY, M } = dapur(g, t, cam, { kulkas: k });
  layer(g, cam, 1, (g) => dimas(g, { x: E.W * 0.4, y: GY, pose: posesAt(t, [[0, 'reach'], [0.9, 'stand']], 0.3), expr: 'neutral', rim: { color: M.practical, dir: [1, -0.2], w: 4.5 * (0.4 + 0.6 * k) } }, M));
  text(g, 'LANJUT', E.W / 2, 300, { size: 130, color: UIc().cream, font: FONTS.ui, weight: 900, align: 'center', alpha: (1 - prog(t, 1.0, 1.4)) * pop(t, 0.05, 0.25), glow: 24, glowColor: alpha(M.practical, 0.6) }); } });

// s14 46.4-49.0: insert macro: gelas kosong di meja, disinari jendela
registerShot('s14', { draw(g, t, info) { const M = mood('interiorCool'), cam = { z: 1.1 + 0.05 * t / 2.6, x: -20 };
  blurLayer(g, 12, (g) => dapur(g, t, { z: 1.4, x: -200, y: 60 }, { kulkas: 0.1 })); veil(g, M.dark, 0.5);
  layer(g, cam, 1, (g) => { const gx = E.W * 0.5, gy = E.H * 0.62; FX.pool(g, gx, gy + 60, 460, 60, M.key, 0.3); rr(g, 100, gy + 40, 880, 40, 10); g.fillStyle = shade(M.floor, 0.1); g.fill();
    poly(g, [[gx - 110, gy - 300], [gx + 110, gy - 300], [gx + 86, gy + 40], [gx - 86, gy + 40]], alpha('#bfe9ff', 0.28)); g.strokeStyle = alpha(M.rim, 0.9); g.lineWidth = 6; g.beginPath(); g.moveTo(gx - 110, gy - 300); g.lineTo(gx - 86, gy + 40); g.lineTo(gx + 86, gy + 40); g.lineTo(gx + 110, gy - 300); g.stroke(); glow(g, gx, gy - 140, 360, M.key, 0.25 * pop(t, 0.3, 0.5)); });
  FX.dust(g, t, { count: 40, color: M.key, a: 0.4 }); text(g, 'GELAS KOSONG', E.W / 2, 330, { size: 62, color: UIc().cream, font: FONTS.ui, weight: 900, align: 'center', alpha: pop(t, 0.4, 0.3) }); } });

// s15 49.0-51.6: bigFace: air!
registerShot('s15', { draw(g, t, info) { const M = mood('interiorCool'); blurLayer(g, 14, (g) => dapur(g, t, { z: 1.6, x: 80, y: -160 }, { kulkas: 0.1 })); veil(g, M.dark, 0.35);
  bigFace(g, E.W / 2, E.H * 0.55, 320 * (1 + 0.04 * t), { outfit: HERO, expr: 'happy', look: [0, -0.15], rimColor: M.key, rimSide: -1 }); FX.rings(g, E.W / 2, E.H * 0.2, t, { count: 2, r0: 20, r1: 220, color: UIc().gold, a: 0.5 });
  UI.bigLine(g, t, { str: 'AIR!', dur: 2.6, y: E.H * 0.2, size: 170 }); } });

// s16 51.6-53.9: nggak tahu gara-gara pintu atau bukan
registerShot('s16', { draw(g, t, info) { const cam = { z: 1.05, x: 10 + 20 * t / 2.3 }; const { GY, M } = dapur(g, t, cam, { kulkas: 0.15 });
  layer(g, cam, 1, (g) => dimas(g, { x: E.W * 0.5, y: GY, pose: breathe(POSES.shrug, t, 0.5, 2), expr: 'thinking' }, M)); fgBlur(g, M, t, -1);
  UI.bubble(g, E.W * 0.5 + 200, GY - 780, { w: 330, h: 170, str: 'PINTU?' }); const tb = rel('bukan', info, 1.8); if (t > tb - 0.3) UI.bubble(g, E.W * 0.22, GY - 860, { w: 380, h: 170, str: 'ATAU BUKAN?' }); } });

// s17 53.9-56.4: insert macro: tangan memegang gelas, air mengisi
registerShot('s17', { draw(g, t, info) { const M = mood('interiorCool'); blurLayer(g, 12, (g) => dapur(g, t, { z: 1.5, x: 120, y: 40 }, { kulkas: 1 })); veil(g, M.dark, 0.28);
  const fill = ease.out(prog(t, 0.3, 1.8)), gx = E.W * 0.45, gy = E.H * 0.6;
  seg(g, [[gx + 260, gy + 130], [E.W + 300, gy + 330]], 150, shade(M.dark, -0.5)); seg(g, [[gx + 360, gy + 170], [E.W + 300, gy + 330]], 190, HERO.color);
  poly(g, [[gx - 120, gy - 300], [gx + 120, gy - 300], [gx + 94, gy + 120], [gx - 94, gy + 120]], alpha('#bfe9ff', 0.25)); poly(g, [[gx - 112 + 18 * (1 - fill), gy - 300 + 420 * (1 - fill)], [gx + 112 - 18 * (1 - fill), gy - 300 + 420 * (1 - fill)], [gx + 94, gy + 120], [gx - 94, gy + 120]], alpha('#8fd8ff', 0.7));
  g.strokeStyle = alpha(M.practical, 0.95); g.lineWidth = 6; g.beginPath(); g.moveTo(gx - 120, gy - 300); g.lineTo(gx - 94, gy + 120); g.lineTo(gx + 94, gy + 120); g.lineTo(gx + 120, gy - 300); g.stroke();
  circle(g, gx + 150, gy - 20, 80, shade(M.dark, -0.5)); for (let i = 0; i < 4; i++) circle(g, gx + 96, gy - 150 + i * 62, 26, shade(M.dark, -0.5)); glow(g, E.W * 0.85, gy, 500, M.practical, 0.3);
  text(g, 'GELASNYA DI TANGAN', E.W / 2, 330, { size: 56, color: UIc().cream, font: FONTS.ui, weight: 900, align: 'center', alpha: pop(t, 0.2, 0.3) }); FX.dust(g, t, { count: 40, color: M.practical, a: 0.3 }); } });

// s18 56.4-59.2: wide: pintu kulkas masih terbuka; Dimas berjalan pergi membawa gelas
registerShot('s18', { draw(g, t, info) { const k = ease.inOut(prog(t, 0.3, 2.6)), cam = { z: 1 - 0.04 * ease.inOut(t / 2.8), x: lerp(0, -60, k) }; const { GY, M } = dapur(g, t, cam, { kulkas: 1 });
  layer(g, cam, 1, (g) => { const x = lerp(E.W * 0.42, E.W * 0.12, k); dimas(g, { x, y: GY, facing: -1, pose: walkPose(t * 7), expr: 'smile' }, M); });
  fgBlur(g, M, t, 1); FX.dust(g, t, { count: 60, color: M.practical, a: 0.35 }); FX.lensStreak(g, E.W * 0.72, GY - 380, E.W, M.practical, 0.22);
  const tp = rel('pintu', info, 0.3); text(g, 'PINTU KULKASNYA?', E.W / 2, 300, { size: 70, color: UIc().cream, font: FONTS.ui, weight: 900, align: 'center', alpha: pop(t, tp - 0.1, 0.3), glow: 16, glowColor: alpha(M.practical, 0.5) }); const tk = rel('kebuka', info, 1.6); text(g, 'MASIH KEBUKA', E.W / 2, 400, { size: 70, color: UIc().gold, font: FONTS.ui, weight: 900, align: 'center', alpha: pop(t, tk - 0.1, 0.3), glow: 16, glowColor: alpha(UIc().gold, 0.5) }); } });
