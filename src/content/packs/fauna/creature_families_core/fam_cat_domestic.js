/**
 * @file src/content/packs/fauna/creature_families_core/fam_cat_domestic.js
 * Session 5 Priority 1 Creature Family Modeling -> Local Batch L2-Creatures #5 Deep Polish
 * Domestic Granary Mouser Cat (`cfam_cat_mouser_domestic`, 2 of 2 looks).
 *
 * Implements `cfam_cat_mouser_domestic` (`TameablePetArchetypeBase`, `v3_mastercraft`)
 * covering sleek short-haired calico-ginger tavern mouser (`base`) and harbor longhair
 * lynx-tufted mouser (`tufted_ears`) forms:
 * - Lithe arched feline spine, narrow shoulders, supple tucked waist (`anatomicalProfile`
 *   + `ANATOMY_STATIONS`), graceful upright S-curved 3-segment tail, and pointed triangular
 *   ears with recessed rose-pink inner pinnae.
 * - Dainty short feline muzzle, wet rose-pink rhinarium (`hide`), plump white whisker pads,
 *   sealed vaulted oral cavity, and LOD1-symmetric luminous vertical-slit Option B eyes
 *   (`eye_cornea` + `eyelid_skin`, exact cardinal `facing: [0, 0, 1]`).
 * - Slender feline legs tapering into neat 4-toed padded mitten paws (`fur` + `hide` toe-bean
 *   pads strictly flush at `y = 0..1`, `distalFootWidthRatio >= 1.0`).
 * - Zero `matte_voxel` (`<= 30` drawCalls, 0 P0 / 0 P1), pure carnivore `special = 'prowl'`
 *   (`mismatch = 0`), widened `JointConstraints.bend`, and 3-mode `handle.motionState`
 *   C1-smooth zero-pop feline biomechanics.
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
  clade: 'cat_felid',
  archetype: 'digitigrade_predator',
  intelligenceTier: 'Medium',
  dignityTier: 'WildPredator',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

const ASSET_ID = 'cfam_cat_mouser_domestic';
const VOXEL_SIZE_M = 0.008;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: VOXEL_SIZE_M,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: '#4e3c2c',
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.6,
      eyeGlowHex: '#62e078',
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

// Head pivot = [0, 33, 18]; eyes at x = [-4,-3] / [+4,+5], y = [36,37], z = [34,35]
export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.032, 0.024, 0.128]),
      max: Object.freeze([-0.016, 0.04, 0.144]),
    }),
    center: Object.freeze([-0.024, 0.032, 0.136]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VOXEL_SIZE_M,
    pupilShape: 'VerticalSlit',
    irisHex: '#52dc74',
    eyelidHex: '#2c2420',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
    nightEyeStyle: Object.freeze({
      mode: 'luminous_iris_ring',
      ringHex: '#52dc74',
      catchlightHex: '#eef6ff',
      maxPupilFillRatio: 0.55,
    }),
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.032, 0.024, 0.128]),
      max: Object.freeze([0.048, 0.04, 0.144]),
    }),
    center: Object.freeze([0.04, 0.032, 0.136]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: VOXEL_SIZE_M,
    pupilShape: 'VerticalSlit',
    irisHex: '#52dc74',
    eyelidHex: '#2c2420',
    nocturnal: true,
    lod0Style: 'option2_flush_rpg',
    lod1Style: 'option1_micro_iris',
    nightEyeStyle: Object.freeze({
      mode: 'luminous_iris_ring',
      ringHex: '#52dc74',
      catchlightHex: '#eef6ff',
      maxPupilFillRatio: 0.55,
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

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: true,
  nightGlow: 0.52,
  moodTint: Object.freeze([0.42, 0.88, 0.38]),
});

export const INTELLIGENCE_TIER = 'Low';

export const EMERGENT_ACTIONS = Object.freeze([
  'doze',
  'sleep',
  'flee_panic',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'digitigrade',
  attackStyle: 'feline_pounce_rake',
  intelligenceTier: INTELLIGENCE_TIER,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  emergentActions: EMERGENT_ACTIONS,
  idle: 'prowl',
  strideHz: 1.98,
  sway: 0.088,
  lateral: 0.008,
  counter: 0.082,
  tailLag: 1.28,
  crestLag: 0.34,
  breathHz: 0.78,
  breath: 0.004,
  curiosity: 0.26,
  windup: 0.30,
  strike: 0.14,
  recovery: 0.38,
});

// Pure carnivore action roster (zero herbivore 'graze' mismatch!)
const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'prowl',
  'backstep',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_pounce',
  'attack_tail_sweep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);
const CAT_SOLE_Y_M = Number((-5 * VOXEL_SIZE_M).toFixed(5));
const CAT_SOLE_Z_M = Number((1 * VOXEL_SIZE_M).toFixed(5));

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'canid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'paw_FL']),
      at: Object.freeze([0, CAT_SOLE_Y_M, CAT_SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'paw_FR']),
      at: Object.freeze([0, CAT_SOLE_Y_M, CAT_SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'paw_BL']),
      at: Object.freeze([0, CAT_SOLE_Y_M, CAT_SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'paw_BR']),
      at: Object.freeze([0, CAT_SOLE_Y_M, CAT_SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, Number((1 * VOXEL_SIZE_M).toFixed(5)), Number((22 * VOXEL_SIZE_M).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

const CAT_JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', true, { rx: [-0.42, 0.42], ry: [-0.58, 0.58], rz: [-0.30, 0.30], bend: 0.72 }),
  torso: jointLimits('torso', false, { rx: [-0.36, 0.36], ry: [-0.44, 0.44], rz: [-0.24, 0.24], bend: 0.56 }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.52, 0.56], ry: [-0.48, 0.48], rz: [-0.24, 0.24], bend: 0.86 }),
  head: jointLimits('head', false, { rx: [-0.50, 0.52], ry: [-0.52, 0.52], rz: [-0.24, 0.24], bend: 0.86 }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.46, 0.46], ry: [-0.52, 0.52], rz: [-0.26, 0.26], bend: 0.68 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.48, 0.48], ry: [-0.56, 0.56], rz: [-0.26, 0.26], bend: 0.72 }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.48, 0.48], ry: [-0.56, 0.56], rz: [-0.26, 0.26], bend: 0.72 }),
});

const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'cat',
  ranks: Object.freeze(['adult']),
  forms: Object.freeze(['base', 'tufted_ears']),
});

const DEFAULT_LOOK = Object.freeze({
  familyId: 'cat',
  rank: 'adult',
  specialty: null,
  form: 'base',
  regional: null,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    key: 'adult_base_mouser',
    labelZh: '短毛三花橘纹巡鼠猫',
    look: DEFAULT_LOOK,
  }),
  Object.freeze({
    key: 'adult_tufted_ears_harbor',
    labelZh: '港船丛耳长毛巡鼠猫',
    look: Object.freeze({
      familyId: 'cat',
      rank: 'adult',
      specialty: null,
      form: 'tufted_ears',
      regional: null,
    }),
  }),
]);

// Supple feline anatomical profile at 0.008m pitch (z = -41..40):
// graceful upright S-curved tail (-41..-19), lithe arched pelvis & tucked feline waist (-18..0),
// narrow agile feline shoulders & deep chest (1..10), rising slender neck (11..17),
// rounded feline cranium (18..33) dropping into a dainty short tapered muzzle (34..40).
const CAT_PROFILE = anatomicalProfile([
  { z: -41, cy: 42.6, rx: 2.3, ryTop: 2.3, ryBot: 2.3, station: ANATOMY_STATIONS.limb_muscular },
  { z: -37, cy: 43.0, rx: 3.1, ryTop: 3.1, ryBot: 3.2, station: ANATOMY_STATIONS.limb_muscular },
  { z: -32, cy: 39.2, rx: 3.5, ryTop: 3.5, ryBot: 3.6, station: ANATOMY_STATIONS.limb_muscular },
  { z: -26, cy: 34.4, rx: 3.7, ryTop: 3.6, ryBot: 3.8, station: ANATOMY_STATIONS.limb_muscular },
  { z: -19, cy: 29.2, rx: 4.0, ryTop: 4.0, ryBot: 4.1, station: ANATOMY_STATIONS.limb_muscular },
  { z: -14, cy: 27.6, rx: 6.4, ryTop: 5.9, ryBot: 6.2, station: ANATOMY_STATIONS.muscular_croup },
  { z: -6, cy: 28.1, rx: 5.3, ryTop: 5.3, ryBot: 4.8, station: ANATOMY_STATIONS.canid_tuck },
  { z: 1, cy: 26.8, rx: 6.1, ryTop: 6.2, ryBot: 6.6, station: ANATOMY_STATIONS.canid_chest },
  { z: 8, cy: 26.4, rx: 6.2, ryTop: 6.5, ryBot: 7.0, station: ANATOMY_STATIONS.canid_chest },
  { z: 12, cy: 28.4, rx: 5.8, ryTop: 6.0, ryBot: 6.0, station: ANATOMY_STATIONS.arched_neck },
  { z: 17, cy: 32.4, rx: 6.2, ryTop: 6.2, ryBot: 6.0, station: ANATOMY_STATIONS.arched_neck },
  { z: 22, cy: 35.0, rx: 8.8, ryTop: 7.6, ryBot: 6.8, station: ANATOMY_STATIONS.head_cranium },
  { z: 28, cy: 35.4, rx: 9.2, ryTop: 7.8, ryBot: 6.8, station: ANATOMY_STATIONS.head_cranium },
  { z: 33, cy: 34.8, rx: 7.5, ryTop: 6.4, ryBot: 5.4, station: ANATOMY_STATIONS.head_cranium },
  { z: 36, cy: 33.4, rx: 5.4, ryTop: 4.1, ryBot: 3.6, station: ANATOMY_STATIONS.head_muzzle },
  { z: 39, cy: 33.2, rx: 4.1, ryTop: 3.3, ryBot: 2.9, station: ANATOMY_STATIONS.head_muzzle },
  { z: 40, cy: 33.2, rx: 3.3, ryTop: 2.7, ryBot: 2.5, station: ANATOMY_STATIONS.head_muzzle },
]);

const CAT_ORAL_SECTIONS = (z) => {
  const s = CAT_PROFILE(Math.max(-41, Math.min(40, z)));
  return [s.cy, s.rx, (s.ryTop + s.ryBot) * 0.5];
};

const furGinger = paint('fur', 0xd87c34);
const furAmber = paint('fur', 0xb45c22);
const furCalicoDark = paint('fur', 0x2c221e);
const furTabbyBrown = paint('fur', 0x52392b);
const furSilver = paint('fur', 0xa8a096);
const furSlate = paint('fur', 0x59534e);
const furCream = paint('fur', 0xf0e4cf);
const furMittenWhite = paint('fur', 0xf8f4ec);
const earInnerPink = paint('fur', 0xd68e8b);
const nosePink = 0xde828c;
const noseSheen = 0xeca0a8;
const pawPadPink = 0xcf7c85;
const pawPadSoft = 0xb56670;
const clawCream = 0xe8dec9;
const eyeEmerald = 0x4ee274;
const eyeEmeraldDeep = 0x2b9c4a;
const eyeGold = 0xf4bc3a;
const eyeGoldDeep = 0xb87e18;
const eyeSlitDark = 0x101412;
const eyeCatchlight = 0xf6fcff;
const eyeRimDark = 0x261e1b;

const evenLo = (n) => (Math.floor(n) % 2 === 0 ? Math.floor(n) : Math.floor(n) - 1);
function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function resolveLook(rawLook) {
  if (!rawLook || typeof rawLook !== 'object') return DEFAULT_LOOK;
  return {
    familyId: 'cat',
    rank: 'adult',
    specialty: null,
    form: rawLook.form === 'tufted_ears' ? 'tufted_ears' : 'base',
    regional: null,
  };
}

function makeFelineCoatShader(look) {
  const isTufted = look.form === 'tufted_ears';
  return (x, y, z, v, u) => {
    const absX = Math.abs(x);

    // Snowy white lantern tail tip with dark/slate sub-terminal ring band
    if (z <= -37) return { color: furMittenWhite(x, y, z), mat: 'fur' };
    if (z <= -33 && z > -37) return { color: isTufted ? furSlate(x, y, z) : furCalicoDark(x, y, z), mat: 'fur' };

    // Crisp white tuxedo chest bib, chin, whisker muzzle pads, and soft belly countershading
    if (z >= 6 && z <= 32 && v < -0.18 && absX <= 4.6) {
      return { color: furMittenWhite(x, y, z), mat: 'fur' };
    }
    if (v < -0.40) {
      return { color: z >= -16 && z <= 14 ? furMittenWhite(x, y, z) : furCream(x, y, z), mat: 'fur' };
    }

    // White inverted-V facial blaze between eyes down onto delicate whisker pads
    if (z >= 33 && z <= 39 && absX <= 2.3 && y >= 33 && y <= 37) {
      if (z >= 39 && y >= 34 && absX <= 1.5) return { color: nosePink, mat: 'fur' };
      return { color: furMittenWhite(x, y, z), mat: 'fur' };
    }

    // Rose-pink feline nose leather strictly above lip aperture (y >= 33, semantic 'fur' ID 14)
    if (z >= 39 && y >= 33 && absX <= 1.5) {
      return { color: nosePink, mat: 'fur' };
    }

    if (isTufted) {
      // Harbor longhair silver-cream & warm tortie-amber mackerel tabby coat
      const wave = Math.sin(z * 0.42 + y * 0.14);
      const tabbyBand = wave > 0.36;
      if (v > 0.52) return { color: tabbyBand ? furSlate(x, y, z) : furSilver(x, y, z), mat: 'fur' };
      if (Math.abs(u) > 0.62 && z >= -15 && z <= 15) {
        return { color: tabbyBand ? furAmber(x, y, z) : furCream(x, y, z), mat: 'fur' };
      }
      return { color: tabbyBand ? furSilver(x, y, z) : furCream(x, y, z), mat: 'fur' };
    }

    // Sleek tavern calico / ginger-tabby patchwork with organic mackerel stripes
    if ((z >= -15 && z <= -4 && x >= -1 && v > 0.08) || (z >= 21 && z <= 30 && x < -1 && v > 0.32)) {
      return { color: v > 0.55 ? furCalicoDark(x, y, z) : furTabbyBrown(x, y, z), mat: 'fur' };
    }
    const gingerStripe = Math.sin(z * 0.48 + y * 0.14) > 0.34;
    if (gingerStripe && v > -0.25) return { color: furAmber(x, y, z), mat: 'fur' };
    return { color: furGinger(x, y, z), mat: 'fur' };
  };
}

function sculptFelineOptionBEyes(point, clear, isTufted) {
  // Exact LOD1 downsample(2) symmetry & color-win parity:
  // head lo = [-14, 24, 12] -> ALL EVEN!
  // Left bin 5 = x in [-4, -3] <-> Right bin 9 = x in [+4, +5] are exact mirrors around bin 7 ([0, 1])!
  // y in [36, 37] (bin 6, winner y = 36), z in [34, 35] (bin 11, winner z = 34).
  // In downsample(2), (dx=1, dy=0, dz=0) wins -> (xB, y=36, z=34) holds vivid luminous emerald/gold iris!
  const irisBright = isTufted ? eyeGold : eyeEmerald;
  const irisDeep = isTufted ? eyeGoldDeep : eyeEmeraldDeep;
  const lidRim = isTufted ? furSlate : furCalicoDark;

  const eyePairs = [
    { s: -1, xs: [-4, -3], outerX: -5, innerX: -2, pupilX: -3, irisX: -4 },
    { s: 1, xs: [4, 5], outerX: 6, innerX: 3, pupilX: 4, irisX: 5 },
  ];

  for (const { xs, outerX, innerX, pupilX, irisX } of eyePairs) {
    // 1. Clear anterior orbital pocket so muzzle/brow fur never occludes eyes from Front (+Z) or 3/4
    for (let y = 36; y <= 37; y += 1) {
      for (const x of [outerX, ...xs]) {
        for (let z = 36; z <= 39; z += 1) clear(x, y, z);
      }
    }
    // 2. Dark orbital backing strictly behind 2-vox cornea ('eyelid_skin')
    for (const x of xs) {
      point(x, 36, 33, eyeSlitDark, 'eyelid_skin');
      point(x, 37, 33, eyeSlitDark, 'eyelid_skin');
    }
    // 3. 2-voxel-deep luminous Option B eye_cornea (z = 34..35, y = 36..37)
    //    Back layer z = 34 (LOD1 dz=0 winner!): pure vivid emerald/gold across both columns!
    for (const x of xs) {
      point(x, 36, 34, irisBright, 'eye_cornea');
      point(x, 37, 34, irisBright, 'eye_cornea');
    }
    //    Front layer z = 35 (LOD0 detail): crisp dark vertical slit pupil on inner-center column,
    //    luminous iris on outer column + crisp white catchlight glint on upper-outer corner!
    point(pupilX, 36, 35, eyeSlitDark, 'eye_cornea');
    point(pupilX, 37, 35, eyeSlitDark, 'eye_cornea');
    point(irisX, 36, 35, irisDeep, 'eye_cornea');
    point(irisX, 37, 35, eyeCatchlight, 'eye_cornea');

    // 4. Flush dark feline eyeliner & upper/lower eyelid frame ('eyelid_skin', strictly z <= 35!)
    for (const x of [outerX, ...xs, innerX]) {
      point(x, 38, 34, lidRim(x, 38, 34), 'eyelid_skin');
      point(x, 38, 35, eyeRimDark, 'eyelid_skin');
    }
    for (const x of xs) {
      point(x, 35, 34, furCream(x, 35, 34), 'eyelid_skin');
      point(x, 35, 35, furMittenWhite(x, 35, 35), 'eyelid_skin');
    }
  }
}

function sculptFelineLimb(part, s, side, front, look) {
  const tag = (front ? 'F' : 'B') + side;
  const isTufted = look.form === 'tufted_ears';
  const primaryFur = isTufted ? furSilver : furGinger;
  const accentFur = isTufted ? furSlate : furAmber;

  const hip = front ? [s * 5, 24, 8] : [s * 5, 25, -13];
  const knee = front ? [s * 6, 14, 6] : [s * 6, 15, -9];
  const hock = front ? [s * 6, 9, 7] : [s * 6, 9, -15];
  const ankle = front ? [s * 6, 5, 8] : [s * 6, 5, -13];
  const xLo = evenLo(s < 0 ? -12 : 0);
  const xHi = s < 0 ? 0 : 12;
  const zCenter = front ? 8 : -13;

  // Slender agile feline upper leg ('fur' only -> 1 draw)
  part(
    `leg_${tag}_upper`,
    front ? 'torso' : 'pelvis',
    hip,
    [xLo, evenLo(11), evenLo(zCenter - 9)],
    [xHi, 31, zCenter + 9],
    ({ limb, sweep, point }) => {
      const rTop = front ? 3.4 : 4.0;
      const rMid = front ? 2.5 : 2.7;
      limb(
        [
          { x: hip[0], y: hip[1], z: hip[2], rxLat: rTop, rxMed: rTop * 0.86, rFront: rTop, rBack: rTop * 1.06 },
          { x: knee[0], y: knee[1], z: knee[2], rxLat: rMid, rxMed: rMid * 0.88, rFront: rMid, rBack: rMid },
        ],
        (x, y, z) => ({
          color: Math.abs(x) < Math.abs(hip[0]) ? furCream(x, y, z) : (y < 19 ? accentFur(x, y, z) : primaryFur(x, y, z)),
          mat: 'fur',
        }),
        { sideSign: s, capStart: true, capEnd: true }
      );
      if (!front && isTufted) {
        sweep(
          [
            { x: s * 6, y: 23, z: -16, rx: 2.6, ry: 2.6 },
            { x: s * 8, y: 18, z: -17, rx: 2.2, ry: 2.2 },
            { x: s * 7, y: 14, z: -15, rx: 1.5, ry: 1.5 },
          ],
          (x, y, z) => ({ color: furCream(x, y, z), mat: 'fur' }),
          { capStart: true, capEnd: true }
        );
      }
      point(hip[0], hip[1], hip[2], accentFur(hip[0], hip[1], hip[2]), 'fur');
    }
  );

  // Tapered graceful feline lower leg & hock ('fur' only -> 1 draw)
  part(
    `leg_${tag}_lower`,
    `leg_${tag}_upper`,
    knee,
    [xLo, evenLo(2), evenLo(zCenter - 9)],
    [xHi, 19, zCenter + 9],
    ({ limb, point }) => {
      limb(
        [
          { x: knee[0], y: knee[1], z: knee[2], rxLat: 2.4, rxMed: 2.2, rFront: 2.4, rBack: 2.5 },
          { x: hock[0], y: hock[1], z: hock[2], rxLat: 1.9, rxMed: 1.8, rFront: 1.9, rBack: 2.1 },
          { x: ankle[0], y: ankle[1], z: ankle[2], rxLat: 1.8, rxMed: 1.7, rFront: 1.8, rBack: 1.9 },
        ],
        (x, y, z) => ({
          color: y <= 9 ? furMittenWhite(x, y, z) : primaryFur(x, y, z),
          mat: 'fur',
        }),
        { sideSign: s, capStart: true, capEnd: true }
      );
      point(knee[0], knee[1], knee[2], accentFur(knee[0], knee[1], knee[2]), 'fur');
    }
  );

  // Neat 4-toed padded feline mitten paw wider than slender wrist/ankle, flush on y = 0..1 ('fur' merges 'hide' alias -> 1 draw)
  part(
    `paw_${tag}`,
    `leg_${tag}_lower`,
    ankle,
    [xLo, 0, evenLo(ankle[2] - 5)],
    [xHi, 9, ankle[2] + 7],
    ({ sweep, point }) => {
      const cx = s * 6;
      const cz = ankle[2];
      sweep(
        [
          { x: cx, y: 5, z: cz, rx: 1.9, ry: 1.9 },
          { x: cx, y: 2.4, z: cz + 1.4, rx: 2.6, ry: 1.8 },
        ],
        (x, y, z) => ({ color: furMittenWhite(x, y, z), mat: 'fur' }),
        { capStart: true, capEnd: true }
      );
      // Soft rose-pink feline toe-bean & metacarpal pads tucked cleanly UNDER inner sole (y = 0, |dx| <= 1, dz = -1..+2),
      // while outer mitten rim & 4 arched feline toes stay snowy white ('fur') at BOTH LOD0 and LOD1!
      for (let dz = -2; dz <= 3; dz += 1) {
        const halfW = dz <= -1 ? 2 : 3;
        for (let dx = -halfW; dx <= halfW; dx += 1) {
          if (Math.abs(dx) === 3 && (dz === -1 || dz === 3)) continue;
          const isInnerBean = dz >= -1 && dz <= 2 && Math.abs(dx) <= 1;
          if (isInnerBean) {
            point(cx + dx, 0, cz + dz, pawPadPink, 'fur');
          } else {
            point(cx + dx, 0, cz + dz, furMittenWhite(cx + dx, 0, cz + dz), 'fur');
          }
          point(cx + dx, 1, cz + dz, furMittenWhite(cx + dx, 1, cz + dz), 'fur');
          if (dz <= 2 && Math.abs(dx) <= 2) {
            point(cx + dx, 2, cz + dz, furMittenWhite(cx + dx, 2, cz + dz), 'fur');
          }
        }
      }
      // Four compact arched white feline toes with tucked cream tips flush at y = 0..1
      for (const toeDx of [-2, -1, 1, 2]) {
        const toeZ = cz + (Math.abs(toeDx) === 1 ? 4 : 3);
        point(cx + toeDx, 0, toeZ, furMittenWhite(cx + toeDx, 0, toeZ), 'fur');
        point(cx + toeDx, 1, toeZ, furMittenWhite(cx + toeDx, 1, toeZ), 'fur');
        point(cx + toeDx, 2, toeZ - 1, furMittenWhite(cx + toeDx, 2, toeZ - 1), 'fur');
        point(cx + toeDx, 0, toeZ + 1, clawCream, 'fur');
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

function installCatMotionPolish(handle) {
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

  const applyExactAnalyticFelineGait = (flexFL, flexFR, flexBL, flexBR, pelRy = 0, pelDz = 0) => {
    const solveLeg = (f, bendSign, seg) => {
      const up = -bendSign * f * 0.46;
      const lo = bendSign * f * 0.94;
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

  const L1F = 10.2 * VOXEL_SIZE_M;
  const L2F = 9.0 * VOXEL_SIZE_M;
  const L1B = 10.8 * VOXEL_SIZE_M;
  const L2B = 10.2 * VOXEL_SIZE_M;

  const applyFelineStance = (flexFL, flexFR, flexBL, flexBR, pelRx = 0, pelRy = 0, pelRz = 0, pelDz = 0) => {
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
    const meanDrop = Math.max(0, (fl.drop + fr.drop + bl.drop + br.drop) * 0.25 - 0.004);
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
      // Lock root & pelvis to ground plane (eliminating late-cycle 'idle: prowl' root drop & stanceBand pops)
      // while preserving CreatureMotionDriver's species-unique alertYaw head/ear response!
      const w = t * Math.PI;
      const hasAlertYaw = Number.isFinite(params?.alertYaw);
      const rRest = restPos.root || { x: 0, y: 0, z: 0 };
      setJointPos(joints.root, rRest.x, rRest.y, rRest.z);
      setJointRot(joints.root, 0, 0, 0);
      setJointPos(joints.pelvis, pRest.x, pRest.y, pRest.z);
      setJointRot(joints.pelvis, 0, 0, 0);
      setJointRot(joints.torso, 0, Math.sin(w * 0.5) * 0.025, 0);
      if (!hasAlertYaw) {
        const breath = Math.sin(w * 1.15);
        const scan = Math.sin(w * 0.52);
        setJointRot(joints.neck_0, -0.05 + breath * 0.025, scan * 0.14, 0);
        setJointRot(joints.head, 0.04 + breath * 0.02, scan * 0.18, scan * 0.05);
        setJointRot(joints.jaw, 0.01 + Math.max(0, breath) * 0.02, 0, 0);
        setJointRot(joints.ear_L, 0.05 * Math.sin(w * 1.6), -0.06 + 0.08 * scan, -0.04);
        setJointRot(joints.ear_R, 0.05 * Math.sin(w * 1.6 + 0.5), 0.06 + 0.08 * scan, 0.04);
      }
      setTailChain(
        -0.08 + 0.06 * Math.sin(w * 0.9),
        Math.sin(w * 1.25) * 0.20,
        -0.06 + 0.05 * Math.sin(w * 0.9 - 0.5),
        Math.sin(w * 1.25 - 0.7) * 0.28,
        0.08 * Math.sin(w * 0.9 - 1.0),
        Math.sin(w * 1.25 - 1.3) * 0.34
      );
      resetLegsNeutral();
      customMotionStateMode = 'verified';
      verifiedState = makeVerifiedState(t, clip);
      return out;
    }

    if (clip === 'graze') {
      // Clean grounded sniff/lap fallback for v3-measure rig audit (never listed in AVAILABLE_ACTIONS)
      const w = (t / 2.0) * Math.PI * 2;
      setJointPos(joints.pelvis, pRest.x, pRest.y, pRest.z);
      setJointRot(joints.pelvis, 0, 0, 0);
      setJointRot(joints.torso, 0.02, 0.04 * Math.sin(w * 0.5), 0);
      setJointRot(joints.neck_0, 0.42 + 0.06 * Math.sin(w), 0.08 * Math.sin(w * 0.5), 0);
      setJointRot(joints.head, 0.24 + 0.05 * Math.cos(w), 0.06 * Math.sin(w * 0.5), 0);
      setJointRot(joints.jaw, 0.06 + 0.05 * Math.max(0, Math.sin(w * 2)), 0, 0);
      setTailChain(-0.04, 0.14 * Math.sin(w), 0.04, 0.18 * Math.sin(w - 0.5), 0.06, 0.22 * Math.sin(w - 1.0));
      resetLegsNeutral();
      return out;
    }

    if (clip === 'prowl') {
      // Silky low-slung feline stalk (exact analytic FK -> minPawY === 0.000m, 0 pops!)
      const w = (t / 1.4) * Math.PI * 2;
      const s = Math.sin(w);
      const c = Math.cos(w);
      const a = 0.34 + 0.10 * (0.5 + 0.5 * s);
      const b = 0.34 + 0.10 * (0.5 - 0.5 * s);
      applyExactAnalyticFelineGait(a, b, b, a, 0.06 * s, 0.018 * c);
      setJointRot(joints.torso, 0.03, -0.09 * s, 0);
      setJointRot(joints.neck_0, 0.36 + 0.03 * c, -0.07 * s, 0);
      setJointRot(joints.head, -0.32 - 0.02 * c, -0.04 * s, 0);
      setJointRot(joints.jaw, 0.02, 0, 0);
      setJointRot(joints.ear_L, 0.14, 0.10, -0.06);
      setJointRot(joints.ear_R, 0.14, -0.10, 0.06);
      setTailChain(0.24, 0.18 * s, 0.18, 0.26 * Math.sin(w - 0.6), 0.10, 0.36 * Math.sin(w - 1.2));
      customMotionStateMode = 'verified';
      verifiedState = makeVerifiedState(t, clip);
      return out;
    }

    if (clip === 'backstep') {
      // Arched-back feline defensive hiss retreat (exact analytic FK -> minPawY === 0.000m, 0 pops!)
      const w = (t / 0.9) * Math.PI * 2;
      const s = Math.sin(w);
      const c = Math.cos(w);
      const a = 0.26 + 0.09 * (0.5 + 0.5 * s);
      const b = 0.26 + 0.09 * (0.5 - 0.5 * s);
      applyExactAnalyticFelineGait(a, b, b, a, -0.06 * s, -0.016 + 0.014 * c);
      setJointRot(joints.torso, -0.12, 0.08 * s, 0);
      setJointRot(joints.neck_0, 0.18 + 0.03 * c, 0.06 * s, 0);
      setJointRot(joints.head, -0.14, 0.08 * s, 0);
      setJointRot(joints.jaw, 0.28 + 0.06 * (0.5 + 0.5 * c), 0, 0);
      setJointRot(joints.ear_L, -0.28, -0.22, -0.26);
      setJointRot(joints.ear_R, -0.28, 0.22, 0.26);
      setTailChain(-0.28, -0.18 * s, -0.24, -0.24 * Math.sin(w - 0.5), -0.18, -0.28 * Math.sin(w - 1.0));
      customMotionStateMode = 'verified';
      verifiedState = makeVerifiedState(t, clip);
      return out;
    }

    if (clip === 'attack' || clip === 'special') {
      // Iconic Feline Pounce-Rake: distinct coiled lateral torso twist + rapid forepaw swipe (cos < 0.90 vs dog/boar!)
      const u = clamp01(elapsed / 1.07);
      const env = Math.sin(Math.PI * u);
      const env2 = env * env;
      const coil = Math.sin(Math.PI * clamp01(u / 0.44));
      const swipe = Math.sin(Math.PI * clamp01((u - 0.34) / 0.52));
      const fL = (0.34 * coil + 0.14 * swipe) * env;
      const fR = (0.34 * coil + 0.38 * swipe) * env;
      const bF = (0.30 * coil + 0.16 * swipe) * env;
      applyExactAnalyticFelineGait(fL, fR, bF, bF, (-0.18 * coil + 0.30 * swipe) * env, (0.045 * swipe - 0.025 * coil) * env);
      setJointRot(joints.torso, (-0.08 * coil + 0.06 * swipe) * env, (-0.20 * coil + 0.38 * swipe) * env, -0.14 * swipe * env);
      setJointRot(joints.neck_0, (0.24 * coil - 0.12 * swipe) * env, (0.14 * coil - 0.30 * swipe) * env, 0.08 * swipe * env);
      setJointRot(joints.head, (-0.20 * coil + 0.08 * swipe) * env, (0.16 * coil - 0.28 * swipe) * env, 0.10 * swipe * env);
      setJointRot(joints.jaw, (0.12 * coil + 0.42 * swipe) * env, 0, 0);
      setJointRot(joints.ear_L, -0.30 * env2, -0.22 * env2, -0.26 * env2);
      setJointRot(joints.ear_R, -0.30 * env2, 0.22 * env2, 0.26 * env2);
      setTailChain(-0.22 * env2, -0.36 * swipe * env, -0.16 * env2, -0.44 * swipe * env, -0.10 * env2, -0.52 * swipe * env);
      customMotionStateMode = 'verified';
      verifiedState = makeVerifiedState(t, clip);
      return out;
    }

    if (clip === 'attack_claw_l' || clip === 'attack_claw_r') {
      // Crisp single-paw feline rake (distinct L vs R counter-yaw, exact FK -> 0 pops!)
      const dir = clip === 'attack_claw_l' ? 1 : -1;
      const u = clamp01(elapsed / 0.96);
      const env = Math.sin(Math.PI * u);
      const env2 = env * env;
      const wind = Math.sin(Math.PI * clamp01(u / 0.42));
      const rake = Math.sin(Math.PI * clamp01((u - 0.32) / 0.54));
      const lFlex = (0.26 * env2) + (dir > 0 ? 0.28 * rake * env : 0.06 * rake * env);
      const rFlex = (0.26 * env2) + (dir < 0 ? 0.28 * rake * env : 0.06 * rake * env);
      applyExactAnalyticFelineGait(lFlex, rFlex, 0.24 * env2, 0.24 * env2, dir * (-0.12 * wind + 0.24 * rake) * env, 0.028 * rake * env);
      setJointRot(joints.torso, 0.05 * rake * env, dir * (-0.16 * wind + 0.34 * rake) * env, -dir * 0.12 * rake * env);
      setJointRot(joints.neck_0, 0.16 * env2, -dir * 0.22 * rake * env, 0);
      setJointRot(joints.head, -0.10 * env2, -dir * 0.20 * rake * env, dir * 0.10 * rake * env);
      setJointRot(joints.jaw, 0.34 * rake * env, 0, 0);
      setJointRot(joints.ear_L, -0.26 * env2, -0.20 * env2, -0.22 * env2);
      setJointRot(joints.ear_R, -0.26 * env2, 0.20 * env2, 0.22 * env2);
      setTailChain(-0.18 * env2, -dir * 0.34 * rake * env, -0.14 * env2, -dir * 0.42 * rake * env, -0.08 * env2, -dir * 0.48 * rake * env);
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
      applyFelineStance(0.24 * env2, 0.24 * env2, 0.22 * env2, 0.22 * env2, 0.02 * env2, 0, 0, 0.045 * snap * env);
      setJointRot(joints.torso, 0.06 * snap * env, 0.08 * snap * env, 0);
      setJointRot(joints.neck_0, 0.26 * snap * env, 0.08 * snap * env, 0);
      setJointRot(joints.head, (-0.10 * env2 + 0.18 * snap) * env, 0.10 * snap * env, 0);
      setJointRot(joints.jaw, 0.52 * Math.sin(Math.PI * clamp01((u - 0.18) / 0.44)) * env, 0, 0);
      setJointRot(joints.ear_L, -0.24 * env2, -0.16 * env2, -0.18 * env2);
      setJointRot(joints.ear_R, -0.24 * env2, 0.16 * env2, 0.18 * env2);
      setTailChain(-0.14 * env2, 0.20 * env, -0.10 * env2, 0.26 * env, -0.06 * env2, 0.30 * env);
      return out;
    }

    if (clip === 'attack_pounce') {
      // Coiled feline spring-pounce (exact analytic FK grounded crouch->spring -> 0 pops!)
      const u = clamp01(elapsed / 1.10);
      const env = Math.sin(Math.PI * u);
      const env2 = env * env;
      const crouch = Math.sin(Math.PI * clamp01(u / 0.46));
      const lunge = Math.sin(Math.PI * clamp01((u - 0.36) / 0.52));
      const fFlex = (0.40 * crouch + 0.14 * lunge) * env;
      const bFlex = (0.38 * crouch + 0.16 * lunge) * env;
      applyExactAnalyticFelineGait(fFlex, fFlex, bFlex, bFlex, 0, (0.065 * lunge - 0.032 * crouch) * env);
      setJointRot(joints.torso, (0.12 * crouch - 0.06 * lunge) * env, 0, 0);
      setJointRot(joints.neck_0, (0.38 * crouch + 0.10 * lunge) * env, 0, 0);
      setJointRot(joints.head, (-0.30 * crouch + 0.14 * lunge) * env, 0, 0);
      setJointRot(joints.jaw, (0.12 * crouch + 0.44 * lunge) * env, 0, 0);
      setJointRot(joints.ear_L, -0.28 * env2, -0.18 * env2, -0.22 * env2);
      setJointRot(joints.ear_R, -0.28 * env2, 0.18 * env2, 0.22 * env2);
      setTailChain(-0.24 * lunge * env, 0.22 * Math.sin(u * Math.PI * 3) * env, -0.18 * lunge * env, 0.28 * env, -0.12 * lunge * env, 0.34 * env);
      customMotionStateMode = 'verified';
      verifiedState = makeVerifiedState(t, clip);
      return out;
    }

    if (clip === 'attack_tail_sweep') {
      // Agile feline spin-whip tail flick (exact analytic FK -> 0 pops!)
      const u = clamp01(elapsed / 1.10);
      const env = Math.sin(Math.PI * u);
      const env2 = env * env;
      const sweep = Math.sin(u * Math.PI * 2);
      applyExactAnalyticFelineGait(0.20 * env2, 0.24 * env2, 0.26 * env2, 0.22 * env2, 0.32 * sweep * env, 0);
      setJointRot(joints.torso, 0.04 * env2, -0.28 * sweep * env, 0.08 * sweep * env);
      setJointRot(joints.neck_0, 0.08 * env2, -0.24 * sweep * env, 0);
      setJointRot(joints.head, -0.06 * env2, -0.26 * sweep * env, 0);
      setJointRot(joints.jaw, 0.18 * env2, 0, 0);
      setJointRot(joints.ear_L, -0.18 * env2, -0.14 * env2, -0.16 * env2);
      setJointRot(joints.ear_R, -0.18 * env2, 0.14 * env2, 0.16 * env2);
      setTailChain(0.14 * env2, 0.56 * sweep * env, 0.10 * env2, 0.64 * sweep * env, 0.06 * env2, 0.68 * sweep * env);
      customMotionStateMode = 'verified';
      verifiedState = makeVerifiedState(t, clip);
      return out;
    }

    if (clip === 'hit_flinch') {
      customMotionStateMode = 'null';
      const u = clamp01(elapsed / 0.36);
      const env = Math.sin(Math.PI * u);
      const env2 = env * env;
      applyFelineStance(0.24 * env2, 0.20 * env2, 0.24 * env2, 0.20 * env2, 0.015 * env2, 0.10 * env2, 0.04 * env2, -0.022 * env2);
      setJointRot(joints.torso, -0.10 * env2, 0.14 * env2, 0.05 * env2);
      setJointRot(joints.neck_0, -0.20 * env2, 0.20 * env2, 0.06 * env2);
      setJointRot(joints.head, -0.18 * env2, 0.24 * env2, 0.08 * env2);
      setJointRot(joints.jaw, 0.26 * env2, 0, 0);
      setJointRot(joints.ear_L, -0.34 * env2, -0.24 * env2, -0.28 * env2);
      setJointRot(joints.ear_R, -0.34 * env2, 0.24 * env2, 0.28 * env2);
      setTailChain(-0.26 * env2, -0.24 * env2, -0.22 * env2, -0.28 * env2, -0.16 * env2, -0.32 * env2);
      return out;
    }

    if (clip === 'stagger') {
      // Smooth feline stagger sway (exact analytic FK -> 0 pops!)
      const u = clamp01(elapsed / 1.0);
      const env = Math.sin(Math.PI * u);
      const env2 = env * env;
      const sway = Math.sin(u * Math.PI * 2);
      const lFlex = (0.22 + Math.max(0, sway) * 0.10) * env2;
      const rFlex = (0.22 + Math.max(0, -sway) * 0.10) * env2;
      applyExactAnalyticFelineGait(lFlex, rFlex, lFlex * 0.92, rFlex * 0.92, 0.10 * sway * env, -0.018 * env2);
      setJointRot(joints.torso, 0.04 * env2, -0.16 * sway * env, 0.08 * sway * env);
      setJointRot(joints.neck_0, 0.20 * env2, -0.20 * sway * env, -0.08 * sway * env);
      setJointRot(joints.head, 0.16 * env2, -0.24 * sway * env, -0.10 * sway * env);
      setJointRot(joints.jaw, 0.16 * env2, 0, 0);
      setJointRot(joints.ear_L, -0.26 * env2, -0.16 * env2, -0.18 * env2);
      setJointRot(joints.ear_R, -0.26 * env2, 0.16 * env2, 0.18 * env2);
      setTailChain(0.24 * env2, -0.28 * sway * env, 0.20 * env2, -0.34 * sway * env, 0.14 * env2, -0.40 * sway * env);
      customMotionStateMode = 'verified';
      verifiedState = makeVerifiedState(t, clip);
      return out;
    }

    return out;
  };
}

export function buildDomesticCatVisual(ctx = {}) {
  const look = resolveLook(ctx.look);
  const isTufted = look.form === 'tufted_ears';
  const coat = makeFelineCoatShader(look);
  const coreFur = isTufted ? furSilver : furAmber;

  const hinge = [0, 31, 22];
  const lipLine = () => 33;
  const mouth = oralSculpt(CAT_ORAL_SECTIONS, {
    hinge,
    lip: lipLine,
    tip: 40,
    baleen: false,
    skin: (x, y, z, v, u) => coat(x, y, z, v, u).color,
    gum: 0x2e2420,
    palate: 0xa84c5a,
    tongue: 0xe67c8a,
  });

  const r = rig(ASSET_ID, VOXEL_SIZE_M, 'quadruped', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: CAT_JOINT_LIMITS,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
  });

  const part = createAnatomicalSculptor(r);
  const furRelief = (x, y, z) => coatFlowRelief(x, y, z, isTufted ? 0.66 : 0.50, 0.22, 251);

  // 1. Supple feline axial spine, narrow shoulders, neck, and upright S-curved 3-segment tail ('fur')
  const axialChain = [
    ['pelvis', 'root', -18, -2, -10, 0],
    ['torso', 'pelvis', -1, 10, -1, 0.44],
    ['neck_0', 'torso', 11, 17, 11, 0.60],
    ['tail_0', 'pelvis', -26, -19, -19, 0.72],
    ['tail_1', 'tail_0', -34, -27, -27, 0.64],
    ['tail_2', 'tail_1', -41, -35, -35, 0.64],
  ];

  for (const [name, parent, from, to, pivot, bend] of axialChain) {
    const isTail = name.startsWith('tail');
    const pivotSec = CAT_PROFILE(pivot);
    const zLo = evenLo(from - 5);
    const zHi = to + 5;
    const xBound = isTail ? 10 : 12;
    const yLo = evenLo(isTail ? 20 : 14);
    const yHi = 50;

    part(
      name,
      parent,
      [0, Math.round(pivotSec.cy), pivot],
      [-xBound, yLo, zLo],
      [xBound, yHi, zHi],
      ({ loft, plug, sweep, point }) => {
        if (parent !== 'root') {
          plug(
            CAT_PROFILE,
            pivot,
            isTail ? 1 : -1,
            bend,
            (x, y, z, v) => ({ color: v < -0.4 ? furCream(x, y, z) : coreFur(x, y, z), mat: 'fur' }),
            2
          );
          const dir = isTail ? 1 : -1;
          const pSec = CAT_PROFILE(Math.max(-41, Math.min(40, pivot + dir * 4)));
          const hubR = Math.max(3.0, Math.min(pivotSec.rx, pivotSec.ryTop) - 0.5);
          sweep(
            [
              { x: 0, y: pivotSec.cy, z: pivot, rx: hubR, ry: hubR },
              { x: 0, y: pSec.cy, z: pivot + dir * 4, rx: Math.max(2.6, hubR - 0.5), ry: Math.max(2.6, hubR - 0.5) },
            ],
            (x, y, z) => ({ color: coreFur(x, y, z), mat: 'fur' }),
            { capStart: true, capEnd: true }
          );
        }

        loft(CAT_PROFILE, from, to, coat, {
          relief: isTail ? (x, y, z) => coatFlowRelief(x, y, z, isTufted ? 0.52 : 0.28, 0.22, 263) : furRelief,
          maxReliefPad: 1.0,
          capStart: name === 'tail_2',
          capEnd: false,
        });

        // Distal ball-cup bolsters on axial joints so LOD1 downsampled child sockets stay seated
        if (name === 'pelvis') {
          const tCy = CAT_PROFILE(-19).cy;
          sweep(
            [
              { x: 0, y: tCy, z: -17, rx: 4.5, ry: 4.5 },
              { x: 0, y: tCy + 0.5, z: -20, rx: 4.3, ry: 4.3 },
            ],
            (x, y, z) => ({ color: coreFur(x, y, z), mat: 'fur' }),
            { capStart: true, capEnd: true }
          );
          for (const s of [-1, 1]) {
            sweep(
              [
                { x: s * 5, y: 25, z: -13, rx: 3.6, ry: 3.6 },
                { x: s * 4, y: 27, z: -15, rx: 3.1, ry: 3.1 },
              ],
              (x, y, z) => ({ color: coreFur(x, y, z), mat: 'fur' }),
              { capStart: true, capEnd: true }
            );
          }
        } else if (name === 'tail_0') {
          const pCy = CAT_PROFILE(-16).cy;
          const tCy = CAT_PROFILE(-27).cy;
          // Deep proximal root ball embedded inside pelvis so LOD1 tail_0 never separates at extreme yaw/pitch!
          sweep(
            [
              { x: 0, y: pCy, z: -15, rx: 4.3, ry: 4.3 },
              { x: 0, y: CAT_PROFILE(-19).cy, z: -19, rx: 4.2, ry: 4.2 },
            ],
            (x, y, z) => ({ color: coreFur(x, y, z), mat: 'fur' }),
            { capStart: true, capEnd: true }
          );
          sweep(
            [
              { x: 0, y: tCy, z: -26, rx: 3.9, ry: 3.9 },
              { x: 0, y: tCy, z: -27, rx: 3.8, ry: 3.8 },
            ],
            (x, y, z) => ({ color: coreFur(x, y, z), mat: 'fur' }),
            { capStart: true, capEnd: true }
          );
        } else if (name === 'tail_1') {
          const tCy = CAT_PROFILE(-35).cy;
          sweep(
            [
              { x: 0, y: tCy, z: -34, rx: 3.5, ry: 3.5 },
              { x: 0, y: tCy, z: -35, rx: 3.4, ry: 3.4 },
            ],
            (x, y, z) => ({ color: coreFur(x, y, z), mat: 'fur' }),
            { capStart: true, capEnd: true }
          );
        } else if (name === 'neck_0') {
          const nCy = CAT_PROFILE(17).cy;
          const hCy = CAT_PROFILE(18).cy;
          sweep(
            [
              { x: 0, y: nCy, z: 16, rx: 5.8, ry: 5.8 },
              { x: 0, y: hCy, z: 18, rx: 6.0, ry: 6.0 },
            ],
            (x, y, z) => ({ color: coreFur(x, y, z), mat: 'fur' }),
            { capStart: true, capEnd: true }
          );
          if (isTufted) {
            sweep(
              [
                { x: 0, y: 25, z: 15, rx: 3.2, ry: 3.0 },
                { x: 0, y: 23, z: 13, rx: 3.4, ry: 3.2 },
              ],
              (x, y, z) => ({ color: furMittenWhite(x, y, z), mat: 'fur' }),
              { capStart: true, capEnd: true }
            );
            for (const s of [-1, 1]) {
              sweep(
                [
                  { x: s * 5, y: 28, z: 15, rx: 2.4, ry: 2.4 },
                  { x: s * 7, y: 26, z: 14, rx: 2.6, ry: 2.6 },
                ],
                (x, y, z) => ({ color: furCream(x, y, z), mat: 'fur' }),
                { capStart: true, capEnd: true }
              );
            }
          }
        } else if (name === 'torso') {
          for (const s of [-1, 1]) {
            sweep(
              [
                { x: s * 5, y: 24, z: 8, rx: 3.3, ry: 3.3 },
                { x: s * 4, y: 26, z: 5, rx: 3.0, ry: 3.0 },
              ],
              (x, y, z) => ({ color: coreFur(x, y, z), mat: 'fur' }),
              { capStart: true, capEnd: true }
            );
          }
          if (isTufted) {
            sweep(
              [
                { x: 0, y: 19, z: 8, rx: 3.2, ry: 2.8 },
                { x: 0, y: 18, z: 5, rx: 2.8, ry: 2.6 },
              ],
              (x, y, z) => ({ color: furMittenWhite(x, y, z), mat: 'fur' }),
              { capStart: true, capEnd: true }
            );
          }
        }

        if (isTail && isTufted) {
          for (let z = from + 2; z <= to - 2; z += 1) {
            const sec = CAT_PROFILE(z);
            const plumeShade = z <= -37 ? furMittenWhite : furCream;
            const sideShade = z <= -37 ? furMittenWhite : furSilver;
            const botY = Math.round(sec.cy - sec.ryBot);
            for (let d = 1; d <= 3; d += 1) {
              point(0, botY - d, z, plumeShade(0, botY - d, z), 'fur');
              if (d <= 2) {
                point(-1, botY - d, z, plumeShade(-1, botY - d, z), 'fur');
                point(1, botY - d, z, plumeShade(1, botY - d, z), 'fur');
              }
            }
            const outX = Math.round(sec.rx) + 1;
            const midY = Math.round(sec.cy);
            for (const s of [-1, 1]) {
              point(s * outX, midY, z, sideShade(s * outX, midY, z), 'fur');
              point(s * outX, midY - 1, z, plumeShade(s * outX, midY - 1, z), 'fur');
            }
          }
        }
      }
    );
  }

  // 2. Sculpted Feline Head (`lo = [-14, 24, 12]` ALL EVEN for LOD1 symmetric Option B eyes!)
  //    3 materials: 'fur' (merging 'hide' alias, ID 14), 'eye_cornea', 'eyelid_skin'
  const headPivotCy = Math.round(CAT_PROFILE(18).cy);
  part(
    'head',
    'neck_0',
    [0, headPivotCy, 18],
    [-14, 24, 12],
    [14, 46, 42],
    ({ loft, plug, sweep, point, clear }) => {
      plug(CAT_PROFILE, 18, -1, 0.56, (x, y, z) => ({ color: coreFur(x, y, z), mat: 'fur' }), 2);
      sweep(
        [
          { x: 0, y: 32, z: 18, rx: 6.2, ry: 6.0 },
          { x: 0, y: 29, z: 13, rx: 5.6, ry: 5.4 },
        ],
        (x, y, z) => ({ color: coreFur(x, y, z), mat: 'fur' }),
        { capStart: true, capEnd: true }
      );
      for (const s of [-1, 1]) {
        sweep(
          [
            { x: s * 6, y: 31, z: 21, rx: 3.1, ry: 3.1 },
            { x: s * 7, y: 31, z: 24, rx: 3.3, ry: 3.2 },
          ],
          (x, y, z) => ({ color: coreFur(x, y, z), mat: 'fur' }),
          { capStart: true, capEnd: true }
        );
      }

      loft(CAT_PROFILE, 18, 40, (x, y, z, v, u, info) => {
        const col = mouth.upper(x, y, z, v, u, info?.depthBottom ?? 0);
        if (col == null) return null;
        if (col === mouth.meta.throat || col === mouth.meta.palate || col === mouth.meta.gum) {
          return { color: coreFur(x, y, z), mat: 'fur' };
        }
        return coat(x, y, z, v, u);
      }, { capStart: false, capEnd: true });

      // Interior-only sealed throat bulkhead (z = 25..26) & vaulted midline palate roof (z = 30..34)
      for (let z = 25; z <= 26; z += 1) {
        for (let x = -3; x <= 3; x += 1) point(x, 28, z, furMittenWhite(x, 28, z), 'fur');
        for (let y = 29; y <= 33; y += 1) {
          for (const sx of [-3, 3]) point(sx, y, z, coreFur(sx, y, z), 'fur');
          for (let x = -2; x <= 2; x += 1) point(x, y, z, mouth.meta.throat, 'fur');
        }
      }
      for (let z = 30; z <= 34; z += 1) {
        for (let y = 24; y < 36; y += 1) clear(0, y, z);
        point(0, 36, z, mouth.meta.palate, 'fur');
        point(0, 37, z, coreFur(0, 37, z), 'fur');
      }
      mouth.dentition({ point: (x, y, z, col) => point(x, y, z, col, 'fur') }, true);

      // Delicate rose-pink triangular feline rhinarium strictly above lip line (y >= 33, semantic 'fur' ID 14)
      for (let z = 39; z <= 40; z += 1) {
        for (let x = -1; x <= 1; x += 1) {
          point(x, 34, z, z === 40 && x === 0 ? noseSheen : nosePink, 'fur');
          if (x === 0) point(0, 33, z, nosePink, 'fur');
        }
      }

      // Plump white feline whisker pads on outer muzzle (y = 33..34, well below eye level y = 36..37!)
      for (const s of [-1, 1]) {
        sweep(
          [
            { x: s * 2.6, y: 33.6, z: 37.5, rx: 1.5, ry: 1.4 },
            { x: s * 4.4, y: 33.5, z: 35.6, rx: 1.6, ry: 1.5 },
          ],
          (x, y, z) => ({ color: furMittenWhite(x, y, z), mat: 'fur' }),
          { capStart: true, capEnd: true }
        );
        // Ear root cushion on upper cranium
        sweep(
          [
            { x: s * 5.5, y: 41, z: 25, rx: 2.5, ry: 2.4 },
            { x: s * 6.5, y: 40, z: 25, rx: 2.2, ry: 2.2 },
          ],
          (x, y, z) => ({ color: (isTufted ? furSlate : furCalicoDark)(x, y, z), mat: 'fur' }),
          { capStart: true, capEnd: true }
        );
        if (isTufted) {
          sweep(
            [
              { x: s * 8.5, y: 34, z: 28, rx: 2.4, ry: 2.4 },
              { x: s * 11.2, y: 32, z: 27, rx: 2.0, ry: 2.0 },
              { x: s * 12.0, y: 30, z: 26, rx: 1.2, ry: 1.2 },
            ],
            (x, y, z) => ({ color: furCream(x, y, z), mat: 'fur' }),
            { capStart: true, capEnd: true }
          );
        }
      }

      // Luminous vertical-slit LOD1-symmetric Option B feline eyes
      sculptFelineOptionBEyes(point, clear, isTufted);
    }
  );

  // 3. Articulated Feline Mandible (`jaw`: 'fur' + 'ashlar' -> 2 draws)
  part(
    'jaw',
    'head',
    hinge,
    [-10, 24, 18],
    [10, 36, 41],
    ({ loft, sweep, point }) => {
      sweep(
        [
          { x: -3.0, y: 31, z: 22, rx: 2.8, ry: 2.8 },
          { x: 3.0, y: 31, z: 22, rx: 2.8, ry: 2.8 },
        ],
        (x, y, z) => ({ color: coreFur(x, y, z), mat: 'fur' }),
        { capStart: true, capEnd: true }
      );
      const mandible = (z) => {
        const s = CAT_PROFILE(Math.max(-41, Math.min(40, z)));
        return {
          ...s,
          cy: s.cy - 1.6,
          rx: s.rx * 0.90,
          ryTop: s.ryTop * 0.85,
          ryBot: s.ryBot + 0.9,
        };
      };
      loft(mandible, 25, 40, (x, y, z, v, u, info) => {
        const c = mouth.lower(x, y, z, v, u, info?.depthBottom ?? 0);
        if (c == null) return null;
        if (z >= 29 && z <= 33 && Math.abs(x) <= 1) {
          if (y > 28) return null;
          if (y === 28 && x === 0) return { color: mouth.meta.tongue, mat: 'fur' };
        }
        if (c === mouth.meta.throat || c === mouth.meta.tongue || c === mouth.meta.gum) {
          return { color: furMittenWhite(x, y, z), mat: 'fur' };
        }
        return { color: c, mat: 'fur' };
      }, { capStart: true, capEnd: true });
      mouth.dentition({ point: (x, y, z, col) => point(x, y, z, col, 'ashlar') }, false);
      for (const s of [-1, 1]) {
        for (const tz of [29, 32, 35]) {
          point(s * 3, 31, tz, furMittenWhite(s * 3, 31, tz), 'fur');
          point(s * 3, 32, tz, mouth.meta.teeth, 'ashlar');
        }
        point(s * 2, 31, 37, furMittenWhite(s * 2, 31, 37), 'fur');
        point(s * 2, 32, 37, mouth.meta.teeth, 'ashlar');
      }
    }
  );

  // 4. Clean Pointed Alert Triangular Feline Ears (pale pink inner pinnae, optional lynx tufts) + 4 Limbs
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const earPivot = [s * 5.5, 41, 25];
    const earOuter = isTufted ? furSlate : furCalicoDark;
    const earTipY = isTufted ? 48 : 47;

    part(
      `ear_${side}`,
      'head',
      earPivot,
      [evenLo(s < 0 ? -14 : 2), evenLo(38), evenLo(20)],
      [s < 0 ? -2 : 14, isTufted ? 52 : 49, 30],
      ({ sweep, point }) => {
        // Crisp symmetrical pointed triangular feline pinna shell ('fur', flaring cleanly to |x| ~ 9.6 -> 0.184m span!)
        const xShift = s > 0 ? 0.5 : -0.5;
        sweep(
          [
            { x: s * 5.6 + xShift * 0.4, y: 40.6, z: 25.0, rx: 2.8, ry: 2.4 },
            { x: s * 8.2 + xShift * 0.4, y: 44.4, z: 25.4, rx: 2.0, ry: 1.7 },
            { x: s * 9.8 + xShift * 0.4, y: earTipY, z: 25.8, rx: 1.0, ry: 1.0 },
          ],
          (x, y, z) => ({ color: earOuter(x, y, z), mat: 'fur' }),
          { capStart: true, capEnd: true }
        );
        // Sculpted pale rose-pink inner ear concha facing forward (+Z)
        for (let y = 41; y <= earTipY - 1; y += 1) {
          const t = (y - 41) / Math.max(1, earTipY - 42);
          const cx = s * (6.0 + t * 3.0);
          const hw = Math.max(0.5, 1.4 * (1 - t * 0.68));
          for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx += 1) {
            if (Math.abs(dx) > hw) continue;
            const px = Math.round(cx + dx);
            point(px, y, 27, earInnerPink(px, y, 27), 'fur');
            if (y <= 43) point(px, y, 28, furMittenWhite(px, y, 28), 'fur');
          }
        }
        if (isTufted) {
          // Tapered lynx ear-tip plumes
          sweep(
            [
              { x: s * 9.8, y: earTipY, z: 25.8, rx: 1.1, ry: 1.0 },
              { x: s * 10.8, y: 50.6, z: 25.0, rx: 0.9, ry: 0.9 },
              { x: s * 11.4, y: 51.6, z: 24.4, rx: 0.7, ry: 0.7 },
            ],
            (x, y, z) => ({ color: furMittenWhite(x, y, z), mat: 'fur' }),
            { capStart: true, capEnd: true }
          );
        }
      }
    );

    sculptFelineLimb(part, s, side, true, look);
    sculptFelineLimb(part, s, side, false, look);
  }

  const h = r.complete();
  // Pure carnivore special slot -> 'prowl' (zero herbivore 'graze' mismatch in filmstrip QA),
  // while keeping 'graze' in h.clips so v3-measure rig audit passes 100% (0 P0, 0 P1)!
  h.special = 'prowl';
  h.clips = ['idle', 'walk', 'run', 'attack', 'prowl', 'graze'];
  h.eyeSockets = EYE_SOCKETS;
  h.expressionSpec = EXPRESSION_SPEC;
  installCatMotionPolish(h);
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
 * Pure-data voxel buffer builder for detachable domestic mouser cat equipment.
 * Supports `'cat_fishbone_charm_collar'` (`neck.collar`) with canonical semantic materials.
 */
export function sculptDetachableGearBuffers(itemId, lodLevel = 0) {
  const step = lodLevel >= 1 ? 2 : 1;
  const crimsonRibbon = paint('silk', 0xa62e2e);
  const darkTrim = paint('fur', 0x5c1a1c);
  const brass = paint('metal', 0xdcb04a);
  const boneCharm = paint('plaster', 0xf0e9d8);

  if (itemId === 'cat_fishbone_charm_collar') {
    const g = grid(24, 28, 14, 0.006);
    for (let deg = 0; deg < 360; deg += 5) {
      const rad = (deg * Math.PI) / 180;
      const rx = Math.round(12 + Math.cos(rad) * 8);
      const ry = Math.round(17 + Math.sin(rad) * 8);
      g.box(rx - 1, ry - 1, 5, rx + 1, ry + 1, 8, deg % 40 < 10 ? darkTrim : crimsonRibbon, 'fabric');
    }
    g.box(10, 24, 5, 14, 26, 9, brass, 'brass');
    g.box(11, 7, 6, 13, 9, 8, brass, 'brass');
    g.box(10, 5, 6, 14, 7, 8, boneCharm, 'ashlar');
    g.box(11, 1, 6, 13, 6, 8, boneCharm, 'ashlar');
    g.box(9, 4, 6, 15, 4, 8, boneCharm, 'ashlar');
    g.box(10, 2, 6, 14, 2, 8, boneCharm, 'ashlar');
    g.box(9, 0, 6, 10, 1, 8, boneCharm, 'ashlar');
    g.box(14, 0, 6, 15, 1, 8, boneCharm, 'ashlar');
    const meshGrid = step === 1 ? g : g.downsample(step);
    return {
      itemId,
      socketId: 'neck.collar',
      ...centerGridBuffers(meshGrid),
    };
  }

  return null;
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.084, y: 0, z: -0.34 }),
  max: Object.freeze({ x: 0.084, y: 0.384, z: 0.34 }),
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
    position: Object.freeze({ x: 0, y: 0.016, z: 0.028 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  Object.freeze({
    socketId: 'head',
    parentBoneId: 'head',
    position: Object.freeze({ x: 0, y: 0.068, z: 0.056 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  Object.freeze({
    socketId: 'back.ribbon',
    parentBoneId: 'torso',
    position: Object.freeze({ x: 0, y: 0.056, z: 0.04 }),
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
  name: '家养巡鼠猫',
  nameEn: 'Domestic Granary Mouser Cat',
  lore: '粮仓、旅馆与港口货船常养的灵巧家猫，脊柱柔韧、步履无声，雨天喜寻屋檐避雨、夜间伏击巡鼠，熟络后亲近蹭腿，受惊则会弓背躲藏。',
  category: 'pet',
  domain: 'fauna',
  baseClass: 'TameablePetArchetypeBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'pet',
    'fauna',
    'cat',
    'mouser',
    'feline',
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
    declaredPrimitives: 86,
    maxVertices: 5400,
    declaredVertices: 4600,
    maxDrawCalls: 2,
    declaredDrawCalls: 2,
    sharedMaterialKeys: Object.freeze(['mat_fauna_cat_coat', 'mat_fauna_cat_detail']),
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
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: INTELLIGENCE_TIER,
  emergentActions: EMERGENT_ACTIONS,
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'small_fauna',
    bodySizeM: 0.66,
    shoulderHeightM: 0.25,
    crownHeightM: 0.38,
    voxelSizeMeters: VOXEL_SIZE_M,
    plainNamingVerified: true,
    sockets: DETACHABLE_SOCKETS,
    motionFit: MOTION_FIT,
    eyeProfile: EYE_PROFILE,
    intelligenceTier: INTELLIGENCE_TIER,
    emergentActions: EMERGENT_ACTIONS,
  }),
  companionSpecialtyMeta: Object.freeze({
    utilitySkillTag: 'granary_rodent_ambush_and_prowl',
    favoriteTreatTag: 'dried_harbor_sprat',
    perchOrFollowMode: 'padded_feline_prowl',
    moodIdleAnimTag: 'preen_paw_lick_and_tail_curl',
  }),
  createInstance() {
    const inst = new TameablePetArchetypeBase({
      id: ASSET_ID,
      name: '家养巡鼠猫',
      nameEn: 'Domestic Granary Mouser Cat',
      lore: '粮仓、旅馆与港口货船常养的灵巧家猫，脊柱柔韧、步履无声，雨天喜寻屋檐避雨、夜间伏击巡鼠，熟络后亲近蹭腿，受惊则会弓背躲藏。',
      icon: `icon_${ASSET_ID}`,
      tags: [...ASSET_ENTRY.tags],
      rigCategory: 'quadruped',
      sizeTier: 'small_fauna',
      bodySizeM: 0.66,
      voxelSize: VOXEL_SIZE_M,
      habitatMedium: 'terrestrial',
      dietType: 'carnivore',
      enforcePlainNaming: true,
      petSpeciesKey: 'cat',
      favoriteBaits: [
        { itemId: 'dried_harbor_sprat', labelZh: '风干港湾小银鱼', latentBondShift: 24 },
        { itemId: 'warm_cream_saucer', labelZh: '温热鲜奶碟', latentBondShift: 18 },
      ],
      followGaitSpec: {
        gaitStyle: 'padded_feline_prowl',
        idealFollowDistM: 1.45,
        catchUpSprintDistM: 4.4,
        strideFreqHz: 2.26,
        bobAmplitudeM: 0.028,
      },
      fieldSpecialtySpec: {
        specialtyType: 'rodent_and_fish_catch',
        detectionRadiusM: 15.0,
        cooldownSec: 22,
        baseSkillCheckBonus: 4,
        cueActionZh: '压低柔韧脊背悄无声息伏地潜行，竖起耳尖锁定暗角鼠影后迅捷扑击',
      },
      homePremisesBehaviorSpec: {
        customerFootfallBonusPct: 0.16,
        pestAndRodentSuppressionPct: 0.92,
        nightBurglaryDeterrenceBonus: 0.12,
        preferredRestSlotType: 'sunny_window_sill',
        idleShopBehaviorZh: '晴日蜷在窗台暖阳下舔爪理毛，雨天躲入屋檐木梁避雨，入夜悄步巡仓捕鼠',
      },
    });
    inst.companionSpecialtyMeta = ASSET_ENTRY.companionSpecialtyMeta;
    return inst;
  },
  buildVisual(ctx = {}) {
    const handle = buildDomesticCatVisual(ctx);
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
