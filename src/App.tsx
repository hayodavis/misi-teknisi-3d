import React, { useCallback, useEffect, useState } from 'react';
import { MISSIONS } from './data/curriculum';
import type { GameState, MissionId, ScreenId } from './types/game';
import { safeStorage } from './utils/safeStorage';
import {
  calculateOverallSummary,
  createInitialGameState,
} from './utils/scoring';
import { sound } from './utils/sound';
import type { MissionCompletionPayload } from './hooks/useMissionSession';
import { TopBar } from './components/layout/TopBar';
import { SopDrawer } from './components/layout/SopDrawer';
import { HomePage } from './components/pages/HomePage';
import { GuidePage } from './components/pages/GuidePage';
import { MissionMapPage } from './components/pages/MissionMapPage';
import { AssessmentPage } from './components/pages/AssessmentPage';
import { ReportPage } from './components/pages/ReportPage';
import { AboutPage } from './components/pages/AboutPage';
import { Mission1K3 } from './components/missions/Mission1K3';
import { Mission2Pencegahan } from './components/missions/Mission2Pencegahan';
import { Mission3LimaR } from './components/missions/Mission3LimaR';
import { Mission4Laporan } from './components/missions/Mission4Laporan';
import { Mission5Tjkt } from './components/missions/Mission5Tjkt';

const STORAGE_KEY = 'k3-5r-tjkt-misi-teknisi-state-v1';

function loadInitialState(): GameState {
  const fallback = createInitialGameState();
  try {
    const raw = safeStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<GameState>;
    return {
      ...fallback,
      ...parsed,
      missions: {
        ...fallback.missions,
        ...(parsed.missions ?? {}),
      },
      assessment: {
        ...fallback.assessment,
        ...(parsed.assessment ?? {}),
      },
    };
  } catch {
    return fallback;
  }
}

export const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(loadInitialState);
  const [screen, setScreen] = useState<ScreenId>('home');
  const [activeMissionId, setActiveMissionId] = useState<MissionId>('m1');
  const [sopOpen, setSopOpen] = useState(false);

  useEffect(() => {
    sound.setMuted(gameState.muted);
    try {
      safeStorage.setItem(STORAGE_KEY, JSON.stringify(gameState));
    } catch {
      // Safe no-op
    }
  }, [gameState]);

  const navigate = useCallback((next: ScreenId) => {
    sound.play('click');
    setScreen(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const startMission = useCallback((id: MissionId) => {
    sound.play('switchToggle');
    setActiveMissionId(id);
    setScreen('mission');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleToggleMute = useCallback(() => {
    setGameState((prev) => {
      const nextMuted = !prev.muted;
      sound.setMuted(nextMuted);
      if (!nextMuted) sound.play('click');
      return { ...prev, muted: nextMuted };
    });
  }, []);

  const handleMissionCompleted = useCallback(
    (missionId: MissionId, payload: MissionCompletionPayload) => {
      setGameState((prev) => {
        const cur = prev.missions[missionId];
        return {
          ...prev,
          missions: {
            ...prev.missions,
            [missionId]: {
              completed: true,
              bestScore: Math.max(cur.bestScore, payload.score),
              bestStars: Math.max(cur.bestStars, payload.stars),
              bestTimeSec:
                cur.bestTimeSec === null
                  ? payload.elapsedSec
                  : Math.min(cur.bestTimeSec, payload.elapsedSec),
              shieldsLeft: Math.max(cur.shieldsLeft, payload.shieldsLeft),
              attempts: cur.attempts + 1,
            },
          },
        };
      });
    },
    []
  );

  const handleAssessmentCompleted = useCallback(
    (result: {
      score: number;
      correctCount: number;
      totalQuestions: number;
      answers: Record<string, string>;
    }) => {
      setGameState((prev) => ({
        ...prev,
        assessment: {
          completed: true,
          bestScore: Math.max(prev.assessment.bestScore, result.score),
          correctCount: result.correctCount,
          totalQuestions: result.totalQuestions,
          answers: result.answers,
        },
      }));
    },
    []
  );

  const handleUpdatePlayerName = useCallback((name: string) => {
    setGameState((prev) => ({ ...prev, playerName: name }));
  }, []);

  const handleResetAll = useCallback(() => {
    sound.play('switchToggle');
    safeStorage.removeItem(STORAGE_KEY);
    setGameState((prev) => ({
      ...createInitialGameState(),
      muted: prev.muted,
    }));
  }, []);

  const summary = calculateOverallSummary(gameState);
  const activeMeta =
    MISSIONS.find((m) => m.id === activeMissionId) ?? MISSIONS[0];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <TopBar
        currentScreen={screen}
        totalStars={summary.totalStars}
        maxStars={summary.maxStars}
        muted={gameState.muted}
        onNavigate={navigate}
        onOpenSop={() => {
          sound.play('click');
          setSopOpen(true);
        }}
        onToggleMute={handleToggleMute}
      />

      <main
        className={`flex-1 mx-auto w-full max-w-6xl px-3 sm:px-5 ${
          screen === 'mission' ? 'py-2' : 'py-5 sm:py-6'
        }`}
      >
        {screen === 'home' && (
          <HomePage
            gameState={gameState}
            onNavigate={navigate}
            onStartMission={startMission}
            onOpenSop={() => {
              sound.play('click');
              setSopOpen(true);
            }}
          />
        )}

        {screen === 'guide' && (
          <GuidePage
            onNavigate={navigate}
            onOpenSop={() => {
              sound.play('click');
              setSopOpen(true);
            }}
          />
        )}

        {screen === 'map' && (
          <MissionMapPage
            gameState={gameState}
            onStartMission={startMission}
            onNavigate={navigate}
          />
        )}

        {screen === 'mission' && activeMissionId === 'm1' && (
          <Mission1K3
            meta={activeMeta}
            onComplete={(p) => handleMissionCompleted('m1', p)}
            onNextMission={() => startMission('m2')}
            onBackToMap={() => navigate('map')}
            onGoReport={() => navigate('report')}
            onOpenSop={() => setSopOpen(true)}
          />
        )}

        {screen === 'mission' && activeMissionId === 'm2' && (
          <Mission2Pencegahan
            meta={activeMeta}
            onComplete={(p) => handleMissionCompleted('m2', p)}
            onNextMission={() => startMission('m3')}
            onBackToMap={() => navigate('map')}
            onGoReport={() => navigate('report')}
            onOpenSop={() => setSopOpen(true)}
          />
        )}

        {screen === 'mission' && activeMissionId === 'm3' && (
          <Mission3LimaR
            meta={activeMeta}
            onComplete={(p) => handleMissionCompleted('m3', p)}
            onNextMission={() => startMission('m4')}
            onBackToMap={() => navigate('map')}
            onGoReport={() => navigate('report')}
            onOpenSop={() => setSopOpen(true)}
          />
        )}

        {screen === 'mission' && activeMissionId === 'm4' && (
          <Mission4Laporan
            meta={activeMeta}
            onComplete={(p) => handleMissionCompleted('m4', p)}
            onNextMission={() => startMission('m5')}
            onBackToMap={() => navigate('map')}
            onGoReport={() => navigate('report')}
            onOpenSop={() => setSopOpen(true)}
          />
        )}

        {screen === 'mission' && activeMissionId === 'm5' && (
          <Mission5Tjkt
            meta={activeMeta}
            onComplete={(p) => handleMissionCompleted('m5', p)}
            onBackToMap={() => navigate('map')}
            onGoReport={() => navigate('report')}
            onOpenSop={() => setSopOpen(true)}
          />
        )}

        {screen === 'assessment' && (
          <AssessmentPage
            onComplete={handleAssessmentCompleted}
            onNavigate={navigate}
          />
        )}

        {screen === 'report' && (
          <ReportPage
            gameState={gameState}
            onUpdatePlayerName={handleUpdatePlayerName}
            onStartMission={startMission}
            onNavigate={navigate}
            onResetAllProgress={handleResetAll}
          />
        )}

        {screen === 'about' && <AboutPage onNavigate={navigate} />}
      </main>

      <footer className="border-t border-slate-200 bg-white py-3.5 px-4 text-center text-xs text-slate-500">
        <div className="mx-auto max-w-6xl flex flex-wrap items-center justify-between gap-2">
          <span>
            Gim Edukasi · Jenjang SMK · Fase E · Program Keahlian TJKT
          </span>
          <button
            type="button"
            onClick={() => navigate('about')}
            className="font-bold text-sky-700 hover:underline cursor-pointer"
          >
            Tentang &amp; Kredit Kreator
          </button>
        </div>
      </footer>

      <SopDrawer
        open={sopOpen}
        initialTab={screen === 'mission' ? activeMissionId : 'm1'}
        onClose={() => setSopOpen(false)}
      />
    </div>
  );
};

export default App;
