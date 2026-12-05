import type { MissionMeta, SopSection } from '../types/game';

export const MISSIONS: MissionMeta[] = [
  {
    id: 'm1',
    dayLabel: 'Misi 1 · Hari Ke-1',
    elementCode: 'Elemen a',
    title: 'K3 di Lingkungan Kerja',
    shortTitle: 'K3 Lingkungan Kerja',
    subtitle:
      'Audit bahaya bengkel & ruang server, praktik kerja aman, serta prosedur darurat sengatan listrik dan APAR.',
    targetTimeSec: 210,
    topics: [
      'Praktik Kerja yang Aman',
      'Bahaya di Tempat Kerja',
      'Prosedur Penanganan Kecelakaan Kerja',
    ],
    accentColor: 'amber',
    badgeName: 'Pengawas K3 Andal',
  },
  {
    id: 'm2',
    dayLabel: 'Misi 2 · Hari Ke-2',
    elementCode: 'Elemen b',
    title: 'Pencegahan Kecelakaan & Kerja Ketinggian',
    shortTitle: 'Pencegahan & Ketinggian',
    subtitle:
      'Pemasangan rambu ISO 7010, urutan SOP/LOTO, kelengkapan APD indoor & menara, dan prosedur kerja di tempat tinggi.',
    targetTimeSec: 240,
    topics: [
      'Rambu-Rambu Keselamatan',
      'Prosedur Kerja (SOP & LOTO)',
      'Penggunaan Alat Pelindung Diri (APD)',
      'Prosedur Bekerja di Tempat Tinggi',
    ],
    accentColor: 'sky',
    badgeName: 'Spesialis Pencegahan & Ketinggian',
  },
  {
    id: 'm3',
    dayLabel: 'Misi 3 · Hari Ke-3',
    elementCode: 'Elemen c',
    title: 'Budaya Kerja 5R di Bengkel TJKT',
    shortTitle: 'Budaya Kerja 5R',
    subtitle:
      'Transformasi meja kerja teknisi melalui aksi Ringkas, Rapi (Shadow Board), Resik, serta audit Rawat dan Rajin.',
    targetTimeSec: 180,
    topics: [
      'Ringkas (Seiri)',
      'Rapi (Seiton)',
      'Resik (Seiso)',
      'Rawat (Seiketsu) & Rajin (Shitsuke)',
    ],
    accentColor: 'emerald',
    badgeName: 'Duta Budaya 5R',
  },
  {
    id: 'm4',
    dayLabel: 'Misi 4 · Hari Ke-4',
    elementCode: 'Elemen d',
    title: 'Pembuatan Laporan Tertulis Teknisi',
    shortTitle: 'Laporan Kerja Tertulis',
    subtitle:
      'Menyusun sistematika Berita Acara Pekerjaan & K3 secara kronologis serta melengkapi data uji yang objektif.',
    targetTimeSec: 180,
    topics: [
      'Sistematika Laporan Kerja Baku',
      'Data Objektif & Terukur dari Log',
      'Catatan K3 & Dokumentasi Uji',
    ],
    accentColor: 'indigo',
    badgeName: 'Dokumentator Profesional',
  },
  {
    id: 'm5',
    dayLabel: 'Misi 5 · Hari Ke-5',
    elementCode: 'Elemen e',
    title: 'Penggunaan & Konfigurasi Peralatan TJKT',
    shortTitle: 'Peralatan & Konfigurasi TJKT',
    subtitle:
      'Deploy jaringan lab end-to-end: Sistem Operasi, Router, Managed Switch, Virtualisasi Hypervisor, dan Server.',
    targetTimeSec: 300,
    topics: [
      'Sistem Operasi',
      'Router',
      'Switch',
      'Virtualisasi',
      'Server',
    ],
    accentColor: 'cyan',
    badgeName: 'Arsitek Jaringan TJKT',
  },
];

export const SOP_HANDBOOK: SopSection[] = [
  {
    id: 'm1',
    code: 'SOP-A · K3',
    title: 'K3 di Lingkungan Kerja',
    summary:
      'Keselamatan dan Kesehatan Kerja (K3) melindungi teknisi, perangkat keras, dan kelangsungan layanan jaringan dari kecelakaan maupun penyakit akibat kerja.',
    keyPoints: [
      {
        heading: '1. Praktik Kerja yang Aman',
        detail:
          'Putuskan catu daya sebelum membuka casing, kenakan gelang antistatis (ESD), jaga postur ergonomis (layar sejajar mata), dan jauhkan cairan dari perangkat bertegangan.',
      },
      {
        heading: '2. Bahaya di Tempat Kerja TJKT',
        detail:
          'Bahaya listrik (kabel terkelupas, stopkontak daisy-chain/overload), bahaya fisik (kabel melintang memicu tersandung, akses APAR terhalang), dan bahaya ergonomis.',
      },
      {
        heading: '3. Penanganan Kecelakaan Kerja',
        detail:
          'Pada sengatan listrik: JANGAN menyentuh korban langsung; matikan MCB/sumber listrik terlebih dahulu atau pisahkan dengan isolator kering. Untuk kebakaran perangkat listrik (Kelas C): gunakan APAR CO2 atau Dry Chemical Powder dengan teknik PASS (Pull, Aim, Squeeze, Sweep) — dilarang memakai air!',
      },
    ],
    goldenRule:
      'Keselamatan nyawa selalu di atas kecepatan kerja: matikan sumber bahaya sebelum menolong atau memperbaiki.',
  },
  {
    id: 'm2',
    code: 'SOP-B · Pencegahan',
    title: 'Pencegahan Kecelakaan & Kerja Ketinggian',
    summary:
      'Kecelakaan dicegah secara berlapis melalui rambu standar, prosedur kerja baku (SOP/LOTO), APD sesuai risiko, dan kontrol kerja di tempat tinggi.',
    keyPoints: [
      {
        heading: '1. Rambu Keselamatan (ISO 7010)',
        detail:
          'Merah (lingkaran bergaris silang / persegi pemadam) = Larangan & Alat Pemadam; Kuning (segitiga) = Peringatan bahaya; Biru (lingkaran) = Kewajiban APD; Hijau (persegi) = Evakuasi & P3K.',
      },
      {
        heading: '2. Prosedur Kerja & LOTO',
        detail:
          'Lockout-Tagout (LOTO) memastikan sumber energi dikunci, diberi label peringatan, dan diverifikasi nol tegangan (test before touch) sebelum perawatan panel.',
      },
      {
        heading: '3. Alat Pelindung Diri (APD)',
        detail:
          'Sesuaikan APD dengan zona tugas. Perawatan rak/PC: gelang ESD, sepatu safety isolasi, kacamata pelindung. Menara/ketinggian: helm bertali dagu, full-body harness + double lanyard, sarung tangan kerja, sepatu anti-slip.',
      },
      {
        heading: '4. Prosedur Bekerja di Tempat Tinggi',
        detail:
          'Wajib cek cuaca/angin & izin kerja, pasang barikade bawah & tool lanyard agar alat tidak jatuh, terapkan 3 titik tumpu (three-point contact) + 100% tie-off, dan kaitkan hook pada titik jangkar rangka utama di atas bahu.',
      },
    ],
    goldenRule:
      'APD adalah benteng terakhir — selalu dahulukan inspeksi area, LOTO, dan 100% tie-off saat di ketinggian.',
  },
  {
    id: 'm3',
    code: 'SOP-C · 5R',
    title: 'Budaya Kerja 5R',
    summary:
      '5R menciptakan lingkungan bengkel dan ruang server yang aman, cepat diakses, bebas kesalahan, serta memperpanjang usia peralatan.',
    keyPoints: [
      {
        heading: 'Ringkas (Seiri)',
        detail:
          'Memilah barang yang benar-benar dibutuhkan di area kerja dan menyingkirkan barang rusak, bekas pakai, atau tidak relevan.',
      },
      {
        heading: 'Rapi (Seiton)',
        detail:
          'Menata setiap alat dan kabel pada tempat khusus berlabel (mis. shadow board & rak kabel) agar mudah ditemukan dalam hitungan detik.',
      },
      {
        heading: 'Resik (Seiso)',
        detail:
          'Membersihkan meja kerja, sisa kupasan jaket UTP, dan debu ventilasi sekaligus memeriksa kondisi keausan alat.',
      },
      {
        heading: 'Rawat (Seiketsu) & Rajin (Shitsuke)',
        detail:
          'Rawat = membakukan standar (label warna, daftar cek, jadwal piket). Rajin = membiasakan disiplin 5R setiap hari tanpa perlu diawasi.',
      },
    ],
    goldenRule:
      'Tempat untuk setiap alat, dan setiap alat kembali ke tempatnya dalam kondisi bersih siap pakai.',
  },
  {
    id: 'm4',
    code: 'SOP-D · Laporan',
    title: 'Pembuatan Laporan Tertulis',
    summary:
      'Laporan kerja tertulis (Berita Acara Instalasi, Pemeliharaan, atau Insiden K3) menjadi bukti akuntabilitas teknisi dan rujukan pemeliharaan berikutnya.',
    keyPoints: [
      {
        heading: '1. Sistematika Baku',
        detail:
          'Urutan logis: (1) Judul, Tanggal & Identitas Tugas → (2) Tujuan & Kondisi Awal → (3) Alat, Bahan & Catatan K3 → (4) Langkah Kerja & Data Hasil Uji → (5) Kesimpulan, Rekomendasi & Pengesahan.',
      },
      {
        heading: '2. Objektif & Terukur',
        detail:
          'Tulis fakta hasil ukur nyata (mis. hasil ping 0% packet loss, ping rata-rata 0,4 ms, pin 3 UTP putus diganti T568B), bukan opini samar seperti "jaringan lumayan lancar".',
      },
      {
        heading: '3. Bahasa Baku & Lengkap',
        detail:
          'Gunakan bahasa Indonesia sesuai EYD, cantumkan temuan K3 serta tindak lanjutnya, dan sertakan tanda tangan/pengesahan penanggung jawab.',
      },
    ],
    goldenRule:
      'Pekerjaan teknisi belum selesai sebelum hasil uji dan catatan K3 terdokumentasi secara akurat.',
  },
  {
    id: 'm5',
    code: 'SOP-E · TJKT',
    title: 'Peralatan & Konfigurasi TJKT',
    summary:
      'Lima pilar infrastruktur jaringan modern bekerja terpadu mulai dari workstation hingga layanan server.',
    keyPoints: [
      {
        heading: '1. Sistem Operasi',
        detail:
          'Pisahkan partisi / (sistem), /home (data), dan swap pada skema GPT; atur IP statis (mis. 192.168.10.10/24), Gateway (.1), dan DNS (.2).',
      },
      {
        heading: '2. Router',
        detail:
          'Menghubungkan jaringan berbeda (WAN ↔ LAN), bertindak sebagai Default Gateway, menjalankan NAT Masquerade ke WAN, dan mengatur DHCP Pool di luar rentang IP statis.',
      },
      {
        heading: '3. Managed Switch',
        detail:
          'Memisahkan domain broadcast dengan VLAN: port perangkat akhir memakai mode Access (VLAN 10 Server/Admin, VLAN 20 Klien), sedangkan port uplink ke Router memakai mode Trunk (802.1Q).',
      },
      {
        heading: '4. Virtualisasi (Hypervisor)',
        detail:
          'Menjalankan beberapa VM dalam satu mesin fisik. Alokasikan vCPU, RAM, dan SSD sesuai kebutuhan VM sambil menyisakan cadangan (headroom) bagi Host OS, serta gunakan jaringan Bridged agar VM terjangkau jaringan lab.',
      },
      {
        heading: '5. Server Layanan',
        detail:
          'Jalankan layanan esensial (DHCP, DNS 53, HTTP/HTTPS 80/443), nonaktifkan protokol rentan seperti Telnet (23/TCP), buka firewall secara selektif, dan verifikasi dengan uji ping/DNS.',
      },
    ],
    goldenRule:
      'Rencanakan pengalamatan IP, VLAN, dan keamanan port sebelum mengaktifkan layanan ke seluruh pengguna.',
  },
];
