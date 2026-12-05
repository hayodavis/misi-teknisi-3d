import React from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Cpu,
  Lock,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import type { ScreenId } from '../../types/game';
import { CMS_METADATA } from '../../utils/scoring';

interface AboutPageProps {
  onNavigate: (screen: ScreenId) => void;
}

/**
 * Halaman Belakang — Tentang & Kredit Kreator.
 * Sesuai aturan Ruang Murid, nama kreator dan instansi hanya ditampilkan di sini.
 */
export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <span className="inline-block text-xs font-extrabold uppercase tracking-wider text-sky-700 bg-sky-50 border border-sky-200 px-3 py-0.5 rounded-full">
              Tentang Bahan Ajar &amp; Kredit Kreator
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1.5">
              {CMS_METADATA.title}
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              {CMS_METADATA.targetLevel} · {CMS_METADATA.phaseLabel} · Tipe Media: Gim Edukasi Interaktif
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 px-4 min-h-[44px] text-sm font-bold shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Beranda</span>
          </button>
        </div>

        {/* Creator Card */}
        <div className="rounded-2xl border-2 border-slate-900 bg-slate-900 text-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-400/20 border border-amber-400/40 flex items-center justify-center text-amber-300 shrink-0">
              <UserCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Kreator &amp; Pengembang Bahan Ajar
              </div>
              <div className="text-lg sm:text-xl font-extrabold text-white mt-0.5">
                {CMS_METADATA.creatorName}
              </div>
              <div className="text-sm font-semibold text-sky-300">
                {CMS_METADATA.creatorInstitution}
              </div>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 px-3 py-1 text-xs font-bold text-emerald-300 self-start sm:self-center">
            <CheckCircle2 className="w-4 h-4" />
            Standar Ruang Murid
          </span>
        </div>

        {/* Technical & Licensing Specs */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-1.5">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            <h2 className="text-sm font-extrabold text-slate-900">
              Keaslian Aset &amp; Lisensi
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Seluruh dunia 3D PBR interaktif (Three.js + RoomEnvironment luring), karakter teknisi 3D, rambu K3 ISO 7010, simulasi perangkat vendor-neutral, dan efek suara Web Audio API dibuat secara orisinal tanpa merek komersial. Ilustrasi studio 3D pada gambar sampul dan laman muka dihasilkan oleh AI dengan tipografi &amp; simbol teknis vektor terverifikasi. Ikon UI memakai Lucide (ISC) serta font lokal Plus Jakarta Sans &amp; JetBrains Mono (OFL).
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-1.5">
            <Lock className="w-5 h-5 text-sky-600" />
            <h2 className="text-sm font-extrabold text-slate-900">
              Privasi Murid (UU PDP)
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Aplikasi tidak meminta login, tidak mengumpulkan data pribadi ke server eksternal, dan memproses nama opsional untuk Kartu Hasil sepenuhnya secara lokal di perangkat peserta didik.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-1.5">
            <Cpu className="w-5 h-5 text-indigo-600" />
            <h2 className="text-sm font-extrabold text-slate-900">
              100% Luring &amp; Ramah Iframe
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Dirancang berjalan mulus secara daring di dalam iframe Ruang Murid maupun luring penuh pada aplikasi Sumber Belajar Offline, tanpa panggilan API atau CDN eksternal.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
