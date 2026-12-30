/**
 * @file src/content/packs/pets/b6_p2_perch_crested_parakeet.js
 * Creature V3.2 avian companion module: Perch Crested Parakeet (长尾鹦鹉, c5_pet_perch_crested_parakeet).
 * Bright emerald-teal and sunlit-yellow plumage, expressive swept head feather crest,
 * curved parrot hookbill articulated via oralSculpt, mandatory 4-segment folded wings
 * (wing_{L,R}_{shoulder,inner,wrist,tip}), long tapered tail feathers, and zygodactyl gripping toes.
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../shared/FacialExpressionContract.js';
import { rig } from '../../../core/VoxelV3RigKernel.js';
import { axialProfile, sculptor, loftSocketPlug } from '../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../core/creature_motion/OralSculpt.js';
import { commitJoint, jointLimits } from '../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../core/VoxelV3SurfaceCraft.js';
import { CANONICAL_COORDINATES, CANONICAL_UNITS, CONTRACT_VERSION } from '../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../registry/PolymorphicBaseClasses.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "poultry_waterfowl_songbird",
  archetype: "avian_percher_and_raptor",
  intelligenceTier: "Low",
  dignityTier: "SkittishPrey",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.008,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#4e3f32",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.1,
      eyeGlowHex: "#e8b638",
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
        -0.032,
        0.016,
        0.024
      ],
      "max": [
        -0.024,
        0.032,
        0.04
      ]
    },
    "center": [
      -0.028,
      0.024,
      0.032
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.008,
    "pupilShape": "Round",
    "irisHex": "#e8b638",
    "eyelidHex": "#e6e0c8",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.032,
        0.016,
        0.024
      ],
      "max": [
        0.04,
        0.032,
        0.04
      ]
    },
    "center": [
      0.036,
      0.024,
      0.032
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.008,
    "pupilShape": "Round",
    "irisHex": "#e8b638",
    "eyelidHex": "#e6e0c8",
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


export const ASSET_ID = 'c5_pet_perch_crested_parakeet';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c2_pets_companions';
export const VOXEL_SIZE = 0.008;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'backstep',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'attack_bite',
  'attack_wing_gust',
  'hit_flinch',
  'stagger',
  'graze',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: "Round",
  nocturnalDilate: 0.3,
  nightGlow: 0.15,
  moodTint: "natural_amber",
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.04, 0.008, 0.024]),
      max: Object.freeze([-0.016, 0.04, 0.04]),
    }),
    center: Object.freeze([-0.032, 0.024, 0.032]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.008,
    pupilShape: 'Round',
    irisHex: 0x1c1816,
    eyelidHex: 0xe6e0c8,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.024, 0.008, 0.024]),
      max: Object.freeze([0.048, 0.04, 0.04]),
    }),
    center: Object.freeze([0.04, 0.024, 0.032]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.008,
    pupilShape: 'Round',
    irisHex: 0x1c1816,
    eyelidHex: 0xe6e0c8,
    nocturnal: false,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const eyeProfile = EYE_PROFILE;

export const MOTION_PROFILE = Object.freeze({
  intelligenceTier: "Low",
  attackStyle: "beak_peck_spur",
  emergentActions: Object.freeze(["preen", "dust_bathe", "doze", "sleep", "flee_panic"]),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  anatomicalPreset: "avian",
  bendSign: -1,
  wingBind: "folded",

  archetype: 'avian_winged',
  idle: 'graze',
  wingLag: 0.36,
  glideRatio: 0.34,
  strideHz: 1.56,
  sway: 0.08,
  bob: 0.016,
  headBob: 0.062,
  jawOpen: 0.32,
  tailLag: 0.4,
  availableActions: AVAILABLE_ACTIONS,
});

const PARAKEET_JOINT_LIMITS = Object.freeze({
  neck_0: jointLimits('neck_0', false, { rx: [-0.52, 0.54], ry: [-0.5, 0.5], rz: [-0.26, 0.26], bend: 0.54 }),
  head: jointLimits('head', false, { rx: [-0.5, 0.5], ry: [-0.58, 0.58], rz: [-0.32, 0.32], bend: 0.56 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.4], ry: [0, 0], rz: [0, 0] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.36, 0.36], ry: [-0.28, 0.28], rz: [-0.18, 0.18], bend: 0.36 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.42, 0.42], ry: [-0.32, 0.32], rz: [-0.2, 0.2], bend: 0.42 }),
  wing_L_shoulder: jointLimits('wing_L_shoulder', false, { rx: [-0.5, 0.5], ry: [-0.55, 0.55], rz: [-1.1, 1.1] }),
  wing_R_shoulder: jointLimits('wing_R_shoulder', false, { rx: [-0.5, 0.5], ry: [-0.55, 0.55], rz: [-1.1, 1.1] }),
  wing_L_inner: jointLimits('wing_L_inner', false, { rx: [-0.4, 0.4], ry: [-0.5, 0.5], rz: [-0.9, 0.9] }),
  wing_R_inner: jointLimits('wing_R_inner', false, { rx: [-0.4, 0.4], ry: [-0.5, 0.5], rz: [-0.9, 0.9] }),
  wing_L_wrist: jointLimits('wing_L_wrist', false, { rx: [-0.35, 0.35], ry: [-0.6, 0.6], rz: [-0.85, 0.85] }),
  wing_R_wrist: jointLimits('wing_R_wrist', false, { rx: [-0.35, 0.35], ry: [-0.6, 0.6], rz: [-0.85, 0.85] }),
  wing_L_tip: jointLimits('wing_L_tip', false, { rx: [-0.3, 0.3], ry: [-0.5, 0.5], rz: [-0.7, 0.7] }),
  wing_R_tip: jointLimits('wing_R_tip', false, { rx: [-0.3, 0.3], ry: [-0.5, 0.5], rz: [-0.7, 0.7] }),
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'avian',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, -2 * VOXEL_SIZE, 0]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, -2 * VOXEL_SIZE, 0]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'beak_tip',
      bone: 'head',
      at: Object.freeze([0, -2 * VOXEL_SIZE, 10 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

const PAL = Object.freeze({
  // Bright emerald-teal plumage
  emeraldBright: 0x2fd96c,
  emeraldMain: 0x1eb858,
  emeraldDeep: 0x159447,
  tealBright: 0x17a69b,
  tealMain: 0x0f7f78,
  tealDeep: 0x0b5d5a,
  // Sunlit yellow head mask, crest, and wing highlights
  yellowBright: 0xfff3a1,
  yellowMain: 0xfce055,
  yellowGold: 0xeec22e,
  cheekOrange: 0xf47421,
  cheekLight: 0xff9340,
  // Flight pinions & tail gradient
  pinionDark: 0x1c2b33,
  pinionTeal: 0x134e57,
  // Curved parrot hookbill beak & cere
  cereWarm: 0xe8b97e,
  beakGold: 0xe69f2e,
  beakShade: 0xc27a1b,
  beakTip: 0x6e4416,
  // Glossy dark eyes
  eyeRing: 0xf5f0dc,
  eyePupil: 0x14151a,
  eyeGlint: 0xffffff,
  // Oral cavity
  throat: 0x351d29,
  palate: 0x944850,
  gum: 0x2e2420,
  tongue: 0xdf828a,
  // Zygodactyl scaly legs, claws, and brass ankle ring
  legScale: 0x7c746c,
  legLight: 0x9c9288,
  clawDark: 0x292524,
  brassRing: 0xe8b830,
  brassGlint: 0xfae06b,
});

function hash3(x, y, z) {
  const n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647);
  const m = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((m ^ (m >>> 16)) >>> 0) / 4294967295;
}

function fillEllipsoid({ point }, cx, cy, cz, rx, ry, rz, shadeFn) {
  const ix0 = Math.floor(cx - rx);
  const ix1 = Math.ceil(cx + rx);
  const iy0 = Math.floor(cy - ry);
  const iy1 = Math.ceil(cy + ry);
  const iz0 = Math.floor(cz - rz);
  const iz1 = Math.ceil(cz + rz);
  for (let z = iz0; z <= iz1; z++) {
    const dz = (z - cz) / rz;
    for (let y = iy0; y <= iy1; y++) {
      const dy = (y - cy) / ry;
      for (let x = ix0; x <= ix1; x++) {
        const dx = (x - cx) / rx;
        if (dx * dx + dy * dy + dz * dz <= 1) {
          const c = typeof shadeFn === 'function' ? shadeFn(x, y, z, dx, dy, dz) : shadeFn;
          if (c != null) point(x, y, z, c);
        }
      }
    }
  }
}

function shadeBodyPlumage(x, y, z, ny = 0) {
  const h = hash3(x, y, z);
  // Warm sunlit yellow collar transitioning upward toward the neck
  if (y >= 31 && z >= 3) {
    return h > 0.55 ? PAL.yellowMain : PAL.yellowGold;
  }
  // Teal-washed mantle along the upper back
  if (ny > 0.35 && z < 4) {
    return h > 0.6 ? PAL.tealBright : h < 0.25 ? PAL.tealDeep : PAL.tealMain;
  }
  // Bright emerald-green breast and flanks
  if (ny < -0.35) {
    return h > 0.6 ? PAL.emeraldBright : PAL.emeraldMain;
  }
  return h > 0.72 ? PAL.emeraldBright : h < 0.24 ? PAL.emeraldDeep : PAL.emeraldMain;
}

function shadeHeadPlumage(x, y, z, ny = 0, nx = 0) {
  const h = hash3(x, y, z);
  // Vibrant coral-orange parakeet cheek patch on each side
  if (Math.abs(x) >= 3 && z >= 10 && z <= 14 && y >= 35 && y <= 39) {
    return h > 0.5 ? PAL.cheekLight : PAL.cheekOrange;
  }
  // Emerald-teal nape accent at the back of the head
  if (z <= 8 && ny < 0.25) {
    return h > 0.5 ? PAL.emeraldMain : PAL.tealMain;
  }
  // Sunlit yellow face mask and crown
  if (ny > 0.45) return h > 0.45 ? PAL.yellowBright : PAL.yellowMain;
  return h > 0.65 ? PAL.yellowMain : PAL.yellowGold;
}

function buildProfiles() {
  // Sleek upright perched parakeet torso rising smoothly into neck (z = -14..13)
  const body = axialProfile([
    [-14, 15.0, 2.8, 3.0],
    [-10, 17.6, 5.0, 5.2],
    [-5, 20.6, 6.8, 6.8],
    [0, 23.8, 7.6, 7.8],
    [5, 27.6, 7.2, 7.4],
    [9, 32.0, 5.6, 5.8],
    [13, 35.8, 4.6, 4.8],
  ]);

  // Rounded sunlit-yellow head tapering into curved parrot hookbill beak (z = 5..24)
  const head = axialProfile([
    [5, 36.2, 4.4, 4.4],
    [9, 38.6, 5.6, 5.6],
    [13, 39.0, 5.4, 5.4],
    [16, 38.2, 4.2, 4.4],
    [19, 37.2, 2.8, 3.4],
    [22, 35.8, 1.9, 2.4],
    [24, 34.4, 1.2, 1.5],
  ]);

  // Long tapered parakeet tail extending gracefully downward-back (z = -34..-9)
  const tail = axialProfile([
    [-34, 6.4, 1.1, 0.9],
    [-28, 9.2, 1.9, 1.2],
    [-22, 11.8, 2.8, 1.6],
    [-16, 14.2, 3.5, 2.1],
    [-12, 15.6, 3.6, 2.4],
    [-9, 16.8, 3.4, 2.5],
  ]);

  return { body, head, tail };
}

function buildParakeetRig(id = ASSET_ID, ctx = {}) {
  const { body, head, tail } = buildProfiles();
  const lodStep = ctx.lodLevel >= 1 ? 2 : 1;

  // Articulated curved parrot hookbill with interior-only oral cavity
  const hinge = [0, 36, 13];
  const shadeParakeetHead = (x, y, z, ny, nx) => {
    // Waxy cere bridge at beak base
    if (z >= 16 && z <= 18 && ny > 0.35 && Math.abs(nx) < 0.7) return PAL.cereWarm;
    if (z >= 22) return PAL.beakTip;
    if (z >= 17) return ny > 0.15 ? PAL.beakGold : PAL.beakShade;
    return shadeHeadPlumage(x, y, z, ny, nx);
  };
  const mouth = oralSculpt(head, {
    hinge,
    lip: (z) => 35.4 - 0.14 * (z - 15),
    tip: 23,
    baleen: false,
    skin: shadeParakeetHead,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const plugNeckTorso = loftSocketPlug(body, 6, -1, 0.34, 2);
  const plugHeadNeck = loftSocketPlug(head, 10, -1, 0.36, 2);
  const plugTailTorso = loftSocketPlug(tail, -13, 1, 0.32, 2);

  const kernel = rig(id, VOXEL_SIZE, 'avian', ctx, {
    oral: { ...mouth.meta, back: 15, tip: 21 },
    limits: PARAKEET_JOINT_LIMITS,
    motionFit: MOTION_FIT,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
  });
  const _origBone = kernel.bone.bind(kernel);
  kernel.bone = (boneName, parentName, pivot, dims, origin, drawFn) => {
    if ((boneName !== 'head' && boneName !== 'jaw') || typeof drawFn !== 'function') {
      return _origBone(boneName, parentName, pivot, dims, origin, drawFn);
    }
    return _origBone(boneName, parentName, pivot, dims, origin, (g) => {
      drawFn(g);
      const lx0 = pivot[0] - origin[0];
      const ly0 = pivot[1] - origin[1];
      const lz0 = pivot[2] - origin[2];
      const stampSem = (wx, wy, wz, col, mat) => {
        const gx = Math.round(wx - lx0);
        const gy = Math.round(wy - ly0);
        const gz = Math.round(wz - lz0);
        if (gx >= 0 && gx < dims[0] && gy >= 0 && gy < dims[1] && gz >= 0 && gz < dims[2]) {
          g.set(gx, gy, gz, col, mat);
        }
      };
      const clearSem = (wx, wy, wz) => {
        const gx = Math.round(wx - lx0);
        const gy = Math.round(wy - ly0);
        const gz = Math.round(wz - lz0);
        if (gx >= 0 && gx < dims[0] && gy >= 0 && gy < dims[1] && gz >= 0 && gz < dims[2]) {
          g.clear(gx, gy, gz);
        }
      };
      if (boneName === 'jaw') {
        for (let z = 13; z <= 15; z++) {
          for (let x = -1; x <= 1; x++) {
            for (let y = 34; y <= 36; y++) stampSem(x, y, z, PAL.yellowGold, 1);
          }
        }
        for (let z = 17; z <= 18; z++) {
          for (let x = -2; x <= 2; x++) {
            const ax = Math.abs(x);
            const yTop = ax <= 1 ? 34 : 36;
            for (let y = yTop + 1; y <= 38; y++) clearSem(x, y, z);
            if (ax === 0) {
              stampSem(0, 33, z, PAL.yellowGold, 1);
              stampSem(0, 34, z, PAL.tongue, 1);
            } else if (ax === 1) {
              stampSem(x, 34, z, PAL.beakShade, 1);
            } else {
              stampSem(x, 35, z, PAL.beakShade, 1);
              stampSem(x, 36, z, PAL.beakShade, 1);
            }
          }
        }
        return;
      }
      // Option B recessed eye socket cavity + solid dark backing
      for (const _es of [-1, 1]) {
        for (let _oy = 0; _oy <= 1; _oy++) {
          for (let _oz = 0; _oz <= 1; _oz++) {
            for (let _ox = 0; _ox <= 1; _ox++) clearSem(_es * (4 + _ox), 39 + _oy, 13 + _oz);
            stampSem(_es * 3, 39 + _oy, 13 + _oz, 0x111014, 1);
          }
          stampSem(_es * 4, 39 + _oy, 12, 0x111014, 1);
        }
      }
      // Strictly enclosed interior throat bulkhead (z = 13..15) + interior-only vaulted palate (z = 17..18)
      for (let z = 13; z <= 15; z++) {
        for (let x = -2; x <= 2; x++) {
          for (let y = 34; y <= 38; y++) stampSem(x, y, z, mouth.meta.throat, 1);
          stampSem(x, 33, z, PAL.yellowGold, 1);
        }
        for (const sx of [-3, 3]) {
          for (let y = 34; y <= 38; y++) stampSem(sx, y, z, PAL.yellowGold, 1);
        }
      }
      for (let z = 17; z <= 18; z++) {
        for (let x = -2; x <= 2; x++) {
          const ax = Math.abs(x);
          const yRoof = ax <= 1 ? 38 : 36;
          for (let y = 30; y < yRoof; y++) clearSem(x, y, z);
          stampSem(x, yRoof, z, ax === 0 ? PAL.palate : (ax === 1 ? PAL.beakGold : PAL.beakShade), 1);
        }
        stampSem(0, 39, z, PAL.cereWarm, 1);
      }
      for (let z = 18; z <= 21; z++) clearSem(0, 35, z);
      // Mirror-symmetric 2x2x2 obsidian eye_cornea bins aligned to lodStep=2 (head lo[0]=-8, even)
      for (const [x0, x1] of [[-6, -5], [4, 5]]) {
        for (let x = x0; x <= x1; x++) {
          for (let y = 38; y <= 39; y++) {
            for (let z = 12; z <= 15; z++) {
              stampSem(x, y, z, 0x16141a, 'eye_cornea');
            }
          }
          // Subtle upper brow framing in yellow
          for (let z = 12; z <= 15; z++) {
            stampSem(x, 40, z, PAL.yellowMain, 'eyelid_skin');
          }
          // Mirror-symmetric orange cheek patch tucked below/behind the eyes
          for (let y = 36; y <= 37; y++) {
            for (let z = 11; z <= 13; z++) {
              stampSem(x, y, z, PAL.cheekOrange, 'eyelid_skin');
            }
          }
        }
      }
      // Solid inner eye backing so no light leaks through orbital sockets in lod0/lod1
      for (const [x0, x1] of [[-4, -3], [2, 3]]) {
        for (let x = x0; x <= x1; x++) {
          for (let y = 38; y <= 39; y++) {
            for (let z = 12; z <= 14; z++) {
              stampSem(x, y, z, 0x16141a, 'eye_cornea');
            }
          }
        }
      }
    });
  };


  const _pbrOrigBone = kernel.bone.bind(kernel);
const _i6w14ParakeetLut = new Map([
  [PAL.emeraldBright, 'feather'],
  [PAL.emeraldMain, 'feather'],
  [PAL.emeraldDeep, 'feather'],
  [PAL.tealBright, 'feather'],
  [PAL.tealMain, 'feather'],
  [PAL.tealDeep, 'feather'],
  [PAL.yellowBright, 'feather'],
  [PAL.yellowMain, 'feather'],
  [PAL.yellowGold, 'feather'],
  [PAL.cheekOrange, 'feather'],
  [PAL.cheekLight, 'feather'],
  [PAL.pinionDark, 'feather'],
  [PAL.pinionTeal, 'feather'],
  [PAL.cereWarm, 'skin_living'],
  [PAL.beakGold, 'plaster'],
  [PAL.beakShade, 'plaster'],
  [PAL.beakTip, 'plaster'],
  [PAL.throat, 'skin_living'],
  [PAL.palate, 'skin_living'],
  [PAL.gum, 'skin_living'],
  [PAL.tongue, 'skin_living'],
  [PAL.legScale, 'scale'],
  [PAL.legLight, 'scale'],
  [PAL.clawDark, 'plaster'],
  [PAL.brassRing, 'brass'],
  [PAL.brassGlint, 'brass'],
]);
const _pbrClassify = (_name, rgb, curKey) => _i6w14ParakeetLut.get(rgb) || curKey || 'feather';
const _pbrBone = (name, parent, pivot, dims, pivotInGrid, sculptFn) => {
  if (typeof sculptFn !== 'function') return _pbrOrigBone(name, parent, pivot, dims, pivotInGrid, sculptFn);
  return _pbrOrigBone(name, parent, pivot, dims, pivotInGrid, (grid, ...rest) => {
    const _nm = String(name || '').toLowerCase();
    const _prim = 'feather';
    grid.materialKeys = [_prim];
    grid._matIndexByKey = new Map([[_prim, 1]]);
    const _out = sculptFn(grid, ...rest);
    if (grid && grid.cells && typeof grid._resolveMatId === 'function') {
      const _cells = grid.cells;
      for (let _i = 0; _i < _cells.length; _i += 1) {
        const _v = _cells[_i];
        const _curSlot = _v >>> 24;
        if (!_v || _curSlot === 0) continue;
        const _curKey = grid.materialKeys[_curSlot - 1];
        if (_curKey === 'eye_cornea' || _curKey === 'eyelid_skin') continue;
        const _rgb = _v & 0x00ffffff;
        const _key = _pbrClassify(_nm, _rgb, _curKey);
        if (_key && _key !== _curKey) {
          const _slot = grid._resolveMatId(_key);
          _cells[_i] = ((_slot & 255) << 24) | _rgb;
        }
      }
    }
    return _out;
  });
};
kernel.bone = _pbrBone;
  const part = sculptor(kernel);

  // 1. TORSO (emerald-teal perched parakeet body)
  part('torso', 'root', [0, 22, 0], [-9, 11, -16], [9, 34, 11], (draw) => {
    draw.loft(body, -14, 9, shadeBodyPlumage);
  });

  // 2. NECK_0 (emerald-to-yellow feathered collar with socket plug into torso)
  part('neck_0', 'torso', [0, 31, 6], [-8, 24, plugNeckTorso.from], [8, 39, 14], (draw) => {
    plugNeckTorso.draw(draw.loft, (x, y, z) => (hash3(x, y, z) > 0.5 ? PAL.emeraldDeep : PAL.tealMain));
    draw.loft(body, 6, 13, shadeBodyPlumage);
  });

  // 3. HEAD (sunlit yellow head, orange cheeks, expressive feather crest, curved upper hookbill)
  part('head', 'neck_0', [0, 37, 10], [-8, 30, plugHeadNeck.from], [8, 53, 26], (draw) => {
    plugHeadNeck.draw(draw.loft, (x, y, z) => (y > 35 ? PAL.yellowGold : PAL.emeraldMain));
    draw.loft(head, 9, 23, (x, y, z, ny, nx) => {
      // Recessed orbital eye sockets
      if (Math.abs(x) >= 4 && (z - 13) ** 2 + (y - 39) ** 2 <= 2) return null;
      if (z >= 16 && y < 36) return null;
      return shadeParakeetHead(x, y, z, ny, nx);
    });

    // Curved parrot hookbill tip sweeping cleanly downward past the lower mandible
    draw.rod(
      [
        [0, 36.8, 21.0, 1.5],
        [0, 35.4, 23.2, 1.2],
        [0, 33.4, 24.0, 0.85],
        [0, 32.0, 23.4, 0.65],
      ],
      (x, y, z) => (y <= 33.5 ? PAL.beakTip : y <= 35.5 ? PAL.beakShade : PAL.beakGold),
    );

    // Expressive multi-plume head feather crest (tall arched sunlit-yellow plumes with emerald tips)
    const crestPlumes = [
      // Central tall swept plume
      [
        [0, 43.2, 12.2, 1.5],
        [0, 46.6, 10.6, 1.3],
        [0, 49.6, 8.2, 1.05],
        [0, 51.4, 5.4, 0.8],
      ],
      // Secondary mid-rear plume
      [
        [0, 42.6, 10.2, 1.3],
        [0, 45.2, 8.2, 1.1],
        [0, 47.4, 5.8, 0.85],
      ],
      // Left & right flanking crest plumes for crisp silhouette from every angle
      [
        [-1.6, 43.0, 11.4, 1.05],
        [-2.2, 46.0, 9.4, 0.9],
        [-2.4, 48.2, 7.0, 0.7],
      ],
      [
        [1.6, 43.0, 11.4, 1.05],
        [2.2, 46.0, 9.4, 0.9],
        [2.4, 48.2, 7.0, 0.7],
      ],
    ];
    for (const plume of crestPlumes) {
      draw.rod(plume, (x, y, z) => {
        if (y >= 49 || z <= 6.5) return PAL.emeraldBright;
        return hash3(x, y, z) > 0.45 ? PAL.yellowBright : PAL.yellowMain;
      });
    }

    // Glossy dark parakeet eyes framed by pale eye-ring
    for (const s of [-1, 1]) {
      draw.point(s * 4, 40, 13, PAL.eyeRing, 'eye_cornea');
      draw.point(s * 4, 38, 13, PAL.eyeRing, 'eye_cornea');
      draw.point(s * 4, 39, 12, PAL.eyeRing, 'eye_cornea');
      draw.point(s * 4, 39, 14, PAL.eyeRing, 'eye_cornea');
      draw.rod([[s * 4.2, 39, 13, 1.1], [s * 4.8, 39, 13, 0.9]], PAL.eyePupil);
      draw.point(s * 5, 39, 14, PAL.eyeGlint, 'eye_cornea');
    }
  });

  // 4. JAW (articulated curved lower parrot beak & interior-only tongue)
  part('jaw', 'head', hinge, [-5, 30, hinge[2]], [5, 38, 22], (draw) => {
    draw.rod([[-1.5, hinge[1], hinge[2], 1.4], [1.5, hinge[1], hinge[2], 1.4]], PAL.yellowGold);
    draw.loft(head, hinge[2] + 2, 21, (x, y, z, ny, nx) => {
      if (y >= 36) return null;
      return shadeParakeetHead(x, y, z, ny, nx);
    });
  });

  // 5-12. MANDATORY 4-SEGMENT FOLDED WINGS (wing_{L,R}_shoulder -> inner -> wrist -> tip)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    const xPad = (a, b) => (s < 0 ? [-b, -a] : [a, b]);

    // Segment 1: wing_{L,R}_shoulder (emerald lesser coverts anchored cleanly to torso flank)
    const [sx0, sx1] = xPad(4, 11);
    part(`wing_${side}_shoulder`, 'torso', [s * 6, 26, 3], [sx0, 20, -4], [sx1, 31, 8], (draw) => {
      fillEllipsoid(draw, s * 7.2, 25.8, 2.0, 2.8, 4.2, 4.6, (x, y, z) => {
        const h = hash3(x, y, z);
        if (y > 27) return h > 0.5 ? PAL.emeraldBright : PAL.emeraldMain;
        return h > 0.55 ? PAL.tealBright : PAL.emeraldMain;
      });
    });

    // Segment 2: wing_{L,R}_inner (teal & yellow-scalloped secondary coverts)
    const [ix0, ix1] = xPad(5, 13);
    part(`wing_${side}_inner`, `wing_${side}_shoulder`, [s * 8, 24, -1], [ix0, 15, -10], [ix1, 29, 4], (draw) => {
      // Hinge overlap plug into shoulder
      fillEllipsoid(draw, s * 7.8, 24.4, -0.5, 2.2, 3.2, 3.0, PAL.emeraldDeep);
      // Chorded feather blade sweeping backward-downward along torso side
      for (let z = -9; z <= 2; z++) {
        const t = (2 - z) / 11;
        const yTop = Math.round(27.5 - t * 6.0);
        const yBot = Math.round(21.0 - t * 5.2);
        const xCenter = s * (8.4 + Math.sin(t * Math.PI) * 1.1);
        for (let y = yBot; y <= yTop; y++) {
          for (let dx = -1; dx <= 1; dx++) {
            const x = Math.round(xCenter) + dx;
            const scallop = (y + z) % 3 === 0 && y < yTop - 1;
            const col = scallop ? PAL.yellowMain : y > yTop - 2 ? PAL.emeraldMain : PAL.tealMain;
            draw.point(x, y, z, col);
          }
        }
      }
    });

    // Segment 3: wing_{L,R}_wrist (alula fold & dark teal-slate secondary flight feathers)
    const [wx0, wx1] = xPad(5, 13);
    part(`wing_${side}_wrist`, `wing_${side}_inner`, [s * 9, 20, -7], [wx0, 11, -17], [wx1, 24, -3], (draw) => {
      fillEllipsoid(draw, s * 8.8, 20.2, -6.8, 2.0, 2.8, 2.6, PAL.tealDeep);
      for (let z = -16; z <= -5; z++) {
        const t = (-5 - z) / 11;
        const yTop = Math.round(22.2 - t * 6.0);
        const yBot = Math.round(16.6 - t * 4.8);
        const xCenter = s * (8.6 - t * 1.4);
        for (let y = yBot; y <= yTop; y++) {
          for (let dx = -1; dx <= 1; dx++) {
            const x = Math.round(xCenter) + dx;
            const isEdge = y === yBot || y === yBot + 1;
            const col = isEdge ? PAL.yellowGold : y > yTop - 2 ? PAL.tealBright : PAL.pinionTeal;
            draw.point(x, y, z, col);
          }
        }
      }
    });

    // Segment 4: wing_{L,R}_tip (tapered dark primary pinions crossing neatly over the rump)
    const [tx0, tx1] = xPad(2, 11);
    part(`wing_${side}_tip`, `wing_${side}_wrist`, [s * 7, 15, -14], [tx0, 8, -24], [tx1, 19, -11], (draw) => {
      fillEllipsoid(draw, s * 7.2, 15.2, -13.8, 1.8, 2.2, 2.2, PAL.pinionTeal);
      for (let z = -23; z <= -13; z++) {
        const t = (-13 - z) / 10;
        const yTop = Math.round(16.8 - t * 5.2);
        const yBot = Math.round(13.2 - t * 4.4);
        const xCenter = s * (7.2 - t * 3.4);
        const halfThick = t > 0.65 ? 0 : 1;
        for (let y = yBot; y <= yTop; y++) {
          for (let dx = -halfThick; dx <= halfThick; dx++) {
            const x = Math.round(xCenter) + dx;
            const col = t > 0.55 ? PAL.pinionDark : y === yTop ? PAL.tealMain : PAL.pinionTeal;
            draw.point(x, y, z, col);
          }
        }
      }
    });
  }

  // 13-14. LONG TAPERED GRADUATED TAIL FEATHERS (tail_0 -> tail_1, staying cleanly above y = 3)
  part('tail_0', 'torso', [0, 15, -13], [-6, 10, -23], [6, 20, plugTailTorso.to + 1], (draw) => {
    plugTailTorso.draw(draw.loft, PAL.emeraldDeep);
    draw.loft(tail, -22, -13, (x, y, z) => {
      const h = hash3(x, y, z);
      if (Math.abs(x) >= 2) return PAL.tealMain;
      return h > 0.5 ? PAL.emeraldBright : PAL.emeraldMain;
    });
  });

  part('tail_1', 'tail_0', [0, 12, -21], [-5, 4, -36], [5, 15, -18], (draw) => {
    // Socket overlap into tail_0
    draw.loft(tail, -34, -19, (x, y, z) => {
      if (z <= -30) return PAL.yellowMain;
      if (Math.abs(x) === 0) return z <= -25 ? PAL.tealBright : PAL.emeraldBright;
      return PAL.pinionTeal;
    });
    // Central elongated streamer feather tip
    draw.rod(
      [
        [0, 6.8, -33.5, 0.9],
        [0, 5.2, -35.5, 0.7],
      ],
      PAL.yellowBright,
    );
  });

  // 15-20. ZYGODACTYL GRIPPING FEET (leg_{L,R}_upper -> leg_{L,R}_lower -> foot_{L,R}, grounded at y = 0)
  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const xLeg = s * 3.5;
    const zLeg = -0.5;
    const cx = Math.round(xLeg);
    const cz = Math.round(zLeg);

    // Feathered emerald drumstick thigh
    part(
      `leg_${side}_upper`,
      'torso',
      [xLeg, 15, zLeg],
      [cx - 4, 8, cz - 4],
      [cx + 4, 21, cz + 4],
      (draw) => {
        fillEllipsoid(draw, xLeg, 15.2, zLeg, 2.6, 3.6, 2.8, (x, y, z) =>
          hash3(x, y, z) > 0.5 ? PAL.emeraldMain : PAL.emeraldDeep,
        );
        draw.rod(
          [
            [xLeg, 14.5, zLeg, 1.8],
            [xLeg, 10.0, zLeg - 0.5, 1.35],
          ],
          (x, y) => (y >= 11.5 ? PAL.emeraldDeep : PAL.legScale),
        );
      },
    );

    // Slender scaly tarsus (with tiny brass companion ankle ring on right leg)
    part(
      `leg_${side}_lower`,
      `leg_${side}_upper`,
      [xLeg, 10, zLeg - 0.5],
      [cx - 3, 2, cz - 3],
      [cx + 3, 12, cz + 3],
      (draw) => {
        draw.rod(
          [
            [xLeg, 10.6, zLeg - 0.5, 1.25],
            [xLeg, 6.2, zLeg, 1.1],
            [xLeg, 2.6, zLeg + 0.3, 1.2],
          ],
          (x, y, z) => {
            if (side === 'R' && y >= 5 && y <= 6) {
              return (x + z) % 2 === 0 ? PAL.brassGlint : PAL.brassRing;
            }
            return hash3(x, y, z) > 0.55 ? PAL.legLight : PAL.legScale;
          },
        );
      },
    );

    // Zygodactyl gripping foot: 2 splayed forward toes + 2 splayed backward toes flush at y = 0
    part(
      `foot_${side}`,
      `leg_${side}_lower`,
      [xLeg, 2, zLeg + 0.3],
      [cx - 4, 0, cz - 5],
      [cx + 4, 4, cz + 6],
      (draw) => {
        // Central ankle pad at y = 0..2
        for (let y = 0; y <= 2; y++) {
          for (let dx = -1; dx <= 1; dx++) {
            for (let dz = -1; dz <= 1; dz++) {
              draw.point(cx + dx, y, cz + dz, y === 2 ? PAL.legLight : PAL.legScale);
            }
          }
        }
        // Two forward splayed toes (inner & outer) flush at y = 0..1 with dark curved claw tips
        const toes = [
          // Forward outer toe
          [[cx + s, 1, cz + 1], [cx + s, 0, cz + 2], [cx + s * 2, 0, cz + 3], [cx + s * 2, 0, cz + 4]],
          // Forward inner toe
          [[cx - s, 1, cz + 1], [cx - s, 0, cz + 2], [cx - s, 0, cz + 3], [cx - s, 0, cz + 4]],
          // Backward outer toe (zygodactyl rear grip)
          [[cx + s, 1, cz - 1], [cx + s, 0, cz - 2], [cx + s * 2, 0, cz - 3], [cx + s * 2, 0, cz - 4]],
          // Backward inner toe (zygodactyl rear grip)
          [[cx - s, 1, cz - 1], [cx - s, 0, cz - 2], [cx - s, 0, cz - 3]],
        ];
        for (const toe of toes) {
          for (let i = 0; i < toe.length; i++) {
            const [tx, ty, tz] = toe[i];
            const isClaw = i === toe.length - 1;
            draw.point(tx, ty, tz, isClaw ? PAL.clawDark : PAL.legScale);
            if (!isClaw && ty === 0) {
              draw.point(tx, 1, tz, PAL.legLight);
            }
          }
        }
      },
    );
  }

  const handle = kernel.complete();
  handle.lodLevel = ctx.lodLevel ?? 0;
  handle.lodStep = lodStep;
  return wrapParakeetWalkGait(handle);
}

function toJointMap(src) {
  if (!Array.isArray(src)) return src;
  const map = Object.create(null);
  for (const j of src) map[j.name] = j;
  return map;
}

function applyParakeetWalkGait(joints, t, clip) {
  const key = typeof clip === 'string' ? clip : 'idle';
  if (key === 'sleep') {
    const breath = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 * 0.45);
    const touched = [];
    const touch = (name) => {
      const j = joints[name];
      if (j) touched.push(j);
      return j;
    };
    const torso = touch('torso');
    if (torso) {
      torso.position.y = torso.pivotLocal.y - 0.008 + 0.006 * breath;
      torso.rotation.x = 0.12 + 0.04 * breath;
    }
    const neck = touch('neck_0');
    if (neck) neck.rotation.x = 0.18 + 0.05 * breath;
    const head = touch('head');
    if (head) {
      head.rotation.x = 0.22 + 0.04 * breath;
      head.rotation.y = 0.18 * Math.sin(t * Math.PI * 2 * 0.15);
    }
    const tail0 = touch('tail_0');
    if (tail0) tail0.rotation.x = -0.06 - 0.04 * breath;
    for (const j of touched) commitJoint(j);
    return;
  }
  if (key !== 'walk' && key !== 'run' && key !== 'prowl' && key !== 'backstep') return;
  const speed = key === 'run' ? 1.55 : key === 'prowl' ? 0.68 : key === 'backstep' ? -0.75 : 1.0;
  const amp = key === 'prowl' ? 0.65 : key === 'run' ? 1.2 : 1.0;
  const phi = t * Math.PI * 2 * MOTION_PROFILE.strideHz * speed + 4.65;
  const s = Math.sin(phi);
  const bob = Math.abs(Math.sin(phi));
  const nod = Math.sin(phi * 2 + 0.35);
  const touched = [];
  const touch = (name) => {
    const j = joints[name];
    if (j) touched.push(j);
    return j;
  };
  const torso = touch('torso');
  if (torso) {
    torso.position.y = torso.pivotLocal.y + (0.008 + 0.022 * bob) * amp;
    torso.rotation.x = (0.06 + 0.08 * bob) * amp;
    torso.rotation.z = -0.14 * s * amp;
    torso.rotation.y = -0.10 * s * amp;
  }
  const neck = touch('neck_0');
  if (neck) neck.rotation.x = (0.10 + 0.24 * nod) * amp;
  const head = touch('head');
  if (head) {
    head.rotation.x = (-0.06 - 0.16 * nod) * amp;
    head.rotation.z = -0.12 * s * amp;
  }
  const tail0 = touch('tail_0');
  if (tail0) {
    tail0.rotation.x = -0.20 * nod * amp;
    tail0.rotation.y = 0.22 * s * amp;
  }
  const tail1 = touch('tail_1');
  if (tail1) {
    tail1.rotation.x = -0.24 * Math.sin(phi * 2 - 0.2) * amp;
    tail1.rotation.y = 0.28 * Math.sin(phi - 0.45) * amp;
  }
  for (const [side, dir] of [['L', 1], ['R', -1]]) {
    const swing = s * dir;
    const lift = Math.max(0, swing);
    const up = touch(`leg_${side}_upper`);
    const lo = touch(`leg_${side}_lower`);
    const ft = touch(`foot_${side}`);
    if (up) up.rotation.x = (-0.64 * lift + 0.38 * Math.max(0, -swing)) * amp;
    if (lo) lo.rotation.x = -0.80 * lift * amp;
    if (ft) ft.rotation.x = -0.20 * lift * amp - (up ? up.rotation.x * 0.5 : 0);
    const ws = touch(`wing_${side}_shoulder`);
    if (ws) ws.rotation.z += (side === 'L' ? -1 : 1) * 0.16 * bob * amp;
  }
  for (const j of touched) commitJoint(j);
}

function wrapParakeetWalkGait(handle) {
  const baseAnimate = handle.animate.bind(handle);
  const baseBindMotion = handle.bindMotion.bind(handle);
  handle.animate = function animateParakeet(t, clip = 'idle', params) {
    const res = baseAnimate(t, clip, params);
    if (res === false) return false;
    applyParakeetWalkGait(handle.joints, t, clip);
    return res;
  };
  handle.bindMotion = function bindParakeetMotion(group, dna, instanceId) {
    const driver = baseBindMotion(group, dna, instanceId);
    const baseUpdate = driver.update.bind(driver);
    const jmap = toJointMap(driver.handle.joints);
    driver.update = function updateParakeet(t, clip = 'idle', params) {
      const res = baseUpdate(t, clip, params);
      if (res === false) return false;
      applyParakeetWalkGait(jmap, t, clip);
      return res;
    };
    return driver;
  };
  return handle;
}

function _w7b_orig_buildVisual(ctx = {}) {
  const handle = buildParakeetRig(ASSET_ID, ctx);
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

function _w7b_orig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

function _w7b_orig_build(ctx = {}) {
  return buildVisual(ctx);
}

const PARAKEET_ARCHETYPE_INSTANCE = new ArticulatedCreatureSculptBase({
  id: ASSET_ID,
  name: '长尾鹦鹉',
  nameEn: 'Crested Long-Tailed Parakeet',
  rigCategory: 'avian',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildParakeetRig(ASSET_ID, {
      lodLevel: 0,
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
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  id: ASSET_ID,
  itemId: ITEM_ID,
  packId: PACK_ID,
  name: '长尾鹦鹉',
  nameEn: 'Crested Long-Tailed Parakeet',
  lore: '南洋港市与船舱常见的聪慧长尾鹦鹉，翠绿青碧羽衣配明黄羽冠与脸颊橘斑，勾喙灵动、尾羽修长渐变，对趾利爪稳抓枝头，右踝套有精巧黄铜脚环。',
  category: 'pets',
  subCategory: 'avian_companion',
  domain: 'pets',
  baseClass: 'ArticulatedCreatureSculptBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  worldSize: Object.freeze({ w: 0.27, h: 0.41, d: 0.49 }),
  tags: Object.freeze(['pet', 'companion', 'avian', 'parakeet', 'parrot', 'crested', 'winged', 'zygodactyl']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 112,
    maxPrimitives: 164,
    sharedMaterialKeys: Object.freeze(['feather', 'plaster', 'brass', 'scale', 'skin_living', 'eye_cornea', 'eyelid_skin']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'avian',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'crested_parakeet',
  }),
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT,
  polymorphicInstance: PARAKEET_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
