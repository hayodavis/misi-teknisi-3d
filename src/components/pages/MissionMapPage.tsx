import React from 'react';
import {
  Award,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Play,
  RotateCcw,
  Star,
} from 'lucide-react';
import { MISSIONS } from '../../data/curriculum';
import type { GameState, MissionId, ScreenId } from '../../types/game';
import { calculateOverallSummary, formatDuration } from '../../utils/scoring';

interface MissionMapPageProps {
  gameState: GameState;
  onStartMission: (id: MissionId) => void;
  onNavigate: (screen: ScreenId) => void;
}

const ACCENT_MAP = {
  amber: 'border-amber-200 bg-amber-50 text-amber-900',
  sky: 'border-sky-200 bg-sky-50 text-sky-900',
  emerald: 'border-emerald-200 bg-emerald-50 text-emerald-900',
  indigo: 'border-indigo-200 bg-indigo-50 text-indigo-900',
  cyan: 'border-cyan-200 bg-cyan-50 text-cyan-900',
} as const;

export const MissionMapPage: React.FC<MissionMapPageProps> = ({
  gameState,
  onStartMission,
  onNavigate,
}) => {
  const summary = calculateOverallSummary(gameState);

  return (
    <div className="space-y-6">
      {/* Header banner */}
      <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="inline-block text-xs font-extrabold uppercase tracking-wider text-sky-700 bg-sky-50 border border-sky-200 px-3 py-0.5 rounded-full">
            Peta Terbuka · 5 Hari Magang Teknisi
          </span>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-1.5">
            Pilih Misi Lapangan &amp; NOC TJKT
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Ikuti urutan Misi 1 → Misi 5 untuk alur belajar bertahap, atau buka misi mana saja untuk berlatih dan memperbaiki skor.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="rounded-2xl bg-slate-900 text-white px-4 py-3 text-center min-w-[116px]">
            <div className="text-[11px] font-semibold text-slate-400">
              Progres Misi
            </div>
            <div className="text-xl font-extrabold text-amber-300">
              {summary.completedMissions}/5
            </div>
          </div>
          <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-center min-w-[116px]">
            <div className="text-[11px] font-semibold text-amber-800">
              Total Bintang
            </div>
            <div className="text-xl font-extrabold text-amber-700">
              ★ {summary.totalStars}/{summary.maxStars}
            </div>
          </div>
        </div>
      </div>

      {/* Mission Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {MISSIONS.map((m) => {
          const prog = gameState.missions[m.id];
          const needsReview = prog.completed && prog.bestScore < 80;
          return (
            <div
              key={m.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-sky-300 transition-all flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`text-xs font-extrabold px-2.5 py-0.5 rounded-full border ${
                        ACCENT_MAP[m.accentColor]
                      }`}
                    >
                      {m.dayLabel}
                    </span>
                    <span className="text-xs font-bold text-slate-500">
                      {m.elementCode}
                    </span>
                  </div>

                  {/* Star display */}
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3].map((s) => (
                      <Star
                        key={s}
                        className={`w-4 h-4 ${
                          s <= prog.bestStars
                            ? 'fill-amber-400 text-amber-500'
                            : 'fill-slate-100 text-slate-300'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <h2 className="text-lg font-extrabold text-slate-900 leading-snug">
                    {m.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
                    {m.subtitle}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {m.topics.map((t) => (
                    <span
                      key={t}
                      className="text-[11px] font-semibold bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs space-y-0.5">
                  <div className="flex items-center gap-2 font-bold">
                    {prog.completed ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700">
                        <CheckCircle2 className="w-4 h-4" />
                        Skor Terbaik: {prog.bestScore}/100
                      </span>
                    ) : (
                      <span className="text-slate-500">Belum diselesaikan</span>
                    )}
                    {needsReview && (
                      <span className="text-[11px] bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">
                        Perlu Penguatan
                      </span>
                    )}
                  </div>
                  <div className="text-slate-500 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Target Bonus: {formatDuration(m.targetTimeSec)}</span>
                    {prog.bestTimeSec !== null && (
                      <span>· Rekor: {formatDuration(prog.bestTimeSec)}</span>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onStartMission(m.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-4 min-h-[44px] text-sm font-extrabold cursor-pointer transition-colors ${
                    prog.completed
                      ? 'border border-slate-300 bg-white hover:bg-slate-50 text-slate-800'
                      : 'bg-slate-900 hover:bg-slate-800 text-white shadow-xs'
                  }`}
                >
                  {prog.completed ? (
                    <>
                      <RotateCcw className="w-4 h-4" />
                      <span>Main Ulang</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 fill-amber-400 text-amber-400" />
                      <span>Mulai Misi</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}

        {/* Integrated Final Case Study Assessment Card */}
        <div className="rounded-2xl border-2 border-indigo-200 bg-gradient-to-br from-indigo-50 via-white to-sky-50 p-5 shadow-xs flex flex-col justify-between gap-4">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-indigo-800 bg-indigo-100 px-3 py-0.5 rounded-full">
                <ClipboardCheck className="w-3.5 h-3.5" />
                Asesmen Terpadu · C3–C5
              </span>
              {gameState.assessment.completed && (
                <span className="text-xs font-extrabold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                  Skor {gameState.assessment.bestScore}/100
                </span>
              )}
            </div>
            <h2 className="text-lg font-extrabold text-slate-900">
              Uji Kasus Terpadu (5 Soal Lintas Elemen a–e)
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Uji kemampuan analisis keputusanmu melalui 5 studi kasus dunia industri TJKT yang merangkum K3, rambu/ketinggian, 5R, laporan tertulis, dan konfigurasi jaringan. Hasil langsung tercatat di Rapor Kompetensi!
            </p>
          </div>

          <div className="pt-3 border-t border-indigo-100 flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => onNavigate('report')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 px-3.5 min-h-[44px] text-xs sm:text-sm font-bold cursor-pointer"
            >
              <Award className="w-4 h-4 text-amber-600" />
              <span>Buka Rapor</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('assessment')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-4 min-h-[44px] text-sm font-extrabold shadow-xs cursor-pointer"
            >
              <ClipboardCheck className="w-4 h-4" />
              <span>
                {gameState.assessment.completed
                  ? 'Ulangi Uji Kasus'
                  : 'Kerjakan Uji Kasus'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
