import { describe, expect, it } from 'vitest';
import {
  clampClimbAltitude,
  computeGroundedY,
  findNearestInteractable,
  resolvePlayerMovement,
  type AabbCollider,
  type InteractableZone,
} from '../game3d/physics';

describe('3D engine physics, anti-sinking grounding & proximity', () => {
  it('computes exact anti-sinking Y center for upright and tilted 3D bodies', () => {
    // Upright box of height 2.0 on y = 0 => center y = 1.0
    expect(computeGroundedY(0, 2.0, 1.0, 0)).toBeCloseTo(1.0, 6);
    // Upright box of height 0.5 on table y = 0.86 => center y = 1.11
    expect(computeGroundedY(0.86, 0.5, 0.4, 0)).toBeCloseTo(1.11, 6);
    // Tilted 30 degrees (pi/6)
    const theta = Math.PI / 6;
    const expected = 0 + (2 / 2) * Math.cos(theta) + (1 / 2) * Math.sin(theta);
    expect(computeGroundedY(0, 2, 1, theta)).toBeCloseTo(expected, 6);
  });

  it('clamps movement inside world bounds and slides cleanly along AABB colliders', () => {
    const bounds = { minX: -5, maxX: 5, minZ: -5, maxZ: 5 };
    const colliders: AabbCollider[] = [
      { id: 'desk', minX: -1, maxX: 1, minZ: -1, maxZ: 1 },
    ];

    // Clamped to world edge
    const edge = resolvePlayerMovement({ x: 4.5, z: 0 }, 2, 0, 0.4, bounds, colliders);
    expect(edge.x).toBeCloseTo(4.6, 5);

    // Pushing diagonally into desk from front slides smoothly along X while blocking Z
    const slide = resolvePlayerMovement({ x: 0, z: 1.45 }, 0.3, -0.4, 0.4, bounds, colliders);
    expect(slide.x).toBeCloseTo(0.3, 5);
    expect(slide.z).toBeCloseTo(1.45, 5);
  });

  it('detects the closest active interactable zone within radius', () => {
    const zones: InteractableZone[] = [
      { id: 'z1', x: 0, z: 0, radius: 1.5, label: 'Z1', actionLabel: 'A1', active: false },
      { id: 'z2', x: 2, z: 0, radius: 2.0, label: 'Z2', actionLabel: 'A2', active: true },
      { id: 'z3', x: 0.8, z: 0, radius: 2.0, label: 'Z3', actionLabel: 'A3', active: true },
    ];
    const hit = findNearestInteractable(0.5, 0, 0, zones);
    expect(hit?.id).toBe('z3');
    expect(findNearestInteractable(10, 0, 10, zones)).toBeNull();
  });

  it('clamps 3D tower climb altitude cleanly between 0m and 12m', () => {
    expect(clampClimbAltitude(0, -1, 0, 12)).toBe(0);
    expect(clampClimbAltitude(11.5, 2.5, 0, 12)).toBe(12);
    expect(clampClimbAltitude(3.0, 1.5, 0, 12)).toBe(4.5);
  });
});
