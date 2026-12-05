import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { ClipboardList, Sparkles, Wrench, X } from 'lucide-react';
import {
  AUDIT_5R_QUESTIONS,
  RESIK_SPOTS,
  RINGKAS_ITEMS,
  SHADOW_BOARD_TOOLS,
} from '../../data/mission3Data';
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
  buildLabRoom,
  buildRealistic5RItem,
  buildStationPlaque,
  buildWorkbench,
} from '../../game3d/props';
import { sound } from '../../utils/sound';
import { GameViewport3D } from '../game3d/GameViewport3D';
import { MissionSummaryCard } from '../layout/MissionSummaryCard';

interface Mission3Props {
  meta: MissionMeta;
  onComplete: (payload: MissionCompletionPayload) => void;
  onNextMission: () => void;
  onBackToMap: () => void;
  onGoReport: () => void;
  onOpenSop: () => void;
}

const ITEM_POSITIONS: Record<string, { x: number; z: number; color: number }> = {
  'r-crimp': { x: -1.6, z: -0.6, color: 0x0284c7 },
  'r-damaged-cable': { x: -0.2, z: 1.4, color: 0xdc2626 },
  'r-tester': { x: 1.2, z: -0.6, color: 0x10b981 },
  'r-coffee': { x: -2.0, z: 1.5, color: 0xf59e0b },
  'r-scrap-box': { x: 2.2, z: 1.7, color: 0xb45309 },
  'r-rj45-pack': { x: 0.2, z: -0.6, color: 0x6366f1 },
};

const DIRT_COORDS: Record<string, { x: number; z: number }> = {
  'resik-1': { x: -1.5, z: -0.4 },
  'resik-2': { x: 0.0, z: -0.4 },
  'resik-3': { x: 1.4, z: -0.4 },
  'resik-4': { x: 0.6, z: 1.1 },
};

interface Mission3Handles {
  itemMeshes: Record<string, THREE.Object3D>;
  dirtMeshes: Record<string, THREE.Mesh>;
  shadowTools: Record<string, THREE.Mesh>;
  auditBoardLed: THREE.Mesh;
}

export const Mission3LimaR: React.FC<Mission3Props> = ({
  meta,
  onComplete,
  onNextMission,
  onBackToMap,
  onGoReport,
  onOpenSop,
}) => {
  const session = useMissionSession(meta, onComplete);
  const [replayKey, setReplayKey] = useState(0);
  const [phase, setPhase] = useState<'ringkas' | 'rapi' | 'resik' | 'audit'>('ringkas');

  // Ringkas state
  const [carriedItemId, setCarriedItemId] = useState<string | null>(null);
  const [sortedIds, setSortedIds] = useState<string[]>([]);

  // Rapi state
  const [placedSlots, setPlacedSlots] = useState<Record<string, string>>({});
  const [rapiModalOpen, setRapiModalOpen] = useState(false);

  // Resik state
  const [cleanedIds, setCleanedIds] = useState<string[]>([]);
  const [cleanProgress, setCleanProgress] = useState<number>(0);
  const cleanHeldRef = useRef(false);
  const cleanSpotIdRef = useRef<string | null>(null);
  const cleanPctRef = useRef(0);
  const particleTimerRef = useRef(0);

  // Audit Rawat & Rajin state
  const [auditModalOpen, setAuditModalOpen] = useState(false);
  const [auditIdx, setAuditIdx] = useState(0);

  const handlesRef = useRef<Mission3Handles | null>(null);

  const setupWorld = useCallback((engine: ArenaEngine) => {
    const g = engine.worldGroup;
    const colliders: AabbCollider[] = [];

    engine.scene.background = new THREE.Color(0xdcfce7);
    engine.scene.fog = new THREE.Fog(0xdcfce7, 22, 44);
    engine.setBounds({ minX: -6.6, maxX: 6.6, minZ: -4.4, maxZ: 4.4 });
    engine.setPlayerPosition(0, 0, 3.0, Math.PI);
    engine.setPpe({ safetyBoots: true });

    buildLabRoom(g, 14.0, 9.6, { floorBase: '#F1F5F9', floorLine: '#CBD5E1' });

    // Center Workshop Table
    buildWorkbench(g, colliders, 'center-bench', 0, -0.7, 4.2, 1.2, 0.86);

    // Left: Industrial Green Parts Tote Crate (Keep Bin)
    const keepBin = new THREE.Mesh(
      new THREE.BoxGeometry(1.3, 0.78, 1.1),
      new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.42, metalness: 0.15 })
    );
    keepBin.position.set(-5.0, computeGroundedY(0, 0.78), 0.2);
    keepBin.castShadow = true;
    g.add(keepBin);
    addContactShadow(g, -5.0, 0.2, 1.65, 1.45, 0.5);
    colliders.push({ id: 'keep-bin', minX: -5.7, maxX: -4.3, minZ: -0.4, maxZ: 0.8 });
    buildStationPlaque(g, -5.0, 1.85, 0.2, 'BAKI ALAT AKTIF', 'Ringkas: Pertahankan', '#10B981', 1.8);

    // Right: Tapered Industrial Red Waste Bin with Rim
    const wasteBin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.62, 0.48, 0.94, 16),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4, metalness: 0.22 })
    );
    wasteBin.position.set(5.0, computeGroundedY(0, 0.94), 0.2);
    wasteBin.castShadow = true;
    g.add(wasteBin);
    addContactShadow(g, 5.0, 0.2, 1.55, 1.55, 0.5);
    colliders.push({ id: 'waste-bin', minX: 4.3, maxX: 5.7, minZ: -0.4, maxZ: 0.8 });
    buildStationPlaque(g, 5.0, 1.95, 0.2, 'TONG LIMBAH', 'Ringkas: Singkirkan', '#EF4444', 1.7);

    // Back Wall: Shadow Board (Rapi)
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 1.9, 0.14),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45 })
    );
    board.position.set(-1.0, 1.85, -4.62);
    g.add(board);
    buildStationPlaque(g, -1.0, 3.15, -4.6, 'SHADOW BOARD 5R', 'Rapi: Tata Alat Berlabel', '#0284C7', 2.4);

    // 4 Mounted tool visual placeholders on Shadow Board
    const shadowTools: Record<string, THREE.Mesh> = {};
    SHADOW_BOARD_TOOLS.forEach((tool, idx) => {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(0.62, 0.62, 0.16),
        new THREE.MeshStandardMaterial({ color: tool.color, roughness: 0.35 })
      );
      m.position.set(-2.35 + idx * 0.9, 1.85, -4.5);
      m.visible = false;
      g.add(m);
      shadowTools[tool.slotId] = m;
    });

    // Back-Right Wall: 5R Standardization Audit Board (Rawat & Rajin)
    const auditBoard = new THREE.Mesh(
      new THREE.BoxGeometry(1.9, 1.6, 0.14),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45 })
    );
    auditBoard.position.set(3.8, 1.85, -4.62);
    g.add(auditBoard);
    buildStationPlaque(g, 3.8, 3.05, -4.6, 'PAPAN STANDAR 5R', 'Rawat & Rajin', '#10B981', 1.9);
    const auditBoardLed = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 10, 10),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 0.9 })
    );
    auditBoardLed.position.set(3.8, 2.4, -4.5);
    g.add(auditBoardLed);

    // 6 Realistic Ringkas 3D Item Models (Crimping Pliers, LAN Tester, Coiled Cable, Coffee Cup, Corrugated Box, RJ45 Organizer!)
    const itemMeshes: Record<string, THREE.Object3D> = {};
    for (const item of RINGKAS_ITEMS) {
      const pos = ITEM_POSITIONS[item.id];
      const onBench = pos.z < 0;
      const model = buildRealistic5RItem(item.id);
      model.position.set(pos.x, onBench ? 0.87 : 0, pos.z);
      g.add(model);
      itemMeshes[item.id] = model;
    }

    // 4 Resik dust/scrap clusters (visible during Resik phase)
    const dirtMeshes: Record<string, THREE.Mesh> = {};
    for (const spot of RESIK_SPOTS) {
      const c = DIRT_COORDS[spot.id];
      const onBench = c.z < 0;
      const dirt = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.24, 0),
        new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.95 })
      );
      dirt.position.set(c.x, computeGroundedY(onBench ? 0.86 : 0, 0.34), c.z);
      dirt.visible = false;
      g.add(dirt);
      dirtMeshes[spot.id] = dirt;
    }

    engine.setColliders(colliders);
    handlesRef.current = { itemMeshes, dirtMeshes, shadowTools, auditBoardLed };
  }, []);

  // Resik cleaning tick while holding [B] BERSIHKAN near dust spots!
  const handlePositionTick = useCallback(
    (px: number, _py: number, pz: number, dt: number, engine: ArenaEngine) => {
      if (phase !== 'resik' || !cleanHeldRef.current) return;

      // Find nearest uncleaned dust spot
      const targetSpot = RESIK_SPOTS.find((s) => {
        if (cleanedIds.includes(s.id)) return false;
        const c = DIRT_COORDS[s.id];
        return Math.hypot(px - c.x, pz - (c.z < 0 ? 0.45 : c.z)) <= 2.2;
      });
      if (!targetSpot) return;

      if (cleanSpotIdRef.current !== targetSpot.id) {
        cleanSpotIdRef.current = targetSpot.id;
        cleanPctRef.current = 0;
      }

      particleTimerRef.current -= dt;
      if (particleTimerRef.current <= 0) {
        particleTimerRef.current = 0.07;
        const nozzle = engine.avatar.getNozzleWorldPosition(new THREE.Vector3());
        const c = DIRT_COORDS[targetSpot.id];
        const dst = new THREE.Vector3(c.x, c.z < 0 ? 0.95 : 0.2, c.z);
        engine.spawnParticles({
          origin: nozzle,
          dir: dst.sub(nozzle),
          color: 0x38bdf8,
          count: 4,
          spread: 0.45,
          speed: 4.5,
          size: 0.09,
          life: 0.38,
        });
      }

      cleanPctRef.current = Math.min(100, cleanPctRef.current + dt * 78);
      setCleanProgress(Math.round(cleanPctRef.current));

      if (cleanPctRef.current >= 100) {
        cleanPctRef.current = 0;
        setCleanProgress(0);
        cleanHeldRef.current = false;
        const nextCleaned = [...cleanedIds, targetSpot.id];
        setCleanedIds(nextCleaned);
        session.recordCorrect(`Resik & Inspeksi: ${targetSpot.label}`, targetSpot.inspectionNote);

        if (nextCleaned.length === RESIK_SPOTS.length) {
          setPhase('audit');
          session.setFeedback({
            kind: 'success',
            title: 'Meja Kerja Kilau Bersih (Resik Tuntas)!',
            detail: 'Jalan ke Papan Standar 5R di dinding kanan belakang untuk Audit Rawat & Rajin!',
          });
        }
      }
    },
    [cleanedIds, phase, session]
  );

  const arena = useArena3D(setupWorld, handlePositionTick, replayKey);

  // Sync 3D props & beacons
  useEffect(() => {
    const engine = arena.engineRef.current;
    const h = handlesRef.current;
    if (!engine || !h) return;

    // Ringkas item visibility
    for (const item of RINGKAS_ITEMS) {
      const m = h.itemMeshes[item.id];
      if (m) {
        m.visible = !sortedIds.includes(item.id) && carriedItemId !== item.id;
      }
    }

    // Shadow board mounted tools
    for (const tool of SHADOW_BOARD_TOOLS) {
      const m = h.shadowTools[tool.slotId];
      if (m) m.visible = Boolean(placedSlots[tool.slotId]);
    }

    // Resik dirt visibility
    for (const spot of RESIK_SPOTS) {
      const m = h.dirtMeshes[spot.id];
      if (m) m.visible = phase === 'resik' && !cleanedIds.includes(spot.id);
    }

    // Avatar held item
    if (carriedItemId) {
      const item = RINGKAS_ITEMS.find((i) => i.id === carriedItemId);
      engine.setHeldItem(item?.expectedBin === 'discard' ? 'box' : 'tool');
    } else if (phase === 'resik') {
      engine.setHeldItem('blower');
    } else {
      engine.setHeldItem('none');
    }

    // Active interactables
    const zones: InteractableZone[] = [];
    if (phase === 'ringkas') {
      if (!carriedItemId) {
        for (const item of RINGKAS_ITEMS) {
          if (sortedIds.includes(item.id)) continue;
          const pos = ITEM_POSITIONS[item.id];
          zones.push({
            id: item.id,
            x: pos.x,
            z: pos.z < 0 ? 0.55 : pos.z,
            radius: 1.7,
            label: item.name,
            actionLabel: 'AMBIL',
            active: true,
            color: 0xf59e0b,
          });
        }
      } else {
        zones.push(
          {
            id: 'bin-keep',
            x: -3.7,
            z: 0.2,
            radius: 2.0,
            label: 'Baki Alat Aktif (Pertahankan)',
            actionLabel: 'PERTAHANKAN',
            active: true,
            color: 0x10b981,
          },
          {
            id: 'bin-discard',
            x: 3.7,
            z: 0.2,
            radius: 2.0,
            label: 'Tong Limbah (Singkirkan)',
            actionLabel: 'SINGKIRKAN',
            active: true,
            color: 0xef4444,
          }
        );
      }
    } else if (phase === 'rapi') {
      zones.push({
        id: 'zone-shadow-board',
        x: -1.0,
        z: -3.5,
        radius: 2.2,
        label: 'Papan Shadow Board 5R',
        actionLabel: 'TATA ALAT',
        active: true,
        color: 0x0284c7,
      });
    } else if (phase === 'resik') {
      for (const spot of RESIK_SPOTS) {
        if (cleanedIds.includes(spot.id)) continue;
        const c = DIRT_COORDS[spot.id];
        zones.push({
          id: spot.id,
          x: c.x,
          z: c.z < 0 ? 0.5 : c.z,
          radius: 1.9,
          label: spot.label,
          actionLabel: 'TAHAN [B] BERSIH',
          active: true,
          color: 0x38bdf8,
        });
      }
    } else if (phase === 'audit') {
      zones.push({
        id: 'zone-audit-board',
        x: 3.8,
        z: -3.5,
        radius: 2.1,
        label: 'Papan Standar 5R (Rawat & Rajin)',
        actionLabel: 'AUDIT 5R',
        active: true,
        color: 0x10b981,
      });
    }

    engine.setInteractables(zones);
  }, [arena.engineRef, carriedItemId, cleanedIds, phase, placedSlots, replayKey, sortedIds]);

  const handlePrimaryAction = useCallback(() => {
    const z = arena.nearestZone;
    if (!z || rapiModalOpen || auditModalOpen || session.shieldDepleted) return;
    sound.play('click');

    if (phase === 'ringkas') {
      if (!carriedItemId) {
        const picked = RINGKAS_ITEMS.find((i) => i.id === z.id);
        if (picked) {
          setCarriedItemId(picked.id);
          sound.play('switchToggle');
          session.setFeedback({
            kind: 'info',
            title: `Membawa: ${picked.name}`,
            detail:
              'Bawa ke Baki Alat Aktif (kiri hijau) jika dipakai kerja, atau ke Tong Limbah (kanan merah) jika rusak/sampah!',
          });
        }
      } else {
        const item = RINGKAS_ITEMS.find((i) => i.id === carriedItemId);
        if (!item) return;
        const chosenBin = z.id === 'bin-keep' ? 'keep' : 'discard';
        if (item.expectedBin === chosenBin) {
          const nextSorted = [...sortedIds, item.id];
          setSortedIds(nextSorted);
          setCarriedItemId(null);
          session.recordCorrect(`Ringkas Tepat: ${item.name}`, item.feedback);
          if (nextSorted.length === RINGKAS_ITEMS.length) {
            setPhase('rapi');
            session.setFeedback({
              kind: 'success',
              title: 'Pilar 1 Ringkas Selesai!',
              detail: 'Jalan ke Papan Shadow Board di dinding belakang untuk menata 4 alat (Pilar Rapi)!',
            });
          }
        } else {
          session.recordMistake(
            'Pemilahan Ringkas Keliru (-1 Perisai)',
            chosenBin === 'keep'
              ? `"${item.name}" tidak layak di meja kerja — antar ke Tong Limbah kanan!`
              : `"${item.name}" adalah alat aktif berfungsi baik — antar ke Baki Alat Aktif kiri!`
          );
        }
      }
    } else if (z.id === 'zone-shadow-board') {
      setRapiModalOpen(true);
    } else if (phase === 'resik') {
      session.setFeedback({
        kind: 'info',
        title: 'Gunakan Blower 3D!',
        detail: 'Tekan dan TAHAN tombol biru [B] BERSIHKAN (atau F) di dekat titik kotoran hingga 100% bersih!',
      });
    } else if (z.id === 'zone-audit-board') {
      setAuditModalOpen(true);
    }
  }, [arena.nearestZone, auditModalOpen, carriedItemId, phase, rapiModalOpen, session, sortedIds]);

  // Shadow board assignment inside modal
  const [selectedToolId, setSelectedToolId] = useState<string | null>(null);
  const handleAssignSlot = (slotId: string) => {
    if (!selectedToolId || placedSlots[slotId]) return;
    const tool = SHADOW_BOARD_TOOLS.find((t) => t.id === selectedToolId);
    if (!tool) return;
    if (tool.slotId === slotId) {
      const nextPlaced = { ...placedSlots, [slotId]: tool.id };
      setPlacedSlots(nextPlaced);
      setSelectedToolId(null);
      session.recordCorrect(`Rapi! ${tool.name} di ${tool.slotLabel}`, 'Alat terpasang di slot berlabel.');
      if (Object.keys(nextPlaced).length === SHADOW_BOARD_TOOLS.length) {
        setRapiModalOpen(false);
        setPhase('resik');
        session.setFeedback({
          kind: 'success',
          title: 'Shadow Board Rapi 100%! Blower 3D Aktif!',
          detail: 'Dekati 4 titik debu/sisa kabel di meja kerja lalu TAHAN tombol [B] BERSIHKAN!',
        });
      }
    } else {
      session.recordMistake(
        'Slot Shadow Board Tidak Cocok (-1 Perisai)',
        `"${tool.name}" harus diletakkan pada slot berlabel "${tool.slotLabel}".`
      );
    }
  };

  const handleAuditPick = (opt: { correct: boolean; feedback: string }) => {
    if (opt.correct) {
      const nextC = session.correctCount + 1;
      const nextA = session.attemptCount + 1;
      session.recordCorrect(`${AUDIT_5R_QUESTIONS[auditIdx].pillar} Tepat!`, opt.feedback);
      if (auditIdx + 1 < AUDIT_5R_QUESTIONS.length) {
        setAuditIdx((i) => i + 1);
      } else {
        setAuditModalOpen(false);
        if (handlesRef.current) {
          const lm = handlesRef.current.auditBoardLed.material as THREE.MeshStandardMaterial;
          lm.color.setHex(0x10b981);
          lm.emissive.setHex(0x10b981);
        }
        setTimeout(() => session.completeMission(nextC, nextA), 450);
      }
    } else {
      session.recordMistake('Belum Sesuai Budaya 5R (-1 Perisai)', opt.feedback);
    }
  };

  const handleReplay = () => {
    session.resetSession();
    setPhase('ringkas');
    setCarriedItemId(null);
    setSortedIds([]);
    setPlacedSlots({});
    setRapiModalOpen(false);
    setSelectedToolId(null);
    setCleanedIds([]);
    setCleanProgress(0);
    setAuditModalOpen(false);
    setAuditIdx(0);
    setReplayKey((k) => k + 1);
  };

  const objectiveMeta = useMemo(() => {
    if (phase === 'ringkas') {
      return {
        title: carriedItemId
          ? 'Antar barang ini ke Baki Aktif (kiri) atau Tong Limbah (kanan)!'
          : 'Pilar Ringkas: Ambil 6 benda & pilah ke wadah yang tepat!',
        progress: `Ringkas ${sortedIds.length}/6`,
      };
    }
    if (phase === 'rapi') {
      return {
        title: 'Pilar Rapi: Jalan ke Papan Shadow Board & tata 4 alat!',
        progress: `Rapi ${Object.keys(placedSlots).length}/4`,
      };
    }
    if (phase === 'resik') {
      return {
        title: 'Pilar Resik: Dekati 4 titik debu & TAHAN [B] BERSIHKAN!',
        progress: `Resik ${cleanedIds.length}/4`,
      };
    }
    return {
      title: 'Pilar Rawat & Rajin: Jalan ke Papan Standar 5R untuk Audit!',
      progress: `Audit ${auditIdx + 1}/3`,
    };
  }, [auditIdx, carriedItemId, cleanedIds.length, phase, placedSlots, sortedIds.length]);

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
          'Ringkas (Seiri): memisahkan langsung barang produktif ke Baki Aktif dan limbah/rusak ke Tong Limbah 3D.',
          'Rapi (Seiton) & Resik (Seiso): menata alat ke Shadow Board 3D berlabel & membersihkan debu/kupasan kabel dengan blower.',
          'Rawat (Seiketsu) & Rajin (Shitsuke): membakukan standar visual shift & disiplin mandiri 5R.',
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
      heldItemLabel={
        carriedItemId
          ? RINGKAS_ITEMS.find((i) => i.id === carriedItemId)?.name ?? 'Barang'
          : phase === 'resik'
          ? 'Blower & Kuas ESD 3D'
          : null
      }
      shields={session.shields}
      elapsedSec={session.elapsedSec}
      feedback={session.feedback}
      shieldDepleted={session.shieldDepleted}
      nearestZone={arena.nearestZone}
      secondaryButtonLabel={phase === 'resik' ? 'BERSIHKAN' : null}
      secondaryProgressPct={phase === 'resik' && cleanProgress > 0 ? cleanProgress : null}
      modalOpen={rapiModalOpen || auditModalOpen}
      cameraMode={arena.cameraMode}
      ecoMode={arena.ecoMode}
      onCycleCamera={arena.handleCycleCamera}
      onToggleEco={arena.handleToggleEco}
      onInputChange={arena.handleInputChange}
      onPrimaryAction={handlePrimaryAction}
      onSecondaryHoldChange={(held) => {
        cleanHeldRef.current = held;
      }}
      onRetryStage={() => {
        session.recoverStageShields();
        setRapiModalOpen(false);
        setAuditModalOpen(false);
      }}
      onBackToMap={onBackToMap}
      onOpenSop={onOpenSop}
    >
      {/* Shadow Board Rapi Modal */}
      {rapiModalOpen && (
        <div className="space-y-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sky-800 font-extrabold text-sm">
              <Wrench className="w-5 h-5" />
              <span>Tata 4 Alat ke Slot Papan Shadow Board 5R</span>
            </div>
            <button
              type="button"
              onClick={() => setRapiModalOpen(false)}
              className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center cursor-pointer"
              aria-label="Tutup"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs text-slate-600">
            Ketuk 1 alat di sebelah kiri, lalu ketuk slot berlabel yang cocok di sebelah kanan.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-2">
              {SHADOW_BOARD_TOOLS.map((t) => {
                const placed = Object.values(placedSlots).includes(t.id);
                const selected = selectedToolId === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    disabled={placed}
                    onClick={() => {
                      sound.play('click');
                      setSelectedToolId(t.id);
                    }}
                    className={`w-full text-left rounded-xl border p-3 text-xs font-extrabold cursor-pointer disabled:opacity-40 ${
                      selected
                        ? 'border-sky-600 bg-sky-50 ring-2 ring-sky-200'
                        : 'border-slate-200 bg-slate-50'
                    }`}
                  >
                    {t.name} {placed ? '✓' : ''}
                  </button>
                );
              })}
            </div>
            <div className="space-y-2">
              {SHADOW_BOARD_TOOLS.map((slot) => {
                const done = Boolean(placedSlots[slot.slotId]);
                return (
                  <button
                    key={slot.slotId}
                    type="button"
                    disabled={done}
                    onClick={() => handleAssignSlot(slot.slotId)}
                    className={`w-full text-left rounded-xl border-2 p-3 text-xs font-extrabold cursor-pointer disabled:cursor-default ${
                      done
                        ? 'border-emerald-400 bg-emerald-50 text-emerald-900'
                        : selectedToolId
                        ? 'border-amber-400 border-dashed bg-amber-50 text-amber-950'
                        : 'border-slate-300 border-dashed bg-slate-50 text-slate-500'
                    }`}
                  >
                    {slot.slotLabel} · {done ? 'Terpasang ✓' : 'Ketuk Taruh'}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Rawat & Rajin Audit Modal */}
      {auditModalOpen && (
        <div className="space-y-3.5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 text-emerald-900 px-3 py-1 text-xs font-extrabold">
              <ClipboardList className="w-4 h-4" />
              {AUDIT_5R_QUESTIONS[auditIdx].pillar} ({auditIdx + 1}/3)
            </span>
            <button
              type="button"
              onClick={() => setAuditModalOpen(false)}
              className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center cursor-pointer"
              aria-label="Tutup"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-sm font-bold text-slate-900 leading-relaxed">
            {AUDIT_5R_QUESTIONS[auditIdx].scenario}
          </p>
          <div className="space-y-2">
            {AUDIT_5R_QUESTIONS[auditIdx].options.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleAuditPick(opt)}
                className="w-full text-left rounded-xl border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50 p-3.5 min-h-[48px] text-xs sm:text-sm font-semibold text-slate-800 flex items-start gap-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{opt.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </GameViewport3D>
  );
};
