import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { applyPbr } from './textures.js';

/* ------------------------------------------------------------------ */
/* Shared high-detail gun materials + geometry helpers                 */
/* ------------------------------------------------------------------ */
let MATS = null;

export function getGunMats() {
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
    tanDark: std(0x6f5638, 0.2, 0.66),
    olive: std(0x4c5238, 0.28, 0.6),
    wood: std(0x7a4020, 0.05, 0.52),
    woodDark: std(0x4a2612, 0.05, 0.58),
    brass: std(0xc9a04a, 0.95, 0.3),
    lens: std(0x122b38, 0.6, 0.1, { emissive: 0x102c3c, emissiveIntensity: 0.4 }),
    lensBlue: std(0x0c2236, 0.75, 0.06, { emissive: 0x16405c, emissiveIntensity: 0.55 }),
    redLens: std(0x1a0c0c, 0.55, 0.14),
    reflexGlass: new THREE.MeshStandardMaterial({
      color: 0x7fb6e0, metalness: 0.3, roughness: 0.05, transparent: true, opacity: 0.22,
      emissive: 0x1c4a6a, emissiveIntensity: 0.35, depthWrite: false,
    }),
    grip: std(0x121316, 0.08, 0.86),
    glove: std(0x1c1e22, 0.05, 0.86),
    glovePad: std(0x2c3038, 0.1, 0.7),
    sleeve: std(0x4c5238, 0.05, 0.88),
    sleeveCamo: std(0x3b422e, 0.04, 0.9),
    rubber: std(0x1e2126, 0.04, 0.94),
    tritium: std(0x9ff2c4, 0.0, 0.3, { emissive: 0x3dff9c, emissiveIntensity: 1.5 }),
    fiberRed: std(0xff4030, 0.0, 0.3, { emissive: 0xff2a1a, emissiveIntensity: 1.5 }),
    reticle: new THREE.MeshBasicMaterial({ color: 0xff3a2a, toneMapped: false }),
    glint: new THREE.MeshBasicMaterial({ color: 0xa8dcff, transparent: true, opacity: 0.32, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }),
  };
  applyPbr(MATS.black, 'metal', { normalScale: 0.5, envMapIntensity: 1.2 });
  applyPbr(MATS.gunmetal, 'metal', { normalScale: 0.55, envMapIntensity: 1.25 });
  applyPbr(MATS.steel, 'metal', { normalScale: 0.45, envMapIntensity: 1.35 });
  applyPbr(MATS.darkSteel, 'metal', { normalScale: 0.55, envMapIntensity: 1.2 });
  applyPbr(MATS.brass, 'metal', { normalScale: 0.4, envMapIntensity: 1.35 });
  applyPbr(MATS.polymer, 'polymer', { normalScale: 0.65, envMapIntensity: 1.0 });
  applyPbr(MATS.tan, 'polymer', { normalScale: 0.6, envMapIntensity: 1.0 });
  applyPbr(MATS.tanDark, 'polymer', { normalScale: 0.6, envMapIntensity: 1.0 });
  applyPbr(MATS.olive, 'polymer', { normalScale: 0.6, envMapIntensity: 1.0 });
  applyPbr(MATS.wood, 'wood', { normalScale: 0.7, envMapIntensity: 1.0 });
  applyPbr(MATS.woodDark, 'wood', { normalScale: 0.7, envMapIntensity: 1.0 });
  applyPbr(MATS.grip, 'rubber', { normalScale: 0.9, envMapIntensity: 0.9 });
  applyPbr(MATS.rubber, 'rubber', { normalScale: 0.9, envMapIntensity: 0.9 });
  applyPbr(MATS.glove, 'fabric', { normalScale: 0.9, envMapIntensity: 0.9 });
  applyPbr(MATS.glovePad, 'rubber', { normalScale: 0.8, envMapIntensity: 0.95 });
  applyPbr(MATS.sleeve, 'fabric', { normalScale: 0.9, envMapIntensity: 0.9 });
  applyPbr(MATS.sleeveCamo, 'camo', { normalScale: 0.9, envMapIntensity: 0.9 });
  return MATS;
}

export function addBox(parent, mat, w, h, d, x, y, z, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  parent.add(m);
  return m;
}

export function addRBox(parent, mat, w, h, d, x, y, z, r = 0.006, rx = 0, ry = 0, rz = 0, seg = 2) {
  const rad = Math.min(r, w / 2.02, h / 2.02, d / 2.02);
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, seg, rad), mat);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  parent.add(m);
  return m;
}

export function addCyl(parent, mat, r, len, x, y, z, rx = Math.PI / 2, ry = 0, rz = 0, seg = 20) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), mat);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  parent.add(m);
  return m;
}

export function addCyl2(parent, mat, rTop, rBot, len, x, y, z, rx = Math.PI / 2, ry = 0, rz = 0, seg = 20) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, len, seg), mat);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  parent.add(m);
  return m;
}

export function addSphere(parent, mat, r, x, y, z, seg = 14) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.max(8, Math.round(seg * 0.7))), mat);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}

export function addTorus(parent, mat, R, r, x, y, z, rx = 0, ry = 0, rz = 0, seg = 8, tseg = 24) {
  const m = new THREE.Mesh(new THREE.TorusGeometry(R, r, seg, tseg), mat);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  parent.add(m);
  return m;
}

/* Small screw / pin along X so it reads on the side of a receiver. */
export function addPin(parent, mat, x, y, z, r = 0.005, len = 0.01) {
  return addCyl(parent, mat, r, len, x, y, z, 0, 0, Math.PI / 2, 10);
}

/* Lens disc facing forward (-Z). */
export function addLens(parent, mat, r, x, y, z, seg = 24) {
  const m = new THREE.Mesh(new THREE.CircleGeometry(r, seg), mat);
  m.position.set(x, y, z);
  m.rotation.y = Math.PI;
  parent.add(m);
  return m;
}

/* Knurled adjuster turret (axis: 'y' up, 'x' side, 'z' front-back). */
export function addTurret(parent, mat, x, y, z, r, len, axis = 'y') {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 18), mat);
  g.add(body);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.72, r * 0.72, len * 0.35, 16), getGunMats().darkSteel);
  cap.position.y = len * 0.6;
  g.add(cap);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const rib = new THREE.Mesh(new THREE.BoxGeometry(r * 0.16, len * 0.82, r * 0.16), mat);
    rib.position.set(Math.cos(a) * r * 0.98, 0, Math.sin(a) * r * 0.98);
    g.add(rib);
  }
  g.position.set(x, y, z);
  if (axis === 'x') g.rotation.z = -Math.PI / 2;
  else if (axis === 'z') g.rotation.x = Math.PI / 2;
  parent.add(g);
  return g;
}

/* Shared scope ring + rail clamp. */
function scopeMount(parent, M, y, z, tubeR, railY) {
  addRBox(parent, M.black, 0.034, 0.022, 0.024, 0, railY + 0.011, z, 0.004);
  addRBox(parent, M.gunmetal, 0.022, y - railY - 0.02, 0.02, 0, (y + railY) / 2, z, 0.003);
  addCyl(parent, M.darkSteel, tubeR + 0.005, 0.022, 0, y, z, Math.PI / 2, 0, 0, 26);
  addCyl(parent, M.darkSteel, tubeR + 0.008, 0.008, 0, y, z - 0.007, Math.PI / 2, 0, 0, 26);
  addCyl(parent, M.darkSteel, tubeR + 0.008, 0.008, 0, y, z + 0.007, Math.PI / 2, 0, 0, 26);
  addPin(parent, M.steel, 0.019, y, z, 0.004, 0.01);
  addPin(parent, M.steel, -0.019, y, z, 0.004, 0.01);
}

/* Compact prism scope (M4): ACOG-style fibre optic sight. */
export function addPrismScope(parent, M, y = 0.17, z = -0.03) {
  scopeMount(parent, M, y, z - 0.04, 0.024, 0.108);
  scopeMount(parent, M, y, z + 0.035, 0.024, 0.108);
  addCyl(parent, M.black, 0.025, 0.14, 0, y, z, Math.PI / 2, 0, 0, 26);
  addCyl(parent, M.black, 0.031, 0.05, 0, y, z - 0.09, Math.PI / 2, 0, 0, 26);
  addCyl2(parent, M.black, 0.025, 0.031, 0.022, 0, y, z - 0.062, Math.PI / 2, 0, 0, 26);
  addCyl(parent, M.darkSteel, 0.0325, 0.012, 0, y, z - 0.114, Math.PI / 2, 0, 0, 26);
  addCyl(parent, M.black, 0.03, 0.035, 0, y, z + 0.085, Math.PI / 2, 0, 0, 26);
  addCyl(parent, M.rubber, 0.0305, 0.014, 0, y, z + 0.106, Math.PI / 2, 0, 0, 26);
  addLens(parent, M.lensBlue, 0.0265, 0, y, z - 0.121);
  addLens(parent, M.lens, 0.024, 0, y, z + 0.113).rotation.y = 0;
  addLens(parent, M.glint, 0.011, 0.009, y + 0.01, z - 0.1215, 16);
  // fibre optic tube on top + hood
  addRBox(parent, M.fiberRed, 0.011, 0.008, 0.105, 0, y + 0.032, z - 0.01, 0.003);
  addBox(parent, M.black, 0.02, 0.012, 0.03, 0, y + 0.034, z - 0.07);
  addBox(parent, M.black, 0.02, 0.012, 0.03, 0, y + 0.034, z + 0.05);
  addTurret(parent, M.darkSteel, 0, y + 0.026, z + 0.005, 0.011, 0.02, 'y');
  addTurret(parent, M.darkSteel, 0.027, y, z + 0.005, 0.011, 0.02, 'x');
  addPin(parent, M.steel, 0.0305, y - 0.012, z, 0.004, 0.01);
}

/* PSO-1 style scope (AK): left side rail mount, big objective, rubber eyecup. */
export function addPsoScope(parent, M, y = 0.178, z = -0.04) {
  // side rail bracket on the left of the receiver
  addRBox(parent, M.gunmetal, 0.014, 0.085, 0.13, -0.036, 0.075, z + 0.02, 0.003);
  addRBox(parent, M.black, 0.026, 0.016, 0.05, -0.03, 0.118, z + 0.02, 0.003);
  addCyl(parent, M.steel, 0.005, 0.09, -0.041, 0.06, z + 0.02, Math.PI / 2, 0, 0, 10);
  scopeMount(parent, M, y, z - 0.07, 0.024, 0.112);
  scopeMount(parent, M, y, z + 0.05, 0.024, 0.112);
  addCyl(parent, M.black, 0.024, 0.17, 0, y, z, Math.PI / 2, 0, 0, 26);
  addCyl2(parent, M.black, 0.024, 0.035, 0.07, 0, y, z - 0.115, Math.PI / 2, 0, 0, 26);
  addCyl(parent, M.black, 0.036, 0.05, 0, y, z - 0.17, Math.PI / 2, 0, 0, 26);
  addCyl(parent, M.darkSteel, 0.037, 0.008, 0, y, z - 0.197, Math.PI / 2, 0, 0, 26);
  addCyl2(parent, M.black, 0.032, 0.024, 0.035, 0, y, z + 0.098, Math.PI / 2, 0, 0, 26);
  addCyl2(parent, M.rubber, 0.036, 0.03, 0.055, 0, y, z + 0.135, Math.PI / 2, 0, 0, 26);
  addCyl(parent, M.rubber, 0.033, 0.01, 0, y, z + 0.163, Math.PI / 2, 0, 0, 26);
  addLens(parent, M.lensBlue, 0.0315, 0, y, z - 0.2015);
  addLens(parent, M.lens, 0.026, 0, y, z + 0.168).rotation.y = 0;
  addLens(parent, M.glint, 0.013, -0.01, y + 0.012, z - 0.202, 16);
  addTurret(parent, M.darkSteel, 0, y + 0.03, z - 0.01, 0.013, 0.024, 'y');
  addTurret(parent, M.darkSteel, 0.029, y, z - 0.01, 0.013, 0.024, 'x');
  addTurret(parent, M.darkSteel, -0.029, y, z + 0.035, 0.012, 0.022, 'x');
  addBox(parent, M.black, 0.018, 0.014, 0.05, 0, y + 0.03, z + 0.06);
  addPin(parent, M.steel, 0.031, y - 0.01, z - 0.07, 0.004, 0.01);
}

/* Big precision scope (sniper): 30 mm tube, sunshade, three turrets, ring bands. */
export function addSniperScope(parent, M, y = 0.168, z = -0.05) {
  scopeMount(parent, M, y, z - 0.11, 0.021, 0.1);
  scopeMount(parent, M, y, z + 0.07, 0.021, 0.1);
  addCyl(parent, M.black, 0.021, 0.36, 0, y, z, Math.PI / 2, 0, 0, 28);
  addCyl2(parent, M.black, 0.021, 0.04, 0.09, 0, y, z - 0.225, Math.PI / 2, 0, 0, 28);
  addCyl(parent, M.black, 0.041, 0.1, 0, y, z - 0.315, Math.PI / 2, 0, 0, 28);
  addCyl(parent, M.darkSteel, 0.043, 0.012, 0, y, z - 0.368, Math.PI / 2, 0, 0, 28);
  addCyl(parent, M.black, 0.044, 0.09, 0, y, z - 0.41, Math.PI / 2, 0, 0, 28);
  addCyl(parent, M.darkSteel, 0.045, 0.012, 0, y, z - 0.457, Math.PI / 2, 0, 0, 28);
  addLens(parent, M.lensBlue, 0.038, 0, y, z - 0.4615);
  addLens(parent, M.glint, 0.016, 0.014, y + 0.014, z - 0.462, 18);
  addLens(parent, M.glint, 0.007, -0.012, y - 0.012, z - 0.462, 12);
  addCyl2(parent, M.black, 0.036, 0.021, 0.075, 0, y, z + 0.215, Math.PI / 2, 0, 0, 28);
  addCyl(parent, M.black, 0.036, 0.06, 0, y, z + 0.28, Math.PI / 2, 0, 0, 28);
  addCyl(parent, M.rubber, 0.038, 0.03, 0, y, z + 0.315, Math.PI / 2, 0, 0, 28);
  addCyl(parent, M.rubber, 0.034, 0.012, 0, y, z + 0.334, Math.PI / 2, 0, 0, 28);
  addLens(parent, M.lens, 0.029, 0, y, z + 0.327).rotation.y = 0;
  // knurled bands
  for (const bz of [z - 0.16, z + 0.13]) addCyl(parent, M.darkSteel, 0.024, 0.024, 0, y, bz, Math.PI / 2, 0, 0, 26);
  // turrets: elevation, windage, parallax
  addTurret(parent, M.darkSteel, 0, y + 0.028, z - 0.02, 0.016, 0.03, 'y');
  addTurret(parent, M.darkSteel, 0.028, y, z - 0.02, 0.016, 0.03, 'x');
  addTurret(parent, M.darkSteel, -0.028, y, z + 0.03, 0.014, 0.026, 'x');
  // scope level on top + flip-up lens cap hinge
  addRBox(parent, M.gunmetal, 0.016, 0.012, 0.05, 0.026, y + 0.018, z + 0.1, 0.003);
  addBox(parent, M.black, 0.01, 0.03, 0.014, 0.044, y, z + 0.13);
  // backup iron sights on the rail
  addBox(parent, M.black, 0.024, 0.028, 0.02, 0, 0.112, z + 0.2);
  addBox(parent, M.black, 0.02, 0.022, 0.016, 0, 0.112, z - 0.24);
  addCyl(parent, M.tritium, 0.0035, 0.012, 0, 0.128, z - 0.24, 0, 0, 0, 8);
}

/* Open reflex sight (MP5): hooded frame with a glass window and red dot. */
export function addReflexSight(parent, M, y = 0.16, z = -0.05) {
  addRBox(parent, M.black, 0.036, 0.018, 0.07, 0, y - 0.052, z, 0.004);
  addBox(parent, M.gunmetal, 0.026, 0.012, 0.05, 0, y - 0.038, z);
  // hood frame
  addBox(parent, M.black, 0.04, 0.008, 0.05, 0, y + 0.026, z);
  addBox(parent, M.black, 0.007, 0.05, 0.05, 0.0185, y, z);
  addBox(parent, M.black, 0.007, 0.05, 0.05, -0.0185, y, z);
  addBox(parent, M.black, 0.04, 0.01, 0.008, 0, y - 0.026, z + 0.023);
  // glass + red dot
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.032, 0.042), M.reflexGlass);
  glass.position.set(0, y, z);
  parent.add(glass);
  const dot = new THREE.Mesh(new THREE.CircleGeometry(0.0026, 12), M.reticle);
  dot.position.set(0, y, z - 0.001);
  dot.rotation.y = Math.PI;
  parent.add(dot);
  addTurret(parent, M.darkSteel, 0.023, y - 0.03, z, 0.008, 0.016, 'x');
  addTurret(parent, M.darkSteel, 0, y - 0.03, z, 0.008, 0.014, 'y');
}

/* Ghost ring rear + fibre front sight (shotgun). */
export function addGhostRing(parent, M, y = 0.132) {
  addTorus(parent, M.black, 0.016, 0.0045, 0, y + 0.02, 0.03, 0, 0, 0, 8, 20);
  addBox(parent, M.black, 0.03, 0.012, 0.018, 0, y - 0.012, 0.03);
  addBox(parent, M.black, 0.012, 0.03, 0.012, 0, y + 0.002, -0.64);
  addCyl(parent, M.fiberRed, 0.0038, 0.014, 0, y + 0.02, -0.64, 0, 0, 0, 10);
}
