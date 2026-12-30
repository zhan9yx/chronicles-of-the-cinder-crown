/**
 * @file src/content/packs/cultures/clockwork_grand_orrery_foundry/p3f_tame_ferret_pocket_companion.js
 * Session 5 Phase 3 (Wave P3F26 / Seat neon04) standalone Creature V3.2 module:
 * `c4_cw_pet_tame_ferret_pocket_companion` (pack_c4_culture_clockwork_grand_orrery_foundry).
 *
 * Tame Ferret Pocket Companion (白鼬):
 * - Lithe, slender artificer's pocket-companion stoat/ferret sculpted with
 *   continuous `axialProfile` + `loft` + `loftSocketPlug`: silky creamy-white
 *   fur with soft pale butter-yellow dorsal shading, a slim leather collar
 *   fitted with a tiny gleaming brass bell around the agile 2-segment neck
 *   (`neck_0` -> `neck_1`), petite rounded head with small pink-lined ears
 *   (`ear_L`, `ear_R`), soft pink nose tip, delicate whiskers, articulated
 *   `oralSculpt` jaw with tiny mustelid teeth and tongue (`oral: mouth.meta`),
 *   and a long flexible 3-segment tail (`tail_0` -> `tail_1` -> `tail_2`)
 *   ending in a crisp ink-black ermine tip.
 * - Nimble short 3-segment limbs (`leg_{FL,FR,BL,BR}_upper` -> `_lower` ->
 *   `hoof_{FL,FR,BL,BR}`) terminating in 4-toed clawed paws grounded strictly
 *   flush at y = 0, wired with `JointConstraints` and `motionFit`
 *   (`preset: 'plantigrade'`, `muzzle` anchor) for `graze`, `prowl`,
 *   `attack_bite`, and `attack_pounce`.
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, loftSocketPlug, sculptor } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { NaturalFaunaSizeTierArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "mustelid_otter",
  archetype: "digitigrade_predator",
  intelligenceTier: "Medium",
  dignityTier: "MischievousSocial",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.01,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#4e4036",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.25,
      eyeGlowHex: "#f0bc4a",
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
        -0.06,
        0.02,
        0.04
      ],
      "max": [
        -0.04,
        0.04,
        0.06
      ]
    },
    "center": [
      -0.05,
      0.03,
      0.05
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.01,
    "pupilShape": "Round",
    "irisHex": "#f0bc4a",
    "eyelidHex": "#ded4c3",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0bc4a",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.05,
        0.02,
        0.04
      ],
      "max": [
        0.07,
        0.04,
        0.06
      ]
    },
    "center": [
      0.06,
      0.03,
      0.05
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.01,
    "pupilShape": "Round",
    "irisHex": "#f0bc4a",
    "eyelidHex": "#ded4c3",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0bc4a",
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


export const ASSET_ID = 'c4_cw_pet_tame_ferret_pocket_companion';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c4_culture_clockwork_grand_orrery_foundry';
export const VOXEL_SIZE = 0.01;

export const EYE_PROFILE = Object.freeze({
  pupilShape: "Round",
  nocturnalDilate: 0.3,
  nightGlow: 0.15,
  moodTint: "natural_amber",
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.06, 0.01, 0.04]),
      max: Object.freeze([-0.03, 0.05, 0.06]),
    }),
    center: Object.freeze([-0.05, 0.03, 0.05]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.01,
    pupilShape: 'Round',
    irisHex: '#b82430',
    eyelidHex: '#ded4c3',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.04, 0.01, 0.04]),
      max: Object.freeze([0.07, 0.05, 0.06]),
    }),
    center: Object.freeze([0.06, 0.03, 0.05]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.01,
    pupilShape: 'Round',
    irisHex: '#b82430',
    eyelidHex: '#ded4c3',
    nocturnal: false,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;

export const eyeProfile = EYE_PROFILE;

export const motionProfile = Object.freeze({
  intelligenceTier: "Low",
  attackStyle: "nimble_stab",
  emergentActions: Object.freeze(["paw_lick_groom", "dust_bathe", "sun_bask", "doze", "sleep", "flee_panic"]),
  eyeProfile: EYE_PROFILE,
  anatomicalPreset: 'plantigrade',
  bendSign: -1,
  eyeSockets: EYE_SOCKETS,

  archetype: 'quadruped',
  idle: 'prowl',
  strideHz: 1.68,
  breathHz: 0.46,
  breath: 0.01,
  sway: 0.088,
  counter: 0.072,
  curiosity: 0.26,
  tailLag: 0.72,
  crestLag: 0.24,
});

// Strictly whitelisted from CreatureActions.actionNames
export const availableActions = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'prowl',
  'attack_bite',
  'attack_pounce',
  'hit_flinch',
  'graze',
  'sleep',
  'death',
]);

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Nimble clawed paw pivot sits at y = 4 voxels (0.04m); pads & claws rest strictly flush at y = 0.
// Head pivot sits at [0, 23, 30]; pink nose tip sits at [0, 22, 43] -> local [0, -1, 13] vox.
export const motionFit = Object.freeze({
  version: 1,
  preset: 'plantigrade',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -1 * VOXEL_SIZE, 13 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const PAL = Object.freeze({
  // Silky creamy-white winter ferret fur with soft butter-yellow dorsal warmth
  furPure: 0xfffdf8,
  furCream: 0xfaf3e3,
  furIvory: 0xf3e8ce,
  furButter: 0xead8b0,
  furWarmCream: 0xe2cc9e,
  // Crisp ink-black stoat/ferret tail tip
  tailCharcoal: 0x26262b,
  tailInk: 0x15151a,
  // Slim artificer leather collar & tiny gleaming brass bell
  collarLeather: 0x6b3f23,
  collarDark: 0x472815,
  brassGold: 0xd99b26,
  brassBright: 0xfacc15,
  // Pink nose, inner ears, soft paw pads & whiskers
  nosePink: 0xf4a3b0,
  noseTip: 0xe68496,
  earInnerPink: 0xf6c1cb,
  pawPadPink: 0xe9a3af,
  clawIvory: 0xd6d3d1,
  whiskerIvory: 0xf8f5ee,
  // Bright dark bead eyes
  eyeDark: 0x111118,
  eyeRuby: 0x3b1822,
  eyeGlint: 0xffffff,
  // Oral cavity, sharp mustelid teeth & pink tongue
  palate: 0x9c4654,
  gum: 0x2e2420,
  tongue: 0xeb92a0,
  toothWhite: 0xffffff,
});

function hash3(x, y, z) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

// Silky creamy-white ferret fur with warm pale butter-yellow shading along the dorsal ridge
function shadeFerretCoat(x, y, z, ny = 0, nx = 0) {
  const n = hash3(x, y, z);
  if (ny < -0.35) {
    return n > 0.45 ? PAL.furPure : PAL.furCream;
  }
  // Soft pale butter-yellow warmth along the upper back
  if (ny > 0.58 && Math.abs(nx) < 0.55) {
    return n > 0.52 ? PAL.furWarmCream : PAL.furButter;
  }
  if (ny > 0.25) {
    return n > 0.55 ? PAL.furButter : PAL.furIvory;
  }
  return n > 0.5 ? PAL.furCream : PAL.furIvory;
}

function shadeFerretHead(x, y, z, ny = 0) {
  const n = hash3(x, y, z);
  // Compact 2-voxel-tall pink button nose at snout tip
  if (z >= 42 && Math.abs(x) <= 1 && y >= 22 && y <= 23) {
    return z >= 43 ? PAL.noseTip : PAL.nosePink;
  }
  if (ny < -0.32) return PAL.furPure;
  if (ny > 0.55 && z <= 34) return n > 0.5 ? PAL.furButter : PAL.furIvory;
  return n > 0.5 ? PAL.furCream : PAL.furPure;
}

function shadeFerretLeg(x, y, z) {
  const n = hash3(x, y, z);
  if (y <= 4) return PAL.furPure;
  return n > 0.5 ? PAL.furCream : PAL.furIvory;
}

function shadeFerretTail(x, y, z, ny = 0) {
  const n = hash3(x, y, z);
  // Crisp ink-black stoat tail tip for z <= -46
  if (z <= -48) {
    return n > 0.55 ? PAL.tailCharcoal : PAL.tailInk;
  }
  if (z <= -45) {
    return (x + y + z) % 2 === 0 ? PAL.tailCharcoal : PAL.furIvory;
  }
  if (ny > 0.5) return n > 0.5 ? PAL.furButter : PAL.furIvory;
  return n > 0.5 ? PAL.furCream : PAL.furPure;
}

// Slender, flexible elongated ferret trunk with subtle mustelid spinal arch (z = -24..+22)
const TRUNK_PROFILE = axialProfile([
  [-24, 14.8, 4.4, 4.2],
  [-18, 15.8, 6.8, 6.2],
  [-10, 16.6, 7.8, 6.8],
  [-2, 16.8, 8.0, 7.0],
  [8, 16.6, 7.6, 6.8],
  [16, 17.2, 6.8, 6.4],
  [20, 18.0, 5.8, 5.6],
  [22, 18.5, 5.2, 5.0],
]);

// Lithe slender ferret neck arching smoothly forward and upward (z = 12..34)
const NECK_PROFILE = axialProfile([
  [12, 17.4, 6.6, 6.2],
  [18, 18.6, 6.0, 5.8],
  [24, 20.2, 5.6, 5.6],
  [30, 21.8, 5.4, 5.4],
  [34, 22.8, 5.2, 5.2],
]);

// Petite rounded ferret skull with compact dainty muzzle & pink button nose (z = 22..43)
const HEAD_PROFILE = axialProfile([
  [22, 23.2, 5.2, 5.0],
  [26, 24.0, 6.2, 5.6],
  [30, 24.2, 6.8, 5.8],
  [34, 23.8, 6.2, 5.2],
  [38, 22.8, 4.8, 4.2],
  [41, 22.2, 3.2, 2.8],
  [43, 21.8, 1.8, 1.8],
]);

// Long silky 3-segment ferret tail tapering into an ink-black tip (z = -60..-16)
const TAIL_PROFILE = axialProfile([
  [-60, 7.4, 1.4, 1.4],
  [-52, 8.8, 2.2, 2.2],
  [-42, 10.6, 3.0, 2.8],
  [-32, 12.6, 3.8, 3.6],
  [-24, 14.2, 4.6, 4.4],
  [-16, 15.2, 5.4, 5.0],
]);

function buildJointLimits() {
  return {
    torso: jointLimits('torso', false, { rx: [-0.2, 0.2], ry: [-0.28, 0.28], rz: [-0.14, 0.14], bend: 0.28 }),
    neck_0: jointLimits('neck_0', false, { rx: [-0.34, 0.54], ry: [-0.4, 0.4], rz: [-0.2, 0.2], bend: 0.42 }),
    neck_1: jointLimits('neck_1', false, { rx: [-0.32, 0.52], ry: [-0.4, 0.4], rz: [-0.2, 0.2], bend: 0.4 }),
    head: jointLimits('head', false, { rx: [-0.3, 0.48], ry: [-0.42, 0.42], rz: [-0.22, 0.22], bend: 0.4 }),
    jaw: jointLimits('jaw', false, { rx: [0, 0.68], ry: [0, 0], rz: [0, 0] }),
    tail_0: jointLimits('tail_0', false, { rx: [-0.28, 0.28], ry: [-0.44, 0.44], rz: [-0.18, 0.18], bend: 0.44 }),
    tail_1: jointLimits('tail_1', false, { rx: [-0.3, 0.3], ry: [-0.48, 0.48], rz: [-0.18, 0.18], bend: 0.48 }),
    tail_2: jointLimits('tail_2', false, { rx: [-0.32, 0.32], ry: [-0.52, 0.52], rz: [-0.2, 0.2], bend: 0.52 }),
    leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.56, 0.62], ry: [-0.22, 0.22], rz: [-0.2, 0.2], bend: 0.48 }),
    leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 0.72], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.5 }),
    hoof_FL: jointLimits('hoof_FL', false, { rx: [-0.42, 0.42], ry: [-0.14, 0.14], rz: [-0.14, 0.14], bend: 0.38 }),
    leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.56, 0.62], ry: [-0.22, 0.22], rz: [-0.2, 0.2], bend: 0.48 }),
    leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 0.72], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.5 }),
    hoof_FR: jointLimits('hoof_FR', false, { rx: [-0.42, 0.42], ry: [-0.14, 0.14], rz: [-0.14, 0.14], bend: 0.38 }),
    leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.56, 0.6], ry: [-0.22, 0.22], rz: [-0.2, 0.2], bend: 0.48 }),
    leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.68, 0], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.5 }),
    hoof_BL: jointLimits('hoof_BL', false, { rx: [-0.42, 0.42], ry: [-0.14, 0.14], rz: [-0.14, 0.14], bend: 0.38 }),
    leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.56, 0.6], ry: [-0.22, 0.22], rz: [-0.2, 0.2], bend: 0.48 }),
    leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.68, 0], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.5 }),
    hoof_BR: jointLimits('hoof_BR', false, { rx: [-0.42, 0.42], ry: [-0.14, 0.14], rz: [-0.14, 0.14], bend: 0.38 }),
  };
}

function buildFerretRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const rigCtx = { ...ctx, lodLevel };

  // Articulated compact ferret oral cavity tucked cleanly inside the petite muzzle
  const hinge = [0, 21, 33];
  const mouth = oralSculpt(HEAD_PROFILE, {
    hinge,
    lip: () => 21.0,
    tip: 42,
    skin: shadeFerretHead,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });
  const isOralInner = (c) => c === PAL.gum || c === PAL.palate || c === PAL.tongue || c === mouth.meta.throat;
  const shadeUpperHead = (x, y, z, v, u, depth) => {
    const c = mouth.upper(x, y, z, v, u, depth);
    if (c === null) return null;
    if (isOralInner(c) && (Math.abs(u) > 0.46 || z >= 40 || z <= 38)) return shadeFerretHead(x, y, z, v);
    return c;
  };
  const shadeLowerJaw = (x, y, z, v, u, depth) => {
    const c = mouth.lower(x, y, z, v, u, depth);
    if (c === null) return null;
    if (isOralInner(c) && (Math.abs(u) > 0.46 || z >= 40 || z <= 38)) return PAL.furPure;
    return c;
  };

  const torsoPlug = loftSocketPlug(TRUNK_PROFILE, -2, -1, 0.28, 3);
  const neck0Plug = loftSocketPlug(NECK_PROFILE, 16, -1, 0.36, 3);
  const neck1Plug = loftSocketPlug(NECK_PROFILE, 24, -1, 0.36, 3);
  const headPlug = loftSocketPlug(HEAD_PROFILE, 30, -1, 0.4, 3);
  const tail0Plug = loftSocketPlug(TAIL_PROFILE, -24, 1, 0.44, 3);
  const tail1Plug = loftSocketPlug(TAIL_PROFILE, -36, 1, 0.48, 3);
  const tail2Plug = loftSocketPlug(TAIL_PROFILE, -48, 1, 0.52, 3);

  const model = rig(id, VOXEL_SIZE, 'quadruped', rigCtx, {
    oral: { ...mouth.meta, back: 35, tip: 42 },
    limits: buildJointLimits(),
    motionFit,
    motionProfile,
    availableActions,
    lodStep: 2,
  });
  const _origBone = model.bone.bind(model);
  model.bone = (boneName, parentName, pivot, dims, origin, drawFn) => {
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
        for (let z = 37; z <= 39; z++) {
          for (let x = -2; x <= 2; x++) {
            const ax = Math.abs(x);
            const yTop = 22 - (ax === 0 ? 3 : ax === 1 ? 1 : 0);
            for (let y = yTop + 1; y <= 24; y++) clearSem(x, y, z);
            stampSem(x, yTop, z, ax <= 1 ? PAL.tongue : PAL.furCream, 1);
            stampSem(x, yTop - 1, z, PAL.furCream, 1);
            if (ax === 0) stampSem(0, 18, z, PAL.furCream, 1);
          }
        }
        for (let x = -1; x <= 1; x++) {
          stampSem(x, 19, 40, PAL.furCream, 1);
          stampSem(x, 18, 40, PAL.furCream, 1);
        }
        return;
      }
      // Sealed throat & interior arched upper palate vault (strictly inside closed snout)
      for (let z = 33; z <= 35; z++) {
        for (let x = -2; x <= 2; x++) {
          for (let y = 19; y <= 23; y++) stampSem(x, y, z, mouth.meta.throat, 1);
          stampSem(x, 18, z, PAL.furCream, 1);
        }
        for (const sx of [-3, 3]) {
          for (let y = 18; y <= 22; y++) stampSem(sx, y, z, PAL.furCream, 1);
        }
      }
      for (let z = 37; z <= 39; z++) {
        for (let x = -2; x <= 2; x++) {
          const ax = Math.abs(x);
          const yRoof = 22 + (ax === 0 ? 3 : ax === 1 ? 1 : 0);
          for (let y = 20; y < yRoof; y++) clearSem(x, y, z);
          stampSem(x, yRoof, z, ax <= 1 ? PAL.palate : PAL.furCream, 1);
        }
      }
      for (let z = 37; z <= 42; z++) clearSem(0, 21, z);
      // Option B recessed eye socket cavity + solid dark backing
      for (const _es of [-1, 1]) {
        for (let _oy = 0; _oy <= 1; _oy++) {
          for (let _oz = 0; _oz <= 1; _oz++) {
            for (let _ox = 0; _ox <= 1; _ox++) clearSem(_es * (5 + _ox), 25 + _oy, 34 + _oz);
            stampSem(_es * 4, 25 + _oy, 34 + _oz, 0x111014, 1);
          }
          stampSem(_es * 5, 25 + _oy, 33, 0x111014, 1);
        }
      }
        for (const s of [-1, 1]) {
          const ex = s * 5;
          for (let ox = 0; ox <= 1; ox++) {
            for (let oy = 0; oy <= 1; oy++) {
              for (let oz = 0; oz <= 1; oz++) {
                const isCatchlight = oy === 1 && oz === 1;
                const isPupil = oy === 0 && oz === 1;
                const eyeCol = isCatchlight ? 0xf5f7fa : (isPupil ? 0x161012 : (oy === 1 ? 0xf4c44a : 0xeab63e));
                stampSem(ex + s * ox, 25 + oy, 34 + oz, eyeCol, 'eye_cornea');
              }
            }
          }
          for (let ox = -1; ox <= 1; ox++) {
            for (let oz = 0; oz <= 1; oz++) {
              stampSem(ex + ox, 25 + 2, 34 + oz, 0xded4c3, 'eyelid_skin');
              stampSem(ex + ox, 25 - 1, 34 + oz, 0xded4c3, 'eyelid_skin');
            }
          }
        }
    });
  };


  const _lutOrigBone = model.bone.bind(model);
const _lutPrimary = (name) => {
  return 'fur';
};
const _lutHex = Object.freeze({
  0xfffdf8: 'fur',
  0xfaf3e3: 'fur',
  0xf3e8ce: 'fur',
  0xead8b0: 'fur',
  0xe2cc9e: 'fur',
  0x26262b: 'fur',
  0x15151a: 'fur',
  0x6b3f23: 'fur',
  0x472815: 'fur',
  0xf8f5ee: 'fur',
  0xd99b26: 'brass',
  0xfacc15: 'brass',
  0xf4a3b0: 'skin_living',
  0xe68496: 'skin_living',
  0xf6c1cb: 'skin_living',
  0xe9a3af: 'skin_living',
  0x9c4654: 'skin_living',
  0x2e2420: 'skin_living',
  0xeb92a0: 'skin_living',
  0xd6d3d1: 'plaster',
  0xffffff: 'plaster',
});
const _lutResolve = (name, rgb, p) => {
  if (name.startsWith('hoof_') && rgb === 0xd6d3d1) return 'plaster';
  if (name.startsWith('hoof_') && rgb === 0xe9a3af) return 'skin_living';
  if (name.startsWith('hoof_') && rgb === 0xfffdf8) return 'fur';
  return _lutHex[rgb] || p;
};
const _lutBone = (name, parent, pivot, dims, pivotInGrid, sculptFn) => {
  if (typeof sculptFn !== 'function') return _lutOrigBone(name, parent, pivot, dims, pivotInGrid, sculptFn);
  return _lutOrigBone(name, parent, pivot, dims, pivotInGrid, (grid, ...rest) => {
    const _nm = String(name || '').toLowerCase();
    const _prim = _lutPrimary(_nm);
    grid.materialKeys = [_prim];
    grid._matIndexByKey = new Map([[_prim, 1]]);
    const _out = sculptFn(grid, ...rest);
    if (grid && grid.cells && typeof grid._resolveMatId === 'function') {
      const _cells = grid.cells;
      for (let _i = 0; _i < _cells.length; _i += 1) {
        const _v = _cells[_i];
        if (!_v) continue;
        const _curSlot = _v >>> 24;
        if (!_curSlot) continue;
        const _curKey = grid.materialKeys[_curSlot - 1];
        if (_curKey === 'eye_cornea' || _curKey === 'eyelid_skin') continue;
        const _rgb = _v & 0x00ffffff;
        const _key = _lutResolve(_nm, _rgb, _curKey || _prim);
        if (_key && _key !== _curKey) {
          const _slot = grid._resolveMatId(_key);
          _cells[_i] = ((_slot & 255) << 24) | _rgb;
        }
      }
    }
    return _out;
  });
};
model.bone = _lutBone;
  const part = sculptor(model);

  // 1. PELVIS (silky creamy-white hindquarters with warm butter-cream dorsal tint, z = -24..0)
  part('pelvis', 'root', [0, 16, -12], [-10, 7, -30], [10, 25, 8], (draw) => {
    draw.loft(TRUNK_PROFILE, -24, 0, shadeFerretCoat, { capStart: true, capEnd: true });
  });

  // 2. TORSO (lithe elongated ferret ribcage, z = -2..21)
  part('torso', 'pelvis', [0, 16, -2], [-10, 7, torsoPlug.from - 1], [10, 26, 23], (draw) => {
    torsoPlug.draw(draw.loft, () => PAL.furCream);
    draw.loft(TRUNK_PROFILE, -2, 21, shadeFerretCoat);
  });

  // 3. NECK_0 (slender lower neck fitted with slim leather artificer collar & gleaming brass bell, z = 16..25)
  part('neck_0', 'torso', [0, 18, 16], [-9, 9, neck0Plug.from - 1], [9, 28, 27], (draw) => {
    neck0Plug.draw(draw.loft, () => PAL.furCream);
    draw.loft(NECK_PROFILE, 16, 25, shadeFerretCoat);

    // Slim leather neck collar at z = 20..21 with brass buckle & tiny brass bell underneath
    const [yc, rx, ry] = NECK_PROFILE(20);
    for (let a = 0; a < 36; a++) {
      const ang = (a / 36) * Math.PI * 2;
      const cx = Math.round(Math.cos(ang) * (rx + 0.5));
      const cy = Math.round(yc + Math.sin(ang) * (ry + 0.5));
      const isBuckle = Math.abs(cx) <= 1 && cy > yc;
      draw.point(cx, cy, 20, isBuckle ? PAL.brassGold : PAL.collarLeather);
      draw.point(cx, cy, 21, isBuckle ? PAL.brassBright : PAL.collarDark);
    }
    // Tiny gleaming brass bell hanging cleanly beneath the collar at z = 20..22, y = 11..13
    for (let x = -1; x <= 1; x++) {
      for (let y = 11; y <= 13; y++) {
        for (let z = 20; z <= 22; z++) {
          if (Math.abs(x) + Math.abs(z - 21) <= 1) {
            draw.point(x, y, z, y === 12 ? PAL.brassBright : PAL.brassGold);
          }
        }
      }
    }
  });

  // 4. NECK_1 (agile upper ferret neck meeting the skull, z = 24..32)
  part('neck_1', 'neck_0', [0, 20, 24], [-8, 13, neck1Plug.from - 2], [8, 30, 40], (draw) => {
    neck1Plug.draw(draw.loft, () => PAL.furCream);
    draw.loft(NECK_PROFILE, 24, 32, shadeFerretCoat, { capStart: true, capEnd: true });
  });

  // 5. HEAD (petite rounded ferret skull, rounded ears, bright dark eyes, pink nose, delicate whiskers, tucked oral cavity)
  part('head', 'neck_1', [0, 23, 30], [-10, 16, headPlug.from - 1], [10, 34, 45], (draw) => {
    // Transverse cheek/jowl housing rod BEFORE headPlug & draw.loft
    draw.rod([[-5.0, 22.2, 31.5, 3.6], [5.0, 22.2, 31.5, 3.6]], () => PAL.furCream);
    headPlug.draw(draw.loft, () => PAL.furCream);
    draw.loft(HEAD_PROFILE, 24, 43, shadeUpperHead);

    // Short fine ivory cheek whiskers attached solidly (Option B eyes stamped by bone hook)
    for (const s of [-1, 1]) {
      draw.point(s * 4, 22, 39, PAL.whiskerIvory);
      draw.point(s * 5, 22, 39, PAL.whiskerIvory);
      draw.point(s * 5, 21, 38, PAL.whiskerIvory);
    }
    // Cute soft pink button nose tip
    draw.point(0, 22, 43, PAL.noseTip);
    draw.point(-1, 22, 42, PAL.nosePink);
    draw.point(0, 22, 42, PAL.nosePink);
    draw.point(1, 22, 42, PAL.nosePink);
    // Small rounded pink-lined ferret ears integrated into head to stay within draw-call budget
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 5.4, 27.8, 29.0, 2.0],
          [s * 6.8, 29.8, 28.4, 1.8],
          [s * 7.4, 30.8, 28.0, 1.3],
        ],
        (x, y, z) => (z >= 29 && Math.abs(x) >= 5.6 ? PAL.earInnerPink : PAL.furPure),
      );
    }
  });

  // 6. JAW (articulated compact lower jaw with neatly tucked teeth)
  part('jaw', 'head', hinge, [-7, 16, 31], [7, 24, 43], (draw) => {
    draw.loft(HEAD_PROFILE, 33, 42, shadeLowerJaw);
    for (const s of [-1, 1]) {
      for (const zf of [38, 40]) {
        draw.point(s * 2, 20, zf, PAL.toothWhite);
      }
    }
  });

  // 7-8. Ferret ears integrated into head bone above (saves 2 draw calls)

  // 9-11. LONG SILKY 3-SEGMENT FERRET TAIL WITH INK-BLACK ERMINE TIP (`tail_0` -> `tail_1` -> `tail_2`)
  part('tail_0', 'pelvis', [0, 15, -24], [-6, 8, -38], [6, 20, tail0Plug.to + 2], (draw) => {
    tail0Plug.draw(draw.loft, () => PAL.furCream);
    draw.loft(TAIL_PROFILE, -36, -24, shadeFerretTail);
  });

  part('tail_1', 'tail_0', [0, 12, -36], [-5, 6, -50], [5, 17, tail1Plug.to + 2], (draw) => {
    tail1Plug.draw(draw.loft, () => PAL.furCream);
    draw.loft(TAIL_PROFILE, -48, -36, shadeFerretTail);
  });

  part('tail_2', 'tail_1', [0, 10, -48], [-4, 4, -62], [4, 14, tail2Plug.to + 2], (draw) => {
    tail2Plug.draw(draw.loft, () => PAL.tailCharcoal);
    draw.loft(TAIL_PROFILE, -60, -48, shadeFerretTail);
  });

  // 12-23. FOUR NIMBLE SHORT FERRET LIMBS WITH 4-TOED PAWS FLUSH AT y = 0
  const legs = [
    ['FL', 'torso', -1, 10, 11],
    ['FR', 'torso', 1, 10, 11],
    ['BL', 'pelvis', -1, -13, -14],
    ['BR', 'pelvis', 1, -13, -14],
  ];

  for (const [idTag, parentBone, s, zHip, zFoot] of legs) {
    const xHip = s * 7;
    const xKnee = s * 8;
    const xFoot = s * 8;
    const xMin = Math.min(xHip, xFoot) - 4;
    const xMax = Math.max(xHip, xFoot) + 4;
    const zMin = Math.min(zHip, zFoot) - 5;
    const zMax = Math.max(zHip, zFoot) + 6;

    // Nimble upper ferret leg (y = 8..16)
    part(`leg_${idTag}_upper`, parentBone, [xHip, 14, zHip], [xMin, 6, zMin], [xMax, 18, zMax], (draw) => {
      draw.rod(
        [
          [xHip - s * 1, 15.0, zHip, 2.8],
          [xKnee, 10.5, zFoot, 2.4],
          [xKnee, 8.8, zFoot, 2.2],
        ],
        shadeFerretLeg,
      );
    });

    // Lower ferret forearm/shin descending to paw wrist/ankle (y = 3..10)
    part(`leg_${idTag}_lower`, `leg_${idTag}_upper`, [xKnee, 9, zFoot], [xMin, 2, zMin], [xMax, 12, zMax], (draw) => {
      draw.rod(
        [
          [xKnee, 10.0, zFoot, 2.2],
          [xFoot, 6.5, zFoot, 2.0],
          [xFoot, 4.0, zFoot, 1.9],
        ],
        shadeFerretLeg,
      );
    });

    // Cute nimble 4-toed ferret paw resting strictly flush at y = 0 (y = 0..5)
    part(`hoof_${idTag}`, `leg_${idTag}_lower`, [xFoot, 4, zFoot], [xMin, 0, zMin], [xMax, 6, zMax + 2], (draw) => {
      for (let y = 0; y <= 4; y++) {
        const r = y <= 1 ? 2.2 : 1.8;
        for (let dx = -2; dx <= 2; dx++) {
          for (let dz = -2; dz <= 2; dz++) {
            if (dx * dx + dz * dz <= r * r) {
              draw.point(xFoot + dx, y, zFoot + dz, y === 0 ? PAL.pawPadPink : PAL.furPure);
            }
          }
        }
      }
      // Four nimble toes with tiny ivory claws touching y = 0
      const toeOffsets = [
        [-1.8, 2.6],
        [-0.6, 3.2],
        [0.6, 3.2],
        [1.8, 2.6],
      ];
      for (const [tdx, tdz] of toeOffsets) {
        draw.rod(
          [
            [xFoot + tdx * 0.4, 1.6, zFoot + tdz * 0.4, 0.8],
            [xFoot + tdx * 0.9, 0.8, zFoot + tdz * 0.9, 0.7],
          ],
          () => PAL.furPure,
        );
        draw.point(Math.round(xFoot + tdx), 0, Math.round(zFoot + tdz), PAL.clawIvory);
      }
    });
  }

  const handle = model.complete();
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.lodStep = lodLevel >= 1 ? 2 : 1;
  handle.availableActions = availableActions;

  return handle;
}

function _w8aOrig_buildVisual(ctx = {}) {
  const handle = buildFerretRig(ASSET_ID, ctx);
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

function _w8aOrig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

function _w8aOrig_build(ctx = {}) {
  return buildVisual(ctx);
}

const FERRET_ARCHETYPE_INSTANCE = new NaturalFaunaSizeTierArchetypeBase({
  id: ASSET_ID,
  name: '白鼬',
  nameEn: 'Tame Ferret Pocket Companion',
  sizeTier: 'small_companion',
  rigCategory: 'quadruped',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildFerretRig(ASSET_ID, {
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

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  id: ASSET_ID,
  itemId: ITEM_ID,
  packId: PACK_ID,
  name: '白鼬',
  nameEn: 'Tame Ferret Pocket Companion',
  lore: '大天体铸造厂工匠随身驯养的袖珍白鼬伴侣，通体乳白丝滑绒毛配淡奶黄背影与墨黑尾尖，小巧粉耳、粉嫩鼻尖与颈间黄铜小铃铛皮革项圈，能灵巧钻入机巧缝隙寻回失落零件。',
  category: 'fauna',
  subCategory: 'pocket_companion_pet',
  domain: 'pets',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  worldSize: Object.freeze({ w: 0.24, h: 0.35, d: 1.18 }),
  tags: Object.freeze(['pet', 'companion', 'ferret', 'pocket_companion', 'clockwork_foundry']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 118,
    maxPrimitives: 160,
    sharedMaterialKeys: Object.freeze(['fur', 'brass', 'skin_living', 'plaster', 'eye_cornea', 'eyelid_skin']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'small_companion',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'tame_ferret_pocket_companion',
  }),
  motionProfile,
  availableActions,
  motionFit,
  polymorphicInstance: FERRET_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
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
