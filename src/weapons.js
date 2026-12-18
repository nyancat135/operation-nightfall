import * as THREE from 'three';

/* ------------------------------------------------------------------ */
/* Weapon definitions                                                  */
/* ------------------------------------------------------------------ */
// Model space: barrel points along -Z, up is +Y, origin sits at the grip.
export const WEAPON_DEFS = [
  {
    id: 'm4', name: 'M4A1 CARBINE', short: 'M4A1', type: 'gun', mode: 'AUTO', key: '1',
    magSize: 30, reserve: 150, rpm: 720, damage: 32, pellets: 1,
    spread: 1.15, adsSpread: 0.22, reloadTime: 1.9, range: 150, falloffStart: 30,
    recoilPitch: 0.0105, recoilYaw: 0.0042, adsFov: 42, cycleTime: 0.12, shake: 0.22,
    viewPos: [0.17, -0.175, -0.48], adsPos: [0.0, -0.138, -0.42], viewScale: 0.92,
    rightHand: [0.005, -0.085, 0.10], leftHand: [-0.005, -0.02, -0.31],
    sound: 'm4', tracer: 0xffd27a, muzzleScale: 1.0,
  },
  {
    id: 'ak', name: 'AK-47', short: 'AK-47', type: 'gun', mode: 'AUTO', key: '2',
    magSize: 30, reserve: 120, rpm: 600, damage: 40, pellets: 1,
    spread: 1.45, adsSpread: 0.30, reloadTime: 2.25, range: 150, falloffStart: 28,
    recoilPitch: 0.0155, recoilYaw: 0.0062, adsFov: 44, cycleTime: 0.14, shake: 0.3,
    viewPos: [0.17, -0.18, -0.50], adsPos: [0.0, -0.12, -0.44], viewScale: 0.92,
    rightHand: [0.005, -0.075, 0.10], leftHand: [-0.005, 0.0, -0.27],
    sound: 'ak', tracer: 0xffc46a, muzzleScale: 1.1,
  },
  {
    id: 'mp5', name: 'MP5 SMG', short: 'MP5', type: 'gun', mode: 'AUTO', key: '3',
    magSize: 30, reserve: 180, rpm: 850, damage: 24, pellets: 1,
    spread: 1.0, adsSpread: 0.34, reloadTime: 1.65, range: 110, falloffStart: 16,
    recoilPitch: 0.0072, recoilYaw: 0.0038, adsFov: 46, cycleTime: 0.1, shake: 0.16,
    viewPos: [0.16, -0.165, -0.44], adsPos: [0.0, -0.13, -0.38], viewScale: 0.95,
    rightHand: [0.005, -0.07, 0.10], leftHand: [-0.005, -0.01, -0.25],
    sound: 'mp5', tracer: 0xffe09a, muzzleScale: 0.85,
  },
  {
    id: 'spas', name: 'SPAS-12 SHOTGUN', short: 'SPAS', type: 'gun', mode: 'PUMP', key: '4',
    magSize: 7, reserve: 35, rpm: 68, damage: 16, pellets: 8,
    spread: 4.4, adsSpread: 3.1, reloadTime: 2.6, range: 55, falloffStart: 8,
    recoilPitch: 0.034, recoilYaw: 0.009, adsFov: 50, cycleTime: 0.55, shake: 0.6,
    viewPos: [0.18, -0.185, -0.52], adsPos: [0.0, -0.13, -0.46], viewScale: 0.90,
    rightHand: [0.005, -0.07, 0.12], leftHand: [-0.005, 0.0, -0.35],
    sound: 'spas', tracer: 0xffd9a0, muzzleScale: 1.5,
  },
  {
    id: 'sniper', name: 'INTERVENTION SNIPER', short: 'SNIPER', type: 'gun', mode: 'BOLT', key: '5',
    magSize: 5, reserve: 30, rpm: 46, damage: 120, pellets: 1,
    spread: 4.2, adsSpread: 0.02, reloadTime: 2.9, range: 260, falloffStart: 80,
    recoilPitch: 0.045, recoilYaw: 0.007, adsFov: 20, cycleTime: 0.8, shake: 0.7,
    viewPos: [0.18, -0.185, -0.54], adsPos: [0.0, -0.136, -0.46], viewScale: 0.88,
    rightHand: [0.005, -0.075, 0.13], leftHand: [-0.005, 0.0, -0.30],
    sound: 'sniper', tracer: 0xfff0c0, muzzleScale: 1.7, scope: true,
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
/* Shared PBR materials                                                */
/* ------------------------------------------------------------------ */
let MATS = null;

function mats() {
  if (MATS) return MATS;
  const std = (color, metalness, roughness, extra = {}) =>
    new THREE.MeshStandardMaterial({ color, metalness, roughness, ...extra });
  MATS = {
    black: std(0x15171b, 0.82, 0.44),
    gunmetal: std(0x2b3038, 0.9, 0.34),
    steel: std(0x9aa1ab, 0.96, 0.26),
    darkSteel: std(0x3b414a, 0.9, 0.38),
    polymer: std(0x1b1d21, 0.12, 0.74),
    tan: std(0x9a7a52, 0.22, 0.62),
    olive: std(0x4c5238, 0.28, 0.6),
    wood: std(0x6e3b1d, 0.05, 0.52),
    woodDark: std(0x4a2612, 0.05, 0.58),
    brass: std(0xc9a04a, 0.95, 0.3),
    lens: std(0x122b38, 0.45, 0.16, { emissive: 0x102c3c, emissiveIntensity: 0.35 }),
    redLens: std(0x1a0c0c, 0.55, 0.14),
    grip: std(0x121316, 0.08, 0.86),
    glove: std(0x1c1e22, 0.05, 0.86),
    glovePad: std(0x2c3038, 0.1, 0.7),
    sleeve: std(0x4c5238, 0.05, 0.88),
    rubber: std(0x1e2126, 0.04, 0.94),
    tritium: std(0x9ff2c4, 0.0, 0.3, { emissive: 0x3dff9c, emissiveIntensity: 1.3 }),
    reticle: new THREE.MeshBasicMaterial({ color: 0xff3a2a, toneMapped: false }),
  };
  return MATS;
}

/* ------------------------------------------------------------------ */
/* Geometry helpers                                                    */
/* ------------------------------------------------------------------ */
function addBox(parent, mat, w, h, d, x, y, z, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  parent.add(m);
  return m;
}

function addCyl(parent, mat, r, len, x, y, z, rx = Math.PI / 2, ry = 0, rz = 0, seg = 16) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), mat);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  parent.add(m);
  return m;
}

/* ------------------------------------------------------------------ */
/* Model builders                                                      */
/* ------------------------------------------------------------------ */
function buildM4(g, M) {
  addBox(g, M.gunmetal, 0.052, 0.072, 0.30, 0, 0.045, -0.02);
  addBox(g, M.black, 0.048, 0.058, 0.20, 0, -0.005, 0.02);
  addBox(g, M.tan, 0.056, 0.06, 0.30, 0, 0.04, -0.32);
  addBox(g, M.black, 0.026, 0.016, 0.54, 0, 0.092, -0.10);
  for (let i = 0; i < 8; i++) addBox(g, M.darkSteel, 0.03, 0.008, 0.02, 0, 0.102, -0.32 + i * 0.06);
  addCyl(g, M.gunmetal, 0.011, 0.28, 0, 0.045, -0.60);
  addCyl(g, M.black, 0.019, 0.065, 0, 0.045, -0.755);
  addBox(g, M.black, 0.022, 0.055, 0.026, 0, 0.12, -0.52);
  addBox(g, M.black, 0.03, 0.04, 0.03, 0, 0.118, 0.09);
  // red-dot optic
  addBox(g, M.black, 0.038, 0.03, 0.085, 0, 0.108, -0.03);
  addCyl(g, M.black, 0.025, 0.095, 0, 0.15, -0.03);
  addCyl(g, M.lens, 0.021, 0.008, 0, 0.15, -0.08);
  addCyl(g, M.redLens, 0.021, 0.008, 0, 0.15, 0.02);
  // magazine
  addBox(g, M.black, 0.03, 0.15, 0.062, 0, -0.095, -0.055, 0.16);
  addBox(g, M.black, 0.03, 0.06, 0.062, 0, -0.175, -0.075, 0.34);
  // grip + trigger guard
  addBox(g, M.polymer, 0.034, 0.10, 0.048, 0, -0.085, 0.10, -0.3);
  addBox(g, M.black, 0.012, 0.012, 0.075, 0, -0.05, 0.035);
  // stock
  addCyl(g, M.black, 0.016, 0.17, 0, 0.04, 0.215);
  addBox(g, M.tan, 0.044, 0.095, 0.16, 0, 0.02, 0.335);
  addBox(g, M.polymer, 0.048, 0.108, 0.022, 0, 0.02, 0.425);
  addBox(g, M.tan, 0.036, 0.03, 0.12, 0, 0.085, 0.33);
  // foregrip + light
  addCyl(g, M.black, 0.017, 0.085, 0, -0.02, -0.31);
  addCyl(g, M.gunmetal, 0.018, 0.09, 0.038, 0.04, -0.36);
  addCyl(g, M.lens, 0.015, 0.008, 0.038, 0.04, -0.408);
  addBox(g, M.steel, 0.006, 0.022, 0.07, 0.028, 0.06, 0.0);
  // extra detail: ejection port, forward assist, rail covers, mag ribs, sling loop
  addBox(g, M.steel, 0.006, 0.03, 0.085, 0.028, 0.045, 0.01);
  addCyl(g, M.darkSteel, 0.008, 0.035, 0.03, 0.07, 0.07, 0, 0, Math.PI / 2);
  for (let i = 0; i < 4; i++) addBox(g, M.darkSteel, 0.034, 0.012, 0.04, 0.0, 0.098, -0.20 + i * 0.09);
  for (let i = 0; i < 3; i++) addBox(g, M.darkSteel, 0.032, 0.008, 0.058, 0, -0.10 - i * 0.045, -0.06 - i * 0.012, 0.16);
  addBox(g, M.steel, 0.008, 0.03, 0.012, 0.03, 0.02, 0.40);
  addBox(g, M.black, 0.03, 0.02, 0.05, 0.0, 0.135, -0.03);
  const m4Dot = new THREE.Mesh(new THREE.CircleGeometry(0.004, 10), M.reticle);
  m4Dot.position.set(0, 0.15, -0.085);
  g.add(m4Dot);
  const m4RearDot = new THREE.Mesh(new THREE.CircleGeometry(0.0032, 10), M.reticle);
  m4RearDot.position.set(0, 0.15, 0.0245);
  g.add(m4RearDot);
  const m4Slide = new THREE.Group();
  addBox(m4Slide, M.steel, 0.008, 0.022, 0.07, 0.03, 0.07, 0.02);
  g.add(m4Slide);
  // extra detail: side rail panels, rubber foregrip rings, stock holes, sling swivel, tritium front dot, mag base pad
  addBox(g, M.darkSteel, 0.006, 0.034, 0.22, 0.031, 0.04, -0.32);
  addBox(g, M.darkSteel, 0.006, 0.034, 0.22, -0.031, 0.04, -0.32);
  for (let i = 0; i < 3; i++) addCyl(g, M.rubber, 0.019, 0.012, 0, -0.02, -0.285 - i * 0.026, Math.PI / 2, 0, 0, 12);
  for (let i = 0; i < 3; i++) addBox(g, M.rubber, 0.036, 0.022, 0.004, 0, 0.045 + (i - 1) * 0.024, 0.335);
  const m4Sling = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.0035, 6, 12), M.steel);
  m4Sling.position.set(0.028, -0.02, 0.16);
  g.add(m4Sling);
  addCyl(g, M.tritium, 0.0035, 0.012, 0, 0.15, -0.527, Math.PI / 2, 0, 0, 8);
  addBox(g, M.black, 0.036, 0.014, 0.07, 0, -0.212, -0.082, 0.34);
  addBox(g, M.steel, 0.02, 0.008, 0.032, 0, 0.058, 0.18);
  g.userData.parts = { slide: m4Slide };
  return [0, 0.045, -0.80];
}

function buildAK(g, M) {
  addBox(g, M.gunmetal, 0.048, 0.075, 0.30, 0, 0.03, 0.0);
  addBox(g, M.darkSteel, 0.042, 0.032, 0.27, 0, 0.078, 0.0);
  addBox(g, M.wood, 0.042, 0.09, 0.25, 0, -0.005, 0.29, -0.12);
  addBox(g, M.darkSteel, 0.046, 0.105, 0.022, 0, -0.02, 0.42, -0.12);
  addBox(g, M.wood, 0.05, 0.058, 0.21, 0, 0.018, -0.27);
  addBox(g, M.woodDark, 0.038, 0.036, 0.19, 0, 0.078, -0.26);
  addCyl(g, M.gunmetal, 0.012, 0.24, 0, 0.088, -0.28);
  addCyl(g, M.gunmetal, 0.011, 0.32, 0, 0.045, -0.54);
  addCyl(g, M.black, 0.017, 0.055, 0, 0.045, -0.725, Math.PI / 2, 0, 0.35);
  addBox(g, M.gunmetal, 0.02, 0.075, 0.022, 0, 0.105, -0.64);
  addBox(g, M.gunmetal, 0.032, 0.035, 0.055, 0, 0.105, -0.10);
  // banana magazine
  addBox(g, M.darkSteel, 0.03, 0.095, 0.06, 0, -0.075, -0.065, 0.18);
  addBox(g, M.darkSteel, 0.03, 0.095, 0.06, 0, -0.155, -0.095, 0.5);
  addBox(g, M.darkSteel, 0.03, 0.085, 0.06, 0, -0.215, -0.155, 0.85);
  addBox(g, M.woodDark, 0.032, 0.095, 0.045, 0, -0.075, 0.10, -0.3);
  addBox(g, M.gunmetal, 0.012, 0.012, 0.075, 0, -0.05, 0.035);
  addBox(g, M.steel, 0.006, 0.022, 0.07, 0.026, 0.055, 0.02);
  // extra detail: dust cover ribs, gas tube, front sight, cleaning rod, mag ribs
  for (let i = 0; i < 5; i++) addBox(g, M.gunmetal, 0.044, 0.012, 0.02, 0, 0.088, -0.10 + i * 0.05);
  addCyl(g, M.gunmetal, 0.008, 0.22, 0, 0.105, -0.34);
  addBox(g, M.gunmetal, 0.016, 0.055, 0.016, 0, 0.13, -0.64);
  addCyl(g, M.steel, 0.004, 0.34, 0, 0.03, -0.56);
  for (let i = 0; i < 3; i++) addBox(g, M.steel, 0.032, 0.008, 0.058, 0, -0.10 - i * 0.05, -0.07 - i * 0.022, 0.3);
  addBox(g, M.steel, 0.008, 0.028, 0.012, 0.026, 0.02, 0.40);
  const akSlide = new THREE.Group();
  addBox(akSlide, M.steel, 0.008, 0.02, 0.06, 0.028, 0.065, 0.0);
  g.add(akSlide);
  // extra detail: sight leaf notches, side rail plate, tritium front dot, gas block, butt plate ribs, bayonet lug
  for (let i = 0; i < 4; i++) addBox(g, M.steel, 0.018, 0.006, 0.008, 0, 0.112, -0.50 + i * 0.03);
  addBox(g, M.gunmetal, 0.006, 0.034, 0.11, 0.026, 0.05, 0.02);
  addCyl(g, M.tritium, 0.0035, 0.012, 0, 0.158, -0.641, Math.PI / 2, 0, 0, 8);
  addBox(g, M.gunmetal, 0.03, 0.036, 0.04, 0, 0.082, -0.50);
  for (let i = 0; i < 3; i++) addBox(g, M.rubber, 0.034, 0.016, 0.004, 0, -0.02 + (i - 1) * 0.028, 0.432, -0.12);
  addBox(g, M.steel, 0.012, 0.02, 0.03, 0, 0.022, -0.69);
  addCyl(g, M.steel, 0.004, 0.03, 0.026, 0.03, 0.08, 0, 0, Math.PI / 2, 8);
  g.userData.parts = { slide: akSlide };
  return [0, 0.045, -0.76];
}

function buildMP5(g, M) {
  addBox(g, M.black, 0.046, 0.07, 0.28, 0, 0.03, 0.0);
  addCyl(g, M.gunmetal, 0.028, 0.27, 0, 0.072, -0.02);
  addCyl(g, M.polymer, 0.031, 0.20, 0, 0.03, -0.25);
  addCyl(g, M.gunmetal, 0.010, 0.15, 0, 0.04, -0.43);
  addCyl(g, M.black, 0.017, 0.045, 0, 0.04, -0.515);
  addBox(g, M.black, 0.022, 0.06, 0.022, 0, 0.115, -0.36);
  addCyl(g, M.black, 0.02, 0.035, 0, 0.115, 0.06, 0, 0, Math.PI / 2);
  // magazine
  addBox(g, M.black, 0.028, 0.125, 0.05, 0, -0.09, -0.06, 0.22);
  addBox(g, M.black, 0.028, 0.10, 0.05, 0, -0.185, -0.10, 0.55);
  addBox(g, M.polymer, 0.034, 0.10, 0.046, 0, -0.07, 0.10, -0.3);
  addBox(g, M.black, 0.012, 0.012, 0.075, 0, -0.05, 0.035);
  // fixed stock
  addBox(g, M.polymer, 0.042, 0.08, 0.22, 0, 0.02, 0.27);
  addBox(g, M.black, 0.046, 0.10, 0.022, 0, 0.015, 0.39);
  addCyl(g, M.steel, 0.008, 0.06, 0.04, 0.075, -0.22, 0, 0, Math.PI / 2);
  // extra detail: cocking handle, rear sight drum, handguard ribs, mag ribs
  addCyl(g, M.steel, 0.012, 0.06, 0.045, 0.085, -0.16, 0, 0, Math.PI / 2);
  addCyl(g, M.black, 0.018, 0.03, 0, 0.115, 0.16, 0, 0, Math.PI / 2);
  for (let i = 0; i < 4; i++) addBox(g, M.darkSteel, 0.064, 0.008, 0.02, 0, 0.03, -0.18 - i * 0.045);
  for (let i = 0; i < 3; i++) addBox(g, M.darkSteel, 0.03, 0.008, 0.046, 0, -0.10 - i * 0.045, -0.07 - i * 0.02, 0.3);
  const mp5Slide = new THREE.Group();
  addCyl(mp5Slide, M.steel, 0.009, 0.05, 0.04, 0.085, -0.16, 0, 0, Math.PI / 2);
  g.add(mp5Slide);
  // extra detail: handguard fins, front sling ring, magwell flare, selector switch, trigger, rubber butt pad
  for (let i = 0; i < 3; i++) addBox(g, M.black, 0.066, 0.012, 0.018, 0, 0.005, -0.19 - i * 0.045);
  const mp5Ring = new THREE.Mesh(new THREE.TorusGeometry(0.013, 0.0035, 6, 12), M.steel);
  mp5Ring.position.set(0, 0.105, -0.415);
  g.add(mp5Ring);
  addBox(g, M.gunmetal, 0.05, 0.018, 0.03, 0, -0.01, -0.072);
  addCyl(g, M.steel, 0.007, 0.024, 0.028, 0.02, 0.07, 0, 0, Math.PI / 2, 8);
  addBox(g, M.steel, 0.008, 0.014, 0.03, 0, -0.036, 0.045, 0.25);
  addBox(g, M.rubber, 0.036, 0.084, 0.01, 0, 0.015, 0.401);
  addBox(g, M.black, 0.02, 0.02, 0.03, 0, 0.108, -0.11);
  g.userData.parts = { slide: mp5Slide };
  return [0, 0.04, -0.56];
}

function buildSPAS(g, M) {
  addBox(g, M.black, 0.052, 0.085, 0.27, 0, 0.03, 0.02);
  addBox(g, M.gunmetal, 0.048, 0.022, 0.30, 0, 0.088, -0.32);
  for (let i = 0; i < 4; i++) addBox(g, M.black, 0.054, 0.03, 0.018, 0, 0.088, -0.42 + i * 0.07);
  addCyl(g, M.gunmetal, 0.014, 0.52, 0, 0.055, -0.45);
  addCyl(g, M.black, 0.013, 0.44, 0, 0.015, -0.41);
  addCyl(g, M.black, 0.019, 0.045, 0, 0.055, -0.725);
  addBox(g, M.black, 0.03, 0.04, 0.04, 0, 0.115, 0.05);
  addBox(g, M.black, 0.02, 0.045, 0.022, 0, 0.12, -0.64);
  // folding stock
  addCyl(g, M.gunmetal, 0.013, 0.24, 0, 0.065, 0.27);
  addBox(g, M.gunmetal, 0.03, 0.022, 0.24, 0, -0.015, 0.27, 0.12);
  addBox(g, M.polymer, 0.042, 0.115, 0.026, 0, 0.02, 0.39);
  addBox(g, M.polymer, 0.034, 0.10, 0.048, 0, -0.07, 0.12, -0.3);
  addBox(g, M.black, 0.012, 0.012, 0.075, 0, -0.05, 0.055);
  // extra detail: heat shield vents, shell tube cap, ghost ring, pump group
  for (let i = 0; i < 5; i++) addBox(g, M.black, 0.05, 0.012, 0.03, 0, 0.104, -0.44 + i * 0.06);
  addCyl(g, M.steel, 0.016, 0.04, 0, 0.015, -0.64, Math.PI / 2, 0, 0);
  addBox(g, M.black, 0.03, 0.03, 0.02, 0, 0.125, 0.02);
  const pump = new THREE.Group();
  addBox(pump, M.polymer, 0.062, 0.062, 0.19, 0, 0.005, -0.35);
  for (let i = 0; i < 4; i++) addBox(pump, M.black, 0.066, 0.066, 0.012, 0, 0.005, -0.41 + i * 0.04);
  addCyl(pump, M.gunmetal, 0.008, 0.22, 0.03, 0.02, -0.32, Math.PI / 2, 0, 0);
  addCyl(pump, M.gunmetal, 0.008, 0.22, -0.03, 0.02, -0.32, Math.PI / 2, 0, 0);
  g.add(pump);
  // extra detail: side shell saddle with four spare shells, ribbed top, sling loop, rubber butt pad, bead sight
  addBox(g, M.rubber, 0.012, 0.06, 0.17, -0.036, 0.03, 0.03);
  for (let i = 0; i < 4; i++) {
    addCyl(g, M.brass, 0.012, 0.05, -0.045, 0.03, -0.03 + i * 0.04, 0, 0, 0, 10);
    addCyl(g, M.redLens, 0.012, 0.014, -0.045, 0.012, -0.03 + i * 0.04, 0, 0, 0, 10);
  }
  for (let i = 0; i < 5; i++) addBox(g, M.gunmetal, 0.012, 0.008, 0.022, 0, 0.1, -0.6 + i * 0.06);
  const spasRing = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.0035, 6, 12), M.steel);
  spasRing.position.set(0, -0.005, -0.2);
  g.add(spasRing);
  addBox(g, M.rubber, 0.038, 0.11, 0.012, 0, 0.018, 0.404);
  addCyl(g, M.tritium, 0.004, 0.012, 0, 0.133, -0.722, Math.PI / 2, 0, 0, 8);
  addCyl(g, M.steel, 0.008, 0.03, 0, 0.055, 0.29, 0, 0, Math.PI / 2, 8);
  g.userData.parts = { pump };
  return [0, 0.055, -0.76];
}

function buildSniper(g, M) {
  addBox(g, M.olive, 0.056, 0.082, 0.44, 0, 0.02, 0.0);
  addBox(g, M.olive, 0.05, 0.11, 0.27, 0, -0.005, 0.33);
  addBox(g, M.black, 0.046, 0.032, 0.15, 0, 0.075, 0.31);
  addBox(g, M.polymer, 0.056, 0.13, 0.026, 0, -0.01, 0.475);
  addCyl(g, M.gunmetal, 0.014, 0.64, 0, 0.045, -0.53);
  addBox(g, M.black, 0.042, 0.042, 0.075, 0, 0.045, -0.89);
  addBox(g, M.black, 0.048, 0.012, 0.03, 0, 0.045, -0.87);
  // scope
  addCyl(g, M.black, 0.028, 0.34, 0, 0.155, -0.04);
  addCyl(g, M.black, 0.039, 0.085, 0, 0.155, -0.245, Math.PI / 2, 0, 0, 20);
  addCyl(g, M.black, 0.035, 0.07, 0, 0.155, 0.155, Math.PI / 2, 0, 0, 20);
  addCyl(g, M.lens, 0.035, 0.008, 0, 0.155, -0.292, Math.PI / 2, 0, 0, 20);
  addCyl(g, M.lens, 0.031, 0.008, 0, 0.155, 0.194, Math.PI / 2, 0, 0, 20);
  addBox(g, M.black, 0.042, 0.06, 0.028, 0, 0.105, -0.13);
  addBox(g, M.black, 0.042, 0.06, 0.028, 0, 0.105, 0.06);
  addCyl(g, M.black, 0.014, 0.035, 0, 0.195, -0.04, 0, 0, 0);
  addCyl(g, M.black, 0.014, 0.035, 0.045, 0.155, -0.04, 0, 0, Math.PI / 2);
  // magazine + grip
  addBox(g, M.black, 0.042, 0.11, 0.095, 0, -0.075, -0.02);
  addBox(g, M.polymer, 0.036, 0.10, 0.048, 0, -0.075, 0.13, -0.3);
  addBox(g, M.black, 0.012, 0.012, 0.075, 0, -0.05, 0.065);
  // folded bipod
  addCyl(g, M.gunmetal, 0.007, 0.26, 0.03, -0.025, -0.52, Math.PI / 2 - 0.08, 0, 0.06);
  addCyl(g, M.gunmetal, 0.007, 0.26, -0.03, -0.025, -0.52, Math.PI / 2 - 0.08, 0, -0.06);
  // extra detail: scope turrets, lens glow, muzzle brake ports, cheek pad, bolt group
  addCyl(g, M.black, 0.016, 0.05, 0, 0.155, -0.04, 0, 0, 0);
  addCyl(g, M.black, 0.016, 0.05, 0.05, 0.155, -0.04, 0, 0, Math.PI / 2);
  addCyl(g, M.black, 0.016, 0.05, 0, 0.155, -0.04, Math.PI / 2, 0, 0);
  const lensDot = new THREE.Mesh(new THREE.CircleGeometry(0.006, 10), M.reticle);
  lensDot.position.set(0, 0.155, -0.297);
  g.add(lensDot);
  for (let i = 0; i < 3; i++) addBox(g, M.black, 0.046, 0.012, 0.018, 0, 0.045, -0.90 + i * 0.03);
  addBox(g, M.olive, 0.052, 0.03, 0.16, 0, 0.095, 0.33);
  const bolt = new THREE.Group();
  addCyl(bolt, M.steel, 0.008, 0.075, 0.055, 0.075, 0.09, 0, 0, 1.1);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.017, 12, 10), M.black);
  knob.position.set(0.09, 0.045, 0.09);
  bolt.add(knob);
  g.add(bolt);
  // extra detail: sunshade tube, parallax knob, scope ring bands, fluted barrel rings, bipod feet, rubber butt pad
  addCyl(g, M.black, 0.043, 0.07, 0, 0.155, -0.315, Math.PI / 2, 0, 0, 20);
  addCyl(g, M.lens, 0.037, 0.004, 0, 0.155, -0.348, Math.PI / 2, 0, 0, 20);
  addCyl(g, M.black, 0.02, 0.035, -0.045, 0.175, 0.12, 0, 0, -Math.PI / 2, 12);
  addCyl(g, M.darkSteel, 0.033, 0.018, 0, 0.155, -0.085, Math.PI / 2, 0, 0, 16);
  addCyl(g, M.darkSteel, 0.033, 0.018, 0, 0.155, 0.02, Math.PI / 2, 0, 0, 16);
  for (let i = 0; i < 4; i++) addCyl(g, M.darkSteel, 0.0145, 0.02, 0, 0.045, -0.34 - i * 0.1, Math.PI / 2, 0, 0, 10);
  addBox(g, M.rubber, 0.022, 0.014, 0.04, 0.03, -0.062, -0.665);
  addBox(g, M.rubber, 0.022, 0.014, 0.04, -0.03, -0.062, -0.665);
  addBox(g, M.rubber, 0.052, 0.108, 0.012, 0, -0.012, 0.492);
  addBox(g, M.steel, 0.01, 0.018, 0.03, 0, 0.03, 0.42);
  g.userData.parts = { bolt };
  return [0, 0.045, -0.93];
}

function buildKnife(g, M) {
  addBox(g, M.steel, 0.008, 0.042, 0.19, 0, 0.008, -0.155);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.095, 4), M.steel);
  tip.rotation.x = -Math.PI / 2;
  tip.rotation.z = Math.PI / 4;
  tip.scale.set(0.16, 1, 1);
  tip.position.set(0, 0.008, -0.295);
  g.add(tip);
  addBox(g, M.steel, 0.008, 0.02, 0.07, 0, 0.03, -0.235, 0.35);
  addBox(g, M.steel, 0.0025, 0.007, 0.19, 0.0045, -0.016, -0.155);
  addBox(g, M.darkSteel, 0.032, 0.014, 0.022, 0, 0.0, -0.052);
  addCyl(g, M.grip, 0.017, 0.13, 0, 0, 0.035, Math.PI / 2, 0, 0, 14);
  for (let i = 0; i < 3; i++) addCyl(g, M.black, 0.0185, 0.008, 0, 0, 0.0 + i * 0.035, Math.PI / 2, 0, 0, 14);
  addCyl(g, M.steel, 0.019, 0.022, 0, 0, 0.11, Math.PI / 2, 0, 0, 14);
  // extra detail: spine serrations, fuller groove, lanyard hole, crossguard pins
  for (let i = 0; i < 4; i++) addBox(g, M.darkSteel, 0.009, 0.01, 0.018, 0, 0.034, -0.09 - i * 0.032);
  addBox(g, M.darkSteel, 0.0025, 0.006, 0.14, 0.0045, 0.014, -0.16);
  const lanyard = new THREE.Mesh(new THREE.TorusGeometry(0.008, 0.0028, 6, 12), M.darkSteel);
  lanyard.position.set(0, 0, 0.132);
  g.add(lanyard);
  addCyl(g, M.steel, 0.003, 0.036, 0, 0.0, -0.052, 0, 0, Math.PI / 2, 8);
  return [0, 0, -0.34];
}

function buildKarambit(g, M) {
  const blade = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.012, 6, 18, Math.PI * 0.85), M.steel);
  blade.rotation.y = Math.PI / 2;
  blade.scale.set(1, 1, 0.32);
  blade.position.set(0, 0.055, -0.075);
  g.add(blade);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.075, 4), M.steel);
  tip.rotation.x = -Math.PI / 2 - 0.45;
  tip.rotation.z = Math.PI / 4;
  tip.scale.set(0.16, 1, 1);
  tip.position.set(0, 0.04, -0.16);
  g.add(tip);
  addCyl(g, M.grip, 0.017, 0.125, 0, 0, 0.045, Math.PI / 2, 0, 0, 14);
  for (let i = 0; i < 3; i++) addCyl(g, M.black, 0.0185, 0.008, 0, 0, 0.01 + i * 0.032, Math.PI / 2, 0, 0, 14);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.007, 8, 20), M.darkSteel);
  ring.position.set(0, 0, 0.128);
  g.add(ring);
  addBox(g, M.darkSteel, 0.026, 0.016, 0.02, 0, 0.0, -0.022);
  // extra detail: pivot screw, blade fuller, finger guard lip
  addCyl(g, M.steel, 0.006, 0.03, 0, 0.0, -0.022, 0, 0, Math.PI / 2, 10);
  const fuller = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.0028, 5, 16, Math.PI * 0.65), M.darkSteel);
  fuller.rotation.y = Math.PI / 2;
  fuller.position.set(0, 0.05, -0.06);
  g.add(fuller);
  addBox(g, M.darkSteel, 0.022, 0.014, 0.024, 0, 0.02, 0.006, 0.35);
  return [0, 0.08, -0.15];
}

const BUILDERS = {
  m4: buildM4,
  ak: buildAK,
  mp5: buildMP5,
  spas: buildSPAS,
  sniper: buildSniper,
  knife: buildKnife,
  karambit: buildKarambit,
};

/* ------------------------------------------------------------------ */
/* Public builder                                                      */
/* ------------------------------------------------------------------ */
export function buildWeaponModel(def) {
  const M = mats();
  const group = new THREE.Group();
  const builder = BUILDERS[def.id];
  const muzzlePos = builder(group, M);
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
  addBox(h, M.glove, 0.078, 0.088, 0.10, 0, 0, 0);
  addBox(h, M.glovePad, 0.062, 0.022, 0.055, 0, 0.05, -0.005);
  for (let i = 0; i < 4; i++) {
    addBox(h, M.glove, 0.017, 0.062, 0.05, -0.028 + i * 0.019, -0.005, -0.062, 0.25);
    addBox(h, M.glovePad, 0.016, 0.02, 0.03, -0.028 + i * 0.019, 0.028, -0.055, 0.25);
  }
  addBox(h, M.glove, 0.024, 0.052, 0.06, sx * 0.045, 0.012, -0.02, 0, 0, sx * -0.35);
  addBox(h, M.glovePad, 0.085, 0.02, 0.03, 0, -0.048, 0.0);
  addBox(h, M.sleeve, 0.10, 0.10, 0.30, 0, -0.01, 0.21);
  addBox(h, M.glovePad, 0.105, 0.105, 0.035, 0, -0.01, 0.065);
  addBox(h, M.sleeve, 0.11, 0.03, 0.22, 0, 0.045, 0.24);
  return h;
}

export function buildHands(def) {
  const M = mats();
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
