// BENCHMARK Motion Intelligence untuk film pendek (uji-film-gerak): acting, bobot, timing, follow-through, kamera.
// Semua keadaan tokoh = fungsi dari waktu global T (determinis), dipakai bersama oleh kelima shot supaya kontinuitas terjaga.
import { E, V, registerShot, mood, layer, blurLayer, veil, ease, prog, key, lerp, clamp, mixVal, alpha, shade, rr, circle, rng, shake } from '/engine/core.js';
import { drawFigure, POSES, breathe, walkPose, bigFace } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import { street } from '../sets/street.js';
import { HERO } from '../cast.js';

const S_ = 1.9, X0 = 430, BOX = { w: 130, h: 130 }, DX = 380;           // skala tokoh, posisi awal, ukuran kotak, jarak jalan
const BOXX0 = X0 + 81;                                                   // kotak berdiri tepat di depan tangan saat jongkok
const mid = (p) => [(p.hF[0] + p.hB[0]) / 2 * S_, (p.hF[1] + p.hB[1]) / 2 * S_];
const B = (a, b, k) => mixVal(a, b, k);                                  // blend pose linear (easing diatur pemanggil)

// pose membawa kotak saat berjalan: lengan tetap menahan, badan memakai siklus jalan (bob + condong)
function carryWalk(phase) {
  const w = walkPose(phase, { bob: 5, lean: 7, stride: 24, lift: 10 }), h = POSES.holdFront, dx = w.sh[0] - h.sh[0], dy = w.sh[1] - h.sh[1];
  return { ...w, eF: [h.eF[0] + dx, h.eF[1] + dy], hF: [h.hF[0] + dx, h.hF[1] + dy], eB: [h.eB[0] + dx, h.eB[1] + dy], hB: [h.hB[0] + dx, h.hB[1] + dy] };
}
// kondisi tokoh dan kotak pada waktu global T
function act(T) {
  let x = X0, pose = POSES.stand, expr = 'neutral', look = [0.9, 0.5], boxHeld = false, boxY = 0, boxLagY = 0, strain = 0, hop = 0;
  const lagK = (t0, a = 10, w = 16) => { const d = T - t0; return d > 0 ? a * Math.exp(-6 * d) * Math.cos(w * d) : 0; };
  if (T < 3.0) { pose = POSES.stand; expr = T < 1.8 ? 'neutral' : 'worried'; look = T < 0.7 ? [0.2, 0.1] : [0.9, 0.6]; }
  else if (T < 3.6) { const k = ease.inOut(prog(T, 3.0, 3.6)); pose = B(POSES.stand, POSES.crouch, k); expr = 'worried'; look = [0.9, 0.7]; }          // antisipasi: turun pelan
  else if (T < 4.6) { pose = POSES.crouch; expr = 'determined'; look = [0.8, 0.8]; }                                                                    // tangan memegang kotak
  else if (T < 6.5) {                                                                                                                                  // angkat: tersendat di ±25%
    const k = key(T, [[4.6, 0], [5.3, 0.25], [5.75, 0.30], [6.5, 1]], ease.inOut);
    pose = B(POSES.crouch, POSES.holdFront, k); boxHeld = true; expr = 'determined'; look = [0.6, 0.4]; strain = T > 5.3 && T < 5.75 ? 1 : 0;
  } else if (T < 7.5) { pose = POSES.holdFront; boxHeld = true; expr = 'determined'; boxLagY = lagK(6.5); }                                           // kotak melorot setelah tangan berhenti
  else if (T < 11.3) {                                                                                                                                  // jalan membawa kotak
    const k = ease.inOut(prog(T, 7.5, 11.3)); x = X0 + DX * k; const ph = Math.PI * (x - X0) / 98;
    pose = B(POSES.holdFront, carryWalk(ph), ease.out(prog(T, 7.5, 7.9))); boxHeld = true; expr = 'determined'; look = [1, 0.1];
  } else if (T < 12.05) {                                                                                                                              // turunkan (ease-in)
    x = X0 + DX; const k = ease.in(prog(T, 11.3, 12.05)); pose = B(POSES.holdFront, POSES.crouch, k); boxHeld = true; expr = 'determined'; look = [0.8, 0.7];
  } else {
    x = X0 + DX; const d = T - 12.05;
    boxY = 0; hop = d < 1 ? 16 * Math.exp(-7 * d) * Math.abs(Math.sin(15 * d)) : 0;                                                                       // pantulan teredam
    const k = key(T, [[12.35, 0], [13.0, 1.12], [13.35, 1]], ease.inOut);                                                                               // bangkit dengan overshoot
    pose = T < 12.35 ? POSES.crouch : B(POSES.crouch, POSES.relaxed, k); expr = T > 13 ? 'smile' : 'neutral'; look = [0.7, 0.2];
  }
  return { x, pose, expr, look, boxHeld, boxLagY, strain, hop };
}
const handsBox = (a) => { const [mx, my] = mid(a.pose); return [a.x + mx + 0, my + 47]; };                  // pusat kotak relatif lantai saat dipegang
const boxPos = (a, GY) => {
  if (a.boxHeld) { const [bx, by] = handsBox(a); return [bx, GY + by + a.boxLagY]; }
  const bx = a.x > X0 + 1 ? a.x + 81 : BOXX0; return [bx, GY - BOX.h / 2 - a.hop];
};
function drawBox(g, cx, cy, M, sq = 0) {
  g.save(); g.translate(cx, cy + BOX.h / 2); g.scale(1 + sq, 1 - sq); g.translate(-cx, -(cy + BOX.h / 2));
  rr(g, cx - BOX.w / 2, cy - BOX.h / 2, BOX.w, BOX.h, 8); g.fillStyle = '#7a5a3a'; g.fill();
  g.fillStyle = alpha('#000', 0.18); g.fillRect(cx - BOX.w / 2, cy + BOX.h / 2 - 28, BOX.w, 28);
  g.fillStyle = '#c9a26a'; g.fillRect(cx - 9, cy - BOX.h / 2, 18, BOX.h);                                    // lakban
  g.strokeStyle = M.rim; g.lineWidth = 3; g.beginPath(); g.moveTo(cx - BOX.w / 2 + 4, cy - BOX.h / 2 + 1); g.lineTo(cx + BOX.w / 2 - 4, cy - BOX.h / 2 + 1); g.stroke();
  g.restore();
}
function puff(g, x, y, T, t0) {                                                                              // debu mendarat, menyusul benturan
  const d = T - t0; if (d < 0 || d > 0.9) return; const r = rng(11), k = ease.out(d / 0.9);
  for (let i = 0; i < 7; i++) { const dir = i % 2 ? 1 : -1, sp = 40 + r() * 90; g.fillStyle = alpha('#cfe8f0', 0.35 * (1 - k)); circle(g, x + dir * sp * k * (0.4 + i * 0.12), y - 6 - 20 * k * r(), 10 + 26 * k * (0.5 + r())); }
}
// satu fungsi gambar untuk semua shot; cam = {x,y,z}; blur = {bg, fg}
function scene(g, T, cam, o = {}) {
  const { GY, M } = street(g, T, cam, { mood: 'night', lamps: true });
  const a = act(T), [bx, by] = boxPos(a, GY), sq = (T > 12.05 && T < 12.45) ? 0.12 * Math.sin((T - 12.05) / 0.4 * Math.PI) : 0;
  layer(g, cam, 1, (g) => {
    const jit = a.strain ? shake(T, 3, 38, 5) : [0, 0];
    drawBox(g, bx + jit[0], by + (T > 12.05 ? 0 : 0), M, sq);
    puff(g, bx, GY, T, 12.05);
    const p = (a.pose === POSES.stand || a.pose === POSES.relaxed || a.pose === POSES.holdFront || a.pose === POSES.crouch) ? breathe(a.pose, T, a.pose === POSES.crouch ? 0.3 : 1) : a.pose;
    drawFigure(g, { x: a.x + jit[0], y: GY, s: S_, facing: 1, outfit: HERO, pose: p, expr: a.expr, look: a.look, rim: { color: M.rim, dir: [-0.8, -0.5] } });
    g.save(); const hx = a.x + 3 * S_, hy = GY - 208 * S_;                                                       // (placeholder agar urutan layer jelas)
    g.restore();
  });
  FX.dust(g, T, { count: 30, a: 0.35 });
  return { GY, M, a };
}
const camFollow = (T, f) => (act(Math.max(0, T - 0.35)).x - X0) * f;                                         // kamera mengikuti dengan jeda 0,35 dtk

// s01 establishing: kamera hampir diam, tahan; mata mendahului kepala
registerShot('s01', { draw(g, t, info) {
  const T = info.shot.start + t, cam = { z: 1 + 0.02 * ease.sine(t / info.dur), x: 90, y: 0 };
  scene(g, T, cam); veil(g, '#000', 0.12);
} });
// s02 angkat: tilt mengikuti kotak dengan jeda, zoom masuk perlahan
registerShot('s02', { draw(g, t, info) {
  const T = info.shot.start + t, a = act(T), up = clamp((a.pose.hF[1] + 60) / -90, 0, 1);
  const camLag = clamp((act(Math.max(3, T - 0.3)).pose.hF[1] + 60) / -90, 0, 1);
  const cam = { z: 1.3 + 0.05 * prog(t, 0, info.dur), x: 170, y: -90 * camLag };
  scene(g, T, cam); veil(g, '#000', 0.1);
} });
// s03 tracking: kamera mengikuti tokoh dengan jeda; parallax lapisan
registerShot('s03', { draw(g, t, info) {
  const T = info.shot.start + t, cam = { z: 1.22, x: 120 + camFollow(T, 1), y: -30 };
  scene(g, T, cam); veil(g, '#000', 0.1);
} });
// s04 meletakkan: goyang kecil hanya pada benturan (alasan naratif), lalu tahan
registerShot('s04', { draw(g, t, info) {
  const T = info.shot.start + t, d = T - 12.05, hit = d > 0 && d < 0.3 ? shake(T, 7 * (1 - d / 0.3), 40, 8) : [0, 0];
  const cam = { z: 1.2 + 0.015 * prog(t, 0, info.dur), x: 120 + DX + hit[0], y: -20 + hit[1] };
  scene(g, T, cam); veil(g, '#000', 0.08);
} });
// s05 close-up: mata melirik dulu, kepala menyusul; terkejut terlambat; rack focus ke arah pandang
registerShot('s05', { draw(g, t, info) {
  const T = info.shot.start + t, M = mood('night'), W2 = E.W / 2, cy = E.H * 0.46, r = 300 + 18 * prog(t, 0, info.dur);   // dorong ±6%
  const eye = key(T, [[15.0, [0, 0.7]], [16.1, [0, 0.7]], [16.25, [1, -0.1]], [19, [1, -0.1]]], ease.out);               // mata melirik cepat
  const tilt = key(T, [[15.0, 0.05], [16.35, 0.05], [16.85, -0.08], [19, -0.08]], ease.inOut);                           // kepala menyusul 0,25 dtk
  const expr = T < 16.65 ? 'neutral' : 'surprised';                                                                       // reaksi terlambat 0,4 dtk
  const rack = ease.inOut(prog(T, 16.7, 17.5)), bgBlur = lerp(9, 0, rack), faceBlur = lerp(0, 5, rack);
  blurLayer(g, bgBlur, (h) => { h.fillStyle = '#06141c'; h.fillRect(0, 0, E.W, E.H); street(h, T, { z: 1.4, x: -60, y: -200 }, { mood: 'night', lamps: true }); });
  veil(g, '#000', 0.25);
  blurLayer(g, faceBlur, (h) => { bigFace(h, W2 - 20, cy, r, { outfit: HERO, expr, look: eye, tilt, rimColor: M.rim, rimSide: -1, blink: ease.sine(prog(T, 17.9, 18.1)) * 0 }); });
  FX.dust(g, T, { count: 24, a: 0.3 });
} });
