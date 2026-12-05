export interface RingkasItem {
  id: string;
  name: string;
  detail: string;
  expectedBin: 'keep' | 'discard';
  feedback: string;
}

export interface ShadowBoardTool {
  id: string;
  name: string;
  slotId: string;
  slotLabel: string;
  color: string;
}

export interface ResikSpot {
  id: string;
  label: string;
  x: number;
  y: number;
  inspectionNote: string;
}

export interface Audit5RQuestion {
  id: string;
  pillar: 'Rawat (Seiketsu)' | 'Rajin (Shitsuke)';
  scenario: string;
  options: {
    id: string;
    label: string;
    correct: boolean;
    feedback: string;
  }[];
}

export const RINGKAS_ITEMS: RingkasItem[] = [
  {
    id: 'r-crimp',
    name: 'Tang Crimping RJ45 (Kondisi Baik)',
    detail: 'Digunakan rutin untuk terminasi kabel UTP lab.',
    expectedBin: 'keep',
    feedback: 'Benar! Alat aktif yang berfungsi baik dipertahankan di area kerja (Ringkas).',
  },
  {
    id: 'r-damaged-cable',
    name: 'Kabel Power Sobek & Hangus',
    detail: 'Isolasi terbuka, berisiko korsleting bila terpakai tanpa sengaja.',
    expectedBin: 'discard',
    feedback: 'Tepat! Barang rusak berbahaya wajib dipisahkan/dibuang ke wadah limbah elektronik.',
  },
  {
    id: 'r-tester',
    name: 'LAN Cable Tester (Baterai Penuh)',
    detail: 'Alat uji kontinuitas pin 1–8 kabel jaringan.',
    expectedBin: 'keep',
    feedback: 'Benar! Alat uji esensial wajib tersedia di meja teknisi.',
  },
  {
    id: 'r-coffee',
    name: 'Gelas Kopi Bekas',
    detail: 'Sisa minuman tidak terkait pekerjaan bengkel dan berisiko tumpah.',
    expectedBin: 'discard',
    feedback: 'Tepat! Singkirkan makanan/minuman dari meja kerja elektronik.',
  },
  {
    id: 'r-scrap-box',
    name: 'Kardus Kosong & Plastik Pembungkus',
    detail: 'Sampah kemasan router yang menumpuk di pojok meja.',
    expectedBin: 'discard',
    feedback: 'Benar! Kemasan bekas hanya memakan ruang dan berpotensi menjadi bahan mudah terbakar.',
  },
  {
    id: 'r-rj45-pack',
    name: 'Kotak Konektor RJ45 Baru',
    detail: 'Bahan habis pakai aktif untuk instalasi kabel hari ini.',
    expectedBin: 'keep',
    feedback: 'Tepat! Bahan habis pakai aktif disimpan rapi di kotak komponen.',
  },
];

export const SHADOW_BOARD_TOOLS: ShadowBoardTool[] = [
  {
    id: 't-crimp',
    name: 'Tang Crimping',
    slotId: 'slot-crimp',
    slotLabel: 'A1 · Tang Crimping',
    color: '#0284C7',
  },
  {
    id: 't-tester',
    name: 'LAN Cable Tester',
    slotId: 'slot-tester',
    slotLabel: 'A2 · LAN Tester',
    color: '#059669',
  },
  {
    id: 't-screw',
    name: 'Obeng Presisi Set',
    slotId: 'slot-screw',
    slotLabel: 'B1 · Obeng Presisi',
    color: '#D97706',
  },
  {
    id: 't-patch',
    name: 'Gulungan Patch Cord',
    slotId: 'slot-patch',
    slotLabel: 'B2 · Patch Cord 1m',
    color: '#4F46E5',
  },
];

export const RESIK_SPOTS: ResikSpot[] = [
  {
    id: 'resik-1',
    label: 'Sisa Kupasan Jaket Kabel UTP',
    x: 165,
    y: 205,
    inspectionNote: 'Potongan kecil tembaga & PVC dibersihkan agar tidak melukai tangan atau masuk konektor.',
  },
  {
    id: 'resik-2',
    label: 'Debu Tebal pada Ventilasi Switch',
    x: 410,
    y: 120,
    inspectionNote: 'Ventilasi switch dibersihkan dengan kuas kering/blower agar pendinginan optimal & bebas overheat.',
  },
  {
    id: 'resik-3',
    label: 'Serbuk Kotoran di Alas Meja Antistatis',
    x: 340,
    y: 235,
    inspectionNote: 'Alas ESD dilap bersih sehingga komponen motherboard/NIC aman diletakkan.',
  },
  {
    id: 'resik-4',
    label: 'Ceceran Baut Casing di Sudut Meja',
    x: 560,
    y: 215,
    inspectionNote: 'Baut dikumpulkan ke wadah magnetik agar tidak hilang atau jatuh ke dalam PSU.',
  },
];

export const AUDIT_5R_QUESTIONS: Audit5RQuestion[] = [
  {
    id: 'q5r-1',
    pillar: 'Rawat (Seiketsu)',
    scenario:
      'Setelah bengkel rapi dan bersih, tim ingin memastikan kondisi ini tetap seragam meski berganti shift praktikum. Langkah mana yang mencerminkan pilar RAWAT (Seiketsu)?',
    options: [
      {
        id: 'a',
        label: 'Membuat standar visual (label warna zona kabel, peta shadow board, dan daftar cek kebersihan shift) yang dipatuhi semua regu.',
        correct: true,
        feedback:
          'Tepat! Rawat (Seiketsu) adalah membakukan aturan visual dan checklist agar Ringkas-Rapi-Resik terjaga konsisten.',
      },
      {
        id: 'b',
        label: 'Mengunci semua alat di lemari gudang agar tidak pernah dipakai siswa sehingga meja selalu kosong.',
        correct: false,
        feedback:
          'Keliru! Tujuan 5R adalah mempermudah akses kerja produktif, bukan menghentikan pemakaian alat.',
      },
    ],
  },
  {
    id: 'q5r-2',
    pillar: 'Rawat (Seiketsu)',
    scenario:
      'Pada papan daftar cek harian, terdapat 1 unit LAN Cable Tester yang lampunya redup karena baterai hampir habis. Tindakan standar Rawat yang benar adalah:',
    options: [
      {
        id: 'a',
        label: 'Segera beri tag status "Perlu Ganti Baterai" dan catat pada log pemeliharaan alat agar tidak mengganggu shift berikutnya.',
        correct: true,
        feedback:
          'Benar! Standar visual status alat mencegah gangguan saat praktikum atau pekerjaan lapangan berikutnya.',
      },
      {
        id: 'b',
        label: 'Kembalikan diam-diam ke papan tanpa catatan supaya cepat pulang.',
        correct: false,
        feedback:
          'Tidak sesuai budaya 5R! Menyembunyikan kerusakan alat merugikan tim selanjutnya.',
      },
    ],
  },
  {
    id: 'q5r-3',
    pillar: 'Rajin (Shitsuke)',
    scenario:
      'Bel tanda selesai kerja sudah berbunyi dan hari mulai hujan. Mejamu masih menyisakan potongan kabel dan tang crimping di luar shadow board. Sikap RAJIN (Shitsuke) yang tepat adalah:',
    options: [
      {
        id: 'a',
        label: 'Luangkan 3–5 menit untuk mengembalikan alat ke shadow board, membersihkan sisa kabel, dan mengisi ceklis akhir tanpa menunggu ditegur.',
        correct: true,
        feedback:
          'Sempurna! Rajin (Shitsuke) adalah disiplin mandiri menjadikan 5R sebagai kebiasaan profesional sehari-hari.',
      },
      {
        id: 'b',
        label: 'Tinggalkan dulu di meja, nanti besok pagi saja dirapikan jika pembimbing melakukan inspeksi.',
        correct: false,
        feedback:
          'Belum mencerminkan Rajin! Disiplin 5R dilakukan karena kesadaran profesional, bukan hanya saat diawasi.',
      },
    ],
  },
];
