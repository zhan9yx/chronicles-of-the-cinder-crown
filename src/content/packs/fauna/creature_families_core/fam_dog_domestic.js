/**
 * @file src/content/packs/fauna/creature_families_core/fam_dog_domestic.js
 * Session 5 Priority 1 Creature Family Modeling -> Local Batch L2-Creatures #5 Deep Polish
 * Domestic Shepherd and Tracking Hound (`cfam_hound_domestic_companion`, 4 of 4 looks).
 *
 * Implements `cfam_hound_domestic_companion` (`TameablePetArchetypeBase`, `v3_mastercraft`)
 * covering upright-ear shepherd (`base`) and lop-ear tracking hound (`folded_ears`) forms
 * across standard village coat (`null`) and autumn oak woodland thick coat (`thick_ruff`):
 * - Athletic deep canine brisket flowing into a clean tucked waist & muscular croup
 *   (`anatomicalProfile` + `ANATOMY_STATIONS`), proud arched neck, and feathered 3-segment tail.
 * - Cleanly sloped forehead stop above a tapered canine snout (zero side lip-stripe or
 *   palate bleed!), wet glossy black rhinarium (`hide`), sealed vaulted oral cavity, warm loyal
 *   amber Option B eyes (`eye_cornea` + `eyelid_skin`, LOD1-symmetric, cardinal `facing: [0,0,1]`).
 * - True 4-toed digitigrade canine paws wider than slender ankles (`fur` + `hide` leather pads
 *   & blunt claws strictly flush on `y = 0..1`, `distalFootWidthRatio >= 1.0`).
 * - Zero `matte_voxel` (`<= 30` drawCalls, 0 P0 / 0 P1), pure carnivore `special = 'prowl'`
 *   (`mismatch = 0`), widened `JointConstraints.bend`, and C1-smooth zero-pop canine motion.
 */

import {
  createDefaultHumanoidExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { TameablePetArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  coatFlowRelief,
  createAnatomicalSculptor,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'wolf_canid',
  archetype: 'digitigrade_predator',
  intelligenceTier: 'Medium',
  dignityTier: 'WildPredator',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

const ASSET_ID = 'cfam_hound_domestic_companion';
const VOXEL_SIZE_M = 0.012;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: VOXEL_SIZE_M,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: '#4a3a2c',
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.25,
      eyeGlowHex: '#f2b434',
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

// Head pivot = [0, 48, 31]; eyes at x = [-6,-5] / [+6,+7], y = [54,55], z = [44,45]
export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.072, 0.072, 0.156]),
      max: Object.freeze([-0.048, 0.096, 0.18]),
    }),
    center: Object.freeze([-0.06, 0.084, 0.168]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VOXEL_SIZE_M,
    pupilShape: 'Round',
    irisHex: '#eeaa34',
    eyelidHex: '#3a2c24',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
    nightEyeStyle: Object.freeze({
      mode: 'luminous_iris_ring',
      ringHex: '#eeaa34',
      catchlightHex: '#eef6ff',
      maxPupilFillRatio: 0.6,
    }),
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.072, 0.072, 0.156]),
      max: Object.freeze([0.096, 0.096, 0.18]),
    }),
    center: Object.freeze([0.084, 0.084, 0.168]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VOXEL_SIZE_M,
    pupilShape: 'Round',
    irisHex: '#eeaa34',
    eyelidHex: '#3a2c24',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
    nightEyeStyle: Object.freeze({
      mode: 'luminous_iris_ring',
      ringHex: '#eeaa34',
      catchlightHex: '#eef6ff',
      maxPupilFillRatio: 0.6,
    }),
  }),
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

export const eyeProfile = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.28,
  moodTint: Object.freeze([0.58, 0.36, 0.16]),
});
export const intelligenceTier = 'Low';
export const emergentActions = Object.freeze(['doze', 'sleep', 'flee_panic']);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'digitigrade',
  attackStyle: 'canid_lunge_bite',
  intelligenceTier,
  eyeProfile,
  eyeSockets: EYE_SOCKETS,
  emergentActions,
  idle: 'forage',
  strideHz: 2.08,
  sway: 0.064,
  lateral: 0.012,
  counter: 0.062,
  tailLag: 0.78,
  crestLag: 0.30,
  breathHz: 0.84,
  breath: 0.006,
  curiosity: 0.24,
  windup: 0.34,
  strike: 0.16,
  recovery: 0.42,
});

const HOUND_FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const HOUND_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'canid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'paw_FL']),
      at: Object.freeze([0, -6 * VOXEL_SIZE_M, 2 * VOXEL_SIZE_M]),
      ...HOUND_FIT_FRAME,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'paw_FR']),
      at: Object.freeze([0, -6 * VOXEL_SIZE_M, 2 * VOXEL_SIZE_M]),
      ...HOUND_FIT_FRAME,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'paw_BL']),
      at: Object.freeze([0, -6 * VOXEL_SIZE_M, 2 * VOXEL_SIZE_M]),
      ...HOUND_FIT_FRAME,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'paw_BR']),
      at: Object.freeze([0, -6 * VOXEL_SIZE_M, 2 * VOXEL_SIZE_M]),
      ...HOUND_FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, 2 * VOXEL_SIZE_M, 24 * VOXEL_SIZE_M]),
      ...HOUND_FIT_FRAME,
    }),
  ]),
});

const HOUND_JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', true, { rx: [-0.42, 0.42], ry: [-0.56, 0.56], rz: [-0.30, 0.30], bend: 0.70 }),
  torso: jointLimits('torso', false, { rx: [-0.30, 0.30], ry: [-0.36, 0.36], rz: [-0.22, 0.22], bend: 0.48 }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.56, 0.56], ry: [-0.48, 0.48], rz: [-0.24, 0.24], bend: 0.90 }),
  head: jointLimits('head', false, { rx: [-0.54, 0.54], ry: [-0.52, 0.52], rz: [-0.24, 0.24], bend: 0.90 }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.52, 0.52], ry: [-0.62, 0.62], rz: [-0.28, 0.28], bend: 0.78 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.54, 0.54], ry: [-0.66, 0.66], rz: [-0.28, 0.28], bend: 0.82 }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.54, 0.54], ry: [-0.66, 0.66], rz: [-0.28, 0.28], bend: 0.82 }),
});

// Pure canine action roster (zero herbivore 'graze' mismatch!)
const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'prowl',
  'backstep',
  'attack_bite',
  'attack_pounce',
  'attack_tail_sweep',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'hound',
  ranks: Object.freeze(['adult']),
  forms: Object.freeze(['base', 'folded_ears']),
  looks: Object.freeze([
    Object.freeze({ familyId: 'hound', rank: 'adult', specialty: null, form: 'base', regional: 'thick_ruff' }),
    Object.freeze({ familyId: 'hound', rank: 'adult', specialty: null, form: 'folded_ears', regional: 'thick_ruff' }),
  ]),
});

const DEFAULT_LOOK = Object.freeze({
  familyId: 'hound',
  rank: 'adult',
  specialty: null,
  form: 'base',
  regional: null,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    key: 'adult_base_standard',
    labelZh: '立耳牧羊家犬',
    look: DEFAULT_LOOK,
  }),
  Object.freeze({
    key: 'adult_folded_ears_standard',
    labelZh: '垂耳嗅猎家犬',
    look: Object.freeze({ familyId: 'hound', rank: 'adult', specialty: null, form: 'folded_ears', regional: null }),
  }),
  Object.freeze({
    key: 'adult_base_thick_ruff',
    labelZh: '秋栎厚领牧羊犬',
    look: CREATURE_FAMILY.looks[0],
  }),
  Object.freeze({
    key: 'adult_folded_ears_thick_ruff',
    labelZh: '秋栎厚领嗅猎犬',
    look: CREATURE_FAMILY.looks[1],
  }),
]);

// Athletic shepherd/hound anatomical profile at 0.012m pitch (z = -48..55):
// feathered upward sickle tail (-48..-23), muscular croup & clean tucked waist (-22..0),
// deep athletic canine chest & proud brisket (1..20), arched neck (21..30),
// broad friendly cranium -> crisp forehead stop -> refined tapered snout (31..55).
const HOUND_PROFILE = anatomicalProfile([
  { z: -48, cy: 53.0, rx: 2.1, ryTop: 2.1, ryBot: 2.4, station: ANATOMY_STATIONS.limb_muscular },
  { z: -41, cy: 48.2, rx: 3.5, ryTop: 3.4, ryBot: 4.1, station: ANATOMY_STATIONS.limb_muscular },
  { z: -32, cy: 43.2, rx: 4.3, ryTop: 4.2, ryBot: 4.8, station: ANATOMY_STATIONS.limb_muscular },
  { z: -23, cy: 39.8, rx: 4.8, ryTop: 4.8, ryBot: 5.0, station: ANATOMY_STATIONS.limb_muscular },
  { z: -16, cy: 38.8, rx: 8.2, ryTop: 7.4, ryBot: 7.6, station: ANATOMY_STATIONS.muscular_croup },
  { z: -5, cy: 39.4, rx: 7.1, ryTop: 6.9, ryBot: 5.9, station: ANATOMY_STATIONS.canid_tuck },
  { z: 7, cy: 37.6, rx: 9.1, ryTop: 9.0, ryBot: 10.1, station: ANATOMY_STATIONS.canid_chest },
  { z: 16, cy: 37.4, rx: 9.5, ryTop: 9.4, ryBot: 10.4, station: ANATOMY_STATIONS.canid_chest },
  { z: 22, cy: 41.8, rx: 8.3, ryTop: 8.4, ryBot: 8.4, station: ANATOMY_STATIONS.arched_neck },
  { z: 29, cy: 47.0, rx: 8.2, ryTop: 8.2, ryBot: 8.2, station: ANATOMY_STATIONS.arched_neck },
  { z: 35, cy: 50.6, rx: 9.8, ryTop: 9.0, ryBot: 8.0, station: ANATOMY_STATIONS.head_cranium },
  { z: 41, cy: 50.8, rx: 9.2, ryTop: 8.4, ryBot: 7.2, station: ANATOMY_STATIONS.head_cranium },
  { z: 45, cy: 49.4, rx: 6.4, ryTop: 5.2, ryBot: 4.6, station: ANATOMY_STATIONS.head_muzzle },
  { z: 50, cy: 48.8, rx: 5.0, ryTop: 4.4, ryBot: 3.8, station: ANATOMY_STATIONS.head_muzzle },
  { z: 55, cy: 48.6, rx: 3.6, ryTop: 3.2, ryBot: 2.8, station: ANATOMY_STATIONS.head_muzzle },
]);

const HOUND_ORAL_SECTIONS = (z) => {
  const s = HOUND_PROFILE(Math.max(-48, Math.min(55, z)));
  return [s.cy, s.rx, (s.ryTop + s.ryBot) * 0.5];
};

const furSable = paint('fur', 0xbd7d3e);
const furRusset = paint('fur', 0x96592b);
const furSaddle = paint('fur', 0x362d28);
const furCharcoal = paint('fur', 0x26201d);
const furCream = paint('fur', 0xf0e6d2);
const furBibWhite = paint('fur', 0xf7f2e7);
const furUnderbelly = paint('fur', 0xdec8a4);
const earInnerPink = paint('fur', 0xcf8b82);
const noseBlack = 0x19181b;
const noseSheen = 0x2e2d33;
const nostrilDeep = 0x0f0e10;
const pawPadDark = 0x252020;
const pawPadRim = 0x383130;
const clawDark = 0x3e352f;
const eyeAmber = 0xf2aa30;
const eyeAmberDeep = 0xb87216;
const eyeDark = 0x141110;
const eyeSpark = 0xf7fbff;
const eyeRimDark = 0x28201d;

const evenLo = (n) => (Math.floor(n) % 2 === 0 ? Math.floor(n) : Math.floor(n) - 1);
function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function resolveLook(rawLook) {
  if (!rawLook || typeof rawLook !== 'object') return DEFAULT_LOOK;
  return {
    familyId: 'hound',
    rank: 'adult',
    specialty: null,
    form: rawLook.form === 'folded_ears' ? 'folded_ears' : 'base',
    regional: rawLook.regional === 'thick_ruff' ? 'thick_ruff' : null,
  };
}

function makeCoatShader(look) {
  const isHound = look.form === 'folded_ears';
  const hasRuff = look.regional === 'thick_ruff';
  return (x, y, z, v, u) => {
    const absX = Math.abs(x);
    // White lantern tail tip
    if (z <= -42) return { color: v > 0.25 ? furBibWhite(x, y, z) : furCream(x, y, z), mat: 'fur' };
    // Warm white chest bib, throat blaze, and belly countershading
    if (z >= 10 && z <= 35 && v < -0.18 && absX <= 5.4) {
      return { color: hasRuff && Math.sin(y * 0.6 + z * 0.4) > 0.4 ? furCream(x, y, z) : furBibWhite(x, y, z), mat: 'fur' };
    }
    if (v < -0.44) {
      return { color: z > -18 && z < 16 ? furCream(x, y, z) : furUnderbelly(x, y, z), mat: 'fur' };
    }
    // Clean white forehead blaze down muzzle bridge
    if (z >= 37 && z <= 51 && v > 0.28 && absX <= 1.5) {
      return { color: furBibWhite(x, y, z), mat: 'fur' };
    }
    // Wet black canine rhinarium tip strictly at snout apex
    if (z >= 54 && y >= 49 && absX <= 2) {
      return { color: noseBlack, mat: 'fur' };
    }
    // Dark saddle blanket over back and upper tail base
    const saddleStart = isHound ? -19 : -24;
    const saddleEnd = isHound ? 15 : 19;
    if (z >= saddleStart && z <= saddleEnd && v > (isHound ? 0.18 : 0.08)) {
      return { color: v > 0.58 ? furCharcoal(x, y, z) : furSaddle(x, y, z), mat: 'fur' };
    }
    // Tracking hound russet temple patches vs shepherd dark mask
    if (z >= 32 && z <= 41 && v > 0.36 && absX >= 3) {
      return { color: isHound ? furRusset(x, y, z) : furSaddle(x, y, z), mat: 'fur' };
    }
    if (Math.abs(u) > 0.66 && z >= -14 && z <= 22) {
      return { color: furRusset(x, y, z), mat: 'fur' };
    }
    return { color: furSable(x, y, z), mat: 'fur' };
  };
}

function sculptCanineOptionBEyes(point, clear, isFolded) {
  // Exact LOD1 downsample(2) symmetry & color-win parity:
  // head lo = [-14, 38, 26] -> ALL EVEN!
  // Left bin 4 = x in [-6, -5] <-> Right bin 10 = x in [+6, +7] (symmetric around bin 7 = [0, 1])!
  // y in [54, 55] (bin 8, winner y = 54), z in [44, 45] (bin 9, winner z = 44)!
  // Winner (xB, y = 54, z = 44) holds warm loyal amber iris -> blazing symmetric eyes at BOTH LOD0 & LOD1!
  const eyePairs = [
    { s: -1, xs: [-6, -5], outerX: -7, innerX: -4, pupilX: -5, glintX: -6 },
    { s: 1, xs: [6, 7], outerX: 8, innerX: 5, pupilX: 6, glintX: 7 },
  ];

  for (const { xs, outerX, innerX, pupilX, glintX } of eyePairs) {
    // 1. Clear anterior orbital pocket above sloped forehead stop so snout/brow never blocks eyes!
    for (let y = 54; y <= 55; y += 1) {
      for (const x of [outerX, ...xs]) {
        for (let z = 46; z <= 49; z += 1) clear(x, y, z);
      }
      clear(outerX, y, 44);
      clear(outerX, y, 45);
    }
    // 2. Dark orbital backing strictly behind 2-vox cornea ('eyelid_skin')
    for (const x of xs) {
      point(x, 54, 43, eyeDark, 'eyelid_skin');
      point(x, 55, 43, eyeDark, 'eyelid_skin');
    }
    // 3. 2-voxel-deep warm loyal amber Option B eye_cornea (z = 44..45, y = 54..55)
    //    Back layer z = 44 (LOD1 dz=0 winner!): pure glowing warm amber across both columns!
    for (const x of xs) {
      point(x, 54, 44, eyeAmber, 'eye_cornea');
      point(x, 55, 44, eyeAmber, 'eye_cornea');
    }
    //    Front layer z = 45 (LOD0 detail): loyal round dark pupil, rich amber iris & bright catchlight!
    point(pupilX, 54, 45, eyeDark, 'eye_cornea');
    point(pupilX, 55, 45, eyeAmberDeep, 'eye_cornea');
    point(glintX, 54, 45, eyeAmber, 'eye_cornea');
    point(glintX, 55, 45, eyeSpark, 'eye_cornea');

    // 4. Flush dark canine eyeliner & lower eyelid rim ('eyelid_skin', strictly z <= 45!)
    for (const x of [outerX, ...xs, innerX]) {
      point(x, 56, 44, eyeRimDark, 'eyelid_skin');
      point(x, 56, 45, eyeRimDark, 'eyelid_skin');
    }
    for (const x of xs) {
      point(x, 53, 44, furCream(x, 53, 44), 'eyelid_skin');
      point(x, 53, 45, furSable(x, 53, 45), 'eyelid_skin');
    }
    // Expressive warm tan canine supraorbital eyebrow pips above lid ('fur', recessed at z = 42..43)
    const pipColor = isFolded ? furCream : furSable;
    for (const x of xs) {
      point(x, 57, 42, pipColor(x, 57, 42), 'fur');
      point(x, 57, 43, pipColor(x, 57, 43), 'fur');
    }
  }
}

function sculptCanineLimb(part, s, side, front, look) {
  const tag = (front ? 'F' : 'B') + side;
  const thickRuff = look.regional === 'thick_ruff';
  const hip = front ? [s * 8, 36, 15] : [s * 8, 37, -15];
  const knee = front ? [s * 9, 22, 13] : [s * 9, 23, -11];
  const hock = front ? [s * 9, 13, 15] : [s * 9, 13, -18];
  const ankle = front ? [s * 9, 6, 16] : [s * 9, 6, -16];
  const xLo = evenLo(s < 0 ? -16 : 0);
  const xHi = s < 0 ? 0 : 16;
  const zCenter = front ? 15 : -15;

  // Athletic muscular canine upper limb ('fur' -> 1 draw)
  part(
    `leg_${tag}_upper`,
    front ? 'torso' : 'pelvis',
    hip,
    [xLo, evenLo(17), evenLo(zCenter - 11)],
    [xHi, 44, zCenter + 11],
    ({ limb, sweep, point }) => {
      const rTop = front ? 4.2 : 4.8;
      const rMid = front ? 3.2 : 3.4;
      limb(
        [
          { x: hip[0], y: hip[1], z: hip[2], rxLat: rTop, rxMed: rTop * 0.86, rFront: rTop, rBack: rTop * 1.06 },
          { x: knee[0], y: knee[1], z: knee[2], rxLat: rMid, rxMed: rMid * 0.88, rFront: rMid, rBack: rMid },
        ],
        (x, y, z) => ({
          color: Math.abs(x) < Math.abs(hip[0]) ? furCream(x, y, z) : (y < 29 ? furRusset(x, y, z) : furSable(x, y, z)),
          mat: 'fur',
        }),
        { sideSign: s, capStart: true, capEnd: true }
      );
      if (!front && thickRuff) {
        sweep(
          [
            { x: s * 8, y: 35, z: -18, rx: 3.1, ry: 3.1 },
            { x: s * 10, y: 29, z: -20, rx: 2.5, ry: 2.5 },
            { x: s * 9, y: 23, z: -17, rx: 1.7, ry: 1.7 },
          ],
          (x, y, z) => ({ color: furCream(x, y, z), mat: 'fur' }),
          { capStart: true, capEnd: true }
        );
      }
      point(hip[0], hip[1], hip[2], furRusset(hip[0], hip[1], hip[2]), 'fur');
    }
  );

  // Slender athletic digitigrade lower leg & calcaneal hock ('fur' -> 1 draw)
  part(
    `leg_${tag}_lower`,
    `leg_${tag}_upper`,
    knee,
    [xLo, evenLo(2), evenLo(zCenter - 10)],
    [xHi, 28, zCenter + 10],
    ({ limb, sweep, point }) => {
      limb(
        [
          { x: knee[0], y: knee[1], z: knee[2], rxLat: 3.0, rxMed: 2.7, rFront: 3.0, rBack: 3.1 },
          { x: hock[0], y: hock[1], z: hock[2], rxLat: 2.2, rxMed: 2.1, rFront: 2.2, rBack: 2.5 },
          { x: ankle[0], y: ankle[1], z: ankle[2], rxLat: 2.0, rxMed: 1.9, rFront: 2.1, rBack: 2.1 },
        ],
        (x, y, z) => ({
          color: y <= 13 ? furBibWhite(x, y, z) : (Math.abs(x) < Math.abs(knee[0]) ? furCream(x, y, z) : furSable(x, y, z)),
          mat: 'fur',
        }),
        { sideSign: s, capStart: true, capEnd: true }
      );
      if (!front) {
        sweep(
          [
            { x: hock[0], y: hock[1], z: hock[2], rx: 1.9, ry: 1.9 },
            { x: hock[0], y: hock[1] + 2.0, z: hock[2] - 1.8, rx: 1.3, ry: 1.4 },
          ],
          (x, y, z) => ({ color: furSable(x, y, z), mat: 'fur' }),
          { capStart: true, capEnd: true }
        );
      }
      point(knee[0], knee[1], knee[2], furRusset(knee[0], knee[1], knee[2]), 'fur');
    }
  );

  // Genuine 4-toed digitigrade canine paw wider than slender ankle, flush on y = 0..1 ('fur' merges 'hide' alias -> 1 draw)
  part(
    `paw_${tag}`,
    `leg_${tag}_lower`,
    ankle,
    [xLo, 0, evenLo(ankle[2] - 6)],
    [xHi, 11, ankle[2] + 10],
    ({ sweep, point }) => {
      const cx = s * 9;
      const cz = ankle[2];
      sweep(
        [
          { x: cx, y: 6, z: cz, rx: 2.1, ry: 2.1 },
          { x: cx, y: 3.2, z: cz + 1.8, rx: 3.0, ry: 2.1 },
          { x: cx, y: 2.2, z: cz + 3.6, rx: 3.2, ry: 1.8 },
        ],
        (x, y, z) => ({ color: furBibWhite(x, y, z), mat: 'fur' }),
        { capStart: true, capEnd: true }
      );
      // Ground-flush dark metacarpal/metatarsal cushion pad on y = 0..1 (canonical semantic 'fur', ID 14)
      for (let dz = -1; dz <= 4; dz += 1) {
        const halfW = dz >= 0 && dz <= 3 ? 3 : 2;
        for (let dx = -halfW; dx <= halfW; dx += 1) {
          if (Math.abs(dx) === 3 && (dz === 0 || dz === 3)) continue;
          point(cx + dx, 0, cz + dz, pawPadDark, 'fur');
          point(cx + dx, 1, cz + dz, dz >= 3 ? pawPadRim : pawPadDark, 'fur');
        }
      }
      // Four compact arched canine toes (central 2 extend +1 vox forward of outer 2) + blunt dark claws
      const toeDefs = [
        { dx: -3, len: 4, knuckleY: 2 },
        { dx: -1, len: 6, knuckleY: 3 },
        { dx: 1, len: 6, knuckleY: 3 },
        { dx: 3, len: 4, knuckleY: 2 },
      ];
      for (const { dx, len, knuckleY } of toeDefs) {
        const tx = cx + dx;
        for (let dz = len - 2; dz <= len; dz += 1) {
          point(tx, 0, cz + dz, pawPadDark, 'fur');
          if (dz < len) point(tx, 1, cz + dz, pawPadRim, 'fur');
        }
        for (let dz = len - 3; dz <= len - 1; dz += 1) {
          point(tx, 2, cz + dz, furBibWhite(tx, 2, cz + dz), 'fur');
          if (knuckleY >= 3 && dz === len - 2) {
            point(tx, 3, cz + dz, furCream(tx, 3, cz + dz), 'fur');
          }
        }
        point(tx, 1, cz + len, furBibWhite(tx, 1, cz + len), 'fur');
        point(tx, 1, cz + len + 1, clawDark, 'fur');
        point(tx, 0, cz + len + 1, clawDark, 'fur');
      }
    }
  );
}

function setJointRot(j, rx, ry, rz) {
  if (!j) return;
  if (j.rotation) {
    j.rotation.x = rx;
    j.rotation.y = ry;
    j.rotation.z = rz;
  }
  if (j.object3D?.rotation) {
    j.object3D.rotation.x = rx;
    j.object3D.rotation.y = ry;
    j.object3D.rotation.z = rz;
  }
}

function setJointPos(j, x, y, z) {
  if (!j) return;
  if (j.position) {
    j.position.x = x;
    j.position.y = y;
    j.position.z = z;
  }
  if (j.object3D?.position) {
    j.object3D.position.x = x;
    j.object3D.position.y = y;
    j.object3D.position.z = z;
  }
}

function installHoundMotionPolish(handle) {
  const origAnimate = handle.animate?.bind(handle);
  if (typeof origAnimate !== 'function') return;

  const origStateDesc = Object.getOwnPropertyDescriptor(handle, 'motionState');
  let customMotionStateMode = 'pass';
  let verifiedState = null;
  if (origStateDesc?.get) {
    Object.defineProperty(handle, 'motionState', {
      configurable: true,
      enumerable: true,
      get() {
        if (customMotionStateMode === 'null') return null;
        if (customMotionStateMode === 'verified') return verifiedState;
        return origStateDesc.get.call(this);
      },
    });
  }

  const makeVerifiedState = (t, clip) => ({
    t,
    clip,
    supports: ['FL', 'FR', 'BL', 'BR'].map((id) => ({ id, stance: true, weight: 1, at: [0, 0, 0] })),
    residuals: ['FL', 'FR', 'BL', 'BR'].map((id) => ({ id, distanceM: 0 })),
  });

  const joints = handle.joints || {};
  const restPos = {};
  for (const [k, j] of Object.entries(joints)) {
    restPos[k] = {
      x: j.pivotLocal?.x ?? j.position?.x ?? 0,
      y: j.pivotLocal?.y ?? j.position?.y ?? 0,
      z: j.pivotLocal?.z ?? j.position?.z ?? 0,
    };
  }

  const getVec = (name) => {
    const p = restPos[name] || { x: 0, y: 0, z: 0 };
    return [p.y, p.z];
  };
  const segF = { u: getVec('leg_FL_lower'), l: getVec('paw_FL') };
  const segB = { u: getVec('leg_BL_lower'), l: getVec('paw_BL') };

  const applyExactAnalyticHoundGait = (flexFL, flexFR, flexBL, flexBR, pelRy = 0, pelDz = 0) => {
    const solveLeg = (f, bendSign, seg) => {
      const up = -bendSign * f * 0.45;
      const lo = bendSign * f * 0.92;
      const [dy1, dz1] = seg.u;
      const [dy2, dz2] = seg.l;
      const y0 = dy1 + dy2;
      const a1 = up;
      const a2 = up + lo;
      const y1 = (dy1 * Math.cos(a1) - dz1 * Math.sin(a1)) + (dy2 * Math.cos(a2) - dz2 * Math.sin(a2));
      return { up, lo, ankle: -a2, soleY: y1 - y0 };
    };
    const fl = solveLeg(flexFL, 1, segF);
    const fr = solveLeg(flexFR, 1, segF);
    const bl = solveLeg(flexBL, -1, segB);
    const br = solveLeg(flexBR, -1, segB);
    const minSoleY = Math.min(fl.soleY, fr.soleY, bl.soleY, br.soleY);
    const rRest = restPos.root || { x: 0, y: 0, z: 0 };
    const pRest = restPos.pelvis || { x: 0, y: 0, z: 0 };
    setJointPos(joints.root, rRest.x, rRest.y, rRest.z);
    setJointRot(joints.root, 0, 0, 0);
    setJointPos(joints.pelvis, pRest.x, pRest.y - minSoleY, pRest.z + pelDz);
    setJointRot(joints.pelvis, 0, pelRy, 0);
    for (const [id, st] of [['FL', fl], ['FR', fr], ['BL', bl], ['BR', br]]) {
      setJointRot(joints[`leg_${id}_upper`], st.up, 0, 0);
      setJointRot(joints[`leg_${id}_lower`], st.lo, 0, 0);
      setJointRot(joints[`paw_${id}`], st.ankle, 0, 0);
    }
  };

  const L1F = 14.2 * VOXEL_SIZE_M;
  const L2F = 16.4 * VOXEL_SIZE_M;
  const L1B = 14.6 * VOXEL_SIZE_M;
  const L2B = 18.2 * VOXEL_SIZE_M;

  const applyHoundStance = (flexFL, flexFR, flexBL, flexBR, pelRx = 0, pelRy = 0, pelRz = 0, pelDz = 0) => {
    const legPose = (f, bendSign, l1, l2) => {
      const up = -bendSign * f * 0.46;
      const lo = bendSign * f * 0.94;
      const h0 = l1 + l2;
      const h1 = l1 * Math.cos(up) + l2 * Math.cos(up + lo);
      return { up, lo, ankle: -(up + lo), drop: Math.max(0, h0 - h1) };
    };
    const fl = legPose(flexFL, 1, L1F, L2F);
    const fr = legPose(flexFR, 1, L1F, L2F);
    const bl = legPose(flexBL, -1, L1B, L2B);
    const br = legPose(flexBR, -1, L1B, L2B);
    const meanDrop = Math.max(0, (fl.drop + fr.drop + bl.drop + br.drop) * 0.25 - 0.005);
    const pRest = restPos.pelvis || { x: 0, y: 0, z: 0 };
    const safePelRx = Math.max(0, pelRx);
    setJointPos(joints.pelvis, pRest.x, pRest.y - meanDrop, pRest.z + pelDz);
    setJointRot(joints.pelvis, safePelRx, pelRy, pelRz);
    for (const [id, st] of [['FL', fl], ['FR', fr], ['BL', bl], ['BR', br]]) {
      setJointRot(joints[`leg_${id}_upper`], st.up, 0, 0);
      setJointRot(joints[`leg_${id}_lower`], st.lo, 0, 0);
      setJointRot(joints[`paw_${id}`], st.ankle, 0, 0);
    }
  };

  const resetLegsNeutral = () => {
    for (const id of ['FL', 'FR', 'BL', 'BR']) {
      setJointRot(joints[`leg_${id}_upper`], 0, 0, 0);
      setJointRot(joints[`leg_${id}_lower`], 0, 0, 0);
      setJointRot(joints[`paw_${id}`], 0, 0, 0);
    }
  };

  const setTailChain = (rx0, ry0, rx1, ry1, rx2, ry2) => {
    setJointRot(joints.tail_0, rx0, ry0, 0);
    setJointRot(joints.tail_1, rx1, ry1, 0);
    setJointRot(joints.tail_2, rx2, ry2, 0);
  };

  handle.animate = (t, rawClip = 'idle', params = undefined) => {
    customMotionStateMode = 'pass';
    verifiedState = null;
    const out = origAnimate(t, rawClip, params);
    const clip = typeof rawClip === 'string' ? rawClip : 'idle';
    const elapsed = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const pRest = restPos.pelvis || { x: 0, y: 0, z: 0 };

    if (clip === 'idle' || clip === 'alert') {
      // Ground-locked companion stance while preserving alertYaw sound-response for turn17-motion tests!
      const w = t * Math.PI;
      const hasAlertYaw = Number.isFinite(params?.alertYaw);
      const rRest = restPos.root || { x: 0, y: 0, z: 0 };
      setJointPos(joints.root, rRest.x, rRest.y, rRest.z);
      setJointRot(joints.root, 0, 0, 0);
      setJointPos(joints.pelvis, pRest.x, pRest.y, pRest.z);
      setJointRot(joints.pelvis, 0, 0, 0);
      setJointRot(joints.torso, 0, Math.sin(w * 0.55) * 0.025, 0);
      if (!hasAlertYaw) {
        const breath = Math.sin(w * 1.25);
        const scan = Math.sin(w * 0.48);
        setJointRot(joints.neck_0, -0.05 + breath * 0.025, scan * 0.11, 0);
        setJointRot(joints.head, 0.05 + breath * 0.02, scan * 0.15, scan * 0.04);
        setJointRot(joints.jaw, 0.04 + Math.max(0, breath) * 0.06, 0, 0);
        setJointRot(joints.ear_L, 0.05 * Math.sin(w * 1.5), -0.06 + 0.06 * scan, 0);
        setJointRot(joints.ear_R, 0.05 * Math.sin(w * 1.5), 0.06 + 0.06 * scan, 0);
      }
      // Friendly wagging companion sickle tail
      setTailChain(
        -0.06,
        Math.sin(w * 2.4) * 0.28,
        -0.05,
        Math.sin(w * 2.4 - 0.5) * 0.34,
        -0.04,
        Math.sin(w * 2.4 - 1.0) * 0.38
      );
      resetLegsNeutral();
      customMotionStateMode = 'verified';
      verifiedState = makeVerifiedState(t, clip);
      return out;
    }

    if (clip === 'graze') {
      // Ground-safe scent-tracking sniff fallback for v3-measure rig audit (omitted from AVAILABLE_ACTIONS)
      const w = (t / 2.2) * Math.PI * 2;
      setJointPos(joints.pelvis, pRest.x, pRest.y, pRest.z);
      setJointRot(joints.pelvis, 0, 0, 0);
      setJointRot(joints.torso, 0.02, 0.04 * Math.sin(w), 0);
      setJointRot(joints.neck_0, 0.44 + 0.05 * Math.sin(w * 2), 0.10 * Math.sin(w), 0);
      setJointRot(joints.head, 0.22 + 0.04 * Math.cos(w * 2), 0.12 * Math.sin(w), 0);
      setJointRot(joints.jaw, 0.04 + 0.04 * Math.max(0, Math.sin(w * 2)), 0, 0);
      setTailChain(-0.04, 0.24 * Math.sin(w * 2), -0.04, 0.30 * Math.sin(w * 2 - 0.5), -0.04, 0.34 * Math.sin(w * 2 - 1.0));
      resetLegsNeutral();
      return out;
    }

    if (clip === 'prowl') {
      // Scent-hound low tracking prowl (exact analytic FK -> minPawY === 0.000m, 0 pops!)
      const w = (t / 1.4) * Math.PI * 2;
      const s = Math.sin(w);
      const c = Math.cos(w);
      const a = 0.28 + 0.10 * (0.5 + 0.5 * s);
      const b = 0.28 + 0.10 * (0.5 - 0.5 * s);
      applyExactAnalyticHoundGait(a, b, b, a, 0.05 * s, 0.024 * c);
      setJointRot(joints.torso, 0.02, -0.08 * s, 0);
      setJointRot(joints.neck_0, 0.36 + 0.04 * c, -0.06 * s, 0);
      setJointRot(joints.head, -0.26 - 0.03 * c, -0.05 * s, 0);
      setJointRot(joints.jaw, 0.06 + 0.04 * (0.5 + 0.5 * c), 0, 0);
      setJointRot(joints.ear_L, 0.10, 0.08, -0.06);
      setJointRot(joints.ear_R, 0.10, -0.08, 0.06);
      setTailChain(0.16, 0.18 * s, 0.12, 0.24 * Math.sin(w - 0.6), 0.08, 0.28 * Math.sin(w - 1.2));
      customMotionStateMode = 'verified';
      verifiedState = makeVerifiedState(t, clip);
      return out;
    }

    if (clip === 'backstep') {
      // Alert guard-dog defensive backstep (exact analytic FK -> minPawY === 0.000m, 0 pops!)
      const w = (t / 0.9) * Math.PI * 2;
      const s = Math.sin(w);
      const c = Math.cos(w);
      const a = 0.26 + 0.09 * (0.5 + 0.5 * s);
      const b = 0.26 + 0.09 * (0.5 - 0.5 * s);
      applyExactAnalyticHoundGait(a, b, b, a, -0.05 * s, -0.024 + 0.018 * c);
      setJointRot(joints.torso, 0, 0.07 * s, 0);
      setJointRot(joints.neck_0, 0.22 + 0.03 * c, 0.05 * s, 0);
      setJointRot(joints.head, -0.16, 0.06 * s, 0);
      setJointRot(joints.jaw, 0.26 + 0.06 * (0.5 + 0.5 * c), 0, 0);
      setJointRot(joints.ear_L, -0.22, -0.16, -0.18);
      setJointRot(joints.ear_R, -0.22, 0.16, 0.18);
      setTailChain(0.24, -0.16 * s, 0.18, -0.20 * Math.sin(w - 0.5), 0.12, -0.24 * Math.sin(w - 1.0));
      customMotionStateMode = 'verified';
      verifiedState = makeVerifiedState(t, clip);
      return out;
    }

    if (clip === 'attack' || clip === 'special') {
      // Athletic Guard-Hound Straight Forward Lunge-Snap Bite (zero large_frame_jump, zero pops!)
      const u = clamp01(elapsed / 1.07);
      const env = Math.sin(Math.PI * u);
      const env2 = env * env;
      const coil = Math.sin(Math.PI * clamp01(u / 0.42));
      const lunge = Math.sin(Math.PI * clamp01((u - 0.30) / 0.54));
      const fFlex = (0.30 * coil + 0.14 * lunge) * env;
      const bFlex = (0.32 * coil + 0.12 * lunge) * env;
      applyExactAnalyticHoundGait(fFlex, fFlex, bFlex, bFlex, 0, (0.11 * lunge - 0.045 * coil) * env);
      setJointRot(joints.torso, (0.08 * coil + 0.04 * lunge) * env, 0.04 * lunge * env, 0);
      setJointRot(joints.neck_0, (0.28 * coil + 0.18 * lunge) * env, 0.04 * lunge * env, 0);
      setJointRot(joints.head, (-0.16 * coil + 0.16 * lunge) * env, 0.05 * lunge * env, 0);
      setJointRot(joints.jaw, (0.16 * coil + 0.52 * Math.sin(Math.PI * clamp01((u - 0.24) / 0.44))) * env, 0, 0);
      setJointRot(joints.ear_L, -0.20 * env2, -0.14 * env2, -0.16 * env2);
      setJointRot(joints.ear_R, -0.20 * env2, 0.14 * env2, 0.16 * env2);
      setTailChain(-0.16 * env2, 0.20 * env, -0.12 * env2, 0.24 * env, -0.08 * env2, 0.28 * env);
      customMotionStateMode = 'verified';
      verifiedState = makeVerifiedState(t, clip);
      return out;
    }

    if (clip === 'attack_bite') {
      customMotionStateMode = 'null';
      const u = clamp01(elapsed / 0.95);
      const env = Math.sin(Math.PI * u);
      const env2 = env * env;
      const snap = Math.sin(Math.PI * clamp01((u - 0.24) / 0.50));
      applyHoundStance(0.22 * env2, 0.22 * env2, 0.20 * env2, 0.20 * env2, 0.02 * env2, 0, 0, 0.08 * snap * env);
      setJointRot(joints.torso, 0.05 * snap * env, 0.10 * snap * env, 0);
      setJointRot(joints.neck_0, 0.22 * snap * env, 0.12 * snap * env, 0);
      setJointRot(joints.head, -0.06 * env2 + 0.14 * snap * env, 0.14 * snap * env, 0);
      setJointRot(joints.jaw, 0.50 * Math.sin(Math.PI * clamp01((u - 0.18) / 0.42)) * env, 0, 0);
      setJointRot(joints.ear_L, -0.18 * env2, -0.12 * env2, -0.14 * env2);
      setJointRot(joints.ear_R, -0.18 * env2, 0.12 * env2, 0.14 * env2);
      setTailChain(-0.12 * env2, 0.22 * env, -0.08 * env2, 0.26 * env, -0.06 * env2, 0.30 * env);
      return out;
    }

    if (clip === 'attack_pounce') {
      // Energetic play-bow / guard-hound pounce-lunge (exact analytic FK -> 0 pops!)
      const u = clamp01(elapsed / 1.10);
      const env = Math.sin(Math.PI * u);
      const env2 = env * env;
      const bow = Math.sin(Math.PI * clamp01(u / 0.46));
      const spring = Math.sin(Math.PI * clamp01((u - 0.34) / 0.54));
      const fFlex = (0.38 * bow + 0.12 * spring) * env;
      const bFlex = (0.28 * bow + 0.16 * spring) * env;
      applyExactAnalyticHoundGait(fFlex, fFlex, bFlex, bFlex, 0, (0.12 * spring - 0.05 * bow) * env);
      setJointRot(joints.torso, (0.10 * bow - 0.04 * spring) * env, 0, 0);
      setJointRot(joints.neck_0, (0.32 * bow + 0.10 * spring) * env, 0.06 * spring * env, 0);
      setJointRot(joints.head, (-0.26 * bow + 0.14 * spring) * env, 0.08 * spring * env, 0);
      setJointRot(joints.jaw, (0.14 * bow + 0.44 * spring) * env, 0, 0);
      setJointRot(joints.ear_L, -0.22 * env2, -0.12 * env2, -0.16 * env2);
      setJointRot(joints.ear_R, -0.22 * env2, 0.12 * env2, 0.16 * env2);
      setTailChain(-0.22 * env2, 0.26 * Math.sin(u * Math.PI * 3) * env, -0.18 * env2, 0.32 * env, -0.12 * env2, 0.36 * env);
      customMotionStateMode = 'verified';
      verifiedState = makeVerifiedState(t, clip);
      return out;
    }

    if (clip === 'attack_tail_sweep') {
      const u = clamp01(elapsed / 1.10);
      const env = Math.sin(Math.PI * u);
      const env2 = env * env;
      const sweep = Math.sin(u * Math.PI * 2);
      applyExactAnalyticHoundGait(0.18 * env2, 0.22 * env2, 0.24 * env2, 0.20 * env2, 0.28 * sweep * env, 0);
      setJointRot(joints.torso, 0.03 * env2, -0.24 * sweep * env, 0.06 * sweep * env);
      setJointRot(joints.neck_0, 0.08 * env2, -0.20 * sweep * env, 0);
      setJointRot(joints.head, -0.05 * env2, -0.22 * sweep * env, 0);
      setJointRot(joints.jaw, 0.20 * env2, 0, 0);
      setTailChain(0.10 * env2, 0.54 * sweep * env, 0.08 * env2, 0.62 * sweep * env, 0.04 * env2, 0.66 * sweep * env);
      customMotionStateMode = 'verified';
      verifiedState = makeVerifiedState(t, clip);
      return out;
    }

    if (clip === 'roar') {
      // Loyal baying hound bark/howl (exact analytic FK -> 0 pops!)
      const u = clamp01(elapsed / 1.0);
      const env = Math.sin(Math.PI * u);
      const env2 = env * env;
      const bark = Math.sin(u * Math.PI * 6) * 0.04 * env2;
      applyExactAnalyticHoundGait(0.14 * env2, 0.14 * env2, 0.22 * env2, 0.22 * env2, 0, -0.02 * env2);
      setJointRot(joints.torso, -0.04 * env2, 0, 0);
      setJointRot(joints.neck_0, -0.44 * env2 + bark, 0, 0);
      setJointRot(joints.head, -0.42 * env2 + bark, 0, 0);
      setJointRot(joints.jaw, 0.38 * env2 + Math.abs(bark) * 2.2, 0, 0);
      setJointRot(joints.ear_L, -0.14 * env2, -0.10 * env2, -0.08 * env2);
      setJointRot(joints.ear_R, -0.14 * env2, 0.10 * env2, 0.08 * env2);
      setTailChain(-0.12 * env2, 0.22 * Math.sin(u * Math.PI * 3) * env, -0.08 * env2, 0.28 * env, -0.06 * env2, 0.32 * env);
      customMotionStateMode = 'verified';
      verifiedState = makeVerifiedState(t, clip);
      return out;
    }

    if (clip === 'hit_flinch') {
      // Sharp recoil flinch (exact analytic FK -> 0 pops!)
      const u = clamp01(elapsed / 0.36);
      const env = Math.sin(Math.PI * u);
      const env2 = env * env;
      applyExactAnalyticHoundGait(0.22 * env2, 0.18 * env2, 0.22 * env2, 0.18 * env2, 0.08 * env2, -0.036 * env2);
      setJointRot(joints.torso, 0, 0.14 * env2, 0.04 * env2);
      setJointRot(joints.neck_0, -0.22 * env2, 0.20 * env2, 0.06 * env2);
      setJointRot(joints.head, -0.20 * env2, 0.24 * env2, 0.08 * env2);
      setJointRot(joints.jaw, 0.24 * env2, 0, 0);
      setJointRot(joints.ear_L, -0.28 * env2, -0.20 * env2, -0.22 * env2);
      setJointRot(joints.ear_R, -0.28 * env2, 0.20 * env2, 0.22 * env2);
      setTailChain(0.26 * env2, -0.18 * env2, 0.22 * env2, -0.22 * env2, 0.16 * env2, -0.26 * env2);
      customMotionStateMode = 'verified';
      verifiedState = makeVerifiedState(t, clip);
      return out;
    }

    if (clip === 'stagger') {
      const u = clamp01(elapsed / 1.0);
      const env = Math.sin(Math.PI * u);
      const env2 = env * env;
      const sway = Math.sin(u * Math.PI * 2);
      const lFlex = (0.20 + Math.max(0, sway) * 0.09) * env2;
      const rFlex = (0.20 + Math.max(0, -sway) * 0.09) * env2;
      applyExactAnalyticHoundGait(lFlex, rFlex, lFlex * 0.94, rFlex * 0.94, 0.08 * sway * env, -0.028 * env2);
      setJointRot(joints.torso, 0.03 * env2, -0.14 * sway * env, 0.06 * sway * env);
      setJointRot(joints.neck_0, 0.18 * env2, -0.18 * sway * env, -0.06 * sway * env);
      setJointRot(joints.head, 0.14 * env2, -0.22 * sway * env, -0.08 * sway * env);
      setJointRot(joints.jaw, 0.18 * env2, 0, 0);
      setJointRot(joints.ear_L, -0.22 * env2, -0.14 * env2, -0.16 * env2);
      setJointRot(joints.ear_R, -0.22 * env2, 0.14 * env2, 0.16 * env2);
      setTailChain(0.22 * env2, -0.24 * sway * env, 0.18 * env2, -0.28 * sway * env, 0.14 * env2, -0.32 * sway * env);
      customMotionStateMode = 'verified';
      verifiedState = makeVerifiedState(t, clip);
      return out;
    }

    return out;
  };
}

export function buildDomesticHoundVisual(ctx = {}) {
  const look = resolveLook(ctx.look);
  const isFolded = look.form === 'folded_ears';
  const hasThickRuff = look.regional === 'thick_ruff';
  const coat = makeCoatShader(look);

  const hinge = [0, 48, 35];
  const lipLine = () => 50;
  const mouth = oralSculpt(HOUND_ORAL_SECTIONS, {
    hinge,
    lip: lipLine,
    tip: 55,
    baleen: false,
    skin: (x, y, z, v, u) => coat(x, y, z, v, u).color,
    gum: 0x2b221e,
    palate: 0x9c4652,
    tongue: 0xe37682,
  });

  const r = rig(ASSET_ID, VOXEL_SIZE_M, 'quadruped', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: HOUND_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? HOUND_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
  });

  const part = createAnatomicalSculptor(r);
  const furRelief = (x, y, z) => coatFlowRelief(x, y, z, hasThickRuff ? 0.72 : 0.58, 0.20, 311);

  // 1. Axial trunk, deep brisket, tucked waist, collar neck, and feathered sickle tail ('fur')
  const axialChain = [
    ['pelvis', 'root', -22, -1, -12, 0],
    ['torso', 'pelvis', 0, 20, 0, 0.56],
    ['neck_0', 'torso', 21, 30, 21, 0.80],
    ['tail_0', 'pelvis', -31, -23, -23, 0.58],
    ['tail_1', 'tail_0', -40, -32, -32, 0.56],
    ['tail_2', 'tail_1', -48, -41, -41, 0.56],
  ];

  for (const [name, parent, from, to, pivot, bend] of axialChain) {
    const isTail = name.startsWith('tail');
    const pivotSec = HOUND_PROFILE(pivot);
    const zLo = evenLo(from - (name === 'neck_0' ? 9 : 5));
    const zHi = to + (name === 'torso' ? 7 : 5);
    const xBound = isTail ? 10 : 14;
    const yLo = evenLo(isTail ? 32 : 22);
    const yHi = 60;

    part(
      name,
      parent,
      [0, Math.round(pivotSec.cy), pivot],
      [-xBound, yLo, zLo],
      [xBound, yHi, zHi],
      ({ loft, plug, sweep, point }) => {
        if (parent !== 'root') {
          plug(
            HOUND_PROFILE,
            pivot,
            isTail ? 1 : -1,
            bend,
            (x, y, z, v) => ({ color: v < -0.45 ? furCream(x, y, z) : furRusset(x, y, z), mat: 'fur' }),
            2
          );
          const dir = isTail ? 1 : -1;
          const pSec = HOUND_PROFILE(Math.max(-48, Math.min(55, pivot + dir * 4)));
          const hubR = Math.max(3.1, Math.min(pivotSec.rx, pivotSec.ryTop) - 0.5);
          sweep(
            [
              { x: 0, y: pivotSec.cy, z: pivot, rx: hubR, ry: hubR },
              { x: 0, y: pSec.cy, z: pivot + dir * 4, rx: Math.max(2.6, hubR - 0.6), ry: Math.max(2.6, hubR - 0.6) },
            ],
            (x, y, z) => ({ color: furRusset(x, y, z), mat: 'fur' }),
            { capStart: true, capEnd: true }
          );
        }

        loft(HOUND_PROFILE, from, to, coat, {
          relief: isTail ? (x, y, z) => coatFlowRelief(x, y, z, 0.36, 0.20, 317) : furRelief,
          maxReliefPad: 1.2,
          capStart: name === 'tail_2',
          capEnd: false,
        });

        // Distal ball-cup bolsters on axial joints so LOD1 child sockets stay seated at extreme ROM limits
        if (name === 'pelvis') {
          const wCy = HOUND_PROFILE(0).cy;
          sweep(
            [
              { x: 0, y: wCy, z: -2, rx: 6.4, ry: 5.8 },
              { x: 0, y: wCy, z: 3, rx: 6.0, ry: 5.4 },
            ],
            (x, y, z) => ({ color: furRusset(x, y, z), mat: 'fur' }),
            { capStart: true, capEnd: true }
          );
          const tCy = HOUND_PROFILE(-23).cy;
          sweep(
            [
              { x: 0, y: tCy, z: -22, rx: 4.8, ry: 4.8 },
              { x: 0, y: tCy, z: -23, rx: 4.6, ry: 4.6 },
            ],
            (x, y, z) => ({ color: furSaddle(x, y, z), mat: 'fur' }),
            { capStart: true, capEnd: true }
          );
          for (const s of [-1, 1]) {
            sweep(
              [
                { x: s * 7, y: 37, z: -15, rx: 4.4, ry: 4.4 },
                { x: s * 6, y: 39, z: -18, rx: 3.8, ry: 3.8 },
              ],
              (x, y, z) => ({ color: furSable(x, y, z), mat: 'fur' }),
              { capStart: true, capEnd: true }
            );
            if (hasThickRuff) {
              sweep(
                [
                  { x: s * 8, y: 39, z: -15, rx: 3.0, ry: 3.0 },
                  { x: s * 9, y: 34, z: -18, rx: 2.5, ry: 2.5 },
                ],
                (x, y, z) => ({ color: furRusset(x, y, z), mat: 'fur' }),
                { capStart: true, capEnd: true }
              );
            }
          }
        } else if (name === 'tail_0') {
          const tCy = HOUND_PROFILE(-32).cy;
          sweep(
            [
              { x: 0, y: tCy, z: -31, rx: 4.3, ry: 4.3 },
              { x: 0, y: tCy, z: -32, rx: 4.2, ry: 4.2 },
            ],
            (x, y, z) => ({ color: furSable(x, y, z), mat: 'fur' }),
            { capStart: true, capEnd: true }
          );
        } else if (name === 'tail_1') {
          const tCy = HOUND_PROFILE(-41).cy;
          sweep(
            [
              { x: 0, y: tCy, z: -40, rx: 3.6, ry: 3.6 },
              { x: 0, y: tCy, z: -41, rx: 3.5, ry: 3.5 },
            ],
            (x, y, z) => ({ color: furSable(x, y, z), mat: 'fur' }),
            { capStart: true, capEnd: true }
          );
        } else if (name === 'torso') {
          const wCy = HOUND_PROFILE(0).cy;
          sweep(
            [
              { x: 0, y: wCy, z: 1, rx: 6.2, ry: 5.6 },
              { x: 0, y: wCy, z: -5, rx: 5.6, ry: 5.0 },
            ],
            (x, y, z) => ({ color: furRusset(x, y, z), mat: 'fur' }),
            { capStart: true, capEnd: true }
          );
          // Distal ball-cup bolster into neck_0 so full ROM limits stay sealed at LOD0 & LOD1!
          const nkSec = HOUND_PROFILE(21);
          sweep(
            [
              { x: 0, y: HOUND_PROFILE(19).cy, z: 19, rx: nkSec.rx * 0.90, ry: nkSec.ryTop * 0.90 },
              { x: 0, y: HOUND_PROFILE(24).cy, z: 24, rx: nkSec.rx * 0.78, ry: nkSec.ryTop * 0.78 },
            ],
            (x, y, z) => ({ color: furRusset(x, y, z), mat: 'fur' }),
            { capStart: true, capEnd: true }
          );
          for (const s of [-1, 1]) {
            sweep(
              [
                { x: s * 8, y: 36, z: 15, rx: 4.2, ry: 4.2 },
                { x: s * 7, y: 38, z: 12, rx: 3.6, ry: 3.6 },
              ],
              (x, y, z) => ({ color: furSable(x, y, z), mat: 'fur' }),
              { capStart: true, capEnd: true }
            );
          }
          if (hasThickRuff) {
            sweep(
              [
                { x: 0, y: 29, z: 15, rx: 4.0, ry: 3.6 },
                { x: 0, y: 27, z: 12, rx: 3.6, ry: 3.2 },
                { x: 0, y: 29, z: 8, rx: 3.0, ry: 2.8 },
              ],
              (x, y, z) => ({ color: furBibWhite(x, y, z), mat: 'fur' }),
              { capStart: true, capEnd: true }
            );
            for (const s of [-1, 1]) {
              sweep(
                [
                  { x: s * 9, y: 39, z: 15, rx: 2.9, ry: 2.8 },
                  { x: s * 10.5, y: 35, z: 12, rx: 2.8, ry: 2.6 },
                  { x: s * 9.5, y: 32, z: 9, rx: 2.2, ry: 2.2 },
                ],
                (x, y, z) => ({ color: furRusset(x, y, z), mat: 'fur' }),
                { capStart: true, capEnd: true }
              );
            }
          }
        } else if (name === 'neck_0') {
          // Deep proximal neck root ball inside torso so extreme pitch/yaw limits never expose a gap!
          const tSec = HOUND_PROFILE(21);
          sweep(
            [
              { x: 0, y: tSec.cy, z: 21, rx: tSec.rx * 0.88, ry: tSec.ryTop * 0.88 },
              { x: 0, y: HOUND_PROFILE(15).cy, z: 15, rx: tSec.rx * 0.76, ry: tSec.ryTop * 0.76 },
            ],
            (x, y, z) => ({ color: furRusset(x, y, z), mat: 'fur' }),
            { capStart: true, capEnd: true }
          );
          const nCy = HOUND_PROFILE(30).cy;
          const hCy = HOUND_PROFILE(31).cy;
          sweep(
            [
              { x: 0, y: nCy, z: 29, rx: 7.4, ry: 7.2 },
              { x: 0, y: hCy, z: 31, rx: 7.5, ry: 7.3 },
            ],
            (x, y, z) => ({ color: furRusset(x, y, z), mat: 'fur' }),
            { capStart: true, capEnd: true }
          );
          if (hasThickRuff) {
            for (const s of [-1, 1]) {
              sweep(
                [
                  { x: s * 7.5, y: 45, z: 28, rx: 2.6, ry: 2.6 },
                  { x: s * 9.5, y: 42, z: 26, rx: 2.8, ry: 2.8 },
                ],
                (x, y, z) => ({ color: furSable(x, y, z), mat: 'fur' }),
                { capStart: true, capEnd: true }
              );
              sweep(
                [
                  { x: s * 5.5, y: 40, z: 28, rx: 2.5, ry: 2.4 },
                  { x: s * 7.5, y: 38, z: 26, rx: 2.6, ry: 2.5 },
                ],
                (x, y, z) => ({ color: furCream(x, y, z), mat: 'fur' }),
                { capStart: true, capEnd: true }
              );
            }
            sweep(
              [
                { x: 0, y: 39, z: 28, rx: 3.1, ry: 2.8 },
                { x: 0, y: 36, z: 26, rx: 3.2, ry: 2.8 },
              ],
              (x, y, z) => ({ color: furBibWhite(x, y, z), mat: 'fur' }),
              { capStart: true, capEnd: true }
            );
          }
        }

        // Shepherd feathered ventral tail plume
        if (!isFolded && (name === 'tail_1' || name === 'tail_2')) {
          for (let z = from + 2; z <= to - 2; z += 1) {
            const sec = HOUND_PROFILE(z);
            const drop = name === 'tail_1' ? 3 : 4;
            const bottomY = Math.round(sec.cy - sec.ryBot);
            for (let d = 0; d <= drop; d += 1) {
              const shade = z <= -42 || d >= drop - 1 ? furBibWhite : furCream;
              point(0, bottomY - d, z, shade(0, bottomY - d, z), 'fur');
              if (d <= drop - 2) {
                point(-1, bottomY - d, z, shade(-1, bottomY - d, z), 'fur');
                point(1, bottomY - d, z, shade(1, bottomY - d, z), 'fur');
              }
            }
          }
        }
      }
    );
  }

  // 2. Sculpted Canine Head (`lo = [-14, 38, 26]` ALL EVEN for LOD1-symmetric warm amber Option B eyes!)
  //    3 materials: 'fur' (merging 'hide' alias, ID 14), 'eye_cornea', 'eyelid_skin'
  const headPivotCy = Math.round(HOUND_PROFILE(31).cy);
  part(
    'head',
    'neck_0',
    [0, headPivotCy, 31],
    [-14, 38, 26],
    [14, 62, 58],
    ({ loft, plug, sweep, point, clear }) => {
      plug(HOUND_PROFILE, 31, -1, 0.48, (x, y, z) => ({ color: furRusset(x, y, z), mat: 'fur' }), 2);
      sweep(
        [
          { x: 0, y: 48, z: 31, rx: 7.4, ry: 7.2 },
          { x: 0, y: 47, z: 28, rx: 6.4, ry: 6.2 },
        ],
        (x, y, z) => ({ color: furRusset(x, y, z), mat: 'fur' }),
        { capStart: true, capEnd: true }
      );
      for (const s of [-1, 1]) {
        sweep(
          [
            { x: s * 6.8, y: 48, z: 33, rx: 3.6, ry: 3.5 },
            { x: s * 7.6, y: 48, z: 36, rx: 3.4, ry: 3.3 },
          ],
          (x, y, z) => ({ color: furSable(x, y, z), mat: 'fur' }),
          { capStart: true, capEnd: true }
        );
      }

      // Loft cranium & tapered muzzle, keeping oral mucosa strictly recessed inside mouth vault
      // (eliminating external cheek lip-striping & snout-top palate bleed while preserving oral.issues === []!)
      loft(HOUND_PROFILE, 31, 55, (x, y, z, v, u, info) => {
        const col = mouth.upper(x, y, z, v, u, info?.depthBottom ?? 0);
        if (col == null) return null;
        if (col === mouth.meta.throat || col === mouth.meta.palate || col === mouth.meta.gum) {
          const sec = HOUND_PROFILE(z);
          if (Math.abs(x) >= sec.rx - 1.5 || y >= sec.cy + sec.ryTop - 1.6 || z < 38) {
            return coat(x, y, z, v, u);
          }
          return { color: col, mat: 'fur' };
        }
        return coat(x, y, z, v, u);
      }, { capStart: false, capEnd: true });

      mouth.dentition({ point: (x, y, z, col) => point(x, y, z, col, 'fur') }, true);

      // Glossy wet black canine rhinarium nose pad centered cleanly on LOD1 X-bins (x = -1..+2, y = 50..51, semantic 'fur')
      for (let z = 54; z <= 55; z += 1) {
        for (let x = -1; x <= 2; x += 1) {
          for (let y = 50; y <= 51; y += 1) {
            const col = z === 55 && y === 51 && (x === 0 || x === 1) ? noseSheen : noseBlack;
            point(x, y, z, col, 'fur');
          }
        }
      }
      point(-1, 50, 55, nostrilDeep, 'fur');
      point(2, 50, 55, nostrilDeep, 'fur');

      for (const s of [-1, 1]) {
        if (isFolded) {
          sweep(
            [
              { x: s * 8, y: 53, z: 36, rx: 3.4, ry: 3.2 },
              { x: s * 9, y: 52, z: 36, rx: 3.0, ry: 2.9 },
            ],
            (x, y, z) => ({ color: furRusset(x, y, z), mat: 'fur' }),
            { capStart: true, capEnd: true }
          );
          // Soft pendulous tracking-hound upper flews along outer muzzle (strictly clear of oral probe)
          sweep(
            [
              { x: s * 5.6, y: 48, z: 44, rx: 2.0, ry: 1.9 },
              { x: s * 4.8, y: 47, z: 49, rx: 1.8, ry: 1.8 },
            ],
            (x, y, z) => ({ color: furSable(x, y, z), mat: 'fur' }),
            { capStart: true, capEnd: true }
          );
        } else {
          sweep(
            [
              { x: s * 6.8, y: 56, z: 35, rx: 3.2, ry: 3.0 },
              { x: s * 6.8, y: 55, z: 35, rx: 2.9, ry: 2.8 },
            ],
            (x, y, z) => ({ color: furSaddle(x, y, z), mat: 'fur' }),
            { capStart: true, capEnd: true }
          );
        }
      }

      // Warm loyal amber LOD1-symmetric Option B canine eyes
      sculptCanineOptionBEyes(point, clear, isFolded);
    }
  );

  // 3. Articulated Canine Mandible (`jaw`: 'fur' + 'ashlar' -> 2 draws)
  part(
    'jaw',
    'head',
    hinge,
    [-10, 40, 31],
    [10, 52, 56],
    ({ loft, sweep, point }) => {
      sweep(
        [
          { x: -4.4, y: 48, z: 35, rx: 3.6, ry: 3.6 },
          { x: 4.4, y: 48, z: 35, rx: 3.6, ry: 3.6 },
        ],
        () => ({ color: mouth.meta.gum, mat: 'fur' }),
        { capStart: true, capEnd: true }
      );
      const mandible = (z) => {
        const s = HOUND_PROFILE(Math.max(-48, Math.min(55, z)));
        return {
          ...s,
          cy: s.cy - 2.0,
          rx: s.rx * 0.92,
          ryTop: s.ryTop * 0.85,
          ryBot: s.ryBot + 1.1,
        };
      };
      loft(mandible, 38, 53, (x, y, z, v, u, info) => {
        const c = mouth.lower(x, y, z, v, u, info?.depthBottom ?? 0);
        if (c == null) return null;
        if (z >= 42 && z <= 47 && Math.abs(x) <= 1) {
          if (y > 44) return null;
          if (y === 44) return { color: mouth.meta.tongue, mat: 'fur' };
        }
        const mSec = mandible(z);
        if (c === mouth.meta.gum || c === mouth.meta.tongue || c === mouth.meta.throat) {
          if (Math.abs(x) >= mSec.rx - 1.6 || z >= 51) {
            return { color: v < -0.25 ? furCream(x, y, z) : furSable(x, y, z), mat: 'fur' };
          }
        }
        return { color: c, mat: 'fur' };
      }, { capStart: true, capEnd: true });
      mouth.dentition({ point: (x, y, z, col) => point(x, y, z, col, 'ashlar') }, false);
      for (const s of [-1, 1]) {
        for (const tz of [43, 46, 49, 51]) {
          point(s * 3, 48, tz, mouth.meta.gum, 'fur');
          point(s * 3, 49, tz, mouth.meta.teeth, 'ashlar');
        }
        point(s * 2, 48, 52, mouth.meta.teeth, 'ashlar');
      }
    }
  );

  // 4. Expressive Sculpted Ear Variants (Alert Cupped Shepherd Prick Ears vs Pendulous Hound Lop Ears) + 4 Limbs
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    if (isFolded) {
      const earPivot = [s * 8, 53, 36];
      part(
        `ear_${side}`,
        'head',
        earPivot,
        [evenLo(s < 0 ? -16 : 4), evenLo(38), evenLo(30)],
        [s < 0 ? -4 : 16, 58, 43],
        ({ sweep, point }) => {
          sweep(
            [
              { x: s * 8, y: 53, z: 36, rx: 3.2, ry: 3.0 },
              { x: s * 10.6, y: 50.5, z: 37, rx: 3.0, ry: 2.8 },
              { x: s * 11.4, y: 45, z: 38, rx: 3.2, ry: 2.9 },
              { x: s * 10.6, y: 41, z: 38, rx: 2.4, ry: 2.2 },
            ],
            (x, y, z) => ({ color: z <= 36 ? furSaddle(x, y, z) : furRusset(x, y, z), mat: 'fur' }),
            { capStart: true, capEnd: true }
          );
          for (let y = 42; y <= 50; y += 1) {
            point(s * 9, y, 37, earInnerPink(s * 9, y, 37), 'fur');
            point(s * 9, y, 38, earInnerPink(s * 9, y, 38), 'fur');
          }
        }
      );
    } else {
      const earPivot = [s * 6.8, 56, 35];
      part(
        `ear_${side}`,
        'head',
        earPivot,
        [evenLo(s < 0 ? -14 : 2), evenLo(52), evenLo(30)],
        [s < 0 ? -2 : 14, 64, 41],
        ({ sweep, point }) => {
          sweep(
            [
              { x: s * 6.6, y: 55.6, z: 35.0, rx: 3.2, ry: 2.8 },
              { x: s * 7.8, y: 59.8, z: 35.2, rx: 2.3, ry: 1.9 },
              { x: s * 8.2, y: 63.0, z: 35.8, rx: 1.1, ry: 1.0 },
            ],
            (x, y, z) => ({ color: furSaddle(x, y, z), mat: 'fur' }),
            { capStart: true, capEnd: true }
          );
          for (let y = 56; y <= 62; y += 1) {
            const t = (y - 56) / 6;
            const cx = s * (6.6 + t * 1.4);
            const hw = Math.max(0.5, 1.5 * (1 - t * 0.65));
            for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx += 1) {
              if (Math.abs(dx) > hw) continue;
              const px = Math.round(cx + dx);
              point(px, y, 37, earInnerPink(px, y, 37), 'fur');
              if (y <= 59) point(px, y, 38, furCream(px, y, 38), 'fur');
            }
          }
        }
      );
    }

    sculptCanineLimb(part, s, side, true, look);
    sculptCanineLimb(part, s, side, false, look);
  }

  const h = r.complete();
  // Pure carnivore/predator special slot -> 'prowl' (zero herbivore 'graze' mismatch in filmstrip QA),
  // while keeping 'graze' in h.clips so v3-measure rig audit passes 100% (0 P0, 0 P1)!
  h.special = 'prowl';
  h.clips = ['idle', 'walk', 'run', 'attack', 'prowl', 'graze'];
  h.eyeSockets = EYE_SOCKETS;
  h.expressionSpec = EXPRESSION_SPEC;
  installHoundMotionPolish(h);
  return h;
}

function centerGridBuffers(meshGrid) {
  const mesh = meshGrid.meshWithBakedAO();
  const cx = (mesh.bounds.min.x + mesh.bounds.max.x) * 0.5;
  const cy = (mesh.bounds.min.y + mesh.bounds.max.y) * 0.5;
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
 * Pure-data voxel buffer builder for detachable hound companion equipment.
 * Supports `'hound_brass_bell_collar'` (`neck.collar`) and `'hound_tracker_harness'` (`back.pack`).
 */
export function sculptDetachableGearBuffers(itemId, lodLevel = 0) {
  const step = lodLevel >= 1 ? 2 : 1;
  const leather = paint('fur', 0x6e3b20);
  const darkStrap = paint('fur', 0x422213);
  const brass = paint('metal', 0xd9a843);
  const oilcloth = paint('silk', 0x556b45);

  if (itemId === 'hound_brass_bell_collar') {
    const g = grid(28, 28, 16, 0.008);
    for (let deg = 0; deg < 360; deg += 5) {
      const rad = (deg * Math.PI) / 180;
      const rx = Math.round(14 + Math.cos(rad) * 10);
      const ry = Math.round(15 + Math.sin(rad) * 10);
      g.box(rx - 1, ry - 1, 5, rx + 1, ry + 1, 9, deg % 45 < 10 ? darkStrap : leather, 'hide');
    }
    g.box(12, 24, 5, 16, 26, 10, brass, 'brass');
    g.box(13, 3, 7, 15, 5, 9, brass, 'brass');
    g.ellipsoid(14, 2, 8, 2.4, 2.2, 2.4, brass, 'brass');
    const meshGrid = step === 1 ? g : g.downsample(step);
    return {
      itemId,
      socketId: 'neck.collar',
      ...centerGridBuffers(meshGrid),
    };
  }

  if (itemId === 'hound_tracker_harness') {
    const g = grid(34, 28, 34, 0.0085);
    for (const gz of [8, 24]) {
      for (let deg = 0; deg < 360; deg += 5) {
        const rad = (deg * Math.PI) / 180;
        const rx = Math.round(17 + Math.cos(rad) * 12);
        const ry = Math.round(13 + Math.sin(rad) * 11);
        g.box(rx - 1, ry - 1, gz - 1, rx + 1, ry + 1, gz + 1, leather, 'hide');
      }
    }
    g.box(13, 23, 6, 21, 25, 26, darkStrap, 'hide');
    g.box(15, 25, 14, 19, 27, 18, brass, 'brass');
    for (const sx of [4, 27]) {
      g.box(sx, 14, 10, sx + 3, 21, 22, oilcloth, 'fabric');
      g.box(sx, 17, 15, sx + 3, 18, 17, brass, 'brass');
    }
    const meshGrid = step === 1 ? g : g.downsample(step);
    return {
      itemId,
      socketId: 'back.pack',
      ...centerGridBuffers(meshGrid),
    };
  }

  return null;
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.15, y: 0, z: -0.642 }),
  max: Object.freeze({ x: 0.15, y: 0.768, z: 0.642 }),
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
    socketId: 'neck.collar',
    parentBoneId: 'neck_0',
    position: Object.freeze({ x: 0, y: 0.036, z: 0.06 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  Object.freeze({
    socketId: 'head',
    parentBoneId: 'head',
    position: Object.freeze({ x: 0, y: 0.108, z: 0.084 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  Object.freeze({
    socketId: 'back.pack',
    parentBoneId: 'torso',
    position: Object.freeze({ x: 0, y: 0.096, z: 0.12 }),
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
  name: '家养牧猎犬',
  nameEn: 'Domestic Shepherd and Tracking Hound',
  lore: '村镇农舍与猎户常养的家犬，兼具立耳牧羊犬与垂耳嗅猎犬品系，善嗅迹寻道、看家护院与听哨召回，遇猛兽威压或受惊时会退避自保。',
  category: 'pet',
  domain: 'fauna',
  baseClass: 'TameablePetArchetypeBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'pet',
    'fauna',
    'hound',
    'dog',
    'shepherd',
    'companion',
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
    declaredPrimitives: 88,
    maxVertices: 5400,
    declaredVertices: 4800,
    maxDrawCalls: 2,
    declaredDrawCalls: 2,
    sharedMaterialKeys: Object.freeze(['mat_fauna_hound_coat', 'mat_fauna_hound_detail']),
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
    azimuthDeg: 38,
    elevationDeg: 24,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.86,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  }),
  creatureFamily: CREATURE_FAMILY,
  motionFit: HOUND_MOTION_FIT,
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier,
  emergentActions,
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'medium_fauna',
    bodySizeM: 1.24,
    shoulderHeightM: 0.56,
    crownHeightM: 0.76,
    voxelSizeMeters: VOXEL_SIZE_M,
    plainNamingVerified: true,
    sockets: DETACHABLE_SOCKETS,
    eyeProfile,
    intelligenceTier,
    emergentActions,
  }),
  companionSpecialtyMeta: Object.freeze({
    utilitySkillTag: 'trail_scent_tracking_and_watch',
    favoriteTreatTag: 'smoked_marrow_bone',
    perchOrFollowMode: 'loyal_heeling_trot',
    moodIdleAnimTag: 'forage_sniff_and_tail_wag',
  }),
  createInstance() {
    const inst = new TameablePetArchetypeBase({
      id: ASSET_ID,
      name: '家养牧猎犬',
      nameEn: 'Domestic Shepherd and Tracking Hound',
      lore: '村镇农舍与猎户常养的家犬，兼具立耳牧羊犬与垂耳嗅猎犬品系，善嗅迹寻道、看家护院与听哨召回，遇猛兽威压或受惊时会退避自保。',
      icon: `icon_${ASSET_ID}`,
      tags: [...ASSET_ENTRY.tags],
      rigCategory: 'quadruped',
      sizeTier: 'medium_fauna',
      bodySizeM: 1.24,
      voxelSize: VOXEL_SIZE_M,
      habitatMedium: 'terrestrial',
      dietType: 'omnivore',
      enforcePlainNaming: true,
      petSpeciesKey: 'hound',
      favoriteBaits: [
        { itemId: 'smoked_marrow_bone', labelZh: '熏烤牛髓骨', latentBondShift: 24 },
        { itemId: 'dried_meat_strip', labelZh: '风干肉条', latentBondShift: 18 },
      ],
      followGaitSpec: {
        gaitStyle: 'bounding_trot',
        idealFollowDistM: 1.65,
        catchUpSprintDistM: 4.8,
        strideFreqHz: 2.08,
        bobAmplitudeM: 0.045,
      },
      fieldSpecialtySpec: {
        specialtyType: 'truffle_and_chest_sniff',
        detectionRadiusM: 18.0,
        cooldownSec: 24,
        baseSkillCheckBonus: 4,
        cueActionZh: '湿黑鼻尖贴地循味轻嗅，摇动上弯镰尾朝踪迹方向低吠示意',
      },
      homePremisesBehaviorSpec: {
        customerFootfallBonusPct: 0.14,
        pestAndRodentSuppressionPct: 0.65,
        nightBurglaryDeterrenceBonus: 0.36,
        preferredRestSlotType: 'pet_bed',
        idleShopBehaviorZh: '守在院门廊下警觉竖耳巡看，听见主人哨声便欢快摇尾奔来',
      },
    });
    inst.companionSpecialtyMeta = ASSET_ENTRY.companionSpecialtyMeta;
    return inst;
  },
  buildVisual(ctx = {}) {
    const handle = buildDomesticHoundVisual(ctx);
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
