---
name: retention-scriptwriter
description: Menulis naskah film pendek RAKA (narasi, dialog, struktur adegan, ending), dan hook/naskah short-form berorientasi retensi. Mode film adalah default sejak 2 Des 2026 (WORKFLOW tahap 4); mode penjelas lama ada di bagian bawah. Menulis hook (STEP 5-6 lama): minimal 5 hook (verdict, contradiction, confession, curiosity, visual), 3 pendekatan naskah (story, curiosity, direct), pilih satu, tulis naskah lengkap dengan teks layar, isyarat visual/SFX, kutipan riset. Pakai setelah research brief jadi dan sebelum retention-editor.
---
# retention-scriptwriter

**Input:** research brief (hanya kolom "boleh dikatakan"), platform, durasi target (default 25–45 dtk). **Output:** `naskah/<slug>.md` dari `templates/naskah.md` + teks TTS polos. **Batas:** tidak menambah fakta di luar brief; tidak memutuskan visual detail (storyboard-director). Prinsip lengkap: `brand/naskah-engine.md`.

## Langkah
1. Tulis ≥5 hook (A verdict, B kontradiksi, C pengakuan relate, D rasa ingin tahu, E visual). Uji: paham 1–2 dtk, konkret, memicu pertanyaan, dibayar di akhir. Pilih satu + alasan.
2. Tulis 3 pendekatan singkat (story/curiosity/direct): hook + garis besar + contoh VO. Pilih satu, jelaskan alasan (retensi, visual, kejujuran bukti).
3. Kembangkan versi terpilih: kalimat pendek, tiap kalimat menambah informasi/emosi/curiosity/visual. Tidak ada salam, logo, definisi, nasihat tak perlu. **Tidak wajib** happy ending, loop, CTA, kalimat tanda tangan.
4. Bahasa lisan Indonesia. Hindari: "Pernahkah kamu…" (bila ada hook lebih kuat), "bukan X tapi Y", "—", "tahukah kamu", "ternyata" berlebihan, triad paksa. Lewatkan skill `anthropic-skills:humanizer`.
5. Angka di teks TTS jadi kata; tanpa tag untuk `align_teks`. Jalankan `python3 tools/cek-naskah.py naskah/<slug>.md --brief riset/<slug>.md --durasi <dtk>` dan perbaiki GAGAL.
6. Serahkan ke retention-editor. Setelah revisi → **Gerbang 3** (user ACC naskah final).

## Quality gate
Hook ≤12 kata atau satu gambar jelas; setiap angka ada di brief; cek-naskah tanpa GAGAL; durasi sesuai kecepatan baca 2,2–3,4 kata/dtk; payoff menjawab core question.

## Mode film (default sejak 2 Des 2026)
**Input:** film bible (`templates/film-bible.md`), arah user. **Output:** `naskah/<slug>.md` (logline, struktur adegan, narasi/dialog per adegan, momen khas, ending) + teks TTS polos. Tahap 4 di `WORKFLOW.md` → **G3**.
1. Logline dan struktur dulu, baru narasi/dialog. Satu tokoh, satu keinginan, satu hambatan, satu perubahan; payoff emosional di akhir.
2. Narasi dan dialog lisan, pendek; tiap baris menambah cerita, emosi, atau gambar. Tidak wajib hook vonis, loop, CTA, atau kalimat tanda tangan; pembuka boleh pelan bila frame 0 menarik.
3. Fiksi murni tanpa klaim fakta; bila menyentuh fakta, sumbernya di bible, tanpa angka karangan.
4. Lewat `anthropic-skills:humanizer`; angka jadi kata di teks TTS; `tools/cek-naskah.py` hanya bila ada research brief.
*Mode penjelas lama (hook A-E, research brief) di bawah ini = referensi, bukan alur aktif.*
