import type { GameState, MissionId } from '../types/game';
import { calculateOverallSummary, CMS_METADATA, formatDuration } from './scoring';
import { sanitizeUserName } from './sanitize';

const MISSION_LABELS: Record<MissionId, string> = {
  m1: 'Misi 1 · K3 di Lingkungan Kerja',
  m2: 'Misi 2 · Pencegahan & Kerja Ketinggian',
  m3: 'Misi 3 · Budaya Kerja 5R',
  m4: 'Misi 4 · Pembuatan Laporan Tertulis',
  m5: 'Misi 5 · Peralatan & Konfigurasi TJKT',
};

export function buildTextSummary(state: GameState): string {
  const safeName = sanitizeUserName(state.playerName) || 'Peserta Didik TJKT';
  const summary = calculateOverallSummary(state);
  const nowStr = new Date().toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  const missionIds: MissionId[] = ['m1', 'm2', 'm3', 'm4', 'm5'];
  const lines: string[] = [
    '=== RAPOR KOMPETENSI TEKNISI TJKT ===',
    `Judul Gim   : ${CMS_METADATA.title}`,
    `Sasaran     : ${CMS_METADATA.targetLevel} · ${CMS_METADATA.phaseLabel}`,
    `Nama        : ${safeName}`,
    `Tanggal     : ${nowStr}`,
    `Skor Akhir  : ${summary.overallScore}/100 | Bintang: ${summary.totalStars}/${summary.maxStars}`,
    `Predikat    : ${summary.predicate}`,
    '',
    'Rincian Per Misi:',
  ];

  for (const id of missionIds) {
    const m = state.missions[id];
    const starText = m.completed ? `${m.bestStars}/3 Bintang` : 'Belum tuntas';
    const timeText =
      m.bestTimeSec !== null ? ` (${formatDuration(m.bestTimeSec)})` : '';
    lines.push(
      `- ${MISSION_LABELS[id]}: ${m.bestScore}/100 · ${starText}${timeText}`
    );
  }

  lines.push(
    `- Uji Kasus Terpadu (Lintas a–e): ${
      state.assessment.completed
        ? `${state.assessment.bestScore}/100 (${state.assessment.correctCount}/${state.assessment.totalQuestions} benar)`
        : 'Belum dikerjakan'
    }`
  );

  return lines.join('\n');
}

/**
 * Draws a crisp 960x540 PNG Certificate / Competency Report Card using HTML5 Canvas.
 * Works 100% offline and provides a data URL preview safe inside sandboxed iframes.
 */
export function renderReportCardDataUrl(state: GameState): string | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = 540;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const safeName = sanitizeUserName(state.playerName) || 'Peserta Didik TJKT';
  const summary = calculateOverallSummary(state);
  const nowStr = new Date().toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  // Clean light technical background
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(0, 0, 960, 540);

  // Blueprint subtle grid
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= 960; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 540);
    ctx.stroke();
  }
  for (let y = 0; y <= 540; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(960, y);
    ctx.stroke();
  }

  // Top dark NOC banner
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(0, 0, 960, 112);

  // Safety amber accent bar
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(0, 112, 960, 6);

  // Header badge
  ctx.fillStyle = '#0EA5E9';
  roundRect(ctx, 40, 24, 210, 26, 13);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 12px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('JENJANG SMK · FASE E TJKT', 56, 41);

  // Title
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('KARTU KOMPETENSI TEKNISI TJKT', 40, 82);

  // Date & status on right
  ctx.fillStyle = '#94A3B8';
  ctx.font = '600 13px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`Dicetak lokal · ${nowStr}`, 920, 42);
  ctx.fillStyle = '#FCD34D';
  ctx.font = '700 14px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(CMS_METADATA.title, 920, 80);
  ctx.textAlign = 'left';

  // Left identity & overall score card
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 1.5;
  roundRect(ctx, 40, 140, 340, 355, 16);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#64748B';
  ctx.font = '700 12px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('NAMA PESERTA DIDIK', 64, 174);

  ctx.fillStyle = '#0F172A';
  ctx.font = '800 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(truncateText(safeName, 24), 64, 204);

  // Score highlight box
  ctx.fillStyle = '#0F172A';
  roundRect(ctx, 64, 228, 292, 118, 12);
  ctx.fill();

  ctx.fillStyle = '#94A3B8';
  ctx.font = '600 12px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('SKOR KOMPETENSI KESELURUHAN', 84, 256);

  ctx.fillStyle = '#38BDF8';
  ctx.font = '800 48px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`${summary.overallScore}`, 84, 314);

  ctx.fillStyle = '#94A3B8';
  ctx.font = '700 20px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('/ 100', 176, 314);

  ctx.fillStyle = '#FBBF24';
  ctx.font = '700 16px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`★ ${summary.totalStars}/${summary.maxStars}`, 262, 310);

  // Predicate box
  ctx.fillStyle = '#ECFDF5';
  ctx.strokeStyle = '#6EE7B7';
  roundRect(ctx, 64, 366, 292, 64, 10);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#047857';
  ctx.font = '700 11px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('PREDIKAT KESIAPAN KERJA', 80, 388);
  ctx.fillStyle = '#064E3B';
  ctx.font = '700 14px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(truncateText(summary.predicate, 34), 80, 412);

  // Footer note inside left card
  ctx.fillStyle = '#64748B';
  ctx.font = '500 12px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    `Misi Tuntas: ${summary.completedMissions}/5 · Uji Kasus: ${
      state.assessment.completed ? `${state.assessment.bestScore}/100` : '-'
    }`,
    64,
    468
  );

  // Right breakdown card
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#CBD5E1';
  roundRect(ctx, 404, 140, 516, 355, 16);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#0F172A';
  ctx.font = '800 16px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('RINCIAN PENGUASAAN ELEMEN KOMPETENSI', 428, 174);

  const missionIds: MissionId[] = ['m1', 'm2', 'm3', 'm4', 'm5'];
  missionIds.forEach((id, idx) => {
    const m = state.missions[id];
    const y = 198 + idx * 48;
    ctx.fillStyle = '#334155';
    ctx.font = '600 13px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(MISSION_LABELS[id], 428, y + 14);

    ctx.textAlign = 'right';
    ctx.fillStyle = m.bestScore >= 80 ? '#059669' : '#D97706';
    ctx.font = '700 13px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(
      m.completed ? `${m.bestScore}/100  (${'★'.repeat(m.bestStars)})` : 'Belum tuntas',
      896,
      y + 14
    );
    ctx.textAlign = 'left';

    // Progress bar track
    ctx.fillStyle = '#E2E8F0';
    roundRect(ctx, 428, y + 23, 468, 10, 5);
    ctx.fill();

    // Progress bar fill
    const fillW = Math.max(0, Math.min(468, (m.bestScore / 100) * 468));
    if (fillW > 0) {
      ctx.fillStyle = m.bestScore >= 80 ? '#10B981' : '#F59E0B';
      roundRect(ctx, 428, y + 23, fillW, 10, 5);
      ctx.fill();
    }
  });

  // Assessment bar
  const evalY = 442;
  ctx.fillStyle = '#1E293B';
  ctx.font = '700 13px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('Uji Kasus Terpadu (5 Soal Lintas Elemen a–e)', 428, evalY + 14);
  ctx.textAlign = 'right';
  ctx.fillStyle = state.assessment.completed ? '#0284C7' : '#64748B';
  ctx.fillText(
    state.assessment.completed
      ? `${state.assessment.bestScore}/100 (${state.assessment.correctCount}/${state.assessment.totalQuestions})`
      : 'Belum dikerjakan',
    896,
    evalY + 14
  );
  ctx.textAlign = 'left';

  ctx.fillStyle = '#E2E8F0';
  roundRect(ctx, 428, evalY + 23, 468, 10, 5);
  ctx.fill();
  if (state.assessment.completed && state.assessment.bestScore > 0) {
    ctx.fillStyle = '#0EA5E9';
    roundRect(
      ctx,
      428,
      evalY + 23,
      (state.assessment.bestScore / 100) * 468,
      10,
      5
    );
    ctx.fill();
  }

  // Bottom bar
  ctx.fillStyle = '#64748B';
  ctx.font = '500 11px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    'Bahan Ajar Digital Interaktif · Ruang Murid · Privasi Terjaga (Data Hanya Diproses Lokal di Perangkat)',
    40,
    522
  );

  return canvas.toDataURL('image/png');
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function truncateText(text: string, max: number): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1)}…`;
}
