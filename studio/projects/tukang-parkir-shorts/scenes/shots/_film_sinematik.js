// 01_film.js: "Tukang Parkir yang Hafal Semua Motor" (film pendek, GrowKaz sinematik). Cahaya dari lampu minimarket/pos/motor, rim light, latar depan buram, atmosfer hujan.
import { E, V, S, registerShot, layer, blurLayer, veil, mood, backdrop, ease, prog, clamp, lerp, alpha, shade, mix, glow, rr, seg, circle, ring, poly, linGrad, text, FONTS, rng, shake } from '/engine/core.js';
import { drawFigure, POSES, breathe, bigFace, posesAt, walkPose } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import * as UI from '/engine/ui2d.js';
import { PAK, RANI, WARGA } from '../cast.js';
import { lot, rain, motor, clockFace, bubble2, rel, pop, GYL } from '../sets/lot.js';

const M0 = () => mood('night');
const rimL = (M) => ({ color: M.practical, dir: [-1, -0.2], w: 4.5 });   // cahaya dari kiri (minimarket)
const rimR = (M) => ({ color: M.practical, dir: [1, -0.4], w: 4.5 });    // cahaya dari kanan (lampu tiang)
const FG = (g, M, side = 1, k = 1) => blurLayer(g, 12, (g) => { g.save(); g.globalAlpha = k; const x = side > 0 ? E.W + 30 : -30; rr(g, x - 190, E.H * 0.22, 300, E.H * 0.5, 140); g.fillStyle = shade(M.dark, -0.6); g.fill(); g.restore(); });
const plate = (g, x, y, s, str, a = 1) => { g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(s, s); rr(g, -150, -62, 300, 124, 14); g.fillStyle = '#e8d84a'; g.fill(); g.lineWidth = 6; g.strokeStyle = '#14121a'; g.stroke(); text(g, str, 0, 6, { size: 58, color: '#14121a', font: FONTS.ui, weight: 900, align: 'center' }); g.restore(); };
const person = (g, o, M) => drawFigure(g, { s: 3.2, facing: 1, shadow: true, rim: rimL(M), ...o });

// s01 0-3.6: INSERT macro plat basah, dorong menyusuri baris motor
registerShot('s01', { draw(g, t, info) { const M = M0(); const dx = lerp(260, -440, ease.inOut(t / 3.6));
  blurLayer(g, 14, (g) => { lot(g, t, { z: 1.4, x: 200, y: 120 }, {}); }); veil(g, M.dark, 0.5);
  layer(g, { z: 1, x: dx }, 1, (g) => { [['B 4821 KXA', 0], ['AB 3377 TH', 760], ['D 1190 UJ', 1520]].forEach(([p, ox], i) => { plate(g, 540 + ox, 900, 1.6, p, 1); for (let k = 0; k < 14; k++) { const r = rng(i * 20 + k), x = 540 + ox - 220 + r() * 440, y0 = 840 + r() * 120, yy = y0 + ((t * (120 + r() * 160) + r() * 200) % 160); seg(g, [[x, yy], [x + 2, yy + 22]], 4, alpha('#cfe0ff', 0.45)); } glow(g, 540 + ox, 980, 260, M.practical, 0.2); }); });
  FX.rings(g, 540, 900, t, { count: 2, r0: 60, r1: 520, color: M.practical, a: 0.1, speed: 0.35 }); rain(g, t, { count: 160, a: 0.22 }); FX.lensStreak(g, 540, 940, E.W, M.practical, 0.18); } });

// s02 3.6-6.6: 3D establishing: halaman parkir malam, minimarket menyala
function lot3D(T, vario) {
  const M = mood('night'), st = T.stage({ mood: 'night', fov: V(34, 62), fog: [20, 80], keyPos: [-6, 9, 6], keyIntensity: 2.4, ambient: 1.8 }); const { THREE } = T;
  st.add(T.ground(70, 70, shade(M.floor, 0.15), T.tiles(shade(M.floor, 0.2), 6, [14, 14])));
  st.add(T.box(8.4, 5, 0.5, M.wall, -0.4, 2.5, -4)); const w = T.windowPane(6.4, 2.6, { glowColor: M.practical, cols: 4, rows: 1, power: 0.75, interior: true }); w.position.set(-0.4, 1.8, -3.72); st.add(w);
  st.add(T.box(2.2, 0.5, 1.4, M.dark, -0.4, 3.9, -3.5));
  st.add(T.box(2.0, 2.6, 2.0, shade(M.wall, -0.1), 4.6, 1.3, -1.6)); st.add(T.box(2.6, 0.2, 2.6, M.dark, 4.6, 2.7, -1.6)); const hw = T.windowPane(1.1, 0.9, { glowColor: M.practical, cols: 1, rows: 1, power: 1.0 }); hw.position.set(4.6, 1.6, -0.58); st.add(hw);
  for (const x of [-6.5, 6]) { st.add(T.cyl(0.07, 0.09, 5, '#2a2e3a', x, 2.5, 0)); const pl = new THREE.PointLight(0xffd9a0, 40, 18); pl.position.set(x, 4.8, 0.4); st.add(pl); const s2 = T.shaft(2.6, 5, M.practical, 0.07); s2.position.set(x, 2.6, 0); st.add(s2); }
  const pl2 = new THREE.PointLight(0xffd9a0, 30, 14); pl2.position.set(-2.2, 1.6, -2); st.add(pl2);
  const mo = (x, z, c, ry = 0) => { const gp = new THREE.Group(); const w1 = T.cyl(0.36, 0.36, 0.14, '#0b0c12', -0.62, 0.36, 0, 18), w2 = T.cyl(0.36, 0.36, 0.14, '#0b0c12', 0.62, 0.36, 0, 18); w1.rotation.x = Math.PI / 2; w2.rotation.x = Math.PI / 2; gp.add(w1, w2, T.box(1.4, 0.55, 0.4, c, 0, 0.78, 0), T.box(0.45, 0.7, 0.34, c, 0.62, 0.98, 0), T.box(0.8, 0.12, 0.34, '#2a2a33', -0.35, 1.12, 0), T.box(0.1, 0.5, 0.5, '#2a2d38', 0.7, 1.4, 0), T.sphere(0.1, T.basic('#fff1c8'), 0.88, 1.12, 0)); gp.position.set(x, 0, z); gp.rotation.y = ry; return gp; };
  const cols = ['#a43a33', '#2a2f3c', '#cfd5de', '#35508a', '#2a2f3c']; for (let i = 0; i < 5; i++) st.add(mo(-3.4 + i * 1.2, -1.2, cols[i], Math.PI / 2));
  const vm = mo(2.7, -1.2, '#f2f6fb', Math.PI / 2); vm.visible = !!vario; st.add(vm);
  const pak = T.figure3D({ top: 'tshirt', color: '#d64a33', head: 'cap', headColor: '#22202a' }, { rim: M.practical, pose: POSES.stand, s: 1.5 }); pak.position.set(3.6, 0, -0.4); st.add(pak);
  return { stage: st, pak, vm };
}
registerShot('s02', { kind: '3d', init(T) { return lot3D(T, false); }, draw(s, t, info, T) { T.orbit(s.stage.camera, t, { target: [0.4, 1.3, -1.5], radius: V(12, 15), height: [3.4, 2.4], from: -0.5, to: 0.15, dur: info.dur }); },
  overlay(g, t, info, s) { rain(g, t, { count: 260, a: 0.25 }); FX.lensStreak(g, E.W * 0.3, E.H * 0.5, E.W, mood('night').practical, 0.14); } });

// s03 6.6-9.8: Pak Ujang di pos, berdiri sejak sore
registerShot('s03', { draw(g, t, info) { const cam = { z: 1.02 + 0.06 * t / 3.2, x: 40 * t / 3.2 }; const { GY, M } = lot(g, t, cam);
  layer(g, cam, 1, (g) => person(g, { x: E.W * 0.7, y: GY, facing: -1, outfit: PAK, rim: rimL(M), pose: breathe(POSES.relaxed, t, 0.5, 1.5), expr: 'neutral' }, M)); FG(g, M, -1); rain(g, t); FX.dust(g, t, { count: 30, color: M.practical, a: 0.25 }); } });

// s04 9.8-13.0: Vario putih milik Mbak apotek
registerShot('s04', { draw(g, t, info) { const cam = { z: 1.0 + 0.07 * t / 3.2, x: lerp(-60, 40, t / 3.2) }; const { GY, M } = lot(g, t, cam);
  layer(g, cam, 1, (g) => { motor(g, E.W * 0.5, GY + 30, 2.7, 'vario', { plate: 'B 4821 KXA' }); }); 
  blurLayer(g, 8, (g) => { const x = E.W * 0.92, y = GY - 700; rr(g, x - 60, y, 120, 120, 18); g.fillStyle = '#17483a'; g.fill(); seg(g, [[x, y + 26], [x, y + 94]], 16, '#8affc8'); seg(g, [[x - 34, y + 60], [x + 34, y + 60]], 16, '#8affc8'); glow(g, x, y + 60, 160, '#8affc8', 0.45); });
  FG(g, M, 1, 0.8); rain(g, t); } });

// s05 13.0-16.3: top-down: jam 10, parkir paling ujung
registerShot('s05', { draw(g, t, info) { const M = M0(); backdrop(g, [shade(M.floor, 0.05), shade(M.dark, -0.2)]); FX.floorLines(g, 0, E.H, 'rgba(0,0,0,.25)', 0.07);
  const slots = 6, sw = 138, x0 = E.W / 2 - slots * sw / 2, y0 = 700, sh = 360;
  g.strokeStyle = alpha('#dfe8ff', 0.55); g.lineWidth = 6; for (let i = 0; i <= slots; i++) seg(g, [[x0 + i * sw, y0], [x0 + i * sw, y0 + sh]], 6, alpha('#dfe8ff', 0.55)); seg(g, [[x0, y0], [x0 + slots * sw, y0]], 6, alpha('#dfe8ff', 0.55));
  const moto = (cx, cy, col, a = 1) => { g.save(); g.globalAlpha = a; rr(g, cx - 28, cy - 100, 56, 200, 24); g.fillStyle = col; g.fill(); rr(g, cx - 50, cy - 70, 100, 18, 9); g.fillStyle = shade(col, -0.4); g.fill(); circle(g, cx, cy + 90, 12, M.practical); g.restore(); };
  ['#8a2f2a', '#171a22', '#6a7a9a', '#2a3a58', '#171a22'].forEach((c, i) => moto(x0 + i * sw + sw / 2, y0 + sh / 2, c, pop(t, 0.1 + i * 0.07, 0.2)));
  const k = ease.inOut(prog(t, 0.4, 2.2)); const vx = lerp(E.W + 80, x0 + (slots - 1) * sw + sw / 2, k), vy = lerp(y0 + sh + 150, y0 + sh / 2, prog(t, 1.4, 2.4)); moto(vx, vy, '#e9eff6');
  FX.pool(g, x0 + (slots - 1) * sw + sw / 2, y0 + sh / 2, 190, 190, M.practical, 0.35 * ease.out(prog(t, 1.8, 2.6))); clockFace(g, 190, 380, 120, 22 * 60, {}); UI.readout(g, { value: '22:00', x: 190, y: 590, size: 60, align: 'center', a: pop(t, 0.2, 0.3) }); rain(g, t, { count: 200, a: 0.2 }); } });

// s06 16.3-18.3: Supra tua dengan spion retak
registerShot('s06', { draw(g, t, info) { const cam = { z: 1.15 + 0.12 * t / 2, x: lerp(60, 120, t / 2), y: lerp(-40, -140, t / 2) }; const { GY, M } = lot(g, t, cam);
  layer(g, cam, 1, (g) => motor(g, E.W * 0.45, GY + 30, 2.7, 'supra', { plate: 'AB 3377 TH', crack: true })); FG(g, M, -1, 0.7); rain(g, t); FX.rings(g, E.W * 0.55, GY - 900 * 0.9, t, { count: 2, r0: 20, r1: 150, color: M.rim, a: 0.5, speed: 0.8 }); } });

// s07 18.3-21.9: knalpot batuk dua kali
registerShot('s07', { draw(g, t, info) { const M = M0(); blurLayer(g, 12, (g) => lot(g, t, { z: 1.7, x: 260, y: 160 }, {})); veil(g, M.dark, 0.45);
  const ex = E.W * 0.7, ey = E.H * 0.58; rr(g, ex - 240, ey - 40, 360, 80, 40); g.fillStyle = '#1c1d26'; g.fill(); seg(g, [[ex - 230, ey - 22], [ex + 100, ey - 22]], 8, alpha(M.rim, 0.8)); circle(g, ex + 130, ey, 54, '#0c0d12'); ring(g, ex + 130, ey, 54, 6, alpha(M.rim, 0.7));
  [0.9, 1.7].forEach((tp) => { const k = prog(t, tp, tp + 1.2); if (k > 0 && k < 1) { for (let i = 0; i < 6; i++) { const r = 40 + k * 160 + i * 14, x = ex + 150 + k * 300 + i * 34, y = ey - 20 - k * 90 + (i % 2) * 26; circle(g, x, y, r, alpha('#b9c4d6', 0.22 * (1 - k))); } FX.rings(g, ex + 130, ey, t - tp, { count: 2, r0: 60, r1: 420, color: M.rim, a: 0.45 * (1 - k), speed: 1.2 }); } });
  rain(g, t, { count: 180 }); } });

// s08 21.9-24.4: over-the-shoulder: NMAX miring
registerShot('s08', { draw(g, t, info) { const cam = { z: 1.02 + 0.04 * t / 2.5, x: 30 }; const { GY, M } = lot(g, t, cam);
  layer(g, cam, 1, (g) => motor(g, E.W * 0.62, GY + 30, 2.6, 'nmax', { tilt: -0.2, plate: 'D 1190 UJ' }));
  blurLayer(g, 10, (g) => { drawFigure(g, { x: E.W * 0.12, y: GY + 80, s: 4.2, facing: 1, outfit: { ...PAK, color: shade(PAK.color, -0.3) }, pose: POSES.stand, rim: rimL(M), expr: 'neutral', shadow: false }); }); rain(g, t); } });

// s09 24.4-26.0: anak kos sebelah
registerShot('s09', { draw(g, t, info) { const M = M0(); const cam = { z: 1.06, y: lerp(120, -40, t / 1.6) }; backdrop(g, M.sky);
  layer(g, cam, 0.7, (g) => { g.fillStyle = shade(M.wall, -0.45); g.fillRect(120, 300, 840, 1500); for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) { const lit = (r === 1 && c === 1), x = 190 + c * 260, y = 420 + r * 330; g.fillStyle = lit ? M.practical : shade(M.dark, -0.1); g.fillRect(x, y, 200, 240); if (lit) { glow(g, x + 100, y + 120, 300, M.practical, 0.4); circle(g, x + 100, y + 110, 40, shade(M.dark, -0.5)); rr(g, x + 40, y + 140, 120, 80, 20); g.fillStyle = shade(M.dark, -0.5); g.fill(); rr(g, x + 120, y + 130, 40, 60, 6); g.fillStyle = '#9fe0ff'; g.fill(); glow(g, x + 140, y + 160, 80, '#9fe0ff', 0.5); } } });
  rain(g, t); FG(g, M, 1, 0.6); } });

// s10 26.0-29.5: plat, jam datang, suara knalpot
registerShot('s10', { draw(g, t, info) { const M = M0(); blurLayer(g, 14, (g) => lot(g, t, { z: 1.5, x: 120, y: 100 }, {})); veil(g, M.dark, 0.55);
  [['B 4821 KXA', '22:00', 0.2, 600], ['AB 3377 TH', '05:30', 1.0, 900], ['D 1190 UJ', '23:15', 1.8, 1200]].forEach(([p, jam, at, y]) => { const k = pop(t, at, 0.3); plate(g, 340, y, 0.9, p, k); g.save(); g.globalAlpha = k; rr(g, 560, y - 58, 380, 116, 20); g.fillStyle = 'rgba(14,26,44,0.88)'; g.fill(); g.strokeStyle = alpha(M.rim, 0.4); g.lineWidth = 3; g.stroke(); text(g, jam, 750, y + 14, { size: 72, color: S().ui.gold, font: FONTS.ui, weight: 900, align: 'center', glow: 14, glowColor: alpha(S().ui.gold, 0.5) }); g.restore(); FX.rings(g, 950, y, t - at, { count: 2, r0: 20, r1: 100, color: M.rim, a: 0.5 * k, speed: 1.1 }); });
  rain(g, t, { count: 140, a: 0.18 }); } });

// s11 29.5-31.4: bigFace: semua dia hafal
registerShot('s11', { draw(g, t, info) { const M = M0(); blurLayer(g, 14, (g) => lot(g, t, { z: 1.6, x: 160, y: 40 }, {})); veil(g, M.dark, 0.45);
  bigFace(g, E.W / 2, E.H * 0.55, 340 * (1 + 0.04 * t), { outfit: PAK, expr: t > 1.1 ? 'smile' : 'neutral', look: [0.1, 0], rimColor: M.practical, rimSide: -1 }); rain(g, t, { count: 140 }); glow(g, E.W * 0.15, E.H * 0.5, 600, M.practical, 0.2); } });

// s12 31.4-33.9: orang berlalu tanpa menoleh
registerShot('s12', { draw(g, t, info) { const cam = { z: 1.0 + 0.05 * t / 2.5, x: 20 }; const { GY, M } = lot(g, t, cam);
  layer(g, cam, 1, (g) => { person(g, { x: E.W * 0.5, y: GY, facing: 1, outfit: PAK, pose: breathe(POSES.relaxed, t, 0.5, 1.5), expr: 'neutral', rim: rimL(M) }, M);
    [[-0.1, 0.0, 1.8], [-0.6, 0.5, 2.1]].forEach(([off, ph, sp], i) => { const x = lerp(-200, E.W + 200, ((t * 0.28 + off + 1) % 1)); drawFigure(g, { x, y: GY + 30 + i * 40, s: 2.9, facing: 1, outfit: WARGA, pose: walkPose(t * 6 + ph * 3), expr: 'neutral', rim: rimL(M), shadow: true }); circle(g, x + 90, GY - 330 + i * 40, 22, '#9fe0ff'); glow(g, x + 90, GY - 330 + i * 40, 90, '#9fe0ff', 0.4); }); });
  rain(g, t); } });

// s13 33.9-36.2: Pak parkir! Bang!
registerShot('s13', { draw(g, t, info) { const cam = { z: 1.03, x: -30 }; const { GY, M } = lot(g, t, cam);
  layer(g, cam, 1, (g) => drawFigure(g, { x: E.W * 0.72, y: GY, s: 3.2, facing: -1, outfit: PAK, pose: breathe(POSES.relaxed, t, 0.5, 1.5), expr: 'neutral', rim: rimL(M) }));
  blurLayer(g, 11, (g) => drawFigure(g, { x: E.W * 0.12, y: GY + 80, s: 4.2, facing: 1, outfit: WARGA, pose: POSES.talk, rim: rimL(M), shadow: false }));
  bubble2(g, E.W * 0.36, GY - 880, 400, ['"Pak parkir!"'], 'l', pop(t, 0.2, 0.25), 46); bubble2(g, E.W * 0.34, GY - 700, 260, ['"Bang!"'], 'l', pop(t, 1.4, 0.25), 46); rain(g, t); } });

// s14 36.2-40.3: INSERT tangan menyodorkan uang dua ribu
registerShot('s14', { draw(g, t, info) { const M = M0(); blurLayer(g, 14, (g) => lot(g, t, { z: 1.6, x: 140, y: 120 }, {})); veil(g, M.dark, 0.5);
  const k = ease.out(prog(t, 0.3, 1.6)); const hx = lerp(-200, 380, k), hy = 980;
  g.save(); g.translate(hx, hy); seg(g, [[-400, 60], [0, 0]], 150, shade(WARGA.color, -0.2)); seg(g, [[-240, 20], [60, -10]], 190, WARGA.color); circle(g, 70, -10, 66, '#14121a'); for (let i = 0; i < 4; i++) seg(g, [[70, -10], [190 + i * 6, -50 + i * 26]], 24, '#14121a');
  g.save(); g.translate(190, -40); g.rotate(-0.12); rr(g, -150, -64, 300, 128, 10); g.fillStyle = '#9cb3b1'; g.fill(); g.strokeStyle = '#14121a'; g.lineWidth = 5; g.stroke(); text(g, 'Rp 2.000', 0, 10, { size: 52, color: '#14121a', font: FONTS.ui, weight: 900, align: 'center' }); g.restore(); g.restore();
  const k2 = ease.out(prog(t, 1.9, 2.8)); const px = lerp(E.W + 300, 780, k2); seg(g, [[px + 400, 1090], [px + 80, 1040]], 140, shade(PAK.color, -0.2)); circle(g, px, 1040, 64, '#14121a'); rr(g, px - 40, 1000, 130, 36, 18); g.fillStyle = '#14121a'; g.fill();
  glow(g, E.W * 0.1, 900, 600, M.practical, 0.18); rain(g, t, { count: 220 }); } });

// s15 40.3-44.2: Vario putih tidak datang; slot ujung kosong
registerShot('s15', { draw(g, t, info) { const cam = { z: 1.0 + 0.05 * t / 3.9, x: lerp(-30, 60, t / 3.9) }; const { GY, M } = lot(g, t, cam);
  layer(g, cam, 1, (g) => { [['supra', 120], ['nmax', 330]].forEach(([k, x]) => motor(g, x, GY + 40, 1.7, k, { plate: ' ', light: false })); person(g, { x: E.W * 0.78, y: GY, s: 2.9, facing: -1, outfit: PAK, pose: breathe(POSES.relaxed, t, 0.5, 1.5), expr: 'neutral', rim: rimL(M) }, M);
    g.save(); g.setLineDash([16, 14]); g.strokeStyle = alpha(M.rim, 0.7); g.lineWidth = 5; rr(g, 500, GY - 150, 240, 190, 16); g.stroke(); g.restore(); FX.pool(g, 620, GY + 20, 200, 40, M.practical, 0.3); });
  const mins = lerp(22 * 60, 22 * 60 + 40, ease.inOut(prog(t, 0.2, 3.6))); clockFace(g, E.W * 0.2, 320, 90, mins, {}); rain(g, t); } });

// s16 44.2-46.9: kerucut di slot, melambai motor lain
registerShot('s16', { draw(g, t, info) { const cam = { z: 1.04, x: 20 }; const { GY, M } = lot(g, t, cam);
  layer(g, cam, 1, (g) => { const kc = pop(t, 0.6, 0.3); g.save(); g.translate(560, GY + 20); g.scale(kc, kc); poly(g, [[-40, 0], [40, 0], [14, -110], [-14, -110]], '#d64a33'); rr(g, -48, -8, 96, 16, 6); g.fillStyle = '#1c1a24'; g.fill(); seg(g, [[-26, -50], [26, -50]], 10, '#e8eef6'); g.restore();
    person(g, { x: E.W * 0.74, y: GY, s: 3.2, facing: -1, outfit: PAK, pose: posesAt(t, [[0, 'relaxed'], [1.1, 'wave']], 0.3), expr: 'neutral', rim: rimL(M) }, M); });
  blurLayer(g, 10, (g) => motor(g, E.W * 0.1, GY + 80, 3.2, 'nmax', { plate: ' ' })); rain(g, t); } });

// s17 46.9-49.3: jam 23:00 ke 00:00
registerShot('s17', { draw(g, t, info) { const M = M0(); blurLayer(g, 14, (g) => lot(g, t, { z: 1.6, x: 600, y: 100 }, {})); veil(g, M.dark, 0.5);
  const tf = 1.25, mins = t < tf ? 23 * 60 + 8 * Math.min(1, t / tf) : 24 * 60 + 2 * (t - tf); clockFace(g, E.W / 2, E.H * 0.46, 330, mins, {}); glow(g, E.W / 2, E.H * 0.46, 520, M.practical, 0.18);
  if (t > tf && t < tf + 0.3) { g.save(); g.globalAlpha = 0.8 * (1 - (t - tf) / 0.3); g.fillStyle = '#fff'; g.fillRect(0, 0, E.W, E.H); g.restore(); } rain(g, t, { count: 160 }); } });

// s18 49.3-51.1: hujan makin deras, di bawah atap pos
registerShot('s18', { draw(g, t, info) { const cam = { z: 1.0 - 0.03 * t / 1.8, x: 30 }; const { GY, M } = lot(g, t, cam, { mood: 'storm' });
  layer(g, cam, 1, (g) => person(g, { x: E.W * 0.72, y: GY, facing: -1, outfit: PAK, pose: breathe(POSES.crossArms, t, 0.6, 2), expr: 'neutral', rim: rimL(M) }, M));
  rain(g, t, { count: 760, a: 0.45, speed: 3000, angle: 0.22 }); if (t > 0.2 && t < 0.5) { g.save(); g.globalAlpha = 0.35 * (1 - Math.abs(t - 0.35) / 0.15); g.fillStyle = '#dfe8ff'; g.fillRect(0, 0, E.W, E.H); g.restore(); } FG(g, M, -1, 0.8); } });

// s19 51.1-53.9: malam kedua, slot masih kosong (dip)
registerShot('s19', { draw(g, t, info) { const cam = { z: 1.06 - 0.05 * t / 2.8, x: lerp(80, 0, t / 2.8) }; const { GY, M } = lot(g, t, cam);
  layer(g, cam, 1, (g) => { const kc = 1; g.save(); g.translate(620, GY + 20); poly(g, [[-40, 0], [40, 0], [14, -110], [-14, -110]], '#d64a33'); rr(g, -48, -8, 96, 16, 6); g.fillStyle = '#1c1a24'; g.fill(); g.restore(); person(g, { x: E.W * 0.86, y: GY, s: 1.7, facing: -1, outfit: PAK, pose: breathe(POSES.relaxed, t, 0.5, 1.5), expr: 'neutral', rim: rimL(M) }, M);
    for (let i = 0; i < 3; i++) { const k = (t * 0.7 + i * 0.33) % 1; ring(g, 520 + i * 70, GY + 90, 10 + k * 70, 2, alpha(M.rim, 0.45 * (1 - k))); } });
  rain(g, t, { count: 280 }); } });

// s20 53.9-56.0: buku catatan penuh plat, tanpa nomor telepon
registerShot('s20', { draw(g, t, info) { const M = M0(); blurLayer(g, 14, (g) => lot(g, t, { z: 1.6, x: 140, y: 80 }, {})); veil(g, M.dark, 0.55);
  g.save(); g.translate(E.W / 2, E.H * 0.5); g.rotate(-0.04); rr(g, -400, -480, 800, 960, 24); g.fillStyle = '#e9e1cf'; g.fill(); for (let i = 0; i < 12; i++) seg(g, [[-360, -380 + i * 76], [360, -380 + i * 76]], 3, alpha('#4a6a9a', 0.45));
  ['B 4821 KXA', 'AB 3377 TH', 'D 1190 UJ', 'B 2208 FTR', 'F 5531 AB'].forEach((p, i) => { const a = pop(t, 0.3 + i * 0.25, 0.2); if (a > 0) text(g, p, -330, -360 + i * 76, { size: 50, color: '#1c2f6a', font: FONTS.ui, weight: 800, align: 'left', alpha: a }); });
  const k = pop(t, 1.5, 0.3); if (k > 0) { g.strokeStyle = alpha('#d64a33', k); g.lineWidth = 7; g.beginPath(); g.ellipse(-100, -360, 250, 44, -0.02, 0, 6.3); g.stroke(); } g.restore();
  glow(g, E.W * 0.5, E.H * 0.2, 700, M.practical, 0.22); rain(g, t, { count: 120, a: 0.2 }); } });

// s21 56.0-57.5: bigFace: hanya plat
registerShot('s21', { draw(g, t, info) { const M = M0(); blurLayer(g, 14, (g) => lot(g, t, { z: 1.6, x: 100, y: 60 }, {})); veil(g, M.dark, 0.55);
  bigFace(g, E.W / 2, E.H * 0.54, 340 * (1 + 0.03 * t), { outfit: PAK, expr: 'sad', look: [0, 0.35], rimColor: M.practical, rimSide: -1 }); rain(g, t, { count: 140 }); } });

// s22 57.5-60.8: lampu Vario menyapu jalan basah
registerShot('s22', { draw(g, t, info) { const M = M0(); const k = ease.inOut(t / 3.3), cam = { z: 1.02, x: lerp(-80, 120, k) }; const { GY } = lot(g, t, cam);
  const hx = lerp(-300, E.W * 0.55, k); veil(g, M.dark, 0.25 + 0.2 * (1 - k)); FX.lightCone(g, hx, GY - 60, { angle: -0.05, spread: 0.55, len: 1700, color: '#fff6dc', a: 0.55 }); FX.godRays(g, hx, GY - 60, { count: 9, angle: -0.05, spread: 0.9, len: 1500, color: '#fff2d0', a: 0.12, t }); glow(g, hx, GY - 60, 520, '#fff6dc', 0.7);
  layer(g, cam, 1, (g) => motor(g, hx - 120, GY + 40, 2.2, 'vario', { light: '#ffffff' })); FX.lensStreak(g, hx, GY - 60, E.W * 1.2, '#fff6dc', 0.45, 4); rain(g, t, { count: 420, a: 0.4 }); } });

// s23 60.8-64.3: Rani turun dari Vario, jaket basah, mata sembap
registerShot('s23', { draw(g, t, info) { const cam = { z: 1.04, x: lerp(-60, 60, t / 3.5) }; const { GY, M } = lot(g, t, cam);
  layer(g, cam, 1, (g) => { motor(g, E.W * 0.2, GY + 30, 2.5, 'vario', { light: '#ffffff', plate: 'B 4821 KXA' }); const k = ease.inOut(prog(t, 0.6, 3.2)); drawFigure(g, { x: lerp(E.W * 0.34, E.W * 0.55, k), y: GY, s: 3.2, facing: 1, outfit: RANI, pose: walkPose(t * 6), expr: 'sad', rim: { color: '#fff6dc', dir: [-1, -0.2], w: 5 }, shadow: true }); });
  FX.lightCone(g, E.W * 0.3, GY - 140, { angle: -0.03, spread: 0.5, len: 1300, color: '#fff6dc', a: 0.32 }); rain(g, t); FG(g, M, 1, 0.7); } });

// s24 64.3-66.3: over-the-shoulder: Rani mendekat pos
registerShot('s24', { draw(g, t, info) { const cam = { z: 1.02, x: -40 + 40 * t / 2 }; const { GY, M } = lot(g, t, cam);
  layer(g, cam, 1, (g) => drawFigure(g, { x: lerp(E.W * 0.15, E.W * 0.42, ease.out(t / 2)), y: GY, s: 3.2, facing: 1, outfit: RANI, pose: walkPose(t * 5.5), expr: 'sad', rim: rimL(M), shadow: true }));
  blurLayer(g, 10, (g) => drawFigure(g, { x: E.W * 0.9, y: GY + 80, s: 4.2, facing: -1, outfit: { ...PAK, color: shade(PAK.color, -0.3) }, pose: POSES.relaxed, rim: rimL(M), shadow: false })); rain(g, t); } });

// dua tokoh di depan pos
const duo = (g, t, M, GY, speaker) => { person(g, { x: E.W * 0.3, y: GY, facing: 1, outfit: RANI, pose: speaker === 'r' ? POSES.talk : breathe(POSES.stand, t, 0.5, 1.5), expr: 'sad', rim: rimL(M) }, M); drawFigure(g, { x: E.W * 0.68, y: GY, s: 3.2, facing: -1, outfit: PAK, pose: speaker === 'p' ? POSES.talk : breathe(POSES.relaxed, t, 0.5, 1.5), expr: speaker === 'p' ? 'neutral' : 'surprised', rim: rimL(M), shadow: true }); };
registerShot('s25', { draw(g, t, info) { const cam = { z: 1.03 + 0.03 * t / 2.6, x: 10 }; const { GY, M } = lot(g, t, cam); layer(g, cam, 1, (g) => duo(g, t, M, GY, 'r'));
  bubble2(g, E.W * 0.32, GY - 900, 500, ['"Tempat saya kok', 'masih kosong, Pak?"'], 'l', pop(t, 0.3, 0.25), 42); rain(g, t); } });
registerShot('s26', { draw(g, t, info) { const cam = { z: 1.06 + 0.03 * t / 2.1, x: 60 }; const { GY, M } = lot(g, t, cam); layer(g, cam, 1, (g) => duo(g, t, M, GY, 'p'));
  bubble2(g, E.W * 0.7, GY - 900, 500, ['"Biasanya Mbak', 'datang jam 10."'], 'r', pop(t, 0.3, 0.25), 42); rain(g, t); } });

// s27 71.0-73.2: bigFace Rani diam
registerShot('s27', { draw(g, t, info) { const M = M0(); blurLayer(g, 14, (g) => lot(g, t, { z: 1.6, x: 120, y: 40 }, {})); veil(g, M.dark, 0.5);
  bigFace(g, E.W / 2, E.H * 0.54, 340 * (1 + 0.03 * t), { outfit: RANI, expr: 'sad', look: [0, 0.1], rimColor: '#fff6dc', rimSide: 1 }); FX.drops(g, t, { count: 40, rMin: 8, rMax: 26, color: '#fff6dc' }); rain(g, t, { count: 120 }); } });
// s28 73.2-76.4: bigFace Pak Ujang, ditanya nama
registerShot('s28', { draw(g, t, info) { const M = M0(); blurLayer(g, 14, (g) => lot(g, t, { z: 1.6, x: 160, y: 40 }, {})); veil(g, M.dark, 0.5);
  bigFace(g, E.W / 2, E.H * 0.56, 340 * (1 + 0.03 * t), { outfit: PAK, expr: t > 1.5 ? 'surprised' : 'neutral', look: [-0.2, 0], rimColor: M.practical, rimSide: -1 }); bubble2(g, E.W * 0.5, E.H * 0.2, 640, ['"Namanya siapa, Pak?"'], 'l', pop(t, 0.5, 0.3), 46); rain(g, t, { count: 120 }); } });
// s29 76.4-77.6: Ujang, Mbak.
registerShot('s29', { draw(g, t, info) { const cam = { z: 1.08, x: 30 }; const { GY, M } = lot(g, t, cam); layer(g, cam, 1, (g) => duo(g, t, M, GY, 'p')); bubble2(g, E.W * 0.7, GY - 900, 360, ['"Ujang, Mbak."'], 'r', pop(t, 0.2, 0.25), 42); rain(g, t); } });
// s30 77.6-78.9: FREEZE: Saya Rani
registerShot('s30', { draw(g, t, info) { const cam = { z: 1.1 + 0.01 * t, x: 30 }; const { GY, M } = lot(g, 0.3, cam); layer(g, cam, 1, (g) => duo(g, 0.3, M, GY, 'r'));
  veil(g, '#bcd4ff', 0.1); FX.drops(g, t, { count: 90, rMin: 3, rMax: 16, color: '#fff6dc' }); FX.rings(g, E.W * 0.3, GY - 300, t, { count: 3, r0: 60, r1: 520, color: '#fff6dc', a: 0.4, speed: 0.4 }); glow(g, E.W * 0.5, GY - 300, 700, M.practical, 0.25);
  bubble2(g, E.W * 0.32, GY - 900, 340, ['"Saya Rani."'], 'l', pop(t, 0.15, 0.25), 44); const f = prog(t, 0, 0.2); if (f < 1) { g.save(); g.globalAlpha = 0.9 * (1 - f); g.fillStyle = '#fff'; g.fillRect(0, 0, E.W, E.H); g.restore(); } } });
// s31 78.9-80.2: hujan reda
registerShot('s31', { draw(g, t, info) { const cam = { z: 1.0, x: 20, y: lerp(0, -60, t / 1.3) }; const { GY, M } = lot(g, t, cam); layer(g, cam, 1, (g) => duo(g, t, M, GY, ''));
  rain(g, t, { count: Math.round(260 * (1 - prog(t, 0, 1.0))), a: 0.28 }); for (let i = 0; i < 5; i++) { const k = (t * 0.9 + i * 0.2) % 1; ring(g, 300 + i * 160, GY + 120 + (i % 2) * 30, 8 + k * 60, 2, alpha(M.rim, 0.5 * (1 - k))); } FX.godRays(g, E.W * 0.5, -100, { count: 5, angle: Math.PI / 2, spread: 0.7, len: 1500, color: M.key, a: 0.06 * prog(t, 0.3, 1.2), t }); } });
// s32 80.2-83.7: Vario parkir di ujung, Pak Ujang melambai
registerShot('s32', { draw(g, t, info) { const cam = { z: 1.02 + 0.03 * t / 3.5, x: lerp(0, 80, t / 3.5) }; const { GY, M } = lot(g, t, cam);
  layer(g, cam, 1, (g) => { const k = ease.inOut(prog(t, 0.2, 2.4)); motor(g, lerp(-160, 620, k), GY + 40, 2.2, 'vario', { light: '#ffffff', plate: 'B 4821 KXA' }); g.save(); poly(g, [[0, 0]], '#000'); g.restore();
    person(g, { x: E.W * 0.82, y: GY, s: 3.1, facing: -1, outfit: PAK, pose: posesAt(t, [[0, 'relaxed'], [1.6, 'wave']], 0.3), expr: 'smile', rim: rimL(M) }, M);
    drawFigure(g, { x: lerp(E.W * 0.3, 110, ease.inOut(prog(t, 1.6, 3.4))), y: GY, s: 2.8, facing: -1, outfit: RANI, pose: walkPose(t * 5), expr: 'neutral', rim: rimL(M), shadow: true, alpha: 1 - prog(t, 2.6, 3.4) * 0.7 }); });
  rain(g, t, { count: 60, a: 0.15 }); } });
// s33 83.7-88.0: 3D pull-back, halaman parkir; Vario di slot ujung
registerShot('s33', { kind: '3d', init(T) { return lot3D(T, true); }, draw(s, t, info, T) { T.orbit(s.stage.camera, t, { target: [0.4, 1.3, -1.5], radius: V(9, 15), height: [2.0, 4.0], from: 0.15, to: -0.55, dur: info.dur }); },
  overlay(g, t, info, s) { FX.lensStreak(g, E.W * 0.3, E.H * 0.5, E.W, mood('night').practical, 0.12); const a = prog(t, 0.2, 1.5); veil(g, '#ffd7a0', 0.06 * a); } });
