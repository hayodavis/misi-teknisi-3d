import type { MissionId } from '../types/game';

export interface AssessmentQuestion {
  id: string;
  elementCode: string;
  missionRef: MissionId;
  title: string;
  caseText: string;
  options: {
    id: string;
    label: string;
    correct: boolean;
  }[];
  explanation: string;
}

export const ASSESSMENT_QUESTIONS: AssessmentQuestion[] = [
  {
    id: 'eval-1',
    elementCode: 'Elemen a · K3 Lingkungan Kerja',
    missionRef: 'm1',
    title: 'Kasus 1 · Tanggap Darurat Sengatan & Percikan Listrik',
    caseText:
      'Saat praktikum perakitan rak server, rekanmu terpeleset di dekat tumpahan air dan tangannya menempel pada kabel catu daya yang terkelupas sehingga tersengat listrik. Apa tindakan PERTAMA yang paling tepat?',
    options: [
      {
        id: 'a',
        label: 'Segera menarik lengan korban dengan tangan kosong agar cepat lepas dari kabel.',
        correct: false,
      },
      {
        id: 'b',
        label: 'Mematikan MCB/sakelar sumber listrik utama atau memisahkan kabel menggunakan benda isolator kering sebelum menolong korban.',
        correct: true,
      },
      {
        id: 'c',
        label: 'Menyiram area kabel dengan air agar percikan listrik padam.',
        correct: false,
      },
      {
        id: 'd',
        label: 'Mengambil foto kejadian untuk laporan tertulis terlebih dahulu.',
        correct: false,
      },
    ],
    explanation:
      'Prioritas pertama adalah memutus sumber bahaya (MCB/isolator kering) agar penolong tidak ikut tersengat arus listrik, baru kemudian melakukan P3K dan menghubungi darurat medis.',
  },
  {
    id: 'eval-2',
    elementCode: 'Elemen b · Pencegahan & Kerja Ketinggian',
    missionRef: 'm2',
    title: 'Kasus 2 · Kerja Ketinggian & Rambu ISO 7010',
    caseText:
      'Tim TJKT hendak memasang radio wireless di menara 15 meter. Papan rambu lingkaran biru terpasang di pintu pagar menara dan teknisi harus memanjat melewati sambungan anak tangga. Kombinasi prosedur mana yang WAJIB diterapkan?',
    options: [
      {
        id: 'a',
        label: 'Mematuhi kewajiban APD (helm bertali dagu & full-body harness), memasang barikade bawah + tool lanyard, serta menjaga 3 titik tumpu dan 100% tie-off.',
        correct: true,
      },
      {
        id: 'b',
        label: 'Memakai gelang antistatis (ESD) dan sandal agar kaki lebih lincah memanjat menara.',
        correct: false,
      },
      {
        id: 'c',
        label: 'Melepas kedua hook harness sekaligus saat berpindah tangga lalu mengaitkannya ke bracket antena.',
        correct: false,
      },
      {
        id: 'd',
        label: 'Rambu lingkaran biru berarti himbauan opsional sehingga harness cukup dipakai saat cuaca berangin saja.',
        correct: false,
      },
    ],
    explanation:
      'Lingkaran biru ISO 7010 bermakna KEWAJIBAN. Kerja ketinggian wajib menggunakan helm bertali dagu, full-body harness double lanyard, barikade bawah, tool lanyard, 3 titik tumpu, dan 100% tie-off pada rangka struktur utama.',
  },
  {
    id: 'eval-3',
    elementCode: 'Elemen c · Budaya Kerja 5R',
    missionRef: 'm3',
    title: 'Kasus 3 · Membedakan Pilar 5R dalam Praktik Bengkel',
    caseText:
      'Setelah membuang kabel rusak (Ringkas), menata tang crimping di shadow board (Rapi), dan menyapu serpihan kupasan kabel (Resik), kepala lab memasang daftar cek harian berlabel warna agar setiap regu menjaga standar yang sama. Kegiatan tersebut termasuk pilar:',
    options: [
      {
        id: 'a',
        label: 'Ringkas (Seiri)',
        correct: false,
      },
      {
        id: 'b',
        label: 'Resik (Seiso)',
        correct: false,
      },
      {
        id: 'c',
        label: 'Rawat (Seiketsu)',
        correct: true,
      },
      {
        id: 'd',
        label: 'Perawatan Darurat (Corrective Maintenance)',
        correct: false,
      },
    ],
    explanation:
      'Rawat (Seiketsu) berfokus pada standarisasi visual (label warna, daftar cek, jadwal) agar capaian Ringkas, Rapi, dan Resik terjaga seragam antar shift.',
  },
  {
    id: 'eval-4',
    elementCode: 'Elemen d · Pembuatan Laporan Tertulis',
    missionRef: 'm4',
    title: 'Kasus 4 · Kualitas Data dalam Laporan Kerja Tertulis',
    caseText:
      'Manakah potongan kalimat di bawah ini yang paling memenuhi kaidah laporan tertulis teknisi TJKT (objektif, terukur, dan sesuai EYD)?',
    options: [
      {
        id: 'a',
        label: 'Switch lab sudah saya otak-atik sebentar dan sekarang rasanya internetnya lumayan ngebut.',
        correct: false,
      },
      {
        id: 'b',
        label: 'Dilakukan konfigurasi Port 8 sebagai Trunk 802.1Q (VLAN 10 & 20); uji ping klien ke 192.168.10.2 menunjukkan 0% packet loss dengan rata-rata latensi 0,5 ms.',
        correct: true,
      },
      {
        id: 'c',
        label: 'Semua beres, kabel sudah dicolok semua tanpa perlu uji ping karena lampu sudah menyala.',
        correct: false,
      },
      {
        id: 'd',
        label: 'Sepertinya server agak panas namun belum sempat dicatat dalam laporan karena terburu-buru.',
        correct: false,
      },
    ],
    explanation:
      'Laporan kerja yang sahih harus memuat tindakan teknis spesifik, bahasa baku, dan bukti kuantitatif hasil pengukuran (bukan opini atau perkiraan).',
  },
  {
    id: 'eval-5',
    elementCode: 'Elemen e · Peralatan & Konfigurasi TJKT',
    missionRef: 'm5',
    title: 'Kasus 5 · Troubleshooting VLAN, DHCP & Keamanan Server',
    caseText:
      'Setelah jaringan lab beroperasi, seluruh PC Klien (VLAN 20) gagal menghubungi Server Web (VLAN 10) melalui Router, padahal lampu port fisik menyala dan IP klien benar. Selain itu audit keamanan menemukan port 23/TCP terbuka. Kombinasi perbaikan mana yang paling tepat?',
    options: [
      {
        id: 'a',
        label: 'Mengganti seluruh kabel UTP dengan kabel cross dan menyalakan ulang monitor.',
        correct: false,
      },
      {
        id: 'b',
        label: 'Memastikan port uplink Switch ke Router bertipe Trunk 802.1Q (membawa VLAN 10 & 20) serta menonaktifkan layanan Telnet (23/TCP) pada Server.',
        correct: true,
      },
      {
        id: 'c',
        label: 'Memindahkan IP DHCP Pool agar dimulai dari 192.168.10.1 dan membuka semua port Firewall.',
        correct: false,
      },
      {
        id: 'd',
        label: 'Mengalokasikan 100% RAM fisik Host ke satu VM agar kecepatan routing meningkat.',
        correct: false,
      },
    ],
    explanation:
      'Komunikasi antar-VLAN (VLAN 10 ↔ VLAN 20) melalui Router memerlukan tautan Trunk 802.1Q pada port uplink Switch, sementara port 23/TCP (Telnet) tidak terenkripsi sehingga wajib dinonaktifkan.',
  },
];
