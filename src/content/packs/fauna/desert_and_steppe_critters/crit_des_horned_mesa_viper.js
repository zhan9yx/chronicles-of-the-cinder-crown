/**
 * @file src/content/packs/fauna/desert_and_steppe_critters/crit_des_horned_mesa_viper.js
 * Desert ambient critter: Horned Mesa Viper (`crit_des_horned_mesa_viper`).
 * Biome target: `red_mesa`.
 *
 * Pure-JS zero-three articulated voxel sculpt:
 * - Strict `serpentine` 7-bone axial rig (`root`, `body_0`, `neck`, `head`, `body_1`, `body_2`, `tail_rattle`)
 *   satisfying `VoxelV3RigKernel`'s strict serpentine hierarchy & dual axial-chain rules.
 * - Coiled undulating desert pit-viper posture with flattened cream-ochre ventral belly scutes
 *   strictly grounded at y = 0..1 for LOD0/LOD1 parity, while `neck` & `head` rear into an ambush S-curve.
 * - Broad triangular spade-shaped viper head bearing curved keratin supraorbital desert horns,
 *   amber vertical-slit predator eyes (`eye_cornea`, 2 voxels deep), dark jaw seam, and delicate
 *   peeking crimson forked tongue tip.
 * - Diamondback ochre-terracotta-umber scale bands bordered in pale sandstone cream (`scale`).
 * - Raised tapering `tail_rattle` with ribbed segmented golden-amber keratin rattle beads.
 * - 7 bones (6 solid + `root`), 7 drawCalls (<= 12), zero `matte_voxel` vertices.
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

export const ASSET_ID = 'crit_des_horned_mesa_viper';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_desert_and_steppe_critters';
export const BIOME_ID = 'red_mesa';
export const VOXEL_SIZE = 0.0065;
export const VOXEL_SIZE_M = VOXEL_SIZE;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'attack',
  'special',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const PAL = Object.freeze({
  sandBase: 0xc99c68,
  ochreMid: 0xb87e48,
  mesaRed: 0x9c5534,
  umberBand: 0x4d2a1b,
  umberDeep: 0x2f1810,
  edgeCream: 0xe6cda0,
  bellyCream: 0xebd7b0,
  bellyOchre: 0xd1b07c,
  hornBase: 0x5c422c,
  hornMid: 0x8f6e4b,
  hornTip: 0xd9bf91,
  rattleDark: 0x6e4a23,
  rattleAmber: 0xba8436,
  rattleHoney: 0xe0b25a,
  rattleCrest: 0xf0d28b,
  tongueCrimson: 0xb52d2b,
  nostrilPit: 0x24140e,
  eyeAmber: 0xf2ae24,
  eyeRim: 0xc26e12,
  eyePupil: 0x140d0a,
  eyeGlint: 0xfff7d6,
});

const SHADE_OCHRE = paint('ashlar', PAL.ochreMid, { variance: 0.065 });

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

function samplePolyline(nodes, t) {
  const segCount = nodes.length - 1;
  const scaled = Math.max(0, Math.min(segCount - 1e-6, t * segCount));
  const i = Math.floor(scaled);
  const f = scaled - i;
  const a = nodes[i];
  const b = nodes[i + 1];
  return [
    a[0] + (b[0] - a[0]) * f,
    a[1] + (b[1] - a[1]) * f,
    a[2] + (b[2] - a[2]) * f,
    a[3] + (b[3] - a[3]) * f,
    a[4] + (b[4] - a[4]) * f,
  ];
}

function shadeDiamondScale(sArc, radialY, radialLat, x, y, z) {
  // Clean flattened ventral belly scutes
  if (radialY < -0.45) {
    return (Math.floor(sArc * 0.7) % 2 === 0) ? PAL.bellyCream : PAL.bellyOchre;
  }
  // Bold continuous diamondback dorsal saddle bands framed in clean sandstone cream
  const period = 8.5;
  const bandPos = ((sArc % period) + period) % period;
  const diamondDist = Math.abs(bandPos - period * 0.5) * 0.78 + Math.abs(radialLat) * 2.15;
  if (radialY > -0.05) {
    if (diamondDist < 1.05) return PAL.umberDeep;
    if (diamondDist < 1.95) return PAL.umberBand;
    if (diamondDist < 2.42) return PAL.mesaRed;
    if (diamondDist < 2.95) return PAL.edgeCream;
  }
  // Secondary subtle flank blotch alternating with dorsal diamonds
  const latPos = (((sArc + period * 0.5) % period) + period) % period;
  if (radialY <= 0.15 && radialY > -0.42 && Math.abs(latPos - period * 0.5) < 1.2) {
    return PAL.umberBand;
  }
  // Smooth warm sandstone-ochre background without confetti noise
  return hash3(x >> 1, y, z >> 1) > 0.58 ? PAL.sandBase : PAL.ochreMid;
}

function drawCoilSegment(nodes, sOffset, groundFlat, point) {
  let arc = sOffset;
  let prev = samplePolyline(nodes, 0);
  const totalSamples = Math.max(22, Math.ceil(nodes.length * 14));
  for (let i = 0; i <= totalSamples; i++) {
    const t = i / totalSamples;
    const p = samplePolyline(nodes, t);
    if (i > 0) arc += Math.hypot(p[0] - prev[0], p[1] - prev[1], p[2] - prev[2]);
    // Local tangent for cross-section lateral axis
    const next = samplePolyline(nodes, Math.min(1, t + 0.04));
    const tx = next[0] - prev[0];
    const tz = next[2] - prev[2];
    const tLen = Math.max(0.01, Math.hypot(tx, tz));
    const nxLat = -tz / tLen;
    const nzLat = tx / tLen;
    prev = p;

    const [cx, cy, cz, rx, ry] = p;
    const ir = Math.ceil(Math.max(rx, ry)) + 1;
    for (let dy = -ir; dy <= ir; dy++) {
      for (let du = -ir; du <= ir; du++) {
        for (let dv = -1; dv <= 1; dv++) {
          const wx = cx + nxLat * du + (tx / tLen) * dv * 0.45;
          const wz = cz + nzLat * du + (tz / tLen) * dv * 0.45;
          let wy = cy + dy;
          if (groundFlat && wy < 0) continue;
          const radU = du / Math.max(0.5, rx);
          const radY = dy / Math.max(0.5, ry);
          if (radU * radU + radY * radY > 1.02) continue;
          const col = shadeDiamondScale(arc, radY, radU, Math.round(wx), Math.round(wy), Math.round(wz));
          point(wx, wy, wz, col, 'scale');
          // Guarantee 2-voxel grounded belly scute at y = 0..1 for LOD1 stability
          if (groundFlat && Math.abs(radU) < 0.72 && wy <= 2.2) {
            point(wx, 0, wz, PAL.bellyCream, 'scale');
            point(wx, 1, wz, PAL.bellyOchre, 'scale');
          }
        }
      }
    }
  }
}

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: 0.70,
  nightGlow: 0.25,
  moodTint: 'predator_amber',
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({ min: Object.freeze([-0.02605, 0.0065, 0.03245]), max: Object.freeze([-0.01955, 0.013, 0.04545]) }),
    center: Object.freeze([-0.0228, 0.00975, 0.03895]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: VOXEL_SIZE,
    pupilShape: 'VerticalSlit',
    irisHex: '#f2ae24',
    eyelidHex: '#9c5534',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({ min: Object.freeze([0.02595, 0.0065, 0.03245]), max: Object.freeze([0.03245, 0.013, 0.04545]) }),
    center: Object.freeze([0.0292, 0.00975, 0.03895]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: VOXEL_SIZE,
    pupilShape: 'VerticalSlit',
    irisHex: '#f2ae24',
    eyelidHex: '#9c5534',
    nocturnal: true,
  }),
]);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'lizardfolk_reptile',
  archetype: 'serpentine',
  intelligenceTier: 'Instinct',
  dignityTier: 'TerritorialWild',
});

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: VOXEL_SIZE,
  speciesRigTarget: 'horned_mesa_viper',
  speciesClade: 'lizardfolk_reptile',
  channels: {
    eyelids: { eyeWidthV: 2, eyeHeightV: 3, lashHex: '#2f1810', eyelidHex: '#9c5534' },
    mouth: { bone: 'head', lipHex: '#4d2a1b', backingHex: '#24140e' },
    overlays: { eyeGlow01: 0.22, eyeGlowHex: '#f2ae24' },
  },
});

export const MOTION_PROFILE = Object.freeze({
  archetype: 'serpentine',
  idle: 'coil',
  strideHz: 2.2,
  breathHz: 0.72,
  breath: 0.02,
  sway: 0.07,
  tailLag: 0.7,
  intelligenceTier: 'Instinct',
  emergentActions: Object.freeze(['sun_bask', 'doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});

export const MOTION_FIT = null;

export function buildVisual(ctx = {}) {
  const kernel = rig(ASSET_ID, VOXEL_SIZE, 'serpentine', ctx, {
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    ...(ctx.motionFit ? { motionFit: ctx.motionFit } : {}),
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    lodStep: 2,
  });
  const part = makeSemanticPart(kernel, 'scale');

  // Strict 7-bone serpentine axial hierarchy:
  //   root -> body_0 -> neck -> head
  //                  -> body_1 -> body_2 -> tail_rattle

  // 1. BODY_0 (primary thick front ambush coil grounded strictly at y = 0..1)
  part('body_0', 'root', [-6, 3, 2], [-15, 0, -17], [11, 8, 9], ({ point }) => {
    drawCoilSegment([
      [-5.5, 3.0, 3.5, 3.4, 2.7],
      [-9.5, 2.8, -3.5, 3.7, 2.8],
      [-5.5, 2.7, -11.5, 3.8, 2.8],
      [4.5, 2.7, -12.0, 3.7, 2.8],
    ], 8, true, point);
  });

  // 2. NECK (rearing S-curve rising cleanly out of sand coil toward poised head)
  part('neck', 'body_0', [-5, 4, 3], [-10, 0, -1], [6, 17, 15], ({ point }) => {
    drawCoilSegment([
      [-5.5, 3.0, 3.5, 3.0, 2.5],
      [-3.5, 5.2, 6.2, 2.6, 2.3],
      [-1.0, 9.2, 7.6, 2.3, 2.1],
      [0.0, 12.2, 10.6, 2.3, 2.0],
    ], 0, false, point);
  });

  // 3. HEAD (wide arrowhead pit-viper skull, swept brow horns, amber slit eyes & sleek forked tongue)
  part('head', 'neck', [0, 12, 10], [-9, 7, 7], [9, 20, 24], ({ point, ellipsoid, rod }) => {
    // Broad swollen rear venom-gland cheeks tapering sharply to blunt arrowhead snout
    for (let z = 10; z <= 19; z++) {
      const t = (z - 10) / 9;
      const rx = t < 0.36 ? 5.2 + t * 4.0 : Math.max(1.75, 6.6 - (t - 0.36) * 7.4);
      const ry = t < 0.44 ? 2.25 + t * 0.9 : Math.max(1.35, 2.65 - (t - 0.44) * 2.2);
      const cy = 12.2 + (1.0 - t) * 0.3;
      ellipsoid(0, cy, z, rx, ry, 0.85, (x, y, zz, _nx, ny) => {
        if (ny < -0.42) return PAL.bellyCream;
        if (z <= 14 && Math.abs(x) <= 2 && ny > 0.42) return PAL.umberBand;
        if (z <= 16 && ny > 0.3 && Math.abs(x) === 2) return PAL.edgeCream;
        if (z === 18 && Math.abs(x) === 1 && y >= 12) return PAL.nostrilPit;
        return hash3(x >> 1, y, zz >> 1) > 0.56 ? PAL.mesaRed : PAL.ochreMid;
      }, 'scale');
    }

    for (const s of [-1, 1]) {
      for (let z = 12; z <= 18; z++) {
        const sx = z < 14 ? s * 5 : z < 16 ? s * 4 : z < 18 ? s * 3 : s * 2;
        point(sx, 11, z, PAL.umberDeep, 'scale');
      }
      point(s * 3, 12, 16, PAL.nostrilPit, 'scale');

      // Authentic swept-back curved supraorbital desert viper brow horns (short & fierce, NOT tall ears)
      rod([
        [s * 3.2, 14.3, 14.8, 1.05],
        [s * 4.2, 15.8, 13.4, 0.85],
        [s * 4.9, 17.0, 11.6, 0.65],
      ], (_x, y) => (y >= 16.4 ? PAL.hornTip : y >= 15.1 ? PAL.hornMid : PAL.hornBase), 'scale');

      // Fierce amber vertical-slit eyes tucked right under brow ridge (2 voxels deep for LOD1)
      for (let y = 12; y <= 13; y++) {
        for (let z = 14; z <= 16; z++) {
          const isGlint = y === 13 && z === 16;
          const isPupil = z === 15 && y >= 12 && y <= 13;
          const col = isGlint ? PAL.eyeGlint : isPupil ? PAL.eyePupil : y === 12 ? PAL.eyeRim : PAL.eyeAmber;
          point(s * 3, y, z, col, 'eye_cornea');
          if (z === 15 || y === 13) {
            point(s * 4, y, z, isGlint ? PAL.eyeGlint : isPupil ? PAL.eyePupil : PAL.eyeAmber, 'eye_cornea');
          }
        }
      }
    }

    // Delicate sleek crimson forked tongue curving subtly ahead
    point(0, 11, 19, PAL.tongueCrimson, 'scale');
    point(0, 11, 20, PAL.tongueCrimson, 'scale');
    point(0, 10.6, 21, PAL.tongueCrimson, 'scale');
    point(-1, 10.4, 22, PAL.tongueCrimson, 'scale');
    point(1, 10.4, 22, PAL.tongueCrimson, 'scale');
  });

  // 4. BODY_1 (sweeping broad outer desert sand coil, grounded at y = 0..1)
  part('body_1', 'body_0', [5, 3, -12], [0, 0, -17], [19, 7, 11], ({ point }) => {
    drawCoilSegment([
      [4.5, 2.7, -12.0, 3.6, 2.7],
      [12.5, 2.5, -7.5, 3.4, 2.6],
      [14.0, 2.4, 1.5, 3.1, 2.4],
      [9.5, 2.3, 7.2, 2.8, 2.2],
    ], 30, true, point);
  });

  // 5. BODY_2 (tapering inner return coil curving gently back toward rattle mound)
  part('body_2', 'body_1', [9, 2, 7], [-2, 0, -6], [14, 6, 12], ({ point }) => {
    drawCoilSegment([
      [9.5, 2.3, 7.2, 2.7, 2.2],
      [6.5, 2.1, 0.5, 2.4, 2.0],
      [2.5, 2.1, -2.5, 2.1, 1.8],
      [-0.5, 2.8, -1.5, 1.85, 1.65],
    ], 58, true, point);
  });

  // 6. TAIL_RATTLE (gracefully arched curved amber-honey keratin rattle)
  part('tail_rattle', 'body_2', [0, 3, -1], [-6, 1, -10], [5, 15, 4], ({ ellipsoid, rod }) => {
    rod([
      [-0.5, 2.8, -1.5, 1.8],
      [-1.0, 5.0, -2.8, 1.45],
      [-1.2, 6.2, -3.6, 1.35],
    ], (x, y) => (y >= 4.5 ? PAL.umberBand : PAL.mesaRed), 'scale');

    // Six bulbous interlocking ribbed amber rattle segments curving gracefully backward & upward
    const beads = [
      [-1.2, 6.9, -4.1, 1.85, 1.15, 1.55],
      [-1.2, 8.2, -4.7, 1.78, 1.1, 1.48],
      [-1.1, 9.5, -5.2, 1.65, 1.05, 1.38],
      [-1.0, 10.8, -5.5, 1.50, 1.0, 1.26],
      [-1.0, 12.0, -5.6, 1.32, 0.94, 1.12],
      [-1.0, 13.1, -5.5, 1.06, 0.9, 0.96],
    ];
    for (let i = 0; i < beads.length; i++) {
      const [bx, by, bz, rx, ry, rz] = beads[i];
      const darkRim = i % 2 === 1;
      ellipsoid(bx, by, bz, rx, ry, rz, (_x, _y, _z, _nx, ny) => {
        if (ny < -0.45) return PAL.rattleDark;
        if (ny > 0.3) return darkRim ? PAL.rattleHoney : PAL.rattleCrest;
        return darkRim ? PAL.rattleDark : PAL.rattleAmber;
      }, 'scale');
    }
  });

  const handle = kernel.complete();
  const baseAnimate = handle.animate.bind(handle);
  handle.animate = (timeSec, action = 'idle', params) => {
    const t = Number.isFinite(timeSec) ? timeSec : 0;
    const act = String(action || 'idle').toLowerCase();
    const res = baseAnimate(t, action, params);
    const isMove = act === 'walk' || act === 'run' || act === 'prowl';
    const isAttack = act === 'attack' || act === 'special';
    const freq = act === 'run' ? 6.8 : isMove ? 4.2 : 1.6;
    const wave = isMove ? 0.16 : isAttack ? 0.11 : 0.055;

    const b0 = handle.joints.body_0;
    const b1 = handle.joints.body_1;
    const b2 = handle.joints.body_2;
    const neck = handle.joints.neck;
    const head = handle.joints.head;
    const rattle = handle.joints.tail_rattle;

    if (b0) {
      b0.rotation.y = wave * 0.6 * Math.sin(t * freq);
    }
    if (b1) {
      b1.rotation.y = wave * Math.sin(t * freq - 0.9);
    }
    if (b2) {
      b2.rotation.y = wave * 1.25 * Math.sin(t * freq - 1.8);
    }
    if (neck) {
      neck.rotation.x = isAttack ? -0.22 + 0.28 * Math.sin(t * 6.5) : 0.06 * Math.sin(t * 1.7);
      neck.rotation.y = (isAttack ? 0.18 : 0.09) * Math.sin(t * (isMove ? freq : 1.4) + 0.5);
    }
    if (head) {
      head.rotation.x = isAttack ? 0.24 - 0.20 * Math.sin(t * 6.5) : -0.05 * Math.sin(t * 1.7);
      head.rotation.y = (isAttack ? -0.16 : 0.10) * Math.cos(t * 1.5);
    }
    if (rattle) {
      // Iconic rapid dry desert viper warning rattle buzz
      const buzzFreq = isAttack ? 28.0 : isMove ? 14.0 : 5.5;
      const buzzAmp = isAttack ? 0.24 : isMove ? 0.10 : 0.06;
      rattle.rotation.z = buzzAmp * Math.sin(t * buzzFreq);
      rattle.rotation.x = buzzAmp * 0.5 * Math.cos(t * buzzFreq);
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
  min: Object.freeze({ x: -0.0975, y: 0.0, z: -0.1235 }),
  max: Object.freeze({ x: 0.0975, y: 0.117, z: 0.1235 }),
});

export function createInstance() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ASSET_ID,
    name: '岩台角蝰',
    nameEn: 'Horned Mesa Viper',
    lore: '盘踞在赤岩台地沙砾间的角蝰，眉骨高耸着一对角质弯角，赭褐色菱纹鳞背隐入岩影，遇警时尾部琥珀响环急促震响。',
    icon: `icon_${ASSET_ID}`,
    tags: Object.freeze(['fauna', 'tiny_critter', 'desert', 'viper', 'snake', 'red_mesa', 'ambient_critter']),
    sizeTier: 'tiny_critter',
    bodySizeM: 0.30,
    rigCategory: 'serpentine',
    voxelSize: VOXEL_SIZE,
    habitatMedium: 'terrestrial',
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
  name: '岩台角蝰',
  nameEn: 'Horned Mesa Viper',
  lore: '盘踞在赤岩台地沙砾间的角蝰，眉骨高耸着一对角质弯角，赭褐色菱纹鳞背隐入岩影，遇警时尾部琥珀响环急促震响。',
  category: 'fauna',
  subCategory: 'ambient_desert_reptile',
  domain: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  craftTier: MASTER,
  biomeId: BIOME_ID,
  tags: Object.freeze(['fauna', 'tiny_critter', 'desert', 'viper', 'snake', 'red_mesa', 'ambient_critter']),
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
