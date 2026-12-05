import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArenaEngine,
  type CameraMode,
  type InputState,
} from '../game3d/ArenaEngine';
import type { InteractableZone } from '../game3d/physics';
import { sound } from '../utils/sound';

const CAMERA_CYCLE: CameraMode[] = ['follow', 'iso', 'close'];

export function useArena3D(
  setupWorld: (engine: ArenaEngine) => void,
  onPositionTick?: (x: number, y: number, z: number, dt: number, engine: ArenaEngine) => void,
  depsKey = 0
) {
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<ArenaEngine | null>(null);
  const posTickRef = useRef(onPositionTick);
  posTickRef.current = onPositionTick;

  const [nearestZone, setNearestZone] = useState<InteractableZone | null>(null);
  const [cameraMode, setCameraMode] = useState<CameraMode>('follow');
  const [ecoMode, setEcoMode] = useState(false);

  useEffect(() => {
    const container = canvasRef.current;
    if (!container) return;

    const engine = new ArenaEngine(
      container,
      {
        onNearestZoneChange: (zone) => setNearestZone(zone),
        onPlayerPositionTick: (x, y, z, dt, eng) => {
          posTickRef.current?.(x, y, z, dt, eng);
        },
      },
      ecoMode
    );
    engineRef.current = engine;
    setupWorld(engine);

    return () => {
      engine.dispose();
      engineRef.current = null;
      setNearestZone(null);
    };
    // Intentionally rebuild world only on mission replay (depsKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [depsKey]);

  const handleInputChange = useCallback((patch: Partial<InputState>) => {
    engineRef.current?.setInput(patch);
  }, []);

  const handleCycleCamera = useCallback(() => {
    sound.play('click');
    setCameraMode((prev) => {
      const next =
        CAMERA_CYCLE[(CAMERA_CYCLE.indexOf(prev) + 1) % CAMERA_CYCLE.length];
      engineRef.current?.setCameraMode(next);
      return next;
    });
  }, []);

  const handleToggleEco = useCallback(() => {
    sound.play('switchToggle');
    setEcoMode((prev) => {
      const next = !prev;
      engineRef.current?.setEcoMode(next);
      return next;
    });
  }, []);

  return {
    canvasRef,
    engineRef,
    nearestZone,
    cameraMode,
    ecoMode,
    handleInputChange,
    handleCycleCamera,
    handleToggleEco,
  };
}
