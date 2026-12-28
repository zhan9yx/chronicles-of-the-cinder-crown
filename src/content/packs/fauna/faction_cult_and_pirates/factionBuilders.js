/**
 * @file src/content/packs/fauna/faction_cult_and_pirates/factionBuilders.js
 * Shared pure-JS articulated humanoid sculpting helpers for
 * `pack_faction_cult_and_pirates` (Cinder Abyss Cultists and Black Sail Pirates).
 *
 * Guarantees:
 * - Zero `three` imports (pure data / VoxelCraftGrid + VoxelV3RigKernel only).
 * - Zero matte fallback or `unknown_solid` leaks across every voxel helper.
 * - Zero deprecated BotW clip overrides or duplicate high-tier variant tables.
 * - Canonical humanoid 12-bone skeleton (`hips`, `spine`, `chest`, `head`,
 *   `arm_l`, `forearm_l`, `arm_r`, `forearm_r`, `leg_l`, `shin_l`, `leg_r`, `shin_r`)
 *   mapped natively by `MotionProgramV2` and `godot/scripts/creature_animator.gd`.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { createDefaultHumanoidExpressionSpec } from '../../shared/FacialExpressionContract.js';

export const PACK_ID = 'pack_faction_cult_and_pirates';
export const VOXEL_SIZE = 0.016;

export const CANONICAL_HUMANOID_BONE_NAMES = Object.freeze([
  'hips',
  'spine',
  'chest',
  'head',
  'arm_l',
  'forearm_l',
  'arm_r',
  'forearm_r',
  'leg_l',
  'shin_l',
  'leg_r',
  'shin_r',
]);

export const CANONICAL_SEMANTIC_MATS = Object.freeze(new Set([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'tile',
  'thatch',
  'metal',
  'forged_metal',
  'brass',
  'iron',
  'fabric',
  'silk',
  'fur',
  'feather',
  'scale',
  'glass',
  'emissive_rune',
  'foliage',
  'soil',
  'sand',
  'ice',
  'snow',
  'glaze',
  'endgrain',
  'eye_cornea',
  'eyelid_skin',
  'skin_living',
  'eye_luminous',
]));

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'prowl',
  'backstep',
  'attack_claw_l',
  'attack_claw_r',
  'attack_charge',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

export const EMERGENT_PRIMITIVES = Object.freeze(['doze', 'sleep', 'flee_panic']);

export const FACTION_JOINT_LIMITS = Object.freeze({
  hips: jointLimits('hips', true),
  spine: jointLimits('spine', false, { rx: [-0.20, 0.22], ry: [-0.26, 0.26], rz: [-0.14, 0.14], bend: 0.26 }),
  chest: jointLimits('torso', false, { rx: [-0.20, 0.24], ry: [-0.28, 0.28], rz: [-0.16, 0.16], bend: 0.28 }),
  head: jointLimits('head', false, { rx: [-0.34, 0.38], ry: [-0.46, 0.46], rz: [-0.22, 0.22], bend: 0.42 }),
  arm_l: jointLimits('shoulder', false, { rx: [-1.18, 0.90], ry: [-0.42, 0.42], rz: [-0.62, 0.28] }),
  arm_r: jointLimits('shoulder', false, { rx: [-1.18, 0.90], ry: [-0.42, 0.42], rz: [-0.28, 0.62] }),
  forearm_l: jointLimits('elbow', false, { rx: [-1.25, 0.14], ry: [-0.20, 0.20], rz: [-0.14, 0.14] }),
  forearm_r: jointLimits('elbow', false, { rx: [-1.25, 0.14], ry: [-0.20, 0.20], rz: [-0.14, 0.14] }),
  leg_l: jointLimits('hip', false, { rx: [-0.82, 0.78], ry: [-0.18, 0.18], rz: [-0.20, 0.14] }),
  leg_r: jointLimits('hip', false, { rx: [-0.82, 0.78], ry: [-0.18, 0.18], rz: [-0.14, 0.20] }),
  shin_l: jointLimits('knee', false, { rx: [0, 1.05], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  shin_r: jointLimits('knee', false, { rx: [0, 1.05], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export function hash3(x, y, z) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function mixHex(a, b, t) {
  const k = t < 0 ? 0 : t > 1 ? 1 : t;
  const ar = (a >> 16) & 255;
  const ag = (a >> 8) & 255;
  const ab = a & 255;
  const br = (b >> 16) & 255;
  const bg = (b >> 8) & 255;
  const bb = b & 255;
  return (
    (Math.round(ar + (br - ar) * k) << 16) |
    (Math.round(ag + (bg - ag) * k) << 8) |
    Math.round(ab + (bb - ab) * k)
  );
}

export function evalColor(c, x, y, z) {
  if (c == null || c === 0) return null;
  const v = typeof c === 'function' ? c(x, y, z) : c;
  if (v == null || v === 0) return null;
  return v;
}

export function resolveSafeMat(mat, fallback = 'fabric') {
  if (typeof mat === 'string' && CANONICAL_SEMANTIC_MATS.has(mat)) {
    return mat;
  }
  if (mat === 'leather' || mat === 'hide' || mat === 'pelt') return 'fur';
  if (mat === 'cloth' || mat === 'wool' || mat === 'linen') return 'fabric';
  if (mat === 'bronze' || mat === 'copper' || mat === 'gold') return 'brass';
  if (mat === 'steel' || mat === 'blackiron') return 'iron';
  if (mat === 'metallic_forged') return 'forged_metal';
  if (mat === 'basalt') return 'stone';
  if (mat === 'skin' || mat === 'flesh_living') return 'skin_living';
  return CANONICAL_SEMANTIC_MATS.has(fallback) ? fallback : 'fabric';
}

export function createFactionMotionProfile({
  idle = 'guard',
  strideHz = 1.54,
  sway = 0.044,
  attackStyle = 'nimble_stab',
  nightGlow = 0.0,
  moodTint = 'hazel',
} = {}) {
  return Object.freeze({
    archetype: 'biped',
    idle,
    strideHz,
    sway,
    lateral: 0.02,
    counter: 0.088,
    tailLag: 0.25,
    crestLag: 0.18,
    breathHz: 0.40,
    breath: 0.008,
    curiosity: 0.22,
    windup: 0.28,
    strike: 0.15,
    recovery: 0.34,
    anatomicalPreset: 'humanoid',
    bendSign: 1,
    attackStyle,
    intelligenceTier: 'High',
    emergentActions: Object.freeze(['yawn', 'doze', 'flee_panic']),
    eyeProfile: Object.freeze({
      pupilShape: 'Round',
      nocturnalDilate: 0.25,
      nightGlow,
      moodTint,
    }),
  });
}

export function createFactionMotionFit({
  kneeY = 26,
  handLocalY = -17,
  handLocalZ = 5,
  faceLocalY = 8,
  faceLocalZ = 8,
  backLocalY = 12,
  backLocalZ = -7,
  vs = VOXEL_SIZE,
} = {}) {
  return Object.freeze({
    version: 1,
    preset: 'humanoid',
    bendSign: Object.freeze({ L: 1, R: 1 }),
    contacts: Object.freeze([
      Object.freeze({
        id: 'L',
        chain: Object.freeze(['leg_l', 'shin_l']),
        at: Object.freeze([0, -kneeY * vs, 2.0 * vs]),
        up: UP_VEC,
        forward: FWD_VEC,
      }),
      Object.freeze({
        id: 'R',
        chain: Object.freeze(['leg_r', 'shin_r']),
        at: Object.freeze([0, -kneeY * vs, 2.0 * vs]),
        up: UP_VEC,
        forward: FWD_VEC,
      }),
    ]),
    anchors: Object.freeze([
      Object.freeze({
        id: 'muzzle',
        bone: 'head',
        at: Object.freeze([0, faceLocalY * vs, faceLocalZ * vs]),
        up: UP_VEC,
        forward: FWD_VEC,
      }),
      Object.freeze({
        id: 'back',
        bone: 'chest',
        at: Object.freeze([0, backLocalY * vs, backLocalZ * vs]),
        up: UP_VEC,
        forward: FWD_VEC,
      }),
      Object.freeze({
        id: 'seat',
        bone: 'hips',
        at: Object.freeze([0, -2.0 * vs, 0]),
        up: UP_VEC,
        forward: FWD_VEC,
      }),
      Object.freeze({
        id: 'hand_l',
        bone: 'forearm_l',
        at: Object.freeze([0, handLocalY * vs, handLocalZ * vs]),
        up: UP_VEC,
        forward: FWD_VEC,
      }),
      Object.freeze({
        id: 'hand_r',
        bone: 'forearm_r',
        at: Object.freeze([0, handLocalY * vs, handLocalZ * vs]),
        up: UP_VEC,
        forward: FWD_VEC,
      }),
    ]),
  });
}

export function makeFactionPartSculptor(boneFn) {
  boneFn('root', null, [0, 0, 0]);
  return (name, parent, pivot, lo, hi, draw, defaultMat = 'fabric') => {
    const safeDefault = resolveSafeMat(defaultMat, 'fabric');
    const dims = lo.map((n, i) => Math.round(hi[i] - n + 1));
    if (dims.some((n) => n < 2 || n > 256)) {
      throw RangeError(`Invalid bone grid dims for ${name}: ${JSON.stringify(dims)}`);
    }
    const anchor = pivot.map((v, i) => v - lo[i]);
    boneFn(name, parent, pivot, dims, anchor, (g) => {
      const [ox, oy, oz] = lo;

      const setSafe = (x, y, z, color, matKey = safeDefault) => {
        const ix = Math.round(x);
        const iy = Math.round(y);
        const iz = Math.round(z);
        if (ix < lo[0] || ix > hi[0] || iy < lo[1] || iy > hi[1] || iz < lo[2] || iz > hi[2]) return;
        const hex = evalColor(color, ix, iy, iz);
        if (hex == null) return;
        g.set(ix - ox, iy - oy, iz - oz, hex, resolveSafeMat(matKey, safeDefault));
      };

      const clearPoint = (x, y, z) => {
        const ix = Math.round(x);
        const iy = Math.round(y);
        const iz = Math.round(z);
        if (ix < lo[0] || ix > hi[0] || iy < lo[1] || iy > hi[1] || iz < lo[2] || iz > hi[2]) return;
        g.clear(ix - ox, iy - oy, iz - oz);
      };

      const box = (x0, y0, z0, x1, y1, z1, colFn, matKey = safeDefault) => {
        const ix0 = Math.round(Math.min(x0, x1));
        const ix1 = Math.round(Math.max(x0, x1));
        const iy0 = Math.round(Math.min(y0, y1));
        const iy1 = Math.round(Math.max(y0, y1));
        const iz0 = Math.round(Math.min(z0, z1));
        const iz1 = Math.round(Math.max(z0, z1));
        for (let y = iy0; y <= iy1; y += 1) {
          for (let z = iz0; z <= iz1; z += 1) {
            for (let x = ix0; x <= ix1; x += 1) {
              const res = typeof colFn === 'function' ? colFn(x, y, z) : colFn;
              if (res == null || res === 0) continue;
              if (Array.isArray(res)) setSafe(x, y, z, res[0], res[1] ?? matKey);
              else setSafe(x, y, z, res, matKey);
            }
          }
        }
      };

      const rod = (nodes, color, matKey = safeDefault, stepsPerSeg = 32) => {
        const resolvedMat = resolveSafeMat(matKey, safeDefault);
        const fn = typeof color === 'function'
          ? (lx, ly, lz) => evalColor(color, lx + ox, ly + oy, lz + oz) ?? 0x3b3532
          : null;
        g.sculptTaperedSpine(
          nodes.map(([x, y, z, r]) => ({ x: x - ox, y: y - oy, z: z - oz, r })),
          {
            color: typeof color === 'number' && color !== 0 ? color : 0x3b3532,
            colorFn: fn,
            matKey: resolvedMat,
            stepsPerSeg,
          },
        );
      };

      const loftSuper = (y0, y1, profileFn, colFn, matKey = safeDefault) => {
        const iy0 = Math.round(y0);
        const iy1 = Math.round(y1);
        for (let y = iy0; y <= iy1; y += 1) {
          const p = profileFn(y, iy1 > iy0 ? (y - iy0) / (iy1 - iy0) : 0);
          if (!p) continue;
          const cx = p.cx ?? 0;
          const cz = p.cz ?? 0;
          const rx = Math.max(0.5, p.rx);
          const rz = Math.max(0.5, p.rz);
          const pow = p.pow ?? 2.35;
          const inner = p.inner ?? 0;
          const minX = Math.floor(cx - rx - 0.5);
          const maxX = Math.ceil(cx + rx + 0.5);
          const minZ = Math.floor(cz - rz - 0.5);
          const maxZ = Math.ceil(cz + rz + 0.5);
          for (let z = minZ; z <= maxZ; z += 1) {
            for (let x = minX; x <= maxX; x += 1) {
              const nx = Math.abs((x - cx) / rx);
              const nz = Math.abs((z - cz) / rz);
              const d = Math.pow(nx, pow) + Math.pow(nz, pow);
              if (d > 1.0) continue;
              if (inner > 0 && d < Math.pow(inner, pow)) continue;
              const edge = Math.pow(d, 1 / pow);
              const res = typeof colFn === 'function' ? colFn(x, y, z, edge, Math.atan2(z - cz, x - cx)) : colFn;
              if (res == null || res === 0) continue;
              if (Array.isArray(res)) setSafe(x, y, z, res[0], res[1] ?? matKey);
              else setSafe(x, y, z, res, matKey);
            }
          }
        }
      };

      const ellipsoid = (cx, cy, cz, rx, ry, rz, colFn, matKey = safeDefault, inner = 0) => {
        const minX = Math.floor(cx - rx - 0.5);
        const maxX = Math.ceil(cx + rx + 0.5);
        const minY = Math.floor(cy - ry - 0.5);
        const maxY = Math.ceil(cy + ry + 0.5);
        const minZ = Math.floor(cz - rz - 0.5);
        const maxZ = Math.ceil(cz + rz + 0.5);
        const inner2 = inner * inner;
        for (let y = minY; y <= maxY; y += 1) {
          for (let z = minZ; z <= maxZ; z += 1) {
            for (let x = minX; x <= maxX; x += 1) {
              const dx = (x - cx) / rx;
              const dy = (y - cy) / ry;
              const dz = (z - cz) / rz;
              const d2 = dx * dx + dy * dy + dz * dz;
              if (d2 > 1.0) continue;
              if (inner > 0 && d2 < inner2) continue;
              const res = typeof colFn === 'function' ? colFn(x, y, z, Math.sqrt(d2)) : colFn;
              if (res == null || res === 0) continue;
              if (Array.isArray(res)) setSafe(x, y, z, res[0], res[1] ?? matKey);
              else setSafe(x, y, z, res, matKey);
            }
          }
        }
      };

      const line = (pts, colFn, radius = 0.8, matKey = safeDefault) => {
        for (let i = 1; i < pts.length; i += 1) {
          const [x0, y0, z0] = pts[i - 1];
          const [x1, y1, z1] = pts[i];
          const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)) * 1.5));
          for (let s = 0; s <= steps; s += 1) {
            const t = s / steps;
            const px = x0 + (x1 - x0) * t;
            const py = y0 + (y1 - y0) * t;
            const pz = z0 + (z1 - z0) * t;
            if (radius <= 0.6) {
              setSafe(px, py, pz, colFn, matKey);
            } else {
              const r = Math.max(0.5, radius);
              ellipsoid(px, py, pz, r, r, r, colFn, matKey);
            }
          }
        }
      };

      draw({ g, point: setSafe, clearPoint, box, rod, loftSuper, ellipsoid, line });
    });
  };
}

export function drawGroundedBoot(helpers, {
  cx,
  zBias = 1.0,
  height = 19,
  bootCol,
  soleCol,
  cuffCol,
  buckleCol = null,
  buckleMat = 'fur',
  bootMat = 'fur',
  flaredCuff = true,
  toeCapCol = null,
  toeCapMat = bootMat,
}) {
  const { loftSuper, box, point } = helpers;
  // 2-voxel grounded flat sole at y = 0..1 so both LOD0 and LOD1 keep minY === 0.0000
  loftSuper(
    0,
    1,
    () => ({ cx, cz: 1.8 + zBias, rx: 3.3, rz: 5.5, pow: 2.5 }),
    soleCol,
    bootMat,
  );
  // Sculpted vamp + heel + toe box (y = 2..6)
  loftSuper(
    2,
    6,
    (y) => {
      const t = (y - 2) / 4;
      return {
        cx,
        cz: 1.7 + zBias - t * 1.4,
        rx: 3.2 - t * 0.25,
        rz: 5.2 - t * 1.7,
        pow: 2.4,
      };
    },
    (x, y, z) => {
      if (y === 2 && z < -2 + zBias) return soleCol;
      if (toeCapCol && z >= 4.2 + zBias && y <= 4) return [toeCapCol(x, y, z), toeCapMat];
      return bootCol(x, y, z);
    },
    bootMat,
  );
  // Lower shaft rising over ankle (y = 6..height-4)
  const cuffStart = Math.max(8, height - 4);
  loftSuper(
    6,
    cuffStart - 1,
    (y) => {
      const t = (y - 6) / Math.max(1, cuffStart - 6);
      return {
        cx,
        cz: 0.2 + zBias * 0.35,
        rx: 2.7 + t * 0.55,
        rz: 2.95 + t * 0.55,
        pow: 2.25,
      };
    },
    bootCol,
    bootMat,
  );
  // Turned-down or strapped boot cuff (y = cuffStart..height)
  loftSuper(
    cuffStart,
    height,
    (y) => {
      const t = (y - cuffStart) / Math.max(1, height - cuffStart);
      const flare = flaredCuff ? 0.85 + 0.35 * t : 0.45;
      return {
        cx,
        cz: 0.2 + zBias * 0.35,
        rx: 3.35 + flare,
        rz: 3.55 + flare,
        pow: 2.3,
      };
    },
    (x, y, z) => (y === cuffStart ? soleCol : cuffCol(x, y, z)),
    bootMat,
  );
  if (buckleCol) {
    const bx = cx >= 0 ? cx + 3 : cx - 3;
    box(bx, cuffStart + 1, 0, bx, cuffStart + 2, 1, buckleCol, buckleMat);
    box(cx - 1, 5, 4 + zBias, cx + 1, 6, 4 + zBias, buckleCol, buckleMat);
  }
  // Ensure inner rear heel stays grounded solid across y = 0..1
  box(cx - 2, 0, -2 + zBias, cx + 2, 1, 0 + zBias, soleCol, bootMat);
  point(cx, 0, 5 + zBias, soleCol, bootMat);
}

export function drawPaintedEyePair(point, {
  eyeY = 95,
  eyeZ = 6,
  spread = 2.5,
  whiteCol = 0xeae4d8,
  irisCol = 0x3b2f28,
  lashCol = 0x1e1918,
  skinMat = 'skin_living',
  eyeMat = skinMat,
  patchLeft = false,
  patchCol = 0x1a1719,
  patchMat = 'skin_living',
  glowCol = null,
}) {
  const xl = -Math.round(spread);
  const xr = Math.round(spread);
  for (const [side, ex] of [['L', xl], ['R', xr]]) {
    if (patchLeft && side === 'L') {
      for (let dy = -1; dy <= 1; dy += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          point(ex + dx, eyeY + dy, eyeZ, patchCol, patchMat);
          point(ex + dx, eyeY + dy, eyeZ + 1, patchCol, patchMat);
        }
      }
      continue;
    }
    // 2-voxel deep Z backing so LOD1 preserves eye contrast cleanly
    for (let dz = 0; dz <= 1; dz += 1) {
      const z = eyeZ + dz;
      const sx = side === 'L' ? 1 : -1;
      point(ex, eyeY, z, glowCol ?? irisCol, eyeMat);
      point(ex + sx, eyeY, z, whiteCol, eyeMat);
      point(ex, eyeY + 1, z, lashCol, eyeMat);
      point(ex + sx, eyeY + 1, z, lashCol, eyeMat);
    }
  }
}

export function createFactionDefaultRigSolver() {
  return (n, t, clip) => {
    if (clip === 'attack' || clip === 'attack_claw_r') {
      if (n.name === 'arm_r') n.rotation.x -= 0.72 * Math.abs(Math.sin(t * 6.0));
      if (n.name === 'forearm_r') n.rotation.x -= 0.55 * Math.abs(Math.sin(t * 6.0));
    } else if (clip === 'attack_claw_l' || clip === 'special') {
      if (n.name === 'arm_l') n.rotation.x -= 0.68;
      if (n.name === 'forearm_l') n.rotation.x -= 0.52;
      if (clip === 'special' && n.name === 'arm_r') n.rotation.x -= 0.54;
    } else if (clip === 'run' || clip === 'attack_charge') {
      if (n.name === 'chest') n.rotation.x += 0.14;
      if (n.name === 'spine') n.rotation.x += 0.08;
    } else if (clip === 'roar') {
      if (n.name === 'chest') n.rotation.x -= 0.12;
      if (n.name === 'head') n.rotation.x -= 0.18;
    }
  };
}

export function buildFactionHumanoidHandle({
  assetId,
  voxelSize = VOXEL_SIZE,
  ctx = {},
  motionProfile,
  motionFit,
  sculpt,
  extraMeta = {},
}) {
  const lodLevel = Number(ctx.lodLevel ?? ctx.lod ?? 0) >= 1 ? 1 : 0;
  const vs = Number.isFinite(ctx.voxelSizeMeters)
    ? ctx.voxelSizeMeters
    : (Number.isFinite(ctx.voxelSize) ? ctx.voxelSize : voxelSize);
  const rigCtx = { ...ctx, lodLevel };

  const kernel = rig(assetId, vs, 'biped', rigCtx, {
    limits: FACTION_JOINT_LIMITS,
    motionProfile,
    motionFit: ctx.motionFit ?? motionFit,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
    solve: createFactionDefaultRigSolver(),
  });

  const part = makeFactionPartSculptor(kernel.bone);
  sculpt({ part, kernel, lodLevel, vs });

  const handle = kernel.complete();
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.lodStep = lodLevel >= 1 ? 2 : 1;
  handle.availableActions = AVAILABLE_ACTIONS;
  if (handle.object3D?.userData) {
    handle.object3D.userData.voxelStats = handle.stats;
    Object.assign(handle.object3D.userData, extraMeta);
  }
  return handle;
}

export function makeSocket(socketId, parentBoneId, x, y, z) {
  return Object.freeze({
    socketId,
    parentBoneId,
    position: Object.freeze({ x, y, z }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  });
}

export function createFactionAssetEntry(spec) {
  const {
    assetId,
    name,
    nameEn,
    lore,
    factionId,
    speciesId,
    tier,
    subBiomes,
    tags,
    bounds,
    sharedMaterialKeys,
    eyeGlowHex = '#d4a359',
    eyeGlow01 = 0.0,
    irisHex = '#d4a359',
    eyelidHex = '#9a7154',
    dignityTier = 'WildPredator',
    motionProfile,
    motionFit,
    sockets,
    combatStats,
    buildRigFn,
    variantSummary,
  } = spec;

  const speciesTaxonomy = Object.freeze({
    clade: 'humanoid',
    archetype: tier >= 3 ? 'heavy_biped' : 'agile_biped',
    intelligenceTier: 'High',
    dignityTier,
  });

  const expressionSpec = createDefaultHumanoidExpressionSpec({
    voxelSizeMeters: 0.012,
    channels: {
      eyelids: {
        eyeWidthV: 4,
        eyeHeightV: 2,
        lashHex: '#1f1918',
        eyelidHex,
      },
      mouth: {
        bone: 'jaw',
        lipHex: '#3c2922',
        backingHex: '#1d1412',
      },
      overlays: {
        eyeGlow01,
        eyeGlowHex,
      },
    },
  });

  const eyeSockets = Object.freeze([
    Object.freeze({
      side: 'L',
      bone: 'head',
      bounds: Object.freeze({
        min: Object.freeze([-0.064, 0.096, 0.08]),
        max: Object.freeze([-0.016, 0.128, 0.112]),
      }),
      center: Object.freeze([-0.04, 0.112, 0.096]),
      facing: Object.freeze([0, 0, 1]),
      voxelSize: VOXEL_SIZE,
      pupilShape: 'Round',
      irisHex,
      eyelidHex: 0x9a7154,
      nocturnal: eyeGlow01 > 0.2,
      lod0Style: 'option2_flush_rpg',
      lod1Style: 'option1_micro_iris',
    }),
    Object.freeze({
      side: 'R',
      bone: 'head',
      bounds: Object.freeze({
        min: Object.freeze([0.016, 0.096, 0.08]),
        max: Object.freeze([0.064, 0.128, 0.112]),
      }),
      center: Object.freeze([0.04, 0.112, 0.096]),
      facing: Object.freeze([0, 0, 1]),
      voxelSize: VOXEL_SIZE,
      pupilShape: 'Round',
      irisHex,
      eyelidHex: 0x9a7154,
      nocturnal: eyeGlow01 > 0.2,
      lod0Style: 'option2_flush_rpg',
      lod1Style: 'option1_micro_iris',
    }),
  ]);

  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${assetId}`,
      kind: 'aabb',
      layerMask: 4,
      isTrigger: false,
      ownerId: assetId,
      floorId: 0,
      revision: 1,
      tag: 'monster_hitbox',
      bounds,
    }),
  ]);

  const defaultLook = Object.freeze({
    familyId: speciesId,
    rank: `tier_${tier}`,
    specialty: null,
    form: 'standard',
    regional: null,
  });

  const creatureFamily = Object.freeze({
    version: 1,
    id: speciesId,
    tier: `t${tier}`,
    ranks: Object.freeze([`tier_${tier}`]),
    forms: Object.freeze(['standard']),
    looks: Object.freeze([defaultLook]),
  });

  const variantMatrix = Object.freeze({
    contractVersion: CONTRACT_VERSION,
    familyId: speciesId,
    speciesId,
    assetId,
    voxelSizeMeters: VOXEL_SIZE,
    defaultLook,
    ranks: Object.freeze([`tier_${tier}`]),
    forms: Object.freeze(['standard']),
    regionalCoats: Object.freeze([null]),
    coveredCount: 1,
    looks: Object.freeze([
      Object.freeze({
        key: `${speciesId}_tier_${tier}_standard`,
        look: defaultLook,
        structuralSummary: variantSummary || nameEn,
      }),
    ]),
  });

  const attachContracts = (handle) => {
    if (!handle || typeof handle !== 'object') return handle;
    if (Object.isFrozen(handle)) {
      return Object.freeze({
        ...handle,
        expressionSpec: handle.expressionSpec || expressionSpec,
        speciesTaxonomy: handle.speciesTaxonomy || speciesTaxonomy,
        eyeSockets,
      });
    }
    if (!handle.expressionSpec) handle.expressionSpec = expressionSpec;
    if (!handle.speciesTaxonomy) handle.speciesTaxonomy = speciesTaxonomy;
    handle.eyeSockets = eyeSockets;
    return handle;
  };

  function build(idOrCtx = assetId, ctx = {}) {
    const isObj = idOrCtx && typeof idOrCtx === 'object';
    const resolvedId = isObj ? assetId : (idOrCtx || assetId);
    const resolvedCtx = isObj ? idOrCtx : (ctx || {});
    const handle = attachContracts(buildRigFn(resolvedId, resolvedCtx));
    if (resolvedCtx.scope && typeof resolvedCtx.scope.onDispose === 'function' && !resolvedCtx.scope.disposed) {
      const rawDispose = handle.dispose.bind(handle);
      const cancel = resolvedCtx.scope.onDispose(rawDispose);
      handle.dispose = () => {
        cancel?.();
        rawDispose();
      };
    }
    return handle;
  }

  function buildVisual(ctx = {}) {
    return build(assetId, ctx);
  }

  function createInstance(ctx = {}) {
    return buildVisual(ctx);
  }

  const polymorphicInstance = new ArticulatedCreatureSculptBase({
    id: assetId,
    name,
    nameEn,
    lore,
    tags: [...tags],
    icon: `icon_${assetId}`,
    rigCategory: 'biped',
    voxelSize: VOXEL_SIZE,
    combatStats: {
      ...combatStats,
      abilities: { ...combatStats.abilities },
      actions: [...combatStats.actions],
    },
    buildRigFn(_materials, vs = VOXEL_SIZE) {
      return buildRigFn(assetId, { voxelSizeMeters: vs, lodLevel: 0 });
    },
    animateRigFn(rigHandle, animState = 'idle', elapsed = 0) {
      if (rigHandle && typeof rigHandle.animate === 'function') {
        return rigHandle.animate(elapsed, animState);
      }
      return null;
    },
  });

  const entry = Object.freeze({
    contractVersion: CONTRACT_VERSION,
    id: assetId,
    itemId: assetId,
    packId: PACK_ID,
    name,
    nameEn,
    lore,
    category: 'creature',
    domain: 'fauna',
    baseClass: 'ArticulatedCreatureSculptBase',
    craftTier: MASTER,
    factionId,
    tier,
    subBiomes: Object.freeze([...subBiomes]),
    tags: Object.freeze([...tags]),
    units: CANONICAL_UNITS.length,
    upAxis: CANONICAL_COORDINATES.up,
    forwardAxis: CANONICAL_COORDINATES.characterForward,
    pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    sockets,
    budget: Object.freeze({
      category: 'creature',
      geometryMode: 'greedy_micro_voxel',
      maxPrimitives: 160,
      declaredPrimitives: 12,
      maxVertices: 8000,
      declaredVertices: 7200,
      maxDrawCalls: 4,
      declaredDrawCalls: 2,
      sharedMaterialKeys: Object.freeze([...sharedMaterialKeys]),
      instanced: false,
      voxelSizeMeters: VOXEL_SIZE,
      usesSmoothPrimitives: false,
      geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
    }),
    iconRecipe: Object.freeze({
      recipeId: `icon_${assetId}`,
      assetId,
      track: 'atlas',
      projection: 'orthographic',
      geometryId: `geo_${assetId}`,
      azimuthDeg: 32,
      elevationDeg: 20,
      bakeResolutionPx: 256,
      outputSizePx: 128,
      cameraFramingRatio: 0.86,
      safePaddingRatio: 0.08,
      tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    }),
    creatureFamily,
    variantMatrix,
    motionProfile,
    motionFit,
    availableActions: AVAILABLE_ACTIONS,
    eyeProfile: motionProfile.eyeProfile,
    intelligenceTier: 'High',
    emergentPrimitives: EMERGENT_PRIMITIVES,
    speciesTaxonomy,
    expressionSpec,
    eyeSockets,
    creatureMeta: Object.freeze({
      rigCategory: 'biped',
      sizeTier: 'medium',
      voxelSizeMeters: VOXEL_SIZE,
      plainNamingVerified: true,
      speciesId,
      sockets,
      colliders,
      animateStates: AVAILABLE_ACTIONS,
      eyeProfile: motionProfile.eyeProfile,
      intelligenceTier: 'High',
      emergentPrimitives: EMERGENT_PRIMITIVES,
    }),
    combatStats: Object.freeze({
      ...combatStats,
      abilities: Object.freeze({ ...combatStats.abilities }),
      actions: Object.freeze([...combatStats.actions]),
    }),
    polymorphicInstance,
    build,
    buildVisual,
    createInstance,
    dispose(visual) {
      visual?.dispose?.();
    },
  });

  return { entry, variantMatrix, build, buildVisual, createInstance };
}

export const SHARED_PAINTS = Object.freeze({
  ashSoot: paint('silk', 0x2c2524),
  ashChar: paint('silk', 0x1e1918),
  ashDust: paint('silk', 0x4b403c),
  crimsonRobe: paint('silk', 0x7e1d26),
  crimsonBright: paint('silk', 0xa62530),
  crimsonDark: paint('silk', 0x4a1219),
  emberCore: paint('plaster', 0xff6b1a),
  emberHot: paint('plaster', 0xffb347),
  ironDark: paint('metal', 0x353942),
  ironBlack: paint('metal', 0x202329),
  ironMid: paint('metal', 0x525864),
  basaltPlate: paint('ashlar', 0x383842, { courseH: 4, blockW: 6 }),
  basaltLight: paint('ashlar', 0x52525e, { courseH: 4, blockW: 6 }),
  obsidian: paint('plaster', 0x1f1d28),
  bronzeTarnished: paint('metal', 0xb3873e),
  bronzeDark: paint('metal', 0x785826),
  ropeHemp: paint('fur', 0x9b7e54),
  leatherDark: paint('plaster', 0x372318),
  leatherMid: paint('plaster', 0x5a3a26),
  leatherWorn: paint('plaster', 0x765035),
  skinBronze: paint('plaster', 0xc7956d),
  skinShade: paint('plaster', 0x9f704e),
  skinAsh: paint('plaster', 0xb8a399),
  sailCream: paint('silk', 0xd6ccb6),
  sailNavy: paint('silk', 0x1d314d),
  sailSlate: paint('silk', 0x2a3d56),
  oilskinDark: paint('silk', 0x252b33),
  oilskinSalt: paint('silk', 0x677078),
  woolBlack: paint('silk', 0x191d26),
  canvasGlove: paint('silk', 0x8d8169),
  ivoryHorn: paint('plaster', 0xd6ccb4),
  goldBraid: paint('metal', 0xd6a640),
  plumeScarlet: paint('feather', 0xbd212e),
  plumeTip: paint('feather', 0xe05044),
  hairDark: paint('fur', 0x231d19),
});
