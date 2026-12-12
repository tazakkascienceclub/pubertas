# Disiplin Saja, Cukupkah?

Situs tiga bahasa (Indonesia, Inggris, Arab) untuk artikel penelitian tentang pubertas, hasrat seksual, dan disiplin diri pada santri putra. Berisi artikel lengkap, tim peneliti, institusi, galeri, dan dashboard hasil dengan grafik SVG.

Peneliti: Muhammad Dzaky Rafif Ramadhan, Fatih Absyar Al-Mukhlisin, Ahmad Falih Abdillah, Muhammad Rasfan Asyiro Gunawan, Alvin Cahaya Al Ghifari, Faiz Hannan Athaillah. KMI Pondok Modern Tazakka, 2026.

## Menjalankan

Situs ini statis (HTML, CSS, JavaScript), tanpa proses build. Untuk GitHub Pages: Settings, Pages, pilih branch `main` dan folder `/ (root)`.

Untuk mencoba di komputer sendiri, jalankan `python3 -m http.server` di folder ini, lalu buka `http://localhost:8000`.

## Catatan

Halaman **Testimoni** memakai penyimpanan data dan unggah video milik artifact Claude. Di luar artifact (misalnya GitHub Pages) halaman itu hanya menampilkan pesan bahwa testimoni belum bisa dimuat. Halaman lain berfungsi normal.

## Struktur

- `index.html`, `style.css`, `app.js`: kerangka dan tampilan
- `tx-id.js`, `tx-en.js`, `tx-ar.js`: teks artikel per bahasa
- `article.js`, `charts.js`, `i18n.js`, `testi.js`: render artikel, grafik, teks antarmuka, testimoni
- `img/`: logo dan Gambar 1
