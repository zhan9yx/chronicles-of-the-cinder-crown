/**
 * @file src/content/packs/fauna/insectoid_and_arachnid_swarm/crt_underdark_glow_carapace_centipede.js
 * Armored bioluminescent cavern giant centipede for `underdark_mycelium_cavern`:
 *   Glow-Carapace Cavern Centipede (~1.35m wide x 1.55m tall x 2.35m long).
 *
 * Sculptural anatomy:
 * - Threatening S-coil posture: rear segmented trunk curves low across the
 *   cavern floor while anterior thoracic segments rear upward cobra-like to
 *   y = 62 (~1.55m).
 * - Overlapping obsidian-indigo & violet lacquered dorsal tergite plates
 *   (`glaze` + `scale`) lined with luminous cyan-violet `emissive_rune` dorsal
 *   spiracle beads symmetrical down both flanks.
 * - Articulated hooked rear terminal pincer-legs (`tail_pincers`, `forged_metal`).
 * - Four articulated lateral leg-bank bones (`legs_rear_l`, `legs_rear_r`,
 *   `legs_front_l`, `legs_front_r`, `scale`) sprouting paired curved chitin legs
 *   planted solidly at `y = 0..2` (`minY === 0` at LOD0 and LOD1).
 * - Menacing broad armored head (`head`) armed with venomous hooked metallic
 *   forcipule fangs (`forged_metal` + cyan `emissive_rune` venom tips), glowing
 *   cyan-violet ocelli eye clusters, and sweeping segmented curved antennae.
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

export const ASSET_ID = 'crt_underdark_glow_carapace_centipede';
export const BIOME_ID = 'underdark_mycelium_cavern';
const ASSET_NAME_ZH = '幽光甲壳巨蜈蚣';
const ASSET_NAME_EN = 'Glow-Carapace Cavern Centipede';
const ASSET_LORE_ZH =
  '盘踞于幽暗菌窟岩缝中的巨型千足掠食者，玄紫甲节呈S形高高昂起如毒蛇吐信，背甲两侧镶嵌青紫荧光气孔珠，颚下弯钩毒螯滴落冰青剧毒。';

const VOXEL_SIZE_METERS = 0.025;

const EXPLICIT_MATERIAL_KEYS = Object.freeze([
  'scale',
  'glaze',
  'forged_metal',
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

// Underdark bioluminescent obsidian-indigo & violet carapace with cyan-violet glowing spiracles
const armorDeep = paint('glaze', 0x16122b, { variance: 0.06 });
const armorViolet = paint('glaze', 0x2d2152, { variance: 0.08 });
const armorRim = paint('glaze', 0x5c4ba1, { variance: 0.07 });
const chitinDark = paint('scale', 0x1a1529, { variance: 0.07 });
const chitinMid = paint('scale', 0x322652, { variance: 0.08 });
const chitinTip = paint('scale', 0x5c3978, { variance: 0.07 });
const fangSteel = paint('metal', 0x344361, { variance: 0.06 });
const fangEdge = paint('metal', 0x7aa4c9, { variance: 0.06 });

function tergiteShade(x, y, z) {
  const plate = Math.floor((z + y + 60) / 6) % 2;
  if (Math.abs(x) >= 7) return armorRim(x, y, z);
  return plate === 0 ? armorViolet(x, y, z) : armorDeep(x, y, z);
}

function legShade(x, y, z) {
  if (y <= 3) return chitinTip(x, y, z);
  const seg = Math.sin(x * 0.65 + y * 0.55);
  if (seg > 0.4) return chitinTip(x, y, z);
  if (seg < -0.45) return chitinDark(x, y, z);
  return chitinMid(x, y, z);
}

function spiracleGlow(x, y, z) {
  return (Math.floor(z + y) & 1) === 0 ? 0x59f5ff : 0xb873ff;
}

function eyeClusterColor(x, y, z) {
  if (z >= 32 && y >= 55) return 0xe6ffff;
  return Math.abs(x) >= 7 ? 0x5ef6ff : 0xb06bff;
}

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'insectoid_myriapod',
  archetype: 'arachnid',
  intelligenceTier: 'Instinct',
  dignityTier: 'ApexPredator',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Compound',
  nocturnalDilate: true,
  nightGlow: 0.96,
  moodTint: Object.freeze([0.36, 0.95, 1.0]),
});
export const eyeProfile = EYE_PROFILE;

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.25, 0.05, 0.0625]),
      max: Object.freeze([-0.1375, 0.1625, 0.1875]),
    }),
    center: Object.freeze([-0.19375, 0.10625, 0.125]),
    facing: Object.freeze([-0.45, 0.1, 0.89]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'GlowingCore',
    irisHex: '#59f5ff',
    eyelidHex: '#1a1529',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.1375, 0.05, 0.0625]),
      max: Object.freeze([0.25, 0.1625, 0.1875]),
    }),
    center: Object.freeze([0.19375, 0.10625, 0.125]),
    facing: Object.freeze([0.45, 0.1, 0.89]),
    voxelSize: VOXEL_SIZE_METERS,
    pupilShape: 'GlowingCore',
    irisHex: '#59f5ff',
    eyelidHex: '#1a1529',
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
      lashHex: '#16122b',
      eyelidHex: '#322652',
    },
    mouth: {
      bone: 'head',
      lipHex: '#4b3d80',
      backingHex: '#140f24',
    },
    overlays: {
      eyeGlow01: 0.96,
      eyeGlowHex: '#59f5ff',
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
  anatomicalPreset: 'centipede_coil',
  bendSign: 1,
  attackStyle: 'spider_fang_stab',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['coil_hiss', 'spiral_ambush']),
  idle: 'coil',
  strideHz: 1.7,
  sway: 0.08,
  lateral: 0.06,
  counter: 0.12,
  breathHz: 0.45,
  breath: 0.015,
  curiosity: 0.25,
  windup: 0.36,
  strike: 0.14,
  recovery: 0.44,
});

export const MOTION_FIT = undefined;

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    key: 'underdark_glow_carapace_centipede',
    look: Object.freeze({
      familyId: 'glow_carapace_centipede',
      rank: 'elite',
      form: 'bioluminescent_scolopendra',
      regional: BIOME_ID,
    }),
    structuralSummary:
      'Armored giant cavern centipede rearing upward in an S-coil with overlapping indigo-violet tergites, glowing cyan-violet dorsal spiracle beads, hooked metallic forcipules, terminal pincers, and paired chitin leg banks.',
  }),
]);

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.6625, y: 0, z: -1.2 }),
  max: Object.freeze({ x: 0.6625, y: 1.625, z: 1.2 }),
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
    tag: 'cavern_centipede_hitbox',
    bounds: DEFAULT_BOUNDS,
  }),
]);

const SOCKETS = Object.freeze([
  Object.freeze({ id: 'socket_forcipules', bone: 'head', offset: Object.freeze({ x: 0, y: -0.05, z: 0.36 }) }),
  Object.freeze({ id: 'socket_tail_pincers', bone: 'tail_pincers', offset: Object.freeze({ x: 0, y: 0.02, z: -0.25 }) }),
  Object.freeze({ id: 'socket_dorsal_glow', bone: 'seg_arch', offset: Object.freeze({ x: 0, y: 0.35, z: 0.05 }) }),
]);

// Helper to draw paired armored curved centipede legs inside leg-bank bones
function drawLegPair(sweep, box, s, anchorX, anchorY, anchorZ, reachX, footZ) {
  const kneeX = anchorX + s * (Math.abs(reachX) * 0.65);
  const kneeY = Math.max(8, anchorY + 3.5);
  const footX = anchorX + s * Math.abs(reachX);
  sweep(
    [
      [anchorX, anchorY, anchorZ, 2.2, 2.0, 2.0],
      [kneeX, kneeY, anchorZ + (footZ - anchorZ) * 0.4, 2.0, 1.9, 1.9],
      [footX, 2.2, footZ, 1.9, 2.0, 1.9],
    ],
    legShade,
    'scale'
  );
  // 3-vox-thick splayed claw foot pad (y = 0..2 for LOD0 & LOD1 minY === 0!)
  box(footX - 2.5, 0, footZ - 2, footX + 2.5, 2, footZ + 2, chitinTip, 'scale');
}

// Draw calls: seg_mid_b(2: glaze,emissive_rune) + seg_tail(2: scale,emissive_rune) + tail_pincers(1: forged_metal)
//   + seg_mid_a(2: glaze,emissive_rune) + seg_arch(2: glaze,emissive_rune) + seg_neck(2: scale,emissive_rune)
//   + head(3: scale,forged_metal,emissive_rune) + legs_rear_l/r + legs_front_l/r(4 x 1: scale) = 18 <= 18
export function buildGlowCarapaceCentipedeVisual(ctx = {}) {
  const r = rig(ASSET_ID, VOXEL_SIZE_METERS, 'arachnid', ctx, {
    lodStep: 2,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    limits: {
      seg_mid_b: { rx: [-0.14, 0.14], ry: [-0.22, 0.22], rz: [-0.1, 0.1], bend: 0.26 },
      seg_tail: { rx: [-0.16, 0.2], ry: [-0.34, 0.34], rz: [-0.14, 0.14], bend: 0.38 },
      tail_pincers: { rx: [-0.25, 0.25], ry: [-0.32, 0.32], rz: [-0.16, 0.16], bend: 0.38 },
      seg_mid_a: { rx: [-0.18, 0.2], ry: [-0.28, 0.28], rz: [-0.12, 0.12], bend: 0.32 },
      seg_arch: { rx: [-0.24, 0.28], ry: [-0.32, 0.32], rz: [-0.16, 0.16], bend: 0.38 },
      seg_neck: { rx: [-0.28, 0.3], ry: [-0.36, 0.36], rz: [-0.18, 0.18], bend: 0.42 },
      head: { rx: [-0.42, 0.42], ry: [-0.46, 0.46], rz: [-0.22, 0.22], bend: 0.56 },
      legs_rear_l: { rx: [-0.24, 0.24], ry: [-0.18, 0.18], rz: [-0.16, 0.16] },
      legs_rear_r: { rx: [-0.24, 0.24], ry: [-0.18, 0.18], rz: [-0.16, 0.16] },
      legs_front_l: { rx: [-0.24, 0.24], ry: [-0.18, 0.18], rz: [-0.16, 0.16] },
      legs_front_r: { rx: [-0.24, 0.24], ry: [-0.18, 0.18], rz: [-0.16, 0.16] },
    },
    solve(n, t, clip) {
      const k = n.name;
      if (k === 'seg_mid_a') {
        n.rotation.y = 0.12 * Math.sin(t * 2.2);
      } else if (k === 'seg_arch') {
        n.rotation.x = clip === 'attack' ? 0.24 * Math.sin(t * 5.2) : clip === 'roar' ? -0.18 : 0.05 * Math.sin(t * 2.2);
        n.rotation.y = 0.16 * Math.sin(t * 2.2 - 0.6);
      } else if (k === 'seg_neck') {
        n.rotation.x = clip === 'attack' ? 0.18 * Math.sin(t * 5.2) : 0.05 * Math.cos(t * 2.0);
        n.rotation.y = 0.18 * Math.sin(t * 2.2 - 1.1);
      } else if (k === 'head') {
        n.rotation.x = clip === 'attack' ? 0.26 * Math.max(0, Math.sin(t * 5.2)) : 0.08 * Math.sin(t * 2.4);
        n.rotation.y = 0.22 * Math.sin(t * 1.9 - 1.5);
      } else if (k === 'seg_tail') {
        n.rotation.y = 0.18 * Math.sin(t * 2.6 + 0.8);
      } else if (k === 'tail_pincers') {
        n.rotation.x = clip === 'special' || clip === 'roar' ? -0.22 : 0.08 * Math.sin(t * 3.0);
      } else if (k.startsWith('legs_')) {
        const phase = k === 'legs_front_l' || k === 'legs_rear_r' ? 0 : Math.PI;
        if (clip === 'walk' || clip === 'run' || clip === 'prowl') {
          n.rotation.x = (clip === 'run' ? 0.22 : 0.14) * Math.sin(t * (clip === 'run' ? 8.2 : 5.4) + phase);
        } else {
          n.rotation.x = 0.035 * Math.sin(t * 2.8 + phase);
        }
      }
    },
  });

  const part = makeWorldSculptor(r.bone);

  // 1. SEG_MID_B (root S-coil rear curve on cavern floor, 2 drawCalls: glaze + emissive_rune)
  part('seg_mid_b', 'root', [8, 8, -20], [-8, 0, -34], [22, 18, -6], ({ sweep, ellipsoid, box }) => {
    sweep(
      [
        [-2, 7.5, -31, 6.2, 4.4, 5.2],
        [6, 7.5, -23, 7.2, 4.8, 5.6],
        [10, 7.8, -14, 7.2, 4.8, 5.6],
        [6, 8.2, -8, 6.8, 4.6, 5.0],
      ],
      tergiteShade,
      'glaze'
    );
    // Scalloped raised dorsal tergite armor plates & grounded ventral keel (`y = 0..2`!)
    for (const [cx, cz] of [[-1, -30], [5, -23], [9, -15]]) {
      ellipsoid(cx, 11.2, cz, 7.8, 2.8, 4.0, armorRim, 'glaze');
      // Symmetrical glowing cyan-violet dorsal spiracle beads (2x2x2 for LOD1 survival!)
      box(cx - 7, 10, cz - 1, cx - 5, 11, cz + 1, spiracleGlow, 'emissive_rune');
      box(cx + 5, 10, cz - 1, cx + 7, 11, cz + 1, spiracleGlow, 'emissive_rune');
    }
    // Organic rounded ventral coil keel grounding center mass smoothly at y = 0..2
    ellipsoid(7, 2.2, -18, 5.2, 2.8, 6.2, armorDeep, 'glaze');
  }, 'glaze');

  // 2. SEG_TAIL (sweeping S-curve tail segment arching back left, 2 drawCalls: scale + emissive_rune)
  part('seg_tail', 'seg_mid_b', [-2, 8, -31], [-22, 2, -46], [8, 17, -26], ({ sweep, ellipsoid, box }) => {
    sweep(
      [
        [-1, 7.6, -29, 6.2, 4.4, 4.8],
        [-8, 7.8, -36, 5.8, 4.2, 4.6],
        [-14, 8.5, -42, 4.8, 3.6, 4.0],
      ],
      chitinMid,
      'scale'
    );
    for (const [cx, cz] of [[-7, -35], [-13, -41]]) {
      ellipsoid(cx, 11.0, cz, 5.8, 2.4, 3.4, chitinTip, 'scale');
      box(cx - 5, 10, cz - 1, cx - 3, 11, cz + 1, spiracleGlow, 'emissive_rune');
      box(cx + 3, 10, cz - 1, cx + 5, 11, cz + 1, spiracleGlow, 'emissive_rune');
    }
  }, 'scale');

  // 3. TAIL_PINCERS (twin hooked metallic rear uropod pincers, 1 drawCall: forged_metal)
  part('tail_pincers', 'seg_tail', [-14, 9, -42], [-26, 2, -52], [-2, 18, -38], ({ sweep, ellipsoid }) => {
    ellipsoid(-14, 8.5, -42.5, 3.8, 2.8, 3.2, fangSteel, 'forged_metal');
    for (const s of [-1, 1]) {
      sweep(
        [
          [-14 + s * 2.8, 9.0, -43.0, 2.0, 1.8, 2.0],
          [-14 + s * 6.8, 11.2, -47.2, 1.7, 1.6, 1.7],
          [-14 + s * 5.2, 13.0, -50.8, 1.3, 1.3, 1.4],
        ],
        (x, y, z) => (z <= -48 ? fangEdge(x, y, z) : fangSteel(x, y, z)),
        'forged_metal'
      );
    }
  }, 'forged_metal');

  // 4. SEG_MID_A (sweeping back right->center toward rearing arch, 2 drawCalls: glaze + emissive_rune)
  part('seg_mid_a', 'seg_mid_b', [6, 8, -8], [-12, 0, -12], [18, 20, 14], ({ sweep, ellipsoid, box }) => {
    sweep(
      [
        [7, 8.2, -9, 7.2, 4.8, 5.4],
        [2, 8.5, 0, 7.6, 5.2, 5.8],
        [0, 10.5, 9, 7.6, 5.2, 5.8],
      ],
      tergiteShade,
      'glaze'
    );
    for (const [cx, cy, cz] of [[2, 12.2, 0], [0, 14.0, 8]]) {
      ellipsoid(cx, cy, cz, 8.4, 2.8, 4.2, armorRim, 'glaze');
      box(cx - 8, cy - 1, cz - 1, cx - 6, cy + 1, cz + 1, spiracleGlow, 'emissive_rune');
      box(cx + 6, cy - 1, cz - 1, cx + 8, cy + 1, cz + 1, spiracleGlow, 'emissive_rune');
    }
    // Organic rounded ventral coil belly resting smoothly under anterior curve (`y = 0..2`)
    ellipsoid(1, 2.2, 3, 5.2, 2.8, 5.8, armorDeep, 'glaze');
  }, 'glaze');

  // 5. SEG_ARCH (dramatic upward cobra-reared anterior trunk + flaring predatory legs, 2 drawCalls: glaze + emissive_rune)
  part('seg_arch', 'seg_mid_a', [0, 12, 10], [-20, 10, 4], [20, 40, 28], ({ sweep, ellipsoid, box }) => {
    sweep(
      [
        [0, 11.5, 9, 7.6, 5.4, 5.8],
        [0, 19.5, 14, 7.4, 5.6, 5.6],
        [0, 28.5, 18.5, 7.6, 5.6, 5.6],
        [0, 36.5, 22.0, 7.8, 5.4, 5.6],
      ],
      tergiteShade,
      'glaze'
    );
    // Overlapping dorsal armor shields + symmetrical luminous spiracle jewels + curved rearing side-legs!
    for (const [sy, sz] of [[18, 12], [26, 15.5], [34, 19]]) {
      ellipsoid(0, sy + 2.0, sz - 1.5, 8.6, 3.2, 4.2, armorRim, 'glaze');
      box(-8, sy + 1, sz - 2, -6, sy + 3, sz, spiracleGlow, 'emissive_rune');
      box(6, sy + 1, sz - 2, 8, sy + 3, sz, spiracleGlow, 'emissive_rune');
      // Menacing curled rearing centipede legs jutting wide on raised trunk!
      for (const s of [-1, 1]) {
        sweep(
          [
            [s * 7.2, sy, sz + 3.0, 2.0, 1.8, 2.0],
            [s * 13.8, sy + 1.5, sz + 5.8, 1.6, 1.5, 1.6],
            [s * 16.5, sy - 2.5, sz + 7.5, 1.2, 1.2, 1.2],
          ],
          armorDeep,
          'glaze'
        );
      }
    }
  }, 'glaze');

  // 6. SEG_NECK (flared upper cobra-collar segment supporting head, 2 drawCalls: scale + emissive_rune)
  part('seg_neck', 'seg_arch', [0, 37, 22], [-18, 34, 16], [18, 54, 34], ({ sweep, ellipsoid, box }) => {
    sweep(
      [
        [0, 36.5, 22.0, 7.6, 5.2, 5.6],
        [0, 44.0, 24.5, 8.4, 5.2, 5.8],
        [0, 50.5, 26.5, 7.6, 4.8, 5.6],
      ],
      (x, y, z) => (Math.abs(x) >= 6.5 ? chitinTip(x, y, z) : chitinMid(x, y, z)),
      'scale'
    );
    // Flared hood-like dorsal collar scute
    ellipsoid(0, 45.0, 22.5, 10.6, 4.0, 4.2, chitinDark, 'scale');
    for (const s of [-1, 1]) {
      box(s < 0 ? -10 : 8, 44, 21, s < 0 ? -8 : 10, 46, 23, spiracleGlow, 'emissive_rune');
      // Outstretched menacing front-flank grasping legs
      sweep(
        [
          [s * 8.0, 43.0, 25.0, 2.0, 1.8, 2.0],
          [s * 14.8, 43.5, 28.5, 1.6, 1.5, 1.6],
          [s * 16.5, 39.5, 31.2, 1.25, 1.2, 1.25],
        ],
        chitinTip,
        'scale'
      );
    }
  }, 'scale');

  // 7. HEAD (3 drawCalls: scale + forged_metal venomous hooked forcipules + emissive_rune eyes & venom tips!)
  part('head', 'seg_neck', [0, 51, 27], [-22, 42, 12], [22, 66, 44], ({ sweep, ellipsoid, box }) => {
    // Broad flattened armored scolopendra skull
    ellipsoid(0, 53.5, 28.5, 9.2, 5.2, 7.2, (x, y, z) => (y >= 56.5 ? chitinTip(x, y, z) : chitinMid(x, y, z)), 'scale');
    // Overlapping dark armored mandible brow shield
    box(-7, 50, 32, 7, 53, 35, chitinDark, 'scale');

    // Luminous cyan-violet OCELLI EYE CLUSTERS (symmetric & 3x2x3 deep for LOD1!)
    for (const s of [-1, 1]) {
      const ex0 = s < 0 ? -9 : 7;
      const ex1 = s < 0 ? -7 : 9;
      box(ex0, 54, 30, ex1, 56, 33, eyeClusterColor, 'eye_luminous');
    }
    // Central glowing forehead crest rune diamond
    box(-1, 57, 32, 1, 58, 34, () => 0x59f5ff, 'emissive_rune');

    // Sweeping segmented curved antennae arcing wide and back-upward (2-vox thick base!)
    for (const s of [-1, 1]) {
      sweep(
        [
          [s * 5.2, 56.0, 32.5, 1.6, 1.5, 1.6],
          [s * 11.5, 60.5, 29.5, 1.4, 1.3, 1.4],
          [s * 16.8, 63.2, 22.0, 1.25, 1.2, 1.25],
          [s * 19.5, 61.8, 14.5, 1.15, 1.15, 1.15],
        ],
        chitinTip,
        'scale'
      );
    }

    // Hooked venomous FORCIPULE FANGS (`forged_metal`) curling dramatically forward & inward!
    for (const s of [-1, 1]) {
      sweep(
        [
          [s * 6.0, 50.0, 31.0, 2.4, 2.2, 2.4],
          [s * 9.8, 47.2, 36.5, 2.1, 2.0, 2.2],
          [s * 7.8, 44.5, 41.2, 1.7, 1.7, 1.8],
          [s * 3.8, 43.8, 42.2, 1.3, 1.4, 1.4],
        ],
        (x, y, z) => (z >= 39 ? fangEdge(x, y, z) : fangSteel(x, y, z)),
        'forged_metal'
      );
      // Glowing cyan venom droplet bead crowning each curved fang tip (`emissive_rune`, 2x2x2!)
      box(s < 0 ? -5 : 3, 43, 41, s < 0 ? -3 : 5, 44, 43, () => 0x5ef6ff, 'emissive_rune');
    }
  }, 'scale');

  // 8. FOUR ARTICULATED LEG-BANK BONES (4 x 1 drawCall: scale, grounded y = 0..2!)
  part('legs_rear_l', 'seg_mid_b', [-2, 8, -22], [-22, 0, -38], [6, 15, -14], ({ sweep, box }) => {
    drawLegPair(sweep, box, -1, -2, 8, -30, -15, -34);
    drawLegPair(sweep, box, -1, 1, 8, -22, -16, -24);
  }, 'scale');

  part('legs_rear_r', 'seg_mid_b', [12, 8, -22], [4, 0, -34], [28, 15, -10], ({ sweep, box }) => {
    drawLegPair(sweep, box, 1, 11, 8, -26, 14, -29);
    drawLegPair(sweep, box, 1, 14, 8, -16, 12, -16);
  }, 'scale');

  part('legs_front_l', 'seg_mid_a', [-4, 9, 0], [-26, 0, -12], [4, 16, 16], ({ sweep, box }) => {
    drawLegPair(sweep, box, -1, -2, 8.5, -5, -17, -6);
    drawLegPair(sweep, box, -1, -4, 9.5, 4, -18, 8);
  }, 'scale');

  part('legs_front_r', 'seg_mid_a', [6, 9, 0], [-2, 0, -10], [28, 16, 16], ({ sweep, box }) => {
    drawLegPair(sweep, box, 1, 6, 8.5, -4, 17, -4);
    drawLegPair(sweep, box, 1, 5, 9.5, 5, 18, 9);
  }, 'scale');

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
      maxHp: 102,
      ac: 16,
      speed: 9.0,
      abilities: { STR: 16, DEX: 17, CON: 15, INT: 2, WIS: 12, CHA: 4 },
      actions: ['venom_forcipule_bite', 'coil_lash', 'bioluminescent_spit'],
      xpReward: 680,
    },
    buildRigFn() {
      return buildGlowCarapaceCentipedeVisual();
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
  tags: Object.freeze(['fauna', 'creature', 'insectoid', 'centipede', 'underdark', 'bioluminescent', 'arachnid', BIOME_ID]),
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
    declaredVertices: 7600,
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
    azimuthDeg: 40,
    elevationDeg: 20,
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
      stature: 1.625,
      width: 1.325,
      bodyLength: 2.4,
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
  buildVisual: buildGlowCarapaceCentipedeVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
