/**
 * @file src/content/packs/fauna/b6_p2_c5_thicket_hedgehog.js
 * S5 Phase 2 (Wave P2F12 / Seat neon02) standalone V3.2 fauna module:
 * `c5_fau_thicket_hedgehog` (pack_c2_fauna_natural_wildlife).
 *
 * Woodland understory subspecies of Thicket Hedgehog (distinct from C2):
 * - Smoky charcoal-ash brown spine mantle tipped with crisp frost-white points,
 *   arranged in dense staggered multi-layer tilted quill clusters for rich
 *   silhouette depth.
 * - Distinct pale sandy forehead fur crown (`sandCrown`), warm sandy-gray
 *   cheeks and underbelly, glossy black eyes with bright glint, slightly
 *   upturned black sniffing nose, nimble short padded plantigrade feet
 *   (`paw_{FL,FR,BL,BR}`), rounded ears (`ear_L`, `ear_R`), and tiny stub tail.
 * - Foraging pointed snout via `oralSculpt` (`oral: mouth.meta`), `motionFit`
 *   (`preset: 'plantigrade'`, four paw contacts), and full scurry/curl actions
 *   including `idle / walk / run / graze / curl / attack / special`.
 */

import { rig } from '../../../core/VoxelV3RigKernel.js';
import { axialProfile, loftSocketPlug, sculptor, sweepTransportTube } from '../../../core/creature_motion/AnatomyLoft.js';

// Wave-17C: smooth bilateral AnatomyLoft parallel-transport helper
function __w17cSweep(pointFn, nodes, color, mat) {
  const pts = nodes.map(([x, y, z, r]) => ({
    x, y, z, rx: r, ryTop: r * 1.03, ryBot: r * 0.98, p: 2.26,
  }));
  const shade = mat !== undefined ? () => ({ color, mat }) : (typeof color === 'function' ? color : () => color);
  return sweepTransportTube(pointFn, pts, shade, { capStart: true, capEnd: true });
}

import { oralSculpt } from '../../../core/creature_motion/OralSculpt.js';
import { MASTER } from '../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import { NaturalFaunaSizeTierArchetypeBase } from '../../../registry/PolymorphicBaseClasses.js';
import { createDefaultHumanoidExpressionSpec } from '../shared/FacialExpressionContract.js';

export const ITEM_ID = 'c5_fau_thicket_hedgehog';
export const PACK_ID = 'pack_c2_fauna_natural_wildlife';
export const VOXEL_SIZE_M = 0.006;

export const EYE_PROFILE = Object.freeze({ pupilShape: 'Round', nocturnalDilate: 0.3, nightGlow: 0.15, moodTint: 'natural_amber',
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31, });

export const motionProfile = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'plantigrade',
  idle: 'graze',
  strideHz: 2.42,
  breathHz: 0.58,
  breath: 0.014,
  sway: 0.062,
  counter: 0.086,
  curiosity: 0.26,
  tailLag: 0.30,
  crestLag: 0.20,
  windup: 0.40,
  strike: 0.18,
  recovery: 0.42,
  intelligenceTier: 'Low',
  attackStyle: 'nimble_stab',
  emergentActions: Object.freeze(['paw_lick_groom', 'dust_bathe', 'sun_bask', 'doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
});

// Actions validated by CreatureActions.actionNames; `curl` is exposed via wrapper.
const RIG_DECLARED_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'graze',
  'attack',
  'special',
  'prowl',
  'backstep',
  'attack_bite',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const availableActions = Object.freeze([
  'idle',
  'walk',
  'run',
  'graze',
  'curl',
  'attack',
  'special',
  'prowl',
  'backstep',
  'attack_bite',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Short plantigrade paw pivots sit at y = 3 voxels (0.018m); soft pads rest flat at y = 0.
export const motionFit = Object.freeze({
  version: 1,
  preset: 'plantigrade',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'paw_FL']),
      at: Object.freeze([0, -3 * VOXEL_SIZE_M, 1 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'paw_FR']),
      at: Object.freeze([0, -3 * VOXEL_SIZE_M, 1 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'paw_BL']),
      at: Object.freeze([0, -3 * VOXEL_SIZE_M, 1 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'paw_BR']),
      at: Object.freeze([0, -3 * VOXEL_SIZE_M, 1 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([]),
});

const PALETTE = Object.freeze({
  quillDeep: 0x241f1c,
  quillSmoke: 0x362f2b,
  quillAsh: 0x4e453f,
  quillPaleRing: 0xd6cfc3,
  quillFrostTip: 0xedeae3,
  sandCrown: 0xdac39d,
  sandLight: 0xe8d6b7,
  faceSand: 0xcab596,
  faceAsh: 0x9b8b78,
  bellySand: 0xc7b69d,
  bellyAsh: 0xa69682,
  earOuter: 0x6e6258,
  earInner: 0xbfa096,
  noseBlack: 0x161414,
  eyeBlack: 0x0d0c0c,
  eyeGlint: 0x6e6a64,
  pawSkin: 0x7d6b5e,
  pawPad: 0x4f423a,
  clawPale: 0xd6cfc2,
  tailAsh: 0x5c5148,
  gum: 0x9e5862,
  palate: 0xb06a74,
  tongue: 0xcc7d87,
});

function furHash(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Compact plump understory hedgehog trunk (-Z rear dome to +Z forehead hood).
const trunkProfile = axialProfile([
  [-24, 14.8, 5.0, 4.8],
  [-20, 16.2, 11.0, 10.2],
  [-13, 17.4, 15.2, 13.4],
  [-4, 17.8, 16.0, 13.8],
  [5, 17.2, 14.8, 12.8],
  [12, 15.8, 12.0, 10.4],
  [17, 14.4, 8.8, 7.8],
]);

// Compact tucked neck with generous rear margin for loftSocketPlug.
const neckProfile = axialProfile([
  [4, 15.0, 9.2, 8.2],
  [9, 14.7, 9.0, 8.0],
  [14, 14.4, 8.6, 7.6],
  [19, 14.2, 8.2, 7.2],
]);

// Pointed foraging snout with sandy forehead crest and slightly upturned black nose (+Z).
const headProfile = axialProfile([
  [8, 14.2, 8.0, 7.2],
  [13, 14.4, 8.6, 7.6],
  [17, 14.4, 9.0, 7.8],
  [21, 13.4, 7.6, 6.6],
  [26, 12.2, 5.4, 4.8],
  [30, 11.8, 3.5, 3.1],
  [34, 12.5, 1.9, 1.8],
]);

function shadeSubspeciesBody(x, y, z, v, u) {
  const n = furHash(x + 17, y + 29, z + 43);
  // Soft warm sandy-gray underbelly below the smoky spine skirt
  if (v < -0.26) {
    if (v < -0.58) return n > 0.52 ? PALETTE.bellySand : PALETTE.bellyAsh;
    return n > 0.45 ? PALETTE.faceSand : PALETTE.bellyAsh;
  }
  // Smoky charcoal-ash brown quill base coat with subtle frosted stippling
  const band = (Math.floor(Math.abs(x) * 0.8 + y * 0.7 + z * 0.7) + (n > 0.55 ? 1 : 0)) % 4;
  if (band === 0) return PALETTE.quillDeep;
  if (band === 1) return PALETTE.quillSmoke;
  if (band === 2) return PALETTE.quillAsh;
  return n > 0.56 ? PALETTE.quillPaleRing : PALETTE.quillSmoke;
}

function shadeSubspeciesHead(x, y, z, v, u) {
  const n = furHash(x + 11, y + 19, z + 29);
  // Upturned glossy black nose tip
  if (z >= 32) return PALETTE.noseBlack;
  // Pale sandy forehead fur crown framing the brow
  if (z >= 15 && z <= 22 && v > 0.30) {
    return n > 0.46 ? PALETTE.sandLight : PALETTE.sandCrown;
  }
  // Smoky cheek/snout bridge shading
  if (z >= 23 && z <= 28 && v > 0.18 && Math.abs(u) < 0.46) {
    return PALETTE.faceAsh;
  }
  if (v < -0.25) return PALETTE.sandLight;
  return n > 0.55 ? PALETTE.faceSand : PALETTE.bellySand;
}

function sculptFrostTippedQuills(draw, zStart, zEnd, stepZ, isFrontCap) {
  // Dense staggered multi-layer smoky-brown spines tipped with crisp frost-white points
  const angles = [-1.24, -0.94, -0.64, -0.34, -0.08, 0.08, 0.34, 0.64, 0.94, 1.24];
  let rowIdx = 0;
  for (let z = zStart; z <= zEnd; z += stepZ) {
    const s = trunkProfile(z);
    if (!s) continue;
    for (let ai = 0; ai < angles.length; ai++) {
      // Stagger alternate rows so quill tips form rich layered clusters
      if ((rowIdx + ai) % 2 === 1 && stepZ <= 2) continue;
      const ang = angles[ai] + ((rowIdx % 2 === 0 ? 1 : -1) * 0.06);
      const nx = Math.sin(ang);
      const ny = Math.cos(ang);
      const bx = nx * (s.rx - 0.5);
      const by = s.cy + ny * (s.ry - 0.5);
      const jitter = furHash(Math.round(bx) + 3, Math.round(by) + 7, Math.round(z) + 11);
      const len = isFrontCap && z > 10 ? 2.8 + jitter * 0.8 : 3.6 + jitter * 1.6;
      const dzDir = isFrontCap && z > 10 ? -0.32 : -0.72;
      for (let k = 0; k <= Math.ceil(len); k++) {
        const t = k / Math.max(1, len);
        const px = Math.round(bx + nx * k * 0.86);
        const py = Math.round(by + ny * k * 0.86);
        const pz = Math.round(z + dzDir * k);
        let color = PALETTE.quillDeep;
        if (t > 0.74) color = PALETTE.quillFrostTip;
        else if (t > 0.54) color = PALETTE.quillPaleRing;
        else if (t > 0.24) color = PALETTE.quillAsh;
        else color = PALETTE.quillSmoke;
        draw.point(px, py, pz, color);
      }
    }
    rowIdx++;
  }
}

function sculptUnderstoryPaw(draw, cx, cz) {
  __w17cSweep(draw.point, 
    [
      [cx, 4.2, cz, 1.9],
      [cx, 2.2, cz + 0.6, 2.0],
    ],
    PALETTE.pawSkin,
  );
  for (let y = 0; y <= 1; y++) {
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -2; dz <= 3; dz++) {
        if (Math.abs(dx) === 2 && (dz === -2 || dz === 3)) continue;
        draw.point(cx + dx, y, cz + dz, y === 0 ? PALETTE.pawPad : PALETTE.pawSkin);
      }
    }
  }
  for (const dx of [-1, 0, 1]) {
    draw.point(cx + dx, 0, cz + 4, PALETTE.clawPale);
  }
}

function wrapHedgehogHandle(handle) {
  const baseAnimate = handle.animate.bind(handle);
  const baseBindMotion = handle.bindMotion.bind(handle);

  function applyCurlOverlay(joints, t) {
    if (!joints) return;
    const pulse = 0.5 + 0.5 * Math.sin(t * Math.PI * 2.2);
    if (joints.neck_0) joints.neck_0.rotation.x = 0.44 + pulse * 0.06;
    if (joints.head) joints.head.rotation.x = 0.52 + pulse * 0.08;
    if (joints.torso) joints.torso.rotation.x = 0.22 + pulse * 0.05;
    if (joints.pelvis) joints.pelvis.rotation.x = -0.18 - pulse * 0.04;
    for (const side of ['FL', 'FR', 'BL', 'BR']) {
      const upper = joints[`leg_${side}_upper`];
      const lower = joints[`leg_${side}_lower`];
      if (upper) upper.rotation.x = side.startsWith('F') ? -0.45 : 0.45;
      if (lower) lower.rotation.x = -0.55;
    }
  }

  handle.availableActions = availableActions;
  handle.groundOffsetY = 0;
  handle.eyeSockets = EYE_SOCKETS;
  handle.expressionSpec = EXPRESSION_SPEC;
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  handle.animate = function animateC5Hedgehog(t, clip = 'idle', params) {
    if (clip === 'curl') {
      const res = baseAnimate(t, 'sleep', params);
      applyCurlOverlay(handle.joints, t);
      return res;
    }
    return baseAnimate(t, clip, params);
  };
  handle.bindMotion = function bindC5HedgehogMotion(group, dna, instanceId) {
    const driver = baseBindMotion(group, dna, instanceId);
    const baseUpdate = driver.update.bind(driver);
    driver.update = function updateC5Hedgehog(t, clip = 'idle', params) {
      if (clip === 'curl') {
        const res = baseUpdate(t, 'sleep', params);
        applyCurlOverlay(driver.handle?.joints, t);
        return res;
      }
      return baseUpdate(t, clip, params);
    };
    return driver;
  };
  return handle;
}

export function buildVisual(ctx = {}) {
  const hinge = [0, 11, 21];
  const mouth = oralSculpt(headProfile, {
    hinge,
    lip: (z) => Math.round(11.4 - Math.max(0, z - 21) * 0.08),
    tip: 32,
    baleen: false,
    skin: shadeSubspeciesHead,
    gum: PALETTE.gum,
    palate: PALETTE.palate,
    tongue: PALETTE.tongue,
  });

  const model = rig(ITEM_ID, VOXEL_SIZE_M, 'quadruped', ctx, {
    oral: mouth.meta,
    lodStep: 2,
    motionProfile,
    motionFit,
    availableActions: RIG_DECLARED_ACTIONS,
    limits: {
      torso: { rx: [-0.45, 0.50], ry: [-0.36, 0.36], rz: [-0.28, 0.28], bend: 0.75 },
      neck_0: { rx: [-0.65, 0.75], ry: [-0.52, 0.52], rz: [-0.35, 0.35], bend: 0.90 },
      head: { rx: [-0.65, 0.85], ry: [-0.58, 0.58], rz: [-0.38, 0.38], bend: 1.00 },
      leg_FL_lower: { rx: [-1.45, 0], ry: [-0.16, 0.16], rz: [-0.16, 0.16] },
      leg_FR_lower: { rx: [-1.45, 0], ry: [-0.16, 0.16], rz: [-0.16, 0.16] },
      leg_BL_lower: { rx: [-1.25, 0], ry: [-0.16, 0.16], rz: [-0.16, 0.16] },
      leg_BR_lower: { rx: [-1.25, 0], ry: [-0.16, 0.16], rz: [-0.16, 0.16] },
    },
  });
  const part = sculptor(model);
  const partEye = (name, parent, pivot, lo, hi, fn) =>
    model.bone(name, parent, pivot, lo.map((n, i) => hi[i] - n + 1), pivot.map((v, i) => v - lo[i]), (g) => {
      const rawPart = sculptor({ bone: (_n, _p, _pv, _d, _lp, inner) => { if (typeof inner === 'function') inner(g); } });
      const setMat = (x, y, z, col, mat) => {
        const c = typeof col === 'function' ? col(x, y, z) : col;
        const ix = Math.round(x) - lo[0];
        const iy = Math.round(y) - lo[1];
        const iz = Math.round(z) - lo[2];
        if (c && ix >= 0 && iy >= 0 && iz >= 0 && ix <= hi[0] - lo[0] && iy <= hi[1] - lo[1] && iz <= hi[2] - lo[2]) {
          g.set(ix, iy, iz, c, mat);
        }
      };
      rawPart(name, parent, pivot, lo, hi, (ops) => fn(ops, setMat));
    });

  // 1. Plump Smoky-Spined Rear Dome / Pelvis
  part('pelvis', 'root', [0, 15, -11], [-22, 4, -30], [22, 38, 4], (draw) => {
    draw.loft(trunkProfile, -24, 1, shadeSubspeciesBody);
    sculptFrostTippedQuills(draw, -21, -1, 2, false);
  });

  // 2. Layered Frost-Tipped Quill Mantle Torso
  const torsoPlug = loftSocketPlug(trunkProfile, -2, -1, 0.24, 2);
  part('torso', 'pelvis', [0, 16, -2], [-22, 4, -10], [22, 39, 20], (draw) => {
    draw.loft(trunkProfile, -2, 17, shadeSubspeciesBody);
    for (const sx of [-1, 1]) {
      __w17cSweep(draw.point, [
        [sx * 6.5, 26.5, 13.0, 2.2],
        [sx * 9.8, 25.0, 7.5, 2.7],
        [sx * 8.8, 23.0, 0.5, 2.3],
      ], PALETTE.quillDeep);
    }
    torsoPlug.draw(draw.loft, PALETTE.quillDeep);
    sculptFrostTippedQuills(draw, 0, 14, 2, true);
  });

  // 3. Small Tucked Stub Tail
  part('tail_0', 'pelvis', [0, 11, -23], [-3, 8, -28], [3, 14, -21], (draw) => {
    __w17cSweep(draw.point, 
      [
        [0, 11.2, -22.5, 1.7],
        [0, 10.4, -25.0, 1.3],
        [0, 9.6, -26.6, 0.8],
      ],
      PALETTE.tailAsh,
    );
  });

  // 4. Short Tucked Neck (`neck_0`)
  const neck0Plug = loftSocketPlug(neckProfile, 14, -1, 0.36, 2);
  part('neck_0', 'torso', [0, 15, 14], [-11, 6, 7], [11, 24, 21], (draw) => {
    draw.loft(neckProfile, 12, 19, shadeSubspeciesBody);
    neck0Plug.draw(draw.loft, PALETTE.faceAsh);
  });

  // 5. Pointed Sniffing Head with Pale Sandy Forehead Crown, Bright Black Eyes, and Upturned Nose
  const isOralCol = (c) => c === PALETTE.gum || c === PALETTE.palate || c === PALETTE.tongue || c === mouth.meta.throat;
  const headPlug = loftSocketPlug(headProfile, 17, -1, 0.40, 2);
  partEye('head', 'neck_0', [0, 15, 17], [-11, 6, 10], [11, 26, 36], (draw, setMat) => {
    draw.loft(headProfile, 14, 34, (x, y, z, v, u, depth) => {
      if (z >= 28 && z <= 29 && Math.abs(x) <= 2) {
        const ax = Math.abs(x);
        const yRoof = ax === 0 ? 13 : ax === 1 ? 11 : 10;
        if (y < yRoof) return null;
        if (ax === 0 && y === yRoof) return PALETTE.palate;
        return shadeSubspeciesHead(x, y, z, v, u);
      }
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      return isOralCol(c) ? shadeSubspeciesHead(x, y, z, v, u) : c;
    });
    // Sealed interior throat bulkhead at z = 22 wrapped in exterior sandy face fur
    for (let y = 9; y <= 13; y++) {
      for (let x = -2; x <= 2; x++) draw.point(x, y, 22, mouth.meta.throat);
      draw.point(-3, y, 22, PALETTE.faceSand);
      draw.point(3, y, 22, PALETTE.faceSand);
    }
    for (let x = -2; x <= 2; x++) {
      draw.point(x, 8, 22, PALETTE.faceAsh);
      draw.point(x, 14, 22, PALETTE.faceSand);
    }
    for (let z = 28; z <= 29; z++) {
      for (const sx of [-2, 2]) draw.point(sx, 10, z, PALETTE.faceSand);
      for (const sx of [-1, 1]) draw.point(sx, 11, z, PALETTE.faceSand);
      draw.point(0, 13, z, PALETTE.palate);
      draw.point(0, 14, z, PALETTE.faceSand);
    }
    headPlug.draw(draw.loft, PALETTE.faceSand);
    mouth.dentition({ point: draw.point }, true);
    // Distinct pale sandy forehead fur crown tuft
    __w17cSweep(draw.point, 
      [
        [-3.5, 21.4, 18.0, 1.6],
        [0.0, 22.0, 19.0, 1.8],
        [3.5, 21.4, 18.0, 1.6],
      ],
      PALETTE.sandLight,
    );
    // Fine smoky frost-tipped crown spines right behind the sandy forehead tuft
    for (let dx = -4; dx <= 4; dx += 2) {
      draw.point(dx, 22, 15, PALETTE.quillSmoke);
      draw.point(dx, 23, 14, PALETTE.quillFrostTip);
    }
    // Glossy bright black eyes (semantic eyelid + cornea)
    for (const s of [-1, 1]) {
      for (let x = Math.min(s * 6, s * 7); x <= Math.max(s * 6, s * 7); x++) {
        for (let y = 14; y <= 17; y++) {
          for (let z = 21; z <= 24; z++) {
            const isCore = y >= 15 && y <= 16 && z >= 22 && z <= 23;
            if (isCore) {
              const col = (y === 16 && z === 23 && Math.abs(x) === 7) ? PALETTE.eyeGlint : PALETTE.eyeBlack;
              setMat(x, y, z, col, 'eye_cornea');
            } else if (y === 17 || y === 14 || z === 21 || z === 24) {
              setMat(x, y, z, PALETTE.faceSand, 'eyelid_skin');
            }
          }
        }
      }
    }
  });

  // 6. Articulated Foraging Lower Jaw with Condyle Plug and Tongue
  part('jaw', 'head', hinge, [-7, 6, 18], [7, 14, 33], (draw) => {
    // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
    __w17cSweep(draw.point, [[-1.856, 11, 21, 3], [1.856, 11, 21, 3]], PALETTE.faceAsh);
    draw.loft(headProfile, 20, 32, (x, y, z, v, u, depth) => {
      if (z >= 28 && z <= 29 && Math.abs(x) <= 2) {
        const ax = Math.abs(x);
        const yTop = ax === 2 ? 11 : 9;
        if (y > yTop) return null;
        if (ax === 0 && y === 9) return PALETTE.tongue;
        return y <= 8 ? PALETTE.faceAsh : PALETTE.faceSand;
      }
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      return isOralCol(c) ? PALETTE.faceAsh : c;
    });
    for (let z = 28; z <= 29; z++) {
      for (let x = -2; x <= 2; x++) draw.point(x, 8, z, PALETTE.faceAsh);
      for (const sx of [-2, 2]) {
        for (let y = 9; y <= 11; y++) draw.point(sx, y, z, PALETTE.faceSand);
      }
      for (const sx of [-1, 1]) draw.point(sx, 9, z, PALETTE.faceSand);
      draw.point(0, 9, z, PALETTE.tongue);
    }
    for (let x = -1; x <= 1; x++) {
      draw.point(x, 8, 30, PALETTE.faceAsh);
      draw.point(x, 9, 30, PALETTE.faceSand);
    }
    mouth.dentition({ point: draw.point }, false);
  });

  // 7 & 8. Small Rounded Woodland Hedgehog Ears (`ear_L`, `ear_R`)
  for (const [name, s] of [['ear_L', -1], ['ear_R', 1]]) {
    const xLo = s < 0 ? -13 : 5;
    const xHi = s < 0 ? -5 : 13;
    part(name, 'head', [s * 7, 19, 18], [xLo, 17, 15], [xHi, 24, 21], (draw) => {
      __w17cSweep(draw.point, 
        [
          [s * 7.2, 18.8, 18.0, 1.9],
          [s * 9.4, 20.8, 18.0, 1.8],
          [s * 10.6, 21.8, 18.0, 1.2],
        ],
        PALETTE.earOuter,
      );
      draw.point(s * 9, 20, 19, PALETTE.earInner);
      draw.point(s * 10, 21, 19, PALETTE.earInner);
    });
  }

  // 9-14. Nimble Short Forelegs: Upper -> Lower (y >= 4) -> Padded Paw (y = 0)
  for (const [sideTag, s] of [['FL', -1], ['FR', 1]]) {
    const cx = s * 9;
    const cz = 8;
    const upperName = `leg_${sideTag}_upper`;
    const lowerName = `leg_${sideTag}_lower`;
    const pawName = `paw_${sideTag}`;

    part(upperName, 'torso', [cx, 11, cz], [cx - 4, 6, cz - 4], [cx + 4, 15, cz + 4], (draw) => {
      __w17cSweep(draw.point, 
        [
          [cx - s * 0.8, 12.6, cz, 2.9],
          [cx, 9.4, cz, 2.5],
          [cx, 7.2, cz, 2.2],
        ],
        PALETTE.bellyAsh,
      );
    });

    part(lowerName, upperName, [cx, 7, cz], [cx - 4, 4, cz - 4], [cx + 4, 9, cz + 4], (draw) => {
      __w17cSweep(draw.point, 
        [
          [cx, 8.0, cz, 2.1],
          [cx, 5.0, cz, 1.9],
        ],
        PALETTE.pawSkin,
      );
    });

    part(pawName, lowerName, [cx, 3, cz], [cx - 4, 0, cz - 4], [cx + 4, 6, cz + 6], (draw) => {
      sculptUnderstoryPaw(draw, cx, cz);
    });
  }

  // 15-20. Nimble Short Hindlegs: Upper -> Lower (y >= 4) -> Padded Paw (y = 0)
  for (const [sideTag, s] of [['BL', -1], ['BR', 1]]) {
    const cx = s * 9;
    const hipZ = -12;
    const pawZ = -13;
    const upperName = `leg_${sideTag}_upper`;
    const lowerName = `leg_${sideTag}_lower`;
    const pawName = `paw_${sideTag}`;

    part(upperName, 'pelvis', [cx, 11, hipZ], [cx - 4, 6, pawZ - 4], [cx + 4, 15, hipZ + 4], (draw) => {
      __w17cSweep(draw.point, 
        [
          [cx - s * 0.8, 12.6, hipZ, 3.1],
          [cx, 9.4, hipZ - 0.5, 2.5],
          [cx, 7.2, pawZ, 2.2],
        ],
        PALETTE.bellyAsh,
      );
    });

    part(lowerName, upperName, [cx, 7, pawZ], [cx - 4, 4, pawZ - 4], [cx + 4, 9, pawZ + 4], (draw) => {
      __w17cSweep(draw.point, 
        [
          [cx, 8.0, pawZ, 2.1],
          [cx, 5.0, pawZ, 1.9],
        ],
        PALETTE.pawSkin,
      );
    });

    part(pawName, lowerName, [cx, 3, pawZ], [cx - 4, 0, pawZ - 4], [cx + 4, 6, pawZ + 6], (draw) => {
      sculptUnderstoryPaw(draw, cx, pawZ);
    });
  }

  const handle = model.complete();
  if (ctx.scope?.onDispose) {
    const dispose = handle.dispose.bind(handle);
    const cancel = ctx.scope.onDispose(dispose);
    handle.dispose = () => {
      cancel?.();
      dispose();
    };
  }
  return wrapHedgehogHandle(handle);
}

export function build(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.14, y: 0, z: -0.20 }),
  max: Object.freeze({ x: 0.14, y: 0.24, z: 0.20 }),
});

const DEFAULT_COLLIDER = Object.freeze({
  type: 'capsule',
  radius: 0.14,
  height: 0.24,
  center: Object.freeze({ x: 0, y: 0.12, z: 0 }),
});

export function createInstance() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ITEM_ID,
    name: '林下灌丛刺猬',
    nameEn: 'C5 Thicket Hedgehog',
    lore: '栖息于林下蕨丛与腐殖苔藓间的灌丛刺猬亚种，深烟灰褐棘刺顶端缀有霜白尖芒，额前生有一簇浅沙色绒冠，黑鼻轻嗅林地虫蚁，遇警即刻蜷成霜尖刺球。',
    icon: `icon_${ITEM_ID}`,
    tags: ['fauna', 'small_fauna', 'terrestrial', 'hedgehog', 'understory', 'thicket'],
    rigCategory: 'quadruped',
    sizeTier: 'small_fauna',
    bodySizeM: 0.38,
    voxelSize: VOXEL_SIZE_M,
    habitatMedium: 'terrestrial',
    dietType: 'omnivore',
    enforcePlainNaming: true,
  });
}

export const EYE_SOCKETS = Object.freeze([
  {
    "side": "L",
    "bone": "head",
    "bounds": {
      "min": [
        -0.042,
        0,
        0.03
      ],
      "max": [
        -0.036,
        0.012,
        0.042
      ]
    },
    "center": [
      -0.039,
      0.006,
      0.036
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.006,
    "pupilShape": "Round",
    "irisHex": 1709074,
    "eyelidHex": 8153172,
    "nocturnal": false
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.042,
        0,
        0.03
      ],
      "max": [
        0.048,
        0.012,
        0.042
      ]
    },
    "center": [
      0.045,
      0.006,
      0.036
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.006,
    "pupilShape": "Round",
    "irisHex": 1709074,
    "eyelidHex": 8153172,
    "nocturnal": false
  }
]);
export const eyeSockets = EYE_SOCKETS;

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'rodent_lagomorph',
  archetype: 'digitigrade_predator',
  intelligenceTier: 'Instinct',
  dignityTier: 'SkittishPrey',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.006,
  speciesRigTarget: 'rodent_hedgehog',
  speciesClade: 'rodent_lagomorph',
  eyeLodModes: Object.freeze({
    nearLod0: 'option_2',
    farLod1: 'option_1',
  }),
  channels: {
    eyelids: {
      socketRefs: ['L', 'R'],
      eyeWidthV: 2,
      eyeHeightV: 2,
      recessDepthV: 1,
      open01: 1.0,
      lashHex: '#0d0c0c',
      eyelidHex: '#7a6654',
      lashStyle: 'straight_wing',
    },
    brows: {
      bone: 'head',
      restOffset: { raiseV: 0, tiltDeg: 0 },
      parts: [
        { id: 'brow_L', side: 'L', bone: 'head', widthV: 3, thicknessV: 1, reliefZ: 0, hex: '#7a6654' },
        { id: 'brow_R', side: 'R', bone: 'head', widthV: 3, thicknessV: 1, reliefZ: 0, hex: '#7a6654' },
      ],
    },
    mouth: {
      bone: 'jaw',
      defaultPose: 'neutral',
      lipHex: '#cab596',
      backingHex: '#9e5862',
      preserveMustache: false,
    },
    overlays: {
      cheekFlush01: 0.0,
      cheekBounds: null,
      eyeGlow01: 0.15,
      eyeGlowHex: '#e8b24c',
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  id: ITEM_ID,
  i18nKey: `pack.fauna.${ITEM_ID}.name`,
  i18nLoreKey: `pack.fauna.${ITEM_ID}.lore`,
  name: '林下灌丛刺猬',
  nameEn: 'C5 Thicket Hedgehog',
  lore: '栖息于林下蕨丛与腐殖苔藓间的灌丛刺猬亚种，深烟灰褐棘刺顶端缀有霜白尖芒，额前生有一簇浅沙色绒冠，黑鼻轻嗅林地虫蚁，遇警即刻蜷成霜尖刺球。',
  category: 'fauna',
  domain: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'small_fauna',
    'terrestrial',
    'hedgehog',
    'understory',
    'plantigrade',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: Object.freeze([DEFAULT_COLLIDER]),
  eyeProfile: EYE_PROFILE,
  motionProfile,
  motionFit,
  availableActions,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'small_fauna',
    bodySizeM: 0.38,
    withersHeightM: 0.22,
    shoulderHeightM: 0.22,
    voxelSizeMeters: VOXEL_SIZE_M,
    plainNamingVerified: true,
    animateStates: availableActions,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
  }),
  createInstance,
  buildVisual,
  build,
  eyeSockets: EYE_SOCKETS,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;
