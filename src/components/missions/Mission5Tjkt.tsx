import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  Activity,
  CheckCircle2,
  Cpu,
  HardDrive,
  Network,
  Router as RouterIcon,
  Server,
  Terminal,
  X,
} from 'lucide-react';
import {
  INITIAL_OS_CONFIG,
  INITIAL_ROUTER_CONFIG,
  INITIAL_SERVER_CONFIG,
  INITIAL_SWITCH_CONFIG,
  INITIAL_VM_CONFIG,
  MISSION5_STAGES,
  OS_DNS_OPTIONS,
  OS_GATEWAY_OPTIONS,
  OS_IP_OPTIONS,
  ROUTER_DHCP_PRESETS,
  SWITCH_PORT_ROLE_OPTIONS,
} from '../../data/mission5Data';
import type {
  MissionMeta,
  OsConfig,
  RouterConfig,
  ServerConfig,
  SwitchConfig,
  SwitchPortRole,
  VirtualizationConfig,
} from '../../types/game';
import {
  useMissionSession,
  type MissionCompletionPayload,
} from '../../hooks/useMissionSession';
import { useArena3D } from '../../hooks/useArena3D';
import type { ArenaEngine } from '../../game3d/ArenaEngine';
import {
  computeGroundedY,
  type AabbCollider,
  type InteractableZone,
} from '../../game3d/physics';
import {
  buildLabRoom,
  buildMonitorProp,
  buildServerRack,
  buildStationPlaque,
  buildWorkbench,
  type ServerRackHandles,
} from '../../game3d/props';
import {
  HYPERVISOR_HOST_SPEC,
  validateOsConfig,
  validateRouterConfig,
  validateServerConfig,
  validateSwitchConfig,
  validateVirtualizationConfig,
} from '../../utils/networkValidator';
import { sound } from '../../utils/sound';
import { GameViewport3D } from '../game3d/GameViewport3D';
import { MissionSummaryCard } from '../layout/MissionSummaryCard';

interface Mission5Props {
  meta: MissionMeta;
  onComplete: (payload: MissionCompletionPayload) => void;
  onBackToMap: () => void;
  onGoReport: () => void;
  onOpenSop: () => void;
}

const STATION_COORDS = [
  { idx: 0, id: 'st-os', x: -5.2, z: 0.4, label: '1. Workstation OS' },
  { idx: 1, id: 'st-router', x: -2.6, z: -2.1, label: '2. Rak Router 5-Port' },
  { idx: 2, id: 'st-switch', x: 0.0, z: -2.1, label: '3. Managed Switch 8P' },
  { idx: 3, id: 'st-vm', x: 2.6, z: -2.1, label: '4. Hypervisor VM' },
  { idx: 4, id: 'st-server', x: 5.2, z: 0.4, label: '5. Server Layanan' },
] as const;

interface Mission5Handles {
  updateOsScreen: (h: string, l: string[], ok: boolean) => void;
  routerRack: ServerRackHandles;
  switchRack: ServerRackHandles;
  vmRack: ServerRackHandles;
  serverRack: ServerRackHandles;
  vmCube1: THREE.Mesh;
  vmCube2: THREE.Mesh;
  cableMeshes: THREE.Mesh[];
  packetSpheres: THREE.Mesh[];
}

export const Mission5Tjkt: React.FC<Mission5Props> = ({
  meta,
  onComplete,
  onBackToMap,
  onGoReport,
  onOpenSop,
}) => {
  const session = useMissionSession(meta, onComplete);
  const [replayKey, setReplayKey] = useState(0);
  const [activeStage, setActiveStage] = useState(0); // 0..4 unlocked step-by-step in 3D NOC
  const [openModalStage, setOpenModalStage] = useState<number | null>(null);
  const [pingActive, setPingActive] = useState(false);

  const [osCfg, setOsCfg] = useState<OsConfig>(INITIAL_OS_CONFIG);
  const [routerCfg, setRouterCfg] = useState<RouterConfig>(INITIAL_ROUTER_CONFIG);
  const [switchCfg, setSwitchCfg] = useState<SwitchConfig>(INITIAL_SWITCH_CONFIG);
  const [vmCfg, setVmCfg] = useState<VirtualizationConfig>(INITIAL_VM_CONFIG);
  const [serverCfg, setServerCfg] = useState<ServerConfig>(INITIAL_SERVER_CONFIG);

  const osVal = useMemo(() => validateOsConfig(osCfg), [osCfg]);
  const routerVal = useMemo(() => validateRouterConfig(routerCfg), [routerCfg]);
  const switchVal = useMemo(() => validateSwitchConfig(switchCfg), [switchCfg]);
  const vmVal = useMemo(() => validateVirtualizationConfig(vmCfg), [vmCfg]);
  const serverVal = useMemo(() => validateServerConfig(serverCfg), [serverCfg]);

  const handlesRef = useRef<Mission5Handles | null>(null);
  const pingActiveRef = useRef(false);
  pingActiveRef.current = pingActive;

  const setupWorld = useCallback((engine: ArenaEngine) => {
    const g = engine.worldGroup;
    const colliders: AabbCollider[] = [];

    engine.scene.background = new THREE.Color(0x0f172a);
    engine.scene.fog = new THREE.Fog(0x0f172a, 22, 48);
    engine.setBounds({ minX: -7.0, maxX: 7.0, minZ: -4.4, maxZ: 4.4 });
    engine.setPlayerPosition(-5.2, 0, 2.8, Math.PI);
    engine.setPpe({ safetyBoots: true, esd: true, glasses: true });

    buildLabRoom(g, 15.0, 9.6, {
      floorBase: '#1E293B',
      floorLine: '#334155',
      wallColor: 0x111827,
      isDarkNoc: true,
    });

    // Station 1: Workstation OS Desk (Far Left)
    buildWorkbench(g, colliders, 'os-desk', -5.2, -0.8, 2.0, 1.0, 0.86);
    const osMon = buildMonitorProp(
      g,
      -5.2,
      0.86,
      -0.85,
      '1. WORKSTATION OS',
      ['Menunggu partisi GPT', '& IP 192.168.10.10/24'],
      false
    );
    buildStationPlaque(g, -5.2, 2.15, -0.85, '1. SISTEM OPERASI', 'Partisi & IP Statis', '#38BDF8', 1.9);

    // Station 2: Router 5-Port Rack
    const routerRack = buildServerRack(g, colliders, 'rt-rack', -2.6, -3.3, '2. ROUTER 5-PORT', '#F59E0B');
    routerRack.setStatusColor(0x64748b);

    // Station 3: Managed Switch 8-Port Rack
    const switchRack = buildServerRack(g, colliders, 'sw-rack', 0.0, -3.3, '3. SWITCH 8P VLAN', '#10B981');
    switchRack.setStatusColor(0x64748b);

    // Station 4: Hypervisor Rack + 2 Holographic 3D VM Cubes floating on top!
    const vmRack = buildServerRack(g, colliders, 'vm-rack', 2.6, -3.3, '4. HYPERVISOR VM', '#818CF8');
    vmRack.setStatusColor(0x64748b);
    const vmCube1 = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.42, 0.42),
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 0.9,
        roughness: 0.2,
      })
    );
    vmCube1.position.set(2.3, 2.95, -3.3);
    vmCube1.visible = false;
    const vmCube2 = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.42, 0.42),
      new THREE.MeshStandardMaterial({
        color: 0x34d399,
        emissive: 0x059669,
        emissiveIntensity: 0.9,
        roughness: 0.2,
      })
    );
    vmCube2.position.set(2.9, 2.95, -3.3);
    vmCube2.visible = false;
    g.add(vmCube1, vmCube2);

    // Station 5: Server Layanan Rack (Far Right)
    const serverRack = buildServerRack(g, colliders, 'srv-rack', 5.2, -0.8, '5. SERVER LAYANAN', '#06B6D4');
    serverRack.setStatusColor(0xef4444); // Red alert initially because Telnet is ON!

    // Floor 3D Cable Conduits connecting all 5 stations!
    const waypoints = [
      new THREE.Vector3(-5.2, 0.04, -0.8),
      new THREE.Vector3(-2.6, 0.04, -3.3),
      new THREE.Vector3(0.0, 0.04, -3.3),
      new THREE.Vector3(2.6, 0.04, -3.3),
      new THREE.Vector3(5.2, 0.04, -0.8),
    ];

    const cableMeshes: THREE.Mesh[] = [];
    for (let i = 0; i < waypoints.length - 1; i++) {
      const a = waypoints[i];
      const b = waypoints[i + 1];
      const dist = a.distanceTo(b);
      const cable = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.05, dist),
        new THREE.MeshStandardMaterial({
          color: 0x334155,
          emissive: 0x000000,
          roughness: 0.4,
        })
      );
      cable.position.copy(a).lerp(b, 0.5);
      cable.position.y = computeGroundedY(0, 0.05);
      cable.lookAt(b.x, cable.position.y, b.z);
      g.add(cable);
      cableMeshes.push(cable);
    }

    // 5 Glowing 3D Data Packet Spheres that fly along the cables during End-to-End Ping!
    const packetSpheres: THREE.Mesh[] = [];
    for (let i = 0; i < 5; i++) {
      const sphere = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 12, 10),
        new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0x38bdf8 : 0x34d399 })
      );
      sphere.visible = false;
      g.add(sphere);
      packetSpheres.push(sphere);
    }

    engine.setColliders(colliders);
    handlesRef.current = {
      updateOsScreen: osMon.updateScreen,
      routerRack,
      switchRack,
      vmRack,
      serverRack,
      vmCube1,
      vmCube2,
      cableMeshes,
      packetSpheres,
    };

    // Animate spinning VM cubes & racing 3D ping packets!
    const curve = new THREE.CatmullRomCurve3(
      waypoints.map((w) => new THREE.Vector3(w.x, 0.35, w.z))
    );
    engine.addUpdater((dt, elapsed) => {
      const h = handlesRef.current;
      if (!h) return;
      if (h.vmCube1.visible) {
        h.vmCube1.rotation.y += dt * 1.8;
        h.vmCube1.position.y = 2.95 + Math.sin(elapsed * 3) * 0.1;
        h.vmCube2.rotation.y -= dt * 1.8;
        h.vmCube2.position.y = 2.95 + Math.cos(elapsed * 3) * 0.1;
      }
      h.packetSpheres.forEach((sp, idx) => {
        sp.visible = pingActiveRef.current;
        if (pingActiveRef.current) {
          const t = (elapsed * 0.65 + idx * 0.2) % 1;
          sp.position.copy(curve.getPointAt(t));
        }
      });
    });
  }, []);

  const arena = useArena3D(setupWorld, undefined, replayKey);

  // Sync 3D rack LEDs, glowing cables, and active interactable station
  useEffect(() => {
    const engine = arena.engineRef.current;
    const h = handlesRef.current;
    if (!engine || !h) return;

    if (activeStage > 0) {
      h.updateOsScreen('1. OS ADMIN [OK]', ['[OK] GPT / /home swap', '[OK] 192.168.10.10/24'], true);
      const c0 = h.cableMeshes[0].material as THREE.MeshStandardMaterial;
      c0.color.setHex(0x38bdf8);
      c0.emissive.setHex(0x0284c7);
    }
    if (activeStage > 1) {
      h.routerRack.setStatusColor(0x10b981);
      const c1 = h.cableMeshes[1].material as THREE.MeshStandardMaterial;
      c1.color.setHex(0x10b981);
      c1.emissive.setHex(0x059669);
    }
    if (activeStage > 2) {
      h.switchRack.setStatusColor(0x38bdf8);
      const c2 = h.cableMeshes[2].material as THREE.MeshStandardMaterial;
      c2.color.setHex(0xf59e0b);
      c2.emissive.setHex(0xd97706);
    }
    if (activeStage > 3) {
      h.vmRack.setStatusColor(0x818cf8);
      h.vmCube1.visible = true;
      h.vmCube2.visible = true;
      const c3 = h.cableMeshes[3].material as THREE.MeshStandardMaterial;
      c3.color.setHex(0x34d399);
      c3.emissive.setHex(0x059669);
    }
    if (pingActive) {
      h.serverRack.setStatusColor(0x10b981);
    }

    const st = STATION_COORDS[Math.min(activeStage, 4)];
    const zones: InteractableZone[] = [
      {
        id: st.id,
        x: st.x,
        z: st.z,
        radius: 2.2,
        label: st.label,
        actionLabel: pingActive ? 'PING OK ✓' : 'KONFIGURASI',
        active: !pingActive,
        color: 0x38bdf8,
      },
    ];
    engine.setInteractables(zones);
  }, [activeStage, arena.engineRef, pingActive, replayKey]);

  const handlePrimaryAction = useCallback(() => {
    const z = arena.nearestZone;
    if (!z || openModalStage !== null || pingActive || session.shieldDepleted) return;
    sound.play('click');
    setOpenModalStage(activeStage);
  }, [activeStage, arena.nearestZone, openModalStage, pingActive, session.shieldDepleted]);

  const activeVal =
    openModalStage !== null
      ? [osVal, routerVal, switchVal, vmVal, serverVal][openModalStage]
      : osVal;

  const handleValidateDevice = () => {
    if (openModalStage === null) return;
    if (activeVal.valid) {
      const nextC = session.correctCount + 1;
      const nextA = session.attemptCount + 1;
      setOpenModalStage(null);

      if (openModalStage < 4) {
        setActiveStage(openModalStage + 1);
        session.recordCorrect(
          `${MISSION5_STAGES[openModalStage].short} Online di Ruang NOC 3D!`,
          `Kabel menyala! Jalan menuju Stasiun ${openModalStage + 2}: ${MISSION5_STAGES[openModalStage + 1].short}!`
        );
      } else {
        sound.play('pingOk');
        setPingActive(true);
        session.recordCorrect(
          'Uji Ping 3D End-to-End 0% Packet Loss!',
          'Lihat paket data 3D meluncur dari OS → Router → Switch → Hypervisor → Server!'
        );
        setTimeout(() => session.completeMission(nextC, nextA), 2300);
      }
    } else {
      session.recordMistake(
        `Konfigurasi ${MISSION5_STAGES[openModalStage].short} Belum Valid (-1 Perisai)`,
        activeVal.errors[0] ?? 'Periksa konsol CLI di bawah untuk detail perbaikan.'
      );
    }
  };

  const handleReplay = () => {
    session.resetSession();
    setActiveStage(0);
    setOpenModalStage(null);
    setPingActive(false);
    setOsCfg(INITIAL_OS_CONFIG);
    setRouterCfg(INITIAL_ROUTER_CONFIG);
    setSwitchCfg(INITIAL_SWITCH_CONFIG);
    setVmCfg(INITIAL_VM_CONFIG);
    setServerCfg(INITIAL_SERVER_CONFIG);
    setReplayKey((k) => k + 1);
  };

  const totalVmVcpu = vmCfg.vmCoreNet.vcpu + vmCfg.vmWebLab.vcpu;
  const totalVmRam = vmCfg.vmCoreNet.ramGb + vmCfg.vmWebLab.ramGb;
  const totalVmDisk = vmCfg.vmCoreNet.diskGb + vmCfg.vmWebLab.diskGb;

  if (session.completedPayload) {
    return (
      <MissionSummaryCard
        meta={meta}
        score={session.completedPayload.score}
        stars={session.completedPayload.stars}
        elapsedSec={session.completedPayload.elapsedSec}
        withinTargetTime={session.completedPayload.withinTargetTime}
        shieldsLeft={session.completedPayload.shieldsLeft}
        takeaways={[
          'Sistem Operasi: partisi UEFI GPT terpisah (/, /home, swap) + pengalamatan IPv4 statis, Gateway, dan DNS.',
          'Router & Managed Switch: port WAN/LAN, NAT Masquerade, DHCP Pool bebas bentrok, Access VLAN 10/20 & Trunk 802.1Q.',
          'Virtualisasi & Server: alokasi VM dengan headroom Host OS, Bridged VLAN 10, layanan aktif, Telnet mati, serta uji ping end-to-end 3D!',
        ]}
        hasNextMission={false}
        onNextMission={onGoReport}
        onReplay={handleReplay}
        onGoMap={onBackToMap}
        onGoReport={onGoReport}
      />
    );
  }

  return (
    <GameViewport3D
      meta={meta}
      canvasRef={arena.canvasRef}
      objectiveTitle={
        pingActive
          ? 'SELURUH JARINGAN NOC 3D AKTIF! Paket data 3D meluncur 0% loss!'
          : `Jalan ke Stasiun ${activeStage + 1}: ${MISSION5_STAGES[activeStage].short} & tekan [A] KONFIGURASI!`
      }
      objectiveProgress={`Perangkat ${Math.min(activeStage + (pingActive ? 1 : 0), 5)}/5`}
      heldItemLabel="Gelang ESD · Laptop Konsol"
      shields={session.shields}
      elapsedSec={session.elapsedSec}
      feedback={session.feedback}
      shieldDepleted={session.shieldDepleted}
      nearestZone={arena.nearestZone}
      modalOpen={openModalStage !== null}
      cameraMode={arena.cameraMode}
      ecoMode={arena.ecoMode}
      onCycleCamera={arena.handleCycleCamera}
      onToggleEco={arena.handleToggleEco}
      onInputChange={arena.handleInputChange}
      onPrimaryAction={handlePrimaryAction}
      onRetryStage={() => {
        session.recoverStageShields();
        setOpenModalStage(null);
      }}
      onBackToMap={onBackToMap}
      onOpenSop={onOpenSop}
    >
      {openModalStage !== null && (
        <div className="space-y-3.5">
          {/* Header */}
          <div className="flex items-start justify-between gap-2 border-b border-slate-200 pb-2.5">
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-sky-700 bg-sky-50 px-2.5 py-0.5 rounded-full">
                Stasiun {openModalStage + 1}/5 · {MISSION5_STAGES[openModalStage].short}
              </span>
              <h3 className="text-base font-extrabold text-slate-900 mt-1">
                {MISSION5_STAGES[openModalStage].title}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setOpenModalStage(null)}
              className="w-9 h-9 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer"
              aria-label="Tutup Terminal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* STAGE 0: OS */}
          {openModalStage === 0 && (
            <div className="space-y-3">
              <div className="text-xs font-extrabold text-slate-700 flex items-center gap-1.5">
                <HardDrive className="w-4 h-4 text-sky-600" />
                <span>1. Skema Partisi Sistem Operasi</span>
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                {[
                  { id: 'gpt-separate-home-swap' as const, label: 'UEFI GPT — Partisi Terpisah (/ root, /home data, swap)' },
                  { id: 'single-root' as const, label: 'Partisi Tunggal (Semua digabung di / tanpa /home)' },
                  { id: 'fat32-legacy' as const, label: 'FAT32 Legacy (Tanpa izin berkas modern)' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      sound.play('click');
                      setOsCfg((p) => ({ ...p, partitionScheme: opt.id }));
                    }}
                    className={`text-left rounded-xl border p-2.5 text-xs font-bold cursor-pointer ${
                      osCfg.partitionScheme === opt.id
                        ? 'border-sky-600 bg-sky-50 text-sky-950'
                        : 'border-slate-200 bg-slate-50 text-slate-800'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <select
                  aria-label="IP Statis OS"
                  value={osCfg.ipCidr}
                  onChange={(e) => setOsCfg((p) => ({ ...p, ipCidr: e.target.value }))}
                  className="rounded-xl border border-slate-300 bg-slate-50 px-2.5 min-h-[42px] text-xs font-bold"
                >
                  <option value="">-- IP Statis eth0 --</option>
                  {OS_IP_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
                <select
                  aria-label="Default Gateway OS"
                  value={osCfg.gateway}
                  onChange={(e) => setOsCfg((p) => ({ ...p, gateway: e.target.value }))}
                  className="rounded-xl border border-slate-300 bg-slate-50 px-2.5 min-h-[42px] text-xs font-bold"
                >
                  <option value="">-- Default Gateway --</option>
                  {OS_GATEWAY_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
                <select
                  aria-label="DNS Server OS"
                  value={osCfg.dns}
                  onChange={(e) => setOsCfg((p) => ({ ...p, dns: e.target.value }))}
                  className="rounded-xl border border-slate-300 bg-slate-50 px-2.5 min-h-[42px] text-xs font-bold"
                >
                  <option value="">-- DNS Server --</option>
                  {OS_DNS_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* STAGE 1: ROUTER */}
          {openModalStage === 1 && (
            <div className="space-y-2.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <select
                  aria-label="Port WAN Router"
                  value={routerCfg.wanPort}
                  onChange={(e) => setRouterCfg((p) => ({ ...p, wanPort: e.target.value as RouterConfig['wanPort'] }))}
                  className="rounded-xl border border-slate-300 bg-slate-50 px-2.5 min-h-[42px] text-xs font-bold"
                >
                  <option value="">-- Port WAN (ISP) --</option>
                  <option value="eth0">eth0 (Port WAN Uplink ISP)</option>
                  <option value="eth1">eth1</option>
                  <option value="eth2">eth2</option>
                </select>
                <select
                  aria-label="Port LAN Router"
                  value={routerCfg.lanPort}
                  onChange={(e) => setRouterCfg((p) => ({ ...p, lanPort: e.target.value as RouterConfig['lanPort'] }))}
                  className="rounded-xl border border-slate-300 bg-slate-50 px-2.5 min-h-[42px] text-xs font-bold"
                >
                  <option value="">-- Port LAN (Switch) --</option>
                  <option value="eth0">eth0</option>
                  <option value="eth1">eth1 (Port Distribusi Switch)</option>
                  <option value="eth2">eth2</option>
                </select>
                <select
                  aria-label="IP Gateway LAN Router"
                  value={routerCfg.lanGatewayCidr}
                  onChange={(e) => setRouterCfg((p) => ({ ...p, lanGatewayCidr: e.target.value }))}
                  className="rounded-xl border border-slate-300 bg-slate-50 px-2.5 min-h-[42px] text-xs font-bold"
                >
                  <option value="">-- IP Gateway LAN --</option>
                  <option value="192.168.10.1/24">192.168.10.1/24 (Gateway Subnet Lab)</option>
                  <option value="192.168.10.10/24">192.168.10.10/24 (Bentrok Workstation!)</option>
                  <option value="10.10.10.1/24">10.10.10.1/24 (Subnet Berbeda)</option>
                </select>
                <button
                  type="button"
                  onClick={() => {
                    sound.play('switchToggle');
                    setRouterCfg((p) => ({ ...p, natMasquerade: !p.natMasquerade }));
                  }}
                  className={`rounded-xl border px-3 min-h-[42px] text-xs font-extrabold flex items-center justify-between cursor-pointer ${
                    routerCfg.natMasquerade
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                      : 'border-slate-300 bg-slate-50 text-slate-700'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <RouterIcon className="w-3.5 h-3.5" />
                    NAT Masquerade
                  </span>
                  <span>{routerCfg.natMasquerade ? 'AKTIF' : 'OFF'}</span>
                </button>
              </div>
              <div className="space-y-1.5">
                {ROUTER_DHCP_PRESETS.map((preset) => {
                  const active = routerCfg.dhcpStart === preset.start && routerCfg.dhcpEnd === preset.end;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setRouterCfg((p) => ({ ...p, dhcpStart: preset.start, dhcpEnd: preset.end }))}
                      className={`w-full text-left rounded-xl border p-2.5 text-xs font-bold cursor-pointer ${
                        active ? 'border-sky-600 bg-sky-50 text-sky-950' : 'border-slate-200 bg-slate-50 text-slate-800'
                      }`}
                    >
                      DHCP Pool: {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STAGE 2: SWITCH */}
          {openModalStage === 2 && (
            <div className="space-y-2">
              <div className="text-xs font-extrabold text-slate-700 flex items-center gap-1.5">
                <Network className="w-4 h-4 text-emerald-600" />
                <span>Atur Port VLAN Access (10 &amp; 20) serta Trunk 802.1Q</span>
              </div>
              {(
                [
                  { key: 'port1' as const, label: 'Port 1 (Server & Hypervisor)' },
                  { key: 'port2' as const, label: 'Port 2 (Workstation Admin)' },
                  { key: 'port3' as const, label: 'Port 3 (PC Klien Lab 1)' },
                  { key: 'port4' as const, label: 'Port 4 (PC Klien Lab 2)' },
                  { key: 'port8' as const, label: 'Port 8 (Uplink ke Router)' },
                ] as const
              ).map((p) => (
                <div key={p.key} className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 rounded-xl border border-slate-200 bg-slate-50 p-2.5">
                  <span className="text-xs font-extrabold text-slate-800">{p.label}</span>
                  <select
                    aria-label={p.label}
                    value={switchCfg[p.key]}
                    onChange={(e) => {
                      sound.play('switchToggle');
                      setSwitchCfg((prev) => ({ ...prev, [p.key]: e.target.value as SwitchPortRole }));
                    }}
                    className="rounded-lg border border-slate-300 bg-white px-2.5 min-h-[38px] text-xs font-bold sm:w-56"
                  >
                    {SWITCH_PORT_ROLE_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          )}

          {/* STAGE 3: VIRTUALISASI */}
          {openModalStage === 3 && (
            <div className="space-y-2.5">
              <div className="rounded-xl bg-slate-900 text-white px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                <span className="flex items-center gap-1.5 text-indigo-300 font-bold">
                  <Cpu className="w-3.5 h-3.5" />
                  HOST: {totalVmVcpu}/{HYPERVISOR_HOST_SPEC.totalVcpu} vCPU · {totalVmRam}/{HYPERVISOR_HOST_SPEC.totalRamGb} GB RAM · {totalVmDisk}/{HYPERVISOR_HOST_SPEC.totalDiskGb} GB SSD
                </span>
                <span className="text-amber-300">Sisakan min. 2 vCPU, 4GB, 80GB!</span>
              </div>
              {(
                [
                  { key: 'vmCoreNet' as const, title: 'VM-CoreNet (Min: 2 vCPU, 2GB, 40GB, Bridged)' },
                  { key: 'vmWebLab' as const, title: 'VM-WebLab (Min: 2 vCPU, 4GB, 80GB, Bridged)' },
                ] as const
              ).map((vm) => {
                const a = vmCfg[vm.key];
                return (
                  <div key={vm.key} className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 space-y-1.5">
                    <div className="text-xs font-extrabold text-slate-900">{vm.title}</div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                      <select
                        aria-label={`${vm.title} vCPU`}
                        value={a.vcpu}
                        onChange={(e) => setVmCfg((p) => ({ ...p, [vm.key]: { ...p[vm.key], vcpu: Number(e.target.value) } }))}
                        className="rounded-lg border border-slate-300 bg-white px-2 min-h-[38px] text-xs font-bold"
                      >
                        {[1, 2, 3, 4, 6].map((n) => <option key={n} value={n}>{n} vCPU</option>)}
                      </select>
                      <select
                        aria-label={`${vm.title} RAM`}
                        value={a.ramGb}
                        onChange={(e) => setVmCfg((p) => ({ ...p, [vm.key]: { ...p[vm.key], ramGb: Number(e.target.value) } }))}
                        className="rounded-lg border border-slate-300 bg-white px-2 min-h-[38px] text-xs font-bold"
                      >
                        {[1, 2, 4, 6, 8, 12].map((n) => <option key={n} value={n}>{n} GB RAM</option>)}
                      </select>
                      <select
                        aria-label={`${vm.title} SSD`}
                        value={a.diskGb}
                        onChange={(e) => setVmCfg((p) => ({ ...p, [vm.key]: { ...p[vm.key], diskGb: Number(e.target.value) } }))}
                        className="rounded-lg border border-slate-300 bg-white px-2 min-h-[38px] text-xs font-bold"
                      >
                        {[20, 40, 80, 120, 200, 300].map((n) => <option key={n} value={n}>{n} GB SSD</option>)}
                      </select>
                      <select
                        aria-label={`${vm.title} vNIC`}
                        value={a.networkMode}
                        onChange={(e) => setVmCfg((p) => ({ ...p, [vm.key]: { ...p[vm.key], networkMode: e.target.value as typeof a.networkMode } }))}
                        className="rounded-lg border border-slate-300 bg-white px-2 min-h-[38px] text-xs font-bold"
                      >
                        <option value="">-- vNIC --</option>
                        <option value="bridged-vlan10">Bridged (VLAN 10)</option>
                        <option value="host-only">Host-Only</option>
                        <option value="nat-isolated">NAT Terisolasi</option>
                      </select>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* STAGE 4: SERVER */}
          {openModalStage === 4 && (
            <div className="space-y-2">
              <div className="text-xs font-extrabold text-slate-700 flex items-center gap-1.5">
                <Server className="w-4 h-4 text-cyan-700" />
                <span>Aktifkan Layanan Inti &amp; Amankan Port Server</span>
              </div>
              {(
                [
                  { key: 'dhcpService' as const, label: 'DHCP Server (67/UDP)' },
                  { key: 'dnsService' as const, label: 'DNS Server Internal (53/UDP,TCP)' },
                  { key: 'httpService' as const, label: 'Web Server HTTP/HTTPS (80,443/TCP)' },
                  { key: 'telnetService' as const, label: 'Telnet Legacy (23/TCP — Tidak Terenkripsi!)' },
                  { key: 'firewallAllowWebDns' as const, label: 'Firewall: Izinkan DNS (53) & Web (80/443)' },
                ] as const
              ).map((s) => {
                const on = serverCfg[s.key];
                return (
                  <button
                    key={s.key}
                    type="button"
                    onClick={() => {
                      sound.play('switchToggle');
                      setServerCfg((p) => ({ ...p, [s.key]: !p[s.key] }));
                    }}
                    className={`w-full rounded-xl border p-2.5 flex items-center justify-between text-xs font-extrabold cursor-pointer ${
                      on
                        ? s.key === 'telnetService'
                          ? 'border-rose-400 bg-rose-50 text-rose-900'
                          : 'border-emerald-400 bg-emerald-50 text-emerald-900'
                        : 'border-slate-200 bg-slate-50 text-slate-700'
                    }`}
                  >
                    <span>{s.label}</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-white border border-current text-[11px]">
                      {on ? 'ON' : 'OFF'}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Live Dark Real-time CLI Preview */}
          <div className="rounded-xl bg-slate-950 border border-slate-800 p-3 font-mono text-[11px] space-y-1">
            <div className="flex items-center justify-between text-slate-400 border-b border-slate-800 pb-1.5 mb-1">
              <span className="flex items-center gap-1.5 text-sky-300 font-bold">
                <Terminal className="w-3.5 h-3.5" />
                CLI &amp; LOG REAL-TIME
              </span>
              <span className={activeVal.valid ? 'text-emerald-400 font-bold' : 'text-amber-300 font-bold'}>
                {activeVal.valid ? 'VALID 100%' : `${activeVal.score}% DRAFT`}
              </span>
            </div>
            {activeVal.cliLogs.slice(0, 6).map((line, i) => (
              <div
                key={`${i}-${line}`}
                className={
                  line.startsWith('ERR:') || line.startsWith('ALERT:') || line.startsWith('BLOCK:')
                    ? 'text-rose-400'
                    : line.startsWith('WARN:') || line.startsWith('○')
                    ? 'text-amber-300'
                    : line.startsWith('$') || line.includes('# ')
                    ? 'text-sky-400 font-bold'
                    : 'text-emerald-300'
                }
              >
                {line}
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between gap-2 pt-1">
            <span className="text-xs font-bold text-slate-600 inline-flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4 text-sky-600" />
              Kesiapan: {activeVal.score}%
            </span>
            <button
              type="button"
              onClick={handleValidateDevice}
              className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white px-5 min-h-[44px] text-xs sm:text-sm font-extrabold cursor-pointer"
            >
              <Activity className="w-4 h-4" />
              <span>
                {openModalStage === 4
                  ? 'Aktifkan Server & Uji Ping 3D!'
                  : `Terapkan ke Rak ${MISSION5_STAGES[openModalStage].short}`}
              </span>
            </button>
          </div>
        </div>
      )}
    </GameViewport3D>
  );
};
