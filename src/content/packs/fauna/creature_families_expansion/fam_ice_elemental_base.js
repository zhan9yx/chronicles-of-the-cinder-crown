/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_ice_elemental_base.js
 * Session 5 Phase 4 - Wave P4F09 (Ice Elemental Base / Frost Crystal Spirit).
 *
 * Implements the V3.2 Mastercraft articulated floating-ethereal model for the
 * ice elemental family (`ice_elemental` / `cfam_ice_elemental_base`):
 * - Glacial crystal spirit (`icefield` / `snow_pass` / `dungeon`) rising from a
 *   spiraling frost-mist crystal vortex pillar grounded flush at y = 0 across
 *   both LOD0 and LOD1 (`tail_0`, `tail_1`).
 * - Direct Skill 13 multi-material mesh buffer bindings:
 *   - `translucent_crystal`: faceted glacial ice body, angular crystal chestplate,
 *     orbiting frost-shard ring, icicle shoulder spires, and crystalline claws.
 *   - `emissive_rune`: luminous suspended frost-heart crystal core, glowing chest
 *     rune fissures, piercing ice-blue eyes, crown tips, and vortex rune bands.
 *   - `matte_voxel`: packed rime-snow crust, permafrost collar, and frosted cuff
 *     plates for crisp opaque contrast.
 * - Strictly mirrored `L = -X, R = +X`, wired with `JointConstraints`
 *   (`jointLimits`) and `MOTION_FIT` (`preset: 'gel'`), with pure voxel-sculpted
 *   visage and zero condyle helpers.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'cfam_ice_elemental_base';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.019;

const RANKS = Object.freeze(['common', 'glacial']);
const FORMS = Object.freeze(['base', 'crystal_crown']);
const COATS = Object.freeze([null, 'aurora_violet']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'ice_elemental',
  rank: 'common',
  specialty: null,
  form: 'base',
  regional: null,
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'prowl',
  'backstep',
  'attack_claw_l',
  'attack_claw_r',
  'attack_charge',
  'attack_breath',
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'roar',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'floating_ethereal',
  idle: 'perch',
  strideHz: 1.50,
  sway: 0.044,
  lateral: 0.030,
  counter: 0.078,
  tailLag: 0.46,
  crestLag: 0.22,
  breathHz: 0.48,
  breath: 0.016,
  curiosity: 0.22,
  windup: 0.30,
  strike: 0.16,
  recovery: 0.36,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'gel',
  contacts: Object.freeze([
    Object.freeze({
      id: 'base',
      chain: Object.freeze(['pelvis']),
      at: Object.freeze([0, -32.0 * VOXEL_SIZE, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'hand_r',
      bone: 'arm_R_lower',
      at: Object.freeze([0, -16.0 * VOXEL_SIZE, 4.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'hand_l',
      bone: 'arm_L_lower',
      at: Object.freeze([0, -16.0 * VOXEL_SIZE, 4.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'head_top',
      bone: 'head',
      at: Object.freeze([0, 14.0 * VOXEL_SIZE, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'frost_core',
      bone: 'torso',
      at: Object.freeze([0, 14.0 * VOXEL_SIZE, 6.0 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'ice_elemental',
  tier: 'base',
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze([
    Object.freeze({ familyId: 'ice_elemental', rank: 'common', specialty: null, form: 'base', regional: null }),
    Object.freeze({ familyId: 'ice_elemental', rank: 'common', specialty: null, form: 'crystal_crown', regional: null }),
    Object.freeze({ familyId: 'ice_elemental', rank: 'glacial', specialty: null, form: 'base', regional: 'aurora_violet' }),
    Object.freeze({ familyId: 'ice_elemental', rank: 'glacial', specialty: null, form: 'crystal_crown', regional: 'aurora_violet' }),
  ]),
});

export const VARIANT_MATRIX = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  familyId: 'ice_elemental',
  speciesId: 'ice_elemental',
  assetId: ASSET_ID,
  voxelSizeMeters: VOXEL_SIZE,
  defaultLook: DEFAULT_LOOK,
  ranks: RANKS,
  forms: FORMS,
  regionalCoats: COATS,
  coveredCount: 4,
  looks: Object.freeze([
    Object.freeze({
      key: 'common_base_plain',
      look: Object.freeze({ familyId: 'ice_elemental', rank: 'common', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Glacial ice elemental with translucent faceted ice chestplate, suspended cyan frost-heart core, orbiting crystal shard ring, frost-claw arms, and grounded rime-vortex pillar.',
    }),
    Object.freeze({
      key: 'common_crystal_crown_plain',
      look: Object.freeze({ familyId: 'ice_elemental', rank: 'common', specialty: null, form: 'crystal_crown', regional: null }),
      structuralSummary: 'Crowned frost elemental bearing taller multi-tiered icicle crest spires and an expanded translucent shard halo.',
    }),
    Object.freeze({
      key: 'glacial_base_aurora_violet',
      look: Object.freeze({ familyId: 'ice_elemental', rank: 'glacial', specialty: null, form: 'base', regional: 'aurora_violet' }),
      structuralSummary: 'Deep-glacier aurora elemental refracting pale violet-indigo runes through denser rime-snow shoulder plates.',
    }),
    Object.freeze({
      key: 'glacial_crystal_crown_aurora_violet',
      look: Object.freeze({ familyId: 'ice_elemental', rank: 'glacial', specialty: null, form: 'crystal_crown', regional: 'aurora_violet' }),
      structuralSummary: 'Full glacial aurora-violet silhouette with towering crystalline diadem, heavy frost spires, and radiant core.',
    }),
  ]),
});

const ORAL_META = Object.freeze({
  back: 3,
  tip: 9,
  lipY: 75,
  throat: 0x2a78b8,
  palate: 0x5bc8f5,
  tongue: 0xcff8ff,
  gum: 0x1e4d78,
  teeth: 0xeafcff,
  baleen: false,
});

const ICE_ELEMENTAL_JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', true, { rx: [-0.22, 0.24], ry: [-0.30, 0.30], rz: [-0.20, 0.20] }),
  tail_0: jointLimits('tail', false, { rx: [-0.24, 0.24], ry: [-0.36, 0.36], rz: [-0.24, 0.24] }),
  tail_1: jointLimits('tail', false, { rx: [-0.26, 0.26], ry: [-0.40, 0.40], rz: [-0.26, 0.26] }),
  torso: jointLimits('torso', false, { rx: [-0.24, 0.28], ry: [-0.34, 0.34], rz: [-0.22, 0.22] }),
  neck_0: jointLimits('neck', false, { rx: [-0.32, 0.36], ry: [-0.42, 0.42], rz: [-0.22, 0.22] }),
  head: jointLimits('head', false, { rx: [-0.34, 0.38], ry: [-0.48, 0.48], rz: [-0.24, 0.24] }),
  arm_L_upper: jointLimits('shoulder', false, { rx: [-1.24, 0.90], ry: [-0.48, 0.48], rz: [-0.66, 0.32] }),
  arm_R_upper: jointLimits('shoulder', false, { rx: [-1.24, 0.90], ry: [-0.48, 0.48], rz: [-0.32, 0.66] }),
  arm_L_lower: jointLimits('elbow', false, { rx: [-1.28, 0.22], ry: [-0.26, 0.26], rz: [-0.20, 0.20] }),
  arm_R_lower: jointLimits('elbow', false, { rx: [-1.28, 0.22], ry: [-0.26, 0.26], rz: [-0.20, 0.20] }),
});

// Paint shaders (ALWAYS evaluated immediately via fn(x, y, z) to return pure hex integers)
const rimeSnow = paint('ashlar', 0xd8eef7);
const rimeShade = paint('ashlar', 0x99bdd4);
const permaSlate = paint('ashlar', 0x4c6f8c);
const crystalIce = paint('glaze', 0x6ecdf2);
const crystalDeep = paint('glaze', 0x2f7eb8);
const crystalPale = paint('glaze', 0xb8ecff);
const runeCyan = paint('glaze', 0x52f2ff);
const runeWhite = paint('glaze', 0xe6ffff);
const auroraCore = paint('glaze', 0x9c82ff);
const auroraIce = paint('glaze', 0x82b8ff);
const auroraDeep = paint('glaze', 0x4b58b0);

const PAL = Object.freeze({
  coreGlare: 0xf0ffff,
  auroraGlare: 0xede6ff,
  abyssIce: 0x16324f,
});

function resolveLook(ctx = {}) {
  let rawLook = ctx?.look;
  if (!rawLook && typeof ctx?.variantIndex === 'number') {
    const idx = Math.abs(Math.floor(ctx.variantIndex)) % VARIANT_MATRIX.looks.length;
    rawLook = VARIANT_MATRIX.looks[idx].look;
  }
  if (!rawLook || typeof rawLook !== 'object') return DEFAULT_LOOK;
  return {
    familyId: rawLook.familyId ?? 'ice_elemental',
    rank: rawLook.rank === 'glacial' ? 'glacial' : 'common',
    specialty: null,
    form: rawLook.form === 'crystal_crown' ? 'crystal_crown' : 'base',
    regional: rawLook.regional === 'aurora_violet' ? 'aurora_violet' : null,
  };
}

function makeMaterialSculptor(boneFn) {
  boneFn('root', null, [0, 0, 0]);
  return (name, parent, pivot, lo, hi, draw) => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    if (dims.some((n) => n < 2 || n > 256)) throw RangeError('Split oversized bone ' + name);
    boneFn(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const point = (x, y, z, color, matKey = 'matte_voxel') => {
        if (color == null || color === 0) return;
        const col = typeof color === 'function' ? color(x, y, z) : color;
        if (col != null && col !== 0) g.set(x - a, y - b, z - c, col, matKey);
      };
      const rod = (nodes, color, matKey = 'translucent_crystal') => {
        const colorFn = typeof color === 'function'
          ? (lx, ly, lz) => color(lx + a, ly + b, lz + c)
          : null;
        g.sculptTaperedSpine(
          nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
          { color: typeof color === 'number' ? color : 0x6ecdf2, colorFn, matKey, stepsPerSeg: 44 },
        );
      };
      const box = (x0, y0, z0, x1, y1, z1, colFn, matKey = 'matte_voxel') => {
        const ix0 = Math.round(Math.min(x0, x1));
        const ix1 = Math.round(Math.max(x0, x1));
        const iy0 = Math.round(Math.min(y0, y1));
        const iy1 = Math.round(Math.max(y0, y1));
        const iz0 = Math.round(Math.min(z0, z1));
        const iz1 = Math.round(Math.max(z0, z1));
        for (let x = ix0; x <= ix1; x += 1) {
          for (let y = iy0; y <= iy1; y += 1) {
            for (let z = iz0; z <= iz1; z += 1) {
              const res = typeof colFn === 'function' ? colFn(x, y, z) : colFn;
              if (res == null || res === 0) continue;
              if (Array.isArray(res)) point(x, y, z, res[0], res[1] ?? matKey);
              else point(x, y, z, res, matKey);
            }
          }
        }
      };
      draw({ g, lo, hi, point, rod, box });
    });
  };
}

function applyIceElementalMotion(n, t, clip) {
  const a = String(clip || 'idle').toLowerCase();
  const hover = a === 'death' ? 0 : 1.0;

  if (n.name === 'tail_0') {
    n.rotation.y += 0.22 * Math.sin(t * 2.1) * hover;
    n.rotation.z += 0.08 * Math.cos(t * 1.9) * hover;
  } else if (n.name === 'tail_1') {
    n.rotation.y += 0.30 * Math.sin(t * 2.1 - 0.7) * hover;
    n.rotation.z += 0.12 * Math.cos(t * 1.9 - 0.5) * hover;
  }

  if (a === 'attack_claw_l') {
    const s = Math.max(0, Math.sin(t * Math.PI * 2));
    if (n.name === 'arm_L_upper') n.rotation.x -= 0.72 * s;
    if (n.name === 'arm_L_lower') n.rotation.x -= 0.50 * s;
    if (n.name === 'torso') n.rotation.y += 0.22 * s;
  } else if (a === 'attack_claw_r') {
    const s = Math.max(0, Math.sin(t * Math.PI * 2));
    if (n.name === 'arm_R_upper') n.rotation.x -= 0.72 * s;
    if (n.name === 'arm_R_lower') n.rotation.x -= 0.50 * s;
    if (n.name === 'torso') n.rotation.y -= 0.22 * s;
  } else if (a === 'attack_breath' || a === 'special' || a === 'roar') {
    const pulse = Math.max(0, Math.sin(t * Math.PI * 1.8));
    if (n.name === 'torso') n.rotation.x -= 0.14 * pulse;
    if (n.name === 'head') n.rotation.x -= 0.18 * pulse;
    if (n.name === 'arm_L_upper') {
      n.rotation.z -= 0.42 * pulse;
      n.rotation.x -= 0.30 * pulse;
    }
    if (n.name === 'arm_R_upper') {
      n.rotation.z += 0.42 * pulse;
      n.rotation.x -= 0.30 * pulse;
    }
  } else if (a === 'attack_stomp' || a === 'attack_charge') {
    const slam = Math.max(0, Math.sin(t * Math.PI * 2.2));
    if (n.name === 'torso') n.rotation.x += 0.18 * slam;
    if (n.name === 'arm_L_upper' || n.name === 'arm_R_upper') n.rotation.x -= 0.60 * slam;
  }
}

export function buildIceElementalBaseRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = Number(ctx.lodLevel ?? ctx.lod ?? 0) >= 1 ? 1 : 0;
  const vs = Number.isFinite(ctx.voxelSizeMeters)
    ? ctx.voxelSizeMeters
    : (Number.isFinite(ctx.voxelSize) ? ctx.voxelSize : VOXEL_SIZE);
  const look = resolveLook(ctx);

  const isAurora = look.regional === 'aurora_violet';
  const isGlacial = look.rank === 'glacial';
  const isCrowned = look.form === 'crystal_crown';

  const iceBody = isAurora ? auroraIce : crystalIce;
  const iceDeep = isAurora ? auroraDeep : crystalDeep;
  const iceEdge = crystalPale;
  const runeGlow = isAurora ? auroraCore : runeCyan;
  const coreGlareHex = isAurora ? PAL.auroraGlare : PAL.coreGlare;

  const rigCtx = { ...ctx, lodLevel };

  const kernel = rig(id, vs, 'biped', rigCtx, {
    oral: ORAL_META,
    limits: ICE_ELEMENTAL_JOINT_LIMITS,
    motionProfile: MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
    solve: applyIceElementalMotion,
  });

  const bone = makeMaterialSculptor(kernel.bone);

  // 1. Pelvis: faceted crystal waist prism + suspended orbiting frost-shard ring
  bone('pelvis', 'root', [0, 32, 0], [-16, 23, -16], [16, 40, 16], ({ box, rod }) => {
    // Inner luminous frost conduit (`emissive_rune`)
    rod(
      [
        [0, 24, 0, 3.0],
        [0, 32, 0, 4.2],
        [0, 39, 0, 4.8],
      ],
      (x, y, z) => (Math.abs(x) + Math.abs(z) <= 2 ? runeWhite(x, y, z) : runeGlow(x, y, z)),
      'emissive_rune',
    );

    // Outer hexagonal translucent crystal waist shell (`translucent_crystal`)
    box(-8, 25, -8, 8, 39, 8, (x, y, z) => {
      const t = (y - 25) / 14;
      const rad = 4.6 + t * 2.8;
      const hex = Math.max(Math.abs(x), Math.abs(x) * 0.5 + Math.abs(z) * 0.866);
      if (hex < rad - 2.1 || hex > rad) return null;
      return [hex > rad - 0.9 ? iceEdge(x, y, z) : iceBody(x, y, z), 'translucent_crystal'];
    }, 'translucent_crystal');

    // Orbiting detached frost-crystal shard ring around waist (`translucent_crystal` + `emissive_rune` cores)
    const ringRadius = isCrowned ? 12.6 : 11.4;
    const shardCount = 6;
    for (let i = 0; i < shardCount; i += 1) {
      const ang = (i / shardCount) * Math.PI * 2 + 0.25;
      const cx = Math.round(Math.cos(ang) * ringRadius);
      const cz = Math.round(Math.sin(ang) * ringRadius);
      const cy = 32 + (i % 2 === 0 ? 2 : -2);
      box(cx - 2, cy - 3, cz - 2, cx + 2, cy + 3, cz + 2, (x, y, z) => {
        const dy = Math.abs(y - cy);
        const hr = Math.max(0.6, 2.1 - dy * 0.55);
        if (Math.abs(x - cx) + Math.abs(z - cz) > hr) return null;
        if (dy === 0 && x === cx && z === cz) return [runeGlow(x, y, z), 'emissive_rune'];
        return [dy >= 2 ? iceEdge(x, y, z) : iceBody(x, y, z), 'translucent_crystal'];
      }, 'translucent_crystal');
    }
  });

  // 2. Tail_0: upper tapering crystalline frost column with spiral rune ribbon
  bone('tail_0', 'pelvis', [0, 26, 0], [-10, 12, -10], [10, 27, 10], ({ box, rod }) => {
    rod(
      [
        [0, 26, 0, 5.2],
        [0, 19, -0.5, 4.1],
        [0, 12, 0.5, 3.2],
      ],
      (x, y, z) => (((x + y + z) & 3) === 0 ? iceDeep(x, y, z) : iceBody(x, y, z)),
      'translucent_crystal',
    );

    box(-7, 13, -7, 7, 26, 7, (x, y, z) => {
      const ang = Math.atan2(z, x);
      const spiral = Math.sin(ang * 2 + y * 0.42);
      const r = Math.hypot(x, z);
      const targetR = 3.2 + ((y - 12) / 14) * 2.4;
      if (spiral < 0.72 || Math.abs(r - targetR) > 1.1) return null;
      return [runeGlow(x, y, z), 'emissive_rune'];
    }, 'emissive_rune');
  });

  // 3. Tail_1: lower frost-mist ice vortex pillar grounded STRICTLY flush at y = 0 (both LOD0 & LOD1)
  bone('tail_1', 'tail_0', [0, 13, 0], [-12, 0, -12], [12, 14, 12], ({ box, rod }) => {
    rod(
      [
        [0, 13, 0, 3.4],
        [0, 7, 0, 4.4],
        [0, 2, 0, 6.2],
        [0, 0, 0, 7.6],
      ],
      (x, y, z) => (y <= 2 ? rimeSnow(x, y, z) : iceBody(x, y, z)),
      'translucent_crystal',
    );

    // Solid grounded rime-ice swirl base disk at y = 0..3 (`matte_voxel` + `translucent_crystal` + `emissive_rune`)
    box(-10, 0, -10, 10, 3, 10, (x, y, z) => {
      const r = Math.hypot(x, z);
      const maxR = 9.4 - y * 1.4;
      if (r > maxR) return null;
      if (y === 0 && r <= 7.2) {
        return [r < 3.6 ? runeGlow(x, y, z) : rimeSnow(x, y, z), r < 3.6 ? 'emissive_rune' : 'matte_voxel'];
      }
      const swirl = Math.sin(Math.atan2(z, x) * 3 + r * 0.55 - y * 0.6);
      if (r > maxR - 2.6 && swirl < -0.15) return null;
      if (swirl > 0.65 && y >= 1) return [runeGlow(x, y, z), 'emissive_rune'];
      return [r > maxR - 2.0 ? iceEdge(x, y, z) : rimeShade(x, y, z), r > maxR - 2.0 ? 'translucent_crystal' : 'matte_voxel'];
    }, 'matte_voxel');

    // Six jagged ice crystal fins sprouting upward from the vortex rim (`translucent_crystal`)
    for (let i = 0; i < 6; i += 1) {
      const ang = (i / 6) * Math.PI * 2;
      const sx = Math.round(Math.cos(ang) * 7.2);
      const sz = Math.round(Math.sin(ang) * 7.2);
      box(sx - 1, 1, sz - 1, sx + 1, 6, sz + 1, (x, y, z) => {
        if (y >= 5 && (x !== sx || z !== sz)) return null;
        return [y >= 4 ? iceEdge(x, y, z) : iceDeep(x, y, z), 'translucent_crystal'];
      }, 'translucent_crystal');
    }
  });

  // 4. Torso: angular faceted ice-shell chestplate, suspended glowing crystal heart, rime pauldrons, back icicles
  bone('torso', 'pelvis', [0, 38, 0], [-18, 36, -12], [18, 66, 12], ({ box }) => {
    // Suspended glowing faceted frost-heart diamond core inside chest (`emissive_rune`)
    box(-6, 44, -5, 6, 58, 6, (x, y, z) => {
      const manhattan = Math.abs(x) * 1.15 + Math.abs(y - 51) * 0.85 + Math.abs(z - 0.5) * 1.15;
      if (manhattan > 6.6) return null;
      if (manhattan < 2.6) return [coreGlareHex, 'emissive_rune'];
      if (manhattan < 4.6) return [runeWhite(x, y, z), 'emissive_rune'];
      return [runeGlow(x, y, z), 'emissive_rune'];
    }, 'emissive_rune');

    // Broad angular translucent ice-crystal ribcage & chest carapace (`translucent_crystal`)
    box(-13, 38, -9, 13, 62, 9, (x, y, z) => {
      const t = (y - 38) / 24;
      const rx = 6.2 + t * 5.8 - Math.max(0, t - 0.82) * 8.0;
      const rz = 5.4 + Math.sin(t * Math.PI) * 3.0;
      const nx = Math.abs(x) / Math.max(1, rx);
      const nz = Math.abs(z) / Math.max(1, rz);
      const facet = Math.max(nx, nz, (nx + nz) * 0.72);
      if (facet > 1.0 || facet < 0.62) return null;
      // Open diamond window on front chest to reveal the suspended glowing frost-heart core
      if (z > 2 && Math.abs(x) * 1.1 + Math.abs(y - 51) * 0.9 < 5.6) return null;
      // Glowing rune fissure lines along the lower ribcage
      if (Math.abs((y - 44) - Math.abs(x) * 0.65) < 0.75 && z > 0) {
        return [runeGlow(x, y, z), 'emissive_rune'];
      }
      if (facet > 0.90) return [iceEdge(x, y, z), 'translucent_crystal'];
      return [z < -3 ? iceDeep(x, y, z) : iceBody(x, y, z), 'translucent_crystal'];
    }, 'translucent_crystal');

    // Rime-snow & permafrost collar / upper chest armor plates (`matte_voxel`)
    box(-14, 56, -8, 14, 64, 8, (x, y, z) => {
      const dist = Math.hypot(x / 13.5, z / 7.5);
      if (dist > 1.0 || dist < 0.56) return null;
      if (y < 58 && Math.abs(x) < 6 && z > 2) return null;
      const topSnow = y >= 61;
      return [topSnow ? rimeSnow(x, y, z) : permaSlate(x, y, z), 'matte_voxel'];
    }, 'matte_voxel');

    // Mirrored jagged glacial shoulder crystal spires (L = -X, R = +X)
    const spireHeight = isGlacial ? 66 : 64;
    for (const side of [-1, 1]) {
      const sx = side * 13;
      box(sx - 4, 54, -6, sx + 4, spireHeight, 6, (x, y, z) => {
        const dy = Math.max(0, y - 54);
        const slopeX = sx + side * (dy * 0.28);
        const taper = Math.max(0.8, 3.6 - dy * 0.26);
        if (Math.abs(x - slopeX) + Math.abs(z) * 0.9 > taper) return null;
        if (y >= spireHeight - 2) return [runeGlow(x, y, z), 'emissive_rune'];
        if (y <= 57 && Math.abs(z) <= 3) return [rimeSnow(x, y, z), 'matte_voxel'];
        return [iceBody(x, y, z), 'translucent_crystal'];
      }, 'translucent_crystal');
    }

    // Back vertical icicle ridge crest (`translucent_crystal` + `emissive_rune` tips)
    for (const dx of [-4, 0, 4]) {
      const tipY = dx === 0 ? 65 : 62;
      box(dx - 1, 46, -11, dx + 1, tipY, -7, (x, y, z) => {
        const dy = y - 46;
        const backZ = -8.0 - dy * 0.14;
        if (Math.abs(z - backZ) > 1.4 || (y > tipY - 3 && x !== dx)) return null;
        return [y >= tipY - 1 ? runeGlow(x, y, z) : iceDeep(x, y, z), y >= tipY - 1 ? 'emissive_rune' : 'translucent_crystal'];
      }, 'translucent_crystal');
    }
  });

  // 5. Neck_0: chiseled crystalline prism neck with glowing core vein
  bone('neck_0', 'torso', [0, 62, 0], [-6, 60, -6], [6, 70, 6], ({ box }) => {
    box(-4, 61, -4, 4, 69, 4, (x, y, z) => {
      const hex = Math.max(Math.abs(x), Math.abs(z));
      if (hex > 3.2) return null;
      if (Math.abs(x) <= 1 && Math.abs(z) <= 1) return [runeGlow(x, y, z), 'emissive_rune'];
      return [iceBody(x, y, z), 'translucent_crystal'];
    }, 'translucent_crystal');
  });

  // 6. Head: angular faceted frost-crystal visage, luminous eyes, swept-back icicle crown
  bone('head', 'neck_0', [0, 68, 0], [-10, 66, -11], [10, 88, 10], ({ box }) => {
    box(-7, 68, -7, 7, 81, 8, (x, y, z) => {
      const ny = (y - 74.5) / 6.8;
      const rx = 6.2 - Math.abs(ny) * 2.2;
      const rz = 6.6 - Math.abs(ny) * 2.0 + (z > 0 && y < 74 ? 1.0 : 0);
      const nx = Math.abs(x) / Math.max(1, rx);
      const nz = Math.abs(z) / Math.max(1, rz);
      const facet = Math.max(nx, nz, (nx + nz) * 0.74);
      if (facet > 1.0) return null;
      if (z >= 4 && y >= 74 && y <= 76 && Math.abs(x) >= 2 && Math.abs(x) <= 4) {
        return [PAL.abyssIce, 'matte_voxel'];
      }
      if (z >= 5 && y === 70 && Math.abs(x) <= 2) {
        return [runeGlow(x, y, z), 'emissive_rune'];
      }
      if (y >= 78 && z >= 2 && facet > 0.76) {
        return [rimeSnow(x, y, z), 'matte_voxel'];
      }
      return [facet > 0.88 ? iceEdge(x, y, z) : iceBody(x, y, z), 'translucent_crystal'];
    }, 'translucent_crystal');

    // Piercing luminous ice-crystal eyes (`emissive_rune`)
    for (const side of [-1, 1]) {
      box(side * 2, 74, 5, side * 4, 76, 7, (x, y, z) => {
        if (y === 75 && Math.abs(x) === 3) return [coreGlareHex, 'emissive_rune'];
        return [runeWhite(x, y, z), 'emissive_rune'];
      }, 'emissive_rune');
    }

    // Swept-back glacial crystal crown spires (`translucent_crystal` + glowing `emissive_rune` tips)
    const crownBoost = isCrowned ? 3 : 0;
    const spires = [
      { x: 0, h: 85 + crownBoost, zOff: -1 },
      { x: -4, h: 83 + crownBoost, zOff: -2 },
      { x: 4, h: 83 + crownBoost, zOff: -2 },
      { x: -6, h: 80 + Math.floor(crownBoost * 0.7), zOff: -4 },
      { x: 6, h: 80 + Math.floor(crownBoost * 0.7), zOff: -4 },
    ];
    for (const sp of spires) {
      box(sp.x - 1, 79, sp.zOff - 4, sp.x + 1, sp.h, sp.zOff + 2, (x, y, z) => {
        const dy = y - 79;
        const cz = sp.zOff - dy * 0.32;
        if (Math.abs(z - cz) > 1.2) return null;
        if (y >= sp.h - 2 && x !== sp.x) return null;
        return [y >= sp.h - 1 ? runeGlow(x, y, z) : iceEdge(x, y, z), y >= sp.h - 1 ? 'emissive_rune' : 'translucent_crystal'];
      }, 'translucent_crystal');
    }
  });

  // 7-10. Mirrored glacial arms (L = -X, R = +X)
  for (const side of [-1, 1]) {
    const tag = side < 0 ? 'L' : 'R';
    const sx = side * 14;
    const elbowX = side * 17;

    bone(
      `arm_${tag}_upper`,
      'torso',
      [sx, 57, 0],
      [Math.min(sx - 5, elbowX - 5), 40, -6],
      [Math.max(sx + 5, elbowX + 5), 62, 6],
      ({ box, rod }) => {
        rod(
          [
            [sx, 57, 0, 2.2],
            [side * 15.5, 49, 0.5, 2.0],
            [elbowX, 42, 1.5, 1.8],
          ],
          (x, y, z) => runeGlow(x, y, z),
          'emissive_rune',
        );

        box(
          Math.min(sx, elbowX) - 4,
          42,
          -4,
          Math.max(sx, elbowX) + 4,
          59,
          5,
          (x, y, z) => {
            const t = (57 - y) / 15;
            const cx = sx + (elbowX - sx) * Math.max(0, Math.min(1, t));
            const cz = t * 1.5;
            const d = Math.abs(x - cx) + Math.abs(z - cz);
            if (d < 2.2 || d > 4.2) return null;
            return [d > 3.4 ? iceEdge(x, y, z) : iceBody(x, y, z), 'translucent_crystal'];
          },
          'translucent_crystal',
        );

        box(sx - 4, 55, -4, sx + 4, 61, 4, (x, y, z) => {
          const d = Math.hypot((x - sx) / 3.8, (y - 58) / 3.0, z / 3.8);
          if (d > 1.0 || d < 0.58) return null;
          return [y >= 59 ? rimeSnow(x, y, z) : rimeShade(x, y, z), 'matte_voxel'];
        }, 'matte_voxel');
      },
    );

    bone(
      `arm_${tag}_lower`,
      `arm_${tag}_upper`,
      [elbowX, 43, 1.5],
      [elbowX - 6, 22, -4],
      [elbowX + 6, 45, 10],
      ({ box, rod }) => {
        rod(
          [
            [elbowX, 43, 1.5, 2.8],
            [elbowX, 36, 3.0, 3.4],
            [elbowX, 29, 5.0, 3.8],
          ],
          (x, y, z) => (y <= 32 ? iceEdge(x, y, z) : iceBody(x, y, z)),
          'translucent_crystal',
        );

        rod(
          [
            [elbowX, 41, 2.0, 1.4],
            [elbowX, 34, 3.6, 1.6],
            [elbowX, 29, 5.2, 1.8],
          ],
          (x, y, z) => (y <= 31 ? runeWhite(x, y, z) : runeGlow(x, y, z)),
          'emissive_rune',
        );

        const hx = Math.round(elbowX);
        box(hx - 4, 38, -1, hx + 4, 41, 6, (x, y, z) => {
          const d = Math.hypot(x - hx, z - 2.2);
          if (d < 2.6 || d > 4.1) return null;
          return [y >= 40 ? rimeSnow(x, y, z) : permaSlate(x, y, z), 'matte_voxel'];
        }, 'matte_voxel');

        for (const dx of [-2, 0, 2]) {
          const clawLen = dx === 0 ? 23 : 25;
          box(hx + dx, clawLen, 5, hx + dx, 29, 8, (x, y, z) => {
            const tipZ = 6.0 + (29 - y) * 0.32;
            if (Math.abs(z - tipZ) > 0.9) return null;
            return [y <= clawLen + 1 ? runeWhite(x, y, z) : iceEdge(x, y, z), y <= clawLen + 1 ? 'emissive_rune' : 'translucent_crystal'];
          }, 'translucent_crystal');
        }
      },
    );
  }

  const handle = kernel.complete();
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.lodStep = lodLevel >= 1 ? 2 : 1;
  handle.availableActions = AVAILABLE_ACTIONS;
  return handle;
}

export function build(id = ASSET_ID, ctx = {}) {
  const handle = buildIceElementalBaseRig(id, ctx);
  if (ctx.scope && typeof ctx.scope.onDispose === 'function' && !ctx.scope.disposed) {
    const rawDispose = handle.dispose.bind(handle);
    const cancel = ctx.scope.onDispose(rawDispose);
    handle.dispose = () => {
      cancel?.();
      rawDispose();
    };
  }
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(ASSET_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.44, y: 0, z: -0.32 }),
  max: Object.freeze({ x: 0.44, y: 1.69, z: 0.32 }),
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
    tag: 'monster_hitbox',
    bounds: DEFAULT_BOUNDS,
  }),
]);

function makeSocket(socketId, parentBoneId, x, y, z) {
  return Object.freeze({
    socketId,
    parentBoneId,
    position: Object.freeze({ x, y, z }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  });
}

const SOCKETS = Object.freeze([
  makeSocket('hand.R', 'arm_R_lower', 0.0, -0.30, 0.10),
  makeSocket('hand.L', 'arm_L_lower', 0.0, -0.30, 0.10),
  makeSocket('head', 'head', 0.0, 0.28, 0.0),
  makeSocket('back.high', 'torso', 0.0, 0.36, -0.18),
  makeSocket('core', 'torso', 0.0, 0.24, 0.12),
]);

const ICE_ELEMENTAL_ARCHETYPE_INSTANCE = new ArticulatedCreatureSculptBase({
  id: ASSET_ID,
  name: '冰元素',
  nameEn: 'Ice Elemental',
  lore: '凝聚于极寒冰原、雪山隘口与冰封地牢的霜晶魔力灵体，由贴地螺旋霜雾冰柱升腾而起，身披棱角分明的半透明冰壳胸甲与霜雪护肩，胸腔悬浮自发光寒冰晶核并环绕冰晶碎环。',
  tags: ['fauna', 'creature', 'creature_family', 'ice_elemental', 'floating_ethereal', 'icefield', 'snow_pass', 'dungeon'],
  icon: `icon_${ASSET_ID}`,
  rigCategory: 'floating_ethereal',
  voxelSize: VOXEL_SIZE,
  combatStats: {
    level: 6,
    maxHp: 68,
    ac: 15,
    speed: 9.8,
    abilities: { STR: 15, DEX: 14, CON: 16, INT: 9, WIS: 12, CHA: 10 },
    actions: ['frost_claw_slash', 'glacial_vortex_pulse', 'freezing_breath'],
    xpReward: 360,
  },
  buildRigFn(_materials, voxelSize = VOXEL_SIZE, variantSeed = 0) {
    const seededLook = VARIANT_MATRIX.looks[Math.abs(Number(variantSeed) || 0) % VARIANT_MATRIX.looks.length].look;
    return buildIceElementalBaseRig(ASSET_ID, { voxelSizeMeters: voxelSize, look: seededLook });
  },
  animateRigFn(rigHandle, animState = 'idle', elapsed = 0) {
    if (rigHandle && typeof rigHandle.animate === 'function') {
      return rigHandle.animate(elapsed, animState);
    }
    return null;
  },
});

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '冰元素',
  nameEn: 'Ice Elemental',
  lore: '凝聚于极寒冰原、雪山隘口与冰封地牢的霜晶魔力灵体，由贴地螺旋霜雾冰柱升腾而起，身披棱角分明的半透明冰壳胸甲与霜雪护肩，胸腔悬浮自发光寒冰晶核并环绕冰晶碎环。',
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'creature',
    'creature_family',
    'ice_elemental',
    'floating_ethereal',
    'icefield',
    'snow_pass',
    'dungeon',
  ]),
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
    maxPrimitives: 180,
    declaredPrimitives: 11,
    maxVertices: 80000,
    declaredVertices: 46000,
    maxDrawCalls: 4,
    declaredDrawCalls: 3,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'translucent_crystal', 'emissive_rune']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  }),
  iconRecipe: Object.freeze({
    recipeId: `icon_${ASSET_ID}`,
    assetId: ASSET_ID,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${ASSET_ID}`,
    azimuthDeg: 32,
    elevationDeg: 20,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.85,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  }),
  creatureFamily: CREATURE_FAMILY,
  variantMatrix: VARIANT_MATRIX,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  creatureMeta: Object.freeze({
    rigCategory: 'floating_ethereal',
    sizeTier: 'medium',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'ice_elemental',
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: AVAILABLE_ACTIONS,
  }),
  combatStats: Object.freeze({
    level: 6,
    maxHp: 68,
    ac: 15,
    speed: 9.8,
    abilities: Object.freeze({ STR: 15, DEX: 14, CON: 16, INT: 9, WIS: 12, CHA: 10 }),
    actions: Object.freeze(['frost_claw_slash', 'glacial_vortex_pulse', 'freezing_breath']),
    xpReward: 360,
  }),
  polymorphicInstance: ICE_ELEMENTAL_ARCHETYPE_INSTANCE,
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
