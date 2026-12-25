/**
 * @file src/content/packs/fauna/hero_avatar_exemplars/hero_body_stout_114.js
 * Session 5 Turn 24 (S5-W6): Stout (1.14) Humanoid Hero Body + Segmented Bone-Mounted
 * Vanguard Armor & War-Pants Exemplar (`hero_body_stout_114`).
 *
 * Continuous anatomical voxel sculpt at 0.018 m precision (total height ~2.016 m,
 * heightScale = 1.14, girthScale = 1.16) with 24 canonical humanoid + facial bones,
 * semantic material separation (`skin_living`, `eye_cornea`, `eyelid_skin`),
 * standard `limits`, calibrated `motionFit` (`preset: 'humanoid'`), and same-protocol
 * segmented heavy armor + war-pants mounted directly onto the corresponding 11 human
 * bones with +2 voxel (~36 mm) clearance and zero independent garment bones while
 * preserving `HEAD`, `NECK`, `HAND_L`, `HAND_R` 100% uncovered.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER, grid, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';
import { commitJoint, jointLimits } from '../../../../core/creature_motion/JointConstraints.js';

export const ASSET_ID = 'hero_body_stout_114';
export const PACK_ID = 'pack_fauna_hero_avatar_exemplars';
const SOURCE_VOXEL_SIZE = 0.018;
export const VOXEL_SIZE = 0.01;
const VOXEL_RESCALE = SOURCE_VOXEL_SIZE / VOXEL_SIZE;
export const BODY_ARCHETYPE = 'Stout';
export const HEIGHT_SCALE = 1.14;
export const GIRTH_SCALE = 1.16;

export const eyeProfile = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.08,
  moodTint: Object.freeze([0.28, 0.34, 0.42]),
});

export const eyeSockets = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.072, 0.09, 0.09]),
      max: Object.freeze([-0.018, 0.144, 0.126]),
    }),
    center: Object.freeze([-0.045, 0.117, 0.108]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.01,
    pupilShape: 'Round',
    irisHex: '#4b5f70',
    eyelidHex: '#c89675',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.018, 0.09, 0.09]),
      max: Object.freeze([0.072, 0.144, 0.126]),
    }),
    center: Object.freeze([0.045, 0.117, 0.108]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.01,
    pupilShape: 'Round',
    irisHex: '#4b5f70',
    eyelidHex: '#c89675',
    nocturnal: false,
  }),
]);

export const intelligenceTier = 'High';

export const emergentActions = Object.freeze([
  'doze',
  'sleep',
  'dance',
  'tantrum',
  'flee_panic',
]);

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'sleep',
  'backstep',
  'hit_flinch',
  'stagger',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  idle: 'guard',
  strideHz: 1.52,
  sway: 0.032,
  lateral: 0.018,
  counter: 0.048,
  breathHz: 0.32,
  breath: 0.006,
  curiosity: 0.18,
  windup: 0.32,
  strike: 0.16,
  recovery: 0.36,
});

export const JOINT_LIMITS = Object.freeze({
  spine: jointLimits('spine', false, { rx: [-0.28, 0.38], ry: [-0.32, 0.32], rz: [-0.20, 0.20], bend: 0.36 }),
  chest: jointLimits('chest', false, { rx: [-0.24, 0.32], ry: [-0.36, 0.36], rz: [-0.18, 0.18], bend: 0.34 }),
  neck: jointLimits('neck', false, { rx: [-0.36, 0.44], ry: [-0.52, 0.52], rz: [-0.24, 0.24], bend: 0.44 }),
  head: jointLimits('head', false, { rx: [-0.40, 0.42], ry: [-0.58, 0.58], rz: [-0.28, 0.28], bend: 0.48 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.44], ry: [0, 0], rz: [0, 0] }),
  eyelid_L: jointLimits('eyelid_L', false, { rx: [-0.12, 0.62], ry: [0, 0], rz: [0, 0] }),
  eyelid_R: jointLimits('eyelid_R', false, { rx: [-0.12, 0.62], ry: [0, 0], rz: [0, 0] }),
  brow_L: jointLimits('brow_L', false, { rx: [-0.22, 0.22], ry: [0, 0], rz: [-0.28, 0.28] }),
  brow_R: jointLimits('brow_R', false, { rx: [-0.22, 0.22], ry: [0, 0], rz: [-0.28, 0.28] }),
  shoulder_L: jointLimits('shoulder_L', false, { rx: [-0.30, 0.30], ry: [-0.26, 0.26], rz: [-0.24, 0.32] }),
  shoulder_R: jointLimits('shoulder_R', false, { rx: [-0.30, 0.30], ry: [-0.26, 0.26], rz: [-0.32, 0.24] }),
  upper_arm_L: jointLimits('upper_arm_L', false, { rx: [-2.05, 1.05], ry: [-0.85, 0.85], rz: [-0.20, 1.75] }),
  upper_arm_R: jointLimits('upper_arm_R', false, { rx: [-2.05, 1.05], ry: [-0.85, 0.85], rz: [-1.75, 0.20] }),
  forearm_L: jointLimits('forearm_L', false, { rx: [-2.15, 0.08], ry: [-0.42, 0.42], rz: [-0.15, 0.15] }),
  forearm_R: jointLimits('forearm_R', false, { rx: [-2.15, 0.08], ry: [-0.42, 0.42], rz: [-0.15, 0.15] }),
  hand_L: jointLimits('hand_L', false, { rx: [-0.62, 0.62], ry: [-0.32, 0.32], rz: [-0.42, 0.42] }),
  hand_R: jointLimits('hand_R', false, { rx: [-0.62, 0.62], ry: [-0.32, 0.32], rz: [-0.42, 0.42] }),
  thigh_L: jointLimits('thigh_L', false, { rx: [-1.38, 0.68], ry: [-0.40, 0.40], rz: [-0.20, 0.50] }),
  thigh_R: jointLimits('thigh_R', false, { rx: [-1.38, 0.68], ry: [-0.40, 0.40], rz: [-0.50, 0.20] }),
  shin_L: jointLimits('shin_L', false, { rx: [-0.05, 1.98], ry: [-0.12, 0.12], rz: [-0.08, 0.08] }),
  shin_R: jointLimits('shin_R', false, { rx: [-0.05, 1.98], ry: [-0.12, 0.12], rz: [-0.08, 0.08] }),
  foot_L: jointLimits('foot_L', false, { rx: [-0.52, 0.60], ry: [-0.24, 0.24], rz: [-0.24, 0.24] }),
  foot_R: jointLimits('foot_R', false, { rx: [-0.52, 0.60], ry: [-0.24, 0.24], rz: [-0.24, 0.24] }),
});

const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['thigh_L', 'shin_L', 'foot_L']),
      at: Object.freeze([0, -5 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['thigh_R', 'shin_R', 'foot_R']),
      at: Object.freeze([0, -5 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      ...FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'seat',
      bone: 'pelvis',
      at: Object.freeze([0, -4 * VOXEL_SIZE, 0]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'back',
      bone: 'chest',
      at: Object.freeze([0, 8 * VOXEL_SIZE, -6.5 * VOXEL_SIZE]),
      ...FIT_FRAME,
    }),
  ]),
});

export const GARMENT_BONES = Object.freeze([
  'chest',
  'spine',
  'pelvis',
  'upper_arm_L',
  'upper_arm_R',
  'forearm_L',
  'forearm_R',
  'thigh_L',
  'thigh_R',
  'shin_L',
  'shin_R',
]);

export const GARMENT_META = Object.freeze({
  id: 'vanguard_armor_pants_stout',
  name: '先锋铁甲与重装战裤',
  nameEn: 'Stout Vanguard Plate Armor and War-Pants',
  slot: 'full_body_armor',
  rigSchema: 'voxel_v3_wearable',
  bodyArchetype: BODY_ARCHETYPE,
  clearanceVoxels: Object.freeze([2, 2]),
  clearanceMeters: Number((2 * VOXEL_SIZE).toFixed(4)),
  independentBones: 0,
  requiredBones: GARMENT_BONES,
  coverageMask: Object.freeze([
    'CHEST',
    'SPINE',
    'PELVIS',
    'UPPER_ARM_L',
    'UPPER_ARM_R',
    'FOREARM_L',
    'FOREARM_R',
    'THIGH_L',
    'THIGH_R',
    'SHIN_L',
    'SHIN_R',
  ]),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
});

export const garmentMeta = GARMENT_META;

// Rugged weathered living-skin, cropped hair, steel-grey eye, under-tunic, and forged armor palette
const PAL = Object.freeze({
  skinLight: 0xe3b996,
  skinBase: 0xd6a782,
  skinWarm: 0xc6936e,
  skinShadow: 0xb17d5a,
  skinCheek: 0xcf967c,
  lipTint: 0xb47266,
  eyelidTone: 0xc89675,
  eyelidCrease: 0xa47256,
  sclera: 0xf2efe8,
  irisSteel: 0x4b5f70,
  pupilDark: 0x151418,
  eyeCatch: 0xfbfaf6,
  hairDark: 0x2c221d,
  hairMid: 0x41322a,
  hairHighlight: 0x59453a,
  stubble: 0x4c3b31,
  browDark: 0x2b201b,
  tunicBase: 0x766c60,
  tunicShadow: 0x5c544a,
  underShorts: 0x353942,
  bootDark: 0x362419,
  bootMid: 0x4e3525,
  bootSole: 0x201610,
  steelBase: 0x545d68,
  steelDark: 0x383f48,
  steelBright: 0x7b8592,
  brassTrim: 0xb89046,
  brassRivet: 0xd4ae62,
  leatherStrap: 0x5a3a24,
  leatherDark: 0x3e2718,
  warPantsCloth: 0x3c434e,
  warPantsTrim: 0x62503c,
});

const paintSteel = () => PAL.steelBase;
const paintDarkSteel = () => PAL.steelDark;
const paintBrass = () => PAL.brassTrim;
const paintWarCloth = () => PAL.warPantsCloth;
const paintLeather = () => PAL.leatherStrap;

function hash3(x, y, z) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function shadeSkin(x, y, z) {
  const n = hash3(x, y, z);
  if (n > 0.78) return PAL.skinLight;
  if (n < 0.24) return PAL.skinWarm;
  return PAL.skinBase;
}

function shadeHair(x, y, z) {
  const n = hash3(x, y, z);
  if (y >= 109 && n > 0.50) return PAL.hairHighlight;
  return n > 0.44 ? PAL.hairMid : PAL.hairDark;
}

function shadeStubble(x, y, z) {
  return hash3(x, y, z) > 0.42 ? PAL.stubble : PAL.skinShadow;
}

function shadeTunic(x, y, z) {
  return hash3(x, y, z) > 0.46 ? PAL.tunicBase : PAL.tunicShadow;
}

function shadeBoot(x, y, z) {
  if (y === 0) return PAL.bootSole;
  return hash3(x, y, z) > 0.55 ? PAL.bootMid : PAL.bootDark;
}

function sealBoneConnected(g, ax, ay, az, coreColor, coreMat = 1) {
  const cx = Math.max(0, Math.min(g.dimX - 1, Math.round(ax)));
  const cy = Math.max(0, Math.min(g.dimY - 1, Math.round(ay)));
  const cz = Math.max(0, Math.min(g.dimZ - 1, Math.round(az)));
  if (!g.get(cx, cy, cz)) {
    g.set(cx, cy, cz, coreColor, coreMat);
  }
  const { cells, dimX: X, dimY: Y, dimZ: Z } = g;
  const S = X * Z;
  const startIdx = cy * S + cz * X + cx;
  const start = cells[startIdx] ? startIdx : cells.findIndex((v) => v !== 0);
  if (start < 0) return;

  const vis = new Uint8Array(cells.length);
  const queue = new Uint32Array(cells.length);
  let head = 0;
  let tail = 0;
  vis[start] = 1;
  queue[tail++] = start;

  while (head < tail) {
    const cur = queue[head++];
    const x = cur % X;
    const z = Math.floor(cur / X) % Z;
    const y = Math.floor(cur / S);
    if (x > 0 && cells[cur - 1] && !vis[cur - 1]) {
      vis[cur - 1] = 1;
      queue[tail++] = cur - 1;
    }
    if (x + 1 < X && cells[cur + 1] && !vis[cur + 1]) {
      vis[cur + 1] = 1;
      queue[tail++] = cur + 1;
    }
    if (z > 0 && cells[cur - X] && !vis[cur - X]) {
      vis[cur - X] = 1;
      queue[tail++] = cur - X;
    }
    if (z + 1 < Z && cells[cur + X] && !vis[cur + X]) {
      vis[cur + X] = 1;
      queue[tail++] = cur + X;
    }
    if (y > 0 && cells[cur - S] && !vis[cur - S]) {
      vis[cur - S] = 1;
      queue[tail++] = cur - S;
    }
    if (y + 1 < Y && cells[cur + S] && !vis[cur + S]) {
      vis[cur + S] = 1;
      queue[tail++] = cur + S;
    }
  }
  for (let i = 0; i < cells.length; i += 1) {
    if (cells[i] && !vis[i]) cells[i] = 0;
  }
}

function keepLargestConnected(g) {
  const { cells, dimX: X, dimY: Y, dimZ: Z } = g;
  const S = X * Z;
  const vis = new Uint8Array(cells.length);
  const queue = new Uint32Array(cells.length);
  let bestCount = 0;
  let bestLabel = 0;
  const labels = new Uint16Array(cells.length);
  let label = 0;

  for (let i = 0; i < cells.length; i += 1) {
    if (!cells[i] || vis[i]) continue;
    label += 1;
    let head = 0;
    let tail = 0;
    vis[i] = 1;
    labels[i] = label;
    queue[tail++] = i;
    while (head < tail) {
      const cur = queue[head++];
      const x = cur % X;
      const z = Math.floor(cur / X) % Z;
      const y = Math.floor(cur / S);
      if (x > 0 && cells[cur - 1] && !vis[cur - 1]) {
        vis[cur - 1] = 1;
        labels[cur - 1] = label;
        queue[tail++] = cur - 1;
      }
      if (x + 1 < X && cells[cur + 1] && !vis[cur + 1]) {
        vis[cur + 1] = 1;
        labels[cur + 1] = label;
        queue[tail++] = cur + 1;
      }
      if (z > 0 && cells[cur - X] && !vis[cur - X]) {
        vis[cur - X] = 1;
        labels[cur - X] = label;
        queue[tail++] = cur - X;
      }
      if (z + 1 < Z && cells[cur + X] && !vis[cur + X]) {
        vis[cur + X] = 1;
        labels[cur + X] = label;
        queue[tail++] = cur + X;
      }
      if (y > 0 && cells[cur - S] && !vis[cur - S]) {
        vis[cur - S] = 1;
        labels[cur - S] = label;
        queue[tail++] = cur - S;
      }
      if (y + 1 < Y && cells[cur + S] && !vis[cur + S]) {
        vis[cur + S] = 1;
        labels[cur + S] = label;
        queue[tail++] = cur + S;
      }
    }
    if (tail > bestCount) {
      bestCount = tail;
      bestLabel = label;
    }
  }
  if (bestLabel > 0) {
    for (let i = 0; i < cells.length; i += 1) {
      if (cells[i] && labels[i] !== bestLabel) cells[i] = 0;
    }
  }
}

function makeSculptApi(g, ox, oy, oz) {
  return {
    set(x, y, z, col, mat = 1) {
      const c = typeof col === 'function' ? col(x, y, z) : col;
      if (c != null) g.set(Math.round(x - ox), Math.round(y - oy), Math.round(z - oz), c, mat);
    },
    clear(x, y, z) {
      g.clear(Math.round(x - ox), Math.round(y - oy), Math.round(z - oz));
    },
    box(x0, y0, z0, x1, y1, z1, col, mat = 1) {
      const ax0 = Math.min(x0, x1);
      const ax1 = Math.max(x0, x1);
      const ay0 = Math.min(y0, y1);
      const ay1 = Math.max(y0, y1);
      const az0 = Math.min(z0, z1);
      const az1 = Math.max(z0, z1);
      const fn = typeof col === 'function' ? (lx, ly, lz) => col(lx + ox, ly + oy, lz + oz) : col;
      g.box(ax0 - ox, ay0 - oy, az0 - oz, ax1 - ox, ay1 - oy, az1 - oz, fn, mat);
    },
    lobe(cx, cy, cz, rx, ry, rz, col, mat = 1) {
      const fn = typeof col === 'function' ? (lx, ly, lz) => col(lx + ox, ly + oy, lz + oz) : col;
      g.ellipsoid(cx - ox, cy - oy, cz - oz, rx, ry, rz, fn, mat);
    },
    spine(nodes, col, mat = 1, stepsPerSeg = 22) {
      const fn = typeof col === 'function' ? (lx, ly, lz) => col(lx + ox, ly + oy, lz + oz) : null;
      g.sculptTaperedSpine(
        nodes.map(([x, y, z, rx, ry = rx, rz = rx]) => ({
          x: x - ox,
          y: y - oy,
          z: z - oz,
          rx,
          ry,
          rz,
        })),
        {
          matKey: mat,
          stepsPerSeg,
          color: typeof col === 'number' ? col : PAL.skinBase,
          colorFn: fn,
        }
      );
    },
    line(pts, col, r = 0, mat = 1) {
      const localPts = pts.map(([x, y, z]) => [x - ox, y - oy, z - oz]);
      const fn = typeof col === 'function' ? (lx, ly, lz) => col(lx + ox, ly + oy, lz + oz) : col;
      strand(g, localPts, fn, r, mat);
    },
    // Hollow contoured armor/garment shell: fills voxels strictly between inner and outer radial envelopes
    shellTube(y0, y1, cxFn, czFn, rxInFn, rzInFn, rxOutFn, rzOutFn, colFn, mat = 1) {
      const ay0 = Math.round(Math.min(y0, y1));
      const ay1 = Math.round(Math.max(y0, y1));
      for (let y = ay0; y <= ay1; y += 1) {
        const u = ay1 === ay0 ? 0 : (y - ay0) / (ay1 - ay0);
        const cx = cxFn(u, y);
        const cz = czFn(u, y);
        const rxIn = rxInFn(u, y);
        const rzIn = rzInFn(u, y);
        const rxOut = rxOutFn(u, y);
        const rzOut = rzOutFn(u, y);
        const xMin = Math.floor(cx - rxOut - 1);
        const xMax = Math.ceil(cx + rxOut + 1);
        const zMin = Math.floor(cz - rzOut - 1);
        const zMax = Math.ceil(cz + rzOut + 1);
        for (let x = xMin; x <= xMax; x += 1) {
          for (let z = zMin; z <= zMax; z += 1) {
            const dx = x - cx;
            const dz = z - cz;
            const dOut = (dx * dx) / (rxOut * rxOut) + (dz * dz) / (rzOut * rzOut);
            const dIn = (dx * dx) / (rxIn * rxIn) + (dz * dz) / (rzIn * rzIn);
            if (dOut <= 1.0 && dIn >= 0.92) {
              const c = typeof colFn === 'function' ? colFn(x, y, z, u, dx, dz) : colFn;
              if (c != null) g.set(Math.round(x - ox), Math.round(y - oy), Math.round(z - oz), c, mat);
            }
          }
        }
      }
    },
  };
}

function upsampleVoxelGrid(src, dst) {
  const sx = src.dimX;
  const sy = src.dimY;
  const sz = src.dimZ;
  const dx = dst.dimX;
  const dy = dst.dimY;
  const dz = dst.dimZ;
  const invX = sx / dx;
  const invY = sy / dy;
  const invZ = sz / dz;
  const srcStrideY = src._strideY;
  const dstStrideY = dst._strideY;
  const srcMat = src.materials || src.mats;
  const dstMat = dst.materials || dst.mats;
  for (let y = 0; y < dy; y += 1) {
    const sy0 = Math.min(sy - 1, Math.floor((y + 0.5) * invY));
    for (let z = 0; z < dz; z += 1) {
      const sz0 = Math.min(sz - 1, Math.floor((z + 0.5) * invZ));
      const sBase = sy0 * srcStrideY + sz0 * sx;
      const dBase = y * dstStrideY + z * dx;
      for (let x = 0; x < dx; x += 1) {
        const sx0 = Math.min(sx - 1, Math.floor((x + 0.5) * invX));
        const col = src.cells[sBase + sx0];
        if (!col) continue;
        dst.cells[dBase + x] = col;
        if (srcMat && dstMat) dstMat[dBase + x] = srcMat[sBase + sx0];
      }
    }
  }
}

function createBodyPartBuilder(rigHandle) {
  rigHandle.bone('root', null, [0, 0, 0]);
  return function buildBone(name, parent, pivot, lo, hi, drawFn, coreColor = PAL.skinBase, coreMat = 'skin_living') {
    const dims = [hi[0] - lo[0] + 1, hi[1] - lo[1] + 1, hi[2] - lo[2] + 1];
    const anchor = [pivot[0] - lo[0], pivot[1] - lo[1], pivot[2] - lo[2]];
    const scaledPivot = pivot.map((v) => Math.round(v * VOXEL_RESCALE));
    const scaledDims = dims.map((v) => Math.max(1, Math.round(v * VOXEL_RESCALE)));
    const scaledAnchor = anchor.map((v) => Math.round(v * VOXEL_RESCALE));
    rigHandle.bone(name, parent, scaledPivot, scaledDims, scaledAnchor, (dst) => {
      const g = new dst.constructor(dims[0], dims[1], dims[2], {
        voxelSizeMeters: SOURCE_VOXEL_SIZE,
        materialKeys: dst.materialKeys,
      });
      const api = makeSculptApi(g, lo[0], lo[1], lo[2]);
      drawFn(api);
      sealBoneConnected(g, anchor[0], anchor[1], anchor[2], coreColor, coreMat);
      upsampleVoxelGrid(g, dst);
    });
  };
}

// Same-protocol bone-local mesher matching VoxelV3RigKernel pivot-alignment math
function meshWearableBone(boneName, pivot, lo, hi, drawFn, step, vs) {
  const dims = [hi[0] - lo[0] + 1, hi[1] - lo[1] + 1, hi[2] - lo[2] + 1];
  const anchor = [pivot[0] - lo[0], pivot[1] - lo[1], pivot[2] - lo[2]];
  const srcGrid = grid(dims[0], dims[1], dims[2], SOURCE_VOXEL_SIZE);
  const api = makeSculptApi(srcGrid, lo[0], lo[1], lo[2]);
  drawFn(api);
  keepLargestConnected(srcGrid);

  const scaledDims = dims.map((v) => Math.max(1, Math.round(v * VOXEL_RESCALE)));
  const scaledAnchor = anchor.map((v) => Math.round(v * VOXEL_RESCALE));
  const g = grid(scaledDims[0], scaledDims[1], scaledDims[2], vs);
  upsampleVoxelGrid(srcGrid, g);

  const meshGrid = step === 1 ? g : g.downsample(step);
  const mesh = meshGrid.meshWithBakedAO();
  const minCell = [Infinity, Infinity, Infinity];
  for (let i = 0; i < meshGrid.cells.length; i += 1) {
    if (!meshGrid.cells[i]) continue;
    minCell[0] = Math.min(minCell[0], i % meshGrid.dimX);
    minCell[1] = Math.min(minCell[1], Math.floor(i / meshGrid._strideY));
    minCell[2] = Math.min(minCell[2], Math.floor(i / meshGrid.dimX) % meshGrid.dimZ);
  }
  const axes = ['x', 'y', 'z'];
  for (let i = 0; i < 3; i += 1) {
    const k = axes[i];
    const delta = (minCell[i] * step - scaledAnchor[i]) * vs - mesh.bounds.min[k];
    for (const buf of mesh.buffers) {
      for (let j = i; j < buf.positions.length; j += 3) {
        buf.positions[j] += delta;
      }
    }
  }
  const taggedBuffers = mesh.buffers.map((buf) => ({
    ...buf,
    boneName,
    wearableId: GARMENT_META.id,
    wearableSlot: GARMENT_META.slot,
    isWearable: true,
  }));
  return {
    boneName,
    voxelSizeMeters: meshGrid.voxelSizeMeters,
    clearanceVoxels: 2,
    buffers: taggedBuffers,
    stats: mesh.stats,
  };
}

/**
 * Builds the segmented bone-mounted Vanguard Armor and Heavy War-Pants buffers
 * directly in each host human bone's pivot-local space (zero independent garment bones).
 */
export function buildWearableParts(ctx = {}) {
  const lodLevel = Number(ctx.lodLevel ?? 0);
  const step = lodLevel >= 1 ? 2 : 1;
  const vs = Number(ctx.voxelSizeMeters ?? VOXEL_SIZE);
  const parts = {};

  // 1. CHEST: Heavy forged Vanguard barrel breastplate + broad backplate cuirass (+2 voxel clearance)
  // Neckline stops at y = 89 so NECK and HEAD remain 100% uncovered.
  parts.chest = meshWearableBone(
    'chest',
    [0, 75, 0],
    [-17, 73, -16],
    [17, 94, 18],
    (b) => {
      b.shellTube(
        75,
        89,
        () => 0,
        (u) => 0.45 * Math.sin(u * Math.PI),
        (u) => 10.6 + 1.4 * Math.sin(u * Math.PI * 0.85),
        (u) => 10.6 + 1.7 * Math.sin(u * Math.PI * 0.85),
        (u) => 12.6 + 1.5 * Math.sin(u * Math.PI * 0.85),
        (u) => 12.9 + 1.8 * Math.sin(u * Math.PI * 0.85),
        (x, y, z, u) => {
          if (y === 89 || y === 75) return paintBrass(x, y, z);
          if (Math.abs(x) <= 1 && z > 10 && y >= 78 && y <= 87) return PAL.steelBright;
          if ((y === 81 || y === 85) && (Math.abs(x) === 7 || Math.abs(x) === 4) && z > 9) return PAL.brassRivet;
          if (z < -10 && Math.abs(x) <= 2 && y >= 77 && y <= 88) return paintDarkSteel(x, y, z);
          return u > 0.72 ? paintSteel(x, y, z) : paintDarkSteel(x, y, z);
        }
      );
      // Heavy beveled chest keel, rounded pectoral dome & sculpted backplate spine ridge
      b.lobe(0, 82.0, 12.2, 4.4, 4.8, 2.8, paintSteel);
      b.box(-1, 80, 13, 1, 85, 14, paintBrass);
      b.lobe(0, 82.5, -11.4, 5.2, 5.4, 2.6, paintDarkSteel);
      b.box(-1, 78, -13, 1, 87, -12, paintSteel);
      // Organic sloped trapezius shoulder yoke straps rounding into neck collar
      for (const s of [-1, 1]) {
        b.lobe(s * 8.4, 88.2, 0, 4.2, 2.4, 7.6, paintSteel);
        b.lobe(s * 7.6, 89.6, 0, 2.4, 1.6, 6.2, paintLeather);
        b.set(s * 7, 89, 7, PAL.brassRivet);
      }
    },
    step,
    vs
  );

  // 2. SPINE: Articulated rounded-belly lumbar steel fauld lamellae + boiled-leather kidney belt (+2 clearance)
  parts.spine = meshWearableBone(
    'spine',
    [0, 65, 0],
    [-16, 62, -16],
    [16, 76, 17],
    (b) => {
      b.shellTube(
        64,
        75,
        () => 0,
        (u) => 0.65 * Math.sin(u * Math.PI * 0.9),
        (u) => 9.8 + 0.8 * u,
        (u) => 10.0 + 0.8 * Math.sin(u * Math.PI * 0.85),
        (u) => 12.0 + 0.8 * u,
        (u) => 12.3 + 0.9 * Math.sin(u * Math.PI * 0.85),
        (x, y, z) => {
          if (y === 68 || y === 72) return paintDarkSteel(x, y, z);
          if (y === 65 || y === 66) return paintLeather(x, y, z);
          if (y === 66 && Math.abs(x) % 4 === 0 && z > 8) return PAL.brassRivet;
          return paintSteel(x, y, z);
        }
      );
      // Forward rounded belly armor swell & back kidney guard contour
      b.lobe(0, 69.5, 11.4, 6.0, 4.6, 2.8, paintSteel);
      b.lobe(0, 69.0, -10.8, 5.8, 4.2, 2.2, paintDarkSteel);
    },
    step,
    vs
  );

  // 3. PELVIS: Heavy war-belt, brass front buckle, rounded hip tassets & deeper war-pants seat (+2 clearance)
  parts.pelvis = meshWearableBone(
    'pelvis',
    [0, 57, 0],
    [-16, 50, -16],
    [16, 65, 16],
    (b) => {
      b.shellTube(
        53,
        64,
        () => 0,
        (u) => -0.6 + 0.6 * u,
        (u) => 9.8 + 0.5 * Math.sin(u * Math.PI),
        (u) => 9.5 + 0.7 * Math.sin(u * Math.PI),
        (u) => 11.9 + 0.6 * Math.sin(u * Math.PI),
        (u) => 11.8 + 0.8 * Math.sin(u * Math.PI),
        (x, y, z) => {
          if (y >= 61) return paintLeather(x, y, z);
          if (y === 53) return paintBrass(x, y, z);
          if (Math.abs(x) >= 9 && y <= 60) return paintSteel(x, y, z);
          return paintWarCloth(x, y, z);
        }
      );
      // Heavy forged war-belt buckle sitting flush on rounded front belly/waist
      b.box(-2, 60, 11, 2, 64, 13, paintBrass);
      b.box(-1, 61, 13, 1, 63, 13, PAL.steelDark);
      // Contoured rounded hip tasset plates overhanging upper hips
      for (const s of [-1, 1]) {
        b.lobe(s * 11.8, 56.0, 0, 2.0, 5.2, 6.2, paintSteel);
        b.box(s * 12, 51, -4, s * 13, 52, 4, paintBrass);
      }
    },
    step,
    vs
  );

  // 4-7. ARMS: Rounded Heavy Pauldrons (`upper_arm_L/R`) and Steel Vambraces (`forearm_L/R`)
  // Positioned outward for crisp daylight separation from the torso flanks.
  // Vambrace ends at y = 60 so wrist & HAND_L/R (y = 51..58) remain 100% uncovered!
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const armX = s * 15;
    const elX = s * 16;

    parts[`upper_arm_${side}`] = meshWearableBone(
      `upper_arm_${side}`,
      [armX, 87, 0],
      [s < 0 ? -23 : 8, 71, -9],
      [s < 0 ? -8 : 23, 94, 9],
      (b) => {
        b.shellTube(
          74,
          88,
          (u) => elX + (armX - elX) * u,
          () => 0,
          (u) => 3.2 + 0.6 * u,
          (u) => 3.4 + 0.7 * u,
          (u) => 5.3 + 0.7 * u,
          (u) => 5.6 + 0.8 * u,
          (x, y, z) => {
            if (y >= 86 || y === 74) return paintBrass(x, y, z);
            if (y === 80 || y === 83) return paintDarkSteel(x, y, z);
            if (y === 81 && Math.abs(x - armX) >= 3) return PAL.brassRivet;
            return paintSteel(x, y, z);
          }
        );
        // Smooth domed rounded shoulder pauldron cap curving organically over the deltoid
        b.lobe(armX + s * 0.4, 87.2, 0, 5.2, 4.0, 5.8, paintSteel);
        b.lobe(armX + s * 0.8, 88.8, 0, 3.8, 2.0, 5.0, paintDarkSteel);
        b.lobe(armX + s * 0.2, 89.4, 0, 2.0, 1.4, 4.8, paintBrass);
      },
      step,
      vs
    );

    parts[`forearm_${side}`] = meshWearableBone(
      `forearm_${side}`,
      [elX, 72, 0],
      [s < 0 ? -23 : 9, 59, -8],
      [s < 0 ? -9 : 23, 74, 8],
      (b) => {
        b.shellTube(
          60,
          72,
          () => elX,
          (u) => 0.8 * (1 - u),
          (u) => 2.7 + 0.5 * u,
          (u) => 3.0 + 0.6 * u,
          (u) => 4.7 + 0.6 * u,
          (u) => 5.1 + 0.7 * u,
          (x, y, z) => {
            if (y === 60 || y === 72) return paintBrass(x, y, z);
            if (y === 64 || y === 68) return paintLeather(x, y, z);
            if (y === 66 && Math.abs(x - elX) >= 3) return PAL.brassRivet;
            return paintSteel(x, y, z);
          }
        );
      },
      step,
      vs
    );
  }

  // 8-11. LEGS: Deeper Heavy War-Pants Cuisses (`thigh_L/R`) and Calf-Curved Steel Greaves (`shin_L/R`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const hipX = s * 6.5;

    parts[`thigh_${side}`] = meshWearableBone(
      `thigh_${side}`,
      [hipX, 56, 0],
      [s < 0 ? -15 : -1, 29, -11],
      [s < 0 ? 1 : 15, 58, 12],
      (b) => {
        b.shellTube(
          31,
          55,
          () => hipX,
          (u) => 0.4 * Math.sin(u * Math.PI),
          (u) => 3.7 + 1.0 * u,
          (u) => 4.7 + 1.2 * u,
          (u) => 5.9 + 1.1 * u,
          (u) => 7.0 + 1.3 * u,
          (x, y, z) => {
            if (y <= 34) return paintSteel(x, y, z);
            if (z >= 4 && y >= 35 && y <= 50) return paintSteel(x, y, z);
            if ((y === 41 || y === 48) && Math.abs(x - hipX) >= 4) return paintLeather(x, y, z);
            if (y === 34 && z >= 5) return paintBrass(x, y, z);
            return paintWarCloth(x, y, z);
          }
        );
        // Sculpted bronze-trimmed knee-cop (poleyn) guarding knee joint
        b.lobe(hipX, 31.5, 6.2, 3.6, 2.7, 2.6, paintSteel);
        b.box(hipX - 2, 31, 8, hipX + 2, 32, 8, paintBrass);
      },
      step,
      vs
    );

    parts[`shin_${side}`] = meshWearableBone(
      `shin_${side}`,
      [hipX, 30, 0],
      [s < 0 ? -14 : -1, 6, -10],
      [s < 0 ? 1 : 14, 31, 10],
      (b) => {
        b.shellTube(
          8,
          29,
          () => hipX,
          (u) => -1.1 * Math.sin(u * Math.PI),
          (u) => 2.9 + 1.0 * Math.sin(u * Math.PI * 0.78),
          (u) => 3.5 + 1.3 * Math.sin(u * Math.PI * 0.78),
          (u) => 5.0 + 1.0 * Math.sin(u * Math.PI * 0.78),
          (u) => 5.8 + 1.4 * Math.sin(u * Math.PI * 0.78),
          (x, y, z) => {
            if (y === 8 || y === 29) return paintBrass(x, y, z);
            if (y === 14 || y === 22) return paintLeather(x, y, z);
            if (Math.abs(x - hipX) <= 1 && z > 4) return PAL.steelBright;
            return z >= -1 ? paintSteel(x, y, z) : paintDarkSteel(x, y, z);
          }
        );
      },
      step,
      vs
    );
  }

  return parts;
}

function solveStoutHeroPose(node, t, clip) {
  const r = node.rotation;
  const k = node.name;
  const isWalk = clip === 'walk';
  const isRun = clip === 'run';
  const isAttack = clip === 'attack';
  const isSleep = clip === 'sleep';
  const freq = isRun ? 6.8 : 3.9;
  const breath = Math.sin(t * 2.0);

  // Periodic natural blink (~every 4.1s, 0.16s pulse) and full lid closure during sleep
  const blinkPhase = t % 4.1;
  const blink = blinkPhase < 0.16 ? Math.sin((blinkPhase / 0.16) * Math.PI) : 0;

  if (k === 'eyelid_L' || k === 'eyelid_R') {
    r.x = isSleep ? 0.58 : blink * 0.54;
    return;
  }
  if (k === 'brow_L' || k === 'brow_R') {
    const s = k === 'brow_L' ? -1 : 1;
    if (isAttack) {
      r.z = -s * 0.22;
      r.x = 0.08;
    } else if (isSleep) {
      r.z = 0;
      r.x = -0.04;
    } else {
      r.z = s * 0.025 * Math.sin(t * 0.8);
      r.x = 0.02;
    }
    return;
  }
  if (k === 'jaw') {
    r.x = isSleep ? 0.07 + 0.025 * breath : isAttack ? 0.18 * Math.max(0, Math.sin(t * 5.8)) : 0.012 * Math.max(0, breath);
    return;
  }
  if (k === 'spine') {
    r.x = isRun ? 0.14 : isWalk ? 0.05 : isSleep ? 0.04 : 0.018 * breath;
    r.y = isWalk || isRun ? 0.07 * Math.sin(t * freq) : isAttack ? -0.24 * Math.sin(t * 5.8) : 0;
    return;
  }
  if (k === 'chest') {
    r.x = isRun ? 0.11 : isSleep ? 0.03 * breath : 0.024 * breath;
    r.y = isWalk || isRun ? 0.09 * Math.sin(t * freq) : isAttack ? -0.30 * Math.sin(t * 5.8) : 0;
    return;
  }
  if (k === 'neck' || k === 'head') {
    r.x = isSleep ? 0.15 : isRun ? -0.07 : 0.02 * Math.sin(t * 1.2);
    r.y = isSleep ? 0.06 : 0.04 * Math.sin(t * 0.65);
    return;
  }

  if (k === 'thigh_L' || k === 'thigh_R') {
    const phase = k === 'thigh_L' ? 0 : Math.PI;
    if (isWalk || isRun) {
      const amp = isRun ? 0.62 : 0.34;
      r.x = amp * Math.sin(t * freq + phase);
    } else if (isAttack) {
      r.x = k === 'thigh_L' ? -0.22 : 0.16;
    } else {
      r.x = 0;
    }
    return;
  }
  if (k === 'shin_L' || k === 'shin_R') {
    const phase = k === 'shin_L' ? 0 : Math.PI;
    if (isWalk || isRun) {
      const lift = Math.max(0, -Math.sin(t * freq + phase + 0.45));
      r.x = (isRun ? 0.96 : 0.48) * lift;
    } else if (isAttack) {
      r.x = 0.20;
    } else {
      r.x = 0.03;
    }
    return;
  }
  if (k === 'foot_L' || k === 'foot_R') {
    const phase = k === 'foot_L' ? 0 : Math.PI;
    r.x = isWalk || isRun ? -0.14 * Math.sin(t * freq + phase) : 0;
    return;
  }

  if (k === 'shoulder_L' || k === 'shoulder_R') {
    const s = k === 'shoulder_L' ? -1 : 1;
    r.z = s * (0.05 + 0.016 * breath);
    if (isAttack && s > 0) r.x = -0.26 * Math.sin(t * 5.8);
    return;
  }
  if (k === 'upper_arm_L' || k === 'upper_arm_R') {
    const s = k === 'upper_arm_L' ? -1 : 1;
    const phase = s < 0 ? Math.PI : 0;
    if (isWalk || isRun) {
      const amp = isRun ? 0.58 : 0.30;
      r.x = amp * Math.sin(t * freq + phase);
      r.z = s * 0.16;
    } else if (isAttack) {
      const sw = Math.sin(t * 5.8);
      r.x = s > 0 ? -1.02 - 0.58 * sw : -0.42 + 0.16 * sw;
      r.z = s * 0.26;
    } else if (isSleep) {
      r.x = -0.06;
      r.z = s * 0.18;
    } else {
      r.x = 0.025 * Math.sin(t * 1.6 + s);
      r.z = s * (0.14 + 0.015 * breath);
    }
    return;
  }
  if (k === 'forearm_L' || k === 'forearm_R') {
    const s = k === 'forearm_L' ? -1 : 1;
    if (isRun) {
      r.x = -1.02;
    } else if (isWalk) {
      r.x = -0.28 - 0.12 * Math.max(0, Math.sin(t * freq + (s < 0 ? Math.PI : 0)));
    } else if (isAttack) {
      r.x = s > 0 ? -0.62 : -0.78;
    } else {
      r.x = -0.18;
    }
    return;
  }
  if (k === 'hand_L' || k === 'hand_R') {
    r.x = isAttack ? -0.22 : 0.04 * breath;
  }
}

export function buildVisual(ctx = {}) {
  const rigHandle = rig(ASSET_ID, VOXEL_SIZE, 'biped', ctx, {
    lodStep: 2,
    limits: JOINT_LIMITS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    solve: solveStoutHeroPose,
  });

  const part = createBodyPartBuilder(rigHandle);

  // 1. PELVIS ([0, 57, 0]) - Broad stout iliac basin, fuller seat/glutes & fitted dark under-shorts
  part('pelvis', 'root', [0, 57, 0], [-13, 50, -13], [13, 66, 13], (b) => {
    b.spine(
      [
        [0, 53, -0.8, 8.6, 3.8, 8.2],
        [0, 57, -1.0, 9.8, 4.4, 9.4],
        [0, 63, -0.2, 9.5, 4.0, 9.2],
      ],
      PAL.underShorts
    );
    for (const s of [-1, 1]) {
      b.lobe(s * 6.5, 55, 0, 4.5, 4.3, 5.8, PAL.underShorts);
      b.lobe(s * 5.0, 55.5, -4.0, 4.6, 4.4, 5.0, PAL.underShorts);
    }
  }, PAL.underShorts, 1);

  // 2. SPINE ([0, 65, 0]) - Deep stout lumbar core & rounded belly in rugged under-tunic
  part('spine', 'pelvis', [0, 65, 0], [-13, 62, -13], [13, 77, 15], (b) => {
    b.spine(
      [
        [0, 64, -0.1, 9.4, 3.8, 9.2],
        [0, 69, 0.8, 10.2, 4.4, 10.6],
        [0, 75, 0.3, 10.4, 4.2, 10.4],
      ],
      shadeTunic
    );
    b.lobe(0, 69.5, 3.2, 8.4, 5.0, 7.6, shadeTunic);
  }, PAL.tunicBase, 1);

  // 3. CHEST ([0, 75, 0]) - Broad barrel ribcage, heavy pectorals, broad upper back & trapezius slope
  part('chest', 'spine', [0, 75, 0], [-15, 73, -15], [15, 93, 16], (b) => {
    b.spine(
      [
        [0, 75, 0.2, 10.3, 4.0, 10.3],
        [0, 81, 0.6, 11.4, 4.8, 11.4],
        [0, 86.5, 0.0, 11.2, 3.6, 10.0],
        [0, 89.5, -0.1, 7.6, 2.2, 7.2],
      ],
      shadeTunic
    );
    // Broad sculpted pectoral shelf & rounded upper back/scapula fullness
    b.lobe(0, 82.2, 5.6, 8.8, 4.0, 5.4, shadeTunic);
    b.lobe(0, 82.5, -5.0, 8.8, 4.6, 5.2, shadeTunic);
    // Inner neck-base skin collar strictly inside armor gorget
    b.lobe(0, 89.4, 0.2, 5.0, 2.0, 4.8, shadeSkin, 'skin_living');
    // Organic trapezius slope blending neck base into rounded shoulders
    for (const s of [-1, 1]) {
      b.spine(
        [
          [s * 3.8, 91.0, -0.2, 2.8, 2.0, 3.2],
          [s * 7.8, 88.8, -0.2, 3.6, 2.4, 4.0],
          [s * 11.0, 87.2, 0.0, 3.4, 2.3, 3.8],
        ],
        shadeTunic
      );
    }
  }, PAL.tunicBase, 1);

  // 4. NECK ([0, 90, 0]) - Thick proportional cylindrical living-skin neck matching stout shoulders (100% uncovered)
  part('neck', 'chest', [0, 90, 0], [-7, 88, -7], [7, 100, 7], (b) => {
    b.spine(
      [
        [0, 89.2, -0.2, 5.4, 2.6, 5.1],
        [0, 92.0, 0.0, 4.9, 2.5, 4.7],
        [0, 94.6, 0.15, 4.6, 2.3, 4.4],
        [0, 97.2, 0.2, 4.4, 2.0, 4.2],
        [0, 98.4, 0.15, 4.2, 1.5, 4.0],
      ],
      shadeSkin,
      'skin_living'
    );
  }, PAL.skinBase, 'skin_living');

  // 5. HEAD ([0, 96, 0]) - Sculpted Stout hero head (crown at y = 111 -> ~2.01 m, 100% uncovered)
  part('head', 'neck', [0, 96, 0], [-9, 95, -9], [9, 112, 9], (b) => {
    // Full rounded cranial vault + strong broad facial structure (living skin)
    b.lobe(0, 103.6, -0.5, 6.0, 6.3, 6.4, shadeSkin, 'skin_living');
    b.lobe(0, 100.3, 1.5, 5.3, 3.9, 5.1, shadeSkin, 'skin_living');
    // Broad sculpted cheekbones, solid warm beard-backed cheeks & outer ears
    for (const s of [-1, 1]) {
      b.lobe(s * 3.9, 101.2, 3.2, 1.8, 1.5, 1.9, PAL.skinCheek, 'skin_living');
      b.lobe(s * 3.6, 98.6, 2.9, 1.9, 1.8, 2.2, shadeStubble, 'skin_living');
      b.lobe(s * 6.0, 102.6, -0.3, 1.0, 1.9, 1.3, shadeSkin, 'skin_living');
    }
    // Solid continuous lower face fill so mouth/beard never shows a dark open cavity
    b.box(-3, 97, 3, 3, 100, 5, shadeSkin, 'skin_living');
    // Straight prominent nose bridge & nostrils
    b.line([[0, 103.8, 5.4], [0, 101.4, 6.8], [0, 100.6, 6.2]], shadeSkin, 0.95, 'skin_living');
    // Trim cohesive mustache & calm neutral closed mouth with warm skin under-lip (no open-cavity contrast)
    b.box(-2, 99, 5, 2, 99, 5, PAL.hairMid, 'skin_living');
    b.set(0, 99, 6, PAL.skinWarm, 'skin_living');
    b.box(-1, 98, 5, 1, 98, 5, PAL.lipTint, 'skin_living');
    b.box(-2, 97, 5, 2, 97, 5, shadeSkin, 'skin_living');
    b.set(0, 97, 5, PAL.skinWarm, 'skin_living');
    for (const s of [-1, 1]) {
      b.set(s * 3, 98, 5, shadeStubble, 'skin_living');
      b.set(s * 3, 97, 5, shadeStubble, 'skin_living');
    }

    // Deep-set 3D eye sockets cleanly cleared out in front so live eyelid shutters visibly close
    for (const s of [-1, 1]) {
      b.clear(s * 2, 102, 6);
      b.clear(s * 3, 102, 6);
      b.clear(s * 2, 103, 6);
      b.clear(s * 3, 103, 6);
      b.clear(s * 2, 102, 7);
      b.clear(s * 3, 102, 7);
      b.clear(s * 2, 103, 7);
      b.clear(s * 3, 103, 7);
      b.clear(s * 2, 104, 5);
      b.clear(s * 3, 104, 5);
      b.clear(s * 2, 104, 6);
      b.clear(s * 3, 104, 6);
      b.clear(s * 2, 104, 7);
      b.clear(s * 3, 104, 7);

      // Solid dark orbital backing behind eyeball & clean upper lid socket recess
      b.box(s * 2, 102, 3, s * 3, 103, 3, 0x261d1a, 'skin_living');
      b.box(s * 2, 104, 4, s * 3, 104, 4, PAL.skinShadow, 'skin_living');

      // Lower eyelid / orbital crease (`eyelid_skin`)
      b.set(s * 2, 101, 5, PAL.eyelidTone, 'eyelid_skin');
      b.set(s * 3, 101, 5, PAL.eyelidTone, 'eyelid_skin');
      b.set(s * 4, 102, 5, PAL.eyelidCrease, 'eyelid_skin');

      // Living glossy eyeball (`eye_cornea`, recessed at z = 4..5)
      b.box(s * 2, 102, 4, s * 3, 103, 4, PAL.irisSteel, 'eye_cornea');
      b.set(s * 3, 102, 5, PAL.sclera, 'eye_cornea');
      b.set(s * 2, 102, 5, PAL.irisSteel, 'eye_cornea');
      b.set(s * 2, 103, 5, PAL.pupilDark, 'eye_cornea');
      b.set(s * 3, 103, 5, PAL.eyeCatch, 'eye_cornea');
    }

    // Fuller rugged cropped warrior hairstyle reaching y = 111
    b.lobe(0, 107.6, -0.9, 6.3, 4.1, 6.5, shadeHair);
    b.lobe(0, 103.6, -3.9, 5.8, 4.8, 3.3, shadeHair);
    b.line([[-4.4, 106.8, 4.4], [-1.5, 107.5, 5.1], [1.5, 107.5, 5.1], [4.4, 106.8, 4.4]], shadeHair, 1.15);
    for (const s of [-1, 1]) {
      b.box(s * 5, 101, -2, s * 5, 106, 2, shadeHair);
    }
  }, PAL.skinBase, 'skin_living');

  // 6-10. ARTICULATED FACIAL BONES: eyelid_L/R, brow_L/R, jaw (children of head)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    part(
      `eyelid_${side}`,
      'head',
      [s * 2.5, 104.0, 5.0],
      [s < 0 ? -4 : 2, 102, 5],
      [s < 0 ? -2 : 4, 105, 7],
      (b) => {
        b.box(s * 2, 104, 5, s * 3, 104, 6, PAL.eyelidTone, 'eyelid_skin');
        b.set(s * 2, 104, 6, PAL.eyelidCrease, 'eyelid_skin');
        b.set(s * 3, 104, 6, PAL.eyelidCrease, 'eyelid_skin');
      },
      PAL.eyelidTone,
      'eyelid_skin'
    );

    part(
      `brow_${side}`,
      'head',
      [s * 2.5, 105.0, 5.8],
      [s < 0 ? -4 : 1, 105, 5],
      [s < 0 ? -1 : 4, 108, 8],
      (b) => {
        b.box(s * 1, 105, 5, s * 4, 106, 6, PAL.browDark);
      },
      PAL.browDark,
      1
    );
  }

  part('jaw', 'head', [0, 98, 1], [-5, 95, 0], [5, 100, 7], (b) => {
    // Solid warm-skin chin framed cleanly by trimmed jawline beard (zero dark cavity below mouth)
    b.lobe(0, 97.6, 2.7, 4.1, 2.0, 3.3, shadeSkin, 'skin_living');
    b.box(-2, 96, 4, 2, 97, 5, shadeSkin, 'skin_living');
    b.box(-1, 98, 5, 1, 98, 5, PAL.lipTint, 'skin_living');
    for (const s of [-1, 1]) {
      b.box(s * 3, 96, 2, s * 3, 98, 5, shadeStubble, 'skin_living');
      b.set(s * 2, 96, 5, shadeStubble, 'skin_living');
    }
    b.box(-2, 95, 4, 2, 95, 5, shadeStubble, 'skin_living');
  }, PAL.skinBase, 'skin_living');

  // 11-18. PAIRED ARMS: shoulder_L/R -> upper_arm_L/R -> forearm_L/R -> hand_L/R
  // Positioned outward for clear daylight separation from the stout torso flanks.
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const shX = s * 12;
    const armX = s * 15;
    const elX = s * 16;

    part(
      `shoulder_${side}`,
      'chest',
      [shX, 88, 0],
      [s < 0 ? -19 : 8, 83, -6],
      [s < 0 ? -8 : 19, 92, 6],
      (b) => {
        b.spine(
          [
            [shX, 87.2, 0, 3.5, 2.3, 3.8],
            [armX, 86.4, 0, 3.4, 2.4, 3.7],
          ],
          shadeSkin,
          'skin_living'
        );
        b.lobe(shX + s * 0.8, 87.6, 0, 3.8, 2.2, 4.0, shadeTunic);
      },
      PAL.skinBase,
      'skin_living'
    );

    part(
      `upper_arm_${side}`,
      `shoulder_${side}`,
      [armX, 87, 0],
      [s < 0 ? -20 : 11, 70, -6],
      [s < 0 ? -11 : 20, 90, 6],
      (b) => {
        b.spine(
          [
            [armX, 87, 0, 3.6, 3.6, 3.9],
            [armX + s * 0.5, 80, 0, 3.4, 3.4, 3.7],
            [elX, 72, 0, 3.0, 3.0, 3.2],
          ],
          shadeSkin,
          'skin_living'
        );
      },
      PAL.skinBase,
      'skin_living'
    );

    part(
      `forearm_${side}`,
      `upper_arm_${side}`,
      [elX, 72, 0],
      [s < 0 ? -20 : 12, 56, -5],
      [s < 0 ? -12 : 20, 74, 5],
      (b) => {
        b.spine(
          [
            [elX, 72, 0, 3.0, 3.0, 3.2],
            [elX, 65, 0.5, 2.8, 2.8, 3.0],
            [elX, 58, 1.0, 2.4, 2.4, 2.5],
          ],
          shadeSkin,
          'skin_living'
        );
      },
      PAL.skinBase,
      'skin_living'
    );

    // Uncovered living-skin broad warrior hands (100% preserved)
    part(
      `hand_${side}`,
      `forearm_${side}`,
      [elX, 58, 1],
      [s < 0 ? -20 : 12, 51, -3],
      [s < 0 ? -12 : 20, 60, 6],
      (b) => {
        b.lobe(elX, 56.0, 1.3, 2.1, 2.3, 2.3, shadeSkin, 'skin_living');
        b.box(elX - s * 2, 54, 2, elX - s, 55, 3, shadeSkin, 'skin_living');
        for (const fz of [0, 1, 2, 3]) {
          b.set(elX, 53, fz, shadeSkin, 'skin_living');
          b.set(elX, 52, fz, PAL.skinWarm, 'skin_living');
        }
      },
      PAL.skinBase,
      'skin_living'
    );
  }

  // 19-24. PAIRED LEGS: thigh_L/R -> shin_L/R -> foot_L/R (grounded flush at exact y = 0)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const hipX = s * 6.5;

    part(
      `thigh_${side}`,
      'pelvis',
      [hipX, 56, 0],
      [s < 0 ? -13 : 0, 28, -9],
      [s < 0 ? 0 : 13, 59, 9],
      (b) => {
        b.spine(
          [
            [hipX, 56, 0, 4.7, 4.7, 5.6],
            [hipX, 43, 0.3, 4.3, 4.3, 5.1],
            [hipX, 30, 0, 3.6, 3.6, 4.2],
          ],
          (x, y, z) => (y >= 49 ? PAL.underShorts : shadeSkin(x, y, z)),
          'skin_living'
        );
      },
      PAL.skinBase,
      'skin_living'
    );

    part(
      `shin_${side}`,
      `thigh_${side}`,
      [hipX, 30, 0],
      [s < 0 ? -13 : 0, 4, -9],
      [s < 0 ? 0 : 13, 32, 9],
      (b) => {
        b.spine(
          [
            [hipX, 30, 0, 3.6, 3.6, 4.2],
            [hipX, 22, -1.1, 3.8, 3.8, 4.6],
            [hipX, 13, -0.5, 3.0, 3.0, 3.5],
            [hipX, 5, 0, 2.7, 2.7, 3.2],
          ],
          (x, y, z) => (y <= 10 ? shadeBoot(x, y, z) : shadeSkin(x, y, z)),
          'skin_living'
        );
      },
      PAL.skinBase,
      'skin_living'
    );

    part(
      `foot_${side}`,
      `shin_${side}`,
      [hipX, 5, 0],
      [s < 0 ? -13 : 0, 0, -6],
      [s < 0 ? 0 : 13, 7, 10],
      (b) => {
        b.lobe(hipX, 4.4, -0.3, 2.9, 2.4, 3.5, shadeBoot);
        // Sturdy grounded heavy boot sole resting flush at y = 0 with solid heel and toe
        b.box(hipX - 3, 0, -5, hipX + 3, 1, 7, shadeBoot);
        b.box(hipX - 2, 0, 8, hipX + 2, 1, 9, shadeBoot);
        b.box(hipX - 2, 2, -4, hipX + 2, 4, 6, PAL.bootMid);
        b.box(hipX - 2, 2, 6, hipX + 2, 3, 8, PAL.steelDark);
      },
      PAL.bootDark,
      1
    );
  }

  const handle = rigHandle.complete();
  const wearableParts = buildWearableParts(ctx);
  const equipArmor = ctx.equipArmor !== false;

  const mergeSameMaterial = (bufs) => {
    const groups = new Map();
    for (const b of bufs) {
      if (!b || !b.positions || b.positions.length === 0) continue;
      const k = b.materialKey || b.matKey || 'skin_living';
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(b);
    }
    const merged = [];
    for (const [k, list] of groups) {
      if (list.length === 1) { merged.push(list[0]); continue; }
      let totalPos = 0, totalIdx = 0;
      for (const b of list) {
        totalPos += b.positions.length;
        totalIdx += b.indices ? b.indices.length : 0;
      }
      const positions = new Float32Array(totalPos);
      const normals = new Float32Array(totalPos);
      const colors = new Float32Array(totalPos);
      const indices = totalIdx > 0 ? new Uint32Array(totalIdx) : undefined;
      let pOff = 0, iOff = 0, vBase = 0;
      for (const b of list) {
        positions.set(b.positions, pOff);
        if (b.normals) normals.set(b.normals, pOff);
        if (b.colors) colors.set(b.colors, pOff);
        if (indices && b.indices) {
          for (let j = 0; j < b.indices.length; j += 1) indices[iOff + j] = b.indices[j] + vBase;
          iOff += b.indices.length;
        }
        vBase += Math.floor(b.positions.length / 3);
        pOff += b.positions.length;
      }
      merged.push({ ...list[0], materialKey: k, positions, normals, colors, ...(indices ? { indices } : {}) });
    }
    return merged;
  };

  if (equipArmor) {
    for (const boneName of GARMENT_BONES) {
      const joint = handle.joints?.[boneName];
      const partData = wearableParts[boneName];
      if (!joint || !partData) continue;
      const prevCount = (joint.buffers ?? []).length;
      const combined = mergeSameMaterial([...(joint.buffers ?? []), ...partData.buffers]);
      joint.buffers = combined;
      if (handle.stats && partData.stats) {
        for (const key of ['vertexCount', 'triangleCount', 'solidVoxels']) {
          handle.stats[key] = (handle.stats[key] ?? 0) + (partData.stats[key] ?? 0);
        }
        handle.stats.drawCalls = (handle.stats.drawCalls ?? 0) + (combined.length - prevCount);
      }
    }
  }

  const applyFacialAndActionOverlay = (joints, t, clip = 'idle') => {
    if (!joints) return;
    const list = Array.isArray(joints) ? joints : Object.values(joints);
    for (const j of list) {
      if (!j?.rotation) continue;
      solveStoutHeroPose(j, t, clip);
      commitJoint(j);
    }
  };
  const baseAnimate = handle.animate.bind(handle);
  const baseBindMotion = handle.bindMotion.bind(handle);
  handle.animate = function animateStoutHero(t = 0, clip = 'idle', params) {
    const out = baseAnimate(t, clip, params);
    if (out !== false) applyFacialAndActionOverlay(handle.joints, t, clip);
    return out;
  };
  handle.bindMotion = function bindStoutHeroMotion(group, dna, instanceId) {
    const driver = baseBindMotion(group, dna, instanceId);
    const baseUpdate = driver.update.bind(driver);
    driver.update = function updateStoutHero(t, clip = 'idle', params) {
      const out = baseUpdate(t, clip, params);
      if (out !== false) applyFacialAndActionOverlay(driver.handle?.joints, t, clip);
      return out;
    };
    return driver;
  };

  handle.wearableParts = wearableParts;
  handle.garmentMeta = GARMENT_META;
  return handle;
}

export function build(ctx = {}) {
  return buildVisual(ctx);
}

export function createInstance(ctx = {}) {
  return new ArticulatedCreatureSculptBase({
    id: ASSET_ID,
    name: '敦实壮硕人形与重装铁甲样板',
    nameEn: 'Stout 1.14 Hero Avatar and Vanguard Armor Exemplar',
    lore: '高大壮硕体型（Stout，heightScale=1.14，girthScale=1.16，身高约 2.01 m）的高精度 0.018 m 人形英雄样板，具备 24 根标准人形与面部骨骼、活眼活肤语义材质分离及同协议零独立骨骼分骨挂载重甲与战裤。',
    icon: `icon_${ASSET_ID}`,
    tags: ['fauna', 'humanoid', 'hero_avatar', 'exemplar', 'stout', 'wearable_armor'],
    rigCategory: 'biped',
    voxelSize: VOXEL_SIZE,
    buildRigFn(materials, voxelSize = VOXEL_SIZE) {
      return buildVisual({
        lodLevel: 0,
        voxelSizeMeters: voxelSize,
        materials,
        ...ctx,
      });
    },
    animateRigFn(handle, animState = 'idle', elapsed = 0) {
      if (handle && typeof handle.animate === 'function') {
        handle.animate(elapsed, animState);
      }
    },
  });
}

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '敦实壮硕人形与重装铁甲样板',
  nameEn: 'Stout 1.14 Hero Avatar and Vanguard Armor Exemplar',
  lore: '高大壮硕体型（Stout，heightScale=1.14，girthScale=1.16，身高约 2.01 m）的高精度 0.018 m 人形英雄样板，具备 24 根标准人形与面部骨骼、活眼活肤语义材质分离及同协议零独立骨骼分骨挂载重甲与战裤。',
  category: 'fauna',
  subCategory: 'hero_avatar_exemplar',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  rigCategory: 'biped',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  voxelSizeMeters: VOXEL_SIZE,
  bodyArchetype: BODY_ARCHETYPE,
  heightScale: HEIGHT_SCALE,
  girthScale: GIRTH_SCALE,
  tags: Object.freeze(['fauna', 'humanoid', 'hero_avatar', 'exemplar', 'stout', 'wearable_armor']),
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile,
  eyeSockets,
  intelligenceTier,
  emergentActions,
  garmentMeta: GARMENT_META,
  wearableParts: buildWearableParts,
  creatureMeta: Object.freeze({
    rigCategory: 'biped',
    voxelSizeMeters: VOXEL_SIZE,
    bodyArchetype: BODY_ARCHETYPE,
    heightScale: HEIGHT_SCALE,
    girthScale: GIRTH_SCALE,
    plainNamingVerified: true,
    eyeProfile,
    eyeSockets,
    intelligenceTier,
    emergentActions,
    garmentMeta: GARMENT_META,
  }),
  createInstance,
  buildVisual(ctx = {}) {
    const handle = buildVisual(ctx);
    if (ctx.scope?.onDispose) {
      const dispose = handle.dispose.bind(handle);
      const cancel = ctx.scope.onDispose(dispose);
      handle.dispose = () => {
        cancel?.();
        dispose();
      };
    }
    return handle;
  },
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
