export interface HazardSpot {
  id: string;
  x: number; // SVG viewBox 0..760
  y: number; // SVG viewBox 0..420
  title: string;
  category: 'Bahaya Listrik' | 'Praktik Kerja Aman' | 'Bahaya Fisik & Ergonomi';
  observation: string;
  question: string;
  options: {
    id: string;
    label: string;
    correct: boolean;
    feedback: string;
  }[];
}

export interface EmergencyStep {
  id: string;
  label: string;
  order: number;
}

export const MISSION1_HAZARDS: HazardSpot[] = [
  {
    id: 'h-water-cable',
    x: 132,
    y: 266,
    title: 'Gelas Minuman Dekat Kabel Terkelupas',
    category: 'Bahaya Listrik',
    observation:
      'Terlihat gelas berisi air berada tepat di samping kabel adaptor daya yang isolasinya terkelupas di meja uji.',
    question: 'Tindakan praktik kerja aman apa yang paling tepat dilakukan?',
    options: [
      {
        id: 'a',
        label: 'Matikan sumber daya, pindahkan cairan keluar area kerja, dan ganti/isolasi kabel sesuai standar.',
        correct: true,
        feedback:
          'Tepat! Memutus sumber listrik, menyingkirkan cairan dari area elektronik, dan mengganti kabel rusak mencegah sengatan listrik serta korsleting.',
      },
      {
        id: 'b',
        label: 'Cukup menggeser gelas 10 cm ke kiri sambil tetap menyalakan perangkat agar uji jaringan tidak terhenti.',
        correct: false,
        feedback:
          'Belum aman! Kabel terkelupas tetap berbahaya dan minuman tidak boleh berada di meja kerja listrik.',
      },
      {
        id: 'c',
        label: 'Membungkus kabel terkelupas dengan tisu kering agar tidak terkena percikan air.',
        correct: false,
        feedback:
          'Berbahaya! Tisu mudah terbakar dan bukan bahan isolator listrik.',
      },
    ],
  },
  {
    id: 'h-overload',
    x: 245,
    y: 356,
    title: 'Stopkontak Bertumpuk (Daisy-Chain Overload)',
    category: 'Bahaya Listrik',
    observation:
      'Tiga stopkontak cabang ditumpuk berantai untuk mencatu server uji, monitor, solder, dan kipas sekaligus hingga terasa hangat.',
    question: 'Bagaimana solusi K3 yang benar untuk kondisi ini?',
    options: [
      {
        id: 'a',
        label: 'Cabut sambungan bertumpuk, distribusikan beban ke PDU rak berstandar SNI/MCB sesuai kapasitas arus.',
        correct: true,
        feedback:
          'Benar! Menghindari daisy-chain dan memakai PDU berproteksi arus mencegah panas berlebih dan kebakaran listrik.',
      },
      {
        id: 'b',
        label: 'Arahkan kipas angin kecil ke stopkontak agar suhunya tetap dingin selama praktikum.',
        correct: false,
        feedback:
          'Keliru! Mendinginkan permukaan luar tidak mengurangi arus berlebih di dalam konduktor.',
      },
      {
        id: 'c',
        label: 'Biarkan selama sekring utama gedung belum turun.',
        correct: false,
        feedback:
          'Sangat berisiko! Isolasi kabel cabang dapat meleleh sebelum MCB utama gedung trip.',
      },
    ],
  },
  {
    id: 'h-esd-live',
    x: 374,
    y: 236,
    title: 'Membuka Casing PC Saat Listrik Menyala & Tanpa ESD',
    category: 'Praktik Kerja Aman',
    observation:
      'Seorang teknisi hendak melepas modul RAM & NIC sementara kabel daya PSU masih terhubung dan tanpa gelang antistatis.',
    question: 'Apa prosedur praktik kerja aman sebelum menyentuh komponen internal PC?',
    options: [
      {
        id: 'a',
        label: 'Matikan OS, cabut kabel daya PSU, tekan tombol power 5 detik (buang muatan sisa), dan pakai gelang ESD.',
        correct: true,
        feedback:
          'Sempurna! Memutus catu daya dan memakai gelang ESD melindungi teknisi dari sengatan serta komponen dari kerusakan listrik statis.',
      },
      {
        id: 'b',
        label: 'Cukup tekan mode Sleep pada Sistem Operasi lalu langsung cabut modul RAM.',
        correct: false,
        feedback:
          'Salah! Dalam mode Sleep, tegangan listrik masih mengalir aktif ke RAM dan motherboard.',
      },
      {
        id: 'c',
        label: 'Memakai sarung tangan kain wol tebal saat mencabut RAM tanpa melepas kabel daya.',
        correct: false,
        feedback:
          'Keliru! Kain wol justru menghasilkan muatan listrik statis tinggi yang merusak IC.',
      },
    ],
  },
  {
    id: 'h-apar-blocked',
    x: 642,
    y: 282,
    title: 'Akses APAR Tertutup Tumpukan Kardus',
    category: 'Bahaya Fisik & Ergonomi',
    observation:
      'Tabung APAR CO2 di dekat pintu keluar terhalang tumpukan kardus perangkat baru sehingga sulit dijangkau saat darurat.',
    question: 'Tindakan K3 apa yang wajib segera diambil?',
    options: [
      {
        id: 'a',
        label: 'Pindahkan kardus ke rak gudang agar jalur dan jarak bebas depan APAR selalu terbuka 100%.',
        correct: true,
        feedback:
          'Benar! Peralatan tanggap darurat (APAR, panel MCB, jalur evakuasi) tidak boleh terhalang barang apa pun.',
      },
      {
        id: 'b',
        label: 'Tempelkan stiker "Hati-hati ada APAR di belakang kardus" agar semua orang tahu posisinya.',
        correct: false,
        feedback:
          'Tidak cukup! Saat terjadi percikan api, setiap detik berharga dan APAR harus langsung dapat diambil.',
      },
      {
        id: 'c',
        label: 'Biarkan sementara sampai akhir pekan saat jadwal bersih-bersih gudang.',
        correct: false,
        feedback:
          'Keliru! Risiko kebakaran dapat terjadi sewaktu-waktu dan tidak menunggu akhir pekan.',
      },
    ],
  },
  {
    id: 'h-trip-cable',
    x: 472,
    y: 365,
    title: 'Kabel Patch UTP Melintang di Jalur Jalan',
    category: 'Bahaya Fisik & Ergonomi',
    observation:
      'Kabel jaringan ditarik melintang di tengah lantai akses menuju rak server tanpa pelindung kabel (cable protector).',
    question: 'Bagaimana perbaikan kerja aman untuk kabel sementara di jalur lalu lintas?',
    options: [
      {
        id: 'a',
        label: 'Alihkan rute kabel lewat tray/pinggir dinding atau pasang floor cable protector berwarna kontras.',
        correct: true,
        feedback:
          'Tepat! Manajemen jalur kabel mencegah teknisi tersandung sekaligus melindungi konektor perangkat agar tidak tertarik jatuh.',
      },
      {
        id: 'b',
        label: 'Tutup kabel dengan selembar kertas HVS agar tidak terlihat berantakan.',
        correct: false,
        feedback:
          'Berbahaya! Kertas licin dan justru menyembunyikan potensi tersandung.',
      },
      {
        id: 'c',
        label: 'Minta rekan kerja melompati kabel setiap kali lewat menuju rak.',
        correct: false,
        feedback:
          'Bukan solusi K3! Bahaya fisik harus dihilangkan atau dikendalikan secara teknis.',
      },
    ],
  },
  {
    id: 'h-ergonomics',
    x: 534,
    y: 196,
    title: 'Postur Kerja & Posisi Monitor Tidak Ergonomis',
    category: 'Bahaya Fisik & Ergonomi',
    observation:
      'Monitor ruang NOC diletakkan terlalu rendah dan miring sehingga teknisi menunduk ekstrem selama berjam-jam.',
    question: 'Penyesuaian ergonomis mana yang sesuai standar kesehatan kerja?',
    options: [
      {
        id: 'a',
        label: 'Atur bagian atas layar sejajar pandangan mata (jarak ±50–70 cm), punggung tersangga tegak, dan istirahat mata berkala (aturan 20-20-20).',
        correct: true,
        feedback:
          'Tepat sekali! Penataan ergonomis mencegah nyeri leher/punggung (MSD) dan kelelahan mata.',
      },
      {
        id: 'b',
        label: 'Tingkatkan kecerahan monitor hingga 100% dan duduk membungkuk mendekat 20 cm ke layar.',
        correct: false,
        feedback:
          'Keliru! Jarak terlalu dekat dan silau berlebih mempercepat kelelahan mata serta cedera leher.',
      },
      {
        id: 'c',
        label: 'Gunakan kursi tanpa sandaran agar teknisi tidak mengantuk saat memantau jaringan.',
        correct: false,
        feedback:
          'Salah! Ketiadaan penyangga punggung meningkatkan beban tulang belakang secara signifikan.',
      },
    ],
  },
];

export const EMERGENCY_ELECTRIC_STEPS: EmergencyStep[] = [
  {
    id: 'em-1',
    label: 'Matikan segera MCB / sakelar utama atau pisahkan sumber arus memakai benda isolator kering (kayu/plastik) — JANGAN sentuh korban langsung.',
    order: 1,
  },
  {
    id: 'em-2',
    label: 'Pastikan area bebas arus listrik lalu periksa kesadaran, pernapasan, dan kondisi luka bakar korban.',
    order: 2,
  },
  {
    id: 'em-3',
    label: 'Hubungi tim medis / nomor darurat dan berikan pertolongan pertama (P3K) sesuai kondisi korban.',
    order: 3,
  },
  {
    id: 'em-4',
    label: 'Amankan lokasi (pasang tanda bahaya) dan laporkan kronologi kecelakaan kerja kepada pembimbing/supervisor K3.',
    order: 4,
  },
];

export const APAR_SCENARIO = {
  title: 'Darurat Kebakaran Listrik di Rak Server (Kelas C)',
  situation:
    'Sebuah catu daya (PSU) di rak server mengeluarkan asap pekat dan percikan api. Kamu sudah memutus MCB rak, namun api kecil masih menyala pada isolasi kabel.',
  extinguisherQuestion: 'Jenis pemadam mana yang WAJIB kamu gunakan pada kebakaran perangkat listrik/elektronik?',
  extinguisherOptions: [
    {
      id: 'co2',
      label: 'APAR CO2 (Karbon Dioksida) atau Dry Chemical Powder — non-konduktif & aman untuk peralatan listrik',
      correct: true,
      feedback:
        'Benar! CO2 memadamkan api dengan menggeser oksigen tanpa meninggalkan residu penghantar listrik sehingga paling ideal untuk ruang server.',
    },
    {
      id: 'water',
      label: 'Air dari selang hidran / ember untuk mendinginkan rak server secepat mungkin',
      correct: false,
      feedback:
        'DILARANG! Air bersifat penghantar listrik (konduktif) yang berisiko menyengat petugas dan merusak seluruh perangkat rak.',
    },
    {
      id: 'foam',
      label: 'APAR Busa (Foam AFFF) berbahan dasar air',
      correct: false,
      feedback:
        'Keliru! APAR Busa mengandung air yang konduktif sehingga tidak boleh digunakan pada kebakaran listrik Kelas C.',
    },
  ],
  passQuestion: 'Pilih urutan metode penggunaan APAR (PASS) yang benar:',
  passOptions: [
    {
      id: 'pass-correct',
      label: 'Pull (Tarik pin pengaman) → Aim (Arahkan corong ke dasar api) → Squeeze (Tekan tuas) → Sweep (Sapukan kanan-kiri)',
      correct: true,
      feedback:
        'Tepat! Teknik PASS (Pull–Aim–Squeeze–Sweep) memastikan semprotan tepat sasaran di sumber nyala api dengan jarak aman.',
    },
    {
      id: 'pass-wrong-1',
      label: 'Squeeze (Tekan tuas) → Pull (Tarik pin) → Aim (Arahkan ke puncak asap) → Sweep',
      correct: false,
      feedback:
        'Salah urutan! Pin pengaman harus ditarik terlebih dahulu, dan arahkan ke dasar/sumber api, bukan ke asap.',
    },
    {
      id: 'pass-wrong-2',
      label: 'Aim (Arahkan ke tengah rak) → Sweep → Pull (Tarik pin) → Squeeze',
      correct: false,
      feedback:
        'Belum tepat! Tarik pin (Pull) selalu menjadi langkah pertama sebelum membidik (Aim) dan menekan tuas (Squeeze).',
    },
  ],
};
