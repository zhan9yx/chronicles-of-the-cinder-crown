/**
 * @file src/content/packs/fauna/hero_avatar_exemplars/hero_body_standard_100.js
 * Session 5 Turn 24 (S5-W6) Standard 1.00 Sculpted Humanoid Hero Avatar &
 * Per-Bone Oversized (+1..+2 Voxel) Adventurer Garment Exemplar.
 *
 * - Body Archetype: `Standard` (`heightScale = 1.00`, `girthScale = 1.00`,
 *   `VOXEL_SIZE = 0.018` m, total stature ~1.764 m / 98 voxels, foot sole y = 0).
 * - Sculpted anatomy + head (orbital eye sockets, nose bridge, brow ridge,
 *   cheekbones, lips, ears, layered short hair) with semantic `VoxelCraftGrid`
 *   materials: `skin_living` (ID 32), `eye_cornea` (ID 30), `eyelid_skin` (ID 31).
 * - 24 articulated bones (+ root = 25 nodes) with `limits` and `motionFit`
 *   (`preset: 'humanoid'`).
 * - Per-bone oversized (+1..+2 voxel) adventurer tunic & trousers attached
 *   directly to corresponding human bones (zero separate garment bones), with
 *   >= 2-voxel folded collar/cuff/hem thickness and full bare visibility of
 *   `HEAD`, `NECK`, `HAND_L`, `HAND_R`.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';

export const ASSET_ID = 'hero_body_standard_100';
export const BODY_ARCHETYPE = 'Standard';
export const HEIGHT_SCALE = 1.0;
export const GIRTH_SCALE = 1.0;
const SOURCE_VOXEL_SIZE = 0.018;
export const VOXEL_SIZE = 0.01;
const VOXEL_RESCALE = SOURCE_VOXEL_SIZE / VOXEL_SIZE;

export const SEMANTIC_MATERIAL_IDS = Object.freeze({
  eye_cornea: 30,
  eyelid_skin: 31,
  skin_living: 32,
});

export const eyeProfile = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.06,
  moodTint: Object.freeze([0.24, 0.44, 0.62]),
});

export const eyeSockets = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.054, 0.09, 0.09]),
      max: Object.freeze([-0.018, 0.144, 0.108]),
    }),
    center: Object.freeze([-0.036, 0.126, 0.099]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.01,
    pupilShape: 'Round',
    irisHex: '#3a6e8c',
    eyelidHex: '#c99474',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.036, 0.09, 0.09]),
      max: Object.freeze([0.072, 0.144, 0.108]),
    }),
    center: Object.freeze([0.054, 0.126, 0.099]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.01,
    pupilShape: 'Round',
    irisHex: '#3a6e8c',
    eyelidHex: '#c99474',
    nocturnal: false,
  }),
]);

export const intelligenceTier = 'High';

export const emergentActions = Object.freeze(['doze', 'sleep', 'dance', 'tantrum', 'flee_panic']);

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'sleep',
  'hit_flinch',
  'stagger',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  idle: 'guard',
  strideHz: 1.55,
  sway: 0.042,
  lateral: 0.014,
  counter: 0.11,
  breathHz: 0.34,
  breath: 0.005,
  curiosity: 0.22,
  windup: 0.28,
  strike: 0.14,
  recovery: 0.34,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export const motionFit = Object.freeze({
  version: 1,
  preset: 'humanoid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['thigh_L', 'shin_L', 'foot_L']),
      at: Object.freeze([0, -5 * VOXEL_SIZE, 2 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['thigh_R', 'shin_R', 'foot_R']),
      at: Object.freeze([0, -5 * VOXEL_SIZE, 2 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, 5 * VOXEL_SIZE, 6 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'seat',
      bone: 'pelvis',
      at: Object.freeze([0, -2 * VOXEL_SIZE, -3 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'back',
      bone: 'chest',
      at: Object.freeze([0, 6 * VOXEL_SIZE, -5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

export const HERO_JOINT_LIMITS = Object.freeze({
  spine: jointLimits('spine', false, { rx: [-0.28, 0.34], ry: [-0.32, 0.32], rz: [-0.24, 0.24], bend: 0.36 }),
  chest: jointLimits('chest', false, { rx: [-0.26, 0.32], ry: [-0.34, 0.34], rz: [-0.22, 0.22], bend: 0.34 }),
  neck: jointLimits('neck', false, { rx: [-0.38, 0.42], ry: [-0.46, 0.46], rz: [-0.26, 0.26], bend: 0.46 }),
  head: jointLimits('head', false, { rx: [-0.42, 0.46], ry: [-0.56, 0.56], rz: [-0.28, 0.28], bend: 0.56 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.36], ry: [0, 0], rz: [0, 0] }),
  eyelid_L: jointLimits('eyelid_L', false, { rx: [0, 0.48], ry: [0, 0], rz: [0, 0] }),
  eyelid_R: jointLimits('eyelid_R', false, { rx: [0, 0.48], ry: [0, 0], rz: [0, 0] }),
  brow_L: jointLimits('brow_L', false, { rx: [-0.18, 0.18], ry: [0, 0], rz: [-0.22, 0.22] }),
  brow_R: jointLimits('brow_R', false, { rx: [-0.18, 0.18], ry: [0, 0], rz: [-0.22, 0.22] }),
  shoulder_L: jointLimits('shoulder_L', false, { rx: [-0.35, 0.35], ry: [-0.28, 0.28], rz: [-0.32, 0.38] }),
  shoulder_R: jointLimits('shoulder_R', false, { rx: [-0.35, 0.35], ry: [-0.28, 0.28], rz: [-0.38, 0.32] }),
  upper_arm_L: jointLimits('upper_arm_L', false, { rx: [-2.2, 1.35], ry: [-0.85, 0.85], rz: [-1.6, 0.45] }),
  upper_arm_R: jointLimits('upper_arm_R', false, { rx: [-2.2, 1.35], ry: [-0.85, 0.85], rz: [-0.45, 1.6] }),
  forearm_L: jointLimits('forearm_L', false, { rx: [-2.1, 0.12], ry: [-0.55, 0.55], rz: [-0.25, 0.25] }),
  forearm_R: jointLimits('forearm_R', false, { rx: [-2.1, 0.12], ry: [-0.55, 0.55], rz: [-0.25, 0.25] }),
  hand_L: jointLimits('hand_L', false, { rx: [-0.65, 0.65], ry: [-0.4, 0.4], rz: [-0.45, 0.45] }),
  hand_R: jointLimits('hand_R', false, { rx: [-0.65, 0.65], ry: [-0.4, 0.4], rz: [-0.45, 0.45] }),
  thigh_L: jointLimits('thigh_L', false, { rx: [-1.45, 0.95], ry: [-0.45, 0.45], rz: [-0.55, 0.28] }),
  thigh_R: jointLimits('thigh_R', false, { rx: [-1.45, 0.95], ry: [-0.45, 0.45], rz: [-0.28, 0.55] }),
  shin_L: jointLimits('shin_L', false, { rx: [-0.08, 2.05], ry: [-0.18, 0.18], rz: [-0.12, 0.12] }),
  shin_R: jointLimits('shin_R', false, { rx: [-0.08, 2.05], ry: [-0.18, 0.18], rz: [-0.12, 0.12] }),
  foot_L: jointLimits('foot_L', false, { rx: [-0.55, 0.65], ry: [-0.25, 0.25], rz: [-0.25, 0.25] }),
  foot_R: jointLimits('foot_R', false, { rx: [-0.55, 0.65], ry: [-0.25, 0.25], rz: [-0.25, 0.25] }),
});

export const garmentMeta = Object.freeze({
  id: 'adventurer_tunic_pants_standard',
  name: '冒险者短袍与长裤',
  nameEn: 'Adventurer Tunic and Trousers (Standard)',
  bodyArchetype: BODY_ARCHETYPE,
  clearanceVoxels: Object.freeze([1, 2]),
  clearanceMeters: Object.freeze([+(1 * VOXEL_SIZE).toFixed(4), +(2 * VOXEL_SIZE).toFixed(4)]),
  separateGarmentBones: 0,
  hemFoldMinVoxels: 2,
  requiredBones: Object.freeze([
    'pelvis',
    'spine',
    'chest',
    'upper_arm_L',
    'upper_arm_R',
    'forearm_L',
    'forearm_R',
    'thigh_L',
    'thigh_R',
    'shin_L',
    'shin_R',
  ]),
  coverageMask: Object.freeze([
    'PELVIS',
    'SPINE',
    'CHEST',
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

export const wearableParts = Object.freeze({
  pelvis: Object.freeze({ bone: 'pelvis', garmentPart: 'tunic_hem_and_trouser_hips', clearanceVoxels: 2, materialKeys: Object.freeze(['woven_cloth', 'tanned_leather']) }),
  spine: Object.freeze({ bone: 'spine', garmentPart: 'tunic_waist_and_belt', clearanceVoxels: 2, materialKeys: Object.freeze(['woven_cloth', 'tanned_leather', 'forged_metal']) }),
  chest: Object.freeze({ bone: 'chest', garmentPart: 'tunic_bodice_collar_and_baldric', clearanceVoxels: 2, materialKeys: Object.freeze(['woven_cloth', 'tanned_leather', 'forged_metal']) }),
  upper_arm_L: Object.freeze({ bone: 'upper_arm_L', garmentPart: 'tunic_sleeve_upper_L', clearanceVoxels: 2, materialKeys: Object.freeze(['woven_cloth', 'tanned_leather']) }),
  upper_arm_R: Object.freeze({ bone: 'upper_arm_R', garmentPart: 'tunic_sleeve_upper_R', clearanceVoxels: 2, materialKeys: Object.freeze(['woven_cloth', 'tanned_leather']) }),
  forearm_L: Object.freeze({ bone: 'forearm_L', garmentPart: 'tunic_cuff_and_bracer_L', clearanceVoxels: 2, materialKeys: Object.freeze(['woven_cloth', 'tanned_leather', 'forged_metal']) }),
  forearm_R: Object.freeze({ bone: 'forearm_R', garmentPart: 'tunic_cuff_and_bracer_R', clearanceVoxels: 2, materialKeys: Object.freeze(['woven_cloth', 'tanned_leather', 'forged_metal']) }),
  thigh_L: Object.freeze({ bone: 'thigh_L', garmentPart: 'trouser_thigh_L', clearanceVoxels: 2, materialKeys: Object.freeze(['woven_cloth']) }),
  thigh_R: Object.freeze({ bone: 'thigh_R', garmentPart: 'trouser_thigh_R', clearanceVoxels: 2, materialKeys: Object.freeze(['woven_cloth']) }),
  shin_L: Object.freeze({ bone: 'shin_L', garmentPart: 'trouser_calf_and_boot_cuff_L', clearanceVoxels: 2, materialKeys: Object.freeze(['woven_cloth', 'tanned_leather', 'forged_metal']) }),
  shin_R: Object.freeze({ bone: 'shin_R', garmentPart: 'trouser_calf_and_boot_cuff_R', clearanceVoxels: 2, materialKeys: Object.freeze(['woven_cloth', 'tanned_leather', 'forged_metal']) }),
});

/* ==========================================================================
 * PALETTES (NEVER pass semantic eye/skin matKeys to paint())
 * ========================================================================== */

const skinBase = paint('plaster', 0xe2b594);
const skinWarm = paint('plaster', 0xd5a17e);
const skinShade = paint('plaster', 0xbe8866);
const lipTone = 0xc27768;
const hairMain = paint('fur', 0x3b2a20);
const hairShade = paint('fur', 0x281c15);
const hairHighlight = paint('fur', 0x523b2c);

const EYE_SCLERA_HEX = 0xf2f0eb;
const EYE_IRIS_HEX = 0x3a6e8c;
const EYE_PUPIL_HEX = 0x16191f;
const EYELID_HEX = 0xc99474;

const tunicMain = paint('silk', 0x355c42);
const tunicFold = paint('silk', 0x274531);
const tunicTrim = paint('silk', 0x8f7448);
const undershirtLinen = paint('silk', 0xdcd2be);
const trouserMain = paint('silk', 0x4b3f36);
const trouserShade = paint('silk', 0x362d27);
const leatherMain = paint('timber', 0x5d3922);
const leatherDark = paint('timber', 0x3f2516);
const leatherTrim = paint('timber', 0x7a4e30);
const brassBuckle = paint('metal', 0xcfa044);
const bootSole = paint('ashlar', 0x26211e);

/* ==========================================================================
 * WORLD-SPACE BONE SCULPTING & PER-BONE GARMENT OVERLAY HELPERS
 * ========================================================================== */

function createSculptHelpers(g, ox, oy, oz) {
  const sample = (col, x, y, z) => (typeof col === 'function' ? col(x, y, z) : col);
  const normMat = (m) => (m === 'skin_living' || m === 'eye_cornea' || m === 'eyelid_skin') ? m : 'skin_living';
  return {
    set(x, y, z, col, matKey = 'skin_living') {
      const ix = Math.round(x);
      const iy = Math.round(y);
      const iz = Math.round(z);
      const c = sample(col, ix, iy, iz);
      if (c != null) g.set(ix - ox, iy - oy, iz - oz, c, normMat(matKey));
    },
    clear(x, y, z) {
      g.clear(Math.round(x) - ox, Math.round(y) - oy, Math.round(z) - oz);
    },
    box(x0, y0, z0, x1, y1, z1, col, matKey = 'skin_living') {
      const ax0 = Math.min(Math.round(x0), Math.round(x1));
      const ax1 = Math.max(Math.round(x0), Math.round(x1));
      const ay0 = Math.min(Math.round(y0), Math.round(y1));
      const ay1 = Math.max(Math.round(y0), Math.round(y1));
      const az0 = Math.min(Math.round(z0), Math.round(z1));
      const az1 = Math.max(Math.round(z0), Math.round(z1));
      for (let y = ay0; y <= ay1; y += 1) {
        for (let z = az0; z <= az1; z += 1) {
          for (let x = ax0; x <= ax1; x += 1) {
            const c = sample(col, x, y, z);
            if (c != null) g.set(x - ox, y - oy, z - oz, c, normMat(matKey));
          }
        }
      }
    },
    ellipsoid(cx, cy, cz, rx, ry, rz, col, matKey = 'skin_living') {
      const fn = typeof col === 'function'
        ? (lx, ly, lz) => col(lx + ox, ly + oy, lz + oz)
        : col;
      g.ellipsoid(cx - ox, cy - oy, cz - oz, rx, ry, rz, fn, normMat(matKey));
    },
    loftY(y0, y1, profileFn, shadeFn, matKey = 'skin_living') {
      for (let y = y0; y <= y1; y += 1) {
        const [cx, cz, rx, rz] = profileFn(y);
        const ix0 = Math.floor(cx - rx - 0.5);
        const ix1 = Math.ceil(cx + rx + 0.5);
        const iz0 = Math.floor(cz - rz - 0.5);
        const iz1 = Math.ceil(cz + rz + 0.5);
        for (let z = iz0; z <= iz1; z += 1) {
          for (let x = ix0; x <= ix1; x += 1) {
            const nx = (x - cx) / Math.max(0.5, rx);
            const nz = (z - cz) / Math.max(0.5, rz);
            if (nx * nx + nz * nz <= 1.0) {
              const c = sample(shadeFn, x, y, z);
              if (c != null) g.set(x - ox, y - oy, z - oz, c, normMat(matKey));
            }
          }
        }
      }
    },
    shellY(y0, y1, innerProfileFn, outerProfileFn, shadeFn, matKey = 'woven_cloth') {
      for (let y = y0; y <= y1; y += 1) {
        const [icx, icz, irx, irz] = innerProfileFn(y);
        const [ocx, ocz, orx, orz] = outerProfileFn(y);
        const ix0 = Math.floor(ocx - orx - 0.5);
        const ix1 = Math.ceil(ocx + orx + 0.5);
        const iz0 = Math.floor(ocz - orz - 0.5);
        const iz1 = Math.ceil(ocz + orz + 0.5);
        for (let z = iz0; z <= iz1; z += 1) {
          for (let x = ix0; x <= ix1; x += 1) {
            const onx = (x - ocx) / Math.max(0.5, orx);
            const onz = (z - ocz) / Math.max(0.5, orz);
            if (onx * onx + onz * onz > 1.0) continue;
            const inx = (x - icx) / Math.max(0.5, irx);
            const inz = (z - icz) / Math.max(0.5, irz);
            if (inx * inx + inz * inz < 0.88) continue;
            const c = sample(shadeFn, x, y, z);
            if (c != null) g.set(x - ox, y - oy, z - oz, c, normMat(matKey));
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

function makePart(model) {
  model.bone('root', null, [0, 0, 0]);
  return function part(name, parent, pivot, lo, hi, sculptFn) {
    const dims = [hi[0] - lo[0] + 1, hi[1] - lo[1] + 1, hi[2] - lo[2] + 1];
    const scaledPivot = pivot.map((v) => Math.round(v * VOXEL_RESCALE));
    const scaledDims = dims.map((v) => Math.max(1, Math.round(v * VOXEL_RESCALE)));
    const scaledAnchor = [
      Math.round((pivot[0] - lo[0]) * VOXEL_RESCALE),
      Math.round((pivot[1] - lo[1]) * VOXEL_RESCALE),
      Math.round((pivot[2] - lo[2]) * VOXEL_RESCALE),
    ];
    model.bone(name, parent, scaledPivot, scaledDims, scaledAnchor, (dst) => {
      const g = new dst.constructor(dims[0], dims[1], dims[2], {
        voxelSizeMeters: SOURCE_VOXEL_SIZE,
        materialKeys: dst.materialKeys,
      });
      sculptFn(createSculptHelpers(g, lo[0], lo[1], lo[2]));
      upsampleVoxelGrid(g, dst);
    });
  };
}

function attachGarmentToBone(handle, boneName, lo, hi, lodStep, sculptFn, runtimeWearables) {
  const node = handle.joints[boneName];
  if (!node || !Array.isArray(node.buffers)) return;
  const pivot = node.origin;
  const dims = [hi[0] - lo[0] + 1, hi[1] - lo[1] + 1, hi[2] - lo[2] + 1];
  const scaledDims = dims.map((v) => Math.max(1, Math.round(v * VOXEL_RESCALE)));
  const anchor = [
    pivot[0] - Math.round(lo[0] * VOXEL_RESCALE),
    pivot[1] - Math.round(lo[1] * VOXEL_RESCALE),
    pivot[2] - Math.round(lo[2] * VOXEL_RESCALE),
  ];
  const srcGrid = grid(dims[0], dims[1], dims[2], SOURCE_VOXEL_SIZE);
  sculptFn(createSculptHelpers(srcGrid, lo[0], lo[1], lo[2]));
  const rawGrid = grid(scaledDims[0], scaledDims[1], scaledDims[2], VOXEL_SIZE);
  upsampleVoxelGrid(srcGrid, rawGrid);
  const step = lodStep > 1 ? lodStep : 1;
  const meshGrid = step === 1 ? rawGrid : rawGrid.downsample(step);
  const mesh = meshGrid.meshWithBakedAO();
  const occupiedLo = [Infinity, Infinity, Infinity];
  for (let i = 0; i < meshGrid.cells.length; i += 1) {
    if (meshGrid.cells[i]) {
      occupiedLo[0] = Math.min(occupiedLo[0], i % meshGrid.dimX);
      occupiedLo[1] = Math.min(occupiedLo[1], Math.floor(i / meshGrid._strideY));
      occupiedLo[2] = Math.min(occupiedLo[2], Math.floor(i / meshGrid.dimX) % meshGrid.dimZ);
    }
  }
  const axes = ['x', 'y', 'z'];
  for (let i = 0; i < 3; i += 1) {
    const delta = (occupiedLo[i] * step - anchor[i]) * VOXEL_SIZE - mesh.bounds.min[axes[i]];
    for (const buf of mesh.buffers) {
      for (let j = i; j < buf.positions.length; j += 3) buf.positions[j] += delta;
    }
  }
  const garmentBuffers = [];
  for (const buf of mesh.buffers) {
    buf.isGarment = true;
    buf.garmentId = garmentMeta.id;
    buf.parentBone = boneName;
    node.buffers.push(buf);
    garmentBuffers.push(buf);
  }
  if (handle.stats && mesh.stats) {
    for (const key of ['vertexCount', 'triangleCount', 'drawCalls', 'solidVoxels']) {
      if (typeof handle.stats[key] === 'number' && typeof mesh.stats[key] === 'number') {
        handle.stats[key] += mesh.stats[key];
      }
    }
  }
  const spec = wearableParts[boneName] || {};
  runtimeWearables[boneName] = Object.freeze({
    ...spec,
    bone: boneName,
    buffers: Object.freeze(garmentBuffers),
    vertexCount: mesh.stats?.vertexCount ?? 0,
    solidVoxels: mesh.stats?.solidVoxels ?? 0,
    materialKeys: Object.freeze(garmentBuffers.map((b) => b.materialKey)),
  });
}

function buildThreeSceneGraph(handle, THREE) {
  if (!THREE || typeof THREE.Group !== 'function') return null;
  const matCache = new Map();
  const getMaterial = (matKey) => {
    if (matCache.has(matKey)) return matCache.get(matKey);
    const isEye = matKey === 'eye_cornea';
    const isMetal = matKey === 'forged_metal';
    const mat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: isEye ? 0.14 : isMetal ? 0.35 : matKey === 'skin_living' ? 0.62 : 0.78,
      metalness: isMetal ? 0.75 : 0.04,
      name: matKey,
    });
    mat.userData = { materialKey: matKey };
    matCache.set(matKey, mat);
    return mat;
  };
  const groupByBone = new Map();
  const buildNode = (node) => {
    const grp = new THREE.Group();
    grp.name = node.name;
    grp.position.set(node.pivotLocal.x, node.pivotLocal.y, node.pivotLocal.z);
    grp.userData = { boneName: node.name };
    for (const buf of node.buffers || []) {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(buf.positions, 3));
      geo.setAttribute('normal', new THREE.BufferAttribute(buf.normals, 3));
      geo.setAttribute('color', new THREE.BufferAttribute(buf.colors, 3));
      if (buf.indices) geo.setIndex(new THREE.BufferAttribute(buf.indices, 1));
      const m = new THREE.Mesh(geo, getMaterial(buf.materialKey));
      m.name = `${node.name}_${buf.isGarment ? 'garment_' : ''}${buf.materialKey}`;
      m.userData = {
        materialKey: buf.materialKey,
        isGarment: Boolean(buf.isGarment),
        parentBone: node.name,
      };
      grp.add(m);
    }
    for (const child of node.children || []) {
      grp.add(buildNode(child));
    }
    groupByBone.set(node.name, grp);
    return grp;
  };
  const threeRoot = buildNode(handle.joints.root);
  threeRoot.name = ASSET_ID;
  return { threeRoot, groupByBone };
}

/* ==========================================================================
 * HUMAN ANATOMY PROFILE FUNCTIONS (VOXEL SPACE, Y = 0..98)
 * ========================================================================== */

function pelvisProfile(y) {
  const t = Math.max(0, Math.min(1, (y - 45) / 10));
  return [0, -0.3 + t * 0.3, 8.6 - t * 1.1, 5.2 - t * 0.5];
}

function spineProfile(y) {
  const t = Math.max(0, Math.min(1, (y - 54) / 11));
  return [0, 0.0, 7.4 + t * 1.2, 4.6 + t * 0.7];
}

function chestProfile(y) {
  const t = Math.max(0, Math.min(1, (y - 64) / 15));
  const rx = t < 0.7 ? 8.6 + (t / 0.7) * 1.8 : 10.4 - ((t - 0.7) / 0.3) * 4.2;
  const rz = t < 0.65 ? 5.2 + (t / 0.65) * 0.8 : 6.0 - ((t - 0.65) / 0.35) * 2.0;
  return [0, 0.2, rx, rz];
}

function thighProfile(s) {
  return (y) => {
    const t = Math.max(0, Math.min(1, (y - 26) / 22));
    return [s * 6, 0.2 - (1 - t) * 0.2, 2.9 + t * 1.1, 3.0 + t * 1.2];
  };
}

function shinProfile(s) {
  return (y) => {
    const t = Math.max(0, Math.min(1, (y - 5) / 21));
    const calf = Math.sin(t * Math.PI) * 0.85;
    return [s * 6, -0.3 * calf, 2.0 + t * 0.85 + calf * 0.55, 2.1 + t * 0.8 + calf * 0.75];
  };
}

function upperArmProfile(s) {
  return (y) => {
    const t = Math.max(0, Math.min(1, (y - 62) / 14));
    return [s * (12.8 - t * 0.8), 0, 2.3 + t * 0.65, 2.4 + t * 0.65];
  };
}

function forearmProfile(s) {
  return (y) => {
    const t = Math.max(0, Math.min(1, (y - 49) / 13));
    return [s * 13, 0.2 * (1 - t), 1.9 + t * 0.45, 1.85 + t * 0.45];
  };
}

function bodySkinColor(x, y, z) {
  if (z <= -3) return skinShade(x, y, z);
  if (z >= 3) return skinBase(x, y, z);
  return skinWarm(x, y, z);
}

/* ==========================================================================
 * HUMAN ANIMATION SOLVER (ARMS, LEGS, FACIAL BLINK & GARMENT CO-MOVEMENT)
 * ========================================================================== */

function solveHeroMotion(n, t, clip) {
  const c = String(clip || 'idle').toLowerCase();
  const key = n.name;
  const r = n.rotation;
  const blink = Math.sin(t * 0.9) > 0.96 ? 0.42 : 0;

  if (key === 'eyelid_L' || key === 'eyelid_R') {
    r.x = c === 'sleep' ? 0.46 : blink;
    return;
  }
  if (key === 'brow_L' || key === 'brow_R') {
    r.z = c === 'attack' ? (key === 'brow_L' ? -0.14 : 0.14) : 0.03 * Math.sin(t * 1.4);
    return;
  }
  if (key === 'jaw') {
    r.x = c === 'attack' ? 0.14 * Math.max(0, Math.sin(t * 8)) : 0.02 * Math.max(0, Math.sin(t * 1.2));
    return;
  }

  if (c === 'walk' || c === 'run') {
    const freq = c === 'run' ? 9.5 : 5.6;
    const amp = c === 'run' ? 0.72 : 0.44;
    const s = Math.sin(t * freq);
    const armAmp = c === 'run' ? 0.78 : 0.42;
    if (key === 'thigh_L') r.x += amp * s;
    else if (key === 'thigh_R') r.x -= amp * s;
    else if (key === 'shin_L') r.x += Math.max(0, -s) * (c === 'run' ? 1.05 : 0.55);
    else if (key === 'shin_R') r.x += Math.max(0, s) * (c === 'run' ? 1.05 : 0.55);
    else if (key === 'upper_arm_L') r.x -= armAmp * s;
    else if (key === 'upper_arm_R') r.x += armAmp * s;
    else if (key === 'forearm_L') r.x -= c === 'run' ? 0.85 : 0.25 + 0.18 * Math.max(0, -s);
    else if (key === 'forearm_R') r.x -= c === 'run' ? 0.85 : 0.25 + 0.18 * Math.max(0, s);
    else if (key === 'chest') r.y += 0.12 * s;
    else if (key === 'spine') r.x += c === 'run' ? 0.16 : 0.05;
  } else if (c === 'attack') {
    const swing = Math.sin(t * 7.5);
    if (key === 'upper_arm_R') {
      r.x -= 1.35 + 0.65 * swing;
      r.z += 0.24;
    } else if (key === 'forearm_R') {
      r.x -= 0.55;
    } else if (key === 'upper_arm_L') {
      r.x -= 0.52;
      r.z -= 0.22;
    } else if (key === 'chest') {
      r.y -= 0.28 * swing;
    } else if (key === 'thigh_L') {
      r.x -= 0.22;
    } else if (key === 'thigh_R') {
      r.x += 0.22;
    }
  } else if (c === 'sleep') {
    if (key === 'pelvis') r.x += 0.22;
    else if (key === 'head') r.x += 0.24;
    else if (key === 'upper_arm_L' || key === 'upper_arm_R') r.x -= 0.18;
  } else {
    const breath = Math.sin(t * 2.1);
    if (key === 'chest') r.x += 0.02 * breath;
    else if (key === 'upper_arm_L') r.z -= 0.06 + 0.02 * breath;
    else if (key === 'upper_arm_R') r.z += 0.06 + 0.02 * breath;
    else if (key === 'head') r.y += 0.06 * Math.sin(t * 0.8);
  }
}

/* ==========================================================================
 * MAIN RIG & GARMENT BUILDER
 * ========================================================================== */

export function buildVisual(ctx = {}) {
  const lodLevel = Number(ctx.lodLevel ?? (ctx.lod === 'LOD1' ? 1 : 0)) >= 1 ? 1 : 0;
  const lodStep = lodLevel >= 1 ? 2 : 1;

  const model = rig(ASSET_ID, VOXEL_SIZE, 'biped', { ...ctx, lodLevel }, {
    lodStep: 2,
    limits: HERO_JOINT_LIMITS,
    motionProfile: MOTION_PROFILE,
    motionFit: ctx.motionFit ?? motionFit,
    availableActions: AVAILABLE_ACTIONS,
    solve: solveHeroMotion,
  });

  const part = makePart(model);

  // 1. Pelvis (y = 45..55)
  part('pelvis', 'root', [0, 49, 0], [-10, 44, -7], [10, 56, 7], (s) => {
    s.loftY(45, 55, pelvisProfile, bodySkinColor, 'skin_living');
  });

  // 2. Spine / Waist (y = 54..65)
  part('spine', 'pelvis', [0, 55, 0], [-10, 53, -7], [10, 66, 7], (s) => {
    s.loftY(54, 65, spineProfile, bodySkinColor, 'skin_living');
  });

  // 3. Chest / Torso (y = 64..78, clamped beneath tunic shoulder yoke so zero skin clips through shirt)
  part('chest', 'spine', [0, 65, 0], [-12, 63, -8], [12, 80, 8], (s) => {
    s.loftY(64, 78, chestProfile, bodySkinColor, 'skin_living');
    // Sculpted pectorals & recessed inner clavicle contour strictly inside tunic neckline
    for (const side of [-1, 1]) {
      s.ellipsoid(side * 4.2, 72.5, 4.4, 3.6, 2.8, 2.2, bodySkinColor, 'skin_living');
      s.ellipsoid(side * 3.6, 76.0, 2.0, 2.4, 1.0, 1.2, skinBase, 'skin_living');
    }
  });

  // 4. Bare Neck (y = 78..84, preserved visible, natural sturdy cervical proportions)
  part('neck', 'chest', [0, 79, 0], [-5, 78, -5], [5, 85, 5], (s) => {
    s.loftY(78, 84, (y) => [0, 0.1, 3.6 - (y - 78) * 0.06, 3.4 - (y - 78) * 0.03], bodySkinColor, 'skin_living');
  });

  // 5. Sculpted Bare Head (y = 83..98, preserved visible)
  part('head', 'neck', [0, 84, 0], [-8, 83, -7], [8, 98, 8], (s) => {
    // Cranium & facial mass
    s.ellipsoid(0, 90.8, 0.2, 5.4, 6.4, 5.8, bodySkinColor, 'skin_living');
    // Cheekbones & malar contour
    for (const side of [-1, 1]) {
      s.ellipsoid(side * 3.4, 88.8, 4.2, 1.8, 1.4, 1.6, skinBase, 'skin_living');
      // Sculpted bilateral ears
      s.ellipsoid(side * 5.6, 89.8, -0.2, 1.1, 2.0, 1.4, skinWarm, 'skin_living');
      s.set(side * 6, 90, 0, skinShade, 'skin_living');
    }
    // Option B recessed orbital eye sockets: solid dark backing, 1-voxel brow overhang,
    // layered eye_cornea inside socket bounds, and hard-edge eyelid_skin rim
    for (const side of [-1, 1]) {
      s.clear(side * 2, 90, 6);
      s.clear(side * 3, 90, 6);
      s.clear(side * 2, 91, 6);
      s.clear(side * 3, 91, 6);
      s.clear(side * 2, 90, 5);
      s.clear(side * 3, 90, 5);
      s.clear(side * 2, 91, 5);
      s.clear(side * 3, 91, 5);
      // Solid dark orbital backing behind eye plane & upper lid socket recess (zero z-fight with eyelid_L/R)
      s.box(side * 2, 90, 4, side * 3, 91, 4, 0x261d1a, 'skin_living');
      s.clear(side * 2, 92, 5);
      s.clear(side * 3, 92, 5);
      s.clear(side * 2, 92, 6);
      s.clear(side * 3, 92, 6);
      s.box(side * 2, 92, 4, side * 3, 92, 4, skinShade, 'skin_living');
      // Eyeball cornea (sclera + iris + dark pupil + catchlight)
      s.set(side * 3, 90, 5, EYE_SCLERA_HEX, 'eye_cornea');
      s.set(side * 2, 90, 5, EYE_IRIS_HEX, 'eye_cornea');
      s.set(side * 2, 91, 5, EYE_PUPIL_HEX, 'eye_cornea');
      s.set(side * 3, 91, 5, 0xfefefe, 'eye_cornea');
      // Lower eyelid / orbital rim
      s.set(side * 2, 89, 5, EYELID_HEX, 'eyelid_skin');
      s.set(side * 3, 89, 5, EYELID_HEX, 'eyelid_skin');
    }
    // Sculpted nose bridge, tip & nostrils
    s.box(0, 88, 5, 0, 91, 6, skinBase, 'skin_living');
    s.set(0, 89, 7, skinBase, 'skin_living');
    s.set(-1, 88, 6, skinShade, 'skin_living');
    s.set(1, 88, 6, skinShade, 'skin_living');
    // Soft philtrum & upper lip contour (flush with facial curve)
    s.box(-1, 87, 5, 1, 87, 5, skinWarm, 'skin_living');
    // Layered short hair (crown, rounded tapered occiput/nape, sideburns)
    s.ellipsoid(0, 94.4, -0.4, 5.7, 3.3, 5.9, (x, y, z) => (y >= 96 ? hairHighlight(x, y, z) : hairMain(x, y, z)), 'hair_strand');
    s.ellipsoid(0, 92.2, -2.2, 5.3, 3.6, 3.6, hairShade, 'hair_strand');
    s.ellipsoid(0, 89.2, -2.8, 4.2, 2.3, 2.5, hairShade, 'hair_strand');
    for (const side of [-1, 1]) {
      s.box(side * 5, 90, -3, side * 5, 94, 2, hairMain, 'hair_strand');
    }
    // Soft rounded hairline sweep across forehead
    s.box(-4, 94, 4, 4, 95, 4, hairMain, 'hair_strand');
    s.box(-3, 94, 5, 3, 95, 5, (x, y, z) => (x >= -1 && x <= 2 ? hairHighlight(x, y, z) : hairMain(x, y, z)), 'hair_strand');
  });

  // 6. Articulated Jaw + Chin (child of head, smoothly rounded chin & flush lip line)
  part('jaw', 'head', [0, 86, 2], [-4, 83, 0], [4, 88, 6], (s) => {
    s.ellipsoid(0, 85.8, 2.2, 3.8, 2.2, 2.9, bodySkinColor, 'skin_living');
    s.ellipsoid(0, 84.8, 3.3, 2.2, 1.2, 1.5, skinBase, 'skin_living');
    s.box(-1, 86, 5, 1, 86, 5, lipTone, 'skin_living');
  });

  // 7-10. Bilateral Eyelids & Brows (resting upper lid sits at y = 92 brow-lid ledge, aligned to 2x2x2 block for LOD1 continuity)
  for (const [side, sgn] of [['L', -1], ['R', 1]]) {
    const ex0 = sgn < 0 ? -3 : 2;
    const ex1 = sgn < 0 ? -2 : 3;
    part(`eyelid_${side}`, 'head', [sgn * 2, 92, 5], [ex0, 92, 5], [ex1, 93, 6], (s) => {
      s.box(ex0, 92, 5, ex1, 92, 6, EYELID_HEX, 'eyelid_skin');
    });
    part(`brow_${side}`, 'head', [sgn * 2, 93, 5], [sgn < 0 ? -5 : 1, 92, 4], [sgn < 0 ? -1 : 5, 95, 6], (s) => {
      s.box(sgn * 1, 93, 5, sgn * 4, 94, 6, hairShade, 'hair_strand');
      s.box(sgn * 2, 93, 6, sgn * 3, 94, 6, hairMain, 'hair_strand');
    });
  }

  // 11-18. Bilateral Shoulders, Upper Arms, Forearms & Bare Hands
  for (const [side, sgn] of [['L', -1], ['R', 1]]) {
    const xLoArm = sgn < 0 ? -17 : 7;
    const xHiArm = sgn < 0 ? -7 : 17;

    part(`shoulder_${side}`, 'chest', [sgn * 10, 76, 0], [xLoArm, 72, -5], [xHiArm, 80, 5], (s) => {
      s.ellipsoid(sgn * 11, 75.2, 0, 3.0, 2.6, 3.0, bodySkinColor, 'skin_living');
    });

    part(`upper_arm_${side}`, `shoulder_${side}`, [sgn * 12, 75, 0], [xLoArm, 61, -5], [xHiArm, 77, 5], (s) => {
      s.loftY(62, 75, upperArmProfile(sgn), bodySkinColor, 'skin_living');
      s.ellipsoid(sgn * 13, 62, 0, 2.3, 2.2, 2.3, skinWarm, 'skin_living');
    });

    part(`forearm_${side}`, `upper_arm_${side}`, [sgn * 13, 62, 0], [xLoArm, 48, -4], [xHiArm, 64, 4], (s) => {
      s.loftY(49, 62, forearmProfile(sgn), bodySkinColor, 'skin_living');
    });

    // Bare sculpted hand (palm + thumb + fingers, preserved visible)
    part(`hand_${side}`, `forearm_${side}`, [sgn * 13, 49, 0], [xLoArm, 42, -3], [xHiArm, 50, 5], (s) => {
      s.ellipsoid(sgn * 13, 46.8, 0.3, 1.5, 2.2, 2.1, bodySkinColor, 'skin_living');
      // Four sculpted fingers
      for (const fz of [-1, 0, 1, 2]) {
        s.box(sgn * 13, 43, fz, sgn * 13, 45, fz, skinBase, 'skin_living');
      }
      // Opposable thumb on +Z inner side
      s.box(sgn * 12, 45, 2, sgn * 12, 47, 3, skinWarm, 'skin_living');
    });
  }

  // 19-24. Bilateral Thighs, Shins & Grounded Feet (y = 0)
  for (const [side, sgn] of [['L', -1], ['R', 1]]) {
    const xLoLeg = sgn < 0 ? -11 : 1;
    const xHiLeg = sgn < 0 ? -1 : 11;

    part(`thigh_${side}`, 'pelvis', [sgn * 6, 48, 0], [xLoLeg, 22, -6], [xHiLeg, 50, 6], (s) => {
      s.loftY(26, 48, thighProfile(sgn), bodySkinColor, 'skin_living');
      // 3-voxel rounded distal knee overlap cap so extreme knee flexion never exposes a gap
      s.ellipsoid(sgn * 6, 25.5, 0.4, 3.0, 3.2, 3.2, skinWarm, 'skin_living');
    });

    part(`shin_${side}`, `thigh_${side}`, [sgn * 6, 26, 0], [xLoLeg, 4, -6], [xHiLeg, 30, 6], (s) => {
      s.loftY(5, 26, shinProfile(sgn), bodySkinColor, 'skin_living');
      // 3-voxel rounded proximal knee overlap cap nested smoothly with thigh cap
      s.ellipsoid(sgn * 6, 26.5, 0.3, 2.9, 3.1, 3.1, skinWarm, 'skin_living');
    });

    part(`foot_${side}`, `shin_${side}`, [sgn * 6, 5, 0], [xLoLeg, 0, -4], [xHiLeg, 6, 9], (s) => {
      // Booted adventurer foot strictly grounded flush at y = 0
      s.box(sgn * 6 - 2, 0, -3, sgn * 6 + 2, 1, 7, bootSole, 'tanned_leather');
      s.box(sgn * 6 - 1, 0, 8, sgn * 6 + 1, 1, 8, bootSole, 'tanned_leather');
      s.ellipsoid(sgn * 6, 2.8, 1.5, 2.5, 2.0, 5.2, leatherDark, 'tanned_leather');
      s.ellipsoid(sgn * 6, 4.6, 0, 2.2, 1.8, 2.3, leatherMain, 'tanned_leather');
    });
  }

  const handle = model.complete();

  /* ========================================================================
   * PER-BONE OVERSIZED (+1..+2 VOXEL) ADVENTURER TUNIC & TROUSERS OVERLAY
   * Directly attached to human bones — ZERO separate garment bones!
   * HEAD, NECK, HAND_L, HAND_R remain completely bare & preserved.
   * ======================================================================== */
  const runtimeWearables = {};

  // A. Chest: Adventurer tunic bodice (+2 voxels) + 2-voxel folded V-collar + leather baldric
  attachGarmentToBone(handle, 'chest', [-13, 63, -9], [13, 80, 9], lodStep, (s) => {
    s.shellY(
      64,
      78,
      chestProfile,
      (y) => {
        const [cx, cz, rx, rz] = chestProfile(y);
        return [cx, cz, rx + 2.0, rz + 2.0];
      },
      (x, y, z) => {
        // Linen undershirt peeking at front V-neck opening
        if (z > 4 && y >= 74 && Math.abs(x) <= 2) return undershirtLinen(x, y, z);
        // Leather trim along collar & shoulder seams
        if (y >= 77) return tunicTrim(x, y, z);
        return (x + y) % 5 === 0 ? tunicFold(x, y, z) : tunicMain(x, y, z);
      },
      'woven_cloth',
    );
    // Solid tunic shoulder yoke sealing top of chest & collarbone around bare neck opening
    s.shellY(
      78,
      79,
      () => [0, 0.1, 3.9, 3.6],
      (y) => {
        const [cx, cz, rx, rz] = chestProfile(y);
        return [cx, cz, rx + 2.0, rz + 2.0];
      },
      (x, y, z) => (Math.abs(x) <= 5 ? tunicTrim(x, y, z) : tunicMain(x, y, z)),
      'woven_cloth',
    );
    // Genuine 2-voxel thick folded collar around neck base (y = 77..79, leaving neck bare)
    s.shellY(
      77,
      79,
      () => [0, 0.1, 3.9, 3.6],
      () => [0, 0.1, 6.0, 5.6],
      tunicTrim,
      'woven_cloth',
    );
    // Diagonal leather adventurer baldric strap + brass chest buckle
    for (let i = 0; i <= 12; i += 1) {
      const bx = -7 + Math.round((i / 12) * 14);
      const by = 77 - i;
      s.box(bx - 1, by, 6, bx + 1, by + 1, 7, leatherMain, 'tanned_leather');
      s.box(bx - 1, by, -7, bx + 1, by + 1, -6, leatherDark, 'tanned_leather');
    }
    s.box(1, 71, 7, 3, 73, 8, brassBuckle, 'forged_metal');
  }, runtimeWearables);

  // B. Spine: Tunic lower waist (+2 voxels) + thick leather belt + brass buckle + side pouch
  attachGarmentToBone(handle, 'spine', [-12, 53, -9], [12, 66, 9], lodStep, (s) => {
    s.shellY(
      54,
      65,
      spineProfile,
      (y) => {
        const [cx, cz, rx, rz] = spineProfile(y);
        return [cx, cz, rx + 2.0, rz + 2.0];
      },
      (x, y, z) => ((x + z) % 4 === 0 ? tunicFold(x, y, z) : tunicMain(x, y, z)),
      'woven_cloth',
    );
    // Thick adventurer leather belt (y = 54..57)
    s.shellY(
      54,
      57,
      spineProfile,
      (y) => {
        const [cx, cz, rx, rz] = spineProfile(y);
        return [cx, cz, rx + 2.4, rz + 2.4];
      },
      (x, y, z) => (y === 55 || y === 56 ? leatherMain(x, y, z) : leatherDark(x, y, z)),
      'tanned_leather',
    );
    // Brass belt buckle at front center
    s.box(-2, 54, 7, 2, 57, 8, brassBuckle, 'forged_metal');
    // Leather utility pouch on right hip
    s.box(8, 53, -1, 10, 57, 3, leatherTrim, 'tanned_leather');
  }, runtimeWearables);

  // C. Pelvis: Tunic flared lower hem (2-voxel folded edge) + wool trouser hips (+2 voxels)
  attachGarmentToBone(handle, 'pelvis', [-12, 44, -9], [12, 56, 9], lodStep, (s) => {
    // Wool trousers hip shell
    s.shellY(
      45,
      54,
      pelvisProfile,
      (y) => {
        const [cx, cz, rx, rz] = pelvisProfile(y);
        return [cx, cz, rx + 1.6, rz + 1.6];
      },
      (x, y, z) => (z < 0 ? trouserShade(x, y, z) : trouserMain(x, y, z)),
      'woven_cloth',
    );
    // Tunic lower peplum skirt with 2-voxel thick folded bottom hem (y = 47..55)
    s.shellY(
      47,
      55,
      (y) => {
        const [cx, cz, rx, rz] = pelvisProfile(y);
        return [cx, cz, rx + 1.0, rz + 1.0];
      },
      (y) => {
        const [cx, cz, rx, rz] = pelvisProfile(y);
        const flare = (55 - y) * 0.14;
        return [cx, cz, rx + 2.4 + flare, rz + 2.2 + flare];
      },
      (x, y, z) => (y <= 48 ? tunicTrim(x, y, z) : tunicMain(x, y, z)),
      'woven_cloth',
    );
  }, runtimeWearables);

  // D. Bilateral Upper Arms & Forearms: Oversized tunic sleeves + leather bracers (hands bare!)
  for (const [side, sgn] of [['L', -1], ['R', 1]]) {
    const xLoArm = sgn < 0 ? -19 : 7;
    const xHiArm = sgn < 0 ? -7 : 19;

    attachGarmentToBone(handle, `upper_arm_${side}`, [xLoArm, 61, -6], [xHiArm, 80, 6], lodStep, (s) => {
      const inner = upperArmProfile(sgn);
      s.shellY(
        62,
        77,
        inner,
        (y) => {
          const [cx, cz, rx, rz] = inner(y);
          return [cx, cz, rx + 2.0, rz + 2.0];
        },
        (x, y, z) => (y >= 75 ? leatherMain(x, y, z) : y <= 63 ? tunicTrim(x, y, z) : tunicMain(x, y, z)),
        'woven_cloth',
      );
      // Rounded tunic & leather shoulder sleeve cap sealing deltoid cleanly above shoulder_L/R
      s.ellipsoid(
        sgn * 11.4,
        76.0,
        0,
        4.2,
        3.2,
        4.2,
        (x, y, z) => (y >= 77 ? leatherMain(x, y, z) : tunicMain(x, y, z)),
        'woven_cloth',
      );
    }, runtimeWearables);

    attachGarmentToBone(handle, `forearm_${side}`, [xLoArm, 49, -6], [xHiArm, 63, 6], lodStep, (s) => {
      const inner = forearmProfile(sgn);
      // 2-voxel thick folded tunic cuff at upper forearm (y = 58..62)
      s.shellY(
        58,
        62,
        inner,
        (y) => {
          const [cx, cz, rx, rz] = inner(y);
          return [cx, cz, rx + 2.0, rz + 2.0];
        },
        (x, y, z) => (y <= 59 ? tunicTrim(x, y, z) : tunicMain(x, y, z)),
        'woven_cloth',
      );
      // Stitched leather bracer (y = 50..57, stopping cleanly above bare hand)
      s.shellY(
        50,
        57,
        inner,
        (y) => {
          const [cx, cz, rx, rz] = inner(y);
          return [cx, cz, rx + 1.8, rz + 1.8];
        },
        (x, y, z) => (y === 50 || y === 57 ? leatherTrim(x, y, z) : leatherMain(x, y, z)),
        'tanned_leather',
      );
      // Small brass bracer stud
      s.set(sgn * 16, 54, 0, brassBuckle, 'forged_metal');
    }, runtimeWearables);
  }

  // E. Bilateral Thighs & Shins: Oversized wool trousers (+2 voxels) + folded leather boot cuffs
  for (const [side, sgn] of [['L', -1], ['R', 1]]) {
    const xLoLeg = sgn < 0 ? -13 : 0;
    const xHiLeg = sgn < 0 ? 0 : 13;

    attachGarmentToBone(handle, `thigh_${side}`, [xLoLeg, 21, -8], [xHiLeg, 49, 8], lodStep, (s) => {
      const inner = thighProfile(sgn);
      s.shellY(
        26,
        48,
        inner,
        (y) => {
          const [cx, cz, rx, rz] = inner(y);
          return [cx, cz, rx + 2.0, rz + 2.0];
        },
        (x, y, z) => (y <= 29 && z > 1 ? trouserShade(x, y, z) : trouserMain(x, y, z)),
        'woven_cloth',
      );
      // Rounded 3-voxel trouser knee overlap cap extending below knee pivot (y = 22..26)
      s.ellipsoid(sgn * 6, 25.5, 0.4, 4.9, 3.5, 5.0, trouserShade, 'woven_cloth');
    }, runtimeWearables);

    attachGarmentToBone(handle, `shin_${side}`, [xLoLeg, 5, -7], [xHiLeg, 31, 7], lodStep, (s) => {
      const inner = shinProfile(sgn);
      // Wool trousers lower calf (y = 20..26)
      s.shellY(
        20,
        26,
        inner,
        (y) => {
          const [cx, cz, rx, rz] = inner(y);
          return [cx, cz, rx + 1.8, rz + 1.8];
        },
        trouserMain,
        'woven_cloth',
      );
      // Rounded 3-voxel upper-shin trouser overlap cap sealing the knee joint under extreme flexion (y = 26..30)
      s.ellipsoid(sgn * 6, 26.5, 0.3, 4.7, 3.4, 4.8, trouserMain, 'woven_cloth');
      // 2-voxel thick folded leather boot cuff (y = 17..20)
      s.shellY(
        17,
        20,
        inner,
        (y) => {
          const [cx, cz, rx, rz] = inner(y);
          return [cx, cz, rx + 2.2, rz + 2.2];
        },
        leatherTrim,
        'tanned_leather',
      );
      // Leather boot shaft (y = 6..16)
      s.shellY(
        6,
        16,
        inner,
        (y) => {
          const [cx, cz, rx, rz] = inner(y);
          return [cx, cz, rx + 1.6, rz + 1.6];
        },
        (x, y, z) => (y <= 8 ? leatherDark(x, y, z) : leatherMain(x, y, z)),
        'tanned_leather',
      );
      // Brass boot buckle on lateral cuff
      s.set(sgn * 10, 18, 1, brassBuckle, 'forged_metal');
    }, runtimeWearables);
  }

  const frozenWearables = Object.freeze(runtimeWearables);
  handle.lodLevel = lodLevel;
  handle.lodStep = lodStep;
  handle.availableActions = AVAILABLE_ACTIONS;
  handle.eyeProfile = eyeProfile;
  handle.intelligenceTier = intelligenceTier;
  handle.emergentActions = emergentActions;
  handle.garmentMeta = garmentMeta;
  handle.wearableParts = frozenWearables;

  if (ctx.THREE) {
    const builtThree = buildThreeSceneGraph(handle, ctx.THREE);
    if (builtThree) {
      handle.threeRoot = builtThree.threeRoot;
      handle.threeBones = builtThree.groupByBone;
    }
  }

  if (ctx.scope && typeof ctx.scope.onDispose === 'function' && !ctx.scope.disposed) {
    const rawDispose = handle.dispose.bind(handle);
    const cancel = ctx.scope.onDispose(rawDispose);
    handle.dispose = () => {
      cancel?.();
      rawDispose();
    };
  }
  return handle;
}

export function build(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.342, y: 0, z: -0.162 }),
  max: Object.freeze({ x: 0.342, y: 1.764, z: 0.162 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    id: `col_${ASSET_ID}`,
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: ASSET_ID,
    floorId: 0,
    revision: 1,
    tag: 'hero_hitbox',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  name: '标准体型冒险者英雄样板',
  nameEn: 'Standard 1.00 Sculpted Hero Avatar with Per-Bone Adventurer Garment',
  lore: '身高约1.76米的标准体型精雕人形英雄验证样板，具备24根标准骨骼、活眼语义材质与按人体同名骨骼分段套穿的加厚冒险者短袍与长裤。',
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'hero',
    'avatar',
    'humanoid',
    'standard_100',
    'sculpted_anatomy',
    'per_bone_garment',
    'adventurer_tunic',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  motionProfile: MOTION_PROFILE,
  motionFit,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile,
  eyeSockets,
  intelligenceTier,
  emergentActions,
  wearableParts,
  garmentMeta,
  creatureMeta: Object.freeze({
    rigCategory: 'biped',
    sizeTier: 'medium',
    bodyArchetype: BODY_ARCHETYPE,
    heightScale: HEIGHT_SCALE,
    girthScale: GIRTH_SCALE,
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    eyeProfile,
    eyeSockets,
    intelligenceTier,
    emergentActions,
    garmentMeta,
    bodyProfile: Object.freeze({
      raceId: ASSET_ID,
      stature: 1.764,
      footPlaneY: 0,
    }),
    colliders: COLLIDERS,
    animateStates: AVAILABLE_ACTIONS,
  }),
  createInstance() {
    return new ArticulatedCreatureSculptBase({
      id: ASSET_ENTRY.id,
      name: ASSET_ENTRY.name,
      nameEn: ASSET_ENTRY.nameEn,
      lore: ASSET_ENTRY.lore,
      tags: [...ASSET_ENTRY.tags],
      icon: `icon_${ASSET_ID}`,
      rigCategory: 'biped',
      voxelSize: VOXEL_SIZE,
      buildRigFn() {
        return buildVisual({ lodLevel: 0 });
      },
      animateRigFn(rigHandle, animState = 'idle', elapsed = 0) {
        if (rigHandle && typeof rigHandle.animate === 'function') {
          return rigHandle.animate(elapsed, animState);
        }
        return null;
      },
    });
  },
  buildVisual,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
