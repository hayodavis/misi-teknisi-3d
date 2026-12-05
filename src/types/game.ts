export type ScreenId =
  | 'home'
  | 'guide'
  | 'map'
  | 'mission'
  | 'assessment'
  | 'report'
  | 'about';

export type MissionId = 'm1' | 'm2' | 'm3' | 'm4' | 'm5';

export interface MissionProgress {
  completed: boolean;
  bestScore: number; // 0-100
  bestStars: number; // 0-3
  bestTimeSec: number | null;
  shieldsLeft: number; // 0-3
  attempts: number;
}

export interface AssessmentProgress {
  completed: boolean;
  bestScore: number; // 0-100
  correctCount: number;
  totalQuestions: number;
  answers: Record<string, string>;
}

export interface GameState {
  playerName: string;
  missions: Record<MissionId, MissionProgress>;
  assessment: AssessmentProgress;
  muted: boolean;
}

export interface MissionMeta {
  id: MissionId;
  dayLabel: string;
  elementCode: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  targetTimeSec: number;
  topics: string[];
  accentColor: 'amber' | 'sky' | 'emerald' | 'indigo' | 'cyan';
  badgeName: string;
}

export interface SopSection {
  id: MissionId;
  code: string;
  title: string;
  summary: string;
  keyPoints: {
    heading: string;
    detail: string;
  }[];
  goldenRule: string;
}

export interface FeedbackMessage {
  kind: 'info' | 'success' | 'error' | 'warning';
  title: string;
  detail: string;
}

/* ---------- Mission 5: Network & Equipment Configuration Types ---------- */

export interface OsConfig {
  partitionScheme: '' | 'single-root' | 'gpt-separate-home-swap' | 'fat32-legacy';
  ipCidr: string;
  gateway: string;
  dns: string;
}

export interface RouterConfig {
  wanPort: '' | 'eth0' | 'eth1' | 'eth2';
  lanPort: '' | 'eth0' | 'eth1' | 'eth2';
  lanGatewayCidr: string;
  natMasquerade: boolean;
  dhcpStart: string;
  dhcpEnd: string;
}

export type SwitchPortRole = 'unassigned' | 'vlan10-access' | 'vlan20-access' | 'trunk-10-20';

export interface SwitchConfig {
  port1: SwitchPortRole; // Server/Hypervisor -> VLAN 10 Access
  port2: SwitchPortRole; // Workstation Admin -> VLAN 10 Access
  port3: SwitchPortRole; // PC Lab 1 -> VLAN 20 Access
  port4: SwitchPortRole; // PC Lab 2 -> VLAN 20 Access
  port8: SwitchPortRole; // Uplink Router -> Trunk (VLAN 10 & 20)
}

export interface VmAllocation {
  vcpu: number;
  ramGb: number;
  diskGb: number;
  networkMode: '' | 'host-only' | 'bridged-vlan10' | 'nat-isolated';
}

export interface VirtualizationConfig {
  vmCoreNet: VmAllocation;
  vmWebLab: VmAllocation;
}

export interface ServerConfig {
  dhcpService: boolean;
  dnsService: boolean;
  httpService: boolean;
  telnetService: boolean; // Must be OFF for security
  firewallAllowWebDns: boolean;
}

export interface ValidationResult {
  valid: boolean;
  score: number;
  errors: string[];
  successes: string[];
  cliLogs: string[];
}
