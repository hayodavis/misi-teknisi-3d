import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BookOpen,
  Camera,
  CheckCircle2,
  Clock,
  Hand,
  Info,
  Package,
  RotateCcw,
  Shield,
  ShieldAlert,
  Sparkles,
  XCircle,
  Zap,
} from 'lucide-react';
import type { CameraMode, InputState } from '../../game3d/ArenaEngine';
import type { InteractableZone } from '../../game3d/physics';
import type { FeedbackMessage, MissionMeta } from '../../types/game';
import { formatDuration, MAX_SHIELDS } from '../../utils/scoring';

interface GameViewport3DProps {
  meta: MissionMeta;
  canvasRef: React.RefObject<HTMLDivElement | null>;
  objectiveTitle: string;
  objectiveProgress: string;
  heldItemLabel?: string | null;
  shields: number;
  elapsedSec: number;
  feedback: FeedbackMessage | null;
  shieldDepleted: boolean;
  nearestZone: InteractableZone | null;
  climbingMode?: boolean;
  climbAltitudeM?: number;
  secondaryButtonLabel?: string | null;
  secondaryProgressPct?: number | null;
  modalOpen: boolean;
  cameraMode: CameraMode;
  ecoMode: boolean;
  onCycleCamera: () => void;
  onToggleEco: () => void;
  onInputChange: (patch: Partial<InputState>) => void;
  onPrimaryAction: () => void;
  onSecondaryHoldChange?: (held: boolean) => void;
  onRetryStage: () => void;
  onBackToMap: () => void;
  onOpenSop: () => void;
  children?: React.ReactNode; // Context decision/terminal modal rendered inside the 3D frame
}

export const GameViewport3D: React.FC<GameViewport3DProps> = ({
  meta,
  canvasRef,
  objectiveTitle,
  objectiveProgress,
  heldItemLabel,
  shields,
  elapsedSec,
  feedback,
  shieldDepleted,
  nearestZone,
  climbingMode = false,
  climbAltitudeM,
  secondaryButtonLabel,
  secondaryProgressPct,
  modalOpen,
  cameraMode,
  ecoMode,
  onCycleCamera,
  onToggleEco,
  onInputChange,
  onPrimaryAction,
  onSecondaryHoldChange,
  onRetryStage,
  onBackToMap,
  onOpenSop,
  children,
}) => {
  const [activeDir, setActiveDir] = useState<Record<string, boolean>>({});
  const withinTarget = elapsedSec <= meta.targetTimeSec;

  // Keyboard WASD / Arrows + E/Space (Primary) + F/Shift (Secondary)
  useEffect(() => {
    if (modalOpen || shieldDepleted) {
      onInputChange({
        up: false,
        down: false,
        left: false,
        right: false,
        secondaryHeld: false,
      });
      onSecondaryHoldChange?.(false);
      return;
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      const k = e.key.toLowerCase();
      if (k === 'w' || k === 'arrowup') {
        e.preventDefault();
        onInputChange({ up: true });
        setActiveDir((p) => ({ ...p, up: true }));
      } else if (k === 's' || k === 'arrowdown') {
        e.preventDefault();
        onInputChange({ down: true });
        setActiveDir((p) => ({ ...p, down: true }));
      } else if (k === 'a' || k === 'arrowleft') {
        e.preventDefault();
        onInputChange({ left: true });
        setActiveDir((p) => ({ ...p, left: true }));
      } else if (k === 'd' || k === 'arrowright') {
        e.preventDefault();
        onInputChange({ right: true });
        setActiveDir((p) => ({ ...p, right: true }));
      } else if (k === 'e' || k === ' ' || k === 'enter') {
        if (!e.repeat) {
          e.preventDefault();
          onPrimaryAction();
        }
      } else if (k === 'f' || k === 'shift') {
        onInputChange({ secondaryHeld: true });
        onSecondaryHoldChange?.(true);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === 'w' || k === 'arrowup') {
        onInputChange({ up: false });
        setActiveDir((p) => ({ ...p, up: false }));
      } else if (k === 's' || k === 'arrowdown') {
        onInputChange({ down: false });
        setActiveDir((p) => ({ ...p, down: false }));
      } else if (k === 'a' || k === 'arrowleft') {
        onInputChange({ left: false });
        setActiveDir((p) => ({ ...p, left: false }));
      } else if (k === 'd' || k === 'arrowright') {
        onInputChange({ right: false });
        setActiveDir((p) => ({ ...p, right: false }));
      } else if (k === 'f' || k === 'shift') {
        onInputChange({ secondaryHeld: false });
        onSecondaryHoldChange?.(false);
      }
    };

    const handleBlur = () => {
      onInputChange({
        up: false,
        down: false,
        left: false,
        right: false,
        secondaryHeld: false,
      });
      setActiveDir({});
      onSecondaryHoldChange?.(false);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
    };
  }, [modalOpen, shieldDepleted, onInputChange, onPrimaryAction, onSecondaryHoldChange]);

  const bindDirButton = (dir: 'up' | 'down' | 'left' | 'right') => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      if (modalOpen || shieldDepleted) return;
      onInputChange({ [dir]: true });
      setActiveDir((p) => ({ ...p, [dir]: true }));
    },
    onPointerUp: (e: React.PointerEvent) => {
      e.preventDefault();
      onInputChange({ [dir]: false });
      setActiveDir((p) => ({ ...p, [dir]: false }));
    },
    onPointerLeave: () => {
      onInputChange({ [dir]: false });
      setActiveDir((p) => ({ ...p, [dir]: false }));
    },
    onPointerCancel: () => {
      onInputChange({ [dir]: false });
      setActiveDir((p) => ({ ...p, [dir]: false }));
    },
  });

  const dpadBtnClass = (dir: string) =>
    `w-11 h-11 sm:w-12 sm:h-12 rounded-xl border-2 flex items-center justify-center select-none touch-none transition-all cursor-pointer shadow-lg ${
      activeDir[dir]
        ? 'bg-amber-400 border-amber-200 text-slate-950 scale-95'
        : 'bg-slate-900/80 border-slate-500/70 text-white hover:bg-slate-800/90 backdrop-blur-xs'
    }`;

  const camLabels: Record<CameraMode, string> = {
    follow: 'Ikuti',
    iso: 'Iso',
    close: 'Dekat',
  };

  return (
    <div className="space-y-2.5">
      {/* Main Playable 3D Game Arena Frame */}
      <div className="relative w-full h-[calc(100dvh-118px)] min-h-[380px] max-h-[600px] rounded-2xl overflow-hidden border-2 border-slate-800 bg-slate-900 shadow-xl select-none">
        {/* Three.js WebGL Mount Point */}
        <div ref={canvasRef} className="w-full h-full" />

        {/* TOP HUD OVERLAY */}
        <div className="pointer-events-none absolute inset-x-0 top-0 p-2.5 sm:p-3 flex flex-wrap items-start justify-between gap-2 z-10">
          {/* Top-Left: Mission Objective & Held Prop */}
          <div className="pointer-events-auto flex items-start gap-2 max-w-[66%] sm:max-w-md">
            <button
              type="button"
              onClick={onBackToMap}
              className="w-10 h-10 rounded-xl bg-slate-900/85 hover:bg-slate-800 border border-slate-600/70 text-white flex items-center justify-center shrink-0 cursor-pointer backdrop-blur-xs"
              aria-label="Kembali ke Peta Misi"
              title="Kembali ke Peta Misi"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <div className="rounded-xl bg-slate-900/85 border border-slate-600/70 backdrop-blur-xs px-3 py-2 text-white shadow-md">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-400 text-slate-950">
                  {meta.dayLabel}
                </span>
                <span className="text-[11px] font-extrabold text-emerald-300">
                  {objectiveProgress}
                </span>
                {climbingMode && climbAltitudeM !== undefined && (
                  <span className="text-[11px] font-mono font-extrabold text-amber-300">
                    ▲ {climbAltitudeM.toFixed(1)}m / 12m
                  </span>
                )}
              </div>
              <div className="text-xs sm:text-sm font-extrabold leading-snug mt-0.5 text-slate-50">
                {objectiveTitle}
              </div>
              {heldItemLabel && (
                <div className="mt-1 inline-flex items-center gap-1 rounded-md bg-sky-500/25 border border-sky-400/50 px-2 py-0.5 text-[11px] font-bold text-sky-200">
                  <Package className="w-3 h-3" />
                  <span>Di Tangan: {heldItemLabel}</span>
                </div>
              )}
            </div>
          </div>

          {/* Top-Right: Perisai K3, Timer, Camera, Eco Mode, SOP */}
          <div className="pointer-events-auto flex items-center gap-1.5 flex-wrap justify-end">
            <div
              className="flex items-center gap-1 rounded-xl bg-slate-900/85 border border-slate-600/70 backdrop-blur-xs px-2.5 py-1.5"
              title="Perisai Integritas K3"
            >
              {Array.from({ length: MAX_SHIELDS }).map((_, i) => (
                <Shield
                  key={i}
                  className={`w-4 h-4 ${
                    i < shields
                      ? 'fill-emerald-400 text-emerald-300'
                      : 'fill-slate-700 text-slate-600'
                  }`}
                />
              ))}
            </div>

            <div
              className={`hidden sm:flex items-center gap-1 rounded-xl border backdrop-blur-xs px-2.5 py-1.5 text-xs font-mono font-bold ${
                withinTarget
                  ? 'bg-slate-900/85 border-sky-400/60 text-sky-200'
                  : 'bg-amber-950/85 border-amber-400/60 text-amber-200'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>
                {formatDuration(elapsedSec)}/{formatDuration(meta.targetTimeSec)}
              </span>
            </div>

            <button
              type="button"
              onClick={onCycleCamera}
              className="inline-flex items-center gap-1 rounded-xl bg-slate-900/85 hover:bg-slate-800 border border-slate-600/70 text-slate-100 px-2.5 h-9 text-[11px] font-bold cursor-pointer backdrop-blur-xs"
              title="Ganti Sudut Kamera 3D"
            >
              <Camera className="w-3.5 h-3.5 text-sky-300" />
              <span className="hidden md:inline">{camLabels[cameraMode]}</span>
            </button>

            <button
              type="button"
              onClick={onToggleEco}
              className={`inline-flex items-center gap-1 rounded-xl border px-2.5 h-9 text-[11px] font-bold cursor-pointer backdrop-blur-xs ${
                ecoMode
                  ? 'bg-emerald-700/90 border-emerald-400 text-white'
                  : 'bg-slate-900/85 border-slate-600/70 text-slate-200 hover:bg-slate-800'
              }`}
              title="Toggle Mode Hemat Grafis 3D untuk HP RAM 3-4 GB"
            >
              <Zap className="w-3.5 h-3.5" />
              <span className="hidden md:inline">{ecoMode ? 'Hemat ON' : 'Grafis'}</span>
            </button>

            <button
              type="button"
              onClick={onOpenSop}
              className="inline-flex items-center gap-1 rounded-xl bg-sky-600/95 hover:bg-sky-500 border border-sky-300/60 text-white px-2.5 h-9 text-[11px] font-extrabold cursor-pointer"
              title="Buka Buku Saku SOP"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">SOP</span>
            </button>
          </div>
        </div>

        {/* FLOATING FEEDBACK TOAST */}
        {feedback && !shieldDepleted && !modalOpen && (
          <div className="pointer-events-none absolute top-[76px] sm:top-[74px] inset-x-3 flex justify-center z-10">
            <div
              className={`max-w-lg rounded-xl border px-3.5 py-2 shadow-lg backdrop-blur-md flex items-start gap-2 text-xs ${
                feedback.kind === 'success'
                  ? 'bg-emerald-950/90 border-emerald-400 text-emerald-50'
                  : feedback.kind === 'error'
                  ? 'bg-rose-950/90 border-rose-400 text-rose-50'
                  : feedback.kind === 'warning'
                  ? 'bg-amber-950/90 border-amber-400 text-amber-50'
                  : 'bg-slate-900/90 border-sky-400 text-sky-50'
              }`}
              role="status"
            >
              {feedback.kind === 'success' && (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              )}
              {feedback.kind === 'error' && (
                <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              )}
              {feedback.kind === 'warning' && (
                <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              )}
              {feedback.kind === 'info' && (
                <Info className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
              )}
              <div>
                <span className="font-extrabold">{feedback.title}</span>
                <span className="opacity-90 ml-1.5">{feedback.detail}</span>
              </div>
            </div>
          </div>
        )}

        {/* BOTTOM GAMEPAD CONTROLS OVERLAY (Visible when playing live 3D) */}
        {!modalOpen && !shieldDepleted && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 p-3 sm:p-4 flex items-end justify-between gap-2 z-10">
            {/* LEFT: Tactile 4-Way D-Pad */}
            <div className="pointer-events-auto flex flex-col items-center gap-1">
              <button
                type="button"
                aria-label={climbingMode ? 'Panjat Atas' : 'Jalan Maju'}
                className={dpadBtnClass('up')}
                {...bindDirButton('up')}
              >
                <ArrowUp className="w-6 h-6" />
              </button>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label="Jalan Kiri"
                  disabled={climbingMode}
                  className={`${dpadBtnClass('left')} disabled:opacity-35`}
                  {...bindDirButton('left')}
                >
                  <ArrowLeft className="w-6 h-6" />
                </button>
                <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-slate-900/60 border border-slate-600/50 flex items-center justify-center text-[10px] font-extrabold text-slate-300 font-mono">
                  {climbingMode ? 'PANJAT' : 'WASD'}
                </div>
                <button
                  type="button"
                  aria-label="Jalan Kanan"
                  disabled={climbingMode}
                  className={`${dpadBtnClass('right')} disabled:opacity-35`}
                  {...bindDirButton('right')}
                >
                  <ArrowRight className="w-6 h-6" />
                </button>
              </div>
              <button
                type="button"
                aria-label={climbingMode ? 'Turun' : 'Jalan Mundur'}
                className={dpadBtnClass('down')}
                {...bindDirButton('down')}
              >
                <ArrowDown className="w-6 h-6" />
              </button>
            </div>

            {/* RIGHT: Console Action Buttons [A] & [B] */}
            <div className="pointer-events-auto flex flex-col items-end gap-2">
              {/* Proximity Prompt Pill */}
              <div
                className={`rounded-xl px-3 py-1.5 text-xs font-extrabold border backdrop-blur-xs shadow-md transition-all ${
                  nearestZone
                    ? 'bg-amber-400 border-amber-200 text-slate-950 animate-bounce'
                    : 'bg-slate-900/80 border-slate-600/70 text-slate-200'
                }`}
              >
                {nearestZone
                  ? `${nearestZone.label} · Tekan [A] / E`
                  : climbingMode
                  ? 'Tahan [↑] untuk memanjat menara 12m'
                  : 'Ikuti panah kuning di atas kepala karakter'}
              </div>

              {/* Secondary Hold Progress Bar (e.g., Spray CO2 / Blower) */}
              {secondaryProgressPct !== null && secondaryProgressPct !== undefined && (
                <div className="w-40 rounded-xl bg-slate-900/90 border border-sky-400/70 p-2 text-white">
                  <div className="flex justify-between text-[10px] font-extrabold mb-1">
                    <span>{secondaryButtonLabel ?? 'Aksi Alat'}</span>
                    <span>{Math.round(secondaryProgressPct)}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-700 overflow-hidden">
                    <div
                      className="h-full bg-emerald-400 transition-all"
                      style={{ width: `${Math.min(100, Math.max(0, secondaryProgressPct))}%` }}
                    />
                  </div>
                </div>
              )}

              <div className="flex items-center gap-2.5">
                {/* Secondary [B] Tool / Hold Button */}
                {secondaryButtonLabel && (
                  <button
                    type="button"
                    onPointerDown={(e) => {
                      e.preventDefault();
                      onInputChange({ secondaryHeld: true });
                      onSecondaryHoldChange?.(true);
                    }}
                    onPointerUp={(e) => {
                      e.preventDefault();
                      onInputChange({ secondaryHeld: false });
                      onSecondaryHoldChange?.(false);
                    }}
                    onPointerLeave={() => {
                      onInputChange({ secondaryHeld: false });
                      onSecondaryHoldChange?.(false);
                    }}
                    onPointerCancel={() => {
                      onInputChange({ secondaryHeld: false });
                      onSecondaryHoldChange?.(false);
                    }}
                    className="min-w-[82px] h-[68px] sm:h-[74px] px-3 rounded-2xl bg-sky-600 hover:bg-sky-500 active:scale-95 border-2 border-sky-300 text-white shadow-xl flex flex-col items-center justify-center gap-0.5 select-none touch-none cursor-pointer"
                  >
                    <Sparkles className="w-5 h-5" />
                    <span className="text-[11px] font-extrabold leading-tight text-center">
                      [B] {secondaryButtonLabel}
                    </span>
                  </button>
                )}

                {/* Primary [A] Interact Button */}
                <button
                  type="button"
                  disabled={!nearestZone}
                  onClick={onPrimaryAction}
                  className={`min-w-[92px] h-[74px] sm:h-[82px] px-3.5 rounded-2xl border-2 shadow-xl flex flex-col items-center justify-center gap-0.5 select-none touch-none transition-all cursor-pointer ${
                    nearestZone
                      ? 'bg-emerald-500 hover:bg-emerald-400 active:scale-95 border-emerald-200 text-slate-950'
                      : 'bg-slate-800/80 border-slate-600 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <Hand className="w-5 h-5" />
                  <span className="text-[11px] sm:text-xs font-extrabold leading-tight text-center">
                    [A] {nearestZone ? nearestZone.actionLabel : 'AKSI'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* SHIELD DEPLETED IN-GAME RECOVERY OVERLAY */}
        {shieldDepleted && (
          <div className="absolute inset-0 z-30 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="w-full max-w-md rounded-2xl bg-white border-2 border-rose-300 p-5 shadow-2xl space-y-3 text-center">
              <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
                <ShieldAlert className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-extrabold text-rose-950">
                Perisai K3 Habis — Evaluasi Cepat!
              </h3>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                Terjadi 3 pelanggaran prosedur keselamatan. Buka <strong>Buku Saku SOP</strong> untuk meninjau ulang aturan, lalu tekan tombol di bawah untuk mengisi ulang Perisai K3 dan melanjutkan tahap aktif!
              </p>
              <div className="flex flex-wrap justify-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={onOpenSop}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-sky-300 bg-sky-50 hover:bg-sky-100 text-sky-900 px-4 min-h-[44px] text-sm font-bold cursor-pointer"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Buku Saku SOP</span>
                </button>
                <button
                  type="button"
                  onClick={onRetryStage}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white px-5 min-h-[44px] text-sm font-extrabold cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Isi Ulang Perisai &amp; Lanjut</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* CONTEXT DECISION / TERMINAL MODAL SLOT INSIDE 3D FRAME */}
        {modalOpen && !shieldDepleted && children && (
          <div className="absolute inset-0 z-20 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
            <div className="w-full max-w-2xl max-h-full overflow-y-auto rounded-2xl bg-white border border-slate-200 shadow-2xl p-4 sm:p-5 select-text">
              {children}
            </div>
          </div>
        )}
      </div>

      {/* Compact Control Legend Strip Below Canvas */}
      <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs text-slate-600">
        <span>
          <strong>Kontrol:</strong> D-Pad Layar atau <kbd className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-300 font-mono text-[10px]">WASD</kbd> / Panah · Aksi <kbd className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-300 font-mono text-[10px]">[A] / E</kbd> · Alat/Semprot <kbd className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-300 font-mono text-[10px]">[B] / F</kbd>
        </span>
        <span className="font-semibold text-sky-700">
          3D PBR Luring · Ikuti Panah Kuning di Atas Karakter
        </span>
      </div>
    </div>
  );
};
