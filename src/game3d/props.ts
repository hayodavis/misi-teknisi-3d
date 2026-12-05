import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { computeGroundedY, type AabbCollider } from './physics';
import {
  createCardboardTexture,
  createConcreteOutdoorTexture,
  createContactShadowTexture,
  createHazardStripeTexture,
  createIsoSignTexture,
  createLabelTexture,
  createMicroNoiseBumpTexture,
  createScreenTexture,
  createServerFrontTexture,
  createTileFloorTexture,
  createWoodBenchTexture,
} from './textures';

/**
 * Photorealistic Industrial PBR 3D Workshop, NOC & Telecom Tower Props.
 * Every object is strictly grounded via computeGroundedY() with soft contact shadows.
 */

let cachedContactTex: THREE.CanvasTexture | null = null;
function getContactTex(): THREE.CanvasTexture {
  if (!cachedContactTex) cachedContactTex = createContactShadowTexture();
  return cachedContactTex;
}

export function addContactShadow(
  parent: THREE.Group,
  x: number,
  z: number,
  w: number,
  d: number,
  opacity = 0.55
): THREE.Mesh {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(w, d),
    new THREE.MeshBasicMaterial({
      map: getContactTex(),
      transparent: true,
      depthWrite: false,
      opacity,
    })
  );
  m.rotation.x = -Math.PI / 2;
  m.position.set(x, 0.01, z);
  parent.add(m);
  return m;
}

export function buildLabRoom(
  parent: THREE.Group,
  width: number,
  depth: number,
  options?: {
    floorBase?: string;
    floorLine?: string;
    wallColor?: number;
    outdoorSky?: boolean;
    isDarkNoc?: boolean;
  }
): void {
  const microBump = createMicroNoiseBumpTexture(6, 6);
  const floorTex = options?.outdoorSky
    ? createConcreteOutdoorTexture(Math.round(width / 2), Math.round(depth / 2))
    : createTileFloorTexture(
        options?.floorBase ?? '#E2E8F0',
        options?.floorLine ?? '#94A3B8',
        Math.round(width / 2),
        Math.round(depth / 2),
        options?.isDarkNoc
      );

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(width, depth),
    new THREE.MeshStandardMaterial({
      map: floorTex,
      bumpMap: microBump,
      bumpScale: 0.008,
      roughness: options?.outdoorSky ? 0.85 : options?.isDarkNoc ? 0.34 : 0.42,
      metalness: options?.isDarkNoc ? 0.22 : 0.08,
    })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  parent.add(floor);

  // Extended surrounding ground apron so camera edges never reveal empty void
  const outerGround = new THREE.Mesh(
    new THREE.PlaneGeometry(width + 36, depth + 36),
    new THREE.MeshStandardMaterial({
      color: options?.outdoorSky ? 0x475569 : options?.isDarkNoc ? 0x090f1d : 0xcbd5e1,
      roughness: 0.9,
    })
  );
  outerGround.rotation.x = -Math.PI / 2;
  outerGround.position.y = -0.02;
  parent.add(outerGround);

  // Industrial K3 yellow-black perimeter floor stripe
  const stripeTex = createHazardStripeTexture(Math.round(width / 1.4));
  const stripeMat = new THREE.MeshStandardMaterial({ map: stripeTex, roughness: 0.55 });
  const frontStrip = new THREE.Mesh(new THREE.PlaneGeometry(width - 0.5, 0.26), stripeMat);
  frontStrip.rotation.x = -Math.PI / 2;
  frontStrip.position.set(0, 0.012, depth / 2 - 0.35);
  parent.add(frontStrip);

  if (options?.outdoorSky) {
    // Realistic Outdoor Industrial Compound: Concrete Perimeter Curb + Metallic Steel Fence Posts + Rails
    const curbMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.65, roughness: 0.35 });

    const curbH = 0.35;
    const backCurb = new THREE.Mesh(new THREE.BoxGeometry(width, curbH, 0.3), curbMat);
    backCurb.position.set(0, computeGroundedY(0, curbH), -depth / 2);
    backCurb.receiveShadow = true;
    parent.add(backCurb);

    // Fence posts & horizontal rails along back & sides
    const postH = 1.9;
    for (let x = -width / 2; x <= width / 2; x += 2.6) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, postH, 8), steelMat);
      post.position.set(x, computeGroundedY(0, postH), -depth / 2);
      post.castShadow = true;
      parent.add(post);
    }
    for (const ry of [0.85, 1.4, 1.85]) {
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, width, 8), steelMat);
      rail.rotation.z = Math.PI / 2;
      rail.position.set(0, ry, -depth / 2);
      parent.add(rail);
    }

    // Translucent mesh wire fence panel
    const fenceMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(width, 1.5),
      new THREE.MeshStandardMaterial({
        color: 0x94a3b8,
        transparent: true,
        opacity: 0.22,
        metalness: 0.6,
        side: THREE.DoubleSide,
      })
    );
    fenceMesh.position.set(0, 1.12, -depth / 2);
    parent.add(fenceMesh);

    // Sunlit green landscaped treeline hills outside compound
    const grassMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.9 });
    for (let i = -3; i <= 3; i++) {
      const tree = new THREE.Group();
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.2, 1.6, 8),
        new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9 })
      );
      trunk.position.y = 0.8;
      const canopy = new THREE.Mesh(new THREE.DodecahedronGeometry(1.15, 1), grassMat);
      canopy.position.y = 2.2;
      tree.add(trunk, canopy);
      tree.position.set(i * 4.2, 0, -depth / 2 - 3.8);
      parent.add(tree);
    }
    return;
  }

  // Architectural Indoor TJKT Lab / NOC Walls (two-tone industrial dado + baseboard + overhead cable tray + LED fixtures + windows!)
  const wallH = 4.6;
  const upperWallMat = new THREE.MeshStandardMaterial({
    color: options?.wallColor ?? 0xf1f5f9,
    roughness: 0.82,
    bumpMap: microBump,
    bumpScale: 0.005,
  });
  const dadoMat = new THREE.MeshStandardMaterial({
    color: options?.isDarkNoc ? 0x1e293b : 0x334155,
    roughness: 0.62,
    metalness: 0.12,
  });
  const skirtMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.45,
    metalness: 0.35,
  });
  const metalTrayMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    metalness: 0.78,
    roughness: 0.32,
  });

  // Back wall + industrial lower dado + steel baseboard
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(width, wallH, 0.26), upperWallMat);
  backWall.position.set(0, computeGroundedY(0, wallH), -depth / 2);
  backWall.receiveShadow = true;
  parent.add(backWall);

  const backDado = new THREE.Mesh(new THREE.BoxGeometry(width - 0.1, 1.15, 0.04), dadoMat);
  backDado.position.set(0, computeGroundedY(0, 1.15), -depth / 2 + 0.14);
  parent.add(backDado);

  const backSkirt = new THREE.Mesh(new THREE.BoxGeometry(width, 0.16, 0.06), skirtMat);
  backSkirt.position.set(0, computeGroundedY(0, 0.16), -depth / 2 + 0.15);
  parent.add(backSkirt);

  // Horizontal Metallic Overhead Cable Tray with Blue & Yellow Cat6 Cable Bundles!
  const tray = new THREE.Mesh(new THREE.BoxGeometry(width - 0.8, 0.1, 0.32), metalTrayMat);
  tray.position.set(0, 3.25, -depth / 2 + 0.26);
  const blueBundle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.04, width - 1.0, 8),
    new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.45 })
  );
  blueBundle.rotation.z = Math.PI / 2;
  blueBundle.position.set(0, 3.33, -depth / 2 + 0.22);
  const yellowBundle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.035, width - 1.0, 8),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45 })
  );
  yellowBundle.rotation.z = Math.PI / 2;
  yellowBundle.position.set(0, 3.33, -depth / 2 + 0.31);
  parent.add(tray, blueBundle, yellowBundle);

  // Left & Right architectural walls with framed lab glass windows!
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.26, wallH, depth), upperWallMat);
  leftWall.position.set(-width / 2, computeGroundedY(0, wallH), 0);
  leftWall.receiveShadow = true;
  const rightWall = leftWall.clone();
  rightWall.position.x = width / 2;
  parent.add(leftWall, rightWall);

  const sideDadoL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.15, depth - 0.1), dadoMat);
  sideDadoL.position.set(-width / 2 + 0.14, computeGroundedY(0, 1.15), 0);
  const sideDadoR = sideDadoL.clone();
  sideDadoR.position.x = width / 2 - 0.14;
  parent.add(sideDadoL, sideDadoR);

  // Framed Glass Observation Window on Left Wall
  const winFrame = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.5, 3.4), skirtMat);
  winFrame.position.set(-width / 2 + 0.15, 2.25, -0.4);
  const winGlass = new THREE.Mesh(
    new THREE.BoxGeometry(0.1, 1.32, 3.2),
    new THREE.MeshPhysicalMaterial({
      color: options?.isDarkNoc ? 0x0c4a6e : 0xbae6fd,
      emissive: options?.isDarkNoc ? 0x082f49 : 0x7dd3fc,
      emissiveIntensity: 0.35,
      roughness: 0.08,
      metalness: 0.15,
      clearcoat: 1,
    })
  );
  winGlass.position.set(-width / 2 + 0.16, 2.25, -0.4);
  parent.add(winFrame, winGlass);

  // Overhead Glowing LED Ceiling Light Fixtures (creates authentic specular highlights on racks & helmets!)
  const ledMat = new THREE.MeshBasicMaterial({ color: options?.isDarkNoc ? 0x7dd3fc : 0xffffff });
  for (const lx of [-width / 4, width / 4]) {
    const housing = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.08, 0.45), skirtMat);
    housing.position.set(lx, 4.45, -0.5);
    const diffuser = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.36), ledMat);
    diffuser.rotation.x = Math.PI / 2;
    diffuser.position.set(lx, 4.4, -0.5);
    parent.add(housing, diffuser);
  }
}

export function buildWorkbench(
  parent: THREE.Group,
  colliders: AabbCollider[],
  id: string,
  x: number,
  z: number,
  w = 2.6,
  d = 1.1,
  h = 0.86
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  const woodTex = createWoodBenchTexture();
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.42,
    metalness: 0.65,
  });
  const topMat = new THREE.MeshStandardMaterial({
    map: woodTex,
    roughness: 0.55,
    metalness: 0.05,
  });
  const esdMat = new THREE.MeshStandardMaterial({
    color: 0x0369a1,
    roughness: 0.72,
    metalness: 0.04,
  });

  const topThick = 0.08;
  const legH = h - topThick;

  const top = new THREE.Mesh(new RoundedBoxGeometry(w, topThick, d, 3, 0.02), topMat);
  top.position.y = legH + topThick / 2;
  top.castShadow = true;
  top.receiveShadow = true;
  g.add(top);

  // Blue ESD Anti-static Mat on top of workbench
  const matMesh = new THREE.Mesh(new THREE.BoxGeometry(w - 0.36, 0.012, d - 0.24), esdMat);
  matMesh.position.y = h + 0.006;
  matMesh.receiveShadow = true;
  g.add(matMesh);

  // Steel frame rails + lower shelf + 4 square-tube legs
  const legOffsets = [
    [-w / 2 + 0.1, -d / 2 + 0.1],
    [w / 2 - 0.1, -d / 2 + 0.1],
    [-w / 2 + 0.1, d / 2 - 0.1],
    [w / 2 - 0.1, d / 2 - 0.1],
  ];
  for (const [lx, lz] of legOffsets) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.075, legH, 0.075), steelMat);
    leg.position.set(lx, computeGroundedY(0, legH), lz);
    leg.castShadow = true;
    g.add(leg);
  }

  const lowerShelf = new THREE.Mesh(new THREE.BoxGeometry(w - 0.22, 0.035, d - 0.26), steelMat);
  lowerShelf.position.y = 0.24;
  lowerShelf.receiveShadow = true;
  g.add(lowerShelf);

  addContactShadow(g, 0, 0, w + 0.35, d + 0.35, 0.45);

  parent.add(g);
  colliders.push({
    id,
    minX: x - w / 2,
    maxX: x + w / 2,
    minZ: z - d / 2,
    maxZ: z + d / 2,
  });
  return g;
}

export interface ServerRackHandles {
  group: THREE.Group;
  leds: THREE.Mesh[];
  setStatusColor: (hex: number) => void;
}

export function buildServerRack(
  parent: THREE.Group,
  colliders: AabbCollider[],
  id: string,
  x: number,
  z: number,
  labelTitle: string,
  accentHex = '#38BDF8'
): ServerRackHandles {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  const w = 1.18;
  const h = 2.3;
  const d = 1.04;

  const chassisMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.32,
    metalness: 0.72,
  });
  const frontTex = createServerFrontTexture(accentHex);
  const frontMat = new THREE.MeshStandardMaterial({
    map: frontTex,
    emissive: 0xffffff,
    emissiveMap: frontTex,
    emissiveIntensity: 0.16,
    roughness: 0.38,
    metalness: 0.55,
  });

  // Main rack cabinet with detailed textured front faceplate
  const materials = [
    chassisMat, // +X
    chassisMat, // -X
    chassisMat, // +Y
    chassisMat, // -Y
    frontMat,   // +Z (Front 24-port switches & server blades!)
    chassisMat, // -Z
  ];
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), materials);
  body.position.y = computeGroundedY(0, h);
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // Recessed tinted glass front door + metallic door handle!
  const glassDoor = new THREE.Mesh(
    new THREE.BoxGeometry(w - 0.12, h - 0.14, 0.025),
    new THREE.MeshPhysicalMaterial({
      color: 0x0f172a,
      transparent: true,
      opacity: 0.28,
      roughness: 0.08,
      metalness: 0.15,
      clearcoat: 1.0,
    })
  );
  glassDoor.position.set(0, computeGroundedY(0, h), d / 2 + 0.025);
  g.add(glassDoor);

  const handle = new THREE.Mesh(
    new THREE.BoxGeometry(0.04, 0.24, 0.05),
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.85, roughness: 0.2 })
  );
  handle.position.set(w / 2 - 0.1, 1.18, d / 2 + 0.05);
  g.add(handle);

  // Dynamic status LED beacon bar along front top rail
  const leds: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const led = new THREE.Mesh(
      new THREE.SphereGeometry(0.036, 10, 8),
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x38bdf8,
        emissiveIntensity: 1.0,
      })
    );
    led.position.set(-0.24 + i * 0.16, h - 0.08, d / 2 + 0.04);
    g.add(led);
    leds.push(led);
  }

  // Top illuminated station plaque
  const plaqueTex = createLabelTexture(labelTitle, '', '#0F172A', accentHex, '#FFFFFF');
  const plaque = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.08, 0.34, 0.06),
    new THREE.MeshStandardMaterial({ map: plaqueTex, roughness: 0.35 })
  );
  plaque.position.set(0, h + 0.24, 0);
  g.add(plaque);

  addContactShadow(g, 0, 0, w + 0.45, d + 0.45, 0.58);

  parent.add(g);
  colliders.push({
    id,
    minX: x - w / 2,
    maxX: x + w / 2,
    minZ: z - d / 2,
    maxZ: z + d / 2,
  });

  const setStatusColor = (hex: number) => {
    for (const led of leds) {
      const m = led.material as THREE.MeshStandardMaterial;
      m.color.setHex(hex);
      m.emissive.setHex(hex);
    }
  };

  return { group: g, leds, setStatusColor };
}

export function buildStationPlaque(
  parent: THREE.Group,
  x: number,
  y: number,
  z: number,
  title: string,
  subtitle = '',
  accentHex = '#F59E0B',
  width = 1.65
): THREE.Mesh {
  const tex = createLabelTexture(title, subtitle, '#0F172A', accentHex, '#FFFFFF');
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(width, width * 0.28, 0.05),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35 })
  );
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

export function buildMonitorProp(
  parent: THREE.Group,
  x: number,
  surfaceY: number,
  z: number,
  header: string,
  lines: string[],
  statusOk = false
): {
  group: THREE.Group;
  screenMesh: THREE.Mesh;
  updateScreen: (h: string, l: string[], ok: boolean) => void;
} {
  const g = new THREE.Group();
  g.position.set(x, surfaceY, z);

  const metalMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    metalness: 0.7,
    roughness: 0.3,
  });

  // Base plate + vertical arm
  const basePlate = new THREE.Mesh(new RoundedBoxGeometry(0.36, 0.025, 0.24, 2, 0.01), metalMat);
  basePlate.position.y = 0.0125;
  const stand = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.26, 0.06), metalMat);
  stand.position.set(0, 0.14, -0.04);
  g.add(basePlate, stand);

  const frame = new THREE.Mesh(
    new RoundedBoxGeometry(0.92, 0.56, 0.05, 3, 0.02),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3, metalness: 0.35 })
  );
  frame.position.y = 0.44;
  frame.castShadow = true;
  g.add(frame);

  const tex = createScreenTexture(header, lines, statusOk);
  const screenMat = new THREE.MeshStandardMaterial({
    map: tex,
    emissive: 0xffffff,
    emissiveMap: tex,
    emissiveIntensity: 0.6,
    roughness: 0.12,
  });
  const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.48), screenMat);
  screenMesh.position.set(0, 0.44, 0.029);
  g.add(screenMesh);

  // Keyboard & Mouse on desk in front of monitor!
  const kb = new THREE.Mesh(
    new RoundedBoxGeometry(0.46, 0.024, 0.16, 2, 0.008),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 })
  );
  kb.position.set(-0.06, 0.012, 0.28);
  const mouse = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.032, 0.04, 6, 8),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4 })
  );
  mouse.rotation.x = Math.PI / 2;
  mouse.position.set(0.28, 0.024, 0.28);
  g.add(kb, mouse);

  parent.add(g);

  const updateScreen = (h: string, l: string[], ok: boolean) => {
    const newTex = createScreenTexture(h, l, ok);
    screenMat.map?.dispose();
    screenMat.map = newTex;
    screenMat.emissiveMap = newTex;
    screenMat.needsUpdate = true;
  };

  return { group: g, screenMesh, updateScreen };
}

/** Realistic Red Metallic CO2 Fire Extinguisher (gauge + brass valve + hose + conical horn) */
export function buildRealisticApar(parent: THREE.Group, x: number, z: number): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  const redMat = new THREE.MeshPhysicalMaterial({
    color: 0xdc2626,
    roughness: 0.22,
    metalness: 0.35,
    clearcoat: 0.7,
  });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.85, roughness: 0.25 });
  const rubberMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.65 });

  const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.62, 20), redMat);
  cyl.position.y = computeGroundedY(0, 0.62);
  cyl.castShadow = true;
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
    redMat
  );
  dome.position.y = 0.62;
  const valve = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.05, 0.12, 12), brassMat);
  valve.position.y = 0.8;
  const lever = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.024, 0.04), rubberMat);
  lever.position.set(0.06, 0.86, 0);
  lever.rotation.z = 0.2;
  const gauge = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.036, 0.02, 12),
    new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x059669, emissiveIntensity: 0.35 })
  );
  gauge.rotation.x = Math.PI / 2;
  gauge.position.set(0, 0.8, 0.055);
  const horn = new THREE.Mesh(
    new THREE.ConeGeometry(0.095, 0.3, 14, 1, true),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45, side: THREE.DoubleSide })
  );
  horn.position.set(-0.2, 0.58, 0.04);
  horn.rotation.z = 0.18;

  g.add(cyl, dome, valve, lever, gauge, horn);
  addContactShadow(g, 0, 0, 0.65, 0.65, 0.5);
  parent.add(g);
  return g;
}

/** Realistic Open-Side PC Tower with Green Motherboard, Metallic Heatsink Fan, RAM & PSU */
export function buildRealisticOpenPc(
  parent: THREE.Group,
  x: number,
  surfaceY: number,
  z: number
): { group: THREE.Group; led: THREE.Mesh } {
  const g = new THREE.Group();
  g.position.set(x, surfaceY, z);

  const steelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.65 });
  const pcbMat = new THREE.MeshStandardMaterial({ color: 0x047857, roughness: 0.48, metalness: 0.18 });
  const alumMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.25, metalness: 0.85 });

  // Outer case frame (left-side open facing +Z so you see inside!)
  const backPanel = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.56, 0.04), steelMat);
  backPanel.position.set(0, 0.28, -0.2);
  const topPanel = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.04, 0.44), steelMat);
  topPanel.position.set(0, 0.56, 0);
  const botPanel = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.04, 0.44), steelMat);
  botPanel.position.set(0, 0.02, 0);
  const sideR = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.56, 0.44), steelMat);
  sideR.position.set(0.36, 0.28, 0);
  const sideL = sideR.clone();
  sideL.position.x = -0.36;

  // Motherboard PCB + Metallic CPU Cooler + Dual RAM Sticks + PSU Box
  const mobo = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.44, 0.02), pcbMat);
  mobo.position.set(-0.08, 0.29, -0.15);
  const cooler = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.09, 14), alumMat);
  cooler.rotation.x = Math.PI / 2;
  cooler.position.set(-0.12, 0.34, -0.09);
  const ram1 = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.18, 0.05), new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.4 }));
  ram1.position.set(0.05, 0.34, -0.11);
  const ram2 = ram1.clone();
  ram2.position.x = 0.09;
  const psu = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.18, 0.28), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 }));
  psu.position.set(0.22, 0.13, -0.04);

  const led = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 1.0 })
  );
  led.position.set(0.3, 0.45, 0.22);

  g.add(backPanel, topPanel, botPanel, sideR, sideL, mobo, cooler, ram1, ram2, psu, led);
  parent.add(g);
  return { group: g, led };
}

/** Realistic Industrial MCB Wall Cabinet with 6 Toggle Breakers & ISO High-Voltage Decal */
export function buildRealisticMcbPanel(
  parent: THREE.Group,
  x: number,
  y: number,
  z: number
): { group: THREE.Group; led: THREE.Mesh } {
  const g = new THREE.Group();
  g.position.set(x, y, z);

  const cabMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.4, metalness: 0.65 });
  const cab = new THREE.Mesh(new RoundedBoxGeometry(0.98, 1.2, 0.24, 3, 0.02), cabMat);
  cab.castShadow = true;
  g.add(cab);

  // Recessed inner breaker plate + 6 miniature circuit breaker toggles
  const plate = new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 0.5, 0.04),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 })
  );
  plate.position.set(0, -0.08, 0.12);
  g.add(plate);

  for (let i = 0; i < 6; i++) {
    const mcb = new THREE.Mesh(
      new THREE.BoxGeometry(0.09, 0.24, 0.06),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4 })
    );
    mcb.position.set(-0.275 + i * 0.11, -0.08, 0.15);
    const toggle = new THREE.Mesh(
      new THREE.BoxGeometry(0.055, 0.05, 0.05),
      new THREE.MeshStandardMaterial({ color: i === 0 ? 0xdc2626 : 0x0284c7 })
    );
    toggle.position.set(-0.275 + i * 0.11, -0.05, 0.19);
    g.add(mcb, toggle);
  }

  // ISO High-Voltage warning decal on cabinet top
  const hvTex = createIsoSignTexture('warning-high-voltage');
  const decal = new THREE.Mesh(
    new THREE.PlaneGeometry(0.32, 0.32),
    new THREE.MeshStandardMaterial({ map: hvTex, roughness: 0.35 })
  );
  decal.position.set(-0.2, 0.34, 0.13);
  g.add(decal);

  const led = new THREE.Mesh(
    new THREE.SphereGeometry(0.075, 12, 10),
    new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x10b981, emissiveIntensity: 1 })
  );
  led.position.set(0.24, 0.34, 0.14);
  g.add(led);

  parent.add(g);
  return { group: g, led };
}

/** Realistic 12-Meter Truss Telecom Tower with Cross-Bracing, Safety Cage, Coax Feeders & Sector Antennas */
export function buildRealisticTower12m(
  parent: THREE.Group,
  colliders: AabbCollider[],
  towerX: number,
  towerZ: number
): { group: THREE.Group; antennaBeacon: THREE.Mesh } {
  const towerGroup = new THREE.Group();
  towerGroup.position.set(towerX, 0, towerZ);

  const galvMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.78, roughness: 0.28 });
  const redPaintMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, metalness: 0.45, roughness: 0.38 });
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.9 });
  const cableMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.65 });

  // Reinforced concrete foundation plinth
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.32, 2.1), concreteMat);
  plinth.position.y = computeGroundedY(0, 0.32);
  plinth.receiveShadow = true;
  towerGroup.add(plinth);
  addContactShadow(towerGroup, 0, 0, 3.0, 3.0, 0.5);

  // 4 Tapered Steel Corner Legs (12.6m tall)
  const legPos = [
    [-0.68, -0.68],
    [0.68, -0.68],
    [-0.68, 0.68],
    [0.68, 0.68],
  ];
  for (const [lx, lz] of legPos) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.095, 12.6, 10), galvMat);
    leg.position.set(lx, computeGroundedY(0.25, 12.6), lz);
    leg.castShadow = true;
    towerGroup.add(leg);
  }

  // Horizontal & Diagonal X-Bracing + Climbing Rungs + Safety Fall-Arrest Hoops!
  for (let y = 0.8; y <= 12.2; y += 0.65) {
    const isRedZone = Math.floor(y / 2.2) % 2 === 1;
    const mat = isRedZone ? redPaintMat : galvMat;

    // Front climbing rung & rear brace
    const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 1.36, 8), mat);
    rung.rotation.z = Math.PI / 2;
    rung.position.set(0, y, 0.68);
    towerGroup.add(rung);

    const backBrace = rung.clone();
    backBrace.position.z = -0.68;
    towerGroup.add(backBrace);

    // Side cross-bars
    const sideL = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 1.36, 8), mat);
    sideL.rotation.x = Math.PI / 2;
    sideL.position.set(-0.68, y, 0);
    const sideR = sideL.clone();
    sideR.position.x = 0.68;
    towerGroup.add(sideL, sideR);

    // Diagonal bracing every 1.3m
    if (Math.round(y * 10) % 13 === 0) {
      const diag = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.88, 6), mat);
      diag.rotation.z = Math.PI / 4;
      diag.position.set(0, y + 0.55, -0.68);
      towerGroup.add(diag);
    }

    // Circular fall-arrest climbing cage hoops above 2.6m
    if (y >= 2.6 && Math.round(y * 10) % 13 === 0) {
      const hoop = new THREE.Mesh(
        new THREE.TorusGeometry(0.46, 0.02, 6, 18, Math.PI * 1.2),
        galvMat
      );
      hoop.rotation.x = Math.PI / 2;
      hoop.rotation.z = -Math.PI * 0.1;
      hoop.position.set(0, y, 0.96);
      towerGroup.add(hoop);
    }
  }

  // Thick black coaxial RF feeder cables running vertically up rear corner
  const coax = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 12.4, 8), cableMat);
  coax.position.set(-0.52, 6.4, -0.52);
  towerGroup.add(coax);

  // Summit Work Platform + 3 Cellular Sector Antennas + Parabolic Microwave Dish!
  const platform = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.09, 1.9), galvMat);
  platform.position.set(0, 12.1, 0);
  towerGroup.add(platform);

  const sectorMat = new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, roughness: 0.25, clearcoat: 0.4 });
  for (let a = 0; a < 3; a++) {
    const angle = (a * Math.PI * 2) / 3;
    const panel = new THREE.Mesh(new RoundedBoxGeometry(0.28, 1.15, 0.14, 2, 0.03), sectorMat);
    panel.position.set(Math.sin(angle) * 0.95, 12.85, Math.cos(angle) * 0.95);
    panel.rotation.y = angle;
    towerGroup.add(panel);
  }

  // Parabolic Microwave Dish
  const dish = new THREE.Mesh(
    new THREE.SphereGeometry(0.48, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.38),
    sectorMat
  );
  dish.rotation.z = -Math.PI / 2;
  dish.position.set(1.02, 11.4, 0);
  towerGroup.add(dish);

  // Top Lightning Rod & Glowing Aviation Beacon
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 1.8, 10), galvMat);
  mast.position.set(0, 13.4, 0);
  const antennaBeacon = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 14, 12),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 1.1 })
  );
  antennaBeacon.position.set(0, 14.35, 0);
  towerGroup.add(mast, antennaBeacon);

  parent.add(towerGroup);
  colliders.push({
    id: 'tower-base',
    minX: towerX - 0.85,
    maxX: towerX + 0.85,
    minZ: towerZ - 0.85,
    maxZ: towerZ + 0.85,
  });

  return { group: towerGroup, antennaBeacon };
}

/** Realistic Industrial 5R Item Models (distinct recognizable shapes instead of plain cubes!) */
export function buildRealistic5RItem(itemId: string): THREE.Group {
  const g = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.82, roughness: 0.25 });

  if (itemId === 'r-crimp') {
    const h1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.26, 6, 10), new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.4 }));
    h1.rotation.z = Math.PI / 2;
    h1.position.z = -0.05;
    const h2 = h1.clone();
    h2.position.z = 0.05;
    const head = new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.05, 0.14, 2, 0.015), metal);
    head.position.x = 0.18;
    g.add(h1, h2, head);
    g.position.y = 0.04;
  } else if (itemId === 'r-tester') {
    const body = new THREE.Mesh(
      new RoundedBoxGeometry(0.24, 0.08, 0.34, 2, 0.02),
      new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.35 })
    );
    body.position.y = 0.04;
    for (let i = 0; i < 4; i++) {
      const led = new THREE.Mesh(
        new THREE.SphereGeometry(0.016, 8, 6),
        new THREE.MeshBasicMaterial({ color: 0x4ade80 })
      );
      led.position.set(-0.075 + i * 0.05, 0.085, -0.05);
      g.add(led);
    }
    g.add(body);
  } else if (itemId === 'r-damaged-cable') {
    const coil = new THREE.Mesh(
      new THREE.TorusGeometry(0.18, 0.04, 10, 20),
      new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.7 })
    );
    coil.rotation.x = Math.PI / 2;
    coil.position.y = 0.04;
    const burn = new THREE.Mesh(
      new THREE.SphereGeometry(0.06, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0x171717, roughness: 0.95 })
    );
    burn.position.set(0.16, 0.05, 0);
    g.add(coil, burn);
  } else if (itemId === 'r-coffee') {
    const cup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 0.075, 0.24, 16),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 })
    );
    cup.position.y = 0.12;
    const sleeve = new THREE.Mesh(
      new THREE.CylinderGeometry(0.095, 0.088, 0.1, 16),
      new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.8 })
    );
    sleeve.position.y = 0.12;
    const lid = new THREE.Mesh(
      new THREE.CylinderGeometry(0.108, 0.108, 0.03, 16),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 })
    );
    lid.position.y = 0.245;
    g.add(cup, sleeve, lid);
  } else if (itemId === 'r-scrap-box') {
    const tex = createCardboardTexture();
    const box = new THREE.Mesh(
      new RoundedBoxGeometry(0.46, 0.34, 0.4, 2, 0.02),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.88 })
    );
    box.position.y = 0.17;
    box.castShadow = true;
    g.add(box);
  } else {
    // RJ45 Connector Organizer Case (Translucent case with gold RJ45 pins inside)
    const caseMesh = new THREE.Mesh(
      new RoundedBoxGeometry(0.32, 0.09, 0.24, 2, 0.02),
      new THREE.MeshPhysicalMaterial({ color: 0xe0e7ff, transparent: true, opacity: 0.65, roughness: 0.15, clearcoat: 0.8 })
    );
    caseMesh.position.y = 0.045;
    const goldBits = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.04, 0.16),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.75, roughness: 0.3 })
    );
    goldBits.position.y = 0.04;
    g.add(caseMesh, goldBits);
  }

  return g;
}

export interface FireVisual {
  group: THREE.Group;
  update: (elapsed: number, intensity: number) => void;
}

export function buildFireVisual(parent: THREE.Group, x: number, y: number, z: number): FireVisual {
  const group = new THREE.Group();
  group.position.set(x, y, z);

  const outer = new THREE.Mesh(
    new THREE.ConeGeometry(0.42, 1.05, 10),
    new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.85 })
  );
  outer.position.y = 0.52;

  const inner = new THREE.Mesh(
    new THREE.ConeGeometry(0.24, 0.72, 9),
    new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.92 })
  );
  inner.position.y = 0.36;

  const light = new THREE.PointLight(0xf97316, 2.5, 7);
  light.position.y = 0.65;

  group.add(outer, inner, light);
  group.visible = false;
  parent.add(group);

  const update = (elapsed: number, intensity: number) => {
    if (intensity <= 0.01) {
      group.visible = false;
      return;
    }
    group.visible = true;
    const flicker = 0.88 + Math.sin(elapsed * 22) * 0.14;
    group.scale.set(
      intensity * flicker,
      intensity * (0.9 + Math.cos(elapsed * 18) * 0.15),
      intensity * flicker
    );
    outer.rotation.y = elapsed * 2.5;
    inner.rotation.y = -elapsed * 3.2;
    light.intensity = intensity * 2.8 * flicker;
  };

  return { group, update };
}
