/**
 * @file src/content/packs/fauna/ambient_wildlife_and_critters/p3f_yellowbelly_weasel.js
 * Session 5 Phase 3 (Wave P3F08 / Seat neon03) standalone Creature V3.2 module:
 * `c10_amb_yellowbelly_weasel` (pack_c10_ambient_wildlife_and_critters).
 *
 * Sculpted Yellow-Bellied Stone Weasel (`黄腹小鼬鼠`):
 * - Continuous `axialProfile` + `loft` + `loftSocketPlug` lithe elongated
 *   mustelid body, arched flexible neck, and alert small predator head.
 * - `oralSculpt` articulated sharp mustelid jaw (`oral: mouth.meta`).
 * - Chestnut-brown short dorsal fur sharply divided from bright saffron-yellow
 *   throat and belly, glossy dark nose, rounded ears, sleek dark-tipped tail
 *   (`tail_0..2`), and short agile paws flush at y = 0.
 * - `JointConstraints` (`jointLimits`) and `canid` `MOTION_FIT` wired into
 *   `rig()`, with `graze` lowering the snout to sniff stone-wall crevices.
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, sculptor, loftSocketPlug } from '../../../../core/creature_motion/AnatomyLoft.js';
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
  intelligenceTier: "Low",
  dignityTier: "WildPredator",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.008,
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
        -0.032,
        -0.008,
        0.032
      ],
      "max": [
        -0.016,
        0.032,
        0.064
      ]
    },
    "center": [
      -0.024,
      0.008,
      0.044
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.008,
    "pupilShape": "Round",
    "irisHex": "#f0bc4a",
    "eyelidHex": 7095332,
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
        0.024,
        -0.008,
        0.032
      ],
      "max": [
        0.04,
        0.032,
        0.064
      ]
    },
    "center": [
      0.032,
      0.008,
      0.044
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.008,
    "pupilShape": "Round",
    "irisHex": "#f0bc4a",
    "eyelidHex": 7095332,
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


export const ASSET_ID = 'c10_amb_yellowbelly_weasel';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c10_ambient_wildlife_and_critters';
export const VOXEL_SIZE = 0.008;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'prowl',
  'backstep',
  'attack_pounce',
  'hit_flinch',
  'stagger',
  'graze',
  'sleep',
  'death',
]);

function createEyeSculptor(r) {
  let eyeG = null;
  let eyeLo = null;
  const origBone = r.bone.bind(r);
  const bone = (name, parent, pivot, dims, pivotInGrid, fn) => {
    if (!fn) return origBone(name, parent, pivot, dims, pivotInGrid);
    return origBone(name, parent, pivot, dims, pivotInGrid, (g) => {
      const prevG = eyeG;
      const prevLo = eyeLo;
      if (name === 'head') {
        eyeG = g;
        eyeLo = [pivot[0] - pivotInGrid[0], pivot[1] - pivotInGrid[1], pivot[2] - pivotInGrid[2]];
      }
      fn(g);
      eyeG = prevG;
      eyeLo = prevLo;
    });
  };
  const part = sculptor({ bone });
  const eyeSet = (x, y, z, color, mat) => {
    if (!eyeG || !eyeLo) return;
    const xi = Math.round(x);
    const yi = Math.round(y);
    const zi = Math.round(z);
    const lx = xi - eyeLo[0];
    const ly = yi - eyeLo[1];
    const lz = zi - eyeLo[2];
    if (lx >= 0 && lx < eyeG.dimX && ly >= 0 && ly < eyeG.dimY && lz >= 0 && lz < eyeG.dimZ) {
      const c = typeof color === 'function' ? color(xi, yi, zi) : color;
      if (c != null) eyeG.set(lx, ly, lz, c, mat);
    }
  };
  const eyeBox = (x0, y0, z0, x1, y1, z1, colorOrFn, mat) => {
    const xa = Math.min(x0, x1), xb = Math.max(x0, x1);
    const ya = Math.min(y0, y1), yb = Math.max(y0, y1);
    const za = Math.min(z0, z1), zb = Math.max(z0, z1);
    for (let z = za; z <= zb; z++) {
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const c = typeof colorOrFn === 'function' ? colorOrFn(x, y, z) : colorOrFn;
          if (c != null) eyeSet(x, y, z, c, mat);
        }
      }
    }
  };
  return { part, eyeSet, eyeBox };
}

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: 0.3,
  nightGlow: 0.15,
  moodTint: 'natural_amber',
});
export const eyeProfile = EYE_PROFILE;

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'canid',
  bendSign: -1,
  hearing: 'cat',
  idle: 'prowl',
  strideHz: 2.95,
  breathHz: 0.82,
  breath: 0.014,
  sway: 0.042,
  lateral: 0.026,
  counter: 0.038,
  tailLag: 0.56,
  crestLag: 0.22,
  curiosity: 0.30,
  windup: 0.22,
  strike: 0.14,
  recovery: 0.28,
  eyeProfile: EYE_PROFILE,
  intelligenceTier: 'Low',
  attackStyle: 'nimble_stab',
  emergentActions: Object.freeze(['paw_lick_groom', 'dust_bathe', 'sun_bask', 'doze', 'sleep', 'flee_panic']),
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'canid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'leg_FL_foot']),
      at: Object.freeze([0, -2 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'leg_FR_foot']),
      at: Object.freeze([0, -2 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'leg_BL_foot']),
      at: Object.freeze([0, -2 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'leg_BR_foot']),
      at: Object.freeze([0, -2 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'snout',
      bone: 'head',
      at: Object.freeze([0, 0, 10 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'tail_tip',
      bone: 'tail_2',
      at: Object.freeze([0, 0, -10 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const WEASEL_JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', true, { rx: [-0.32, 0.32], ry: [-0.36, 0.36], rz: [-0.24, 0.24] }),
  torso: jointLimits('torso', false, { rx: [-0.32, 0.32], ry: [-0.38, 0.38], rz: [-0.24, 0.24] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.45, 0.68], ry: [-0.55, 0.55], rz: [-0.3, 0.3] }),
  head: jointLimits('head', false, { rx: [-0.45, 0.62], ry: [-0.62, 0.62], rz: [-0.32, 0.32] }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.56], ry: [-0.08, 0.08], rz: [-0.05, 0.05] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.22, 0.22], ry: [-0.28, 0.28], rz: [-0.32, 0.32] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.22, 0.22], ry: [-0.28, 0.28], rz: [-0.32, 0.32] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.35, 0.45], ry: [-0.6, 0.6], rz: [-0.38, 0.38] }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.38, 0.48], ry: [-0.68, 0.68], rz: [-0.42, 0.42] }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.42, 0.52], ry: [-0.74, 0.74], rz: [-0.46, 0.46] }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.72, 0.72], ry: [-0.22, 0.22], rz: [-0.22, 0.22] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 0.98], ry: [-0.14, 0.14], rz: [-0.16, 0.16] }),
  leg_FL_foot: jointLimits('leg_FL_foot', false, { rx: [-0.48, 0.48], ry: [-0.14, 0.14], rz: [-0.16, 0.16] }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.72, 0.72], ry: [-0.22, 0.22], rz: [-0.22, 0.22] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 0.98], ry: [-0.14, 0.14], rz: [-0.16, 0.16] }),
  leg_FR_foot: jointLimits('leg_FR_foot', false, { rx: [-0.48, 0.48], ry: [-0.14, 0.14], rz: [-0.16, 0.16] }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.75, 0.75], ry: [-0.22, 0.22], rz: [-0.22, 0.22] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [0, 1.02], ry: [-0.14, 0.14], rz: [-0.16, 0.16] }),
  leg_BL_foot: jointLimits('leg_BL_foot', false, { rx: [-0.48, 0.48], ry: [-0.14, 0.14], rz: [-0.16, 0.16] }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.75, 0.75], ry: [-0.22, 0.22], rz: [-0.22, 0.22] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [0, 1.02], ry: [-0.14, 0.14], rz: [-0.16, 0.16] }),
  leg_BR_foot: jointLimits('leg_BR_foot', false, { rx: [-0.48, 0.48], ry: [-0.14, 0.14], rz: [-0.16, 0.16] }),
});

const PAL = Object.freeze({
  chestnutMain: 0x7d4421,
  chestnutDark: 0x542b14,
  chestnutLight: 0xa35e30,
  tailTipDark: 0x261710,
  saffronBright: 0xf5c83d,
  saffronMain: 0xe6ad2c,
  saffronCream: 0xfce186,
  pawDark: 0x3b2214,
  noseBlack: 0x181312,
  eyeDark: 0x141112,
  eyeGlint: 0xfff8e6,
  earInner: 0xe8c78a,
  gum: 0x2e2420,
  palate: 0x7d3a42,
  tongue: 0xd97c84,
});

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Lithe, elongated mustelid body profile (z = -18..31)
const BODY_PROFILE = axialProfile([
  [-18, 9.6, 3.4, 3.6],
  [-13, 10.6, 5.4, 5.2],
  [-4, 11.2, 5.6, 5.2],
  [6, 11.4, 5.4, 5.2],
  [14, 12.6, 4.8, 4.8],
  [20, 15.2, 4.4, 4.4],
  [24, 16.4, 4.6, 4.2], // Small alert weasel head
  [28, 15.8, 3.2, 3.0],
  [31, 15.4, 2.0, 2.0],
]);

// Sleek mustelid brush tail profile (z = -44..-17)
const TAIL_PROFILE = axialProfile([
  [-44, 9.0, 1.4, 1.4],
  [-38, 8.8, 2.4, 2.3],
  [-31, 8.8, 2.8, 2.7],
  [-24, 9.0, 3.0, 2.9],
  [-17, 9.6, 3.1, 3.1],
]);

function weaselCoatShade(x, y, z, v = 0) {
  const n = hash3(x + 7, y + 13, z + 29);
  // Bright saffron-yellow throat, chest, chin & belly clearly demarcated from chestnut back
  if (v < -0.22) {
    if (z >= 14 && z <= 27) return n > 0.6 ? PAL.saffronCream : PAL.saffronBright;
    return n > 0.62 ? PAL.saffronBright : PAL.saffronMain;
  }
  // Glossy chestnut-brown dorsal pelage with subtle umber spine stripe
  if (v > 0.68 && Math.abs(x) <= 2) {
    return n > 0.55 ? PAL.chestnutDark : PAL.chestnutMain;
  }
  if (n > 0.72) return PAL.chestnutLight;
  return n < 0.25 ? PAL.chestnutDark : PAL.chestnutMain;
}

function tailCoatShade(x, y, z, v = 0) {
  const n = hash3(x + 5, y + 19, z + 31);
  if (z < -36) return PAL.tailTipDark;
  if (v < -0.45 && z > -24) return PAL.saffronMain;
  return n > 0.65 ? PAL.chestnutLight : n < 0.28 ? PAL.chestnutDark : PAL.chestnutMain;
}

function fillBox(draw, x0, y0, z0, x1, y1, z1, shadeFn) {
  const ix0 = Math.floor(Math.min(x0, x1));
  const ix1 = Math.ceil(Math.max(x0, x1));
  const iy0 = Math.floor(Math.min(y0, y1));
  const iy1 = Math.ceil(Math.max(y0, y1));
  const iz0 = Math.floor(Math.min(z0, z1));
  const iz1 = Math.ceil(Math.max(z0, z1));
  for (let z = iz0; z <= iz1; z++) {
    for (let y = iy0; y <= iy1; y++) {
      for (let x = ix0; x <= ix1; x++) {
        const col = typeof shadeFn === 'function' ? shadeFn(x, y, z) : shadeFn;
        if (col) draw.point(x, y, z, col);
      }
    }
  }
}

function buildYellowbellyWeaselRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const rigCtx = { ...ctx, lodLevel };

  // Articulated sharp mustelid jaw via oralSculpt
  const mouth = oralSculpt(BODY_PROFILE, {
    hinge: [0, 14.8, 24],
    lip: (z) => 15.0 - 0.05 * (z - 24),
    tip: 30,
    skin: (x, y, z, ny) => weaselCoatShade(x, y, z, ny),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  // Seamless socket plugs across body, neck, head & sleek tail
  const plugTorso = loftSocketPlug(BODY_PROFILE, -5, 1, 0.36, 3);
  const plugNeck0 = loftSocketPlug(BODY_PROFILE, 12, 1, 0.36, 2);
  const plugHead = loftSocketPlug(BODY_PROFILE, 21, 1, 0.36, 2);
  const plugTail0 = loftSocketPlug(TAIL_PROFILE, -18, -1, 0.36, 2);
  const plugTail1 = loftSocketPlug(TAIL_PROFILE, -27, -1, 0.36, 2);
  const plugTail2 = loftSocketPlug(TAIL_PROFILE, -35, -1, 0.36, 2);

  const kernel = rig(id, VOXEL_SIZE, 'quadruped', rigCtx, {
    oral: { ...mouth.meta, back: 25, tip: 31 },
    limits: WEASEL_JOINT_LIMITS,
    motionProfile: MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
    solve(n, t, clip) {
      if (clip === 'graze') {
        if (n.name === 'neck_0') n.rotation.x += 0.36;
        else if (n.name === 'head') n.rotation.x += 0.28 + 0.08 * Math.sin(4.5 * t);
      }
    },
  });

  const { part, eyeBox } = createEyeSculptor(kernel);

  // 1. PELVIS (slender hindquarters, z = -18..-5)
  part('pelvis', 'root', [0, 10, -11], [-7, 4, -20], [7, 17, -3], (draw) => {
    draw.loft(BODY_PROFILE, -18, -5, weaselCoatShade);
  });

  // 2. TORSO (lithe elongated mustelid ribcage & saffron belly, z = -5..12)
  part('torso', 'pelvis', [0, 11, -5], [-7, 5, -8], [7, 18, 15], (draw) => {
    plugTorso.draw(draw.loft, PAL.chestnutMain);
    draw.loft(BODY_PROFILE, -5, 12, weaselCoatShade);
  });

  // 3. NECK_0 (flexible arched mustelid neck with bright saffron throat)
  part('neck_0', 'torso', [0, 12, 12], [-6, 7, 10], [6, 20, 23], (draw) => {
    plugNeck0.draw(draw.loft, PAL.chestnutMain);
    draw.loft(BODY_PROFILE, 12, 21, weaselCoatShade);
  });

  // 4. HEAD (alert small weasel skull, dark nose button, bright eyes, oralSculpt upper jaw)
  part('head', 'neck_0', [0, 16, 21], [-6, 11, 19], [6, 22, 33], (draw) => {
    plugHead.draw(draw.loft, PAL.chestnutMain);
    draw.loft(BODY_PROFILE, 21, 31, (x, y, z, v, u, depth) => {
      if (z >= 27 && z <= 28 && Math.abs(x) <= 2) {
        if (Math.abs(x) <= 1 && y < 17) return null;
        if (Math.abs(x) <= 1 && y === 17) return PAL.palate;
      }
      return mouth.upper(x, y, z, v, u, depth);
    });
    for (let z = 24; z <= 25; z++) {
      for (let y = 13; y <= 17; y++) {
        for (let x = -2; x <= 2; x++) draw.point(x, y, z, mouth.meta.throat);
      }
      for (let x = -2; x <= 2; x++) draw.point(x, 12, z, weaselCoatShade(x, 12, z, -0.85));
      for (const sx of [-3, 3]) {
        for (let y = 13; y <= 16; y++) draw.point(sx, y, z, weaselCoatShade(sx, y, z, y <= 14 ? -0.6 : -0.1));
      }
    }
    for (let z = 27; z <= 28; z++) {
      for (const sx of [-2, 2]) draw.point(sx, 15, z, weaselCoatShade(sx, 15, z, -0.2));
      for (let x = -1; x <= 1; x++) draw.point(x, 17, z, PAL.palate);
    }
    mouth.dentition(draw, true);

    // Glossy dark mustelid nose button
    draw.rod([[0, 15.6, 30.8, 1.1], [0, 15.8, 31.6, 0.9]], PAL.noseBlack);

    // Bright dark predator eyes (`eye_cornea`) framed by chestnut orbital lids (`eyelid_skin`)
    for (const s of [-1, 1]) {
      eyeBox(s * 3, 18, 25, s * 4, 19, 28, PAL.chestnutDark, 'eyelid_skin');
      eyeBox(s * 3, 15, 25, s * 4, 15, 28, PAL.chestnutDark, 'eyelid_skin');
      eyeBox(s * 3, 16, 25, s * 4, 17, 27, (x, y, z) => (
        z === 27 && y === 17 ? PAL.eyeGlint : PAL.eyeDark
      ), 'eye_cornea');
    }
  });

  // 5. JAW (sharp articulated mustelid lower jaw with saffron chin)
  part('jaw', 'head', [0, 15, 24], [-4, 11, 22], [4, 17, 31], (draw) => {
    draw.loft(BODY_PROFILE, 23, 30, (x, y, z, v, u, depth) => {
      if (z >= 27 && z <= 28 && Math.abs(x) <= 2) {
        if (Math.abs(x) >= 2 && y > 12) return null;
        if (Math.abs(x) <= 1 && y > 14) return null;
      }
      return mouth.lower(x, y, z, v, u, depth);
    });
    for (let z = 27; z <= 28; z++) {
      for (const sx of [-2, 2]) draw.point(sx, 12, z, weaselCoatShade(sx, 12, z, -0.85));
      for (let x = -1; x <= 1; x++) draw.point(x, 14, z, PAL.tongue);
    }
    mouth.dentition(draw, false);
  });

  // 6. SMALL ROUNDED MUSTELID EARS (`ear_L`, `ear_R`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    part(`ear_${side}`, 'head', [s * 4, 19, 22], [s * 4 - 3, 17, 20], [s * 4 + 3, 23, 24], (draw) => {
      draw.rod([[s * 3.8, 19.2, 22.0, 1.7], [s * 4.6, 21.0, 21.8, 1.3]], (x, y, z) => (
        z >= 23 ? PAL.earInner : PAL.chestnutDark
      ));
    });
  }

  // 7. SLEEK 3-SEGMENT DARK-TIPPED TAIL (`tail_0` -> `tail_1` -> `tail_2`)
  part('tail_0', 'pelvis', [0, 10, -18], [-5, 5, -29], [5, 14, -16], (draw) => {
    plugTail0.draw(draw.loft, PAL.chestnutMain);
    draw.loft(TAIL_PROFILE, -27, -18, tailCoatShade);
  });
  part('tail_1', 'tail_0', [0, 9, -27], [-5, 5, -37], [5, 13, -25], (draw) => {
    plugTail1.draw(draw.loft, PAL.chestnutMain);
    draw.loft(TAIL_PROFILE, -35, -27, tailCoatShade);
  });
  part('tail_2', 'tail_1', [0, 9, -35], [-4, 5, -45], [4, 12, -33], (draw) => {
    plugTail2.draw(draw.loft, PAL.tailTipDark);
    draw.loft(TAIL_PROFILE, -44, -35, tailCoatShade);
  });

  // 8. FOUR SHORT AGILE MUSTELID LEGS & PAWS FLUSH AT y = 0
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (const front of [true, false]) {
      const tag = (front ? 'F' : 'B') + side;
      const lx = s * 5;
      const lz = front ? 9 : -12;
      const kneeZ = lz + (front ? -1 : 1);

      const inX = s * 1;
      part(`leg_${tag}_upper`, front ? 'torso' : 'pelvis', [lx, 9, lz], [Math.min(inX, lx) - 3, 4, lz - 4], [Math.max(inX, lx) + 3, 14, lz + 4], (draw) => {
        draw.rod([[inX, 10.6, lz, 2.6], [lx, 9.6, lz, 2.3], [lx, 5.5, kneeZ, 1.8]], PAL.chestnutMain);
      });

      part(`leg_${tag}_lower`, `leg_${tag}_upper`, [lx, 6, kneeZ], [lx - 3, 1, lz - 3], [lx + 3, 7, lz + 4], (draw) => {
        draw.rod([[lx, 5.8, kneeZ, 1.7], [lx, 2.2, lz + 1, 1.5]], PAL.chestnutDark);
      });

      part(`leg_${tag}_foot`, `leg_${tag}_lower`, [lx, 2, lz + 1], [lx - 3, 0, lz - 1], [lx + 3, 4, lz + 5], (draw) => {
        // Nimble dark-clawed mustelid paw resting flush at y = 0
        fillBox(draw, lx - 2, 0, lz, lx + 2, 2, lz + 3, PAL.pawDark);
        for (const toe of [-1, 0, 1]) {
          draw.point(Math.round(lx + toe), 0, lz + 4, PAL.noseBlack);
        }
      });
    }
  }

  const handle = kernel.complete();
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.lodStep = lodLevel >= 1 ? 2 : 1;
  handle.availableActions = AVAILABLE_ACTIONS;
  return handle;
}

function _w8aOrig_buildVisual(ctx = {}) {
  const handle = buildYellowbellyWeaselRig(ASSET_ID, ctx);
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

const WEASEL_ARCHETYPE_INSTANCE = new NaturalFaunaSizeTierArchetypeBase({
  id: ASSET_ID,
  name: '黄腹小鼬鼠',
  nameEn: 'Yellow-Bellied Stone Weasel',
  rigCategory: 'quadruped',
  sizeTier: 'tiny_critter',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildYellowbellyWeaselRig(ASSET_ID, {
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

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.032, -0.008, 0.032]),
      max: Object.freeze([-0.016, 0.032, 0.064]),
    }),
    center: Object.freeze([-0.024, 0.008, 0.044]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.008,
    pupilShape: 'Round',
    irisHex: 0x221812,
    eyelidHex: 0x6c4424,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.024, -0.008, 0.032]),
      max: Object.freeze([0.04, 0.032, 0.064]),
    }),
    center: Object.freeze([0.032, 0.008, 0.044]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.008,
    pupilShape: 'Round',
    irisHex: 0x221812,
    eyelidHex: 0x6c4424,
    nocturnal: false,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '黄腹小鼬鼠',
  nameEn: 'Yellow-Bellied Stone Weasel',
  lore: '身形细长灵巧的林缘小型食肉兽，背披栗褐短毛而胸腹明黄，常贴着干砌石墙飞快窜行追捕仓鼠。',
  category: 'fauna',
  domain: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  defaultPolityId: 'marches_ironthorn',
  tags: Object.freeze(['fauna', 'c10_ambient_wildlife', 'forest_meadow', 'weasel']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 54,
    maxPrimitives: 160,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'soft_fur']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'tiny_critter',
    bodySizeM: 0.3,
    habitatMedium: 'terrestrial',
    dietType: 'predator',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'yellowbelly_weasel',
    animateStates: AVAILABLE_ACTIONS,
  }),
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  polymorphicInstance: WEASEL_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
  build,
  eyeSockets: EYE_SOCKETS,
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
