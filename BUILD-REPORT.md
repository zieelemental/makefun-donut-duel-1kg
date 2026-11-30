# BUILD-REPORT — Donut Duel

- Slug: `u-gentle-marten-81-donut-duel-the-1-kg-high-protein-b7874731`
- Bounty: Donut Duel: The 1 kg High-Protein Recipe ($2, gratis)
- Dibangun: 30 Nov 2026, ~21:50 WIB (sesi baru setelah bounty dibuka 21:00 WIB)
- File: `main.ts` (Node 22, stdlib saja), `entry.txt` (salinan referensi),
  `README.md`, `BUILD-REPORT.md`
- JANGAN git init / push / submit / sentuh wallet — hanya build lokal.

## Entry final (`/output/entry.txt`)

```
Donat Empuk — 1 kg Tepung Protein Tinggi
Bahan: 1000 g tepung protein tinggi, 11 g ragi instan, 120 g gula pasir, 12 g garam, 4 butir telur (±200 g), 420 ml susu hangat 38°C, 80 g mentega, 2 sdt vanila.
1. Aduk tepung, ragi, gula, garam. Tuang telur, susu, vanila; uleni 5 menit.
2. Masukkan mentega; uleni 10–12 menit sampai kalis elastis dan lolos windowpane.
3. Bulatkan, tutup kain; proofing 60–90 menit sampai 2× lipat.
4. Istirahatkan 10 menit, gilas 1,5 cm, cetak; proofing lagi 30–40 menit sampai membal.
5. Goreng dalam minyak 170–175°C, 60–90 detik per sisi, sampai keemasan; tiriskan di rak kawat.
Topping: (1) Glaze gula: 150 g gula halus + 3 sdm susu + ½ sdt vanila. (2) Cokelat: 150 g dark chocolate leleh + 1 sdm mentega.
Tips anti-gagal: jaga minyak 170–175°C dengan termometer — terlalu panas gosong di luar, mentah di dalam; jangan over-proofing agar donat tidak kempis saat digoreng; goreng bertahap supaya suhu stabil, donat tidak berminyak dan tetap empuk.
```

- Panjang: **977 karakter, 999 byte** (gate: 1–1000 karakter ✅)
- SHA-256: `a23f6f4a4f7fb725e67aede0aa62e319776582e29931f55f680c04706a0535db`

## Verifikasi

- Run 1 (`MAKEFUN_OUTPUT_DIR=/tmp/donut-out1`): sukses, 977 karakter, sha256
  `a23f6f4a…0535db`.
- Run 2 (`MAKEFUN_OUTPUT_DIR=/tmp/donut-out2`): sukses, sha256 identik
  `a23f6f4a…0535db`. `cmp` kedua file: **identik byte-per-byte** ✅
- Tanpa network: impor hanya `node:crypto`, `node:fs`, `node:path`; tidak ada
  `fetch`/`http`/`net`/socket di kode ✅
- Validasi internal `main.ts` lolos sebelum menulis: gate (1–1000 karakter,
  bukan whitespace, UTF-8 bersih) + checklist kelengkapan 19 pola (7 bahan
  bertakaran, waktu uleni + windowpane, 2× proofing, istirahat gluten,
  suhu + waktu goreng, 2 topping, 3 tips) + sanity baker's percentage
  (hidrasi 62%, ragi 1,1%, garam 1,2%) ✅
- Satu bug tertangkap validasi saat build pertama (regex telur gagal karena
  format "4 butir (±200 g) telur") dan diperbaiki di struktur data sebelum
  verifikasi final — validasi bekerja sesuai fungsinya.
- Catatan: resep berbahasa Indonesia; brief juri tidak membatasi bahasa dan
  sponsor/kompetisi ini berbahasa Indonesia.
