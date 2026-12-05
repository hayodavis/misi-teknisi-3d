import React from 'react';
import {
  Award,
  BookOpen,
  Compass,
  Gamepad2,
  Play,
  ShieldCheck,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { MISSIONS } from '../../data/curriculum';
import type { GameState, MissionId, ScreenId } from '../../types/game';
import { calculateOverallSummary, CMS_METADATA } from '../../utils/scoring';

interface HomePageProps {
  gameState: GameState;
  onNavigate: (screen: ScreenId) => void;
  onStartMission: (id: MissionId) => void;
  onOpenSop: () => void;
}

/**
 * Laman Muka — 100% bersih dari nama kreator dan logo lembaga sesuai standar Ruang Murid.
 */
export const HomePage: React.FC<HomePageProps> = ({
  gameState,
  onNavigate,
  onStartMission,
  onOpenSop,
}) => {
  const summary = calculateOverallSummary(gameState);

  return (
    <div className="space-y-6">
      {/* Hero Section */}
      <section className="rounded-3xl border border-slate-200 bg-white bg-noc-grid shadow-xs overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-5 sm:p-8 items-center">
          <div className="lg:col-span-6 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 text-amber-300 px-3 py-1 text-xs font-extrabold tracking-wide uppercase">
                <ShieldCheck className="w-3.5 h-3.5" />
                {CMS_METADATA.targetLevel}
              </span>
              <span className="inline-flex items-center rounded-full bg-sky-50 border border-sky-200 text-sky-800 px-3 py-1 text-xs font-bold">
                {CMS_METADATA.phaseLabel}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 leading-tight tracking-tight">
              {CMS_METADATA.title}
            </h1>

            {/* Pertanyaan Pemantik */}
            <div className="rounded-2xl border-l-4 border-amber-500 bg-amber-50/90 px-4 py-3">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-amber-800 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Pertanyaan Pemantik</span>
              </div>
              <p className="text-sm sm:text-base font-bold text-slate-900 mt-0.5">
                {CMS_METADATA.hookQuestion}
              </p>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">
              Kendalikan langsung <strong>sosok teknisi 3D</strong> memakai{' '}
              <strong>D-Pad layar / WASD</strong> dan <strong>tombol aksi [A]/[B]</strong>!
              Kelilingi bengkel &amp; ruang NOC 3D untuk memadamkan api rak dengan APAR CO2,
              memanjat menara antena 12 meter, merapikan budaya 5R, menyusun berita acara,
              hingga menyalakan 5 perangkat TJKT sampai paket data 3D meluncur!
            </p>

            {/* Primary CTA Buttons */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('map')}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white px-5 min-h-[48px] text-sm sm:text-base font-extrabold shadow-sm transition-colors cursor-pointer"
              >
                <Play className="w-4 h-4 fill-amber-400 text-amber-400" />
                <span>
                  {summary.completedMissions > 0
                    ? 'Lanjutkan Peta Misi'
                    : 'Mulai Misi Teknisi'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('guide')}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 px-4 min-h-[48px] text-sm font-bold cursor-pointer"
              >
                <Compass className="w-4 h-4 text-sky-600" />
                <span>Panduan Bermain</span>
              </button>

              <button
                type="button"
                onClick={onOpenSop}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-sky-200 bg-sky-50 hover:bg-sky-100 text-sky-900 px-4 min-h-[48px] text-sm font-bold cursor-pointer"
              >
                <BookOpen className="w-4 h-4" />
                <span>Buku Saku SOP</span>
              </button>
            </div>

            {/* Progress ribbon */}
            <div className="flex flex-wrap items-center gap-3 pt-2 text-xs font-semibold text-slate-600">
              <span className="inline-flex items-center gap-1.5 bg-slate-100 px-3 py-1.5 rounded-lg">
                <Wrench className="w-3.5 h-3.5 text-slate-700" />
                Progres Misi: <strong className="text-slate-900">{summary.completedMissions}/5</strong>
              </span>
              <span className="inline-flex items-center gap-1.5 bg-amber-50 text-amber-900 border border-amber-200 px-3 py-1.5 rounded-lg">
                <Award className="w-3.5 h-3.5 text-amber-600" />
                Skor Keseluruhan: <strong>{summary.overallScore}/100</strong>
              </span>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-2">
            <div className="relative rounded-2xl overflow-hidden shadow-xl border-2 border-slate-800 bg-slate-900">
              <img
                src="./hero-studio-3d.jpg"
                alt="Visual studio 3D teknisi jaringan SMK di ruang server NOC bersama perangkat jaringan, APAR CO2, dan menara antena"
                className="w-full h-auto block object-cover"
              />
              {/* Clean live game HUD overlay accents */}
              <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-950/85 border border-amber-400/70 text-amber-300 px-2.5 py-1 text-[11px] font-extrabold backdrop-blur-xs">
                  <Gamepad2 className="w-3.5 h-3.5" />
                  3D PBR · D-Pad &amp; WASD
                </span>
                <span className="inline-flex items-center rounded-full bg-emerald-950/85 border border-emerald-400/60 text-emerald-300 px-2.5 py-1 text-[11px] font-bold backdrop-blur-xs">
                  100% Luring
                </span>
              </div>
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/45 to-transparent px-4 pt-8 pb-3 flex items-end justify-between gap-2 text-white">
                <div>
                  <div className="text-xs font-extrabold text-amber-300">
                    5 Arena 3D Interaktif Realistis
                  </div>
                  <div className="text-[11px] text-slate-200">
                    Bengkel K3 · Menara 12m · 5R · Berita Acara · Ruang NOC
                  </div>
                </div>
                <span className="text-[10px] font-semibold text-slate-300 shrink-0">
                  Ilustrasi dihasilkan oleh AI
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5 Mission Quick Preview Strip */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              5 Misi Magang Teknisi TJKT (Peta Terbuka)
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Disarankan mulai dari Misi 1 berurutan, atau ketuk langsung misi mana pun yang ingin kamu latih.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('assessment')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-800 px-3.5 min-h-[40px] text-xs sm:text-sm font-bold cursor-pointer"
          >
            <Award className="w-4 h-4" />
            <span>Uji Kasus Terpadu (5 Soal)</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {MISSIONS.map((m) => {
            const prog = gameState.missions[m.id];
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onStartMission(m.id)}
                className="text-left rounded-2xl border border-slate-200 bg-white hover:border-sky-400 hover:shadow-md p-4 transition-all flex flex-col justify-between gap-3 cursor-pointer"
              >
                <div>
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[11px] font-extrabold uppercase tracking-wide text-sky-700 bg-sky-50 px-2 py-0.5 rounded-md">
                      {m.elementCode}
                    </span>
                    <span className="text-xs font-bold text-amber-500">
                      {prog.completed ? '★'.repeat(prog.bestStars) : 'Baru'}
                    </span>
                  </div>
                  <h3 className="text-sm font-extrabold text-slate-900 mt-2 leading-snug">
                    {m.shortTitle}
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 line-clamp-3 leading-relaxed">
                    {m.subtitle}
                  </p>
                </div>
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-bold">
                  <span className={prog.completed ? 'text-emerald-700' : 'text-slate-500'}>
                    {prog.completed ? `Skor ${prog.bestScore}/100` : 'Siap Dimulai'}
                  </span>
                  <span className="text-sky-700">Main →</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
