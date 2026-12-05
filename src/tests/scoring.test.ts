import { describe, expect, it } from 'vitest';
import {
  calculateMissionOutcome,
  calculateOverallSummary,
  CMS_METADATA,
  createInitialGameState,
  formatDuration,
  getWeakMissionIds,
  validateCmsMetadata,
} from '../utils/scoring';

describe('scoring & CMS metadata utilities', () => {
  it('awards 3 stars when accuracy, shields, and target time are met', () => {
    const res = calculateMissionOutcome({
      accuracyRatio: 1,
      shieldsLeft: 3,
      elapsedSec: 120,
      targetTimeSec: 180,
    });
    expect(res.score).toBe(100);
    expect(res.stars).toBe(3);
    expect(res.withinTargetTime).toBe(true);
    expect(res.timeBonus).toBe(5);
  });

  it('caps stars at 2 if target time is exceeded without causing failure', () => {
    const res = calculateMissionOutcome({
      accuracyRatio: 1,
      shieldsLeft: 3,
      elapsedSec: 250,
      targetTimeSec: 180,
    });
    expect(res.score).toBe(95);
    expect(res.stars).toBe(2);
    expect(res.withinTargetTime).toBe(false);
    expect(res.timeBonus).toBe(0);
  });

  it('applies minimum completion floor of 60 and 1 star', () => {
    const res = calculateMissionOutcome({
      accuracyRatio: 0.4,
      shieldsLeft: 0,
      elapsedSec: 400,
      targetTimeSec: 180,
    });
    expect(res.score).toBe(60);
    expect(res.stars).toBe(1);
  });

  it('identifies weak missions (< 80%) for adaptive retry recommendations', () => {
    const state = createInitialGameState();
    state.missions.m1 = {
      completed: true,
      bestScore: 95,
      bestStars: 3,
      bestTimeSec: 110,
      shieldsLeft: 3,
      attempts: 1,
    };
    state.missions.m2 = {
      completed: true,
      bestScore: 72,
      bestStars: 1,
      bestTimeSec: 210,
      shieldsLeft: 1,
      attempts: 1,
    };
    const weak = getWeakMissionIds(state, 80);
    expect(weak).toEqual(['m2', 'm3', 'm4', 'm5']);
  });

  it('computes overall summary combining 5 missions and integrated assessment', () => {
    const state = createInitialGameState();
    (['m1', 'm2', 'm3', 'm4', 'm5'] as const).forEach((id) => {
      state.missions[id] = {
        completed: true,
        bestScore: 95,
        bestStars: 3,
        bestTimeSec: 100,
        shieldsLeft: 3,
        attempts: 1,
      };
    });
    state.assessment = {
      completed: true,
      bestScore: 100,
      correctCount: 5,
      totalQuestions: 5,
      answers: {},
    };
    const sum = calculateOverallSummary(state);
    expect(sum.completedMissions).toBe(5);
    expect(sum.totalStars).toBe(15);
    expect(sum.overallScore).toBe(96);
    expect(sum.predicate).toContain('Sangat Kompeten');
  });

  it('formats durations as MM:SS', () => {
    expect(formatDuration(0)).toBe('00:00');
    expect(formatDuration(65)).toBe('01:05');
    expect(formatDuration(305)).toBe('05:05');
  });

  it('validates CMS metadata strictly within Ruang Murid character limits', () => {
    const check = validateCmsMetadata(CMS_METADATA);
    expect(check.issues).toEqual([]);
    expect(check.valid).toBe(true);
    expect(check.lengths.title).toBeGreaterThanOrEqual(40);
    expect(check.lengths.title).toBeLessThanOrEqual(55);
    expect(check.lengths.hookQuestion).toBeGreaterThanOrEqual(60);
    expect(check.lengths.hookQuestion).toBeLessThanOrEqual(80);
    expect(check.lengths.description).toBeGreaterThanOrEqual(400);
    expect(check.lengths.description).toBeLessThanOrEqual(800);
  });
});
