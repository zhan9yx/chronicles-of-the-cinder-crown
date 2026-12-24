/**
 * @file src/content/packs/fauna/hero_avatar_exemplars/hero_body_petite_088.js
 * Session 5 Turn 24 (S5-W6): Petite (0.88) Humanoid Hero Body Exemplar (`hero_body_petite_088`).
 *
 * Refined continuous anatomical voxel sculpt at 0.018 m precision (total height ~1.55 m,
 * heightScale = 0.88, girthScale = 0.90) with 24 articulated humanoid + facial bones,
 * semantic material separation (`skin_living`, `eye_cornea`, `eyelid_skin`),
 * standard `limits`, calibrated `motionFit` (`preset: 'humanoid'`), and live
 * `idle` / `walk` / `run` / `attack` / `sleep` (with natural blink and closed-lid sleep).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER, strand } from '../../../../core/VoxelV3SurfaceCraft.js';
import { commitJoint, jointLimits } from '../../../../core/creature_motion/JointConstraints.js';

export const ASSET_ID = 'hero_body_petite_088';
export const PACK_ID = 'pack_fauna_hero_avatar_exemplars';
const SOURCE_VOXEL_SIZE = 0.018;
export const VOXEL_SIZE = 0.01;
const VOXEL_RESCALE = SOURCE_VOXEL_SIZE / VOXEL_SIZE;
export const BODY_ARCHETYPE = 'Petite';
export const HEIGHT_SCALE = 0.88;
export const GIRTH_SCALE = 0.90;

export const eyeProfile = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.06,
  moodTint: Object.freeze([0.32, 0.24, 0.18]),
});

export const eyeSockets = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.072, 0.09, 0.054]),
      max: Object.freeze([-0.018, 0.144, 0.09]),
    }),
    center: Object.freeze([-0.036, 0.126, 0.072]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.01,
    pupilShape: 'Round',
    irisHex: '#5c422e',
    eyelidHex: '#d6a688',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.036, 0.09, 0.054]),
      max: Object.freeze([0.09, 0.144, 0.09]),
    }),
    center: Object.freeze([0.054, 0.126, 0.072]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.01,
    pupilShape: 'Round',
    irisHex: '#5c422e',
    eyelidHex: '#d6a688',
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
  strideHz: 1.75,
  sway: 0.028,
  lateral: 0.014,
  counter: 0.055,
  breathHz: 0.36,
  breath: 0.005,
  curiosity: 0.22,
  windup: 0.28,
  strike: 0.14,
  recovery: 0.32,
});

export const JOINT_LIMITS = Object.freeze({
  spine: jointLimits('spine', false, { rx: [-0.32, 0.42], ry: [-0.36, 0.36], rz: [-0.24, 0.24], bend: 0.40 }),
  chest: jointLimits('chest', false, { rx: [-0.28, 0.36], ry: [-0.42, 0.42], rz: [-0.22, 0.22], bend: 0.38 }),
  neck: jointLimits('neck', false, { rx: [-0.40, 0.48], ry: [-0.55, 0.55], rz: [-0.28, 0.28], bend: 0.48 }),
  head: jointLimits('head', false, { rx: [-0.42, 0.45], ry: [-0.62, 0.62], rz: [-0.32, 0.32], bend: 0.52 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.46], ry: [0, 0], rz: [0, 0] }),
  eyelid_L: jointLimits('eyelid_L', false, { rx: [-0.12, 0.62], ry: [0, 0], rz: [0, 0] }),
  eyelid_R: jointLimits('eyelid_R', false, { rx: [-0.12, 0.62], ry: [0, 0], rz: [0, 0] }),
  brow_L: jointLimits('brow_L', false, { rx: [-0.22, 0.22], ry: [0, 0], rz: [-0.28, 0.28] }),
  brow_R: jointLimits('brow_R', false, { rx: [-0.22, 0.22], ry: [0, 0], rz: [-0.28, 0.28] }),
  shoulder_L: jointLimits('shoulder_L', false, { rx: [-0.32, 0.32], ry: [-0.28, 0.28], rz: [-0.26, 0.34] }),
  shoulder_R: jointLimits('shoulder_R', false, { rx: [-0.32, 0.32], ry: [-0.28, 0.28], rz: [-0.34, 0.26] }),
  upper_arm_L: jointLimits('upper_arm_L', false, { rx: [-2.1, 1.1], ry: [-0.9, 0.9], rz: [-0.2, 1.8] }),
  upper_arm_R: jointLimits('upper_arm_R', false, { rx: [-2.1, 1.1], ry: [-0.9, 0.9], rz: [-1.8, 0.2] }),
  forearm_L: jointLimits('forearm_L', false, { rx: [-2.2, 0.08], ry: [-0.45, 0.45], rz: [-0.15, 0.15] }),
  forearm_R: jointLimits('forearm_R', false, { rx: [-2.2, 0.08], ry: [-0.45, 0.45], rz: [-0.15, 0.15] }),
  hand_L: jointLimits('hand_L', false, { rx: [-0.65, 0.65], ry: [-0.35, 0.35], rz: [-0.45, 0.45] }),
  hand_R: jointLimits('hand_R', false, { rx: [-0.65, 0.65], ry: [-0.35, 0.35], rz: [-0.45, 0.45] }),
  thigh_L: jointLimits('thigh_L', false, { rx: [-1.45, 0.72], ry: [-0.45, 0.45], rz: [-0.22, 0.55] }),
  thigh_R: jointLimits('thigh_R', false, { rx: [-1.45, 0.72], ry: [-0.45, 0.45], rz: [-0.55, 0.22] }),
  shin_L: jointLimits('shin_L', false, { rx: [-0.05, 2.05], ry: [-0.12, 0.12], rz: [-0.08, 0.08] }),
  shin_R: jointLimits('shin_R', false, { rx: [-0.05, 2.05], ry: [-0.12, 0.12], rz: [-0.08, 0.08] }),
  foot_L: jointLimits('foot_L', false, { rx: [-0.55, 0.65], ry: [-0.25, 0.25], rz: [-0.25, 0.25] }),
  foot_R: jointLimits('foot_R', false, { rx: [-0.55, 0.65], ry: [-0.25, 0.25], rz: [-0.25, 0.25] }),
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
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['thigh_R', 'shin_R', 'foot_R']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      ...FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'seat',
      bone: 'pelvis',
      at: Object.freeze([0, -3 * VOXEL_SIZE, 0]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'back',
      bone: 'chest',
      at: Object.freeze([0, 6 * VOXEL_SIZE, -4.5 * VOXEL_SIZE]),
      ...FIT_FRAME,
    }),
  ]),
});

// Warm natural living skin, hair, eye, and fitted under-tunic palette (never 0)
const PAL = Object.freeze({
  skinLight: 0xf0cbb0,
  skinBase: 0xe6bc9c,
  skinWarm: 0xd9aa89,
  skinShadow: 0xc59373,
  skinBlush: 0xde9e8a,
  lipTint: 0xc97e74,
  eyelidTone: 0xd6a688,
  eyelidCrease: 0xb68469,
  sclera: 0xf4f1ea,
  irisWarm: 0x5c422e,
  pupilDark: 0x161214,
  eyeCatch: 0xfdfcf8,
  hairDark: 0x3b2820,
  hairMid: 0x543a2d,
  hairHighlight: 0x6e4e3d,
  browDark: 0x36241d,
  tunicLight: 0xdcd6c8,
  tunicBase: 0xc8c0b0,
  tunicShadow: 0xafa695,
  shortsDark: 0x3a3e48,
  shortsMid: 0x4b505c,
  beltLeather: 0x61412b,
  beltBuckle: 0xb89448,
  bootDark: 0x3f2b1e,
  bootMid: 0x573c2a,
  bootSole: 0x261a14,
});

function hash3(x, y, z) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function shadeSkin(x, y, z) {
  const n = hash3(x, y, z);
  if (n > 0.76) return PAL.skinLight;
  if (n < 0.22) return PAL.skinWarm;
  return PAL.skinBase;
}

function shadeHair(x, y, z) {
  const n = hash3(x, y, z);
  if (y >= 83 && n > 0.52) return PAL.hairHighlight;
  return n > 0.42 ? PAL.hairMid : PAL.hairDark;
}

function shadeTunic(x, y, z) {
  const n = hash3(x, y, z);
  if (n > 0.72) return PAL.tunicLight;
  if (n < 0.26) return PAL.tunicShadow;
  return PAL.tunicBase;
}

function shadeShorts(x, y, z) {
  return hash3(x, y, z) > 0.55 ? PAL.shortsMid : PAL.shortsDark;
}

function shadeBoot(x, y, z) {
  if (y === 0) return PAL.bootSole;
  return hash3(x, y, z) > 0.58 ? PAL.bootMid : PAL.bootDark;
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
    const scaledPivot = pivot.map((v) => Math.round(v * VOXEL_RESCALE));
    const scaledDims = dims.map((v) => Math.max(1, Math.round(v * VOXEL_RESCALE)));
    const scaledAnchor = [
      Math.round((pivot[0] - lo[0]) * VOXEL_RESCALE),
      Math.round((pivot[1] - lo[1]) * VOXEL_RESCALE),
      Math.round((pivot[2] - lo[2]) * VOXEL_RESCALE),
    ];
    rigHandle.bone(name, parent, scaledPivot, scaledDims, scaledAnchor, (dst) => {
      const g = new dst.constructor(dims[0], dims[1], dims[2], {
        voxelSizeMeters: SOURCE_VOXEL_SIZE,
        materialKeys: dst.materialKeys,
      });
      const [ox, oy, oz] = lo;
      const api = {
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
      };
      drawFn(api);
      sealBoneConnected(g, pivot[0] - lo[0], pivot[1] - lo[1], pivot[2] - lo[2], coreColor, coreMat);
      upsampleVoxelGrid(g, dst);
    });
  };
}

function solvePetiteHeroPose(node, t, clip) {
  const r = node.rotation;
  const k = node.name;
  const isWalk = clip === 'walk';
  const isRun = clip === 'run';
  const isAttack = clip === 'attack';
  const isSleep = clip === 'sleep';
  const freq = isRun ? 7.6 : 4.4;
  const breath = Math.sin(t * 2.2);

  // Periodic natural blink (~every 3.8s, 0.16s pulse) and full lid closure during sleep
  const blinkPhase = t % 3.8;
  const blink = blinkPhase < 0.16 ? Math.sin((blinkPhase / 0.16) * Math.PI) : 0;

  if (k === 'eyelid_L' || k === 'eyelid_R') {
    r.x = isSleep ? 0.56 : blink * 0.54;
    return;
  }
  if (k === 'brow_L' || k === 'brow_R') {
    const s = k === 'brow_L' ? -1 : 1;
    if (isAttack) {
      r.z = -s * 0.18;
      r.x = 0.06;
    } else if (isSleep) {
      r.z = 0;
      r.x = -0.04;
    } else {
      r.z = s * 0.03 * Math.sin(t * 0.9);
      r.x = 0;
    }
    return;
  }
  if (k === 'jaw') {
    r.x = isSleep ? 0.06 + 0.02 * breath : isAttack ? 0.14 * Math.max(0, Math.sin(t * 6.5)) : 0.015 * Math.max(0, breath);
    return;
  }
  if (k === 'spine') {
    r.x = isRun ? 0.16 : isWalk ? 0.05 : isSleep ? 0.04 : 0.02 * breath;
    r.y = isWalk || isRun ? 0.08 * Math.sin(t * freq) : isAttack ? -0.22 * Math.sin(t * 6.5) : 0;
    return;
  }
  if (k === 'chest') {
    r.x = isRun ? 0.12 : isSleep ? 0.03 * breath : 0.025 * breath;
    r.y = isWalk || isRun ? 0.10 * Math.sin(t * freq) : isAttack ? -0.28 * Math.sin(t * 6.5) : 0;
    return;
  }
  if (k === 'neck' || k === 'head') {
    r.x = isSleep ? 0.14 : isRun ? -0.08 : 0.02 * Math.sin(t * 1.4);
    r.y = isSleep ? 0.08 : 0.05 * Math.sin(t * 0.7);
    return;
  }

  if (k === 'thigh_L' || k === 'thigh_R') {
    const phase = k === 'thigh_L' ? 0 : Math.PI;
    if (isWalk || isRun) {
      const amp = isRun ? 0.68 : 0.36;
      r.x = amp * Math.sin(t * freq + phase);
    } else if (isAttack) {
      r.x = k === 'thigh_L' ? -0.18 : 0.14;
    } else {
      r.x = 0;
    }
    return;
  }
  if (k === 'shin_L' || k === 'shin_R') {
    const phase = k === 'shin_L' ? 0 : Math.PI;
    if (isWalk || isRun) {
      const lift = Math.max(0, -Math.sin(t * freq + phase + 0.45));
      r.x = (isRun ? 1.05 : 0.52) * lift;
    } else if (isAttack) {
      r.x = 0.18;
    } else {
      r.x = 0.03;
    }
    return;
  }
  if (k === 'foot_L' || k === 'foot_R') {
    const phase = k === 'foot_L' ? 0 : Math.PI;
    r.x = isWalk || isRun ? -0.16 * Math.sin(t * freq + phase) : 0;
    return;
  }

  if (k === 'shoulder_L' || k === 'shoulder_R') {
    const s = k === 'shoulder_L' ? -1 : 1;
    r.z = s * (0.04 + 0.015 * breath);
    if (isAttack && s > 0) r.x = -0.22 * Math.sin(t * 6.5);
    return;
  }
  if (k === 'upper_arm_L' || k === 'upper_arm_R') {
    const s = k === 'upper_arm_L' ? -1 : 1;
    const phase = s < 0 ? Math.PI : 0;
    if (isWalk || isRun) {
      const amp = isRun ? 0.64 : 0.32;
      r.x = amp * Math.sin(t * freq + phase);
      r.z = s * 0.08;
    } else if (isAttack) {
      const sw = Math.sin(t * 6.5);
      r.x = s > 0 ? -0.95 - 0.55 * sw : -0.35 + 0.15 * sw;
      r.z = s * 0.22;
    } else if (isSleep) {
      r.x = -0.08;
      r.z = s * 0.12;
    } else {
      r.x = 0.03 * Math.sin(t * 1.8 + s);
      r.z = s * (0.07 + 0.015 * breath);
    }
    return;
  }
  if (k === 'forearm_L' || k === 'forearm_R') {
    const s = k === 'forearm_L' ? -1 : 1;
    if (isRun) {
      r.x = -1.05;
    } else if (isWalk) {
      r.x = -0.26 - 0.14 * Math.max(0, Math.sin(t * freq + (s < 0 ? Math.PI : 0)));
    } else if (isAttack) {
      r.x = s > 0 ? -0.58 : -0.72;
    } else {
      r.x = -0.14;
    }
    return;
  }
  if (k === 'hand_L' || k === 'hand_R') {
    r.x = isAttack ? -0.18 : 0.04 * breath;
  }
}

export function buildVisual(ctx = {}) {
  const rigHandle = rig(ASSET_ID, VOXEL_SIZE, 'biped', ctx, {
    lodStep: 2,
    limits: JOINT_LIMITS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    solve: solvePetiteHeroPose,
  });

  const part = createBodyPartBuilder(rigHandle);

  // 1. PELVIS ([0, 44, 0]) - Sculpted Petite iliac basin & fitted dark under-shorts
  part('pelvis', 'root', [0, 44, 0], [-9, 39, -6], [9, 51, 6], (b) => {
    b.spine(
      [
        [0, 41, 0, 5.4, 2.8, 3.8],
        [0, 44, 0, 6.4, 3.2, 4.4],
        [0, 48, 0, 5.6, 3.0, 4.0],
      ],
      shadeShorts
    );
    // Warm leather waist belt & small brass buckle
    b.lobe(0, 48, 0, 5.9, 1.3, 4.3, PAL.beltLeather);
    b.box(-1, 47, 4, 1, 49, 4, PAL.beltBuckle);
    // Smooth hip socket balls for thigh articulation
    for (const s of [-1, 1]) {
      b.lobe(s * 4, 42, 0, 2.8, 2.8, 2.8, shadeShorts);
    }
  }, PAL.shortsDark, 1);

  // 2. SPINE ([0, 49, 0]) - Slender tapered lumbar waist in fitted linen tunic
  part('spine', 'pelvis', [0, 49, 0], [-7, 47, -5], [7, 59, 5], (b) => {
    b.spine(
      [
        [0, 48, 0, 5.4, 2.4, 3.8],
        [0, 52, 0, 4.9, 2.6, 3.5],
        [0, 57, 0, 5.6, 2.8, 4.0],
      ],
      shadeTunic
    );
  }, PAL.tunicBase, 1);

  // 3. CHEST ([0, 57, 0]) - Sculpted thoracic ribcage, refined collarbones & upper sternum
  part('chest', 'spine', [0, 57, 0], [-9, 55, -6], [9, 71, 6], (b) => {
    b.spine(
      [
        [0, 57, 0, 5.6, 2.6, 4.0],
        [0, 62, 0.4, 6.2, 3.2, 4.4],
        [0, 66, 0.2, 6.4, 2.6, 4.0],
        [0, 68, 0, 4.4, 1.8, 3.2],
      ],
      shadeTunic
    );
    // Subtle chest contour & sculpted collarbones (living skin cleanly inside sleeveless neckline)
    b.lobe(0, 63, 2.4, 4.6, 2.2, 2.2, shadeTunic);
    b.lobe(0, 68, 0.4, 3.0, 1.5, 2.4, shadeSkin, 'skin_living');
    for (const s of [-1, 1]) {
      b.line([[s * 1, 67, 2], [s * 3.5, 67, 1.2]], shadeSkin, 0.9, 'skin_living');
      b.lobe(s * 6, 66, 0, 2.4, 2.4, 2.4, shadeTunic);
    }
  }, PAL.tunicBase, 1);

  // 4. NECK ([0, 68, 0]) - Graceful balanced living-skin cervical column
  part('neck', 'chest', [0, 68, 0], [-4, 67, -4], [4, 75, 4], (b) => {
    b.spine(
      [
        [0, 67.6, -0.35, 2.35, 1.9, 2.05],
        [0, 69.2, -0.1, 2.65, 2.0, 2.55],
        [0, 71.0, 0.25, 2.75, 2.0, 2.95],
        [0, 72.8, 0.3, 2.55, 1.95, 2.45],
        [0, 74.4, 0.15, 2.15, 1.75, 1.95],
      ],
      shadeSkin,
      'skin_living'
    );
    // Subtle rounded anterior/posterior cervical dome lugs so end-caps curve cleanly
    b.lobe(0, 70.9, 0.65, 1.9, 2.2, 2.55, shadeSkin, 'skin_living');
    b.lobe(0, 71.0, -0.45, 1.85, 2.2, 2.35, shadeSkin, 'skin_living');
  }, PAL.skinBase, 'skin_living');

  // 5. HEAD ([0, 73, 0]) - Non-blocky sculpted Petite head with recessed eye sockets, nose, cheekbones, ears & layered hair
  part('head', 'neck', [0, 73, 0], [-7, 71, -7], [7, 87, 7], (b) => {
    // Solid occipital-cervical socket plug at pivot [0, 73, 0] for seamless LOD0/LOD1 connectivity
    b.lobe(0, 74.0, 0.0, 2.5, 2.8, 2.5, shadeSkin, 'skin_living');
    // Cranial vault + refined lower facial oval (living skin)
    b.lobe(0, 80.2, -0.4, 4.7, 5.4, 5.1, shadeSkin, 'skin_living');
    b.lobe(0, 77.6, 1.4, 4.0, 3.4, 3.8, shadeSkin, 'skin_living');
    // Subtle sculpted cheekbones & upper lip philtrum
    for (const s of [-1, 1]) {
      b.lobe(s * 3.1, 78.2, 2.8, 1.4, 1.2, 1.5, PAL.skinBlush, 'skin_living');
      // Sculpted outer ears
      b.lobe(s * 4.8, 79.4, -0.2, 0.9, 1.6, 1.1, shadeSkin, 'skin_living');
    }
    // Delicate sculpted nose bridge & nasal tip
    b.line([[0, 80.2, 4.6], [0, 78.4, 5.6], [0, 77.8, 5.2]], shadeSkin, 0.75, 'skin_living');
    // Upper lip tint (flush with facial curve)
    b.box(-1, 76, 4, 1, 76, 4, PAL.lipTint, 'skin_living');

    // Option B recessed orbital eye sockets: solid dark backing, 1-voxel brow overhang,
    // layered eye_cornea inside socket bounds, and hard-edge eyelid_skin rim
    for (const s of [-1, 1]) {
      // Clear front eye recess without hollowing through cranium
      b.clear(s * 2, 79, 5);
      b.clear(s * 3, 79, 5);
      b.clear(s * 2, 80, 5);
      b.clear(s * 3, 80, 5);
      // Solid dark orbital backing behind eyeball & clean upper lid socket recess (zero z-fight with eyelid_L/R)
      b.box(s * 2, 79, 2, s * 3, 80, 2, 0x261d1a, 'skin_living');
      b.clear(s * 2, 81, 4);
      b.clear(s * 3, 81, 4);
      b.clear(s * 2, 81, 5);
      b.clear(s * 3, 81, 5);
      b.box(s * 2, 81, 3, s * 3, 81, 3, PAL.skinShadow, 'skin_living');

      // Lower eyelid / orbital rim contour (`eyelid_skin`)
      b.set(s * 2, 78, 4, PAL.eyelidTone, 'eyelid_skin');
      b.set(s * 3, 78, 4, PAL.eyelidTone, 'eyelid_skin');
      b.set(s * 4, 79, 4, PAL.eyelidCrease, 'eyelid_skin');

      // Eyeball sclera, warm iris, dark round pupil & specular catchlight (`eye_cornea`, 2v deep for LOD1 survival)
      b.box(s * 2, 79, 3, s * 3, 80, 3, PAL.irisWarm, 'eye_cornea');
      b.set(s * 3, 79, 4, PAL.sclera, 'eye_cornea');
      b.set(s * 2, 79, 4, PAL.irisWarm, 'eye_cornea');
      b.set(s * 2, 80, 4, PAL.pupilDark, 'eye_cornea');
      b.set(s * 3, 80, 4, PAL.eyeCatch, 'eye_cornea');
    }

    // Natural layered chestnut-brown bob hairstyle (crown up to y = 86 -> 1.548 m)
    b.lobe(0, 82.6, -1.0, 5.2, 3.6, 5.6, shadeHair);
    b.lobe(0, 79.4, -3.4, 4.8, 5.0, 2.8, shadeHair);
    // Side locks framing temples and jawline
    for (const s of [-1, 1]) {
      b.spine(
        [
          [s * 4.4, 83.2, 0.6, 1.6, 1.8, 2.2],
          [s * 4.9, 79.6, -0.8, 1.5, 1.8, 2.4],
          [s * 4.4, 75.6, -1.6, 1.3, 1.6, 2.0],
        ],
        shadeHair
      );
    }
    // Soft side-swept forehead bangs
    b.line([[-3.5, 83.2, 3.8], [-1.0, 83.8, 4.5], [2.0, 83.4, 4.3], [4.0, 82.6, 3.4]], shadeHair, 1.1);
  }, PAL.skinBase, 'skin_living');

  // 6-10. ARTICULATED FACIAL BONES: eyelid_L/R, brow_L/R, jaw (children of head)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const x0 = s < 0 ? -3 : 2;
    const x1 = s < 0 ? -2 : 3;
    part(
      `eyelid_${side}`,
      'head',
      [s * 2, 81, 4],
      [x0, 80, 4],
      [x1, 81, 5],
      (b) => {
        b.box(x0, 81, 4, x1, 81, 5, PAL.eyelidTone, 'eyelid_skin');
        b.set(x0, 81, 5, PAL.eyelidCrease, 'eyelid_skin');
        b.set(x1, 81, 5, PAL.eyelidCrease, 'eyelid_skin');
      },
      PAL.eyelidTone,
      'eyelid_skin'
    );

    part(
      `brow_${side}`,
      'head',
      [s * 2, 82, 4],
      [x0, 82, 4],
      [x1, 83, 5],
      (b) => {
        b.box(x0, 82, 4, x1, 83, 5, PAL.browDark);
      },
      PAL.browDark,
      1
    );
  }

  part('jaw', 'head', [0, 76, 1], [-4, 73, 0], [4, 77, 6], (b) => {
    b.lobe(0, 75.2, 2.4, 2.8, 1.5, 2.4, shadeSkin, 'skin_living');
    b.box(-1, 75, 4, 1, 75, 4, PAL.lipTint, 'skin_living');
    b.set(0, 74, 4, PAL.skinWarm, 'skin_living');
  }, PAL.skinBase, 'skin_living');

  // 11-18. PAIRED ARMS: shoulder_L/R -> upper_arm_L/R -> forearm_L/R -> hand_L/R
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const shX = s * 6;
    const armX = s * 8;
    const elX = s * 9;

    part(
      `shoulder_${side}`,
      'chest',
      [shX, 66, 0],
      [s < 0 ? -11 : 4, 62, -4],
      [s < 0 ? -4 : 11, 69, 4],
      (b) => {
        b.spine(
          [
            [shX, 66, 0, 2.4, 2.3, 2.5],
            [armX, 65, 0, 2.3, 2.2, 2.4],
          ],
          shadeSkin,
          'skin_living'
        );
        // Short sleeveless tunic shoulder cap
        b.lobe(shX + s * 0.5, 66.5, 0, 2.4, 1.8, 2.6, shadeTunic);
      },
      PAL.skinBase,
      'skin_living'
    );

    part(
      `upper_arm_${side}`,
      `shoulder_${side}`,
      [armX, 65, 0],
      [s < 0 ? -12 : 5, 52, -4],
      [s < 0 ? -5 : 12, 68, 4],
      (b) => {
        b.spine(
          [
            [armX, 65, 0, 2.2, 2.2, 2.2],
            [armX + s * 0.5, 59, 0, 1.9, 1.9, 1.9],
            [elX, 54, 0, 1.8, 1.8, 1.8],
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
      [elX, 54, 0],
      [s < 0 ? -12 : 6, 42, -3],
      [s < 0 ? -6 : 12, 56, 4],
      (b) => {
        b.spine(
          [
            [elX, 54, 0, 1.8, 1.8, 1.8],
            [elX, 49, 0.5, 1.6, 1.6, 1.6],
            [elX, 44, 1.0, 1.4, 1.4, 1.5],
          ],
          shadeSkin,
          'skin_living'
        );
      },
      PAL.skinBase,
      'skin_living'
    );

    part(
      `hand_${side}`,
      `forearm_${side}`,
      [elX, 44, 1],
      [s < 0 ? -12 : 6, 38, -2],
      [s < 0 ? -6 : 12, 46, 5],
      (b) => {
        b.lobe(elX, 42.5, 1.2, 1.3, 1.8, 1.6, shadeSkin, 'skin_living');
        // Thumb & slender fingers
        b.set(elX - s, 41, 2, shadeSkin, 'skin_living');
        b.set(elX - s, 40, 3, shadeSkin, 'skin_living');
        for (const fz of [0, 1, 2]) {
          b.set(elX, 40, fz, shadeSkin, 'skin_living');
          b.set(elX, 39, fz, PAL.skinWarm, 'skin_living');
        }
      },
      PAL.skinBase,
      'skin_living'
    );
  }

  // 19-24. PAIRED LEGS: thigh_L/R -> shin_L/R -> foot_L/R (grounded flush at y = 0)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const hipX = s * 4;

    part(
      `thigh_${side}`,
      'pelvis',
      [hipX, 43, 0],
      [s < 0 ? -8 : 0, 21, -5],
      [s < 0 ? 0 : 8, 46, 5],
      (b) => {
        b.spine(
          [
            [hipX, 43, 0, 3.1, 3.1, 3.2],
            [hipX, 33, 0.2, 2.7, 2.7, 2.8],
            [hipX, 23, 0, 2.3, 2.3, 2.4],
          ],
          (x, y, z) => (y >= 37 ? shadeShorts(x, y, z) : shadeSkin(x, y, z)),
          'skin_living'
        );
      },
      PAL.skinBase,
      'skin_living'
    );

    part(
      `shin_${side}`,
      `thigh_${side}`,
      [hipX, 23, 0],
      [s < 0 ? -8 : 0, 3, -5],
      [s < 0 ? 0 : 8, 25, 5],
      (b) => {
        b.spine(
          [
            [hipX, 23, 0, 2.3, 2.3, 2.4],
            [hipX, 17, -0.4, 2.3, 2.3, 2.4],
            [hipX, 10, -0.2, 1.8, 1.8, 1.9],
            [hipX, 4, 0, 1.7, 1.7, 1.8],
          ],
          (x, y, z) => (y <= 8 ? shadeBoot(x, y, z) : shadeSkin(x, y, z)),
          'skin_living'
        );
      },
      PAL.skinBase,
      'skin_living'
    );

    part(
      `foot_${side}`,
      `shin_${side}`,
      [hipX, 4, 0],
      [s < 0 ? -8 : 0, 0, -4],
      [s < 0 ? 0 : 8, 6, 7],
      (b) => {
        b.lobe(hipX, 3.5, 0, 1.9, 1.9, 2.0, shadeBoot);
        // Flat grounded fitted ankle-boot sole resting at exact y = 0
        b.box(hipX - 2, 0, -3, hipX + 2, 1, 5, shadeBoot);
        b.box(hipX - 1, 0, 6, hipX + 1, 1, 6, shadeBoot);
        b.box(hipX - 1, 2, -2, hipX + 1, 3, 4, PAL.bootMid);
      },
      PAL.bootDark,
      1
    );
  }

  const handle = rigHandle.complete();
  const applyFacialAndActionOverlay = (joints, t, clip = 'idle') => {
    if (!joints) return;
    const list = Array.isArray(joints) ? joints : Object.values(joints);
    for (const j of list) {
      if (!j?.rotation) continue;
      solvePetiteHeroPose(j, t, clip);
      commitJoint(j);
    }
  };
  const baseAnimate = handle.animate.bind(handle);
  const baseBindMotion = handle.bindMotion.bind(handle);
  handle.animate = function animatePetiteHero(t, clip = 'idle', params) {
    const out = baseAnimate(t, clip, params);
    if (out !== false) applyFacialAndActionOverlay(handle.joints, t, clip);
    return out;
  };
  handle.bindMotion = function bindPetiteHeroMotion(group, dna, instanceId) {
    const driver = baseBindMotion(group, dna, instanceId);
    const baseUpdate = driver.update.bind(driver);
    driver.update = function updatePetiteHero(t, clip = 'idle', params) {
      const out = baseUpdate(t, clip, params);
      if (out !== false) applyFacialAndActionOverlay(driver.handle?.joints, t, clip);
      return out;
    };
    return driver;
  };
  return handle;
}

export function build(ctx = {}) {
  return buildVisual(ctx);
}

export function createInstance(ctx = {}) {
  return new ArticulatedCreatureSculptBase({
    id: ASSET_ID,
    name: '娇小纤细人形角色样板',
    nameEn: 'Petite 0.88 Hero Avatar Exemplar',
    lore: '略矮纤细体型（Petite，heightScale=0.88，girthScale=0.90）的高精度 0.018 m 人形角色基础素体样板，具备连续解剖轮廓、24 根标准人形与面部骨骼及活眼/活肤语义材质分离。',
    icon: `icon_${ASSET_ID}`,
    tags: ['fauna', 'humanoid', 'hero_avatar', 'exemplar', 'petite'],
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
  name: '娇小纤细人形角色样板',
  nameEn: 'Petite 0.88 Hero Avatar Exemplar',
  lore: '略矮纤细体型（Petite，heightScale=0.88，girthScale=0.90）的高精度 0.018 m 人形角色基础素体样板，具备连续解剖轮廓、24 根标准人形与面部骨骼及活眼/活肤语义材质分离。',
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
  tags: Object.freeze(['fauna', 'humanoid', 'hero_avatar', 'exemplar', 'petite']),
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile,
  eyeSockets,
  intelligenceTier,
  emergentActions,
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
