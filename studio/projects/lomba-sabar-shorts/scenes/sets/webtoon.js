// library/sets/webtoon.js: mesin KOMIK BERGERAK (webtoon) bersama. Dipakai Tukang Parkir, Kucing Pulang, Lomba Sabar (v2 = versi upgrade).
// Strip vertikal digambar ulang tiap shot dari waktu global, jadi gulirnya mulus. Salin ke scenes/sets/ (cp library/sets/*.js).
//
// ROWS = [ { panels: [{ id, at, w, h, zoom?, break? }], dur?, shake?, flash?, peek?: { off, until } } ]
//   at     : detik global panel muncul (pop outBack)           zoom : dorong (+) / tarik (-) isi panel selama tampil, mis. 0.08
//   dur    : lama gulir menuju baris (default 0.9; 0.3 = gulir kilat + garis kecepatan)
//   shake  : amplitudo goyang layar 0.3 dtk saat baris tiba      flash: bingkai putih (impact frame) 0.1 dtk saat tiba   fxAt: waktu efek (default = at; untuk peek pakai peek.until)
//   break  : panel tidak dipotong bingkainya (tokoh/efek boleh keluar panel)
//   peek   : { off: px, until: detik } panel baru terlihat sebagian di tepi bawah layar; baru digulir penuh pada `until` (punchline tersembunyi)
import { E, ease, prog, clamp, lerp, alpha, shade, rr, circle, poly, text, measure, FONTS, rng, shake } from '/engine/core.js';
import { drawFigure } from '/engine/rig2d.js';

export const INK = '#14121a';
export const PALS = {
  komik: { a: '#ffd400', b: '#4cc9f0', c: '#ff7ab6', d: '#7cf29c', hot: '#ff4d2e', blue: '#2f6bff', night: '#3b2f8f', paper: '#fffbe8' },
  komikMalam: { a: '#2b1b6b', b: '#6a3df0', c: '#ff3d9a', d: '#b6ff3d', hot: '#ffd400', blue: '#46d2ff', night: '#120a3a', paper: '#fff3d6' },
  komikJingga: { a: '#ff8a5b', b: '#2ec4b6', c: '#ffd166', d: '#b8f26b', hot: '#e63946', blue: '#1d4ed8', night: '#1b3a4b', paper: '#fff6e5' },
  komikMint: { a: '#b8f2d8', b: '#ffd6a5', c: '#ff9eb5', d: '#fff27a', hot: '#ff5a36', blue: '#2563eb', night: '#2b3a67', paper: '#fffdf5' },
};
export const P = () => PALS[E.styleId] || PALS.komikMalam;
export const pop = (t, at, d = 0.28) => ease.outBack(prog(t, at, at + d));
export const fig = (g, o) => drawFigure(g, { facing: 1, rim: null, shadow: false, ...o });

export const dots = (g, w, h, col, a, step = 24, r0 = 3.2, ox = 0, oy = 0) => { g.save(); g.fillStyle = alpha(col, a); for (let y = oy; y < h + step; y += step) for (let x = ((Math.round(y / step) % 2) * step / 2) + ox; x < w + step; x += step) { g.beginPath(); g.arc(x, y, r0 * (0.5 + 0.5 * Math.abs(Math.sin(x * 0.01 + y * 0.013))), 0, 6.3); g.fill(); } g.restore(); };
export const bub = (g, x, y, w0, lines, tail, k, size = 40, thought = false) => { if (k <= 0) return; const w = Math.max(...lines.map((l) => measure(g, l, size, FONTS.ui, 900))) * 1.25 + 40 || w0; const lh = size * 1.25, h = lines.length * lh + 52; g.save(); g.translate(x, y); g.scale(k, k);
  const tx = tail === 'l' ? -w * 0.22 : tail === 'r' ? w * 0.22 : 0, tl = tail === 'l' ? -30 : tail === 'r' ? 30 : 0;
  if (!thought) poly(g, [[tx - 26, h / 2 - 8], [tx + tl, h / 2 + 56], [tx + 30, h / 2 - 8]], '#fffdf5');
  g.beginPath(); g.ellipse(0, 0, w / 2, h / 2, 0, 0, 6.3); g.fillStyle = '#fffdf5'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  if (!thought) { g.beginPath(); g.moveTo(tx - 26, h / 2 - 6); g.lineTo(tx + tl, h / 2 + 56); g.lineTo(tx + 30, h / 2 - 6); g.stroke(); g.fillStyle = '#fffdf5'; g.fillRect(tx - 24, h / 2 - 14, 52, 12); }
  lines.forEach((l, i) => text(g, l, 0, -h / 2 + 26 + lh * (i + 0.5) + 4, { size, color: INK, font: FONTS.ui, weight: 900, align: 'center' })); g.restore(); };
// narasi: lebar mengikuti teks (diukur), font mengecil bila lebih lebar dari w
export const narr = (g, x, y, w, str, k, size = 30) => { if (k <= 0) return; const pad = size * 1.2, tw = measure(g, str, size, FONTS.ui, 900), sz = tw + pad > w ? size * (w - pad) / tw : size, ww = Math.min(w, measure(g, str, sz, FONTS.ui, 900) + pad), h = size * 1.9;
  g.save(); g.translate(x, y); g.scale(k, k); rr(g, 6, 7, ww, h, 3); g.fillStyle = INK; g.fill(); rr(g, 0, 0, ww, h, 3); g.fillStyle = '#ffe36a'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); text(g, str, ww / 2, h / 2 + 2, { size: sz, color: INK, font: FONTS.ui, weight: 900 }); g.restore(); };
// onomatope: pop besar lalu bergetar; tl = detik sejak muncul; trem = kekuatan getar
export const sfxT = (g, str, x, y, size, col, rot, tl, at = 0, trem = 4, pw = 0) => { const k = ease.outBack(prog(tl, at, at + 0.2)); if (k <= 0) return; if (pw) { const tw = measure(g, str, size, FONTS.ui, 900) * 1.12; if (tw > pw * 0.92) size *= pw * 0.92 / tw; const hw = measure(g, str, size, FONTS.ui, 900) * 0.56 + 8; x = clamp(x, hw, pw - hw); } const d = tl - at, sh = d < 0.6 ? Math.sin(d * 70) * trem * (1 - d / 0.6) : 0; g.save(); g.translate(x + sh, y); g.rotate(rot + sh * 0.002); g.scale(k * (1 + (d < 0.12 ? 0.25 * (1 - d / 0.12) : 0)), k); g.font = `900 ${size}px "${FONTS.ui}"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = size * 0.17; g.strokeStyle = INK; g.strokeText(str, 7, 9); g.fillStyle = INK; g.fillText(str, 7, 9); g.strokeText(str, 0, 0); g.fillStyle = col; g.fillText(str, 0, 0); g.restore(); };
export const speed = (g, cx, cy, w, h, t, a = 0.55, n = 46) => { g.save(); const r = rng(5); g.strokeStyle = alpha(INK, a); g.lineCap = 'round'; for (let i = 0; i < n; i++) { const ang = r() * 6.28, d0 = 190 + r() * 120 + Math.sin(t * 20 + i) * 8, d1 = Math.hypot(w, h); g.lineWidth = 2 + r() * 5; g.beginPath(); g.moveTo(cx + Math.cos(ang) * d0, cy + Math.sin(ang) * d0); g.lineTo(cx + Math.cos(ang) * d1, cy + Math.sin(ang) * d1); g.stroke(); } g.restore(); };
export const frame = (g, w, h) => { g.lineWidth = 10; g.strokeStyle = INK; g.strokeRect(0, 0, w, h); };

// ---------- mesin strip ----------
export function makeWebtoon(ROWS, PAN, opt = {}) {
  const AY = opt.anchor ?? 880, DUR = 0.9; let L = null;
  const layout = () => { if (L) return L; let y = 150; const panels = [], rows = [];
    ROWS.forEach((row, ri) => { const rh = Math.max(...row.panels.map((p) => p.h)); let x = 60; row.panels.forEach((p) => { panels.push({ ...p, x, y, rh, ri }); x += p.w + 40; });
      rows.push({ ...row, at: Math.min(...row.panels.map((p) => p.at)), cy: y + rh / 2, y, rh }); y += rh + 40; }); L = { panels, rows, H: y }; return L; };
  const anchor = (r) => Math.min(AY, (opt.captionTop ?? 1290) - r.rh / 2);   // dasar panel tidak boleh menyentuh zona caption (y 1300-1390)
  const target = (r, tg) => r.cy - anchor(r) + (r.peek && tg < r.peek.until ? r.peek.off : 0);
  const scrollAt = (tg) => { const Ls = layout(); let s0 = target(Ls.rows[0], 0);
    for (let i = 0; i < Ls.rows.length; i++) { const r = Ls.rows[i], d = r.dur ?? DUR, a = r.at - d, b = r.at + 0.1;
      const to = target(r, r.at); if (r.peek) { const u = r.peek.until, to2 = r.cy - anchor(r); if (tg >= u + 0.5) { s0 = to2; continue; } if (tg > u) return lerp(to, to2, ease.inOut(prog(tg, u, u + 0.5))); }
      if (tg >= b) { s0 = to; continue; } if (tg > a) return lerp(s0, to, ease.inOut(prog(tg, a, b))); return s0; } return s0; };
  // satu cue per baris untuk sound design: waktu mulai gulir, durasi, jarak (px)
  const scrollEvents = () => { const Ls = layout(); let prev = target(Ls.rows[0], 0); return Ls.rows.map((r) => { const d = r.dur ?? DUR, to = target(r, r.at), ev = { t: r.at - d, dur: d, dist: Math.abs(to - prev), id: r.panels[0].id }; prev = r.peek ? r.cy - anchor(r) : to; return ev; }); };
  const strip = (g, tg) => {
    const c = P(), Ls = layout(); let sy = scrollAt(tg), sx = 0;
    Ls.rows.forEach((r) => { const d = tg - (r.fxAt ?? r.at); if (r.shake && d > 0 && d < 0.3) { const [a, b] = shake(tg, r.shake * (1 - d / 0.3), 46, 4); sx += a; sy += b; } });
    g.fillStyle = c.paper; g.fillRect(0, 0, E.W, E.H); dots(g, E.W, E.H, shade(c.paper, -0.1), 0.35, 40, 3, 0, -((sy * 0.9) % 40));
    g.save(); g.translate(sx, -sy);
    Ls.panels.forEach((p) => { const tl = tg - p.at; if (tl < -0.05) return; if (p.y + p.rh < sy - 60 || p.y > sy + E.H + 60) return; const k = ease.outBack(prog(tl, 0, 0.3)), side = p.x < 400 ? -1 : 1, z = 1 + (p.zoom || 0) * ease.out(clamp(tl / 3));
      g.save(); const cx = p.x + p.w / 2, cy = p.y + p.h / 2; g.translate(cx + side * 60 * (1 - k), cy); g.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k); g.rotate(side * 0.04 * (1 - k)); g.translate(-p.w / 2, -p.h / 2); g.globalAlpha = clamp(k * 1.5);
      g.save(); rr(g, 12, 14, p.w, p.h, 2); g.fillStyle = INK; g.fill(); g.restore();
      g.save(); if (!p.break) { g.beginPath(); g.rect(0, 0, p.w, p.h); g.clip(); } g.translate(p.w / 2, p.h / 2); g.scale(z, z); g.translate(-p.w / 2, -p.h / 2); PAN[p.id](g, Math.max(0, tl), p.w, p.h); g.restore(); frame(g, p.w, p.h); g.restore(); });
    g.restore();
    // garis kecepatan saat gulir kilat
    const v = (scrollAt(tg + 0.03) - scrollAt(tg - 0.03)) / 0.06; if (Math.abs(v) > 1800) { const a = clamp((Math.abs(v) - 1800) / 3000) * 0.55; g.save(); const r = rng(Math.floor(tg * 24)); g.strokeStyle = alpha(INK, a); g.lineCap = 'round'; for (let i = 0; i < 26; i++) { const x = r() * E.W, l = 260 + r() * 520, y = r() * E.H; g.lineWidth = 2 + r() * 4; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + Math.sign(v) * -l); g.stroke(); } g.restore(); }
    // impact frame putih
    Ls.rows.forEach((r) => { const d = tg - (r.fxAt ?? r.at); if (r.flash && d > 0 && d < 0.1) { g.fillStyle = alpha('#ffffff', 0.95 * (1 - d / 0.1)); g.fillRect(0, 0, E.W, E.H); } });
  };
  return { layout, scrollAt, scrollEvents, strip };
}

// ---------- pita lettering (anti-tumpang-tindih): 22% atas panel khusus untuk teks; gambar di 78% bawah ----------
// Aturan: teks/onomatope/narasi HANYA digambar di pita; gambar tidak boleh menyentuh pita. Menghilangkan bug "teks menimpa gambar".
export const BAND = 0.22;
export function panel(scene, letters, o = {}) {
  return (g, tl, w, h) => { const hb = Math.round(h * BAND), c = P(); g.fillStyle = o.band || c.paper; g.fillRect(0, 0, w, hb); dots(g, w, hb, c.c, 0.35, 22, 3.4);
    g.save(); g.beginPath(); g.rect(0, hb, w, h - hb); g.clip(); g.translate(0, hb); scene(g, tl, w, h - hb); g.restore();
    g.lineWidth = 8; g.strokeStyle = INK; g.beginPath(); g.moveTo(0, hb); g.lineTo(w, hb); g.stroke();
    if (letters) letters(g, tl, w, hb); }; }
// letters bantu: narasi di kiri, onomatope di kanan, keduanya diukur dan dijepit ke lebar panel
export const lettering = (o) => (g, tl, w, hb) => {
  const ns = Math.min(30, hb * 0.28), nw = o.narr ? Math.min(w * 0.6, measure(g, o.narr, ns, FONTS.ui, 900) + ns * 1.2) : 0, wide = nw > w * 0.45, narrH = ns * 1.9;
  if (o.narr) narr(g, 14, wide ? 8 : hb / 2 - narrH / 2, w * 0.6, o.narr, pop(tl, o.narrAt ?? 0.2, 0.25), ns);
  (o.sfx || []).forEach((s) => { const two = o.narr && wide, x0 = o.narr && !wide ? nw + 14 : 0, pw = w - x0 - (o.narr && !wide ? 12 : 0), cy = two ? 8 + narrH + (hb - 8 - narrH) / 2 : hb * 0.52, size = Math.min(s.size || 90, two ? (hb - 8 - narrH) * 0.9 : hb * 0.82);
    sfxT(g, s.t, x0 + pw / 2, cy, size, s.col || P().hot, s.rot ?? -0.05, tl, s.at ?? 0.4, s.trem ?? 5, x0 + pw); });
  if (o.bub) bub(g, w * 0.5, hb * 0.5, 0, o.bub.lines, o.bub.tail || 'l', pop(tl, o.bub.at ?? 0.5, 0.28), Math.min(o.bub.size || 34, hb * 0.3), o.bub.thought); };
