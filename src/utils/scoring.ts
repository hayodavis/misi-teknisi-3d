import type { GameState, MissionId, MissionProgress } from '../types/game';

export const CMS_METADATA = {
  title: 'K3, Budaya Kerja 5R & Peralatan TJKT: Misi Teknisi',
  hookQuestion:
    'Siapkah kamu menjaga K3, 5R, dan jaringan TJKT tanpa satu pun insiden?',
  description:
    'Pernah membayangkan mengendalikan langsung karakter teknisi jaringan 3D tanpa satu pun insiden kerja? Di gim aksi eksplorasi 3D ini, kamu menjalankan sosok teknisi memakai tombol D-Pad/WASD dan tombol aksi untuk menuntaskan lima misi nyata: memadamkan api rak server dengan APAR CO2 3D, memasang rambu ISO 7010 & memanjat menara antena 12 meter, menerapkan budaya 5R di bengkel, mengumpulkan bukti untuk laporan tertulis, hingga menyalakan OS, Router, Switch, Virtualisasi, dan Server sampai paket data 3D meluncur lancar. Dilengkapi Buku Saku SOP, Perisai K3, Mode Hemat Grafis, dan Kartu Kompetensi digital!',
  creatorName: 'Davis Nur Iqbal Rifandi, S.Pd',
  creatorInstitution: 'SMK Negeri 1 Turen',
  targetLevel: 'Jenjang SMK',
  phaseLabel: 'Fase E · Program Keahlian TJKT',
} as const;

export const MAX_SHIELDS = 3;

export function createInitialMissionProgress(): MissionProgress {
  return {
    completed: false,
    bestScore: 0,
    bestStars: 0,
    bestTimeSec: null,
    shieldsLeft: MAX_SHIELDS,
    attempts: 0,
  };
}

export function createInitialGameState(): GameState {
  return {
    playerName: '',
    missions: {
      m1: createInitialMissionProgress(),
      m2: createInitialMissionProgress(),
      m3: createInitialMissionProgress(),
      m4: createInitialMissionProgress(),
      m5: createInitialMissionProgress(),
    },
    assessment: {
      completed: false,
      bestScore: 0,
      correctCount: 0,
      totalQuestions: 5,
      answers: {},
    },
    muted: false,
  };
}

export interface MissionOutcomeInput {
  accuracyRatio: number; // 0..1
  shieldsLeft: number; // 0..3
  elapsedSec: number;
  targetTimeSec: number;
}

export interface MissionOutcomeResult {
  score: number; // 0..100
  stars: number; // 1..3
  withinTargetTime: boolean;
  timeBonus: number;
}

/**
 * Computes mission score (0-100) and star rating (1-3):
 * - Base accuracy up to 80 pts
 * - Safety Shield integrity up to 15 pts (5 pts per remaining shield)
 * - Target Time bonus: +5 pts if finished within targetTimeSec
 * Star criteria:
 * - 3 stars: score >= 90 && shieldsLeft >= 2 && withinTargetTime
 * - 2 stars: score >= 78 && shieldsLeft >= 1
 * - 1 star: completed mission (minimum 60 floor upon finishing all stages)
 */
export function calculateMissionOutcome(
  input: MissionOutcomeInput
): MissionOutcomeResult {
  const clampedRatio = Math.max(0, Math.min(1, input.accuracyRatio));
  const clampedShields = Math.max(0, Math.min(MAX_SHIELDS, input.shieldsLeft));
  const withinTargetTime = input.elapsedSec <= input.targetTimeSec;
  const timeBonus = withinTargetTime ? 5 : 0;

  const rawScore = Math.round(clampedRatio * 80 + clampedShields * 5 + timeBonus);
  const score = Math.max(60, Math.min(100, rawScore));

  let stars = 1;
  if (score >= 90 && clampedShields >= 2 && withinTargetTime) {
    stars = 3;
  } else if (score >= 78 && clampedShields >= 1) {
    stars = 2;
  }

  return { score, stars, withinTargetTime, timeBonus };
}

export function calculateOverallSummary(state: GameState): {
  completedMissions: number;
  totalStars: number;
  maxStars: number;
  averageMissionScore: number;
  overallScore: number;
  predicate: string;
} {
  const missionIds: MissionId[] = ['m1', 'm2', 'm3', 'm4', 'm5'];
  const completedMissions = missionIds.filter(
    (id) => state.missions[id].completed
  ).length;
  const totalStars = missionIds.reduce(
    (sum, id) => sum + state.missions[id].bestStars,
    0
  );
  const totalMissionScore = missionIds.reduce(
    (sum, id) => sum + state.missions[id].bestScore,
    0
  );
  const averageMissionScore = Math.round(totalMissionScore / missionIds.length);

  // Overall score combines 80% 5-mission mastery + 20% integrated assessment
  const overallScore = state.assessment.completed
    ? Math.round(averageMissionScore * 0.8 + state.assessment.bestScore * 0.2)
    : averageMissionScore;

  let predicate = 'Calon Teknisi Pemula';
  if (completedMissions === 5 && overallScore >= 90 && state.assessment.completed) {
    predicate = 'Teknisi TJKT Siap Industri (Sangat Kompeten)';
  } else if (completedMissions >= 4 && overallScore >= 80) {
    predicate = 'Teknisi Muda Andal (Kompeten)';
  } else if (completedMissions >= 2 && overallScore >= 65) {
    predicate = 'Teknisi Magang Berkembang';
  }

  return {
    completedMissions,
    totalStars,
    maxStars: 15,
    averageMissionScore,
    overallScore,
    predicate,
  };
}

export function getWeakMissionIds(state: GameState, threshold = 80): MissionId[] {
  const missionIds: MissionId[] = ['m1', 'm2', 'm3', 'm4', 'm5'];
  return missionIds.filter(
    (id) => !state.missions[id].completed || state.missions[id].bestScore < threshold
  );
}

export function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function validateCmsMetadata(meta = CMS_METADATA): {
  valid: boolean;
  issues: string[];
  lengths: { title: number; hookQuestion: number; description: number };
} {
  const issues: string[] = [];
  const titleLen = meta.title.length;
  const hookLen = meta.hookQuestion.length;
  const descLen = meta.description.length;

  if (titleLen < 40 || titleLen > 55) {
    issues.push(`Judul harus 40-55 karakter (aktual: ${titleLen})`);
  }
  if (hookLen < 60 || hookLen > 80) {
    issues.push(`Pertanyaan pemantik harus 60-80 karakter (aktual: ${hookLen})`);
  }
  if (descLen < 400 || descLen > 800) {
    issues.push(`Deskripsi harus 400-800 karakter (aktual: ${descLen})`);
  }
  const combined = `${meta.title} ${meta.hookQuestion} ${meta.description}`;
  if (/\bkelas\s*(x|xi|xii|10|11|12)\b/i.test(combined)) {
    issues.push('Metadata tidak boleh mencantumkan informasi kelas (Kelas X/XI/XII)');
  }

  return {
    valid: issues.length === 0,
    issues,
    lengths: {
      title: titleLen,
      hookQuestion: hookLen,
      description: descLen,
    },
  };
}
