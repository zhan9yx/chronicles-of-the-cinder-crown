/**
 * @file src/content/packs/pets/companion_familiars_and_pets/pet_copperanvil_clockwork_pup.js
 * Collectible companion familiar: Copperanvil Clockwork Pup (`pet_copperanvil_clockwork_pup`).
 *
 * Pure-JS zero-three articulated voxel sculpt:
 * - Adorable Copperanvil riveted-brass & warm-oak mechanical automaton terrier pup centered
 *   symmetrically on `cx = 0.5` with even bone grid bounds for crisp LOD1 symmetry.
 * - Warm kiln-dried oak stave chassis belted by burnished riveted brass girth straps (`timber`,
 *   `brass`) and a glowing tiny amber hearth-gauge dial (`emissive_rune`) on the chest front.
 * - Articulated jaunty riveted-brass terrier head (`head`) with copper snout plate, dark bronze
 *   button nose, warm glowing amber optic eyes (`eye_cornea`), and folded triangular ears (`ear_l`, `ear_r`).
 * - Iconic sculpted double-loop brass dorsal wind-up key (`tail_key`) anchored firmly into a
 *   flanged dorsal socket and spinning continuously during idle, walk, and excited actions.
 * - Four jointed brass automaton legs (`leg_fl`, `leg_fr`, `leg_bl`, `leg_br`) with round bronze
 *   knee collars and dark gunmetal paw pads grounded strictly at y = 0..1 for LOD0/LOD1 parity.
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

export const ASSET_ID = 'pet_copperanvil_clockwork_pup';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_companion_familiars_and_pets';
export const BIOME_ID = 'iron_scree_valley';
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
  brassDeep: 0x73501c,
  brassDark: 0x946a24,
  brassMid: 0xb8862e,
  brassBright: 0xd9a841,
  brassShine: 0xf2cc6d,
  copperMid: 0xb56634,
  copperLight: 0xd4844a,
  bronzeRivet: 0x4f381b,
  gunmetalDark: 0x2e2822,
  gunmetalMid: 0x4a4138,
  oakDeep: 0x4d2d19,
  oakDark: 0x693e22,
  oakMid: 0x875430,
  oakWarm: 0xa66c41,
  oakLight: 0xc28757,
  gaugeCore: 0xffe896,
  gaugeAmber: 0xffb32e,
  gaugeRim: 0xd96e1c,
  eyeRim: 0x5c3410,
  eyeAmber: 0xf29f1f,
  eyeBright: 0xffd24c,
  eyeGlint: 0xfff8db,
});

const SHADE_BRASS = paint('metal', PAL.brassMid, { variance: 0.055 });
const SHADE_OAK = paint('timber', PAL.oakMid, { variance: 0.065 });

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
  nocturnalDilate: 0.4,
  nightGlow: 0.55,
  moodTint: 'amber_optic',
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
    irisHex: '#f29f1f',
    eyelidHex: '#73501c',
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
    irisHex: '#f29f1f',
    eyelidHex: '#73501c',
    nocturnal: true,
  }),
]);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'clockwork_canid',
  archetype: 'digitigrade_predator',
  intelligenceTier: 'Medium',
  dignityTier: 'LoyalCompanion',
});

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: VOXEL_SIZE,
  speciesRigTarget: 'copperanvil_clockwork_pup',
  speciesClade: 'clockwork_canid',
  channels: {
    eyelids: { eyeWidthV: 2, eyeHeightV: 2, lashHex: '#4f381b', eyelidHex: '#b8862e' },
    mouth: { bone: 'head', lipHex: '#4f381b', backingHex: '#2e2822' },
    overlays: { eyeGlow01: 0.56, eyeGlowHex: '#ffd24c' },
  },
});

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 3.4,
  breathHz: 1.05,
  breath: 0.016,
  sway: 0.036,
  tailLag: 0.65,
  crestLag: 0.2,
  intelligenceTier: 'Medium',
  emergentActions: Object.freeze(['wind_spin', 'play_bow', 'doze', 'sleep']),
  anatomicalPreset: 'canid',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});

export const MOTION_FIT = null;

function buildTerrierEar(sideSign, point) {
  // Cute jaunty perked-then-folded triangular brass terrier ear mirrored around cx = 0.5
  for (let y = 22; y <= 29; y++) {
    const t = (y - 22) / 7;
    const zBase = t < 0.6 ? 12.2 + t * 0.8 : 12.6 + (t - 0.6) * 5.2;
    const halfW = Math.max(1.2, 2.3 - t * 0.65);
    const cx = 0.5 + sideSign * (4.8 - t * 0.6);
    for (let u = -Math.ceil(halfW); u <= Math.ceil(halfW); u++) {
      if (Math.abs(u) > halfW) continue;
      const wx = Math.round(cx + u);
      const wz = Math.round(zBase);
      const isRivet = (y === 23 && Math.abs(u) === 0);
      const col = isRivet ? PAL.bronzeRivet : t > 0.68 ? PAL.copperLight : PAL.brassBright;
      point(wx, y, wz, col, 'brass');
      point(wx, y, wz - 1, PAL.brassDark, 'brass');
      point(wx, y, wz - 2, PAL.brassDeep, 'brass');
    }
  }
  // Folded forward tip flap (2 vox thick for LOD1 survival)
  const fx0 = sideSign < 0 ? -5 : 4;
  for (let dx = 0; dx <= 2; dx++) {
    point(fx0 + dx, 27, 15, PAL.copperLight, 'brass');
    point(fx0 + dx, 27, 14, PAL.brassMid, 'brass');
    point(fx0 + dx, 26, 15, PAL.brassBright, 'brass');
    point(fx0 + dx, 26, 14, PAL.brassDeep, 'brass');
  }
}

function buildClockworkLeg(sideSign, isFront, point, ellipsoid, rod) {
  const cx = 0.5 + sideSign * (isFront ? 4.4 : 4.5);
  const zTop = isFront ? 5.6 : -6.6;
  const zKnee = isFront ? 5.8 : -7.6;
  const zFoot = isFront ? 6.0 : -7.0;

  // Riveted bronze hip/shoulder socket cap
  ellipsoid(cx, 11.4, zTop, 2.3, 2.5, 2.5, (_x, _y, _z, nx, ny) => (
    Math.hypot(nx, ny) < 0.42 ? PAL.bronzeRivet : ny > 0.35 ? PAL.brassBright : PAL.brassMid
  ), 'brass');

  // Jointed copper-and-brass piston leg strut
  rod([
    [cx, 10.6, zTop, 1.75],
    [cx, 6.4, zKnee, 1.55],
    [cx, 2.4, zFoot, 1.48],
  ], (_x, y) => (y >= 5.5 && y <= 7.5 ? PAL.copperMid : y <= 4 ? PAL.brassDark : PAL.brassBright), 'brass');

  // Prominent round bronze knee joint collar
  ellipsoid(cx, 6.4, zKnee + (isFront ? 0.5 : -0.4), 1.85, 1.45, 1.85, (_x, _y, _z, nx, ny) => (
    Math.abs(nx) > 0.72 && Math.abs(ny) < 0.3 ? PAL.bronzeRivet : PAL.copperLight
  ), 'brass');

  // Broad 2-vox-thick brass-and-gunmetal mechanical terrier paw grounded strictly at y = 0..1
  const px0 = sideSign < 0 ? -5 : 4;
  const pz0 = isFront ? 4 : -9;
  for (let dx = 0; dx <= 2; dx++) {
    for (let dz = 0; dz <= 4; dz++) {
      const isToe = dz === 4;
      point(px0 + dx, 0, pz0 + dz, isToe ? PAL.gunmetalMid : PAL.gunmetalDark, 'brass');
      point(px0 + dx, 1, pz0 + dz, isToe ? PAL.brassBright : PAL.brassMid, 'brass');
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
  const part = makeSemanticPart(kernel, 'brass');

  // 1. BODY (warm oak stave barrel chassis, riveted brass straps, glowing amber chest gauge, stubby brass tail)
  part('body', 'root', [0.5, 12, 0], [-8, 6, -18], [9, 22, 14], ({ ellipsoid, point, rod }) => {
    for (let z = -10; z <= 9; z++) {
      const t = (z + 10) / 19;
      const rx = 5.4 + Math.sin(t * Math.PI) * 0.9;
      const ry = 4.9 + Math.sin(t * Math.PI) * 0.7;
      const cy = 12.6 + (t > 0.65 ? (t - 0.65) * 1.4 : 0);
      const isStrap = z === -9 || z === -8 || z === -1 || z === 0 || z === 7 || z === 8;
      ellipsoid(0.5, cy, z, rx, ry, 0.96, (x, y, zz, nx, ny) => {
        if (isStrap) {
          const rivet = (y === 12 || y === 16 || y === 9) && Math.abs(nx) > 0.85 && (z === -8 || z === 0 || z === 8);
          if (rivet) return { color: PAL.bronzeRivet, mat: 'brass' };
          return { color: ny > 0.45 ? PAL.brassShine : ny < -0.4 ? PAL.brassDeep : SHADE_BRASS(x, y, zz), mat: 'brass' };
        }
        // Horizontal warm-oak barrel staves with brass spine trim
        if (ny > 0.8 && Math.abs(nx) < 0.25) return { color: PAL.brassBright, mat: 'brass' };
        const staveEdge = y % 2 === 0;
        const woodCol = ny < -0.35 ? PAL.oakDeep : staveEdge ? PAL.oakWarm : SHADE_OAK(x, y, zz);
        return { color: woodCol, mat: 'timber' };
      }, 'timber');
    }

    // Rounded burnished brass breastplate housing a tiny glowing amber hearth-gauge dial!
    ellipsoid(0.5, 13.0, 9.6, 4.4, 4.2, 2.0, (_x, _y, _z, nx, ny) => (
      Math.hypot(nx, ny) > 0.78 ? PAL.brassDeep : PAL.brassBright
    ), 'brass');
    // Glowing hearth furnace gauge (2 vox thick so it radiates crisply at LOD0 & LOD1)
    for (const x of [0, 1]) {
      for (const y of [12, 13]) {
        point(x, y, 11, PAL.gaugeCore, 'emissive_rune');
        point(x, y, 10, PAL.gaugeAmber, 'emissive_rune');
      }
    }
    point(-1, 12, 11, PAL.gaugeRim, 'emissive_rune');
    point(2, 12, 11, PAL.gaugeRim, 'emissive_rune');

    // Dorsal flanged brass socket collar accepting the rotating wind-up key cleanly
    ellipsoid(0.5, 18.2, -2.5, 2.8, 1.8, 2.8, (_x, y, _z, nx, nz) => (
      Math.hypot(nx, nz) > 0.72 ? PAL.bronzeRivet : y >= 19 ? PAL.brassShine : PAL.copperMid
    ), 'brass');

    // Adorable stubby upward-cocked brass terrier tail nub on rear rump
    rod([
      [0.5, 14.2, -9.8, 1.8],
      [0.5, 16.5, -12.6, 1.5],
      [0.5, 18.6, -14.2, 1.25],
    ], (_x, y) => (y >= 18 ? PAL.copperLight : PAL.brassMid), 'brass');
  });

  // 2. HEAD (adorable sturdy brass terrier head, warm oak-bronze jaw seam, glowing amber optic eyes!)
  part('head', 'body', [0.5, 16, 8], [-10, 12, 4], [11, 26, 24], ({ point, ellipsoid }) => {
    // Neck cylinder collar with riveted brass ring
    ellipsoid(0.5, 17.2, 8.8, 4.1, 2.8, 3.2, (_x, y) => (
      y === 16 ? PAL.copperMid : PAL.brassDark
    ), 'brass');

    // Rounded-boxy terrier cranium (friendly broad forehead)
    ellipsoid(0.5, 20.0, 12.6, 5.5, 4.5, 4.9, (x, y, z, nx, ny) => {
      if (y === 22 && Math.abs(x - 0.5) < 1.2 && z <= 14) return PAL.copperLight;
      if (Math.abs(nx) > 0.88 && y === 19 && z === 12) return PAL.bronzeRivet;
      if (ny > 0.55) return PAL.brassShine;
      if (ny < -0.35) return PAL.brassDeep;
      return SHADE_BRASS(x, y, z);
    }, 'brass');

    // Square-cute projecting terrier muzzle with warm bronze jaw line & dark button nose
    for (let z = 16; z <= 21; z++) {
      const t = (z - 16) / 5;
      const rx = 3.6 - t * 0.65;
      const ry = 2.6 - t * 0.35;
      ellipsoid(0.5, 18.6, z, rx, ry, 0.92, (x, y) => {
        if (y === 17 && z >= 17) return PAL.brassDeep;
        if (y === 18 && z >= 18) return PAL.copperLight;
        return PAL.brassMid;
      }, 'brass');
    }
    for (const x of [0, 1]) {
      point(x, 19, 21, PAL.gunmetalDark, 'brass');
      point(x, 19, 22, PAL.gunmetalDark, 'brass');
      point(x, 20, 21, PAL.gunmetalMid, 'brass');
    }

    // Glowing warm amber optic lens eyes aligned strictly to even 2x2x2 bins around cx = 0.5!
    // lo = [-10, 12, 4] (all even)
    //   L: x = {-4, -3} (bin 3), R: x = {4, 5} (bin 7), wy = {20, 21} (bin 4), wz = {16, 17, 18}
    for (const s of [-1, 1]) {
      const bx0 = s < 0 ? -4 : 4;
      const bx1 = s < 0 ? -3 : 5;
      // Brass optic bezel ring around lens
      point(bx0 - s, 20, 16, PAL.bronzeRivet, 'brass');
      point(bx0, 22, 16, PAL.copperLight, 'brass');
      point(bx1, 22, 16, PAL.copperLight, 'brass');

      for (const ex of [bx0, bx1]) {
        point(ex, 20, 15, PAL.eyeRim, 'brass');
        point(ex, 21, 15, PAL.eyeRim, 'brass');
        point(ex, 20, 16, PAL.eyeBright, 'eye_cornea');
        point(ex, 21, 16, PAL.eyeBright, 'eye_cornea');
        point(ex, 20, 17, PAL.eyeAmber, 'eye_cornea');
        point(ex, 21, 17, PAL.eyeBright, 'eye_cornea');
        point(ex, 20, 18, PAL.eyeAmber, 'eye_cornea');
      }
      // Subtle warm glint at upper outer corner (dy = 1 so LOD1 remains 100% symmetric!)
      point(s < 0 ? -4 : 5, 21, 18, PAL.eyeGlint, 'eye_cornea');
    }
  });

  // 3-4. EAR_L & EAR_R (jaunty folded triangular brass terrier ears)
  part('ear_l', 'head', [-4, 23, 12], [-10, 20, 8], [0, 32, 18], ({ point }) => {
    buildTerrierEar(-1, point);
  });
  part('ear_r', 'head', [5, 23, 12], [0, 20, 8], [10, 32, 18], ({ point }) => {
    buildTerrierEar(1, point);
  });

  // 5. TAIL_KEY (signature sculpted double-loop brass dorsal wind-up key, 2 vox thick for crisp LOD1!)
  part('tail_key', 'body', [0.5, 19, -2.5], [-10, 16, -6], [11, 36, 2], ({ point }) => {
    // Sturdy vertical brass stem embedded deeply inside the flanged dorsal socket (y = 17..26)
    for (let y = 17; y <= 26; y++) {
      for (const x of [0, 1]) {
        for (const z of [-3, -2]) {
          point(x, y, z, y <= 19 ? PAL.bronzeRivet : PAL.brassBright, 'brass');
        }
      }
    }
    // Decorative horizontal crossbar collar right below the twin bow loops
    for (let x = -2; x <= 3; x++) {
      for (const z of [-3, -2]) {
        point(x, 25, z, PAL.copperLight, 'brass');
        point(x, 26, z, PAL.brassShine, 'brass');
      }
    }
    // Two crisp open double-bow wind-up key rings mirrored around cx = 0.5 (wide hollow windows survive LOD1!)
    for (const s of [-1, 1]) {
      const lcx = 0.5 + s * 4.8;
      const lcy = 30.2;
      for (let y = 25; y <= 35; y++) {
        for (let x = -10; x <= 11; x++) {
          const d = Math.hypot((x - lcx) / 4.4, (y - lcy) / 4.8);
          if (d >= 0.44 && d <= 1.08) {
            const col = d > 0.88 ? PAL.brassShine : d < 0.62 ? PAL.brassDeep : PAL.brassBright;
            point(x, y, -3, col, 'brass');
            point(x, y, -2, col, 'brass');
          }
        }
      }
    }
    // Center spine bridge joining both key loops cleanly at top
    for (const x of [-1, 0, 1, 2]) {
      for (let y = 26; y <= 34; y++) {
        if (y >= 28 && y <= 32 && (x === -1 || x === 2)) continue;
        point(x, y, -3, PAL.brassMid, 'brass');
        point(x, y, -2, PAL.brassBright, 'brass');
      }
    }
  });

  // 6-9. Four jointed brass automaton legs strictly grounded at y = 0..1
  part('leg_fl', 'body', [-4, 11, 5.6], [-8, 0, 2], [0, 16, 10], ({ point, ellipsoid, rod }) => {
    buildClockworkLeg(-1, true, point, ellipsoid, rod);
  });
  part('leg_fr', 'body', [5, 11, 5.6], [0, 0, 2], [8, 16, 10], ({ point, ellipsoid, rod }) => {
    buildClockworkLeg(1, true, point, ellipsoid, rod);
  });
  part('leg_bl', 'body', [-4, 11, -6.6], [-8, 0, -12], [0, 16, -2], ({ point, ellipsoid, rod }) => {
    buildClockworkLeg(-1, false, point, ellipsoid, rod);
  });
  part('leg_br', 'body', [5, 11, -6.6], [0, 0, -12], [8, 16, -2], ({ point, ellipsoid, rod }) => {
    buildClockworkLeg(1, false, point, ellipsoid, rod);
  });

  const handle = kernel.complete();
  const baseAnimate = handle.animate.bind(handle);
  handle.animate = (timeSec, action = 'idle', params) => {
    const t = Number.isFinite(timeSec) ? timeSec : 0;
    const act = String(action || 'idle').toLowerCase();
    const res = baseAnimate(t, action, params);
    const isMove = act === 'walk' || act === 'run' || act === 'prowl';
    const isExcited = act === 'special' || act === 'attack';
    const freq = act === 'run' ? 10.6 : isMove ? 6.4 : 2.1;

    const body = handle.joints.body;
    if (body) {
      body.rotation.x = isMove ? 0.032 * Math.sin(t * freq * 2) : 0.015 * Math.sin(t * 2.2);
      body.rotation.y = isMove ? 0.05 * Math.sin(t * freq) : 0.015 * Math.sin(t * 1.4);
    }
    const head = handle.joints.head;
    if (head) {
      head.rotation.y = isExcited ? 0.28 * Math.sin(t * 3.4) : 0.14 * Math.sin(t * 1.8 + 0.4);
      head.rotation.z = isExcited ? 0.2 * Math.sin(t * 2.3) : 0.045 * Math.cos(t * 1.5);
      head.rotation.x = isExcited ? -0.1 : 0.035 * Math.sin(t * 2.5);
    }
    const earL = handle.joints.ear_l;
    const earR = handle.joints.ear_r;
    if (earL) {
      earL.rotation.z = -0.06 - (isExcited ? 0.18 : 0.06) * Math.sin(t * 5.2);
      earL.rotation.x = 0.07 * Math.sin(t * 3.1);
    }
    if (earR) {
      earR.rotation.z = 0.06 + (isExcited ? 0.18 : 0.06) * Math.sin(t * 5.2);
      earR.rotation.x = 0.07 * Math.sin(t * 3.1 + 0.5);
    }
    // Signature spinning dorsal clockwork wind-up key!
    const tailKey = handle.joints.tail_key;
    if (tailKey) {
      const spinRate = act === 'sleep' ? 0.4 : isExcited ? 5.2 : isMove ? 3.6 : 1.5;
      tailKey.rotation.y = t * spinRate;
      tailKey.rotation.x = isExcited ? 0.05 * Math.sin(t * 8.0) : 0;
    }
    const legs = [
      ['leg_fl', 0],
      ['leg_br', 0.2],
      ['leg_fr', Math.PI],
      ['leg_bl', Math.PI + 0.2],
    ];
    for (const [key, phase] of legs) {
      const j = handle.joints[key];
      if (!j) continue;
      j.rotation.x = isMove
        ? (act === 'run' ? 0.36 : 0.25) * Math.sin(t * freq + phase)
        : 0.02 * Math.sin(t * 1.9 + phase);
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
  min: Object.freeze({ x: -0.075, y: 0.0, z: -0.1425 }),
  max: Object.freeze({ x: 0.075, y: 0.27, z: 0.1425 }),
});

export function createInstance() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ASSET_ID,
    name: '铜砧发条犬',
    nameEn: 'Copperanvil Clockwork Pup',
    lore: '铜砧工匠行会打造的铆钉黄铜与温润橡木机关幼犬，背负双环发条钥匙，胸前炉温计与双目镜片泛着暖琥珀光。',
    icon: `icon_${ASSET_ID}`,
    tags: Object.freeze(['pet', 'companion', 'familiar', 'clockwork', 'dog', 'copperanvil']),
    sizeTier: 'small_fauna',
    bodySizeM: 0.34,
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
  name: '铜砧发条犬',
  nameEn: 'Copperanvil Clockwork Pup',
  lore: '铜砧工匠行会打造的铆钉黄铜与温润橡木机关幼犬，背负双环发条钥匙，胸前炉温计与双目镜片泛着暖琥珀光。',
  category: 'pet',
  subCategory: 'companion_familiar_clockwork',
  domain: 'pets',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  craftTier: MASTER,
  biomeId: BIOME_ID,
  tags: Object.freeze(['pet', 'companion', 'familiar', 'clockwork', 'dog', 'copperanvil']),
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
