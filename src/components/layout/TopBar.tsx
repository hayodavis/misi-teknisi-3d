import React from 'react';
import {
  Award,
  BookOpen,
  Compass,
  Home,
  Info,
  ShieldCheck,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { ScreenId } from '../../types/game';

interface TopBarProps {
  currentScreen: ScreenId;
  totalStars: number;
  maxStars: number;
  muted: boolean;
  onNavigate: (screen: ScreenId) => void;
  onOpenSop: () => void;
  onToggleMute: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  currentScreen,
  totalStars,
  maxStars,
  muted,
  onNavigate,
  onOpenSop,
  onToggleMute,
}) => {
  const navBtn = (screen: ScreenId, label: string, Icon: React.ElementType) => {
    const active = currentScreen === screen;
    return (
      <button
        type="button"
        onClick={() => onNavigate(screen)}
        className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 sm:px-3 min-h-[42px] text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
          active
            ? 'bg-slate-900 text-white shadow-sm'
            : 'text-slate-700 hover:bg-slate-100'
        }`}
        aria-current={active ? 'page' : undefined}
      >
        <Icon className="w-4 h-4 shrink-0" />
        <span className="hidden md:inline">{label}</span>
      </button>
    );
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="h-1 bg-safety-stripe w-full" aria-hidden="true" />
      <div className="mx-auto max-w-6xl px-3 sm:px-5 py-2 flex items-center justify-between gap-2">
        {/* Brand button */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2 text-left min-h-[42px] cursor-pointer group"
        >
          <div className="w-9 h-9 rounded-xl bg-slate-900 flex items-center justify-center text-amber-400 shadow-sm shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div className="leading-tight">
            <div className="text-xs sm:text-sm font-extrabold text-slate-900 tracking-tight">
              Misi Teknisi TJKT
            </div>
            <div className="text-[11px] font-semibold text-sky-700 hidden sm:block">
              K3 · 5R · Laporan · Peralatan
            </div>
          </div>
        </button>

        {/* Primary nav */}
        <nav className="flex items-center gap-1 sm:gap-1.5" aria-label="Navigasi Utama">
          {navBtn('home', 'Beranda', Home)}
          {navBtn('map', 'Peta Misi', Compass)}
          {navBtn('report', 'Rapor', Award)}
          {navBtn('about', 'Tentang', Info)}
        </nav>

        {/* Utility actions */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <div
            className="hidden sm:inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-1 text-xs font-bold text-amber-800"
            title="Total Bintang Terkumpul"
          >
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
            <span>
              {totalStars}/{maxStars}
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenSop}
            className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white px-2.5 sm:px-3 min-h-[42px] text-xs sm:text-sm font-bold shadow-sm transition-colors cursor-pointer"
            title="Buka Buku Saku SOP Ringkas"
          >
            <BookOpen className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">Buku Saku</span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            className="inline-flex items-center justify-center w-[42px] h-[42px] rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 transition-colors cursor-pointer"
            aria-label={muted ? 'Aktifkan Suara' : 'Matikan Suara'}
            title={muted ? 'Suara Nonaktif — Ketuk untuk Mengaktifkan' : 'Suara Aktif — Ketuk untuk Membisukan'}
          >
            {muted ? <VolumeX className="w-4 h-4 text-rose-600" /> : <Volume2 className="w-4 h-4 text-emerald-600" />}
          </button>
        </div>
      </div>
    </header>
  );
};
