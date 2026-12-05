import React, { useEffect, useState } from 'react';
import { BookOpen, CheckCircle2, ShieldAlert, X } from 'lucide-react';
import { SOP_HANDBOOK } from '../../data/curriculum';
import type { MissionId } from '../../types/game';

interface SopDrawerProps {
  open: boolean;
  initialTab?: MissionId;
  onClose: () => void;
}

export const SopDrawer: React.FC<SopDrawerProps> = ({
  open,
  initialTab = 'm1',
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<MissionId>(initialTab);

  useEffect(() => {
    if (open) {
      setActiveTab(initialTab);
    }
  }, [open, initialTab]);

  if (!open) return null;

  const current =
    SOP_HANDBOOK.find((s) => s.id === activeTab) ?? SOP_HANDBOOK[0];

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Buku Saku SOP Teknisi TJKT"
    >
      <div className="w-full max-w-xl bg-white h-full shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-sky-500/20 border border-sky-400/40 flex items-center justify-center text-sky-300">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold leading-tight">
                Buku Saku SOP Teknisi TJKT
              </h2>
              <p className="text-xs text-slate-300">
                Referensi ringkas — progres misimu tetap aman saat membuka panel ini.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-200 cursor-pointer"
            aria-label="Tutup Buku Saku"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="border-b border-slate-200 bg-slate-50 px-3 py-2 flex flex-wrap gap-1.5">
          {SOP_HANDBOOK.map((sec) => {
            const active = sec.id === activeTab;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => setActiveTab(sec.id)}
                className={`px-3 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer min-h-[38px] ${
                  active
                    ? 'bg-sky-600 text-white shadow-xs'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {sec.code}
              </button>
            );
          })}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          <div>
            <span className="inline-block text-xs font-bold uppercase tracking-wider text-sky-700 bg-sky-50 border border-sky-200 px-2.5 py-0.5 rounded-full">
              {current.code}
            </span>
            <h3 className="text-xl font-extrabold text-slate-900 mt-2">
              {current.title}
            </h3>
            <p className="text-sm text-slate-600 mt-1 leading-relaxed">
              {current.summary}
            </p>
          </div>

          <div className="space-y-3">
            {current.keyPoints.map((kp) => (
              <div
                key={kp.heading}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
              >
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-sm font-bold text-slate-900">
                      {kp.heading}
                    </div>
                    <p className="text-xs sm:text-sm text-slate-700 mt-1 leading-relaxed">
                      {kp.detail}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-extrabold uppercase tracking-wide text-amber-800">
                Prinsip Emas Lapangan
              </div>
              <p className="text-sm font-semibold text-amber-950 mt-0.5">
                {current.goldenRule}
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-slate-200 px-5 py-3 bg-slate-50 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-slate-900 hover:bg-slate-800 text-white px-5 min-h-[44px] text-sm font-bold cursor-pointer"
          >
            Kembali ke Aktivitas
          </button>
        </div>
      </div>
    </div>
  );
};
