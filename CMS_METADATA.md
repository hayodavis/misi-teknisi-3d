# Metadata & Panduan Unggah CMS Ruang Murid (`cms.murid.belajar.id`)

Dokumen ini berisi seluruh metadata resmi siap tempel untuk mengunggah bahan ajar **Gim Edukasi** ke Ruang Murid Kemendikdasmen. Seluruh panjang karakter telah tervalidasi otomatis oleh unit test `src/tests/scoring.test.ts`.

---

## 1. Informasi Materi CMS

- **Tipe Bahan Ajar:** `Gim Edukasi` (HTML5 SPA `.zip`)
- **Jenjang / Sasaran:** `Jenjang SMK · Fase E · Program Keahlian Teknik Jaringan Komputer dan Telekomunikasi (TJKT)` *(tanpa penyebutan kelas)*
- **Elemen / Topik:** Kecakapan Kerja Dasar (*Basic Job Skills*), K3, Budaya Kerja 5R, Pembuatan Laporan Tertulis, serta Penggunaan dan Konfigurasi Peralatan TJKT (Sistem Operasi, Router, Switch, Virtualisasi, Server)

### Judul Materi *(Syarat: 40–55 karakter · Aktual: 50 karakter)*
```text
K3, Budaya Kerja 5R & Peralatan TJKT: Misi Teknisi
```

### Pertanyaan Pemantik *(Syarat: 60–80 karakter · Aktual: 70 karakter)*
```text
Siapkah kamu menjaga K3, 5R, dan jaringan TJKT tanpa satu pun insiden?
```

### Deskripsi Materi *(Syarat: 400–800 karakter · Aktual: 609 karakter · Bebas info kelas)*
```text
Pernah membayangkan mengendalikan langsung karakter teknisi jaringan 3D tanpa satu pun insiden kerja? Di gim aksi eksplorasi 3D ini, kamu menjalankan sosok teknisi memakai tombol D-Pad/WASD dan tombol aksi untuk menuntaskan lima misi nyata: memadamkan api rak server dengan APAR CO2 3D, memasang rambu ISO 7010 & memanjat menara antena 12 meter, menerapkan budaya 5R di bengkel, mengumpulkan bukti untuk laporan tertulis, hingga menyalakan OS, Router, Switch, Virtualisasi, dan Server sampai paket data 3D meluncur lancar. Dilengkapi Buku Saku SOP, Perisai K3, Mode Hemat Grafis, dan Kartu Kompetensi digital!
```

---

## 2. Berkas Siap Unggah (`release/`)

1. **Gambar Sampul (*Thumbnail*):** `release/sampul-840x472.jpg`
   - Rasio **16:9**, dimensi tepat **`840 × 472 px`**, format **JPG ±100 KB**.
   - Memuat label `JENJANG SMK · FASE E TJKT`, judul kontras tinggi, ilustrasi akurat (ISO 7010, 5R, Router/Switch/Hypervisor/Server), **bebas logo lembaga dan nama kreator**.
2. **Paket ZIP Gim Edukasi CMS:** `release/k3-5r-tjkt-misi-teknisi-cms.zip`
   - Dibangun dari `npm run build:cms` (`dist-cms/`) menggunakan skrip `package-cms-zip.ps1`.
   - `index.html` tepat di root arsip, path POSIX (`/`), **tanpa Service Worker / `manifest.webmanifest`**, **0 URL/CDN eksternal**, dan ukuran jauh di bawah batas **25 MB**.

---

## 3. Penempatan Kredit Kreator & Kepatuhan

- **Kreator:** `Davis Nur Iqbal Rifandi, S.Pd`
- **Instansi:** `SMK Negeri 1 Turen`
- **Penempatan:** Tercantum **hanya** pada halaman belakang **Tentang & Kredit Kreator** (`AboutPage.tsx`). Laman Muka (`HomePage.tsx`) dan Gambar Sampul (`sampul-840x472.jpg`) 100% bersih dari nama kreator maupun logo lembaga.
- **Privasi (UU PDP):** Tanpa login, tanpa pengiriman data ke server, nama pada Kartu Hasil opsional & disanitasi anti-XSS.
- **Hak Cipta Aset & Label AI:** Seluruh dunia 3D PBR interaktif (Three.js + `RoomEnvironment`), karakter teknisi 3D, rambu ISO 7010, dan SFX Web Audio API dibuat orisinal tanpa merek komersial. Ilustrasi studio 3D pada Gambar Sampul dan Laman Muka dihasilkan oleh AI dan telah diberi keterangan *"Ilustrasi dihasilkan oleh AI"* dengan tipografi & rambu vektor terverifikasi 100% akurat. Font lokal `@fontsource/plus-jakarta-sans` & `@fontsource/jetbrains-mono` (OFL), ikon `lucide-react` (ISC).
