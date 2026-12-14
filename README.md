# Disiplin Saja, Cukupkah?

Situs tiga bahasa (Indonesia, Inggris, Arab) untuk artikel penelitian tentang pubertas, hasrat seksual, dan disiplin diri pada santri putra. Berisi artikel lengkap, tim peneliti, institusi, galeri, dan dashboard hasil dengan grafik SVG.

Peneliti: Muhammad Dzaky Rafif Ramadhan, Fatih Absyar Al-Mukhlisin, Ahmad Falih Abdillah, Muhammad Rasfan Asyiro Gunawan, Alvin Cahaya Al Ghifari, Faiz Hannan Athaillah. KMI Pondok Modern Tazakka, 2026.

## Menjalankan

Situs ini statis (HTML, CSS, JavaScript), tanpa proses build. Untuk GitHub Pages: Settings, Pages, pilih branch `main` dan folder `/ (root)`.

Untuk mencoba di komputer sendiri, jalankan `python3 -m http.server` di folder ini, lalu buka `http://localhost:8000`.

## Testimoni (Supabase)

Halaman Testimoni memakai Supabase (tabel + Storage), tanpa login: pengunjung otomatis masuk sebagai pengguna anonim.

1. Buat proyek di supabase.com.
2. Authentication -> Sign In / Providers -> aktifkan **Allow anonymous sign-ins**.
3. SQL Editor -> tempel isi `supabase-setup.sql` -> Run (sudah termasuk izin `grant` untuk Data API).
4. Project Settings -> API: salin **Project URL** dan **anon/publishable key** ke `supabase-config.js`.
5. Commit dan push. Selama `supabase-config.js` masih kosong, halaman Testimoni hanya menampilkan pesan "belum bisa dimuat".

Kunci anon memang publik; keamanan diatur oleh aturan RLS di `supabase-setup.sql`. Jangan pernah memasukkan service_role key. Jika muncul "permission denied for table testimoni", jalankan ulang bagian `grant` di `supabase-setup.sql`. Untuk moderasi, hapus baris di Table Editor Supabase.

## Struktur

- `index.html`, `style.css`, `app.js`: kerangka dan tampilan
- `tx-id.js`, `tx-en.js`, `tx-ar.js`: teks artikel per bahasa
- `article.js`, `charts.js`, `i18n.js`, `testi.js`: render artikel, grafik, teks antarmuka, testimoni
- `supabase-config.js`, `supabase-setup.sql`: konfigurasi dan skema Supabase
- `img/`: logo dan Gambar 1
- `team.js`, `video/`: halaman Tim Peneliti bergaya panggung "starting line-up" (pola aquaplant.scientaz.id). Tiap anggota punya `video/<nama>.mp4` (H.264, 720x2560: separuh atas warna, separuh bawah masker latar), `-poster.webp`, dan `-thumb.webp`. Urutan dan nama ada di `MEMBERS` dalam `team.js`.
