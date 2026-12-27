/**
 * @file src/content/packs/fauna/alpine_and_coastal_critters/crit_alp_snow_ibex_kid.js
 * Alpine ambient critter: Snow Ibex Kid (`crit_alp_snow_ibex_kid`).
 * Biome target: `alpine_frost_ridge`.
 *
 * Pure-JS zero-three articulated voxel sculpt:
 * - Sturdy frosted ivory-grey thick mountain fleece body (`fur`) with soft taupe-slate flank
 *   saddle, cream chest ruff, warm shadow belly, and alert upturned rump tail.
 * - Nimble alpine neck (`neck`) and expressive kid head (`head`) with frosted ears, soft dark
 *   muzzle pad, golden horizontal-rect eyes (`eye_cornea`, 2 vox deep), and signature
 *   backward-swept ribbed dark-slate horns (`scale`, 2-3 vox thick for LOD1 survival).
 * - Four articulated legs (`leg_fl`, `leg_fr`, `leg_bl`, `leg_br`) with anatomical knee/hock
 *   angles, shaded lower shanks, and crisp dark cloven hooves grounded at y = 0..1.
 * - 9 bones (8 solid + `root`), 10 drawCalls (<= 12), zero `matte_voxel` vertices.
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

export const ASSET_ID = 'crit_alp_snow_ibex_kid';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_alpine_and_coastal_critters';
export const BIOME_ID = 'alpine_frost_ridge';
export const VOXEL_SIZE = 0.0085;
export const VOXEL_SIZE_M = VOXEL_SIZE;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'graze',
  'special',
  'attack',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const PAL = Object.freeze({
  fleeceSnow: 0xeef1f5,
  fleeceIvory: 0xdce1e6,
  fleeceMid: 0xc2c7ce,
  fleeceShade: 0x9ea3ad,
  flankTaupe: 0x8a827d,
  flankSlate: 0x6d6868,
  bellyCream: 0xe9e4da,
  bellyShadow: 0xb9b4ab,
  shankMid: 0x5c5c66,
  shankDark: 0x3b3d47,
  earInner: 0xc9a8a8,
  earEdge: 0x4c4d57,
  muzzleDark: 0x2f3038,
  nosePad: 0x1c1d22,
  chinTuft: 0xd6d2c9,
  hornDark: 0x242730,
  hornMid: 0x3a404c,
  hornRib: 0x586170,
  hornFrost: 0x7c8696,
  hoofSole: 0x18191e,
  hoofWall: 0x2a2c36,
  hoofCoronet: 0x474954,
  eyeGold: 0xdfa836,
  eyeAmber: 0xb07c1e,
  eyePupil: 0x121216,
  eyeSclera: 0xe8e4dc,
  eyeGlint: 0xfff8e6,
});

const SHADE_FLEECE = paint('fur', PAL.fleeceIvory, { variance: 0.08 });
const SHADE_HORN = paint('scale', PAL.hornMid, { variance: 0.07 });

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
          const steps = Math.max(6, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 2.6));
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
                  if (dx * dx + dy * dy + dz * dz <= r * r + 0.18) {
                    const wx = Math.round(px + dx);
                    const wy = Math.round(py + dy);
                    const wz = Math.round(pz + dz);
                    const res = typeof shadeFn === 'function' ? shadeFn(wx, wy, wz, t, i + t) : shadeFn;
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
  pupilShape: 'HorizontalRect',
  nocturnalDilate: 0.22,
  nightGlow: 0.08,
  moodTint: 'amber_goat',
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.051, 0.0, 0.017]),
      max: Object.freeze([-0.034, 0.0255, 0.0425]),
    }),
    center: Object.freeze([-0.0425, 0.0128, 0.0298]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: VOXEL_SIZE,
    pupilShape: 'HorizontalRect',
    irisHex: '#dfa836',
    eyelidHex: '#4c4d57',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.034, 0.0, 0.017]),
      max: Object.freeze([0.051, 0.0255, 0.0425]),
    }),
    center: Object.freeze([0.0425, 0.0128, 0.0298]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: VOXEL_SIZE,
    pupilShape: 'HorizontalRect',
    irisHex: '#dfa836',
    eyelidHex: '#4c4d57',
    nocturnal: false,
  }),
]);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'horse_cattle_swine',
  archetype: 'ungulate_quadruped',
  intelligenceTier: 'Low',
  dignityTier: 'SkittishPrey',
});

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: VOXEL_SIZE,
  speciesRigTarget: 'snow_ibex_kid',
  speciesClade: 'horse_cattle_swine',
  channels: {
    eyelids: { eyeWidthV: 3, eyeHeightV: 3, lashHex: '#2f3038', eyelidHex: '#4c4d57' },
    mouth: { bone: 'head', lipHex: '#2f3038', backingHex: '#1c1d22' },
    overlays: { eyeGlow01: 0.05, eyeGlowHex: '#dfa836' },
  },
});

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'forage',
  strideHz: 2.15,
  breathHz: 0.55,
  breath: 0.018,
  sway: 0.032,
  tailLag: 0.42,
  crestLag: 0.14,
  intelligenceTier: 'Low',
  emergentActions: Object.freeze(['graze', 'doze', 'sleep', 'flee_panic']),
  anatomicalPreset: 'ungulate',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});

export const MOTION_FIT = null;

function shadeFleeceCoat(x, y, z, ny, hasFlankStripe = false) {
  const n = hash3(x, y, z);
  // Subtle tuft lock ridges flowing downward along the fleece
  const lockWave = Math.sin(z * 0.55 + Math.sin(y * 0.45) * 0.8 + x * 0.35);
  if (ny < -0.45) {
    return n > 0.52 ? PAL.bellyCream : PAL.bellyShadow;
  }
  if (hasFlankStripe && Math.abs(x) >= 4) {
    // Organic curved saddle band tapering smoothly toward shoulder and hip
    const t = (z + 15) / 29;
    const saddleCurve = Math.sin(Math.max(0, Math.min(1, t)) * Math.PI);
    const waveY = 0.08 + Math.sin(z * 0.38) * 0.10;
    const dist = Math.abs(ny - waveY) + (1 - saddleCurve) * 0.42;
    if (dist < 0.22 && lockWave > -0.35) return PAL.flankSlate;
    if (dist < 0.34 && lockWave > -0.15) return PAL.flankTaupe;
  }
  if (ny > 0.65) {
    if (Math.abs(x) <= 1 && z > -10 && z < 10) return n > 0.35 ? PAL.flankTaupe : PAL.fleeceShade;
    return n > 0.45 ? PAL.fleeceSnow : PAL.fleeceIvory;
  }
  if (lockWave > 0.58) return PAL.fleeceSnow;
  if (lockWave < -0.58) return PAL.fleeceShade;
  return n > 0.62 ? PAL.fleeceMid : SHADE_FLEECE(x, y, z);
}

function buildIbexLeg(sideSign, isFront, point, rod) {
  const hipX = sideSign * (isFront ? 6.4 : 6.2);
  const hipZ = isFront ? 9.5 : -10.5;
  const kneeX = sideSign * (isFront ? 6.5 : 6.8);
  const kneeY = isFront ? 10.5 : 11.2;
  const kneeZ = isFront ? 10.6 : -13.6;
  const ankleX = sideSign * (isFront ? 6.4 : 6.6);
  const ankleZ = isFront ? 9.8 : -11.8;
  const hoofX = Math.round(ankleX);
  const hoofZ = Math.round(isFront ? 10.5 : -11.2);

  // Muscular frosted fleece upper thigh / shoulder blending into dark slate lower shank
  rod([
    [hipX, isFront ? 20.5 : 21.8, hipZ, isFront ? 3.4 : 4.2],
    [hipX, 15.2, isFront ? hipZ - 0.4 : hipZ - 1.5, isFront ? 2.6 : 3.1],
    [kneeX, kneeY, kneeZ, 2.25],
    [ankleX, 4.6, ankleZ, 1.85],
    [hoofX, 2.2, hoofZ, 1.75],
  ], (x, y, z) => {
    const n = hash3(x, y, z);
    if (y >= 13) {
      return n > 0.48 ? PAL.fleeceIvory : PAL.fleeceMid;
    }
    if (y >= 9) {
      // Soft knee tuft & dark slate alpine knee patch
      if (isFront && z >= 11 && y <= 12) return PAL.shankDark;
      return n > 0.55 ? PAL.fleeceShade : PAL.shankMid;
    }
    if (y >= 4) {
      return n > 0.52 ? PAL.shankMid : PAL.shankDark;
    }
    return PAL.hoofCoronet;
  }, 'fur');

  // Crisp cloven dark-slate mountain hoof (2 voxels grounded at y = 0..1 for LOD1 survival)
  for (let y = 0; y <= 2; y++) {
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        // Taper toe forward cleanly while keeping solid 2-vox floor footprint
        if (dz === -2 && Math.abs(dx) === 2) continue;
        if (dz === 2 && Math.abs(dx) === 2 && y === 2) continue;
        const wx = hoofX + dx;
        const wz = hoofZ + dz;
        // Subtle front cloven cleft groove on the front toe edge
        if (dz === 2 && dx === 0 && y <= 1) {
          point(wx, y, wz, PAL.hoofSole, 'fur');
          continue;
        }
        const col = y === 0
          ? PAL.hoofSole
          : y === 1
            ? (dz === 2 ? PAL.hoofCoronet : PAL.hoofWall)
            : (dz === -2 ? PAL.shankDark : PAL.hoofCoronet);
        point(wx, y, wz, col, 'fur');
      }
    }
  }
  // Tiny raised rear dewclaws on pastern for unmistakable ungulate silhouette
  point(hoofX - sideSign, 3, hoofZ - 2, PAL.hoofSole, 'fur');
  point(hoofX + sideSign, 3, hoofZ - 2, PAL.hoofSole, 'fur');
}

export function buildVisual(ctx = {}) {
  const kernel = rig(ASSET_ID, VOXEL_SIZE, 'quadruped', ctx, {
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    ...(ctx.motionFit ? { motionFit: ctx.motionFit } : {}),
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    lodStep: 2,
  });
  const part = makeSemanticPart(kernel, 'fur');

  // 1. BODY (thick frosted ivory-grey mountain fleece trunk with subtle shoulder hump)
  part('body', 'root', [0, 22, 0], [-11, 13, -17], [11, 32, 16], ({ ellipsoid }) => {
    for (let z = -15; z <= 14; z++) {
      const t = (z + 15) / 29;
      const rx = 6.2 + Math.sin(t * Math.PI) * 3.1 + (t > 0.65 ? 0.6 : 0);
      const ry = 5.4 + Math.sin(t * Math.PI) * 2.1 + (t > 0.6 ? Math.sin((t - 0.6) * Math.PI * 2.0) * 1.1 : 0);
      const cy = 22.0 + Math.sin(t * Math.PI) * 0.9 + (t > 0.65 ? 0.7 : 0);
      ellipsoid(0, cy, z, rx, ry, 1.0, (x, y, zz, _nx, ny) => {
        return shadeFleeceCoat(x, y, zz, ny, true);
      }, 'fur');
    }
    // Fluffy pale snow-cream rump patch
    ellipsoid(0, 22.5, -14.2, 4.6, 3.8, 2.0, (x, y, z) => (
      hash3(x, y, z) > 0.45 ? PAL.fleeceSnow : PAL.bellyCream
    ), 'fur');
    // Plump frosted brisket chest shield
    ellipsoid(0, 20.8, 12.2, 6.2, 5.2, 3.2, (x, y, z, _nx, ny) => (
      ny < -0.3 ? PAL.bellyCream : hash3(x, y, z) > 0.4 ? PAL.fleeceSnow : PAL.fleeceIvory
    ), 'fur');
  });

  // 2. NECK (upward-swept alert kid neck with thick winter throat ruff)
  part('neck', 'body', [0, 25, 11], [-7, 21, 7], [7, 40, 21], ({ ellipsoid, rod }) => {
    rod([
      [0, 24.5, 10.5, 5.2],
      [0, 29.5, 13.5, 4.4],
      [0, 35.0, 16.5, 3.8],
    ], (x, y, z) => {
      const n = hash3(x, y, z);
      if (z >= 15 && y <= 31) return n > 0.42 ? PAL.fleeceSnow : PAL.bellyCream;
      if (Math.abs(x) <= 1 && z <= 13) return PAL.flankTaupe;
      return shadeFleeceCoat(x, y, z, (y - 28) / 8, false);
    }, 'fur');
    // Shaggy frosted ruff tufts along lower front throat
    ellipsoid(0, 27.5, 15.8, 4.2, 3.6, 2.6, (x, y, z) => (
      hash3(x, y, z) > 0.5 ? PAL.fleeceSnow : PAL.fleeceIvory
    ), 'fur');
  });

  // 3. HEAD (charming ibex kid skull, frosted ears, golden eyes, swept ribbed dark-slate horns)
  part('head', 'neck', [0, 35, 17], [-12, 26, -2], [12, 56, 30], ({ point, ellipsoid, rod }) => {
    // Cranium & cheeks
    ellipsoid(0, 36.2, 18.8, 4.7, 4.4, 4.8, (x, y, z, _nx, ny) => {
      if (ny > 0.65) return hash3(x, y, z) > 0.5 ? PAL.fleeceSnow : PAL.fleeceIvory;
      if (ny < -0.5) return PAL.bellyCream;
      return shadeFleeceCoat(x, y, z, ny, false);
    }, 'fur');

    // Tapered pale wool bridge of nose meeting soft dark kid muzzle pad strictly at tip
    rod([
      [0, 36.0, 21.0, 3.5],
      [0, 34.6, 24.4, 2.75],
      [0, 33.4, 26.8, 2.1],
    ], (x, y, z) => {
      if (z >= 27 && y <= 34) return PAL.muzzleDark;
      if (z >= 26 && Math.abs(x) <= 1 && y === 33) return PAL.nosePad;
      if (y >= 35) return hash3(x, y, z) > 0.4 ? PAL.fleeceSnow : PAL.fleeceIvory;
      if (Math.abs(x) === 2 && y <= 34 && z <= 25) return PAL.fleeceShade;
      return hash3(x, y, z) > 0.5 ? PAL.fleeceIvory : PAL.fleeceMid;
    }, 'fur');

    // Compact dark nose button & adorable young ibex chin tuft
    for (let x = -1; x <= 1; x++) {
      point(x, 34, 28, PAL.muzzleDark, 'fur');
      point(x, 33, 28, PAL.nosePad, 'fur');
    }
    point(0, 34, 29, PAL.nosePad, 'fur');
    point(0, 32, 27, PAL.muzzleDark, 'fur');
    for (let x = -1; x <= 1; x++) {
      point(x, 31, 26, PAL.chinTuft, 'fur');
      if (x === 0) {
        point(0, 30, 25, PAL.fleeceMid, 'fur');
        point(0, 29, 25, PAL.fleeceShade, 'fur');
      }
    }

    // Bilateral ears, golden horizontal-rect eyes (X-layer symmetric for LOD1!), and ribbed horns
    for (const s of [-1, 1]) {
      // Alert lateral frosted ears (2-3 vox thick so LOD1 stays crisp)
      rod([
        [s * 4.2, 37.5, 16.5, 1.5],
        [s * 7.8, 38.6, 15.6, 1.35],
        [s * 10.2, 39.2, 15.2, 0.95],
      ], (x, y, z) => {
        if (z >= 16 && Math.abs(x) >= 6 && y <= 39) return PAL.earInner;
        if (Math.abs(x) >= 9) return PAL.earEdge;
        return PAL.fleeceIvory;
      }, 'fur');

      // Expressive golden goat eyes — identical color across s*4 and s*5 so downsample(2)
      // produces 100% mirror-symmetric eyes on both left and right sides!
      for (let y = 35; y <= 37; y++) {
        for (let z = 19; z <= 21; z++) {
          const isPupil = y === 36 && z >= 19 && z <= 20;
          const isGlint = y === 37 && z === 21;
          const isSclera = y === 35 && z === 19;
          const col = isGlint
            ? PAL.eyeGlint
            : isPupil
              ? PAL.eyePupil
              : isSclera
                ? PAL.eyeSclera
                : y === 35
                  ? PAL.eyeAmber
                  : PAL.eyeGold;
          point(s * 4, y, z, col, 'eye_cornea');
          if (y >= 35 && y <= 37 && z >= 19 && z <= 21 && !(y === 37 && z === 19)) {
            point(s * 5, y, z, col, 'eye_cornea');
          }
        }
      }
      // Subtle slate orbital brow rim above eye
      point(s * 4, 38, 19, PAL.earEdge, 'fur');
      point(s * 4, 38, 20, PAL.earEdge, 'fur');
      point(s * 4, 38, 21, PAL.fleeceMid, 'fur');

      // Signature backward-swept ribbed dark-slate mountain ibex horns (`scale`)
      // Kept >= 1.25 radius through base & mid-arc so LOD1 keeps unbroken curved silhouette
      rod([
        [s * 2.5, 39.2, 18.2, 2.05],
        [s * 3.4, 43.2, 16.4, 1.85],
        [s * 4.4, 47.4, 13.0, 1.68],
        [s * 5.2, 50.6, 8.6, 1.48],
        [s * 5.7, 51.8, 3.8, 1.26],
        [s * 5.9, 50.8, 0.2, 1.05],
      ], (x, y, z, _t, u) => {
        // Pronounced transverse ibex keratin growth ribs
        const rib = Math.sin(u * Math.PI * 3.6);
        if (rib > 0.42) return y > 47 ? PAL.hornFrost : PAL.hornRib;
        if (rib < -0.55) return PAL.hornDark;
        return SHADE_HORN(x, y, z);
      }, 'scale');
    }
  });

  // 4. TAIL (alert stubby upturned ibex tail, cream underside with slate dorsal tuft)
  part('tail', 'body', [0, 25, -14], [-4, 22, -23], [4, 33, -12], ({ rod }) => {
    rod([
      [0, 25.2, -14.0, 2.1],
      [0, 27.6, -17.0, 1.85],
      [0, 30.2, -19.8, 1.4],
    ], (x, y, z) => {
      if (z <= -19 || y >= 29) return PAL.shankDark;
      return hash3(x, y, z) > 0.4 ? PAL.fleeceSnow : PAL.bellyCream;
    }, 'fur');
  });

  // 5-8. Four nimble alpine climbing legs with crisp dark cloven hooves grounded at y = 0..1
  part('leg_fl', 'body', [-6, 20, 9], [-11, 0, 5], [-2, 24, 15], ({ point, rod }) => {
    buildIbexLeg(-1, true, point, rod);
  });
  part('leg_fr', 'body', [6, 20, 9], [2, 0, 5], [11, 24, 15], ({ point, rod }) => {
    buildIbexLeg(1, true, point, rod);
  });
  part('leg_bl', 'body', [-6, 21, -10], [-11, 0, -17], [-2, 25, -6], ({ point, rod }) => {
    buildIbexLeg(-1, false, point, rod);
  });
  part('leg_br', 'body', [6, 21, -10], [2, 0, -17], [11, 25, -6], ({ point, rod }) => {
    buildIbexLeg(1, false, point, rod);
  });

  const handle = kernel.complete();
  const baseAnimate = handle.animate.bind(handle);
  handle.animate = (timeSec, action = 'idle', params) => {
    const t = Number.isFinite(timeSec) ? timeSec : 0;
    const act = String(action || 'idle').toLowerCase();
    const res = baseAnimate(t, action, params);
    const isMove = act === 'walk' || act === 'run' || act === 'backstep';
    const freq = act === 'run' ? 8.2 : isMove ? 4.8 : 1.7;
    const body = handle.joints.body;
    const neck = handle.joints.neck;
    const head = handle.joints.head;
    const tail = handle.joints.tail;
    if (body) {
      body.rotation.x = act === 'special' ? -0.10 * Math.abs(Math.sin(t * 2.2)) : (isMove ? 0.035 * Math.sin(t * freq * 2) : 0.012 * Math.sin(t * 1.4));
      body.rotation.y = isMove ? 0.045 * Math.sin(t * freq) : 0.015 * Math.sin(t * 1.1);
    }
    if (neck) {
      neck.rotation.x = act === 'graze' ? 0.42 : act === 'special' ? -0.16 * Math.sin(t * 2.4) : 0.06 * Math.sin(t * 1.5);
      neck.rotation.y = 0.08 * Math.sin(t * 1.3 + 0.4);
    }
    if (head) {
      head.rotation.x = act === 'graze' ? 0.25 : act === 'special' ? 0.14 * Math.sin(t * 3.1) : 0.05 * Math.sin(t * 2.0 + 0.3);
      head.rotation.y = (act === 'special' ? 0.22 : 0.12) * Math.sin(t * 1.45 + 0.8);
    }
    if (tail) {
      tail.rotation.x = (isMove ? 0.22 : 0.14) * Math.sin(t * (isMove ? freq * 1.5 : 3.2));
      tail.rotation.z = 0.18 * Math.sin(t * 4.1 + 0.5);
    }
    const legPairs = [
      ['leg_fl', 0],
      ['leg_br', 0.22],
      ['leg_fr', Math.PI],
      ['leg_bl', Math.PI + 0.22],
    ];
    for (const [key, phase] of legPairs) {
      const j = handle.joints[key];
      if (!j) continue;
      if (isMove) {
        j.rotation.x = (act === 'run' ? 0.36 : 0.26) * Math.sin(t * freq + phase);
      } else if (act === 'special') {
        j.rotation.x = key === 'leg_fl' ? -0.22 * Math.abs(Math.sin(t * 3.0)) : 0.03 * Math.sin(t * 2.0 + phase);
      } else {
        j.rotation.x = 0.02 * Math.sin(t * 1.6 + phase);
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
  min: Object.freeze({ x: -0.0978, y: 0.0, z: -0.2168 }),
  max: Object.freeze({ x: 0.0978, y: 0.459, z: 0.2168 }),
});

export function createInstance() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ASSET_ID,
    name: '雪岩羱羊羔',
    nameEn: 'Snow Ibex Kid',
    lore: '栖息于霜脊岩壁的年轻羱羊，覆有霜灰厚绒毛，向后弯折的深灰棱角与乌黑蹄甲稳稳踏住冰石。',
    icon: `icon_${ASSET_ID}`,
    tags: Object.freeze(['fauna', 'tiny_critter', 'alpine', 'ibex', 'alpine_frost_ridge', 'ambient_critter']),
    sizeTier: 'tiny_critter',
    bodySizeM: 0.45,
    rigCategory: 'quadruped',
    voxelSize: VOXEL_SIZE,
    habitatMedium: 'terrestrial',
    dietType: 'herbivore',
    enforcePlainNaming: true,
    buildRigFn: () => buildVisual(),
  });
}

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  id: ASSET_ID,
  i18nKey: `pack.alpine_coastal.fauna.${ASSET_ID}.name`,
  i18nLoreKey: `pack.alpine_coastal.fauna.${ASSET_ID}.lore`,
  name: '雪岩羱羊羔',
  nameEn: 'Snow Ibex Kid',
  lore: '栖息于霜脊岩壁的年轻羱羊，覆有霜灰厚绒毛，向后弯折的深灰棱角与乌黑蹄甲稳稳踏住冰石。',
  category: 'fauna',
  subCategory: 'ambient_alpine_ungulate',
  domain: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  craftTier: MASTER,
  biomeId: BIOME_ID,
  tags: Object.freeze(['fauna', 'tiny_critter', 'alpine', 'ibex', 'alpine_frost_ridge', 'ambient_critter']),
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
