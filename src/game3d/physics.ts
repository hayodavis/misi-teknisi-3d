export interface Vec2 {
  x: number;
  z: number;
}

export interface WorldBounds {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface AabbCollider {
  id: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface InteractableZone {
  id: string;
  x: number;
  y?: number;
  z: number;
  radius: number;
  label: string;
  actionLabel: string;
  secondaryLabel?: string;
  active: boolean;
  completed?: boolean;
  color?: number;
}

/**
 * Exact anti-sinking Y-center calculation from Ruang Murid 3D PBR standards:
 * yCenter >= surfaceY + (H/2)*cos(theta) + (D/2)*sin(theta)
 */
export function computeGroundedY(
  surfaceY: number,
  height: number,
  depth = 0,
  tiltRad = 0
): number {
  const absTilt = Math.abs(tiltRad);
  return (
    surfaceY +
    (height / 2) * Math.cos(absTilt) +
    (depth / 2) * Math.sin(absTilt)
  );
}

/**
 * Resolves 2D XZ player movement with smooth axis-separated sliding
 * against world walls and rectangular AABB furniture/rack colliders.
 */
export function resolvePlayerMovement(
  pos: Vec2,
  dx: number,
  dz: number,
  playerRadius: number,
  bounds: WorldBounds,
  colliders: AabbCollider[]
): Vec2 {
  const clampX = (x: number) =>
    Math.max(bounds.minX + playerRadius, Math.min(bounds.maxX - playerRadius, x));
  const clampZ = (z: number) =>
    Math.max(bounds.minZ + playerRadius, Math.min(bounds.maxZ - playerRadius, z));

  const hitsAny = (x: number, z: number): boolean => {
    for (const box of colliders) {
      const closestX = Math.max(box.minX, Math.min(x, box.maxX));
      const closestZ = Math.max(box.minZ, Math.min(z, box.maxZ));
      const distX = x - closestX;
      const distZ = z - closestZ;
      if (distX * distX + distZ * distZ < playerRadius * playerRadius) {
        return true;
      }
    }
    return false;
  };

  let nextX = clampX(pos.x + dx);
  if (hitsAny(nextX, pos.z)) {
    nextX = pos.x;
  }

  let nextZ = clampZ(pos.z + dz);
  if (hitsAny(nextX, nextZ)) {
    nextZ = pos.z;
  }

  return { x: nextX, z: nextZ };
}

/**
 * Finds the nearest active interactable zone within its trigger radius.
 */
export function findNearestInteractable(
  playerX: number,
  playerY: number,
  playerZ: number,
  zones: InteractableZone[]
): InteractableZone | null {
  let best: InteractableZone | null = null;
  let bestDistSq = Infinity;

  for (const zone of zones) {
    if (!zone.active) continue;
    const dx = playerX - zone.x;
    const dy = playerY - (zone.y ?? 0);
    const dz = playerZ - zone.z;
    const distSq = dx * dx + dy * dy * 0.35 + dz * dz;
    if (distSq <= zone.radius * zone.radius && distSq < bestDistSq) {
      bestDistSq = distSq;
      best = zone;
    }
  }
  return best;
}

/**
 * Clamps vertical tower climbing elevation cleanly between minY and maxY.
 */
export function clampClimbAltitude(
  currentY: number,
  deltaY: number,
  minY = 0,
  maxY = 12
): number {
  return Math.max(minY, Math.min(maxY, currentY + deltaY));
}
