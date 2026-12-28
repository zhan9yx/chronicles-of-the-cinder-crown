/**
 * @file src/content/packs/fauna/alpine_and_coastal_critters/crit_alp_frost_ermine_stoat.js
 * Highland / alpine ambient critter: Frost Ermine Stoat (`crit_alp_frost_ermine_stoat`).
 * Biome target: `highland_windswept_larch`.
 *
 * Pure-JS zero-three articulated voxel sculpt:
 * - Agile snowy-white winter ermine with sleek arched mustelid spine (`fur`) and warm cream
 *   underbelly shading down the throat, chest, and abdomen.
 * - Alert wedge skull (`head`) with rounded frost-rimmed ears, dark button nose, whisker-pad
 *   dots, and vivid obsidian-amber eyes (`eye_cornea`, 2 vox deep for LOD1 survival).
 * - Two-segment lush winter tail (`tail_0`, `tail_1`) tipped in crisp jet-black fur.
 * - Four nimble paws (`leg_fl`, `leg_fr`, `leg_bl`, `leg_br`) grounded strictly at y = 0..1.
 * - 9 bones (8 solid + `root`), 9 drawCalls (<= 12), zero `matte_voxel` vertices.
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

export const ASSET_ID = 'crit_alp_frost_ermine_stoat';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_alpine_and_coastal_critters';
export const BIOME_ID = 'highland_windswept_larch';
export const VOXEL_SIZE = 0.0055;
export const VOXEL_SIZE_M = VOXEL_SIZE;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'special',
  'attack',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const PAL = Object.freeze({
  snowPure: 0xf4f7fb,
  snowSoft: 0xe6ecf4,
  snowShadow: 0xd0d9e6,
  snowCool: 0xbcc7d8,
  bellyWarm: 0xf2e6cf,
  bellyCream: 0xe4d4b6,
  bellyShade: 0xd0bc9a,
  earOuter: 0xd8dfe8,
  earInner: 0xdbaeb2,
  earRim: 0xaab4c4,
  noseDark: 0x201d22,
  nosePink: 0x5c3c44,
  whiskerDot: 0x9fa8b6,
  tailMid: 0xd8dee6,
  tailCharcoal: 0x22232b,
  tailJetBlack: 0x121318,
  pawPad: 0x3b3538,
  pawClaw: 0x1f1d22,
  eyeObsidian: 0x121116,
  eyeAmber: 0x734a20,
  eyeGlint: 0xfffdf5,
});

const SHADE_WINTER = paint('fur', PAL.snowSoft, { variance: 0.05 });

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
  nocturnalDilate: 0.45,
  nightGlow: 0.14,
  moodTint: 'obsidian_amber',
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
      min: Object.freeze([-0.0275, 0.0055, 0.0275]),
      max: Object.freeze([-0.0165, 0.022, 0.044]),
    }),
    center: Object.freeze([-0.022, 0.0138, 0.0358]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: VOXEL_SIZE,
    pupilShape: 'Round',
    irisHex: '#734a20',
    eyelidHex: '#aab4c4',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.0165, 0.0055, 0.0275]),
      max: Object.freeze([0.0275, 0.022, 0.044]),
    }),
    center: Object.freeze([0.022, 0.0138, 0.0358]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: VOXEL_SIZE,
    pupilShape: 'Round',
    irisHex: '#734a20',
    eyelidHex: '#aab4c4',
    nocturnal: true,
  }),
]);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'mustelid_otter',
  archetype: 'digitigrade_predator',
  intelligenceTier: 'Instinct',
  dignityTier: 'MischievousSocial',
});

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: VOXEL_SIZE,
  speciesRigTarget: 'frost_ermine_stoat',
  speciesClade: 'mustelid_otter',
  channels: {
    eyelids: { eyeWidthV: 3, eyeHeightV: 3, lashHex: '#201d22', eyelidHex: '#aab4c4' },
    mouth: { bone: 'head', lipHex: '#5c3c44', backingHex: '#201d22' },
    overlays: { eyeGlow01: 0.12, eyeGlowHex: '#d9a45c' },
  },
});

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'perch',
  strideHz: 3.1,
  breathHz: 0.85,
  breath: 0.016,
  sway: 0.042,
  tailLag: 0.62,
  crestLag: 0.18,
  intelligenceTier: 'Instinct',
  emergentActions: Object.freeze(['periscope', 'doze', 'sleep', 'flee_panic']),
  anatomicalPreset: 'canid',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});

export const MOTION_FIT = null;

function shadeErmineCoat(x, y, z, ny) {
  const n = hash3(x, y, z);
  if (ny < -0.35) {
    return n > 0.5 ? PAL.bellyWarm : ny < -0.65 ? PAL.bellyShade : PAL.bellyCream;
  }
  if (ny < -0.1 && Math.abs(x) >= 3) {
    return PAL.snowCool;
  }
  if (ny > 0.62) {
    return n > 0.45 ? PAL.snowPure : PAL.snowSoft;
  }
  return n > 0.6 ? PAL.snowShadow : SHADE_WINTER(x, y, z);
}

function buildErmineLeg(sideSign, isFront, point, rod) {
  const zHip = isFront ? 9.5 : -9.5;
  const xBase = sideSign * (isFront ? 3.8 : 4.2);
  const footX = Math.round(sideSign * (isFront ? 4.2 : 4.8));
  const footZ = Math.round(isFront ? 11.6 : -8.2);

  if (isFront) {
    rod([
      [xBase, 9.2, zHip, 2.05],
      [xBase + sideSign * 0.4, 5.2, zHip + 0.8, 1.7],
      [footX, 2.0, footZ, 1.5],
    ], (x, y, z) => {
      if (y <= 2) return PAL.bellyWarm;
      return hash3(x, y, z) > 0.5 ? PAL.snowSoft : PAL.snowShadow;
    }, 'fur');
  } else {
    // Coiled muscular hind haunch ready to spring
    rod([
      [xBase, 10.6, zHip, 2.75],
      [xBase + sideSign * 0.6, 6.2, zHip - 2.6, 2.15],
      [footX, 2.2, footZ, 1.55],
    ], (x, y, z) => {
      if (y <= 2) return PAL.bellyWarm;
      return hash3(x, y, z) > 0.52 ? PAL.snowPure : PAL.snowShadow;
    }, 'fur');
  }

  // Neat 2-voxel-thick grounded paws (y = 0..1) so LOD1 keeps minY === 0
  for (let dz = -1; dz <= 2; dz++) {
    for (let dx = -1; dx <= 1; dx++) {
      if (dz === 2 && Math.abs(dx) === 1 && !isFront) continue;
      const wx = footX + dx;
      const wz = footZ + dz;
      const isTip = dz === 2;
      point(wx, 0, wz, isTip ? PAL.pawClaw : PAL.pawPad, 'fur');
      point(wx, 1, wz, isTip ? PAL.snowCool : PAL.bellyWarm, 'fur');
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

  // 1. BODY (sleek sinuous arched mustelid spine with warm cream belly & erect slender chest)
  part('body', 'root', [0, 9, 0], [-7, 4, -15], [7, 17, 16], ({ ellipsoid }) => {
    for (let z = -13; z <= 14; z++) {
      const t = (z + 13) / 27;
      // Smooth rounded arched mustelid torso tapering gently into tail and chest
      const rx = 3.5 + Math.sin(t * Math.PI * 0.96) * 1.9 + (t < 0.3 ? 0.35 : 0);
      const ry = 3.05 + Math.sin(t * Math.PI * 0.94) * 1.35;
      const archY = 8.4 + Math.sin(t * Math.PI) * 2.8 + (t > 0.65 ? (t - 0.65) * 7.8 : 0);
      ellipsoid(0, archY, z, rx, ry, 0.95, (x, y, zz, _nx, ny) => {
        return shadeErmineCoat(x, y, zz, ny);
      }, 'fur');
    }
    // Warm cream chest bib sweeping upward beneath neck base
    ellipsoid(0, 10.6, 13.4, 3.1, 3.7, 2.3, (x, y, z) => (
      hash3(x, y, z) > 0.45 ? PAL.bellyWarm : PAL.bellyCream
    ), 'fur');
  });

  // 2. HEAD (alert wedge-shaped ermine skull, rounded frost-rimmed ears, button nose & jewel eyes)
  part('head', 'body', [0, 13, 14], [-8, 10, 10], [8, 24, 27], ({ point, ellipsoid, rod }) => {
    // Sleek neck bridge connecting seamlessly to arched shoulder
    rod([
      [0, 12.2, 13.0, 3.2],
      [0, 15.2, 15.8, 3.25],
    ], (x, y, z) => (z >= 15 ? PAL.bellyWarm : shadeErmineCoat(x, y, z, 0.3)), 'fur');

    // Wedge cranium curving smoothly forward into dainty rounded snout
    for (let z = 14; z <= 25; z++) {
      const t = (z - 14) / 11;
      const rx = t < 0.48 ? 3.9 + t * 1.2 : Math.max(1.4, 4.4 - (t - 0.48) * 5.6);
      const ry = t < 0.48 ? 3.1 + t * 0.5 : Math.max(1.3, 3.3 - (t - 0.48) * 3.8);
      const cy = 16.4 - t * 1.3;
      ellipsoid(0, cy, z, rx, ry, 0.9, (x, y, zz, _nx, ny) => {
        if (ny < -0.45) return PAL.bellyWarm;
        if (z >= 25 && y >= 15 && Math.abs(x) <= 0) return PAL.noseDark;
        if (z >= 22 && Math.abs(x) >= 2 && y === 15) return PAL.whiskerDot;
        return shadeErmineCoat(x, y, zz, ny);
      }, 'fur');
    }

    // Dainty compact black button nose & subtle pink lower chin shadow
    point(0, 15, 25, PAL.noseDark, 'fur');
    point(0, 15, 26, PAL.noseDark, 'fur');
    point(0, 14, 25, PAL.nosePink, 'fur');

    // Alert rounded frost-rimmed ears & X-layer symmetric obsidian eyes for crisp LOD1!
    for (const s of [-1, 1]) {
      ellipsoid(s * 3.4, 19.6, 16.4, 1.9, 2.0, 1.3, (x, y, z) => {
        const isFrontCup = z >= 17 && y >= 19 && y <= 20 && Math.abs(x) >= 2 && Math.abs(x) <= 4;
        if (y >= 21 || Math.abs(x) >= 5) return PAL.snowPure;
        if (isFrontCup) return PAL.earInner;
        return PAL.earOuter;
      }, 'fur');
      // Soft rounded ear crown bevel (snow-white outer rim, no boxy flat pink cap)
      point(s * 3, 21, 16, PAL.snowPure, 'fur');
      point(s * 4, 21, 16, PAL.snowSoft, 'fur');
      point(s * 3, 21, 17, PAL.snowPure, 'fur');

      // Bright expressive round dark eyes — identical color across s*3 and s*4 so LOD1
      // downsample(2) (which picks dx=1) renders mirror-identical eyes on both sides!
      for (let y = 16; y <= 17; y++) {
        for (let z = 18; z <= 20; z++) {
          const isGlint = y === 16 && z === 20;
          const col = isGlint ? PAL.eyeGlint : PAL.eyeObsidian;
          point(s * 3, y, z, col, 'eye_cornea');
          point(s * 4, y, z, col, 'eye_cornea');
        }
      }
      // Subtle snow cheek border framing outer edge of eye cleanly
      point(s * 4, 15, 19, PAL.snowSoft, 'fur');
      point(s * 4, 15, 20, PAL.snowPure, 'fur');
    }
  });

  // 3. TAIL_0 (lush snow-white arched proximal tail)
  part('tail_0', 'body', [0, 9, -12], [-4, 5, -24], [4, 14, -10], ({ rod }) => {
    rod([
      [0, 8.8, -12.0, 2.55],
      [0, 9.6, -16.5, 2.25],
      [0, 11.2, -21.5, 2.1],
    ], (x, y, z) => (
      y < 8 ? PAL.snowCool : hash3(x, y, z) > 0.48 ? PAL.snowPure : PAL.snowSoft
    ), 'fur');
  });

  // 4. TAIL_1 (plush tapering tail transitioning into unmistakable jet-black ermine tip!)
  part('tail_1', 'tail_0', [0, 11, -21], [-4, 7, -38], [4, 17, -19], ({ rod }) => {
    rod([
      [0, 11.2, -21.0, 2.1],
      [0, 12.6, -26.5, 2.05],
      [0, 13.6, -31.8, 1.9],
      [0, 13.2, -35.8, 1.35],
    ], (x, y, z) => {
      if (z <= -27) {
        return hash3(x, y, z) > 0.7 ? PAL.tailCharcoal : PAL.tailJetBlack;
      }
      if (z === -26) return PAL.tailMid;
      return hash3(x, y, z) > 0.5 ? PAL.snowPure : PAL.snowSoft;
    }, 'fur');
  });

  // 5-8. Four nimble paws strictly grounded at y = 0..1
  part('leg_fl', 'body', [-4, 8, 9], [-7, 0, 7], [-1, 12, 15], ({ point, rod }) => {
    buildErmineLeg(-1, true, point, rod);
  });
  part('leg_fr', 'body', [4, 8, 9], [1, 0, 7], [7, 12, 15], ({ point, rod }) => {
    buildErmineLeg(1, true, point, rod);
  });
  part('leg_bl', 'body', [-4, 9, -9], [-8, 0, -15], [-1, 14, -5], ({ point, rod }) => {
    buildErmineLeg(-1, false, point, rod);
  });
  part('leg_br', 'body', [4, 9, -9], [1, 0, -15], [8, 14, -5], ({ point, rod }) => {
    buildErmineLeg(1, false, point, rod);
  });

  const handle = kernel.complete();
  const baseAnimate = handle.animate.bind(handle);
  handle.animate = (timeSec, action = 'idle', params) => {
    const t = Number.isFinite(timeSec) ? timeSec : 0;
    const act = String(action || 'idle').toLowerCase();
    const res = baseAnimate(t, action, params);
    const isMove = act === 'walk' || act === 'run' || act === 'prowl';
    const freq = act === 'run' ? 10.2 : isMove ? 6.0 : 2.1;
    const body = handle.joints.body;
    const head = handle.joints.head;
    const tail0 = handle.joints.tail_0;
    const tail1 = handle.joints.tail_1;
    if (body) {
      // Sinuous bounding mustelid wave
      body.rotation.x = isMove ? 0.14 * Math.sin(t * freq) : act === 'special' ? -0.18 * Math.abs(Math.sin(t * 2.4)) : 0.02 * Math.sin(t * 1.8);
      body.rotation.y = isMove ? 0.06 * Math.sin(t * freq * 0.5) : 0.02 * Math.sin(t * 1.3);
    }
    if (head) {
      head.rotation.y = (act === 'special' ? 0.28 : 0.14) * Math.sin(t * 1.9 + 0.5);
      head.rotation.x = act === 'special' ? -0.15 : isMove ? -0.10 * Math.sin(t * freq) : 0.06 * Math.sin(t * 2.6);
    }
    if (tail0) {
      tail0.rotation.y = (isMove ? 0.24 : 0.12) * Math.sin(t * freq - 0.7);
      tail0.rotation.x = 0.08 * Math.cos(t * freq);
    }
    if (tail1) {
      tail1.rotation.y = (isMove ? 0.34 : 0.18) * Math.sin(t * freq - 1.4);
      tail1.rotation.x = 0.12 * Math.sin(t * freq - 0.9);
    }
    const legs = [
      ['leg_fl', 0],
      ['leg_fr', isMove && act === 'run' ? 0.15 : Math.PI],
      ['leg_bl', isMove && act === 'run' ? Math.PI : Math.PI + 0.18],
      ['leg_br', isMove && act === 'run' ? Math.PI + 0.15 : 0.18],
    ];
    for (const [key, phase] of legs) {
      const j = handle.joints[key];
      if (!j) continue;
      j.rotation.x = isMove
        ? (act === 'run' ? 0.42 : 0.28) * Math.sin(t * freq + phase)
        : 0.04 * Math.sin(t * 2.1 + phase);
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
  min: Object.freeze({ x: -0.0412, y: 0.0, z: -0.1759 }),
  max: Object.freeze({ x: 0.0413, y: 0.121, z: 0.176 }),
});

export function createInstance() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ASSET_ID,
    name: '霜林白鼬',
    nameEn: 'Frost Ermine Stoat',
    lore: '穿梭于高地落叶松林间的冬毛白鼬，身姿轻捷拱起，腹毛微暖，警觉圆耳与墨黑尾尖格外醒目。',
    icon: `icon_${ASSET_ID}`,
    tags: Object.freeze(['fauna', 'tiny_critter', 'alpine', 'ermine', 'stoat', 'highland_windswept_larch', 'ambient_critter']),
    sizeTier: 'tiny_critter',
    bodySizeM: 0.36,
    rigCategory: 'quadruped',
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
  i18nKey: `pack.alpine_coastal.fauna.${ASSET_ID}.name`,
  i18nLoreKey: `pack.alpine_coastal.fauna.${ASSET_ID}.lore`,
  name: '霜林白鼬',
  nameEn: 'Frost Ermine Stoat',
  lore: '穿梭于高地落叶松林间的冬毛白鼬，身姿轻捷拱起，腹毛微暖，警觉圆耳与墨黑尾尖格外醒目。',
  category: 'fauna',
  subCategory: 'ambient_highland_mustelid',
  domain: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  craftTier: MASTER,
  biomeId: BIOME_ID,
  tags: Object.freeze(['fauna', 'tiny_critter', 'alpine', 'ermine', 'stoat', 'highland_windswept_larch', 'ambient_critter']),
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
