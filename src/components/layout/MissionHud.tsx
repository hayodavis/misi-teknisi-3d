import React from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock,
  Info,
  RotateCcw,
  Shield,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import type { FeedbackMessage, MissionMeta } from '../../types/game';
import { formatDuration, MAX_SHIELDS } from '../../utils/scoring';

interface MissionHudProps {
  meta: MissionMeta;
  stageIndex: number; // 0-based
  stageLabels: string[];
  shields: number;
  elapsedSec: number;
  feedback: FeedbackMessage | null;
  shieldDepleted: boolean;
  onRetryStage: () => void;
  onBackToMap: () => void;
  onOpenSop: () => void;
}

export const MissionHud: React.FC<MissionHudProps> = ({
  meta,
  stageIndex,
  stageLabels,
  shields,
  elapsedSec,
  feedback,
  shieldDepleted,
  onRetryStage,
  onBackToMap,
  onOpenSop,
}) => {
  const withinTarget = elapsedSec <= meta.targetTimeSec;

  return (
    <div className="space-y-3">
      {/* Top mission strip */}
      <div className="rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onBackToMap}
              className="inline-flex items-center justify-center w-10 h-10 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 shrink-0 cursor-pointer"
              aria-label="Kembali ke Peta Misi"
              title="Kembali ke Peta Misi"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-900 text-amber-300">
                  {meta.dayLabel}
                </span>
                <span className="text-xs font-semibold text-slate-500">
                  {meta.elementCode}
                </span>
              </div>
              <h1 className="text-base sm:text-lg font-extrabold text-slate-900 truncate mt-0.5">
                {meta.title}
              </h1>
            </div>
          </div>

          {/* Right HUD metrics */}
          <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
            {/* Safety Shields */}
            <div
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5"
              title="Perisai Integritas K3 (maksimal 3 per misi)"
            >
              <span className="text-[11px] font-bold text-slate-600 mr-0.5">
                Perisai K3
              </span>
              {Array.from({ length: MAX_SHIELDS }).map((_, i) => (
                <Shield
                  key={i}
                  className={`w-4 h-4 transition-all ${
                    i < shields
                      ? 'fill-emerald-500 text-emerald-600'
                      : 'fill-slate-200 text-slate-300'
                  }`}
                />
              ))}
            </div>

            {/* Target Time */}
            <div
              className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold font-mono ${
                withinTarget
                  ? 'border-sky-200 bg-sky-50 text-sky-800'
                  : 'border-amber-200 bg-amber-50 text-amber-800'
              }`}
              title={
                withinTarget
                  ? 'Masih dalam target waktu bonus Bintang 3'
                  : 'Melewati target waktu bonus, tetapi kamu tetap bisa menuntaskan misi!'
              }
            >
              <Clock className="w-3.5 h-3.5" />
              <span>
                {formatDuration(elapsedSec)} / {formatDuration(meta.targetTimeSec)}
              </span>
            </div>

            <button
              type="button"
              onClick={onOpenSop}
              className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 hover:bg-sky-100 text-sky-800 px-3 min-h-[38px] text-xs font-bold cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>SOP</span>
            </button>
          </div>
        </div>

        {/* Stage progress bar */}
        <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2">
          {stageLabels.map((label, idx) => {
            const done = idx < stageIndex;
            const current = idx === stageIndex;
            return (
              <div
                key={label}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold ${
                  done
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : current
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                <span className="w-4 h-4 rounded-full bg-white/20 flex items-center justify-center text-[10px]">
                  {done ? '✓' : idx + 1}
                </span>
                <span>{label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Shield Depleted Friendly Recovery Banner */}
      {shieldDepleted && (
        <div className="rounded-2xl border-2 border-rose-300 bg-rose-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-6 h-6 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <div className="text-sm font-extrabold text-rose-900">
                Perisai K3 Habis — Saatnya Evaluasi &amp; Ulangi Tahap Ini!
              </div>
              <p className="text-xs sm:text-sm text-rose-800 mt-0.5">
                Terjadi beberapa pelanggaran prosedur keselamatan. Buka <strong>Buku Saku SOP</strong> untuk meninjau ulang aturan, lalu tekan tombol di samping untuk mengulang tahap ini dengan Perisai K3 terisi kembali (tidak perlu mengulang dari awal misi).
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onRetryStage}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white px-4 min-h-[44px] text-sm font-bold shrink-0 cursor-pointer shadow-xs"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Ulangi Tahap Ini</span>
          </button>
        </div>
      )}

      {/* Instant educational feedback */}
      {feedback && !shieldDepleted && (
        <div
          className={`rounded-xl border px-4 py-3 flex items-start gap-2.5 text-sm ${
            feedback.kind === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
              : feedback.kind === 'error'
              ? 'border-rose-200 bg-rose-50 text-rose-950'
              : feedback.kind === 'warning'
              ? 'border-amber-200 bg-amber-50 text-amber-950'
              : 'border-sky-200 bg-sky-50 text-sky-950'
          }`}
          role="status"
          aria-live="polite"
        >
          {feedback.kind === 'success' && (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          )}
          {feedback.kind === 'error' && (
            <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          )}
          {feedback.kind === 'warning' && (
            <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          )}
          {feedback.kind === 'info' && (
            <Info className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
          )}
          <div>
            <div className="font-extrabold leading-snug">{feedback.title}</div>
            <p className="text-xs sm:text-sm opacity-90 mt-0.5 leading-relaxed">
              {feedback.detail}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
