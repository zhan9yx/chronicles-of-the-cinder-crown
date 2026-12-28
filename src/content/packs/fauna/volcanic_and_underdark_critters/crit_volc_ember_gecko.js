/**
 * @file src/content/packs/fauna/volcanic_and_underdark_critters/crit_volc_ember_gecko.js
 * Volcanic ambient critter: Ember Gecko (`crit_volc_ember_gecko`).
 * Biome target: `cinder_charred_thicket`.
 *
 * Pure-JS zero-three articulated voxel sculpt:
 * - Smoky dark-basalt scaled rock gecko body (`scale`) dotted with warm ember-amber dorsal
 *   spots (`emissive_rune`) and pale ash-slate belly scales.
 * - Triangular gecko head with expressive golden vertical-slit eyes (`eye_cornea`, 2 vox deep).
 * - Two-segment banded fat-tail (`tail_0`, `tail_1`) and 4 splayed legs (`leg_fl`, `leg_fr`,
 *   `leg_bl`, `leg_br`) terminating in broad fanned sticky toe-pads strictly grounded at y = 0..1.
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

export const ASSET_ID = 'crit_volc_ember_gecko';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_volcanic_and_underdark_critters';
export const BIOME_ID = 'cinder_charred_thicket';
export const VOXEL_SIZE = 0.0055;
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
  basaltDeep: 0x1d1b22,
  basaltDark: 0x2b2831,
  basaltMid: 0x3b3640,
  basaltRidge: 0x4e4650,
  bellySlate: 0x736966,
  bellyAsh: 0x91847f,
  haloScorch: 0x6b2f1c,
  haloRusset: 0x9e4320,
  spotEmber: 0xe66a1c,
  spotAmber: 0xffa62e,
  spotGold: 0xffdb66,
  tailBandDark: 0x242028,
  tailBandEmber: 0xd96320,
  tailBandGold: 0xf2a43b,
  toePad: 0x85766e,
  toeClaw: 0x2a2224,
  eyeGold: 0xf5be2e,
  eyeAmber: 0xd9921a,
  eyePupil: 0x141010,
  eyeGlint: 0xfff8dc,
  nostril: 0x1b161b,
});

const SHADE_BASALT = paint('ashlar', PAL.basaltMid, { variance: 0.07 });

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
          const steps = Math.max(4, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 2.4));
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
  pupilShape: 'VerticalSlit',
  nocturnalDilate: 0.72,
  nightGlow: 0.50,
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
    bounds: Object.freeze({ min: Object.freeze([-0.033, 0.044, 0.072]), max: Object.freeze([-0.022, 0.066, 0.099]) }),
    center: Object.freeze([-0.0275, 0.055, 0.0855]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: VOXEL_SIZE,
    pupilShape: 'VerticalSlit',
    irisHex: '#f5be2e',
    eyelidHex: '#2b2831',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({ min: Object.freeze([0.022, 0.044, 0.072]), max: Object.freeze([0.033, 0.066, 0.099]) }),
    center: Object.freeze([0.0275, 0.055, 0.0855]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: VOXEL_SIZE,
    pupilShape: 'VerticalSlit',
    irisHex: '#f5be2e',
    eyelidHex: '#2b2831',
    nocturnal: true,
  }),
]);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'lizardfolk_reptile',
  archetype: 'digitigrade_predator',
  intelligenceTier: 'Instinct',
  dignityTier: 'SkittishPrey',
});

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: VOXEL_SIZE,
  speciesRigTarget: 'ember_gecko',
  speciesClade: 'lizardfolk_reptile',
  channels: {
    eyelids: { eyeWidthV: 3, eyeHeightV: 3, lashHex: '#1d1b22', eyelidHex: '#3b3640' },
    mouth: { bone: 'head', lipHex: '#3b3640', backingHex: '#1d1b22' },
    overlays: { eyeGlow01: 0.5, eyeGlowHex: '#ffa62e' },
  },
});

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'perch',
  strideHz: 2.9,
  breathHz: 0.9,
  breath: 0.015,
  sway: 0.045,
  tailLag: 0.58,
  crestLag: 0.2,
  intelligenceTier: 'Instinct',
  emergentActions: Object.freeze(['sun_bask', 'doze', 'sleep', 'flee_panic']),
  anatomicalPreset: 'canid',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});

export const MOTION_FIT = null;

const DORSAL_SPOTS = Object.freeze([
  [0, 6.0, 1.5],
  [-2.6, 2.2, 1.6],
  [2.6, 2.2, 1.6],
  [0, -1.8, 1.7],
  [-2.8, -5.6, 1.5],
  [2.8, -5.6, 1.5],
  [0, -8.5, 1.4],
]);

function buildGeckoLeg(sideX, zBase, isFront, point, rod) {
  const s = sideX < 0 ? -1 : 1;
  const kneeX = s * 8.6;
  const kneeZ = isFront ? zBase + 1.8 : zBase - 2.2;
  const footX = s * 11.4;
  const footZ = isFront ? zBase + 4.4 : zBase - 0.6;

  // Splayed upper limb + bent lower limb descending to sticky gecko toe-pad
  rod([
    [s * 4.2, 5.4, zBase, 1.85],
    [kneeX, 4.6, kneeZ, 1.55],
    [footX, 1.5, footZ, 1.25],
  ], (x, y, z) => {
    const n = hash3(x, y, z);
    if (y <= 2) return PAL.toePad;
    return n > 0.68 ? PAL.haloScorch : SHADE_BASALT(x, y, z);
  }, 'scale');

  // Broad fanned sticky gecko toes (4 splayed spatula pads, 2 voxels thick at y = 0..1)
  const fx = Math.round(footX);
  const fz = Math.round(footZ);
  for (let dx = -1; dx <= 1; dx++) {
    for (let dz = -1; dz <= 1; dz++) {
      point(fx + dx, 0, fz + dz, PAL.toePad, 'scale');
      point(fx + dx, 1, fz + dz, PAL.basaltDark, 'scale');
    }
  }
  const dirZ = isFront ? 1 : 0.6;
  const toes = [
    [s * 3.4, dirZ * 3.2],
    [s * 2.4, dirZ * 4.4],
    [s * 0.4, dirZ * 4.8],
    [-s * 1.8, dirZ * 3.8],
  ];
  for (const [tx, tz] of toes) {
    const steps = 6;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const px = Math.round(fx + tx * t);
      const pz = Math.round(fz + tz * t);
      point(px, 0, pz, t > 0.72 ? PAL.toePad : PAL.basaltDark, 'scale');
      point(px, 1, pz, t > 0.85 ? PAL.toePad : PAL.basaltMid, 'scale');
      if (t > 0.68) {
        // Flared round gecko spatula pad
        point(px + s, 0, pz, PAL.toePad, 'scale');
        point(px, 0, pz + (tz >= 0 ? 1 : -1), PAL.toeClaw, 'scale');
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
  const part = makeSemanticPart(kernel, 'scale');

  // 1. BODY (smoky dark-basalt scaled trunk with pale slate belly & warm glowing ember spots)
  part('body', 'root', [0, 6, 0], [-7, 2, -12], [7, 12, 12], ({ ellipsoid }) => {
    for (let z = -11; z <= 11; z++) {
      const t = (z + 11) / 22;
      const width = 3.8 + Math.sin(t * Math.PI) * 2.6;
      const height = 2.6 + Math.sin(t * Math.PI) * 1.5;
      const archY = 6.0 + Math.sin(t * Math.PI) * 0.8;
      ellipsoid(0, archY, z, width, height, 0.9, (x, y, zz, _nx, ny) => {
        if (ny < -0.45) {
          return hash3(x, y, zz) > 0.55 ? PAL.bellyAsh : PAL.bellySlate;
        }
        if (ny > 0.25) {
          for (const [sx, sz, sr] of DORSAL_SPOTS) {
            const d = Math.hypot((x - sx) * 0.95, zz - sz);
            if (d < sr * 0.72) {
              const col = d < sr * 0.35 ? PAL.spotGold : d < sr * 0.56 ? PAL.spotAmber : PAL.spotEmber;
              return { color: col, mat: 'emissive_rune' };
            }
            if (d < sr + 0.9) {
              return d < sr + 0.2 ? PAL.haloRusset : PAL.haloScorch;
            }
          }
        }
        // Subtle transverse osteoderm scale bead rows
        const scaleBead = (Math.floor(zz * 0.7) + Math.abs(x)) % 2 === 0 && ny > 0.1;
        return scaleBead ? PAL.basaltRidge : SHADE_BASALT(x, y, zz);
      }, 'scale');
    }
  });

  // 2. HEAD (triangular basalt gecko skull, raised brow ridges & expressive golden eyes)
  part('head', 'body', [0, 7, 10], [-8, 3, 7], [8, 16, 25], ({ point, ellipsoid }) => {
    for (let z = 8; z <= 23; z++) {
      const t = (z - 8) / 15;
      const rx = t < 0.38 ? 3.8 + t * 4.8 : Math.max(1.8, 5.6 - (t - 0.38) * 6.4);
      const ry = t < 0.45 ? 3.0 + t * 1.4 : Math.max(1.5, 3.6 - (t - 0.45) * 3.8);
      const cy = 7.4 + (t < 0.5 ? t * 2.0 : 1.0 - (t - 0.5) * 1.6);
      ellipsoid(0, cy, z, rx, ry, 0.9, (x, y, zz, _nx, ny) => {
        if (ny < -0.5) return PAL.bellyAsh;
        if (ny > 0.6 && Math.hypot(x, zz - 14.5) < 1.8) return PAL.spotAmber;
        if (ny > 0.6 && Math.hypot(x, zz - 14.5) < 2.8) return PAL.haloRusset;
        if (z === 21 && Math.abs(x) === 1 && y >= 7) return PAL.nostril;
        return hash3(x, y, zz) > 0.66 ? PAL.basaltRidge : SHADE_BASALT(x, y, zz);
      }, 'scale');
    }

    // Subtle dark gecko smile seam along side snout
    for (const s of [-1, 1]) {
      for (let z = 13; z <= 22; z++) {
        const sx = z < 17 ? s * 4 : z < 20 ? s * 3 : s * 2;
        point(sx, 6, z, PAL.basaltDeep, 'scale');
      }
      // Raised supraorbital brow crests & orbital rim
      point(s * 4, 11, 14, PAL.haloScorch, 'scale');
      point(s * 4, 11, 15, PAL.basaltRidge, 'scale');
      point(s * 4, 11, 16, PAL.haloScorch, 'scale');
      point(s * 5, 10, 14, PAL.basaltDark, 'scale');
      point(s * 5, 8, 14, PAL.basaltDark, 'scale');

      // Large expressive rounded golden gecko eyes (2 voxels deep for LOD1 survival)
      for (let y = 8; y <= 10; y++) {
        for (let z = 14; z <= 17; z++) {
          const isCorner = (y === 8 || y === 10) && (z === 14 || z === 17);
          const isGlint = y === 10 && z === 16;
          const isPupil = z === 15 && y >= 8 && y <= 10;
          const col = isGlint ? PAL.eyeGlint : isPupil ? PAL.eyePupil : y === 8 ? PAL.eyeAmber : PAL.eyeGold;
          if (!isCorner) point(s * 4, y, z, col, 'eye_cornea');
          if (!isCorner && z >= 15 && z <= 16) {
            point(s * 5, y, z, isGlint ? PAL.eyeGlint : isPupil ? PAL.eyePupil : PAL.eyeGold, 'eye_cornea');
          } else if (z === 15 && y === 9) {
            point(s * 5, y, z, PAL.eyePupil, 'eye_cornea');
          }
        }
      }
    }
  });

  // 3. TAIL_0 (plump fat-tail gecko proximal segment with softly bordered basalt & ember bands)
  part('tail_0', 'body', [0, 6, -10], [-5, 2, -25], [5, 11, -7], ({ ellipsoid }) => {
    for (let z = -23; z <= -8; z++) {
      const t = (z + 23) / 15;
      const rx = 2.8 + Math.sin(t * Math.PI * 0.85) * 2.0;
      const ry = 2.2 + Math.sin(t * Math.PI * 0.85) * 1.5;
      const cy = 5.2 + t * 0.9;
      const phase = ((Math.abs(z) % 6) + 6) % 6;
      ellipsoid(0, cy, z, rx, ry, 0.9, (x, y, zz, _nx, ny) => {
        if (ny < -0.5) return PAL.bellySlate;
        if (phase === 0 || phase === 1) return ny > 0.35 ? PAL.tailBandGold : PAL.tailBandEmber;
        if (phase === 2 || phase === 5) return PAL.haloScorch;
        return hash3(x, y, zz) > 0.6 ? PAL.basaltRidge : PAL.tailBandDark;
      }, 'scale');
    }
  });

  // 4. TAIL_1 (tapering banded distal tail ending in soft rounded tip)
  part('tail_1', 'tail_0', [0, 5, -22], [-4, 2, -38], [4, 9, -20], ({ ellipsoid }) => {
    for (let z = -36; z <= -21; z++) {
      const t = (z + 36) / 15;
      const rx = 0.8 + t * 2.1;
      const ry = 0.8 + t * 1.5;
      const cy = 3.8 + t * 1.5;
      const phase = ((Math.abs(z) % 6) + 6) % 6;
      ellipsoid(0, cy, z, rx, ry, 0.9, (x, y, zz, _nx, ny) => {
        if (ny < -0.5) return PAL.bellySlate;
        if (phase === 0 || phase === 1) return ny > 0.3 ? PAL.spotAmber : PAL.tailBandEmber;
        if (phase === 2 || phase === 5) return PAL.haloScorch;
        return hash3(x, y, zz) > 0.6 ? PAL.basaltMid : PAL.tailBandDark;
      }, 'scale');
    }
  });

  // 5-8. Four splayed gecko legs with broad sticky toe-pads strictly grounded at y = 0..1
  part('leg_fl', 'body', [-4, 5, 6], [-15, 0, 2], [-2, 8, 17], ({ point, rod }) => {
    buildGeckoLeg(-1, 6, true, point, rod);
  });
  part('leg_fr', 'body', [4, 5, 6], [2, 0, 2], [15, 8, 17], ({ point, rod }) => {
    buildGeckoLeg(1, 6, true, point, rod);
  });
  part('leg_bl', 'body', [-4, 5, -6], [-15, 0, -13], [-2, 8, -1], ({ point, rod }) => {
    buildGeckoLeg(-1, -6, false, point, rod);
  });
  part('leg_br', 'body', [4, 5, -6], [2, 0, -13], [15, 8, -1], ({ point, rod }) => {
    buildGeckoLeg(1, -6, false, point, rod);
  });

  const handle = kernel.complete();
  const baseAnimate = handle.animate.bind(handle);
  handle.animate = (timeSec, action = 'idle', params) => {
    const t = Number.isFinite(timeSec) ? timeSec : 0;
    const act = String(action || 'idle').toLowerCase();
    const res = baseAnimate(t, action, params);
    const isMove = act === 'walk' || act === 'run' || act === 'prowl';
    const freq = act === 'run' ? 9.5 : isMove ? 5.2 : 1.6;
    const sway = isMove ? 0.24 : 0.08;
    const body = handle.joints.body;
    if (body) {
      body.position.y = body.pivotLocal.y + (isMove ? 0.004 * Math.abs(Math.sin(t * freq)) : 0);
      body.rotation.y = (isMove ? 0.08 : 0.02) * Math.sin(t * freq);
    }
    const head = handle.joints.head;
    if (head) {
      head.rotation.y = (isMove ? -0.10 : 0.09) * Math.sin(t * (isMove ? freq : 1.2) + 0.5);
      head.rotation.x = isMove ? -0.04 : 0.05 * Math.sin(t * 2.0);
    }
    const tail0 = handle.joints.tail_0;
    const tail1 = handle.joints.tail_1;
    if (tail0) tail0.rotation.y = sway * Math.sin(t * freq - 0.8);
    if (tail1) tail1.rotation.y = sway * 1.45 * Math.sin(t * freq - 1.6);
    if (isMove) {
      const legs = [
        ['leg_fl', 0],
        ['leg_br', 0.2],
        ['leg_fr', Math.PI],
        ['leg_bl', Math.PI + 0.2],
      ];
      for (const [key, phase] of legs) {
        const j = handle.joints[key];
        if (j) j.rotation.y = 0.22 * Math.sin(t * freq + phase);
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
  min: Object.freeze({ x: -0.088, y: 0.0, z: -0.205 }),
  max: Object.freeze({ x: 0.088, y: 0.088, z: 0.135 }),
});

export function createInstance() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ASSET_ID,
    name: '烬斑岩蜥',
    nameEn: 'Ember Gecko',
    lore: '潜行于火山玄武岩缝的小型壁虎，烟灰鳞背遍布温热琥珀斑点，宽大趾垫牢牢吸附滚烫碎石。',
    icon: `icon_${ASSET_ID}`,
    tags: Object.freeze(['fauna', 'tiny_critter', 'volcanic', 'gecko', 'cinder_charred_thicket', 'ambient_critter']),
    sizeTier: 'tiny_critter',
    bodySizeM: 0.34,
    rigCategory: 'quadruped',
    voxelSize: VOXEL_SIZE,
    habitatMedium: 'terrestrial',
    dietType: 'insectivore',
    enforcePlainNaming: true,
    buildRigFn: () => buildVisual(),
  });
}

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  id: ASSET_ID,
  i18nKey: `pack.volc_udk.fauna.${ASSET_ID}.name`,
  i18nLoreKey: `pack.volc_udk.fauna.${ASSET_ID}.lore`,
  name: '烬斑岩蜥',
  nameEn: 'Ember Gecko',
  lore: '潜行于火山玄武岩缝的小型壁虎，烟灰鳞背遍布温热琥珀斑点，宽大趾垫牢牢吸附滚烫碎石。',
  category: 'fauna',
  subCategory: 'ambient_volcanic_reptile',
  domain: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  craftTier: MASTER,
  biomeId: BIOME_ID,
  tags: Object.freeze(['fauna', 'tiny_critter', 'volcanic', 'gecko', 'cinder_charred_thicket', 'ambient_critter']),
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
