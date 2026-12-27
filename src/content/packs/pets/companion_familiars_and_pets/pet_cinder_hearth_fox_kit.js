/**
 * @file src/content/packs/pets/companion_familiars_and_pets/pet_cinder_hearth_fox_kit.js
 * Collectible companion familiar: Cinder Hearth Fox Kit (`pet_cinder_hearth_fox_kit`).
 *
 * Pure-JS zero-three articulated voxel sculpt:
 * - Expressive soot-and-russet hearth-ember fox cub centered symmetrically on `cx = 0.5`
 *   with even bone grid bounds so LOD1 `downsample(2)` preserves mirror-symmetric eyes and ears.
 * - Plush curled cream chest ruff and rosy-cream cheek fluff framing a delicate vulpine muzzle
 *   and glossy espresso button nose (`fur`).
 * - Sweeping two-segment plush tail (`tail_0`, `tail_1`) tipped with a glowing warm amber-gold
 *   hearth-flame plume (`emissive_rune`) integrated smoothly into russet fur.
 * - Oversized pointed fox-kit ears (`ear_l`, `ear_r`) with warm cream inner suede and soot tips.
 * - Four nimble soot-stockinged legs (`leg_fl`, `leg_fr`, `leg_bl`, `leg_br`) with 2-voxel-thick
 *   grounded paws strictly resting at y = 0..1 for LOD0 & LOD1 parity.
 * - 11 bones (10 solid + `root`), 12 drawCalls (<= 12), zero `matte_voxel` vertices.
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

export const ASSET_ID = 'pet_cinder_hearth_fox_kit';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_companion_familiars_and_pets';
export const BIOME_ID = 'morningstar_highlands';
export const VOXEL_SIZE = 0.0075;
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
  russetDeep: 0x7a2f16,
  russetDark: 0x993e1b,
  russetMid: 0xbd5324,
  russetWarm: 0xd96e2c,
  russetGlow: 0xeb8d3d,
  sootDeep: 0x1d1616,
  sootDark: 0x2c201e,
  sootMid: 0x422f2a,
  sootFrost: 0x5c433b,
  creamWarm: 0xf0d5b0,
  creamIvory: 0xf7e9cf,
  creamPeach: 0xe6bf94,
  creamShade: 0xd4ad82,
  earInnerDeep: 0xb8665c,
  earInnerMid: 0xd99282,
  earInnerSoft: 0xf0c2b0,
  noseEspresso: 0x171110,
  noseGloss: 0x3b2c2a,
  pawPad: 0x261a18,
  emberCore: 0xfff0a8,
  emberGold: 0xffc336,
  emberAmber: 0xf58a24,
  emberDeep: 0xd9561c,
  eyeObsidian: 0x140d0b,
  eyeAmber: 0xf0a629,
  eyeGold: 0xffce54,
  eyeGlint: 0xfff9e6,
});

const SHADE_RUSSET = paint('fur', PAL.russetMid, { variance: 0.065 });
const SHADE_CREAM = paint('fur', PAL.creamWarm, { variance: 0.04 });
const SHADE_SOOT = paint('fur', PAL.sootMid, { variance: 0.05 });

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
          const steps = Math.max(5, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 2.6));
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
                  if (dx * dx + dy * dy + dz * dz <= r * r + 0.16) {
                    const wx = Math.round(px + dx);
                    const wy = Math.round(py + dy);
                    const wz = Math.round(pz + dz);
                    const res = typeof shadeFn === 'function' ? shadeFn(wx, wy, wz, t) : shadeFn;
                    if (res == null) continue;
                    if (typeof res === 'object' && 'color' in res) {
                      point(wx, wy, wz, res.color, res.mat || mat);
                    } else {
                      point(wx, wy, wz, res, mat);
                    }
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
  nocturnalDilate: 0.72,
  nightGlow: 0.36,
  moodTint: 'hearth_amber',
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({ min: Object.freeze([-0.03, 0.0225, 0.045]), max: Object.freeze([-0.015, 0.0375, 0.06]) }),
    center: Object.freeze([-0.0225, 0.03, 0.0525]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VOXEL_SIZE,
    pupilShape: 'Round',
    irisHex: '#f0a629',
    eyelidHex: '#7a2f16',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({ min: Object.freeze([0.0225, 0.0225, 0.045]), max: Object.freeze([0.0375, 0.0375, 0.06]) }),
    center: Object.freeze([0.03, 0.03, 0.0525]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VOXEL_SIZE,
    pupilShape: 'Round',
    irisHex: '#f0a629',
    eyelidHex: '#7a2f16',
    nocturnal: true,
  }),
]);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'canid_fox',
  archetype: 'digitigrade_predator',
  intelligenceTier: 'Medium',
  dignityTier: 'MischievousSocial',
});

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: VOXEL_SIZE,
  speciesRigTarget: 'cinder_hearth_fox_kit',
  speciesClade: 'canid_fox',
  channels: {
    eyelids: { eyeWidthV: 2, eyeHeightV: 2, lashHex: '#1d1616', eyelidHex: '#bd5324' },
    mouth: { bone: 'head', lipHex: '#2c201e', backingHex: '#171110' },
    overlays: { eyeGlow01: 0.34, eyeGlowHex: '#ffce54' },
  },
});

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 3.3,
  breathHz: 0.92,
  breath: 0.022,
  sway: 0.045,
  tailLag: 0.72,
  crestLag: 0.28,
  intelligenceTier: 'Medium',
  emergentActions: Object.freeze(['sun_bask', 'doze', 'sleep', 'groom']),
  anatomicalPreset: 'canid',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});

export const MOTION_FIT = null;

function buildFoxEar(sideSign, point) {
  // Large endearing triangular fox-kit ears mirrored cleanly around cx = 0.5 (2-3 vox thick for LOD1)
  for (let y = 21; y <= 35; y++) {
    const t = (y - 21) / 14;
    const cx = 0.5 + sideSign * (3.5 + t * 3.4 + Math.sin(t * Math.PI * 0.85) * 0.8);
    const cz = 10.6 - t * 0.5;
    const halfW = t > 0.9 ? 0.55 : t > 0.78 ? 1.15 : Math.max(1.2, (1.0 - Math.pow(t, 1.15)) * 3.9 + 0.5);
    const iw = Math.ceil(halfW);
    for (let u = -iw; u <= iw; u++) {
      const f = u / Math.max(1, halfW);
      if (Math.abs(f) > 1.02) continue;
      const wx = Math.round(cx + u);
      const isOuter = Math.abs(f) > 0.72;
      const isMedial = sideSign * u < -halfW * 0.55 && t > 0.08 && t < 0.72;
      const isTip = t > 0.78;
      const frontZ = Math.round(cz + 0.8);
      const innerCol = isTip
        ? PAL.sootDeep
        : isMedial
          ? PAL.creamIvory
          : isOuter
            ? PAL.russetDeep
            : t > 0.42
              ? PAL.earInnerDeep
              : Math.abs(f) < 0.35
                ? PAL.earInnerMid
                : PAL.earInnerSoft;
      point(wx, y, frontZ, innerCol, 'fur');
      point(wx, y, frontZ - 1, isTip ? PAL.sootDark : PAL.russetMid, 'fur');
      point(wx, y, frontZ - 2, isTip ? PAL.sootDeep : isOuter ? PAL.russetDeep : PAL.russetDark, 'fur');
      if (t < 0.48) {
        point(wx, y, frontZ - 3, PAL.russetDark, 'fur');
      }
      if (isMedial && y % 3 === 0 && t < 0.55) {
        point(wx - sideSign, y, frontZ, PAL.creamIvory, 'fur');
      }
    }
  }
}

function buildFoxLeg(sideSign, isFront, point, ellipsoid, rod) {
  const cx = 0.5 + sideSign * (isFront ? 3.5 : 3.9);
  if (isFront) {
    ellipsoid(cx, 11.2, 5.8, 2.2, 2.8, 2.4, (x, y, z, _nx, ny) => (
      ny < -0.35 ? PAL.creamWarm : SHADE_RUSSET(x, y, z)
    ), 'fur');
    rod([
      [cx, 10.6, 5.8, 1.9],
      [cx, 6.4, 5.4, 1.65],
      [cx, 2.2, 6.4, 1.55],
    ], (x, y, z) => (
      y <= 4 ? SHADE_SOOT(x, y, z) : y <= 6 ? PAL.russetDeep : SHADE_RUSSET(x, y, z)
    ), 'fur');
    const px0 = sideSign < 0 ? -4 : 3;
    for (let dx = 0; dx <= 2; dx++) {
      for (let dz = 5; dz <= 8; dz++) {
        point(px0 + dx, 0, dz, dz === 8 ? PAL.sootDark : PAL.pawPad, 'fur');
        point(px0 + dx, 1, dz, dz === 8 ? PAL.creamWarm : PAL.sootMid, 'fur');
      }
    }
  } else {
    ellipsoid(cx, 11.6, -7.2, 2.4, 3.4, 3.1, (x, y, z, _nx, ny) => (
      ny > 0.35 ? PAL.russetDeep : y < 9.5 ? PAL.russetWarm : SHADE_RUSSET(x, y, z)
    ), 'fur');
    rod([
      [cx, 10.8, -6.8, 2.05],
      [cx, 7.6, -5.0, 1.7],
      [cx, 4.6, -8.8, 1.6],
      [cx, 2.0, -7.8, 1.52],
    ], (x, y, z) => (
      y <= 4 ? SHADE_SOOT(x, y, z) : y <= 6 ? PAL.russetDeep : SHADE_RUSSET(x, y, z)
    ), 'fur');
    const px0 = sideSign < 0 ? -5 : 4;
    for (let dx = 0; dx <= 2; dx++) {
      for (let dz = -9; dz <= -6; dz++) {
        point(px0 + dx, 0, dz, dz === -6 ? PAL.sootDark : PAL.pawPad, 'fur');
        point(px0 + dx, 1, dz, dz === -6 ? PAL.creamWarm : PAL.sootMid, 'fur');
      }
    }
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

  // 1. BODY (plump hearth-fox cub trunk, soot-kissed dorsal whisper, curled cream neck ruff)
  part('body', 'root', [0.5, 12, 0], [-8, 6, -14], [9, 22, 14], ({ ellipsoid }) => {
    for (let z = -11; z <= 10; z++) {
      const t = (z + 11) / 21;
      const rx = 4.9 + Math.sin(t * Math.PI) * 1.15;
      const ry = 4.6 + Math.sin(t * Math.PI) * 0.8 + (t > 0.65 ? (t - 0.65) * 2.2 : 0);
      const cy = 12.6 + (t > 0.68 ? (t - 0.68) * 2.0 : 0);
      ellipsoid(0.5, cy, z, rx, ry, 0.96, (x, y, zz, nx, ny) => {
        const mx = x < 1 ? 1 - x : x;
        const n = hash3(mx, y, zz);
        if (ny < -0.32) return n > 0.45 ? PAL.creamIvory : SHADE_CREAM(mx, y, zz);
        if (ny < 0.08 && t > 0.52) return n > 0.5 ? PAL.creamPeach : PAL.russetGlow;
        if (ny > 0.72 && Math.abs(nx) < 0.34) return n > 0.58 ? PAL.russetDeep : PAL.russetDark;
        if (ny > 0.42) return n > 0.55 ? PAL.russetDark : SHADE_RUSSET(mx, y, zz);
        return n > 0.62 ? PAL.russetWarm : SHADE_RUSSET(mx, y, zz);
      }, 'fur');
    }

    // Lush curled cream hearth-ruff flaring around upper chest & neck
    ellipsoid(0.5, 14.2, 9.6, 5.2, 4.4, 2.8, (x, y, z, nx, ny) => {
      const mx = x < 1 ? 1 - x : x;
      const curl = Math.sin(Math.atan2(ny, nx) * 7.0);
      if (ny > 0.55 && z < 10) return PAL.russetWarm;
      if (curl > 0.35 || z >= 11) return PAL.creamIvory;
      return hash3(mx, y, z) > 0.45 ? PAL.creamWarm : PAL.creamPeach;
    }, 'fur');
    // Sculpted scalloped lower bib tuft
    ellipsoid(0.5, 10.6, 10.4, 3.6, 2.6, 2.1, (x, y, z, _nx, ny) => (
      ny < -0.1 ? PAL.creamIvory : PAL.creamWarm
    ), 'fur');
  });

  // 2. HEAD (adorable oversized fox-kit cranium, cream cheek ruffs, espresso nose, symmetric LOD1 eyes)
  part('head', 'body', [0.5, 16, 8], [-10, 12, 4], [11, 26, 24], ({ point, ellipsoid }) => {
    // Seamless neck bridge
    ellipsoid(0.5, 16.8, 9.0, 4.1, 3.5, 2.8, (_x, _y, _z, _nx, ny) => (
      ny < -0.2 ? PAL.creamIvory : PAL.russetMid
    ), 'fur');

    // Rounded kit skull
    ellipsoid(0.5, 19.6, 12.2, 5.8, 4.9, 5.2, (x, y, z, nx, ny) => {
      const mx = x < 1 ? 1 - x : x;
      const n = hash3(mx, y, z);
      if (ny < -0.22 || (z >= 14 && Math.abs(nx) > 0.38 && ny < 0.25)) {
        return n > 0.45 ? PAL.creamIvory : PAL.creamWarm;
      }
      if (ny > 0.65 && Math.abs(nx) < 0.36) return n > 0.5 ? PAL.russetDeep : PAL.russetDark;
      if (ny > 0.45) return n > 0.5 ? PAL.russetDark : PAL.russetMid;
      return n > 0.6 ? PAL.russetWarm : SHADE_RUSSET(mx, y, z);
    }, 'fur');

    // Plush outward cream cheek tufts
    for (const s of [-1, 1]) {
      ellipsoid(0.5 + s * 4.8, 17.6, 12.6, 2.3, 2.2, 2.6, (x, y, z, _nx, ny) => {
        const mx = x < 1 ? 1 - x : x;
        if (ny > 0.45) return PAL.russetWarm;
        return hash3(mx, y, z) > 0.4 ? PAL.creamIvory : PAL.creamWarm;
      }, 'fur');
    }

    // Dainty short kit muzzle
    for (let z = 15; z <= 20; z++) {
      const t = (z - 15) / 5;
      const rx = 3.5 - t * 1.45;
      const ry = 2.6 - t * 0.75;
      const cy = 17.8 - t * 0.6;
      ellipsoid(0.5, cy, z, rx, ry, 0.92, (x, y, zz, _nx, ny) => {
        if (ny < -0.18) return PAL.creamIvory;
        if (ny > 0.48 && zz < 19) return PAL.russetWarm;
        return PAL.creamWarm;
      }, 'fur');
    }

    // Glossy espresso button nose centered symmetrically on cx = 0.5 (x = 0, 1)
    for (const x of [0, 1]) {
      point(x, 17, 20, PAL.noseEspresso, 'fur');
      point(x, 17, 21, PAL.noseEspresso, 'fur');
      point(x, 18, 20, PAL.noseGloss, 'fur');
      point(x, 16, 20, PAL.sootDark, 'fur');
    }

    // Warm soot brow accents & cute cream dot-brows framing eyes
    for (const s of [-1, 1]) {
      const xIn = s < 0 ? -2 : 3;
      const xOut = s < 0 ? -3 : 4;
      point(xIn, 21, 16, PAL.creamIvory, 'fur');
      point(xOut, 21, 16, PAL.creamWarm, 'fur');
      point(xOut, 20, 17, PAL.sootDark, 'fur');

      // Exact 2x2x2 bin-aligned luminous golden-amber eyes!
      // lo = [-10, 12, 4] (all even) ->
      //   x = {-3, -2} -> bin 3; x = {3, 4} -> bin 6..7? Check:
      //   -3 - (-10) = 7 (odd), -2 - (-10) = 8 (even)!
      // Use EXACT bin pairs around cx = 0.5: {-4, -3} -> ix = {6, 7} (bin 3), {4, 5} -> ix = {14, 15} (bin 7)!
      const bx0 = s < 0 ? -4 : 4;
      const bx1 = s < 0 ? -3 : 5;
      // wy = {18, 19} -> iy = {6, 7} (bin 3, dy=0 is y=18), wz = {15, 16} (front z=16 is iz=12, dz=0)
      for (const ex of [bx0, bx1]) {
        // Backing at z = 14..15 so cornea is 2+ voxels deep
        point(ex, 18, 14, PAL.sootDeep, 'fur');
        point(ex, 19, 14, PAL.sootDeep, 'fur');
        point(ex, 18, 15, PAL.eyeAmber, 'eye_cornea');
        point(ex, 19, 15, PAL.eyeGold, 'eye_cornea');
        point(ex, 18, 16, PAL.eyeAmber, 'eye_cornea');
        point(ex, 19, 16, PAL.eyeObsidian, 'eye_cornea');
      }
      // Vivid bright amber iris on the dy=0,dz=0 front LOD1 face (identically colored for both ex!)
      for (const ex of [bx0, bx1]) {
        point(ex, 18, 16, PAL.eyeAmber, 'eye_cornea');
        point(ex, 18, 17, PAL.eyeGold, 'eye_cornea');
      }
      // Inner pupil depth & crisp LOD0 catchlight glint at upper bin row (dy=1)
      point(s < 0 ? -3 : 4, 19, 17, PAL.eyeObsidian, 'eye_cornea');
      point(s < 0 ? -4 : 5, 19, 17, PAL.eyeGlint, 'eye_cornea');
      point(s < 0 ? -4 : 5, 19, 16, PAL.eyeGlint, 'eye_cornea');
    }
  });

  // 3-4. EAR_L & EAR_R (oversized expressive fox-kit ears mirrored around cx = 0.5)
  part('ear_l', 'head', [-3, 21, 10], [-12, 18, 4], [0, 36, 14], ({ point }) => {
    buildFoxEar(-1, point);
  });
  part('ear_r', 'head', [4, 21, 10], [0, 18, 4], [13, 36, 14], ({ point }) => {
    buildFoxEar(1, point);
  });

  // 5. TAIL_0 (plush curving fox-kit tail base)
  part('tail_0', 'body', [0.5, 13, -10], [-6, 6, -24], [7, 20, -8], ({ ellipsoid }) => {
    for (let z = -22; z <= -9; z++) {
      const t = (z + 22) / 13;
      const r = 3.2 + Math.sin(t * Math.PI * 0.9) * 1.25;
      const cy = 12.2 + Math.pow(1.0 - t, 1.3) * 2.2;
      ellipsoid(0.5, cy, z, r, r * 0.95, 0.95, (x, y, zz, nx, ny) => {
        const mx = x < 1 ? 1 - x : x;
        const n = hash3(mx, y, zz);
        if (ny < -0.28) return PAL.creamWarm;
        if (ny > 0.6 && Math.abs(nx) < 0.4) return PAL.russetDeep;
        return n > 0.55 ? PAL.russetWarm : SHADE_RUSSET(mx, y, zz);
      }, 'fur');
    }
  });

  // 6. TAIL_1 (sweeping fluffy curled tail plume with glowing amber-gold ember tip!)
  part('tail_1', 'tail_0', [0.5, 14, -20], [-6, 8, -36], [7, 28, -18], ({ ellipsoid, point }) => {
    for (let i = 0; i <= 18; i++) {
      const t = i / 18;
      // Graceful sweeping upward S-curl framing the kit silhouette cleanly from every angle
      const cz = -20.5 - Math.sin(t * Math.PI * 0.72) * 11.2;
      const cy = 13.8 + Math.pow(t, 1.15) * 10.2;
      const r = t < 0.62 ? 4.35 + Math.sin(t * Math.PI) * 1.15 : Math.max(1.5, 4.8 * (1.0 - (t - 0.58) / 0.52));
      ellipsoid(0.5, cy, cz, r * 0.98, r * 0.98, 1.25, (x, y, zz, _nx, ny) => {
        const mx = x < 1 ? 1 - x : x;
        if (t >= 0.62) {
          const glowCore = t > 0.78 ? PAL.emberCore : t > 0.68 ? PAL.emberGold : PAL.emberAmber;
          return { color: ny < -0.35 && t < 0.75 ? PAL.emberDeep : glowCore, mat: 'emissive_rune' };
        }
        if (t >= 0.48) {
          const lick = Math.sin(Math.atan2(y - cy, x - 0.5) * 4.0) * 0.08 + t;
          if (lick > 0.58) return { color: PAL.emberAmber, mat: 'emissive_rune' };
          return PAL.russetDeep;
        }
        const n = hash3(mx, y, zz);
        if (ny < -0.3) return PAL.creamWarm;
        if (ny > 0.55) return PAL.russetDeep;
        return n > 0.55 ? PAL.russetWarm : SHADE_RUSSET(mx, y, zz);
      }, 'fur');
    }
    // 6-connected glowing ember crest licking upward from tip
    for (const x of [0, 1]) {
      point(x, 25, -29, PAL.emberGold, 'emissive_rune');
      point(x, 26, -29, PAL.emberCore, 'emissive_rune');
      point(x, 25, -28, PAL.emberAmber, 'emissive_rune');
    }
  });

  // 7-10. Four nimble soot-stockinged paws strictly grounded at y = 0..1
  part('leg_fl', 'body', [-3, 10, 6], [-8, 0, 2], [0, 15, 10], ({ point, ellipsoid, rod }) => {
    buildFoxLeg(-1, true, point, ellipsoid, rod);
  });
  part('leg_fr', 'body', [4, 10, 6], [0, 0, 2], [8, 15, 10], ({ point, ellipsoid, rod }) => {
    buildFoxLeg(1, true, point, ellipsoid, rod);
  });
  part('leg_bl', 'body', [-4, 11, -7], [-8, 0, -12], [0, 16, -2], ({ point, ellipsoid, rod }) => {
    buildFoxLeg(-1, false, point, ellipsoid, rod);
  });
  part('leg_br', 'body', [5, 11, -7], [0, 0, -12], [8, 16, -2], ({ point, ellipsoid, rod }) => {
    buildFoxLeg(1, false, point, ellipsoid, rod);
  });

  const handle = kernel.complete();
  const baseAnimate = handle.animate.bind(handle);
  handle.animate = (timeSec, action = 'idle', params) => {
    const t = Number.isFinite(timeSec) ? timeSec : 0;
    const act = String(action || 'idle').toLowerCase();
    const res = baseAnimate(t, action, params);
    const isMove = act === 'walk' || act === 'run' || act === 'prowl';
    const isExcited = act === 'special' || act === 'attack';
    const freq = act === 'run' ? 11.2 : isMove ? 6.2 : 1.9;

    const body = handle.joints.body;
    if (body) {
      body.rotation.x = isMove ? 0.04 * Math.sin(t * freq * 2) : 0.018 * Math.sin(t * 1.5);
      body.rotation.y = isMove ? 0.055 * Math.sin(t * freq) : 0.02 * Math.sin(t * 1.1);
    }
    const head = handle.joints.head;
    if (head) {
      head.rotation.y = isExcited ? 0.28 * Math.sin(t * 3.1) : (isMove ? -0.06 : 0.14) * Math.sin(t * 1.4 + 0.5);
      head.rotation.x = isExcited ? -0.12 : 0.045 * Math.sin(t * 2.0);
      head.rotation.z = isExcited ? 0.16 * Math.sin(t * 2.0) : 0.03 * Math.cos(t * 1.2);
    }
    const earL = handle.joints.ear_l;
    const earR = handle.joints.ear_r;
    const twitch = isExcited ? 0.24 * Math.sin(t * 7.5) : 0.08 * Math.sin(t * 2.5);
    if (earL) {
      earL.rotation.z = -0.05 - twitch * 0.6;
      earL.rotation.x = 0.09 * Math.sin(t * (isExcited ? 6.2 : 2.1));
    }
    if (earR) {
      earR.rotation.z = 0.05 + twitch * 0.6;
      earR.rotation.x = 0.09 * Math.sin(t * (isExcited ? 6.2 : 2.1) + 0.8);
    }
    const tail0 = handle.joints.tail_0;
    const tail1 = handle.joints.tail_1;
    const wag = isMove ? 0.26 : isExcited ? 0.36 : 0.15;
    if (tail0) {
      tail0.rotation.y = wag * Math.sin(t * (isMove ? freq : 2.6) - 0.5);
      tail0.rotation.x = isExcited ? 0.18 : 0.06 * Math.sin(t * 1.9);
    }
    if (tail1) {
      tail1.rotation.y = wag * 1.4 * Math.sin(t * (isMove ? freq : 2.6) - 1.2);
      tail1.rotation.x = isExcited ? 0.22 : 0.08 * Math.cos(t * 1.9);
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
      j.rotation.x = isMove
        ? (act === 'run' ? 0.42 : 0.28) * Math.sin(t * freq + phase)
        : 0.025 * Math.sin(t * 1.6 + phase);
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
  min: Object.freeze({ x: -0.0675, y: 0.0, z: -0.2025 }),
  max: Object.freeze({ x: 0.0675, y: 0.27, z: 0.2026 }),
});

export function createInstance() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ASSET_ID,
    name: '炉火小狐',
    nameEn: 'Cinder Hearth Fox Kit',
    lore: '晨星高地炉火守望者豢养的暖绒幼狐，四足覆着烟灰短毛，颈围卷曲乳白绒毛，蓬松尾梢燃着温润琥珀金芒。',
    icon: `icon_${ASSET_ID}`,
    tags: Object.freeze(['pet', 'companion', 'familiar', 'fox', 'hearth', 'morningstar']),
    sizeTier: 'small_fauna',
    bodySizeM: 0.42,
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
  i18nKey: `pack.companion_familiars.pets.${ASSET_ID}.name`,
  i18nLoreKey: `pack.companion_familiars.pets.${ASSET_ID}.lore`,
  name: '炉火小狐',
  nameEn: 'Cinder Hearth Fox Kit',
  lore: '晨星高地炉火守望者豢养的暖绒幼狐，四足覆着烟灰短毛，颈围卷曲乳白绒毛，蓬松尾梢燃着温润琥珀金芒。',
  category: 'pet',
  subCategory: 'companion_familiar_mammal',
  domain: 'pets',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  craftTier: MASTER,
  biomeId: BIOME_ID,
  tags: Object.freeze(['pet', 'companion', 'familiar', 'fox', 'hearth', 'morningstar']),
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
