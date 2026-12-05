import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  clampClimbAltitude,
  findNearestInteractable,
  resolvePlayerMovement,
  type AabbCollider,
  type InteractableZone,
  type WorldBounds,
} from './physics';
import {
  createTechnicianAvatar,
  type AvatarPpeState,
  type HeldPropType,
  type TechnicianAvatarController,
} from './TechnicianAvatar';

export type CameraMode = 'follow' | 'iso' | 'close';

export interface InputState {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
  secondaryHeld: boolean;
}

export interface ParticleBurstSpec {
  origin: THREE.Vector3;
  dir: THREE.Vector3;
  color: number;
  count: number;
  spread: number;
  speed: number;
  size: number;
  life: number;
}

interface LiveParticle {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  age: number;
  maxLife: number;
}

export interface BeaconVisual {
  id: string;
  group: THREE.Group;
  ring: THREE.Mesh;
  diamond: THREE.Mesh;
}

export interface ArenaEngineCallbacks {
  onNearestZoneChange: (zone: InteractableZone | null) => void;
  onPlayerPositionTick?: (
    x: number,
    y: number,
    z: number,
    dt: number,
    engine: ArenaEngine
  ) => void;
}

/**
 * Lightweight 60 FPS Three.js PBR Game Engine (100% offline RoomEnvironment IBL).
 * Supports smooth D-Pad/WASD controls, climbing mode, beacons, particles,
 * 3 camera presets, and Eco Graphics Mode for entry-level student phones.
 */
export class ArenaEngine {
  public readonly scene: THREE.Scene;
  public readonly camera: THREE.PerspectiveCamera;
  public readonly renderer: THREE.WebGLRenderer;
  public readonly avatar: TechnicianAvatarController;
  public readonly worldGroup: THREE.Group;

  private pmrem: THREE.PMREMGenerator;
  private envTarget: THREE.WebGLRenderTarget;
  private dirLight: THREE.DirectionalLight;
  private container: HTMLElement;
  private rafId: number | null = null;
  private lastTime = 0;
  private disposed = false;

  private input: InputState = {
    up: false,
    down: false,
    left: false,
    right: false,
    secondaryHeld: false,
  };

  private bounds: WorldBounds = { minX: -8, maxX: 8, minZ: -6, maxZ: 6 };
  private colliders: AabbCollider[] = [];
  private zones: InteractableZone[] = [];
  private beacons = new Map<string, BeaconVisual>();
  private particles: LiveParticle[] = [];
  private particleGeo = new THREE.SphereGeometry(1, 6, 5);

  private cameraMode: CameraMode = 'follow';
  private ecoMode = false;
  private climbingMode = false;
  private climbAnchor = { x: 0, z: 0, maxY: 12 };
  private nearestZoneId: string | null = null;
  private guideTarget: THREE.Vector3 | null = null;
  private callbacks: ArenaEngineCallbacks;
  private customUpdaters: Array<(dt: number, elapsed: number) => void> = [];
  private totalElapsed = 0;

  constructor(
    container: HTMLElement,
    callbacks: ArenaEngineCallbacks,
    ecoMode = false
  ) {
    this.container = container;
    this.callbacks = callbacks;
    this.ecoMode = ecoMode;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xdbeafe);
    this.scene.fog = new THREE.Fog(0xdbeafe, 24, 52);

    const w = Math.max(320, container.clientWidth);
    const h = Math.max(240, container.clientHeight);
    this.camera = new THREE.PerspectiveCamera(44, w / h, 0.1, 110);
    this.camera.position.set(0, 5.2, 7.6);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !ecoMode,
      powerPreference: ecoMode ? 'low-power' : 'high-performance',
    });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(
      ecoMode ? 1 : Math.min(window.devicePixelRatio || 1, 1.75)
    );
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.shadowMap.enabled = !ecoMode;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.innerHTML = '';
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    container.appendChild(this.renderer.domElement);

    // 100% Offline Studio IBL via RoomEnvironment
    this.pmrem = new THREE.PMREMGenerator(this.renderer);
    const roomEnv = new RoomEnvironment();
    this.envTarget = this.pmrem.fromScene(roomEnv, 0.04);
    this.scene.environment = this.envTarget.texture;
    roomEnv.dispose();

    // Cinematic 3-Point Industrial Studio Lighting
    const hemi = new THREE.HemisphereLight(0xf8fafc, 0x64748b, 0.78);
    this.scene.add(hemi);

    this.dirLight = new THREE.DirectionalLight(0xfffbeb, 1.45);
    this.dirLight.position.set(7, 15, 9);
    this.dirLight.castShadow = !ecoMode;
    this.dirLight.shadow.mapSize.set(2048, 2048);
    this.dirLight.shadow.bias = -0.0005;
    this.dirLight.shadow.camera.near = 2;
    this.dirLight.shadow.camera.far = 42;
    this.dirLight.shadow.camera.left = -13;
    this.dirLight.shadow.camera.right = 13;
    this.dirLight.shadow.camera.top = 13;
    this.dirLight.shadow.camera.bottom = -13;
    this.scene.add(this.dirLight);

    const fillLight = new THREE.DirectionalLight(0xbae6fd, 0.48);
    fillLight.position.set(-9, 8, -6);
    this.scene.add(fillLight);

    this.worldGroup = new THREE.Group();
    this.scene.add(this.worldGroup);

    this.avatar = createTechnicianAvatar();
    this.scene.add(this.avatar.root);

    this.handleResize = this.handleResize.bind(this);
    window.addEventListener('resize', this.handleResize);

    this.lastTime = performance.now();
    this.rafId = window.requestAnimationFrame(this.loop);
  }

  public handleResize(): void {
    if (this.disposed) return;
    const w = Math.max(300, this.container.clientWidth);
    const h = Math.max(200, this.container.clientHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  public setEcoMode(eco: boolean): void {
    this.ecoMode = eco;
    this.renderer.setPixelRatio(
      eco ? 1 : Math.min(window.devicePixelRatio || 1, 1.75)
    );
    this.renderer.shadowMap.enabled = !eco;
    this.dirLight.castShadow = !eco;
    this.renderer.shadowMap.needsUpdate = true;
  }

  public setCameraMode(mode: CameraMode): void {
    this.cameraMode = mode;
  }

  public setInput(patch: Partial<InputState>): void {
    Object.assign(this.input, patch);
  }

  public setBounds(bounds: WorldBounds): void {
    this.bounds = bounds;
  }

  public setColliders(colliders: AabbCollider[]): void {
    this.colliders = colliders;
  }

  public setPlayerPosition(x: number, y: number, z: number, rotY = 0): void {
    this.avatar.root.position.set(x, y, z);
    this.avatar.root.rotation.y = rotY;
  }

  public setClimbingMode(
    enabled: boolean,
    anchorX = 0,
    anchorZ = 0,
    maxY = 12
  ): void {
    this.climbingMode = enabled;
    this.climbAnchor = { x: anchorX, z: anchorZ, maxY };
    if (enabled) {
      this.avatar.root.position.x = anchorX;
      this.avatar.root.position.z = anchorZ;
      this.avatar.root.rotation.y = Math.PI; // face tower rungs (-Z)
    }
  }

  public setPpe(ppe: Partial<AvatarPpeState>): void {
    this.avatar.setPpeState(ppe);
  }

  public setHeldItem(prop: HeldPropType): void {
    this.avatar.setHeldItem(prop);
  }

  public setGuideTarget(target: THREE.Vector3 | null): void {
    this.guideTarget = target;
  }

  public addUpdater(fn: (dt: number, elapsed: number) => void): void {
    this.customUpdaters.push(fn);
  }

  public setInteractables(zones: InteractableZone[]): void {
    this.zones = zones;

    // Sync 3D beacon visuals cleanly
    const incomingIds = new Set(zones.map((z) => z.id));
    for (const [id, vis] of this.beacons.entries()) {
      if (!incomingIds.has(id)) {
        this.worldGroup.remove(vis.group);
        this.beacons.delete(id);
      }
    }

    for (const zone of zones) {
      let vis = this.beacons.get(zone.id);
      const beaconColor = zone.completed
        ? 0x10b981
        : zone.color ?? 0xf59e0b;

      if (!vis) {
        const group = new THREE.Group();
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(0.55, 0.74, 24),
          new THREE.MeshBasicMaterial({
            color: beaconColor,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.8,
          })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = 0.04;

        const diamond = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.18, 0),
          new THREE.MeshStandardMaterial({
            color: beaconColor,
            emissive: beaconColor,
            emissiveIntensity: 0.7,
            roughness: 0.25,
          })
        );
        diamond.position.y = 1.95;

        group.add(ring, diamond);
        this.worldGroup.add(group);
        vis = { id: zone.id, group, ring, diamond };
        this.beacons.set(zone.id, vis);
      }

      vis.group.position.set(zone.x, zone.y ?? 0, zone.z);
      vis.group.visible = zone.active;
      (vis.ring.material as THREE.MeshBasicMaterial).color.setHex(beaconColor);
      const dMat = vis.diamond.material as THREE.MeshStandardMaterial;
      dMat.color.setHex(beaconColor);
      dMat.emissive.setHex(beaconColor);
    }

    // Point floating arrow to first active incomplete zone if no explicit guide target set
    if (!this.guideTarget) {
      const firstActive = zones.find((z) => z.active && !z.completed);
      this.avatar.pointGuideArrowTo(
        firstActive
          ? new THREE.Vector3(firstActive.x, firstActive.y ?? 0, firstActive.z)
          : null
      );
    }
  }

  public spawnParticles(spec: ParticleBurstSpec): void {
    const count = this.ecoMode ? Math.max(1, Math.floor(spec.count / 2)) : spec.count;
    const mat = new THREE.MeshBasicMaterial({
      color: spec.color,
      transparent: true,
      opacity: 0.85,
    });
    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(this.particleGeo, mat.clone());
      mesh.scale.setScalar(spec.size * (0.7 + Math.random() * 0.6));
      mesh.position.copy(spec.origin);
      const vel = spec.dir
        .clone()
        .add(
          new THREE.Vector3(
            (Math.random() - 0.5) * spec.spread,
            (Math.random() - 0.5) * spec.spread,
            (Math.random() - 0.5) * spec.spread
          )
        )
        .normalize()
        .multiplyScalar(spec.speed * (0.75 + Math.random() * 0.5));
      this.scene.add(mesh);
      this.particles.push({ mesh, vel, age: 0, maxLife: spec.life });
    }
  }

  private loop = (now: number): void => {
    if (this.disposed) return;
    this.rafId = window.requestAnimationFrame(this.loop);

    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;
    this.totalElapsed += dt;

    this.stepPlayer(dt);
    this.stepBeacons(dt);
    this.stepParticles(dt);
    for (const fn of this.customUpdaters) {
      fn(dt, this.totalElapsed);
    }
    this.stepCamera(dt);

    this.renderer.render(this.scene, this.camera);
  };

  private stepPlayer(dt: number): void {
    const pos = this.avatar.root.position;
    let speed = 0;

    if (this.climbingMode) {
      const climbInput = (this.input.up ? 1 : 0) - (this.input.down ? 1 : 0);
      if (climbInput !== 0) {
        const climbSpeed = 2.8;
        pos.y = clampClimbAltitude(
          pos.y,
          climbInput * climbSpeed * dt,
          0,
          this.climbAnchor.maxY
        );
        speed = Math.abs(climbInput);
      }
      pos.x = this.climbAnchor.x;
      pos.z = this.climbAnchor.z;
    } else {
      let ix = (this.input.right ? 1 : 0) - (this.input.left ? 1 : 0);
      let iz = (this.input.down ? 1 : 0) - (this.input.up ? 1 : 0);
      const len = Math.hypot(ix, iz);
      if (len > 0) {
        ix /= len;
        iz /= len;
        const moveSpeed = 5.4;
        const resolved = resolvePlayerMovement(
          { x: pos.x, z: pos.z },
          ix * moveSpeed * dt,
          iz * moveSpeed * dt,
          0.42,
          this.bounds,
          this.colliders
        );
        pos.x = resolved.x;
        pos.z = resolved.z;

        // Smoothly rotate character toward walking direction
        const targetYaw = Math.atan2(ix, iz);
        let diff = targetYaw - this.avatar.root.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        this.avatar.root.rotation.y += diff * Math.min(1, dt * 14);
        speed = 1;
      }
    }

    this.avatar.updateAnimation(
      dt,
      speed,
      this.climbingMode,
      this.input.secondaryHeld
    );

    // Update guide arrow
    if (this.guideTarget) {
      this.avatar.pointGuideArrowTo(this.guideTarget);
    } else {
      const nextTarget = this.zones.find((z) => z.active && !z.completed);
      this.avatar.pointGuideArrowTo(
        nextTarget
          ? new THREE.Vector3(nextTarget.x, nextTarget.y ?? 0, nextTarget.z)
          : null
      );
    }

    // Proximity interaction detection
    const nearest = findNearestInteractable(pos.x, pos.y, pos.z, this.zones);
    const nextId = nearest ? nearest.id : null;
    if (nextId !== this.nearestZoneId) {
      this.nearestZoneId = nextId;
      this.callbacks.onNearestZoneChange(nearest);
    }

    this.callbacks.onPlayerPositionTick?.(pos.x, pos.y, pos.z, dt, this);
  }

  private stepBeacons(dt: number): void {
    for (const vis of this.beacons.values()) {
      if (!vis.group.visible) continue;
      vis.diamond.rotation.y += dt * 2.1;
      vis.diamond.position.y = 1.9 + Math.sin(this.totalElapsed * 3.2) * 0.14;
      const pulse = 1 + Math.sin(this.totalElapsed * 4.0) * 0.08;
      vis.ring.scale.set(pulse, pulse, 1);
    }
  }

  private stepParticles(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.age += dt;
      if (p.age >= p.maxLife) {
        this.scene.remove(p.mesh);
        (p.mesh.material as THREE.Material).dispose();
        this.particles.splice(i, 1);
        continue;
      }
      p.mesh.position.addScaledVector(p.vel, dt);
      const t = 1 - p.age / p.maxLife;
      (p.mesh.material as THREE.MeshBasicMaterial).opacity = t * 0.85;
    }
  }

  private stepCamera(dt: number): void {
    const pos = this.avatar.root.position;
    let desiredPos: THREE.Vector3;
    let lookTarget: THREE.Vector3;

    if (this.climbingMode) {
      desiredPos = new THREE.Vector3(pos.x + 4.4, pos.y + 2.8, pos.z + 6.2);
      lookTarget = new THREE.Vector3(pos.x, pos.y + 1.4, pos.z - 0.6);
    } else if (this.cameraMode === 'iso') {
      desiredPos = new THREE.Vector3(pos.x + 6.2, 9.8, pos.z + 8.6);
      lookTarget = new THREE.Vector3(pos.x, 0.9, pos.z);
    } else if (this.cameraMode === 'close') {
      desiredPos = new THREE.Vector3(pos.x, 2.8, pos.z + 3.9);
      lookTarget = new THREE.Vector3(pos.x, 1.25, pos.z - 0.8);
    } else {
      // Immersive Cinematic 3rd-Person Follow Camera (keeps you inside the room!)
      desiredPos = new THREE.Vector3(pos.x * 0.82, 4.4, pos.z + 5.7);
      lookTarget = new THREE.Vector3(pos.x, 1.15, pos.z - 1.1);
    }

    const lerpFactor = Math.min(1, dt * 6.5);
    this.camera.position.lerp(desiredPos, lerpFactor);
    this.camera.lookAt(lookTarget);
  }

  public dispose(): void {
    this.disposed = true;
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
    }
    window.removeEventListener('resize', this.handleResize);
    for (const p of this.particles) {
      this.scene.remove(p.mesh);
      (p.mesh.material as THREE.Material).dispose();
    }
    this.particleGeo.dispose();
    this.envTarget.dispose();
    this.pmrem.dispose();
    this.renderer.dispose();
  }
}
