/**
 * @file src/content/packs/fauna/insectoid_and_arachnid_swarm/crt_desert_gilded_amber_mantis.js
 * Predatory canyon insectoid monster for `amber_canyon_badlands`:
 *   Gilded Amber Scythe-Mantis (~1.38m wide x 1.65m tall x 2.15m long).
 *
 * Sculptural anatomy:
 * - Elevated amber-and-jade armored prothorax (`torso`) sweeping cleanly into a
 *   broad leaf-flared curved abdomen (`abdomen`) rimmed with gilded bronze
 *   tergite plates and twin tapered rear cerci prongs.
 * - Glossy iridescent emerald-gold folded wing-cases (`wing_l`, `wing_r`,
 *   `glaze`) veined in amber-gold arcing tightly along the abdomen.
 * - Iconic triangular faceted mantis head (`head`) crowned with two bulbous
 *   amber compound eyes (`emissive_rune`, 3+ vox symmetric), three golden
 *   ocelli forehead jewels, sharp bronze mandibles, and sweeping curved
 *   golden whip antennae (`brass`).
 * - Folded Z-shaped raptorial scythe forelimbs (`arm_l`, `arm_r`) featuring
 *   broad emerald femurs lined with serrated golden spines and hooked curved
 *   metallic-amber scythe blades (`brass`).
 * - Four splayed angular walking legs (`leg_ml`, `leg_mr`, `leg_bl`, `leg_br`)
 *   ending in 3-vox-thick claw-tarsi grounded solidly at `y = 0..2` (`minY === 0`
 *   at both LOD0 and LOD1).
 * - Pure JS (zero `three` imports), explicit canonical `materialKeys` passed
 *   directly to `new VoxelCraftGrid(...)`, 6-connected bones, `drawCalls <= 18`.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { createDefaultHumanoidExpressionSpec } from '../../shared/FacialExpressionContract.js';

export const ASSET_ID = 'crt_desert_gilded_amber_mantis';
export const BIOME_ID = 'amber_canyon_badlands';
const ASSET_NAME_ZH = '鎏金琥珀镰刀螳螂';
const ASSET_NAME_EN = 'Gilded Amber Scythe-Mantis';
const ASSET_LORE_ZH =
  '潜伏于琥珀峡谷赤砂岩缝间的巨型翡翠鎏金螳螂，倒三角复眼散发暖金辉光，前肢特化为锯齿青铜镰刃，展开双翅时如一道掠过荒原的翠金闪电。';

const VOXEL_SIZE_METERS = 0.025;

const EXPLICIT_MATERIAL_KEYS = Object.freeze([
  'scale',
  'brass',
  'glaze',
  'emissive_rune',
  'eye_luminous',
]);
const ALLOWED_MATS = new Set(EXPLICIT_MATERIAL_KEYS);

const evenLo = (v) => Math.floor(v) & ~1;

function checkMat(matKey, fallback) {
  const k = matKey ?? fallback;
  if (!ALLOWED_MATS.has(k)) {
    throw new RangeError(`Disallowed material "${String(matKey)}" in ${ASSET_ID}`);
  }
  return k;
}

function makeWorldSculptor(boneFn) {
  boneFn('root', null, [0, 0, 0]);
  return (name, parent, pivot, loRaw, hiRaw, drawFn, defaultMat = 'scale') => {
    const safeDef = checkMat(defaultMat);
    const lo = [evenLo(loRaw[0]), evenLo(loRaw[1]), evenLo(loRaw[2])];
    const hi = [Math.ceil(hiRaw[0]), Math.ceil(hiRaw[1]), Math.ceil(hiRaw[2])];
    const dims = [hi[0] - lo[0] + 1, hi[1] - lo[1] + 1, hi[2] - lo[2] + 1];
    const anchor = [pivot[0] - lo[0], pivot[1] - lo[1], pivot[2] - lo[2]];

    boneFn(name, parent, pivot, dims, anchor, (g) => {
      const src = new VoxelCraftGrid(dims[0], dims[1], dims[2], {
        voxelSizeMeters: VOXEL_SIZE_METERS,
        materialKeys: [...EXPLICIT_MATERIAL_KEYS],
      });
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
        if (c != null) src.set(ix - ox, iy - oy, iz - oz, c, checkMat(mat, safeDef));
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
              if (c != null) src.set(x - ox, y - oy, z - oz, c, mk);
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
                if (c != null) src.set(x - ox, y - oy, z - oz, c, mk);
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
          const steps = Math.max(2, Math.ceil(dist * 2.8));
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

      drawFn({ g: src, point, box, ellipsoid, sweep });
      src.pruneFloatingVoxels({ policy: 'largest_component' });

      g.materialKeys = [...src.materialKeys];
      g._matIndexByKey = new Map(g.materialKeys.map((k, idx) => [k, idx + 1]));
      g.cells.set(src.cells);
    });
  };
}

// Desert amber-and-jade canyon mantis palette
const jadeDeep = paint('scale', 0x164a38, { variance: 0.07 });
const jadeMid = paint('scale', 0x267554, { variance: 0.08 });
const jadeBright = paint('scale', 0x4ca66d, { variance: 0.07 });
const jadeRim = paint('scale', 0x86c779, { variance: 0.06 });
const amberDark = paint('scale', 0x7d4514, { variance: 0.07 });
const amberMid = paint('scale', 0xc97b22, { variance: 0.08 });
const amberGold = paint('metal', 0xe8b238, { variance: 0.06 });
const bronzeEdge = paint('metal', 0x99651f, { variance: 0.06 });
const bladeCream = paint('metal', 0xf2d980, { variance: 0.04 });
const wingEmerald = paint('glaze', 0x1f694d, { variance: 0.06 });
const wingTeal = paint('glaze', 0x3a946b, { variance: 0.07 });
const wingGold = paint('glaze', 0xdba130, { variance: 0.05 });

function carapaceShade(x, y, z) {
  const seg = Math.sin(z * 0.45 + y * 0.18);
  const edge = Math.abs(x) >= 6 || y >= 48;
  if (edge && seg > 0.2) return amberMid(x, y, z);
  if (seg < -0.58) return jadeDeep(x, y, z);
  if (y >= 34 || seg > 0.42) return jadeBright(x, y, z);
  return jadeMid(x, y, z);
}

function abdomenShade(x, y, z) {
  const band = Math.floor((z + 48) / 5) % 2;
  const distEdge = Math.abs(x);
  if (distEdge >= 9.5) return amberMid(x, y, z);
  if (y <= 22) return amberDark(x, y, z);
  if (band === 0) return distEdge >= 5 ? jadeBright(x, y, z) : jadeMid(x, y, z);
  return jadeDeep(x, y, z);
}

function legShade(x, y, z) {
  if (y <= 3) return amberDark(x, y, z);
  if ((y >= 20 && y <= 26) || y <= 8) return amberMid(x, y, z);
  const ring = Math.sin(y * 0.55 + z * 0.25);
  if (ring > 0.45) return jadeBright(x, y, z);
  if (ring < -0.45) return jadeDeep(x, y, z);
  return jadeMid(x, y, z);
}

function wingCaseColor(x, y, z) {
  const vein = Math.sin((z + 10) * 0.38 - y * 0.25);
  const nearEdge = y <= 26.5 || z <= -35.5 || Math.abs(x) >= 12.2;
  if (nearEdge) return wingGold(x, y, z);
  if (vein > 0.72) return wingTeal(x, y, z);
  if (vein < -0.35) return wingEmerald(x, y, z);
  return wingTeal(x, y, z);
}

function amberCompoundEye(x, y, z) {
  const ax = Math.abs(x);
  if (y >= 55 && z >= 16 && ax >= 9) return 0xfff3a8;
  if (y === 53 && z >= 17 && ax >= 9) return 0x5c2c08;
  if (z >= 15.5) return 0xffb830;
  return 0xc96910;
}

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'insectoid_mantid',
  archetype: 'arachnid',
  intelligenceTier: 'Instinct',
  dignityTier: 'ApexPredator',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Compound',
  nocturnalDilate: false,
  nightGlow: 0.72,
  moodTint: Object.freeze([1.0, 0.76, 0.22]),
});
export const eyeProfile = EYE_PROFILE;

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.3125, 0.0375, 0.0125]),
      max: Object.freeze([-0.1625, 0.1875, 0.1625]),
    }),
    center: Object.freeze([-0.2375, 0.1125, 0.0875]),
    facing: Object.freeze([-0.35, 0.1, 0.93]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'GlowingCore',
    irisHex: '#ffb830',
    eyelidHex: '#7d4514',
    nocturnal: false,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.1625, 0.0375, 0.0125]),
      max: Object.freeze([0.3125, 0.1875, 0.1625]),
    }),
    center: Object.freeze([0.2375, 0.1125, 0.0875]),
    facing: Object.freeze([0.35, 0.1, 0.93]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'GlowingCore',
    irisHex: '#ffb830',
    eyelidHex: '#7d4514',
    nocturnal: false,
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
      lashHex: '#5c2c08',
      eyelidHex: '#267554',
    },
    mouth: {
      bone: 'head',
      lipHex: '#c97b22',
      backingHex: '#2a1808',
    },
    overlays: {
      eyeGlow01: 0.72,
      eyeGlowHex: '#ffb830',
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'attack',
  'special',
  'roar',
  'hit_flinch',
  'stagger',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'crustacean_arachnid',
  anatomicalPreset: 'mantid',
  bendSign: 1,
  attackStyle: 'spider_fang_stab',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['ambush_sway', 'clean_scythes']),
  idle: 'forage',
  strideHz: 1.45,
  sway: 0.08,
  lateral: 0.055,
  counter: 0.1,
  breathHz: 0.42,
  breath: 0.015,
  curiosity: 0.3,
  windup: 0.34,
  strike: 0.12,
  recovery: 0.42,
});

export const MOTION_FIT = undefined;

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    key: 'amber_canyon_scythe_mantis',
    look: Object.freeze({
      familyId: 'gilded_amber_mantis',
      rank: 'elite',
      form: 'desert_jade_gold_mantis',
      regional: BIOME_ID,
    }),
    structuralSummary:
      'Elevated jade-and-amber canyon mantis with triangular faceted head, bulbous glowing amber compound eyes, serrated golden raptorial scythes, iridescent emerald-gold wing-cases, and leaf-flared abdomen.',
  }),
]);

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.7625, y: 0, z: -1.075 }),
  max: Object.freeze({ x: 0.7625, y: 1.65, z: 1.075 }),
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
    tag: 'desert_mantis_hitbox',
    bounds: DEFAULT_BOUNDS,
  }),
]);

const SOCKETS = Object.freeze([
  Object.freeze({ id: 'socket_scythe_l', bone: 'arm_l', offset: Object.freeze({ x: -0.18, y: -0.58, z: 0.65 }) }),
  Object.freeze({ id: 'socket_scythe_r', bone: 'arm_r', offset: Object.freeze({ x: 0.18, y: -0.58, z: 0.65 }) }),
  Object.freeze({ id: 'socket_head_eyes', bone: 'head', offset: Object.freeze({ x: 0, y: 0.12, z: 0.12 }) }),
]);

// Draw calls: torso(2: scale,brass) + abdomen(2: scale,brass) + head(3: scale,brass,emissive_rune)
//   + wing_l(1: glaze) + wing_r(1: glaze) + arm_l(2: scale,brass) + arm_r(2: scale,brass)
//   + leg_ml/mr/bl/br(4 x 1: scale) = 17 <= 18
export function buildGildedAmberMantisVisual(ctx = {}) {
  const r = rig(ASSET_ID, VOXEL_SIZE_METERS, 'arachnid', ctx, {
    lodStep: 2,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    limits: {
      torso: { rx: [-0.26, 0.28], ry: [-0.32, 0.32], rz: [-0.18, 0.18], bend: 0.42 },
      abdomen: { rx: [-0.22, 0.24], ry: [-0.28, 0.28], rz: [-0.16, 0.16], bend: 0.36 },
      head: { rx: [-0.36, 0.36], ry: [-0.65, 0.65], rz: [-0.26, 0.26], bend: 0.72 },
      wing_l: { rx: [-0.28, 0.28], ry: [-0.48, 0.18], rz: [-0.55, 0.18], bend: 0.62 },
      wing_r: { rx: [-0.28, 0.28], ry: [-0.18, 0.48], rz: [-0.18, 0.55], bend: 0.62 },
      arm_l: { rx: [-0.95, 0.45], ry: [-0.28, 0.36], rz: [-0.32, 0.24], bend: 0.98 },
      arm_r: { rx: [-0.95, 0.45], ry: [-0.36, 0.28], rz: [-0.24, 0.32], bend: 0.98 },
      leg_ml: { rx: [-0.36, 0.36], ry: [-0.24, 0.24], rz: [-0.22, 0.22] },
      leg_mr: { rx: [-0.36, 0.36], ry: [-0.24, 0.24], rz: [-0.22, 0.22] },
      leg_bl: { rx: [-0.36, 0.36], ry: [-0.24, 0.24], rz: [-0.22, 0.22] },
      leg_br: { rx: [-0.36, 0.36], ry: [-0.24, 0.24], rz: [-0.22, 0.22] },
    },
    solve(n, t, clip) {
      const k = n.name;
      if (k === 'torso') {
        n.rotation.z = 0.05 * Math.sin(t * 1.45);
        n.rotation.x = clip === 'attack' ? 0.16 * Math.sin(t * 5.2) : clip === 'roar' ? -0.18 : 0.03 * Math.cos(t * 1.8);
      } else if (k === 'abdomen') {
        n.rotation.x = clip === 'roar' || clip === 'special' ? -0.16 : 0.04 * Math.sin(t * 2.2);
        n.rotation.y = 0.09 * Math.sin(t * 1.45);
      } else if (k === 'head') {
        n.rotation.y = clip === 'attack' ? 0 : 0.28 * Math.sin(t * 1.3);
        n.rotation.x = clip === 'attack' ? 0.18 : 0.06 * Math.cos(t * 2.1);
      } else if (k === 'wing_l' || k === 'wing_r') {
        const s = k === 'wing_l' ? -1 : 1;
        if (clip === 'roar' || clip === 'special') {
          n.rotation.y = s * (-0.34 - 0.12 * Math.sin(t * 9.0));
          n.rotation.z = s * (-0.28 - 0.08 * Math.sin(t * 9.0));
        } else if (clip === 'attack') {
          n.rotation.z = s * -0.22;
        } else {
          n.rotation.z = s * (-0.03 * Math.sin(t * 2.0));
        }
      } else if (k === 'arm_l' || k === 'arm_r') {
        const s = k === 'arm_l' ? -1 : 1;
        if (clip === 'attack') {
          n.rotation.x = -0.78 * Math.max(0, Math.sin(t * 5.6 + (s < 0 ? 0.18 : 0)));
          n.rotation.z = s * 0.16;
        } else if (clip === 'roar' || clip === 'special') {
          n.rotation.x = -0.46;
          n.rotation.z = s * -0.26;
        } else {
          n.rotation.x = -0.06 + 0.05 * Math.sin(t * 1.8);
          n.rotation.z = s * 0.04 * Math.sin(t * 1.45);
        }
      } else if (k.startsWith('leg_')) {
        const isPairA = k === 'leg_ml' || k === 'leg_br';
        const phase = isPairA ? 0 : Math.PI;
        if (clip === 'walk' || clip === 'run' || clip === 'prowl') {
          const amp = clip === 'run' ? 0.28 : 0.16;
          n.rotation.x = amp * Math.sin(t * (clip === 'run' ? 6.5 : 4.2) + phase);
        } else {
          n.rotation.x = 0;
        }
      }
    },
  });

  const part = makeWorldSculptor(r.bone);

  // 1. TORSO / ELEVATED PROTHORAX (2 drawCalls: scale + brass)
  part('torso', 'root', [0, 27, -4], [-12, 20, -12], [12, 52, 16], ({ sweep, ellipsoid, box }) => {
    // Mesothorax hip hub anchoring abdomen, wings & 4 walking legs
    ellipsoid(0, 27, -4, 6.8, 5.2, 7.6, carapaceShade, 'scale');
    // Iconic slender elevated mantis prothorax neck soaring up-forward
    sweep(
      [
        [0, 27, -3, 5.6, 4.6, 5.6],
        [0, 34, 2, 4.5, 4.2, 4.6],
        [0, 41, 7, 4.8, 4.4, 4.8],
        [0, 47, 11, 5.4, 4.6, 5.0],
        [0, 50, 12.5, 4.2, 3.8, 4.0],
      ],
      carapaceShade,
      'scale'
    );
    // Broadened flanged golden-rimmed mantis shield pronotum collar behind raptorial arms
    ellipsoid(0, 43.5, 8.5, 7.2, 3.4, 5.2, jadeBright, 'scale');
    for (const s of [-1, 1]) {
      sweep(
        [
          [s * 4.5, 46, 11, 1.8, 1.5, 2.0],
          [s * 7.6, 43, 8.5, 1.8, 1.6, 2.2],
          [s * 6.0, 38, 4.5, 1.4, 1.4, 2.0],
        ],
        amberGold,
        'brass'
      );
    }
    // Dorsal golden carina keel & intersegmental bronze armor bands
    sweep(
      [
        [0, 31, -2, 1.5, 1.6, 2.0],
        [0, 39, 3.5, 1.4, 1.5, 2.0],
        [0, 47, 8, 1.5, 1.5, 1.8],
      ],
      bronzeEdge,
      'brass'
    );
    // Ventral gilded sternal chest plates
    box(-3, 22, -6, 3, 25, 0, bronzeEdge, 'brass');
    ellipsoid(0, 29, -5.5, 5.2, 2.8, 5.6, amberGold, 'brass');
  }, 'scale');

  // 2. ABDOMEN (2 drawCalls: scale leaf-flared plates + brass gilded trim & twin cerci)
  part('abdomen', 'torso', [0, 27, -6], [-16, 18, -46], [16, 42, -2], ({ sweep, ellipsoid }) => {
    sweep(
      [
        [0, 27, -6, 5.8, 4.8, 5.4],
        [0, 25, -14, 8.6, 5.2, 6.8],
        [0, 26, -24, 12.2, 5.4, 7.6],
        [0, 29.5, -34, 9.8, 4.6, 6.2],
        [0, 34, -41, 5.2, 3.4, 4.6],
        [0, 36.5, -44.5, 2.4, 2.0, 2.8],
      ],
      abdomenShade,
      'scale'
    );
    // Flared orchid-mantis scalloped gilded side-lobes along widest tergites
    for (const [lz, lx, ly, lr] of [
      [-15, 9.5, 25, 3.0],
      [-23, 13.0, 26, 3.6],
      [-31, 11.2, 29, 3.2],
      [-38, 6.6, 33, 2.2],
    ]) {
      for (const s of [-1, 1]) {
        ellipsoid(s * lx, ly, lz, lr, 1.5, 2.8, amberGold, 'brass');
      }
      // Subtle golden cross-band chevron
      sweep([[-lx * 0.7, ly + 4.4, lz, 1.2, 1.0, 1.4], [0, ly + 5.2, lz + 1, 1.5, 1.1, 1.5], [lx * 0.7, ly + 4.4, lz, 1.2, 1.0, 1.4]], bronzeEdge, 'brass');
    }
    // Twin sharp rear cerci sensor prongs (2 vox thick for LOD1 survival!)
    for (const s of [-1, 1]) {
      sweep(
        [
          [s * 1.6, 36.5, -43.5, 1.2, 1.2, 1.2],
          [s * 3.8, 39.2, -46.0, 1.0, 1.0, 1.0],
        ],
        bladeCream,
        'brass'
      );
    }
  }, 'scale');

  // 3. WING CASES / TEGMINA (2 x 1 drawCall: glossy emerald-gold glaze)
  for (const [wname, s] of [
    ['wing_l', -1],
    ['wing_r', 1],
  ]) {
    const x0 = Math.min(s * 2, s * 16);
    const x1 = Math.max(s * 2, s * 16);
    part(wname, 'torso', [s * 4, 30, -8], [x0, 24, -42], [x1, 40, -2], ({ sweep, ellipsoid }) => {
      // Thick curved glossy tegmina shell hugging upper abdomen flank
      sweep(
        [
          [s * 4.2, 30.5, -6, 2.8, 2.4, 3.6],
          [s * 6.5, 31.5, -14, 3.8, 2.6, 5.2],
          [s * 8.2, 32.5, -24, 4.4, 2.4, 5.8],
          [s * 6.8, 34.5, -33, 3.6, 2.0, 5.0],
          [s * 4.2, 36.5, -39, 2.2, 1.6, 3.2],
        ],
        wingCaseColor,
        'glaze'
      );
      // Slight raised dorsal wing-ridge overlap bridging cleanly to torso hip
      ellipsoid(s * 3.8, 30.5, -8, 2.6, 2.4, 4.0, wingGold, 'glaze');
    }, 'glaze');
  }

  // 4. HEAD (3 drawCalls: scale triangular skull + brass mandibles/antennae + emissive_rune compound eyes)
  part('head', 'torso', [0, 49, 12], [-18, 42, -4], [18, 66, 24], ({ sweep, ellipsoid, box }) => {
    // Classic inverted-triangle faceted praying-mantis cranium
    sweep(
      [
        [0, 44.5, 16.5, 2.8, 2.6, 2.8],
        [0, 49.0, 15.0, 5.0, 3.6, 4.0],
        [0, 53.0, 14.0, 8.2, 3.8, 4.4],
      ],
      (x, y, z) => (y >= 54 ? jadeBright(x, y, z) : (y <= 47 ? jadeDeep(x, y, z) : jadeMid(x, y, z))),
      'scale'
    );
    // Solid neck collar socket linking cleanly into torso top
    ellipsoid(0, 49.5, 12.2, 4.2, 3.6, 3.6, jadeDeep, 'scale');
    // Outer jade orbital socket frames backing the bulbous eyes
    for (const s of [-1, 1]) {
      ellipsoid(s * 7.8, 53.5, 13.8, 3.2, 3.2, 3.0, jadeRim, 'scale');
    }

    // Twin HUGE bulbous golden-amber COMPOUND EYES (`emissive_rune`, symmetric & 3+ vox deep!)
    for (const s of [-1, 1]) {
      ellipsoid(s * 9.5, 53.6, 15.2, 3.0, 3.1, 3.0, amberCompoundEye, 'eye_luminous');
      // Extra symmetric front-corner facet guarantee for LOD1 2x2 pooling
      box(s < 0 ? -11 : 9, 53, 16, s < 0 ? -9 : 11, 55, 17, amberCompoundEye, 'eye_luminous');
    }
    // Three tiny luminous golden ocelli jewels on forehead crest
    box(-2, 55, 17, -1, 56, 18, () => 0xfff3a8, 'emissive_rune');
    box(1, 55, 17, 2, 56, 18, () => 0xfff3a8, 'emissive_rune');
    box(-1, 56, 17, 1, 57, 18, () => 0xffd24c, 'emissive_rune');

    // Fierce sharp downward-curving bronze-gold mandibles & mouth palps
    for (const s of [-1, 1]) {
      sweep(
        [
          [s * 2.4, 46.0, 16.5, 1.3, 1.4, 1.4],
          [s * 1.4, 43.2, 18.0, 1.1, 1.3, 1.2],
        ],
        bladeCream,
        'brass'
      );
      // Long sweeping curved golden whip antennae (thickened for 6-connected LOD1 survival!)
      sweep(
        [
          [s * 3.0, 55.0, 14.8, 1.75, 1.75, 1.75],
          [s * 6.5, 59.8, 14.0, 1.65, 1.65, 1.65],
          [s * 11.2, 63.8, 9.0, 1.55, 1.55, 1.55],
          [s * 14.8, 64.6, 1.0, 1.45, 1.45, 1.45],
        ],
        amberGold,
        'brass'
      );
    }
  }, 'scale');

  // 5. RAPTORIAL SCYTHE FORELIMBS (`arm_l`, `arm_r`, 2 x 2 drawCalls: scale + brass serrated scythes)
  for (const [aname, s] of [
    ['arm_l', -1],
    ['arm_r', 1],
  ]) {
    const x0 = Math.min(s * 2, s * 22);
    const x1 = Math.max(s * 2, s * 22);
    part(aname, 'torso', [s * 5, 44, 11], [x0, 14, 8], [x1, 48, 40], ({ sweep, ellipsoid, box }) => {
      // Shoulder coxa thrusting down-forward from prothorax collar
      sweep(
        [
          [s * 5.0, 44.0, 11.0, 2.8, 2.8, 2.8],
          [s * 9.5, 36.0, 16.5, 2.4, 2.5, 2.5],
          [s * 11.5, 29.0, 20.0, 2.8, 2.6, 2.8],
        ],
        (x, y, z) => (y <= 32 ? amberMid(x, y, z) : jadeMid(x, y, z)),
        'scale'
      );
      // Broad muscular serrated emerald-and-gold femur blade thrust sharply up-forward
      sweep(
        [
          [s * 11.5, 29.0, 20.0, 2.8, 3.0, 2.8],
          [s * 13.0, 34.5, 25.5, 2.6, 3.8, 3.0],
          [s * 13.5, 39.5, 31.5, 2.4, 3.2, 2.6],
        ],
        (x, y, z) => (y >= 36 ? jadeBright(x, y, z) : jadeDeep(x, y, z)),
        'scale'
      );
      // Raised gilded elbow-boss plate
      ellipsoid(s * 13.5, 39.8, 31.2, 2.6, 2.4, 2.4, amberGold, 'brass');
      // Four sharp serrated pale-gold ventral spine teeth along the inner femur ridge!
      for (const [sy, sz, h] of [
        [28.5, 23.0, 3.0],
        [31.5, 26.0, 3.5],
        [34.0, 28.8, 3.0],
        [36.2, 31.5, 2.4],
      ]) {
        box(s * 12.2 - 1, sy - h, sz - 0.5, s * 12.2 + 1, sy + 1, sz + 1.0, bladeCream, 'brass');
      }
      // Razor-curved hooked metallic-amber SCYTHE TIBIA sweeping down & forward-inward!
      sweep(
        [
          [s * 13.5, 38.8, 32.0, 1.9, 2.0, 2.0],
          [s * 13.8, 31.5, 36.2, 1.7, 1.8, 1.9],
          [s * 12.6, 23.5, 37.5, 1.5, 1.6, 1.7],
          [s * 11.4, 18.0, 34.0, 1.25, 1.35, 1.4],
          [s * 10.6, 16.5, 29.5, 1.0, 1.1, 1.1],
        ],
        (x, y, z) => (y <= 25 ? bladeCream(x, y, z) : amberGold(x, y, z)),
        'brass'
      );
    }, 'scale');
  }

  // 6. FOUR SPLAYED WALKING LEGS (`leg_ml/mr/bl/br`, 4 x 1 drawCall: scale, grounded y = 0..2!)
  const legSpecs = [
    { name: 'leg_ml', s: -1, hipZ: -2, kneeX: -17, kneeY: 25, kneeZ: 4, footX: -24, footZ: 10 },
    { name: 'leg_mr', s: 1, hipZ: -2, kneeX: 17, kneeY: 25, kneeZ: 4, footX: 24, footZ: 10 },
    { name: 'leg_bl', s: -1, hipZ: -7, kneeX: -18, kneeY: 26, kneeZ: -16, footX: -26, footZ: -27 },
    { name: 'leg_br', s: 1, hipZ: -7, kneeX: 18, kneeY: 26, kneeZ: -16, footX: 26, footZ: -27 },
  ];
  for (const lg of legSpecs) {
    const { s } = lg;
    const xMin = Math.min(s * 3, lg.footX - 4, lg.kneeX - 3);
    const xMax = Math.max(s * 3, lg.footX + 4, lg.kneeX + 3);
    const zMin = Math.min(lg.hipZ, lg.footZ) - 5;
    const zMax = Math.max(lg.hipZ, lg.footZ) + 6;
    part(lg.name, 'torso', [s * 5, 26, lg.hipZ], [xMin, 0, zMin], [xMax, 31, zMax], ({ sweep, ellipsoid, box }) => {
      sweep(
        [
          [s * 4.5, 26, lg.hipZ, 2.8, 2.8, 2.8],
          [lg.kneeX, lg.kneeY, lg.kneeZ, 2.3, 2.4, 2.3],
          [(lg.kneeX + lg.footX) * 0.5, 13, (lg.kneeZ + lg.footZ) * 0.5, 1.9, 1.9, 1.9],
          [lg.footX, 2.2, lg.footZ, 1.9, 2.0, 2.0],
        ],
        legShade,
        'scale'
      );
      // Decorative mantis knee leaf-flare fin
      ellipsoid(lg.kneeX, lg.kneeY, lg.kneeZ, 2.6, 2.0, 2.6, amberMid, 'scale');
      // Solid 3-vox-thick splayed tarsal claw-pad (y = 0..2 for LOD0 & LOD1 minY === 0!)
      box(lg.footX - 3, 0, lg.footZ - 2, lg.footX + 3, 2, lg.footZ + 3, amberDark, 'scale');
      box(lg.footX - 4, 0, lg.footZ + 2, lg.footX - 2, 1, lg.footZ + 5, amberMid, 'scale');
      box(lg.footX + 2, 0, lg.footZ + 2, lg.footX + 4, 1, lg.footZ + 5, amberMid, 'scale');
    }, 'scale');
  }

  const handle = r.complete();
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
    rigCategory: 'arachnid',
    voxelSize: VOXEL_SIZE_METERS,
    combatStats: {
      level: 5,
      maxHp: 78,
      ac: 15,
      speed: 9.5,
      abilities: { STR: 15, DEX: 18, CON: 13, INT: 2, WIS: 13, CHA: 5 },
      actions: ['scythe_ambush_strike', 'amber_flurry', 'wing_threat_flare'],
      xpReward: 580,
    },
    buildRigFn() {
      return buildGildedAmberMantisVisual();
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
  tier: 2,
  isApexBoss: false,
  tags: Object.freeze(['fauna', 'creature', 'insectoid', 'mantis', 'amber', 'desert', 'arachnid', BIOME_ID]),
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
    declaredPrimitives: 11,
    maxVertices: 8000,
    declaredVertices: 7400,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: EXPLICIT_MATERIAL_KEYS,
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
    azimuthDeg: 38,
    elevationDeg: 22,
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
    rigCategory: 'arachnid',
    sizeTier: 'large',
    voxelSizeMeters: VOXEL_SIZE_METERS,
    plainNamingVerified: true,
    bodyProfile: Object.freeze({
      raceId: ASSET_ID,
      stature: 1.65,
      width: 1.525,
      bodyLength: 2.15,
      footPlaneY: 0,
    }),
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: AVAILABLE_ACTIONS,
    motionFit: MOTION_FIT,
    eyeProfile: EYE_PROFILE,
    intelligenceTier: 'Instinct',
    tier: 2,
  }),
  get polymorphicInstance() {
    return createPolymorphicInstance();
  },
  createInstance: createPolymorphicInstance,
  buildVisual: buildGildedAmberMantisVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
