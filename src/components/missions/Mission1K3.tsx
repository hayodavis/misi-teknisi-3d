import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Flame,
  ShieldAlert,
  X,
  Zap,
} from 'lucide-react';
import {
  APAR_SCENARIO,
  EMERGENCY_ELECTRIC_STEPS,
  MISSION1_HAZARDS,
  type HazardSpot,
} from '../../data/mission1Data';
import type { MissionMeta } from '../../types/game';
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
  addContactShadow,
  buildFireVisual,
  buildLabRoom,
  buildMonitorProp,
  buildRealisticApar,
  buildRealisticMcbPanel,
  buildRealisticOpenPc,
  buildServerRack,
  buildStationPlaque,
  buildWorkbench,
  type FireVisual,
  type ServerRackHandles,
} from '../../game3d/props';
import { createCardboardTexture } from '../../game3d/textures';
import { sound } from '../../utils/sound';
import { GameViewport3D } from '../game3d/GameViewport3D';
import { MissionSummaryCard } from '../layout/MissionSummaryCard';

interface Mission1Props {
  meta: MissionMeta;
  onComplete: (payload: MissionCompletionPayload) => void;
  onNextMission: () => void;
  onBackToMap: () => void;
  onGoReport: () => void;
  onOpenSop: () => void;
}

const HAZARD_COORDS: Record<string, { x: number; z: number; label: string }> = {
  'h-water-cable': { x: -4.2, z: -2.0, label: 'Gelas Air & Kabel' },
  'h-overload': { x: -2.6, z: 1.5, label: 'Stopkontak Overload' },
  'h-esd-live': { x: -0.6, z: -2.0, label: 'Casing PC Live' },
  'h-apar-blocked': { x: 4.5, z: 0.6, label: 'Kardus Tutup APAR' },
  'h-trip-cable': { x: 1.2, z: 2.2, label: 'Kabel Melintang' },
  'h-ergonomics': { x: 2.5, z: -2.0, label: 'Monitor Miring' },
};

const INITIAL_SHUFFLED_EMERGENCY = [
  EMERGENCY_ELECTRIC_STEPS[2],
  EMERGENCY_ELECTRIC_STEPS[0],
  EMERGENCY_ELECTRIC_STEPS[3],
  EMERGENCY_ELECTRIC_STEPS[1],
];

type ActiveModal =
  | null
  | { type: 'hazard'; hazard: HazardSpot }
  | { type: 'mcb' }
  | { type: 'apar-type' }
  | { type: 'pass' };

interface SceneHandles {
  waterCup: THREE.Object3D;
  overloadBox: THREE.Mesh;
  pcLed: THREE.Mesh;
  cardboard: THREE.Object3D;
  tripCable: THREE.Object3D;
  cableProtector: THREE.Object3D;
  monitorGroup: THREE.Object3D;
  aparProp: THREE.Object3D;
  mcbLed: THREE.Mesh;
  rack: ServerRackHandles;
  fire: FireVisual;
}

export const Mission1K3: React.FC<Mission1Props> = ({
  meta,
  onComplete,
  onNextMission,
  onBackToMap,
  onGoReport,
  onOpenSop,
}) => {
  const session = useMissionSession(meta, onComplete);
  const [replayKey, setReplayKey] = useState(0);
  const [phase, setPhase] = useState<'hazards' | 'mcb' | 'fire-pick' | 'fire-spray' | 'pass'>('hazards');
  const [resolvedIds, setResolvedIds] = useState<string[]>([]);
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [orderedSteps, setOrderedSteps] = useState(INITIAL_SHUFFLED_EMERGENCY);
  const [holdingApar, setHoldingApar] = useState(false);
  const [fireRemaining, setFireRemaining] = useState(100); // 100 -> 0 as you spray CO2!
  const sprayHeldRef = useRef(false);
  const fireRef = useRef(0);
  const handlesRef = useRef<SceneHandles | null>(null);
  const sprayCooldownRef = useRef(0);

  const setupWorld = useCallback((engine: ArenaEngine) => {
    const g = engine.worldGroup;
    const colliders: AabbCollider[] = [];

    engine.scene.background = new THREE.Color(0xdbeafe);
    engine.scene.fog = new THREE.Fog(0xdbeafe, 20, 42);
    engine.setBounds({ minX: -6.8, maxX: 6.8, minZ: -4.6, maxZ: 4.6 });
    engine.setPlayerPosition(0, 0, 3.2, Math.PI);
    engine.setPpe({ safetyBoots: true });

    buildLabRoom(g, 14.4, 10.0);

    // Workbench 1 (Left: Water cup + Open PC)
    buildWorkbench(g, colliders, 'bench-left', -2.4, -3.1, 4.8, 1.1, 0.86);
    buildStationPlaque(g, -2.4, 2.35, -4.82, 'MEJA UJI & PERAKITAN', 'Waspadai Bahaya Listrik & ESD', '#F59E0B', 2.4);

    // Realistic translucent glass water cup + blue liquid
    const waterCup = new THREE.Group();
    const glassCup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.085, 0.24, 18),
      new THREE.MeshPhysicalMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.45, roughness: 0.06, clearcoat: 1 })
    );
    glassCup.position.y = computeGroundedY(0.86, 0.24);
    const liquid = new THREE.Mesh(
      new THREE.CylinderGeometry(0.092, 0.078, 0.16, 16),
      new THREE.MeshPhysicalMaterial({ color: 0x0284c7, transparent: true, opacity: 0.85, roughness: 0.1 })
    );
    liquid.position.y = computeGroundedY(0.86, 0.16) + 0.02;
    waterCup.add(glassCup, liquid);
    waterCup.position.set(-4.1, 0, -2.95);
    g.add(waterCup);

    // Realistic Open-Side PC Tower with green motherboard, CPU heatsink, RAM & PSU
    const openPc = buildRealisticOpenPc(g, -0.7, 0.86, -3.1);
    const pcLed = openPc.led;

    // Realistic Multi-socket Overloaded Power Strip on floor
    const overloadBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.76, 0.12, 0.28),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0x991b1b, emissiveIntensity: 0.65, roughness: 0.35 })
    );
    overloadBox.position.set(-2.6, computeGroundedY(0, 0.12), 1.0);
    overloadBox.castShadow = true;
    g.add(overloadBox);
    addContactShadow(g, -2.6, 1.0, 1.0, 0.55, 0.45);

    // Workbench 2 (Right-center: Tilted Monitor)
    buildWorkbench(g, colliders, 'bench-mon', 2.5, -3.1, 2.2, 1.1, 0.86);
    const mon = buildMonitorProp(g, 2.5, 0.86, -3.15, 'NOC MONITOR', ['[WARN] Posisi Miring', 'Atur Ergonomi Layar'], false);
    mon.group.rotation.z = 0.22;

    // Realistic 19-inch Glass-Front Server Rack (Far right back)
    const rack = buildServerRack(g, colliders, 'rack-main', 5.2, -3.1, 'RAK SERVER NOC', '#EF4444');
    const fire = buildFireVisual(g, 5.2, 0.9, -2.35);

    // Realistic Wall MCB Electrical Cabinet (Center back wall)
    const mcb = buildRealisticMcbPanel(g, 0.6, 1.72, -4.74);
    const mcbLed = mcb.led;
    buildStationPlaque(g, 0.6, 2.68, -4.8, 'PANEL MCB LISTRIK', 'Putus Arus Saat Darurat', '#EF4444', 1.7);

    // Realistic Red CO2 APAR Cylinder + Textured Corrugated Cardboard Box
    const aparProp = buildRealisticApar(g, 5.4, 0.6);
    buildStationPlaque(g, 5.8, 1.75, 0.6, 'APAR CO2', 'Kebakaran Kelas C', '#DC2626', 1.3).rotation.y = -Math.PI / 2;

    const cardTex = createCardboardTexture();
    const cardboard = new THREE.Mesh(
      new THREE.BoxGeometry(0.88, 0.72, 0.88),
      new THREE.MeshStandardMaterial({ map: cardTex, roughness: 0.88 })
    );
    cardboard.position.set(4.5, computeGroundedY(0, 0.72), 0.6);
    cardboard.castShadow = true;
    g.add(cardboard);
    addContactShadow(g, 4.5, 0.6, 1.15, 1.15, 0.48);

    // Tripping cable vs floor cable protector
    const tripCable = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.035, 2.6, 8),
      new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.45 })
    );
    tripCable.rotation.z = Math.PI / 2;
    tripCable.rotation.y = 0.22;
    tripCable.position.set(1.2, 0.04, 2.2);
    g.add(tripCable);

    const cableProtector = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 0.07, 0.28),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.5 })
    );
    cableProtector.position.set(1.2, computeGroundedY(0, 0.07), 2.2);
    cableProtector.visible = false;
    g.add(cableProtector);

    engine.setColliders(colliders);
    handlesRef.current = {
      waterCup,
      overloadBox,
      pcLed,
      cardboard,
      tripCable,
      cableProtector,
      monitorGroup: mon.group,
      aparProp,
      mcbLed,
      rack,
      fire,
    };

    engine.addUpdater((_dt, elapsed) => {
      const h = handlesRef.current;
      if (!h) return;
      const fireIntensity = fireRef.current / 100;
      h.fire.update(elapsed, fireIntensity);
    });
  }, []);

  // Live 3D Fire Spray Tick when holding [B] near the burning Server Rack!
  const handlePositionTick = useCallback(
    (px: number, _py: number, pz: number, dt: number, engine: ArenaEngine) => {
      if (phase !== 'fire-spray' || !holdingApar || !sprayHeldRef.current) return;
      const dist = Math.hypot(px - 5.2, pz - -2.1);
      if (dist > 3.2) return;

      // Spawn pressurized white CO2 mist particles from avatar's APAR nozzle toward the fire
      sprayCooldownRef.current -= dt;
      if (sprayCooldownRef.current <= 0) {
        sprayCooldownRef.current = 0.06;
        const nozzle = engine.avatar.getNozzleWorldPosition(new THREE.Vector3());
        const target = new THREE.Vector3(5.2, 1.15, -2.45);
        engine.spawnParticles({
          origin: nozzle,
          dir: target.sub(nozzle),
          color: 0xe0f2fe,
          count: 4,
          spread: 0.45,
          speed: 5.5,
          size: 0.13,
          life: 0.45,
        });
      }

      if (fireRef.current > 0) {
        fireRef.current = Math.max(0, fireRef.current - dt * 42);
        setFireRemaining(Math.round(fireRef.current));
        if (fireRef.current <= 0) {
          sprayHeldRef.current = false;
          handlesRef.current?.rack.setStatusColor(0x10b981);
          sound.play('correct');
          setPhase('pass');
          setActiveModal({ type: 'pass' });
          session.recordCorrect(
            'Api Rak Server Berhasil Dipadamkan!',
            'Semprotan CO2 memadamkan api tanpa residu konduktif. Konfirmasi urutan teknik PASS untuk menyelesaikan misi!'
          );
        }
      }
    },
    [holdingApar, phase, session]
  );

  const arena = useArena3D(setupWorld, handlePositionTick, replayKey);

  // Keep 3D world props & beacons synchronized with state
  useEffect(() => {
    const engine = arena.engineRef.current;
    const h = handlesRef.current;
    if (!engine || !h) return;

    h.waterCup.visible = !resolvedIds.includes('h-water-cable');
    if (resolvedIds.includes('h-overload')) {
      const m = h.overloadBox.material as THREE.MeshStandardMaterial;
      m.color.setHex(0x10b981);
      m.emissive.setHex(0x065f46);
    }
    if (resolvedIds.includes('h-esd-live')) {
      const m = h.pcLed.material as THREE.MeshStandardMaterial;
      m.color.setHex(0x10b981);
      m.emissive.setHex(0x059669);
      engine.setPpe({ esd: true });
    }
    h.cardboard.visible = !resolvedIds.includes('h-apar-blocked');
    h.tripCable.visible = !resolvedIds.includes('h-trip-cable');
    h.cableProtector.visible = resolvedIds.includes('h-trip-cable');
    h.monitorGroup.rotation.z = resolvedIds.includes('h-ergonomics') ? 0 : 0.22;
    h.aparProp.visible = !holdingApar;

    engine.setHeldItem(holdingApar ? 'apar' : 'none');

    // Sync active 3D interactable zones per phase
    const zones: InteractableZone[] = [];
    if (phase === 'hazards') {
      for (const hz of MISSION1_HAZARDS) {
        const c = HAZARD_COORDS[hz.id];
        const done = resolvedIds.includes(hz.id);
        zones.push({
          id: hz.id,
          x: c.x,
          z: c.z,
          radius: 1.85,
          label: c.label,
          actionLabel: 'AMANKAN',
          active: !done,
          completed: done,
          color: 0xf59e0b,
        });
      }
    } else if (phase === 'mcb') {
      (h.mcbLed.material as THREE.MeshStandardMaterial).color.setHex(0xef4444);
      (h.mcbLed.material as THREE.MeshStandardMaterial).emissive.setHex(0xef4444);
      zones.push({
        id: 'zone-mcb',
        x: 0.6,
        z: -3.6,
        radius: 2.0,
        label: 'Panel MCB Darurat',
        actionLabel: 'MATIKAN MCB',
        active: true,
        color: 0xef4444,
      });
    } else if (phase === 'fire-pick') {
      h.rack.setStatusColor(0xef4444);
      zones.push({
        id: 'zone-apar',
        x: 4.7,
        z: 0.6,
        radius: 2.0,
        label: 'Tabung APAR CO2',
        actionLabel: 'AMBIL APAR',
        active: true,
        color: 0xdc2626,
      });
    } else if (phase === 'fire-spray') {
      zones.push({
        id: 'zone-rack-fire',
        x: 4.4,
        z: -1.7,
        radius: 2.6,
        label: 'Rak Server Terbakar',
        actionLabel: 'TAHAN [B] CO2',
        active: true,
        color: 0xf97316,
      });
    }

    engine.setInteractables(zones);
  }, [arena.engineRef, holdingApar, phase, resolvedIds, replayKey]);

  // Primary [A] button handler
  const handlePrimaryAction = useCallback(() => {
    const z = arena.nearestZone;
    if (!z || activeModal || session.shieldDepleted) return;
    sound.play('click');

    if (phase === 'hazards') {
      const hz = MISSION1_HAZARDS.find((item) => item.id === z.id);
      if (hz) setActiveModal({ type: 'hazard', hazard: hz });
    } else if (z.id === 'zone-mcb') {
      setActiveModal({ type: 'mcb' });
    } else if (z.id === 'zone-apar') {
      setActiveModal({ type: 'apar-type' });
    } else if (z.id === 'zone-rack-fire') {
      session.setFeedback({
        kind: 'info',
        title: 'Semprotkan APAR CO2!',
        detail: 'Tekan dan TAHAN tombol biru [B] SEMPROT CO2 (atau tombol F) untuk memadamkan api rak server!',
      });
    }
  }, [activeModal, arena.nearestZone, phase, session]);

  const handleHazardOption = (opt: { correct: boolean; feedback: string }) => {
    if (!activeModal || activeModal.type !== 'hazard') return;
    if (opt.correct) {
      const nextResolved = [...resolvedIds, activeModal.hazard.id];
      setResolvedIds(nextResolved);
      setActiveModal(null);
      session.recordCorrect(`Aman! ${activeModal.hazard.title}`, opt.feedback);

      if (nextResolved.length === MISSION1_HAZARDS.length) {
        sound.play('alarm');
        setPhase('mcb');
        session.setFeedback({
          kind: 'warning',
          title: 'DARURAT LISTRIK! Lari ke Panel MCB!',
          detail: 'Ikuti panah kuning menuju Panel MCB di dinding belakang untuk memutus arus & menangani sengatan listrik!',
        });
      }
    } else {
      session.recordMistake('Prosedur K3 Belum Tepat (-1 Perisai)', opt.feedback);
    }
  };

  const moveEmergencyStep = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= orderedSteps.length) return;
    sound.play('click');
    const copy = [...orderedSteps];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    setOrderedSteps(copy);
  };

  const validateMcbSteps = () => {
    const ok = orderedSteps.every((s, idx) => s.order === idx + 1);
    if (ok) {
      setActiveModal(null);
      if (handlesRef.current) {
        (handlesRef.current.mcbLed.material as THREE.MeshStandardMaterial).color.setHex(0x64748b);
      }
      fireRef.current = 100;
      setFireRemaining(100);
      sound.play('alarm');
      setPhase('fire-pick');
      session.recordCorrect(
        'MCB Diputus & Urutan Darurat Tepat!',
        'AWAS! Percikan api menyala di Rak Server! Lari ke Tabung APAR CO2 di kanan ruangan!'
      );
    } else {
      session.recordMistake(
        'Urutan Penanganan Salah (-1 Perisai)',
        'Ingat: memutus sumber listrik (MCB/isolator kering) tanpa menyentuh korban selalu langkah pertama!'
      );
    }
  };

  const handleAparPick = (opt: { correct: boolean; feedback: string }) => {
    if (opt.correct) {
      setHoldingApar(true);
      setActiveModal(null);
      setPhase('fire-spray');
      session.recordCorrect(
        'APAR CO2 Terpegang di Tangan!',
        'Dekati Rak Server yang terbakar lalu TAHAN tombol [B] SEMPROT CO2 (atau F) hingga api padam!'
      );
    } else {
      session.recordMistake('Bahaya Konduktivitas! (-1 Perisai)', opt.feedback);
    }
  };

  const handlePassPick = (opt: { correct: boolean; feedback: string }) => {
    if (opt.correct) {
      setActiveModal(null);
      const nextC = session.correctCount + 1;
      const nextA = session.attemptCount + 1;
      session.recordCorrect('Teknik PASS Sempurna!', opt.feedback);
      setTimeout(() => session.completeMission(nextC, nextA), 400);
    } else {
      session.recordMistake('Urutan PASS Keliru (-1 Perisai)', opt.feedback);
    }
  };

  const handleReplay = () => {
    session.resetSession();
    setPhase('hazards');
    setResolvedIds([]);
    setActiveModal(null);
    setOrderedSteps(INITIAL_SHUFFLED_EMERGENCY);
    setHoldingApar(false);
    fireRef.current = 0;
    setFireRemaining(100);
    setReplayKey((k) => k + 1);
  };

  const objectiveMeta = useMemo(() => {
    if (phase === 'hazards') {
      return {
        title: 'Jalankan teknisi 3D ke 6 bahaya bengkel & amankan!',
        progress: `Bahaya ${resolvedIds.length}/6`,
      };
    }
    if (phase === 'mcb') {
      return {
        title: 'DARURAT! Lari ke Panel MCB & putuskan arus listrik!',
        progress: 'Darurat 1/2',
      };
    }
    if (phase === 'fire-pick') {
      return {
        title: 'API RAK SERVER! Lari ambil Tabung APAR CO2!',
        progress: 'Darurat 2/2',
      };
    }
    return {
      title: 'Dekati api rak server & TAHAN [B] SEMPROT CO2!',
      progress: `Api Tersisa ${fireRemaining}%`,
    };
  }, [fireRemaining, phase, resolvedIds.length]);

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
          'Mengaudit langsung 6 bahaya bengkel & ruang server 3D (cairan dekat listrik, overload, ESD, APAR terhalang, kabel melintang, ergonomi).',
          'Memutus MCB lebih dulu sebelum menolong korban sengatan listrik.',
          'Memadamkan kebakaran listrik Kelas C di rak server dengan APAR CO2 & teknik PASS.',
        ]}
        hasNextMission
        onNextMission={onNextMission}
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
      objectiveTitle={objectiveMeta.title}
      objectiveProgress={objectiveMeta.progress}
      heldItemLabel={holdingApar ? 'APAR CO2 (Kelas C)' : null}
      shields={session.shields}
      elapsedSec={session.elapsedSec}
      feedback={session.feedback}
      shieldDepleted={session.shieldDepleted}
      nearestZone={arena.nearestZone}
      secondaryButtonLabel={phase === 'fire-spray' ? 'SEMPROT CO2' : null}
      secondaryProgressPct={phase === 'fire-spray' ? 100 - fireRemaining : null}
      modalOpen={activeModal !== null}
      cameraMode={arena.cameraMode}
      ecoMode={arena.ecoMode}
      onCycleCamera={arena.handleCycleCamera}
      onToggleEco={arena.handleToggleEco}
      onInputChange={arena.handleInputChange}
      onPrimaryAction={handlePrimaryAction}
      onSecondaryHoldChange={(held) => {
        sprayHeldRef.current = held;
      }}
      onRetryStage={() => {
        session.recoverStageShields();
        setActiveModal(null);
      }}
      onBackToMap={onBackToMap}
      onOpenSop={onOpenSop}
    >
      {/* Modal 1: Hazard Inspection */}
      {activeModal?.type === 'hazard' && (
        <div className="space-y-3.5">
          <div className="flex items-start justify-between gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 text-amber-900 px-3 py-1 text-xs font-extrabold">
              <AlertTriangle className="w-3.5 h-3.5" />
              {activeModal.hazard.category}
            </span>
            <button
              type="button"
              onClick={() => setActiveModal(null)}
              className="w-9 h-9 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer"
              aria-label="Tutup"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div>
            <h3 className="text-lg font-extrabold text-slate-900">
              {activeModal.hazard.title}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              {activeModal.hazard.observation}
            </p>
          </div>
          <div className="rounded-xl bg-slate-100 px-3.5 py-2.5 text-xs sm:text-sm font-bold text-slate-800">
            {activeModal.hazard.question}
          </div>
          <div className="space-y-2">
            {activeModal.hazard.options.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleHazardOption(opt)}
                className="w-full text-left rounded-xl border border-slate-200 hover:border-sky-500 hover:bg-sky-50 p-3.5 min-h-[46px] text-xs sm:text-sm font-semibold text-slate-800 cursor-pointer"
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Modal 2: MCB Electric Shock Sequence */}
      {activeModal?.type === 'mcb' && (
        <div className="space-y-3.5">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2 text-rose-700 font-extrabold text-sm">
              <Zap className="w-5 h-5" />
              <span>Darurat Sengatan Listrik — Urutkan 4 Langkah Penanganan</span>
            </div>
            <button
              type="button"
              onClick={() => setActiveModal(null)}
              className="w-9 h-9 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer"
              aria-label="Tutup"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-2">
            {orderedSteps.map((step, idx) => (
              <div
                key={step.id}
                className="rounded-xl border border-slate-200 bg-slate-50 p-3 flex items-center justify-between gap-2"
              >
                <div className="flex items-start gap-2.5">
                  <span className="w-7 h-7 rounded-lg bg-slate-900 text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <span className="text-xs font-semibold text-slate-800">
                    {step.label}
                  </span>
                </div>
                <div className="flex gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveEmergencyStep(idx, -1)}
                    className="w-9 h-9 rounded-lg border border-slate-300 bg-white disabled:opacity-35 flex items-center justify-center cursor-pointer"
                    aria-label="Naik"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === orderedSteps.length - 1}
                    onClick={() => moveEmergencyStep(idx, 1)}
                    className="w-9 h-9 rounded-lg border border-slate-300 bg-white disabled:opacity-35 flex items-center justify-center cursor-pointer"
                    aria-label="Turun"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={validateMcbSteps}
              className="rounded-xl bg-rose-600 hover:bg-rose-700 text-white px-5 min-h-[44px] text-sm font-extrabold cursor-pointer"
            >
              Putus MCB &amp; Validasi Prosedur
            </button>
          </div>
        </div>
      )}

      {/* Modal 3: Pick Right Extinguisher */}
      {activeModal?.type === 'apar-type' && (
        <div className="space-y-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-rose-700 font-extrabold text-sm">
              <Flame className="w-5 h-5" />
              <span>{APAR_SCENARIO.title}</span>
            </div>
            <button
              type="button"
              onClick={() => setActiveModal(null)}
              className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center cursor-pointer"
              aria-label="Tutup"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs sm:text-sm text-slate-700">
            {APAR_SCENARIO.extinguisherQuestion}
          </p>
          <div className="space-y-2">
            {APAR_SCENARIO.extinguisherOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleAparPick(opt)}
                className="w-full text-left rounded-xl border border-slate-200 hover:border-rose-500 hover:bg-rose-50 p-3.5 min-h-[46px] text-xs sm:text-sm font-semibold text-slate-800 cursor-pointer"
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Modal 4: Confirm PASS technique after extinguishing 3D fire */}
      {activeModal?.type === 'pass' && (
        <div className="space-y-3.5">
          <div className="flex items-center gap-2 text-emerald-700 font-extrabold text-sm">
            <ShieldAlert className="w-5 h-5" />
            <span>Api Padam! Konfirmasi Teknik PASS yang Tepat:</span>
          </div>
          <div className="space-y-2">
            {APAR_SCENARIO.passOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handlePassPick(opt)}
                className="w-full text-left rounded-xl border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50 p-3.5 min-h-[46px] text-xs sm:text-sm font-semibold text-slate-800 cursor-pointer"
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </GameViewport3D>
  );
};
