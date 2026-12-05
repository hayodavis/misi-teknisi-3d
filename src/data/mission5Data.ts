import type {
  OsConfig,
  RouterConfig,
  ServerConfig,
  SwitchConfig,
  SwitchPortRole,
  VirtualizationConfig,
} from '../types/game';

export const MISSION5_STAGES = [
  {
    id: 'os',
    num: 1,
    short: 'Sistem Operasi',
    title: 'Tahap 1 · Konfigurasi Sistem Operasi Workstation',
    brief:
      'Siapkan partisi aman dan IP statis pada Workstation Admin agar dapat mengelola seluruh perangkat jaringan lab.',
  },
  {
    id: 'router',
    num: 2,
    short: 'Router',
    title: 'Tahap 2 · Konfigurasi Router 5-Port (WAN/LAN/NAT/DHCP)',
    brief:
      'Hubungkan jalur WAN–LAN, tetapkan IP Gateway lab 192.168.10.1/24, aktifkan NAT Masquerade, dan atur DHCP Pool bebas bentrok.',
  },
  {
    id: 'switch',
    num: 3,
    short: 'Switch',
    title: 'Tahap 3 · Segmentasi VLAN pada Managed Switch 8-Port',
    brief:
      'Pisahkan trafik Server/Admin (VLAN 10) dari Klien Lab (VLAN 20), lalu aktifkan Port 8 sebagai Trunk 802.1Q menuju Router.',
  },
  {
    id: 'vm',
    num: 4,
    short: 'Virtualisasi',
    title: 'Tahap 4 · Alokasi Mesin Virtual pada Hypervisor',
    brief:
      'Alokasikan vCPU, RAM, SSD, dan adaptor jaringan Bridged (VLAN 10) untuk 2 VM tanpa menghabiskan cadangan Host OS.',
  },
  {
    id: 'server',
    num: 5,
    short: 'Server',
    title: 'Tahap 5 · Aktivasi Layanan Server & Uji End-to-End',
    brief:
      'Aktifkan layanan wajib (DHCP, DNS, Web), matikan protokol rentan Telnet, buka aturan Firewall, lalu uji konektivitas menyeluruh.',
  },
] as const;

export const INITIAL_OS_CONFIG: OsConfig = {
  partitionScheme: '',
  ipCidr: '',
  gateway: '',
  dns: '',
};

export const INITIAL_ROUTER_CONFIG: RouterConfig = {
  wanPort: '',
  lanPort: '',
  lanGatewayCidr: '',
  natMasquerade: false,
  dhcpStart: '',
  dhcpEnd: '',
};

export const INITIAL_SWITCH_CONFIG: SwitchConfig = {
  port1: 'unassigned',
  port2: 'unassigned',
  port3: 'unassigned',
  port4: 'unassigned',
  port8: 'unassigned',
};

export const INITIAL_VM_CONFIG: VirtualizationConfig = {
  vmCoreNet: {
    vcpu: 1,
    ramGb: 1,
    diskGb: 20,
    networkMode: '',
  },
  vmWebLab: {
    vcpu: 1,
    ramGb: 2,
    diskGb: 40,
    networkMode: '',
  },
};

export const INITIAL_SERVER_CONFIG: ServerConfig = {
  dhcpService: false,
  dnsService: false,
  httpService: false,
  telnetService: true, // Intentionally ON initially as a security hazard to fix!
  firewallAllowWebDns: false,
};

export const OS_IP_OPTIONS = [
  { value: '192.168.10.10/24', label: '192.168.10.10/24 (Rentang Statis Admin Lab)' },
  { value: '192.168.10.1/24', label: '192.168.10.1/24 (Bentrok dengan Gateway Router)' },
  { value: '10.0.50.10/24', label: '10.0.50.10/24 (Berbeda Subnet dengan Lab)' },
];

export const OS_GATEWAY_OPTIONS = [
  { value: '192.168.10.1', label: '192.168.10.1 (Antarmuka LAN Router Lab)' },
  { value: '192.168.10.255', label: '192.168.10.255 (Alamat Broadcast — Tidak Valid)' },
  { value: '192.168.20.1', label: '192.168.20.1 (Di Luar Subnet 192.168.10.0/24)' },
];

export const OS_DNS_OPTIONS = [
  { value: '192.168.10.2', label: '192.168.10.2 (Server DNS Internal Lab)' },
  { value: '127.0.0.1', label: '127.0.0.1 (Loopback Lokal — Bukan DNS Lab)' },
];

export const ROUTER_DHCP_PRESETS = [
  {
    id: 'safe',
    label: '192.168.10.50 – 192.168.10.150 (Bebas Bentrok Statis .1–.49)',
    start: '192.168.10.50',
    end: '192.168.10.150',
  },
  {
    id: 'conflict',
    label: '192.168.10.1 – 192.168.10.100 (Mencakup IP Gateway & Server!)',
    start: '192.168.10.1',
    end: '192.168.10.100',
  },
  {
    id: 'wrong-subnet',
    label: '172.16.5.50 – 172.16.5.150 (Subnet Tidak Sesuai LAN)',
    start: '172.16.5.50',
    end: '172.16.5.150',
  },
];

export const SWITCH_PORT_ROLE_OPTIONS: {
  value: SwitchPortRole;
  label: string;
  badgeColor: string;
}[] = [
  { value: 'unassigned', label: 'Belum Diatur', badgeColor: 'bg-slate-200 text-slate-700' },
  { value: 'vlan10-access', label: 'Access · VLAN 10 (Server/Admin)', badgeColor: 'bg-sky-100 text-sky-800' },
  { value: 'vlan20-access', label: 'Access · VLAN 20 (Klien Lab)', badgeColor: 'bg-emerald-100 text-emerald-800' },
  { value: 'trunk-10-20', label: 'Trunk 802.1Q (VLAN 10 & 20)', badgeColor: 'bg-amber-100 text-amber-800' },
];
