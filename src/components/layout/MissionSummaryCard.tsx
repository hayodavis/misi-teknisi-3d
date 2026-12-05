import React from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Compass,
  RotateCcw,
  Shield,
  Star,
} from 'lucide-react';
import type { MissionMeta } from '../../types/game';
import { formatDuration, MAX_SHIELDS } from '../../utils/scoring';

interface MissionSummaryCardProps {
  meta: MissionMeta;
  score: number;
  stars: number;
  elapsedSec: number;
  withinTargetTime: boolean;
  shieldsLeft: number;
  takeaways: string[];
  hasNextMission: boolean;
  onNextMission: () => void;
  onReplay: () => void;
  onGoMap: () => void;
  onGoReport: () => void;
}

export const MissionSummaryCard: React.FC<MissionSummaryCardProps> = ({
  meta,
  score,
  stars,
  elapsedSec,
  withinTargetTime,
  shieldsLeft,
  takeaways,
  hasNextMission,
  onNextMission,
  onReplay,
  onGoMap,
  onGoReport,
}) => {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      <div className="bg-slate-900 text-white p-6 text-center relative">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 px-3 py-1 text-xs font-bold text-emerald-300">
          <CheckCircle2 className="w-4 h-4" />
          <span>MISI TUNTAS · {meta.badgeName.toUpperCase()}</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-extrabold mt-2">
          {meta.title}
        </h2>

        {/* Stars */}
        <div className="flex items-center justify-center gap-2 mt-4">
          {[1, 2, 3].map((s) => (
            <Star
              key={s}
              className={`w-10 h-10 transition-transform ${
                s <= stars
                  ? 'fill-amber-400 text-amber-400 scale-105 drop-shadow'
                  : 'fill-slate-700 text-slate-600'
              }`}
            />
          ))}
        </div>
        <p className="text-xs sm:text-sm text-slate-300 mt-2">
          {stars === 3
            ? 'Luar biasa! Akurasi tinggi, Perisai K3 terjaga, dan selesai dalam target waktu.'
            : stars === 2
            ? 'Bagus! Kompetensi tercapai. Pertahankan Perisai K3 & target waktu untuk Bintang 3.'
            : 'Misi selesai! Kamu dapat meninjau Buku Saku SOP dan mengulang untuk skor lebih tinggi.'}
        </p>
      </div>

      <div className="p-5 sm:p-6 space-y-5">
        {/* Metrics row */}
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-center">
            <div className="text-xs font-bold text-slate-500">Skor Misi</div>
            <div className="text-2xl sm:text-3xl font-extrabold text-sky-700 mt-0.5">
              {score}
              <span className="text-xs font-bold text-slate-400">/100</span>
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-center">
            <div className="text-xs font-bold text-slate-500 flex items-center justify-center gap-1">
              <Shield className="w-3.5 h-3.5 text-emerald-600" />
              <span>Perisai K3</span>
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-emerald-700 mt-0.5">
              {shieldsLeft}
              <span className="text-xs font-bold text-slate-400">
                /{MAX_SHIELDS}
              </span>
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-center">
            <div className="text-xs font-bold text-slate-500 flex items-center justify-center gap-1">
              <Clock className="w-3.5 h-3.5 text-amber-600" />
              <span>Waktu</span>
            </div>
            <div className="text-xl sm:text-2xl font-extrabold font-mono text-slate-800 mt-1">
              {formatDuration(elapsedSec)}
            </div>
            <div
              className={`text-[11px] font-bold ${
                withinTargetTime ? 'text-emerald-600' : 'text-amber-700'
              }`}
            >
              {withinTargetTime ? 'Bonus Waktu +5' : 'Di atas target'}
            </div>
          </div>
        </div>

        {/* Key learning takeaways */}
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
          <div className="text-xs font-extrabold uppercase tracking-wide text-emerald-800">
            Ringkasan Kompetensi yang Kamu Kuasai
          </div>
          <ul className="mt-2 space-y-1.5 text-xs sm:text-sm text-emerald-950">
            {takeaways.map((t) => (
              <li key={t} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onReplay}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 px-4 min-h-[44px] text-sm font-bold cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Main Ulang</span>
            </button>
            <button
              type="button"
              onClick={onGoMap}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 px-4 min-h-[44px] text-sm font-bold cursor-pointer"
            >
              <Compass className="w-4 h-4" />
              <span>Peta Misi</span>
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onGoReport}
              className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 hover:bg-sky-100 text-sky-800 px-4 min-h-[44px] text-sm font-bold cursor-pointer"
            >
              <Award className="w-4 h-4" />
              <span>Rapor</span>
            </button>
            {hasNextMission && (
              <button
                type="button"
                onClick={onNextMission}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white px-5 min-h-[44px] text-sm font-bold shadow-xs cursor-pointer"
              >
                <span>Misi Berikutnya</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
