export interface ReportSectionBlock {
  id: string;
  order: number;
  title: string;
  hint: string;
}

export interface ReportBlankField {
  id: string;
  sectionLabel: string;
  prompt: string;
  options: {
    id: string;
    text: string;
    correct: boolean;
    feedback: string;
  }[];
}

export const REPORT_STRUCTURE_BLOCKS: ReportSectionBlock[] = [
  {
    id: 'sec-1',
    order: 1,
    title: '1. Judul, Tanggal & Identitas Tugas',
    hint: 'Memuat nomor berita acara, tanggal pelaksanaan, lokasi, dan nama petugas.',
  },
  {
    id: 'sec-2',
    order: 2,
    title: '2. Tujuan & Ringkasan Kondisi Awal',
    hint: 'Menjelaskan sasaran pekerjaan dan kondisi gangguan sebelum ditangani.',
  },
  {
    id: 'sec-3',
    order: 3,
    title: '3. Alat, Bahan & Catatan K3/5R',
    hint: 'Daftar perangkat, bahan habis pakai, APD yang dipakai, dan temuan keselamatan.',
  },
  {
    id: 'sec-4',
    order: 4,
    title: '4. Prosedur Kerja & Data Hasil Pengujian',
    hint: 'Kronologi langkah perbaikan disertai angka ukur (LAN tester, ping, throughput).',
  },
  {
    id: 'sec-5',
    order: 5,
    title: '5. Kesimpulan, Rekomendasi & Pengesahan',
    hint: 'Status akhir (Tuntas/Tindak Lanjut), saran pencegahan, dan tanda tangan penanggung jawab.',
  },
];

export const FIELD_LOG_NOTES = [
  'Lokasi      : Lab Jaringan 2 — Rak Distribusi Utama',
  'Keluhan     : PC Lab 04 tidak terhubung ke portal internal (Request Timed Out)',
  'Temuan K3   : Stopkontak rak bertumpuk 2 cabang (diganti ke PDU rak ber-MCB)',
  'Temuan Fisik: Kabel UTP Patch Port 4 pin 3 putus (diuji dengan LAN Tester)',
  'Tindakan    : Terminasi ulang RJ45 standar T568B & rapikan kabel ke cable management',
  'Hasil Uji   : LAN Tester pin 1–8 menyala berurutan; ping 192.168.10.2 -> 0% loss, avg 0.45 ms',
];

export const REPORT_BLANK_FIELDS: ReportBlankField[] = [
  {
    id: 'blank-1',
    sectionLabel: 'A. Rumusan Kondisi Awal',
    prompt: 'Pilih kalimat laporan kondisi awal yang paling objektif dan akurat:',
    options: [
      {
        id: 'b1-ok',
        text: 'PC Lab 04 mengalami kegagalan koneksi ke server internal (Request Timed Out) dan hasil uji LAN Tester menunjukkan pin 3 pada kabel patch Port 4 terputus.',
        correct: true,
        feedback:
          'Tepat! Kalimat ini faktual, menyebut perangkat spesifik (PC Lab 04, Port 4), dan merujuk hasil alat ukur.',
      },
      {
        id: 'b1-bad',
        text: 'Internet di lab sepertinya lemot dan kabelnya kayaknya ada yang rusak dari kemarin.',
        correct: false,
        feedback:
          'Terlalu subjektif! Hindari kata "sepertinya/kayaknya" dalam laporan tertulis teknis.',
      },
    ],
  },
  {
    id: 'blank-2',
    sectionLabel: 'B. Catatan Keselamatan Kerja (K3)',
    prompt: 'Bagaimana mendokumentasikan temuan K3 di rak distribusi?',
    options: [
      {
        id: 'b2-ok',
        text: 'Ditemukan sambungan stopkontak bertumpuk pada rak distribusi; dilakukan pengalihan catu daya ke PDU rak ber-MCB serta penggunaan gelang ESD sebelum penanganan perangkat.',
        correct: true,
        feedback:
          'Benar! Menuliskan temuan risiko K3 sekaligus tindakan korektifnya menjadi bukti budaya kerja aman.',
      },
      {
        id: 'b2-bad',
        text: 'Keadaan ruang aman-aman saja, tidak perlu menulis soal stopkontak karena bukan tugas jaringan.',
        correct: false,
        feedback:
          'Keliru! Temuan bahaya listrik di rak merupakan bagian wajib laporan K3 teknisi TJKT.',
      },
    ],
  },
  {
    id: 'blank-3',
    sectionLabel: 'C. Uraian Tindakan Perbaikan',
    prompt: 'Pilih uraian langkah perbaikan teknis yang baku dan jelas:',
    options: [
      {
        id: 'b3-ok',
        text: 'Dilakukan pemotongan ujung konektor rusak, terminasi ulang konektor RJ45 menggunakan standar warna T568B, serta penataan jalur kabel pada cable management rak.',
        correct: true,
        feedback:
          'Tepat! Menyebut standar teknis (T568B) dan prosedur rapi sesuai 5R.',
      },
      {
        id: 'b3-bad',
        text: 'Kabelnya sudah saya benerin dan colok lagi sampai lampunya nyala.',
        correct: false,
        feedback:
          'Bahasa tidak baku dan tidak menjelaskan standar terminasi apa yang dipakai.',
      },
    ],
  },
  {
    id: 'blank-4',
    sectionLabel: 'D. Bukti Hasil Pengujian',
    prompt: 'Data mana yang paling sahih untuk membuktikan gangguan sudah tuntas?',
    options: [
      {
        id: 'b4-ok',
        text: 'Verifikasi LAN Tester menunjukkan lampu indikator pin 1–8 menyala berurutan; pengujian ping ke 192.168.10.2 menghasilkan 0% packet loss dengan latensi rata-rata 0,45 ms.',
        correct: true,
        feedback:
          'Sempurna! Angka terukur (pin 1–8, 0% packet loss, 0,45 ms) membuat laporan dapat diaudit.',
      },
      {
        id: 'b4-bad',
        text: 'Jaringan sudah kencang sekali dan browser langsung terbuka cepat menurut saya.',
        correct: false,
        feedback:
          'Tidak terukur! Laporan profesional harus menyertakan parameter uji kuantitatif.',
      },
    ],
  },
  {
    id: 'blank-5',
    sectionLabel: 'E. Kesimpulan & Rekomendasi Tindak Lanjut',
    prompt: 'Pilih penutup laporan yang lengkap dan konstruktif:',
    options: [
      {
        id: 'b5-ok',
        text: 'Status pekerjaan: TUNTAS. Rekomendasi: lakukan inspeksi rutin kabel patch tiap bulan serta larangan penambahan stopkontak cabang pada rak. Dilengkapi tanda tangan teknisi & pengawas.',
        correct: true,
        feedback:
          'Tepat! Memuat status akhir tegas, rekomendasi pencegahan, dan ruang pengesahan.',
      },
      {
        id: 'b5-bad',
        text: 'Sekian laporan ini saya buat, semoga jaringan tidak rusak lagi.',
        correct: false,
        feedback:
          'Kurang profesional! Tidak menyatakan status tuntas, rekomendasi teknis, maupun pengesahan.',
      },
    ],
  },
];
