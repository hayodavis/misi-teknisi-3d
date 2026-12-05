import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { IsoSignType } from '../data/mission2Data';
import {
  createCardboardTexture,
  createContactShadowTexture,
  createIsoSignTexture,
  createMicroNoiseBumpTexture,
} from './textures';

export type HeldPropType =
  | 'none'
  | 'apar'
  | 'box'
  | 'cable'
  | 'tool'
  | 'blower'
  | 'loto'
  | 'tablet'
  | `sign:${IsoSignType}`;

export interface AvatarPpeState {
  helmet: boolean;
  glasses: boolean;
  harness: boolean;
  esd: boolean;
  gloves: boolean;
  safetyBoots: boolean;
}

export interface TechnicianAvatarController {
  root: THREE.Group;
  setPpeState: (ppe: Partial<AvatarPpeState>) => void;
  setHeldItem: (prop: HeldPropType) => void;
  pointGuideArrowTo: (target: THREE.Vector3 | null) => void;
  updateAnimation: (
    dt: number,
    moveSpeed: number,
    isClimbing: boolean,
    isActionActive: boolean
  ) => void;
  getNozzleWorldPosition: (out: THREE.Vector3) => THREE.Vector3;
}

/**
 * Anatomically Proportioned Sculpted PBR 3D Technician Avatar.
 * Built with smooth capsules, contoured helmet & visor, high-vis technical jacket,
 * tool belt pouches, knee pads, treaded rubber boots, clearcoat safety glasses,
 * full-body harness with metallic D-ring, and grounded soft contact shadow (y = 0.00).
 */
export function createTechnicianAvatar(): TechnicianAvatarController {
  const root = new THREE.Group();
  const bodyRig = new THREE.Group();
  root.add(bodyRig);

  const fabricBump = createMicroNoiseBumpTexture(3, 3);
  const shadowTex = createContactShadowTexture();

  // Soft grounded contact shadow right beneath boots (always grounds character even in Eco Mode)
  const contactShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.15, 1.15),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.72,
    })
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.012;
  root.add(contactShadow);

  // Realistic PBR Materials
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xe6b48a,
    roughness: 0.56,
    metalness: 0.02,
  });
  const jacketMat = new THREE.MeshStandardMaterial({
    color: 0x0b5ea8,
    roughness: 0.68,
    metalness: 0.05,
    bumpMap: fabricBump,
    bumpScale: 0.008,
  });
  const jacketTrimMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.62,
    metalness: 0.08,
  });
  const reflectiveMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.22,
    metalness: 0.65,
    emissive: 0x334155,
    emissiveIntensity: 0.25,
  });
  const hiVisYellowMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    roughness: 0.42,
    metalness: 0.1,
  });
  const pantsMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.78,
    bumpMap: fabricBump,
    bumpScale: 0.01,
  });
  const leatherMat = new THREE.MeshStandardMaterial({
    color: 0x451a03,
    roughness: 0.55,
    metalness: 0.08,
  });
  const metalMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.24,
    metalness: 0.88,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: 0x141418,
    roughness: 0.72,
  });
  const bootDefaultMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.6,
  });
  const bootSafetyMat = new THREE.MeshStandardMaterial({
    color: 0x111827,
    roughness: 0.48,
    metalness: 0.14,
  });
  const soleMat = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    roughness: 0.65,
  });

  // Sculpted Legs (hip pivot y = 0.76; soles touch y = 0.00 exactly!)
  const makeLeg = (xOffset: number) => {
    const hip = new THREE.Group();
    hip.position.set(xOffset, 0.76, 0);

    // Thigh + Shin smooth tapered cylinders
    const thigh = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.105, 0.28, 8, 14),
      pantsMat
    );
    thigh.position.y = -0.18;
    thigh.castShadow = true;
    hip.add(thigh);

    // Tactical Knee Pad
    const kneePad = new THREE.Mesh(
      new RoundedBoxGeometry(0.15, 0.12, 0.07, 2, 0.03),
      jacketTrimMat
    );
    kneePad.position.set(0, -0.35, 0.09);
    hip.add(kneePad);

    const shin = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.088, 0.26, 8, 14),
      pantsMat
    );
    shin.position.y = -0.47;
    shin.castShadow = true;
    hip.add(shin);

    // Realistic Boot (boot height 0.14 + sole 0.04, bottom = 0.76 - 0.67 - 0.09 = 0.00!)
    const bootUpper = new THREE.Mesh(
      new RoundedBoxGeometry(0.19, 0.14, 0.3, 3, 0.05),
      bootDefaultMat
    );
    bootUpper.position.set(0, -0.65, 0.045);
    bootUpper.castShadow = true;
    hip.add(bootUpper);

    const bootSole = new THREE.Mesh(
      new RoundedBoxGeometry(0.205, 0.045, 0.32, 2, 0.015),
      soleMat
    );
    bootSole.position.set(0, -0.7375, 0.045); // bottom = 0.76 - 0.7375 - 0.0225 = 0.00!
    hip.add(bootSole);

    const toeCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.095, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5),
      hiVisYellowMat
    );
    toeCap.scale.set(1.02, 0.72, 1.05);
    toeCap.position.set(0, -0.705, 0.135);
    toeCap.visible = false;
    hip.add(toeCap);

    return { hip, bootUpper, toeCap };
  };

  const leftLeg = makeLeg(-0.135);
  const rightLeg = makeLeg(0.135);
  bodyRig.add(leftLeg.hip, rightLeg.hip);

  // Pelvis & Tool Belt (y = 0.76)
  const pelvis = new THREE.Mesh(
    new RoundedBoxGeometry(0.46, 0.16, 0.26, 3, 0.06),
    pantsMat
  );
  pelvis.position.y = 0.78;
  pelvis.castShadow = true;
  bodyRig.add(pelvis);

  const belt = new THREE.Mesh(
    new RoundedBoxGeometry(0.49, 0.07, 0.29, 2, 0.02),
    leatherMat
  );
  belt.position.y = 0.85;
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.075, 0.04), metalMat);
  buckle.position.set(0, 0.85, 0.145);
  const pouchL = new THREE.Mesh(new RoundedBoxGeometry(0.1, 0.15, 0.12, 2, 0.02), leatherMat);
  pouchL.position.set(-0.26, 0.8, 0.02);
  const pouchR = new THREE.Mesh(new RoundedBoxGeometry(0.1, 0.15, 0.12, 2, 0.02), leatherMat);
  pouchR.position.set(0.26, 0.8, 0.02);
  bodyRig.add(belt, buckle, pouchL, pouchR);

  // Sculpted Torso / Technician Work Jacket (y = 0.84 -> 1.44)
  const torso = new THREE.Mesh(
    new RoundedBoxGeometry(0.5, 0.56, 0.29, 5, 0.1),
    jacketMat
  );
  torso.position.y = 1.14;
  torso.castShadow = true;
  bodyRig.add(torso);

  // Dark shoulder yoke & collar
  const yoke = new THREE.Mesh(
    new RoundedBoxGeometry(0.515, 0.16, 0.305, 4, 0.06),
    jacketTrimMat
  );
  yoke.position.y = 1.35;
  bodyRig.add(yoke);

  const collar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.13, 0.09, 16),
    jacketTrimMat
  );
  collar.position.y = 1.45;
  bodyRig.add(collar);

  // High-vis yellow + metallic reflective stripes around chest & waist
  const stripeBand = new THREE.Mesh(
    new RoundedBoxGeometry(0.518, 0.085, 0.308, 3, 0.02),
    hiVisYellowMat
  );
  stripeBand.position.y = 1.02;
  const silverTape = new THREE.Mesh(
    new RoundedBoxGeometry(0.522, 0.036, 0.312, 2, 0.01),
    reflectiveMat
  );
  silverTape.position.y = 1.02;
  bodyRig.add(stripeBand, silverTape);

  // Chest ID Badge card
  const idCard = new THREE.Mesh(
    new THREE.BoxGeometry(0.09, 0.12, 0.015),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 })
  );
  idCard.position.set(-0.12, 1.22, 0.15);
  bodyRig.add(idCard);

  // Sculpted Full-Body Safety Harness Overlay (Orange webbing + metal buckles + back D-Ring + lanyard)
  const harnessGroup = new THREE.Group();
  const harnessMat = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    roughness: 0.45,
    bumpMap: fabricBump,
    bumpScale: 0.01,
  });
  const hStrapL = new THREE.Mesh(new RoundedBoxGeometry(0.065, 0.6, 0.33, 2, 0.015), harnessMat);
  hStrapL.position.set(-0.135, 1.14, 0);
  const hStrapR = hStrapL.clone();
  hStrapR.position.x = 0.135;
  const chestStrap = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.055, 0.04), harnessMat);
  chestStrap.position.set(0, 1.18, 0.155);
  const chestBuckle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.075, 0.05), metalMat);
  chestBuckle.position.set(0, 1.18, 0.165);
  const dRing = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.014, 10, 18), metalMat);
  dRing.position.set(0, 1.26, -0.17);
  // Coiled Double Lanyard + Carabiner clip at hip
  const lanyardLoop = new THREE.Mesh(
    new THREE.TorusGeometry(0.11, 0.018, 8, 18),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.5 })
  );
  lanyardLoop.position.set(0.24, 0.96, -0.13);
  lanyardLoop.rotation.y = Math.PI / 3;
  harnessGroup.add(hStrapL, hStrapR, chestStrap, chestBuckle, dRing, lanyardLoop);
  harnessGroup.visible = false;
  bodyRig.add(harnessGroup);

  // Articulated Sculpted Arms (shoulder pivot y = 1.35)
  const gloveMat = new THREE.MeshStandardMaterial({
    color: 0xea580c,
    roughness: 0.52,
    bumpMap: fabricBump,
    bumpScale: 0.01,
  });
  const makeArm = (xOffset: number) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(xOffset, 1.35, 0);

    const deltoid = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 12), jacketTrimMat);
    deltoid.castShadow = true;
    shoulder.add(deltoid);

    const upperArm = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.075, 0.22, 8, 12),
      jacketMat
    );
    upperArm.position.y = -0.15;
    upperArm.castShadow = true;
    shoulder.add(upperArm);

    const foreArm = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.068, 0.22, 8, 12),
      jacketMat
    );
    foreArm.position.set(0, -0.37, 0.025);
    foreArm.rotation.x = -0.12;
    foreArm.castShadow = true;
    shoulder.add(foreArm);

    const cuff = new THREE.Mesh(
      new THREE.CylinderGeometry(0.072, 0.068, 0.045, 12),
      jacketTrimMat
    );
    cuff.position.set(0, -0.49, 0.04);
    shoulder.add(cuff);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), skinMat);
    hand.scale.set(0.95, 1.15, 0.85);
    hand.position.set(0, -0.55, 0.045);
    hand.castShadow = true;
    shoulder.add(hand);

    return { shoulder, hand };
  };

  const leftArm = makeArm(-0.33);
  const rightArm = makeArm(0.33);
  bodyRig.add(leftArm.shoulder, rightArm.shoulder);

  // Coiled ESD Wrist Strap on right forearm
  const esdStrap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.082, 0.082, 0.06, 16),
    new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x059669,
      emissiveIntensity: 0.45,
      roughness: 0.35,
    })
  );
  esdStrap.position.set(0, -0.47, 0.04);
  esdStrap.visible = false;
  rightArm.shoulder.add(esdStrap);

  // Contoured Head & Neck (y = 1.66)
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.14, 14), skinMat);
  neck.position.y = 1.49;
  bodyRig.add(neck);

  const headGroup = new THREE.Group();
  headGroup.position.y = 1.66;
  bodyRig.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.175, 20, 16), skinMat);
  head.scale.set(0.96, 1.08, 1.0);
  head.castShadow = true;
  headGroup.add(head);

  // Ears & subtle nose bridge
  const earL = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), skinMat);
  earL.position.set(-0.168, -0.01, -0.01);
  const earR = earL.clone();
  earR.position.x = 0.168;
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.055, 8), skinMat);
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, -0.01, 0.178);
  headGroup.add(earL, earR, nose);

  // Sculpted Hair Cap
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.184, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.56),
    hairMat
  );
  hairCap.scale.set(0.98, 1.06, 1.03);
  hairCap.position.set(0, 0.025, -0.02);
  headGroup.add(hairCap);

  // Eyes & Brows
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.15 });
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.021, 10, 8), eyeMat);
  eyeL.position.set(-0.062, 0.025, 0.155);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.062;
  headGroup.add(eyeL, eyeR);

  // Realistic Sculpted Industrial Hard Hat (crown rib + front bill + chinstrap)
  const helmetGroup = new THREE.Group();
  const helmetMat = new THREE.MeshPhysicalMaterial({
    color: 0xfacc15,
    roughness: 0.22,
    metalness: 0.05,
    clearcoat: 0.65,
    clearcoatRoughness: 0.2,
  });
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(0.218, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.54),
    helmetMat
  );
  dome.position.y = 0.045;
  dome.castShadow = true;
  const crownRib = new THREE.Mesh(
    new RoundedBoxGeometry(0.065, 0.06, 0.34, 3, 0.02),
    helmetMat
  );
  crownRib.position.set(0, 0.24, -0.01);
  const brim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.24, 0.022, 22),
    helmetMat
  );
  brim.position.set(0, 0.052, 0.035);
  const frontBill = new THREE.Mesh(
    new RoundedBoxGeometry(0.26, 0.022, 0.14, 2, 0.01),
    helmetMat
  );
  frontBill.position.set(0, 0.05, 0.21);
  frontBill.rotation.x = 0.12;
  const chinStrap = new THREE.Mesh(
    new THREE.TorusGeometry(0.165, 0.012, 8, 18, Math.PI),
    jacketTrimMat
  );
  chinStrap.rotation.z = Math.PI;
  chinStrap.position.set(0, 0.0, 0.01);
  helmetGroup.add(dome, crownRib, brim, frontBill, chinStrap);
  helmetGroup.visible = false;
  headGroup.add(helmetGroup);

  // Wrap-around Polycarbonate Safety Glasses (Physical Clearcoat!)
  const glassesGroup = new THREE.Group();
  const lensMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.48,
    roughness: 0.06,
    metalness: 0.1,
    clearcoat: 1.0,
  });
  const visor = new THREE.Mesh(
    new RoundedBoxGeometry(0.32, 0.095, 0.06, 3, 0.03),
    lensMat
  );
  visor.position.set(0, 0.025, 0.165);
  const frameBar = new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.018, 0.07), jacketTrimMat);
  frameBar.position.set(0, 0.07, 0.162);
  glassesGroup.add(visor, frameBar);
  glassesGroup.visible = false;
  headGroup.add(glassesGroup);

  // Held-item socket directly in front of hands (+Z)
  const heldSocket = new THREE.Group();
  heldSocket.position.set(0, 1.08, 0.48);
  bodyRig.add(heldSocket);

  const nozzleMarker = new THREE.Object3D();
  nozzleMarker.position.set(0, 0.06, 0.36);
  heldSocket.add(nozzleMarker);

  // Floating sleek 3D Waypoint Chevron above head
  const guideGroup = new THREE.Group();
  guideGroup.position.y = 2.3;
  const arrowCone = new THREE.Mesh(
    new THREE.ConeGeometry(0.13, 0.34, 8),
    new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.7,
      roughness: 0.25,
      metalness: 0.2,
    })
  );
  arrowCone.rotation.x = Math.PI / 2;
  guideGroup.add(arrowCone);
  guideGroup.visible = false;
  root.add(guideGroup);

  let currentProp: HeldPropType = 'none';
  let walkPhase = 0;

  const clearHeldProp = () => {
    while (heldSocket.children.length > 1) {
      heldSocket.remove(heldSocket.children[heldSocket.children.length - 1]);
    }
  };

  const setHeldItem = (prop: HeldPropType) => {
    if (prop === currentProp) return;
    currentProp = prop;
    clearHeldProp();

    if (prop === 'none') return;

    if (prop === 'apar') {
      const g = new THREE.Group();
      const tank = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.11, 0.46, 18),
        new THREE.MeshPhysicalMaterial({ color: 0xdc2626, roughness: 0.24, metalness: 0.3, clearcoat: 0.5 })
      );
      const domeTop = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.5),
        new THREE.MeshPhysicalMaterial({ color: 0xdc2626, roughness: 0.24, metalness: 0.3, clearcoat: 0.5 })
      );
      domeTop.position.y = 0.23;
      const valve = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.08, 12), metalMat);
      valve.position.y = 0.34;
      const horn = new THREE.Mesh(
        new THREE.ConeGeometry(0.085, 0.28, 14, 1, true),
        new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.45, side: THREE.DoubleSide })
      );
      horn.rotation.x = Math.PI / 2;
      horn.position.set(0, 0.22, 0.22);
      g.add(tank, domeTop, valve, horn);
      heldSocket.add(g);
    } else if (prop === 'box') {
      const boxTex = createCardboardTexture();
      const box = new THREE.Mesh(
        new RoundedBoxGeometry(0.42, 0.32, 0.36, 2, 0.02),
        new THREE.MeshStandardMaterial({ map: boxTex, roughness: 0.85 })
      );
      heldSocket.add(box);
    } else if (prop === 'cable') {
      const torus = new THREE.Mesh(
        new THREE.TorusGeometry(0.16, 0.036, 10, 20),
        new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45 })
      );
      heldSocket.add(torus);
    } else if (prop === 'tool') {
      // Detailed blue-handled crimping pliers
      const tg = new THREE.Group();
      const h1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.025, 0.22, 6, 8), new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.4 }));
      h1.rotation.x = Math.PI / 2;
      h1.position.x = -0.04;
      const h2 = h1.clone();
      h2.position.x = 0.04;
      const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.04, 0.12), metalMat);
      jaw.position.z = 0.16;
      tg.add(h1, h2, jaw);
      heldSocket.add(tg);
    } else if (prop === 'blower') {
      const blower = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.CylinderGeometry(0.1, 0.1, 0.26, 14),
        new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.32, metalness: 0.2 })
      );
      body.rotation.x = Math.PI / 2;
      const tip = new THREE.Mesh(
        new THREE.CylinderGeometry(0.032, 0.058, 0.25, 12),
        jacketTrimMat
      );
      tip.rotation.x = Math.PI / 2;
      tip.position.z = 0.22;
      blower.add(body, tip);
      heldSocket.add(blower);
    } else if (prop === 'loto') {
      const lg = new THREE.Group();
      const body = new THREE.Mesh(
        new RoundedBoxGeometry(0.18, 0.2, 0.08, 2, 0.02),
        new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.32, metalness: 0.25 })
      );
      const shackle = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.018, 8, 16, Math.PI), metalMat);
      shackle.position.y = 0.1;
      lg.add(body, shackle);
      heldSocket.add(lg);
    } else if (prop === 'tablet') {
      const tab = new THREE.Mesh(
        new RoundedBoxGeometry(0.34, 0.24, 0.035, 2, 0.015),
        new THREE.MeshStandardMaterial({
          color: 0x0f172a,
          emissive: 0x0284c7,
          emissiveIntensity: 0.45,
          roughness: 0.18,
          metalness: 0.4,
        })
      );
      tab.rotation.x = -0.42;
      heldSocket.add(tab);
    } else if (prop.startsWith('sign:')) {
      const signType = prop.slice(5) as IsoSignType;
      const tex = createIsoSignTexture(signType);
      const board = new THREE.Mesh(
        new THREE.BoxGeometry(0.48, 0.48, 0.04),
        new THREE.MeshStandardMaterial({ map: tex, roughness: 0.3 })
      );
      heldSocket.add(board);
    }
  };

  const setPpeState = (ppe: Partial<AvatarPpeState>) => {
    if (ppe.helmet !== undefined) helmetGroup.visible = ppe.helmet;
    if (ppe.glasses !== undefined) glassesGroup.visible = ppe.glasses;
    if (ppe.harness !== undefined) harnessGroup.visible = ppe.harness;
    if (ppe.esd !== undefined) esdStrap.visible = ppe.esd;
    if (ppe.gloves !== undefined) {
      const m = ppe.gloves ? gloveMat : skinMat;
      leftArm.hand.material = m;
      rightArm.hand.material = m;
    }
    if (ppe.safetyBoots !== undefined) {
      const m = ppe.safetyBoots ? bootSafetyMat : bootDefaultMat;
      leftLeg.bootUpper.material = m;
      rightLeg.bootUpper.material = m;
      leftLeg.toeCap.visible = ppe.safetyBoots;
      rightLeg.toeCap.visible = ppe.safetyBoots;
    }
  };

  const pointGuideArrowTo = (target: THREE.Vector3 | null) => {
    if (!target) {
      guideGroup.visible = false;
      return;
    }
    const dx = target.x - root.position.x;
    const dz = target.z - root.position.z;
    const dist = Math.hypot(dx, dz);
    if (dist < 1.1) {
      guideGroup.visible = false;
      return;
    }
    guideGroup.visible = true;
    const worldAngle = Math.atan2(dx, dz);
    guideGroup.rotation.y = worldAngle - root.rotation.y;
  };

  const updateAnimation = (
    dt: number,
    moveSpeed: number,
    isClimbing: boolean,
    isActionActive: boolean
  ) => {
    const carrying = currentProp !== 'none';
    contactShadow.visible = !isClimbing;

    if (isClimbing) {
      walkPhase += dt * (moveSpeed > 0.05 ? 9.5 : 1.5);
      const swing = moveSpeed > 0.05 ? Math.sin(walkPhase) * 0.72 : 0;
      leftArm.shoulder.rotation.x = -2.25 + swing;
      rightArm.shoulder.rotation.x = -2.25 - swing;
      leftLeg.hip.rotation.x = -0.45 - swing * 0.6;
      rightLeg.hip.rotation.x = -0.45 + swing * 0.6;
      bodyRig.position.y = 0;
    } else if (moveSpeed > 0.05) {
      walkPhase += dt * 11.5;
      const swing = Math.sin(walkPhase) * 0.65;
      leftLeg.hip.rotation.x = swing;
      rightLeg.hip.rotation.x = -swing;

      if (carrying) {
        leftArm.shoulder.rotation.x = -1.1 + Math.sin(walkPhase) * 0.08;
        rightArm.shoulder.rotation.x = -1.1 - Math.sin(walkPhase) * 0.08;
      } else {
        leftArm.shoulder.rotation.x = -swing * 0.72;
        rightArm.shoulder.rotation.x = swing * 0.72;
      }
      bodyRig.position.y = Math.abs(Math.sin(walkPhase)) * 0.04;
      bodyRig.rotation.z = Math.sin(walkPhase) * 0.025;
    } else {
      walkPhase += dt * 2.1;
      leftLeg.hip.rotation.x *= 0.82;
      rightLeg.hip.rotation.x *= 0.82;
      bodyRig.rotation.z *= 0.82;
      if (carrying) {
        const shake = isActionActive ? Math.sin(walkPhase * 12) * 0.1 : 0;
        leftArm.shoulder.rotation.x = -1.12 + shake;
        rightArm.shoulder.rotation.x = -1.12 - shake;
      } else {
        leftArm.shoulder.rotation.x *= 0.82;
        rightArm.shoulder.rotation.x *= 0.82;
      }
      bodyRig.position.y = Math.sin(walkPhase) * 0.01;
    }

    if (guideGroup.visible) {
      guideGroup.position.y = 2.3 + Math.sin(walkPhase * 1.4) * 0.08;
    }
  };

  const getNozzleWorldPosition = (out: THREE.Vector3) => {
    root.updateMatrixWorld(true);
    return nozzleMarker.getWorldPosition(out);
  };

  return {
    root,
    setPpeState,
    setHeldItem,
    pointGuideArrowTo,
    updateAnimation,
    getNozzleWorldPosition,
  };
}
