import React, { useState } from 'react';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  ClipboardCheck,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { ASSESSMENT_QUESTIONS } from '../../data/assessmentData';
import type { ScreenId } from '../../types/game';
import { sound } from '../../utils/sound';

interface AssessmentPageProps {
  onComplete: (result: {
    score: number;
    correctCount: number;
    totalQuestions: number;
    answers: Record<string, string>;
  }) => void;
  onNavigate: (screen: ScreenId) => void;
}

export const AssessmentPage: React.FC<AssessmentPageProps> = ({
  onComplete,
  onNavigate,
}) => {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const answeredCount = Object.keys(answers).length;
  const total = ASSESSMENT_QUESTIONS.length;

  const handleSelect = (qId: string, optId: string) => {
    if (submitted) return;
    sound.play('click');
    setAnswers((prev) => ({ ...prev, [qId]: optId }));
  };

  const handleSubmit = () => {
    if (answeredCount < total) return;
    let correctCount = 0;
    for (const q of ASSESSMENT_QUESTIONS) {
      const picked = answers[q.id];
      const opt = q.options.find((o) => o.id === picked);
      if (opt?.correct) correctCount += 1;
    }
    const score = Math.round((correctCount / total) * 100);
    setSubmitted(true);
    sound.play(score >= 80 ? 'missionComplete' : 'correct');
    onComplete({ score, correctCount, totalQuestions: total, answers });
  };

  const handleReset = () => {
    sound.play('click');
    setAnswers({});
    setSubmitted(false);
  };

  const correctCount = submitted
    ? ASSESSMENT_QUESTIONS.filter((q) => {
        const opt = q.options.find((o) => o.id === answers[q.id]);
        return opt?.correct;
      }).length
    : 0;
  const finalScore = submitted ? Math.round((correctCount / total) * 100) : 0;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('map')}
            className="w-10 h-10 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 flex items-center justify-center text-slate-700 cursor-pointer"
            aria-label="Kembali ke Peta Misi"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <span className="inline-flex items-center gap-1 text-xs font-extrabold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full">
              <ClipboardCheck className="w-3.5 h-3.5" />
              Evaluasi Studi Kasus Terpadu · Lintas Elemen a–e
            </span>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-0.5">
              Uji Keputusan Teknisi TJKT
            </h1>
          </div>
        </div>
        <div className="text-xs font-bold bg-slate-100 text-slate-700 px-3 py-2 rounded-xl">
          Terjawab: {answeredCount}/{total}
        </div>
      </div>

      {/* Result Banner */}
      {submitted && (
        <div className="rounded-2xl border-2 border-indigo-300 bg-indigo-50 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-extrabold uppercase tracking-wider text-indigo-700">
              Hasil Uji Kasus Terpadu
            </div>
            <div className="text-2xl font-extrabold text-slate-900 mt-0.5">
              Skor {finalScore}/100 ({correctCount} dari {total} kasus tepat)
            </div>
            <p className="text-xs sm:text-sm text-slate-700 mt-1">
              Tinjau pembahasan setiap kasus di bawah ini, lalu buka Rapor Kompetensi untuk melihat rekomendasi pengulangan dan Kartu Hasil PNG.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 px-4 min-h-[44px] text-sm font-bold cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Ulangi</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('report')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white px-5 min-h-[44px] text-sm font-extrabold cursor-pointer"
            >
              <Award className="w-4 h-4 text-amber-400" />
              <span>Lihat Rapor &amp; Kartu</span>
            </button>
          </div>
        </div>
      )}

      {/* Questions list */}
      <div className="space-y-4">
        {ASSESSMENT_QUESTIONS.map((q) => {
          const pickedId = answers[q.id];
          const pickedOpt = q.options.find((o) => o.id === pickedId);
          return (
            <div
              key={q.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-sky-800 bg-sky-50 border border-sky-200 px-2.5 py-0.5 rounded-full">
                  {q.elementCode}
                </span>
                {submitted && pickedOpt && (
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-extrabold px-2.5 py-0.5 rounded-full ${
                      pickedOpt.correct
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {pickedOpt.correct ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" /> Tepat
                      </>
                    ) : (
                      <>
                        <XCircle className="w-3.5 h-3.5" /> Perlu Ditinjau
                      </>
                    )}
                  </span>
                )}
              </div>

              <h2 className="text-base font-extrabold text-slate-900">
                {q.title}
              </h2>
              <p className="text-sm text-slate-700 leading-relaxed">
                {q.caseText}
              </p>

              <div className="space-y-2 pt-1">
                {q.options.map((opt) => {
                  const selected = pickedId === opt.id;
                  let style =
                    'border-slate-200 bg-slate-50/70 hover:border-sky-400 text-slate-800';
                  if (!submitted && selected) {
                    style =
                      'border-sky-600 bg-sky-50 text-sky-950 ring-2 ring-sky-200';
                  } else if (submitted && opt.correct) {
                    style =
                      'border-emerald-500 bg-emerald-50 text-emerald-950';
                  } else if (submitted && selected && !opt.correct) {
                    style = 'border-rose-400 bg-rose-50 text-rose-950';
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={submitted}
                      onClick={() => handleSelect(q.id, opt.id)}
                      className={`w-full text-left rounded-xl border p-3.5 min-h-[44px] text-xs sm:text-sm font-semibold transition-all flex items-start gap-2.5 cursor-pointer disabled:cursor-default ${style}`}
                    >
                      <span className="w-6 h-6 rounded-full border border-current flex items-center justify-center text-xs font-extrabold uppercase shrink-0 mt-0.5">
                        {opt.id}
                      </span>
                      <span className="leading-relaxed">{opt.label}</span>
                    </button>
                  );
                })}
              </div>

              {submitted && (
                <div className="rounded-xl border border-sky-200 bg-sky-50/80 p-3.5 text-xs sm:text-sm text-sky-950">
                  <strong>Pembahasan:</strong> {q.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Submit bar */}
      {!submitted && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs sm:text-sm text-slate-600">
            {answeredCount < total
              ? `Jawab semua ${total} studi kasus terlebih dahulu (${total - answeredCount} soal tersisa).`
              : 'Semua kasus sudah dijawab. Tekan tombol untuk memeriksa hasil dan pembahasan.'}
          </p>
          <button
            type="button"
            disabled={answeredCount < total}
            onClick={handleSubmit}
            className="rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 disabled:text-slate-500 text-white px-6 min-h-[46px] text-sm font-extrabold shadow-xs cursor-pointer disabled:cursor-not-allowed"
          >
            Periksa Hasil Uji Kasus
          </button>
        </div>
      )}
    </div>
  );
};
