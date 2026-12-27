/**
 * @file src/content/packs/fauna/alpine_and_coastal_critters/crit_mar_kelp_sea_otter.js
 * Coastal ambient critter: Kelp Sea Otter (`crit_mar_kelp_sea_otter`).
 * Biome target: `coastal_saltmarsh_harbor`.
 *
 * Pure-JS zero-three articulated voxel sculpt:
 * - Rich chestnut-brown water-sleek coastal sea otter (`fur`) with warm fawn-cream chest bib,
 *   plump barrel torso, horizontally flattened rudder tail (`tail_0`, `tail_1`).
 * - Round expressive head (`head`) with pale silvery-cream whisker-muzzle, plump whisker pads,
 *   button nose, tucked round ears, and warm dark-amber round eyes (`eye_cornea`, 2 vox deep).
 * - Glossy fluted pearlescent coastal clam shell (`glaze`) cradled squarely between both
 *   inward-angled forepaws on the chest front.
 * - Four articulated webbed paws (`leg_fl`, `leg_fr`, `leg_bl`, `leg_br`) with broad fanned
 *   hind flippers grounded strictly at y = 0..1 for LOD0 & LOD1 stability.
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

export const ASSET_ID = 'crit_mar_kelp_sea_otter';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_alpine_and_coastal_critters';
export const BIOME_ID = 'coastal_saltmarsh_harbor';
export const VOXEL_SIZE = 0.006;
export const VOXEL_SIZE_M = VOXEL_SIZE;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'swim',
  'special',
  'attack',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const PAL = Object.freeze({
  coatDeep: 0x3b2316,
  coatDark: 0x4d2e1c,
  coatMid: 0x653d26,
  coatWarm: 0x7c4f31,
  coatWetSheen: 0x946542,
  bellyCream: 0xd0bc9c,
  bellyFawn: 0xb69c7a,
  muzzleSilver: 0xede4d5,
  muzzleCream: 0xd9cbb6,
  muzzleShade: 0xbda98e,
  whiskerDot: 0x7a624e,
  noseBlack: 0x1a1617,
  earRim: 0x5c3c29,
  earInner: 0x9a7562,
  pawDark: 0x2c201a,
  webDark: 0x3e2d24,
  webHighlight: 0x543c2e,
  clamOpal: 0xf4eff0,
  clamPearl: 0xe3d6de,
  clamRose: 0xd9bcc9,
  clamAqua: 0xbdd9d8,
  clamRidge: 0xc2b2be,
  clamHinge: 0x9c8b92,
  eyeObsidian: 0x141010,
  eyeAmber: 0x805324,
  eyeGlint: 0xfff8ea,
});

const SHADE_OTTER_FUR = paint('fur', PAL.coatMid, { variance: 0.07 });
const SHADE_CLAM_NACRE = paint('glaze', PAL.clamPearl, { variance: 0.06 });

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
  nocturnalDilate: 0.35,
  nightGlow: 0.1,
  moodTint: 'warm_chestnut',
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
      min: Object.freeze([-0.036, 0.006, 0.024]),
      max: Object.freeze([-0.024, 0.024, 0.042]),
    }),
    center: Object.freeze([-0.03, 0.015, 0.033]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: VOXEL_SIZE,
    pupilShape: 'Round',
    irisHex: '#805324',
    eyelidHex: '#5c3c29',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.024, 0.006, 0.024]),
      max: Object.freeze([0.036, 0.024, 0.042]),
    }),
    center: Object.freeze([0.03, 0.015, 0.033]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: VOXEL_SIZE,
    pupilShape: 'Round',
    irisHex: '#805324',
    eyelidHex: '#5c3c29',
    nocturnal: false,
  }),
]);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'mustelid_otter',
  archetype: 'digitigrade_predator',
  intelligenceTier: 'Medium',
  dignityTier: 'MischievousSocial',
});

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: VOXEL_SIZE,
  speciesRigTarget: 'kelp_sea_otter',
  speciesClade: 'mustelid_otter',
  channels: {
    eyelids: { eyeWidthV: 3, eyeHeightV: 3, lashHex: '#1a1617', eyelidHex: '#5c3c29' },
    mouth: { bone: 'head', lipHex: '#4d2e1c', backingHex: '#1a1617' },
    overlays: { eyeGlow01: 0.08, eyeGlowHex: '#d4a26a' },
  },
});

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'perch',
  strideHz: 2.35,
  breathHz: 0.65,
  breath: 0.018,
  sway: 0.038,
  tailLag: 0.56,
  crestLag: 0.16,
  intelligenceTier: 'Medium',
  emergentActions: Object.freeze(['groom', 'doze', 'sleep', 'flee_panic']),
  anatomicalPreset: 'canid',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});

export const MOTION_FIT = null;

function shadeOtterCoat(x, y, z, ny) {
  const n = hash3(x, y, z);
  if (ny < -0.42) return n > 0.48 ? PAL.bellyCream : PAL.bellyFawn;
  // Sleek wet-fur directional streaks along Z axis
  const wetStreak = Math.sin(x * 1.1 + z * 0.28);
  if (ny > 0.62 && wetStreak > 0.55) return PAL.coatWetSheen;
  if (ny > 0.55) return n > 0.45 ? PAL.coatWarm : PAL.coatMid;
  if (ny < -0.15) return PAL.coatDeep;
  return n > 0.58 ? PAL.coatDark : SHADE_OTTER_FUR(x, y, z);
}

function buildOtterFrontPaw(sideSign, point, rod) {
  const xShoulder = sideSign * 6.4;
  const xWrist = sideSign * 5.2;
  const xPaw = Math.round(sideSign * 4.6);

  // Foreleg curving slightly inward to hug the pearlescent coastal clam shell
  rod([
    [xShoulder, 10.6, 8.6, 2.5],
    [xWrist, 6.2, 11.4, 2.1],
    [xPaw, 2.4, 13.4, 1.85],
  ], (x, y, z) => {
    if (y <= 3) return PAL.pawDark;
    return hash3(x, y, z) > 0.5 ? PAL.coatMid : PAL.coatDark;
  }, 'fur');

  // Broad webbed dark forepaw pad grounded cleanly at y = 0..1
  for (let dz = -2; dz <= 2; dz++) {
    for (let dx = -2; dx <= 2; dx++) {
      if (Math.abs(dx) === 2 && dz === -2) continue;
      const wx = xPaw + dx;
      const wz = 14 + dz;
      const isWeb = dz === 2 || Math.abs(dx) === 2;
      point(wx, 0, wz, isWeb ? PAL.webDark : PAL.pawDark, 'fur');
      point(wx, 1, wz, isWeb ? PAL.webHighlight : PAL.coatDeep, 'fur');
    }
  }
  // Subtle upward cradling thumb knuckle touching flank edge of clam shell
  point(xPaw - sideSign * 1, 4, 14, PAL.pawDark, 'fur');
  point(xPaw - sideSign * 1, 5, 14, PAL.webHighlight, 'fur');
}

function buildOtterHindFlipper(sideSign, point, rod) {
  const xHip = sideSign * 6.6;
  const xAnkle = sideSign * 7.8;
  const footX = Math.round(sideSign * 8.6);
  const footZ = -9;

  // Muscular hind haunch dropping into angled ankle
  rod([
    [xHip, 10.4, -10.0, 3.3],
    [xAnkle, 5.2, -11.4, 2.4],
    [footX, 2.2, footZ - 0.8, 1.9],
  ], (x, y, z) => {
    if (y <= 3) return PAL.pawDark;
    return hash3(x, y, z) > 0.52 ? PAL.coatMid : PAL.coatDark;
  }, 'fur');

  // Signature wide fanned sea-otter webbed hind flipper (2 vox thick at y = 0..1)
  for (let dz = -2; dz <= 5; dz++) {
    const spread = Math.round(1.6 + Math.max(0, dz) * 0.42);
    for (let dx = -spread; dx <= spread; dx++) {
      const wx = footX + dx;
      const wz = footZ + dz;
      const isToeRidge = (dx + 4) % 2 === 0 && dz >= 1;
      const isEdge = dz === 5 || Math.abs(dx) === spread;
      point(wx, 0, wz, isToeRidge ? PAL.pawDark : PAL.webDark, 'fur');
      point(wx, 1, wz, isEdge ? PAL.webHighlight : isToeRidge ? PAL.coatDeep : PAL.webDark, 'fur');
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

  // 1. BODY (barrel-chested sleek chestnut torso + cream bib + pearlescent clam shell on forepaws!)
  part('body', 'root', [0, 10, 0], [-10, 2, -15], [10, 19, 19], ({ ellipsoid, point }) => {
    for (let z = -13; z <= 13; z++) {
      const t = (z + 13) / 26;
      const rx = 5.4 + Math.sin(t * Math.PI) * 2.5;
      const ry = 4.6 + Math.sin(t * Math.PI) * 1.9;
      const cy = 9.4 + Math.sin(t * Math.PI) * 1.2 + (t > 0.65 ? (t - 0.65) * 4.5 : 0);
      ellipsoid(0, cy, z, rx, ry, 0.95, (x, y, zz, _nx, ny) => {
        if (z >= 7 && ny < 0.15) return hash3(x, y, zz) > 0.4 ? PAL.bellyCream : PAL.bellyFawn;
        return shadeOtterCoat(x, y, zz, ny);
      }, 'fur');
    }

    // Soft cream chest bib framed above the tucked clam shell
    ellipsoid(0, 11.2, 11.5, 4.8, 3.8, 2.5, (x, y, z) => (
      hash3(x, y, z) > 0.5 ? PAL.muzzleCream : PAL.bellyCream
    ), 'fur');

    // Glossy smoothly domed scalloped pearlescent clam shell (`glaze`) cradled by forepaws
    for (let x = -5; x <= 5; x++) {
      for (let y = 3; y <= 10; y++) {
        const u = x / 5.0;
        const v = (y - 3) / 7.2;
        // Broad rounded scallop fan silhouette tapering to bottom hinge
        const halfW = 0.34 + Math.pow(v, 0.52) * 0.72;
        if (Math.abs(u) > halfW || v > 1.0) continue;
        // Subtle radial nacre color ribs radiating from hinge (0, 3) on a smooth 2-vox convex dome
        const angle = Math.atan2(x, Math.max(0.6, y - 2.6));
        const rib = Math.sin(angle * 7.0);
        const depthOuter = Math.abs(u) > halfW * 0.78 || v < 0.14 ? 14 : 15;
        for (let z = 13; z <= depthOuter; z++) {
          let col = SHADE_CLAM_NACRE(x, y, z);
          if (y <= 4) col = PAL.clamHinge;
          else if (v > 0.84) col = rib > 0.15 ? PAL.clamAqua : PAL.clamOpal;
          else if (rib > 0.35) col = PAL.clamOpal;
          else if (rib < -0.45) col = PAL.clamRidge;
          else if (Math.abs(u) > halfW * 0.65) col = PAL.clamRose;
          point(x, y, z, col, 'glaze');
        }
      }
    }
  });

  // 2. HEAD (round sea-otter head, pale silvery-cream whisker-muzzle, tiny ears & symmetric eyes)
  part('head', 'body', [0, 14, 12], [-10, 10, 8], [10, 24, 24], ({ point, ellipsoid }) => {
    // Broad cozy skull
    ellipsoid(0, 16.4, 15.2, 5.6, 4.7, 4.8, (x, y, z, _nx, ny) => {
      if (y <= 15 && z >= 16) return PAL.muzzleCream;
      if (y >= 19 && Math.abs(x) <= 2 && z >= 17) return PAL.coatMid;
      return shadeOtterCoat(x, y, z, ny);
    }, 'fur');

    // Distinctive plump pale silvery-cream sea-otter whisker-muzzle & cheek pads
    ellipsoid(0, 14.8, 19.2, 4.2, 2.8, 2.6, (x, y, z, _nx, ny) => {
      if (ny < -0.4) return PAL.muzzleShade;
      if (z >= 21 && Math.abs(x) === 2 && y === 15) return PAL.whiskerDot;
      if (z >= 21 && Math.abs(x) === 3 && y === 14) return PAL.whiskerDot;
      return hash3(x, y, z) > 0.42 ? PAL.muzzleSilver : PAL.muzzleCream;
    }, 'fur');

    // Glossy dark button nose right atop whisker-muzzle
    for (let x = -1; x <= 1; x++) {
      point(x, 16, 21, PAL.noseBlack, 'fur');
      point(x, 16, 22, PAL.noseBlack, 'fur');
    }
    point(0, 15, 22, PAL.noseBlack, 'fur');

    // Bilateral tucked round ears, whisker tufts & X-layer symmetric dark eyes for LOD1!
    for (const s of [-1, 1]) {
      ellipsoid(s * 5.1, 19.4, 14.2, 1.45, 1.55, 1.15, (_x, y, z) => (
        y <= 19 && z >= 14 ? PAL.earInner : PAL.earRim
      ), 'fur');

      // Short sculpted cheek whisker tufts
      point(s * 5, 15, 19, PAL.muzzleSilver, 'fur');
      point(s * 6, 14, 19, PAL.muzzleCream, 'fur');
      point(s * 5, 14, 20, PAL.muzzleSilver, 'fur');

      // Dark chestnut fur brow cap framing eyes cleanly
      point(s * 4, 19, 17, PAL.coatDeep, 'fur');
      point(s * 4, 19, 18, PAL.coatDeep, 'fur');
      point(s * 5, 19, 17, PAL.coatDark, 'fur');

      // Warm dark round eyes — identical color on s*4 and s*5 so LOD1 downsample(2)
      // produces 100% symmetric eyes on both left and right sides!
      for (let y = 17; y <= 18; y++) {
        for (let z = 17; z <= 19; z++) {
          const isGlint = y === 18 && z === 19;
          const isIris = y === 17 && z === 17;
          const col = isGlint ? PAL.eyeGlint : isIris ? PAL.eyeAmber : PAL.eyeObsidian;
          point(s * 4, y, z, col, 'eye_cornea');
          point(s * 5, y, z, col, 'eye_cornea');
        }
      }
    }
  });

  // 3. TAIL_0 (thick tapering rudder tail base)
  part('tail_0', 'body', [0, 9, -12], [-5, 5, -24], [5, 13, -10], ({ ellipsoid }) => {
    for (let z = -22; z <= -11; z++) {
      const t = (z + 22) / 11;
      const rx = 3.2 + t * 1.4;
      const ry = 2.0 + t * 1.25;
      const cy = 6.8 + t * 2.1;
      ellipsoid(0, cy, z, rx, ry, 0.9, (x, y, zz, _nx, ny) => shadeOtterCoat(x, y, zz, ny), 'fur');
    }
  });

  // 4. TAIL_1 (broad horizontally flattened coastal otter rudder paddle)
  part('tail_1', 'tail_0', [0, 7, -21], [-5, 3, -36], [5, 10, -19], ({ ellipsoid }) => {
    for (let z = -34; z <= -20; z++) {
      const t = (z + 34) / 14;
      const rx = 1.6 + Math.sin(t * Math.PI * 0.78) * 2.2;
      const ry = 1.15 + t * 0.85;
      const cy = 4.6 + t * 2.0;
      ellipsoid(0, cy, z, rx, ry, 0.9, (x, y, zz, _nx, ny) => (
        z <= -29 ? PAL.coatDeep : shadeOtterCoat(x, y, zz, ny)
      ), 'fur');
    }
  });

  // 5-6. Compact forepaws cradling flanks of the pearlescent clam shell (grounded y = 0..1)
  part('leg_fl', 'body', [-6, 10, 8], [-10, 0, 5], [-2, 13, 18], ({ point, rod }) => {
    buildOtterFrontPaw(-1, point, rod);
  });
  part('leg_fr', 'body', [6, 10, 8], [2, 0, 5], [10, 13, 18], ({ point, rod }) => {
    buildOtterFrontPaw(1, point, rod);
  });

  // 7-8. Broad fanned webbed hind flippers strictly grounded at y = 0..1
  part('leg_bl', 'body', [-6, 10, -10], [-14, 0, -14], [-3, 14, -2], ({ point, rod }) => {
    buildOtterHindFlipper(-1, point, rod);
  });
  part('leg_br', 'body', [6, 10, -10], [3, 0, -14], [14, 14, -2], ({ point, rod }) => {
    buildOtterHindFlipper(1, point, rod);
  });

  const handle = kernel.complete();
  const baseAnimate = handle.animate.bind(handle);
  handle.animate = (timeSec, action = 'idle', params) => {
    const t = Number.isFinite(timeSec) ? timeSec : 0;
    const act = String(action || 'idle').toLowerCase();
    const res = baseAnimate(t, action, params);
    const isMove = act === 'walk' || act === 'run' || act === 'swim';
    const freq = act === 'run' ? 7.8 : isMove ? 4.4 : 1.7;
    const body = handle.joints.body;
    const head = handle.joints.head;
    const tail0 = handle.joints.tail_0;
    const tail1 = handle.joints.tail_1;
    if (body) {
      body.rotation.z = isMove ? 0.065 * Math.sin(t * freq) : 0.02 * Math.sin(t * 1.4);
      body.rotation.x = act === 'special' ? -0.10 * Math.abs(Math.sin(t * 2.3)) : 0.015 * Math.sin(t * 1.6);
    }
    if (head) {
      head.rotation.y = (act === 'special' ? 0.24 : 0.14) * Math.sin(t * 1.6 + 0.5);
      head.rotation.x = act === 'special' ? 0.12 * Math.sin(t * 4.0) : 0.05 * Math.sin(t * 2.1);
    }
    if (tail0) {
      tail0.rotation.y = (isMove ? 0.26 : 0.10) * Math.sin(t * freq - 0.8);
    }
    if (tail1) {
      tail1.rotation.y = (isMove ? 0.36 : 0.14) * Math.sin(t * freq - 1.5);
    }
    const frontTap = act === 'special' ? 0.18 * Math.sin(t * 6.5) : 0;
    const legs = [
      ['leg_fl', 0, true],
      ['leg_fr', Math.PI, true],
      ['leg_bl', Math.PI + 0.2, false],
      ['leg_br', 0.2, false],
    ];
    for (const [key, phase, isFront] of legs) {
      const j = handle.joints[key];
      if (!j) continue;
      j.rotation.x = isMove
        ? 0.26 * Math.sin(t * freq + phase)
        : (isFront ? frontTap : 0.03 * Math.sin(t * 1.8 + phase));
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
  min: Object.freeze({ x: -0.081, y: 0.0, z: -0.171 }),
  max: Object.freeze({ x: 0.081, y: 0.132, z: 0.171 }),
});

export function createInstance() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ASSET_ID,
    name: '潮汐海獭',
    nameEn: 'Kelp Sea Otter',
    lore: '游弋于海岸盐沼港湾的栗褐海獭，皮毛顺滑防水，浅色须吻憨态可掬，前爪间紧抱着泛光的珍珠蛤壳。',
    icon: `icon_${ASSET_ID}`,
    tags: Object.freeze(['fauna', 'tiny_critter', 'coastal', 'otter', 'coastal_saltmarsh_harbor', 'ambient_critter']),
    sizeTier: 'tiny_critter',
    bodySizeM: 0.36,
    rigCategory: 'quadruped',
    voxelSize: VOXEL_SIZE,
    habitatMedium: 'amphibious',
    dietType: 'carnivore',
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
  name: '潮汐海獭',
  nameEn: 'Kelp Sea Otter',
  lore: '游弋于海岸盐沼港湾的栗褐海獭，皮毛顺滑防水，浅色须吻憨态可掬，前爪间紧抱着泛光的珍珠蛤壳。',
  category: 'fauna',
  subCategory: 'ambient_coastal_mustelid',
  domain: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  craftTier: MASTER,
  biomeId: BIOME_ID,
  tags: Object.freeze(['fauna', 'tiny_critter', 'coastal', 'otter', 'coastal_saltmarsh_harbor', 'ambient_critter']),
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
