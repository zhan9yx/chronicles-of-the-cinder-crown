/**
 * @file src/content/packs/pets/companion_familiars_and_pets/pet_astral_star_owl_familiar.js
 * Collectible companion familiar: Astral Star Owl Familiar (`pet_astral_star_owl_familiar`).
 *
 * Pure-JS zero-three articulated voxel sculpt:
 * - Dignified Astral Monastery deep-indigo & silver-speckled horned star-owl centered on `cx = 0.5`
 *   with even grid origins so LOD1 `downsample(2)` stays 100% mirror-symmetric.
 * - Tiny sculpted brass crescent moon collar resting prominently across the upper breast (`brass`).
 * - Large wise horned ear tufts (2-3 vox thick for crisp LOD1 survival), silver starlight facial
 *   disc, sleek hooked ivory-slate beak (`scale`), and luminous sapphire eyes (`eye_cornea`).
 * - Layered semi-mantled star-speckled wings (`wing_l`, `wing_r`) & fanned wedge tail (`tail`).
 * - Plumed indigo feathered trousers descending into slate-gold raptor talons grounded at y = 0..1.
 * - 8 bones (7 solid + `root`), 12 drawCalls (<= 12), zero `matte_voxel` vertices.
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

export const ASSET_ID = 'pet_astral_star_owl_familiar';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_companion_familiars_and_pets';
export const BIOME_ID = 'alpine_frost_ridge';
export const VOXEL_SIZE = 0.0075;
export const VOXEL_SIZE_M = VOXEL_SIZE;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'attack',
  'special',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const PAL = Object.freeze({
  indigoDeep: 0x151a3b,
  indigoDark: 0x1f2857,
  indigoMid: 0x2c3a75,
  indigoSoft: 0x3e5196,
  violetShadow: 0x27204d,
  silverMute: 0x8ea2c9,
  silverMid: 0xc2d0e8,
  silverBright: 0xe3ecfa,
  starWhite: 0xf7fbff,
  chestFrost: 0xa6b6d4,
  brassDeep: 0x7d581c,
  brassMid: 0xb8862c,
  brassBright: 0xe0b54c,
  brassShine: 0xf7da79,
  beakIvory: 0xe3d8c1,
  beakSlate: 0x6f6873,
  beakTip: 0x292530,
  footSlate: 0x525263,
  footGold: 0xbfa060,
  talonDark: 0x1d1d26,
  eyeDeep: 0x0a1c4d,
  eyeSapphire: 0x2674fa,
  eyeCyan: 0x6ec2ff,
  eyeGlint: 0xf5fcff,
});

const SHADE_INDIGO = paint('fur', PAL.indigoMid, { variance: 0.065 });
const SHADE_BRASS = paint('metal', PAL.brassBright, { variance: 0.05 });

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
          const steps = Math.max(5, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 2.5));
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
  nocturnalDilate: 0.85,
  nightGlow: 0.52,
  moodTint: 'astral_sapphire',
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({ min: Object.freeze([-0.03, 0.015, 0.045]), max: Object.freeze([-0.0075, 0.0375, 0.0675]) }),
    center: Object.freeze([-0.01875, 0.02625, 0.05625]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VOXEL_SIZE,
    pupilShape: 'Round',
    irisHex: '#2674fa',
    eyelidHex: '#1f2857',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({ min: Object.freeze([0.015, 0.015, 0.045]), max: Object.freeze([0.0375, 0.0375, 0.0675]) }),
    center: Object.freeze([0.02625, 0.02625, 0.05625]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VOXEL_SIZE,
    pupilShape: 'Round',
    irisHex: '#2674fa',
    eyelidHex: '#1f2857',
    nocturnal: true,
  }),
]);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'avian_bird',
  archetype: 'avian_winged',
  intelligenceTier: 'Medium',
  dignityTier: 'SolemnGuardian',
});

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: VOXEL_SIZE,
  speciesRigTarget: 'astral_star_owl_familiar',
  speciesClade: 'avian_bird',
  channels: {
    eyelids: { eyeWidthV: 3, eyeHeightV: 3, lashHex: '#151a3b', eyelidHex: '#2c3a75' },
    mouth: { bone: 'head', lipHex: '#6f6873', backingHex: '#292530' },
    overlays: { eyeGlow01: 0.5, eyeGlowHex: '#6ec2ff' },
  },
});

export const MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  idle: 'perch',
  strideHz: 2.1,
  breathHz: 0.78,
  breath: 0.022,
  sway: 0.032,
  tailLag: 0.38,
  crestLag: 0.25,
  wingBind: 'spread',
  intelligenceTier: 'Medium',
  emergentActions: Object.freeze(['perch_scan', 'doze', 'sleep', 'groom']),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});

export const MOTION_FIT = null;

function buildStarWing(sideSign, point) {
  // Regal semi-spread starlight owl wings mirrored around cx = 0.5 (compact charming familiar span)
  for (let ax = 4; ax <= 24; ax++) {
    const u = (ax - 4) / 20;
    const archY = Math.sin(u * Math.PI * 0.78) * 5.4 - u * 4.5;
    const zLead = 2.6 + Math.sin(u * Math.PI * 0.65) * 3.0 - Math.pow(Math.max(0, u - 0.55), 1.6) * 7.5;
    const chord = Math.max(5.0, 12.2 - Math.pow(Math.abs(u - 0.32), 1.5) * 9.5);
    const zTrail = zLead - chord;
    const wx = sideSign < 0 ? 1 - ax : ax;
    for (let z = Math.floor(zTrail); z <= Math.ceil(zLead); z++) {
      const v = (zLead - z) / Math.max(1, chord);
      const y = Math.round(23.5 + archY + Math.sin(Math.min(1, v) * Math.PI) * 1.4);
      const featherIdx = Math.floor(ax / 2.2);
      const speckle = hash3(ax, Math.round(y), z);
      let col;
      if (v < 0.24) {
        col = speckle > 0.74 ? PAL.silverBright : PAL.indigoSoft;
      } else if (v < 0.58) {
        const starSpot = (ax % 3 === 0 && Math.floor(v * 7) % 2 === 1 && speckle > 0.52);
        col = starSpot ? PAL.silverMid : (featherIdx % 2 === 0 ? PAL.indigoMid : PAL.indigoDark);
      } else {
        const tipBand = v > 0.82 && ax % 2 === 0;
        col = tipBand ? PAL.silverMute : v > 0.76 ? PAL.indigoDeep : PAL.violetShadow;
      }
      point(wx, y, z, col, 'feather');
      const thick = u < 0.42 ? 2 : 1;
      for (let d = 1; d <= thick; d++) {
        point(wx, y - d, z, d === thick ? PAL.indigoDeep : PAL.indigoDark, 'feather');
      }
    }
  }
}

function buildOwlLeg(sideSign, point, ellipsoid, rod) {
  const cx = 0.5 + sideSign * 3.5;
  // Fluffy indigo feathered owl ankle trousers
  ellipsoid(cx, 10.6, 0.2, 2.5, 3.4, 2.5, (x, y, z, _nx, ny) => {
    const mx = x < 1 ? 1 - x : x;
    if (ny < -0.4) return PAL.silverMute;
    return hash3(mx, y, z) > 0.6 ? PAL.indigoSoft : SHADE_INDIGO(mx, y, z);
  }, 'feather');
  rod([
    [cx, 9.2, 0.2, 2.0],
    [cx, 5.2, 0.2, 1.65],
    [cx, 3.2, 0.6, 1.45],
  ], (x, y, z) => (y <= 4 ? PAL.silverMute : PAL.indigoDark), 'feather');

  // Scaly slate-gold owl toes & curved dark talons grounded strictly at y = 0..1
  const fx = sideSign < 0 ? -3 : 4;
  rod([
    [fx, 3.0, 0.6, 1.25],
    [fx, 1.4, 0.8, 1.2],
  ], () => PAL.footGold, 'scale');

  const toes = [
    [sideSign * 2.0, 3.6],
    [0.0, 4.2],
    [-sideSign * 1.8, 3.2],
    [0.0, -3.4],
  ];
  for (const [dxEnd, dzEnd] of toes) {
    let prevX = fx;
    let prevZ = 1;
    for (let i = 0; i <= 8; i++) {
      const t = i / 8;
      const tx = Math.round(fx + dxEnd * t);
      const tz = Math.round(0.8 + dzEnd * t);
      const isTalon = t > 0.72;
      const c0 = isTalon ? PAL.talonDark : PAL.footSlate;
      const c1 = isTalon ? PAL.footSlate : PAL.footGold;
      if (tx !== prevX && tz !== prevZ) {
        point(tx, 0, prevZ, c0, 'scale');
        point(tx, 1, prevZ, c1, 'scale');
      }
      point(tx, 0, tz, c0, 'scale');
      point(tx, 1, tz, c1, 'scale');
      prevX = tx;
      prevZ = tz;
    }
  }
}

export function buildVisual(ctx = {}) {
  const kernel = rig(ASSET_ID, VOXEL_SIZE, 'avian', ctx, {
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    ...(ctx.motionFit ? { motionFit: ctx.motionFit } : {}),
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    lodStep: 2,
  });
  const part = makeSemanticPart(kernel, 'feather');

  // 1. BODY (plump regal deep-indigo star-speckled owl torso + tiny brass crescent moon collar!)
  part('body', 'root', [0.5, 18, 0], [-10, 8, -10], [11, 30, 12], ({ ellipsoid, point }) => {
    for (let i = 0; i <= 18; i++) {
      const t = i / 18;
      const cy = 11.4 + t * 15.8;
      const cz = -2.4 + t * 3.0;
      const rx = 5.4 + Math.sin(t * Math.PI * 0.92) * 3.2;
      const rz = 5.1 + Math.sin(t * Math.PI * 0.92) * 2.6;
      ellipsoid(0.5, cy, cz, rx, 1.35, rz, (x, y, z, nx, _ny, nz) => {
        const mx = x < 1 ? 1 - x : x;
        const n = hash3(mx, y, z);
        if (nz > 0.32 && t > 0.14 && t < 0.85) {
          const scallop = (Math.floor(y * 0.6) + Math.floor(Math.abs(mx - 0.5) * 0.65)) % 2 === 0;
          if (scallop && n > 0.32) return PAL.silverBright;
          if (n > 0.72) return PAL.chestFrost;
          return PAL.indigoSoft;
        }
        if (nz < -0.35 && Math.abs(nx) < 0.65 && n > 0.86) return PAL.silverMid;
        return n > 0.62 ? PAL.indigoSoft : n > 0.25 ? PAL.indigoMid : PAL.indigoDark;
      }, 'feather');
    }

    // Tiny sculpted brass crescent moon collar wrapping neck/upper breast (2 vox thick for LOD1!)
    for (let a = 0; a < 36; a++) {
      const theta = (a / 36) * Math.PI * 2;
      const rCollar = 6.2;
      const x = Math.round(0.5 + Math.cos(theta) * rCollar);
      const z = Math.round(0.8 + Math.sin(theta) * (rCollar * 0.86));
      const dip = Math.sin(theta) > 0 ? Math.sin(theta) * 1.4 : 0;
      const y = Math.round(25.2 - dip);
      point(x, y, z, SHADE_BRASS(x, y, z), 'brass');
      point(x, y - 1, z, PAL.brassDeep, 'brass');
      if (Math.sin(theta) > 0.2) {
        point(x, y, z + 1, PAL.brassBright, 'brass');
      }
    }
    // Gleaming open-top upward brass crescent moon pendant on center chest (connected solidly to collar!)
    for (let dx = -3; dx <= 4; dx++) {
      for (let dy = -3; dy <= 2; dy++) {
        const fx = dx - 0.5;
        const dOuter = Math.hypot(fx, dy + 0.1);
        const dInner = Math.hypot(fx, dy - 1.55);
        // Open upper arc clearly showing indigo chest plumage inside the crescent horns
        if (dy > 1.2 && Math.abs(fx) < 1.9) continue;
        if (dOuter <= 3.15 && dInner >= 2.05) {
          const isRim = dOuter > 2.45;
          point(dx, 21 + dy, 8, isRim ? PAL.brassShine : PAL.brassBright, 'brass');
          point(dx, 21 + dy, 7, PAL.brassMid, 'brass');
        }
      }
    }
    // Twin slim vertical brass links hanging crescent horns cleanly from collar band
    for (const x of [-2, 3]) {
      point(x, 23, 7, PAL.brassShine, 'brass');
      point(x, 24, 7, PAL.brassMid, 'brass');
    }
    for (const x of [0, 1]) {
      point(x, 24, 7, PAL.brassMid, 'brass');
    }
  });

  // 2. HEAD (wide majestic horned star-owl head, silver facial disc, horned tufts, luminous sapphire eyes!)
  part('head', 'body', [0.5, 27, 1], [-12, 24, -8], [13, 44, 14], ({ point, ellipsoid }) => {
    // Broad plush owl cranium
    ellipsoid(0.5, 31.4, 1.8, 6.8, 5.4, 5.8, (x, y, z, nx, ny, nz) => {
      const mx = x < 1 ? 1 - x : x;
      const n = hash3(mx, y, z);
      // Silver starlight heart-shaped facial disc surrounding eyes
      const discDist = Math.hypot((mx - 0.5) * 0.9, (y - 31.2) * 1.1);
      if (nz > 0.42 && discDist < 5.4) {
        if (discDist > 4.2) return PAL.silverBright;
        return n > 0.6 ? PAL.silverMid : PAL.chestFrost;
      }
      if (ny > 0.45 && n > 0.78) return PAL.silverMid;
      return n > 0.58 ? PAL.indigoSoft : n > 0.25 ? PAL.indigoMid : PAL.indigoDark;
    }, 'feather');

    // Signature dignified horned owl ear tufts (2-3 vox thick sweeping up & out so LOD1 preserves them!)
    for (const s of [-1, 1]) {
      for (let i = 0; i <= 7; i++) {
        const t = i / 7;
        const tx = Math.round(0.5 + s * (3.2 + t * 5.2));
        const ty = Math.round(35.0 + t * 6.4);
        const tz = Math.round(3.6 - t * 2.2);
        const col = t > 0.72 ? PAL.silverBright : t > 0.4 ? PAL.indigoSoft : PAL.indigoMid;
        point(tx, ty, tz, col, 'feather');
        point(tx - s, ty, tz, PAL.indigoDark, 'feather');
        point(tx, ty, tz - 1, PAL.indigoDeep, 'feather');
        point(tx - s, ty, tz - 1, PAL.indigoDark, 'feather');
        if (t < 0.72) {
          point(tx, ty - 1, tz, PAL.indigoDark, 'feather');
          point(tx, ty - 1, tz + 1, PAL.silverMute, 'feather');
        }
      }
    }

    // Graceful arched silver brow ridges dipping cleanly toward center beak bridge
    for (const s of [-1, 1]) {
      for (let k = 0; k <= 3; k++) {
        const bx = s < 0 ? -k : 1 + k;
        const by = k === 0 ? 32 : k === 1 ? 33 : k === 2 ? 34 : 33;
        point(bx, by, 7, PAL.silverBright, 'feather');
        point(bx, by, 6, PAL.silverMid, 'feather');
      }
    }

    // Large luminous sapphire eyes aligned to exact 2x2x2 bins around cx = 0.5!
    // lo = [-12, 24, -8] (all even)
    //   L eye: x = {-4, -3} (bin 4), {-2, -1} (bin 5)? Wait: -4 - (-12) = 8 (bin 4), -2 - (-12) = 10 (bin 5)
    //   R eye: x = {2, 3} (bin 7), {4, 5} (bin 8)
    //   Bridge/beak: x = {0, 1} (bin 6)
    //   wy = {30, 31} -> iy = {6, 7} (bin 3), wy = {32, 33} -> iy = {8, 9} (bin 4)
    for (const s of [-1, 1]) {
      const xIn0 = s < 0 ? -2 : 2;
      const xIn1 = s < 0 ? -1 : 3;
      const xOut0 = s < 0 ? -4 : 4;
      const xOut1 = s < 0 ? -3 : 5;
      // Dark indigo backing frame
      for (const ex of [xIn0, xIn1, xOut0, xOut1]) {
        for (let y = 30; y <= 32; y++) {
          point(ex, y, 5, PAL.indigoDeep, 'feather');
          point(ex, y, 6, PAL.eyeSapphire, 'eye_cornea');
        }
      }
      // Crisp symmetric glowing sapphire iris & deep pupil centered between inner/outer pair
      for (const ex of [xOut0, xOut1]) {
        point(ex, 30, 7, PAL.eyeCyan, 'eye_cornea');
        point(ex, 31, 7, PAL.eyeSapphire, 'eye_cornea');
        point(ex, 32, 7, PAL.eyeGlint, 'eye_cornea');
      }
      for (const ex of [xIn0, xIn1]) {
        point(ex, 30, 7, PAL.eyeSapphire, 'eye_cornea');
        point(ex, 31, 7, PAL.eyeDeep, 'eye_cornea');
        point(ex, 32, 7, PAL.eyeCyan, 'eye_cornea');
      }
      // Guarantee identical dy=0,dz=0 front face inside each bin for crisp LOD1 symmetry!
      point(xOut0, 30, 6, PAL.eyeCyan, 'eye_cornea');
      point(xOut1, 30, 6, PAL.eyeCyan, 'eye_cornea');
      point(xIn0, 30, 6, PAL.eyeSapphire, 'eye_cornea');
      point(xIn1, 30, 6, PAL.eyeSapphire, 'eye_cornea');
      point(xOut0, 32, 6, PAL.eyeGlint, 'eye_cornea');
      point(xOut1, 32, 6, PAL.eyeGlint, 'eye_cornea');
      point(xIn0, 32, 6, PAL.eyeCyan, 'eye_cornea');
      point(xIn1, 32, 6, PAL.eyeCyan, 'eye_cornea');
    }

    // Centered hooked owl beak (`scale`) on x = 0, 1 right between sapphire eyes
    for (const x of [0, 1]) {
      point(x, 31, 7, PAL.beakIvory, 'scale');
      point(x, 30, 7, PAL.beakIvory, 'scale');
      point(x, 30, 8, PAL.beakSlate, 'scale');
      point(x, 29, 8, PAL.beakSlate, 'scale');
      point(x, 28, 8, PAL.beakTip, 'scale');
      point(x, 29, 7, PAL.beakTip, 'scale');
    }
  });

  // 3-4. WING_L & WING_R (compact regal deep-indigo star-speckled wings)
  part('wing_l', 'body', [-6, 24, 0], [-28, 12, -14], [-2, 34, 8], ({ point }) => {
    buildStarWing(-1, point);
  });
  part('wing_r', 'body', [7, 24, 0], [2, 12, -14], [28, 34, 8], ({ point }) => {
    buildStarWing(1, point);
  });

  // 5. TAIL (broad rounded indigo tail fan with silver star-bar band)
  part('tail', 'body', [0.5, 13, -5], [-8, 4, -20], [9, 16, -2], ({ point }) => {
    for (let sLen = 0; sLen <= 11; sLen++) {
      const t = sLen / 11;
      const halfFan = 3.2 + t * 2.8;
      const wy = Math.round(12.6 - t * 5.2);
      const wz = Math.round(-4.8 - t * 9.5);
      const iw = Math.ceil(halfFan);
      for (let x = Math.round(0.5 - iw); x <= Math.round(0.5 + iw); x++) {
        const edge = Math.abs(x - 0.5) / Math.max(1, halfFan);
        const dz = Math.round(edge * edge * 1.6);
        let col = PAL.indigoMid;
        if (t > 0.8) col = PAL.indigoDeep;
        else if (t > 0.56 && t < 0.72) col = PAL.silverBright;
        else if (Math.abs(x - 0.5) % 2 < 0.8) col = PAL.indigoSoft;
        point(x, wy, wz + dz, col, 'feather');
        point(x, wy - 1, wz + dz, PAL.indigoDark, 'feather');
      }
    }
  });

  // 6-7. LEG_L & LEG_R (feathered indigo trousers + slate-gold raptor toes at y = 0..1)
  part('leg_l', 'body', [-3, 10, 0], [-8, 0, -6], [0, 16, 8], ({ point, ellipsoid, rod }) => {
    buildOwlLeg(-1, point, ellipsoid, rod);
  });
  part('leg_r', 'body', [4, 10, 0], [0, 0, -6], [8, 16, 8], ({ point, ellipsoid, rod }) => {
    buildOwlLeg(1, point, ellipsoid, rod);
  });

  const handle = kernel.complete();
  const baseAnimate = handle.animate.bind(handle);
  handle.animate = (timeSec, action = 'idle', params) => {
    const t = Number.isFinite(timeSec) ? timeSec : 0;
    const act = String(action || 'idle').toLowerCase();
    const res = baseAnimate(t, action, params);
    const isFly = act === 'fly_flap' || act === 'takeoff' || act === 'run';
    const isGlide = act === 'fly_glide';
    const isSpecial = act === 'special' || act === 'attack';
    const freq = isFly ? 7.4 : isSpecial ? 4.4 : 1.5;
    const amp = isFly ? 0.52 : isSpecial ? 0.28 : isGlide ? 0.08 : 0.12;

    const body = handle.joints.body;
    if (body) {
      body.rotation.x = isFly ? 0.24 + 0.05 * Math.sin(t * freq) : isSpecial ? 0.12 : 0.025 * Math.sin(t * 1.2);
      body.rotation.y = isSpecial ? 0.1 * Math.sin(t * 2.6) : 0.02 * Math.sin(t * 0.9);
    }
    const head = handle.joints.head;
    if (head) {
      if (act === 'preen') {
        head.rotation.y = -0.54 + 0.10 * Math.sin(t * 3.0);
        head.rotation.x = 0.36 + 0.12 * Math.sin(t * 7.8);
        head.rotation.z = -0.14;
      } else {
        head.rotation.y = (isSpecial ? 0.36 : 0.18) * Math.sin(t * 1.6 + 0.3);
        head.rotation.z = isSpecial ? 0.16 * Math.sin(t * 2.4) : 0.04 * Math.cos(t * 1.1);
        head.rotation.x = isFly ? -0.18 : 0.05 * Math.sin(t * 2.0);
      }
    }
    const wingL = handle.joints.wing_l;
    const wingR = handle.joints.wing_r;
    if (wingL) {
      if (act === 'preen') {
        wingL.rotation.z = -0.68 - 0.14 * Math.sin(t * 3.0);
        wingL.rotation.y = -0.22;
      } else {
        wingL.rotation.z = isFly ? amp * Math.sin(t * freq) : -0.22 - amp * Math.sin(t * freq);
        wingL.rotation.y = isFly ? 0.06 : -0.16;
      }
    }
    if (wingR) {
      if (act === 'preen') {
        wingR.rotation.z = 0.14 + 0.04 * Math.sin(t * 1.5);
        wingR.rotation.y = 0.16;
      } else {
        wingR.rotation.z = isFly ? -amp * Math.sin(t * freq) : 0.22 + amp * Math.sin(t * freq);
        wingR.rotation.y = isFly ? -0.06 : 0.16;
      }
    }
    const tail = handle.joints.tail;
    if (tail) {
      tail.rotation.x = (isFly ? 0.14 : 0.08) * Math.sin(t * freq - 0.5);
    }
    const legL = handle.joints.leg_l;
    const legR = handle.joints.leg_r;
    if (legL) legL.rotation.x = isFly ? 0.32 + 0.05 * Math.sin(t * freq) : 0.03 * Math.sin(t * 1.4);
    if (legR) legR.rotation.x = isFly ? 0.32 + 0.05 * Math.cos(t * freq) : 0.03 * Math.cos(t * 1.4);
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
  min: Object.freeze({ x: -0.18, y: 0.0, z: -0.0862 }),
  max: Object.freeze({ x: 0.18, y: 0.315, z: 0.0862 }),
});

export function createInstance() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ASSET_ID,
    name: '星辉角鸮',
    nameEn: 'Astral Star Owl Familiar',
    lore: '星界修道院培育的深蓝星斑角鸮使魔，项间佩着小巧黄铜新月项圈，双目绽放清澈的蓝宝石辉光。',
    icon: `icon_${ASSET_ID}`,
    tags: Object.freeze(['pet', 'companion', 'familiar', 'owl', 'astral', 'avian']),
    sizeTier: 'small_fauna',
    bodySizeM: 0.38,
    rigCategory: 'avian',
    voxelSize: VOXEL_SIZE,
    habitatMedium: 'arboreal_avian',
    dietType: 'carnivore',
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
  name: '星辉角鸮',
  nameEn: 'Astral Star Owl Familiar',
  lore: '星界修道院培育的深蓝星斑角鸮使魔，项间佩着小巧黄铜新月项圈，双目绽放清澈的蓝宝石辉光。',
  category: 'pet',
  subCategory: 'companion_familiar_avian',
  domain: 'pets',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  craftTier: MASTER,
  biomeId: BIOME_ID,
  tags: Object.freeze(['pet', 'companion', 'familiar', 'owl', 'astral', 'avian']),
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
