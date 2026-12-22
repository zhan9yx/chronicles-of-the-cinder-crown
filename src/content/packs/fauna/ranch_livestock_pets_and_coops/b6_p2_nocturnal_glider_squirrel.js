/**
 * @file src/content/packs/fauna/ranch_livestock_pets_and_coops/b6_p2_nocturnal_glider_squirrel.js
 * Creature V3.2 companion pet module: Nocturnal Glider Squirrel (夜行小飞鼠, c8_rnch_nocturnal_glider_squirrel).
 * Soft silver-grey coat with crisp charcoal dorsal stripe and warm cream belly, sculpted patagium
 * gliding membranes spanning the flanks between fore- and hind-limbs, large glossy dark nocturnal
 * eyes, articulated nibbling jaw via oralSculpt, multi-segment flattened plumed rudder tail,
 * and agile climbing paws grounded flush at y = 0.
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, sculptor, loftSocketPlug } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import { CANONICAL_COORDINATES, CANONICAL_UNITS, CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "rodent_lagomorph",
  archetype: "digitigrade_predator",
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
      lashHex: '#221b18',
      eyelidHex: "#58483c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.35,
      eyeGlowHex: "#f0bc52",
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
        -0.04,
        0,
        0.032
      ],
      "max": [
        -0.024,
        0.024,
        0.056
      ]
    },
    "center": [
      -0.032,
      0.012,
      0.044
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.008,
    "pupilShape": "Round",
    "irisHex": "#f0bc52",
    "eyelidHex": "#454852",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0bc52",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.032,
        0,
        0.032
      ],
      "max": [
        0.048,
        0.024,
        0.056
      ]
    },
    "center": [
      0.04,
      0.012,
      0.044
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.008,
    "pupilShape": "Round",
    "irisHex": "#f0bc52",
    "eyelidHex": "#454852",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0bc52",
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


export const ASSET_ID = 'c8_rnch_nocturnal_glider_squirrel';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c8_ranch_livestock_pets_and_coops';
export const VOXEL_SIZE = 0.008;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'fly_flap',
  'fly_glide',
  'attack',
  'special',
  'backstep',
  'attack_pounce',
  'hit_flinch',
  'stagger',
  'graze',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: true,
  moodTint: 'starlight_silver',
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.04, 0, 0.032], max: [-0.024, 0.024, 0.056] }, center: [-0.032, 0.012, 0.044], facing: [-1, 0, 0], voxelSize: 0.008, pupilShape: 'Round', irisHex: '#2a2730', eyelidHex: '#454852', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.032, 0, 0.032], max: [0.048, 0.024, 0.056] }, center: [0.04, 0.012, 0.044], facing: [1, 0, 0], voxelSize: 0.008, pupilShape: 'Round', irisHex: '#2a2730', eyelidHex: '#454852', nocturnal: true },
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'plantigrade',
  bendSign: 1,
  wingBind: 'spread',
  attackStyle: 'nimble_stab',
  intelligenceTier: 'Low',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['patagium_stretch', 'night_scan', 'branch_hop']),
  idle: 'graze',
  hearing: 'hound',
  strideHz: 1.85,
  sway: 0.04,
  stanceRoll: 0.025,
  bob: 0.018,
  headBob: 0.052,
  earTwitch: 0.36,
  jawOpen: 0.3,
  tailLag: 0.45,
  availableActions: AVAILABLE_ACTIONS,
});

const evenLo = (v) => Math.floor(v / 2) * 2;

const GLIDER_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.26, 0.28], ry: [-0.28, 0.28], rz: [-0.18, 0.18], bend: 0.28 }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.46, 0.52], ry: [-0.46, 0.46], rz: [-0.24, 0.24], bend: 0.5 }),
  head: jointLimits('head', false, { rx: [-0.48, 0.52], ry: [-0.56, 0.56], rz: [-0.28, 0.28], bend: 0.52 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.38], ry: [0, 0], rz: [0, 0] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.4, 0.4], ry: [-0.36, 0.36], rz: [-0.42, 0.42] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.4, 0.4], ry: [-0.36, 0.36], rz: [-0.42, 0.42] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.42, 0.42], ry: [-0.42, 0.42], rz: [-0.24, 0.24], bend: 0.44 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.46, 0.46], ry: [-0.48, 0.48], rz: [-0.28, 0.28], bend: 0.48 }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.5, 0.5], ry: [-0.52, 0.52], rz: [-0.3, 0.3], bend: 0.52 }),
  wing_L_shoulder: jointLimits('wing_L_shoulder', false, { rx: [-0.38, 0.38], ry: [-0.46, 0.46], rz: [-0.92, 0.84] }),
  wing_R_shoulder: jointLimits('wing_R_shoulder', false, { rx: [-0.38, 0.38], ry: [-0.46, 0.46], rz: [-0.84, 0.92] }),
  wing_L_inner: jointLimits('wing_L_inner', false, { rx: [-0.32, 0.32], ry: [-0.4, 0.4], rz: [-0.78, 0.78] }),
  wing_R_inner: jointLimits('wing_R_inner', false, { rx: [-0.32, 0.32], ry: [-0.4, 0.4], rz: [-0.78, 0.78] }),
  wing_L_wrist: jointLimits('wing_L_wrist', false, { rx: [-0.28, 0.28], ry: [-0.36, 0.36], rz: [-0.68, 0.68] }),
  wing_R_wrist: jointLimits('wing_R_wrist', false, { rx: [-0.28, 0.28], ry: [-0.36, 0.36], rz: [-0.68, 0.68] }),
  wing_L_tip: jointLimits('wing_L_tip', false, { rx: [-0.24, 0.24], ry: [-0.32, 0.32], rz: [-0.58, 0.58] }),
  wing_R_tip: jointLimits('wing_R_tip', false, { rx: [-0.24, 0.24], ry: [-0.32, 0.32], rz: [-0.58, 0.58] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [-0.85, 0.02], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [-0.85, 0.02], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.02, 0.85], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.02, 0.85], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'canid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'paw_FL']),
      at: Object.freeze([0, -2 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'paw_FR']),
      at: Object.freeze([0, -2 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'paw_BL']),
      at: Object.freeze([0, -2 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'paw_BR']),
      at: Object.freeze([0, -2 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'nose_tip',
      bone: 'head',
      at: Object.freeze([0, -1 * VOXEL_SIZE, 10 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

const PAL = Object.freeze({
  // Soft silver-grey nocturnal fur
  furLight: 0xb8bcc4,
  furSilver: 0x9ca0a8,
  furShade: 0x737780,
  // Signature charcoal dorsal & facial mask stripe
  stripeDark: 0x2b2d34,
  stripeMid: 0x454852,
  // Warm cream belly & patagium underside
  bellyWhite: 0xf7f5ef,
  bellyCream: 0xeae5da,
  membraneEdge: 0x353842,
  membraneTop: 0x878b94,
  membraneUnder: 0xefeae0,
  // Large glossy nocturnal eyes, rosy nose & ears
  eyeLarge: 0x111015,
  eyeRim: 0x2a2730,
  eyeGlint: 0xffffff,
  nosePink: 0xd98794,
  earOuter: 0x52555f,
  earInner: 0xd6a4ac,
  // Oral cavity
  throat: 0x351d29,
  palate: 0x8f4750,
  gum: 0x2e2420,
  tongue: 0xe0848d,
  // Agile climbing paws & claws
  pawPink: 0xc99ca3,
  pawShade: 0x8a7d82,
  clawDark: 0x2d292a,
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

function shadeGliderBody(x, y, z, ny = 0, nx = 0) {
  const h = hash3(x, y, z);
  // Warm cream belly and chest
  if (ny < -0.3) {
    return h > 0.6 ? PAL.bellyCream : PAL.bellyWhite;
  }
  // Signature crisp dark dorsal stripe along the spine centerline
  if (ny > 0.55 && Math.abs(nx) < 0.26) {
    return Math.abs(nx) < 0.16 ? PAL.stripeDark : PAL.stripeMid;
  }
  return h > 0.7 ? PAL.furLight : h < 0.24 ? PAL.furShade : PAL.furSilver;
}

function shadeGliderHead(x, y, z, ny = 0, nx = 0) {
  const h = hash3(x, y, z);
  // Cream throat & lower cheeks
  if (ny < -0.25) {
    return h > 0.55 ? PAL.bellyCream : PAL.bellyWhite;
  }
  // Signature dark forehead stripe running forward between the eyes
  if (ny > 0.45 && Math.abs(nx) < 0.26 && z <= 22) {
    return PAL.stripeDark;
  }
  // Dark facial bandit stripe from ear through eye socket
  if (Math.abs(nx) > 0.45 && ny > -0.15 && ny < 0.4 && z >= 13 && z <= 21) {
    return PAL.stripeMid;
  }
  return h > 0.68 ? PAL.furLight : h < 0.22 ? PAL.furShade : PAL.furSilver;
}

function buildProfiles() {
  // Compact plush glider body with gentle arched back (z = -16..15)
  const body = axialProfile([
    [-16, 10.6, 3.6, 3.4],
    [-11, 11.4, 6.4, 5.4],
    [-4, 11.8, 7.6, 6.2],
    [4, 12.2, 7.4, 6.0],
    [10, 13.4, 5.8, 5.2],
    [15, 14.8, 4.8, 4.6],
  ]);

  // Cute rounded sugar-glider head with short pointed snout (z = 10..26)
  const head = axialProfile([
    [7, 13.8, 4.2, 4.0],
    [10, 14.4, 4.6, 4.4],
    [14, 16.4, 6.2, 5.8],
    [18, 16.6, 6.0, 5.6],
    [22, 15.6, 4.2, 4.0],
    [25, 14.8, 2.4, 2.4],
    [26, 14.6, 1.6, 1.6],
  ]);

  // Multi-segment flattened plumed rudder tail (dorsoventrally wide & flat: rx > ry)
  const tail = axialProfile([
    [-40, 15.6, 2.4, 1.2],
    [-34, 16.4, 4.4, 1.6],
    [-28, 15.4, 4.8, 1.8],
    [-22, 13.6, 4.6, 2.0],
    [-16, 11.4, 4.0, 2.4],
    [-12, 11.2, 3.8, 2.8],
    [-9, 11.4, 3.6, 2.8],
  ]);

  return { body, head, tail };
}

function buildGliderRig(id = ASSET_ID, ctx = {}) {
  const { body, head, tail } = buildProfiles();
  const lodStep = ctx.lodLevel >= 1 ? 2 : 1;

  // Articulated nibbling rodent/glider mouth via oralSculpt
  const hinge = [0, 14, 19];
  const mouth = oralSculpt(head, {
    hinge,
    lip: (z) => 14.2 - 0.03 * (z - 19),
    tip: 25,
    baleen: false,
    skin: (x, y, z, ny, nx) => {
      if (z >= 25 && Math.abs(nx) < 0.7 && ny > -0.2) return PAL.nosePink;
      return shadeGliderHead(x, y, z, ny, nx);
    },
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const plugTorsoPelvis = loftSocketPlug(body, -3, -1, 0.28, 2);
  const plugNeckTorso = loftSocketPlug(body, 10, -1, 0.34, 2);
  const plugHeadNeck = loftSocketPlug(head, 14, -1, 0.36, 2);
  const plugTailPelvis = loftSocketPlug(tail, -15, 1, 0.34, 2);

  const kernel = rig(id, VOXEL_SIZE, 'quadruped', ctx, {
    oral: { ...mouth.meta, back: 20, tip: 26 },
    limits: GLIDER_JOINT_LIMITS,
    motionFit: MOTION_FIT,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
    solve(n, t, clip) {
      if (!n.name.startsWith('wing_')) return;
      const s = n.name.includes('_L_') ? -1 : 1;
      const isFlap = clip === 'fly_flap' || clip === 'attack_pounce' || clip === 'special';
      const isGlide = clip === 'fly_glide' || clip === 'run';
      const isSleep = clip === 'sleep';
      const beat = isFlap
        ? Math.sin(t * 7.8)
        : isGlide
          ? 0.14 * Math.sin(t * 2.6)
          : 0.04 * Math.sin(t * 2.2);
      if (n.name.endsWith('_shoulder')) {
        n.rotation.z = s * (isSleep ? -0.45 : isFlap ? 0.32 * beat : isGlide ? 0.08 + beat : -0.18 + beat);
        n.rotation.y = s * (isGlide ? 0.08 : isFlap ? 0.12 * Math.cos(t * 7.8) : -0.06);
      } else if (n.name.endsWith('_inner')) {
        n.rotation.z = s * (isSleep ? -0.35 : isFlap ? 0.28 * Math.sin(t * 7.8 - 0.45) : isGlide ? 0.04 : -0.14);
      } else if (n.name.endsWith('_wrist')) {
        n.rotation.z = s * (isSleep ? -0.28 : isFlap ? 0.24 * Math.sin(t * 7.8 - 0.9) : isGlide ? 0.02 : -0.12);
      } else if (n.name.endsWith('_tip')) {
        n.rotation.z = s * (isSleep ? -0.22 : isFlap ? 0.2 * Math.sin(t * 7.8 - 1.35) : isGlide ? 0.06 * Math.sin(t * 2.6) : -0.1);
      }
    },
  });

  const part = sculptor(kernel);

  // 1. PELVIS (plush silver-grey hindquarters + rear patagium membrane anchor skirt)
  part('pelvis', 'root', [0, 11, -10], [-14, 5, -18], [14, 19, -1], (draw) => {
    draw.loft(body, -16, -2, shadeGliderBody);
    // Rear flank patagium gliding membrane fold blending into hind legs
    for (const s of [-1, 1]) {
      for (let z = -13; z <= -2; z++) {
        const t = (z + 13) / 11;
        const reachX = Math.round(7.5 + Math.sin(t * Math.PI * 0.5) * 5.2);
        const yMem = Math.round(10.6 + t * 0.8);
        for (let ix = 6; ix <= reachX; ix++) {
          const isOuterEdge = ix >= reachX - 1;
          draw.point(s * ix, yMem + 1, z, isOuterEdge ? PAL.membraneEdge : PAL.membraneTop);
          draw.point(s * ix, yMem, z, isOuterEdge ? PAL.membraneEdge : PAL.membraneUnder);
        }
      }
    }
  });

  // 2. TORSO (arched plush silver-grey body anchoring 4-segment articulated patagium glider wings)
  part('torso', 'pelvis', [0, 12, -3], [-10, 5, plugTorsoPelvis.from], [10, 20, 13], (draw) => {
    plugTorsoPelvis.draw(draw.loft, PAL.furShade);
    draw.loft(body, -3, 11, shadeGliderBody);
  });

  // 2b. ARTICULATED 4-SEGMENT FOLDED GLIDER PATAGIUM WINGS (wing_{L,R}_{shoulder,inner,wrist,tip})
  const paintPatagiumSegment = (draw, xStart, xEnd, zF0, zB0, zF1, zB1, yBase, hasLeadingEdge = true) => {
    const xMin = Math.min(xStart, xEnd);
    const xMax = Math.max(xStart, xEnd);
    const span = Math.max(1, xMax - xMin);
    for (let x = xMin; x <= xMax; x++) {
      const t = Math.abs(x - xStart) / span;
      const zF = Math.round(zF0 + (zF1 - zF0) * t);
      const zB = Math.round(zB0 + (zB1 - zB0) * t);
      const yCur = Math.round(yBase - t * 0.8);
      for (let z = zB; z <= zF; z++) {
        const isRim = (hasLeadingEdge && z >= zF - 1) || z <= zB + 1;
        const topCol = isRim ? PAL.membraneEdge : t > 0.65 ? PAL.furShade : PAL.membraneTop;
        const botCol = isRim ? PAL.membraneEdge : PAL.membraneUnder;
        draw.point(x, yCur + 1, z, topCol);
        draw.point(x, yCur, z, botCol);
      }
    }
  };

  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const x0 = s * 6;
    const x1 = s * 10;
    const x2 = s * 14;
    const x3 = s * 18;
    const x4 = s * 22;

    part(
      `wing_${side}_shoulder`,
      'torso',
      [x0, 12, 3],
      [evenLo(Math.min(x0, x1) - 2), evenLo(8), evenLo(-11)],
      [Math.ceil(Math.max(x0, x1) + 2), 16, 12],
      (draw) => {
        draw.rod([[x0, 12, 8, 1.4], [x1, 12, 8, 1.3]], PAL.furShade);
        paintPatagiumSegment(draw, x0, x1, 9, -8, 9, -7, 11, true);
      },
    );

    part(
      `wing_${side}_inner`,
      `wing_${side}_shoulder`,
      [x1, 12, 2],
      [evenLo(Math.min(x1, x2) - 2), evenLo(8), evenLo(-10)],
      [Math.ceil(Math.max(x1, x2) + 2), 16, 12],
      (draw) => {
        draw.rod([[x1, 12, 8, 1.3], [x2, 11, 7, 1.2]], PAL.membraneEdge);
        paintPatagiumSegment(draw, x1, x2, 9, -7, 8, -6, 11, true);
      },
    );

    part(
      `wing_${side}_wrist`,
      `wing_${side}_inner`,
      [x2, 11, 1],
      [evenLo(Math.min(x2, x3) - 2), evenLo(7), evenLo(-9)],
      [Math.ceil(Math.max(x2, x3) + 2), 15, 11],
      (draw) => {
        draw.rod([[x2, 11, 7, 1.2], [x3, 11, 5, 1.1]], PAL.membraneEdge);
        paintPatagiumSegment(draw, x2, x3, 8, -6, 6, -5, 10, true);
      },
    );

    part(
      `wing_${side}_tip`,
      `wing_${side}_wrist`,
      [x3, 11, 0],
      [evenLo(Math.min(x3, x4) - 2), evenLo(7), evenLo(-8)],
      [Math.ceil(Math.max(x3, x4) + 2), 15, 9],
      (draw) => {
        draw.rod([[x3, 11, 5, 1.1], [x4, 10, 2, 0.9]], PAL.membraneEdge);
        paintPatagiumSegment(draw, x3, x4, 6, -5, 3, -3, 10, true);
      },
    );
  }

  // 3. NECK_0 (soft plush collar transitioning smoothly into head)
  part('neck_0', 'torso', [0, 14, 10], [-7, 9, plugNeckTorso.from], [7, 20, 16], (draw) => {
    plugNeckTorso.draw(draw.loft, PAL.furShade);
    draw.loft(body, 10, 15, shadeGliderBody);
  });

  // 4. HEAD (Option B Living Nocturnal Eyes, bandit mask stripes, rosy button nose, nibbling upper jaw)
  {
    const lo = [-8, 10, plugHeadNeck.from];
    const hi = [8, 24, 28];
    const pivot = [0, 16, 14];
    kernel.bone('head', 'neck_0', pivot, [hi[0] - lo[0] + 1, hi[1] - lo[1] + 1, hi[2] - lo[2] + 1], [pivot[0] - lo[0], pivot[1] - lo[1], pivot[2] - lo[2]], (g) => {
      const point = (x, y, z, color, mat = 1) => {
        if (color != null && color !== 0) g.set(Math.round(x) - lo[0], Math.round(y) - lo[1], Math.round(z) - lo[2], color, mat);
      };
      const clear = (x, y, z) => {
        g.clear(Math.round(x) - lo[0], Math.round(y) - lo[1], Math.round(z) - lo[2]);
      };
      const loft = (profile, start, end, shade) => {
        for (let z = start; z <= end; z++) {
          const [cy, rx, ry] = profile(z);
          for (let x = -Math.floor(rx); x <= rx; x++) {
            const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
            for (let y = Math.ceil(cy - dy); y <= cy + dy; y++) {
              const col = typeof shade === 'function' ? shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy)) : shade;
              if (col != null) point(x, y, z, col, 1);
            }
          }
        }
      };
      const draw = { point, loft, clear };
      plugHeadNeck.draw(draw.loft, PAL.furSilver);
      draw.loft(head, 13, 25, (x, y, z, ny, nx, depth) => {
        if (Math.abs(x) >= 4 && (z - 19) ** 2 + (y - 17) ** 2 <= 4.2) return null;
        const col = mouth.upper(x, y, z, ny, nx, depth);
        if (col == null) return null;
        if (col === mouth.meta.throat || col === PAL.throat || col === PAL.palate || col === PAL.gum) {
          return shadeGliderHead(x, y, z, ny, nx, depth);
        }
        return col;
      });
      for (let z = hinge[2] - 3; z <= mouth.meta.back; z++) {
        for (let x = -3; x <= 3; x++) {
          for (let y = hinge[1] - 2; y <= hinge[1] + 2; y++) {
            if (z <= hinge[2]) {
              draw.point(x, y, z, PAL.bellyCream);
            }
          }
        }
      }
      mouth.dentition(draw, true);
      // Option B Living Nocturnal Eyes at exact original coordinates
      for (const s of [-1, 1]) {
        for (const dx of [6, 7]) {
          for (let y = 16; y <= 20; y++) {
            for (let z = 18; z <= 20; z++) clear(s * dx, y, z);
          }
        }
        for (const dx of [4, 5]) {
          for (let y = 16; y <= 18; y++) {
            for (let z = 18; z <= 20; z++) {
              const col = (y === 18 && z === 20 && dx === 5) ? PAL.eyeGlint : (z === 19 ? PAL.eyeLarge : PAL.eyeRim);
              point(s * dx, y, z, col, 'eye_cornea');
            }
          }
        }
        for (const dx of [4, 5]) {
          for (let y = 19; y <= 20; y++) {
            for (let z = 18; z <= 20; z++) point(s * dx, y, z, 0x454852, 'eyelid_skin');
          }
        }
      }
      draw.point(0, 15, 26, PAL.nosePink);
      draw.point(-1, 15, 26, PAL.nosePink);
      draw.point(1, 15, 26, PAL.nosePink);
      draw.point(0, 14, 26, PAL.nosePink);
      // Interior-only throat bulkhead (z = 19..20) wrapped in cream chin/cheek fur + vaulted glider palate roof (z = 22..23)
      for (let z = 19; z <= 20; z++) {
        for (let x = -3; x <= 3; x++) point(x, 11, z, PAL.bellyCream);
        for (let y = 12; y <= 16; y++) {
          for (const sx of [-3, 3]) point(sx, y, z, PAL.bellyCream);
          for (let x = -2; x <= 2; x++) point(x, y, z, mouth.meta.throat);
        }
      }
      for (let z = 22; z <= 23; z++) {
        for (let x = -2; x <= 2; x++) {
          const ax = Math.abs(x);
          const yRoof = ax <= 1 ? 16 : 14;
          for (let y = 10; y < yRoof; y++) clear(x, y, z);
          if (ax === 2) {
            for (let y = 14; y <= 16; y++) point(x, y, z, PAL.furSilver);
          } else {
            point(x, 16, z, ax === 0 ? PAL.palate : PAL.furSilver);
            point(x, 17, z, PAL.furSilver);
          }
        }
      }
      for (let z = 24; z <= 26; z++) {
        for (let x = -1; x <= 1; x++) clear(x, 14, z);
      }
    });
  }

  // 5. JAW (articulated nibbling lower jaw with incisors & cupped pink tongue)
  part('jaw', 'head', hinge, [-5, 10, hinge[2] - 2], [5, 16, 26], (draw) => {
    draw.rod([[-1.6, hinge[1], hinge[2], 1.5], [1.6, hinge[1], hinge[2], 1.5]], PAL.bellyCream);
    draw.loft(head, hinge[2] + 1, 24, (x, y, z, ny, nx, depth) => {
      if (z <= mouth.meta.back && (ny < -0.42 || Math.abs(nx) > 0.85)) return null;
      if (z >= 22 && z <= 23 && Math.abs(x) <= 2) {
        const yTop = Math.abs(x) === 2 ? 14 : 12;
        if (y > yTop) return null;
      }
      const col = mouth.lower(x, y, z, ny, nx, depth);
      if (col == null) return null;
      if (col === mouth.meta.throat || col === PAL.throat || col === PAL.tongue || col === PAL.gum) {
        return PAL.bellyCream;
      }
      return col;
    });
    for (let z = 22; z <= 23; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        if (ax === 2) {
          for (let y = 11; y <= 14; y++) draw.point(x, y, z, PAL.bellyCream);
        } else {
          draw.point(x, 11, z, PAL.bellyCream);
          draw.point(x, 12, z, ax === 0 ? PAL.tongue : PAL.bellyCream);
        }
      }
    }
    for (let x = -1; x <= 1; x++) {
      draw.point(x, 12, 24, PAL.bellyCream);
      draw.point(x, 13, 24, PAL.bellyCream);
    }
    mouth.dentition(draw, false);
  });

  // 6-7. LARGE EXPRESSIVE NOCTURNAL EARS (ear_L, ear_R) with deep skull socket overlap
  for (const [name, s] of [['ear_L', -1], ['ear_R', 1]]) {
    const x0 = s < 0 ? -11 : 2;
    const x1 = s < 0 ? -2 : 11;
    part(name, 'head', [s * 5, 20, 15], [x0, 16, 11], [x1, 27, 18], (draw) => {
      draw.rod(
        [
          [s * 2.8, 18.5, 15.0, 2.4],
          [s * 5.2, 20.8, 14.8, 2.3],
        ],
        PAL.earOuter,
      );
      fillEllipsoid(draw, s * 6.8, 22.8, 14.5, 2.8, 3.4, 2.0, (x, y, z) => {
        if (z >= 15 && Math.abs(x) >= 5.5 && Math.abs(x) <= 8.5 && y >= 20 && y <= 24) {
          return PAL.earInner;
        }
        return hash3(x, y, z) > 0.6 ? PAL.stripeMid : PAL.earOuter;
      });
    });
  }

  // 8-10. MULTI-SEGMENT FLATTENED PLUMED RUDDER TAIL (tail_0 -> tail_1 -> tail_2)
  part('tail_0', 'pelvis', [0, 11, -15], [-6, 8, -24], [6, 17, plugTailPelvis.to + 1], (draw) => {
    plugTailPelvis.draw(draw.loft, PAL.furShade);
    draw.loft(tail, -23, -15, (x, y, z, ny, nx) => {
      if (ny > 0.3 && Math.abs(nx) < 0.35) return PAL.stripeDark;
      return hash3(x, y, z) > 0.55 ? PAL.furLight : PAL.furSilver;
    });
  });

  part('tail_1', 'tail_0', [0, 14, -22], [-7, 11, -33], [7, 20, -20], (draw) => {
    draw.loft(tail, -32, -21, (x, y, z, ny, nx) => {
      if (ny > 0.25 && Math.abs(nx) < 0.32) return PAL.stripeDark;
      if (Math.abs(nx) > 0.72) return PAL.bellyCream;
      return hash3(x, y, z) > 0.5 ? PAL.furSilver : PAL.furShade;
    });
  });

  part('tail_2', 'tail_1', [0, 16, -31], [-6, 13, -43], [6, 20, -29], (draw) => {
    draw.loft(tail, -40, -30, (x, y, z, ny, nx) => {
      if (z <= -36) return PAL.stripeDark;
      if (ny > 0.25 && Math.abs(nx) < 0.35) return PAL.stripeDark;
      return hash3(x, y, z) > 0.5 ? PAL.furSilver : PAL.furLight;
    });
    fillEllipsoid(draw, 0, 15.6, -40.5, 2.4, 1.3, 2.2, PAL.stripeDark);
  });

  // 11-22. FOUR AGILE CLIMBING LIMBS & SPLAYED PAWS (grounded flush at y = 0)
  const legSpecs = [
    { tag: 'FL', parent: 'torso', sx: -1, xHip: -7.0, zHip: 7.5 },
    { tag: 'FR', parent: 'torso', sx: 1, xHip: 7.0, zHip: 7.5 },
    { tag: 'BL', parent: 'pelvis', sx: -1, xHip: -7.4, zHip: -10.5 },
    { tag: 'BR', parent: 'pelvis', sx: 1, xHip: 7.4, zHip: -10.5 },
  ];

  for (const spec of legSpecs) {
    const { tag, parent, sx, xHip, zHip } = spec;
    const isRear = tag.startsWith('B');
    const xKnee = xHip + sx * 1.2;
    const zKnee = isRear ? zHip - 1.0 : zHip + 0.5;
    const cx = Math.round(xKnee);
    const cz = Math.round(zKnee + 0.8);

    part(
      `leg_${tag}_upper`,
      parent,
      [xHip, 9, zHip],
      [Math.floor(xHip - 4), 4, Math.floor(zHip - 4)],
      [Math.ceil(xHip + 4), 13, Math.ceil(zHip + 4)],
      (draw) => {
        fillEllipsoid(draw, xHip, 9.4, zHip, 2.5, 2.8, 2.8, PAL.furSilver);
        draw.rod(
          [
            [xHip, 9.2, zHip, 2.0],
            [xKnee, 5.4, zKnee, 1.6],
          ],
          (x, y, z) => (hash3(x, y, z) > 0.6 ? PAL.furLight : PAL.furShade),
        );
      },
    );

    part(
      `leg_${tag}_lower`,
      `leg_${tag}_upper`,
      [xKnee, 5, zKnee],
      [cx - 3, 1, cz - 3],
      [cx + 3, 7, cz + 3],
      (draw) => {
        draw.rod(
          [
            [xKnee, 5.8, zKnee, 1.5],
            [cx, 2.2, cz, 1.35],
          ],
          (x, y) => (y <= 3 ? PAL.pawShade : PAL.furSilver),
        );
      },
    );

    // Agile climbing paw with 4 splayed gripping toes flush at y = 0
    part(
      `paw_${tag}`,
      `leg_${tag}_lower`,
      [cx, 2, cz],
      [cx - 4, 0, cz - 3],
      [cx + 4, 4, cz + 5],
      (draw) => {
        // Solid palm pad at y = 0..2
        for (let y = 0; y <= 2; y++) {
          for (let dx = -1; dx <= 1; dx++) {
            for (let dz = -1; dz <= 1; dz++) {
              draw.point(cx + dx, y, cz + dz, y === 0 ? PAL.pawPink : PAL.pawShade);
            }
          }
        }
        // Splayed agile gripping digits with fine dark climbing claws at y = 0
        const digits = [
          [cx - 2, cz + 2],
          [cx - 1, cz + 3],
          [cx + 1, cz + 3],
          [cx + 2, cz + 2],
        ];
        for (const [tx, tz] of digits) {
          draw.point(tx, 0, tz - 1, PAL.pawPink);
          draw.point(tx, 1, tz - 1, PAL.pawShade);
          draw.point(tx, 0, tz, PAL.clawDark);
        }
      },
    );
  }

  const handle = kernel.complete();
  handle.motionFit = MOTION_FIT;
  handle.lodLevel = ctx.lodLevel ?? 0;
  handle.lodStep = lodStep;
  return handle;
}

function _w8aOrig_buildVisual(ctx = {}) {
  const handle = buildGliderRig(ASSET_ID, ctx);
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

const GLIDER_ARCHETYPE_INSTANCE = new ArticulatedCreatureSculptBase({
  id: ASSET_ID,
  name: '夜行小飞鼠',
  nameEn: 'Nocturnal Glider Squirrel',
  rigCategory: 'quadruped',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildGliderRig(ASSET_ID, {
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
  id: ASSET_ID,
  itemId: ITEM_ID,
  packId: PACK_ID,
  name: '夜行小飞鼠',
  nameEn: 'Nocturnal Glider Squirrel',
  lore: '前后肢间连着柔软银灰与奶白滑翔皮膜，乌黑大眼明亮灵动，背脊饰有深炭条纹与扁平羽毛状舵尾，黄昏时常从谷仓高梁滑翔落进主人掌心。',
  category: 'pet',
  subCategory: 'arboreal_glider',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  worldSize: Object.freeze({ w: 0.28, h: 0.24, d: 0.58 }),
  tags: Object.freeze(['pet', 'companion', 'ranch', 'flying_squirrel', 'glider', 'sugar_glider', 'nocturnal', 'slow_life']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 108,
    maxPrimitives: 158,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'silver_fur', 'patagium_membrane', 'glossy_eye']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'nocturnal_glider_squirrel',
  }),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT,
  polymorphicInstance: GLIDER_ARCHETYPE_INSTANCE,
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
