/**
 * @file src/content/packs/fauna/alpine_and_coastal_critters/crit_mir_willow_firefly_toad.js
 * Mire ambient critter: Willow Firefly Toad (`crit_mir_willow_firefly_toad`).
 * Biome target: `mistfen_willow_mire`.
 *
 * Pure-JS zero-three articulated voxel sculpt:
 * - Expressive plump bog-lantern toad (`skin_living`) with mossy-olive dorsal skin, subtle
 *   bark-mottled saddle markings, raised dorsal parotoid glands & clustered organic warts, and
 *   soft pale sage-cream belly.
 * - Broad grinning toad head (`head`) with prominent brow turrets holding golden-ringed eyes
 *   (`eye_cornea`, 2 vox deep) and a softly luminous pale-amber/teal vocal throat sac
 *   (`emissive_rune`).
 * - Four articulated legs (`leg_fl`, `leg_fr`, `leg_bl`, `leg_br`) featuring broad muscular
 *   folded-Z hind legs and wide fanned webbed hind feet strictly grounded at y = 0..1.
 * - 7 bones (6 solid + `root`), 8 drawCalls (<= 12), zero `matte_voxel` vertices.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import { NaturalFaunaSizeTierArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { createDefaultHumanoidExpressionSpec } from '../../shared/FacialExpressionContract.js';

export const ASSET_ID = 'crit_mir_willow_firefly_toad';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_alpine_and_coastal_critters';
export const BIOME_ID = 'mistfen_willow_mire';
export const VOXEL_SIZE = 0.0055;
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
  mossDark: 0x2d3b1e,
  mossDeep: 0x3b4d26,
  mossMid: 0x4f6632,
  mossLight: 0x6a8240,
  mossRidge: 0x829950,
  barkPatch: 0x4a3f28,
  wartTop: 0x889950,
  wartRing: 0x2d361d,
  bellyCream: 0xbac298,
  bellySage: 0x9aa476,
  mouthSeam: 0x1e2615,
  toePad: 0x76854c,
  webDark: 0x43522c,
  webTranslucent: 0x6c7c48,
  sacCoreGold: 0xffe48c,
  sacAmber: 0xf4c45c,
  sacHoney: 0xdce0a0,
  sacTealRim: 0x80d8c8,
  sacMistEdge: 0x64b8ad,
  eyeGold: 0xf2c130,
  eyeAmber: 0xc98a18,
  eyePupil: 0x121010,
  eyeGlint: 0xfffce0,
});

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
  pupilShape: 'HorizontalRect',
  nocturnalDilate: 0.55,
  nightGlow: 0.42,
  moodTint: 'lantern_gold',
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
      min: Object.freeze([-0.044, 0.022, 0.0165]),
      max: Object.freeze([-0.022, 0.0495, 0.044]),
    }),
    center: Object.freeze([-0.033, 0.0358, 0.0303]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: VOXEL_SIZE,
    pupilShape: 'HorizontalRect',
    irisHex: '#f2c130',
    eyelidHex: '#4f6632',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.022, 0.022, 0.0165]),
      max: Object.freeze([0.044, 0.0495, 0.044]),
    }),
    center: Object.freeze([0.033, 0.0358, 0.0303]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: VOXEL_SIZE,
    pupilShape: 'HorizontalRect',
    irisHex: '#f2c130',
    eyelidHex: '#4f6632',
    nocturnal: true,
  }),
]);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'amphibian_frog',
  archetype: 'digitigrade_predator',
  intelligenceTier: 'Instinct',
  dignityTier: 'SkittishPrey',
});

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: VOXEL_SIZE,
  speciesRigTarget: 'willow_firefly_toad',
  speciesClade: 'amphibian_frog',
  channels: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 3, lashHex: '#1e2615', eyelidHex: '#4f6632' },
    mouth: { bone: 'jaw', lipHex: '#3b4d26', backingHex: '#1e2615' },
    overlays: { eyeGlow01: 0.45, eyeGlowHex: '#ffe48c' },
  },
});

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'perch',
  strideHz: 2.2,
  breathHz: 0.72,
  breath: 0.024,
  sway: 0.03,
  tailLag: 0.0,
  crestLag: 0.12,
  attackStyle: 'tongue_snap',
  intelligenceTier: 'Instinct',
  emergentActions: Object.freeze(['croak_glow', 'doze', 'sleep', 'flee_panic']),
  anatomicalPreset: 'canid',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});

export const MOTION_FIT = null;

const DORSAL_WARTS = Object.freeze([
  [-4, 15, -1, 1.8],
  [4, 15, -1, 1.8],
  [0, 16, -5, 1.7],
  [-6, 13, -7, 1.8],
  [6, 13, -7, 1.8],
  [-3, 12, -11, 1.6],
  [3, 12, -11, 1.6],
  [0, 14, 3, 1.5],
]);

function shadeToadSkin(x, y, z, ny) {
  const n = hash3(x, y, z);
  if (ny < -0.35) return n > 0.48 ? PAL.bellyCream : PAL.bellySage;
  // Subtle dorsal median lichen stripe
  if (ny > 0.65 && Math.abs(x) <= 1 && z >= -11 && z <= 6) return PAL.mossRidge;
  // Soft organic bog-bark saddle mottling
  const mottle = Math.sin(z * 0.45 + Math.cos(x * 0.5) * 1.4);
  if (ny > 0.15 && mottle > 0.62) return PAL.barkPatch;
  if (ny > 0.48) return n > 0.52 ? PAL.mossLight : PAL.mossMid;
  if (ny < -0.05) return PAL.mossDark;
  return n > 0.55 ? PAL.mossDeep : PAL.mossMid;
}

function buildToadFrontLeg(sideSign, point, rod) {
  rod([
    [sideSign * 7.5, 9.2, 6.2, 2.7],
    [sideSign * 10.6, 5.4, 8.8, 2.3],
    [sideSign * 10.2, 1.8, 11.4, 1.9],
  ], (x, y, z) => {
    if (y <= 2) return PAL.bellySage;
    return hash3(x, y, z) > 0.55 ? PAL.mossLight : PAL.mossMid;
  }, 'skin_living');

  // Splayed stubby 4-toed toad hand grounded cleanly at y = 0..1
  const fx = Math.round(sideSign * 10.2);
  const fz = 11;
  for (let dx = -2; dx <= 2; dx++) {
    for (let dz = -1; dz <= 2; dz++) {
      point(fx + dx, 0, fz + dz, PAL.webDark, 'skin_living');
      point(fx + dx, 1, fz + dz, PAL.mossMid, 'skin_living');
    }
  }
  const toes = [
    [sideSign * 3.0, 2.5],
    [sideSign * 1.2, 4.0],
    [-sideSign * 1.0, 3.8],
    [-sideSign * 2.6, 2.2],
  ];
  for (const [tx, tz] of toes) {
    for (let i = 0; i <= 4; i++) {
      const t = i / 4;
      const wx = Math.round(fx + tx * t);
      const wz = Math.round(fz + tz * t);
      point(wx, 0, wz, t > 0.7 ? PAL.toePad : PAL.webDark, 'skin_living');
      point(wx, 1, wz, t > 0.7 ? PAL.toePad : PAL.mossDeep, 'skin_living');
    }
  }
}

function buildToadHindLeg(sideSign, point, rod) {
  // Powerful folded Z-bend muscular thigh tucked close to flank
  rod([
    [sideSign * 7.8, 9.6, -8.2, 3.8],
    [sideSign * 12.8, 7.6, -12.6, 3.4],
    [sideSign * 11.4, 4.4, -3.8, 2.6],
    [sideSign * 13.8, 1.8, -1.6, 2.05],
  ], (x, y, z) => {
    const n = hash3(x, y, z);
    if (y <= 2) return PAL.bellySage;
    if (n > 0.78 && y >= 5) return PAL.barkPatch;
    return n > 0.5 ? PAL.mossLight : PAL.mossMid;
  }, 'skin_living');

  // Broad fanned webbed hind foot (2 vox thick at y = 0..1 so LOD1 keeps intact webbing!)
  const fx = Math.round(sideSign * 13.8);
  const fz = -1;
  for (let dz = -2; dz <= 6; dz++) {
    const minX = -Math.round(1.6 + Math.max(0, dz) * 0.45);
    const maxX = Math.round(2.0 + Math.max(0, dz) * 0.55);
    for (let dx = minX; dx <= maxX; dx++) {
      const wx = fx + sideSign * dx;
      const wz = fz + dz;
      const isRidge = ((dx + 6) % 2 === 0) && dz >= 0;
      const isTip = dz === 6 || dx === maxX || dx === minX;
      point(wx, 0, wz, isTip ? PAL.toePad : isRidge ? PAL.mossDeep : PAL.webDark, 'skin_living');
      point(wx, 1, wz, isTip ? PAL.toePad : isRidge ? PAL.mossMid : PAL.webTranslucent, 'skin_living');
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
  const part = makeSemanticPart(kernel, 'skin_living');

  // 1. BODY (chunky hunched mossy-olive toad trunk with raised wart clusters & parotoid glands)
  part('body', 'root', [0, 9, 0], [-11, 3, -15], [11, 20, 12], ({ ellipsoid, point }) => {
    for (let z = -13; z <= 10; z++) {
      const t = (z + 13) / 23;
      const rx = 7.4 + Math.sin(t * Math.PI) * 2.8;
      const ry = 4.6 + Math.sin(t * Math.PI) * 2.4 + (t > 0.45 ? 0.8 : 0);
      const cy = 9.0 + Math.sin(t * Math.PI) * 1.4 + t * 1.2;
      ellipsoid(0, cy, z, rx, ry, 0.95, (x, y, zz, _nx, ny) => shadeToadSkin(x, y, zz, ny), 'skin_living');
    }

    // Twin sculpted dorsal wart bumps & mossy ridges
    for (const [wx, wy, wz, r] of DORSAL_WARTS) {
      ellipsoid(wx, wy, wz, r, r * 0.72, r, (x, y, z) => (
        Math.hypot(x - wx, z - wz) < r * 0.55 && y >= wy ? PAL.wartTop : PAL.wartRing
      ), 'skin_living');
    }
    // Slight stubby tailbone nub tucked rear
    point(0, 7, -14, PAL.mossDeep, 'skin_living');
    point(0, 8, -14, PAL.mossDark, 'skin_living');
  });

  // 2. HEAD (broad grinning toad upper skull & golden-ringed eyes, 2 draws: skin_living + eye_cornea)
  part('head', 'body', [0, 12, 6], [-12, 8, 2], [12, 24, 22], ({ point, ellipsoid }) => {
    // Broad dome head blending organically from shoulders forward to rounded snout
    ellipsoid(0, 13.0, 11.2, 8.6, 5.2, 7.6, (x, y, z, _nx, ny) => {
      if (y <= 10 && z >= 11) return null;
      if (y === 11 && z >= 12 && z <= 15 && Math.abs(x) <= 3) return 0x4a1d28;
      if (ny < -0.45) return PAL.bellyCream;
      // Wide grinning mouth seam along anterior equator
      if (y === 11 && z >= 12 && (Math.abs(x) >= 6 || z >= 17)) return PAL.mouthSeam;
      if (y === 14 && z === 18 && Math.abs(x) === 2) return PAL.mouthSeam;
      if (z >= 16 && y >= 13 && y <= 15) return hash3(x, y, z) > 0.5 ? PAL.mossMid : PAL.mossLight;
      return shadeToadSkin(x, y, z, ny);
    }, 'skin_living');

    // Twin raised parotoid glands behind brows
    for (const s of [-1, 1]) {
      ellipsoid(s * 6.8, 16.2, 6.2, 2.5, 1.8, 3.0, (_x, y) => (
        y >= 17 ? PAL.wartTop : PAL.barkPatch
      ), 'skin_living');
    }

    // Prominent raised brow turrets & golden-ringed toad eyes (X-layer symmetric for LOD1!)
    for (const s of [-1, 1]) {
      ellipsoid(s * 5.6, 18.6, 11.4, 2.8, 2.9, 3.0, (_x, y, _z, _nx, ny) => (
        ny > 0.55 ? PAL.mossRidge : y <= 17 ? PAL.mossDeep : PAL.mossMid
      ), 'skin_living');

      for (let y = 17; y <= 20; y++) {
        for (let z = 10; z <= 13; z++) {
          const isCorner = (y === 17 || y === 20) && (z === 10 || z === 13);
          if (isCorner) continue;
          const isGlint = y === 20 && z === 12;
          const isPupil = y === 18 && z >= 11 && z <= 12;
          const col = isGlint
            ? PAL.eyeGlint
            : isPupil
              ? PAL.eyePupil
              : y === 17
                ? PAL.eyeAmber
                : PAL.eyeGold;
          point(s * 7, y, z, col, 'eye_cornea');
          if (y >= 17 && y <= 20 && z >= 10 && z <= 13) {
            point(s * 8, y, z, col, 'eye_cornea');
          }
        }
      }
    }
  });

  // 2b. JAW (articulated lower toad mandible with dark crimson oral floor, 1 draw)
  part('jaw', 'head', [0, 11, 10], [-9, 7, 8], [9, 13, 20], ({ ellipsoid }) => {
    ellipsoid(0, 13.0, 11.2, 8.6, 5.2, 7.6, (x, y, z, _nx, ny) => {
      if (y > 11 || z < 9) return null;
      if (y >= 10 && z >= 11 && z <= 15 && Math.abs(x) <= 3) return 0x4a1d28;
      if (y === 11 && (Math.abs(x) >= 6 || z >= 16)) return PAL.mouthSeam;
      if (ny < -0.45 || y <= 9) return PAL.bellyCream;
      return shadeToadSkin(x, y, z, ny);
    }, 'skin_living');
  });

  // 2c. THROAT_SAC (softly luminous pale-amber/teal firefly vocal throat sac beneath chin, 1 draw)
  part('throat_sac', 'jaw', [0, 10, 11], [-7, 4, 7], [7, 13, 19], ({ ellipsoid }) => {
    ellipsoid(0, 8.5, 13.0, 5.8, 3.8, 5.2, (x, y, z, nx, ny, nz) => {
      const distCenter = Math.hypot(nx * 0.9, (ny + 0.05) * 0.95, nz * 0.78 - 0.18);
      if (distCenter < 0.36) return PAL.sacCoreGold;
      if (distCenter < 0.56) return PAL.sacAmber;
      if (distCenter < 0.72) return PAL.sacHoney;
      if (distCenter < 0.86) return PAL.sacTealRim;
      return PAL.sacMistEdge;
    }, 'emissive_rune');
  });

  // 2d. TONGUE (elastic pink/crimson voxel tongue parented to head along +Z, retracted at rest, 1 draw)
  part('tongue', 'head', [0, 10, 12], [-3, 9, 12], [3, 12, 18], ({ point }) => {
    for (let z = 12; z <= 17; z += 1) {
      const isTip = z >= 16;
      const halfW = z === 16 ? 2 : 1;
      for (let y = 10; y <= 11; y += 1) {
        for (let x = -halfW; x <= halfW; x += 1) {
          const col = isTip ? 0xff829c : ((x + z) & 1) === 0 ? 0xd94b6a : 0xe85f7e;
          point(x, y, z, col, 'skin_living');
        }
      }
    }
  });

  // 3-4. Front bowed splayed toad legs strictly grounded at y = 0..1
  part('leg_fl', 'body', [-7, 9, 6], [-15, 0, 4], [-5, 13, 18], ({ point, rod }) => {
    buildToadFrontLeg(-1, point, rod);
  });
  part('leg_fr', 'body', [7, 9, 6], [5, 0, 4], [15, 13, 18], ({ point, rod }) => {
    buildToadFrontLeg(1, point, rod);
  });

  // 5-6. Broad folded-Z muscular hind legs with fanned webbed feet strictly grounded at y = 0..1
  part('leg_bl', 'body', [-8, 9, -8], [-22, 0, -17], [-5, 14, 7], ({ point, rod }) => {
    buildToadHindLeg(-1, point, rod);
  });
  part('leg_br', 'body', [8, 9, -8], [5, 0, -17], [22, 14, 7], ({ point, rod }) => {
    buildToadHindLeg(1, point, rod);
  });

  const handle = kernel.complete();
  if (handle.joints?.tongue) {
    handle.joints.tongue.scale = { x: 0.001, y: 0.001, z: 0.001 };
    if (handle.joints.tongue.object3D?.scale?.set) {
      handle.joints.tongue.object3D.scale.set(0.001, 0.001, 0.001);
    }
  }
  const baseAnimate = handle.animate.bind(handle);
  handle.animate = (timeSec, action = 'idle', params) => {
    const t = Number.isFinite(timeSec) ? timeSec : 0;
    const act = String(action || 'idle').toLowerCase();
    const res = baseAnimate(t, action, params);
    const isMove = act === 'walk' || act === 'run' || act === 'swim';
    const freq = act === 'run' ? 6.5 : isMove ? 4.2 : 1.5;
    const body = handle.joints.body;
    const head = handle.joints.head;
    const croakPulse = act === 'special' ? Math.pow(Math.max(0, Math.sin(t * 2.8)), 1.5) : 0.35 * (0.5 + 0.5 * Math.sin(t * 2.2));
    if (body) {
      body.position.y = body.pivotLocal.y + (isMove ? 0.012 * Math.abs(Math.sin(t * freq)) : 0);
      body.rotation.x = isMove ? -0.14 * Math.sin(t * freq) : -0.05 * croakPulse;
      body.rotation.y = isMove ? 0.05 * Math.sin(t * freq * 0.5) : 0.015 * Math.sin(t * 1.1);
    }
    if (head) {
      head.rotation.x = act === 'special' ? -0.20 * croakPulse : -0.07 * croakPulse;
      head.rotation.y = 0.08 * Math.sin(t * 1.3 + 0.4);
    }
    const legs = [
      ['leg_fl', 0, true],
      ['leg_fr', isMove ? 0.12 : Math.PI, true],
      ['leg_bl', Math.PI, false],
      ['leg_br', Math.PI + 0.12, false],
    ];
    for (const [key, phase, isFront] of legs) {
      const j = handle.joints[key];
      if (!j) continue;
      if (isMove) {
        j.rotation.x = (isFront ? 0.28 : 0.36) * Math.sin(t * freq + phase);
      } else {
        j.rotation.x = 0;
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
  min: Object.freeze({ x: -0.1072, y: 0.0, z: -0.0962 }),
  max: Object.freeze({ x: 0.1072, y: 0.121, z: 0.0963 }),
});

export function createInstance() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ASSET_ID,
    name: '柳萤泽蟾',
    nameEn: 'Willow Firefly Toad',
    lore: '伏居于雾沼垂柳根隙的苔绿蟾蜍，背布深浅疣突与宽大蹼足，金环圆眼下喉囊泛着柔和的琥珀青辉。',
    icon: `icon_${ASSET_ID}`,
    tags: Object.freeze(['fauna', 'tiny_critter', 'mire', 'toad', 'mistfen_willow_mire', 'ambient_critter']),
    sizeTier: 'tiny_critter',
    bodySizeM: 0.24,
    rigCategory: 'quadruped',
    voxelSize: VOXEL_SIZE,
    habitatMedium: 'amphibious',
    dietType: 'insectivore',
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
  name: '柳萤泽蟾',
  nameEn: 'Willow Firefly Toad',
  lore: '伏居于雾沼垂柳根隙的苔绿蟾蜍，背布深浅疣突与宽大蹼足，金环圆眼下喉囊泛着柔和的琥珀青辉。',
  category: 'fauna',
  subCategory: 'ambient_mire_amphibian',
  domain: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  craftTier: MASTER,
  biomeId: BIOME_ID,
  tags: Object.freeze(['fauna', 'tiny_critter', 'mire', 'toad', 'mistfen_willow_mire', 'ambient_critter']),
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
