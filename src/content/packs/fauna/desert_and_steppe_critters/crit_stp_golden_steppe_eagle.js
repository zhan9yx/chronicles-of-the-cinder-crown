/**
 * @file src/content/packs/fauna/desert_and_steppe_critters/crit_stp_golden_steppe_eagle.js
 * Steppe ambient critter: Golden Steppe Eagle (`crit_stp_golden_steppe_eagle`).
 * Biome target: `steppe_grassland` (also linked to `windscar_prairie`).
 *
 * Pure-JS zero-three articulated voxel sculpt:
 * - Regal perched/mantling steppe hunting eagle with rich dark-umber breast/back plumage (`feather`),
 *   cascading golden-russet nape hackles & shoulder mantle.
 * - Proud sculpted flat-crowned raptor skull with prominent dark brow shields, fierce amber-gold eyes
 *   (`eye_cornea`, 2 voxels deep), fleshy golden cere, and sharply hooked yellow-ivory beak (`scale`).
 * - Broad layered hunting wings (`wing_l`, `wing_r`) with golden-russet lesser coverts, mahogany
 *   greater coverts, and distinct fanned slotted dark-umber primary flight feathers.
 * - Broad fanned wedge tail (`tail`) with pale-ash marbled sub-terminal band.
 * - Feathered tarsus "trousers" (`leg_l`, `leg_r`, `feather`) descending into scaly golden raptor
 *   toes (`scale`) with dark curved talons strictly grounded at y = 0..1 for LOD0/LOD1 parity.
 * - 8 bones (7 solid + `root`), 11 drawCalls (<= 12), zero `matte_voxel` vertices.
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

export const ASSET_ID = 'crit_stp_golden_steppe_eagle';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_desert_and_steppe_critters';
export const BIOME_ID = 'steppe_grassland';
export const VOXEL_SIZE = 0.008;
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
  umberDeep: 0x241711,
  umberDark: 0x362218,
  umberMid: 0x4d3121,
  umberWarm: 0x6b432a,
  chestBuff: 0x855a3b,
  goldHackleDeep: 0xa66b28,
  goldHackleMid: 0xc98932,
  goldHackleBright: 0xe3ad4b,
  goldHackleTip: 0xf2cd74,
  flightCharcoal: 0x1c1411,
  flightVane: 0x2e211b,
  flightShaft: 0x5c4230,
  tailBandAsh: 0x8f7965,
  tailBandPale: 0xb59c82,
  cereGold: 0xe8b22e,
  cereShadow: 0xbf8a1b,
  beakIvory: 0xe8d9b5,
  beakHorn: 0x73634c,
  beakTip: 0x211a16,
  mouthLine: 0x473021,
  footGold: 0xe3a82b,
  footShadow: 0xb57f1b,
  talonObsidian: 0x171312,
  talonRidge: 0x3d3533,
  eyeAmber: 0xf5b324,
  eyeRim: 0xb56d12,
  eyePupil: 0x120d0a,
  eyeGlint: 0xfff8de,
});

const SHADE_UMBER = paint('fur', PAL.umberMid, { variance: 0.075 });
const SHADE_GOLD_NAPE = paint('fur', PAL.goldHackleMid, { variance: 0.07 });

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
  nocturnalDilate: 0.35,
  nightGlow: 0.15,
  moodTint: 'predator_gold',
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({ min: Object.freeze([-0.032, 0.032, 0.024]), max: Object.freeze([-0.016, 0.048, 0.048]) }),
    center: Object.freeze([-0.024, 0.04, 0.036]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: VOXEL_SIZE,
    pupilShape: 'Round',
    irisHex: '#f5b324',
    eyelidHex: '#362218',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({ min: Object.freeze([0.024, 0.032, 0.024]), max: Object.freeze([0.04, 0.048, 0.048]) }),
    center: Object.freeze([0.032, 0.04, 0.036]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: VOXEL_SIZE,
    pupilShape: 'Round',
    irisHex: '#f5b324',
    eyelidHex: '#362218',
    nocturnal: false,
  }),
]);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'avian_bird',
  archetype: 'avian_winged',
  intelligenceTier: 'Instinct',
  dignityTier: 'TerritorialWild',
});

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: VOXEL_SIZE,
  speciesRigTarget: 'golden_steppe_eagle',
  speciesClade: 'avian_bird',
  channels: {
    eyelids: { eyeWidthV: 2, eyeHeightV: 2, lashHex: '#241711', eyelidHex: '#362218' },
    mouth: { bone: 'head', lipHex: '#73634c', backingHex: '#211a16' },
    overlays: { eyeGlow01: 0.1, eyeGlowHex: '#f5b324' },
  },
});

export const MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  idle: 'perch',
  strideHz: 1.9,
  breathHz: 0.85,
  breath: 0.022,
  sway: 0.03,
  tailLag: 0.4,
  crestLag: 0.2,
  wingBind: 'spread',
  intelligenceTier: 'Instinct',
  emergentActions: Object.freeze(['sun_bask', 'doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});

export const MOTION_FIT = null;

function buildEagleWing(side, point) {
  const s = side === 'l' ? -1 : 1;
  // Majestic arched raptor wing spanning ax = 3..41 with golden-russet coverts & dark slotted primaries
  for (let ax = 3; ax <= 40; ax++) {
    const u = (ax - 3) / 37;
    // Sweeping carpal bend rising toward mid-wing then sweeping smoothly out & slightly back
    const archY = Math.sin(u * Math.PI * 0.72) * 8.5 + u * 2.5;
    const zLead = 3.2 + Math.sin(u * Math.PI * 0.62) * 4.5 - Math.pow(Math.max(0, u - 0.58), 1.8) * 14.0;
    const chord = Math.max(4.5, 13.8 - Math.pow(Math.abs(u - 0.36), 1.6) * 14.0);
    const zTrailBase = zLead - chord;

    for (let z = Math.floor(zTrailBase); z <= Math.ceil(zLead); z++) {
      const v = (zLead - z) / Math.max(1, chord);
      const featherIdx = Math.floor((ax - 3) / 2.2);
      const camber = Math.sin(Math.min(1, v) * Math.PI) * (1.85 - u * 0.75);
      const y = 26.8 + archY + camber;
      const x = s * ax;

      let col;
      if (v < 0.25) {
        col = hash3(x, Math.round(y), z) > 0.48 ? PAL.goldHackleMid : PAL.goldHackleDeep;
      } else if (v < 0.56) {
        const scallop = (featherIdx + Math.floor(v * 6)) % 2 === 0;
        col = scallop ? PAL.umberWarm : PAL.umberMid;
        if (v < 0.38 && u < 0.55 && scallop) col = PAL.goldHackleDeep;
      } else {
        const vaneSep = Math.abs(Math.sin((ax - 3) * 1.15)) < 0.14;
        if (vaneSep) col = PAL.flightCharcoal;
        else if (v > 0.62 && v < 0.73 && u > 0.18 && u < 0.64 && featherIdx % 2 === 0) col = PAL.tailBandAsh;
        else col = v > 0.84 ? PAL.flightCharcoal : PAL.umberDark;
      }
      point(x, y, z, col, 'feather');
      // Thick muscular wing shoulder/arm & airfoil covert body
      const thick = u < 0.35 ? (v < 0.55 ? 3 : 2) : (v < 0.45 ? 2 : v < 0.75 ? 1 : 0);
      for (let d = 1; d <= thick; d++) {
        point(x, y - d, z, v < 0.28 ? PAL.umberWarm : PAL.umberMid, 'feather');
      }
    }
  }

  // Signature 5 fanned slotted primary "finger" flight feathers (2 voxels wide, solid manus join)
  const fingers = [
    [0.48, 0.30, 10.5],
    [0.22, 0.18, 12.2],
    [-0.08, 0.08, 12.8],
    [-0.38, -0.06, 11.4],
    [-0.70, -0.18, 9.2],
  ];
  for (let f = 0; f < fingers.length; f++) {
    const [zDir, yDir, len] = fingers[f];
    const startX = 35.8 - f * 1.0;
    const startZ = 2.0 - f * 2.0;
    const startY = 33.6 - f * 0.65;
    const steps = Math.ceil(len * 2.2);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const fx = s * (startX + t * len * 0.86);
      const fy = startY + t * len * yDir + Math.pow(t, 2) * 1.5;
      const fz = startZ + t * len * zDir;
      const col = t < 0.18 ? PAL.umberWarm : t > 0.74 ? PAL.flightCharcoal : PAL.umberDark;
      point(fx, fy, fz, col, 'feather');
      point(fx, fy, fz - 1, t > 0.7 ? PAL.flightCharcoal : PAL.flightVane, 'feather');
      if (t < 0.82) {
        point(fx, fy - 1, fz, PAL.umberDark, 'feather');
        point(fx, fy - 1, fz - 1, PAL.flightCharcoal, 'feather');
      }
    }
  }
}

function buildEagleLeg(s, point, ellipsoid, rod) {
  // Plush feathered thigh/tarsus "trousers" (iconic Aquila / Golden Eagle trait!)
  ellipsoid(s * 4.4, 15.6, -0.6, 3.3, 4.4, 3.4, (x, y, z, _nx, ny) => {
    if (ny < -0.5) return PAL.umberDeep;
    return hash3(x, y, z) > 0.55 ? PAL.umberWarm : SHADE_UMBER(x, y, z);
  }, 'feather');
  rod([
    [s * 4.4, 13.0, -0.8, 2.35],
    [s * 4.3, 7.6, -0.6, 1.85],
    [s * 4.3, 4.8, 0.2, 1.65],
  ], (x, y, z) => (y <= 6 ? PAL.umberDark : SHADE_UMBER(x, y, z)), 'feather');

  // Golden scaly ankle & foot base strictly grounded at y = 0..1 (LOD1-safe)
  const fx = s * 4.3;
  rod([
    [fx, 4.8, 0.2, 1.35],
    [fx, 2.2, 0.8, 1.25],
    [fx, 1.1, 1.2, 1.2],
  ], (x, y) => (y <= 2 ? PAL.footGold : PAL.footShadow), 'scale');

  // 3 splayed forward golden toes + 1 rear hallux, all 2 voxels thick at y = 0..1, tipped with curved black talons
  const toes = [
    [s * 2.6, 4.4, true],   // outer toe
    [0.0, 5.4, true],       // middle long toe
    [-s * 2.1, 4.0, true],  // inner toe
    [0.0, -4.4, false],     // strong rear hallux
  ];
  for (const [dxEnd, dzEnd, isFwd] of toes) {
    const steps = 6;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const tx = fx + dxEnd * t;
      const tz = 1.0 + dzEnd * t;
      const isTalon = t > 0.72;
      const baseCol = isTalon ? PAL.talonObsidian : PAL.footGold;
      const topCol = isTalon ? PAL.talonRidge : PAL.footShadow;
      point(tx, 0, tz, baseCol, 'scale');
      point(tx, 1, tz, topCol, 'scale');
      if (isTalon && t > 0.86) {
        // Sharp curved dark raptor talon tip
        const extendX = tx + Math.sign(dxEnd) * 0.4;
        const extendZ = tz + (isFwd ? 0.8 : -0.8);
        point(extendX, 0, extendZ, PAL.talonObsidian, 'scale');
      }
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

  // 1. BODY (broad proud muscular eagle torso, warm scalloped umber plumage & golden shoulder collar)
  part('body', 'root', [0, 22, -2], [-10, 12, -13], [10, 34, 10], ({ ellipsoid }) => {
    for (let i = 0; i <= 18; i++) {
      const t = i / 18;
      const cy = 15.0 + t * 17.5;
      const cz = -7.2 + t * 9.0;
      const rx = 5.0 + Math.sin(t * Math.PI * 0.92) * 3.8;
      const ry = 2.8 + Math.sin(t * Math.PI) * 1.4;
      const rz = 5.2 + Math.sin(t * Math.PI * 0.9) * 3.0;
      ellipsoid(0, cy, cz, rx, ry, rz, (x, y, z, nx, ny, nz) => {
        const n = hash3(x, y, z);
        if (t > 0.72 && (nz < 0.25 || ny > 0.3)) {
          return n > 0.55 ? PAL.goldHackleBright : n > 0.25 ? PAL.goldHackleMid : PAL.goldHackleDeep;
        }
        if (nz > 0.25 && t > 0.2 && t < 0.78) {
          const scallop = (Math.floor(y * 0.65) + Math.floor(Math.abs(x) * 0.7)) % 2 === 0;
          return scallop ? PAL.chestBuff : n > 0.5 ? PAL.umberWarm : PAL.umberMid;
        }
        if (nz < -0.4 && Math.abs(nx) < 0.45 && n > 0.5) return PAL.umberWarm;
        return n > 0.55 ? PAL.umberWarm : PAL.umberMid;
      }, 'feather');
    }
  });

  // 2. HEAD (rounded golden crown, flowing hackles, fierce brows, amber eyes & SOLID hooked ivory beak)
  part('head', 'body', [0, 32, 2], [-7, 26, -6], [7, 43, 17], ({ point, ellipsoid, rod }) => {
    ellipsoid(0, 33.8, 2.2, 4.7, 4.1, 4.4, (x, y, z, _nx, _ny, nz) => (
      nz < 0.12 ? SHADE_GOLD_NAPE(x, y, z) : (hash3(x, y, z) > 0.48 ? PAL.umberWarm : PAL.goldHackleDeep)
    ), 'feather');

    for (let x = -3; x <= 3; x++) {
      const drop = (Math.abs(x) % 2 === 0) ? 2 : 0;
      point(x, 31 - drop, -2, PAL.goldHackleMid, 'feather');
      point(x, 30 - drop, -3, PAL.goldHackleTip, 'feather');
      point(x, 32 - drop, -2, PAL.goldHackleBright, 'feather');
    }

    // Sleek smoothly rounded eagle skull (eliminating boxy crown square)
    ellipsoid(0, 37.6, 3.8, 4.2, 3.2, 4.6, (x, y, z, _nx, ny, nz) => {
      const n = hash3(x, y, z);
      if (ny > 0.38) return n > 0.45 ? PAL.goldHackleBright : PAL.goldHackleMid;
      if (nz < 0.08) return n > 0.5 ? PAL.goldHackleTip : SHADE_GOLD_NAPE(x, y, z);
      if (ny < -0.35) return PAL.umberMid;
      return n > 0.45 ? PAL.umberWarm : PAL.goldHackleDeep;
    }, 'feather');

    for (const s of [-1, 1]) {
      for (let z = 4; z <= 8; z++) {
        point(s * 3.8, 38.4, z, PAL.umberDark, 'feather');
      }
      // Sharp golden eagle eyes tucked cleanly beneath brows (2 voxels deep for LOD1)
      for (let y = 36; y <= 37; y++) {
        for (let z = 5; z <= 7; z++) {
          const isGlint = y === 37 && z === 7;
          const isPupil = z === 6 && y === 36;
          const col = isGlint ? PAL.eyeGlint : isPupil ? PAL.eyePupil : y === 36 ? PAL.eyeRim : PAL.eyeAmber;
          point(s * 3.3, y, z, col, 'eye_cornea');
          if (z >= 6) {
            point(s * 4.0, y, z, isGlint ? PAL.eyeGlint : isPupil ? PAL.eyePupil : PAL.eyeAmber, 'eye_cornea');
          }
        }
      }
    }

    // Solid golden fleshy cere transitioning cleanly into sculpted hooked ivory-to-horn beak
    ellipsoid(0, 36.6, 8.1, 2.35, 1.95, 1.65, (_x, _y, _z, _nx, ny) => (
      ny > 0 ? PAL.cereGold : PAL.cereShadow
    ), 'scale');

    // Thick solid contiguous culmen & sharply curved eagle hook shaded smoothly by world (y, z)
    rod([
      [0, 37.2, 8.6, 1.9],
      [0, 37.0, 10.6, 1.6],
      [0, 36.2, 12.2, 1.3],
      [0, 35.1, 13.0, 1.0],
      [0, 33.9, 13.0, 0.72],
    ], (_x, y, z) => {
      if (y <= 34.8 && z >= 12.2) return PAL.beakTip;
      if (z >= 12.0 || (y <= 35.5 && z >= 11.4)) return PAL.beakHorn;
      if (z <= 9.6) return y >= 36.6 ? PAL.cereGold : PAL.cereShadow;
      return y >= 36.2 ? PAL.beakIvory : PAL.beakHorn;
    }, 'scale');

    // Solid lower mandible meeting upper beak cleanly with dark gape seam
    rod([
      [0, 35.5, 8.6, 1.35],
      [0, 35.4, 10.8, 1.0],
      [0, 35.2, 11.6, 0.75],
    ], (_x, _y, z) => (z <= 9.5 ? PAL.cereShadow : PAL.beakHorn), 'scale');
  });

  // 3-4. WING_L & WING_R (sweeping layered golden-russet covert wings + solid slotted primaries)
  part('wing_l', 'body', [-6, 28, 1], [-48, 22, -16], [-2, 40, 10], ({ point }) => {
    buildEagleWing('l', point);
  });
  part('wing_r', 'body', [6, 28, 1], [2, 22, -16], [48, 40, 10], ({ point }) => {
    buildEagleWing('r', point);
  });

  // 5. TAIL (broad fanned wedge-shaped dark umber rectrices with pale ash marbled sub-band)
  part('tail', 'body', [0, 16, -7], [-10, 6, -24], [10, 20, -4], ({ point }) => {
    for (let sLen = 0; sLen <= 15; sLen++) {
      const t = sLen / 15;
      // Slightly narrower sleek tail base to eliminate stray edge peeks behind hips in Front view
      const halfFan = 2.8 + t * 5.2;
      const wy = 16.0 - t * 6.4;
      const wz = -7.0 - t * 14.0;
      const iw = Math.ceil(halfFan);
      for (let x = -iw; x <= iw; x++) {
        const edgeRound = Math.abs(x) / Math.max(1, halfFan);
        const dropZ = edgeRound * edgeRound * 2.0;
        let col;
        if (t > 0.84) col = PAL.flightCharcoal;
        else if (t > 0.60 && t < 0.75) col = Math.abs(x) % 2 === 0 ? PAL.tailBandPale : PAL.tailBandAsh;
        else if (Math.abs(x) % 3 === 0) col = PAL.umberDeep;
        else col = PAL.umberMid;
        point(x, wy, wz + dropZ, col, 'feather');
        point(x, wy - 1, wz + dropZ, PAL.umberDark, 'feather');
      }
    }
  });

  // 6-7. LEG_L & LEG_R (feathered raptor trousers + golden scaly toes + curved black talons at y = 0..1)
  part('leg_l', 'body', [-4, 15, -1], [-10, 0, -6], [0, 21, 9], ({ point, ellipsoid, rod }) => {
    buildEagleLeg(-1, point, ellipsoid, rod);
  });
  part('leg_r', 'body', [4, 15, -1], [0, 0, -6], [10, 21, 9], ({ point, ellipsoid, rod }) => {
    buildEagleLeg(1, point, ellipsoid, rod);
  });

  const handle = kernel.complete();
  const baseAnimate = handle.animate.bind(handle);
  handle.animate = (timeSec, action = 'idle', params) => {
    const t = Number.isFinite(timeSec) ? timeSec : 0;
    const act = String(action || 'idle').toLowerCase();
    const res = baseAnimate(t, action, params);
    const isFly = act === 'fly_flap' || act === 'takeoff' || act === 'run';
    const isGlide = act === 'fly_glide';
    const isAttack = act === 'attack' || act === 'special';
    const flapFreq = isFly ? 7.8 : isAttack ? 5.2 : 1.4;
    const flapAmp = isFly ? 0.56 : isAttack ? 0.34 : isGlide ? 0.08 : 0.14;

    const body = handle.joints.body;
    if (body) {
      body.rotation.x = isFly ? 0.28 + 0.06 * Math.sin(t * flapFreq) : isAttack ? 0.18 : 0.025 * Math.sin(t * 1.1);
      body.rotation.y = isAttack ? 0.08 * Math.sin(t * 3.0) : 0.02 * Math.sin(t * 0.8);
    }
    const head = handle.joints.head;
    if (head) {
      if (act === 'preen') {
        head.rotation.y = -0.52 + 0.10 * Math.sin(t * 3.0);
        head.rotation.x = 0.36 + 0.12 * Math.sin(t * 7.8);
        head.rotation.z = -0.14;
      } else {
        head.rotation.y = (isAttack ? 0.28 : 0.16) * Math.sin(t * 1.5 + 0.4);
        head.rotation.x = isFly ? -0.22 : 0.06 * Math.sin(t * 2.1);
      }
    }
    const wingL = handle.joints.wing_l;
    const wingR = handle.joints.wing_r;
    if (wingL) {
      if (act === 'preen') {
        wingL.rotation.z = -0.66 - 0.14 * Math.sin(t * 3.0);
        wingL.rotation.y = -0.22;
      } else {
        wingL.rotation.z = isFly ? flapAmp * Math.sin(t * flapFreq) : -0.18 - flapAmp * Math.sin(t * flapFreq);
        wingL.rotation.y = isFly ? 0.08 : -0.14;
      }
    }
    if (wingR) {
      if (act === 'preen') {
        wingR.rotation.z = 0.14 + 0.04 * Math.sin(t * 1.4);
        wingR.rotation.y = 0.14;
      } else {
        wingR.rotation.z = isFly ? -flapAmp * Math.sin(t * flapFreq) : 0.18 + flapAmp * Math.sin(t * flapFreq);
        wingR.rotation.y = isFly ? -0.08 : 0.14;
      }
    }
    const tail = handle.joints.tail;
    if (tail) {
      tail.rotation.x = (isFly ? 0.16 : 0.07) * Math.sin(t * flapFreq - 0.6);
    }
    const legL = handle.joints.leg_l;
    const legR = handle.joints.leg_r;
    if (legL) legL.rotation.x = isFly ? 0.35 + 0.05 * Math.sin(t * flapFreq) : 0.025 * Math.sin(t * 1.3);
    if (legR) legR.rotation.x = isFly ? 0.35 + 0.05 * Math.cos(t * flapFreq) : 0.025 * Math.cos(t * 1.3);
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
  min: Object.freeze({ x: -0.364, y: 0.0, z: -0.144 }),
  max: Object.freeze({ x: 0.364, y: 0.328, z: 0.144 }),
});

export function createInstance() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ASSET_ID,
    name: '金羽草原雕',
    nameEn: 'Golden Steppe Eagle',
    lore: '翱翔于草原与风痕荒原高空的猛禽，颈后披着金褐色长羽，宽阔深棕双翼翼梢分叉，弯喙与羽胫利爪威严凌厉。',
    icon: `icon_${ASSET_ID}`,
    tags: Object.freeze(['fauna', 'small_fauna', 'steppe', 'eagle', 'bird', 'steppe_grassland', 'windscar_prairie', 'ambient_critter']),
    sizeTier: 'small_fauna',
    bodySizeM: 0.56,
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
  i18nKey: `pack.desert_steppe.fauna.${ASSET_ID}.name`,
  i18nLoreKey: `pack.desert_steppe.fauna.${ASSET_ID}.lore`,
  name: '金羽草原雕',
  nameEn: 'Golden Steppe Eagle',
  lore: '翱翔于草原与风痕荒原高空的猛禽，颈后披着金褐色长羽，宽阔深棕双翼翼梢分叉，弯喙与羽胫利爪威严凌厉。',
  category: 'fauna',
  subCategory: 'ambient_steppe_raptor',
  domain: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  craftTier: MASTER,
  biomeId: BIOME_ID,
  tags: Object.freeze(['fauna', 'small_fauna', 'steppe', 'eagle', 'bird', 'steppe_grassland', 'windscar_prairie', 'ambient_critter']),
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
