# Motion spec: Lomba Sabar (komik bergerak v2). Skill motion-intelligence, tahap 6
Gaya gerak: komik, ritme cepat. Alat v2 (library `webtoon.js`): gulir kilat + garis kecepatan, impact frame putih, goyang layar saat benturan, zoom isi panel, panel yang menembus bingkai (`break`), punchline tersembunyi (`peek`). Sound design otomatis: `tools/webtoon_sfx.py`.
| Baris / panel | Aksi dan niat | Bobot / timing | Efek dan alasannya | Kamera (gulir) | Tahan |
|---|---|---|---|---|---|
| p1-p3 | cold open: Dedi sudah duduk, loketnya tutup; kalender MINGGU ditanam | napas pelan, mata menoleh | TUTUP bergetar kecil; zoom +5-8% mendorong ke wajah | gulir pelan, mengikuti VO | 1 dtk di wajah Dedi ("...") |
| p4 | Hasan datang dan duduk (DUK) | langkah 4x lalu duduk berat | goyang 6 saat duduk (benturan kecil) | gulir 0,9 dtk | - |
| p5-p6 | saling menghitung: mata melirik, garis hitungan muncul berurutan | zoom +10% pelan, mata bergeser | "?!" pop terlambat 1,6 dtk setelah Hasan sadar | gulir 0,6 | - |
| p7-p8 | tikar digelar, bantal jatuh (PLUK) | tikar memanjang ease.out; bantal jatuh ease.in | SREEET, PLUK pitch rendah | gulir 0,5 (tempo naik) | - |
| p9-p10 | tenda kecil lalu tenda raksasa | tenda pop outBack; tenda besar **menembus bingkai** | goyang 8 lalu 16 + impact frame putih di p10 (puncak eskalasi) | gulir kilat 0,4 lalu 0,3 | - |
| p11-p12 | bekal bertingkat bertambah (rantang 1→4) | rantang naik 1 tingkat/0,45 dtk | GLUDUK pitch turun | gulir 0,4 | - |
| p13 | loket tetap tutup, sore, semua tidur | pull -6% (tarik: waktu berlalu) | zzz melayang | gulir lambat 1,2 | 1,2 dtk |
| p14-p17 | batuk, air, menolak, menerima | batuk bergetar; botol bergoyang; wajah berubah dari marah ke senang terlambat 0,5 dtk | UHUK ganda, GLEK | gulir 0,5-0,7 | - |
| p18 | malam, kompor, cerita cucu | pelan; dua thought bubble cucu muncul berurutan | zoom +6%, ding kecil tiap cucu | gulir 1,0 | 6 dtk tenang (napas sebelum puncak) |
| **hening 1 dtk** | VO berhenti; hanya detak jantung -26 dB | - | - | - | sengaja |
| p19 | lampu loket menyala (KLIK!) | - | **gulir kilat 0,25 + impact frame + goyang 12 + stinger**: kejutan setelah hening | kilat | - |
| p20-p22 | berdiri serentak, peci, baju | HUP pop; close-up berurutan | - | gulir 0,5 | - |
| p23-p24 | petugas keluar, menempel kertas (dari belakang, terbalik) | pop petugas 0,4 dtk; kertas membesar ease.out | TEK | gulir 0,8 | - |
| p25-p26 | membaca pelan, lebih pelan | mata bergeser makin lambat; zoom +12%, +16% | tick jam tiap 0,6 dtk (ketegangan) | gulir 0,9 | - |
| **p27 punchline tersembunyi** | kertas hanya mengintip (bagian atas), baris "TUTUP." di bawah tepi layar | peek: gulir berhenti sebelum teks; hening 0,6 dtk; riser 0,9 dtk | pada `until` 64,55: gulir membuka + impact frame + goyang 16 + stinger + impact | gulir 0,5 setelah menahan | 0,6 dtk hening |
| p28 | kalender MINGGU dilingkari (bayar detail p2) | lingkaran merah mengembang outBack | ASTAGA + ding | gulir kilat 0,35 | - |
| p29-p30 | Hasan tertawa duluan, Dedi menyusul | kepala bergetar (tilt sin) | HAHAHA / HEHEHE; pop staccato = tawa | gulir 0,6 + goyang 7 | - |
| p31-p32 | besoknya, 05.00; Hasan datang membawa dua tikar | Hasan masuk ease.out 1,6 dtk; tikar diserahkan | DUA! + ding resolusi + shimmer; kembali ke komposisi p1 = loop | gulir 1,0 | tahan sampai akhir |
Batas: acting wajah hanya lewat ekspresi bawaan; dinilai di contact sheet.
