# Motion Intelligence untuk film pendek: audit ulang, matriks kemampuan, benchmark (2 Des 2026)

Melanjutkan `research/motion-intelligence-audit.md` (v0.1-v0.3, 25 Nov, untuk video penjelas). Dokumen ini hanya mencatat yang baru.

## 1. Audit ulang v0.3-uji
- Prinsip (maksud, timing, bobot, antisipasi, follow-through, arc, hierarki, kamera, diam, kontinuitas) **cukup dan konsisten**; tidak diubah.
- **Kekurangan untuk film:** tidak ada panduan *acting* (urutan mata-kepala-badan, reaksi terlambat), *body mechanics* (pusat massa, langkah tanpa selip), *gerak emosional*, tidak ada **resep kode** yang terbukti, belum terhubung ke workflow, dan konflik "kamera di setiap shot" belum diputuskan. v0.4 menambah §19-24 dan memutuskan konflik kamera **hanya untuk film**.
- Tidak ada skill baru dibuat; kemampuan ditaruh di skill yang sama (hindari duplikasi).

## 2. Kemampuan engine yang tersedia (diperiksa di `studio/engine/*.js`) dan dipakai
`POSES` (30+), pose kustom 11 titik, `mixVal`/`blendPose`/`posesAt`, `key()` + `ease` (linear, in, out, inOut, sine, outBack, outElastic), `breathe`, `walkPose` (bob, lean, stride), `drawFigure` (expr, look, blink, talk, rim, trail), `bigFace` (tilt, look), `layer` (parallax, `cam.x/y/z/r`), `blurLayer` (DOF), `shake`, `rng/noise`, `wordTime/talkAmount`, FX (dust, drops, lightCone, pool), 3D `T.dolly/orbit`, transisi shot. **Tidak ada:** sudut kamera 2D sejati, rig non-manusia, lip-sync fonem, follow-through bagian tubuh otomatis, pratinjau gerak cepat (lihat `brand/film-pendek.md` G).

## 3. Benchmark: `studio/projects/uji-film-gerak-shorts` (19 dtk, 5 shot, 9:16, arctic)
Satu tokoh memindahkan kotak berat, lega, lalu melirik sesuatu di luar bingkai. Spesifikasi gerak: `story/motion.md`.
| Aspek | Implementasi | Bukti |
|---|---|---|
| Acting | mata melirik dulu, kepala +0,25 dtk, ekspresi +0,4 dtk; tahan 1,5 dtk di reaksi | frame 16,3 dtk (contact sheet) |
| Weight | jongkok (antisipasi 0,6 dtk), tersendat di 25% selama ±0,45 dtk dengan guncang, baru terangkat; kotak melorot terlambat setelah tangan berhenti | frame 5,5 / 6,0 / 6,9 dtk |
| Timing/spacing | kurva berbeda per niat (inOut, in, out, sine); langkah `phase ∝ jarak` | frame 9,5 dtk |
| Follow-through | pantulan kotak teredam + debu; bangkit dengan overshoot 1,12 | frame 12,3 / 13,0 dtk |
| Kamera | tilt mengikuti kotak dengan jeda 0,3 dtk, tracking jeda 0,35 dtk, guncang hanya saat benturan, dorong 6% + rack focus di close-up | `scenes/shots/01_gerak.js` |
**Hasil uji (dijalankan di sesi ini):**
- Render penuh 19 dtk selesai (1m36s, 3 worker), 456 frame 1080x1920 24 fps.
- **Determinisme:** dua render berturut-turut menghasilkan hash frame-per-frame identik.
- `python3 tools/cek-sutradara.py uji-film-gerak --film`: **0 GAGAL**, 7 SARAN. Semua SARAN di bagian 1-4 (ritme rata, 1 jenis transisi, 1 jenis gerak kamera, tanpa timeline VO) adalah ambang penjelas-pendek; pada film tanpa VO bisa diabaikan dengan alasan. Bagian 8 (gerak): semua indikator OK.
- Regresi: bagian 1-7 `cek-sutradara.py` identik dengan versi lama pada 3 proyek lama (chat-duluan, lupa-di-pintu, hari-ke-10); bagian 8 hanya SARAN/info tanpa `--film`.
- Penilaian visual saya (bukan penguji independen): urutan jongkok → angkat → jalan → turun → bangkit → close-up terbaca. **Keterbatasan:** tokoh stickman tanpa rig tangan membuat genggaman kotak hanya kira-kira; langkah memakai `walkPose` bawaan sehingga kaki pada kotak-berat terlihat biasa; kualitas akting perlu dinilai user (G5).
- **Belum diuji:** audio film (benchmark tanpa VO/mix), shot 3D dengan `T.dolly`, rack focus pada video dengan VO, perilaku pada film 60-90 dtk penuh.

## 4. Peningkatan `cek-sutradara.py`
Ditambahkan `--film` dan bagian 8 GERAK (indikator di atas). Berikutnya (belum dikerjakan): parser AST agar kamera/pose yang dibuat dengan pola lain terdeteksi; ukuran gerak sungguhan dari frame (selisih piksel antar-frame sebagai indikator tahan/hening, murah dan deterministik).
