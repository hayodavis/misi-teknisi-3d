import { useCallback, useEffect, useState } from 'react';
import type { FeedbackMessage, MissionMeta } from '../types/game';
import {
  calculateMissionOutcome,
  MAX_SHIELDS,
  type MissionOutcomeResult,
} from '../utils/scoring';
import { sound } from '../utils/sound';

export interface MissionCompletionPayload extends MissionOutcomeResult {
  elapsedSec: number;
  shieldsLeft: number;
}

export function useMissionSession(
  meta: MissionMeta,
  onCompleted: (payload: MissionCompletionPayload) => void
) {
  const [shields, setShields] = useState(MAX_SHIELDS);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [attemptCount, setAttemptCount] = useState(0);
  const [feedback, setFeedback] = useState<FeedbackMessage | null>(null);
  const [completedPayload, setCompletedPayload] =
    useState<MissionCompletionPayload | null>(null);

  const shieldDepleted = shields <= 0 && !completedPayload;

  useEffect(() => {
    if (completedPayload || shieldDepleted) return;
    const id = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [completedPayload, shieldDepleted]);

  const recordCorrect = useCallback((title: string, detail: string) => {
    sound.play('correct');
    setCorrectCount((c) => c + 1);
    setAttemptCount((a) => a + 1);
    setFeedback({ kind: 'success', title, detail });
  }, []);

  const recordMistake = useCallback((title: string, detail: string) => {
    sound.play('error');
    setAttemptCount((a) => a + 1);
    setShields((s) => Math.max(0, s - 1));
    setFeedback({ kind: 'error', title, detail });
  }, []);

  const recoverStageShields = useCallback(() => {
    sound.play('switchToggle');
    setShields(MAX_SHIELDS);
    setFeedback({
      kind: 'info',
      title: 'Perisai K3 Diisi Ulang',
      detail: 'Tahap aktif dimulai kembali. Terapkan prinsip SOP dengan cermat!',
    });
  }, []);

  const completeMission = useCallback(
    (finalCorrectOverride?: number, finalAttemptOverride?: number) => {
      const c = finalCorrectOverride ?? correctCount;
      const a = Math.max(1, finalAttemptOverride ?? attemptCount);
      const ratio = Math.min(1, c / a);
      const outcome = calculateMissionOutcome({
        accuracyRatio: ratio,
        shieldsLeft: shields,
        elapsedSec,
        targetTimeSec: meta.targetTimeSec,
      });
      const payload: MissionCompletionPayload = {
        ...outcome,
        elapsedSec,
        shieldsLeft: shields,
      };
      sound.play('missionComplete');
      setCompletedPayload(payload);
      onCompleted(payload);
    },
    [attemptCount, correctCount, elapsedSec, meta.targetTimeSec, onCompleted, shields]
  );

  const resetSession = useCallback(() => {
    sound.play('click');
    setShields(MAX_SHIELDS);
    setElapsedSec(0);
    setCorrectCount(0);
    setAttemptCount(0);
    setFeedback(null);
    setCompletedPayload(null);
  }, []);

  return {
    shields,
    elapsedSec,
    correctCount,
    attemptCount,
    feedback,
    setFeedback,
    shieldDepleted,
    completedPayload,
    recordCorrect,
    recordMistake,
    recoverStageShields,
    completeMission,
    resetSession,
  };
}
