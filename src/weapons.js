import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { getGunMats, addRBox, addBox, addTorus } from './gunKit.js';
import { GUN_BUILDERS } from './gunModels.js';

/* ------------------------------------------------------------------ */
/* Weapon definitions                                                  */
/* ------------------------------------------------------------------ */
// Model space: barrel points along -Z, up is +Y, origin sits at the grip.
// `scope` is the first-person scope overlay type when zoomed in (ADS).
export const WEAPON_DEFS = [
  {
    id: 'm4', name: 'M4A1 CARBINE', short: 'M4A1', type: 'gun', mode: 'AUTO', key: '1',
    magSize: 30, reserve: 150, rpm: 720, damage: 32, pellets: 1,
    spread: 1.15, adsSpread: 0.22, reloadTime: 1.9, range: 150, falloffStart: 30,
    recoilPitch: 0.0105, recoilYaw: 0.0042, adsFov: 34, cycleTime: 0.12, shake: 0.22,
    viewPos: [0.165, -0.175, -0.47], adsPos: [0.0, -0.156, -0.40], viewScale: 0.92,
    rightHand: [0.0, -0.07, 0.09], leftHand: [0.0, -0.025, -0.30],
    sound: 'm4', tracer: 0xffd27a, muzzleScale: 1.0, scope: 'acog', scopeName: '2.5× PRISM',
  },
  {
    id: 'ak', name: 'AK-47', short: 'AK-47', type: 'gun', mode: 'AUTO', key: '2',
    magSize: 30, reserve: 120, rpm: 600, damage: 40, pellets: 1,
    spread: 1.45, adsSpread: 0.30, reloadTime: 2.25, range: 150, falloffStart: 28,
    recoilPitch: 0.0155, recoilYaw: 0.0062, adsFov: 34, cycleTime: 0.14, shake: 0.3,
    viewPos: [0.17, -0.18, -0.49], adsPos: [0.0, -0.164, -0.42], viewScale: 0.92,
    rightHand: [0.0, -0.075, 0.09], leftHand: [0.0, -0.005, -0.26],
    sound: 'ak', tracer: 0xffc46a, muzzleScale: 1.1, scope: 'pso', scopeName: '4× PSO',
  },
  {
    id: 'mp5', name: 'MP5 SMG', short: 'MP5', type: 'gun', mode: 'AUTO', key: '3',
    magSize: 30, reserve: 180, rpm: 850, damage: 24, pellets: 1,
    spread: 1.0, adsSpread: 0.34, reloadTime: 1.65, range: 110, falloffStart: 16,
    recoilPitch: 0.0072, recoilYaw: 0.0038, adsFov: 44, cycleTime: 0.1, shake: 0.16,
    viewPos: [0.16, -0.165, -0.43], adsPos: [0.0, -0.152, -0.36], viewScale: 0.95,
    rightHand: [0.0, -0.07, 0.09], leftHand: [0.0, -0.01, -0.24],
    sound: 'mp5', tracer: 0xffe09a, muzzleScale: 0.85,
  },
  {
    id: 'spas', name: 'SPAS-12 SHOTGUN', short: 'SPAS', type: 'gun', mode: 'PUMP', key: '4',
    magSize: 7, reserve: 35, rpm: 68, damage: 16, pellets: 8,
    spread: 4.4, adsSpread: 3.1, reloadTime: 2.6, range: 55, falloffStart: 8,
    recoilPitch: 0.034, recoilYaw: 0.009, adsFov: 48, cycleTime: 0.55, shake: 0.6,
    viewPos: [0.18, -0.185, -0.50], adsPos: [0.0, -0.119, -0.42], viewScale: 0.90,
    rightHand: [0.0, -0.07, 0.12], leftHand: [0.0, 0.0, -0.33],
    sound: 'spas', tracer: 0xffd9a0, muzzleScale: 1.5,
  },
  {
    id: 'sniper', name: 'INTERVENTION SNIPER', short: 'SNIPER', type: 'gun', mode: 'BOLT', key: '5',
    magSize: 5, reserve: 30, rpm: 46, damage: 120, pellets: 1,
    spread: 4.2, adsSpread: 0.02, reloadTime: 2.9, range: 260, falloffStart: 80,
    recoilPitch: 0.045, recoilYaw: 0.007, adsFov: 17, cycleTime: 0.8, shake: 0.7,
    viewPos: [0.18, -0.185, -0.52], adsPos: [0.0, -0.148, -0.44], viewScale: 0.88,
    rightHand: [0.0, -0.075, 0.13], leftHand: [0.0, 0.0, -0.29],
    sound: 'sniper', tracer: 0xfff0c0, muzzleScale: 1.7, scope: 'sniper', scopeName: '8× SCOPE',
  },
  {
    id: 'knife', name: 'COMBAT KNIFE', short: 'KNIFE', type: 'knife', mode: 'MELEE', key: '6',
    damage: 55, range: 1.9, swingTime: 0.46,
    viewPos: [0.22, -0.20, -0.42], adsPos: [0.22, -0.20, -0.42], viewScale: 1.0,
    rightHand: [0, 0, 0.035], leftHand: null,
    sound: 'knife',
  },
  {
    id: 'karambit', name: 'KARAMBIT', short: 'KARAMBIT', type: 'knife', mode: 'MELEE', key: '7',
    damage: 42, range: 1.65, swingTime: 0.34,
    viewPos: [0.22, -0.20, -0.40], adsPos: [0.22, -0.20, -0.40], viewScale: 1.0,
    rightHand: [0, 0, 0.045], leftHand: null,
    sound: 'knife',
  },
];

/* ------------------------------------------------------------------ */
/* Merge static parts per material to keep draw calls low              */
/* ------------------------------------------------------------------ */
function mergeMeshes(group) {
  const byMat = new Map();
  for (const ch of [...group.children]) {
    if (!ch.isMesh || ch.userData.noMerge) continue;
    ch.updateMatrix();
    let geo = ch.geometry.index ? ch.geometry.toNonIndexed() : ch.geometry.clone();
    for (const key of Object.keys(geo.attributes)) {
      if (key !== 'position' && key !== 'normal' && key !== 'uv') geo.deleteAttribute(key);
    }
    geo.applyMatrix4(ch.matrix);
    const key = ch.material.uuid;
    if (!byMat.has(key)) byMat.set(key, { mat: ch.material, geos: [] });
    byMat.get(key).geos.push(geo);
    group.remove(ch);
  }
  for (const { mat, geos } of byMat.values()) {
    let merged = null;
    if (geos.length === 1) merged = geos[0];
    else {
      // mergeGeometries needs matching attribute sets; all parts share position/normal/uv.
      merged = mergeGeometries(geos, false);
      if (!merged) {
        for (const g of geos) group.add(new THREE.Mesh(g, mat));
        continue;
      }
    }
    const mesh = new THREE.Mesh(merged, mat);
    mesh.userData.merged = true;
    group.add(mesh);
  }
}

/* ------------------------------------------------------------------ */
/* Public builder                                                      */
/* ------------------------------------------------------------------ */
export function buildWeaponModel(def) {
  const M = getGunMats();
  const group = new THREE.Group();
  const builder = GUN_BUILDERS[def.id];
  const muzzlePos = builder(group, M);
  for (const ch of group.children) {
    if (ch.isGroup) mergeMeshes(ch);
  }
  mergeMeshes(group);
  const muzzle = new THREE.Object3D();
  muzzle.position.set(muzzlePos[0], muzzlePos[1], muzzlePos[2]);
  group.add(muzzle);
  group.userData.muzzle = muzzle;
  return group;
}

/* First-person gloved hands + sleeves, built in weapon model space. */
function makeHand(M, side) {
  const h = new THREE.Group();
  const sx = side === 'right' ? 1 : -1;
  addRBox(h, M.glove, 0.078, 0.088, 0.1, 0, 0, 0, 0.022);
  addRBox(h, M.glovePad, 0.062, 0.022, 0.056, 0, 0.05, -0.005, 0.01);
  for (let i = 0; i < 4; i++) {
    addRBox(h, M.glove, 0.017, 0.066, 0.052, -0.028 + i * 0.019, -0.008, -0.062, 0.008, 0.25);
    addRBox(h, M.glovePad, 0.016, 0.02, 0.032, -0.028 + i * 0.019, 0.028, -0.055, 0.007, 0.25);
  }
  addRBox(h, M.glove, 0.024, 0.054, 0.06, sx * 0.045, 0.012, -0.02, 0.01, 0, 0, sx * -0.35);
  addRBox(h, M.glovePad, 0.085, 0.02, 0.03, 0, -0.048, 0.0, 0.008);
  addRBox(h, M.glovePad, 0.08, 0.012, 0.03, 0, 0.032, 0.04, 0.006);
  addRBox(h, M.sleeve, 0.104, 0.104, 0.1, 0, -0.01, 0.1, 0.024);
  addRBox(h, M.sleeveCamo, 0.112, 0.112, 0.24, 0, -0.01, 0.25, 0.03);
  addRBox(h, M.glovePad, 0.11, 0.11, 0.038, 0, -0.01, 0.075, 0.014);
  addBox(h, M.rubber, 0.114, 0.016, 0.022, 0, 0.045, 0.2);
  addTorus(h, M.rubber, 0.026, 0.006, sx * 0.052, 0.0, 0.1, 0, 0, 0, 6, 14);
  return h;
}

export function buildHands(def) {
  const M = getGunMats();
  const g = new THREE.Group();
  if (def.rightHand) {
    const r = makeHand(M, 'right');
    r.position.set(def.rightHand[0], def.rightHand[1], def.rightHand[2]);
    r.rotation.set(-0.28, 0.05, 0.12);
    g.add(r);
  }
  if (def.leftHand) {
    const l = makeHand(M, 'left');
    l.position.set(def.leftHand[0], def.leftHand[1], def.leftHand[2]);
    l.rotation.set(0.18, -0.08, -0.14);
    g.add(l);
  }
  return g;
}
