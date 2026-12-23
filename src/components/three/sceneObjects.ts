import * as THREE from 'three';
import {
  createBadgeCardTexture,
  createNotebookLabelTexture,
  createSoftShadowTexture,
} from './textures';
import { ItemCategory } from '../../types';

export type FloatingItemId = 'backpack' | 'bottle' | 'idcard' | 'headphones' | 'notebook';

export interface FloatingItemSpec {
  id: FloatingItemId;
  label: string;
  category: ItemCategory;
  basePos: [number, number, number];
  baseRot: [number, number, number];
  floatAmp: number;
  floatSpeed: number;
  floatPhase: number;
  shadowOffset: [number, number];
  shadowSize: [number, number];
  shadowOpacity: number;
}

export const FLOATING_ITEMS: FloatingItemSpec[] = [
  {
    id: 'backpack',
    label: 'Campus Backpack',
    category: 'Bags',
    basePos: [0.05, 0.25, -0.35],
    baseRot: [0.04, -0.08, 0.0],
    floatAmp: 0.05,
    floatSpeed: 0.8,
    floatPhase: 0.0,
    shadowOffset: [-0.08, -0.35],
    shadowSize: [3.2, 1.55],
    shadowOpacity: 0.56,
  },
  {
    id: 'bottle',
    label: 'Insulated Bottle',
    category: 'Water Bottles',
    basePos: [-2.38, 1.48, -0.3],
    baseRot: [0.04, 0.22, -0.02],
    floatAmp: 0.065,
    floatSpeed: 0.92,
    floatPhase: 1.4,
    shadowOffset: [-2.38, -0.3],
    shadowSize: [1.3, 0.9],
    shadowOpacity: 0.36,
  },
  {
    id: 'idcard',
    label: 'Campus ID Badge',
    category: 'ID Cards',
    basePos: [-2.35, -1.05, 0.72],
    baseRot: [-0.06, 0.26, -0.14],
    floatAmp: 0.055,
    floatSpeed: 0.86,
    floatPhase: 2.5,
    shadowOffset: [-2.35, 0.72],
    shadowSize: [1.65, 0.85],
    shadowOpacity: 0.32,
  },
  {
    id: 'headphones',
    label: 'Over-Ear Headphones',
    category: 'Electronics',
    basePos: [2.42, 1.42, -0.15],
    baseRot: [0.12, -0.45, 0.26],
    floatAmp: 0.06,
    floatSpeed: 0.95,
    floatPhase: 3.6,
    shadowOffset: [2.42, -0.15],
    shadowSize: [1.85, 1.05],
    shadowOpacity: 0.34,
  },
  {
    id: 'notebook',
    label: 'Spiral Notebook',
    category: 'Books',
    basePos: [2.35, -0.82, 0.65],
    baseRot: [-0.12, -0.38, -0.22],
    floatAmp: 0.055,
    floatSpeed: 0.78,
    floatPhase: 4.8,
    shadowOffset: [2.35, 0.65],
    shadowSize: [2.35, 1.25],
    shadowOpacity: 0.42,
  },
];

function createRoundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const hw = w / 2;
  const hh = h / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return shape;
}

function enableShadowsAndId(group: THREE.Object3D, id: FloatingItemId) {
  group.traverse((child) => {
    child.userData.floatingId = id;
    if (child instanceof THREE.Mesh) {
      child.castShadow = true;
      child.receiveShadow = true;
      child.layers.enable(1);
    }
  });
}

export function buildFloatingCampusObjects(maxAnisotropy: number, isSoftwareGl: boolean): {
  groups: Record<FloatingItemId, THREE.Group>;
  floorElements: THREE.Group;
  dispose: () => void;
} {
  const badgeTex = createBadgeCardTexture(maxAnisotropy);
  const labelTex = createNotebookLabelTexture(maxAnisotropy);
  const softShadowTex = createSoftShadowTexture();

  // Shared calibrated matte-editorial materials (rich saturation matching reference)
  const campusBlue = new THREE.MeshStandardMaterial({
    color: 0x1546a8,
    roughness: 0.78,
    metalness: 0.02,
    envMapIntensity: 0.22,
  });
  const campusBlueDeep = new THREE.MeshStandardMaterial({
    color: 0x0e3482,
    roughness: 0.8,
    metalness: 0.02,
    envMapIntensity: 0.22,
  });
  const coralRed = new THREE.MeshStandardMaterial({
    color: 0xc2392e,
    roughness: 0.64,
    metalness: 0.03,
    envMapIntensity: 0.22,
  });
  const inkBlack = new THREE.MeshStandardMaterial({
    color: 0x0d151e,
    roughness: 0.56,
    metalness: 0.12,
    envMapIntensity: 0.35,
  });
  const charcoalBottle = new THREE.MeshPhysicalMaterial({
    color: 0x0c1824,
    roughness: 0.44,
    metalness: 0.28,
    clearcoat: 0.2,
    clearcoatRoughness: 0.42,
    envMapIntensity: 0.48,
  });
  const foundGreen = new THREE.MeshStandardMaterial({
    color: 0x0e6e4d,
    roughness: 0.8,
    metalness: 0.02,
    envMapIntensity: 0.2,
  });
  const silverMetal = new THREE.MeshStandardMaterial({
    color: 0xbac4ce,
    roughness: 0.26,
    metalness: 0.86,
    envMapIntensity: 0.85,
  });

  // 1. Central Campus Blue Backpack
  const backpack = new THREE.Group();
  const bodyGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(1.92, 2.52, 0.36), {
    depth: 0.92,
    bevelEnabled: true,
    bevelThickness: 0.14,
    bevelSize: 0.14,
    bevelSegments: 5,
  });
  bodyGeo.center();
  const bodyMesh = new THREE.Mesh(bodyGeo, campusBlue);
  backpack.add(bodyMesh);

  // Front lower zip pocket
  const pocketGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(1.36, 1.06, 0.16), {
    depth: 0.22,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.07,
    bevelSegments: 4,
  });
  pocketGeo.center();
  const pocketMesh = new THREE.Mesh(pocketGeo, campusBlue);
  pocketMesh.position.set(0, -0.56, 0.56);
  backpack.add(pocketMesh);

  // Rounded left & right side pouches
  const pouchGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(0.28, 1.12, 0.12), {
    depth: 0.56,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.07,
    bevelSegments: 4,
  });
  pouchGeo.center();
  const pouchL = new THREE.Mesh(pouchGeo, campusBlueDeep);
  pouchL.position.set(-1.12, -0.54, 0.02);
  const pouchR = pouchL.clone();
  pouchR.position.x = 1.12;
  backpack.add(pouchL, pouchR);

  // Main upper & pocket dark zipper tracks
  const topZip = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.068, 0.05), inkBlack);
  topZip.position.set(0, 0.68, 0.6);
  const pocketZip = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.052, 0.04), inkBlack);
  pocketZip.position.set(0, -0.14, 0.72);
  backpack.add(topZip, pocketZip);

  // Iconic coral-red zipper pull tab
  const pullTab = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.42, 0.06), coralRed);
  pullTab.position.set(0.56, 0.42, 0.63);
  pullTab.rotation.z = 0.24;
  backpack.add(pullTab);

  // Matte-black curved top carry loop
  const handleLoop = new THREE.Mesh(
    new THREE.TorusGeometry(0.32, 0.068, 14, 32, Math.PI),
    inkBlack
  );
  handleLoop.position.set(0, 1.32, 0.0);
  backpack.add(handleLoop);

  // Rear padded shoulder straps (for orbiting depth)
  const strapGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(0.26, 1.72, 0.08), {
    depth: 0.08,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 2,
  });
  strapGeo.center();
  const strapL = new THREE.Mesh(strapGeo, campusBlueDeep);
  strapL.position.set(-0.48, 0.12, -0.66);
  strapL.rotation.x = 0.06;
  const strapR = strapL.clone();
  strapR.position.x = 0.48;
  backpack.add(strapL, strapR);

  enableShadowsAndId(backpack, 'backpack');

  // 2. Dark Matte Water Bottle with Coral Ring
  const bottle = new THREE.Group();
  const profile = [
    new THREE.Vector2(0.0, -1.08),
    new THREE.Vector2(0.34, -1.08),
    new THREE.Vector2(0.39, -1.0),
    new THREE.Vector2(0.39, 0.34),
    new THREE.Vector2(0.22, 0.72),
    new THREE.Vector2(0.21, 0.92),
    new THREE.Vector2(0.0, 0.92),
  ];
  const bottleBody = new THREE.Mesh(new THREE.LatheGeometry(profile, 40), charcoalBottle);
  bottle.add(bottleBody);

  // Signature coral-red silicone band
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.398, 0.034, 14, 40), coralRed);
  band.rotation.x = Math.PI / 2;
  band.position.y = -0.22;
  bottle.add(band);

  // Cap & loop
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.215, 0.22, 0.2, 32), inkBlack);
  cap.position.y = 0.98;
  const capLoop = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.036, 12, 24), inkBlack);
  capLoop.scale.set(0.85, 1.25, 1);
  capLoop.position.y = 1.18;
  bottle.add(cap, capLoop);

  enableShadowsAndId(bottle, 'bottle');

  // 3. Campus ID Card Badge with Green Lanyard
  const idcard = new THREE.Group();
  const cardGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(1.28, 0.9, 0.08), {
    depth: 0.06,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  cardGeo.center();
  const cardMat = new THREE.MeshStandardMaterial({
    color: 0xcfd7e0,
    roughness: 0.62,
    metalness: 0.04,
    envMapIntensity: 0.25,
  });
  const cardBase = new THREE.Mesh(cardGeo, cardMat);
  const cardFront = new THREE.Mesh(
    new THREE.PlaneGeometry(1.28, 0.9),
    new THREE.MeshStandardMaterial({
      map: badgeTex,
      roughness: 0.56,
      metalness: 0.0,
      envMapIntensity: 0.15,
    })
  );
  cardFront.position.z = 0.052;

  const badgeClip = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.09), silverMetal);
  badgeClip.position.set(0, 0.52, 0);
  const lanyardStrap = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.72, 0.035), foundGreen);
  lanyardStrap.position.set(0, 0.92, -0.02);
  idcard.add(cardBase, cardFront, badgeClip, lanyardStrap);

  enableShadowsAndId(idcard, 'idcard');

  // 4. Coral-Red Over-Ear Headphones
  const headphones = new THREE.Group();
  const arch = new THREE.Mesh(
    new THREE.TorusGeometry(0.76, 0.075, 16, 40, Math.PI),
    inkBlack
  );
  arch.position.set(0, 0.12, 0);
  headphones.add(arch);

  const cupOuterGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.24, 36);
  const cupPadGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.12, 32);

  const leftCup = new THREE.Group();
  const outerL = new THREE.Mesh(cupOuterGeo, coralRed);
  outerL.rotation.z = Math.PI / 2;
  const padL = new THREE.Mesh(cupPadGeo, inkBlack);
  padL.rotation.z = Math.PI / 2;
  padL.position.x = 0.14;
  leftCup.add(outerL, padL);
  leftCup.position.set(-0.74, -0.08, 0);
  leftCup.rotation.z = 0.18;

  const rightCup = new THREE.Group();
  const outerR = new THREE.Mesh(cupOuterGeo, coralRed);
  outerR.rotation.z = Math.PI / 2;
  const padR = new THREE.Mesh(cupPadGeo, inkBlack);
  padR.rotation.z = Math.PI / 2;
  padR.position.x = -0.14;
  rightCup.add(outerR, padR);
  rightCup.position.set(0.74, -0.08, 0);
  rightCup.rotation.z = -0.18;

  // Inner black stem details
  const stemGeo = new THREE.BoxGeometry(0.065, 0.34, 0.09);
  const stemL = new THREE.Mesh(stemGeo, inkBlack);
  stemL.position.set(-0.76, 0.14, 0);
  const stemR = stemL.clone();
  stemR.position.x = 0.76;

  headphones.add(leftCup, rightCup, stemL, stemR);
  enableShadowsAndId(headphones, 'headphones');

  // 5. Emerald Green Spiral Notebook
  const notebook = new THREE.Group();
  const coverGeo = new THREE.BoxGeometry(1.56, 2.04, 0.06);
  const frontCover = new THREE.Mesh(coverGeo, foundGreen);
  frontCover.position.z = 0.12;
  const backCover = new THREE.Mesh(coverGeo, foundGreen);
  backCover.position.z = -0.12;
  const pageBlock = new THREE.Mesh(
    new THREE.BoxGeometry(1.48, 1.96, 0.18),
    new THREE.MeshStandardMaterial({ color: 0xf2efe6, roughness: 0.92, metalness: 0 })
  );
  pageBlock.position.set(0.02, 0, 0);

  // White front label with clean graphic bars
  const labelPlate = new THREE.Mesh(
    new THREE.PlaneGeometry(0.92, 0.46),
    new THREE.MeshStandardMaterial({
      map: labelTex,
      roughness: 0.72,
      metalness: 0,
      envMapIntensity: 0.12,
    })
  );
  labelPlate.position.set(0.04, 0.4, 0.155);

  // Dark vertical elastic closure strap on right edge
  const elastic = new THREE.Mesh(new THREE.BoxGeometry(0.065, 2.08, 0.31), inkBlack);
  elastic.position.set(0.56, 0, 0);

  notebook.add(frontCover, backCover, pageBlock, labelPlate, elastic);

  // 9 metallic silver wire spiral rings along left binding
  const ringGeo = new THREE.TorusGeometry(0.16, 0.024, 10, 20);
  for (let i = 0; i < 9; i++) {
    const ry = -0.82 + i * 0.205;
    const ring = new THREE.Mesh(ringGeo, silverMetal);
    ring.rotation.y = Math.PI / 2;
    ring.position.set(-0.79, ry, 0);
    notebook.add(ring);
  }
  enableShadowsAndId(notebook, 'notebook');

  const groups: Record<FloatingItemId, THREE.Group> = {
    backpack,
    bottle,
    idcard,
    headphones,
    notebook,
  };

  for (const spec of FLOATING_ITEMS) {
    const g = groups[spec.id];
    g.position.set(...spec.basePos);
    g.rotation.set(...spec.baseRot);
  }

  // Minimalist concentric floor rings + shadow receiver (closed cleanly inside stage)
  const floorElements = new THREE.Group();
  const floorY = -2.08;

  const lineMatOuter = new THREE.LineBasicMaterial({
    color: 0xc9d1d9,
    transparent: true,
    opacity: 0.92,
  });
  const lineMatInner = new THREE.LineBasicMaterial({
    color: 0xd6dde4,
    transparent: true,
    opacity: 0.88,
  });

  const makeFloorRing = (radius: number, mat: THREE.LineBasicMaterial) => {
    const pts: THREE.Vector3[] = [];
    const segs = 96;
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * radius, floorY + 0.008, Math.sin(a) * radius));
    }
    return new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), mat);
  };

  floorElements.add(makeFloorRing(3.48, lineMatOuter));
  floorElements.add(makeFloorRing(2.02, lineMatInner));

  if (isSoftwareGl) {
    // Crisp soft projected contact shadows on software GL (zero stall, exact look!)
    for (const spec of FLOATING_ITEMS) {
      const shGeo = new THREE.PlaneGeometry(spec.shadowSize[0], spec.shadowSize[1]);
      const shMat = new THREE.MeshBasicMaterial({
        map: softShadowTex,
        transparent: true,
        depthWrite: false,
        opacity: spec.shadowOpacity,
      });
      const sh = new THREE.Mesh(shGeo, shMat);
      sh.rotation.x = -Math.PI / 2;
      sh.position.set(spec.shadowOffset[0], floorY + 0.012, spec.shadowOffset[1]);
      floorElements.add(sh);
    }
  } else {
    // Real soft directional shadow catcher over transparent floor
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 24),
      new THREE.ShadowMaterial({ color: 0x17212b, opacity: 0.14 })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = floorY;
    shadowPlane.receiveShadow = true;
    floorElements.add(shadowPlane);
  }

  return {
    groups,
    floorElements,
    dispose: () => {
      badgeTex.dispose();
      labelTex.dispose();
      softShadowTex.dispose();
    },
  };
}
