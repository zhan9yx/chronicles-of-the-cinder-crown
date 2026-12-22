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
        -0.16,
        0.02,
        0.12
      ],
      "max": [
        -0.08,
        0.14,
        0.24
      ]
    },
    "center": [
      -0.12,
      0.06,
      0.18
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.02,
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
        0.1,
        0.02,
        0.12
      ],
      "max": [
        0.18,
        0.14,
        0.24
      ]
    },
    "center": [
      0.14,
      0.06,
      0.18
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.02,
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
const VOXEL_SIZE_M = 0.020;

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
  bendSign: -1,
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
      at: Object.freeze([0, -9 * VOXEL_SIZE_M, 2 * VOXEL_SIZE_M]),
      ...HORSE_FIT_FRAME,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']),
      at: Object.freeze([0, -9 * VOXEL_SIZE_M, 2 * VOXEL_SIZE_M]),
      ...HORSE_FIT_FRAME,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']),
      at: Object.freeze([0, -9 * VOXEL_SIZE_M, 2 * VOXEL_SIZE_M]),
      ...HORSE_FIT_FRAME,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']),
      at: Object.freeze([0, -9 * VOXEL_SIZE_M, 2 * VOXEL_SIZE_M]),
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

function sculptEquineLimb(part, s, side, front) {
  const tag = (front ? 'F' : 'B') + side;
  const hip = front ? [s * 9, 53, 16] : [s * 9, 55, -14];
  const knee = front ? [s * 9, 29, 15] : [s * 9, 32, -12];
  const hockOrCarpus = front ? [s * 9, 21, 15] : [s * 9, 23, -18];
  const fetlock = front ? [s * 9, 9, 16] : [s * 9, 9, -17];
  const xLo = s < 0 ? -14 : 3;
  const xHi = s < 0 ? -3 : 14;
  const zCenter = front ? 16 : -15;

  // Muscular equine forearm / hind gaskin & thigh
  part(
    `leg_${tag}_upper`,
    front ? 'torso' : 'pelvis',
    hip,
    [xLo, 24, zCenter - 10],
    [xHi, 61, zCenter + 10],
    ({ rod }) => {
      if (front) {
        rod(
          [
            [...hip, 4.9],
            [s * 9, 43, 14, 4.4],
            [...knee, 3.7],
          ],
          coatBay
        );
        rod(
          [
            [s * 8, 50, 18, 4.0],
            [s * 9, 38, 16, 3.4],
          ],
          coatMahogany
        );
      } else {
        rod(
          [
            [...hip, 5.1],
            [s * 9, 43, -11, 4.7],
            [...knee, 3.8],
          ],
          coatBay
        );
        rod(
          [
            [s * 9, 51, -17, 4.3],
            [s * 9, 36, -15, 3.5],
          ],
          coatMahogany
        );
      }
    }
  );

  // Slender dark bay-point cannon bone, backward-angled hind hock, and feathered fetlock joint
  part(
    `leg_${tag}_lower`,
    `leg_${tag}_upper`,
    knee,
    [xLo, 5, zCenter - 10],
    [xHi, 37, zCenter + 10],
    ({ rod, point }) => {
      if (front) {
        rod(
          [
            [...knee, 3.7],
            [...hockOrCarpus, 2.9],
            [...fetlock, 3.4],
          ],
          hairEspresso
        );
      } else {
        rod(
          [
            [...knee, 3.8],
            [...hockOrCarpus, 3.5],
            [...fetlock, 3.4],
          ],
          hairEspresso
        );
        // Prominent equine calcaneal point of hock
        rod(
          [
            [s * 9, 25, -17, 2.8],
            [s * 9, 23, -20, 2.2],
          ],
          coatMahogany
        );
      }
      // Sculpted rear fetlock hair tuft (6-connected directly to fetlock joint)
      const fz = fetlock[2];
      for (let dy = -1; dy <= 2; dy += 1) {
        point(s * 9, fetlock[1] + dy, fz - 3, hairRaven(s * 9, fetlock[1] + dy, fz - 3));
        if (dy <= 0) {
          point(s * 9, fetlock[1] + dy, fz - 4, hairEspresso(s * 9, fetlock[1] + dy, fz - 4));
        }
      }
    }
  );

  // Sloping white-socked pastern, coronet band, and solid dark keratin hoof grounded flat at y = 0
  part(
    `hoof_${tag}`,
    `leg_${tag}_lower`,
    fetlock,
    [xLo, 0, fetlock[2] - 6],
    [xHi, 14, fetlock[2] + 9],
    ({ rod, point }) => {
      const cx = s * 9;
      const cz = fetlock[2] + 2;
      rod(
        [
          [cx, fetlock[1], fetlock[2], 3.4],
          [cx, 4, cz, 3.3],
        ],
        furSockWhite
      );
      // Solid sloped U-shaped dark keratin equine hoof wall and sole resting flat on y = 0..4
      for (let y = 0; y <= 4; y += 1) {
        const zFront = y <= 1 ? 3 : 2;
        const zBack = y <= 2 ? -3 : -2;
        for (let dz = zBack; dz <= zFront; dz += 1) {
          const halfW = dz >= 2 ? 2 : 3;
          for (let dx = -halfW; dx <= halfW; dx += 1) {
            if (dz === zFront && Math.abs(dx) === halfW) continue;
            if (dz === zBack && Math.abs(dx) === 3) continue;
            const isRim = y === 0 && (dz === zFront || Math.abs(dx) === halfW);
            const shade = y === 4 ? furSockWhite : isRim ? hoofShoeIron : hoofKeratin;
            point(cx + dx, y, cz + dz, shade(cx + dx, y, cz + dz));
          }
        }
      }
    }
  );
}

export function buildDomesticHorseVisual(ctx = {}) {
  const look = resolveLook(ctx.look);
  const isArched = look.form === 'arched_neck';
  const sections = isArched ? HORSE_ARCHED_SECTIONS : HORSE_BASE_SECTIONS;
  const coat = makeEquineCoatShader(look);

  const hinge = [0, 80, 44];
  const lipLine = () => 82;
  const mouth = oralSculpt(sections, {
    hinge,
    lip: lipLine,
    tip: 65,
    baleen: false,
    skin: coat,
    gum: 0x3a2c24,
    palate: 0xa14d58,
    tongue: 0xe07884,
  });

  const r = rig(ASSET_ID, VOXEL_SIZE_M, 'quadruped', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    motionFit: ctx.motionFit ?? HORSE_MOTION_FIT,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
  });

  const part = sculptor(r);

  // Continuous bareback equine trunk, rising neck, and cascading 3-bone horsehair tail chain
  const axialChain = [
    ['pelvis', 'root', -24, -1, -12, 0],
    ['torso', 'pelvis', 0, 23, 0, 0.28],
    ['neck_0', 'torso', 24, 40, 24, 0.40],
    ['tail_0', 'pelvis', -33, -25, -25, 0.46],
    ['tail_1', 'tail_0', -42, -34, -34, 0.46],
    ['tail_2', 'tail_1', -52, -43, -43, 0.46],
  ];

  for (const [name, parent, from, to, pivot, bend] of axialChain) {
    const isTail = name.startsWith('tail');
    const plug = parent === 'root' ? null : loftSocketPlug(sections, pivot, isTail ? 1 : -1, bend, 2);
    const zLo = Math.min(from - 4, plug?.from ?? from);
    const zHi = Math.max(to + 4, plug?.to ?? to);
    const xBound = isTail ? 9 : 14;
    const yLo = isTail ? 20 : 40;
    const yHi = name === 'neck_0' ? 102 : 84;

    part(
      name,
      parent,
      [0, Math.round(sections(pivot)[0]), pivot],
      [-xBound, yLo, zLo],
      [xBound, yHi, zHi],
      ({ loft, rod, point }) => {
        plug?.draw(loft, (x, y, z, v) =>
          isTail ? hairEspresso(x, y, z) : v < -0.45 ? coatBellyTan(x, y, z) : coatMahogany(x, y, z)
        );
        if (parent !== 'root') {
          const [cy, w, h] = sections(pivot);
          const dir = isTail ? 1 : -1;
          const [pCy] = sections(pivot + dir * 4);
          const hubR = Math.max(3.3, Math.min(w, h) - 0.7);
          rod(
            [
              [0, cy, pivot, hubR],
              [0, pCy, pivot + dir * 4, Math.max(2.8, hubR - 0.8)],
            ],
            isTail ? hairEspresso : coatMahogany
          );
        }
        loft(sections, from, to, coat);

        // Distal ball-cup bolsters on axial joints so LOD1 downsampled sockets remain locked
        if (name === 'pelvis') {
          const [tCy] = sections(-25);
          rod([[0, tCy, -24, 5.1], [0, tCy, -25, 4.9]], hairEspresso);
          for (const s of [-1, 1]) {
            rod([[s * 8, 60, -15, 4.8], [s * 9, 55, -14, 5.0]], coatBay);
          }
        } else if (name === 'tail_0') {
          const [tCy] = sections(-34);
          rod([[0, tCy, -33, 5.0], [0, tCy, -34, 4.8]], hairEspresso);
        } else if (name === 'tail_1') {
          const [tCy] = sections(-43);
          rod([[0, tCy, -42, 4.8], [0, tCy, -43, 4.6]], hairEspresso);
        } else if (name === 'torso') {
          const [nCy] = sections(24);
          rod([[0, nCy, 23, 9.4], [0, nCy, 24, 9.0]], coatMahogany);
          // Bareback shoulder scapula and pectoral definition (strictly inside |x| <= 14, clear of z = 0 & 24)
          for (const s of [-1, 1]) {
            rod([[s * 8, 60, 17, 4.6], [s * 9, 53, 16, 5.0]], coatBay);
          }
        } else if (name === 'neck_0') {
          const [hCy] = sections(41);
          rod([[0, hCy, 40, 7.6], [0, hCy, 41, 7.4]], coatMahogany);

          // Sculpted horsehair mane along neck crest (z = 27..38, clear of z = 24 and z = 41 joint cut planes)
          for (let z = 27; z <= 38; z += 1) {
            const [cy, rx, ry] = sections(z);
            const crestTop = Math.floor(cy + ry);
            const maneRise = isArched ? 4 + (z % 2) : 2 + (z % 2 === 0 ? 1 : 0);
            for (let dy = -1; dy <= maneRise; dy += 1) {
              const my = crestTop + dy;
              const shade = dy === maneRise ? hairRaven : hairEspresso;
              point(0, my, z, shade(0, my, z));
              if (dy <= maneRise - 1) {
                point(-1, my, z, hairEspresso(-1, my, z));
                point(1, my, z, hairRaven(1, my, z));
              }
              if (isArched && dy <= maneRise - 2) {
                point(-2, my, z, hairEspresso(-2, my, z));
                point(2, my, z, hairRaven(2, my, z));
              }
            }
            // Cascading braided and flowing side-locks on arched-neck charger
            if (isArched && z >= 28 && z <= 37 && z % 2 === 0) {
              const drapeX = Math.min(8, Math.round(rx * 0.65));
              strand(
                { set: (px, py, pz, c) => point(px, py, pz, c), ellipsoid: () => {} },
                [
                  [2, crestTop + 2, z],
                  [drapeX, Math.round(cy + ry * 0.45), z],
                  [drapeX + 1, Math.round(cy - 1), z - 1],
                ],
                hairRaven
              );
            }
          }
        }

        // Fuller layered horsehair skirt flutes on arched_neck tail segments (kept off joint planes)
        if (isArched && (name === 'tail_1' || name === 'tail_2')) {
          for (let z = from + 2; z <= to - 2; z += 1) {
            const [cy, , ry] = sections(z);
            const bottomY = Math.ceil(cy - ry);
            for (let d = 0; d <= 3; d += 1) {
              point(0, bottomY - d, z, hairRaven(0, bottomY - d, z));
              if (d <= 2) {
                point(-2, bottomY - d + 1, z, hairEspresso(-2, bottomY - d + 1, z));
                point(2, bottomY - d + 1, z, hairEspresso(2, bottomY - d + 1, z));
              }
            }
          }
        }
      }
    );
  }

  // Head bone: long noble equine skull, rounded masseter cheek jowls, vaulted ridged hard palate,
  // sealed dark throat, flared nostrils, dark lateral equine eyes, and horsehair forelock
  const headPlug = loftSocketPlug(sections, 41, -1, 0.46, 2);
  sculptBoneWithMat(
    r,
    'head',
    'neck_0',
    [0, Math.round(sections(41)[0]), 41],
    [-13, 72, Math.min(36, headPlug.from)],
    [13, 96, 66],
    ({ loft, rod, point, clear }) => {
      headPlug.draw(loft, coatMahogany);
      rod([[0, 83, 41, 7.5], [0, 82, 38, 6.6]], coatMahogany);
      // Rounded equine masseter cheek jowls enveloping rear jaw condyle through full jaw gape
      for (const s of [-1, 1]) {
        rod([[s * 5, 80, 41, 4.2], [s * 6, 80, 45, 4.0]], coatBay);
      }
      loft(sections, 41, 65, mouth.upper);

      // Transverse palatal rugosities on vaulted equine hard palate + herbivore upper cheek teeth & incisors
      for (const rz of [52, 55, 58, 61]) {
        for (let rx = -2; rx <= 2; rx += 1) {
          for (let y = 83; y <= 86; y += 1) {
            point(rx, y, rz, mouth.meta.palate);
          }
        }
      }
      mouth.dentition({ point }, true);
      // Flat herbivore upper incisor arcade at z = 63 (connected directly to premaxilla at y = 82..83)
      for (let ix = -2; ix <= 2; ix += 1) {
        point(ix, 82, 63, mouth.meta.gum);
        point(ix, 81, 63, mouth.meta.teeth);
      }

      // Forelock between alert ears (6-connected to forehead crest)
      const forelockEnd = isArched ? 52 : 49;
      for (let z = 45; z <= forelockEnd; z += 1) {
        const [cy, , ry] = sections(z);
        const topY = Math.floor(cy + ry);
        point(0, topY + 1, z, hairRaven(0, topY + 1, z));
        point(0, topY, z, hairEspresso(0, topY, z));
        if (z <= forelockEnd - 1) {
          point(-1, topY + 1, z, hairEspresso(-1, topY + 1, z));
          point(1, topY + 1, z, hairRaven(1, topY + 1, z));
        }
      }

      for (const s of [-1, 1]) {
        // Option B recessed equine eye socket: clear outer recess, dark backing, 2x3x2 cornea, 2-vox brow overhang & lower shutter
        for (let dy = 85; dy <= 87; dy += 1) {
          for (let dz = 49; dz <= 50; dz += 1) {
            clear(s * 7, dy, dz);
          }
        }
        for (let dy = 84; dy <= 88; dy += 1) {
          for (let dz = 48; dz <= 51; dz += 1) {
            point(s * 5, dy, dz, 0x141012);
          }
        }
        for (let dy = 85; dy <= 87; dy += 1) {
          for (let dz = 49; dz <= 50; dz += 1) {
            const col = (dy === 87 && dz === 49) ? eyeCatchlight : (dy === 86 && dz === 50) ? eyePupilDark : eyeLiquidBrown;
            point(s * 6, dy, dz, col, 'eye_cornea');
            point(s * 7, dy, dz, col, 'eye_cornea');
          }
        }
        rod([[s * 6, 88, 48, 1.9], [s * 7, 88, 51, 1.7]], coatMahogany, 'eyelid_skin');
        for (let dz = 49; dz <= 50; dz += 1) {
          point(s * 6, 84, dz, coatMahogany(s * 6, 84, dz), 'eyelid_skin');
          point(s * 7, 84, dz, coatMahogany(s * 7, 84, dz), 'eyelid_skin');
        }

        // Flared comma-shaped equine nostrils strictly at y >= 83 (above lip line y = 82)
        point(s * 3, 84, 64, muzzleVelvet(s * 3, 84, 64));
        point(s * 4, 84, 63, muzzleVelvet(s * 4, 84, 63));
        point(s * 3, 83, 65, nostrilDark(s * 3, 83, 65));
        point(s * 3, 84, 65, nostrilDark(s * 3, 84, 65));
      }
    }
  );

  // Articulated lower jaw: rear condyle, connected mandibular rami, deep grooved tongue trough,
  // equine interdental bar gap (where the snaffle bit rests), flat cheek molars, and lower incisors
  part(
    'jaw',
    'head',
    hinge,
    [-10, 72, 40],
    [10, 85, 66],
    ({ loft, rod, point }) => {
      // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
      rod([[-1.728, 80, 44, 3.5], [1.728, 80, 44, 3.5]], mouth.meta.gum);
      for (const s of [-1, 1]) {
        rod([[s * 4, 80, 44, 3.2], [s * 4, 78, 48, 3.0]], coatBay);
      }
      const mandible = (z) => {
        const [cy, w, h] = sections(z);
        return [cy - 2.2, w * 0.92, h + 1.6];
      };
      loft(mandible, 47, 65, (x, y, z, v, u, depth) => {
        const c = mouth.lower(x, y, z, v, u, depth);
        if (c == null) return null;
        if (z >= 51 && z <= 59 && Math.abs(x) <= 1) {
          if (y > 78) return null;
          if (y === 78) return mouth.meta.tongue;
        }
        return c;
      });
      mouth.dentition({ point }, false);
      // Flat herbivore lower cheek molar rows (z = 51..57) and lower incisors (z = 63) leaving natural equine bar space (z = 59..61)
      for (const s of [-1, 1]) {
        for (const tz of [51, 53, 55, 57]) {
          point(s * 3, 80, tz, mouth.meta.gum);
          point(s * 3, 81, tz, mouth.meta.teeth);
        }
      }
      for (let ix = -2; ix <= 2; ix += 1) {
        point(ix, 80, 63, mouth.meta.gum);
        point(ix, 81, 63, mouth.meta.teeth);
      }
    }
  );

  // Alert mobile upright equine ears reaching exact 1.940m crown height + 4 grounded ungulate limbs
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const earPivot = [s * 5, 90, 44];
    part(
      `ear_${side}`,
      'head',
      earPivot,
      [s < 0 ? -10 : 2, 87, 40],
      [s < 0 ? -2 : 10, 97, 49],
      ({ rod, point }) => {
        rod(
          [
            [s * 5, 90, 44, 2.7],
            [s * 6, 93, 45, 2.1],
            [s * 6, 95, 46, 1.1],
          ],
          coatMahogany
        );
        for (let y = 91; y <= 95; y += 1) {
          point(s * 5, y, 46, earInnerWarm(s * 5, y, 46));
          point(s * 6, y, 44, hairEspresso(s * 6, y, 44));
        }
      }
    );

    sculptEquineLimb(part, s, side, true);
    sculptEquineLimb(part, s, side, false);
  }

  return r.complete();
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
