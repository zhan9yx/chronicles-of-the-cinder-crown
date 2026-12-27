/**
 * @file src/content/packs/pets/companion_familiars_and_pets/pet_emerald_moss_shell_turtle.js
 * Collectible companion familiar: Emerald Moss-Shell Turtle (`pet_emerald_moss_shell_turtle`).
 *
 * Pure-JS zero-three articulated voxel sculpt:
 * - Charming Emerald Bough woodland moss-terrapin centered symmetrically on `cx = 0.5`
 *   with even bone grid bounds for crisp LOD1 symmetry.
 * - Domed ancient mossy stone-patterned carapace (`stone`) with raised hexagonal scute plates,
 *   warm sandy-buff scalloped plastron underbelly (`scale`), and lush emerald moss cushion
 *   crowned by a curling sprouting emerald fern bud and rosy woodland blossom (`foliage`).
 * - Friendly plump sage-olive turtle head (`head`) with gentle smile seam and glossy warm
 *   amber-dark eyes (`eye_cornea`, bin-aligned for crisp LOD1 symmetry).
 * - Four stubby stout clawed terrapin feet (`leg_fl`, `leg_fr`, `leg_bl`, `leg_br`) grounded
 *   strictly at y = 0..1 plus a cute stubby tapering tail (`tail`).
 * - 8 bones (7 solid + `root`), 10 drawCalls (<= 12), zero `matte_voxel` vertices.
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

export const ASSET_ID = 'pet_emerald_moss_shell_turtle';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_companion_familiars_and_pets';
export const BIOME_ID = 'mistfen_willow_mire';
export const VOXEL_SIZE = 0.0065;
export const VOXEL_SIZE_M = VOXEL_SIZE;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'swim',
  'attack',
  'special',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const PAL = Object.freeze({
  stoneDark: 0x3b443e,
  stoneMid: 0x576159,
  stoneLight: 0x738075,
  stoneHighlight: 0x8f9d8f,
  creviceDark: 0x263029,
  plastronDeep: 0x8c805e,
  plastronMid: 0xb8aa80,
  plastronCream: 0xd6caa3,
  mossDeep: 0x1e542a,
  mossDark: 0x2c7538,
  mossMid: 0x439e48,
  mossBright: 0x6ac75d,
  fernTip: 0x9ce079,
  petalDeep: 0xc2426d,
  petalMid: 0xe66a90,
  petalSoft: 0xf7a1bc,
  stamenGold: 0xf7cb45,
  skinDeep: 0x3a5233,
  skinMid: 0x567547,
  skinLight: 0x74945e,
  skinBelly: 0xb0bf8e,
  clawDark: 0x2b2924,
  mouthLine: 0x24331f,
  eyeObsidian: 0x14100d,
  eyeAmber: 0xd69629,
  eyeGlint: 0xfff9e6,
});

const SHADE_STONE = paint('ashlar', PAL.stoneMid, { variance: 0.065 });
const SHADE_PLASTRON = paint('plaster', PAL.plastronMid, { variance: 0.05 });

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
  nocturnalDilate: 0.35,
  nightGlow: 0.12,
  moodTint: 'woodland_amber',
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({ min: Object.freeze([-0.026, 0.013, 0.039]), max: Object.freeze([-0.013, 0.026, 0.052]) }),
    center: Object.freeze([-0.0195, 0.0195, 0.0455]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VOXEL_SIZE,
    pupilShape: 'Round',
    irisHex: '#d69629',
    eyelidHex: '#567547',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({ min: Object.freeze([0.0195, 0.013, 0.039]), max: Object.freeze([0.0325, 0.026, 0.052]) }),
    center: Object.freeze([0.026, 0.0195, 0.0455]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VOXEL_SIZE,
    pupilShape: 'Round',
    irisHex: '#d69629',
    eyelidHex: '#567547',
    nocturnal: false,
  }),
]);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'reptile_turtle',
  archetype: 'digitigrade_predator',
  intelligenceTier: 'Instinct',
  dignityTier: 'SolemnGuardian',
});

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: VOXEL_SIZE,
  speciesRigTarget: 'emerald_moss_shell_turtle',
  speciesClade: 'reptile_turtle',
  channels: {
    eyelids: { eyeWidthV: 2, eyeHeightV: 2, lashHex: '#24331f', eyelidHex: '#567547' },
    mouth: { bone: 'head', lipHex: '#3a5233', backingHex: '#24331f' },
    overlays: { eyeGlow01: 0.08, eyeGlowHex: '#d69629' },
  },
});

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'perch',
  strideHz: 1.75,
  breathHz: 0.65,
  breath: 0.015,
  sway: 0.03,
  tailLag: 0.45,
  crestLag: 0.1,
  intelligenceTier: 'Instinct',
  emergentActions: Object.freeze(['sun_bask', 'tuck_shell', 'doze', 'sleep']),
  anatomicalPreset: 'canid',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});

export const MOTION_FIT = null;

function scuteGrooveValue(x, z) {
  // Hexagonal-ish ancient stone carapace scute plates (central spine + lateral costal rings)
  const fx = x - 0.5;
  const fz = z;
  const row = Math.round(fz / 6.8);
  const shift = (Math.abs(row) % 2) * 3.8;
  const u = (fx + shift) / 7.6;
  const v = fz / 6.8;
  const du = Math.abs(u - Math.round(u));
  const dv = Math.abs(v - Math.round(v));
  return Math.max(du * 1.15, dv * 1.05);
}

function buildTurtleLeg(sideSign, isFront, point, ellipsoid, rod) {
  const cx = 0.5 + sideSign * (isFront ? 9.6 : 9.2);
  const zTop = isFront ? 7.6 : -8.2;
  const zFoot = isFront ? 10.6 : -10.8;
  ellipsoid(cx, 5.2, zTop, 3.0, 2.8, 3.0, (x, y, z, _nx, ny) => {
    const mx = x < 1 ? 1 - x : x;
    if (ny < -0.35) return PAL.skinBelly;
    return hash3(mx, y, z) > 0.55 ? PAL.skinLight : PAL.skinMid;
  }, 'skin_living');
  rod([
    [cx, 5.0, zTop, 2.7],
    [cx + sideSign * 1.0, 3.2, zFoot - (isFront ? 1.0 : -1.0), 2.45],
    [cx + sideSign * 1.2, 1.5, zFoot, 2.3],
  ], (x, y, z) => (y <= 2 ? PAL.skinDeep : hash3(x, y, z) > 0.5 ? PAL.skinLight : PAL.skinMid), 'skin_living');

  // Broad stubby 2-vox-thick terrapin foot with cute dark claw tips strictly grounded at y = 0..1
  const fx0 = sideSign < 0 ? -13 : 10;
  const fz0 = isFront ? 9 : -13;
  for (let dx = 0; dx <= 4; dx++) {
    for (let dz = 0; dz <= 4; dz++) {
      if ((dx === 0 || dx === 4) && (dz === 0 || dz === 4)) continue;
      const isClaw = isFront ? dz === 4 && (dx === 1 || dx === 3) : dz === 0 && (dx === 1 || dx === 3);
      point(fx0 + dx, 0, fz0 + dz, isClaw ? PAL.clawDark : PAL.skinDeep, 'skin_living');
      point(fx0 + dx, 1, fz0 + dz, isClaw ? PAL.clawDark : PAL.skinMid, 'skin_living');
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
  const part = makeSemanticPart(kernel, 'stone');

  // 1. BODY (domed mossy stone-patterned shell + warm plastron + sprouting fern bud + rosy blossom!)
  part('body', 'root', [0.5, 9, 0], [-14, 2, -18], [15, 34, 16], ({ ellipsoid, point, rod }) => {
    // Warm sandy-buff plastron underbelly
    ellipsoid(0.5, 5.2, 0, 10.6, 2.7, 13.4, (x, y, z, _nx, ny) => (
      ny < -0.25 ? PAL.plastronCream : ny > 0.4 ? PAL.plastronDeep : SHADE_PLASTRON(x, y, z)
    ), 'scale');

    // Broad domed ancient mossy stone carapace with beveled hexagonal scute grooves
    for (let z = -15; z <= 14; z++) {
      for (let x = -13; x <= 14; x++) {
        const nx = (x - 0.5) / 13.2;
        const nz = z / 14.8;
        const r2 = nx * nx + nz * nz;
        if (r2 > 1.05) continue;
        // Scalloped marginal rim overhanging the plastron
        const rimWave = Math.sin(Math.atan2(nz, nx) * 10.0) * 0.04;
        if (r2 > 1.0 + rimWave) continue;
        const domeH = Math.sqrt(Math.max(0, 1.0 - Math.min(1, r2 * 0.96))) * 12.2;
        const groove = scuteGrooveValue(x, z);
        const topY = Math.round(6.2 + domeH - (groove > 0.44 && r2 < 0.8 ? 0.6 : 0));
        const baseShellY = r2 > 0.72 ? 5 : 6;
        for (let y = baseShellY; y <= topY; y++) {
          const isRim = r2 > 0.82;
          if (isRim) {
            const isLowerScallop = y <= 7;
            const col = isLowerScallop ? PAL.plastronDeep : (y === 8 ? PAL.stoneMid : PAL.stoneDark);
            point(x, y, z, col, 'scale');
          } else if (y === topY && groove > 0.42) {
            point(x, y, z, PAL.mossDeep, 'foliage');
          } else if (y === topY) {
            const n = hash3(x, y, z);
            const col = groove < 0.16 ? PAL.stoneHighlight : n > 0.5 ? PAL.stoneLight : SHADE_STONE(x, y, z);
            point(x, y, z, col, 'stone');
          } else {
            point(x, y, z, y <= 8 ? PAL.creviceDark : PAL.stoneDark, 'stone');
          }
        }
      }
    }

    // Plush emerald moss blanket draped organically over crown saddle (2 vox thick for LOD1!)
    for (let z = -10; z <= 9; z++) {
      for (let x = -9; x <= 10; x++) {
        const dx = (x - 0.5) / 8.8;
        const dz = (z + 0.5) / 9.2;
        const edge = dx * dx + dz * dz + Math.sin(x * 0.6 + z * 0.4) * 0.18;
        if (edge > 0.92) continue;
        const r2 = Math.pow((x - 0.5) / 13.2, 2) + Math.pow(z / 14.8, 2);
        const domeY = Math.round(6.2 + Math.sqrt(Math.max(0, 1.0 - Math.min(1, r2 * 0.96))) * 12.2);
        const n = hash3(x, domeY, z);
        const mossCol = n > 0.72 ? PAL.mossBright : n > 0.35 ? PAL.mossMid : PAL.mossDark;
        point(x, domeY, z, mossCol, 'foliage');
        point(x, domeY + 1, z, edge < 0.5 ? PAL.mossMid : PAL.mossDark, 'foliage');
      }
    }

    // Sprouting emerald fern bud / fiddlehead rising crisply from the mossy crown (2 vox thick!)
    rod([
      [-1.5, 19.0, -1.0, 1.35],
      [-2.0, 23.0, -1.5, 1.25],
      [-3.5, 26.8, -0.5, 1.15],
      [-2.0, 29.0, 1.5, 1.05],
      [0.0, 27.6, 2.2, 1.0],
    ], (_x, y, z) => (y >= 27 ? PAL.fernTip : y >= 23 || z >= 1 ? PAL.mossBright : PAL.mossMid), 'foliage');
    // Paired side fern leaflets sprouting at stem base
    for (const s of [-1, 1]) {
      rod([
        [-1.5, 21.5, -1.0, 1.0],
        [-1.5 + s * 3.6, 23.2, -1.0 + s * 0.8, 0.9],
      ], (_x, y) => (y >= 23 ? PAL.fernTip : PAL.mossMid), 'foliage');
    }

    // Rosy woodland blossom blooming cleanly beside the fern bud (2 vox thick petals + golden center!)
    const fcx = 4.2;
    const fcy = 20.8;
    const fcz = 3.2;
    // Short emerald stem rooting blossom firmly onto shell moss
    rod([
      [3.8, 17.5, 2.8, 1.35],
      [fcx, fcy, fcz, 1.15],
    ], () => PAL.mossDark, 'foliage');
    // Golden stamen core dome (raised slightly so LOD1 highlights the sunny center cleanly)
    ellipsoid(fcx, fcy + 1.8, fcz, 1.75, 1.55, 1.75, () => PAL.stamenGold, 'foliage');
    // 5 plump rounded rosy woodland petals radiating around the stamen
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2 + 0.35;
      const px = fcx + Math.cos(a) * 2.65;
      const pz = fcz + Math.sin(a) * 2.65;
      ellipsoid(px, fcy + 0.9, pz, 1.75, 1.2, 1.75, (_x, y, _z, nx, _ny, nz) => (
        Math.hypot(nx, nz) > 0.65 ? PAL.petalSoft : y <= fcy ? PAL.petalDeep : PAL.petalMid
      ), 'foliage');
    }
  });

  // 2. HEAD (friendly plump sage-olive terrapin head, soft smile seam, symmetric LOD1 amber eyes!)
  part('head', 'body', [0.5, 7, 11], [-8, 2, 8], [9, 18, 26], ({ point, ellipsoid }) => {
    // Sturdy wrinkled sage neck extending from shell front opening
    ellipsoid(0.5, 7.6, 13.6, 3.6, 2.9, 3.6, (_x, _y, _z, _nx, ny) => (
      ny < -0.35 ? PAL.skinBelly : PAL.skinMid
    ), 'skin_living');

    // Rounded endearing turtle head dome
    ellipsoid(0.5, 9.8, 18.2, 4.9, 4.1, 4.9, (x, y, z, _nx, ny) => {
      const mx = x < 1 ? 1 - x : x;
      if (ny < -0.36) return PAL.skinBelly;
      if (y === 8 && z >= 19 && (Math.abs(x - 0.5) >= 2.2 || z >= 22)) return PAL.mouthLine;
      if (y === 10 && z === 22 && (x === 0 || x === 1)) return PAL.mouthLine;
      return hash3(mx, y, z) > 0.52 ? PAL.skinLight : PAL.skinMid;
    }, 'skin_living');

    // Friendly glossy warm amber-dark eyes aligned strictly to even 2x2x2 bins around cx = 0.5!
    // lo = [-8, 2, 8] (all even)
    //   L: x = {-4, -3} (bin 2), R: x = {4, 5} (bin 6), wy = {10, 11} (bin 4), wz = {20, 21} (bin 6)
    for (const s of [-1, 1]) {
      const bx0 = s < 0 ? -4 : 4;
      const bx1 = s < 0 ? -3 : 5;
      for (const ex of [bx0, bx1]) {
        point(ex, 10, 19, PAL.skinDeep, 'skin_living');
        point(ex, 11, 19, PAL.skinDeep, 'skin_living');
        point(ex, 10, 20, PAL.eyeAmber, 'eye_cornea');
        point(ex, 11, 20, PAL.eyeObsidian, 'eye_cornea');
        point(ex, 10, 21, PAL.eyeAmber, 'eye_cornea');
        point(ex, 11, 21, PAL.eyeObsidian, 'eye_cornea');
      }
      // Subtle catchlight at upper outer corner (dy = 1 so LOD1 remains 100% mirror-symmetric!)
      point(s < 0 ? -4 : 5, 11, 21, PAL.eyeGlint, 'eye_cornea');
    }
  });

  // 3. TAIL (cute stubby tapering terrapin tail)
  part('tail', 'body', [0.5, 6, -13], [-4, 2, -22], [5, 10, -10], ({ rod }) => {
    rod([
      [0.5, 6.2, -13.0, 2.2],
      [0.5, 5.4, -16.8, 1.5],
      [0.5, 4.8, -19.2, 1.05],
    ], (_x, y) => (y <= 5 ? PAL.skinDeep : PAL.skinMid), 'skin_living');
  });

  // 4-7. Four stubby stout clawed terrapin feet strictly grounded at y = 0..1
  part('leg_fl', 'body', [-9, 5, 7.6], [-16, 0, 4], [-6, 10, 16], ({ point, ellipsoid, rod }) => {
    buildTurtleLeg(-1, true, point, ellipsoid, rod);
  });
  part('leg_fr', 'body', [10, 5, 7.6], [6, 0, 4], [16, 10, 16], ({ point, ellipsoid, rod }) => {
    buildTurtleLeg(1, true, point, ellipsoid, rod);
  });
  part('leg_bl', 'body', [-9, 5, -8.2], [-16, 0, -16], [-6, 10, -4], ({ point, ellipsoid, rod }) => {
    buildTurtleLeg(-1, false, point, ellipsoid, rod);
  });
  part('leg_br', 'body', [10, 5, -8.2], [6, 0, -16], [16, 10, -4], ({ point, ellipsoid, rod }) => {
    buildTurtleLeg(1, false, point, ellipsoid, rod);
  });

  const handle = kernel.complete();
  const baseAnimate = handle.animate.bind(handle);
  handle.animate = (timeSec, action = 'idle', params) => {
    const t = Number.isFinite(timeSec) ? timeSec : 0;
    const act = String(action || 'idle').toLowerCase();
    const res = baseAnimate(t, action, params);
    const isMove = act === 'walk' || act === 'run' || act === 'swim';
    const isSpecial = act === 'special' || act === 'attack';
    const freq = act === 'run' ? 6.0 : isMove ? 3.5 : 1.4;

    const body = handle.joints.body;
    if (body) {
      body.rotation.z = isMove ? 0.055 * Math.sin(t * freq) : 0.015 * Math.sin(t * 1.1);
      body.rotation.x = isSpecial ? -0.06 * Math.abs(Math.sin(t * 2.5)) : 0.012 * Math.sin(t * 1.2);
    }
    const head = handle.joints.head;
    if (head) {
      head.rotation.y = (isSpecial ? 0.28 : 0.14) * Math.sin(t * 1.5 + 0.3);
      head.rotation.x = act === 'sleep' ? 0.14 : isSpecial ? -0.14 : 0.05 * Math.sin(t * 1.8);
    }
    const tail = handle.joints.tail;
    if (tail) {
      tail.rotation.y = (isMove ? 0.28 : isSpecial ? 0.35 : 0.12) * Math.sin(t * (isMove ? freq : 2.2));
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
        ? (act === 'run' ? 0.28 : 0.2) * Math.sin(t * freq + phase)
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
  min: Object.freeze({ x: -0.091, y: 0.0, z: -0.1429 }),
  max: Object.freeze({ x: 0.091, y: 0.2015, z: 0.143 }),
});

export function createInstance() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ASSET_ID,
    name: '翠苔花龟',
    nameEn: 'Emerald Moss-Shell Turtle',
    lore: '翠枝圣林守护者相伴的苔石林龟，圆穹石纹龟甲上覆着青苔，嫩蕨幼芽与粉红林花迎风舒展。',
    icon: `icon_${ASSET_ID}`,
    tags: Object.freeze(['pet', 'companion', 'familiar', 'turtle', 'moss', 'emerald_bough']),
    sizeTier: 'tiny_critter',
    bodySizeM: 0.28,
    rigCategory: 'quadruped',
    voxelSize: VOXEL_SIZE,
    habitatMedium: 'amphibious',
    dietType: 'herbivore',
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
  name: '翠苔花龟',
  nameEn: 'Emerald Moss-Shell Turtle',
  lore: '翠枝圣林守护者相伴的苔石林龟，圆穹石纹龟甲上覆着青苔，嫩蕨幼芽与粉红林花迎风舒展。',
  category: 'pet',
  subCategory: 'companion_familiar_reptile',
  domain: 'pets',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  craftTier: MASTER,
  biomeId: BIOME_ID,
  tags: Object.freeze(['pet', 'companion', 'familiar', 'turtle', 'moss', 'emerald_bough']),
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
