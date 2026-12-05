import React from 'react';
import {
  ArrowRight,
  BookOpen,
  Clock,
  Compass,
  Shield,
  Star,
  Target,
  Touchpad,
} from 'lucide-react';
import { MISSIONS } from '../../data/curriculum';
import type { ScreenId } from '../../types/game';

interface GuidePageProps {
  onNavigate: (screen: ScreenId) => void;
  onOpenSop: () => void;
}

export const GuidePage: React.FC<GuidePageProps> = ({
  onNavigate,
  onOpenSop,
}) => {
  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-7 shadow-xs">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 border border-sky-200 text-sky-800 px-3 py-1 text-xs font-bold">
          <Compass className="w-3.5 h-3.5" />
          Panduan &amp; Capaian Pembelajaran
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
          Cara Bermain Misi Teknisi TJKT
        </h1>
        <p className="text-sm text-slate-600 mt-1.5 leading-relaxed max-w-3xl">
          Gim edukasi ini dirancang untuk melatih <strong>Kecakapan Kerja Dasar (Basic Job Skills), K3, Budaya Kerja 5R, Laporan Tertulis, serta Penggunaan &amp; Konfigurasi Peralatan TJKT</strong> secara mandiri di ponsel, tablet, laptop, maupun papan interaktif kelas (IFP).
        </p>

        {/* 4 Core Mechanics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mt-5">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <Touchpad className="w-6 h-6 text-sky-600" />
            <h2 className="text-sm font-extrabold text-slate-900 mt-2">
              Kontrol Karakter 3D (D-Pad &amp; WASD)
            </h2>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              Jalankan teknisi 3D memakai <strong>D-Pad layar</strong> atau <strong>WASD/Panah</strong>, tekan <strong>[A]/E</strong> untuk interaksi, dan tahan <strong>[B]/F</strong> untuk menyemprot APAR CO2, mengait harness, atau memakai blower 5R. Tersedia tombol <strong>Mode Hemat Grafis</strong> untuk HP.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <Shield className="w-6 h-6 text-emerald-600" />
            <h2 className="text-sm font-extrabold text-slate-900 mt-2">
              Perisai K3 (3 Integritas)
            </h2>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              Setiap kesalahan prosedur keselamatan mengurangi 1 Perisai K3 disertai penjelasan K3 instan. Jika habis, kamu cukup mengulang tahap aktif tanpa kehilangan misi lain.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <Clock className="w-6 h-6 text-amber-600" />
            <h2 className="text-sm font-extrabold text-slate-900 mt-2">
              Target Waktu &amp; 3 Bintang
            </h2>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              Selesaikan misi dalam waktu target dengan akurasi tinggi dan minimal 2 Perisai K3 tersisa untuk meraih <strong>Bintang 3 (★★★)</strong>. Melewati target waktu tetap bisa menuntaskan misi.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <BookOpen className="w-6 h-6 text-indigo-600" />
            <h2 className="text-sm font-extrabold text-slate-900 mt-2">
              Buku Saku SOP Kapan Saja
            </h2>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              Lupa warna rambu ISO 7010 atau subnet VLAN? Tekan tombol <strong>Buku Saku</strong> di bilah atas kapan pun tanpa mereset progres misi.
            </p>
          </div>
        </div>
      </div>

      {/* Curriculum Scope Mapping */}
      <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-7 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <Target className="w-5 h-5 text-sky-600" />
          <h2 className="text-lg font-extrabold text-slate-900">
            Peta Cakupan Materi (Elemen a – e)
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {MISSIONS.map((m) => (
            <div
              key={m.id}
              className="rounded-2xl border border-slate-200 p-4 bg-slate-50/60"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-sky-800 bg-sky-100 px-2.5 py-0.5 rounded-full">
                  {m.dayLabel} · {m.elementCode}
                </span>
                <span className="text-xs font-bold text-slate-500 inline-flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                  Maks. 3 Bintang
                </span>
              </div>
              <h3 className="text-sm sm:text-base font-extrabold text-slate-900 mt-2">
                {m.title}
              </h3>
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {m.topics.map((topic) => (
                  <li
                    key={topic}
                    className="text-xs font-semibold bg-white border border-slate-200 text-slate-700 px-2.5 py-1 rounded-lg"
                  >
                    {topic}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={onOpenSop}
            className="inline-flex items-center gap-2 rounded-xl border border-sky-200 bg-sky-50 hover:bg-sky-100 text-sky-900 px-4 min-h-[44px] text-sm font-bold cursor-pointer"
          >
            <BookOpen className="w-4 h-4" />
            <span>Buka Buku Saku SOP</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('map')}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white px-5 min-h-[44px] text-sm font-extrabold cursor-pointer"
          >
            <span>Lanjut ke Peta 5 Misi</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
