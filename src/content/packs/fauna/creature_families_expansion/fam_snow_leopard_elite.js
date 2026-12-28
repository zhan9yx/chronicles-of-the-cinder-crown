/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_snow_leopard_elite.js
 * Session 5 Phase 4 - Wave P4F10 - Seat neon02
 *
 * Asset: `cfam_snow_leopard_elite`
 * Pack: `pack_fauna_creature_families_expansion`
 * Name: 霜峰银鬃雪豹王 / Frostpeak Silvermane Snow Leopard King
 *
 * Creature V3.2 Craft Highlights:
 * - Majestic alpine apex-predator quadruped silhouette (`axialProfile`, `sculptor`,
 *   `loftSocketPlug`): muscular winter-furred torso with authentic smoky-grey & charcoal
 *   rosette rings (`fur_coat`), lush silver-frost neck mane, shoulder-to-spine rime
 *   crystal ridges (`translucent_crystal`), forged antique-bronze collar & glowing frost
 *   brow/collar sigils (`metallic_forged` + `emissive_rune`), iconic ultra-plush long
 *   banded balance tail (`tail_0..2`), and broad snowshoe feline paws with unsheathed claws
 *   firmly grounded flush at `y = 0` on both LOD0 and LOD1.
 * - Snarling feline jaw & fangs wired via `oralSculpt` (`oral: mouth.meta`, without
 *   calling `oralSculpt.condyle`).
 * - 8 distinct visual variants (`VARIANT_MATRIX`: 2 ranks x 2 forms x 2 regional coats),
 *   strict `L = -X, R = +X` bilateral symmetry, pre-wired sockets (`back.high`, `head`,
 *   `neck`), `quadruped` motion profile (`strideHz = 1.54`, `idle = 'prowl'`),
 *   `JointConstraints.jointLimits` + 4-paw `MOTION_FIT`.
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, sculptor, loftSocketPlug, loftAnatomical, sweepTransportTube, coatFlowRelief } from '../../../../core/creature_motion/AnatomyLoft.js';

// AnatomyLoft v2 parallel-transport & superellipse helpers (Wave-13A)
function __w13aSweep(point, nodes, color, mat) {
  const pts = nodes.map(([x, y, z, r]) => ({
    x, y, z, rx: r, ryTop: r * 1.02, ryBot: r * 0.99, p: 2.19,
  }));
  return sweepTransportTube(point, pts, mat !== undefined ? () => ({ color, mat }) : () => color, { capStart: true, capEnd: true });
}
function __w13aLoft(point, profile, start, end, shade) {
  return loftAnatomical(point, (z) => {
    const [cy, rx, ry] = profile(z);
    return {
      z, cy, rx, ry, ryTop: ry, ryBot: ry,
      p: 2.19, dorsalKeel: 0.1, ventralKeel: 0.08,
      flankFlat: 0.24, pearBias: 0.07, croupGroove: 0.05,
    };
  }, start, end, (x, y, z, vN, uN, info) => { const r = shade(x, y, z, vN, uN, info.depthBottom); return Array.isArray(r) ? { color: r[0], mat: r[1] } : r; }, {
    relief: (x, y, z) => coatFlowRelief(x, y, z, 0.16, 0.27, 26),
  });
}
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "cat_felid",
  archetype: "digitigrade_predator",
  intelligenceTier: "Medium",
  dignityTier: "WildPredator",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#4e3c2c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.6,
      eyeGlowHex: "#74e2ff",
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const EYE_SOCKETS = Object.freeze([
  {
    "side": "L",
    "bone": "head",
    "bounds": {
      "min": [
        -0.1,
        0.04,
        0.24
      ],
      "max": [
        -0.04,
        0.08,
        0.28
      ]
    },
    "center": [
      -0.07,
      0.06,
      0.26
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.02,
    "pupilShape": "VerticalSlit",
    "irisHex": "#67e8f9",
    "eyelidHex": "#2c323a",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#67e8f9",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.06,
        0.04,
        0.24
      ],
      "max": [
        0.12,
        0.08,
        0.28
      ]
    },
    "center": [
      0.09,
      0.06,
      0.26
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.02,
    "pupilShape": "VerticalSlit",
    "irisHex": "#67e8f9",
    "eyelidHex": "#2c323a",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#67e8f9",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  }
]);
export const eyeSockets = EYE_SOCKETS;

function _w7bAttachContracts(handle) {
  if (!handle || typeof handle !== 'object') return handle;
  if (Object.isFrozen(handle)) {
    return Object.freeze({
      ...handle,
      expressionSpec: handle.expressionSpec || EXPRESSION_SPEC,
      speciesTaxonomy: handle.speciesTaxonomy || SPECIES_TAXONOMY,
      eyeSockets: handle.eyeSockets || EYE_SOCKETS,
    });
  }
  if (!handle.expressionSpec) handle.expressionSpec = EXPRESSION_SPEC;
  if (!handle.speciesTaxonomy) handle.speciesTaxonomy = SPECIES_TAXONOMY;
  if (!handle.eyeSockets) handle.eyeSockets = EYE_SOCKETS;
  return handle;
}

function _w7bWrapAssetEntry(entry) {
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
      patched[key] = (...args) => _w7bAttachContracts(orig(...args));
    }
  }
  return Object.freeze(patched);
}
// --- End Wave-7B Canonical Block ---


export const ASSET_ID = 'cfam_snow_leopard_elite';
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.02;

const RANKS = Object.freeze(['chief', 'lord']);
const FORMS = Object.freeze(['base', 'rime_crest']);
const REGIONAL_COATS = Object.freeze([null, 'glacier_silver']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'snow_leopard',
  rank: 'chief',
  specialty: null,
  form: 'base',
  regional: null,
});

// 8 distinct visual variants (2 ranks x 2 forms x 2 regional coats)
const ALL_COVERED_LOOKS = [];
const EXPLICIT_LOOKS = [];
for (const rank of RANKS) {
  for (const form of FORMS) {
    for (const regional of REGIONAL_COATS) {
      const tuple = Object.freeze({
        familyId: 'snow_leopard',
        rank,
        specialty: null,
        form,
        regional,
      });
      ALL_COVERED_LOOKS.push(tuple);
      if (!(rank === 'chief' && form === 'base' && regional === null)) {
        EXPLICIT_LOOKS.push(tuple);
      }
    }
  }
}

export const VARIANT_MATRIX = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  familyId: 'snow_leopard',
  speciesId: 'snow_leopard',
  assetId: ASSET_ID,
  voxelSizeMeters: VOXEL_SIZE,
  defaultLook: DEFAULT_LOOK,
  ranks: RANKS,
  forms: FORMS,
  regionalCoats: REGIONAL_COATS,
  totalCoveredLooks: ALL_COVERED_LOOKS.length,
  looks: Object.freeze(ALL_COVERED_LOOKS),
});

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'snow_leopard',
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze(EXPLICIT_LOOKS),
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'attack',
  'special',
  'backstep',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_pounce',
  'attack_charge',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: 0.9,
  nightGlow: 0.55,
  moodTint: 'glacial_amber',
});
const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.1, 0.02, 0.24]),
      max: Object.freeze([-0.04, 0.12, 0.3]),
    }),
    center: Object.freeze([-0.07, 0.06, 0.26]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.02,
    pupilShape: 'VerticalSlit',
    irisHex: 0x67e8f9,
    eyelidHex: 0x2c323a,
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.06, 0.02, 0.24]),
      max: Object.freeze([0.12, 0.12, 0.3]),
    }),
    center: Object.freeze([0.09, 0.06, 0.26]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.02,
    pupilShape: 'VerticalSlit',
    irisHex: 0x67e8f9,
    eyelidHex: 0x2c323a,
    nocturnal: true,
  }),
]);
export const INTELLIGENCE_TIER = 'Medium';
export const EMERGENT_PRIMITIVES = Object.freeze(['doze', 'sleep', 'prowl', 'groom', 'flee_panic']);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'canid',
  attackStyle: 'feline_pounce_rake',
  intelligenceTier: INTELLIGENCE_TIER,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  emergentActions: EMERGENT_PRIMITIVES,
  idle: 'prowl',
  strideHz: 1.54,
  sway: 0.056,
  lateral: 0.032,
  counter: 0.072,
  tailLag: 0.56,
  crestLag: 0.22,
  breathHz: 0.4,
  breath: 0,
  curiosity: 0.16,
  windup: 0.31,
  strike: 0.16,
  recovery: 0.37,
  availableActions: AVAILABLE_ACTIONS,
});

// Evaluated surface painters (always invoked with (x, y, z) to return concrete non-zero hex)
const paintFurSmoke = paint('fur', 0xbcc4cc);
const paintFurCream = paint('fur', 0xe2e7ec);
const paintFurSilver = paint('fur', 0xd6e2ec);
const paintFurSlate = paint('fur', 0x7e8a96);
const paintRosetteDark = paint('fur', 0x2c323a);
const paintRosetteCore = paint('fur', 0x626c78);
const paintGlacierTint = paint('fur', 0xa8c6db);
const paintBronzeOld = paint('metal', 0x8f6739);
const paintBronzeGold = paint('metal', 0xc99c55);
const paintFrostCrystal = paint('plaster', 0x8cd9fc);
const paintFrostWhite = paint('plaster', 0xdbf4ff);

const PAL = Object.freeze({
  eyeIce: 0x67e8f9,
  eyeAmber: 0xfbbf24,
  eyeBright: 0xf0f9ff,
  runeFrost: 0x38bdf8,
  runeGlow: 0xbae6fd,
  noseDark: 0x3b3538,
  clawIvory: 0xf1ece1,
  padDark: 0x24282e,
  throat: 0x4a2230,
  palate: 0x7a384c,
  gum: 0x2e2420,
  tongue: 0xb85c75,
});

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function normalizeLook(raw) {
  if (!raw || typeof raw !== 'object') return DEFAULT_LOOK;
  const rank = RANKS.includes(raw.rank) ? raw.rank : 'chief';
  const form = FORMS.includes(raw.form) ? raw.form : 'base';
  const regional = raw.regional === 'glacier_silver' ? 'glacier_silver' : null;
  return { familyId: 'snow_leopard', rank, specialty: null, form, regional };
}

export const JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', false, { rx: [-0.24, 0.26], ry: [-0.28, 0.28], rz: [-0.18, 0.18] }),
  torso: jointLimits('torso', false, { rx: [-0.26, 0.28], ry: [-0.32, 0.32], rz: [-0.2, 0.2] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.36, 0.42], ry: [-0.46, 0.46], rz: [-0.24, 0.24] }),
  head: jointLimits('head', false, { rx: [-0.34, 0.4], ry: [-0.5, 0.5], rz: [-0.24, 0.24] }),
  jaw: jointLimits('jaw', false, { rx: [-0.04, 0.52], ry: [-0.04, 0.04], rz: [-0.04, 0.04] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.44, 0.48], ry: [-0.54, 0.54], rz: [-0.32, 0.32] }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.48, 0.52], ry: [-0.58, 0.58], rz: [-0.34, 0.34] }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.52, 0.56], ry: [-0.62, 0.62], rz: [-0.36, 0.36] }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.82, 0.72], ry: [-0.2, 0.2], rz: [-0.18, 0.18] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 0.92], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_FL_paw: jointLimits('leg_FL_paw', false, { rx: [-0.44, 0.44], ry: [-0.16, 0.16], rz: [-0.14, 0.14] }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.82, 0.72], ry: [-0.2, 0.2], rz: [-0.18, 0.18] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 0.92], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_FR_paw: jointLimits('leg_FR_paw', false, { rx: [-0.44, 0.44], ry: [-0.16, 0.16], rz: [-0.14, 0.14] }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.84, 0.74], ry: [-0.2, 0.2], rz: [-0.18, 0.18] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [0, 0.96], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BL_paw: jointLimits('leg_BL_paw', false, { rx: [-0.44, 0.44], ry: [-0.16, 0.16], rz: [-0.14, 0.14] }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.84, 0.74], ry: [-0.2, 0.2], rz: [-0.18, 0.18] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [0, 0.96], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BR_paw: jointLimits('leg_BR_paw', false, { rx: [-0.44, 0.44], ry: [-0.16, 0.16], rz: [-0.14, 0.14] }),
});

// Four-paw quadruped motionFit contacts flush at y = 0
export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'canid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'leg_FL_paw']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'leg_FR_paw']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'leg_BL_paw']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'leg_BR_paw']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

// Lithe muscular snow leopard torso loft along z (-22..+22)
const BODY_PROFILE = axialProfile([
  [-22, 31.5, 6.2, 6.2],
  [-16, 32.5, 9.6, 8.8],
  [-6, 32.0, 9.4, 8.6],
  [6, 33.2, 10.6, 9.6],
  [16, 34.5, 11.4, 10.2],
  [22, 35.0, 8.2, 7.8],
]);

// Broad feline snow leopard cranium & short powerful muzzle along z (18..43) for oralSculpt
const HEAD_PROFILE = axialProfile([
  [18, 43.0, 5.2, 5.4],
  [24, 44.5, 7.8, 7.2],
  [30, 44.0, 7.6, 6.8],
  [36, 42.8, 5.8, 5.2],
  [40, 41.8, 4.4, 4.0],
  [43, 41.2, 3.2, 3.0],
]);

// Material-aware bone sculptor: ALWAYS evaluates paint() functions and binds canonical semantic materials
function createMaterialPart(rigHandle) {
  return (name, parent, pivot, lo, hi, draw, defaultMat = 'fur') => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    rigHandle.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const safeMat = (m) => (typeof m === 'string' && m.length > 0 ? m : defaultMat);
      const evalCol = (col, x, y, z) => (typeof col === 'function' ? col(x, y, z) : col);
      const point = (x, y, z, color, mat = defaultMat) => {
        const hex = evalCol(color, x, y, z);
        if (hex != null && hex !== 0) g.set(x - a, y - b, z - c, hex, safeMat(mat));
      };
      const clear = (x, y, z) => {
        g.clear(x - a, y - b, z - c);
      };
      const __legacySweep = (nodes, color, mat = defaultMat) => {
        const fn = typeof color === 'function'
          ? (lx, ly, lz) => evalCol(color, lx + a, ly + b, lz + c)
          : null;
        g.sculptTaperedSpine(
          nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
          {
            color: typeof color === 'number' && color !== 0 ? color : 0xbcc4cc,
            colorFn: fn,
            matKey: safeMat(mat),
            stepsPerSeg: 42,
          }
        );
      };
      const loft = (profile, start, end, shade, mat = defaultMat) => {
        const mk = safeMat(mat);
        for (let z = start; z <= end; z++) {
          const [cy, rx, ry] = profile(z);
          for (let x = -Math.floor(rx); x <= rx; x++) {
            const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
            for (let y = Math.ceil(cy - dy); y <= cy + dy; y++) {
              const res = shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
              if (res == null) continue;
              if (Array.isArray(res)) point(x, y, z, res[0], res[1]);
              else point(x, y, z, res, mk);
            }
          }
        }
      };
      draw({ point, clear, sweepLegacy: __legacySweep, loft });
    });
  };
}

function fillBox(point, x0, y0, z0, x1, y1, z1, colorOrFn, mat = 'fur') {
  const fn = typeof colorOrFn === 'function' ? colorOrFn : () => colorOrFn;
  const xa = Math.min(x0, x1), xb = Math.max(x0, x1);
  const ya = Math.min(y0, y1), yb = Math.max(y0, y1);
  const za = Math.min(z0, z1), zb = Math.max(z0, z1);
  for (let z = za; z <= zb; z++) {
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const res = fn(x, y, z);
        if (res == null) continue;
        if (Array.isArray(res)) point(x, y, z, res[0], res[1]);
        else point(x, y, z, res, mat);
      }
    }
  }
}

function fillSphere(point, cx, cy, cz, radius, colorOrFn, mat = 'fur') {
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

function drawFrostNeedle(point, x0, y0, z0, dx, dy, dz, len, rBase, mat = 'translucent_crystal') {
  for (let i = 0; i <= len; i++) {
    const t = i / Math.max(1, len);
    const rad = Math.max(0.75, (1 - t * 0.75) * rBase);
    fillSphere(
      point,
      x0 + dx * i,
      y0 + dy * i,
      z0 + dz * i,
      rad,
      (x, y, z) => {
        if (t > 0.78) return [PAL.runeGlow, mat];
        return [t > 0.4 ? paintFrostWhite(x, y, z) : paintFrostCrystal(x, y, z), mat];
      },
      mat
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
  makeRigidSocket('back.high', 'torso', 0, 0.24, 0.04),
  makeRigidSocket('neck', 'neck_0', 0, 0.16, 0.06),
  makeRigidSocket('head', 'head', 0, 0.2, 0.08),
]);

function buildSnowLeopardEliteRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const normalizedCtx = { ...ctx, lodLevel };
  const look = normalizeLook(ctx.look);
  const isGlacier = look.regional === 'glacier_silver';
  const isFormRime = look.form === 'rime_crest';
  const isLord = look.rank === 'lord';
  const isRimeCrest = isFormRime || isLord;

  // Authentic snow leopard rosette coat shader
  const shadeLeopardFur = (x, y, z, v = 0) => {
    if (v < -0.42) return paintFurCream(x, y, z);
    // Dark charcoal dorsal spine stripe
    if (v > 0.78 && Math.abs(x) <= 2) return paintRosetteDark(x, y, z);
    // Procedural rosette ring pattern on flanks & haunches
    const cellX = Math.floor((x + 40) / 6);
    const cellY = Math.floor((y + 40) / 5);
    const cellZ = Math.floor((z + 40) / 6);
    const cx = cellX * 6 - 40 + 3 + (hash3(cellX, cellY, cellZ) - 0.5) * 2.0;
    const cy = cellY * 5 - 40 + 2.5 + (hash3(cellX + 7, cellY, cellZ) - 0.5) * 1.6;
    const cz = cellZ * 6 - 40 + 3 + (hash3(cellX, cellY + 11, cellZ) - 0.5) * 2.0;
    const dist = Math.hypot((x - cx) * 0.9, y - cy, (z - cz) * 0.9);
    if (dist >= 1.35 && dist <= 2.35 && hash3(cellX + 3, cellY + 5, cellZ + 9) > 0.26) {
      return paintRosetteDark(x, y, z);
    }
    if (dist < 1.35 && hash3(cellX + 3, cellY + 5, cellZ + 9) > 0.26) {
      return paintRosetteCore(x, y, z);
    }
    if (isGlacier) {
      return hash3(x >> 1, y >> 1, z >> 1) > 0.45 ? paintGlacierTint(x, y, z) : paintFurSilver(x, y, z);
    }
    return hash3(x >> 1, y >> 1, z >> 1) > 0.55 ? paintFurSilver(x, y, z) : paintFurSmoke(x, y, z);
  };

  const shadeSilverMane = (x, y, z) => {
    const n = hash3(x >> 1, y >> 1, z >> 1);
    if (isGlacier) return n > 0.5 ? paintFurCream(x, y, z) : paintGlacierTint(x, y, z);
    return n > 0.45 ? paintFurCream(x, y, z) : paintFurSilver(x, y, z);
  };

  const shadeBronze = (x, y, z) => {
    return isLord || hash3(x, y, z) > 0.55 ? paintBronzeGold(x, y, z) : paintBronzeOld(x, y, z);
  };

  const oralMeta = Object.freeze({
    back: 33,
    tip: 42,
    lipY: 40,
    throat: PAL.throat,
    palate: PAL.palate,
    tongue: PAL.tongue,
    gum: PAL.gum,
    teeth: PAL.clawIvory,
    baleen: false,
  });

  const rigHandle = rig(id, VOXEL_SIZE, 'quadruped', normalizedCtx, {
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    limits: JOINT_LIMITS,
    motionFit: MOTION_FIT,
    oral: oralMeta,
    lodStep: 2,
  });

  sculptor(rigHandle);
  const partMat = createMaterialPart(rigHandle);
  const plugHead = loftSocketPlug(HEAD_PROFILE, 24, -1, 0.32, 2);

  // 1. PELVIS: Powerful alpine hindquarters with rosette fur & dorsal frost crest
  partMat('pelvis', 'root', [0, 32, -14], [-13, 21, -24], [13, 44, 0], ({ point, loft }) => {
    __w13aLoft(point, BODY_PROFILE, -22, -4, (x, y, z, v) => [shadeLeopardFur(x, y, z, v), 1]);
    const [cyF, rxF, ryF] = BODY_PROFILE(-4);
    for (let step = 1; step <= 3; step++) {
      const zc = -4 + step;
      const s = Math.sqrt(Math.max(0.08, 1 - (step / 3.4) ** 2));
      const rrx = Math.max(1, rxF * s);
      const rry = Math.max(1, ryF * s);
      for (let dx = -Math.ceil(rrx); dx <= Math.ceil(rrx); dx++) {
        for (let dy = -Math.ceil(rry); dy <= Math.ceil(rry); dy++) {
          if ((dx / rrx) ** 2 + (dy / rry) ** 2 <= 1.0) {
            point(dx, Math.round(cyF + dy), zc, shadeLeopardFur(dx, cyF + dy, zc, dy / rry), 1);
          }
        }
      }
    }
    // Frost-rime dorsal crest tufts along lower back
    if (isRimeCrest) {
      drawFrostNeedle(point, 0, 40, -14, 0, 0.85, -0.5, 4, 1.3);
      drawFrostNeedle(point, 0, 40, -8, 0, 0.85, -0.5, 4, 1.3);
    }
  });

  // 2. TORSO: Broad muscular chest, silver-frost shoulder mane, rime-crystal dorsal needles,
  //    and antique-bronze shoulder harness strap
  partMat('torso', 'pelvis', [0, 33, -4], [-16, 22, -6], [16, 53, 24], ({ point }) => {
    __w13aLoft(point, BODY_PROFILE, -4, 22, (x, y, z, v) => [shadeLeopardFur(x, y, z, v), 'fur']);

    for (let z = 10; z <= 22; z++) {
      const t = (z - 10) / 12;
      const rx = 11.4 + Math.sin(t * Math.PI) * 2.4;
      const ry = 10.2 + Math.sin(t * Math.PI) * 2.6;
      const cy = 35.5 + t * 1.5;
      for (let x = -Math.ceil(rx); x <= Math.ceil(rx); x++) {
        for (let y = Math.ceil(cy - 3); y <= Math.ceil(cy + ry); y++) {
          const d = Math.hypot(x / rx, (y - cy) / ry);
          if (d < 0.78 || d > 1.04) continue;
          point(x, y, z, shadeSilverMane(x, y, z), 'fur');
        }
      }
    }

    const crestCount = isRimeCrest ? 5 : 3;
    for (let i = 0; i < crestCount; i++) {
      const cz = 18 - i * 4;
      const cy = 44 - i * 0.6;
      drawFrostNeedle(point, 0, cy, cz, 0, 0.88, -0.46, isRimeCrest ? 6 : 4, 1.5, 'translucent_crystal');
      if (i <= 2) {
        drawFrostNeedle(point, -6, cy - 2, cz, -0.45, 0.8, -0.38, 4, 1.3, 'translucent_crystal');
        drawFrostNeedle(point, 6, cy - 2, cz, 0.45, 0.8, -0.38, 4, 1.3, 'translucent_crystal');
      }
    }
    if (isFormRime) {
      // Unconditional rime_crest wide sweeping frost-crystal shoulder fins (distinct on both chief and lord!)
      for (const s of [-1, 1]) {
        drawFrostNeedle(point, s * 9, 41, 14, s * 0.65, 0.75, -0.25, 6, 1.4, 'translucent_crystal');
        drawFrostNeedle(point, s * 8, 40, 4, s * 0.65, 0.75, -0.35, 5, 1.3, 'translucent_crystal');
      }
    }
    if (isLord) {
      // Sovereign Lord forged bronze shoulder armor plates with frost-rune inlays
      for (const s of [-1, 1]) {
        fillBox(point, s * 10, 36, 13, s * 13, 41, 20, (x, y, z) => [shadeBronze(x, y, z), 'brass']);
      }
    }

    for (const sx of [-1, 1]) {
      fillBox(point, sx * 10, 35, 6, sx * 11, 36, 12, (x, y, z) => {
        if ((z - 6) % 3 === 2) return null;
        return [PAL.runeFrost, 'emissive_rune'];
      });
    }
  });

  // 3. NECK_0: Lush silver-frost mane ruff & forged antique-bronze collar torc
  partMat('neck_0', 'torso', [0, 36, 20], [-11, 28, 16], [11, 48, 30], ({ point }) => {
    __w13aSweep(point, 
      [
        [0, 36, 20, 7.6],
        [0, 40, 24, 6.8],
        [0, 43, 27, 6.0],
      ],
      (x, y, z) => shadeSilverMane(x, y, z)
    );
    const neckAccent = isLord ? 'brass' : 'fur';
    fillBox(point, -9, 34, 21, 9, 44, 26, (x, y, z) => {
      const r = Math.hypot(x / 8.0, (y - 39.5) / 7.4);
      if (r < 0.84 || r > 1.08) return null;
      if (z !== 23 && z !== 24) return null;
      return [shadeBronze(x, y, z), neckAccent];
    });
    fillSphere(point, 0, 33, 25, 1.9, PAL.runeGlow, isLord ? 'emissive_rune' : 'fur');
  });

  // 4. HEAD: Broad regal snow leopard head, vaulted palate, sealed throat, semantic eyes, brow circlet & ears
  partMat('head', 'neck_0', [0, 43, 26], [-11, 36, 19], [11, 56, 45], ({ point, clear, loft }) => {
    plugHead.draw(loft, (x, y, z) => shadeLeopardFur(x, y, z, 0));

    __w13aLoft(point, HEAD_PROFILE, 20, 43, (x, y, z, v) => {
      if (z >= 34 && Math.abs(x) <= 2) {
        const vaultY = Math.abs(x) === 0 ? 42 : (Math.abs(x) === 1 ? 41 : 39);
        if (y < vaultY) return null;
        if (y === vaultY) return [Math.abs(x) === 2 ? PAL.gum : PAL.palate, 1];
      }
      // Snow-white cheek whiskers & muzzle pads
      if (z >= 36 && v < 0.1) return [paintFurCream(x, y, z), 1];
      return [shadeLeopardFur(x, y, z, v), 1];
    });

    // Sealed back throat wall closing the open-jaw aperture + rear jaw-hinge cheek enclosure
    fillBox(point, -4, 36, 30, 4, 42, 31, (x, y, z) => shadeLeopardFur(x, y, z, -0.2), 1);
    fillBox(point, -3, 37, 32, 3, 43, 33, PAL.throat, 1);

    // Broad dark feline nose
    fillBox(point, -2, 43, 42, 2, 44, 44, PAL.noseDark, 1);

    // Upper ivory fangs sculpted directly on upper jaw
    for (const sx of [-2, 2]) {
      fillBox(point, sx, 38, 40, sx, 39, 41, PAL.clawIvory, 1);
    }

    // Option B in-place recessed feline sockets: clear old eye, dark backing, 2-tall brow shutter & recessed cornea
    for (const sx of [-1, 1]) {
      const x0 = Math.min(sx * 3, sx * 5);
      const x1 = Math.max(sx * 3, sx * 5);
      for (let x = x0; x <= x1; x++) {
        for (let y = 44; y <= 48; y++) {
          for (let z = 37; z <= 40; z++) clear(x, y, z);
        }
      }
      // Solid dark orbital backing wall (z = 37)
      fillBox(point, x0, 44, 37, x1, 47, 37, (x, y, z) => [paintRosetteDark(x, y, z), 1]);
      // Recessed glowing feline cornea with vertical slit pupil (z = 38..39, y = 45..46)
      fillBox(point, x0, 45, 38, x1, 46, 39, (x, y, z) => {
        if (z === 39 && Math.abs(x) === 4) return [PAL.noseDark, 'eye_cornea'];
        const col = z === 39 && Math.abs(x) === 3 ? PAL.eyeBright : (isGlacier ? PAL.eyeIce : PAL.eyeAmber);
        return [col, 'eye_cornea'];
      });
      // Lower eyelid rim (y = 44) & 2-voxel overhanging upper brow shutter (y = 47..48, z = 38..40)
      fillBox(point, x0, 44, 38, x1, 44, 39, (x, y, z) => [paintRosetteDark(x, y, z), 'eyelid_skin']);
      fillBox(point, x0, 47, 38, x1, 48, 40, (x, y, z) => [paintRosetteDark(x, y, z), 'eyelid_skin']);
    }

    // Antique-bronze alpine brow circlet + glowing frost brow sigil
    fillBox(point, -6, 49, 32, 6, 51, 36, (x, y, z) => {
      const r = Math.hypot(x / 6.2, (z - 31) / 5.4);
      if (r < 0.78 || r > 1.06) return null;
      return [shadeBronze(x, y, z), isLord ? 'brass' : 'fur'];
    });
    fillSphere(point, 0, 50, 36, 1.5, PAL.runeFrost, isLord ? 'emissive_rune' : 'fur');
    if (isLord) {
      drawFrostNeedle(point, 0, 51, 35, 0, 0.92, -0.38, 5, 1.3, 'translucent_crystal');
      drawFrostNeedle(point, -4, 50, 34, -0.4, 0.85, -0.3, 4, 1.1, 'translucent_crystal');
      drawFrostNeedle(point, 4, 50, 34, 0.4, 0.85, -0.3, 4, 1.1, 'translucent_crystal');
    }
    if (isGlacier) {
      // Glacier Silver regional coat: crystalline cheek-whisker frost spikes
      for (const s of [-1, 1]) {
        drawFrostNeedle(point, s * 7, 43, 30, s * 0.7, 0.25, -0.6, 3, 1.0, 'translucent_crystal');
      }
    }

    // Rounded thick-furred alpine snow leopard ears sculpted on head (`L = -X, R = +X`)
    for (const sx of [-1, 1]) {
      const ex = sx * 6;
      fillBox(point, ex - 2, 49, 25, ex + 2, 54, 29, (x, y, z) => {
        const d = Math.hypot((x - ex) / 2.2, (y - 51.5) / 2.8, (z - 27) / 2.0);
        if (d > 1.02) return null;
        if (y >= 53) return paintRosetteDark(x, y, z);
        return z >= 28 ? paintFurCream(x, y, z) : shadeLeopardFur(x, y, z, 0.3);
      });
    }
  });

  // 5. JAW: Snarling snow leopard lower jaw with contoured tongue trough & lower fangs
  partMat('jaw', 'head', [0, 40.0, 32], [-5, 35, 32], [5, 42, 42], ({ point }) => {
    fillBox(point, -4, 36, 32, 4, 40, 42, (x, y, z) => {
      const t = (z - 32) / 10;
      const rx = 4.2 - t * 1.1;
      if (Math.abs(x) > rx) return null;
      if (z >= 34 && z <= 41 && Math.abs(x) <= 2) {
        const topY = Math.abs(x) === 2 ? 40 : (Math.abs(x) === 0 ? 38 : 37);
        if (y > topY) return null;
        if (y === topY) return Math.abs(x) === 2 ? PAL.gum : PAL.tongue;
      }
      if (y === 40 && Math.abs(x) <= 1) return null;
      return paintFurCream(x, y, z);
    });
    for (const sx of [-2, 2]) {
      fillBox(point, sx, 40, 40, sx, 41, 41, PAL.clawIvory, 1);
    }
  });

  // 7. ICONIC ULTRA-PLUSH LONG BANDED BALANCE TAIL (`tail_0`, `tail_1`, `tail_2`)
  partMat('tail_0', 'pelvis', [0, 33, -21], [-6, 20, -39], [6, 37, -19], ({ point, rod }) => {
    __w13aSweep(point, 
      [
        [0, 33, -21, 4.4],
        [0, 28, -29, 4.2],
        [0, 23, -37, 4.0],
      ],
      (x, y, z) => {
        const band = Math.abs(Math.floor(z / 4)) % 2 === 0;
        return band && y >= 23 ? paintRosetteDark(x, y, z) : shadeSilverMane(x, y, z);
      }
    );
  });

  partMat('tail_1', 'tail_0', [0, 23, -37], [-6, 12, -55], [6, 27, -35], ({ point, rod }) => {
    __w13aSweep(point, 
      [
        [0, 23, -37, 4.0],
        [0, 18, -45, 3.8],
        [0, 16, -53, 3.6],
      ],
      (x, y, z) => {
        const band = Math.abs(Math.floor(z / 4)) % 2 === 0;
        return band ? paintRosetteDark(x, y, z) : shadeSilverMane(x, y, z);
      }
    );
  });

  partMat('tail_2', 'tail_1', [0, 16, -53], [-6, 12, -71], [6, 28, -51], ({ point}) => {
    __w13aSweep(point, 
      [
        [0, 16, -53, 3.6],
        [0, 19, -61, 3.5],
        [0, 24, -68, 3.2],
      ],
      (x, y, z) => {
        if (z <= -65) return paintRosetteDark(x, y, z);
        const band = Math.abs(Math.floor(z / 4)) % 2 === 0;
        return band ? paintRosetteDark(x, y, z) : shadeSilverMane(x, y, z);
      }
    );
    // Subtle frost-crystal dust along plush tail tip
    fillSphere(point, 0, 25, -69, 1.4, paintFrostWhite, 1);
  });

  // 8. FOUR MUSCULAR LEGS & BROAD SNOWSHOE PAWS WITH UNSHEATHED CLAWS FLUSH AT y = 0..2
  const legSpecs = [
    { id: 'FL', parent: 'torso', sx: -1, hipX: -8, hipY: 28, hipZ: 14, kneeZ: 13, pawZ: 15 },
    { id: 'FR', parent: 'torso', sx: 1, hipX: 8, hipY: 28, hipZ: 14, kneeZ: 13, pawZ: 15 },
    { id: 'BL', parent: 'pelvis', sx: -1, hipX: -8, hipY: 28, hipZ: -15, kneeZ: -18, pawZ: -15 },
    { id: 'BR', parent: 'pelvis', sx: 1, hipX: 8, hipY: 28, hipZ: -15, kneeZ: -18, pawZ: -15 },
  ];

  for (const leg of legSpecs) {
    partMat(
      `leg_${leg.id}_upper`,
      leg.parent,
      [leg.hipX, leg.hipY, leg.hipZ],
      [leg.hipX - 6, 13, Math.min(leg.hipZ, leg.kneeZ) - 6],
      [leg.hipX + 6, 32, Math.max(leg.hipZ, leg.kneeZ) + 6],
      ({ point, rod }) => {
        __w13aSweep(point, 
          [
            [leg.hipX, leg.hipY, leg.hipZ, 4.8],
            [leg.hipX, 21, (leg.hipZ + leg.kneeZ) * 0.5, 4.1],
            [leg.hipX, 15, leg.kneeZ, 3.5],
          ],
          (x, y, z) => shadeLeopardFur(x, y, z, 0.1)
        );
      }
    );

    partMat(
      `leg_${leg.id}_lower`,
      `leg_${leg.id}_upper`,
      [leg.hipX, 15, leg.kneeZ],
      [leg.hipX - 5, 3, Math.min(leg.kneeZ, leg.pawZ) - 5],
      [leg.hipX + 5, 17, Math.max(leg.kneeZ, leg.pawZ) + 5],
      ({ point}) => {
        __w13aSweep(point, 
          [
            [leg.hipX, 15, leg.kneeZ, 3.4],
            [leg.hipX, 9, (leg.kneeZ + leg.pawZ) * 0.5, 3.1],
            [leg.hipX, 4, leg.pawZ, 3.2],
          ],
          (x, y, z) => (y <= 7 ? paintFurCream(x, y, z) : shadeLeopardFur(x, y, z, 0))
        );
        // Antique-bronze leg ring cuff on front forelegs (`metallic_forged`)
        if (leg.id === 'FL' || leg.id === 'FR') {
          fillBox(point, leg.hipX - 3, 7, leg.pawZ - 3, leg.hipX + 3, 9, leg.pawZ + 3, (x, y, z) => {
            const d = Math.hypot((x - leg.hipX) / 3.2, (z - leg.pawZ) / 3.2);
            if (d < 0.72 || d > 1.08) return null;
            return [shadeBronze(x, y, z), 1];
          });
        }
      }
    );

    // Broad snowshoe feline paw strictly flush at y = 0..2 with unsheathed ivory claws
    partMat(
      `leg_${leg.id}_paw`,
      `leg_${leg.id}_lower`,
      [leg.hipX, 4, leg.pawZ],
      [leg.hipX - 5, 0, leg.pawZ - 4],
      [leg.hipX + 5, 6, leg.pawZ + 7],
      ({ point }) => {
        // Thick furry snowshoe paw cushion at y = 0..3 (survives LOD1 step = 2)
        fillBox(point, leg.hipX - 4, 0, leg.pawZ - 3, leg.hipX + 4, 3, leg.pawZ + 4, (x, y, z) => {
          if (Math.abs(x - leg.hipX) === 4 && (z === leg.pawZ - 3 || z === leg.pawZ + 4)) return null;
          if (y === 0) return PAL.padDark;
          return paintFurCream(x, y, z);
        });
        // 3 gleaming unsheathed feline claws projecting forward at y = 0..1
        for (const cx of [-2, 0, 2]) {
          point(leg.hipX + cx, 0, leg.pawZ + 5, PAL.clawIvory, 1);
          point(leg.hipX + cx, 1, leg.pawZ + 5, PAL.clawIvory, 1);
          point(leg.hipX + cx, 0, leg.pawZ + 6, PAL.clawIvory, 1);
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

function _w7b_orig_buildVisual(ctx = {}) {
  return buildSnowLeopardEliteRig(ASSET_ID, ctx);
}

function _w7b_orig_build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    return buildSnowLeopardEliteRig(ASSET_ID, id);
  }
  return buildSnowLeopardEliteRig(id || ASSET_ID, ctx);
}

function _w7b_orig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.32, y: 0, z: -1.42 }),
  max: Object.freeze({ x: 0.32, y: 1.14, z: 0.92 }),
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
  name: '霜峰银鬃雪豹王',
  nameEn: 'Frostpeak Silvermane Snow Leopard King',
  lore: '称霸雪隘、冰原与高寒山脊的银鬃雪豹王，披覆浓密烟灰玫瑰斑冬毛与银霜颈鬃，肩背挂满霜晶冰棱，颈佩古铜护环与微光冰霜灵纹，长尾蓬松如旌，四爪利刃踏雪无声。',
  tags: ['creature', 'fauna', 'snow_leopard', 'elite', 'quadruped', 'snow_pass', 'icefield', 'highland'],
  icon: `icon_${ASSET_ID}`,
  rigCategory: 'quadruped',
  voxelSize: VOXEL_SIZE,
  combatStats: {
    level: 9,
    maxHp: 124,
    ac: 16,
    speed: 11.4,
    abilities: { STR: 18, DEX: 21, CON: 17, INT: 8, WIS: 16, CHA: 14 },
    actions: ['attack_pounce', 'attack_bite', 'roar'],
    xpReward: 590,
  },
  buildRigFn(materials, voxelSize = VOXEL_SIZE, variantSeed = 0) {
    const idx = Math.abs(Number(variantSeed) || 0) % ALL_COVERED_LOOKS.length;
    return buildSnowLeopardEliteRig(ASSET_ID, {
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

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '霜峰银鬃雪豹王',
  nameEn: 'Frostpeak Silvermane Snow Leopard King',
  lore: '称霸雪隘、冰原与高寒山脊的银鬃雪豹王，披覆浓密烟灰玫瑰斑冬毛与银霜颈鬃，肩背挂满霜晶冰棱，颈佩古铜护环与微光冰霜灵纹，长尾蓬松如旌，四爪利刃踏雪无声。',
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  rigCategory: 'quadruped',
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
  tags: Object.freeze(['creature', 'fauna', 'snow_leopard', 'elite', 'quadruped', 'snow_pass', 'icefield', 'highland']),
  eyeProfile: Object.freeze({
    pupilShape: 'VerticalSlit',
    nocturnalDilate: 0.88,
    nightGlow: 0.48,
    moodTint: 'glacial_green',
  }),
  intelligenceTier: 'Low',
  emergentPrimitives: Object.freeze(['doze', 'sleep', 'flee_panic']),
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'large',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'snow_leopard',
    eyeProfile: Object.freeze({
      pupilShape: 'VerticalSlit',
      nocturnalDilate: 0.88,
      nightGlow: 0.48,
      moodTint: 'glacial_green',
    }),
    intelligenceTier: 'Low',
    emergentPrimitives: Object.freeze(['doze', 'sleep', 'flee_panic']),
    sockets: CREATURE_SOCKETS,
    colliders: COLLIDERS,
    animateStates: Object.freeze(['idle', 'walk', 'run', 'prowl', 'attack_pounce', 'roar']),
  }),
  creatureFamily: CREATURE_FAMILY,
  variantMatrix: VARIANT_MATRIX,
  eyeSockets: EYE_SOCKETS,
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

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
