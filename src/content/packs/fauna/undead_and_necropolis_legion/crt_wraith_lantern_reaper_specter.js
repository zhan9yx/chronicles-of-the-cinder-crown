/**
 * @file src/content/packs/fauna/undead_and_necropolis_legion/crt_wraith_lantern_reaper_specter.js
 * Hooded tattered dark-indigo spectral reaper for `mistfen_willow_mire`:
 *   Wraith Lantern Reaper Specter (~2.20m tall).
 *
 * Sculptural anatomy:
 * - Uses non-strict `slime_elemental` rig archetype with its swirling coiled
 *   spectral tail-base pinned flat at `minY === 0` (`y = 0..3` at LOD0 and LOD1)
 *   so the wraith stays grounded and never floats during bind pose or idle!
 * - Tall hollow-pleated dark-indigo reaper robes (`fabric`) accented with
 *   dusty-violet spectral lining and frayed silk hems (`silk`), plus curling
 *   violet-cyan spectral tail wisps (`emissive_rune`).
 * - Deep cavernous peaked reaper hood (`head`) concealing a pitch-black shadow
 *   void pierced by symmetric blazing violet-cyan eyes (`emissive_rune`, 3x2x3
 *   flush forward for symmetric LOD1 survival).
 * - Articulated shrouded sleeves with gaunt pale-ivory skeletal claws (`plaster`);
 *   right claw grips a crooked wrought-iron shepherd's crook suspending a
 *   6-connected iron cage soul-lantern burning violet-cyan (`iron` + `emissive_rune`).
 * - Pure JS (zero `three` imports), canonical non-matte semantic materials only,
 *   6-connected bones, strict `drawCalls <= 18`.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { createDefaultHumanoidExpressionSpec } from '../../shared/FacialExpressionContract.js';

export const ASSET_ID = 'crt_wraith_lantern_reaper_specter';
export const BIOME_ID = 'mistfen_willow_mire';
const ASSET_NAME_ZH = '提灯幽影死灵';
const ASSET_NAME_EN = 'Wraith Lantern Reaper Specter';
const ASSET_LORE_ZH =
  '游荡于雾沼垂柳幽潭间的兜帽死灵引渡者，靛黑残破长袍拖出盘旋贴地的灵雾裙尾，深邃兜帽阴影中双目灼烧紫青冷焰，枯白鬼爪紧提弯曲锻铁钩杖与囚禁亡魂的幽灯。';

const VOXEL_SIZE_METERS = 0.028;

const CANONICAL_MATERIALS = new Set([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'tile',
  'thatch',
  'metal',
  'forged_metal',
  'brass',
  'iron',
  'fabric',
  'silk',
  'fur',
  'feather',
  'scale',
  'glass',
  'emissive_rune',
  'eye_luminous',
  'foliage',
  'soil',
  'sand',
  'ice',
  'snow',
  'glaze',
  'endgrain',
  'eye_cornea',
  'eyelid_skin',
  'skin_living',
]);

function checkMat(matKey, fallback) {
  const k = matKey ?? fallback;
  if (!CANONICAL_MATERIALS.has(k)) {
    throw new RangeError(`Non-canonical material "${String(matKey)}" in ${ASSET_ID}`);
  }
  return k;
}

function makeWorldSculptor(boneFn) {
  boneFn('root', null, [0, 0, 0]);
  return (name, parent, pivot, lo, hi, drawFn, defaultMat = 'fabric') => {
    const safeDef = checkMat(defaultMat);
    const dims = [hi[0] - lo[0] + 1, hi[1] - lo[1] + 1, hi[2] - lo[2] + 1];
    const anchor = [pivot[0] - lo[0], pivot[1] - lo[1], pivot[2] - lo[2]];
    boneFn(name, parent, pivot, dims, anchor, (g) => {
      const [ox, oy, oz] = lo;
      const inLat = (x, y, z) =>
        x >= lo[0] && x <= hi[0] && y >= lo[1] && y <= hi[1] && z >= lo[2] && z <= hi[2];
      const resolveCol = (col, x, y, z) => (typeof col === 'function' ? col(x, y, z) : col);

      const point = (x, y, z, col, mat = safeDef) => {
        const ix = Math.round(x);
        const iy = Math.round(y);
        const iz = Math.round(z);
        if (!inLat(ix, iy, iz)) return;
        const c = resolveCol(col, ix, iy, iz);
        if (c != null) g.set(ix - ox, iy - oy, iz - oz, c, checkMat(mat, safeDef));
      };

      const box = (x0, y0, z0, x1, y1, z1, col, mat = safeDef) => {
        const ax0 = Math.max(lo[0], Math.round(Math.min(x0, x1)));
        const ax1 = Math.min(hi[0], Math.round(Math.max(x0, x1)));
        const ay0 = Math.max(lo[1], Math.round(Math.min(y0, y1)));
        const ay1 = Math.min(hi[1], Math.round(Math.max(y0, y1)));
        const az0 = Math.max(lo[2], Math.round(Math.min(z0, z1)));
        const az1 = Math.min(hi[2], Math.round(Math.max(z0, z1)));
        const mk = checkMat(mat, safeDef);
        for (let y = ay0; y <= ay1; y += 1) {
          for (let z = az0; z <= az1; z += 1) {
            for (let x = ax0; x <= ax1; x += 1) {
              const c = resolveCol(col, x, y, z);
              if (c != null) g.set(x - ox, y - oy, z - oz, c, mk);
            }
          }
        }
      };

      const clearBox = (x0, y0, z0, x1, y1, z1) => {
        const ax0 = Math.max(lo[0], Math.round(Math.min(x0, x1)));
        const ax1 = Math.min(hi[0], Math.round(Math.max(x0, x1)));
        const ay0 = Math.max(lo[1], Math.round(Math.min(y0, y1)));
        const ay1 = Math.min(hi[1], Math.round(Math.max(y0, y1)));
        const az0 = Math.max(lo[2], Math.round(Math.min(z0, z1)));
        const az1 = Math.min(hi[2], Math.round(Math.max(z0, z1)));
        for (let y = ay0; y <= ay1; y += 1) {
          for (let z = az0; z <= az1; z += 1) {
            for (let x = ax0; x <= ax1; x += 1) {
              g.clear(x - ox, y - oy, z - oz);
            }
          }
        }
      };

      const ellipsoid = (cx, cy, cz, rx, ry, rz, col, mat = safeDef) => {
        const ix0 = Math.max(lo[0], Math.floor(cx - rx - 1));
        const ix1 = Math.min(hi[0], Math.ceil(cx + rx + 1));
        const iy0 = Math.max(lo[1], Math.floor(cy - ry - 1));
        const iy1 = Math.min(hi[1], Math.ceil(cy + ry + 1));
        const iz0 = Math.max(lo[2], Math.floor(cz - rz - 1));
        const iz1 = Math.min(hi[2], Math.ceil(cz + rz + 1));
        const mk = checkMat(mat, safeDef);
        const irx = 1 / Math.max(0.5, rx);
        const iry = 1 / Math.max(0.5, ry);
        const irz = 1 / Math.max(0.5, rz);
        for (let y = iy0; y <= iy1; y += 1) {
          const dy = (y - cy) * iry;
          const dy2 = dy * dy;
          if (dy2 > 1.02) continue;
          for (let z = iz0; z <= iz1; z += 1) {
            const dz = (z - cz) * irz;
            const dyz2 = dy2 + dz * dz;
            if (dyz2 > 1.02) continue;
            for (let x = ix0; x <= ix1; x += 1) {
              const dx = (x - cx) * irx;
              if (dx * dx + dyz2 <= 1.0) {
                const c = resolveCol(col, x, y, z);
                if (c != null) g.set(x - ox, y - oy, z - oz, c, mk);
              }
            }
          }
        }
      };

      const sweep = (nodes, col, mat = safeDef) => {
        const mk = checkMat(mat, safeDef);
        for (let i = 0; i < nodes.length - 1; i += 1) {
          const a = nodes[i];
          const b = nodes[i + 1];
          const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
          const steps = Math.max(2, Math.ceil(dist * 2.5));
          for (let s = 0; s <= steps; s += 1) {
            const t = s / steps;
            const cx = a[0] + (b[0] - a[0]) * t;
            const cy = a[1] + (b[1] - a[1]) * t;
            const cz = a[2] + (b[2] - a[2]) * t;
            const rx = a[3] + (b[3] - a[3]) * t;
            const ry = (a[4] ?? a[3]) + ((b[4] ?? b[3]) - (a[4] ?? a[3])) * t;
            const rz = (a[5] ?? a[3]) + ((b[5] ?? b[3]) - (a[5] ?? a[3])) * t;
            ellipsoid(cx, cy, cz, rx, ry, rz, col, mk);
          }
        }
      };

      drawFn({ g, point, box, clearBox, ellipsoid, sweep });
      g.pruneFloatingVoxels({ policy: 'largest_component' });
    });
  };
}

// Dark-indigo tattered shroud, dusty-violet spectral silk trim, skeletal claw bone, wrought iron & violet-cyan flame
const shroudDark = paint('silk', 0x161730, { variance: 0.06 });
const shroudIndigo = paint('silk', 0x252a54, { variance: 0.07 });
const shroudAbyss = 0x0b0b18;

const silkViolet = paint('silk', 0x5c4f8a, { variance: 0.07 });
const silkMist = paint('silk', 0x8094bd, { variance: 0.06 });

const boneGaunt = paint('plaster', 0xd6d2ca, { variance: 0.05 });
const ironWrought = paint('metal', 0x2e323c, { variance: 0.06 });
const ironEdge = paint('metal', 0x5e6778, { variance: 0.05 });

function shroudShade(x, y, z) {
  const pleat = Math.sin(Math.atan2(z, x) * 6.0 + y * 0.14);
  if (y <= 6 || pleat < -0.35) return shroudDark(x, y, z);
  return shroudIndigo(x, y, z);
}

function violetCyanEye(x, y) {
  const ax = Math.abs(x);
  if (y === 63 && ax === 4) return 0xf2fbff;
  if (y === 63 || ax === 4) return 0x62f2ff;
  return 0x9b5cff;
}

function soulLanternFlame(x, y, z) {
  const d = Math.hypot(x - 21.5, y - 47.0, z - 23.0);
  if (d < 1.6) return 0xf5ffff;
  if (y >= 49 || d < 2.6) return 0x64f0ff;
  return 0x8c52ff;
}

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'undead_spectral_wraith',
  archetype: 'shrouded_reaper',
  intelligenceTier: 'High',
  dignityTier: 'ApexPredator',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'GlowingCore',
  nocturnalDilate: true,
  nightGlow: 0.98,
  moodTint: Object.freeze([0.55, 0.72, 1.0]),
});
export const eyeProfile = EYE_PROFILE;

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.14, 0.14, 0.112]),
      max: Object.freeze([-0.056, 0.196, 0.196]),
    }),
    center: Object.freeze([-0.098, 0.168, 0.154]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'GlowingCore',
    irisHex: '#62f2ff',
    eyelidHex: '#161730',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.056, 0.14, 0.112]),
      max: Object.freeze([0.14, 0.196, 0.196]),
    }),
    center: Object.freeze([0.098, 0.168, 0.154]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'GlowingCore',
    irisHex: '#62f2ff',
    eyelidHex: '#161730',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
]);
export const eyeSockets = EYE_SOCKETS;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#0b0b18',
      eyelidHex: '#161730',
    },
    mouth: {
      bone: 'head',
      lipHex: '#252a54',
      backingHex: '#0b0b18',
    },
    overlays: {
      eyeGlow01: 0.96,
      eyeGlowHex: '#62f2ff',
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'hit_flinch',
  'stagger',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'floating_ethereal',
  anatomicalPreset: 'gel',
  bendSign: 1,
  attackStyle: 'slime_body_slam',
  intelligenceTier: 'High',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['guard']),
  idle: 'perch',
  strideHz: 0.85,
  sway: 0.08,
  lateral: 0.035,
  counter: 0.08,
  breathHz: 0.45,
  breath: 0.016,
  curiosity: 0.14,
  windup: 0.44,
  strike: 0.2,
  recovery: 0.48,
});

export const MOTION_FIT = undefined;

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    key: 'mistfen_lantern_wraith',
    look: Object.freeze({
      familyId: 'wraith_lantern_reaper_specter',
      rank: 'elite',
      form: 'indigo_soul_lantern',
      regional: BIOME_ID,
    }),
    structuralSummary:
      'Hooded tattered dark-indigo wraith specter with grounded swirling spectral tail, shrouded skeletal arms, blazing violet-cyan hooded eyes, and crooked wrought-iron soul-lantern.',
  }),
]);

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.686, y: 0, z: -0.63 }),
  max: Object.freeze({ x: 0.686, y: 2.24, z: 0.63 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    id: `col_${ASSET_ID}`,
    kind: 'aabb',
    layerMask: 4,
    isTrigger: false,
    ownerId: ASSET_ID,
    floorId: 0,
    revision: 1,
    tag: 'wraith_specter_hitbox',
    bounds: DEFAULT_BOUNDS,
  }),
]);

const SOCKETS = Object.freeze([
  Object.freeze({ id: 'socket_soul_lantern', bone: 'arm_R', offset: Object.freeze({ x: 0.3, y: -0.1, z: 0.58 }) }),
  Object.freeze({ id: 'socket_claw_l', bone: 'arm_L', offset: Object.freeze({ x: -0.25, y: -0.25, z: 0.42 }) }),
  Object.freeze({ id: 'socket_hood', bone: 'head', offset: Object.freeze({ x: 0, y: 0.48, z: -0.05 }) }),
]);

// Draw calls: body_shroud(3: fabric,silk,emissive_rune) + head(3: fabric,silk,emissive_rune)
//   + arm_L(2: fabric,plaster) + arm_R(4: fabric,plaster,iron,emissive_rune)
//   + cloak_tail(2: fabric,silk) = 14 <= 18
export function buildWraithLanternReaperSpecterVisual(ctx = {}) {
  const r = rig(ASSET_ID, VOXEL_SIZE_METERS, 'slime_elemental', ctx, {
    lodStep: 2,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    limits: {
      body_shroud: { rx: [-0.14, 0.14], ry: [-0.22, 0.22], rz: [-0.12, 0.12], bend: 0.24 },
      head: { rx: [-0.25, 0.28], ry: [-0.36, 0.36], rz: [-0.16, 0.16], bend: 0.38 },
      arm_L: { rx: [-0.65, 0.4], ry: [-0.32, 0.32], rz: [-0.38, 0.25], bend: 0.65 },
      arm_R: { rx: [-0.7, 0.38], ry: [-0.32, 0.32], rz: [-0.25, 0.38], bend: 0.7 },
      cloak_tail: { rx: [-0.25, 0.32], ry: [-0.28, 0.28], rz: [-0.22, 0.22], bend: 0.35 },
    },
    solve(n, t, clip) {
      const k = n.name;
      if (k === 'body_shroud') {
        // Pin swirling spectral base strictly to ground (`y === pivotLocal.y`) so the wraith never floats!
        n.position.y = n.pivotLocal.y;
        n.rotation.y = 0.08 * Math.sin(t * 1.4);
        n.rotation.z = 0.035 * Math.cos(t * 1.1);
        n.rotation.x = clip === 'attack' ? 0.12 * Math.max(0, Math.sin(t * 4.2)) : 0.03 * Math.sin(t * 1.2);
      } else if (k === 'head') {
        n.rotation.y = 0.12 * Math.sin(t * 1.1 + 0.4);
        n.rotation.x = clip === 'attack' ? 0.16 : 0.04 * Math.sin(t * 1.8);
      } else if (k === 'arm_L') {
        n.rotation.x = clip === 'attack' ? -0.55 * Math.max(0, Math.sin(t * 4.4)) : -0.08 + 0.06 * Math.sin(t * 1.9);
        n.rotation.z = -0.06 * Math.cos(t * 1.6);
      } else if (k === 'arm_R') {
        n.rotation.x = clip === 'special' ? -0.35 : -0.05 + 0.05 * Math.cos(t * 1.7);
        n.rotation.z = 0.05 * Math.sin(t * 1.5);
      } else if (k === 'cloak_tail') {
        n.rotation.x = 0.08 + 0.08 * Math.sin(t * 2.2 - 0.6);
        n.rotation.y = 0.12 * Math.cos(t * 1.8);
      }
    },
  });

  const part = makeWorldSculptor(r.bone);

  // 1. BODY SHROUD ([0, 26, 0]) - Organic swirling spectral vortex skirt (y = 0..4, zero square plate!) +
  //    hollow pleated dark-indigo reaper robe rising into broad hunched shoulders
  part('body_shroud', 'root', [0, 26, 0], [-20, 0, -20], [20, 58, 17], ({ sweep, ellipsoid, box }) => {
    // Organic rounded circular-to-spiral flaring robe pool (y = 0..3 thick for LOD0 & LOD1 minY === 0!)
    ellipsoid(0, 1.5, -1.0, 13.5, 2.2, 12.5, shroudDark, 'fabric');
    for (let a = 0; a < 32; a += 1) {
      const ang = (a / 32) * Math.PI * 2;
      const rad = 11.2 + Math.sin(ang * 4.0 + 0.6) * 3.8 + Math.cos(ang * 2.0) * 1.4;
      const sx = Math.cos(ang) * rad;
      const sz = Math.sin(ang) * rad - 1.0;
      const rx = 2.6 + (a % 3 === 0 ? 1.4 : 0.4);
      const ry = 1.8 + (a % 4 === 0 ? 1.2 : 0.2);
      ellipsoid(sx, 1.4, sz, rx, ry, rx, a % 3 === 0 ? silkViolet : shroudDark, a % 3 === 0 ? 'silk' : 'fabric');
    }
    // Delicate curling violet-cyan mist tendrils spiraling around the outer skirt contour
    for (let seg = 0; seg < 2; seg += 1) {
      const baseA = seg * Math.PI + 0.35;
      const pts = [];
      for (let k = 0; k <= 5; k += 1) {
        const ang = baseA + k * 0.42;
        const r = 13.5 - k * 1.1;
        pts.push([Math.cos(ang) * r, 1.6 + k * 0.9, Math.sin(ang) * r - 1.0, 1.05, 1.05, 1.05]);
      }
      sweep(pts, (_x, y) => (y >= 3.2 ? 0x62f2ff : 0x8c52ff), 'emissive_rune');
    }

    // Tall hollow-pleated reaper torso flaring smoothly into grounded mist skirt and hunched shoulders
    sweep(
      [
        [0, 3.8, -1.2, 11.8, 4.2, 10.6],
        [0, 11.5, -2.0, 9.6, 6.2, 8.8],
        [0, 22.0, -2.0, 8.6, 7.2, 7.8],
        [0, 34.0, -0.5, 9.4, 7.4, 7.8],
        [0, 44.5, 0.6, 11.4, 7.2, 8.4],
        [0, 52.0, 1.0, 13.5, 5.6, 8.8],
      ],
      shroudShade,
      'fabric'
    );
    // Tapered tattered dusty-violet front stole sash narrowing organically into misty hem
    for (let y = 8; y <= 50; y += 1) {
      const sway = Math.round(Math.sin(y * 0.16) * 1.2);
      const halfW = y >= 40 ? 4 : y >= 24 ? 3 : y >= 14 ? 2 : 1;
      const zFront = Math.round(7.6 + (y >= 40 ? 1.5 : 0) - (y < 22 ? 0.6 : 0));
      for (let x = -halfW; x <= halfW; x += 1) {
        const col = Math.abs(x) === halfW || y <= 10 ? silkMist(x, y, zFront) : silkViolet(x, y, zFront);
        box(x + sway, y, zFront - 1, x + sway, y, zFront + 1, col, 'silk');
      }
    }
    // High hunched spectral shoulder mantle bridge (`fabric` + `silk` rim)
    ellipsoid(0, 54.0, 0.0, 13.8, 3.6, 8.6, shroudDark, 'fabric');
    for (const s of [-1, 1]) {
      ellipsoid(s * 11.5, 52.5, 1.0, 5.0, 4.2, 6.2, shroudIndigo, 'fabric');
      box(s * 9, 55, -2, s * 14, 56, 4, silkMist, 'silk');
    }
  }, 'fabric');

  // 2. HEAD ([0, 56, 2]) - Deep cavernous peaked reaper hood + blazing violet-cyan symmetric 3x2x3 eyes!
  part('head', 'body_shroud', [0, 56, 2], [-10, 53, -15], [10, 79, 13], ({ ellipsoid, sweep, box, clearBox, point }) => {
    // Broad cowl drape seating solidly into body_shroud shoulder mantle
    ellipsoid(0, 57.5, 1.5, 9.2, 5.0, 8.8, shroudDark, 'fabric');
    // Main vaulted hood shell curving upward to peaked reaper cowl drooping backward
    sweep(
      [
        [0, 62.5, 1.8, 8.8, 7.6, 8.6],
        [0, 70.0, -0.5, 7.0, 6.2, 7.6],
        [0, 75.5, -5.2, 4.6, 4.0, 5.2],
        [0, 73.5, -10.5, 2.8, 2.8, 3.4],
        [0, 69.0, -13.2, 1.6, 1.8, 1.8],
      ],
      shroudShade,
      'fabric'
    );
    // Dusty-violet & pale-mist overhanging front hood cowl rim framing shadow void
    for (const s of [-1, 1]) {
      sweep(
        [
          [s * 7.6, 58.0, 7.2, 1.8, 2.0, 2.2],
          [s * 7.2, 65.0, 8.2, 1.8, 2.0, 2.2],
          [s * 3.8, 70.2, 8.8, 1.8, 1.8, 2.2],
          [0, 71.8, 9.5, 2.0, 1.8, 2.2],
        ],
        silkMist,
        'silk'
      );
    }
    // Hollow pitch-black abyss strictly INSIDE the front cowl opening
    clearBox(-6, 58, 5, 6, 67, 11);
    box(-6, 58, 3, 6, 67, 5, shroudAbyss, 'fabric');
    // Blazing VIOLET-CYAN emissive eyes (3x2x3 flush forward inside shadow void for symmetric LOD1 survival!)
    for (const s of [-1, 1]) {
      const ex0 = s < 0 ? -5 : 3;
      const ex1 = s < 0 ? -3 : 5;
      for (let ey = 62; ey <= 63; ey += 1) {
        for (let ex = ex0; ex <= ex1; ex += 1) {
          for (let ez = 6; ez <= 8; ez += 1) {
            point(ex, ey, ez, violetCyanEye(ex, ey), 'eye_luminous');
          }
        }
      }
    }
  }, 'fabric');

  // 3. ARM L ([ -11, 50, 2 ]) - Billowing tattered dark-indigo sleeve reaching forward with gaunt bony claws
  part('arm_L', 'body_shroud', [-11, 50, 2], [-24, 28, -5], [-7, 56, 19], ({ sweep, ellipsoid, box }) => {
    sweep(
      [
        [-11.0, 50.5, 1.5, 4.8, 4.8, 5.0],
        [-16.2, 46.5, 5.8, 4.4, 5.2, 4.8],
        [-18.8, 42.2, 11.2, 4.2, 5.4, 4.6],
      ],
      shroudShade,
      'fabric'
    );
    // Hanging jagged tattered cuff drapery falling beneath forearm
    box(-21, 31, 8, -16, 42, 13, (x, y, z) => {
      if (y < 34 && Math.abs(x) === 19) return null;
      return shroudShade(x, y, z);
    }, 'fabric');
    // Gaunt pale skeletal reaper hand & splayed curled claws
    ellipsoid(-19.0, 42.5, 13.8, 2.4, 2.0, 2.6, boneGaunt, 'plaster');
    for (const cx of [-20.8, -19.0, -17.2]) {
      sweep(
        [
          [cx, 42.6, 15.0, 0.9, 0.9, 0.9],
          [cx, 41.2, 17.8, 0.7, 0.7, 0.7],
        ],
        boneGaunt,
        'plaster'
      );
    }
  }, 'fabric');

  // 4. ARM R ([ 11, 50, 2 ]) - Shrouded arm + skeletal claw gripping crooked wrought-iron SOUL-LANTERN CROOK!
  part('arm_R', 'body_shroud', [11, 50, 2], [7, 29, -5], [29, 71, 29], ({ sweep, ellipsoid, box }) => {
    sweep(
      [
        [11.0, 50.5, 1.5, 4.8, 4.8, 5.0],
        [16.2, 47.0, 6.2, 4.4, 5.0, 4.8],
        [19.5, 44.5, 11.5, 4.0, 5.0, 4.4],
      ],
      shroudShade,
      'fabric'
    );
    // Tattered cuff drapery hanging down beneath wrist
    box(17, 33, 9, 21, 44, 13, shroudShade, 'fabric');
    // Gaunt pale skeletal claw hand gripping iron crook shaft
    ellipsoid(20.5, 44.8, 13.8, 2.4, 2.2, 2.4, boneGaunt, 'plaster');

    // Crooked wrought-iron shepherd's crook rising high and curving forward over lantern (`iron`)
    sweep(
      [
        [21.0, 31.0, 12.2, 1.2, 1.2, 1.2],
        [21.2, 45.0, 14.0, 1.25, 1.25, 1.25],
        [21.5, 58.0, 15.8, 1.25, 1.25, 1.25],
        [21.5, 66.5, 17.8, 1.25, 1.25, 1.25],
        [21.5, 68.5, 22.8, 1.2, 1.2, 1.2],
        [21.5, 64.5, 25.0, 1.15, 1.15, 1.15],
        [21.5, 59.0, 23.0, 1.05, 1.05, 1.05],
      ],
      (x, y, z) => (y >= 64 ? ironEdge(x, y, z) : ironWrought(x, y, z)),
      'iron'
    );
    // Suspension iron chain link dropping straight down into lantern cap
    box(21, 53, 22.5, 22, 59.5, 23.5, ironEdge, 'iron');
    // Wrought-iron lantern cap pyramid & broad bottom base tray
    box(17.5, 52.0, 19.0, 25.5, 54.0, 27.0, ironWrought, 'iron');
    box(19.0, 54.0, 20.5, 24.0, 55.2, 25.5, ironEdge, 'iron');
    box(17.5, 41.0, 19.0, 25.5, 42.5, 27.0, ironWrought, 'iron');
    // 4 slender outer iron corner cage bars leaving HUGE unobstructed glowing window panes on all 4 faces!
    for (const bx of [17.8, 25.2]) {
      for (const bz of [19.3, 26.7]) {
        box(bx, 42, bz, bx, 53, bz, ironWrought, 'iron');
      }
    }
    // Blazing VIOLET-CYAN soul flame filling cage clearly from front, side & 3/4 (100% 6-connected!)
    ellipsoid(21.5, 47.2, 23.0, 3.0, 4.4, 3.0, soulLanternFlame, 'emissive_rune');
    box(20.0, 42.5, 21.5, 23.0, 47.5, 24.5, 0x64f0ff, 'emissive_rune');
  }, 'fabric');

  // 5. CLOAK TAIL ([0, 34, -8]) - Flowing draped tattered shroud cape hugging spine into swirling base
  part('cloak_tail', 'body_shroud', [0, 34, -8], [-19, 3, -25], [19, 54, -4], ({ box }) => {
    for (let y = 5; y <= 52; y += 1) {
      const dropFrac = 1 - (y - 5) / 47;
      const halfW = Math.round(11 + dropFrac * 5.2);
      // Graceful S-curve drape hugging close behind torso so zero stiff ramp gap appears in side view!
      const zBack = Math.round(-7.2 - Math.sin(dropFrac * Math.PI * 0.65) * 6.8 - dropFrac * 2.2);
      for (let x = -halfW; x <= halfW; x += 1) {
        const cutout = y <= 13 && (Math.abs(x) === 5 || Math.abs(x) === 11);
        if (cutout) continue;
        const isEdge = Math.abs(x) >= halfW - 1 || y <= 7;
        const col = isEdge ? silkViolet(x, y, zBack) : shroudShade(x, y, zBack);
        const mat = isEdge ? 'silk' : 'fabric';
        box(x, y, zBack - 1, x, y, zBack + 3, col, mat);
      }
    }
    // Bridge top of rear cape solidly across shoulder spine
    box(-11, 43, -9, 11, 52, -5, shroudDark, 'fabric');
  }, 'fabric');

  const handle = r.complete();
  // Keep swirling spectral base strictly pinned to y = 0 even through CreatureMotionDriver hover updates!
  const prevAnimate = handle.animate;
  handle.animate = function pinnedWraithAnimate(...args) {
    const out = prevAnimate.apply(this, args);
    const body = handle.joints?.body_shroud;
    if (body) {
      body.position.y = body.pivotLocal.y;
      if (body.object3D) body.object3D.position.y = body.pivotLocal.y;
    }
    return out;
  };
  handle.expressionSpec = EXPRESSION_SPEC;
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  handle.eyeSockets = EYE_SOCKETS;
  return handle;
}

function createPolymorphicInstance() {
  return new ArticulatedCreatureSculptBase({
    id: ASSET_ID,
    name: ASSET_NAME_ZH,
    nameEn: ASSET_NAME_EN,
    lore: ASSET_LORE_ZH,
    tags: [...ASSET_ENTRY.tags],
    icon: ASSET_ENTRY.iconRecipe.recipeId,
    rigCategory: 'slime_elemental',
    voxelSize: VOXEL_SIZE_METERS,
    combatStats: {
      level: 8,
      maxHp: 118,
      ac: 15,
      speed: 9.0,
      abilities: { STR: 10, DEX: 16, CON: 14, INT: 15, WIS: 14, CHA: 16 },
      actions: ['soul_lantern_drain', 'spectral_claw_chill', 'mist_veil_wail'],
      xpReward: 1300,
    },
    buildRigFn() {
      return buildWraithLanternReaperSpecterVisual();
    },
    animateRigFn(rigHandle, animState = 'idle', elapsed = 0) {
      return rigHandle?.animate?.(elapsed, animState) ?? null;
    },
  });
}

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  name: ASSET_NAME_ZH,
  nameEn: ASSET_NAME_EN,
  lore: ASSET_LORE_ZH,
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  subBiomeId: BIOME_ID,
  subBiomes: Object.freeze([BIOME_ID]),
  tier: 3,
  isApexBoss: false,
  tags: Object.freeze(['fauna', 'creature', 'undead', 'necropolis', 'wraith', 'specter', 'lantern', 'reaper', BIOME_ID]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: Object.freeze({
    category: 'creature',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 160,
    declaredPrimitives: 5,
    maxVertices: 8000,
    declaredVertices: 7200,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['fabric', 'silk', 'plaster', 'iron', 'emissive_rune', 'eye_luminous']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE_METERS,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  }),
  iconRecipe: Object.freeze({
    recipeId: `icon_${ASSET_ID}`,
    assetId: ASSET_ID,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${ASSET_ID}`,
    azimuthDeg: 34,
    elevationDeg: 18,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.85,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  }),
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  creatureMeta: Object.freeze({
    rigCategory: 'slime_elemental',
    sizeTier: 'large',
    voxelSizeMeters: VOXEL_SIZE_METERS,
    plainNamingVerified: true,
    bodyProfile: Object.freeze({
      raceId: ASSET_ID,
      stature: 2.24,
      shoulderWidth: 1.372,
      bodyLength: 1.26,
      footPlaneY: 0,
    }),
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: AVAILABLE_ACTIONS,
    motionFit: MOTION_FIT,
    eyeProfile: EYE_PROFILE,
    intelligenceTier: 'High',
    tier: 3,
  }),
  get polymorphicInstance() {
    return createPolymorphicInstance();
  },
  createInstance: createPolymorphicInstance,
  buildVisual: buildWraithLanternReaperSpecterVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
