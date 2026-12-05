# K3, Budaya Kerja 5R & Peralatan TJKT: Misi Teknisi (3D)

![Sampul Gim Aksi 3D](./release/sampul-840x472.jpg)

Gim Edukasi **3D PBR Interaktif (Three.js + `RoomEnvironment` 100% Luring)** untuk **Jenjang SMK · Fase E · Program Keahlian Teknik Jaringan Komputer dan Telekomunikasi (TJKT)** sesuai standar **Ruang Murid Kemendikdasmen (`cms.murid.belajar.id`)**.

- **Mainkan Online (GitHub Pages):** https://hayodavis.github.io/misi-teknisi-3d/
- **Paket Unggah CMS Ruang Murid:** `release/k3-5r-tjkt-misi-teknisi-cms.zip` (0,98 MB, tanpa Service Worker, `index.html` di root)
- **Gambar Sampul CMS (`840 × 472 px`):** `release/sampul-840x472.jpg`
- **Metadata Siap Tempel CMS:** [CMS_METADATA.md](./CMS_METADATA.md)

## Cakupan 5 Misi 3D (Elemen a – e)

1. **Misi 1 — K3 di Lingkungan Kerja:** Audit 6 bahaya bengkel 3D, tanggap darurat sengatan listrik di Panel MCB 3D, serta memadamkan api rak server memakai **APAR CO2 3D** & teknik PASS.
2. **Misi 2 — Pencegahan Kecelakaan & Kerja Ketinggian:** Pemasangan 5 rambu **ISO 7010 3D**, kelengkapan APD 3D (langsung tampak di karakter), prosedur **LOTO**, dan **memanjat Menara Antena 12 Meter 3D**.
3. **Misi 3 — Budaya Kerja 5R:** Aksi sortir **Ringkas** (*Baki Alat Aktif* vs *Tong Limbah*), penataan **Rapi** (*Shadow Board 3D*), pembersihan **Resik** memakai *Blower 3D*, serta audit **Rawat & Rajin**.
4. **Misi 4 — Pembuatan Laporan Tertulis:** Mengumpulkan 3 bukti data ukur di lab 3D (LAN Tester T568B, PDU K3, Log Ping) lalu menyusun Berita Acara objektif & baku.
5. **Misi 5 — Penggunaan & Konfigurasi Peralatan TJKT:** Konfigurasi 5 perangkat 3D di Ruang NOC (*Sistem Operasi, Router 5-Port, Managed Switch 8-Port VLAN, Hypervisor Virtualisasi, dan Server Layanan*) lengkap dengan konsol CLI *real-time* dan animasi **paket data 3D end-to-end**.

## Kontrol Permainan

- **Layar Sentuh (HP/Tablet/IFP):** D-Pad 4 arah (kiri bawah) + tombol `[A] AKSI` & `[B] ALAT/SEMPROT/KAIT` (kanan bawah), tombol ganti sudut kamera, serta **Mode Hemat Grafis**.
- **Keyboard (Laptop/PC):** `WASD` atau Tombol Panah untuk berjalan/memanjat, `E` / `Spasi` untuk `[A]`, dan `F` / `Shift` untuk `[B]`.

## Perintah Pengembangan Lokal

```bash
npm install
npm run dev           # Jalankan server lokal
npm run typecheck     # Cek tipe TypeScript
npm test              # Jalankan 25 unit test Vitest
npm run build         # Build PWA (dist/) untuk hosting mandiri / GitHub Pages
npm run build:cms     # Build khusus CMS Ruang Murid (dist-cms/, tanpa SW)
npm run generate:assets # Regenerasi ikon PWA, sampul 840x472 px & visual hero
```

## Kredit Kreator

Dikembangkan oleh **Davis Nur Iqbal Rifandi, S.Pd** — **SMK Negeri 1 Turen**.
