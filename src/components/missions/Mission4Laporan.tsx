import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  FileCheck2,
  FileText,
  NotebookPen,
  X,
} from 'lucide-react';
import {
  FIELD_LOG_NOTES,
  REPORT_BLANK_FIELDS,
  REPORT_STRUCTURE_BLOCKS,
} from '../../data/mission4Data';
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
  buildLabRoom,
  buildMonitorProp,
  buildServerRack,
  buildStationPlaque,
  buildWorkbench,
} from '../../game3d/props';
import { sound } from '../../utils/sound';
import { GameViewport3D } from '../game3d/GameViewport3D';
import { MissionSummaryCard } from '../layout/MissionSummaryCard';

interface Mission4Props {
  meta: MissionMeta;
  onComplete: (payload: MissionCompletionPayload) => void;
  onNextMission: () => void;
  onBackToMap: () => void;
  onGoReport: () => void;
  onOpenSop: () => void;
}

const EVIDENCE_STATIONS = [
  {
    id: 'ev-tester',
    x: -4.2,
    z: -1.4,
    label: 'Meja LAN Tester (Bukti Kabel)',
    logTitle: 'Bukti 1 Tercatat: Kabel Patch Port 4',
    logDetail: 'LAN Tester menunjukkan Pin 3 putus → diterminasi ulang standar T568B hingga Pin 1–8 menyala urut.',
  },
  {
    id: 'ev-pdu',
    x: 0.0,
    z: -2.4,
    label: 'Rak Distribusi PDU (Bukti K3)',
    logTitle: 'Bukti 2 Tercatat: Temuan K3 Listrik',
    logDetail: 'Stopkontak bertumpuk diganti PDU rak ber-MCB & teknisi memakai gelang ESD.',
  },
  {
    id: 'ev-ping',
    x: 4.2,
    z: -1.4,
    label: 'Monitor Log Ping (Bukti Uji)',
    logTitle: 'Bukti 3 Tercatat: Uji Ping 192.168.10.2',
    logDetail: 'Hasil uji ping menunjukkan 0% packet loss dengan latensi rata-rata 0,45 ms.',
  },
];

const INITIAL_SHUFFLED_BLOCKS = [
  REPORT_STRUCTURE_BLOCKS[3],
  REPORT_STRUCTURE_BLOCKS[0],
  REPORT_STRUCTURE_BLOCKS[4],
  REPORT_STRUCTURE_BLOCKS[2],
  REPORT_STRUCTURE_BLOCKS[1],
];

interface Mission4Handles {
  orbs: Record<string, THREE.Mesh>;
  updateReportScreen: (h: string, l: string[], ok: boolean) => void;
}

export const Mission4Laporan: React.FC<Mission4Props> = ({
  meta,
  onComplete,
  onNextMission,
  onBackToMap,
  onGoReport,
  onOpenSop,
}) => {
  const session = useMissionSession(meta, onComplete);
  const [replayKey, setReplayKey] = useState(0);
  const [collectedIds, setCollectedIds] = useState<string[]>([]);
  const [modalStep, setModalStep] = useState<'none' | 'structure' | 'blanks'>('none');
  const [blocks, setBlocks] = useState(INITIAL_SHUFFLED_BLOCKS);
  const [filledText, setFilledText] = useState<Record<string, string>>({});

  const handlesRef = useRef<Mission4Handles | null>(null);

  const setupWorld = useCallback((engine: ArenaEngine) => {
    const g = engine.worldGroup;
    const colliders: AabbCollider[] = [];

    engine.scene.background = new THREE.Color(0xe0e7ff);
    engine.scene.fog = new THREE.Fog(0xe0e7ff, 22, 46);
    engine.setBounds({ minX: -6.6, maxX: 6.6, minZ: -4.4, maxZ: 4.4 });
    engine.setPlayerPosition(0, 0, 2.8, Math.PI);
    engine.setPpe({ safetyBoots: true, esd: true });
    engine.setHeldItem('tablet');

    buildLabRoom(g, 14.0, 9.6, { floorBase: '#F8FAFC', floorLine: '#CBD5E1' });

    // Evidence Station 1: LAN Tester Table (Left)
    buildWorkbench(g, colliders, 'st-tester', -4.2, -2.5, 2.2, 1.0, 0.86);
    buildStationPlaque(g, -4.2, 2.15, -2.5, 'BUKTI 1: LAN TESTER', 'Pin 1-8 T568B', '#0284C7', 1.9);

    // Evidence Station 2: Rack & PDU K3 (Center back)
    buildServerRack(g, colliders, 'st-rack', 0, -3.5, 'BUKTI 2: RAK PDU K3', '#F59E0B');

    // Evidence Station 3: Ping Monitor Desk (Right)
    buildWorkbench(g, colliders, 'st-ping', 4.2, -2.5, 2.2, 1.0, 0.86);
    buildMonitorProp(g, 4.2, 0.86, -2.55, 'PING LOG 192.168.10.2', ['[OK] 0% packet loss', 'avg latency 0.45 ms'], true);
    buildStationPlaque(g, 4.2, 2.15, -2.5, 'BUKTI 3: LOG PING', '0% Loss · 0.45 ms', '#10B981', 1.9);

    // Main Report Computer Desk (Front Center-Right)
    buildWorkbench(g, colliders, 'st-report', 0, 1.2, 2.6, 1.1, 0.86);
    const reportMon = buildMonitorProp(
      g,
      0,
      0.86,
      1.15,
      'KOMPUTER BERITA ACARA',
      ['Kumpulkan 3 bukti data', 'lalu susun laporan baku!'],
      false
    );
    buildStationPlaque(g, 0, 2.1, 1.15, 'KOMPUTER LAPORAN', 'Susun Berita Acara', '#4F46E5', 2.0);

    // Floating holographic data orbs at each evidence station
    const orbs: Record<string, THREE.Mesh> = {};
    EVIDENCE_STATIONS.forEach((st) => {
      const orb = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.24, 0),
        new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          emissive: 0x0284c7,
          emissiveIntensity: 0.85,
          roughness: 0.2,
        })
      );
      orb.position.set(st.x, computeGroundedY(0.86, 0.8), st.z - 0.85);
      g.add(orb);
      orbs[st.id] = orb;
    });

    engine.setColliders(colliders);
    handlesRef.current = { orbs, updateReportScreen: reportMon.updateScreen };

    engine.addUpdater((dt, elapsed) => {
      Object.values(orbs).forEach((orb, idx) => {
        if (!orb.visible) return;
        orb.rotation.y += dt * 2.2;
        orb.position.y = 1.45 + Math.sin(elapsed * 3 + idx) * 0.14;
      });
    });
  }, []);

  const arena = useArena3D(setupWorld, undefined, replayKey);

  const allEvidenceCollected = collectedIds.length === EVIDENCE_STATIONS.length;

  useEffect(() => {
    const engine = arena.engineRef.current;
    const h = handlesRef.current;
    if (!engine || !h) return;

    for (const st of EVIDENCE_STATIONS) {
      if (h.orbs[st.id]) {
        h.orbs[st.id].visible = !collectedIds.includes(st.id);
      }
    }

    if (allEvidenceCollected) {
      h.updateReportScreen(
        'BERITA ACARA SIAP SUSUN',
        ['[OK] 3/3 Bukti Tercatat', 'Tekan [A] untuk menyusun!'],
        true
      );
    }

    const zones: InteractableZone[] = [];
    if (!allEvidenceCollected) {
      for (const st of EVIDENCE_STATIONS) {
        if (collectedIds.includes(st.id)) continue;
        zones.push({
          id: st.id,
          x: st.x,
          z: st.z,
          radius: 2.0,
          label: st.label,
          actionLabel: 'CATAT BUKTI',
          active: true,
          color: 0x0284c7,
        });
      }
    } else {
      zones.push({
        id: 'zone-report-pc',
        x: 0,
        z: 2.35,
        radius: 2.0,
        label: 'Komputer Berita Acara',
        actionLabel: 'SUSUN LAPORAN',
        active: true,
        color: 0x4f46e5,
      });
    }

    engine.setInteractables(zones);
  }, [allEvidenceCollected, arena.engineRef, collectedIds, replayKey]);

  const handlePrimaryAction = useCallback(() => {
    const z = arena.nearestZone;
    if (!z || modalStep !== 'none' || session.shieldDepleted) return;
    sound.play('click');

    const ev = EVIDENCE_STATIONS.find((s) => s.id === z.id);
    if (ev && !collectedIds.includes(ev.id)) {
      const next = [...collectedIds, ev.id];
      setCollectedIds(next);
      session.recordCorrect(ev.logTitle, ev.logDetail);
      if (next.length === EVIDENCE_STATIONS.length) {
        session.setFeedback({
          kind: 'success',
          title: 'Semua 3 Bukti Lapangan Tercatat di Tablet!',
          detail: 'Jalan ke Komputer Laporan di tengah ruangan lalu tekan [A] SUSUN LAPORAN!',
        });
      }
      return;
    }

    if (z.id === 'zone-report-pc') {
      setModalStep('structure');
    }
  }, [arena.nearestZone, collectedIds, modalStep, session]);

  const moveBlock = (idx: number, dir: -1 | 1) => {
    const t = idx + dir;
    if (t < 0 || t >= blocks.length) return;
    sound.play('click');
    const copy = [...blocks];
    [copy[idx], copy[t]] = [copy[t], copy[idx]];
    setBlocks(copy);
  };

  const validateStructure = () => {
    const ok = blocks.every((b, idx) => b.order === idx + 1);
    if (ok) {
      setModalStep('blanks');
      session.recordCorrect(
        'Sistematika Berita Acara Valid!',
        'Sekarang lengkapi 5 bagian isi Berita Acara berdasarkan Catatan Log Lapangan yang sudah kamu kumpulkan!'
      );
    } else {
      session.recordMistake(
        'Urutan Sistematika Belum Tepat (-1 Perisai)',
        'Susun: Identitas Tugas → Tujuan & Kondisi Awal → Alat & K3 → Prosedur & Hasil Uji → Kesimpulan & Pengesahan.'
      );
    }
  };

  const handlePickBlank = (
    fieldId: string,
    opt: { text: string; correct: boolean; feedback: string }
  ) => {
    if (filledText[fieldId]) return;
    if (opt.correct) {
      const next = { ...filledText, [fieldId]: opt.text };
      setFilledText(next);
      session.recordCorrect('Redaksi Laporan Objektif & Baku!', opt.feedback);
    } else {
      session.recordMistake('Kalimat Laporan Kurang Profesional (-1 Perisai)', opt.feedback);
    }
  };

  const allBlanksDone =
    Object.keys(filledText).length === REPORT_BLANK_FIELDS.length;

  const handlePublish = () => {
    if (!allBlanksDone) return;
    setModalStep('none');
    handlesRef.current?.updateReportScreen(
      'BERITA ACARA TERBIT',
      ['[OK] Laporan Objektif', '[OK] Data Terukur Sahih'],
      true
    );
    session.completeMission(session.correctCount, session.attemptCount);
  };

  const handleReplay = () => {
    session.resetSession();
    setCollectedIds([]);
    setModalStep('none');
    setBlocks(INITIAL_SHUFFLED_BLOCKS);
    setFilledText({});
    setReplayKey((k) => k + 1);
  };

  const objectiveMeta = useMemo(() => {
    if (!allEvidenceCollected) {
      return {
        title: 'Jalan keliling lab 3D & kumpulkan 3 Bukti Data Ukur ke tabletmu!',
        progress: `Bukti ${collectedIds.length}/3`,
      };
    }
    return {
      title: 'Jalan ke Komputer Laporan & terbitkan Berita Acara objektif!',
      progress: 'Susun Laporan',
    };
  }, [allEvidenceCollected, collectedIds.length]);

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
          'Mengumpulkan fakta ukur nyata langsung dari 3 stasiun lab 3D (LAN Tester T568B, PDU K3, Log Ping 0% loss).',
          'Menyusun sistematika Berita Acara baku secara kronologis.',
          'Menulis kalimat laporan teknis yang objektif, kuantitatif, baku (EYD), dan memuat tindak lanjut K3.',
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
      heldItemLabel={`Tablet Log (${collectedIds.length}/3 Bukti)`}
      shields={session.shields}
      elapsedSec={session.elapsedSec}
      feedback={session.feedback}
      shieldDepleted={session.shieldDepleted}
      nearestZone={arena.nearestZone}
      modalOpen={modalStep !== 'none'}
      cameraMode={arena.cameraMode}
      ecoMode={arena.ecoMode}
      onCycleCamera={arena.handleCycleCamera}
      onToggleEco={arena.handleToggleEco}
      onInputChange={arena.handleInputChange}
      onPrimaryAction={handlePrimaryAction}
      onRetryStage={() => {
        session.recoverStageShields();
        setModalStep('none');
      }}
      onBackToMap={onBackToMap}
      onOpenSop={onOpenSop}
    >
      {/* Modal 1: Order Report Structure */}
      {modalStep === 'structure' && (
        <div className="space-y-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-indigo-800 font-extrabold text-sm">
              <FileText className="w-5 h-5" />
              <span>Tahap 1: Susun 5 Urutan Sistematika Laporan Baku</span>
            </div>
            <button
              type="button"
              onClick={() => setModalStep('none')}
              className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center cursor-pointer"
              aria-label="Tutup"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-2">
            {blocks.map((block, idx) => (
              <div
                key={block.id}
                className="rounded-xl border border-slate-200 bg-slate-50 p-3 flex items-center justify-between gap-2"
              >
                <div className="flex items-start gap-2.5">
                  <span className="w-7 h-7 rounded-lg bg-indigo-600 text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <div>
                    <div className="text-xs font-extrabold text-slate-900">
                      {block.title.replace(/^\d+\.\s*/, '')}
                    </div>
                    <div className="text-[11px] text-slate-600">{block.hint}</div>
                  </div>
                </div>
                <div className="flex gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveBlock(idx, -1)}
                    className="w-9 h-9 rounded-lg border border-slate-300 bg-white disabled:opacity-35 flex items-center justify-center cursor-pointer"
                    aria-label="Naik"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === blocks.length - 1}
                    onClick={() => moveBlock(idx, 1)}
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
              onClick={validateStructure}
              className="rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-5 min-h-[44px] text-sm font-extrabold cursor-pointer"
            >
              Validasi Sistematika
            </button>
          </div>
        </div>
      )}

      {/* Modal 2: Fill Objective Report Blanks from Collected 3D Logs */}
      {modalStep === 'blanks' && (
        <div className="space-y-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-indigo-800 font-extrabold text-sm">
              <NotebookPen className="w-5 h-5" />
              <span>Tahap 2: Lengkapi Berita Acara ({Object.keys(filledText).length}/5)</span>
            </div>
            <button
              type="button"
              onClick={() => setModalStep('none')}
              className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center cursor-pointer"
              aria-label="Tutup"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <pre className="rounded-xl bg-slate-900 text-sky-200 p-3 font-mono text-[11px] whitespace-pre-wrap leading-relaxed">
            {FIELD_LOG_NOTES.join('\n')}
          </pre>

          <div className="space-y-3">
            {REPORT_BLANK_FIELDS.map((field) => {
              const solved = Boolean(filledText[field.id]);
              return (
                <div
                  key={field.id}
                  className={`rounded-xl border p-3 space-y-2 ${
                    solved ? 'border-emerald-300 bg-emerald-50/60' : 'border-slate-200 bg-slate-50/70'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-indigo-800">
                      {field.sectionLabel}
                    </span>
                    {solved && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                  </div>
                  <div className="space-y-1.5">
                    {field.options.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={solved}
                        onClick={() => handlePickBlank(field.id, opt)}
                        className={`w-full text-left rounded-lg border p-2.5 text-xs font-semibold cursor-pointer disabled:cursor-default ${
                          solved && opt.correct
                            ? 'border-emerald-500 bg-emerald-100 text-emerald-950'
                            : 'border-slate-200 bg-white hover:border-indigo-400 text-slate-800'
                        }`}
                      >
                        {opt.text}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {allBlanksDone && (
            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={handlePublish}
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white px-5 min-h-[44px] text-sm font-extrabold cursor-pointer"
              >
                <FileCheck2 className="w-4 h-4 text-amber-400" />
                <span>Terbitkan Berita Acara &amp; Selesai</span>
              </button>
            </div>
          )}
        </div>
      )}
    </GameViewport3D>
  );
};
