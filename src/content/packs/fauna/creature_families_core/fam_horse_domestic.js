/**
 * @file src/content/packs/fauna/creature_families_core/fam_horse_domestic.js
 * Session 5 Priority 1 Creature Family Modeling - Domestic Saddle Horse (`horse`, 2 of 2 looks).
 *
 * Implements `cfam_horse_saddle_domestic` (`TameablePetArchetypeBase`, `v3_mastercraft`)
 * covering bareback trail/caravan saddle horse (`base`) and high-crested arched-neck charger
 * (`arched_neck`) forms with 1.56m bareback withers height, 23-node articulated quadruped rig,
 * sculpted herbivore oral cavity, and detachable travel saddle and bridle sockets.
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { TameablePetArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  coatFlowRelief,
  createAnatomicalSculptor,
  loftAnatomical,
  loftAnatomicalPlug,
  sculptOptionBLateralEyes,
  sculptQuadrupedHoof,
  sculptQuadrupedLimb,
  sweepTransportTube,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { MASTER, grid, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';
import { axialProfile, sculptor, loftSocketPlug } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "horse_cattle_swine",
  archetype: "ungulate_quadruped",
  intelligenceTier: "Low",
  dignityTier: "SkittishPrey",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#523e2e",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.15,
      eyeGlowHex: "#dea84c",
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
        -0.07,
        0,
        0.084
      ],
      "max": [
        -0.042,
        0.042,
        0.154
      ]
    },
    "center": [
      -0.049,
      0.021,
      0.119
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.014,
    "pupilShape": "HorizontalRect",
    "irisHex": "#dea84c",
    "eyelidHex": "#4c2818",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.056,
        0,
        0.084
      ],
      "max": [
        0.084,
        0.042,
        0.154
      ]
    },
    "center": [
      0.063,
      0.021,
      0.119
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.014,
    "pupilShape": "HorizontalRect",
    "irisHex": "#dea84c",
    "eyelidHex": "#4c2818",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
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


const ASSET_ID = 'cfam_horse_saddle_domestic';
const VOXEL_SIZE_M = 0.014;

export const eyeProfile = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: false,
  nightGlow: 0.14,
  moodTint: Object.freeze([0.30, 0.20, 0.12]),
});
const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.16, 0.02, 0.12]),
      max: Object.freeze([-0.08, 0.14, 0.24]),
    }),
    center: Object.freeze([-0.12, 0.06, 0.18]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.02,
    pupilShape: 'HorizontalRect',
    irisHex: 0x3b2214,
    eyelidHex: 0x4c2818,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.1, 0.02, 0.12]),
      max: Object.freeze([0.18, 0.14, 0.24]),
    }),
    center: Object.freeze([0.14, 0.06, 0.18]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.02,
    pupilShape: 'HorizontalRect',
    irisHex: 0x3b2214,
    eyelidHex: 0x4c2818,
    nocturnal: false,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;
export const intelligenceTier = 'Low';
export const emergentActions = Object.freeze(['doze', 'sleep', 'flee_panic']);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'ungulate',
  attackStyle: 'hoof_kick',
  intelligenceTier,
  eyeProfile,
  eyeSockets: EYE_SOCKETS,
  emergentActions,
  idle: 'graze',
  strideHz: 1.46,
  sway: 0.045,
  lateral: 0.011,
  counter: 0.054,
  tailLag: 0.96,
  crestLag: 0.34,
  breathHz: 0.46,
  breath: 0.009,
  curiosity: 0.15,
  windup: 0.44,
  strike: 0.19,
  recovery: 0.52,
});

const HORSE_FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const HORSE_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'ungulate',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']),
      at: Object.freeze([0, -12 * VOXEL_SIZE_M, 2 * VOXEL_SIZE_M]),
      ...HORSE_FIT_FRAME,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']),
      at: Object.freeze([0, -12 * VOXEL_SIZE_M, 2 * VOXEL_SIZE_M]),
      ...HORSE_FIT_FRAME,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']),
      at: Object.freeze([0, -12 * VOXEL_SIZE_M, 2 * VOXEL_SIZE_M]),
      ...HORSE_FIT_FRAME,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']),
      at: Object.freeze([0, -12 * VOXEL_SIZE_M, 2 * VOXEL_SIZE_M]),
      ...HORSE_FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -1 * VOXEL_SIZE_M, 24 * VOXEL_SIZE_M]),
      ...HORSE_FIT_FRAME,
    }),
  ]),
});

function sculptBoneWithMat(model, name, parent, pivot, lo, hi, drawFn) {
  const [a, b, c] = lo;
  const dims = [hi[0] - a + 1, hi[1] - b + 1, hi[2] - c + 1];
  const origin = [pivot[0] - a, pivot[1] - b, pivot[2] - c];
  model.bone(name, parent, pivot, dims, origin, (g) => {
    const setMat = (x, y, z, color, matKey) => {
      if (color == null) return;
      if (matKey != null) g.set(x - a, y - b, z - c, color, matKey);
      else g.set(x - a, y - b, z - c, color);
    };
    const point = (x, y, z, color, matKey) => setMat(x, y, z, color, matKey);
    const clear = (x, y, z) => g.clear(x - a, y - b, z - c);
    const rod = (pts, colorOrFn, matKey) => {
      const col = typeof colorOrFn === 'function' ? colorOrFn : () => colorOrFn;
      for (let i = 0; i < pts.length - 1; i++) {
        const [x0, y0, z0, r0] = pts[i];
        const [x1, y1, z1, r1] = pts[i + 1];
        const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 2));
        for (let s = 0; s <= steps; s++) {
          const t = s / steps;
          const cx = x0 + (x1 - x0) * t;
          const cy = y0 + (y1 - y0) * t;
          const cz = z0 + (z1 - z0) * t;
          const r = r0 + (r1 - r0) * t;
          const ri = Math.ceil(r);
          const xStart = Math.round(cx) - ri;
          const xEnd = Math.round(cx) + ri;
          const yStart = Math.round(cy) - ri;
          const yEnd = Math.round(cy) + ri;
          const zStart = Math.round(cz) - ri;
          const zEnd = Math.round(cz) + ri;
          for (let z = zStart; z <= zEnd; z++) {
            for (let y = yStart; y <= yEnd; y++) {
              for (let x = xStart; x <= xEnd; x++) {
                if ((x - cx) ** 2 + (y - cy) ** 2 + (z - cz) ** 2 <= r * r + 0.25) {
                  setMat(x, y, z, col(x, y, z), matKey);
                }
              }
            }
          }
        }
      }
    };
    const loft = (sections, zFrom, zTo, shadeFn, matKey) => {
      const z0 = Math.round(Math.min(zFrom, zTo));
      const z1 = Math.round(Math.max(zFrom, zTo));
      for (let z = z0; z <= z1; z++) {
        const [cy, rx, ry] = sections(z);
        if (rx <= 0 || ry <= 0) continue;
        const x0 = Math.floor(-rx);
        const x1 = Math.ceil(rx);
        const y0 = Math.floor(cy - ry);
        const y1 = Math.ceil(cy + ry);
        for (let y = y0; y <= y1; y++) {
          const v = (y - cy) / ry;
          for (let x = x0; x <= x1; x++) {
            const u = x / rx;
            const d2 = u * u + v * v;
            if (d2 <= 1) {
              const depth = 1 - Math.sqrt(d2);
              const col = typeof shadeFn === 'function' ? shadeFn(x, y, z, v, u, depth) : shadeFn;
              setMat(x, y, z, col, matKey);
            }
          }
        }
      }
    };
    drawFn({ point, rod, loft , clear });
  });
}

const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'backstep',
  'attack_charge',
  'attack_stomp',
  'graze',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'horse',
  ranks: Object.freeze(['adult']),
  forms: Object.freeze(['base', 'arched_neck']),
});

const DEFAULT_LOOK = Object.freeze({
  familyId: 'horse',
  rank: 'adult',
  specialty: null,
  form: 'base',
  regional: null,
});

const ARCHED_NECK_LOOK = Object.freeze({
  familyId: 'horse',
  rank: 'adult',
  specialty: null,
  form: 'arched_neck',
  regional: null,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    key: 'adult_base_trail_saddle',
    labelZh: '商路平颈乘骑马',
    look: DEFAULT_LOOK,
  }),
  Object.freeze({
    key: 'adult_arched_neck_charger',
    labelZh: '高冠曲颈乘骑骏马',
    look: ARCHED_NECK_LOOK,
  }),
]);

// Continuous bind-lattice axial profile for bareback adult riding horse (`base` trail carriage):
// cascading horsehair tail skirt (-52..-25, staying >= 0.48m above ground), rounded croup (-24..-1),
// bareback dorsal saddle hollow (z = 4..10) rising to exact 1.560m bareback withers (z = 18, top cell y = 77 -> 78 * 0.020m),
// deep brisket, straight-crested rising equine neck (24..40), and long noble equine skull (41..65).
const HORSE_BASE_SECTIONS = axialProfile([
  [-52, 31.0, 3.6, 5.0],
  [-47, 38.2, 4.8, 6.2],
  [-43, 45.6, 5.2, 6.6],
  [-38, 53.2, 5.4, 6.6],
  [-34, 59.6, 5.4, 6.2],
  [-29, 65.0, 5.2, 5.8],
  [-25, 67.2, 5.4, 5.6],
  [-21, 65.4, 10.6, 9.8],
  [-14, 63.6, 13.8, 13.0],
  [-6, 62.2, 13.4, 12.6],
  [0, 61.0, 14.0, 13.6],
  [7, 60.4, 14.5, 14.2],
  [13, 60.6, 14.0, 15.5],
  [18, 60.8, 13.0, 16.6],
  [24, 66.4, 10.4, 11.4],
  [32, 75.0, 8.8, 10.2],
  [38, 81.2, 8.2, 9.0],
  [41, 83.0, 8.2, 8.4],
  [45, 83.6, 8.8, 8.2],
  [50, 83.0, 8.0, 7.2],
  [56, 82.4, 6.8, 5.8],
  [61, 82.0, 5.8, 4.8],
  [65, 81.8, 5.0, 4.2],
]);

// High-crested arched-neck charger profile (`arched_neck`):
// fuller elevated tail dock and cascading plume (-52..-25), identical bareback 1.560m withers and
// dorsal saddle seat so detachable tack mounts seamlessly, and thick muscular arched cervical crest (28..41).
const HORSE_ARCHED_SECTIONS = axialProfile([
  [-52, 29.4, 4.4, 6.0],
  [-47, 37.6, 5.6, 7.2],
  [-43, 46.4, 5.8, 7.4],
  [-38, 54.8, 6.0, 7.4],
  [-34, 61.2, 5.8, 6.8],
  [-29, 66.6, 5.6, 6.2],
  [-25, 68.2, 5.6, 6.0],
  [-21, 65.6, 10.8, 10.0],
  [-14, 63.6, 13.8, 13.0],
  [-6, 62.2, 13.4, 12.6],
  [0, 61.0, 14.0, 13.6],
  [7, 60.4, 14.5, 14.2],
  [13, 60.6, 14.0, 15.5],
  [18, 60.8, 13.0, 16.6],
  [24, 66.6, 10.6, 11.6],
  [32, 77.8, 9.8, 11.8],
  [38, 83.6, 8.8, 9.8],
  [41, 83.8, 8.4, 8.6],
  [45, 83.6, 8.8, 8.2],
  [50, 83.0, 8.0, 7.2],
  [56, 82.4, 6.8, 5.8],
  [61, 82.0, 5.8, 4.8],
  [65, 81.8, 5.0, 4.2],
]);

const coatBay = paint('fur', 0x934e27);
const coatMahogany = paint('fur', 0x74391b);
const coatGoldenBay = paint('fur', 0xad6436);
const coatBellyTan = paint('fur', 0xbe7e4e);
const coatDapple = paint('fur', 0x622f16);
const hairEspresso = paint('fur', 0x221b18);
const hairRaven = paint('fur', 0x171312);
const furBlazeWhite = paint('fur', 0xf4eee2);
const furSockWhite = paint('fur', 0xebe3d3);
const muzzleVelvet = paint('fur', 0x342c2a);
const nostrilDark = paint('glaze', 0x171314);
const hoofKeratin = paint('ashlar', 0x252122);
const hoofShoeIron = paint('metal', 0x686e75);
const earInnerWarm = paint('fur', 0xb97a6c);
const eyeLiquidBrown = 0x2a1810;
const eyePupilDark = 0x120e0e;
const eyeCatchlight = 0xf8f4ec;

function resolveLook(rawLook) {
  if (!rawLook || typeof rawLook !== 'object') return DEFAULT_LOOK;
  return {
    familyId: 'horse',
    rank: 'adult',
    specialty: null,
    form: rawLook.form === 'arched_neck' ? 'arched_neck' : 'base',
    regional: null,
  };
}

function makeEquineCoatShader(look) {
  const isArched = look.form === 'arched_neck';
  return (x, y, z, v, u) => {
    const absX = Math.abs(x);
    // Flowing dark horsehair tail dock and cascading skirt
    if (z <= -25) {
      if (isArched && (x + y + z) % 5 === 0) return coatDapple(x, y, z);
      return v > 0.15 || (x + z) % 3 === 0 ? hairRaven(x, y, z) : hairEspresso(x, y, z);
    }
    // Broad white forehead star tapering into a clean nasal blaze
    if (z >= 46 && z <= 61 && v > 0.16 && absX <= (z <= 51 ? 2.4 : 1.7)) {
      return furBlazeWhite(x, y, z);
    }
    // Soft velvety dark equine muzzle and upper/lower lips
    if (z >= 61) {
      return muzzleVelvet(x, y, z);
    }
    // Warm tan countershading along brisket, underline, and throat
    if (v < -0.52 && z >= -20 && z <= 36) {
      return coatBellyTan(x, y, z);
    }
    // Dark mahogany dorsal topline over croup, bareback saddle hollow, and 1.56m withers
    if (v > 0.60 && z >= -23 && z <= 38) {
      return absX <= 2.2 ? coatDapple(x, y, z) : coatMahogany(x, y, z);
    }
    // Subtle dappled bay barrel on arched-neck charger vs warm golden-bay flank highlights
    if (isArched && z >= -16 && z <= 18 && Math.abs(u) > 0.58 && ((y + z) % 7 === 0)) {
      return coatMahogany(x, y, z);
    }
    if (Math.abs(u) > 0.65 && z >= -15 && z <= 22 && v > -0.25) {
      return coatGoldenBay(x, y, z);
    }
    return coatBay(x, y, z);
  };
}

// Legacy `sculptEquineLimb` helper replaced by `sculptQuadrupedLimb` / `sweepTransportTube` in `buildDomesticHorseVisual`.

export function buildDomesticHorseVisual(ctx = {}) {
  const look = resolveLook(ctx.look);
  const vs = VOXEL_SIZE_M;
  const baseCoat = look.coatHex ?? 0x7b4c2d;
  const darkCoat = look.darkHex ?? 0x4c2d1a;
  const lightCoat = look.lightHex ?? 0x9b6842;
  const maneHex = look.maneHex ?? 0x1e1816;
  const maneShade = look.maneShadeHex ?? 0x352a24;
  const pointHex = look.pointHex ?? 0x261c17;
  const hoofHex = 0x1e1c1a;
  const hoofWall = 0x2e2a27;
  const shoeHex = 0x62676e;
  const eyelidHex = darkCoat;

  const domesticTorsoProfile = anatomicalProfile([
    { z: -42, cy: 84, rx: 6.5, ryTop: 9.0, ryBot: 10.0, ...ANATOMY_STATIONS.muscular_croup },
    { z: -32, cy: 86, rx: 14.2, ryTop: 19.5, ryBot: 19.5, ...ANATOMY_STATIONS.muscular_croup, croupGroove: 0.20 },
    { z: -18, cy: 86, rx: 15.8, ryTop: 22.0, ryBot: 21.5, ...ANATOMY_STATIONS.muscular_croup, flankFlat: 0.40 },
    { z: -4, cy: 84, rx: 14.8, ryTop: 21.0, ryBot: 23.0, ...ANATOMY_STATIONS.tucked_flank, flankFlat: 0.48 },
    { z: 10, cy: 82, rx: 16.0, ryTop: 23.5, ryBot: 25.0, ...ANATOMY_STATIONS.deep_ribcage, flankFlat: 0.50 },
    { z: 22, cy: 82, rx: 15.5, ryTop: 27.5, ryBot: 25.0, ...ANATOMY_STATIONS.withers_crest, dorsalKeel: 0.26 },
    { z: 32, cy: 81, rx: 13.6, ryTop: 20.5, ryBot: 23.0, ...ANATOMY_STATIONS.chest_keel, ventralKeel: 0.24 },
    { z: 40, cy: 79, rx: 8.2, ryTop: 11.5, ryBot: 13.5, ...ANATOMY_STATIONS.chest_keel },
  ]);

  const domesticOral = oralSculpt(domesticTorsoProfile, {
    hinge: [0, 108, 52],
    lip: () => 104,
    tip: 70,
    baleen: false,
    skin: () => baseCoat,
    gum: 0x3a2c24,
    palate: 0x994a55,
    tongue: 0xd97380,
  });

  const domesticShade = (x, y, z, vNorm) => {
    const flow = coatFlowRelief(x, y, z, 0.50, 0.14, 11);
    if (vNorm < -0.58) return { color: flow > 0.1 ? lightCoat : darkCoat, mat: 'fur' };
    if (flow > 0.28) return { color: lightCoat, mat: 'fur' };
    if (flow < -0.25) return { color: darkCoat, mat: 'fur' };
    return { color: baseCoat, mat: 'fur' };
  };

  const r = rig(ASSET_ID, vs, 'quadruped', ctx, {
    lodStep: 2,
    oral: domesticOral.meta,
    motionFit: ctx.motionFit ?? HORSE_MOTION_FIT,
    motionProfile: { ...MOTION_PROFILE, attackStyle: 'hoof_kick' },
    availableActions: AVAILABLE_ACTIONS,
  });

  const bone = createAnatomicalSculptor(r);
  const HEAD_PIVOT = [0, 116, 46];
  const EYE_X_ABS = 5.4;
  const EYE_Y = 117;
  const EYE_Z = 54;

  // Domestic riding horse torso (clear withers, saddle hollow & sculpted saddle/saddlecloth)
  const isArched = look.form === 'arched_neck';
  bone('torso', 'root', [0, 86, 0], [-22, 48, -50], [22, 122, 48], ({ loft, point }) => {
    loft(domesticTorsoProfile, -42, 40, domesticShade, {
      capStart: true,
      capEnd: true,
      relief: (x, y, z) => coatFlowRelief(x, y, z, 0.35, 0.22, 17),
      maxReliefPad: 1,
    });
    // Subtle chest sternum keel fullness
    for (let z = 24; z <= 35; z++) {
      const yBase = 70 + Math.round((z - 24) * 0.45);
      for (let x = -4; x <= 4; x++) {
        point(x, yBase, z, lightCoat, 'fur');
        point(x, yBase - 1, z, darkCoat, 'fur');
      }
    }
    if (!ctx.bareback) {
      const clothColor = isArched ? 0x26445f : 0x8b2c24;
      const clothDark = isArched ? 0x1b3044 : 0x641e18;
      const goldTrim = 0xd9b158;
      const leatherMain = 0x62341b;
      const leatherDark = 0x3f2010;
      const brass = 0xcf9f3e;
      const iron = 0x6d747d;
      const surfaceAt = (x, z) => {
        const s = domesticTorsoProfile(z);
        const rx = Math.max(1, s.rx);
        const u = x / rx;
        if (Math.abs(u) >= 0.99) return Math.round(s.cy);
        const arch = Math.sqrt(Math.max(0, 1 - u * u * 0.86));
        return Math.round(s.cy + s.ryTop * arch);
      };
      // Quilted crimson/slate wool saddlecloth with gold border welded solidly onto the dorsal contour
      for (let z = -11; z <= 16; z++) {
        const isEdgeZ = z <= -10 || z >= 15;
        const s = domesticTorsoProfile(z);
        for (let x = -16; x <= 16; x++) {
          const absX = Math.abs(x);
          const u = absX / Math.max(1, s.rx + 1.0);
          if (u < 0.85) {
            const topY = surfaceAt(x, z);
            const c = isEdgeZ ? goldTrim : (((x + z) & 3) === 0 ? clothDark : clothColor);
            const mat = isEdgeZ ? 'silk' : 'cloth';
            point(x, topY, z, c, mat);
            point(x, topY + 1, z, c, mat);
            point(x, topY + 2, z, c, mat);
          } else {
            const sgn = Math.sign(x);
            const skirtBot = Math.round(s.cy + 1);
            const skirtTop = Math.round(s.cy + 13);
            for (let fy = skirtBot; fy <= skirtTop; fy++) {
              const trim = isEdgeZ || fy === skirtBot;
              const col = trim ? goldTrim : (((fy + z) % 4 === 0) ? clothDark : clothColor);
              const mat = trim ? 'silk' : 'cloth';
              if (absX === 16) {
                point(x, fy, z, col, mat);
              } else {
                // Solid backing voxel welding outer skirt seamlessly into the barrel ribcage
                point(x, fy, z, sgn * 15 === x ? col : clothDark, 'cloth');
              }
            }
          }
        }
      }
      // Leather girth strap cinched solidly underneath barrel & welded to saddlecloth flanks
      for (let z = 7; z <= 9; z++) {
        const s = domesticTorsoProfile(z);
        for (let x = -16; x <= 16; x++) {
          const absX = Math.abs(x);
          const u = Math.min(0.99, absX / Math.max(1, s.rx));
          const yBot = Math.round(s.cy - s.ryBot * Math.sqrt(1 - u * u));
          if (absX <= 14) {
            point(x, yBot, z, leatherDark, 'leather');
            point(x, yBot - 1, z, leatherDark, 'leather');
          } else {
            const yTop = Math.round(s.cy + 2);
            for (let y = Math.min(yBot, Math.round(s.cy - 6)); y <= yTop; y++) {
              point(x, y, z, leatherDark, 'leather');
            }
          }
        }
      }
      // Contoured leather saddle seat + side flaps welded to saddlecloth
      for (let z = -7; z <= 13; z++) {
        const uZ = (z - 3) / 10;
        const seatDip = Math.round(2.4 * (1 - uZ * uZ));
        for (let x = -11; x <= 11; x++) {
          const base = surfaceAt(x, z) + 2;
          const y = base + 1 - (Math.abs(x) <= 7 ? Math.round(seatDip * 0.45) : 0);
          const c = Math.abs(x) >= 9 ? leatherDark : leatherMain;
          for (let fy = base; fy <= y + 1; fy++) {
            point(x, fy, z, c, 'leather');
          }
        }
      }
      // Raised arched rear cantle (z = -8..-4) with brass tie-rings welded through z = -7
      for (let x = -8; x <= 8; x++) {
        const arch = Math.round(4.6 * Math.max(0, 1 - (x / 8.5) ** 2));
        const y0 = surfaceAt(x, -6) + 2;
        for (let y = y0; y <= y0 + arch + 1; y++) {
          for (let z = -7; z <= -5; z++) {
            point(x, y, z, y === y0 + arch + 1 ? leatherMain : leatherDark, 'leather');
          }
        }
      }
      for (const sgn of [-1, 1]) {
        const ry = surfaceAt(sgn * 6, -7) + 4;
        point(sgn * 6, ry, -7, brass, 'metal');
        point(sgn * 6, ry + 1, -7, brass, 'metal');
        point(sgn * 6, ry, -8, brass, 'metal');
        point(sgn * 6, ry + 1, -8, brass, 'metal');
      }
      // Raised arched front pommel clearing withers (z = 11..14) + brass horn cap
      for (let x = -7; x <= 7; x++) {
        const gullet = Math.round(4.4 * Math.max(0, 1 - (x / 7.5) ** 2));
        const y0 = surfaceAt(x, 12) + 2;
        for (let y = y0; y <= y0 + gullet + 1; y++) {
          for (let z = 11; z <= 13; z++) {
            point(x, y, z, y === y0 + gullet + 1 ? leatherMain : leatherDark, 'leather');
          }
        }
      }
      const hornY = surfaceAt(0, 12) + 7;
      for (let dx = -1; dx <= 1; dx++) {
        point(dx, hornY, 12, brass, 'metal');
        point(dx, hornY + 1, 12, brass, 'metal');
      }
      // Stirrup leathers & forged iron stirrup irons welded directly to saddlecloth flank (x = ±16..±17)
      for (const sgn of [-1, 1]) {
        const sx = sgn * 17;
        for (let y = 76; y <= 94; y++) {
          point(sx, y, 4, leatherDark, 'leather');
          point(sx, y, 5, leatherDark, 'leather');
          if (y >= 90) {
            point(sgn * 16, y, 4, leatherDark, 'leather');
            point(sgn * 16, y, 5, leatherDark, 'leather');
          }
        }
        for (let dz = 2; dz <= 7; dz++) {
          point(sx, 71, dz, iron, 'metal');
          point(sx, 75, dz, iron, 'metal');
        }
        for (let y = 71; y <= 75; y++) {
          point(sx, y, 2, iron, 'metal');
          point(sx, y, 7, iron, 'metal');
        }
      }
    }
  });

  // Parallel-transport arched riding neck (smooth crest, zero z-slice thinning)
  const neckLift = isArched ? 4 : 0;
  bone('neck_0', 'torso', [0, 88, 28], [-13, 74, 18], [13, 130, 54], ({ sweep, point }) => {
    sweep([
      { x: 0, y: 89, z: 26, rx: isArched ? 10.6 : 10.2, ryTop: isArched ? 15.2 : 14.5, ryBot: 13.5, ...ANATOMY_STATIONS.chest_keel },
      { x: 0, y: 98 + neckLift * 0.5, z: 33, rx: isArched ? 9.0 : 8.6, ryTop: isArched ? 12.8 : 12.0, ryBot: 10.8, ...ANATOMY_STATIONS.head_cranium },
      { x: 0, y: 108 + neckLift, z: 40, rx: isArched ? 7.8 : 7.4, ryTop: isArched ? 10.6 : 9.8, ryBot: 8.8, ...ANATOMY_STATIONS.head_cranium },
      { x: 0, y: 116, z: 46, rx: 6.4, ryTop: 7.6, ryBot: 7.2, ...ANATOMY_STATIONS.head_cranium },
    ], domesticShade, {
      capStart: true,
      capEnd: true,
      startCollar: { bendRad: 0.36, color: { color: darkCoat, mat: 'fur' } },
      relief: (x, y, z) => coatFlowRelief(x, y, z, 0.30, 0.18, 29),
      maxReliefPad: 1,
    });
    // Combed flowing domestic mane draped neatly on right neck crest
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      const z = Math.round(25 + t * 21);
      const yTop = Math.round(105 + t * 18);
      for (let d = 0; d <= 5; d++) {
        const shade = (i + d) % 3 === 0 ? maneShade : maneHex;
        point(1 + Math.floor(d * 0.45), yTop - d, z, shade, 'fur');
        if (d < 3) point(0, yTop - d, z, maneHex, 'fur');
      }
    }
  });

  // Seamless equine head with forehead snip and Option B lateral eyes
  let builtSockets = EYE_SOCKETS;
  bone('head', 'neck_0', HEAD_PIVOT, [-10, 96, 42], [10, 128, 76], ({ sweep, point, clear }) => {
    sweep([
      { x: 0, y: 116, z: 45, rx: 6.2, ryTop: 6.8, ryBot: 7.2, ...ANATOMY_STATIONS.head_cranium },
      { x: 0, y: 114, z: 53, rx: 6.2, ryTop: 6.8, ryBot: 7.2, ...ANATOMY_STATIONS.head_cranium },
      { x: 0, y: 109, z: 60, rx: 4.5, ryTop: 5.0, ryBot: 4.8, ...ANATOMY_STATIONS.head_muzzle },
      { x: 0, y: 104, z: 67, rx: 3.8, ryTop: 3.9, ryBot: 3.7, ...ANATOMY_STATIONS.head_muzzle },
      { x: 0, y: 102, z: 71, rx: 3.2, ryTop: 3.3, ryBot: 3.1, ...ANATOMY_STATIONS.head_muzzle },
    ], (x, y, z, vNorm) => {
      if (z >= 67) return { color: pointHex, mat: 'hide' };
      if (vNorm > 0.42 && z >= 52 && z <= 58 && Math.abs(x) <= 1.6) {
        return { color: 0xf1ece2, mat: 'fur' };
      }
      return domesticShade(x, y, z, vNorm);
    }, {
      capStart: true,
      capEnd: 'dome',
      startCollar: { bendRad: 0.40, color: { color: darkCoat, mat: 'fur' } },
    });
    for (const s of [-1, 1]) {
      point(s * 2, 104, 71, 0x181312, 'hide');
      point(s * 2, 103, 71, 0x181312, 'hide');
    }
    // Forelock tuft
    for (let z = 45; z <= 51; z++) {
      point(0, 122 - Math.floor((z - 45) * 0.35), z, maneHex, 'fur');
      point(1, 121 - Math.floor((z - 45) * 0.35), z, maneShade, 'fur');
    }
    builtSockets = sculptOptionBLateralEyes({
      point,
      clear,
      headPivot: HEAD_PIVOT,
      voxelSize: vs,
      eyeXAbs: EYE_X_ABS,
      eyeY: EYE_Y,
      eyeZ: EYE_Z,
      bone: 'head',
      halfLenZ: 2,
      halfH: 1,
      pupilShape: 'HorizontalRect',
      irisHex: 0x6f4320,
      irisBrightHex: 0xb6793b,
      pupilHex: 0x101114,
      scleraHex: 0xdfd8ca,
      catchlightHex: 0xf6f9ff,
      eyelidHex,
      browHex: darkCoat,
      nocturnal: false,
    });
  });

  // Closed seamless jaw flush against cranium
  bone('jaw', 'head', [0, 108, 53], [-6, 97, 49], [6, 111, 72], ({ sweep }) => {
    sweep([
      { x: 0, y: 107.0, z: 51, rx: 4.3, ryTop: 2.2, ryBot: 2.9 },
      { x: 0, y: 104.2, z: 59, rx: 3.4, ryTop: 1.8, ryBot: 2.3 },
      { x: 0, y: 101.4, z: 66, rx: 2.8, ryTop: 1.5, ryBot: 1.9 },
      { x: 0, y: 100.4, z: 70, rx: 2.3, ryTop: 1.3, ryBot: 1.5 },
    ], (x, y, z) => ({
      color: z >= 66 ? pointHex : darkCoat,
      mat: z >= 66 ? 'hide' : 'fur',
    }), { capStart: true, capEnd: 'dome' });
  });

  // Alert equine ears
  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    bone(`ear_${tag}`, 'head', [s * 3.6, 121, 47], [s < 0 ? -9 : 1, 119, 43], [s < 0 ? -1 : 9, 134, 51], ({ sweep }) => {
      sweep([
        { x: s * 3.6, y: 120, z: 47, rx: 2.1, ryTop: 2.0, ryBot: 2.0 },
        { x: s * 4.4, y: 126, z: 47.4, rx: 1.6, ryTop: 1.5, ryBot: 1.5 },
        { x: s * 4.8, y: 131, z: 47.8, rx: 0.9, ryTop: 0.9, ryBot: 0.9 },
      ], (x, y, z) => ({
        color: z > 47.5 && y < 129 ? 0xc2937d : (y > 128 ? pointHex : baseCoat),
        mat: 'fur',
      }), { capStart: true, capEnd: 'dome' });
    });
  }

  // Flowing 3-segment domestic horsehair tail
  bone('tail_0', 'torso', [0, 92, -40], [-7, 66, -54], [7, 98, -36], ({ sweep }) => {
    sweep([
      { x: 0, y: 92, z: -39, rx: 2.8, ryTop: 2.8, ryBot: 2.8 },
      { x: 0, y: 81, z: -45, rx: 3.4, ryTop: 3.2, ryBot: 3.4 },
      { x: 0, y: 69, z: -48, rx: 3.9, ryTop: 3.6, ryBot: 3.8 },
    ], (x, y, z) => ({ color: (Math.round(x + z) & 1) === 0 ? maneHex : maneShade, mat: 'fur' }), { capStart: true, capEnd: true });
  });
  bone('tail_1', 'tail_0', [0, 70, -47], [-7, 36, -55], [7, 73, -43], ({ sweep }) => {
    sweep([
      { x: 0, y: 70, z: -47, rx: 3.8, ryTop: 3.6, ryBot: 3.6 },
      { x: 0, y: 54, z: -49, rx: 3.5, ryTop: 3.3, ryBot: 3.3 },
      { x: 0, y: 39, z: -50, rx: 2.5, ryTop: 2.4, ryBot: 2.4 },
    ], (x, y, z) => ({ color: (Math.round(y + z) & 1) === 0 ? maneHex : maneShade, mat: 'fur' }), { capStart: true, capEnd: 'dome' });
  });

  // 4 Articulated limbs matching motionFit 3-segment chains (grounded flush at y=0)
  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const fx = s * 9;
    const hx = s * 10.2;
    bone(`leg_F${side}_upper`, 'torso', [fx, 74, 25], [fx - 10, 28, 13], [fx + 10, 92, 37], ({ limb }) => {
      limb([
        { x: fx, y: 86, z: 22, rxLat: 6.4, rxMed: 6.6, rFront: 8.6, rBack: 8.0, frontKeel: 0.14, backKeel: 0.12 },
        { x: fx, y: 70, z: 25, rxLat: 5.8, rxMed: 5.8, rFront: 7.2, rBack: 7.4, frontKeel: 0.12, backKeel: 0.14 },
        { x: fx, y: 52, z: 22, rxLat: 5.0, rxMed: 4.8, rFront: 5.4, rBack: 6.0, frontKeel: 0.10, backKeel: 0.20 },
        { x: fx, y: 38, z: 24, rxLat: 4.6, rxMed: 4.4, rFront: 4.8, rBack: 5.0 },
        { x: fx, y: 30, z: 25, rxLat: 4.4, rxMed: 4.3, rFront: 4.6, rBack: 4.8 },
      ], (x, y, z, vNorm) => (y < 40 ? { color: 0x261c17, mat: 'fur' } : domesticShade(x, y, z, vNorm)), { sideSign: s });
    });
    bone(`leg_F${side}_lower`, `leg_F${side}_upper`, [fx, 30, 25], [fx - 8, 10, 17], [fx + 8, 34, 34], ({ limb }) => {
      limb([
        { x: fx, y: 31, z: 25, rxLat: 4.4, rxMed: 4.4, rFront: 4.6000000000000005, rBack: 4.800000000000001 },
        { x: fx, y: 21, z: 25, rxLat: 4.2, rxMed: 4.2, rFront: 4.2, rBack: 4.4 },
        { x: fx, y: 12, z: 25.5, rxLat: 4.4, rxMed: 4.4, rFront: 4.4, rBack: 4.6000000000000005 },
      ], () => ({ color: 0x261c17, mat: 'fur' }), { sideSign: s, capStart: true, capEnd: true });
    });
    bone(`hoof_F${side}`, `leg_F${side}_lower`, [fx, 12, 25.5], [fx - 8, 0, 18], [fx + 8, 15, 34], ({ hoof }) => {
      hoof({
        cx: fx,
        cz: 25.5,
        fetlockY: 12,
        pasternR: 4.1,
        hoofRadiusX: 4.5,
        hoofLenBack: 4.5,
        hoofLenFront: 5.4,
        hoofHeight: 6,
        pasternFwd: 1.4,
        cloven: false,
        dewclaws: false,
        horseshoe: true,
        fetlockTuft: true,
        sideSign: s,
        colors: {
          pastern: 0x261c17,
          coronet: 0x35281f,
          hoofRim: 0x2e2a27,
          hoofMid: 0x1e1c1a,
          hoofDark: 0x141210,
          hoofShoe: 0x62676e,
          fetlockHair: 0x261c17,
        },
      });
    });

    bone(`leg_B${side}_upper`, 'torso', [hx, 78, -28], [hx - 10, 28, -46], [hx + 10, 96, -12], ({ limb }) => {
      limb([
        { x: hx, y: 88, z: -24, rxLat: 7.0, rxMed: 7.2, rFront: 9.8, rBack: 9.2, frontKeel: 0.14, backKeel: 0.14 },
        { x: hx, y: 70, z: -28, rxLat: 6.2, rxMed: 6.2, rFront: 8.2, rBack: 8.2, frontKeel: 0.10, backKeel: 0.16 },
        { x: hx, y: 52, z: -34, rxLat: 5.2, rxMed: 5.0, rFront: 6.0, rBack: 6.8, frontKeel: 0.10, backKeel: 0.22 },
        { x: hx, y: 38, z: -36, rxLat: 4.6, rxMed: 4.4, rFront: 5.0, rBack: 5.6 },
        { x: hx, y: 30, z: -34, rxLat: 4.4, rxMed: 4.3, rFront: 4.6, rBack: 4.8 },
      ], (x, y, z, vNorm) => (y < 40 ? { color: 0x261c17, mat: 'fur' } : domesticShade(x, y, z, vNorm)), { sideSign: s });
    });
    bone(`leg_B${side}_lower`, `leg_B${side}_upper`, [hx, 31, -34], [hx - 8, 10, -41], [hx + 8, 35, -24], ({ limb }) => {
      limb([
        { x: hx, y: 32, z: -34, rxLat: 4.4, rxMed: 4.4, rFront: 4.6000000000000005, rBack: 5.0 },
        { x: hx, y: 21, z: -32.5, rxLat: 4.2, rxMed: 4.2, rFront: 4.2, rBack: 4.4 },
        { x: hx, y: 12, z: -31.8, rxLat: 4.4, rxMed: 4.4, rFront: 4.4, rBack: 4.6000000000000005 },
      ], () => ({ color: 0x261c17, mat: 'fur' }), { sideSign: s, capStart: true, capEnd: true });
    });
    bone(`hoof_B${side}`, `leg_B${side}_lower`, [hx, 12, -31.8], [hx - 8, 0, -40], [hx + 8, 15, -23], ({ hoof }) => {
      hoof({
        cx: hx,
        cz: -31.8,
        fetlockY: 12,
        pasternR: 4.1,
        hoofRadiusX: 4.5,
        hoofLenBack: 4.5,
        hoofLenFront: 5.4,
        hoofHeight: 6,
        pasternFwd: 1.4,
        cloven: false,
        dewclaws: false,
        horseshoe: true,
        fetlockTuft: true,
        sideSign: s,
        colors: {
          pastern: 0x261c17,
          coronet: 0x35281f,
          hoofRim: 0x2e2a27,
          hoofMid: 0x1e1c1a,
          hoofDark: 0x141210,
          hoofShoe: 0x62676e,
          fetlockHair: 0x261c17,
        },
      });
    });
  }

  const handle = r.complete();
  handle.groundOffsetY = 0;
  handle.eyeSockets = builtSockets;
  handle.expressionSpec = EXPRESSION_SPEC;
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  return _w7bAttachContracts(handle);
}


function rebaseGridBuffers(meshGrid, anchorRatioY = 0.5) {
  const mesh = meshGrid.meshWithBakedAO();
  const cx = (mesh.bounds.min.x + mesh.bounds.max.x) * 0.5;
  const cy = mesh.bounds.min.y + (mesh.bounds.max.y - mesh.bounds.min.y) * anchorRatioY;
  const cz = (mesh.bounds.min.z + mesh.bounds.max.z) * 0.5;
  for (const b of mesh.buffers) {
    for (let i = 0; i < b.positions.length; i += 3) {
      b.positions[i] -= cx;
      b.positions[i + 1] -= cy;
      b.positions[i + 2] -= cz;
    }
  }
  const bounds = Object.freeze({
    min: Object.freeze({
      x: +(mesh.bounds.min.x - cx).toFixed(5),
      y: +(mesh.bounds.min.y - cy).toFixed(5),
      z: +(mesh.bounds.min.z - cz).toFixed(5),
    }),
    max: Object.freeze({
      x: +(mesh.bounds.max.x - cx).toFixed(5),
      y: +(mesh.bounds.max.y - cy).toFixed(5),
      z: +(mesh.bounds.max.z - cz).toFixed(5),
    }),
  });
  return { bounds, buffers: mesh.buffers, stats: mesh.stats, voxelSizeMeters: meshGrid.voxelSizeMeters };
}

/**
 * Pure-data voxel buffer builder for detachable equine riding tack.
 * Supports `'horse_leather_travel_saddle'` (`saddle.mount`) and `'horse_bridle_headstall'` (`bridle.head`).
 */
export function sculptDetachableGearBuffers(itemId, lodLevel = 0) {
  const step = lodLevel >= 1 ? 2 : 1;
  const saddleLeather = paint('fur', 0x6b381d);
  const darkTooledLeather = paint('fur', 0x422111);
  const woolBlanket = paint('silk', 0x8c2d25);
  const blanketTrim = paint('silk', 0xd8b15a);
  const forgedBrass = paint('metal', 0xd9a843);
  const stirrupIron = paint('metal', 0x737982);

  if (itemId === 'horse_leather_travel_saddle') {
    const g = grid(46, 44, 44, 0.015);
    const cx = 23;
    // Quilted saddle blanket arching over the equine dorsal back and ribcage flanks
    for (let z = 6; z <= 37; z += 1) {
      const edgeZ = z === 6 || z === 37;
      for (let dx = -16; dx <= 16; dx += 1) {
        const drop = Math.round((dx * dx) / 22);
        const by = 28 - drop;
        const border = edgeZ || Math.abs(dx) >= 15;
        g.box(cx + dx, by, z, cx + dx, by + 1, z, border ? blanketTrim : woolBlanket);
      }
    }
    // Contoured leather saddle seat, side fenders/flaps, raised pommel gullet (front +Z), and curved cantle (rear -Z)
    for (let z = 10; z <= 33; z += 1) {
      const seatSag = Math.round(2.2 * Math.sin(((z - 10) / 23) * Math.PI));
      for (let dx = -13; dx <= 13; dx += 1) {
        const drop = Math.round((dx * dx) / 20);
        const sy = 30 - drop - (Math.abs(dx) <= 7 ? seatSag : 0);
        g.box(cx + dx, sy, z, cx + dx, sy + 2, z, Math.abs(dx) >= 10 ? darkTooledLeather : saddleLeather);
      }
    }
    // Raised arched rear cantle with brass saddlebag tie-rings
    for (let dx = -9; dx <= 9; dx += 1) {
      const arch = Math.round(4.5 * Math.max(0, 1 - (dx / 10) ** 2));
      g.box(cx + dx, 30, 9, cx + dx, 32 + arch, 12, darkTooledLeather);
    }
    g.box(cx - 7, 32, 8, cx - 5, 33, 9, forgedBrass);
    g.box(cx + 5, 32, 8, cx + 7, 33, 9, forgedBrass);

    // Arched front pommel clearing the 1.56m withers + brass horn cap
    for (let dx = -7; dx <= 7; dx += 1) {
      const gullet = Math.round(3.8 * Math.max(0, 1 - (dx / 8) ** 2));
      g.box(cx + dx, 31, 31, cx + dx, 33 + gullet, 34, darkTooledLeather);
    }
    g.box(cx - 2, 37, 32, cx + 2, 38, 34, forgedBrass);

    // Hanging stirrup leathers and forged metal stirrup irons on both flanks
    for (const s of [-1, 1]) {
      const sx = cx + s * 17;
      g.box(cx + s * 13, 19, 21, sx, 22, 23, darkTooledLeather);
      g.box(sx, 7, 21, sx + s, 21, 23, darkTooledLeather);
      g.box(sx - 1, 6, 19, sx + 1, 7, 25, stirrupIron);
      g.box(sx - 1, 2, 18, sx + 1, 6, 19, stirrupIron);
      g.box(sx - 1, 2, 25, sx + 1, 6, 26, stirrupIron);
      g.box(sx - 1, 1, 18, sx + 1, 2, 26, stirrupIron);
    }

    const meshGrid = step === 1 ? g : g.downsample(step);
    return {
      itemId,
      socketId: 'saddle.mount',
      ...rebaseGridBuffers(meshGrid, 0.68),
    };
  }

  if (itemId === 'horse_bridle_headstall') {
    const g = grid(34, 30, 42, 0.012);
    const cx = 17;
    // Crownpiece and browband across upper equine forehead with brass rosette bosses
    for (let dx = -9; dx <= 9; dx += 1) {
      const arch = Math.round(3 * Math.max(0, 1 - (dx / 10) ** 2));
      g.box(cx + dx, 21 + arch, 8, cx + dx, 22 + arch, 10, darkTooledLeather);
      g.box(cx + dx, 19 + Math.round(arch * 0.5), 14, cx + dx, 20 + Math.round(arch * 0.5), 16, saddleLeather);
    }
    // Throatlatch loop beneath jowls
    for (let dx = -9; dx <= 9; dx += 1) {
      const dip = Math.round(4 * Math.max(0, 1 - (dx / 10) ** 2));
      g.box(cx + dx, 10 - dip, 8, cx + dx, 11 - dip, 10, darkTooledLeather);
    }
    // Cavesson noseband ring around muzzle bridge
    for (let deg = 0; deg < 360; deg += 6) {
      const rad = (deg * Math.PI) / 180;
      const rx = Math.round(cx + Math.cos(rad) * 7);
      const ry = Math.round(13 + Math.sin(rad) * 6);
      g.box(rx - 1, ry, 28, rx, ry + 1, 30, saddleLeather);
    }
    // Bilateral cheekpieces, brass brow rosettes, forged brass bit cheek-rings, snaffle bar, and looped reins
    for (const s of [-1, 1]) {
      g.box(cx + s * 9, 19, 14, cx + s * 10, 21, 16, forgedBrass);
      strand(g, [[cx + s * 9, 21, 9], [cx + s * 8, 16, 20], [cx + s * 7, 11, 33]], darkTooledLeather, 0.9);
      // Forged brass bit cheek-ring at mouth corner
      for (let deg = 0; deg < 360; deg += 15) {
        const rad = (deg * Math.PI) / 180;
        const bx = cx + s * 7;
        const by = Math.round(11 + Math.sin(rad) * 2.4);
        const bz = Math.round(34 + Math.cos(rad) * 2.4);
        g.box(bx, by, bz, bx + s, by + 1, bz + 1, forgedBrass);
      }
      // Sweeping leather rein strap back toward neck crest
      strand(g, [[cx + s * 7, 9, 34], [cx + s * 8, 7, 20], [cx + s * 5, 11, 4]], saddleLeather, 0.8);
    }
    g.box(cx - 7, 11, 34, cx + 7, 12, 35, stirrupIron);
    g.box(cx - 5, 11, 4, cx + 5, 12, 5, saddleLeather);

    const meshGrid = step === 1 ? g : g.downsample(step);
    return {
      itemId,
      socketId: 'bridle.head',
      ...rebaseGridBuffers(meshGrid, 0.52),
    };
  }

  return null;
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.29, y: 0, z: -1.18 }),
  max: Object.freeze({ x: 0.29, y: 1.94, z: 1.18 }),
});

const DEFAULT_COLLIDER = Object.freeze({
  id: `col_${ASSET_ID}`,
  kind: 'aabb',
  layerMask: 1,
  isTrigger: false,
  ownerId: ASSET_ID,
  floorId: 0,
  revision: 1,
  bounds: DEFAULT_BOUNDS,
});

const DETACHABLE_SOCKETS = Object.freeze([
  Object.freeze({
    socketId: 'saddle.mount',
    parentBoneId: 'torso',
    position: Object.freeze({ x: 0, y: 0.28, z: 0.14 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  Object.freeze({
    socketId: 'rider.seat',
    parentBoneId: 'torso',
    position: Object.freeze({ x: 0, y: 0.34, z: 0.12 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  Object.freeze({
    socketId: 'bridle.head',
    parentBoneId: 'head',
    position: Object.freeze({ x: 0, y: 0.02, z: 0.24 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  Object.freeze({
    socketId: 'saddlebag.L',
    parentBoneId: 'pelvis',
    position: Object.freeze({ x: -0.28, y: 0.14, z: 0.12 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  Object.freeze({
    socketId: 'saddlebag.R',
    parentBoneId: 'pelvis',
    position: Object.freeze({ x: 0.28, y: 0.14, z: 0.12 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
]);

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  i18nKey: `pack.fauna.creature_families_core.${ASSET_ID}.name`,
  i18nLoreKey: `pack.fauna.creature_families_core.${ASSET_ID}.lore`,
  name: '家养乘骑骏马',
  nameEn: 'Domestic Riding and Caravan Horse',
  lore: '商路旅途乘骑与牵引的主力骏马，体格修长对齐成人骑乘比例，裸背鬐甲与鞍位分明，需按时饮水供草，受惊扬蹄后须轻声安抚方可复归乘位。',
  category: 'pet',
  domain: 'fauna',
  baseClass: 'TameablePetArchetypeBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'pet',
    'fauna',
    'horse',
    'mount',
    'steed',
    'caravan',
    'domestic',
    'creature_family',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: Object.freeze([DEFAULT_COLLIDER]),
  budget: Object.freeze({
    category: 'pet',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 110,
    declaredPrimitives: 96,
    maxVertices: 5400,
    declaredVertices: 5100,
    maxDrawCalls: 2,
    declaredDrawCalls: 2,
    sharedMaterialKeys: Object.freeze(['mat_fauna_horse_coat', 'mat_fauna_horse_detail']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE_M,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  }),
  iconRecipe: Object.freeze({
    recipeId: `icon_${ASSET_ID}`,
    assetId: ASSET_ID,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${ASSET_ID}`,
    azimuthDeg: 36,
    elevationDeg: 20,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.86,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  }),
  creatureFamily: CREATURE_FAMILY,
  motionFit: HORSE_MOTION_FIT,
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier,
  emergentActions,
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    bodySizeM: 2.36,
    withersHeightM: 1.56,
    shoulderHeightM: 1.56,
    crownHeightM: 1.94,
    chestWidthM: 0.58,
    barebackVerified: true,
    voxelSizeMeters: VOXEL_SIZE_M,
    plainNamingVerified: true,
    sockets: DETACHABLE_SOCKETS,
    eyeProfile,
    intelligenceTier,
    emergentActions,
  }),
  companionSpecialtyMeta: Object.freeze({
    utilitySkillTag: 'caravan_road_mount_and_draught',
    favoriteTreatTag: 'sweet_oat_and_apple_mash',
    perchOrFollowMode: 'calm_lead_rein_trot',
    moodIdleAnimTag: 'pasture_graze_and_ear_flick',
  }),
  createInstance() {
    const inst = new TameablePetArchetypeBase({
      id: ASSET_ID,
      name: '家养乘骑骏马',
      nameEn: 'Domestic Riding and Caravan Horse',
      lore: '商路旅途乘骑与牵引的主力骏马，体格修长对齐成人骑乘比例，裸背鬐甲与鞍位分明，需按时饮水供草，受惊扬蹄后须轻声安抚方可复归乘位。',
      icon: `icon_${ASSET_ID}`,
      tags: [...ASSET_ENTRY.tags],
      rigCategory: 'quadruped',
      sizeTier: 'large_beast',
      bodySizeM: 2.36,
      voxelSize: VOXEL_SIZE_M,
      habitatMedium: 'terrestrial',
      dietType: 'herbivore',
      enforcePlainNaming: true,
      petSpeciesKey: 'horse',
      favoriteBaits: [
        { itemId: 'sweet_oat_mash', labelZh: '甜燕麦草料', latentBondShift: 24 },
        { itemId: 'crisp_orchard_apple', labelZh: '脆甜果园青苹', latentBondShift: 20 },
      ],
      followGaitSpec: {
        gaitStyle: 'bounding_trot',
        idealFollowDistM: 2.4,
        catchUpSprintDistM: 6.5,
        strideFreqHz: 1.46,
        bobAmplitudeM: 0.045,
      },
      fieldSpecialtySpec: {
        specialtyType: 'truffle_and_chest_sniff',
        detectionRadiusM: 16.0,
        cooldownSec: 28,
        baseSkillCheckBonus: 3,
        cueActionZh: '双耳警觉前竖轻喷鼻息，前蹄轻叩商道路肩示意前方水草或异响',
      },
      homePremisesBehaviorSpec: {
        customerFootfallBonusPct: 0.15,
        pestAndRodentSuppressionPct: 0.10,
        nightBurglaryDeterrenceBonus: 0.22,
        preferredRestSlotType: 'stable_stall',
        idleShopBehaviorZh: '安静伫立在马厩饮水槽旁垂颈饮水嚼草，听见主人唤声便竖耳轻嘶迎上前',
      },
    });
    inst.companionSpecialtyMeta = ASSET_ENTRY.companionSpecialtyMeta;
    return inst;
  },
  buildVisual(ctx = {}) {
    const handle = buildDomesticHorseVisual(ctx);
    if (ctx.scope?.onDispose) {
      const dispose = handle.dispose.bind(handle);
      const cancel = ctx.scope.onDispose(dispose);
      handle.dispose = () => {
        cancel?.();
        dispose();
      };
    }
    return handle;
  },
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;
