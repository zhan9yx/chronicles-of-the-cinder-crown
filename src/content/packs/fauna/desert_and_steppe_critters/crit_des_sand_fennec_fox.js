/**
 * @file src/content/packs/fauna/desert_and_steppe_critters/crit_des_sand_fennec_fox.js
 * Desert ambient critter: Sand Fennec Fox (`crit_des_sand_fennec_fox`).
 * Biome target: `amber_canyon_badlands`.
 *
 * Pure-JS zero-three articulated voxel sculpt:
 * - Signature oversized parabolic triangular fennec ears (`ear_l`, `ear_r`) lined with warm
 *   rosy-cream inner suede fur and ivory ear-fringe tufts, 2+ voxels thick for LOD1 survival.
 * - Warm sandy-cream coat (`fur`) with sunlit buff flanks, snow-cream chest bib/belly,
 *   delicate russet dorsal whisper, dark vulpine nose pad, and expressive dark liquid eyes
 *   (`eye_cornea`, 2 voxels deep with warm amber rim & crisp catchlight).
 * - Plush bushy two-segment curling tail (`tail_0`, `tail_1`) with charcoal-espresso dark tip.
 * - Four articulated sand-furred legs (`leg_fl`, `leg_fr`, `leg_bl`, `leg_br`) with broad
 *   2-voxel-thick furry paw pads strictly grounded at y = 0..1 for LOD0/LOD1 parity.
 * - 11 bones (10 solid + `root`), 11 drawCalls (<= 12), zero `matte_voxel` vertices.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { NaturalFaunaSizeTierArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { createDefaultHumanoidExpressionSpec } from '../../shared/FacialExpressionContract.js';

export const ASSET_ID = 'crit_des_sand_fennec_fox';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_desert_and_steppe_critters';
export const BIOME_ID = 'amber_canyon_badlands';
export const VOXEL_SIZE = 0.008;
export const VOXEL_SIZE_M = VOXEL_SIZE;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'attack',
  'special',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const PAL = Object.freeze({
  sandDeep: 0xbf9160,
  sandMid: 0xd9b07e,
  sandLight: 0xe6c89d,
  sandBuff: 0xd1a26f,
  dorsalRusset: 0xb57f50,
  creamWarm: 0xf2dfc0,
  creamIvory: 0xf7ecd8,
  creamShadow: 0xdfcaa7,
  earOuter: 0xd4a472,
  earRim: 0xb57b55,
  earTip: 0x8f5d42,
  earInnerDeep: 0xc97b74,
  earInnerMid: 0xdea094,
  earInnerSoft: 0xedc4b6,
  earTuft: 0xf7eadd,
  muzzleDark: 0x6e4b36,
  noseEspresso: 0x1c1513,
  noseGloss: 0x453530,
  tearStripe: 0x8a5b3e,
  pawShade: 0xc79e72,
  pawPad: 0x4d3a31,
  tailGland: 0x5c3e2c,
  tailTipDark: 0x261d19,
  tailTipMid: 0x423027,
  eyeObsidian: 0x140e0d,
  eyeEspresso: 0x2e1a12,
  eyeAmberRim: 0x8a5024,
  eyeGlint: 0xfff8ea,
});

const SHADE_SAND = paint('fur', PAL.sandMid, { variance: 0.065 });
const SHADE_CREAM = paint('fur', PAL.creamWarm, { variance: 0.045 });
const SHADE_EAR_OUTER = paint('fur', PAL.earOuter, { variance: 0.055 });

function hash3(x, y, z) {
  let n = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function makeSemanticPart(kernel, defaultMat) {
  kernel.bone('root', null, [0, 0, 0]);
  return (name, parent, pivot, lo, hi, drawFn) => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    const anchor = pivot.map((v, i) => v - lo[i]);
    kernel.bone(name, parent, pivot, dims, anchor, (g) => {
      const [ox, oy, oz] = lo;
      const point = (x, y, z, color, mat = defaultMat) => {
        if (color == null) return;
        const ix = Math.round(x) - ox;
        const iy = Math.round(y) - oy;
        const iz = Math.round(z) - oz;
        if (ix < 0 || iy < 0 || iz < 0 || ix >= g.dimX || iy >= g.dimY || iz >= g.dimZ) return;
        const c = typeof color === 'function' ? color(Math.round(x), Math.round(y), Math.round(z)) : color;
        if (c == null) return;
        g.set(ix, iy, iz, c, mat);
      };
      const ellipsoid = (cx, cy, cz, rx, ry, rz, shadeFn, mat = defaultMat) => {
        for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z++) {
          for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
            for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
              const nx = (x - cx) / Math.max(0.5, rx);
              const ny = (y - cy) / Math.max(0.5, ry);
              const nz = (z - cz) / Math.max(0.5, rz);
              if (nx * nx + ny * ny + nz * nz > 1.0) continue;
              const res = typeof shadeFn === 'function' ? shadeFn(x, y, z, nx, ny, nz) : shadeFn;
              if (res == null) continue;
              if (typeof res === 'object' && 'color' in res) {
                point(x, y, z, res.color, res.mat || mat);
              } else {
                point(x, y, z, res, mat);
              }
            }
          }
        }
      };
      const rod = (nodes, shadeFn, mat = defaultMat) => {
        for (let i = 0; i < nodes.length - 1; i++) {
          const [x0, y0, z0, r0] = nodes[i];
          const [x1, y1, z1, r1] = nodes[i + 1];
          const steps = Math.max(4, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 2.5));
          for (let s = 0; s <= steps; s++) {
            const t = s / steps;
            const px = x0 + (x1 - x0) * t;
            const py = y0 + (y1 - y0) * t;
            const pz = z0 + (z1 - z0) * t;
            const r = r0 + (r1 - r0) * t;
            const ir = Math.ceil(r);
            for (let dz = -ir; dz <= ir; dz++) {
              for (let dy = -ir; dy <= ir; dy++) {
                for (let dx = -ir; dx <= ir; dx++) {
                  if (dx * dx + dy * dy + dz * dz <= r * r + 0.15) {
                    const wx = Math.round(px + dx);
                    const wy = Math.round(py + dy);
                    const wz = Math.round(pz + dz);
                    const col = typeof shadeFn === 'function' ? shadeFn(wx, wy, wz, t) : shadeFn;
                    point(wx, wy, wz, col, mat);
                  }
                }
              }
            }
          }
        }
      };
      drawFn({ point, ellipsoid, rod, grid: g });
    });
  };
}

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: 0.78,
  nightGlow: 0.18,
  moodTint: 'liquid_amber',
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({ min: Object.freeze([-0.032, 0.016, 0.056]), max: Object.freeze([-0.016, 0.04, 0.08]) }),
    center: Object.freeze([-0.024, 0.028, 0.068]),
    facing: Object.freeze([-0.45, 0.05, 0.89]),
    voxelSize: VOXEL_SIZE,
    pupilShape: 'Round',
    irisHex: '#2e1a12',
    eyelidHex: '#b57f50',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({ min: Object.freeze([0.024, 0.016, 0.056]), max: Object.freeze([0.04, 0.04, 0.08]) }),
    center: Object.freeze([0.032, 0.028, 0.068]),
    facing: Object.freeze([0.45, 0.05, 0.89]),
    voxelSize: VOXEL_SIZE,
    pupilShape: 'Round',
    irisHex: '#2e1a12',
    eyelidHex: '#b57f50',
    nocturnal: true,
  }),
]);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'canid_fox',
  archetype: 'digitigrade_predator',
  intelligenceTier: 'Instinct',
  dignityTier: 'SkittishPrey',
});

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: VOXEL_SIZE,
  speciesRigTarget: 'sand_fennec_fox',
  speciesClade: 'canid_fox',
  channels: {
    eyelids: { eyeWidthV: 3, eyeHeightV: 3, lashHex: '#261d19', eyelidHex: '#d9b07e' },
    mouth: { bone: 'head', lipHex: '#6e4b36', backingHex: '#1c1513' },
    overlays: { eyeGlow01: 0.12, eyeGlowHex: '#e6c89d' },
  },
});

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 3.1,
  breathHz: 0.95,
  breath: 0.018,
  sway: 0.04,
  tailLag: 0.65,
  crestLag: 0.25,
  intelligenceTier: 'Instinct',
  emergentActions: Object.freeze(['sun_bask', 'doze', 'sleep', 'flee_panic']),
  anatomicalPreset: 'canid',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});

export const MOTION_FIT = null;

function buildFennecEar(side, point) {
  const s = side === 'l' ? -1 : 1;
  // Oversized parabolic triangular fennec ear cup: graceful rounded taper from y = 21..39
  for (let y = 21; y <= 39; y++) {
    const t = (y - 21) / 18;
    // Slight inward flare at base, lush curve outward mid-ear, graceful upward point
    const cx = s * (3.0 + t * 5.0 + Math.sin(t * Math.PI * 0.92) * 1.6);
    const cz = 11.4 + t * 0.9 - t * t * 1.2;
    const envelope = Math.sin(Math.pow(Math.max(0.02, 1.0 - t * 0.94), 0.72) * Math.PI * 0.56);
    const halfW = t > 0.93 ? 0.55 : t > 0.84 ? 1.15 : Math.max(1.1, envelope * 4.55 + (t < 0.16 ? 0.6 : 0));
    const iw = Math.ceil(halfW);
    for (let u = -iw; u <= iw; u++) {
      const f = u / Math.max(1, halfW);
      if (Math.abs(f) > 1.02) continue;
      const bowl = (1.0 - f * f) * Math.sin(t * Math.PI * 0.95) * 1.5;
      const wx = cx + u * 0.92;
      const frontZ = cz + 0.7 - bowl * 0.5;
      const backZ = frontZ - (t > 0.78 ? 1.3 : 2.0);

      const isOuterEdge = Math.abs(f) > 0.82 && t > 0.12;
      const isMedialEdge = s * u < -halfW * 0.62 && t > 0.08 && t < 0.78;
      const isTip = t > 0.88;
      const n = hash3(Math.round(wx), y, Math.round(frontZ));

      let innerCol;
      if (isTip) {
        innerCol = n > 0.5 ? PAL.earTip : PAL.earRim;
      } else if (isMedialEdge) {
        innerCol = n > 0.3 ? PAL.earTuft : PAL.creamIvory;
      } else if (isOuterEdge) {
        innerCol = PAL.earRim;
      } else {
        const warmth = (1.0 - f * f) * (1.0 - Math.abs(t - 0.38) * 1.3);
        innerCol = warmth > 0.52 ? PAL.earInnerDeep : warmth > 0.25 ? PAL.earInnerMid : PAL.earInnerSoft;
      }
      point(wx, y, frontZ, innerCol, 'fur');
      const outerCol = isTip ? PAL.earTip : isOuterEdge ? PAL.earRim : SHADE_EAR_OUTER(Math.round(wx), y, Math.round(backZ));
      point(wx, y, frontZ - 1.0, t > 0.75 ? PAL.earRim : PAL.earOuter, 'fur');
      point(wx, y, backZ, outerCol, 'fur');

      if (isMedialEdge && y % 3 === 0 && t < 0.58) {
        point(wx - s * 0.9, y, frontZ + 0.45, PAL.earTuft, 'fur');
      }
    }
  }
}

function buildFennecLeg(s, isFront, point, ellipsoid, rod) {
  if (isFront) {
    // Muscular scapula blending into body flank
    ellipsoid(s * 3.6, 12.6, 6.2, 2.1, 2.8, 2.5, (x, y, z) => (
      y < 11 ? PAL.sandLight : SHADE_SAND(x, y, z)
    ), 'fur');
    // Elbow offset slightly back (-Z), descending straight to sturdy sandy wrist
    rod([
      [s * 3.8, 12.2, 6.2, 1.85],
      [s * 3.9, 7.6, 5.2, 1.55],
      [s * 4.0, 2.4, 6.8, 1.45],
    ], (x, y, z) => (y <= 4 ? PAL.creamWarm : y <= 7 ? PAL.sandLight : SHADE_SAND(x, y, z)), 'fur');
    // Broad 2-vox-thick furry sand-paw strictly grounded at y = 0..1
    const fx = s * 4;
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = 5; dz <= 9; dz++) {
        if (Math.abs(dx) === 1 && dz === 9) continue;
        point(fx + dx, 0, dz, dz >= 8 ? PAL.pawShade : PAL.pawPad, 'fur');
        point(fx + dx, 1, dz, dz >= 8 ? PAL.creamIvory : PAL.creamWarm, 'fur');
      }
    }
    point(fx, 2, 8, PAL.creamIvory, 'fur');
  } else {
    // Curved plush haunch/thigh overlapping rump smoothly
    ellipsoid(s * 3.9, 13.0, -7.8, 2.4, 3.6, 3.4, (x, y, z, _nx, ny) => (
      ny > 0.3 ? PAL.sandDeep : y < 11 ? PAL.creamWarm : SHADE_SAND(x, y, z)
    ), 'fur');
    // Knee forward -> hock backward -> vertical metatarsus
    rod([
      [s * 4.1, 12.2, -7.2, 2.0],
      [s * 4.2, 8.6, -5.2, 1.65],
      [s * 4.2, 5.4, -9.8, 1.5],
      [s * 4.1, 2.0, -8.8, 1.42],
    ], (x, y, z) => (y <= 4 ? PAL.creamWarm : y <= 7 ? PAL.sandLight : SHADE_SAND(x, y, z)), 'fur');
    // Broad 2-vox-thick hind furry paw strictly grounded at y = 0..1
    const bx = s * 4;
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -10; dz <= -6; dz++) {
        if (Math.abs(dx) === 1 && dz === -6) continue;
        point(bx + dx, 0, dz, dz >= -7 ? PAL.pawShade : PAL.pawPad, 'fur');
        point(bx + dx, 1, dz, dz >= -7 ? PAL.creamIvory : PAL.creamWarm, 'fur');
      }
    }
    point(bx, 2, -7, PAL.creamIvory, 'fur');
  }
}

export function buildVisual(ctx = {}) {
  const kernel = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', ctx, {
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    ...(ctx.motionFit ? { motionFit: ctx.motionFit } : {}),
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    lodStep: 2,
  });
  const part = makeSemanticPart(kernel, 'fur');

  // 1. BODY (lithe desert fox trunk with plush cream chest bib, sandy-buff flanks & smooth russet spine)
  part('body', 'root', [0, 14, 0], [-7, 7, -14], [7, 22, 14], ({ ellipsoid }) => {
    for (let z = -12; z <= 11; z++) {
      const t = (z + 12) / 23;
      const rx = 4.4 + Math.sin(t * Math.PI) * 0.7 + (t > 0.7 ? (t - 0.7) * 1.4 : 0);
      const ry = 4.35 + Math.sin(t * Math.PI * 0.9) * 0.25 + (t > 0.68 ? (t - 0.68) * 1.9 : 0);
      const cy = 14.35 + (t > 0.7 ? (t - 0.7) * 1.8 : 0);
      ellipsoid(0, cy, z, rx, ry, 0.92, (x, y, zz, nx, ny) => {
        const n = hash3(x, y, zz);
        if (ny < -0.34) {
          return n > 0.55 ? PAL.creamIvory : SHADE_CREAM(x, y, zz);
        }
        if (ny < 0.16) {
          return n > 0.58 ? PAL.sandLight : PAL.sandBuff;
        }
        if (ny > 0.72 && Math.abs(nx) < 0.32) {
          return n > 0.45 ? PAL.dorsalRusset : PAL.sandDeep;
        }
        if (ny > 0.45 && Math.abs(nx) < 0.52) {
          return n > 0.55 ? PAL.sandDeep : PAL.sandMid;
        }
        return n > 0.7 ? PAL.sandLight : SHADE_SAND(x, y, zz);
      }, 'fur');
    }

    // Lush snow-cream chest ruff flaring softly beneath the neck
    ellipsoid(0, 14.8, 10.6, 4.2, 4.1, 2.5, (x, y, z, _nx, ny) => (
      ny < 0.15 || z >= 11 ? (hash3(x, y, z) > 0.4 ? PAL.creamIvory : PAL.creamWarm) : PAL.sandLight
    ), 'fur');
  });

  // 2. HEAD (delicate vulpine wedge skull, cream cheek ruffs, ebony nose button & dark liquid eyes)
  part('head', 'body', [0, 17, 9], [-7, 13, 6], [7, 26, 26], ({ point, ellipsoid }) => {
    // Soft neck bridge connecting chest ruff seamlessly into skull
    ellipsoid(0, 18.0, 9.6, 3.7, 3.4, 2.6, (x, y, z, _nx, ny) => (
      ny < -0.25 ? PAL.creamIvory : SHADE_SAND(x, y, z)
    ), 'fur');

    // Rounded fennec cranium (wide forehead, soft domed crown)
    ellipsoid(0, 20.4, 13.0, 5.2, 4.5, 4.8, (x, y, z, nx, ny) => {
      const n = hash3(x, y, z);
      // Warm cream mask cheeks & lower brow highlights
      if (ny < -0.22 || (z >= 15 && Math.abs(nx) > 0.42 && ny < 0.28)) {
        return n > 0.45 ? PAL.creamIvory : SHADE_CREAM(x, y, z);
      }
      if (ny > 0.55 && Math.abs(nx) < 0.5) {
        return n > 0.5 ? PAL.sandDeep : PAL.sandMid;
      }
      return n > 0.65 ? PAL.sandLight : SHADE_SAND(x, y, z);
    }, 'fur');

    // Signature fluffy outward cheek ruffs
    for (const s of [-1, 1]) {
      ellipsoid(s * 4.5, 18.6, 13.2, 2.0, 2.2, 2.6, (x, y, z) => (
        hash3(x, y, z) > 0.4 ? PAL.creamIvory : PAL.creamWarm
      ), 'fur');
    }

    // Tapered delicate desert-fox muzzle
    for (let z = 16; z <= 22; z++) {
      const t = (z - 16) / 6;
      const rx = 3.1 - t * 1.45;
      const ry = 2.4 - t * 0.85;
      const cy = 19.0 - t * 0.85;
      ellipsoid(0, cy, z, rx, ry, 0.9, (x, y, zz, _nx, ny) => {
        if (ny < -0.22) return PAL.creamIvory;
        if (zz === 17 && Math.abs(x) === 2 && ny >= -0.1 && ny <= 0.35) return PAL.tearStripe;
        if (ny > 0.45 && Math.abs(x) <= 1) return PAL.sandBuff;
        return hash3(x, y, zz) > 0.5 ? PAL.creamWarm : PAL.sandLight;
      }, 'fur');
    }

    // Dark delicate teardrop muzzle stripes & subtle mouth seam
    for (const s of [-1, 1]) {
      point(s * 2, 18, 18, PAL.tearStripe, 'fur');
      point(s * 2, 18, 19, PAL.tearStripe, 'fur');
      point(s * 2, 17, 20, PAL.muzzleDark, 'fur');
      point(s * 1, 17, 21, PAL.muzzleDark, 'fur');
      // Soft darker whisker-pad dots
      point(s * 2, 17, 21, PAL.sandDeep, 'fur');
      // Expressive cream brow highlight above eye
      point(s * 3, 22, 17, PAL.creamIvory, 'fur');
      point(s * 4, 22, 16, PAL.creamWarm, 'fur');
    }

    // Glossy espresso nose button (dainty rounded triangle)
    point(0, 18, 22, PAL.noseEspresso, 'fur');
    point(0, 18, 23, PAL.noseEspresso, 'fur');
    point(0, 19, 22, PAL.noseGloss, 'fur');
    point(0, 17, 22, PAL.muzzleDark, 'fur');

    // Large soulful dark liquid eyes with vivid amber-espresso rim & front-facing white catchlight
    for (const s of [-1, 1]) {
      // Soft upper lash / warm brow accent framing eye without blocky black box
      point(s * 3, 21, 16, PAL.muzzleDark, 'fur');
      point(s * 4, 21, 16, PAL.tearStripe, 'fur');
      point(s * 2, 19, 17, PAL.tearStripe, 'fur');

      for (let y = 19; y <= 20; y++) {
        for (let z = 16; z <= 17; z++) {
          const isGlint = y === 20 && z === 17;
          const isRim = y === 19 && z === 16;
          const col = isGlint ? PAL.eyeGlint : isRim ? PAL.eyeAmberRim : PAL.eyeEspresso;
          point(s * 3, y, z, col, 'eye_cornea');
          point(s * 4, y, z, isGlint ? PAL.eyeGlint : isRim ? PAL.eyeAmberRim : PAL.eyeObsidian, 'eye_cornea');
        }
      }
      // Vivid forward-angled corneal surface for soulful front (+Z) readability
      point(s * 3, 19, 18, PAL.eyeAmberRim, 'eye_cornea');
      point(s * 4, 19, 17, PAL.eyeEspresso, 'eye_cornea');
      point(s * 3, 20, 18, PAL.eyeObsidian, 'eye_cornea');
      point(s * 3, 21, 18, PAL.eyeGlint, 'eye_cornea');
      point(s * 4, 20, 17, PAL.eyeGlint, 'eye_cornea');
    }
  });

  // 3-4. EAR_L & EAR_R (signature oversized triangular rosy-cream parabolic ears)
  part('ear_l', 'head', [-3, 22, 11], [-15, 20, 7], [-1, 41, 15], ({ point }) => {
    buildFennecEar('l', point);
  });
  part('ear_r', 'head', [3, 22, 11], [1, 20, 7], [15, 41, 15], ({ point }) => {
    buildFennecEar('r', point);
  });

  // 5. TAIL_0 (plush rounded bushy proximal tail with sandy-russet saddle & scent gland dot)
  part('tail_0', 'body', [0, 15, -11], [-6, 9, -26], [6, 20, -9], ({ ellipsoid }) => {
    for (let z = -24; z <= -10; z++) {
      const t = (z + 24) / 14;
      const r = 3.1 + Math.sin(t * Math.PI * 0.92) * 1.15;
      const cy = 13.8 + t * 1.4;
      ellipsoid(0, cy, z, r * 0.98, r * 0.94, 0.92, (x, y, zz, nx, ny) => {
        const n = hash3(x, y, zz);
        if (ny > 0.45 && Math.hypot(x, zz + 15.0) < 1.65) return PAL.tailGland;
        if (ny < -0.25) return n > 0.35 ? PAL.creamIvory : PAL.creamWarm;
        if (ny > 0.55 && Math.abs(nx) < 0.42) return PAL.dorsalRusset;
        return n > 0.58 ? PAL.sandLight : SHADE_SAND(x, y, zz);
      }, 'fur');
    }
  });

  // 6. TAIL_1 (sweeping fluffy curved plume tapering softly into signature dark espresso tip)
  part('tail_1', 'tail_0', [0, 14, -22], [-6, 9, -39], [6, 23, -20], ({ ellipsoid }) => {
    for (let z = -37; z <= -22; z++) {
      const t = (z + 37) / 15;
      const r = t < 0.32 ? 1.1 + t * 9.5 : 4.15 * (0.76 + Math.sin(t * Math.PI * 0.65) * 0.24);
      const cy = 14.0 + Math.pow(1.0 - t, 1.4) * 4.4 - Math.sin(t * Math.PI) * 0.6;
      ellipsoid(0, cy, z, r * 0.96, r * 0.94, 0.92, (x, y, zz, _nx, ny) => {
        const n = hash3(x, y, zz);
        if (z <= -32) {
          return z <= -34 || n > 0.3 ? PAL.tailTipDark : PAL.tailTipMid;
        }
        if (z <= -29 && ny > -0.25) {
          return n > 0.45 ? PAL.tailTipMid : PAL.dorsalRusset;
        }
        if (ny < -0.3) return PAL.creamIvory;
        if (ny > 0.5) return PAL.dorsalRusset;
        return n > 0.55 ? PAL.sandLight : SHADE_SAND(x, y, zz);
      }, 'fur');
    }
  });

  // 7-10. Four articulated sandy-furred legs strictly grounded at y = 0..1
  part('leg_fl', 'body', [-4, 12, 6], [-7, 0, 2], [-1, 17, 11], ({ point, ellipsoid, rod }) => {
    buildFennecLeg(-1, true, point, ellipsoid, rod);
  });
  part('leg_fr', 'body', [4, 12, 6], [1, 0, 2], [7, 17, 11], ({ point, ellipsoid, rod }) => {
    buildFennecLeg(1, true, point, ellipsoid, rod);
  });
  part('leg_bl', 'body', [-4, 13, -8], [-8, 0, -13], [-1, 18, -2], ({ point, ellipsoid, rod }) => {
    buildFennecLeg(-1, false, point, ellipsoid, rod);
  });
  part('leg_br', 'body', [4, 13, -8], [1, 0, -13], [8, 18, -2], ({ point, ellipsoid, rod }) => {
    buildFennecLeg(1, false, point, ellipsoid, rod);
  });

  const handle = kernel.complete();
  const baseAnimate = handle.animate.bind(handle);
  handle.animate = (timeSec, action = 'idle', params) => {
    const t = Number.isFinite(timeSec) ? timeSec : 0;
    const act = String(action || 'idle').toLowerCase();
    const res = baseAnimate(t, action, params);
    const isMove = act === 'walk' || act === 'run' || act === 'prowl';
    const isAlert = act === 'special' || act === 'attack';
    const freq = act === 'run' ? 10.5 : isMove ? 5.8 : 1.7;

    const body = handle.joints.body;
    if (body) {
      body.rotation.x = isMove ? 0.03 * Math.sin(t * freq * 2) : 0.015 * Math.sin(t * 1.4);
      body.rotation.y = isMove ? 0.05 * Math.sin(t * freq) : 0.018 * Math.sin(t * 0.9);
    }
    const head = handle.joints.head;
    if (head) {
      head.rotation.y = isAlert ? 0.24 * Math.sin(t * 2.8) : (isMove ? -0.05 : 0.12) * Math.sin(t * 1.3 + 0.4);
      head.rotation.x = isAlert ? -0.10 : 0.04 * Math.sin(t * 2.1);
      head.rotation.z = isAlert ? 0.11 * Math.sin(t * 1.8) : 0.025 * Math.cos(t * 1.1);
    }
    const earL = handle.joints.ear_l;
    const earR = handle.joints.ear_r;
    const earTwitch = isAlert ? 0.22 * Math.sin(t * 7.2) : 0.07 * Math.sin(t * 2.4);
    if (earL) {
      earL.rotation.z = -0.06 - earTwitch * 0.55;
      earL.rotation.x = 0.08 * Math.sin(t * (isAlert ? 6.4 : 1.9));
    }
    if (earR) {
      earR.rotation.z = 0.06 + earTwitch * 0.55;
      earR.rotation.x = 0.08 * Math.sin(t * (isAlert ? 6.4 : 1.9) + 0.7);
    }
    const tail0 = handle.joints.tail_0;
    const tail1 = handle.joints.tail_1;
    const wag = isMove ? 0.22 : isAlert ? 0.32 : 0.12;
    if (tail0) {
      tail0.rotation.y = wag * Math.sin(t * (isMove ? freq : 2.3) - 0.6);
      tail0.rotation.x = isAlert ? 0.22 : 0.05 * Math.sin(t * 1.8);
    }
    if (tail1) {
      tail1.rotation.y = wag * 1.45 * Math.sin(t * (isMove ? freq : 2.3) - 1.3);
      tail1.rotation.x = isAlert ? 0.18 : 0.06 * Math.cos(t * 1.8);
    }
    const legs = [
      ['leg_fl', 0],
      ['leg_br', 0.25],
      ['leg_fr', Math.PI],
      ['leg_bl', Math.PI + 0.25],
    ];
    for (const [key, phase] of legs) {
      const j = handle.joints[key];
      if (!j) continue;
      if (isMove) {
        j.rotation.x = (act === 'run' ? 0.38 : 0.24) * Math.sin(t * freq + phase);
      } else {
        j.rotation.x = 0.02 * Math.sin(t * 1.5 + phase);
      }
    }
    return res;
  };
  handle.availableActions = AVAILABLE_ACTIONS;
  handle.groundOffsetY = 0;
  handle.expressionSpec = EXPRESSION_SPEC;
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  handle.eyeSockets = EYE_SOCKETS;
  return handle;
}

export function build(ctx = {}) {
  return buildVisual(ctx);
}

export function buildAtomicBuffers(ctx = {}) {
  const handle = buildVisual(ctx);
  const buffers = [];
  const boneNames = [];
  function collect(node, ox = 0, oy = 0, oz = 0) {
    const px = ox + (node.position?.x ?? node.pivotLocal?.x ?? 0);
    const py = oy + (node.position?.y ?? node.pivotLocal?.y ?? 0);
    const pz = oz + (node.position?.z ?? node.pivotLocal?.z ?? 0);
    if (node.name) boneNames.push(node.name);
    for (const buf of node.buffers || []) {
      const positions = new Float32Array(buf.positions.length);
      for (let i = 0; i < buf.positions.length; i += 3) {
        positions[i] = buf.positions[i] + px;
        positions[i + 1] = buf.positions[i + 1] + py;
        positions[i + 2] = buf.positions[i + 2] + pz;
      }
      buffers.push({
        ...buf,
        boneName: node.name,
        positions,
        normals: new Float32Array(buf.normals),
        colors: new Float32Array(buf.colors),
        indices: buf.indices instanceof Uint32Array ? new Uint32Array(buf.indices) : new Uint16Array(buf.indices),
      });
    }
    for (const child of node.children || []) collect(child, px, py, pz);
  }
  collect(handle.object3D);
  return {
    assetId: ASSET_ID,
    buffers,
    bounds: handle.bounds,
    stats: handle.stats,
    joints: handle.joints,
    boneNames,
  };
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.092, y: 0.0, z: -0.244 }),
  max: Object.freeze({ x: 0.092, y: 0.32, z: 0.244 }),
});

export function createInstance() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ASSET_ID,
    name: '沙原耳狐',
    nameEn: 'Sand Fennec Fox',
    lore: '游走于琥珀峡谷与赤岩荒原的沙色小狐，生有宽大的粉乳色长耳用以散热与听风，蓬松尾尖带着一抹深褐。',
    icon: `icon_${ASSET_ID}`,
    tags: Object.freeze(['fauna', 'small_fauna', 'desert', 'fox', 'amber_canyon_badlands', 'ambient_critter']),
    sizeTier: 'small_fauna',
    bodySizeM: 0.50,
    rigCategory: 'quadruped',
    voxelSize: VOXEL_SIZE,
    habitatMedium: 'terrestrial',
    dietType: 'omnivore',
    enforcePlainNaming: true,
    buildRigFn: () => buildVisual(),
  });
}

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  id: ASSET_ID,
  i18nKey: `pack.desert_steppe.fauna.${ASSET_ID}.name`,
  i18nLoreKey: `pack.desert_steppe.fauna.${ASSET_ID}.lore`,
  name: '沙原耳狐',
  nameEn: 'Sand Fennec Fox',
  lore: '游走于琥珀峡谷与赤岩荒原的沙色小狐，生有宽大的粉乳色长耳用以散热与听风，蓬松尾尖带着一抹深褐。',
  category: 'fauna',
  subCategory: 'ambient_desert_mammal',
  domain: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  craftTier: MASTER,
  biomeId: BIOME_ID,
  tags: Object.freeze(['fauna', 'small_fauna', 'desert', 'fox', 'amber_canyon_badlands', 'ambient_critter']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  speciesTaxonomy: SPECIES_TAXONOMY,
  expressionSpec: EXPRESSION_SPEC,
  eyeSockets: EYE_SOCKETS,
  buildVisual,
  build,
  buildAtomicBuffers,
  createInstance,
});

export default ASSET_ENTRY;
