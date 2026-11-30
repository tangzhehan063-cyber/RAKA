# Storyboard: bayar-rata (draf 1, 30 Nov 2026)

Waktu = PERKIRAAN dari jumlah kata (VO belum dibuat, kuota Gemini). Total ±64 dtk sebelum tempo 1,05 (±61 dtk sesudahnya). Semua TIME digeser ke timestamp `words.json` saat VO jadi; urutan dan fungsi shot tetap.
Gaya: keluarga komik (palet dipilih user lewat `produksi.sh palet` setelah adegan pertama jadi). Rotasi terakhir: komikMint (Kursi Prioritas), komikMalam (Lembur Gratis), komikJingga (Disuruh Jadi Males), jadi kandidat utama `komik` (kuning-cyan-pink) yang belum dipakai sejak Lima Menit.
Tokoh: **Raka** (stickman "kamu", item maskot `#d64a33` = kaos/topi merah-oranye), **Dinda** (rambut kuncir, item teal), 4 teman lain (siluet sederhana, tanpa suara), pelayan (hanya tangan + nota). Set baru: **kafe**, meja panjang 6 kursi, lampu gantung, papan menu di dinding. Dibuat di kode adegan (kandidat `library/sets/kafe.js` bila dipakai lagi).
Harga di menu = properti cerita fiktif, bukan data riset (nasi goreng 25.000, iga bakar 90.000, steak 145.000, jus 20.000). Dipakai untuk membuat "seperenam" konkret: 90.000 ÷ 6 = 15.000.

## Aturan visual formula dialog
1. Tokoh yang bicara bergerak (angguk, tangan, badan condong); yang lain diam. Warna sorot caption: Raka oranye `#ffb36b`, Dinda cyan `#8fe8ff`, narator putih (`captionSpeakers` dari `speakers.json`).
2. Narator tidak punya tubuh. Ia hadir sebagai **kotak narasi komik** (persegi kuning, tepi hitam tebal, di atas panel y≈260-420) selama waktu beku. Kotak muncul di "Tahan." dan hilang di "Jalan lagi."
3. Waktu beku = semua kecuali Raka berubah abu kebiruan (desaturasi), partikel uap makanan berhenti di udara, jam dinding berhenti. Raka tetap berwarna. Ini membedakan titik TERPUTUS versi baru dari stempel TERPUTUS di #21/#23.
4. Pita caption y 1300-1390 kosong; teks penting di luar zona merah `tools/safezone.py`; elemen lebar tidak melewati x>870 di y 860-1560.

## Shot list
| SCENE | TIME | VOICEOVER | VISUAL | CAMERA | MOTION | TRANSITION | TEXT | SFX | RETENTION PURPOSE | KENAPA VISUAL INI |
|---|---|---|---|---|---|---|---|---|---|---|
| s01 | 0,0-2,3 | DINDA: Bagi rata aja ya, biar gampang! | OVERHEAD meja dari atas: 6 piring kosong, 6 tangan memegang menu. Menu Dinda terangkat tinggi di "rata" | top-down, diam | menu terangkat + bounce | (frame 0) | – | riuh kafe (murmur) | menarik perhatian, hook | Opening baru (bukan vonis, bukan layar HP, bukan insert tangan tunggal); meja dari atas langsung bilang "makan rame-rame" tanpa kata |
| s02 | 2,3-4,4 | RAKA: Oke. Aku nasi goreng aja. | medium Raka, telunjuk ke menu; baris NASI GORENG 25.000 menyala | eye-level | tunjuk | cut | – | pop kecil | menjelaskan, pasang ekspektasi | Penonton perlu tahu pilihan awal Raka yang "hemat" agar perubahannya terasa |
| s03 | 4,4-7,0 | DINDA: Mas, saya steak. Yang tiga ratus gram. | Dinda ke pelayan (tangan + nota); stiker steak besar muncul di kata "steak" | eye-level, sedikit low angle ke Dinda | stiker pop + uap | cut | STEAK 300 G · 145.000 | ding di "steak" | konflik | Konflik harus kelihatan sebagai benda; steak raksasa lucu dan langsung terbaca |
| s04 | 7,0-7,8 | RAKA: Steak? | bigFace Raka, mata membesar, alis naik | close-up | zoom-in cepat 1,0→1,15 | whip | – | swish | emosi, komedi | Reaksi satu kata butuh wajah dekat; ini satu-satunya close-up di babak awal |
| s05 | 7,8-11,6 | RAKA: Mas, nasi gorengnya ganti iga bakar deh. Sama jus alpukat. | Raka mencoret NASI GORENG di menu (spidol), stiker IGA BAKAR 90.000 dan JUS ALPUKAT muncul di katanya; teman lain di latar diam-diam membalik halaman menu | medium | coretan, stiker pop ×2 | cut | IGA BAKAR · JUS ALPUKAT | scribble, pop ×2 | konflik + penonton mengenali diri | Coretan nasi goreng = keputusan yang terlihat; teman yang membalik menu menanam "semua ikut" sebelum diungkap |
| s06 | 11,6-12,9 | NARATOR: Tahan. | FREEZE seluruh adegan: warna memudar ke abu-biru kecuali Raka, uap berhenti, kotak narasi kuning turun dari atas | wide, diam total | hanya kotak narasi bergerak | efek freeze (tanpa potong) | kotak narasi: "TAHAN." | freeze + musik putus (hening 0,5 dtk) | reveal, pemutus pola | Momen khas video; narator menghentikan waktu harus terasa fisik, bukan sekadar suara baru |
| s07 | 12,9-14,9 | RAKA: Eh? Kok semuanya diem? | Raka (satu-satunya berwarna) menoleh kiri-kanan, mengibaskan tangan di depan wajah Dinda yang beku | medium-wide | celingukan, kibas tangan | cut | – | – | komedi, membangun aturan dunia | Menunjukkan Raka sadar sedang dihentikan; inti formula "narator bisa dibantah" |
| s08 | 14,9-17,5 | NARATOR: Coba intip isi kepala teman-temanmu. | kamera menyapu (pan) wajah 4 teman beku, satu per satu | pan horizontal pelan | pan | cut | – | tick pelan | curiosity | Kamera bergerak karena ada alasan: "mengintip" satu per satu |
| s09 | 17,5-19,6 | RAKA: Semuanya mikir... toh dibagi enam. | 4 gelembung pikiran muncul serentak di atas 4 kepala, isinya sama: "toh dibagi 6" | wide | pop serentak di "dibagi enam" | cut | toh dibagi 6 (×4) | pop ×4 berurutan cepat | reveal "semua mikir sama" (angle G2) | Gelembung identik di semua kepala adalah angle riset dalam satu gambar |
| s10 | 19,6-25,0 | NARATOR: Kamu juga. Iga bakar itu cuma kamu bayar seperenamnya. Sisanya ditanggung mereka. | gelembung ke-5 muncul di kepala Raka ("kamu juga"); lalu piring iga bertuliskan 90.000 dipotong jadi 6 irisan; 5 irisan melayang ke 5 teman, Raka memegang satu: 15.000 | medium → close ke piring | potong, irisan melayang | cut (di "Iga bakar") | 90.000 ÷ 6 = 15.000 | pop, swish ×5 | konkretkan abstrak (mekanisme) | "Seperenam" abstrak bagi telinga; irisan yang terbang ke piring orang lain membuat beban yang dipindahkan terlihat |
| s11 | 25,0-27,5 | RAKA: Lho, kan adil. Semua bayar sama! | Raka menengadah ke kotak narasi, tangan terbuka protes | low angle dari belakang Raka ke kotak narasi | badan condong, tangan | cut | – | – | konflik (bantahan memanggil riset) | Arah pandang ke kotak narasi menegaskan tokoh sedang berdebat dengan narator |
| s12 | 27,6-30,8 | NARATOR: Tahun dua ribu empat, peneliti ngajak orang makan... | kotak narasi melebar jadi panel kartu riset: halaman jurnal ECONOMIC JOURNAL 2004 | diam | kartu meluncur dari atas | dipWhite | 2004 · RESTORAN SUNGGUHAN | whoosh | menjelaskan, kredibilitas | Kartu jurnal memberi tanda "ini bukan karangan" tanpa membaca daftar pustaka |
| s13 | 30,8-34,4 | ...di restoran sungguhan di Israel. Satu meja enam orang. | ilustrasi restoran lain (warna kartu riset, beda dari kafe Raka): meja bulat, 6 kursi terisi satu per satu di "enam orang" | wide | kursi terisi berurutan | cut | 6 ORANG / MEJA | tick ×6 | menjelaskan | Memisahkan dunia riset dari cerita Raka secara warna supaya penonton tahu mana data, mana fiksi |
| s14 | 34,5-40,6 | NARATOR: Yang bayar sendiri-sendiri, pesannya paling sedikit. Yang bagi rata, lebih banyak. Yang ditraktir, paling banyak. | tiga meja berdampingan; di tiap kata kunci, tumpukan piring di meja itu naik: SENDIRI (pendek) → RATA (lebih tinggi) → DITRAKTIR (paling tinggi, hampir keluar panel) | wide, sedikit dorong ke meja ketiga | tumpukan tumbuh berurutan | cut | BAYAR SENDIRI · BAGI RATA · DITRAKTIR | pop berurutan, stinger kecil di "paling banyak" | bukti (klaim #1), reveal | Perbandingan tiga kondisi tanpa angka diucapkan; tinggi tumpukan cukup sebagai urutan (sesuai brief: angka syikal tidak dipakai) |
| s15 | 40,9-43,3 | RAKA: Berarti aku sama aja kayak Dinda. | kembali ke kafe beku: Raka melirik Dinda (beku, steak di depannya), setetes keringat | medium two-shot | lirik + keringat | dip | – | – | emosi, komedi | Kembali ke cerita setelah data; two-shot menyandingkan "pelaku" dan "korban" yang ternyata sama |
| s16 | 43,5-47,3 | NARATOR: Lucunya, kebanyakan dari mereka bilang lebih suka bayar sendiri. | 10 ikon orang dalam satu baris; 8 mengangkat tangan di bawah label BAYAR SENDIRI | diam | tangan terangkat berurutan | cut | LEBIH SUKA BAYAR SENDIRI | pop ×8 cepat | ironi (klaim #2) | "Kebanyakan" divisualkan sebagai 8 dari 10 (dari ±80% di brief, via sekunder) tanpa diucapkan sebagai angka |
| s17 | 47,5-49,4 | RAKA: Terus kenapa tetap ngikut? | Raka memegang kepala dengan dua tangan | medium | goyang kepala | cut | – | – | curiosity (pertanyaan inti) | Pertanyaan penonton diucapkan tokoh; gestur bingung menahan sampai jawaban |
| s18 | 49,5-53,7 | NARATOR: Tiap orang ngitung buat dirinya sendiri. Ujungnya semua rugi bareng. | 6 gelembung kalkulator kecil di atas kepala (masing-masing "−15.000"), lalu printer kasir mengeluarkan struk yang terus memanjang sampai menyentuh lantai; total di ujung struk membesar | wide → tilt turun mengikuti struk | struk menjulur | cut | TOTAL ↑ | printer (tick cepat) + stinger | payoff penjelasan (klaim #3) | Struk yang menjulur panjang = "semua rugi bareng" dalam satu benda; ini juga gambar untuk cover |
| s19 | 53,7-55,4 | NARATOR: Oke. Jalan lagi. | kotak narasi naik dan hilang; warna kembali dari tengah ke tepi; uap makanan bergerak lagi | wide | warna menyebar | flash | – | whoosh, riuh kafe masuk lagi, musik masuk | LANJUT, lega | Mengakhiri waktu beku dengan cara yang sama ia dimulai (kebalikan dari s06) |
| s20 | 55,5-58,5 | RAKA: Gimana kalau cara bayarnya diundi, tapi habis pesan? | Raka berdiri sedikit, mengangkat gelas seperti usul; di meja muncul toples kecil berisi gulungan kertas undian | medium-wide | angkat tangan, toples pop | cut | DIUNDI SETELAH PESAN | pop | aksi baru | Toples undian membuat ide "cara bayar ditentukan setelah memesan" (Yaniv) bisa dilihat; diucapkan tokoh, bukan klaim narator |
| s21 | 58,5-61,2 | DINDA: Mas... steaknya batal deh. Nasi goreng aja. | Dinda menurunkan menu pelan, stiker STEAK dicoret jadi NASI GORENG; satu teman di latar ikut mencoret pesanannya | medium two-shot | turunkan menu, coretan | cut | ~~STEAK~~ NASI GORENG | scribble | payoff lucu | Mengulang gerak coretan s05 tapi terbalik: penonton membaca perubahan tanpa penjelasan |
| s22 | 61,2-64,2 | RAKA: Geng kamu tim bagi rata, atau bayar sendiri-sendiri? | Raka menghadap kamera; layar terbagi dua di belakangnya: BAGI RATA (kiri) vs BAYAR SENDIRI (kanan); frame terakhir kembali ke overhead meja (loop ke s01) | medium, menatap kamera | layar terbelah, lalu tilt ke atas jadi overhead | cut, akhir: tilt ke overhead | BAGI RATA vs BAYAR SENDIRI | pop ×2 | debat (komentar), loop | Pertanyaan pihak + dua kolom memberi penonton pilihan jelas untuk diketik; overhead di akhir menyambung ke frame pertama |

@music (perkiraan): 0-11,6 playful 0,35 · 11,6-13,0 HENING · 13,0-53,7 mystery 0,25 · 53,7-64,2 playful 0,4.
Jumlah shot: 22 dalam ±64 dtk (±21 shot/menit, di dalam rentang 15-25). Shot terpanjang s14 (6,1 dtk) berubah di dalamnya (tiga tumpukan berurutan).

## Belum pasti / dicek saat VO jadi
- Semua TIME digeser ke `words.json` dari `dialog_tts.py`; pergantian gambar di awal kata kunci (±0,35 dtk).
- Bila durasi akhir >65 dtk, kandidat hapus: s16 (80%), sesuai catatan retensi di naskah.
- s06/s19 butuh efek desaturasi parsial (Raka tetap berwarna). Belum ada di katalog; dibuat di kode adegan (filter warna per lapis).

## Draf shots.tsv (TIME perkiraan; disalin ke `studio/projects/bayar-rata-shorts/story/shots.tsv` setelah `produksi.sh init`)
```
@title	Bayar Rata
@music	0-11.6 playful 0.35; 13.0-53.7 mystery 0.25; 53.7-64.2 playful 0.4
s01	0.0	2.3	komik	cut	0.1 murmur -22	-	s01
s02	2.3	4.4	komik	cut	0.5 pop -14	-	s02
s03	4.4	7.0	komik	cut	0.9 ding -12	-	s03
s04	7.0	7.8	komik	whip	0.05 swish -12	-	s04
s05	7.8	11.6	komik	cut	0.6 scribble -12; 1.6 pop -14; 2.9 pop -14	-	s05
s06	11.6	12.9	komik	cut	0.0 freeze -8	-	s06
s07	12.9	14.9	komik	cut	-	-	s07
s08	14.9	17.5	komik	cut	0.3 tick -18	-	s08
s09	17.5	19.6	komik	cut	1.2 pop -12; 1.3 pop -12; 1.4 pop -12; 1.5 pop -12	-	s09
s10	19.6	25.0	komik	cut	0.1 pop -12; 2.0 swish -14; 2.6 swish -16	-	s10
s11	25.0	27.5	komik	cut	-	-	s11
s12	27.6	30.8	komik	dipWhite	0.1 whoosh -12	-	s12
s13	30.8	34.4	komik	cut	2.4 tick -16	-	s13
s14	34.5	40.6	komik	cut	1.4 pop -12; 3.4 pop -12; 5.3 stinger -10	-	s14
s15	40.9	43.3	komik	dip	-	-	s15
s16	43.5	47.3	komik	cut	1.5 pop -16	-	s16
s17	47.5	49.4	komik	cut	-	-	s17
s18	49.5	53.7	komik	cut	1.8 tick -14; 3.2 stinger -10	-	s18
s19	53.7	55.4	komik	flash	0.1 whoosh -10; 0.4 murmur -22	-	s19
s20	55.5	58.5	komik	cut	1.8 pop -12	-	s20
s21	58.5	61.2	komik	cut	1.6 scribble -12	-	s21
s22	61.2	64.2	komik	cut	1.0 pop -12; 1.3 pop -12	-	s22
```
