import { describe, expect, it } from 'vitest';
import {
  isSameSubnet24,
  parseIpv4,
  validateOsConfig,
  validateRouterConfig,
  validateServerConfig,
  validateSwitchConfig,
  validateVirtualizationConfig,
} from '../utils/networkValidator';

describe('Mission 5 TJKT network & equipment validators', () => {
  it('parses IPv4 addresses and checks /24 subnets accurately', () => {
    expect(parseIpv4('192.168.10.10')).toEqual([192, 168, 10, 10]);
    expect(parseIpv4('192.168.10.999')).toBeNull();
    expect(parseIpv4('not-an-ip')).toBeNull();
    expect(isSameSubnet24('192.168.10.1', '192.168.10.250')).toBe(true);
    expect(isSameSubnet24('192.168.10.1', '192.168.20.1')).toBe(false);
  });

  it('validates OS configuration (e.1) properly', () => {
    const ok = validateOsConfig({
      partitionScheme: 'gpt-separate-home-swap',
      ipCidr: '192.168.10.10/24',
      gateway: '192.168.10.1',
      dns: '192.168.10.2',
    });
    expect(ok.valid).toBe(true);
    expect(ok.score).toBe(100);

    const bad = validateOsConfig({
      partitionScheme: 'fat32-legacy',
      ipCidr: '192.168.10.1/24',
      gateway: '192.168.10.255',
      dns: '127.0.0.1',
    });
    expect(bad.valid).toBe(false);
    expect(bad.errors.length).toBe(4);
  });

  it('validates Router configuration (e.2) including DHCP static conflict protection', () => {
    const ok = validateRouterConfig({
      wanPort: 'eth0',
      lanPort: 'eth1',
      lanGatewayCidr: '192.168.10.1/24',
      natMasquerade: true,
      dhcpStart: '192.168.10.50',
      dhcpEnd: '192.168.10.150',
    });
    expect(ok.valid).toBe(true);

    const conflict = validateRouterConfig({
      wanPort: 'eth0',
      lanPort: 'eth1',
      lanGatewayCidr: '192.168.10.1/24',
      natMasquerade: false,
      dhcpStart: '192.168.10.1',
      dhcpEnd: '192.168.10.100',
    });
    expect(conflict.valid).toBe(false);
    expect(conflict.errors.some((e) => e.includes('NAT'))).toBe(true);
    expect(conflict.errors.some((e) => e.includes('DHCP'))).toBe(true);
  });

  it('validates Managed Switch VLAN Access & 802.1Q Trunk (e.3)', () => {
    const ok = validateSwitchConfig({
      port1: 'vlan10-access',
      port2: 'vlan10-access',
      port3: 'vlan20-access',
      port4: 'vlan20-access',
      port8: 'trunk-10-20',
    });
    expect(ok.valid).toBe(true);

    const missingTrunk = validateSwitchConfig({
      port1: 'vlan10-access',
      port2: 'vlan10-access',
      port3: 'vlan20-access',
      port4: 'vlan20-access',
      port8: 'vlan10-access',
    });
    expect(missingTrunk.valid).toBe(false);
    expect(missingTrunk.errors.some((e) => e.includes('Trunk'))).toBe(true);
  });

  it('validates Virtualization Hypervisor budgets and Host OS headroom (e.4)', () => {
    const ok = validateVirtualizationConfig({
      vmCoreNet: { vcpu: 2, ramGb: 4, diskGb: 80, networkMode: 'bridged-vlan10' },
      vmWebLab: { vcpu: 4, ramGb: 6, diskGb: 120, networkMode: 'bridged-vlan10' },
    });
    expect(ok.valid).toBe(true);

    const overcommit = validateVirtualizationConfig({
      vmCoreNet: { vcpu: 4, ramGb: 8, diskGb: 200, networkMode: 'bridged-vlan10' },
      vmWebLab: { vcpu: 4, ramGb: 8, diskGb: 300, networkMode: 'host-only' },
    });
    expect(overcommit.valid).toBe(false);
    expect(overcommit.errors.some((e) => e.includes('batas aman Host'))).toBe(true);
    expect(overcommit.errors.some((e) => e.includes('Bridged'))).toBe(true);
  });

  it('validates Server services, Telnet hardening, and Firewall policy (e.5)', () => {
    const ok = validateServerConfig({
      dhcpService: true,
      dnsService: true,
      httpService: true,
      telnetService: false,
      firewallAllowWebDns: true,
    });
    expect(ok.valid).toBe(true);
    expect(ok.cliLogs.some((l) => l.includes('0% packet loss'))).toBe(true);

    const insecure = validateServerConfig({
      dhcpService: true,
      dnsService: true,
      httpService: true,
      telnetService: true,
      firewallAllowWebDns: false,
    });
    expect(insecure.valid).toBe(false);
    expect(insecure.errors.some((e) => e.includes('Telnet'))).toBe(true);
  });
});
