import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  HardHat,
  Lock,
  RadioTower,
  X,
} from 'lucide-react';
import {
  HEIGHT_SAFETY_GATES,
  ISO_SIGN_CARDS,
  LOTO_STEPS,
  PPE_ITEMS,
  PPE_SCENARIOS,
  SIGN_ZONES,
  type IsoSignType,
} from '../../data/mission2Data';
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
  buildRealisticMcbPanel,
  buildRealisticTower12m,
  buildStationPlaque,
  buildWorkbench,
} from '../../game3d/props';
import { createHazardStripeTexture, createIsoSignTexture } from '../../game3d/textures';
import { sound } from '../../utils/sound';
import { GameViewport3D } from '../game3d/GameViewport3D';
import { MissionSummaryCard } from '../layout/MissionSummaryCard';
import { IsoSignSvg } from '../svg/IsoSigns';

interface Mission2Props {
  meta: MissionMeta;
  onComplete: (payload: MissionCompletionPayload) => void;
  onNextMission: () => void;
  onBackToMap: () => void;
  onGoReport: () => void;
  onOpenSop: () => void;
}

const ZONE_COORDS: Record<string, { x: number; z: number; wallRotY: number }> = {
  'z-panel': { x: -5.4, z: -3.2, wallRotY: 0 },
  'z-tower': { x: 4.0, z: -2.2, wallRotY: 0 },
  'z-battery': { x: -5.6, z: 1.6, wallRotY: Math.PI / 2 },
  'z-exit': { x: 0.4, z: -3.4, wallRotY: 0 },
  'z-apar': { x: -1.6, z: 3.2, wallRotY: Math.PI },
};

const INITIAL_LOTO = [LOTO_STEPS[2], LOTO_STEPS[0], LOTO_STEPS[3], LOTO_STEPS[1]];
const GATE_ALTITUDES = [0.2, 3.0, 6.2, 11.2];

type ModalState =
  | null
  | { type: 'pick-sign' }
  | { type: 'ppe' }
  | { type: 'loto' }
  | { type: 'height-gate'; gateIdx: number };

interface Mission2Handles {
  signBoards: Record<string, THREE.Mesh>;
  barricade: THREE.Group;
  lotoPadlock: THREE.Mesh;
  antennaBeacon: THREE.Mesh;
}

export const Mission2Pencegahan: React.FC<Mission2Props> = ({
  meta,
  onComplete,
  onNextMission,
  onBackToMap,
  onGoReport,
  onOpenSop,
}) => {
  const session = useMissionSession(meta, onComplete);
  const [replayKey, setReplayKey] = useState(0);
  const [phase, setPhase] = useState<'signs' | 'ppe' | 'loto' | 'climb'>('signs');
  const [carriedSign, setCarriedSign] = useState<IsoSignType | null>(null);
  const [placedZones, setPlacedZones] = useState<Record<string, IsoSignType>>({});
  const [ppeIdx, setPpeIdx] = useState(0);
  const [equippedIds, setEquippedIds] = useState<string[]>([]);
  const [lotoOrder, setLotoOrder] = useState(INITIAL_LOTO);
  const [climbing, setClimbing] = useState(false);
  const [altitudeM, setAltitudeM] = useState(0);
  const [passedGates, setPassedGates] = useState<number[]>([]);
  const [modal, setModal] = useState<ModalState>(null);

  const handlesRef = useRef<Mission2Handles | null>(null);
  const gatePromptedRef = useRef<number | null>(null);

  const setupWorld = useCallback((engine: ArenaEngine) => {
    const g = engine.worldGroup;
    const colliders: AabbCollider[] = [];

    engine.scene.background = new THREE.Color(0xbae6fd);
    engine.scene.fog = new THREE.Fog(0xbae6fd, 26, 62);
    engine.setBounds({ minX: -7.2, maxX: 7.2, minZ: -4.8, maxZ: 4.8 });
    engine.setPlayerPosition(-0.8, 0, 2.2, Math.PI);

    buildLabRoom(g, 15.6, 11.0, {
      floorBase: '#E2E8F0',
      floorLine: '#CBD5E1',
      outdoorSky: true,
    });

    // Logistics Table for ISO 7010 signs
    buildWorkbench(g, colliders, 'sign-table', -2.6, 0.2, 2.2, 1.0, 0.86);
    buildStationPlaque(g, -2.6, 2.0, 0.2, 'MEJA RAMBU ISO', 'Ambil Rambu 3D', '#0284C7', 1.7);

    // PPE Locker Station
    const locker = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 2.2, 0.8),
      new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.4, metalness: 0.3 })
    );
    locker.position.set(-2.6, computeGroundedY(0, 2.2), -3.8);
    locker.castShadow = true;
    g.add(locker);
    colliders.push({ id: 'locker', minX: -3.4, maxX: -1.8, minZ: -4.3, maxZ: -3.3 });
    buildStationPlaque(g, -2.6, 2.65, -3.8, 'LOKER APD', 'Helm · Harness · ESD', '#F59E0B', 1.6);

    // Realistic Industrial High Voltage Panel Cabinet (LOTO target)
    buildRealisticMcbPanel(g, -5.4, 1.15, -3.85);
    addContactShadow(g, -5.4, -3.85, 1.35, 0.9, 0.5);
    colliders.push({ id: 'hv', minX: -6.1, maxX: -4.7, minZ: -4.4, maxZ: -3.4 });
    buildStationPlaque(g, -5.4, 2.55, -3.9, 'PANEL 380V / LOTO', 'Kunci Sumber Energi', '#EF4444', 1.75);

    const lotoPadlock = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.34, 0.14),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0x7f1d1d, emissiveIntensity: 0.4, metalness: 0.35 })
    );
    lotoPadlock.position.set(-5.4, 1.25, -3.6);
    lotoPadlock.visible = false;
    g.add(lotoPadlock);

    // 5 Zone sign mounting posts & blank sign frames
    const signBoards: Record<string, THREE.Mesh> = {};
    for (const z of SIGN_ZONES) {
      const c = ZONE_COORDS[z.id];
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.065, 1.9, 12),
        new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.72, roughness: 0.3 })
      );
      post.position.set(c.x, computeGroundedY(0, 1.9), c.z - 0.55);
      post.castShadow = true;
      g.add(post);

      const board = new THREE.Mesh(
        new THREE.BoxGeometry(0.76, 0.76, 0.06),
        new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.42, metalness: 0.2 })
      );
      board.position.set(c.x, 1.65, c.z - 0.52);
      board.castShadow = true;
      g.add(board);
      signBoards[z.id] = board;
    }

    // Ultra-Realistic 12-Meter Truss Telecom Tower with Safety Cage, Coax & Sector Antennas!
    const towerX = 4.6;
    const towerZ = -2.2;
    const { antennaBeacon } = buildRealisticTower12m(g, colliders, towerX, towerZ);
    buildStationPlaque(g, towerX, 2.6, towerZ + 1.15, 'MENARA ANTENA 12M', 'Kerja Ketinggian', '#F59E0B', 2.0);

    // Hazard Barricade around tower (appears once Gate 2 passes)
    const barricade = new THREE.Group();
    const barTex = createHazardStripeTexture(3);
    const barMat = new THREE.MeshStandardMaterial({ map: barTex, roughness: 0.5 });
    const bFront = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.24, 0.08), barMat);
    bFront.position.set(towerX, 0.85, towerZ + 1.65);
    const bSide = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.24, 3.2), barMat);
    bSide.position.set(towerX - 1.6, 0.85, towerZ);
    barricade.add(bFront, bSide);
    barricade.visible = false;
    g.add(barricade);

    engine.setColliders(colliders);
    handlesRef.current = { signBoards, barricade, lotoPadlock, antennaBeacon };
  }, []);

  // Monitor climbing altitude to trigger the 4 Safety Gates naturally as you climb!
  const handlePositionTick = useCallback(
    (_x: number, y: number, _z: number) => {
      if (!climbing) return;
      setAltitudeM(y);

      const nextGateIdx = passedGates.length;
      if (
        nextGateIdx < HEIGHT_SAFETY_GATES.length &&
        y >= GATE_ALTITUDES[nextGateIdx] &&
        gatePromptedRef.current !== nextGateIdx &&
        modal === null
      ) {
        gatePromptedRef.current = nextGateIdx;
        sound.play('switchToggle');
        setModal({ type: 'height-gate', gateIdx: nextGateIdx });
      }
    },
    [climbing, modal, passedGates.length]
  );

  const arena = useArena3D(setupWorld, handlePositionTick, replayKey);

  // Sync 3D props, held items, PPE & interactables
  useEffect(() => {
    const engine = arena.engineRef.current;
    const h = handlesRef.current;
    if (!engine || !h) return;

    engine.setHeldItem(
      carriedSign ? `sign:${carriedSign}` : phase === 'loto' ? 'loto' : 'none'
    );
    h.barricade.visible = passedGates.includes(1);
    h.lotoPadlock.visible = phase === 'climb';

    // Update mounted ISO sign textures
    for (const [zoneId, signType] of Object.entries(placedZones)) {
      const board = h.signBoards[zoneId];
      if (board) {
        const tex = createIsoSignTexture(signType);
        const mat = board.material as THREE.MeshStandardMaterial;
        mat.map = tex;
        mat.color.setHex(0xffffff);
        mat.needsUpdate = true;
      }
    }

    const zones: InteractableZone[] = [];
    if (phase === 'signs') {
      if (!carriedSign) {
        zones.push({
          id: 'zone-sign-table',
          x: -2.6,
          z: 1.35,
          radius: 1.9,
          label: 'Meja Rambu ISO 7010',
          actionLabel: 'AMBIL RAMBU',
          active: true,
          color: 0x0284c7,
        });
      } else {
        for (const sz of SIGN_ZONES) {
          if (placedZones[sz.id]) continue;
          const c = ZONE_COORDS[sz.id];
          zones.push({
            id: sz.id,
            x: c.x,
            z: c.z + 0.3,
            radius: 2.0,
            label: sz.zoneName.split('·')[1]?.trim() ?? sz.zoneName,
            actionLabel: 'PASANG RAMBU',
            active: true,
            color: 0xf59e0b,
          });
        }
      }
    } else if (phase === 'ppe') {
      zones.push({
        id: 'zone-locker',
        x: -2.6,
        z: -2.6,
        radius: 2.0,
        label: 'Loker APD Teknisi',
        actionLabel: 'PAKAI APD',
        active: true,
        color: 0x0284c7,
      });
    } else if (phase === 'loto') {
      zones.push({
        id: 'zone-loto',
        x: -5.4,
        z: -2.6,
        radius: 2.0,
        label: 'Panel 380V (LOTO)',
        actionLabel: 'KUNCI LOTO',
        active: true,
        color: 0xef4444,
      });
    } else if (phase === 'climb' && !climbing) {
      zones.push({
        id: 'zone-tower-start',
        x: 4.6,
        z: -0.9,
        radius: 2.2,
        label: 'Tangga Menara 12m',
        actionLabel: 'PANJAT MENARA',
        active: true,
        color: 0xf59e0b,
      });
    }

    engine.setInteractables(zones);
  }, [arena.engineRef, carriedSign, climbing, passedGates, phase, placedZones, replayKey]);

  const handlePrimaryAction = useCallback(() => {
    const z = arena.nearestZone;
    if (!z || modal || session.shieldDepleted) return;
    sound.play('click');

    if (z.id === 'zone-sign-table') {
      setModal({ type: 'pick-sign' });
    } else if (phase === 'signs' && carriedSign) {
      const sz = SIGN_ZONES.find((item) => item.id === z.id);
      if (!sz) return;
      if (sz.expectedSign === carriedSign) {
        const nextPlaced = { ...placedZones, [sz.id]: carriedSign };
        setPlacedZones(nextPlaced);
        setCarriedSign(null);
        session.recordCorrect(`Rambu 3D Terpasang: ${sz.zoneName}`, sz.explanation);

        if (Object.keys(nextPlaced).length === SIGN_ZONES.length) {
          setPhase('ppe');
          session.setFeedback({
            kind: 'success',
            title: 'Semua 5 Rambu ISO 7010 Terpasang!',
            detail: 'Sekarang jalan ke Loker APD untuk mengenakan perlengkapan pelindung diri 3D!',
          });
        }
      } else {
        session.recordMistake(
          'Zona Rambu ISO 7010 Tidak Cocok (-1 Perisai)',
          'Cocokkan warna rambu: Kuning = Peringatan 380V, Biru = Wajib APD Menara, Merah silang = Larangan api baterai, Hijau = Evakuasi, Merah persegi = APAR.'
        );
      }
    } else if (z.id === 'zone-locker') {
      setModal({ type: 'ppe' });
    } else if (z.id === 'zone-loto') {
      setModal({ type: 'loto' });
    } else if (z.id === 'zone-tower-start') {
      setClimbing(true);
      arena.engineRef.current?.setClimbingMode(true, 4.6, -1.25, 11.4);
      sound.play('switchToggle');
      gatePromptedRef.current = 0;
      setModal({ type: 'height-gate', gateIdx: 0 });
    }
  }, [arena.engineRef, arena.nearestZone, carriedSign, modal, phase, placedZones, session]);

  const currentPpeScenario = PPE_SCENARIOS[ppeIdx];

  const togglePpe = (id: string) => {
    sound.play('click');
    const next = equippedIds.includes(id)
      ? equippedIds.filter((i) => i !== id)
      : [...equippedIds, id];
    setEquippedIds(next);
    // Live visual preview right on the 3D technician avatar!
    arena.engineRef.current?.setPpe({
      helmet: next.includes('helmet-chinstrap'),
      glasses: next.includes('safety-glasses'),
      harness: next.includes('full-body-harness'),
      esd: next.includes('esd-strap'),
      gloves: next.includes('work-gloves'),
      safetyBoots: next.includes('safety-shoes'),
    });
  };

  const validatePpe = () => {
    const req = currentPpeScenario.requiredIds;
    const missing = req.filter((id) => !equippedIds.includes(id));
    const extras = equippedIds.filter((id) => !req.includes(id));

    if (missing.length === 0 && extras.length === 0) {
      if (ppeIdx === 0) {
        session.recordCorrect(
          'APD Ruang Server Tepat!',
          'Sekarang lengkapi 5 APD wajib untuk memanjat Menara Antena 12 Meter!'
        );
        setPpeIdx(1);
        setEquippedIds([]);
      } else {
        setModal(null);
        setPhase('loto');
        session.recordCorrect(
          'APD Kerja Ketinggian Terpasang di Karakter 3D!',
          'Jalan ke Panel 380V di kiri belakang untuk memasang gembok Lockout-Tagout (LOTO)!'
        );
      }
    } else {
      session.recordMistake(
        'Kelengkapan APD Belum Tepat (-1 Perisai)',
        extras.includes('open-sandals')
          ? 'Sandal terbuka dilarang keras di area kerja TJKT!'
          : `Butuh tepat ${req.length} APD sesuai tugas. Kekurangan: ${missing.length}, item tidak relevan: ${extras.length}.`
      );
    }
  };

  const moveLoto = (idx: number, dir: -1 | 1) => {
    const t = idx + dir;
    if (t < 0 || t >= lotoOrder.length) return;
    sound.play('click');
    const copy = [...lotoOrder];
    [copy[idx], copy[t]] = [copy[t], copy[idx]];
    setLotoOrder(copy);
  };

  const validateLoto = () => {
    const ok = lotoOrder.every((step, idx) => step.order === idx + 1);
    if (ok) {
      setModal(null);
      setPhase('climb');
      session.recordCorrect(
        'Gembok LOTO Terpasang di Panel 3D!',
        'Sekarang berjalanlah menuju Menara Antena 12 Meter di kanan arena untuk memulai pemanjatan!'
      );
    } else {
      session.recordMistake(
        'Urutan LOTO Belum Benar (-1 Perisai)',
        'Shutdown normal → Putus MCB → Pasang Gembok & Label → Verifikasi nol tegangan (Test Before Touch).'
      );
    }
  };

  const handleGateAnswer = (gateIdx: number, opt: { correct: boolean; feedback: string }) => {
    if (opt.correct) {
      const nextPassed = [...passedGates, gateIdx];
      setPassedGates(nextPassed);
      setModal(null);
      const nextC = session.correctCount + 1;
      const nextA = session.attemptCount + 1;
      session.recordCorrect(
        `Pos ${gateIdx + 1}/4 Lulus!`,
        gateIdx < 3
          ? `${opt.feedback} Tahan tombol [↑] untuk terus memanjat ke ketinggian berikutnya!`
          : opt.feedback
      );

      if (gateIdx === HEIGHT_SAFETY_GATES.length - 1) {
        if (handlesRef.current) {
          const bm = handlesRef.current.antennaBeacon.material as THREE.MeshStandardMaterial;
          bm.color.setHex(0x10b981);
          bm.emissive.setHex(0x10b981);
        }
        setTimeout(() => session.completeMission(nextC, nextA), 500);
      }
    } else {
      session.recordMistake('Pelanggaran K3 Ketinggian! (-1 Perisai)', opt.feedback);
    }
  };

  const handleReplay = () => {
    session.resetSession();
    setPhase('signs');
    setCarriedSign(null);
    setPlacedZones({});
    setPpeIdx(0);
    setEquippedIds([]);
    setLotoOrder(INITIAL_LOTO);
    setClimbing(false);
    setAltitudeM(0);
    setPassedGates([]);
    gatePromptedRef.current = null;
    setModal(null);
    setReplayKey((k) => k + 1);
  };

  const objectiveMeta = useMemo(() => {
    if (phase === 'signs') {
      return {
        title: carriedSign
          ? 'Bawa rambu ISO 7010 ini ke tiang zona yang cocok & tekan [A]!'
          : 'Jalan ke Meja Rambu ISO & ambil rambu untuk dipasang!',
        progress: `Rambu ${Object.keys(placedZones).length}/5`,
      };
    }
    if (phase === 'ppe') {
      return {
        title: 'Jalan ke Loker APD & kenakan perlengkapan pelindung 3D!',
        progress: `APD ${ppeIdx + 1}/2`,
      };
    }
    if (phase === 'loto') {
      return {
        title: 'Jalan ke Panel 380V & pasang gembok LOTO!',
        progress: 'SOP LOTO',
      };
    }
    return {
      title: climbing
        ? 'Tahan [↑] untuk memanjat Menara 12m & selesaikan 4 Pos K3!'
        : 'Jalan ke dasar Menara Antena 12m & tekan [A] PANJAT!',
      progress: `Pos Menara ${passedGates.length}/4`,
    };
  }, [carriedSign, climbing, passedGates.length, phase, placedZones, ppeIdx]);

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
          'Memasang langsung 5 Rambu Keselamatan ISO 7010 di fasilitas 3D (Kuning Peringatan, Biru Kewajiban, Merah Larangan/APAR, Hijau Evakuasi).',
          'Mengenakan APD sesuai risiko (ESD indoor vs Helm tali dagu + Full-Body Harness menara) serta mengunci panel lewat SOP LOTO.',
          'Memanjat Menara Antena 12m dengan kontrol cuaca/izin kerja, barikade & tool lanyard, 3 titik tumpu + 100% tie-off, dan anchor point rangka utama.',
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
        carriedSign
          ? ISO_SIGN_CARDS.find((c) => c.type === carriedSign)?.label ?? 'Rambu ISO'
          : phase === 'loto'
          ? 'Gembok & Label LOTO'
          : null
      }
      shields={session.shields}
      elapsedSec={session.elapsedSec}
      feedback={session.feedback}
      shieldDepleted={session.shieldDepleted}
      nearestZone={arena.nearestZone}
      climbingMode={climbing}
      climbAltitudeM={altitudeM}
      secondaryButtonLabel={
        climbing && passedGates.length < 4 ? 'KAIT HARNESS' : null
      }
      modalOpen={modal !== null}
      cameraMode={arena.cameraMode}
      ecoMode={arena.ecoMode}
      onCycleCamera={arena.handleCycleCamera}
      onToggleEco={arena.handleToggleEco}
      onInputChange={arena.handleInputChange}
      onPrimaryAction={handlePrimaryAction}
      onSecondaryHoldChange={(held) => {
        if (held && climbing && modal === null && passedGates.length < 4) {
          const nextIdx = passedGates.length;
          if (altitudeM >= GATE_ALTITUDES[nextIdx] - 0.5) {
            setModal({ type: 'height-gate', gateIdx: nextIdx });
          } else {
            session.setFeedback({
              kind: 'info',
              title: 'Terus Panjat ke Atas!',
              detail: `Tahan [↑] hingga ketinggian ${GATE_ALTITUDES[nextIdx]}m untuk membuka Pos Keselamatan berikutnya.`,
            });
          }
        }
      }}
      onRetryStage={() => {
        session.recoverStageShields();
        if (modal?.type === 'height-gate') {
          gatePromptedRef.current = null;
        }
        setModal(null);
      }}
      onBackToMap={onBackToMap}
      onOpenSop={onOpenSop}
    >
      {/* Pick ISO Sign from 3D Table */}
      {modal?.type === 'pick-sign' && (
        <div className="space-y-3.5">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-extrabold text-slate-900">
              Pilih Rambu ISO 7010 untuk Dibawa &amp; Dipasang
            </h3>
            <button
              type="button"
              onClick={() => setModal(null)}
              className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center cursor-pointer"
              aria-label="Tutup"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {ISO_SIGN_CARDS.map((card) => {
              const placed = Object.values(placedZones).includes(card.type);
              return (
                <button
                  key={card.type}
                  type="button"
                  disabled={placed}
                  onClick={() => {
                    sound.play('switchToggle');
                    setCarriedSign(card.type);
                    setModal(null);
                    session.setFeedback({
                      kind: 'info',
                      title: `Membawa: ${card.label}`,
                      detail: 'Jalan ke tiang zona yang sesuai lalu tekan [A] PASANG RAMBU!',
                    });
                  }}
                  className="flex items-center gap-3 rounded-xl border border-slate-200 hover:border-sky-500 hover:bg-sky-50 p-3 text-left cursor-pointer disabled:opacity-40"
                >
                  <IsoSignSvg type={card.type} className="w-12 h-12 shrink-0" />
                  <div>
                    <div className="text-xs sm:text-sm font-extrabold text-slate-900">
                      {card.label}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {placed ? 'Terpasang ✓' : card.category}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* PPE Locker Modal */}
      {modal?.type === 'ppe' && (
        <div className="space-y-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sky-800 font-extrabold text-sm">
              <HardHat className="w-5 h-5" />
              <span>{currentPpeScenario.title}</span>
            </div>
            <button
              type="button"
              onClick={() => setModal(null)}
              className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center cursor-pointer"
              aria-label="Tutup"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs text-slate-600">{currentPpeScenario.brief}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {PPE_ITEMS.map((item) => {
              const active = equippedIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => togglePpe(item.id)}
                  className={`text-left rounded-xl border p-3 cursor-pointer ${
                    active
                      ? 'border-sky-600 bg-sky-50 ring-2 ring-sky-200'
                      : 'border-slate-200 bg-slate-50 hover:border-sky-400'
                  }`}
                >
                  <div className="flex justify-between gap-2 text-xs font-extrabold text-slate-900">
                    <span>{item.name}</span>
                    <span className={active ? 'text-sky-700' : 'text-slate-400'}>
                      {active ? 'Dipakai ✓' : item.badge}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-600 mt-0.5">{item.functionDesc}</div>
                </button>
              );
            })}
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={validatePpe}
              className="rounded-xl bg-sky-600 hover:bg-sky-700 text-white px-5 min-h-[44px] text-sm font-extrabold cursor-pointer"
            >
              Konfirmasi APD ({equippedIds.length} dipilih)
            </button>
          </div>
        </div>
      )}

      {/* LOTO Sequence Modal */}
      {modal?.type === 'loto' && (
        <div className="space-y-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-rose-700 font-extrabold text-sm">
              <Lock className="w-5 h-5" />
              <span>Urutkan Prosedur Kerja Aman Lockout-Tagout (LOTO)</span>
            </div>
            <button
              type="button"
              onClick={() => setModal(null)}
              className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center cursor-pointer"
              aria-label="Tutup"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-2">
            {lotoOrder.map((step, idx) => (
              <div
                key={step.id}
                className="rounded-xl border border-slate-200 bg-slate-50 p-3 flex items-center justify-between gap-2"
              >
                <div className="flex items-start gap-2.5">
                  <span className="w-7 h-7 rounded-lg bg-slate-900 text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <span className="text-xs font-semibold text-slate-800">{step.label}</span>
                </div>
                <div className="flex gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveLoto(idx, -1)}
                    className="w-9 h-9 rounded-lg border border-slate-300 bg-white disabled:opacity-35 flex items-center justify-center cursor-pointer"
                    aria-label="Naik"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === lotoOrder.length - 1}
                    onClick={() => moveLoto(idx, 1)}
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
              onClick={validateLoto}
              className="rounded-xl bg-rose-600 hover:bg-rose-700 text-white px-5 min-h-[44px] text-sm font-extrabold cursor-pointer"
            >
              Pasang Gembok LOTO 3D
            </button>
          </div>
        </div>
      )}

      {/* Height Safety Gate Modal during 3D Tower Climb */}
      {modal?.type === 'height-gate' && (
        <div className="space-y-3.5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 text-amber-900 px-3 py-1 text-xs font-extrabold">
              <RadioTower className="w-4 h-4" />
              {HEIGHT_SAFETY_GATES[modal.gateIdx].altitudeLabel}
            </span>
            <span className="text-xs font-bold text-slate-500">
              Pos {modal.gateIdx + 1}/{HEIGHT_SAFETY_GATES.length}
            </span>
          </div>
          <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
            {HEIGHT_SAFETY_GATES[modal.gateIdx].title}
          </h3>
          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
            {HEIGHT_SAFETY_GATES[modal.gateIdx].scenario}
          </p>
          <div className="space-y-2">
            {HEIGHT_SAFETY_GATES[modal.gateIdx].options.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleGateAnswer(modal.gateIdx, opt)}
                className="w-full text-left rounded-xl border border-slate-200 hover:border-amber-500 hover:bg-amber-50 p-3.5 min-h-[48px] text-xs sm:text-sm font-semibold text-slate-800 flex items-start gap-2 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <span>{opt.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </GameViewport3D>
  );
};
