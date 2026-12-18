import * as THREE from 'three';
import {
  getGunMats, addBox, addRBox, addCyl, addCyl2, addSphere, addTorus, addPin, addLens,
  addPrismScope, addPsoScope, addSniperScope, addReflexSight, addGhostRing,
} from './gunKit.js';

/* Gun model space: barrel points along -Z, up is +Y, origin sits at the grip. */

function buildM4(g, M) {
  // Receivers
  addRBox(g, M.gunmetal, 0.056, 0.07, 0.30, 0, 0.05, -0.02, 0.008);
  addRBox(g, M.black, 0.05, 0.062, 0.22, 0, -0.004, 0.0, 0.008);
  addBox(g, M.darkSteel, 0.058, 0.012, 0.12, 0, 0.02, -0.01);
  // Handguard + rails
  addRBox(g, M.tan, 0.058, 0.064, 0.32, 0, 0.044, -0.33, 0.012);
  addRBox(g, M.darkSteel, 0.007, 0.034, 0.26, 0.031, 0.044, -0.33, 0.001);
  addRBox(g, M.darkSteel, 0.007, 0.034, 0.26, -0.031, 0.044, -0.33, 0.001);
  addBox(g, M.darkSteel, 0.03, 0.008, 0.28, 0, 0.014, -0.33);
  for (let i = 0; i < 7; i++) addBox(g, M.darkSteel, 0.034, 0.011, 0.03, 0, 0.012, -0.21 - i * 0.04);
  for (let i = 0; i < 4; i++) addCyl(g, M.rubber, 0.034, 0.014, 0, 0.044, -0.235 - i * 0.06, Math.PI / 2, 0, 0, 22);
  // Picatinny top rail
  addRBox(g, M.black, 0.026, 0.013, 0.56, 0, 0.097, -0.13, 0.002);
  for (let i = 0; i < 14; i++) addBox(g, M.darkSteel, 0.03, 0.007, 0.022, 0, 0.104, -0.38 + i * 0.04);
  // Barrel, gas block, muzzle brake, front sight
  addCyl(g, M.gunmetal, 0.011, 0.3, 0, 0.048, -0.62);
  addRBox(g, M.black, 0.026, 0.052, 0.032, 0, 0.068, -0.56, 0.003);
  addCyl(g, M.black, 0.019, 0.078, 0, 0.048, -0.8, Math.PI / 2, 0, 0, 22);
  for (let i = 0; i < 3; i++) addBox(g, M.darkSteel, 0.04, 0.008, 0.014, 0, 0.048, -0.78 - i * 0.022);
  addCyl(g, M.darkSteel, 0.022, 0.01, 0, 0.048, -0.842, Math.PI / 2, 0, 0, 22);
  addBox(g, M.black, 0.022, 0.05, 0.024, 0, 0.105, -0.73);
  addCyl(g, M.tritium, 0.0035, 0.012, 0, 0.122, -0.73, 0, 0, 0, 10);
  // Charging handle, ejection port, forward assist, bolt catch
  addRBox(g, M.darkSteel, 0.056, 0.018, 0.03, 0, 0.1, 0.115, 0.005);
  addBox(g, M.steel, 0.007, 0.032, 0.09, 0.031, 0.05, 0.01);
  addCyl(g, M.darkSteel, 0.008, 0.038, 0.032, 0.074, 0.07, 0, 0, Math.PI / 2, 12);
  addRBox(g, M.steel, 0.008, 0.02, 0.012, -0.03, 0.04, 0.03, 0.002);
  // Magazine (curved)
  addRBox(g, M.black, 0.032, 0.13, 0.066, 0, -0.1, -0.055, 0.006, 0.16);
  addRBox(g, M.black, 0.032, 0.105, 0.066, 0, -0.195, -0.083, 0.006, 0.36);
  addRBox(g, M.polymer, 0.037, 0.016, 0.072, 0, -0.25, -0.103, 0.004, 0.36);
  for (let i = 0; i < 4; i++) addBox(g, M.darkSteel, 0.034, 0.006, 0.058, 0, -0.085 - i * 0.045, -0.052 - i * 0.014, 0.16 + i * 0.07);
  // Grip, trigger guard, trigger, selector
  addRBox(g, M.polymer, 0.036, 0.105, 0.05, 0, -0.088, 0.105, 0.012, -0.3);
  for (let i = 0; i < 3; i++) addBox(g, M.rubber, 0.039, 0.008, 0.046, 0, -0.065 - i * 0.028, 0.098 + i * 0.008, -0.3);
  addBox(g, M.black, 0.013, 0.012, 0.082, 0, -0.05, 0.04);
  addRBox(g, M.steel, 0.008, 0.032, 0.01, 0, -0.037, 0.052, 0.002, 0.25);
  addPin(g, M.steel, 0.028, 0.008, 0.062, 0.0065, 0.012);
  addBox(g, M.darkSteel, 0.01, 0.01, 0.03, 0.034, 0.012, 0.075, 0, 0.5, 0);
  // Stock
  addCyl(g, M.black, 0.017, 0.19, 0, 0.048, 0.225);
  addRBox(g, M.tan, 0.046, 0.1, 0.17, 0, 0.02, 0.335, 0.012);
  addRBox(g, M.tan, 0.036, 0.03, 0.13, 0, 0.082, 0.33, 0.008);
  addRBox(g, M.rubber, 0.05, 0.112, 0.024, 0, 0.014, 0.428, 0.006);
  for (let i = 0; i < 3; i++) addRBox(g, M.darkSteel, 0.012, 0.026, 0.05, 0.0185, 0.04, 0.3 + i * 0.048, 0.003);
  for (let i = 0; i < 3; i++) addRBox(g, M.darkSteel, 0.012, 0.026, 0.05, -0.0185, 0.04, 0.3 + i * 0.048, 0.003);
  addBox(g, M.steel, 0.008, 0.032, 0.014, 0.028, 0.024, 0.41);
  addCyl(g, M.steel, 0.005, 0.052, 0, 0.024, -0.31);
  // Foregrip + weapon light
  addRBox(g, M.black, 0.03, 0.09, 0.036, 0, -0.038, -0.34, 0.012, 0.22);
  addCyl(g, M.gunmetal, 0.018, 0.095, 0.044, 0.044, -0.39, Math.PI / 2, 0, 0, 20);
  addCyl(g, M.black, 0.021, 0.025, 0.044, 0.044, -0.443, Math.PI / 2, 0, 0, 20);
  addLens(g, M.lensBlue, 0.016, 0.044, 0.044, -0.456);
  // Scope + back-up iron sights
  addPrismScope(g, M, 0.17, -0.03);
  addBox(g, M.black, 0.022, 0.03, 0.02, 0, 0.115, 0.09);
  // Bolt carrier group (animated)
  const slide = new THREE.Group();
  addRBox(slide, M.steel, 0.01, 0.024, 0.07, 0.032, 0.074, 0.015, 0.002);
  g.add(slide);
  g.userData.parts = { slide };
  return [0, 0.048, -0.86];
}

function buildAK(g, M) {
  // Receiver + dust cover
  addRBox(g, M.gunmetal, 0.05, 0.078, 0.32, 0, 0.028, 0.0, 0.008);
  addRBox(g, M.darkSteel, 0.048, 0.032, 0.26, 0, 0.082, -0.01, 0.012);
  for (let i = 0; i < 5; i++) addBox(g, M.gunmetal, 0.05, 0.01, 0.018, 0, 0.096, -0.11 + i * 0.048);
  addRBox(g, M.gunmetal, 0.056, 0.012, 0.03, 0, 0.098, 0.125, 0.004);
  // Handguard (wood) + gas tube
  addRBox(g, M.wood, 0.054, 0.062, 0.22, 0, 0.012, -0.28, 0.018);
  addRBox(g, M.woodDark, 0.042, 0.036, 0.2, 0, 0.078, -0.27, 0.012);
  for (let i = 0; i < 4; i++) addBox(g, M.woodDark, 0.056, 0.008, 0.018, 0, 0.012, -0.21 - i * 0.045);
  addCyl(g, M.gunmetal, 0.012, 0.27, 0, 0.096, -0.3, Math.PI / 2, 0, 0, 22);
  // Barrel, gas block, muzzle, cleaning rod, front sight
  addCyl(g, M.gunmetal, 0.011, 0.36, 0, 0.045, -0.56);
  addRBox(g, M.gunmetal, 0.03, 0.042, 0.042, 0, 0.082, -0.515, 0.004);
  addCyl(g, M.gunmetal, 0.009, 0.22, 0, 0.098, -0.4);
  addCyl2(g, M.black, 0.017, 0.015, 0.062, 0, 0.045, -0.765, Math.PI / 2, 0, 0.32, 22);
  addCyl(g, M.steel, 0.0045, 0.37, 0, 0.03, -0.58);
  addRBox(g, M.gunmetal, 0.02, 0.06, 0.02, 0, 0.1, -0.66, 0.003);
  addBox(g, M.gunmetal, 0.032, 0.018, 0.026, 0, 0.098, -0.66);
  addCyl(g, M.tritium, 0.0035, 0.012, 0, 0.132, -0.66, 0, 0, 0, 10);
  addBox(g, M.steel, 0.012, 0.02, 0.036, 0, 0.024, -0.72);
  // Banana magazine
  const magSeg = [[0.032, 0.1, 0.062, 0, -0.08, -0.06, 0.18], [0.032, 0.1, 0.062, 0, -0.165, -0.095, 0.5], [0.032, 0.09, 0.06, 0, -0.23, -0.16, 0.86]];
  for (const [w, h, d, x, y, z, rx] of magSeg) addRBox(g, M.darkSteel, w, h, d, x, y, z, 0.006, rx);
  for (let i = 0; i < 4; i++) addBox(g, M.steel, 0.034, 0.007, 0.056, 0, -0.085 - i * 0.05, -0.062 - i * 0.026, 0.22 + i * 0.16);
  // Grip + trigger group
  addRBox(g, M.woodDark, 0.034, 0.1, 0.048, 0, -0.08, 0.1, 0.012, -0.32);
  addBox(g, M.gunmetal, 0.013, 0.012, 0.085, 0, -0.052, 0.035);
  addRBox(g, M.steel, 0.008, 0.032, 0.01, 0, -0.038, 0.05, 0.002, 0.22);
  // Selector lever + rivets
  addPin(g, M.steel, 0.028, 0.028, 0.09, 0.009, 0.012);
  addRBox(g, M.steel, 0.008, 0.016, 0.075, 0.031, 0.022, 0.06, 0.002, 0, 0.45, 0);
  for (const [ry, rz] of [[0.01, -0.11], [0.02, -0.06], [0.01, 0.02], [0.02, 0.08], [-0.01, -0.12]]) addPin(g, M.steel, 0.026, ry, rz, 0.0045, 0.009);
  addRBox(g, M.gunmetal, 0.007, 0.034, 0.11, 0.026, 0.05, 0.02, 0.002);
  // Wood stock + butt plate
  addRBox(g, M.wood, 0.044, 0.096, 0.26, 0, 0.004, 0.3, 0.016, -0.1);
  addRBox(g, M.woodDark, 0.038, 0.036, 0.2, 0, 0.064, 0.29, 0.012, -0.1);
  addRBox(g, M.darkSteel, 0.048, 0.108, 0.02, 0, -0.012, 0.436, 0.004, -0.1);
  addRBox(g, M.rubber, 0.05, 0.108, 0.012, 0, -0.016, 0.448, 0.003, -0.1);
  addBox(g, M.steel, 0.01, 0.03, 0.016, 0.028, 0.02, 0.41);
  addTorus(g, M.steel, 0.012, 0.003, 0.024, 0.0, 0.17, 0, 0, 0, 6, 14);
  // PSO scope (animated bolt)
  addPsoScope(g, M, 0.178, -0.04);
  const slide = new THREE.Group();
  addRBox(slide, M.steel, 0.01, 0.024, 0.06, 0.029, 0.06, 0.0, 0.002);
  g.add(slide);
  g.userData.parts = { slide };
  return [0, 0.045, -0.8];
}

function buildMP5(g, M) {
  // Receiver + upper tube
  addRBox(g, M.black, 0.048, 0.072, 0.3, 0, 0.03, 0.0, 0.008);
  addCyl(g, M.gunmetal, 0.028, 0.28, 0, 0.076, -0.02, Math.PI / 2, 0, 0, 24);
  addBox(g, M.darkSteel, 0.05, 0.014, 0.2, 0, 0.052, -0.02);
  // Handguard
  addRBox(g, M.polymer, 0.064, 0.066, 0.2, 0, 0.03, -0.255, 0.016);
  for (let i = 0; i < 5; i++) addBox(g, M.darkSteel, 0.066, 0.01, 0.018, 0, 0.03, -0.18 - i * 0.04);
  addRBox(g, M.darkSteel, 0.007, 0.03, 0.16, 0.033, 0.03, -0.255, 0.001);
  // Barrel, 3-lug muzzle, front sight
  addCyl(g, M.gunmetal, 0.01, 0.16, 0, 0.04, -0.43);
  addCyl(g, M.black, 0.016, 0.055, 0, 0.04, -0.52, Math.PI / 2, 0, 0, 22);
  addCyl(g, M.darkSteel, 0.0185, 0.008, 0, 0.04, -0.515, Math.PI / 2, 0, 0, 22);
  addTorus(g, M.black, 0.022, 0.004, 0, 0.114, -0.4, 0, 0, 0, 8, 22);
  addBox(g, M.black, 0.012, 0.05, 0.02, 0, 0.1, -0.4);
  addCyl(g, M.tritium, 0.0035, 0.01, 0, 0.126, -0.4, 0, 0, 0, 10);
  addCyl(g, M.steel, 0.005, 0.05, 0, 0.015, -0.46, Math.PI / 2, 0, 0, 10);
  // Cocking tube + handle
  addCyl(g, M.gunmetal, 0.014, 0.2, 0.034, 0.082, -0.16, Math.PI / 2, 0, 0, 18);
  addCyl(g, M.steel, 0.012, 0.07, 0.052, 0.09, -0.12, 0.4, 0, Math.PI / 2, 16);
  addSphere(g, M.black, 0.016, 0.082, 0.1, -0.1, 14);
  // Reflex sight + rear drum
  addReflexSight(g, M, 0.16, -0.05);
  addCyl(g, M.black, 0.017, 0.028, 0, 0.108, 0.16, 0, 0, 0, 18);
  // Magazine (curved)
  addRBox(g, M.black, 0.03, 0.13, 0.052, 0, -0.09, -0.055, 0.006, 0.2);
  addRBox(g, M.black, 0.03, 0.105, 0.052, 0, -0.185, -0.098, 0.006, 0.52);
  addRBox(g, M.polymer, 0.035, 0.014, 0.058, 0, -0.235, -0.128, 0.004, 0.52);
  for (let i = 0; i < 3; i++) addBox(g, M.darkSteel, 0.032, 0.006, 0.046, 0, -0.09 - i * 0.05, -0.056 - i * 0.02, 0.2 + i * 0.16);
  // Grip, trigger, selector
  addRBox(g, M.polymer, 0.036, 0.1, 0.05, 0, -0.075, 0.1, 0.012, -0.3);
  for (let i = 0; i < 3; i++) addBox(g, M.rubber, 0.039, 0.008, 0.046, 0, -0.055 - i * 0.026, 0.093 + i * 0.008, -0.3);
  addBox(g, M.black, 0.013, 0.012, 0.08, 0, -0.05, 0.04);
  addRBox(g, M.steel, 0.008, 0.03, 0.01, 0, -0.037, 0.05, 0.002, 0.2);
  addPin(g, M.steel, 0.028, 0.028, 0.075, 0.009, 0.012);
  addRBox(g, M.polymer, 0.01, 0.014, 0.034, 0.033, 0.02, 0.085, 0.003, 0, 0, 0);
  // Fixed stock
  addRBox(g, M.polymer, 0.044, 0.088, 0.22, 0, 0.02, 0.27, 0.014);
  addRBox(g, M.darkSteel, 0.048, 0.104, 0.022, 0, 0.014, 0.392, 0.006);
  addRBox(g, M.rubber, 0.05, 0.106, 0.012, 0, 0.012, 0.404, 0.004);
  for (let i = 0; i < 3; i++) addBox(g, M.darkSteel, 0.046, 0.01, 0.018, 0, 0.04, 0.2 + i * 0.055);
  addTorus(g, M.steel, 0.012, 0.003, 0, 0.108, -0.41, 0, 0, 0, 6, 14);
  addPin(g, M.steel, 0.026, 0.045, 0.05, 0.004, 0.01);
  addPin(g, M.steel, 0.026, 0.01, 0.01, 0.004, 0.01);
  addBox(g, M.steel, 0.007, 0.02, 0.07, 0.027, 0.05, 0.02);
  // Bolt carrier (animated)
  const slide = new THREE.Group();
  addCyl(slide, M.steel, 0.01, 0.05, 0.034, 0.082, -0.14, Math.PI / 2, 0, 0, 16);
  g.add(slide);
  g.userData.parts = { slide };
  return [0, 0.04, -0.57];
}

function buildSPAS(g, M) {
  // Receiver
  addRBox(g, M.black, 0.056, 0.088, 0.28, 0, 0.03, 0.02, 0.01);
  addRBox(g, M.gunmetal, 0.05, 0.024, 0.34, 0, 0.09, -0.32, 0.008);
  for (let i = 0; i < 7; i++) addBox(g, M.black, 0.054, 0.012, 0.026, 0, 0.104, -0.18 - i * 0.045);
  // Barrel + magazine tube + muzzle
  addCyl(g, M.gunmetal, 0.014, 0.56, 0, 0.058, -0.45, Math.PI / 2, 0, 0, 24);
  addCyl(g, M.black, 0.013, 0.48, 0, 0.016, -0.42, Math.PI / 2, 0, 0, 24);
  addCyl(g, M.steel, 0.016, 0.036, 0, 0.016, -0.665, Math.PI / 2, 0, 0, 20);
  addRBox(g, M.black, 0.044, 0.06, 0.03, 0, 0.036, -0.5, 0.006);
  addCyl(g, M.black, 0.02, 0.07, 0, 0.058, -0.755, Math.PI / 2, 0, 0, 22);
  for (let i = 0; i < 3; i++) addBox(g, M.darkSteel, 0.042, 0.01, 0.014, 0, 0.058, -0.735 - i * 0.02);
  addCyl(g, M.darkSteel, 0.023, 0.01, 0, 0.058, -0.795, Math.PI / 2, 0, 0, 22);
  // Ghost ring + fibre front sight
  addGhostRing(g, M, 0.132);
  // Folding stock
  addRBox(g, M.gunmetal, 0.036, 0.05, 0.04, 0, 0.05, 0.155, 0.006);
  addCyl(g, M.gunmetal, 0.013, 0.24, 0, 0.066, 0.28, Math.PI / 2, 0, 0, 18);
  addBox(g, M.gunmetal, 0.028, 0.02, 0.24, 0, -0.015, 0.28, 0.12);
  addRBox(g, M.polymer, 0.044, 0.118, 0.028, 0, 0.02, 0.405, 0.008);
  addRBox(g, M.rubber, 0.046, 0.12, 0.012, 0, 0.02, 0.423, 0.005);
  addPin(g, M.steel, 0.024, 0.05, 0.16, 0.006, 0.01);
  // Grip + trigger group
  addRBox(g, M.polymer, 0.036, 0.105, 0.052, 0, -0.07, 0.12, 0.012, -0.3);
  for (let i = 0; i < 3; i++) addBox(g, M.rubber, 0.04, 0.008, 0.048, 0, -0.05 - i * 0.028, 0.112 + i * 0.008, -0.3);
  addBox(g, M.black, 0.013, 0.012, 0.085, 0, -0.052, 0.05);
  addRBox(g, M.steel, 0.008, 0.032, 0.01, 0, -0.038, 0.062, 0.002, 0.22);
  addPin(g, M.steel, 0.03, 0.02, 0.09, 0.008, 0.012);
  // Side shell saddle (left side)
  addRBox(g, M.rubber, 0.014, 0.066, 0.18, -0.038, 0.03, 0.03, 0.004);
  for (let i = 0; i < 4; i++) {
    addCyl(g, M.brass, 0.0125, 0.052, -0.05, 0.03, -0.035 + i * 0.042, 0, 0, 0, 14);
    addCyl(g, M.redLens, 0.0125, 0.016, -0.05, 0.01, -0.035 + i * 0.042, 0, 0, 0, 14);
  }
  for (const sz of [-0.05, 0.11]) addBox(g, M.darkSteel, 0.02, 0.05, 0.014, -0.042, 0.03, sz);
  // Ejection port, charging handle, sling loops
  addBox(g, M.steel, 0.006, 0.028, 0.08, 0.03, 0.05, 0.02);
  addCyl(g, M.steel, 0.006, 0.04, 0.036, 0.065, 0.03, 0, 0, Math.PI / 2, 12);
  addTorus(g, M.steel, 0.013, 0.0035, 0, -0.008, -0.19, 0, 0, Math.PI / 2, 6, 14);
  addBox(g, M.steel, 0.02, 0.012, 0.07, 0, 0.062, 0.2);
  // Pump (animated)
  const pump = new THREE.Group();
  addRBox(pump, M.polymer, 0.066, 0.066, 0.2, 0, 0.008, -0.35, 0.016);
  for (let i = 0; i < 5; i++) addBox(pump, M.black, 0.068, 0.006, 0.018, 0, 0.01, -0.26 - i * 0.045);
  for (let i = 0; i < 4; i++) addBox(pump, M.rubber, 0.07, 0.07, 0.012, 0, 0.008, -0.41 + i * 0.04);
  addCyl(pump, M.gunmetal, 0.008, 0.24, 0.03, 0.02, -0.32, Math.PI / 2, 0, 0, 12);
  addCyl(pump, M.gunmetal, 0.008, 0.24, -0.03, 0.02, -0.32, Math.PI / 2, 0, 0, 12);
  for (let i = 0; i < 4; i++) addBox(pump, M.darkSteel, 0.03, 0.008, 0.014, 0, 0.044, -0.28 - i * 0.045);
  g.add(pump);
  g.userData.parts = { pump };
  return [0, 0.058, -0.82];
}

function buildSniper(g, M) {
  // Chassis + stock
  addRBox(g, M.olive, 0.06, 0.086, 0.46, 0, 0.022, 0.0, 0.012);
  addRBox(g, M.olive, 0.052, 0.114, 0.27, 0, -0.004, 0.35, 0.016);
  addRBox(g, M.olive, 0.056, 0.032, 0.17, 0, 0.098, 0.34, 0.012);
  addRBox(g, M.black, 0.05, 0.032, 0.16, 0, 0.122, 0.34, 0.01);
  addRBox(g, M.rubber, 0.054, 0.114, 0.014, 0, -0.006, 0.494, 0.005);
  addRBox(g, M.gunmetal, 0.05, 0.096, 0.024, 0, -0.004, 0.48, 0.006);
  for (const sx of [-1, 1]) addRBox(g, M.darkSteel, 0.022, 0.022, 0.14, sx * 0.012, -0.03, 0.44, 0.006);
  // Receiver + bolt
  addRBox(g, M.gunmetal, 0.052, 0.062, 0.22, 0, 0.06, 0.04, 0.008);
  addRBox(g, M.black, 0.027, 0.016, 0.33, 0, 0.104, -0.02, 0.004);
  for (let i = 0; i < 9; i++) addBox(g, M.darkSteel, 0.03, 0.008, 0.02, 0, 0.111, -0.16 + i * 0.035);
  // Barrel + flutes + muzzle brake
  addCyl(g, M.gunmetal, 0.014, 0.68, 0, 0.05, -0.54, Math.PI / 2, 0, 0, 24);
  for (let i = 0; i < 5; i++) addCyl(g, M.darkSteel, 0.0152, 0.026, 0, 0.05, -0.28 - i * 0.095, Math.PI / 2, 0, 0, 18);
  addRBox(g, M.black, 0.048, 0.048, 0.11, 0, 0.05, -0.915, 0.006);
  for (let i = 0; i < 4; i++) addBox(g, M.darkSteel, 0.052, 0.012, 0.014, 0, 0.05, -0.88 - i * 0.026);
  addCyl(g, M.darkSteel, 0.021, 0.014, 0, 0.05, -0.977, Math.PI / 2, 0, 0, 22);
  addBox(g, M.black, 0.008, 0.012, 0.62, 0, 0.038, -0.52);
  // Magazine + release
  addRBox(g, M.black, 0.044, 0.12, 0.1, 0, -0.075, -0.02, 0.008);
  addRBox(g, M.rubber, 0.048, 0.016, 0.106, 0, -0.14, -0.02, 0.004);
  addBox(g, M.steel, 0.03, 0.012, 0.05, 0, -0.066, -0.09);
  // Grip + trigger guard
  addRBox(g, M.polymer, 0.036, 0.105, 0.052, 0, -0.075, 0.135, 0.012, -0.3);
  for (let i = 0; i < 3; i++) addBox(g, M.rubber, 0.04, 0.008, 0.048, 0, -0.055 - i * 0.026, 0.127 + i * 0.008, -0.3);
  addBox(g, M.black, 0.013, 0.012, 0.085, 0, -0.052, 0.068);
  addRBox(g, M.steel, 0.008, 0.032, 0.01, 0, -0.038, 0.08, 0.002, 0.22);
  // Folded bipod
  for (const sx of [-1, 1]) {
    addCyl(g, M.gunmetal, 0.0075, 0.3, sx * 0.03, -0.02, -0.55, Math.PI / 2 - 0.08, 0, sx * 0.06, 14);
    addRBox(g, M.rubber, 0.026, 0.016, 0.044, sx * 0.034, -0.055, -0.69, 0.004);
    addCyl(g, M.steel, 0.009, 0.024, sx * 0.028, 0.004, -0.4, Math.PI / 2, 0, 0, 14);
  }
  addRBox(g, M.gunmetal, 0.07, 0.026, 0.035, 0, 0.004, -0.4, 0.005);
  // Sling studs + cheek screws
  addTorus(g, M.steel, 0.014, 0.0035, -0.034, 0.01, 0.22, 0, Math.PI / 2, 0, 6, 14);
  addTorus(g, M.steel, 0.014, 0.0035, -0.034, 0.0, -0.32, 0, Math.PI / 2, 0, 6, 14);
  // Scope
  addSniperScope(g, M, 0.168, -0.05);
  // Bolt group (animated)
  const bolt = new THREE.Group();
  addCyl(bolt, M.steel, 0.009, 0.1, 0.06, 0.078, 0.085, 0, 0, 1.05, 16);
  addSphere(bolt, M.black, 0.018, 0.098, 0.044, 0.085, 14);
  addRBox(bolt, M.darkSteel, 0.012, 0.036, 0.05, 0.032, 0.076, 0.04, 0.003);
  g.add(bolt);
  g.userData.parts = { bolt };
  return [0, 0.05, -0.99];
}

function buildKnife(g, M) {
  addRBox(g, M.steel, 0.0075, 0.044, 0.2, 0, 0.008, -0.155, 0.002);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.095, 4), M.steel);
  tip.rotation.x = -Math.PI / 2;
  tip.rotation.z = Math.PI / 4;
  tip.scale.set(0.16, 1, 1);
  tip.position.set(0, 0.008, -0.296);
  g.add(tip);
  addRBox(g, M.darkSteel, 0.006, 0.018, 0.07, 0, 0.031, -0.235, 0.002, 0.38);
  addBox(g, M.lensBlue, 0.0025, 0.008, 0.19, 0.0042, -0.014, -0.155);
  addRBox(g, M.darkSteel, 0.034, 0.016, 0.024, 0, 0.002, -0.052, 0.004);
  addRBox(g, M.grip, 0.032, 0.042, 0.13, 0, 0, 0.03, 0.01);
  for (let i = 0; i < 4; i++) addRBox(g, M.rubber, 0.035, 0.045, 0.012, 0, 0, -0.005 + i * 0.03, 0.004);
  addCyl(g, M.steel, 0.019, 0.024, 0, 0, 0.108, Math.PI / 2, 0, 0, 20);
  addTorus(g, M.darkSteel, 0.009, 0.003, 0, 0, 0.128, 0, 0, 0, 6, 14);
  for (let i = 0; i < 5; i++) addBox(g, M.darkSteel, 0.0085, 0.01, 0.014, 0, 0.035, -0.085 - i * 0.028);
  for (let i = 0; i < 3; i++) addPin(g, M.steel, 0, 0.002, -0.02 + i * 0.045, 0.0045, 0.038);
  return [0, 0.008, -0.35];
}

function buildKarambit(g, M) {
  const blade = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.012, 8, 22, Math.PI * 0.85), M.steel);
  blade.rotation.y = Math.PI / 2;
  blade.scale.set(1, 1, 0.34);
  blade.position.set(0, 0.055, -0.075);
  g.add(blade);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.075, 4), M.steel);
  tip.rotation.x = -Math.PI / 2 - 0.45;
  tip.rotation.z = Math.PI / 4;
  tip.scale.set(0.16, 1, 1);
  tip.position.set(0, 0.04, -0.16);
  g.add(tip);
  const fuller = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.0028, 6, 18, Math.PI * 0.65), M.darkSteel);
  fuller.rotation.y = Math.PI / 2;
  fuller.position.set(0, 0.05, -0.06);
  g.add(fuller);
  addRBox(g, M.grip, 0.032, 0.04, 0.125, 0, 0, 0.045, 0.01);
  for (let i = 0; i < 4; i++) addRBox(g, M.rubber, 0.035, 0.043, 0.011, 0, 0, 0.008 + i * 0.028, 0.004);
  addTorus(g, M.darkSteel, 0.026, 0.007, 0, 0, 0.128, 0, 0, 0, 10, 24);
  addRBox(g, M.darkSteel, 0.026, 0.017, 0.022, 0, 0.002, -0.022, 0.004);
  addCyl(g, M.steel, 0.006, 0.032, 0, 0.0, -0.022, 0, 0, Math.PI / 2, 12);
  addRBox(g, M.darkSteel, 0.022, 0.014, 0.024, 0, 0.02, 0.006, 0.003, 0.35);
  addBox(g, M.lensBlue, 0.0022, 0.006, 0.1, 0.0, 0.068, -0.075);
  return [0, 0.08, -0.15];
}

export const GUN_BUILDERS = { m4: buildM4, ak: buildAK, mp5: buildMP5, spas: buildSPAS, sniper: buildSniper, knife: buildKnife, karambit: buildKarambit };
