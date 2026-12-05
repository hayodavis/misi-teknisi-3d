import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Award,
  Check,
  ClipboardCopy,
  Download,
  Image as ImageIcon,
  RefreshCw,
  RotateCcw,
  Star,
  Trash2,
} from 'lucide-react';
import { MISSIONS } from '../../data/curriculum';
import type { GameState, MissionId, ScreenId } from '../../types/game';
import {
  buildTextSummary,
  renderReportCardDataUrl,
} from '../../utils/reportCardCanvas';
import { sanitizeUserName } from '../../utils/sanitize';
import {
  calculateOverallSummary,
  getWeakMissionIds,
} from '../../utils/scoring';
import { ConfirmModal } from '../layout/ConfirmModal';

interface ReportPageProps {
  gameState: GameState;
  onUpdatePlayerName: (name: string) => void;
  onStartMission: (id: MissionId) => void;
  onNavigate: (screen: ScreenId) => void;
  onResetAllProgress: () => void;
}

export const ReportPage: React.FC<ReportPageProps> = ({
  gameState,
  onUpdatePlayerName,
  onStartMission,
  onNavigate,
  onResetAllProgress,
}) => {
  const [nameDraft, setNameDraft] = useState(gameState.playerName);
  const [cardUrl, setCardUrl] = useState<string | null>(() =>
    renderReportCardDataUrl(gameState)
  );
  const [copiedMsg, setCopiedMsg] = useState<string | null>(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const summary = useMemo(
    () => calculateOverallSummary(gameState),
    [gameState]
  );
  const weakMissionIds = useMemo(
    () => getWeakMissionIds(gameState, 80),
    [gameState]
  );
  const textSummary = useMemo(() => buildTextSummary(gameState), [gameState]);

  const handleApplyName = () => {
    const clean = sanitizeUserName(nameDraft);
    setNameDraft(clean);
    onUpdatePlayerName(clean);
    const updatedState: GameState = { ...gameState, playerName: clean };
    setCardUrl(renderReportCardDataUrl(updatedState));
  };

  const handleRefreshCard = () => {
    const clean = sanitizeUserName(nameDraft);
    const updatedState: GameState = { ...gameState, playerName: clean };
    onUpdatePlayerName(clean);
    setCardUrl(renderReportCardDataUrl(updatedState));
  };

  const handleDownloadCard = () => {
    if (!cardUrl) return;
    try {
      const link = document.createElement('a');
      link.href = cardUrl;
      link.download = 'kartu-kompetensi-teknisi-tjkt.png';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch {
      // Fallback: preview image is already visible on screen for right-click / long-press save
    }
  };

  const handleCopyText = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(textSummary);
        setCopiedMsg('Ringkasan berhasil disalin ke papan klip!');
        setTimeout(() => setCopiedMsg(null), 3000);
        return;
      }
    } catch {
      // Fall through to iframe-safe textarea selection fallback
    }
    if (textareaRef.current) {
      textareaRef.current.focus();
      textareaRef.current.select();
      setCopiedMsg(
        'Teks sudah dipilih otomatis — tekan Ctrl+C (atau Salin) untuk menyalin di mode iframe.'
      );
      setTimeout(() => setCopiedMsg(null), 4000);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Competency Overview */}
      <section className="rounded-3xl border border-slate-200 bg-white overflow-hidden shadow-xs">
        <div className="bg-slate-900 text-white p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 border border-amber-400/40 text-amber-300 px-3 py-0.5 text-xs font-extrabold">
              <Award className="w-3.5 h-3.5" />
              Rapor Kompetensi Teknisi TJKT
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold mt-1.5">
              {summary.predicate}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              Misi Tuntas: {summary.completedMissions}/5 · Bintang: ★ {summary.totalStars}/{summary.maxStars} · Uji Kasus Terpadu:{' '}
              {gameState.assessment.completed
                ? `${gameState.assessment.bestScore}/100`
                : 'Belum dikerjakan'}
            </p>
          </div>
          <div className="rounded-2xl bg-slate-800 border border-slate-700 px-5 py-3 text-center shrink-0">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Skor Akhir
            </div>
            <div className="text-4xl font-extrabold text-sky-400">
              {summary.overallScore}
              <span className="text-base text-slate-400">/100</span>
            </div>
          </div>
        </div>

        {/* Breakdown per element */}
        <div className="p-5 sm:p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {MISSIONS.map((m) => {
              const prog = gameState.missions[m.id];
              const strong = prog.completed && prog.bestScore >= 80;
              return (
                <div
                  key={m.id}
                  className="rounded-2xl border border-slate-200 p-4 flex items-center justify-between gap-3 bg-slate-50/60"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-extrabold text-sky-800 bg-sky-100 px-2 py-0.5 rounded-md">
                        {m.elementCode}
                      </span>
                      <span className="text-xs font-bold text-amber-500 inline-flex items-center gap-0.5">
                        {[1, 2, 3].map((s) => (
                          <Star
                            key={s}
                            className={`w-3.5 h-3.5 ${
                              s <= prog.bestStars
                                ? 'fill-amber-400 text-amber-500'
                                : 'fill-slate-200 text-slate-300'
                            }`}
                          />
                        ))}
                      </span>
                    </div>
                    <div className="text-sm font-extrabold text-slate-900 mt-1 truncate">
                      {m.shortTitle}
                    </div>
                    <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden mt-2">
                      <div
                        className={`h-full rounded-full ${
                          strong ? 'bg-emerald-500' : 'bg-amber-500'
                        }`}
                        style={{ width: `${prog.bestScore}%` }}
                      />
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div
                      className={`text-lg font-extrabold ${
                        strong ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      {prog.bestScore}
                    </div>
                    <div className="text-[11px] text-slate-500">/100</div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Adaptive Repeat Recommendations (< 80%) */}
          {weakMissionIds.length > 0 ? (
            <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 space-y-2.5">
              <div className="flex items-start gap-2.5">
                <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-sm font-extrabold text-amber-950">
                    Rekomendasi Penguatan Otomatis (Skor &lt; 80%)
                  </h2>
                  <p className="text-xs sm:text-sm text-amber-900 mt-0.5">
                    Agar kompetensimu tuntas optimal di semua elemen, latih ulang misi berikut:
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                {weakMissionIds.map((id) => {
                  const meta = MISSIONS.find((m) => m.id === id);
                  if (!meta) return null;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onStartMission(id)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-amber-300 hover:bg-amber-100 text-amber-950 px-3.5 min-h-[40px] text-xs font-extrabold cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Latih {meta.shortTitle}</span>
                    </button>
                  );
                })}
                {!gameState.assessment.completed && (
                  <button
                    type="button"
                    onClick={() => onNavigate('assessment')}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 min-h-[40px] text-xs font-extrabold cursor-pointer"
                  >
                    <span>Kerjakan Uji Kasus Terpadu</span>
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-4 text-sm font-bold text-emerald-900">
              Luar biasa! Seluruh 5 elemen kompetensi telah mencapai skor minimal 80/100.
            </div>
          )}
        </div>
      </section>

      {/* Canvas PNG Card + Iframe-safe Copyable Summary */}
      <section className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <ImageIcon className="w-5 h-5 text-sky-600" />
              <span>Kartu Hasil Belajar PNG &amp; Ringkasan Teks</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              Nama bersifat <strong>opsional</strong> dan hanya diproses secara lokal di perangkatmu (tidak dikirim ke server mana pun).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={nameDraft}
              onChange={(e) => setNameDraft(e.target.value)}
              placeholder="Nama peserta didik (opsional)..."
              maxLength={48}
              className="rounded-xl border border-slate-300 bg-slate-50 px-3.5 min-h-[44px] text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500 w-full sm:w-64"
              aria-label="Nama peserta didik opsional untuk kartu hasil"
            />
            <button
              type="button"
              onClick={handleApplyName}
              className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white px-4 min-h-[44px] text-xs sm:text-sm font-bold cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Perbarui Kartu</span>
            </button>
          </div>
        </div>

        {/* Live Canvas PNG Preview (Iframe Download Fallback Included) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-7 space-y-3">
            {cardUrl ? (
              <div className="rounded-2xl border border-slate-200 overflow-hidden bg-slate-100 shadow-xs">
                <img
                  src={cardUrl}
                  alt="Pratinjau Kartu Kompetensi Teknisi TJKT"
                  className="w-full h-auto block"
                />
              </div>
            ) : (
              <button
                type="button"
                onClick={handleRefreshCard}
                className="w-full rounded-2xl border-2 border-dashed border-slate-300 p-8 text-sm font-bold text-slate-600 cursor-pointer"
              >
                Ketuk untuk membuat pratinjau Kartu Hasil PNG
              </button>
            )}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[11px] text-slate-500">
                Tips mode iframe/HP: jika tombol unduh dibatasi peramban, kamu dapat klik kanan atau tekan tahan gambar kartu di atas untuk menyimpannya.
              </p>
              <button
                type="button"
                onClick={handleDownloadCard}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white px-4 min-h-[42px] text-xs sm:text-sm font-bold cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Unduh Kartu PNG</span>
              </button>
            </div>
          </div>

          {/* Copyable Text Summary */}
          <div className="lg:col-span-5 space-y-2.5">
            <label
              htmlFor="report-text-summary"
              className="block text-xs font-extrabold uppercase tracking-wide text-slate-600"
            >
              Ringkasan Teks Siap Salin
            </label>
            <textarea
              id="report-text-summary"
              ref={textareaRef}
              readOnly
              value={textSummary}
              rows={12}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 font-mono text-xs text-slate-800 leading-relaxed focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleCopyText}
                className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 hover:bg-sky-100 text-sky-900 px-4 min-h-[42px] text-xs sm:text-sm font-bold cursor-pointer"
              >
                {copiedMsg ? (
                  <Check className="w-4 h-4 text-emerald-600" />
                ) : (
                  <ClipboardCopy className="w-4 h-4" />
                )}
                <span>Salin Ringkasan</span>
              </button>

              <button
                type="button"
                onClick={() => setShowResetConfirm(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-800 px-3.5 min-h-[42px] text-xs font-bold cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>Reset Progres</span>
              </button>
            </div>
            {copiedMsg && (
              <p className="text-xs font-semibold text-emerald-700" role="status">
                {copiedMsg}
              </p>
            )}
          </div>
        </div>
      </section>

      <ConfirmModal
        open={showResetConfirm}
        title="Reset Seluruh Progres Belajar?"
        message="Semua skor misi, bintang, dan hasil uji kasus pada perangkat ini akan dikembalikan ke nol. Tindakan ini tidak dapat dibatalkan."
        confirmLabel="Ya, Reset Progres"
        cancelLabel="Batal"
        danger
        onConfirm={() => {
          setShowResetConfirm(false);
          onResetAllProgress();
          setNameDraft('');
          setCardUrl(null);
        }}
        onCancel={() => setShowResetConfirm(false)}
      />
    </div>
  );
};
