/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_crow.js
 * Wave CR4C-W01: Standalone Creature V3.2 module for `cfam_crow_base` (`crow` / 乌鸦).
 *
 * Sculpted Wild Crow (`乌鸦` / `Crow`):
 * - Glossy obsidian-black corvid plumage layered with blue-violet iridescent sheen,
 *   sleek neck hackles, heavy charcoal-black beak, wedge-fanned tail feathers,
 *   4-segment folded wings (`wing_{L,R}_{shoulder,inner,wrist,tip}`) with unlocked
 *   joint limits so `preen` lifts and spreads cleanly without chest clipping, and
 *   scaled dark avian legs with gripping talons grounded flush at y = 0.
 * - Native Option B eyes on `head`: 1-voxel recessed eye socket with dark solid
 *   socket backing, 1-voxel brow ridge overhang above, layered `eye_cornea` (ID 30:
 *   dark iris + black pupil + crisp corner specular) inside socket, `eyelid_skin`
 *   (ID 31) upper/rim shutter, and exported pure-data `eyeSockets` (L & R).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { axialProfile, loftSocketPlug } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "poultry_waterfowl_songbird",
  archetype: "avian_percher_and_raptor",
  intelligenceTier: "Medium",
  dignityTier: "MischievousSocial",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.011,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#5a4e44",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.05,
      eyeGlowHex: "#e8c468",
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
        -0.044,
        0.033,
        0.022
      ],
      "max": [
        -0.022,
        0.055,
        0.055
      ]
    },
    "center": [
      -0.033,
      0.044,
      0.0385
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.011,
    "pupilShape": "Round",
    "irisHex": "#e8c468",
    "eyelidHex": "#181a24",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e8c468",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.022,
        0.033,
        0.022
      ],
      "max": [
        0.044,
        0.055,
        0.055
      ]
    },
    "center": [
      0.033,
      0.044,
      0.0385
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.011,
    "pupilShape": "Round",
    "irisHex": "#e8c468",
    "eyelidHex": "#181a24",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e8c468",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  }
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


export const ASSET_ID = 'cfam_crow_base';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.011;

const RANKS = Object.freeze(['common', 'flock_elder']);
const FORMS = Object.freeze(['base', 'ruffled']);
const COATS = Object.freeze([null, 'frost_carrion']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'crow',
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
  'attack_bite',
  'attack_wing_gust',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: 0.25,
  nightGlow: 0.0,
  moodTint: true,
});
export const eyeProfile = EYE_PROFILE;

export const INTELLIGENCE_TIER = 'High';
export const EMERGENT_PRIMITIVES = Object.freeze(['preen', 'doze', 'sleep', 'flee_panic']);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  anatomicalPreset: 'avian',
  bendSign: -1,
  wingBind: 'folded',
  idle: 'perch',
  strideHz: 1.55,
  sway: 0.048,
  lateral: 0.022,
  counter: 0.068,
  wingLag: 0.36,
  tailLag: 0.42,
  crestLag: 0.24,
  breathHz: 0.52,
  breath: 0.012,
  curiosity: 0.52,
  jawOpen: 0.42,
  windup: 0.24,
  strike: 0.12,
  recovery: 0.28,
  intelligenceTier: INTELLIGENCE_TIER,
  attackStyle: 'beak_peck_spur',
  emergentActions: EMERGENT_PRIMITIVES,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
});

// Pure-data Option B eye socket descriptors (head-bone local meters relative to head pivot [0, 33, 10])
// Matches exact sculpted 1-voxel recessed `eye_cornea` cells at x = +/-3, y = 35..36, z = 13..14.
const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.033, 0.022, 0.033]),
      max: Object.freeze([-0.022, 0.044, 0.055]),
    }),
    center: Object.freeze([-0.0275, 0.033, 0.044]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.011,
    pupilShape: 'Round',
    irisHex: '#1c1a24',
    eyelidHex: '#181a24',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.033, 0.022, 0.033]),
      max: Object.freeze([0.044, 0.044, 0.055]),
    }),
    center: Object.freeze([0.0385, 0.033, 0.044]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.011,
    pupilShape: 'Round',
    irisHex: '#1c1a24',
    eyelidHex: '#181a24',
    nocturnal: false,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'avian',
  bendSign: -1,
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower']),
      at: Object.freeze([0, -10 * VOXEL_SIZE, 2 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
      bendSign: -1,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower']),
      at: Object.freeze([0, -10 * VOXEL_SIZE, 2 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
      bendSign: -1,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'beak',
      bone: 'head',
      at: Object.freeze([0, 1.5 * VOXEL_SIZE, 13 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'head_top',
      bone: 'head',
      at: Object.freeze([0, 7 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'tail_tip',
      bone: 'tail_1',
      at: Object.freeze([0, -4 * VOXEL_SIZE, -11 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'crow',
  tier: 'base',
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze([
    Object.freeze({ familyId: 'crow', rank: 'common', specialty: null, form: 'base', regional: null }),
    Object.freeze({ familyId: 'crow', rank: 'common', specialty: null, form: 'ruffled', regional: null }),
    Object.freeze({ familyId: 'crow', rank: 'flock_elder', specialty: null, form: 'base', regional: 'frost_carrion' }),
    Object.freeze({ familyId: 'crow', rank: 'flock_elder', specialty: null, form: 'ruffled', regional: 'frost_carrion' }),
  ]),
});

export const VARIANT_MATRIX = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  familyId: 'crow',
  speciesId: 'crow',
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
      look: Object.freeze({ familyId: 'crow', rank: 'common', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Sleek obsidian-black wild crow with iridescent blue-violet wing sheen, heavy charcoal beak, and folded four-segment corvid wings.',
    }),
    Object.freeze({
      key: 'common_ruffled_plain',
      look: Object.freeze({ familyId: 'crow', rank: 'common', specialty: null, form: 'ruffled', regional: null }),
      structuralSummary: 'Puffed throat hackles and alert raised crown feathers over a sturdy scavenging crow silhouette.',
    }),
    Object.freeze({
      key: 'flock_elder_base_frost_carrion',
      look: Object.freeze({ familyId: 'crow', rank: 'flock_elder', specialty: null, form: 'base', regional: 'frost_carrion' }),
      structuralSummary: 'Aged raven-sized flock elder with steel-indigo wingtips and pale frost-dusted collar hackles.',
    }),
    Object.freeze({
      key: 'flock_elder_ruffled_frost_carrion',
      look: Object.freeze({ familyId: 'crow', rank: 'flock_elder', specialty: null, form: 'ruffled', regional: 'frost_carrion' }),
      structuralSummary: 'Full frost-carrion ruffled elder crow with prominent violet-iridescent mantle and sharp charcoal talons.',
    }),
  ]),
});

function resolveLook(rawLook) {
  if (!rawLook || typeof rawLook !== 'object') return DEFAULT_LOOK;
  return {
    familyId: rawLook.familyId ?? 'crow',
    rank: rawLook.rank === 'flock_elder' ? 'flock_elder' : 'common',
    specialty: null,
    form: rawLook.form === 'ruffled' ? 'ruffled' : 'base',
    regional: rawLook.regional === 'frost_carrion' ? 'frost_carrion' : null,
  };
}

function makePalette(look) {
  const frost = look.regional === 'frost_carrion';
  return {
    plumageJet: paint('fur', 0x16171f),
    plumageObsidian: paint('fur', 0x20222e),
    plumageVioletSheen: paint('glaze', frost ? 0x3a4663 : 0x2b2844),
    plumageBlueSheen: paint('glaze', frost ? 0x455a74 : 0x203248),
    plumageUnder: paint('fur', frost ? 0x353b46 : 0x252732),
    hackleFrost: paint('fur', frost ? 0x5c6676 : 0x2a2d3a),
    beakDark: paint('glaze', 0x1e2026),
    beakRidge: paint('glaze', 0x525a6a),
    beakTip: paint('glaze', 0x0c0d12),
    legScale: paint('ashlar', 0x242329),
    talonBlack: paint('glaze', 0x111116),
    socketDark: 0x0b0b10,
    irisDark: 0xf59e0b,
    pupilBlack: 0x07070a,
    eyeGlint: 0xe8edf5,
    eyelidObsidian: 0x181a24,
    gum: 0x222026,
    tongue: 0x8f3a40,
    throat: 0x32141a,
  };
}

// Unlocked avian wing & corvid body limits so preen lifts/spreads cleanly without chest clipping.
function makeLimits() {
  return Object.freeze({
    pelvis: jointLimits('pelvis', true, { rx: [-0.34, 0.36], ry: [-0.42, 0.42], rz: [-0.26, 0.26] }),
    torso: jointLimits('torso', false, { rx: [-0.28, 0.32], ry: [-0.38, 0.38], rz: [-0.22, 0.22], bend: 0.36 }),
    neck_0: jointLimits('neck_0', false, { rx: [-0.44, 0.48], ry: [-0.58, 0.58], rz: [-0.28, 0.28], bend: 0.52 }),
    head: jointLimits('head', false, { rx: [-0.48, 0.52], ry: [-0.72, 0.72], rz: [-0.34, 0.34], bend: 0.62 }),
    jaw: jointLimits('jaw', false, { rx: [0, 0.56], ry: [0, 0], rz: [0, 0] }),
    tail_0: jointLimits('tail_0', false, { rx: [-0.42, 0.42], ry: [-0.38, 0.38], rz: [-0.24, 0.24] }),
    tail_1: jointLimits('tail_1', false, { rx: [-0.46, 0.46], ry: [-0.42, 0.42], rz: [-0.26, 0.26] }),
    wing_L_shoulder: jointLimits('wing_L_shoulder', false, { rx: [-0.62, 0.62], ry: [-0.56, 0.56], rz: [-0.95, 0.95] }),
    wing_R_shoulder: jointLimits('wing_R_shoulder', false, { rx: [-0.62, 0.62], ry: [-0.56, 0.56], rz: [-0.95, 0.95] }),
    wing_L_inner: jointLimits('wing_L_inner', false, { rx: [-0.52, 0.52], ry: [-0.50, 0.50], rz: [-0.85, 0.85] }),
    wing_R_inner: jointLimits('wing_R_inner', false, { rx: [-0.52, 0.52], ry: [-0.50, 0.50], rz: [-0.85, 0.85] }),
    wing_L_wrist: jointLimits('wing_L_wrist', false, { rx: [-0.42, 0.42], ry: [-0.48, 0.48], rz: [-0.75, 0.75] }),
    wing_R_wrist: jointLimits('wing_R_wrist', false, { rx: [-0.42, 0.42], ry: [-0.48, 0.48], rz: [-0.75, 0.75] }),
    wing_L_tip: jointLimits('wing_L_tip', false, { rx: [-0.34, 0.34], ry: [-0.42, 0.42], rz: [-0.65, 0.65] }),
    wing_R_tip: jointLimits('wing_R_tip', false, { rx: [-0.34, 0.34], ry: [-0.42, 0.42], rz: [-0.65, 0.65] }),
    leg_L_upper: jointLimits('leg_L_upper', false, { rx: [-0.78, 0.78], ry: [-0.24, 0.24], rz: [-0.20, 0.20] }),
    leg_L_lower: jointLimits('leg_L_lower', false, { rx: [-1.05, 0], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
    leg_R_upper: jointLimits('leg_R_upper', false, { rx: [-0.78, 0.78], ry: [-0.24, 0.24], rz: [-0.20, 0.20] }),
    leg_R_lower: jointLimits('leg_R_lower', false, { rx: [-1.05, 0], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  });
}

// Continuous axial corvid body profile from tail base (-11) to neck junction (+9)
const BODY_PROFILE = axialProfile([
  [-11, 16.5, 3.2, 2.4],
  [-7, 18.2, 5.2, 4.4],
  [-2, 20.5, 6.8, 5.8],
  [3, 23.0, 6.6, 5.8],
  [7, 25.6, 5.2, 4.8],
  [10, 27.6, 3.8, 3.6],
  [12, 29.2, 3.2, 3.0],
]);

// Corvid cranium & tapered beak profile (z = 8..24)
const HEAD_PROFILE = axialProfile([
  [8, 33.8, 4.2, 4.0],
  [11, 35.4, 4.8, 4.6],
  [14, 35.6, 4.4, 4.2],
  [16, 35.0, 2.2, 2.3],
  [19, 34.4, 1.3, 1.5],
  [22, 33.7, 0.8, 0.9],
  [24, 33.0, 0.4, 0.5],
]);

function evalColor(shader, x, y, z) {
  return typeof shader === 'function' ? shader(x, y, z) : shader;
}

function makePartBuilder(r) {
  return (name, parent, pivot, lo, hi, drawFn, defaultMat) => {
    const boneDefault = defaultMat ?? (name.endsWith('_lower') && name.startsWith('leg_') ? 'scale' : 'feather');
    const safeMat = (m) => (typeof m === 'string' && m.length > 0 ? m : boneDefault);
    const dims = lo.map((n, i) => hi[i] - n + 1);
    r.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const point = (x, y, z, color, matKey = boneDefault) => {
        const gx = Math.round(x) - a;
        const gy = Math.round(y) - b;
        const gz = Math.round(z) - c;
        if (gx >= 0 && gx < dims[0] && gy >= 0 && gy < dims[1] && gz >= 0 && gz < dims[2]) {
          g.set(gx, gy, gz, evalColor(color, x, y, z), safeMat(matKey));
        }
      };
      const rod = (nodes, color, matKey = boneDefault) => {
        const mk = safeMat(matKey);
        for (let i = 0; i < nodes.length - 1; i++) {
          const [x0, y0, z0, r0] = nodes[i];
          const [x1, y1, z1, r1] = nodes[i + 1];
          const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 2.2));
          for (let s = 0; s <= steps; s++) {
            const t = s / steps;
            const cx = x0 + (x1 - x0) * t;
            const cy = y0 + (y1 - y0) * t;
            const cz = z0 + (z1 - z0) * t;
            const rr = r0 + (r1 - r0) * t;
            const R = Math.ceil(rr);
            const r2 = rr * rr;
            for (let dx = -R; dx <= R; dx++) {
              for (let dy = -R; dy <= R; dy++) {
                for (let dz = -R; dz <= R; dz++) {
                  if (dx * dx + dy * dy + dz * dz > r2) continue;
                  const vx = Math.round(cx + dx);
                  const vy = Math.round(cy + dy);
                  const vz = Math.round(cz + dz);
                  const col = typeof color === 'function' ? color(vx, vy, vz, t) : color;
                  if (col != null) point(vx, vy, vz, col, mk);
                }
              }
            }
          }
        }
      };
      const loft = (profile, start, end, shade, matKey = boneDefault) => {
        const mk = safeMat(matKey);
        const z0 = Math.round(Math.min(start, end));
        const z1 = Math.round(Math.max(start, end));
        for (let z = z0; z <= z1; z++) {
          const [cy, rx, ry] = profile(z);
          if (rx <= 0 || ry <= 0) continue;
          const xMax = Math.ceil(rx);
          const y0 = Math.floor(cy - ry);
          const y1 = Math.ceil(cy + ry);
          for (let x = -xMax; x <= xMax; x++) {
            const nx = x / rx;
            for (let y = y0; y <= y1; y++) {
              const ny = (y - cy) / ry;
              const q = nx * nx + ny * ny;
              if (q > 1) continue;
              const col = typeof shade === 'function' ? shade(x, y, z, ny, nx, 1 - Math.sqrt(q)) : shade;
              if (col != null) point(x, y, z, col, mk);
            }
          }
        }
      };
      drawFn({ point, rod, loft });
    });
  };
}

function _w8aOrig_buildVisual(ctx = {}) {
  const id = ctx.id ?? ASSET_ID;
  const lodLevel = ctx.lodLevel ?? 0;
  const look = resolveLook(ctx.look ?? DEFAULT_LOOK);
  const pal = makePalette(look);
  const isRuffled = look.form === 'ruffled';
  const isElder = look.rank === 'flock_elder';
  const isFrost = look.regional === 'frost_carrion';

  const jawHinge = [0, 33, 11];
  const mouth = oralSculpt(HEAD_PROFILE, {
    hinge: jawHinge,
    lip: (z) => 33.6 - (z - 15) * 0.08,
    tip: 24,
    skin: (x, y, z, ny) => {
      if (z >= 16) return ny > 0.25 ? pal.beakRidge(x, y, z) : (z >= 22 ? pal.beakTip(x, y, z) : pal.beakDark(x, y, z));
      return ny > 0.2 ? pal.plumageVioletSheen(x, y, z) : pal.plumageJet(x, y, z);
    },
    gum: pal.gum,
    palate: pal.throat,
    tongue: pal.tongue,
  });

  const limits = makeLimits();
  const r = rig(
    id,
    VOXEL_SIZE,
    'avian',
    { ...ctx, lodLevel },
    {
      lodStep: 2,
      oral: mouth.meta,
      limits,
      motionFit: ctx.motionFit ?? MOTION_FIT,
      motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
      availableActions: AVAILABLE_ACTIONS,
    },
  );

  r.bone('root', null, [0, 0, 0]);
  const part = makePartBuilder(r);

  const shadeFeather = (x, y, z, ny) => {
    const sheen = ((x * 3 + y * 5 + z * 2) & 7) === 0;
    if (ny > 0.35) return sheen ? pal.plumageVioletSheen(x, y, z) : pal.plumageObsidian(x, y, z);
    if (ny < -0.45) return pal.plumageUnder(x, y, z);
    return sheen ? pal.plumageBlueSheen(x, y, z) : pal.plumageJet(x, y, z);
  };

  // 1. Pelvis (rear corvid rump & thigh socket anchor)
  const pelvisTorsoPlug = loftSocketPlug(BODY_PROFILE, -1, 1, 0.24, 2);
  part('pelvis', 'root', [0, 18, -3], [-8, 12, -13], [8, 27, pelvisTorsoPlug.to + 2], ({ loft }) => {
    loft(BODY_PROFILE, -11, -1, shadeFeather);
    pelvisTorsoPlug.draw(loft, pal.plumageJet(0, 18, -2));
  });

  // 2. Torso (plump iridescent black breast & back)
  const torsoBackPlug = loftSocketPlug(BODY_PROFILE, -1, -1, 0.24, 2);
  const torsoNeckPlug = loftSocketPlug(BODY_PROFILE, 8, 1, 0.28, 2);
  part('torso', 'pelvis', [0, 21, -1], [-9, 14, torsoBackPlug.from - 2], [9, 32, torsoNeckPlug.to + 2], ({ loft, rod }) => {
    torsoBackPlug.draw(loft, pal.plumageJet(0, 21, -2));
    loft(BODY_PROFILE, -1, 8, shadeFeather);
    torsoNeckPlug.draw(loft, pal.plumageObsidian(0, 26, 8));
    if (isRuffled) {
      // Puffed chest hackle ruff
      rod([[0, 22.0, 5.5, 4.4], [0, 25.5, 8.2, 3.6]], (x, y, z) => pal.hackleFrost(x, y, z));
    }
    if (isElder) {
      // Raven-elder broadened dorsal shoulder mantle plumes
      for (const s of [-1, 1]) {
        rod([[s * 3.8, 26.2, 4.5, 2.2], [s * 5.8, 28.0, 0.5, 1.5]], pal.plumageVioletSheen);
      }
    }
    if (isFrost) {
      // Frost-carrion pale rime-frosted collar tufts
      rod([[0, 27.6, 5.5, 2.0], [0, 29.0, 2.5, 1.4]], pal.hackleFrost);
    }
  });

  // 3. Neck (sleek glossy crow neck with subtle iridescent collar hackles)
  part('neck_0', 'torso', [0, 27, 7], [-6, 23, 3], [6, 36, 14], ({ rod }) => {
    rod(
      [
        [0, 26.5, 7.2, 4.0],
        [0, 30.2, 8.8, 3.6],
        [0, 33.4, 10.2, 3.2],
      ],
      (x, y, z) => (y >= 29 && ((x + z) & 1) === 0 ? pal.plumageVioletSheen(x, y, z) : pal.plumageObsidian(x, y, z)),
    );
    if (isRuffled) {
      for (const s of [-1, 1]) {
        rod([[s * 2.2, 28.0, 9.5, 1.8], [s * 3.0, 26.2, 10.8, 1.2]], pal.hackleFrost);
      }
    }
  });

  // 4. Head (corvid cranium, heavy charcoal upper beak, exact lodStep:2 mirror-symmetric amber eyes)
  part('head', 'neck_0', [0, 33, 10], [-8, 30, 6], [8, 42, 25], ({ point, loft, rod }) => {
    // Loft skull & upper beak, carving lateral orbital recess (|x| >= 4) so BOTH eyes stay visible in +Z and +X
    // and keeping maroon oral palate/throat colors strictly inside the enclosed beak cavity (zero exterior chin/hinge bleed)
    loft(HEAD_PROFILE, 8, 24, (x, y, z, ny, nx, depth) => {
      if (y >= 36 && y <= 37 && z >= 12 && z <= 15 && (x <= -4 || x >= 3)) return null;
      const c = mouth.upper(x, y, z, ny, nx, depth);
      if (c === pal.throat || c === pal.tongue || c === mouth.meta.throat) {
        if (z <= 16 || z >= 20 || y <= 33 || Math.abs(x) >= 2) {
          return z >= 16 ? pal.beakDark(x, y, z) : pal.plumageJet(x, y, z);
        }
      }
      return c;
    });

    // Subtle alert crown crest ridge (elevated sweeping raven-elder crest on flock_elder)
    rod(
      [
        [0, 39.2, 10.5, 1.4],
        [0, isElder ? 41.2 : 39.8, isElder ? 6.8 : 8.2, isRuffled ? 1.5 : 1.0],
      ],
      pal.plumageVioletSheen,
    );
    if (isElder) {
      for (const s of [-1, 1]) {
        rod([[s * 2.2, 39.0, 10.0, 1.1], [s * 3.4, 41.0, 7.2, 0.8]], pal.hackleFrost);
      }
    }

    // Exact lodStep:2-aligned mirror-symmetric amber eyes (head lo=[-8,30,6] even):
    // L bin x=[-4,-3] <-> R bin x=[2,3], y=[36,37], z=[12,15] (uniform iris, zero competing pupil/glint in same bin!)
    for (const s of [-1, 1]) {
      const eyeXs = s < 0 ? [-4, -3] : [2, 3];
      for (let dy = 36; dy <= 37; dy++) {
        for (let dz = 12; dz <= 15; dz++) {
          for (const ex of eyeXs) {
            point(ex, dy, dz, pal.irisDark, 'eye_cornea');
          }
        }
      }
      // Subtle dark brow cap above each eye (y = 38..39, aligned to even bin [38,39])
      for (let dz = 12; dz <= 15; dz++) {
        for (const ex of eyeXs) {
          point(ex, 38, dz, pal.eyelidObsidian, 'eyelid_skin');
        }
      }
      // Charcoal cere & nostril pit at beak base
      point(s * 1, 36, 17, pal.beakRidge);
    }

    // Seal interior pharynx wall across full 5x5 oral probe (x=-2..2, y=31..35 at z=12) strictly enclosed inside
    // obsidian head/chin plumage (y=30 underside, x=+/-3 flanks, z=11 rear, z=14..15 chin/cheek wrap) so zero
    // throat color bleeds externally while open beak gape (x=-1..1, y=34..35 at z=15) remains dark interior throat.
    for (let x = -2; x <= 2; x++) {
      for (let y = 31; y <= 35; y++) {
        const isInteriorThroat = Math.abs(x) <= 1 && y >= 34 && y <= 35;
        point(x, y, 15, isInteriorThroat ? mouth.meta.throat : pal.plumageJet(x, y, 15));
        point(x, y, 14, pal.plumageJet(x, y, 14));
        point(x, y, 13, pal.plumageJet(x, y, 13));
        point(x, y, 12, mouth.meta.throat);
        point(x, y, 11, pal.plumageJet(x, y, 11));
      }
      for (let z = 11; z <= 13; z++) {
        point(x, 30, z, pal.plumageJet(x, 30, z));
      }
    }
    for (const s of [-1, 1]) {
      for (let y = 31; y <= 35; y++) {
        for (let z = 11; z <= 13; z++) {
          point(s * 3, y, z, pal.plumageJet(s * 3, y, z));
        }
      }
    }
    // Vaulted upper palate arch & outer beak tomia rims (z = 17..22); cap beak tip (z >= 20) in solid charcoal beak
    for (let z = 17; z <= 22; z++) {
      point(0, 36, z, pal.beakRidge(0, 36, z));
      point(0, 35, z, z <= 19 ? pal.throat : pal.beakDark(0, 35, z));
      for (const s of [-1, 1]) {
        point(s * 1, 35, z, pal.beakDark(s, 35, z));
        point(s * 1, 34, z, pal.beakDark(s, 34, z));
        if (z <= 20) point(s * 1, 33, z, pal.beakDark(s, 33, z));
      }
    }
  });

  // 5. Jaw (articulated lower charcoal crow beak via oralSculpt; zero .condyle call)
  part('jaw', 'head', [0, 33, 11], [-3, 30, 12], [3, 35, 24], ({ point, loft }) => {
    loft(HEAD_PROFILE, 12, 23, (x, y, z, ny, nx, depth) => {
      if (x === 0 && z >= 18 && z <= 21 && y >= 32) return null;
      const c = mouth.lower(x, y, z, ny, nx, depth);
      if (c === pal.throat || c === pal.tongue || c === mouth.meta.throat) {
        if (z <= 15 || z >= 20 || Math.abs(x) >= 1) {
          return z >= 16 ? pal.beakDark(x, y, z) : pal.plumageJet(x, y, z);
        }
      }
      return c;
    });
    // Sculpted corvid lower mandible trough (y=31 central tongue strictly enclosed z=16..19; z=15 hinge & z>=20 tip sealed charcoal beak)
    for (let z = 15; z <= 22; z++) {
      point(0, 30, z, pal.beakDark(0, 30, z));
      point(0, 31, z, (z >= 16 && z <= 19) ? pal.tongue : pal.beakDark(0, 31, z));
      for (const s of [-1, 1]) {
        point(s * 1, 31, z, pal.beakDark(s, 31, z));
        point(s * 1, 32, z, pal.beakDark(s, 32, z));
        if (z <= 21) point(s * 1, 33, z, pal.gum);
      }
    }
  });

  // 6. Tail (2-segment wedge-fanned black crow tail feathers)
  part('tail_0', 'pelvis', [0, 17, -9], [-6, 12, -19], [6, 21, -7], ({ point, rod }) => {
    for (const s of [-1, 0, 1]) {
      rod(
        [
          [s * 1.4, 17.2, -8.5, 1.6],
          [s * 2.8, 15.6, -16.5, 1.4],
        ],
        (x, y, z) => (y > 16 ? pal.plumageBlueSheen(x, y, z) : pal.plumageJet(x, y, z)),
      );
    }
    point(0, 17, -11, pal.plumageObsidian);
  });

  part('tail_1', 'tail_0', [0, 15, -16], [-7, 9, -28], [7, 18, -14], ({ rod }) => {
    for (let k = -2; k <= 2; k++) {
      const fx = k * 1.6;
      const tipX = k * 2.4;
      const tipZ = -26.5 + Math.abs(k) * 1.0;
      rod(
        [
          [fx, 15.5, -15.5, 1.25],
          [tipX, 12.2, tipZ, 0.95],
        ],
        (x, y, z) => (Math.abs(k) === 1 ? pal.plumageVioletSheen(x, y, z) : pal.plumageJet(x, y, z)),
      );
    }
  });

  // 7. 4-Segment Folded Corvid Wings (`wing_{L,R}_{shoulder,inner,wrist,tip}`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const xr = (a, b) => (s < 0 ? [-b, -a] : [a, b]);

    const [sx0, sx1] = xr(4, 10);
    part(`wing_${side}_shoulder`, 'torso', [s * 5, 24, 3], [sx0, 19, -5], [sx1, 28, 7], ({ rod }) => {
      rod(
        [
          [s * 5.2, 24.2, 3.2, 2.2],
          [s * 7.2, 23.8, -2.5, 2.0],
        ],
        (x, y, z) => (y >= 24 ? pal.plumageVioletSheen(x, y, z) : pal.plumageObsidian(x, y, z)),
      );
    });

    const [ix0, ix1] = xr(5, 11);
    part(`wing_${side}_inner`, `wing_${side}_shoulder`, [s * 7, 23, -2], [ix0, 17, -12], [ix1, 27, 1], ({ rod }) => {
      rod(
        [
          [s * 7.2, 23.6, -2.0, 2.0],
          [s * 7.8, 21.8, -9.8, 1.8],
        ],
        (x, y, z) => (y >= 22 ? pal.plumageBlueSheen(x, y, z) : pal.plumageJet(x, y, z)),
      );
      rod(
        [
          [s * 7.4, 21.4, -2.5, 1.4],
          [s * 7.8, 19.6, -10.0, 1.3],
        ],
        pal.plumageJet,
      );
    });

    const [wx0, wx1] = xr(4, 11);
    part(`wing_${side}_wrist`, `wing_${side}_inner`, [s * 7, 21, -9], [wx0, 15, -19], [wx1, 25, -7], ({ rod }) => {
      rod(
        [
          [s * 7.6, 21.5, -9.2, 1.7],
          [s * 6.8, 18.8, -17.0, 1.4],
        ],
        (x, y, z) => (y >= 20 ? pal.plumageVioletSheen(x, y, z) : pal.plumageObsidian(x, y, z)),
      );
      rod(
        [
          [s * 7.4, 19.4, -9.8, 1.2],
          [s * 6.4, 17.2, -17.4, 1.0],
        ],
        pal.plumageJet,
      );
    });

    const [tx0, tx1] = xr(2, 10);
    part(`wing_${side}_tip`, `wing_${side}_wrist`, [s * 6, 18, -17], [tx0, 12, -26], [tx1, 22, -15], ({ rod }) => {
      for (let k = 0; k < 3; k++) {
        rod(
          [
            [s * (6.6 - k * 0.4), 18.6 - k * 0.8, -16.8, 1.15],
            [s * (4.6 - k * 0.6), 15.0 - k * 1.1, -24.5 + k * 1.2, 0.75],
          ],
          k === 0 ? pal.plumageBlueSheen : pal.plumageJet,
        );
      }
    });
  }

  // 8. Scaled Avian Legs & Gripping Black Talons (grounded flush at y = 0)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const hx = s * 3.5;
    const xLo = s < 0 ? -7 : 0;
    const xHi = s < 0 ? 0 : 7;

    part(`leg_${side}_upper`, 'pelvis', [s * 4, 16, -2], [xLo, 8, -7], [xHi, 19, 3], ({ rod }) => {
      // Feathered tibial drumstick angling back to intertarsal ankle
      rod(
        [
          [hx, 16.2, -1.5, 2.3],
          [hx, 12.6, -3.2, 1.7],
          [hx, 9.6, -4.0, 1.15],
        ],
        (x, y, z) => (y >= 12 ? pal.plumageUnder(x, y, z) : pal.legScale(x, y, z)),
      );
    });

    part(`leg_${side}_lower`, `leg_${side}_upper`, [s * 4, 10, -4], [xLo, 0, -9], [xHi, 12, 7], ({ rod }) => {
      // Slender scaled tarsometatarsus descending to y = 1
      rod(
        [
          [hx, 9.8, -3.8, 1.05],
          [hx, 5.2, -2.0, 0.95],
          [hx, 1.4, -0.5, 1.05],
        ],
        pal.legScale,
      );
      // Three forward gripping toes + rear hallux grounded flush at y = 0
      rod([[hx, 1.0, -0.4, 0.85], [hx, 0.6, 5.0, 0.65]], pal.talonBlack);
      rod([[hx, 1.0, -0.4, 0.80], [hx + s * 2.2, 0.6, 4.0, 0.60]], pal.talonBlack);
      rod([[hx, 1.0, -0.4, 0.80], [hx - s * 1.8, 0.6, 3.8, 0.60]], pal.talonBlack);
      rod([[hx, 1.0, -0.8, 0.80], [hx, 0.6, -4.4, 0.60]], pal.talonBlack);
    });
  }

  const handle = r.complete();
  handle.eyeProfile = EYE_PROFILE;
  handle.eyeSockets = EYE_SOCKETS;
  return handle;
}

export const DEFAULT_BOUNDS = Object.freeze({
  width: 0.209,
  height: 0.462,
  depth: 0.561,
  min: Object.freeze({ x: -0.1045, y: 0, z: -0.2805 }),
  max: Object.freeze({ x: 0.1045, y: 0.462, z: 0.2805 }),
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
  Object.freeze({ id: 'beak_socket', bone: 'head', offset: Object.freeze({ x: 0, y: 0.016, z: 0.143 }) }),
  Object.freeze({ id: 'crown_socket', bone: 'head', offset: Object.freeze({ x: 0, y: 0.077, z: 0.011 }) }),
]);

function _w8aOrig_createInstance(ctx = {}) {
  return new ArticulatedCreatureSculptBase({
    ...ASSET_ENTRY,
    ...ctx,
    rigCategory: 'avian_winged',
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
  name: '乌鸦',
  nameEn: 'Crow',
  lore: '通体乌黑、记性极好的群栖杂食鸟，常循腐肉气味盘旋在荒野上空。爱啄食田间播下的谷种，聚集处往往意味着附近有尸骸或残营。',
  category: 'creature',
  subCategory: 'avian_scavenger',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  voxelSizeMeters: VOXEL_SIZE,
  tags: Object.freeze([
    'creature',
    'fauna',
    'avian',
    'crow',
    'corvid',
    'scavenger',
    'grove',
    'hills',
    'trade_road',
    'ruin',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  geometrySpec: Object.freeze({
    geometryId: `geo_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 160,
    declaredPrimitives: 19,
    maxVertices: 60000,
    declaredVertices: 26000,
    maxDrawCalls: 4,
    declaredDrawCalls: 2,
    sharedMaterialKeys: Object.freeze(['eye_cornea', 'eyelid_skin']),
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
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: INTELLIGENCE_TIER,
  emergentPrimitives: EMERGENT_PRIMITIVES,
  creatureMeta: Object.freeze({
    rigCategory: 'avian_winged',
    sizeTier: 'small',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'crow',
    habitats: Object.freeze(['grove', 'hills', 'trade_road', 'ruin']),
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
    maxHp: 12,
    ac: 13,
    speed: 12.0,
    abilities: Object.freeze({ STR: 4, DEX: 15, CON: 8, INT: 6, WIS: 12, CHA: 8 }),
    actions: Object.freeze(['beak_peck', 'wing_gust', 'carrion_call']),
    xpReward: 25,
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
