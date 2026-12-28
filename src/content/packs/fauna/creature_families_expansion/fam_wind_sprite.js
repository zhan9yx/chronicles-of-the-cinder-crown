/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_wind_sprite.js
 * Wave CR4C-W01: Standalone Creature V3.2 module for `cfam_wind_sprite_base` (`wind_sprite` / 风灵).
 *
 * Mastercraft Sculpted Ethereal Wind Spirit / Fey (`风灵` / `Wind Sprite`, 6mm fine micro-voxel grid):
 * - Delicate luminescent canopy & cliff wind fey (`grove` / `deep_forest` / `cliff` / `oasis`):
 *   moonlit-celadon sylph skin with Skill 22 Rev C3 dual-exponent facial planes, 2-vox-deep
 *   symmetric glowing Option B turquoise-gold eyes surviving LOD1 identically on L & R,
 *   delicate sculpted nose & crisp 1-vox smile, swept emerald petal-hair, arched starlight-tipped
 *   sensory antennae, slender expressive arms with breeze wisps, and a radiant pale-gold wind heart.
 * - Layered organic butterfly-sylph translucent gossamer wind wings (`translucent_crystal` +
 *   curved `emissive_rune` golden venation & scalloped trailing lobes — zero blocky rectangles!),
 *   sculpted silk gale-ribbon skirt, and an undulating S-curved translucent breeze-ribbon tail
 *   tapering gently to luminous motes flush at y = 0 (`0 matte_voxel` ID 29, `<= 36` drawCalls).
 * - Clean `MOTION_FIT` anchors (`back`, `seat`, `muzzle`, `hand_r`, `hand_l`, `head_top`) for
 *   smooth V2 supine rest and silky post-driver hovering/gliding choreography across all 13 actions.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { sculptor } from '../../../../core/creature_motion/AnatomyLoft.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
// Fey nature spirit aligned with humanoid_fey taxonomy so V2 sleep gently reclines instead of
// stalling in near-static amorphous_settle_rest, while MOTION_PROFILE preserves floating_ethereal flight!
export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'botanical_treant_mandrake',
  archetype: 'agile_biped',
  intelligenceTier: 'Medium',
  dignityTier: 'SkittishPrey',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.006,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#18362e',
      eyelidHex: '#3e8d76',
    },
    mouth: {
      bone: 'head',
      lipHex: '#d89a9e',
      backingHex: '#233b35',
    },
    overlays: {
      eyeGlow01: 0.75,
      eyeGlowHex: '#7ef5dc',
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

// Head pivot sits at [0, 68, 2] in 6mm grid; symmetric 2-vox-deep Option B glowing eyes sit at
// x = [-5..-2] / [2..5], y = 74..75 (bone-local +6..+7 vox = +0.036..+0.048m), z = 8..9 (local +6..+7 vox).
export const EYE_SOCKETS = Object.freeze([
  {
    side: 'L',
    bone: 'head',
    bounds: {
      min: [-0.03, 0.036, 0.036],
      max: [-0.006, 0.048, 0.048],
    },
    center: [-0.018, 0.042, 0.042],
    facing: [0, 0, 1],
    voxelSize: 0.006,
    pupilShape: 'GlowingCore',
    irisHex: '#7af5c4',
    eyelidHex: '#3e8d76',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
    nightEyeStyle: {
      mode: 'luminous_iris_ring',
      ringHex: '#7af5c4',
      catchlightHex: '#eef6ff',
      maxPupilFillRatio: 0.6,
    },
  },
  {
    side: 'R',
    bone: 'head',
    bounds: {
      min: [0.006, 0.036, 0.036],
      max: [0.03, 0.048, 0.048],
    },
    center: [0.018, 0.042, 0.042],
    facing: [0, 0, 1],
    voxelSize: 0.006,
    pupilShape: 'GlowingCore',
    irisHex: '#7af5c4',
    eyelidHex: '#3e8d76',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
    nightEyeStyle: {
      mode: 'luminous_iris_ring',
      ringHex: '#7af5c4',
      catchlightHex: '#eef6ff',
      maxPupilFillRatio: 0.6,
    },
  },
]);
export const eyeSockets = EYE_SOCKETS;

function _w8aAttachContracts(handle) {
  if (!handle || typeof handle !== 'object') return handle;
  if (Object.isFrozen(handle)) {
    return Object.freeze({
      ...handle,
      expressionSpec: handle.expressionSpec || EXPRESSION_SPEC,
      speciesTaxonomy: handle.speciesTaxonomy || SPECIES_TAXONOMY,
      eyeSockets: EYE_SOCKETS,
    });
  }
  if (!handle.expressionSpec) handle.expressionSpec = EXPRESSION_SPEC;
  if (!handle.speciesTaxonomy) handle.speciesTaxonomy = SPECIES_TAXONOMY;
  handle.eyeSockets = EYE_SOCKETS;
  return handle;
}

function _w8aWrapAssetEntry(entry) {
  if (!entry || typeof entry !== 'object') return entry;
  const patched = {
    ...entry,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    eyeSockets: EYE_SOCKETS,
  };
  for (const key of ['buildVisual', 'build', 'createInstance']) {
    if (typeof entry[key] === 'function') {
      const orig = entry[key].bind(entry);
      patched[key] = (...args) => _w8aAttachContracts(orig(...args));
    }
  }
  return Object.freeze(patched);
}

export const ASSET_ID = 'cfam_wind_sprite_base';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.006;

const RANKS = Object.freeze(['common', 'zephyr_guide']);
const FORMS = Object.freeze(['base', 'gilded_plume']);
const COATS = Object.freeze([null, 'oasis_mist']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'wind_sprite',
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
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'GlowingCore',
  nocturnalDilate: 0.5,
  nightGlow: 0.75,
  moodTint: true,
});
export const eyeProfile = EYE_PROFILE;

export const INTELLIGENCE_TIER = 'Medium';
export const EMERGENT_PRIMITIVES = Object.freeze(['doze', 'sleep', 'dance', 'flee_panic']);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'floating_ethereal',
  anatomicalPreset: 'gel',
  bendSign: 1,
  wingBind: 'spread',
  idle: 'perch',
  strideHz: 1.4,
  sway: 0.056,
  lateral: 0.036,
  counter: 0.055,
  wingLag: 0.34,
  tailLag: 0.50,
  crestLag: 0.28,
  breathHz: 0.52,
  breath: 0.018,
  curiosity: 0.62,
  windup: 0.24,
  strike: 0.14,
  recovery: 0.28,
  intelligenceTier: INTELLIGENCE_TIER,
  attackStyle: 'nimble_stab',
  emergentActions: EMERGENT_PRIMITIVES,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
});

const SPECIAL_MATERIAL_CHANNELS = Object.freeze([
  {
    channel: 'translucent_crystal',
    parts: [
      'wing_L_shoulder',
      'wing_L_inner',
      'wing_L_wrist',
      'wing_L_tip',
      'wing_R_shoulder',
      'wing_R_inner',
      'wing_R_wrist',
      'wing_R_tip',
      'tail_0',
      'tail_1',
    ],
    note: 'Translucent emerald-cyan and pale-gold gossamer sprite wings and swirling wind-ribbon trail',
  },
  {
    channel: 'emissive_rune',
    parts: ['torso', 'head', 'arm_L_lower', 'arm_R_lower', 'wing_L_shoulder', 'wing_R_shoulder', 'wing_L_inner', 'wing_R_inner', 'wing_L_wrist', 'wing_R_wrist', 'tail_1'],
    note: 'Glowing pale-gold wind core, luminous sensory antenna tips, fingertip wisps, and curved wing venation',
  },
]);

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'gel',
  contacts: Object.freeze([
    Object.freeze({
      id: 'base',
      chain: Object.freeze(['pelvis']),
      at: Object.freeze([0, -36 * VOXEL_SIZE, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, 6 * VOXEL_SIZE, 8 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'back',
      bone: 'torso',
      at: Object.freeze([0, 10 * VOXEL_SIZE, -5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'seat',
      bone: 'pelvis',
      at: Object.freeze([0, -2 * VOXEL_SIZE, -2 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'hand_r',
      bone: 'arm_R_lower',
      at: Object.freeze([2 * VOXEL_SIZE, -12 * VOXEL_SIZE, 6 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'hand_l',
      bone: 'arm_L_lower',
      at: Object.freeze([-2 * VOXEL_SIZE, -12 * VOXEL_SIZE, 6 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'head_top',
      bone: 'head',
      at: Object.freeze([0, 18 * VOXEL_SIZE, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'wind_sprite',
  tier: 'base',
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze([
    Object.freeze({ familyId: 'wind_sprite', rank: 'common', specialty: null, form: 'base', regional: null }),
    Object.freeze({ familyId: 'wind_sprite', rank: 'common', specialty: null, form: 'gilded_plume', regional: null }),
    Object.freeze({ familyId: 'wind_sprite', rank: 'zephyr_guide', specialty: null, form: 'base', regional: 'oasis_mist' }),
    Object.freeze({ familyId: 'wind_sprite', rank: 'zephyr_guide', specialty: null, form: 'gilded_plume', regional: 'oasis_mist' }),
  ]),
});

export const VARIANT_MATRIX = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  familyId: 'wind_sprite',
  speciesId: 'wind_sprite',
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
      look: Object.freeze({ familyId: 'wind_sprite', rank: 'common', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Luminous emerald-cyan canopy wind sprite with curved gossamer butterfly wings, Rev C3 fey face, pale-gold core glow, arched antennae, and swirling wind-ribbon tail.',
    }),
    Object.freeze({
      key: 'common_gilded_plume_plain',
      look: Object.freeze({ familyId: 'wind_sprite', rank: 'common', specialty: null, form: 'gilded_plume', regional: null }),
      structuralSummary: 'Extended pale-gold feather plumes crowning the antennae and radiant gilded wing veins.',
    }),
    Object.freeze({
      key: 'zephyr_guide_base_oasis_mist',
      look: Object.freeze({ familyId: 'wind_sprite', rank: 'zephyr_guide', specialty: null, form: 'base', regional: 'oasis_mist' }),
      structuralSummary: 'Cerulean-teal oasis breeze guide with luminous aqua mist trail and radiant golden chest wisp.',
    }),
    Object.freeze({
      key: 'zephyr_guide_gilded_plume_oasis_mist',
      look: Object.freeze({ familyId: 'wind_sprite', rank: 'zephyr_guide', specialty: null, form: 'gilded_plume', regional: 'oasis_mist' }),
      structuralSummary: 'Full oasis-mist zephyr guide adorned with gilded crown plumes and shimmering gossamer wings.',
    }),
  ]),
});

function resolveLook(rawLook) {
  if (!rawLook || typeof rawLook !== 'object') return DEFAULT_LOOK;
  return {
    familyId: rawLook.familyId ?? 'wind_sprite',
    rank: rawLook.rank === 'zephyr_guide' ? 'zephyr_guide' : 'common',
    specialty: null,
    form: rawLook.form === 'gilded_plume' ? 'gilded_plume' : 'base',
    regional: rawLook.regional === 'oasis_mist' ? 'oasis_mist' : null,
  };
}

function makePalette(look) {
  const oasis = look.regional === 'oasis_mist';
  return {
    skinPale: paint('plaster', oasis ? 0xdcf7f8 : 0xdcf8ea),
    skinWarm: paint('plaster', oasis ? 0xbceaf0 : 0xbcecd6),
    skinShade: paint('plaster', oasis ? 0x8ccad8 : 0x8fd2b8),
    cheekBlush: paint('plaster', oasis ? 0xd9d8ee : 0xdfdae8),
    silkCeladon: paint('silk', oasis ? 0x5cc4d6 : 0x5ed2a8),
    silkJade: paint('silk', oasis ? 0x3596b0 : 0x34a282),
    silkIvory: paint('silk', oasis ? 0xe5fbfc : 0xe8fdf2),
    hairDeep: paint('fur', oasis ? 0x1c5970 : 0x1c634f),
    hairMid: paint('fur', oasis ? 0x2c7e98 : 0x2d8d6f),
    hairBright: paint('fur', oasis ? 0x59b8cf : 0x5cc49c),
    wingCyan: paint('silk', oasis ? 0x62daf0 : 0x5decc0),
    wingMint: paint('silk', oasis ? 0xaaf5fc : 0xaffce0),
    wingDeep: paint('silk', oasis ? 0x31a6c2 : 0x2db58f),
    wingGold: 0xffe896,
    coreGold: 0xfff5b8,
    runeGlow: oasis ? 0x8ef7ff : 0xa0ffcf,
    socketDark: 0x0e2420,
    eyeBright: oasis ? 0x2ae6f5 : 0x22e3a8,
    eyeGold: 0xffd858,
    eyeGlint: 0xffffff,
    eyelidJade: 0x357d68,
    lashDark: 0x14332a,
    lipTint: 0xd48e98,
  };
}

function makeLimits() {
  return Object.freeze({
    pelvis: jointLimits('pelvis', true, { rx: [-0.36, 0.36], ry: [-0.46, 0.46], rz: [-0.32, 0.32], bend: 0.44 }),
    torso: jointLimits('torso', false, { rx: [-0.30, 0.32], ry: [-0.42, 0.42], rz: [-0.26, 0.26], bend: 0.40 }),
    neck: jointLimits('neck', false, { rx: [-0.38, 0.42], ry: [-0.54, 0.54], rz: [-0.28, 0.28], bend: 0.48 }),
    head: jointLimits('head', false, { rx: [-0.42, 0.46], ry: [-0.62, 0.62], rz: [-0.32, 0.32], bend: 0.54 }),
    tail_0: jointLimits('tail_0', false, { rx: [-0.58, 0.58], ry: [-0.58, 0.58], rz: [-0.40, 0.40], bend: 0.72 }),
    tail_1: jointLimits('tail_1', false, { rx: [-0.64, 0.64], ry: [-0.64, 0.64], rz: [-0.46, 0.46], bend: 0.78 }),
    arm_L_upper: jointLimits('arm_L_upper', false, { rx: [-1.15, 0.85], ry: [-0.52, 0.52], rz: [-0.72, 0.42] }),
    arm_L_lower: jointLimits('arm_L_lower', false, { rx: [-1.25, 0.15], ry: [-0.32, 0.32], rz: [-0.32, 0.32] }),
    arm_R_upper: jointLimits('arm_R_upper', false, { rx: [-1.15, 0.85], ry: [-0.52, 0.52], rz: [-0.42, 0.72] }),
    arm_R_lower: jointLimits('arm_R_lower', false, { rx: [-1.25, 0.15], ry: [-0.32, 0.32], rz: [-0.32, 0.32] }),
    wing_L_shoulder: jointLimits('wing_L_shoulder', false, { rx: [-0.58, 0.58], ry: [-0.72, 0.72], rz: [-0.95, 0.95] }),
    wing_R_shoulder: jointLimits('wing_R_shoulder', false, { rx: [-0.58, 0.58], ry: [-0.72, 0.72], rz: [-0.95, 0.95] }),
    wing_L_inner: jointLimits('wing_L_inner', false, { rx: [-0.48, 0.48], ry: [-0.56, 0.56], rz: [-0.82, 0.82] }),
    wing_R_inner: jointLimits('wing_R_inner', false, { rx: [-0.48, 0.48], ry: [-0.56, 0.56], rz: [-0.82, 0.82] }),
    wing_L_wrist: jointLimits('wing_L_wrist', false, { rx: [-0.40, 0.40], ry: [-0.46, 0.46], rz: [-0.72, 0.72] }),
    wing_R_wrist: jointLimits('wing_R_wrist', false, { rx: [-0.40, 0.40], ry: [-0.46, 0.46], rz: [-0.72, 0.72] }),
    wing_L_tip: jointLimits('wing_L_tip', false, { rx: [-0.32, 0.32], ry: [-0.40, 0.40], rz: [-0.62, 0.62] }),
    wing_R_tip: jointLimits('wing_R_tip', false, { rx: [-0.32, 0.32], ry: [-0.40, 0.40], rz: [-0.62, 0.62] }),
  });
}

function evalColor(shader, x, y, z) {
  return typeof shader === 'function' ? shader(x, y, z) : shader;
}

function sampleSeries(stations, y) {
  if (y <= stations[0][0]) return stations[0];
  const last = stations[stations.length - 1];
  if (y >= last[0]) return last;
  for (let i = 0; i < stations.length - 1; i += 1) {
    const a = stations[i];
    const b = stations[i + 1];
    if (y >= a[0] && y <= b[0]) {
      const t = (y - a[0]) / Math.max(1e-6, b[0] - a[0]);
      const st = t * t * (3 - 2 * t);
      return a.map((v, k) => v + (b[k] - v) * st);
    }
  }
  return last;
}

function makePartBuilder(r) {
  return (name, parent, pivot, lo, hi, drawFn) => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    r.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const safeMat = (m) => (typeof m === 'string' && m.length > 0 ? m : 'skin_living');
      const point = (x, y, z, color, matKey = 'skin_living') => {
        if (color == null) return;
        const gx = Math.round(x) - a;
        const gy = Math.round(y) - b;
        const gz = Math.round(z) - c;
        if (gx >= 0 && gx < dims[0] && gy >= 0 && gy < dims[1] && gz >= 0 && gz < dims[2]) {
          g.set(gx, gy, gz, evalColor(color, x, y, z), safeMat(matKey));
        }
      };
      const clear = (x, y, z) => {
        const gx = Math.round(x) - a;
        const gy = Math.round(y) - b;
        const gz = Math.round(z) - c;
        if (gx >= 0 && gx < dims[0] && gy >= 0 && gy < dims[1] && gz >= 0 && gz < dims[2]) {
          g.clear(gx, gy, gz);
        }
      };
      const rod = (nodes, color, matKey = 'skin_living') => {
        for (let i = 0; i < nodes.length - 1; i += 1) {
          const [x0, y0, z0, r0] = nodes[i];
          const [x1, y1, z1, r1] = nodes[i + 1];
          const steps = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 2.4));
          for (let s = 0; s <= steps; s += 1) {
            const t = s / steps;
            const cx = x0 + (x1 - x0) * t;
            const cy = y0 + (y1 - y0) * t;
            const cz = z0 + (z1 - z0) * t;
            const rr = r0 + (r1 - r0) * t;
            const R = Math.ceil(rr);
            const r2 = rr * rr + 0.15;
            for (let dx = -R; dx <= R; dx += 1) {
              for (let dy = -R; dy <= R; dy += 1) {
                for (let dz = -R; dz <= R; dz += 1) {
                  if (dx * dx + dy * dy + dz * dz > r2) continue;
                  const vx = Math.round(cx + dx);
                  const vy = Math.round(cy + dy);
                  const vz = Math.round(cz + dz);
                  const v = typeof color === 'function' ? color(vx, vy, vz, t) : color;
                  if (v == null) continue;
                  if (typeof v === 'object') point(vx, vy, vz, v.color, v.mat);
                  else point(vx, vy, vz, v, matKey);
                }
              }
            }
          }
        }
      };
      const sweepY = (stations, yMin, yMax, shadeFn, pow = 2.15) => {
        for (let y = yMin; y <= yMax; y += 1) {
          const [, cx, cz, rx, rzF, rzB] = sampleSeries(stations, y);
          const rBack = rzB ?? rzF;
          for (let z = Math.floor(cz - rBack - 1); z <= Math.ceil(cz + rzF + 1); z += 1) {
            const dz = z - cz;
            const rz = dz >= 0 ? rzF : rBack;
            const nz = Math.abs(dz) / Math.max(0.4, rz);
            if (nz > 1.0) continue;
            for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
              const dx = x - cx;
              const nx = Math.abs(dx) / Math.max(0.4, rx);
              const q = nx ** pow + nz ** pow;
              if (q > 1.0) continue;
              const res = shadeFn(x, y, z, dx / rx, dz / rz, Math.sqrt(q));
              if (!res) continue;
              if (typeof res === 'object') point(x, y, z, res.color, res.mat);
              else point(x, y, z, res, 'skin_living');
            }
          }
        }
      };
      drawFn({ point, clear, rod, sweepY });
    });
  };
}

function _w8aOrig_buildVisual(ctx = {}) {
  const id = ctx.id ?? ASSET_ID;
  const lodLevel = Number(ctx.lodLevel ?? ctx.lod ?? 0) >= 1 ? 1 : 0;
  const vs = Number.isFinite(ctx.voxelSizeMeters)
    ? ctx.voxelSizeMeters
    : (Number.isFinite(ctx.voxelSize) ? ctx.voxelSize : VOXEL_SIZE);
  const look = resolveLook(ctx.look ?? DEFAULT_LOOK);
  const pal = makePalette(look);
  const isGilded = look.form === 'gilded_plume';
  const isGuide = look.rank === 'zephyr_guide';
  const isOasis = look.regional === 'oasis_mist';

  const limits = makeLimits();
  const r = rig(
    id,
    vs,
    'floating_ethereal',
    { ...ctx, lodLevel },
    {
      lodStep: 2,
      limits,
      motionFit: ctx.motionFit ?? MOTION_FIT,
      motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
      availableActions: AVAILABLE_ACTIONS,
    },
  );

  // Initialize canonical root bone cleanly via sculptor(r)
  sculptor(r);
  const part = makePartBuilder(r);

  // 1. PELVIS ([0, 36, 0]): Slender sylph waist + scalloped silk-petal fluttering skirt & helical gale sash
  // Materials: silk, foliage (2 drawCalls)
  part('pelvis', 'root', [0, 36, 0], [-14, 20, -12], [14, 46, 12], ({ point, sweepY }) => {
    sweepY([
      [28, 0, 0, 6.2, 4.8, 5.2],
      [35, 0, 0, 6.8, 5.2, 5.6],
      [41, 0, 0, 5.6, 4.4, 4.8],
      [45, 0, 0, 5.2, 4.2, 4.5],
    ], 28, 45, (x, y, z) => {
      const ang = Math.atan2(z, x);
      const helix = Math.sin(y * 0.35 + ang * 3.0);
      if (y >= 40 && y <= 43 && helix > 0.35) return { color: pal.hairMid(x, y, z), mat: 'silk' };
      return { color: helix > 0.2 ? pal.silkCeladon(x, y, z) : pal.silkJade(x, y, z), mat: 'silk' };
    });

    // Multi-petal scalloped gossamer wind-skirt flaring gracefully downward (y = 22..40)
    for (let y = 22; y <= 40; y += 1) {
      const t = (40 - y) / 18;
      const baseRx = 6.2 + t * 5.2;
      const baseRz = 5.0 + t * 4.2;
      const ix = Math.ceil(baseRx + 2);
      const iz = Math.ceil(baseRz + 2);
      for (let x = -ix; x <= ix; x += 1) {
        for (let z = -iz; z <= iz; z += 1) {
          const ang = Math.atan2(z, x);
          const lobe = Math.cos(ang * 6 + t * 0.9);
          const rx = baseRx + lobe * (0.6 + t * 0.8);
          const rz = baseRz + lobe * (0.5 + t * 0.7);
          const d = Math.hypot(x / rx, z / rz);
          if (d < 0.84 || d > 1.03) continue;
          const petalTip = 24 + Math.cos(ang * 6) * 3.4;
          if (y < petalTip) continue;
          const isRim = y - petalTip < 2.2;
          const col = isRim
            ? pal.silkIvory(x, y, z)
            : (lobe > 0.2 ? pal.silkCeladon(x, y, z) : pal.silkJade(x, y, z));
          point(x, y, z, col, 'silk');
        }
      }
    }
  });

  // 2. SWIRLING WIND-RIBBON SPIRIT TAIL (`tail_0 -> tail_1`, graceful helical breeze trail grounded at y = 0..1!)
  // Materials: tail_0 -> translucent_crystal (1), tail_1 -> translucent_crystal + emissive_rune (2)
  part('tail_0', 'pelvis', [0, 28, -2], [-10, 11, -14], [10, 32, 6], ({ rod }) => {
    rod([
      [0.0, 29.0, -1.5, 4.2],
      [-2.4, 22.0, -4.5, 3.4],
      [0.6, 15.5, -7.2, 2.6],
      [2.0, 12.0, -8.8, 2.2],
    ], (x, y, z, t) => ({
      color: t > 0.55 ? pal.wingMint(x, y, z) : pal.wingCyan(x, y, z),
      mat: 'translucent_crystal',
    }), 'translucent_crystal');
    if (isGuide) {
      // Zephyr Guide twin spiraling outer breeze ribbons flanking upper spirit tail
      for (const s of [-1, 1]) {
        rod([
          [s * 4.2, 26.0, -3.0, 1.4],
          [s * 7.4, 20.0, -6.5, 1.1],
          [s * 5.2, 13.5, -9.8, 0.85],
        ], pal.wingGold, 'translucent_crystal');
      }
    }
    if (isOasis) {
      // Oasis Mist floating cerulean-aqua dew mist beads orbiting spirit tail
      for (const [ox, oy, oz] of [[-7, 23, -8], [7, 19, -10], [0, 14, -12]]) {
        rod([[ox, oy, oz, 1.15], [ox, oy + 1, oz, 0.9]], pal.runeGlow, 'translucent_crystal');
      }
    }
  });

  part('tail_1', 'tail_0', [2, 13, -8], [-10, 0, -17], [10, 16, 2], ({ rod, point }) => {
    rod([
      [2.0, 13.5, -8.5, 2.2],
      [3.2, 8.2, -11.4, 1.8],
      [0.8, 3.6, -13.6, 1.5],
      [0.0, 1.2, -14.8, 1.4],
    ], (x, y, z, t) => ({
      color: t > 0.65 ? pal.wingMint(x, y, z) : pal.wingCyan(x, y, z),
      mat: 'translucent_crystal',
    }), 'translucent_crystal');
    // Ground-flush 2-vox luminous breeze swirl motes at y = 0..1 (LOD1 preserves minY = 0!)
    for (let dx = -2; dx <= 2; dx += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        if (Math.abs(dx) + Math.abs(dz) <= 2) {
          point(dx, 0, -15 + dz, pal.runeGlow, 'translucent_crystal');
          point(dx, 1, -15 + dz, (dx === 0 && dz === 0) ? pal.coreGold : pal.runeGlow, 'translucent_crystal');
        }
      }
    }
  });

  // 3. TORSO ([0, 44, 0]): Slender moonlit-celadon sylph upper body, sculpted silk bodice,
  // leaf-petal collar & glowing pale-gold diamond Wind Heart Crystal
  // Materials: skin_living, silk, emissive_rune (3 drawCalls)
  part('torso', 'pelvis', [0, 44, 0], [-12, 42, -10], [12, 65, 10], ({ point, sweepY, rod }) => {
    sweepY([
      [43, 0, 0.0, 5.2, 4.1, 4.4],
      [49, 0, 0.3, 6.2, 4.8, 4.8],
      [55, 0, 0.5, 7.6, 5.4, 5.2],
      [60, 0, 0.3, 8.0, 4.6, 4.8],
      [63, 0, 0.4, 4.2, 3.6, 3.8],
    ], 43, 63, (x, y, z, u, v) => {
      const absX = Math.abs(x);
      const neckline = 56 + Math.min(3.5, absX * 0.45) - (v > 0 ? Math.max(0, 2.4 - absX * 0.5) : 0);
      if (y <= neckline) {
        const ang = Math.atan2(z, x);
        const fold = Math.sin(y * 0.32 + ang * 3.0);
        return { color: fold > 0.3 ? pal.silkCeladon(x, y, z) : pal.silkJade(x, y, z), mat: 'silk' };
      }
      return { color: v < -0.45 ? pal.skinShade(x, y, z) : pal.skinPale(x, y, z), mat: 'skin_living' };
    });

    // Delicate arched gossamer silk shoulder-leaf collar framing clavicles
    for (const s of [-1, 1]) {
      rod([
        [s * 4.5, 59.5, 1.5, 1.5],
        [s * 8.2, 60.5, 0.2, 1.8],
        [s * 10.6, 59.0, -1.2, 1.3],
      ], (x, y, z) => ({ color: y >= 61 ? pal.silkIvory(x, y, z) : pal.silkJade(x, y, z), mat: 'silk' }), 'silk');
    }

    // Radiant pale-gold diamond Wind Heart Crystal on sternum (y = 49..57)
    for (let dx = -2; dx <= 2; dx += 1) {
      for (let dy = 49; dy <= 57; dy += 1) {
        const md = Math.abs(dx) * 1.3 + Math.abs(dy - 53) * 0.72;
        if (md <= 2.9) {
          const isCore = md <= 1.2;
          point(dx, dy, 5, isCore ? pal.coreGold : pal.wingGold, 'emissive_rune');
          if (md <= 2.1) point(dx, dy, 6, isCore ? pal.coreGold : pal.runeGlow, 'emissive_rune');
        }
      }
    }
  });

  // 4. NECK ([0, 62, 0.5]): Graceful slender sylph neck
  // Materials: skin_living (1 drawCall)
  part('neck', 'torso', [0, 62, 0.5], [-6, 60, -6], [6, 70, 6], ({ sweepY }) => {
    sweepY([
      [61, 0, 0.4, 3.6, 3.2, 3.4],
      [65, 0, 0.9, 3.0, 2.9, 3.0],
      [69, 0, 1.4, 3.1, 3.0, 3.1],
    ], 61, 69, (x, y, z, u, v) => ({ color: v < -0.4 ? pal.skinShade(x, y, z) : pal.skinPale(x, y, z), mat: 'skin_living' }));
  });

  // 5. HEAD ([0, 68, 2]): Delicate Rev C3 Fey face, 2-vox-deep symmetric glowing Option B eyes
  // surviving LOD1 identically on L & R, swept elven ears, emerald petal-hair & starlight antennae!
  // IMPORTANT: lo = [-22, 64, -14] ALL EVEN so downsample(2) supercells mirror (-5,-3) <-> (+3,+5)!
  // Strictly z >= -11 so supine sleep never clips head!
  // Materials: skin_living, foliage, emissive_rune, eye_cornea, eyelid_skin (5 drawCalls)
  part('head', 'neck', [0, 68, 2], [-22, 64, -14], [22, 100, 16], ({ point, clear, rod }) => {
    const cy = 76.0;
    const cz = 2.0;
    for (let y = 67; y <= 86; y += 1) {
      const ny = (y - cy) / 9.5;
      if (Math.abs(ny) > 1.0) continue;
      // Delicate tapered fairy jawline & petite chin below y = 74; soft cheeks & rounded cranium above
      const jawTaper = y < 74 ? Math.max(0.54, 1 - ((74 - y) / 8.5) * 0.46) : 1.0;
      const cheekBoost = Math.exp(-(((y - 73.5) / 2.4) ** 2)) * 0.55;
      const rx = (7.2 * Math.sqrt(Math.max(0, 1 - ny * ny * 0.88)) * jawTaper) + cheekBoost;
      const rzF = (7.8 * Math.sqrt(Math.max(0, 1 - ny * ny * 0.85)) * (y < 72 ? 0.90 : 1.0));
      const rzB = 7.8 * Math.sqrt(Math.max(0, 1 - ny * ny * 0.92));

      for (let z = Math.floor(cz - rzB - 1); z <= Math.ceil(cz + rzF + 1); z += 1) {
        const dz = z - cz;
        const isFront = dz >= 0;
        const rz = isFront ? rzF : rzB;
        const nz = Math.abs(dz) / Math.max(0.4, rz);
        if (nz > 1.0) continue;
        const pExp = isFront ? 3.55 : 2.05;
        for (let x = Math.floor(-rx - 1); x <= Math.ceil(rx + 1); x += 1) {
          const nx = Math.abs(x) / Math.max(0.4, rx);
          if (nx ** pExp + nz ** pExp > 1.0) continue;

          // Swept emerald-jade petal crown hair & framing side wisps (>= +2 vox above brows!)
          const isBackHair = z <= 0 && y >= 71;
          const isTopHair = y >= 82 || (y >= 80 && Math.abs(x) >= 5);
          const isPartedBangs = y >= 79 && z >= 6 && Math.abs(x) >= (82 - y) * 1.7;
          const isTempleLock = Math.abs(x) >= 6 && z <= 6 && y >= 70 && y <= 81;

          if (isBackHair || isTopHair || isPartedBangs || isTempleLock) {
            const wave = Math.sin(x * 0.5 + y * 0.35 + z * 0.4);
            const hCol = wave > 0.45 ? pal.hairBright(x, y, z) : (wave < -0.35 ? pal.hairDeep(x, y, z) : pal.hairMid(x, y, z));
            point(x, y, z, hCol, 'foliage');
          } else {
            const isBlush = isFront && z >= 8 && y >= 72 && y <= 73 && Math.abs(x) >= 4 && Math.abs(x) <= 6;
            const col = isBlush
              ? pal.cheekBlush(x, y, z)
              : (z <= 2 ? pal.skinShade(x, y, z) : pal.skinPale(x, y, z));
            point(x, y, z, col, 'skin_living');
          }
        }
      }
    }

    // Petite sculpted nose & crisp 1-vox soft rose-coral smile on even row y = 70 (clean chin y = 68..69 below!)
    point(0, 74, 10, pal.skinPale(0, 74, 10), 'skin_living');
    point(0, 73, 10, pal.skinPale(0, 73, 10), 'skin_living');
    point(0, 72, 11, pal.skinWarm(0, 72, 11), 'skin_living');
    point(-1, 70, 9, pal.lipTint, 'skin_living');
    point(0, 70, 9, pal.lipTint, 'skin_living');
    point(1, 70, 9, pal.lipTint, 'skin_living');
    point(0, 70, 10, pal.lipTint, 'skin_living');
    for (let x = -2; x <= 2; x += 1) {
      point(x, 69, 9, pal.skinPale(x, 69, 9), 'skin_living');
      point(x, 68, 9, pal.skinPale(x, 68, 9), 'skin_living');
    }

    // Symmetric 2-Vox-Deep Glowing Option B Fey Eyes (lo = [-22, 64, -14] ALL EVEN):
    // Y: [74 (dy=0), 75 (dy=1)] | Z: [8 (dz=0), 9 (dz=1)] | X: L(-5,-3) <-> R(+3,+5) ALL ODD (dx=1 winners)!
    for (const s of [-1, 1]) {
      const xIn = s * 2;
      const xMid1 = s * 3; // ODD (LOD1 inner eye pixel)
      const xMid2 = s * 4;
      const xOut = s * 5;  // ODD (LOD1 outer eye pixel)
      const xLo = Math.min(xIn, xOut);
      const xHi = Math.max(xIn, xOut);

      // Arched delicate emerald brow (y = 77) & flush moonlit cheek rim (y = 72)
      for (let x = xLo; x <= xHi; x += 1) {
        point(x, 77, 10, pal.hairDeep(x, 77, 10), 'foliage');
        point(x, 72, 10, pal.skinPale(x, 72, 10), 'skin_living');
      }
      for (let y = 73; y <= 76; y += 1) {
        point(s * 1, y, 10, pal.skinPale(s * 1, y, 10), 'skin_living');
      }
      // Carve clean 4x2 orbital recess (z = 8..12)
      for (let x = xLo; x <= xHi; x += 1) {
        for (let y = 74; y <= 75; y += 1) {
          for (let z = 8; z <= 12; z += 1) clear(x, y, z);
        }
      }
      // Solid dark orbital backing strictly behind BOTH cornea Z layers (z = 7)
      for (let x = xLo; x <= xHi; x += 1) {
        for (let y = 73; y <= 76; y += 1) {
          point(x, y, 7, pal.socketDark, 'foliage');
        }
      }
      // Flush upper lash (y = 76, z = 8..9 — zero +1 Z overhang!) & lower rim (y = 73)
      for (let x = xLo; x <= xHi; x += 1) {
        point(x, 76, 8, pal.lashDark, 'eyelid_skin');
        point(x, 76, 9, pal.lashDark, 'eyelid_skin');
        point(x, 73, 8, pal.eyelidJade, 'eyelid_skin');
        point(x, 73, 9, pal.skinWarm(x, 73, 9), 'eyelid_skin');
      }
      // 2-vox-deep symmetric glowing turquoise-gold cornea (`z = 8` & `z = 9`)
      for (const ez of [8, 9]) {
        // Upper row (y = 75, dy = 1 — crisp LOD0 white catchlight + deep glowing core pupil + bright cyan)
        point(xIn, 75, ez, pal.eyeBright, 'eye_cornea');
        point(xMid1, 75, ez, pal.eyeGlint, 'eye_cornea');
        point(xMid2, 75, ez, pal.socketDark, 'eye_cornea');
        point(xOut, 75, ez, pal.eyeGold, 'eye_cornea');
        // Lower row (y = 74, dy = 0 — LOD1 supercell winner: 100% symmetric glowing cyan-gold fey eyes!)
        point(xIn, 74, ez, pal.eyeBright, 'eye_cornea');
        point(xMid1, 74, ez, pal.eyeBright, 'eye_cornea');
        point(xMid2, 74, ez, pal.socketDark, 'eye_cornea');
        point(xOut, 74, ez, pal.eyeGold, 'eye_cornea');
      }

      // Delicate swept pointed fairy ears (`z >= -4`)
      rod([
        [s * 6.8, 75.5, 1.5, 1.35],
        [s * 10.2, 77.2, -0.5, 1.05],
        [s * 13.0, 79.0, -2.5, 0.65],
      ], (x, y, z) => ({ color: pal.skinPale(x, y, z), mat: 'skin_living' }), 'skin_living');

      // Sweeping petal-hair side locks curving gently back behind ears (strictly z >= -10!)
      rod([
        [s * 4.5, 83.0, -1.5, 2.6],
        [s * 7.8, 79.5, -5.8, 2.2],
        [s * 9.5, 73.5, -8.8, 1.5],
        [s * 8.6, 68.0, -9.8, 0.9],
      ], (x, y, z) => ({ color: y > 77 ? pal.hairBright(x, y, z) : pal.hairMid(x, y, z), mat: 'foliage' }), 'foliage');

      // Graceful upward-sweeping luminous sylph antennae crowning the brow (`y` up to 99 = 0.594m!)
      rod([
        [s * 2.8, 84.5, 4.5, 1.15],
        [s * 7.6, 91.5, 3.0, 0.95],
        [s * 13.5, 96.5, -1.0, 0.80],
        [s * 16.5, 98.5, -4.0, 0.72],
      ], isGilded || isGuide ? pal.wingGold : pal.hairBright, isGilded || isGuide ? 'emissive_rune' : 'foliage');

      // Radiant starlight dew-orb + optional gilded plume tips on antennae
      rod([
        [s * 15.8, 98.2, -3.5, 1.35],
        [s * 17.6, 99.2, -4.6, 1.05],
      ], pal.coreGold, 'emissive_rune');
      if (isGilded) {
        rod([
          [s * 10.5, 94.0, 1.5, 0.85],
          [s * 14.5, 98.5, 2.5, 0.65],
        ], pal.wingGold, 'emissive_rune');
      }
    }

    if (isGuide) {
      // Zephyr Guide radiant floating crescent wind-wreath halo arching between antennae
      for (let deg = 25; deg <= 155; deg += 10) {
        const rad = (deg * Math.PI) / 180;
        const hx = Math.round(Math.cos(rad) * 11.5);
        const hy = Math.round(86.0 + Math.sin(rad) * 11.0);
        point(hx, hy, -4, deg % 20 === 5 ? pal.coreGold : pal.wingGold, 'emissive_rune');
        point(hx, hy + 1, -4, pal.runeGlow, 'emissive_rune');
      }
    }

    // Central luminous wind-crest diadem gem on forehead
    point(0, 82, 9, pal.coreGold, 'emissive_rune');
    point(-1, 82, 9, pal.wingGold, 'emissive_rune');
    point(1, 82, 9, pal.wingGold, 'emissive_rune');
    point(0, 83, 9, pal.runeGlow, 'emissive_rune');
  });

  // 6. SLENDER EXPRESSIVE FEY ARMS WITH LUMINOUS BREEZE WISPS (`arm_{L,R}_{upper,lower}`)
  // Materials: arm_upper -> skin_living (1 each), arm_lower -> skin_living + emissive_rune (2 each) = 6 total
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const xr = (a, b) => (s < 0 ? [-b, -a] : [a, b]);
    const [ux0, ux1] = xr(5, 20);
    part(`arm_${side}_upper`, 'torso', [s * 9, 58, 0.5], [ux0, 42, -5], [ux1, 63, 7], ({ rod }) => {
      rod([
        [s * 7.5, 58.5, 0.5, 2.3],
        [s * 10.5, 56.5, 0.8, 2.3],
        [s * 14.2, 49.5, 2.0, 2.0],
        [s * 16.0, 45.0, 2.8, 1.85],
      ], (x, y, z) => ({ color: pal.skinPale(x, y, z), mat: 'skin_living' }), 'skin_living');
    });

    const [lx0, lx1] = xr(10, 25);
    part(`arm_${side}_lower`, `arm_${side}_upper`, [s * 16, 46, 3], [lx0, 31, -3], [lx1, 50, 17], ({ rod }) => {
      rod([
        [s * 16.0, 46.5, 2.8, 1.85],
        [s * 17.5, 41.5, 6.4, 1.65],
        [s * 18.2, 37.5, 10.6, 1.40],
      ], (x, y, z) => ({ color: y < 40 ? pal.skinWarm(x, y, z) : pal.skinPale(x, y, z), mat: 'skin_living' }), 'skin_living');
      // Delicate outstretched fey fingers + luminous golden-aqua breeze wisp swirling around fingertips
      rod([
        [s * 18.4, 36.8, 11.4, 1.15],
        [s * 18.8, 35.4, 14.5, 0.85],
      ], pal.runeGlow, 'skin_living');
    });
  }

  // 7. 4-SEGMENT LAYERED CURVED GOSSAMER BUTTERFLY-SYLPH WIND WINGS (NO BLOCKY RECTANGLES!)
  // Smooth parametric upper forewing + sweeping teardrop lower hindwing + curved golden venation!
  // Spans x = ±5..60 (wingspan = 0.720m matching baseline 0.732m!), z = -3..-16 (matching 0.204m depth!).
  // Materials: 1 translucent_crystal bucket per wing segment (8 drawCalls across both 4-link wings)
  // Grand Total drawCalls: 1 + 2 + 3 + 1 + 5 + 4 + 8 = 24 drawCalls (strictly <= 24 at LOD0 & LOD1, 0 matte_voxel!)
  const wingForeTop = (xi) => {
    const t = Math.max(0, Math.min(1, (xi - 6) / 54));
    return 56 + 34 * Math.pow(t, 0.78) - 10 * Math.pow(Math.max(0, t - 0.72) / 0.28, 2.0);
  };
  const wingForeBot = (xi) => {
    const t = Math.max(0, Math.min(1, (xi - 6) / 54));
    // Sweeping scalloped double-lobe edge: drops deep in mid-wing for graceful hindwing lobe, then sweeps up cleanly
    const hindLobe = Math.exp(-(((t - 0.34) / 0.22) ** 2)) * 22;
    const scallop = Math.sin(t * Math.PI * 5.0) * 1.8;
    return 44 + 22 * Math.pow(t, 1.35) - hindLobe + scallop;
  };
  const wingZCurve = (xi) => {
    const t = Math.max(0, Math.min(1, (xi - 6) / 54));
    return -3.2 - t * 14.2 - Math.sin(t * Math.PI) * 1.4;
  };

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const xr = (a, b) => (s < 0 ? [-b, -a] : [a, b]);

    // Segment 1: wing_shoulder (xi = 5..18)
    const [sx0, sx1] = xr(4, 20);
    part(`wing_${side}_shoulder`, 'torso', [s * 6, 55, -3], [sx0, 32, -11], [sx1, 74, 0], ({ point, rod }) => {
      // Curved golden leading-edge costal vein on translucent gossamer wing bucket
      rod([
        [s * 5.5, 56.0, -3.2, 1.5],
        [s * 12.0, 62.5, -5.2, 1.35],
        [s * 18.0, 67.8, -7.2, 1.2],
      ], pal.wingGold, 'translucent_crystal');
      for (let xi = 6; xi <= 18; xi += 1) {
        const yT = Math.round(wingForeTop(xi));
        const yB = Math.round(wingForeBot(xi));
        const zm = Math.round(wingZCurve(xi));
        for (let y = yB; y <= yT; y += 1) {
          const fy = (y - yB) / Math.max(1, yT - yB);
          const isVein = Math.abs(fy - 0.62) < 0.05 || Math.abs(fy - 0.26) < 0.04;
          if (isVein) {
            point(s * xi, y, zm, pal.wingGold, 'translucent_crystal');
          } else {
            const col = fy > 0.78 ? pal.wingMint(s * xi, y, zm) : (fy < 0.22 ? pal.wingDeep(s * xi, y, zm) : pal.wingCyan(s * xi, y, zm));
            point(s * xi, y, zm, col, 'translucent_crystal');
          }
        }
      }
    });

    // Segment 2: wing_inner (xi = 17..35 — lush broad forewing + sweeping lower butterfly hindwing lobe!)
    const [ix0, ix1] = xr(16, 37);
    part(`wing_${side}_inner`, `wing_${side}_shoulder`, [s * 18, 60, -7], [ix0, 22, -15], [ix1, 84, -4], ({ point, rod }) => {
      rod([
        [s * 17.5, 67.5, -7.0, 1.25],
        [s * 26.5, 74.0, -9.5, 1.12],
        [s * 35.0, 79.2, -11.4, 1.0],
      ], pal.wingGold, 'translucent_crystal');
      for (let xi = 18; xi <= 35; xi += 1) {
        const yT = Math.round(wingForeTop(xi));
        const yB = Math.round(wingForeBot(xi));
        const zm = Math.round(wingZCurve(xi));
        for (let y = yB; y <= yT; y += 1) {
          const fy = (y - yB) / Math.max(1, yT - yB);
          // Delicate organic curving venation + golden rune eyespot near lower hindwing lobe!
          const eyeD = Math.hypot(xi - 25, y - 42);
          const isEyespot = eyeD >= 2.2 && eyeD <= 3.6;
          const isEyeCore = eyeD <= 1.3;
          const isVein = Math.abs(fy - 0.64) < 0.04 || Math.abs(fy - 0.32) < 0.035;
          if (isEyeCore || isEyespot || isVein) {
            point(s * xi, y, zm, isEyeCore ? pal.coreGold : pal.wingGold, 'translucent_crystal');
          } else {
            const isRim = y >= yT - 1 || y <= yB + 2;
            const col = isRim ? pal.wingMint(s * xi, y, zm) : (fy < 0.30 ? pal.wingDeep(s * xi, y, zm) : pal.wingCyan(s * xi, y, zm));
            point(s * xi, y, zm, col, 'translucent_crystal');
          }
        }
      }
    });

    // Segment 3: wing_wrist (xi = 34..49 — sweeping outer wing arch with golden eyespot)
    const [wx0, wx1] = xr(33, 51);
    part(`wing_${side}_wrist`, `wing_${side}_inner`, [s * 35, 70, -11], [wx0, 38, -20], [wx1, 90, -8], ({ point, rod }) => {
      rod([
        [s * 34.5, 79.0, -12.0, 1.05],
        [s * 42.5, 83.2, -14.2, 0.92],
        [s * 49.0, 85.4, -15.8, 0.82],
      ], pal.wingGold, 'translucent_crystal');
      for (let xi = 35; xi <= 49; xi += 1) {
        const yT = Math.round(wingForeTop(xi));
        const yB = Math.round(wingForeBot(xi));
        const zm = Math.round(wingZCurve(xi));
        for (let y = yB; y <= yT; y += 1) {
          const fy = (y - yB) / Math.max(1, yT - yB);
          const eyeD = Math.hypot(xi - 43, y - 71);
          const isVein = Math.abs(fy - 0.60) < 0.04 || (eyeD >= 2.0 && eyeD <= 3.2) || eyeD <= 1.2;
          if (isVein) {
            point(s * xi, y, zm, eyeD <= 1.2 ? pal.coreGold : pal.wingGold, 'translucent_crystal');
          } else {
            const isRim = y >= yT - 1 || y <= yB + 2;
            const col = isRim ? pal.wingMint(s * xi, y, zm) : pal.wingCyan(s * xi, y, zm);
            point(s * xi, y, zm, col, 'translucent_crystal');
          }
        }
      }
    });

    // Segment 4: wing_tip (xi = 48..60 — graceful tapered gossamer wing tips & wispy trailing filaments)
    const [tx0, tx1] = xr(47, 62);
    part(`wing_${side}_tip`, `wing_${side}_wrist`, [s * 49, 76, -15], [tx0, 52, -21], [tx1, 91, -11], ({ point, rod }) => {
      for (let xi = 49; xi <= 59; xi += 1) {
        const yT = Math.round(wingForeTop(xi));
        const yB = Math.round(wingForeBot(xi));
        const zm = Math.round(wingZCurve(xi));
        for (let y = yB; y <= yT; y += 1) {
          const isRim = y >= yT - 1 || y <= yB + 1 || xi >= 57;
          const col = isRim ? pal.wingMint(s * xi, y, zm) : pal.wingCyan(s * xi, y, zm);
          point(s * xi, y, zm, col, 'translucent_crystal');
        }
      }
      // Graceful tapered outer fairy wing point reaching x = ±60, z = -18.5 (exact 0.726 x 0.204m envelope!)
      rod([
        [s * 56.0, 82.0, -16.8, 1.05],
        [s * 60.2, 80.5, -18.4, 0.72],
      ], (x, y, z) => ({ color: pal.wingMint(x, y, z), mat: 'translucent_crystal' }), 'translucent_crystal');
    });
  }

  const handle = r.complete();

  // Silky-smooth ethereal Wind Sprite post-driver hovering & gliding choreography:
  // Eliminates `attack[large_frame_jump]` (was 44.1cm vertical snap!) and gives expressive,
  // zero-pop butterfly wing-beats, swirling ribbon tail lag & wind-casting arcs across all clips!
  const rawAnimate = handle.animate;
  const jointMap = handle.joints || {};
  const setJ = (name, rx, ry = 0, rz = 0, dy = 0, dz = 0) => {
    const j = jointMap[name];
    if (!j) return;
    if (j.rotation) {
      j.rotation.x = rx;
      j.rotation.y = ry;
      j.rotation.z = rz;
    }
    if (j.position && j.pivotLocal) {
      j.position.x = j.pivotLocal.x;
      j.position.y = j.pivotLocal.y + dy;
      j.position.z = j.pivotLocal.z + dz;
    }
    if (j.object3D) {
      j.object3D.rotation?.set?.(rx, ry, rz);
      if (j.position) j.object3D.position?.set?.(j.position.x, j.position.y, j.position.z);
    }
  };

  const applyWings = (flap, sweep, twist = 0) => {
    setJ('wing_L_shoulder', twist, -0.18 - sweep, flap * 0.55);
    setJ('wing_R_shoulder', twist, 0.18 + sweep, -flap * 0.55);
    setJ('wing_L_inner', 0, -sweep * 0.55, flap * 0.42);
    setJ('wing_R_inner', 0, sweep * 0.55, -flap * 0.42);
    setJ('wing_L_wrist', 0, -sweep * 0.35, flap * 0.32);
    setJ('wing_R_wrist', 0, sweep * 0.35, -flap * 0.32);
    setJ('wing_L_tip', 0, -sweep * 0.25, flap * 0.25);
    setJ('wing_R_tip', 0, sweep * 0.25, -flap * 0.25);
  };

  handle.animate = (t, clip = 'idle', params) => {
    const res = rawAnimate(t, clip, params);
    const key = String(clip || 'idle').trim().toLowerCase();
    const elapsed = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;

    if (key === 'idle' || key === 'preen') {
      const isPreen = key === 'preen';
      const w = t * (isPreen ? 4.2 : 3.4);
      const hover = 0.018 + 0.016 * Math.sin(w * 0.5);
      const flap = Math.sin(w) * (isPreen ? 0.32 : 0.24);
      const sweep = 0.14 + 0.18 * Math.sin(w - 0.4);
      const curio = Math.sin(t * 1.9);
      setJ('pelvis', 0.04 * Math.sin(w * 0.5), isPreen ? 0.16 * curio : 0.05 * curio, 0.04 * Math.sin(t * 1.6), hover, 0);
      setJ('torso', 0.04 + 0.03 * Math.sin(w * 0.5), isPreen ? 0.18 * curio : 0.04 * curio, 0);
      setJ('neck', isPreen ? 0.12 : 0.02, isPreen ? 0.22 * curio : 0.08 * curio, 0.08 * curio);
      setJ('head', isPreen ? 0.14 : -0.02, isPreen ? 0.28 * curio : 0.12 * curio, 0.10 * curio);
      setJ('tail_0', 0.08 + 0.12 * Math.sin(w * 0.5 - 0.6), 0.14 * Math.sin(t * 2.2), 0);
      setJ('tail_1', 0.10 + 0.16 * Math.sin(w * 0.5 - 1.2), 0.20 * Math.sin(t * 2.2 - 0.6), 0);
      setJ('arm_L_upper', isPreen ? -0.58 - 0.16 * Math.sin(w) : -0.24 - 0.06 * Math.sin(w), 0.15, -0.22);
      setJ('arm_L_lower', isPreen ? -0.78 - 0.14 * Math.cos(w) : -0.42, 0, 0);
      setJ('arm_R_upper', isPreen ? -0.45 + 0.14 * Math.sin(w) : -0.24 - 0.06 * Math.sin(w + 0.5), -0.15, 0.22);
      setJ('arm_R_lower', isPreen ? -0.64 : -0.42, 0, 0);
      applyWings(flap, sweep, 0.04);
    } else if (key === 'walk' || key === 'run' || key === 'prowl' || key === 'backstep') {
      const isRun = key === 'run';
      const isBack = key === 'backstep';
      const isProwl = key === 'prowl';
      const period = isRun ? 0.85 : isBack ? 0.90 : isProwl ? 1.40 : 1.20;
      const w = (t / period) * Math.PI * 2.0;
      const hover = (isRun ? 0.045 : isProwl ? 0.015 : 0.028) + 0.020 * Math.sin(w);
      const lean = isRun ? 0.26 : isBack ? -0.18 : isProwl ? 0.18 : 0.12;
      const flap = Math.sin(w * (isRun ? 2.0 : 1.0)) * (isRun ? 0.52 : 0.34);
      const sweep = 0.20 + 0.24 * Math.cos(w * (isRun ? 2.0 : 1.0));
      setJ('pelvis', lean, 0.08 * Math.sin(w), 0.08 * Math.cos(w), hover, (isBack ? -0.02 : 0.02) * Math.sin(w));
      setJ('torso', lean * 0.45, -0.06 * Math.sin(w), -0.05 * Math.cos(w));
      setJ('neck', -lean * 0.55, 0.05 * Math.sin(w), 0);
      setJ('head', -lean * 0.55, 0.06 * Math.sin(w), 0);
      setJ('tail_0', 0.20 * (isBack ? -0.5 : 1) + 0.12 * Math.sin(w - 0.5), 0.15 * Math.sin(w), 0);
      setJ('tail_1', 0.24 * (isBack ? -0.5 : 1) + 0.14 * Math.sin(w - 1.1), 0.18 * Math.sin(w - 0.6), 0);
      setJ('arm_L_upper', -0.28 + 0.16 * Math.sin(w), 0, -0.32);
      setJ('arm_L_lower', -0.44 - 0.12 * Math.cos(w), 0, 0);
      setJ('arm_R_upper', -0.28 - 0.16 * Math.sin(w), 0, 0.32);
      setJ('arm_R_lower', -0.44 + 0.12 * Math.cos(w), 0, 0);
      applyWings(flap, sweep, lean * 0.3);
    } else if (key === 'attack' || key === 'special' || key === 'roar') {
      // Smooth C1 darting breeze-gust / wind-chime spiral (ZERO 44cm vertical jump!)
      const dur = key === 'attack' ? 1.07 : 1.00;
      const u = Math.max(0, Math.min(1, elapsed / dur));
      const env = Math.sin(u * Math.PI);
      const strike = Math.sin(Math.min(1, Math.max(0, (u - 0.20) / 0.52)) * Math.PI);
      const wind = Math.sin(Math.min(1, u / 0.35) * Math.PI) * (u < 0.35 ? 1 : 0);
      const isSpecial = key === 'special';
      const isRoar = key === 'roar';

      const hover = 0.020 + (isSpecial ? 0.065 : isRoar ? 0.045 : 0.052) * env;
      const dz = isSpecial ? 0.02 * env : isRoar ? -0.02 * env : (0.065 * strike - 0.035 * wind);
      const pRx = isRoar ? -0.14 * env : (0.24 * strike - 0.16 * wind);
      const pRy = isSpecial ? 0.38 * Math.sin(u * Math.PI * 2.0) * env : 0;

      setJ('pelvis', pRx, pRy, 0, hover, dz);
      setJ('torso', isRoar ? -0.14 * env : (0.18 * strike - 0.12 * wind), pRy * 0.4, 0);
      setJ('neck', isRoar ? -0.16 * env : -0.12 * strike, 0, 0);
      setJ('head', isRoar ? -0.18 * env : -0.14 * strike, 0, 0);
      setJ('tail_0', 0.28 * strike - 0.12 * wind, -pRy * 0.5, 0);
      setJ('tail_1', 0.36 * strike - 0.16 * wind, -pRy * 0.7, 0);
      setJ('arm_L_upper', -0.78 * strike - 0.30 * wind, 0.20 * env, -0.45 * env);
      setJ('arm_L_lower', -0.32 * strike - 0.48 * wind, 0, 0);
      setJ('arm_R_upper', -0.78 * strike - 0.30 * wind, -0.20 * env, 0.45 * env);
      setJ('arm_R_lower', -0.32 * strike - 0.48 * wind, 0, 0);
      applyWings(0.28 * wind - 0.22 * strike, 0.20 * wind + 0.12 * strike, pRx * 0.22);
    } else if (key === 'hit_flinch' || key === 'stagger') {
      const dur = key === 'hit_flinch' ? 0.36 : 1.00;
      const u = Math.max(0, Math.min(1, elapsed / dur));
      const env = Math.sin(u * Math.PI);
      const sway = key === 'stagger' ? Math.sin(u * Math.PI * 2.0) * env : 0;
      setJ('pelvis', -0.22 * env, 0.18 * sway, 0.16 * sway, 0.018 + 0.015 * env, -0.045 * env);
      setJ('torso', -0.18 * env, 0.16 * sway, 0.12 * sway);
      setJ('neck', -0.14 * env, -0.10 * sway, 0);
      setJ('head', -0.12 * env, -0.12 * sway, 0.10 * sway);
      setJ('tail_0', -0.20 * env, -0.22 * sway, 0);
      setJ('tail_1', -0.26 * env, -0.28 * sway, 0);
      setJ('arm_L_upper', -0.45 * env, 0, -0.48 * env);
      setJ('arm_L_lower', -0.68 * env, 0, 0);
      setJ('arm_R_upper', -0.45 * env, 0, 0.48 * env);
      setJ('arm_R_lower', -0.68 * env, 0, 0);
      applyWings(0.35 * env, -0.12 * env, -0.18 * env);
    }
    return res;
  };

  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.lodStep = lodLevel >= 1 ? 2 : 1;
  handle.availableActions = AVAILABLE_ACTIONS;
  return handle;
}

export const DEFAULT_BOUNDS = Object.freeze({
  width: 0.732,
  height: 0.60,
  depth: 0.204,
  min: Object.freeze({ x: -0.366, y: 0, z: -0.102 }),
  max: Object.freeze({ x: 0.366, y: 0.60, z: 0.102 }),
});

export const COLLIDERS = Object.freeze([
  Object.freeze({
    id: `col_${ASSET_ID}`,
    kind: 'aabb',
    layerMask: 4,
    isTrigger: false,
    ownerId: ASSET_ID,
    floorId: 0,
    revision: 1,
    tag: 'monster_hitbox',
    bounds: Object.freeze({ min: DEFAULT_BOUNDS.min, max: DEFAULT_BOUNDS.max }),
  }),
]);

export const SOCKETS = Object.freeze([
  Object.freeze({ id: 'core_socket', bone: 'torso', offset: Object.freeze({ x: 0, y: 0.054, z: 0.036 }) }),
  Object.freeze({ id: 'crown_socket', bone: 'head', offset: Object.freeze({ x: 0, y: 0.108, z: 0 }) }),
]);

function _w8aOrig_createInstance(ctx = {}) {
  return new ArticulatedCreatureSculptBase({
    ...ASSET_ENTRY,
    ...ctx,
    rigCategory: 'floating_ethereal',
    voxelSize: VOXEL_SIZE,
    buildVisual,
    buildRigFn: (_materials, _voxelSize, variantSeed = 0) => buildVisual({ lodLevel: 0, variantSeed }),
    animateRigFn: (rigHandle, animState = 'idle', elapsed = 0) => rigHandle?.animate?.(elapsed, animState) ?? null,
  });
}

function _w8aOrig_build(ctx = {}) {
  return buildVisual(ctx);
}

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  id: ASSET_ID,
  itemId: ITEM_ID,
  packId: PACK_ID,
  contractVersion: CONTRACT_VERSION,
  name: '风灵',
  nameEn: 'Wind Sprite',
  lore: '形如微光羽灵的自然精灵，常随风穿梭林冠与峭壁，双翼如流光蝶纱，对纯净魔力与歌声颇为好奇。并无强力攻击手段，却能靠微风戏弄旅人或替迷路者带路。',
  category: 'creature',
  subCategory: 'nature_spirit',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  voxelSizeMeters: VOXEL_SIZE,
  tags: Object.freeze([
    'creature',
    'fauna',
    'sprite',
    'wind_sprite',
    'floating_ethereal',
    'nature_spirit',
    'grove',
    'deep_forest',
    'cliff',
    'oasis',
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
    declaredPrimitives: 19,
    maxVertices: 80000,
    declaredVertices: 56000,
    maxDrawCalls: 24,
    declaredDrawCalls: 24,
    sharedMaterialKeys: Object.freeze(['skin_living', 'silk', 'foliage', 'translucent_crystal', 'emissive_rune', 'eye_cornea', 'eyelid_skin']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  }),
  geometrySpec: Object.freeze({
    geometryId: `geo_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 180,
    declaredPrimitives: 19,
    maxVertices: 80000,
    declaredVertices: 56000,
    maxDrawCalls: 24,
    declaredDrawCalls: 24,
    sharedMaterialKeys: Object.freeze(['skin_living', 'silk', 'foliage', 'translucent_crystal', 'emissive_rune', 'eye_cornea', 'eyelid_skin']),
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
    cameraFramingRatio: 0.86,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  }),
  creatureFamily: CREATURE_FAMILY,
  variantMatrix: VARIANT_MATRIX,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  specialMaterialChannels: SPECIAL_MATERIAL_CHANNELS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: INTELLIGENCE_TIER,
  emergentPrimitives: EMERGENT_PRIMITIVES,
  creatureMeta: Object.freeze({
    rigCategory: 'floating_ethereal',
    sizeTier: 'small',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'wind_sprite',
    habitats: Object.freeze(['grove', 'deep_forest', 'cliff', 'oasis']),
    eyeProfile: EYE_PROFILE,
    eyeSockets: EYE_SOCKETS,
    intelligenceTier: INTELLIGENCE_TIER,
    emergentPrimitives: EMERGENT_PRIMITIVES,
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: AVAILABLE_ACTIONS,
  }),
  combatStats: Object.freeze({
    level: 1,
    maxHp: 14,
    ac: 14,
    speed: 13.5,
    abilities: Object.freeze({ STR: 3, DEX: 17, CON: 8, INT: 11, WIS: 13, CHA: 15 }),
    actions: Object.freeze(['breeze_tease', 'guiding_gust', 'wind_chime']),
    xpReward: 30,
  }),
  createInstance,
  buildVisual,
  build,
}));

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) {
  return _w8aAttachContracts(_w8aOrig_buildVisual(...args));
}

export function build(...args) {
  return _w8aAttachContracts(_w8aOrig_build(...args));
}

export function createInstance(...args) {
  return _w8aAttachContracts(_w8aOrig_createInstance(...args));
}
