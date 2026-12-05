export type IsoSignType =
  | 'prohibition-no-smoking'
  | 'fire-extinguisher'
  | 'warning-high-voltage'
  | 'mandatory-ppe-harness'
  | 'safe-evacuation';

export interface SignZoneItem {
  id: string;
  zoneName: string;
  zoneDesc: string;
  expectedSign: IsoSignType;
  explanation: string;
}

export interface SignCardMeta {
  type: IsoSignType;
  label: string;
  category: 'Larangan (Merah)' | 'Pemadam (Merah)' | 'Peringatan (Kuning)' | 'Kewajiban (Biru)' | 'Darurat (Hijau)';
}

export const ISO_SIGN_CARDS: SignCardMeta[] = [
  {
    type: 'warning-high-voltage',
    label: 'Awas Tegangan Tinggi',
    category: 'Peringatan (Kuning)',
  },
  {
    type: 'mandatory-ppe-harness',
    label: 'Wajib APD & Harness',
    category: 'Kewajiban (Biru)',
  },
  {
    type: 'prohibition-no-smoking',
    label: 'Dilarang Merokok / Api',
    category: 'Larangan (Merah)',
  },
  {
    type: 'safe-evacuation',
    label: 'Jalur Evakuasi Darurat',
    category: 'Darurat (Hijau)',
  },
  {
    type: 'fire-extinguisher',
    label: 'Lokasi APAR CO2',
    category: 'Pemadam (Merah)',
  },
];

export const SIGN_ZONES: SignZoneItem[] = [
  {
    id: 'z-panel',
    zoneName: 'Zona 1 · Pintu Panel Distribusi Listrik 380V / UPS',
    zoneDesc: 'Terdapat terminal bertegangan aktif yang berisiko sengatan listrik.',
    expectedSign: 'warning-high-voltage',
    explanation:
      'Segitiga kuning bertepi hitam (ISO 7010) menandakan PERINGATAN bahaya tegangan tinggi.',
  },
  {
    id: 'z-tower',
    zoneName: 'Zona 2 · Akses Pagar Menara Antena 12 Meter',
    zoneDesc: 'Setiap teknisi yang masuk area panjat wajib memakai pelindung diri lengkap.',
    expectedSign: 'mandatory-ppe-harness',
    explanation:
      'Lingkaran biru (ISO 7010) menandakan KEWAJIBAN memakai APD (helm & full-body harness).',
  },
  {
    id: 'z-battery',
    zoneName: 'Zona 3 · Ruang Baterai Cadangan & Bahan Mudah Terbakar',
    zoneDesc: 'Area sensitif terhadap percikan api terbuka maupun bara rokok.',
    expectedSign: 'prohibition-no-smoking',
    explanation:
      'Lingkaran merah bergaris diagonal (ISO 7010) menandakan LARANGAN menyalakan api/merokok.',
  },
  {
    id: 'z-exit',
    zoneName: 'Zona 4 · Koridor Pintu Keluar Darurat Ruang Server',
    zoneDesc: 'Arah penyelamatan diri paling aman dan bebas hambatan menuju titik kumpul.',
    expectedSign: 'safe-evacuation',
    explanation:
      'Persegi hijau dengan piktogram putih (ISO 7010) menandakan kondisi aman / jalur evakuasi.',
  },
  {
    id: 'z-apar',
    zoneName: 'Zona 5 · Tiang Penyimpanan Tabung Pemadam Kebakaran',
    zoneDesc: 'Penanda lokasi alat pemadam kebakaran Kelas C agar cepat ditemukan saat asap tebal.',
    expectedSign: 'fire-extinguisher',
    explanation:
      'Persegi merah berikon tabung putih menandakan lokasi peralatan pemadam kebakaran (APAR).',
  },
];

export interface PpeItem {
  id: string;
  name: string;
  functionDesc: string;
  badge: string;
}

export const PPE_ITEMS: PpeItem[] = [
  {
    id: 'esd-strap',
    name: 'Gelang Antistatis (ESD)',
    functionDesc: 'Menyalurkan muatan statis ke ground saat menangani perangkat elektronik/server.',
    badge: 'ESD',
  },
  {
    id: 'safety-shoes',
    name: 'Sepatu Safety Isolasi & Anti-Slip',
    functionDesc: 'Melindungi kaki dari kejatuhan perangkat, licin, dan risiko arus bocor.',
    badge: 'Kaki',
  },
  {
    id: 'safety-glasses',
    name: 'Kacamata Pelindung (Safety Glasses)',
    functionDesc: 'Melindungi mata dari potongan kawat tembaga/serat optik dan debu.',
    badge: 'Mata',
  },
  {
    id: 'helmet-chinstrap',
    name: 'Helm Safety Bertali Dagu',
    functionDesc: 'Melindungi kepala dari benturan rangka menara & benda jatuh, tidak mudah lepas.',
    badge: 'Kepala',
  },
  {
    id: 'full-body-harness',
    name: 'Full-Body Harness + Double Lanyard',
    functionDesc: 'Penahan jatuh wajib untuk pekerjaan di ketinggian > 1,8 meter.',
    badge: 'Tubuh',
  },
  {
    id: 'work-gloves',
    name: 'Sarung Tangan Kerja Anti-Slip',
    functionDesc: 'Meningkatkan cengkeraman pada anak tangga menara & melindungi tangan dari goresan.',
    badge: 'Tangan',
  },
  {
    id: 'open-sandals',
    name: 'Sandal Terbuka (Tidak Standar)',
    functionDesc: 'Alas kaki santai tanpa pelindung ujung jari maupun isolasi listrik.',
    badge: 'Non-APD',
  },
];

export interface PpeScenario {
  id: 'indoor' | 'tower';
  title: string;
  brief: string;
  requiredIds: string[];
  forbiddenIds: string[];
}

export const PPE_SCENARIOS: PpeScenario[] = [
  {
    id: 'indoor',
    title: 'Tugas 1: Perawatan Hardware & Crimping di Ruang Server',
    brief:
      'Kamu akan mengganti kartu jaringan (NIC) server dan melakukan terminasi kabel UTP di ruang NOC indoor. Pilih tepat 3 APD wajib yang paling sesuai!',
    requiredIds: ['esd-strap', 'safety-shoes', 'safety-glasses'],
    forbiddenIds: ['open-sandals', 'full-body-harness', 'helmet-chinstrap', 'work-gloves'],
  },
  {
    id: 'tower',
    title: 'Tugas 2: Instalasi Antena Wireless di Menara 12 Meter',
    brief:
      'Kamu bertugas memasang perangkat radio outdoor di puncak menara telekomunikasi setinggi 12 meter. Pilih tepat 5 APD wajib kerja ketinggian!',
    requiredIds: [
      'helmet-chinstrap',
      'full-body-harness',
      'safety-shoes',
      'work-gloves',
      'safety-glasses',
    ],
    forbiddenIds: ['open-sandals', 'esd-strap'],
  },
];

export const LOTO_STEPS = [
  {
    id: 'loto-1',
    order: 1,
    label: 'Beritahu personel terkait & matikan perangkat melalui prosedur shutdown normal sebelum memutus MCB.',
  },
  {
    id: 'loto-2',
    order: 2,
    label: 'Putuskan pemutus daya (MCB/isolator) pada panel distribusi ke posisi OFF.',
  },
  {
    id: 'loto-3',
    order: 3,
    label: 'Pasang gembok pengunci (Lockout) dan kartu label nama teknisi (Tagout) pada tuas pemutus daya.',
  },
  {
    id: 'loto-4',
    order: 4,
    label: 'Lakukan verifikasi nol tegangan (Test Before Touch) menggunakan alat ukur sebelum bekerja.',
  },
];

export interface HeightGateQuestion {
  id: string;
  altitudeLabel: string;
  title: string;
  scenario: string;
  options: {
    id: string;
    label: string;
    correct: boolean;
    feedback: string;
  }[];
}

export const HEIGHT_SAFETY_GATES: HeightGateQuestion[] = [
  {
    id: 'gate-1',
    altitudeLabel: '0 m · Pra-Panjat',
    title: 'Pos 1: Pemeriksaan Cuaca, Izin Kerja & Fisik',
    scenario:
      'Awan mendung mulai berkumpul disertai kilat di kejauhan dan kecepatan angin meningkat kencang saat jadwal pemeliharaan menara dimulai.',
    options: [
      {
        id: 'a',
        label: 'Tunda pemanjatan hingga cuaca aman, pastikan surat Izin Kerja Ketinggian (Work Permit) & inspeksi harness lulus.',
        correct: true,
        feedback:
          'Keputusan K3 terbaik! Bekerja di menara logam saat angin kencang/petir dilarang keras.',
      },
      {
        id: 'b',
        label: 'Naik secepat mungkin agar pekerjaan selesai sebelum hujan turun.',
        correct: false,
        feedback:
          'Sangat berbahaya! Petir dapat menyambar sebelum hujan turun dan terburu-buru memicu jatuh.',
      },
    ],
  },
  {
    id: 'gate-2',
    altitudeLabel: '0–3 m · Area Bawah',
    title: 'Pos 2: Pengamanan Zona Jatuh & Peralatan',
    scenario:
      'Kamu membawa kunci pas, tang crimping, dan konektor naik ke ketinggian sementara rekan kerja lalu-lalang di bawah menara.',
    options: [
      {
        id: 'a',
        label: 'Pasang garis barikade zona bahaya benda jatuh di bawah menara dan ikat semua peralatan dengan tool lanyard/tas pinggang terkunci.',
        correct: true,
        feedback:
          'Benar! Benda kecil yang jatuh dari ketinggian 12 m dapat menyebabkan cedera fatal bagi orang di bawah.',
      },
      {
        id: 'b',
        label: 'Masukkan kunci pas di saku celana biasa dan minta rekan berteriak jika ada barang jatuh.',
        correct: false,
        feedback:
          'Tidak aman! Alat mudah tergelincir dari saku dan area bawah wajib steril dengan barikade.',
      },
    ],
  },
  {
    id: 'gate-3',
    altitudeLabel: '6 m · Teknik Panjat',
    title: 'Pos 3: Prinsip 3 Titik Tumpu & 100% Tie-Off',
    scenario:
      'Saat berpindah melewati sambungan anak tangga di ketinggian 6 meter, bagaimana teknik memindahkan pengait double lanyard?',
    options: [
      {
        id: 'a',
        label: 'Pertahankan 3 titik tumpu (dua kaki + satu tangan / dua tangan + satu kaki) dan pindahkan hook satu per satu agar minimal satu hook selalu terkait (100% tie-off).',
        correct: true,
        feedback:
          'Tepat! Prinsip 3 titik tumpu dan 100% tie-off menjaga tubuh tetap tertahan setiap detik saat memanjat.',
      },
      {
        id: 'b',
        label: 'Lepas kedua hook sekaligus selama 3 detik agar gerakan berpindah ke atas lebih cepat.',
        correct: false,
        feedback:
          'Pelanggaran fatal K3 ketinggian! Tidak boleh ada satu detik pun tubuh tidak terhubung ke jangkar.',
      },
    ],
  },
  {
    id: 'gate-4',
    altitudeLabel: '12 m · Titik Kerja',
    title: 'Pos 4: Pemilihan Titik Jangkar (Anchor Point)',
    scenario:
      'Kamu sudah tiba di puncak kerja 12 m dan perlu mengaitkan hook lanyard sebelum melepas kedua tangan untuk mengarahkan antena.',
    options: [
      {
        id: 'a',
        label: 'Kaitkan hook pada rangka struktur utama menara yang kokoh pada posisi setinggi/di atas bahu untuk meminimalkan jarak jatuh.',
        correct: true,
        feedback:
          'Sempurna! Anchor point di struktur utama setinggi/di atas bahu memperkecil fall factor secara drastis.',
      },
      {
        id: 'b',
        label: 'Kaitkan hook pada pipa bracket tipis antena atau kabel feeder agar jangkauan tangan lebih leluasa.',
        correct: false,
        feedback:
          'Dilarang keras! Bracket antena atau kabel feeder tidak dirancang menahan beban jatuh tubuh manusia.',
      },
    ],
  },
];
