import type {
  OsConfig,
  RouterConfig,
  ServerConfig,
  SwitchConfig,
  ValidationResult,
  VirtualizationConfig,
} from '../types/game';

export const HYPERVISOR_HOST_SPEC = {
  totalVcpu: 8,
  totalRamGb: 16,
  totalDiskGb: 500,
  minHostReserveVcpu: 2,
  minHostReserveRamGb: 4,
  minHostReserveDiskGb: 80,
};

/**
 * Parses IPv4 string into numeric octets if valid.
 */
export function parseIpv4(ip: string): number[] | null {
  const trimmed = ip.trim();
  const parts = trimmed.split('.');
  if (parts.length !== 4) return null;
  const nums: number[] = [];
  for (const p of parts) {
    if (!/^\d{1,3}$/.test(p)) return null;
    const n = Number(p);
    if (n < 0 || n > 255) return null;
    nums.push(n);
  }
  return nums;
}

export function isSameSubnet24(ipA: string, ipB: string): boolean {
  const a = parseIpv4(ipA);
  const b = parseIpv4(ipB);
  if (!a || !b) return false;
  return a[0] === b[0] && a[1] === b[1] && a[2] === b[2];
}

export function validateOsConfig(cfg: OsConfig): ValidationResult {
  const errors: string[] = [];
  const successes: string[] = [];
  const cliLogs: string[] = ['$ lsblk -o NAME,MOUNTPOINT,FSTYPE,SIZE'];

  if (cfg.partitionScheme === 'gpt-separate-home-swap') {
    successes.push('Skema partisi GPT (/ root, /home terpisah, swap) aman untuk administrasi & pemulihan data.');
    cliLogs.push('nvme0n1p1  /boot/efi  vfat   512M');
    cliLogs.push('nvme0n1p2  /          ext4   80G');
    cliLogs.push('nvme0n1p3  /home      ext4   150G');
    cliLogs.push('nvme0n1p4  [SWAP]     swap   8G');
  } else if (cfg.partitionScheme === 'single-root') {
    errors.push('Partisi tunggal tanpa pemisahan /home berisiko menghapus data kerja saat instalasi ulang OS.');
    cliLogs.push('WARN: /home tidak dipisahkan dari root (/)');
  } else if (cfg.partitionScheme === 'fat32-legacy') {
    errors.push('FAT32 Legacy tidak mendukung izin berkas (permission) modern & kapasitas berkas > 4 GB.');
    cliLogs.push('ERR: filesystem FAT32 tidak layak untuk OS Workstation/Server.');
  } else {
    errors.push('Pilih skema partisi Sistem Operasi terlebih dahulu.');
  }

  cliLogs.push('$ ip -4 addr show eth0');
  const [ipOnly, prefix] = cfg.ipCidr.split('/');
  const parsedIp = parseIpv4(ipOnly ?? '');

  if (
    parsedIp &&
    prefix === '24' &&
    isSameSubnet24(ipOnly, '192.168.10.0') &&
    parsedIp[3] >= 10 &&
    parsedIp[3] <= 49
  ) {
    successes.push(`IP Statis Admin ${cfg.ipCidr} valid pada rentang statis subnet lab (192.168.10.10–.49).`);
    cliLogs.push(`2: eth0: <UP,LOWER_UP> inet ${cfg.ipCidr} brd 192.168.10.255 scope global`);
  } else {
    errors.push(
      'Gunakan IP Statis Workstation di subnet lab 192.168.10.10/24 agar tidak bentrok dengan Gateway (.1) maupun DHCP Pool (.50–.150).'
    );
    cliLogs.push(`ERR: alamat eth0 "${cfg.ipCidr || '(kosong)'}" tidak sesuai rencana IP subnet 192.168.10.0/24.`);
  }

  if (cfg.gateway === '192.168.10.1') {
    successes.push('Default Gateway mengarah benar ke Router Lab (192.168.10.1).');
    cliLogs.push('default via 192.168.10.1 dev eth0 proto static');
  } else {
    errors.push('Default Gateway harus diarahkan ke antarmuka LAN Router (192.168.10.1).');
    cliLogs.push(`ERR: route default "${cfg.gateway || '(kosong)'}" tidak dapat menjangkau router lab.`);
  }

  if (cfg.dns === '192.168.10.2') {
    successes.push('Resolver DNS menunjuk ke Server DNS Internal (192.168.10.2).');
    cliLogs.push('nameserver 192.168.10.2 # DNS Internal Lab');
  } else {
    errors.push('Arahkan DNS Server ke IP Server Layanan Internal (192.168.10.2).');
    cliLogs.push(`WARN: nameserver "${cfg.dns || '(kosong)'}" tidak menuju server DNS internal.`);
  }

  const score = Math.round((successes.length / 4) * 100);
  return {
    valid: errors.length === 0,
    score,
    errors,
    successes,
    cliLogs,
  };
}

export function validateRouterConfig(cfg: RouterConfig): ValidationResult {
  const errors: string[] = [];
  const successes: string[] = [];
  const cliLogs: string[] = ['router-lab# show running-config summary'];

  if (cfg.wanPort === 'eth0' && cfg.lanPort === 'eth1') {
    successes.push('Kabel Uplink ISP terpasang di Port WAN (eth0) dan Distribusi Switch di Port LAN (eth1).');
    cliLogs.push('interface eth0 [WAN-ISP]    status: UP (DHCP Client)');
    cliLogs.push('interface eth1 [LAN-TRUNK]  status: UP');
  } else {
    errors.push('Pastikan kabel Uplink ISP terhubung ke eth0 (WAN) dan kabel ke Managed Switch terhubung ke eth1 (LAN).');
    cliLogs.push(`ERR: pemetaan port WAN=${cfg.wanPort || '-'} LAN=${cfg.lanPort || '-'} belum sesuai topologi.`);
  }

  if (cfg.lanGatewayCidr === '192.168.10.1/24') {
    successes.push('IP Gateway LAN 192.168.10.1/24 aktif sebagai gerbang utama subnet.');
    cliLogs.push('ip address 192.168.10.1/24 interface eth1');
  } else {
    errors.push('Tetapkan IP LAN Gateway ke 192.168.10.1/24 agar selaras dengan subnet lab.');
    cliLogs.push(`ERR: IP LAN "${cfg.lanGatewayCidr || '(kosong)'}" tidak cocok dengan gateway workstation.`);
  }

  if (cfg.natMasquerade) {
    successes.push('NAT Masquerade (Source NAT) aktif sehingga klien LAN dapat mengakses WAN secara aman.');
    cliLogs.push('ip firewall nat chain=srcnat out-interface=eth0 action=masquerade [ACTIVE]');
  } else {
    errors.push('Aktifkan NAT Masquerade agar alamat IP privat LAN dapat ditranslasikan keluar melalui WAN.');
    cliLogs.push('WARN: NAT Masquerade NONAKTIF — paket IP privat akan ditolak di WAN.');
  }

  const startOctets = parseIpv4(cfg.dhcpStart);
  const endOctets = parseIpv4(cfg.dhcpEnd);
  const poolValid =
    startOctets !== null &&
    endOctets !== null &&
    isSameSubnet24(cfg.dhcpStart, '192.168.10.0') &&
    isSameSubnet24(cfg.dhcpEnd, '192.168.10.0') &&
    startOctets[3] >= 50 &&
    endOctets[3] <= 200 &&
    endOctets[3] > startOctets[3];

  if (poolValid) {
    successes.push(`Rentang DHCP Pool (${cfg.dhcpStart}–${cfg.dhcpEnd}) aman dari bentrok IP statis (.1–.49).`);
    cliLogs.push(`ip dhcp-pool lab-clients range ${cfg.dhcpStart}-${cfg.dhcpEnd} [OK]`);
  } else {
    errors.push('Rentang DHCP Pool harus berada pada 192.168.10.50–192.168.10.150 agar tidak bentrok dengan IP statis Router/Server/Admin.');
    cliLogs.push(`ERR: DHCP Pool ${cfg.dhcpStart || '?'} - ${cfg.dhcpEnd || '?'} berpotensi bentrok IP statis!`);
  }

  const score = Math.round((successes.length / 4) * 100);
  return {
    valid: errors.length === 0,
    score,
    errors,
    successes,
    cliLogs,
  };
}

export function validateSwitchConfig(cfg: SwitchConfig): ValidationResult {
  const errors: string[] = [];
  const successes: string[] = [];
  const cliLogs: string[] = ['switch-core# show vlan brief'];

  const port1Ok = cfg.port1 === 'vlan10-access';
  const port2Ok = cfg.port2 === 'vlan10-access';
  const port3Ok = cfg.port3 === 'vlan20-access';
  const port4Ok = cfg.port4 === 'vlan20-access';
  const port8Ok = cfg.port8 === 'trunk-10-20';

  if (port1Ok && port2Ok) {
    successes.push('Port 1 (Server/Hypervisor) dan Port 2 (Workstation Admin) terisolasi pada VLAN 10 (Access).');
    cliLogs.push('VLAN 10  ADMIN_SERVER  ACTIVE  Ports: Gi0/1, Gi0/2 (Access)');
  } else {
    errors.push('Atur Port 1 (Server) dan Port 2 (Admin) sebagai Access VLAN 10 agar terpisah dari lalu lintas klien.');
    cliLogs.push(`ERR: Gi0/1=${cfg.port1}, Gi0/2=${cfg.port2} belum keduanya VLAN 10 Access.`);
  }

  if (port3Ok && port4Ok) {
    successes.push('Port 3 & Port 4 (PC Klien Lab) terpasang pada VLAN 20 (Access).');
    cliLogs.push('VLAN 20  KLIEN_LAB     ACTIVE  Ports: Gi0/3, Gi0/4 (Access)');
  } else {
    errors.push('Atur Port 3 dan Port 4 (PC Klien) sebagai Access VLAN 20.');
    cliLogs.push(`ERR: Gi0/3=${cfg.port3}, Gi0/4=${cfg.port4} belum keduanya VLAN 20 Access.`);
  }

  if (port8Ok) {
    successes.push('Port 8 (Uplink ke Router) dikonfigurasi sebagai Trunk 802.1Q (membawa VLAN 10 & 20).');
    cliLogs.push('Gi0/8    TRUNK-ROUTER  802.1Q  Allowed VLANs: 10,20 [UP]');
  } else {
    errors.push('Port 8 menuju Router WAJIB bertipe Trunk (VLAN 10 & 20) agar lalu lintas antar-VLAN dapat dirutekan.');
    cliLogs.push(`ERR: Gi0/8=${cfg.port8} tidak dapat membawa tag 802.1Q untuk VLAN 10 & 20.`);
  }

  const score = Math.round((successes.length / 3) * 100);
  return {
    valid: errors.length === 0,
    score,
    errors,
    successes,
    cliLogs,
  };
}

export function validateVirtualizationConfig(
  cfg: VirtualizationConfig
): ValidationResult {
  const errors: string[] = [];
  const successes: string[] = [];
  const totalVcpu = cfg.vmCoreNet.vcpu + cfg.vmWebLab.vcpu;
  const totalRam = cfg.vmCoreNet.ramGb + cfg.vmWebLab.ramGb;
  const totalDisk = cfg.vmCoreNet.diskGb + cfg.vmWebLab.diskGb;

  const maxAllowedVcpu =
    HYPERVISOR_HOST_SPEC.totalVcpu - HYPERVISOR_HOST_SPEC.minHostReserveVcpu; // 6
  const maxAllowedRam =
    HYPERVISOR_HOST_SPEC.totalRamGb - HYPERVISOR_HOST_SPEC.minHostReserveRamGb; // 12
  const maxAllowedDisk =
    HYPERVISOR_HOST_SPEC.totalDiskGb - HYPERVISOR_HOST_SPEC.minHostReserveDiskGb; // 420

  const cliLogs: string[] = [
    'hypervisor-01# vmctl status --resources',
    `HOST_POOL: ${HYPERVISOR_HOST_SPEC.totalVcpu} vCPU | ${HYPERVISOR_HOST_SPEC.totalRamGb} GB RAM | ${HYPERVISOR_HOST_SPEC.totalDiskGb} GB SSD`,
    `ALLOCATED: ${totalVcpu} vCPU | ${totalRam} GB RAM | ${totalDisk} GB SSD`,
  ];

  // VM-CoreNet min: 2 vCPU, 2 GB RAM, 40 GB SSD
  const coreNetEnough =
    cfg.vmCoreNet.vcpu >= 2 &&
    cfg.vmCoreNet.ramGb >= 2 &&
    cfg.vmCoreNet.diskGb >= 40;
  // VM-WebLab min: 2 vCPU, 4 GB RAM, 80 GB SSD
  const webLabEnough =
    cfg.vmWebLab.vcpu >= 2 &&
    cfg.vmWebLab.ramGb >= 4 &&
    cfg.vmWebLab.diskGb >= 80;

  if (coreNetEnough && webLabEnough) {
    successes.push('Kebutuhan minimum kedua VM terpenuhi (VM-CoreNet >= 2 vCPU/2GB/40GB; VM-WebLab >= 2 vCPU/4GB/80GB).');
  } else {
    errors.push('Pastikan VM-CoreNet minimal 2 vCPU / 2 GB RAM / 40 GB SSD dan VM-WebLab minimal 2 vCPU / 4 GB RAM / 80 GB SSD.');
  }

  const headroomSafe =
    totalVcpu <= maxAllowedVcpu &&
    totalRam <= maxAllowedRam &&
    totalDisk <= maxAllowedDisk;

  if (headroomSafe) {
    successes.push(
      `Sisa cadangan Host OS aman (${HYPERVISOR_HOST_SPEC.totalVcpu - totalVcpu} vCPU, ${HYPERVISOR_HOST_SPEC.totalRamGb - totalRam} GB RAM, ${HYPERVISOR_HOST_SPEC.totalDiskGb - totalDisk} GB SSD bebas).`
    );
    cliLogs.push('HOST_HEADROOM: HEALTHY (tidak terjadi overcommit ekstrem)');
  } else {
    errors.push(
      `Alokasi melebihi batas aman Host! Sisakan minimal ${HYPERVISOR_HOST_SPEC.minHostReserveVcpu} vCPU, ${HYPERVISOR_HOST_SPEC.minHostReserveRamGb} GB RAM, dan ${HYPERVISOR_HOST_SPEC.minHostReserveDiskGb} GB SSD untuk Host Hypervisor.`
    );
    cliLogs.push('ERR: RESOURCE_OVERCOMMIT — Host OS berisiko hang/OOM!');
  }

  if (
    cfg.vmCoreNet.networkMode === 'bridged-vlan10' &&
    cfg.vmWebLab.networkMode === 'bridged-vlan10'
  ) {
    successes.push('Adaptor jaringan kedua VM menggunakan Bridged (VLAN 10) agar dapat dijangkau jaringan lab.');
    cliLogs.push('vNIC0 [VM-CoreNet] -> br0.vlan10 [CONNECTED]');
    cliLogs.push('vNIC0 [VM-WebLab]  -> br0.vlan10 [CONNECTED]');
  } else {
    errors.push('Gunakan mode jaringan Bridged (VLAN 10) pada kedua VM agar server dapat diakses perangkat di jaringan lab.');
    cliLogs.push('ERR: mode Host-Only / NAT-Isolated menghalangi klien lab mengakses layanan VM.');
  }

  const score = Math.round((successes.length / 3) * 100);
  return {
    valid: errors.length === 0,
    score,
    errors,
    successes,
    cliLogs,
  };
}

export function validateServerConfig(cfg: ServerConfig): ValidationResult {
  const errors: string[] = [];
  const successes: string[] = [];
  const cliLogs: string[] = ['srv-tjkt# systemctl status network-services'];

  if (cfg.dhcpService && cfg.dnsService && cfg.httpService) {
    successes.push('Seluruh layanan utama (DHCP, DNS port 53, HTTP/Web port 80/443) berstatus ACTIVE.');
    cliLogs.push('● dhcpd.service   active (running) — 67/UDP');
    cliLogs.push('● named.service   active (running) — 53/UDP,TCP');
    cliLogs.push('● httpd.service   active (running) — 80,443/TCP');
  } else {
    errors.push('Aktifkan seluruh layanan wajib jaringan lab: DHCP, DNS, dan HTTP/Web Server.');
    if (!cfg.dhcpService) cliLogs.push('○ dhcpd.service   inactive (dead)');
    if (!cfg.dnsService) cliLogs.push('○ named.service   inactive (dead)');
    if (!cfg.httpService) cliLogs.push('○ httpd.service   inactive (dead)');
  }

  if (!cfg.telnetService) {
    successes.push('Layanan Telnet (23/TCP tidak terenkripsi) dinonaktifkan sesuai standar keamanan jaringan.');
    cliLogs.push('✓ telnet.socket   masked/disabled (kebijakan keamanan terpenuhi)');
  } else {
    errors.push('Nonaktifkan Telnet! Protokol Telnet mengirim kata sandi dalam teks polos (plaintext) dan rentan penyadapan.');
    cliLogs.push('ALERT: port 23/TCP (Telnet) terbuka — risiko kebocoran kredensial!');
  }

  if (cfg.firewallAllowWebDns) {
    successes.push('Aturan Firewall mengizinkan trafik DNS (53) & Web (80/443) dari subnet lab.');
    cliLogs.push('fw-policy: ALLOW in on eth0 to port 53,80,443 proto udp,tcp');
  } else {
    errors.push('Izinkan trafik DNS (53) dan Web (80/443) pada Firewall agar klien dapat mengakses portal lab.');
    cliLogs.push('BLOCK: paket masuk ke port 53/80/443 tertahan kebijakan default DROP.');
  }

  if (errors.length === 0) {
    cliLogs.push('$ ping -c 2 portal.lab.local');
    cliLogs.push('64 bytes from 192.168.10.2: icmp_seq=1 ttl=64 time=0.42 ms');
    cliLogs.push('64 bytes from 192.168.10.2: icmp_seq=2 ttl=64 time=0.39 ms — 0% packet loss');
  }

  const score = Math.round((successes.length / 3) * 100);
  return {
    valid: errors.length === 0,
    score,
    errors,
    successes,
    cliLogs,
  };
}
