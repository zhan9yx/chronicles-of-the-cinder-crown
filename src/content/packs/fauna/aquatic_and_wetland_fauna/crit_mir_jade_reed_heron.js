/**
 * @file src/content/packs/fauna/aquatic_and_wetland_fauna/crit_mir_jade_reed_heron.js
 * Wetland stalking bird: Jade Reed Heron (`crit_mir_jade_reed_heron`).
 * Biome target: `mistfen_willow_mire`.
 *
 * Pure-JS zero-three articulated voxel sculpt:
 * - Tall graceful stalking wetland heron (`avian`, 8 bones: `root`, `body`, `neck`,
 *   `head`, `wing_l`, `wing_r`, `leg_l`, `leg_r`) with slate-jade mantle plumage,
 *   silver-mist streaked breast & drooping ornamental chest plumes (`feather`).
 * - Slender S-curved neck holding a sharp crown with dramatic dark teal-charcoal
 *   brow band, flowing trailing white nape plume (2 voxels thick for LOD1 parity),
 *   golden-amber dagger beak (`scale`), and symmetric golden eyes (`eye_cornea`).
 * - Feathered upper thigh cuffs descending into continuous 2x2-voxel-thick olive-amber
 *   wading stilt legs (`scale`) and 4-toed wading feet grounded strictly at y = 0..1.
 * - 11 drawCalls (<= 12), zero `matte_voxel` vertices.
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

export const ASSET_ID = 'crit_mir_jade_reed_heron';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_aquatic_and_wetland_fauna';
export const BIOME_ID = 'mistfen_willow_mire';
export const VOXEL_SIZE = 0.011;
export const VOXEL_SIZE_M = VOXEL_SIZE;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'special',
  'attack',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const PAL = Object.freeze({
  jadeDeep: 0x223b3a,
  jadeDark: 0x2f4f4c,
  jadeMid: 0x3f6965,
  jadeLight: 0x56857f,
  sageCovert: 0x79a19a,
  mistGrey: 0xa2bdb6,
  plumeWhite: 0xe6ede9,
  plumeCream: 0xcbd7d1,
  plumeShadow: 0x9ab0a9,
  browCharcoal: 0x192829,
  wingTipDark: 0x1f3335,
  streakSlate: 0x304748,
  beakGold: 0xde9e2a,
  beakBright: 0xf0be4d,
  beakAmber: 0xab721a,
  beakTip: 0x614215,
  mouthLine: 0x4d3414,
  legOlive: 0x857a3c,
  legAmber: 0xa4964c,
  legShadow: 0x635c2e,
  toeClaw: 0x3e3a20,
  eyeGold: 0xf5cf36,
  eyeRim: 0xb88616,
  eyePupil: 0x121210,
  eyeGlint: 0xfffef0,
});

const SHADE_JADE = paint('fur', PAL.jadeMid, { variance: 0.065 });
const SHADE_MIST = paint('fur', PAL.plumeCream, { variance: 0.05 });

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
          const steps = Math.max(6, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 2.5));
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
  nocturnalDilate: 0.25,
  nightGlow: 0.08,
  moodTint: 'marsh_gold',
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
      min: Object.freeze([-0.033, 0.011, 0.022]),
      max: Object.freeze([-0.022, 0.033, 0.044]),
    }),
    center: Object.freeze([-0.0275, 0.022, 0.033]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: VOXEL_SIZE,
    pupilShape: 'Round',
    irisHex: '#f5cf36',
    eyelidHex: '#192829',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.022, 0.011, 0.022]),
      max: Object.freeze([0.033, 0.033, 0.044]),
    }),
    center: Object.freeze([0.0275, 0.022, 0.033]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: VOXEL_SIZE,
    pupilShape: 'Round',
    irisHex: '#f5cf36',
    eyelidHex: '#192829',
    nocturnal: false,
  }),
]);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'ardeid_heron',
  archetype: 'avian',
  intelligenceTier: 'Medium',
  dignityTier: 'SereneGraceful',
});

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: VOXEL_SIZE,
  speciesRigTarget: 'jade_reed_heron',
  speciesClade: 'ardeid_heron',
  channels: {
    eyelids: { eyeWidthV: 2, eyeHeightV: 2, lashHex: '#192829', eyelidHex: '#2f4f4c' },
    mouth: { bone: 'head', lipHex: '#de9e2a', backingHex: '#4d3414' },
    overlays: { eyeGlow01: 0.08, eyeGlowHex: '#f5cf36' },
  },
});

export const MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  idle: 'perch',
  strideHz: 1.55,
  breathHz: 0.5,
  breath: 0.015,
  sway: 0.032,
  tailLag: 0.25,
  crestLag: 0.32,
  intelligenceTier: 'Medium',
  emergentActions: Object.freeze(['stalk', 'preen', 'doze', 'flee_panic']),
  anatomicalPreset: 'avian',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});

export const MOTION_FIT = null;

function buildWing(sideSign, point) {
  for (let z = -14; z <= 7; z++) {
    const t = (z + 14) / 21; // 0 = rear primary tip, 1 = shoulder front
    const yMid = 22.8 + t * 7.8;
    const yHalf = Math.max(1.4, 2.2 + Math.sin(t * Math.PI) * 3.1);
    const xBase = sideSign * (5.2 + Math.sin(t * Math.PI) * 1.9);
    for (let y = Math.floor(yMid - yHalf); y <= Math.ceil(yMid + yHalf); y++) {
      const vt = (y - (yMid - yHalf)) / Math.max(1, yHalf * 2);
      const isPrimaryTip = t < 0.26 || vt < 0.14;
      const isGreaterCovert = t < 0.58 && vt >= 0.14 && vt < 0.62;
      const isLesserCovert = vt >= 0.62 || t >= 0.72;
      let col = PAL.jadeMid;
      if (isPrimaryTip) col = hash3(Math.abs(xBase), y, z) > 0.4 ? PAL.wingTipDark : PAL.jadeDeep;
      else if (isLesserCovert) col = (y + z) % 3 === 0 ? PAL.mistGrey : PAL.sageCovert;
      else if (isGreaterCovert) col = (y - z) % 2 === 0 ? PAL.jadeLight : PAL.jadeDark;
      else col = SHADE_JADE(Math.abs(xBase), y, z);

      // 2-voxel thick layered folded wing shell so LOD1 never drops edges
      point(Math.round(xBase), y, z, col, 'feather');
      point(Math.round(xBase + sideSign), y, z, isPrimaryTip ? PAL.wingTipDark : col, 'feather');
    }
  }
}

function buildHeronStiltLeg(sideSign, zFoot, point, rod) {
  // Align stilt shafts strictly onto 2-voxel columns matching downsample(2) pairs
  const xPair0 = sideSign < 0 ? -4 : 3;
  const xPair1 = sideSign < 0 ? -3 : 4;
  const xMid = (xPair0 + xPair1) * 0.5;

  // Feathered upper thigh cuff (crus) hugging body underside down to knee
  rod([
    [xMid, 22.8, -0.5, 2.55],
    [xMid, 19.2, zFoot - 0.5, 2.0],
    [xMid, 16.5, zFoot - 0.8, 1.45],
  ], (x, y, z) => {
    if (y <= 17) return PAL.plumeShadow;
    return hash3(Math.abs(x), y, z) > 0.48 ? PAL.jadeDark : PAL.sageCovert;
  }, 'feather');

  // Continuous 2x2-voxel-thick olive-amber wading stilt leg (y = 2..16)
  // Zero thinning below 2x2 guarantees intact wading legs at LOD1!
  for (let y = 2; y <= 16; y++) {
    const zShift = y > 11 ? zFoot - 1 : zFoot;
    const isJoint = y >= 11 && y <= 12;
    const shade = (y === 11 || y === 12) ? PAL.legAmber : (y % 4 === 0 ? PAL.legShadow : PAL.legOlive);
    for (const wx of [xPair0, xPair1]) {
      point(wx, y, zShift, shade, 'scale');
      point(wx, y, zShift + 1, y === 12 ? PAL.legAmber : PAL.legShadow, 'scale');
      if (isJoint) {
        point(wx, y, zShift - 1, PAL.legOlive, 'scale');
      }
    }
  }

  // Grounded 4-toed wading bird foot (3 slender forward toes + rear hallux), 2 vox thick at y = 0..1
  const drawToe = (dx1, dz1) => {
    const steps = 6;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const fx = Math.round(xMid + dx1 * t);
      const fz = Math.round(zFoot + 0.5 + dz1 * t);
      const isTip = s >= steps - 1;
      const c0 = isTip ? PAL.toeClaw : PAL.legShadow;
      const c1 = isTip ? PAL.toeClaw : PAL.legAmber;
      point(fx, 0, fz, c0, 'scale');
      point(fx, 1, fz, c1, 'scale');
      // Extra lateral voxel near toe root so downsample(2) keeps toes unbroken
      if (s <= 3) {
        point(fx + (dx1 >= 0 ? -1 : 1), 0, fz, PAL.legShadow, 'scale');
        point(fx + (dx1 >= 0 ? -1 : 1), 1, fz, PAL.legOlive, 'scale');
      }
    }
  };
  // Center, inner, outer forward toes + rear stabilizing hallux
  drawToe(0, 6);
  drawToe(-sideSign * 2.4, 4.5);
  drawToe(sideSign * 2.4, 4.5);
  drawToe(0, -4.2);

  // Solid 2x2 tarsus ankle pad seated right on foot hub at y = 0..1
  for (const wx of [xPair0, xPair1]) {
    point(wx, 0, zFoot, PAL.legShadow, 'scale');
    point(wx, 0, zFoot + 1, PAL.legShadow, 'scale');
    point(wx, 1, zFoot, PAL.legAmber, 'scale');
    point(wx, 1, zFoot + 1, PAL.legOlive, 'scale');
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

  // 1. BODY (graceful tilted slate-jade heron torso, streaked white breast & drooping plumes)
  part('body', 'root', [0, 26, 0], [-8, 16, -16], [8, 36, 12], ({ ellipsoid, point }) => {
    for (let z = -11; z <= 9; z++) {
      const t = (z + 11) / 20;
      const rx = 3.2 + Math.sin(t * Math.PI) * 3.1;
      const ry = 3.4 + Math.sin(t * Math.PI) * 2.5;
      const cy = 22.8 + t * 7.8;
      ellipsoid(0, cy, z, rx, ry, 0.95, (x, y, zz, _nx, ny) => {
        const ax = Math.abs(x);
        if (zz >= 4 && ny < 0.2) {
          if (ax <= 1 && (y + zz) % 3 === 0) return PAL.streakSlate;
          return SHADE_MIST(ax, y, zz);
        }
        if (ny < -0.35) return hash3(ax, y, zz) > 0.45 ? PAL.plumeCream : PAL.mistGrey;
        if (ny > 0.52) return hash3(ax, y, zz) > 0.5 ? PAL.jadeDark : SHADE_JADE(ax, y, zz);
        return hash3(ax, y, zz) > 0.55 ? PAL.sageCovert : PAL.jadeMid;
      }, 'feather');
    }

    // Soft full silver-white breast feather bib draping smoothly without dark air gaps
    for (let px = -3; px <= 3; px++) {
      const len = 5 - Math.abs(px);
      for (let dy = 0; dy <= len; dy++) {
        const py = 27 - dy;
        const pz = 8 + (dy < 2 ? 1 : 2) - (Math.abs(px) >= 3 ? 1 : 0);
        const isStreak = (px === 0 || Math.abs(px) === 2) && dy >= 1 && dy <= len - 1;
        const col = isStreak ? 0x5c7875 : (dy >= len - 1 ? PAL.plumeWhite : PAL.plumeCream);
        point(px, py, pz, col, 'feather');
        point(px, py, pz - 1, PAL.plumeShadow, 'feather');
      }
    }

    // Neat wedge-tapered slate-teal tail feathers extending aft
    for (let z = -15; z <= -10; z++) {
      const w = Math.max(1, Math.round(1.5 + (z + 15) * 0.35));
      for (let x = -w; x <= w; x++) {
        point(x, 22, z, z <= -14 ? PAL.wingTipDark : PAL.jadeDeep, 'feather');
        point(x, 23, z, z <= -13 ? PAL.jadeDeep : PAL.jadeMid, 'feather');
      }
    }
  });

  // 2. NECK (classic graceful S-curved slender reed-heron neck)
  part('neck', 'body', [0, 31, 6], [-4, 28, 2], [4, 49, 13], ({ rod }) => {
    rod([
      [0, 30.0, 6.0, 2.7],
      [0, 33.8, 9.2, 2.15],
      [0, 38.5, 8.6, 1.9],
      [0, 43.2, 7.6, 1.8],
      [0, 47.4, 8.4, 2.05],
    ], (x, y, z, t) => {
      const ax = Math.abs(x);
      if (z >= 9 || (t > 0.35 && t < 0.72 && z >= 8)) {
        if (ax === 0 && t > 0.1 && t < 0.85) return 0x627c7a;
        return hash3(ax, y, z) > 0.4 ? PAL.plumeWhite : PAL.plumeCream;
      }
      if (z <= 6) return t > 0.65 ? PAL.jadeDeep : PAL.jadeDark;
      return hash3(ax, y, z) > 0.5 ? PAL.mistGrey : PAL.sageCovert;
    }, 'feather');
  });

  // 3. HEAD (sleek crown, dark brow stripe, trailing white nape plume, golden dagger beak & symmetric eyes)
  part('head', 'neck', [0, 47, 8], [-6, 42, -6], [6, 56, 26], ({ ellipsoid, rod, point }) => {
    // Sleek elongated wading-bird cranium
    ellipsoid(0, 49.4, 9.5, 3.3, 3.0, 4.7, (x, y, z, _nx, ny) => {
      const ax = Math.abs(x);
      if (y >= 51 && ax <= 2 && z <= 13) return PAL.plumeWhite;
      if (y === 50 && ax >= 2 && z >= 6 && z <= 13) return PAL.browCharcoal;
      if (y <= 48 && z >= 10) return PAL.plumeWhite;
      if (ny < -0.25) return PAL.plumeCream;
      if (z <= 7) return PAL.jadeDeep;
      return SHADE_MIST(ax, y, z);
    }, 'feather');

    // Signature trailing white-and-jade nape plume anchored seamlessly into crown
    rod([
      [0, 50.8, 7.6, 1.5],
      [0, 50.4, 4.8, 1.4],
      [0, 49.2, 1.6, 1.25],
      [0, 47.0, -2.0, 1.15],
      [0, 45.2, -4.4, 1.05],
    ], (x, y, z, t) => {
      if (t < 0.3 && y >= 51) return PAL.browCharcoal;
      return t > 0.72 ? PAL.plumeCream : PAL.plumeWhite;
    }, 'feather');

    // Secondary delicate slate-jade plume filament nestled below crown crest
    rod([
      [0, 49.4, 5.2, 1.15],
      [0, 48.0, 1.4, 1.05],
      [0, 46.2, -1.2, 1.0],
    ], () => PAL.sageCovert, 'feather');

    // Razor-sharp golden-amber dagger beak (`scale`) projecting cleanly forward (+Z)
    for (let z = 13; z <= 25; z++) {
      const bt = (z - 13) / 12;
      const hw = z <= 17 ? 1 : 0;
      const yTop = bt < 0.65 ? 50 : 49;
      const yBot = bt < 0.45 ? 48 : 49;
      for (let x = -hw; x <= hw; x++) {
        for (let y = yBot; y <= yTop; y++) {
          let col = PAL.beakGold;
          if (bt > 0.82) col = PAL.beakTip;
          else if (y === yTop && bt < 0.72) col = PAL.beakAmber;
          else if (y === yBot && bt < 0.55) col = PAL.mouthLine;
          else if (bt < 0.35 && y === 49) col = PAL.beakBright;
          point(x, y, z, col, 'scale');
        }
      }
      // Keep slender beak edge 2 voxels wide near mid-shaft so LOD1 reads unbroken
      if (z >= 18 && z <= 22) {
        point(-1, 49, z, bt > 0.7 ? PAL.beakAmber : PAL.beakGold, 'scale');
        point(1, 49, z, bt > 0.7 ? PAL.beakAmber : PAL.beakGold, 'scale');
      }
    }

    // Bilateral dark charcoal brow shields & symmetric vivid golden eyes (`eye_cornea`)
    // Placed on even local downsample(2) block (y=48..49, z=10..11) with golden iris at (dy=0,dz=0)
    // so both LOD0 and LOD1 render bright crisp symmetric golden heron eyes!
    for (const s of [-1, 1]) {
      for (let z = 9; z <= 13; z++) {
        point(s * 2, 50, z, PAL.browCharcoal, 'feather');
        point(s * 3, 50, z, PAL.browCharcoal, 'feather');
      }
      for (let y = 48; y <= 49; y++) {
        for (let z = 10; z <= 11; z++) {
          const isGlint = y === 49 && z === 11;
          const isPupil = y === 49 && z === 10;
          const col = isGlint ? PAL.eyeGlint : isPupil ? PAL.eyePupil : PAL.eyeGold;
          point(s * 2, y, z, col, 'eye_cornea');
          point(s * 3, y, z, col, 'eye_cornea');
        }
      }
    }
  });

  // 4-5. FOLDED LAYERED SLATE-JADE WINGS
  part('wing_l', 'body', [-6, 29, 2], [-10, 18, -16], [-4, 34, 9], ({ point }) => {
    buildWing(-1, point);
  });
  part('wing_r', 'body', [6, 29, 2], [4, 18, -16], [10, 34, 9], ({ point }) => {
    buildWing(1, point);
  });

  // 6-7. SLENDER STILT LEGS (2x2 unbroken columns + splayed 4-toed wading feet at y = 0..1)
  part('leg_l', 'body', [-3, 21, -1], [-8, 0, -6], [0, 24, 10], ({ point, rod }) => {
    buildHeronStiltLeg(-1, 2, point, rod);
  });
  part('leg_r', 'body', [3, 21, -1], [0, 0, -8], [8, 24, 8], ({ point, rod }) => {
    buildHeronStiltLeg(1, -1, point, rod);
  });

  const handle = kernel.complete();
  const baseAnimate = handle.animate.bind(handle);
  handle.animate = (timeSec, action = 'idle', params) => {
    const t = Number.isFinite(timeSec) ? timeSec : 0;
    const act = String(action || 'idle').toLowerCase();
    const res = baseAnimate(t, action, params);
    const isWalk = act === 'walk' || act === 'run';
    const isFly = act === 'fly_flap' || act === 'fly_glide' || act === 'takeoff';
    const freq = act === 'run' ? 4.8 : isWalk ? 2.4 : isFly ? 5.2 : 1.15;

    const body = handle.joints.body;
    const neck = handle.joints.neck;
    const head = handle.joints.head;
    const wingL = handle.joints.wing_l;
    const wingR = handle.joints.wing_r;
    const legL = handle.joints.leg_l;
    const legR = handle.joints.leg_r;

    if (body) {
      body.rotation.x = isFly ? -0.14 : isWalk ? 0.045 * Math.sin(t * freq * 2) : 0.02 * Math.sin(t * 1.1);
      body.rotation.z = isWalk ? 0.04 * Math.sin(t * freq) : 0.012 * Math.sin(t * 0.9);
    }
    if (neck) {
      if (act === 'preen') {
        neck.rotation.x = 0.36 + 0.10 * Math.sin(t * 6.8);
        neck.rotation.y = -0.46 + 0.08 * Math.sin(t * 2.8);
      } else if (act === 'special' || act === 'attack') {
        neck.rotation.x = 0.42 * Math.max(0, Math.sin(t * 4.5));
        neck.rotation.y = 0.08 * Math.sin(t * 2.2);
      } else {
        neck.rotation.x = isWalk ? 0.14 * Math.sin(t * freq * 2) : 0.055 * Math.sin(t * 1.2);
        neck.rotation.y = 0.16 * Math.sin(t * 0.9 + 0.5);
      }
    }
    if (head) {
      if (act === 'preen') {
        head.rotation.x = 0.30 + 0.14 * Math.sin(t * 8.2);
        head.rotation.y = -0.34 + 0.10 * Math.sin(t * 3.0);
      } else if (act === 'special' || act === 'attack') {
        head.rotation.x = -0.22 * Math.max(0, Math.sin(t * 4.5));
        head.rotation.y = 0.05 * Math.sin(t * 3.0);
      } else {
        // Classic stabilizing heron counter-bob
        head.rotation.x = isWalk ? -0.12 * Math.sin(t * freq * 2) : -0.04 * Math.sin(t * 1.2);
        head.rotation.y = 0.22 * Math.sin(t * 1.1 + 1.0);
      }
    }
    if (wingL && wingR) {
      if (act === 'preen') {
        wingL.rotation.z = -0.54 - 0.12 * Math.sin(t * 2.8);
        wingR.rotation.z = 0.16 + 0.04 * Math.sin(t * 1.3);
      } else {
        const flap = isFly
          ? 0.65 * Math.sin(t * freq)
          : (act === 'special' || act === 'attack')
            ? 0.34 * Math.abs(Math.sin(t * 4.2))
            : 0.035 * Math.sin(t * 1.3);
        wingL.rotation.z = -flap;
        wingR.rotation.z = flap;
      }
    }
    if (legL && legR) {
      const stride = isWalk ? 0.26 * Math.sin(t * freq) : (act === 'special' ? 0.06 * Math.sin(t * 2.8) : 0.018 * Math.sin(t * 0.9));
      legL.rotation.x = isFly ? -0.45 : stride;
      legR.rotation.x = isFly ? -0.45 : -stride;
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
  min: Object.freeze({ x: -0.0935, y: 0.0, z: -0.2255 }),
  max: Object.freeze({ x: 0.0935, y: 0.583, z: 0.2255 }),
});

export function createInstance() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ASSET_ID,
    name: '青苇苍鹭',
    nameEn: 'Jade Reed Heron',
    lore: '静立于雾泽柳沼芦苇丛间的修长水鸟，披着青黛羽衣，颈后拖曳洁白冠羽，金珀长喙尖锐利落，细长涉水胫脚稳稳立于浅滩。',
    icon: `icon_${ASSET_ID}`,
    tags: Object.freeze(['fauna', 'small_fauna', 'wetland', 'heron', 'bird', 'mistfen_willow_mire', 'avian']),
    sizeTier: 'small_fauna',
    bodySizeM: 0.62,
    rigCategory: 'avian',
    voxelSize: VOXEL_SIZE,
    habitatMedium: 'amphibious',
    dietType: 'predator',
    enforcePlainNaming: true,
    buildRigFn: () => buildVisual(),
  });
}

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  id: ASSET_ID,
  i18nKey: `pack.aquatic_wetland.fauna.${ASSET_ID}.name`,
  i18nLoreKey: `pack.aquatic_wetland.fauna.${ASSET_ID}.lore`,
  name: '青苇苍鹭',
  nameEn: 'Jade Reed Heron',
  lore: '静立于雾泽柳沼芦苇丛间的修长水鸟，披着青黛羽衣，颈后拖曳洁白冠羽，金珀长喙尖锐利落，细长涉水胫脚稳稳立于浅滩。',
  category: 'fauna',
  subCategory: 'wetland_wading_heron',
  domain: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  craftTier: MASTER,
  biomeId: BIOME_ID,
  tags: Object.freeze(['fauna', 'small_fauna', 'wetland', 'heron', 'bird', 'mistfen_willow_mire', 'avian']),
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
