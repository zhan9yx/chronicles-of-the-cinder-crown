/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_ice_elemental_elite.js
 * Session 5 Phase 4 - Wave P4F09 - Seat neon02
 *
 * Asset: `cfam_ice_elemental_elite`
 * Pack: `pack_fauna_creature_families_expansion`
 * Name: 极寒霜晶领主 / Glacial Frostcrystal Sovereign
 *
 * Creature V3.2 Craft Highlights:
 * - Towering crystalline frost-lord silhouette (`axialProfile`, `sculptor`):
 *   wide swirling glacial ice-vortex crystal pedestal anchored solidly flush at `y = 0` on
 *   both LOD0 and LOD1, faceted translucent frost-crystal chest framing a blazing ice-rune
 *   core (`translucent_crystal` + `emissive_rune`), towering icicle-spire pauldrons bound by
 *   forged frost-iron rune collars (`metallic_forged`), floating dorsal frost-rune halo ring,
 *   regal jagged glacier-crystal crown, and colossal frost-armored gauntlets (ice-blade right
 *   arm and frost-scepter left arm).
 * - Directly binds Skill 13 `translucent_crystal`, `emissive_rune`, and `metallic_forged`
 *   material channels onto compiled mesh buffers alongside `matte_voxel` glacial stone.
 * - Pure voxel-sculpted crystalline frost visage with glowing ice eyes and articulated lower
 *   frost-mandible (strictly without calling `oralSculpt.condyle`).
 * - Strict `L = -X, R = +X` symmetry, pre-wired equipment sockets (`hand.R`, `hand.L`,
 *   `back.high`, `head`), `floating_ethereal` motion profile (`strideHz = 1.46`,
 *   `idle = 'perch'`), `JointConstraints.jointLimits`, and full `VARIANT_MATRIX` /
 *   `CREATURE_FAMILY` coverage.
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import {
  axialProfile,
  sculptor,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';

export const ASSET_ID = 'cfam_ice_elemental_elite';
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.024;

const RANKS = Object.freeze(['specialist', 'chief', 'lord']);
const FORMS = Object.freeze(['base', 'glacier_spire']);
const SPECIALTIES = Object.freeze(['permafrost_warden', 'glacier_reaver', 'rime_archon']);
const REGIONAL_COATS = Object.freeze([null, 'abyssal_glacier']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'ice_elemental',
  rank: 'chief',
  specialty: null,
  form: 'base',
  regional: null,
});

const ALL_COVERED_LOOKS = [];
const EXPLICIT_LOOKS = [];
for (const rank of RANKS) {
  const roles = rank === 'specialist' ? SPECIALTIES : [null];
  for (const specialty of roles) {
    for (const form of FORMS) {
      for (const regional of REGIONAL_COATS) {
        const tuple = Object.freeze({
          familyId: 'ice_elemental',
          rank,
          specialty,
          form,
          regional,
        });
        ALL_COVERED_LOOKS.push(tuple);
        if (!(specialty === null && regional === null)) {
          EXPLICIT_LOOKS.push(tuple);
        }
      }
    }
  }
}

export const VARIANT_MATRIX = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  familyId: 'ice_elemental',
  speciesId: 'ice_elemental',
  assetId: ASSET_ID,
  voxelSizeMeters: VOXEL_SIZE,
  defaultLook: DEFAULT_LOOK,
  ranks: RANKS,
  forms: FORMS,
  specialistRoles: SPECIALTIES,
  regionalCoats: REGIONAL_COATS,
  totalCoveredLooks: ALL_COVERED_LOOKS.length,
  looks: Object.freeze(ALL_COVERED_LOOKS),
});

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'ice_elemental',
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze(EXPLICIT_LOOKS),
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'backstep',
  'attack_charge',
  'attack_stomp',
  'attack_claw_l',
  'attack_claw_r',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'floating_ethereal',
  idle: 'perch',
  strideHz: 1.46,
  sway: 0.068,
  lateral: 0.044,
  counter: 0.085,
  tailLag: 0.42,
  crestLag: 0.26,
  breathHz: 0.36,
  breath: 0.022,
  curiosity: 0.14,
  windup: 0.4,
  strike: 0.18,
  recovery: 0.46,
  availableActions: AVAILABLE_ACTIONS,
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
      at: Object.freeze([0, -26.0 * VOXEL_SIZE, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'hand_r',
      bone: 'arm_R_lower',
      at: Object.freeze([0.1, -0.46, 0.22]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'hand_l',
      bone: 'arm_L_lower',
      at: Object.freeze([-0.1, -0.46, 0.22]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'head_top',
      bone: 'head',
      at: Object.freeze([0, 0.42, 0.04]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

// Evaluated surface painters (always invoked with (x, y, z) to return concrete non-zero hex)
const paintIceDeep = paint('plaster', 0x1e4e7a);
const paintIceMid = paint('plaster', 0x3b82b8);
const paintIceBright = paint('plaster', 0x7dd3fc);
const paintIceFrost = paint('plaster', 0xcbeeff);
const paintAbyssBlue = paint('plaster', 0x2a3b8f);
const paintAbyssMist = paint('plaster', 0x6376d9);
const paintGlacierRock = paint('scale', 0x2c3b4d);
const paintGlacierDark = paint('scale', 0x1c2633);
const paintRuneIron = paint('metal', 0x4b5c73);
const paintRuneSilver = paint('metal', 0x94a8bf);

const PAL = Object.freeze({
  runeCyan: 0x38bdf8,
  runeBright: 0xbae6fd,
  runeWhite: 0xf0f9ff,
  runeCobalt: 0x60a5fa,
  eyeCore: 0x7dd3fc,
  eyeWhite: 0xffffff,
  mawIce: 0x0f2540,
});

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function normalizeLook(raw) {
  if (!raw || typeof raw !== 'object') return DEFAULT_LOOK;
  const rank = RANKS.includes(raw.rank) ? raw.rank : 'chief';
  const specialty = rank === 'specialist' && SPECIALTIES.includes(raw.specialty) ? raw.specialty : null;
  const form = FORMS.includes(raw.form) ? raw.form : 'base';
  const regional = raw.regional === 'abyssal_glacier' ? 'abyssal_glacier' : null;
  return { familyId: 'ice_elemental', rank, specialty, form, regional };
}

export const JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', false, { rx: [-0.2, 0.2], ry: [-0.3, 0.3], rz: [-0.18, 0.18] }),
  torso: jointLimits('torso', false, { rx: [-0.24, 0.28], ry: [-0.36, 0.36], rz: [-0.22, 0.22] }),
  halo_back: jointLimits('halo_back', false, { rx: [-0.2, 0.2], ry: [-0.45, 0.45], rz: [-0.35, 0.35] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.28, 0.34], ry: [-0.44, 0.44], rz: [-0.22, 0.22] }),
  head: jointLimits('head', false, { rx: [-0.3, 0.36], ry: [-0.48, 0.48], rz: [-0.24, 0.24] }),
  jaw: jointLimits('jaw', false, { rx: [-0.04, 0.46], ry: [-0.04, 0.04], rz: [-0.04, 0.04] }),
  arm_L_upper: jointLimits('arm_L_upper', false, { rx: [-1.45, 0.92], ry: [-0.44, 0.44], rz: [-0.58, 0.3] }),
  arm_L_lower: jointLimits('arm_L_lower', false, { rx: [-1.24, 0.22], ry: [-0.28, 0.28], rz: [-0.2, 0.2] }),
  arm_R_upper: jointLimits('arm_R_upper', false, { rx: [-1.45, 0.92], ry: [-0.44, 0.44], rz: [-0.3, 0.58] }),
  arm_R_lower: jointLimits('arm_R_lower', false, { rx: [-1.24, 0.22], ry: [-0.28, 0.28], rz: [-0.2, 0.2] }),
  shard_L: jointLimits('shard_L', false, { rx: [-0.35, 0.35], ry: [-0.55, 0.55], rz: [-0.35, 0.35] }),
  shard_R: jointLimits('shard_R', false, { rx: [-0.35, 0.35], ry: [-0.55, 0.55], rz: [-0.35, 0.35] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.26, 0.28], ry: [-0.36, 0.36], rz: [-0.24, 0.24] }),
});

// Broad armored crystalline glacial torso profile along z (-11..+11)
const TORSO_PROFILE = axialProfile([
  [-11, 53.0, 9.6, 10.6],
  [-5, 53.5, 15.6, 14.4],
  [0, 54.0, 17.0, 15.2],
  [5, 53.5, 15.0, 13.8],
  [11, 53.0, 8.8, 9.2],
]);

// Material-aware bone sculptor: binds Skill 13 materials directly into compiled mesh buffers
function createMaterialPart(rigHandle) {
  return (name, parent, pivot, lo, hi, draw) => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    rigHandle.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const evalCol = (col, x, y, z) => (typeof col === 'function' ? col(x, y, z) : col);
      const point = (x, y, z, color, mat = 1) => {
        const hex = evalCol(color, x, y, z);
        if (hex != null && hex !== 0) g.set(x - a, y - b, z - c, hex, mat);
      };
      const rod = (nodes, color, mat = 1) => {
        const fn = typeof color === 'function'
          ? (lx, ly, lz) => evalCol(color, lx + a, ly + b, lz + c)
          : null;
        g.sculptTaperedSpine(
          nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
          {
            color: typeof color === 'number' && color !== 0 ? color : 0x3b82b8,
            colorFn: fn,
            material: mat,
            stepsPerSeg: 42,
          }
        );
      };
      const loft = (profile, start, end, shade) => {
        for (let z = start; z <= end; z++) {
          const [cy, rx, ry] = profile(z);
          for (let x = -Math.floor(rx); x <= rx; x++) {
            const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
            for (let y = Math.ceil(cy - dy); y <= cy + dy; y++) {
              const res = shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
              if (res == null) continue;
              if (Array.isArray(res)) point(x, y, z, res[0], res[1]);
              else point(x, y, z, res, 1);
            }
          }
        }
      };
      draw({ point, rod, loft });
    });
  };
}

function fillBox(point, x0, y0, z0, x1, y1, z1, colorOrFn, mat = 1) {
  const fn = typeof colorOrFn === 'function' ? colorOrFn : () => colorOrFn;
  for (let z = z0; z <= z1; z++) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const res = fn(x, y, z);
        if (res == null) continue;
        if (Array.isArray(res)) point(x, y, z, res[0], res[1]);
        else point(x, y, z, res, mat);
      }
    }
  }
}

function fillSphere(point, cx, cy, cz, radius, colorOrFn, mat = 1) {
  const fn = typeof colorOrFn === 'function' ? colorOrFn : () => colorOrFn;
  const r = Math.ceil(radius);
  const r2 = radius * radius;
  for (let dz = -r; dz <= r; dz++) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy + dz * dz <= r2) {
          const x = Math.round(cx + dx);
          const y = Math.round(cy + dy);
          const z = Math.round(cz + dz);
          const res = fn(x, y, z);
          if (res == null) continue;
          if (Array.isArray(res)) point(x, y, z, res[0], res[1]);
          else point(x, y, z, res, mat);
        }
      }
    }
  }
}

function drawCrystalSpire(point, x0, y0, z0, dx, dy, dz, len, rBase, shadeCrystal, shadeCore) {
  for (let i = 0; i <= len; i++) {
    const t = i / Math.max(1, len);
    const rad = Math.max(0.85, (1 - t * 0.78) * rBase);
    fillSphere(
      point,
      x0 + dx * i,
      y0 + dy * i,
      z0 + dz * i,
      rad,
      (x, y, z) => {
        if (t > 0.78) return [shadeCore(x, y, z), 'emissive_rune'];
        return [shadeCrystal(x, y, z, t * 0.35), 'translucent_crystal'];
      }
    );
  }
}

function makeRigidSocket(socketId, parentBoneId, x, y, z) {
  return Object.freeze({
    socketId,
    parentBoneId,
    position: Object.freeze({ x, y, z }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    localMatrix: Object.freeze([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]),
    inheritScale: false,
  });
}

const CREATURE_SOCKETS = Object.freeze([
  makeRigidSocket('hand.R', 'arm_R_lower', 0.1, -0.46, 0.22),
  makeRigidSocket('hand.L', 'arm_L_lower', -0.1, -0.46, 0.22),
  makeRigidSocket('back.high', 'torso', 0, 0.48, -0.34),
  makeRigidSocket('head', 'head', 0, 0.42, 0.04),
]);

function buildIceElementalEliteRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const normalizedCtx = { ...ctx, lodLevel };
  const look = normalizeLook(ctx.look);
  const isAbyss = look.regional === 'abyssal_glacier';
  const isSpireBoost = look.form === 'glacier_spire' || look.rank === 'lord';

  const shadeCrystal = (x, y, z, brightBias = 0) => {
    const n = hash3(x >> 1, y >> 1, z >> 1) + brightBias;
    if (isAbyss) {
      return n > 0.56 ? paintAbyssMist(x, y, z) : paintAbyssBlue(x, y, z);
    }
    if (n > 0.78) return paintIceFrost(x, y, z);
    if (n > 0.45) return paintIceBright(x, y, z);
    if (n > 0.18) return paintIceMid(x, y, z);
    return paintIceDeep(x, y, z);
  };

  const shadeRuneGlow = (x, y, z) => {
    const n = hash3(x, y, z);
    if (n > 0.68) return PAL.runeWhite;
    if (n > 0.34) return PAL.runeBright;
    return isAbyss ? PAL.runeCobalt : PAL.runeCyan;
  };

  const shadeRuneIron = (x, y, z) => {
    const n = hash3(x >> 1, y >> 1, z >> 1);
    return n > 0.58 ? paintRuneSilver(x, y, z) : paintRuneIron(x, y, z);
  };

  const shadeGlacierStone = (x, y, z) => {
    const n = hash3(x >> 1, y >> 1, z >> 1);
    return n > 0.44 ? paintGlacierRock(x, y, z) : paintGlacierDark(x, y, z);
  };

  const rigHandle = rig(id, VOXEL_SIZE, 'floating_ethereal', normalizedCtx, {
    motionFit: ctx.motionFit ?? MOTION_FIT,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    limits: JOINT_LIMITS,
    lodStep: 2,
  });

  sculptor(rigHandle);
  const partMat = createMaterialPart(rigHandle);

  // 1. PELVIS: Large swirling glacial ice-vortex crystal pedestal anchored solidly flush at y = 0..2
  partMat('pelvis', 'root', [0, 26, 0], [-20, 0, -20], [20, 40, 20], ({ point }) => {
    // Broad solid faceted ice-vortex base flush at y = 0..3 (survives LOD1 step = 2)
    for (let y = 0; y <= 37; y++) {
      const t = y / 37;
      // Flared base at y = 0..6, tapered vortex waist at y = 14..26, widening toward torso
      const baseFlare = y <= 8 ? (8 - y) * 1.15 : 0;
      const rad = 7.2 + baseFlare + Math.abs(t - 0.55) * 7.8;
      const twist = y * 0.24;
      for (let z = -Math.ceil(rad + 2); z <= Math.ceil(rad + 2); z++) {
        for (let x = -Math.ceil(rad + 2); x <= Math.ceil(rad + 2); x++) {
          const ang = Math.atan2(z, x);
          const facet = 1 + 0.14 * Math.cos(6 * ang + twist);
          const d = Math.hypot(x, z) / (rad * facet);
          if (d > 1.0) continue;
          // Swirling glowing frost-rune spiral inlaid on outer vortex shell
          const spiral = Math.abs(Math.sin(3 * ang + y * 0.28));
          if (d > 0.78 && spiral > 0.94 && y >= 3 && y <= 34) {
            point(x, y, z, shadeRuneGlow(x, y, z), 'emissive_rune');
          } else if (d > 0.56 || y <= 3) {
            point(x, y, z, shadeCrystal(x, y, z, (1 - t) * 0.2), 'translucent_crystal');
          } else {
            point(x, y, z, shadeGlacierStone(x, y, z), 1);
          }
        }
      }
    }

    // 6 jagged radial glacier crystal buttress spires rising from the y = 0 base
    for (let i = 0; i < 6; i++) {
      const ang = (i * Math.PI) / 3;
      const cos = Math.cos(ang);
      const sin = Math.sin(ang);
      drawCrystalSpire(
        point,
        cos * 14,
        2,
        sin * 14,
        cos * 0.35,
        0.92,
        sin * 0.35,
        10,
        2.6,
        shadeCrystal,
        shadeRuneGlow
      );
    }

    // Forged frost-iron rune waist collar (`metallic_forged`) with glowing front seal
    fillBox(point, -12, 33, -11, 12, 38, 11, (x, y, z) => {
      const r = Math.hypot(x / 11.4, z / 10.4);
      if (r < 0.84 || r > 1.06) return null;
      return [shadeRuneIron(x, y, z), 'metallic_forged'];
    });
    fillSphere(point, 0, 36, 11, 2.2, shadeRuneGlow, 'emissive_rune');
  });

  // 2. TAIL_0: Sweeping rear crystalline ice-wake shards hovering just above y = 0
  partMat('tail_0', 'pelvis', [0, 12, -13], [-10, 0, -24], [10, 22, -11], ({ point }) => {
    drawCrystalSpire(point, 0, 2, -14, 0, 0.65, -0.75, 9, 2.8, shadeCrystal, shadeRuneGlow);
    drawCrystalSpire(point, -6, 2, -13, -0.35, 0.72, -0.6, 8, 2.2, shadeCrystal, shadeRuneGlow);
    drawCrystalSpire(point, 6, 2, -13, 0.35, 0.72, -0.6, 8, 2.2, shadeCrystal, shadeRuneGlow);
  });

  // 3. TORSO: Translucent frost-crystal chest framing a blazing ice-rune heart,
  //    forged frost-iron rune bands, and towering shoulder icicle-spire pauldrons
  partMat('torso', 'pelvis', [0, 40, 0], [-26, 38, -14], [26, 82, 15], ({ point, loft }) => {
    loft(TORSO_PROFILE, -11, 11, (x, y, z, v, u) => {
      const distHeart = Math.hypot(x / 5.4, (y - 54) / 6.2, (z - 7) / 5.6);
      if (z >= 3 && distHeart <= 1.0) {
        if (distHeart <= 0.65) return [shadeRuneGlow(x, y, z), 'emissive_rune'];
        return [shadeCrystal(x, y, z, 0.4), 'translucent_crystal'];
      }
      // Faceted crystalline outer carapace over dark glacier-stone inner core
      if (Math.abs(u) > 0.56 || v > 0.42 || z >= 6) {
        return [shadeCrystal(x, y, z, v * 0.2), 'translucent_crystal'];
      }
      return [shadeGlacierStone(x, y, z), 1];
    });

    // Blazing ice-rune core crystal inlaid at sternum (`emissive_rune`)
    fillSphere(point, 0, 54, 8, 3.5, shadeRuneGlow, 'emissive_rune');

    // Forged frost-iron rune gorget & chest harness (`metallic_forged`)
    for (const sx of [-1, 1]) {
      for (let i = 0; i <= 12; i++) {
        const t = i / 12;
        const cx = Math.round(sx * (14 * (1 - t) + 3 * t));
        const cy = Math.round(64 * (1 - t) + 46 * t);
        const cz = Math.round(8 + Math.sin(t * Math.PI) * 3.0);
        fillSphere(point, cx, cy, cz, 1.5, shadeRuneIron, 'metallic_forged');
      }
    }

    // TOWERING SHOULDER ICICLE-SPIRE PAULDRONS (`translucent_crystal` + `metallic_forged` collars)
    const spireLen = isSpireBoost ? 16 : 13;
    for (const sx of [-1, 1]) {
      // Forged frost-iron pauldron rim collar
      fillBox(point, sx * 12, 60, -9, sx * 22, 66, 9, (x, y, z) => {
        const d = Math.hypot((Math.abs(x) - 16.5) / 5.4, (y - 63) / 3.4, z / 8.2);
        if (d > 1.02 || d < 0.62) return null;
        return [shadeRuneIron(x, y, z), 'metallic_forged'];
      });
      // Triple rising glacier crystal towers on each shoulder
      drawCrystalSpire(point, sx * 16, 65, 0, sx * 0.24, 0.96, 0, spireLen, 3.6, shadeCrystal, shadeRuneGlow);
      drawCrystalSpire(point, sx * 19, 64, -4, sx * 0.44, 0.85, -0.25, spireLen - 3, 2.8, shadeCrystal, shadeRuneGlow);
      drawCrystalSpire(point, sx * 18, 64, 4, sx * 0.42, 0.86, 0.25, spireLen - 4, 2.6, shadeCrystal, shadeRuneGlow);
    }
  });

  // 4. HALO_BACK: Floating dorsal frost-rune ring (`emissive_rune` + `translucent_crystal` + `metallic_forged`)
  partMat('halo_back', 'torso', [0, 68, -11], [-22, 48, -16], [22, 92, -9], ({ point }) => {
    const cx = 0;
    const cy = 70;
    const cz = -12;
    for (let deg = 0; deg < 360; deg += 4) {
      const rad = (deg * Math.PI) / 180;
      const rx = Math.round(cx + Math.cos(rad) * 18);
      const ry = Math.round(cy + Math.sin(rad) * 18);
      const isNode = deg % 45 === 0;
      if (isNode) {
        fillSphere(point, rx, ry, cz, 2.2, shadeRuneGlow, 'emissive_rune');
        // Outer radiating ice shard at each cardinal/ordinal rune node
        const sx = Math.round(cx + Math.cos(rad) * 21);
        const sy = Math.round(cy + Math.sin(rad) * 21);
        fillSphere(point, sx, sy, cz, 1.4, (x, y, z) => [shadeCrystal(x, y, z, 0.35), 'translucent_crystal']);
      } else if (deg % 12 === 0) {
        fillSphere(point, rx, ry, cz, 1.3, shadeRuneIron, 'metallic_forged');
      } else {
        fillSphere(point, rx, ry, cz, 1.25, (x, y, z) => [shadeCrystal(x, y, z, 0.28), 'translucent_crystal']);
      }
    }
  });

  // 5. SHARD_L & SHARD_R: Orbiting floating frost-crystal prism satellites
  for (const side of ['L', 'R']) {
    const sx = side === 'L' ? -1 : 1;
    const ox = sx * 25;
    const oy = 56;
    const oz = 6;
    partMat(`shard_${side}`, 'torso', [ox, oy, oz], [ox - 5, oy - 9, oz - 5], [ox + 5, oy + 9, oz + 5], ({ point }) => {
      // Double-pointed diamond frost crystal prism
      drawCrystalSpire(point, ox, oy, oz, 0, 1, 0, 7, 2.4, shadeCrystal, shadeRuneGlow);
      drawCrystalSpire(point, ox, oy, oz, 0, -1, 0, 7, 2.4, shadeCrystal, shadeRuneGlow);
      fillSphere(point, ox, oy, oz, 1.8, shadeRuneGlow, 'emissive_rune');
    });
  }

  // 6. NECK_0: Crystalline frost pillar neck
  partMat('neck_0', 'torso', [0, 66, 1], [-7, 64, -6], [7, 73, 7], ({ rod }) => {
    rod(
      [
        [0, 65, 0, 4.8],
        [0, 72, 1, 4.4],
      ],
      (x, y, z) => shadeCrystal(x, y, z, 0.15),
      'translucent_crystal'
    );
  });

  // 7. HEAD: Faceted glacial sovereign visage, piercing ice-glow eyes (`emissive_rune`),
  //    and towering jagged frost-crystal crown (`translucent_crystal` + `metallic_forged`)
  partMat('head', 'neck_0', [0, 72, 1], [-12, 68, -10], [12, 95, 14], ({ point }) => {
    // Faceted glacier-crystal helm cranium
    for (let z = -7; z <= 11; z++) {
      for (let y = 70; y <= 84; y++) {
        for (let x = -8; x <= 8; x++) {
          const d = Math.hypot(x / 7.6, (y - 77) / 6.8, (z - 1) / 8.2);
          if (d > 1.0) continue;
          // Recessed glowing frost-visor face aperture
          if (z >= 7 && Math.abs(x) <= 5 && y >= 74 && y <= 79) {
            point(x, y, z, PAL.mawIce, 1);
          } else if (d > 0.72) {
            point(x, y, z, shadeCrystal(x, y, z, 0.25), 'translucent_crystal');
          } else {
            point(x, y, z, shadeGlacierStone(x, y, z), 1);
          }
        }
      }
    }

    // Piercing ice-white emissive sovereign eyes (`emissive_rune`) — L = -X, R = +X
    for (const sx of [-1, 1]) {
      fillBox(point, sx * 2, 76, 8, sx * 5, 78, 11, (x, y, z) => [
        z >= 10 && Math.abs(x) === 3 ? PAL.eyeWhite : PAL.eyeCore,
        'emissive_rune',
      ]);
    }

    // Forged frost-iron crown circlet (`metallic_forged`)
    fillBox(point, -9, 81, -7, 9, 83, 10, (x, y, z) => {
      const r = Math.hypot(x / 8.4, (z - 1) / 8.4);
      if (r < 0.78 || r > 1.06) return null;
      return [shadeRuneIron(x, y, z), 'metallic_forged'];
    });

    // Towering glacial crystal crown spires (`translucent_crystal` + `emissive_rune` tips)
    const crownH = isSpireBoost ? 11 : 9;
    drawCrystalSpire(point, 0, 83, 8, 0, 0.98, 0.12, crownH, 2.2, shadeCrystal, shadeRuneGlow);
    for (const sx of [-1, 1]) {
      drawCrystalSpire(point, sx * 5, 83, 6, sx * 0.28, 0.94, 0.1, crownH - 2, 1.9, shadeCrystal, shadeRuneGlow);
      drawCrystalSpire(point, sx * 7, 83, 0, sx * 0.36, 0.92, -0.1, crownH - 3, 1.8, shadeCrystal, shadeRuneGlow);
      drawCrystalSpire(point, sx * 4, 83, -5, sx * 0.24, 0.94, -0.22, crownH - 4, 1.6, shadeCrystal, shadeRuneGlow);
    }
  });

  // 8. JAW: Crystalline lower frost-mandible (pure voxel sculpt, NO oralSculpt.condyle)
  partMat('jaw', 'head', [0, 71, 4], [-5, 67, 4], [5, 73, 12], ({ point }) => {
    fillBox(point, -4, 68, 5, 4, 72, 11, (x, y, z) => {
      if (Math.abs(x) === 4 && z >= 10) return null;
      if (y === 72 && Math.abs(x) <= 2 && z <= 9) return [shadeRuneGlow(x, y, z), 'emissive_rune'];
      return [shadeCrystal(x, y, z, 0.2), 'translucent_crystal'];
    });
  });

  // 9. HEAVY ARMS: Glacial crystal-armored arms (`L = -X, R = +X`),
  //    Right arm forging a colossal glacial ice-blade, Left arm wielding a frost-rune scepter mace
  for (const side of ['L', 'R']) {
    const sx = side === 'L' ? -1 : 1;
    const shX = sx * 16;

    partMat(`arm_${side}_upper`, 'torso', [shX, 58, 0], [shX - 7, 40, -7], [shX + 7, 62, 7], ({ point, rod }) => {
      rod(
        [
          [shX, 58, 0, 4.4],
          [shX + sx * 2, 50, 1, 4.0],
          [shX + sx * 3, 43, 2, 3.6],
        ],
        (x, y, z) => shadeCrystal(x, y, z, 0.12),
        'translucent_crystal'
      );
      // Forged frost-iron bicep band (`metallic_forged`)
      fillBox(point, shX - 3, 49, -4, shX + 5, 52, 5, (x, y, z) => {
        const d = Math.hypot((x - (shX + sx * 1.5)) / 4.2, (z - 0.5) / 4.2);
        if (d < 0.72 || d > 1.08) return null;
        return [shadeRuneIron(x, y, z), 'metallic_forged'];
      });
    });

    const elX = shX + sx * 3;
    partMat(
      `arm_${side}_lower`,
      `arm_${side}_upper`,
      [elX, 43, 2],
      [elX - 9, 14, -8],
      [elX + 9, 46, 24],
      ({ point, rod }) => {
        rod(
          [
            [elX, 43, 2, 3.8],
            [elX + sx * 1, 35, 5, 4.2],
            [elX + sx * 1, 28, 8, 4.4],
          ],
          (x, y, z) => shadeCrystal(x, y, z, 0.2),
          'translucent_crystal'
        );
        // Forged frost-iron heavy gauntlet cuff (`metallic_forged`)
        fillBox(point, elX - 4, 34, 1, elX + 5, 39, 9, (x, y, z) => {
          const d = Math.hypot((x - (elX + sx * 0.5)) / 4.4, (z - 5) / 4.2);
          if (d < 0.72 || d > 1.08) return null;
          return [shadeRuneIron(x, y, z), 'metallic_forged'];
        });

        if (side === 'R') {
          // Colossal translucent glacial ice-blade extending forward from right gauntlet
          for (let i = 0; i <= 14; i++) {
            const t = i / 14;
            const bz = 9 + i;
            const by = Math.round(28 - t * 6);
            const halfH = Math.max(1, Math.round(3.6 * (1 - t * 0.72)));
            for (let dy = -halfH; dy <= halfH; dy++) {
              for (let dx = -1; dx <= 1; dx++) {
                const isEdge = Math.abs(dy) === halfH || i >= 12;
                point(
                  elX + 1 + dx,
                  by + dy,
                  bz,
                  isEdge ? shadeRuneGlow(elX + 1 + dx, by + dy, bz) : shadeCrystal(elX + 1 + dx, by + dy, bz, 0.35),
                  isEdge ? 'emissive_rune' : 'translucent_crystal'
                );
              }
            }
          }
        } else {
          // Heavy frost-rune scepter / crystal war-fist on left gauntlet
          rod(
            [
              [elX - 1, 20, 9, 1.5],
              [elX - 1, 34, 11, 1.6],
              [elX - 1, 43, 13, 1.7],
            ],
            (x, y, z) => shadeRuneIron(x, y, z),
            'metallic_forged'
          );
          // Blazing frost-crystal scepter finial orb (`emissive_rune` core + `translucent_crystal` cage)
          fillSphere(point, elX - 1, 44, 13, 2.8, shadeRuneGlow, 'emissive_rune');
          drawCrystalSpire(point, elX - 1, 45, 13, 0, 1, 0.1, 6, 2.2, shadeCrystal, shadeRuneGlow);
        }
      }
    );
  }

  const handle = rigHandle.complete();
  handle.groundOffsetY = 0;

  if (ctx.scope?.onDispose) {
    const dispose = handle.dispose.bind(handle);
    const cancel = ctx.scope.onDispose(dispose);
    handle.dispose = () => {
      cancel?.();
      dispose();
    };
  }
  return handle;
}

export function buildVisual(ctx = {}) {
  return buildIceElementalEliteRig(ASSET_ID, ctx);
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    return buildIceElementalEliteRig(ASSET_ID, id);
  }
  return buildIceElementalEliteRig(id || ASSET_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.74, y: 0, z: -0.62 }),
  max: Object.freeze({ x: 0.74, y: 2.28, z: 0.62 }),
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

const CREATURE_ARCHETYPE_INSTANCE = new ArticulatedCreatureSculptBase({
  id: ASSET_ID,
  name: '极寒霜晶领主',
  nameEn: 'Glacial Frostcrystal Sovereign',
  lore: '凝聚极北冰原与雪隘深处万年寒髓的冰元素领主，高耸霜晶王冠与双肩冰棱尖塔傲然耸立，半透明晶甲胸膛内寒冰符文核心炽烈脉动，背悬寒冰光环，右臂凝霜刃、左臂握霜杖，脚踏旋转冰漩晶座镇压寒域。',
  tags: ['creature', 'fauna', 'ice_elemental', 'elite', 'floating_ethereal', 'icefield', 'snow_pass', 'dungeon'],
  icon: `icon_${ASSET_ID}`,
  rigCategory: 'floating_ethereal',
  voxelSize: VOXEL_SIZE,
  combatStats: {
    level: 10,
    maxHp: 142,
    ac: 17,
    speed: 8.8,
    abilities: { STR: 18, DEX: 14, CON: 20, INT: 16, WIS: 16, CHA: 15 },
    actions: ['attack', 'special', 'attack_stomp'],
    xpReward: 620,
  },
  buildRigFn(materials, voxelSize = VOXEL_SIZE, variantSeed = 0) {
    const idx = Math.abs(Number(variantSeed) || 0) % ALL_COVERED_LOOKS.length;
    return buildIceElementalEliteRig(ASSET_ID, {
      lodLevel: 0,
      look: ALL_COVERED_LOOKS[idx],
      voxelSizeMeters: voxelSize,
      materials,
    });
  },
  animateRigFn(rigHandle, animState = 'idle', elapsed = 0) {
    if (rigHandle && typeof rigHandle.animate === 'function') {
      rigHandle.animate(elapsed, animState);
    }
  },
});

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '极寒霜晶领主',
  nameEn: 'Glacial Frostcrystal Sovereign',
  lore: '凝聚极北冰原与雪隘深处万年寒髓的冰元素领主，高耸霜晶王冠与双肩冰棱尖塔傲然耸立，半透明晶甲胸膛内寒冰符文核心炽烈脉动，背悬寒冰光环，右臂凝霜刃、左臂握霜杖，脚踏旋转冰漩晶座镇压寒域。',
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  rigCategory: 'floating_ethereal',
  sizeTier: 'large_beast',
  voxelSizeMeters: VOXEL_SIZE,
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  groundOffsetY: 0,
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  tags: Object.freeze(['creature', 'fauna', 'ice_elemental', 'elite', 'floating_ethereal', 'icefield', 'snow_pass', 'dungeon']),
  creatureMeta: Object.freeze({
    rigCategory: 'floating_ethereal',
    sizeTier: 'large',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'ice_elemental',
    sockets: CREATURE_SOCKETS,
    colliders: COLLIDERS,
    animateStates: Object.freeze(['idle', 'walk', 'run', 'attack', 'special', 'roar']),
  }),
  creatureFamily: CREATURE_FAMILY,
  variantMatrix: VARIANT_MATRIX,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  polymorphicInstance: CREATURE_ARCHETYPE_INSTANCE,
  buildVisual,
  build,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
