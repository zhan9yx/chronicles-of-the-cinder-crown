/**
 * @file src/content/packs/fauna/insectoid_and_arachnid_swarm/crt_mistfen_giant_horned_stag_beetle.js
 * Armored mire insectoid juggernaut for `mistfen_willow_mire`:
 *   Mistfen Horned Stag Beetle (~1.50m wide x 1.25m tall x 2.15m long).
 *
 * Sculptural anatomy:
 * - Massive glossy dark midnight-indigo & teal-bronze domed elytra shell
 *   (`torso`, `glaze`) split by a crisp central suture ridge, flanked by
 *   raised longitudinal striae ribs, bronze bevel rim, and lush mire moss
 *   tufts (`foliage`).
 * - Broad armored pronotum shield (`thorax`, `scale` + `glaze`) crowned with
 *   a towering mossy horned pronotum crest (`foliage` + `scale`).
 * - Wide shovel-plated stag-beetle head (`head`) carrying massive sweeping
 *   forked metallic-indigo antler-mandibles (`forged_metal`), glowing amber
 *   compound eyes (`emissive_rune`), and elbowed clubbed bronze antennae
 *   (`brass`).
 * - Six sturdy braced spiny claw-legs (`leg_fl`, `leg_fr`, `leg_ml`, `leg_mr`,
 *   `leg_bl`, `leg_br`, `scale`) ending in broad 3-vox-thick claw-pads resting
 *   solidly at `y = 0..2` (`minY === 0` at LOD0 and LOD1).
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

export const ASSET_ID = 'crt_mistfen_giant_horned_stag_beetle';
export const BIOME_ID = 'mistfen_willow_mire';
const ASSET_NAME_ZH = '雾泽巨角锹甲';
const ASSET_NAME_EN = 'Mistfen Horned Stag Beetle';
const ASSET_LORE_ZH =
  '栖息于雾泽柳沼腐木深处的重甲巨型锹甲，玄青琉璃翅鞘覆满湿地苍苔，前胸高耸生角苔冠，一对冷锻靛钢分叉巨颚寒光凛冽，六足锯刺稳踞泥泽。';

const VOXEL_SIZE_METERS = 0.025;

const EXPLICIT_MATERIAL_KEYS = Object.freeze([
  'glaze',
  'scale',
  'foliage',
  'forged_metal',
  'brass',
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

// Iridescent dark-indigo carapace, mire moss, metallic-indigo forked antlers, bronze antennae
const elytraDeep = paint('glaze', 0x161d30, { variance: 0.06 });
const elytraIndigo = paint('glaze', 0x263354, { variance: 0.08 });
const elytraTeal = paint('glaze', 0x2e5466, { variance: 0.08 });
const elytraBronze = paint('glaze', 0x826334, { variance: 0.06 });
const chitinDark = paint('scale', 0x141824, { variance: 0.07 });
const chitinMid = paint('scale', 0x232d42, { variance: 0.08 });
const chitinRim = paint('scale', 0x3b4d66, { variance: 0.07 });
const antlerDark = paint('metal', 0x1e2540, { variance: 0.06 });
const antlerSheen = paint('metal', 0x455685, { variance: 0.07 });
const antlerEdge = paint('metal', 0x738cc2, { variance: 0.05 });
const brassClub = paint('metal', 0xc9963a, { variance: 0.06 });
const mossDeep = paint('plaster', 0x244226, { variance: 0.08 });
const mossMid = paint('plaster', 0x426e37, { variance: 0.09 });
const mossBright = paint('plaster', 0x6c9c4e, { variance: 0.07 });

function elytraShade(x, y, z) {
  // Crisp dark elytral center suture groove splitting the two wing-covers
  if (Math.abs(x) <= 0.7 && y >= 22) return elytraDeep(x, y, z);
  // Thin crisp bronze lower carapace skirt trim (avoids broad flat flank patches)
  if (y <= 15.0) return elytraBronze(x, y, z);
  // Longitudinal beetle striae ribs shimmering indigo -> teal at crown
  const rib = Math.sin(Math.abs(x) * 1.15);
  if (y >= 29 && rib > 0.08) return elytraTeal(x, y, z);
  if (rib < -0.52) return elytraDeep(x, y, z);
  return elytraIndigo(x, y, z);
}

function mossShade(x, y, z) {
  const wave = Math.sin(x * 0.55 + z * 0.42) + Math.cos(y * 0.5);
  if (wave > 0.45) return mossBright(x, y, z);
  if (wave < -0.45) return mossDeep(x, y, z);
  return mossMid(x, y, z);
}

function antlerShade(x, y, z) {
  if (z >= 40 || y >= 31) return antlerEdge(x, y, z);
  if (Math.abs(x) >= 11 || y >= 24) return antlerSheen(x, y, z);
  return antlerDark(x, y, z);
}

function chitinLegShade(x, y, z) {
  if (y <= 3) return chitinDark(x, y, z);
  const seg = Math.sin(Math.abs(x) * 0.4 + y * 0.55);
  if (seg > 0.5) return chitinRim(x, y, z);
  if (seg < -0.45) return chitinDark(x, y, z);
  return chitinMid(x, y, z);
}

function amberEyeColor(x, y, z) {
  const ax = Math.abs(x);
  if (y >= 21 && ax >= 9 && z >= 24) return 0xfff0a0;
  if (y >= 20 && ax >= 9) return 0xff9a1f;
  return 0xc96212;
}

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'insectoid_coleopteran',
  archetype: 'arachnid',
  intelligenceTier: 'Instinct',
  dignityTier: 'Sentinel',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Compound',
  nocturnalDilate: true,
  nightGlow: 0.78,
  moodTint: Object.freeze([1.0, 0.68, 0.2]),
});
export const eyeProfile = EYE_PROFILE;

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.275, 0.025, 0.1]),
      max: Object.freeze([-0.175, 0.1, 0.2]),
    }),
    center: Object.freeze([-0.225, 0.0625, 0.15]),
    facing: Object.freeze([-0.55, 0.15, 0.82]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'GlowingCore',
    irisHex: '#ff9a1f',
    eyelidHex: '#141824',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.175, 0.025, 0.1]),
      max: Object.freeze([0.275, 0.1, 0.2]),
    }),
    center: Object.freeze([0.225, 0.0625, 0.15]),
    facing: Object.freeze([0.55, 0.15, 0.82]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'GlowingCore',
    irisHex: '#ff9a1f',
    eyelidHex: '#141824',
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
      lashHex: '#141824',
      eyelidHex: '#232d42',
    },
    mouth: {
      bone: 'head',
      lipHex: '#455685',
      backingHex: '#141824',
    },
    overlays: {
      eyeGlow01: 0.78,
      eyeGlowHex: '#ff9a1f',
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_charge',
  'special',
  'roar',
  'hit_flinch',
  'stagger',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'crustacean_arachnid',
  anatomicalPreset: 'beetle_heavy',
  bendSign: 1,
  attackStyle: 'horn_butt',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['burrow_hunker', 'antler_clash']),
  idle: 'guard',
  strideHz: 1.05,
  sway: 0.04,
  lateral: 0.032,
  counter: 0.05,
  breathHz: 0.3,
  breath: 0.012,
  curiosity: 0.16,
  windup: 0.44,
  strike: 0.18,
  recovery: 0.48,
});

export const MOTION_FIT = undefined;

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    key: 'mistfen_horned_stag_beetle',
    look: Object.freeze({
      familyId: 'giant_horned_stag_beetle',
      rank: 'elite',
      form: 'indigo_mire_juggernaut',
      regional: BIOME_ID,
    }),
    structuralSummary:
      'Armored mire stag-beetle juggernaut with glossy dark indigo-teal elytra, mire moss tufts, towering horned pronotum crest, sweeping forked metallic-indigo antler-mandibles, and six braced spiny claw-legs.',
  }),
]);

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.8375, y: 0, z: -1.1 }),
  max: Object.freeze({ x: 0.8375, y: 1.25, z: 1.1 }),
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
    tag: 'stag_beetle_hitbox',
    bounds: DEFAULT_BOUNDS,
  }),
]);

const SOCKETS = Object.freeze([
  Object.freeze({ id: 'socket_mandible_l', bone: 'head', offset: Object.freeze({ x: -0.32, y: 0.25, z: 0.72 }) }),
  Object.freeze({ id: 'socket_mandible_r', bone: 'head', offset: Object.freeze({ x: 0.32, y: 0.25, z: 0.72 }) }),
  Object.freeze({ id: 'socket_pronotum_horn', bone: 'thorax', offset: Object.freeze({ x: 0, y: 0.65, z: 0.25 }) }),
]);

// Draw calls: torso(3: glaze,scale,foliage) + thorax(3: scale,glaze,foliage)
//   + head(4: scale,forged_metal,brass,emissive_rune) + 6 legs(6 x 1: scale) = 16 <= 18
export function buildMistfenHornedStagBeetleVisual(ctx = {}) {
  const r = rig(ASSET_ID, VOXEL_SIZE_METERS, 'arachnid', ctx, {
    lodStep: 2,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    limits: {
      torso: { rx: [-0.14, 0.14], ry: [-0.18, 0.18], rz: [-0.1, 0.1], bend: 0.22 },
      thorax: { rx: [-0.22, 0.26], ry: [-0.24, 0.24], rz: [-0.12, 0.12], bend: 0.34 },
      head: { rx: [-0.52, 0.28], ry: [-0.34, 0.34], rz: [-0.16, 0.16], bend: 0.58 },
      leg_fl: { rx: [-0.38, 0.38], ry: [-0.22, 0.22], rz: [-0.22, 0.22] },
      leg_fr: { rx: [-0.38, 0.38], ry: [-0.22, 0.22], rz: [-0.22, 0.22] },
      leg_ml: { rx: [-0.38, 0.38], ry: [-0.22, 0.22], rz: [-0.22, 0.22] },
      leg_mr: { rx: [-0.38, 0.38], ry: [-0.22, 0.22], rz: [-0.22, 0.22] },
      leg_bl: { rx: [-0.38, 0.38], ry: [-0.22, 0.22], rz: [-0.22, 0.22] },
      leg_br: { rx: [-0.38, 0.38], ry: [-0.22, 0.22], rz: [-0.22, 0.22] },
    },
    solve(n, t, clip) {
      const k = n.name;
      if (k === 'head') {
        if (clip === 'attack' || clip === 'attack_charge') {
          n.rotation.x = -0.34 * Math.sin(t * 4.8);
        } else if (clip === 'roar' || clip === 'special') {
          n.rotation.x = -0.44 + 0.08 * Math.sin(t * 6.0);
        } else {
          n.rotation.x = 0.05 * Math.sin(t * 1.9);
          n.rotation.y = 0.08 * Math.sin(t * 1.1);
        }
      } else if (k === 'thorax') {
        n.rotation.x = clip === 'attack' ? -0.14 * Math.sin(t * 4.8) : 0.025 * Math.sin(t * 1.9);
      } else if (k.startsWith('leg_')) {
        // Alternating insect tripod gait!
        const tripodA = k === 'leg_fl' || k === 'leg_mr' || k === 'leg_bl';
        const phase = tripodA ? 0 : Math.PI;
        if (clip === 'walk' || clip === 'run' || clip === 'attack_charge') {
          const amp = clip === 'run' || clip === 'attack_charge' ? 0.3 : 0.18;
          const spd = clip === 'run' || clip === 'attack_charge' ? 7.0 : 4.2;
          n.rotation.x = amp * Math.sin(t * spd + phase);
        } else {
          n.rotation.x = 0;
        }
      }
    },
  });

  const part = makeWorldSculptor(r.bone);

  // 1. TORSO / GLOSSY DARK INDIGO ELYTRA SHELL (3 drawCalls: glaze + scale + foliage)
  part('torso', 'root', [0, 18, -10], [-22, 8, -38], [22, 38, 10], ({ ellipsoid, box, sweep }) => {
    // Broad vaulted glossy beetle elytra shell halves (`glaze`)
    ellipsoid(-4.2, 21.5, -14, 14.5, 11.8, 22.8, elytraShade, 'glaze');
    ellipsoid(4.2, 21.5, -14, 14.5, 11.8, 22.8, elytraShade, 'glaze');
    // Armored ventral dark-chitin sternite underbelly (`scale`)
    box(-14, 10, -29, 14, 17, 7, (x, y, z) => (Math.floor(z / 5) % 2 === 0 ? chitinMid(x, y, z) : chitinDark(x, y, z)), 'scale');
    // Flared chitin lateral rim flange running around wing-case skirt
    for (const s of [-1, 1]) {
      sweep(
        [
          [s * 16.2, 16.5, 4, 2.2, 2.0, 3.0],
          [s * 18.8, 16.2, -12, 2.4, 2.0, 3.4],
          [s * 16.0, 15.8, -28, 2.2, 2.0, 3.0],
          [s * 7.0, 15.2, -35.5, 2.0, 1.8, 2.2],
        ],
        chitinRim,
        'scale'
      );
    }
    // Lush mire moss tufts clinging across wet dark carapace shoulders (`foliage`)
    for (const [mx, my, mz, rx, ry, rz] of [
      [-10.5, 29.0, -8, 4.8, 2.2, 5.2],
      [9.5, 28.5, -19, 5.2, 2.4, 5.8],
      [-5.5, 27.5, -27, 4.2, 2.0, 4.2],
      [14.2, 22.0, -6, 3.2, 2.6, 4.0],
    ]) {
      ellipsoid(mx, my, mz, rx, ry, rz, mossShade, 'foliage');
    }
    // Short dangling mire moss strands on flank
    for (const [sx, sz] of [[-16.5, -10], [16.5, -17]]) {
      sweep([[sx, 20, sz, 1.8], [sx * 1.05, 14.5, sz, 1.3]], mossShade, 'foliage');
    }
  }, 'glaze');

  // 2. THORAX / ARMORED PRONOTUM & MOSSY HORNED CREST (3 drawCalls: scale + glaze + foliage)
  part('thorax', 'torso', [0, 19, 6], [-20, 10, 0], [20, 50, 22], ({ ellipsoid, sweep }) => {
    // Broad sculpted trapezoidal beetle pronotum armor shield
    ellipsoid(0, 20.5, 10.5, 16.8, 9.6, 9.8, (x, y, z) => (y >= 26 || Math.abs(x) >= 13 ? chitinRim(x, y, z) : chitinMid(x, y, z)), 'scale');
    // Glossy beveled dorsal pronotum sheen plate (`glaze`)
    ellipsoid(0, 26.8, 10.2, 11.8, 4.8, 7.2, elytraShade, 'glaze');
    // Flared serrated lateral shoulder flanges
    for (const s of [-1, 1]) {
      sweep(
        [
          [s * 14.5, 21.5, 6, 3.2, 2.6, 3.4],
          [s * 18.0, 21.5, 11, 2.4, 2.2, 2.8],
          [s * 15.0, 20.5, 17, 2.2, 2.0, 2.4],
        ],
        chitinDark,
        'scale'
      );
    }
    // Towering horned rhinoceros-stag PRONOTUM CREST soaring up to y = 49 (~1.22m)!
    sweep(
      [
        [0, 26.5, 8.5, 4.6, 4.0, 4.4],
        [0, 34.0, 11.5, 3.6, 3.4, 3.6],
        [0, 41.5, 16.0, 2.6, 2.6, 2.8],
        [0, 46.5, 19.8, 1.8, 2.0, 2.0],
      ],
      chitinRim,
      'scale'
    );
    // Forked twin horn tips crowning the pronotum crest
    for (const s of [-1, 1]) {
      sweep(
        [
          [s * 1.2, 44.5, 18.2, 1.6, 1.6, 1.6],
          [s * 3.8, 48.0, 20.8, 1.25, 1.25, 1.25],
        ],
        chitinRim,
        'scale'
      );
    }
    // Draped mossy mantle wreathing the pronotum horn base (`foliage`)
    ellipsoid(-4.2, 31.0, 10.0, 4.2, 2.8, 3.8, mossShade, 'foliage');
    ellipsoid(4.0, 29.8, 11.2, 3.8, 2.5, 3.4, mossShade, 'foliage');
    ellipsoid(0, 35.5, 10.5, 3.2, 2.2, 2.8, mossBright, 'foliage');
  }, 'scale');

  // 3. HEAD & SWEEPING FORKED METALLIC-INDIGO MANDIBLES (4 drawCalls: scale + forged_metal + brass + emissive_rune)
  part('head', 'thorax', [0, 18, 18], [-22, 10, 14], [22, 36, 49], ({ ellipsoid, sweep, box }) => {
    // Broad low-slung armored stag-beetle head capsule
    ellipsoid(0, 18.5, 22.0, 10.2, 5.4, 6.2, (x, y, z) => (y >= 22 ? chitinRim(x, y, z) : chitinDark(x, y, z)), 'scale');
    // Armored ridge brow over mandibles
    box(-7, 21.5, 24, 7, 23.5, 27, chitinMid, 'scale');

    // Deep glowing mist-amber COMPOUND EYES raised unobstructed above jaw roots (`emissive_rune`, 3x2x3 symmetric!)
    for (const s of [-1, 1]) {
      const ex0 = s < 0 ? -11 : 8;
      const ex1 = s < 0 ? -8 : 11;
      box(ex0, 20, 22, ex1, 22, 25, amberEyeColor, 'eye_luminous');
    }

    // Elbowed clubbed bronze-gold stag antennae lowered slightly below eyes (`brass`, 2-vox thick!)
    for (const s of [-1, 1]) {
      sweep(
        [
          [s * 7.8, 17.2, 24.8, 1.45, 1.45, 1.45],
          [s * 14.5, 17.8, 28.0, 1.35, 1.35, 1.35],
          [s * 18.8, 18.5, 25.5, 1.45, 1.45, 1.45],
        ],
        brassClub,
        'brass'
      );
      // Comb-clubbed brass tip fan
      ellipsoid(s * 19.6, 18.8, 24.5, 1.7, 1.7, 2.2, brassClub, 'brass');
    }

    // Massive sweeping FORKED METALLIC-INDIGO STAG MANDIBLES (`forged_metal`, thickened tips for LOD1!)
    for (const s of [-1, 1]) {
      sweep(
        [
          [s * 6.5, 17.2, 24.5, 3.0, 2.6, 2.8],
          [s * 12.2, 18.6, 30.0, 2.6, 2.3, 2.5],
          [s * 15.2, 21.8, 37.5, 2.2, 2.0, 2.2],
          [s * 13.0, 26.2, 43.2, 1.85, 1.85, 1.9],
        ],
        antlerShade,
        'forged_metal'
      );
      // Upper sweeping antler fork prong curling skyward (1.8 -> 1.55 -> 1.4 for 6-connected LOD1!)
      sweep(
        [
          [s * 13.0, 26.2, 43.2, 1.8, 1.8, 1.8],
          [s * 9.5, 30.8, 46.2, 1.55, 1.55, 1.55],
          [s * 7.2, 33.4, 47.0, 1.4, 1.4, 1.4],
        ],
        antlerEdge,
        'forged_metal'
      );
      // Lower inward-curved antler fork tine
      sweep(
        [
          [s * 13.5, 24.8, 42.2, 1.55, 1.55, 1.55],
          [s * 8.8, 25.6, 45.2, 1.35, 1.35, 1.35],
        ],
        antlerSheen,
        'forged_metal'
      );
      // Two bold inward-pointing serrated stag battle-teeth along inner jaw shaft
      sweep(
        [
          [s * 12.2, 20.5, 33.5, 1.4, 1.2, 1.4],
          [s * 8.0, 21.0, 35.2, 1.1, 1.0, 1.1],
        ],
        antlerEdge,
        'forged_metal'
      );
      sweep(
        [
          [s * 14.0, 22.8, 39.2, 1.3, 1.1, 1.3],
          [s * 10.2, 23.2, 40.5, 1.05, 1.0, 1.05],
        ],
        antlerEdge,
        'forged_metal'
      );
    }
  }, 'scale');

  // 4. SIX STURDY BRACED SPINY CLAW-LEGS (`leg_fl/fr/ml/mr/bl/br`, 6 x 1 drawCall: scale, grounded y = 0..2!)
  const legSpecs = [
    { name: 'leg_fl', s: -1, hipZ: 4, kneeX: -22, kneeY: 16, kneeZ: 12, footX: -27, footZ: 20 },
    { name: 'leg_fr', s: 1, hipZ: 4, kneeX: 22, kneeY: 16, kneeZ: 12, footX: 27, footZ: 20 },
    { name: 'leg_ml', s: -1, hipZ: -10, kneeX: -25, kneeY: 16, kneeZ: -10, footX: -29, footZ: -11 },
    { name: 'leg_mr', s: 1, hipZ: -10, kneeX: 25, kneeY: 16, kneeZ: -10, footX: 29, footZ: -11 },
    { name: 'leg_bl', s: -1, hipZ: -24, kneeX: -23, kneeY: 16, kneeZ: -30, footX: -26, footZ: -36 },
    { name: 'leg_br', s: 1, hipZ: -24, kneeX: 23, kneeY: 16, kneeZ: -30, footX: 26, footZ: -36 },
  ];
  for (const lg of legSpecs) {
    const { s } = lg;
    const xMin = Math.min(s * 10, lg.footX - 4, lg.kneeX - 3);
    const xMax = Math.max(s * 10, lg.footX + 4, lg.kneeX + 3);
    const zMin = Math.min(lg.hipZ, lg.footZ) - 5;
    const zMax = Math.max(lg.hipZ, lg.footZ) + 6;
    part(lg.name, 'torso', [s * 13, 14, lg.hipZ], [xMin, 0, zMin], [xMax, 22, zMax], ({ sweep, box }) => {
      // Heavy flared armored beetle femur + muscular spiny tibia
      sweep(
        [
          [s * 12.5, 14.5, lg.hipZ, 3.6, 3.2, 3.4],
          [lg.kneeX, lg.kneeY, lg.kneeZ, 3.0, 2.8, 3.0],
          [lg.footX, 5.0, lg.footZ, 2.6, 2.6, 2.6],
          [lg.footX, 1.8, lg.footZ, 2.6, 2.2, 2.6],
        ],
        chitinLegShade,
        'scale'
      );
      // Iconic jagged tibial armor spurs jutting outward from lower leg
      const midX = (lg.kneeX + lg.footX) * 0.5;
      const midZ = (lg.kneeZ + lg.footZ) * 0.5;
      box(midX + s * 2, 9, midZ - 1, midX + s * 4, 11, midZ + 1, chitinRim, 'scale');
      box(midX + s * 2, 5, midZ - 1, midX + s * 3.5, 7, midZ + 1, chitinRim, 'scale');
      // Solid 3-vox-thick splayed bifurcated beetle claw foot pad (y = 0..2 for LOD0 & LOD1 minY === 0!)
      box(lg.footX - 3, 0, lg.footZ - 2, lg.footX + 3, 2, lg.footZ + 3, chitinDark, 'scale');
      box(lg.footX - 4, 0, lg.footZ + 2, lg.footX - 2, 1, lg.footZ + 5, chitinRim, 'scale');
      box(lg.footX + 2, 0, lg.footZ + 2, lg.footX + 4, 1, lg.footZ + 5, chitinRim, 'scale');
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
      level: 6,
      maxHp: 112,
      ac: 18,
      speed: 6.5,
      abilities: { STR: 18, DEX: 9, CON: 17, INT: 2, WIS: 11, CHA: 5 },
      actions: ['antler_gore_toss', 'carapace_ram', 'mire_brace'],
      xpReward: 690,
    },
    buildRigFn() {
      return buildMistfenHornedStagBeetleVisual();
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
  tags: Object.freeze(['fauna', 'creature', 'insectoid', 'beetle', 'stag_beetle', 'mire', 'arachnid', BIOME_ID]),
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
    declaredPrimitives: 9,
    maxVertices: 8000,
    declaredVertices: 7200,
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
    elevationDeg: 24,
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
      stature: 1.25,
      width: 1.675,
      bodyLength: 2.2,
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
  buildVisual: buildMistfenHornedStagBeetleVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
