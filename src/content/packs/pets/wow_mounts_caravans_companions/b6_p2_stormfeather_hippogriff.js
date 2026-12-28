/**
 * @file src/content/packs/pets/wow_mounts_caravans_companions/b6_p2_stormfeather_hippogriff.js
 * S5_PHASE2 | Wave P2F17 | Seat neon04
 *
 * Asset: `c6_mnt_stormfeather_hippogriff`
 * Pack: `pack_c6_wow_mounts_caravans_companions`
 * Name: 雷羽角鹰 / Storm-Feather Bridled Hippogriff
 *
 * V3.2 Winged Riding Mount Craft & Rig Highlights:
 * - Hybrid eagle-and-steed hippogriff mount lofted continuously via `axialProfile` + `loft` + `loftSocketPlug`:
 *   storm-blue and frost-silver feathered eagle forequarters, swept feathered crest plumes (`crest_L`, `crest_R`),
 *   hooked golden eagle beak articulated via `oralSculpt` (`oral: mouth.meta`) with independent `jaw`,
 *   dappled storm-roan equine hindquarters with flowing 3-segment tail (`tail_0 -> tail_1 -> tail_2`),
 *   and a fitted brass-trimmed mahogany leather riding saddle with storm-blue saddlecloth on `torso`.
 * - Mandatory 4-segment articulated storm-blue/silver feathered wings (`wing_L/R_shoulder -> inner -> wrist -> tip`).
 * - Hybrid limbs: raptor forelimbs with curved obsidian talons (`leg_FL/FR_upper -> lower -> claw_FL/FR`)
 *   and equine hindlimbs with iron-shod hooves (`leg_BL/BR_upper -> lower -> hoof_BL/BR`), all resting
 *   flush at y = 0 on both LOD0 and LOD1, paired with `JointConstraints` and `motionFit` (`preset: 'ungulate'`).
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import {
  axialProfile,
  createAnatomicalSculptor,
  loftSocketPlug,
  sweepTransportTube,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { NaturalFaunaSizeTierArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { CONTRACT_VERSION } from '../../../../contracts/validators.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "bird_raptor",
  archetype: "avian_percher_and_raptor",
  intelligenceTier: "Low",
  dignityTier: "ApexRegal",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#4a3c30",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.25,
      eyeGlowHex: "#f2b632",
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
        -0.132,
        0.066,
        0.154
      ],
      "max": [
        -0.11,
        0.11,
        0.198
      ]
    },
    "center": [
      -0.121,
      0.088,
      0.176
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.022,
    "pupilShape": "Round",
    "irisHex": "#ffc233",
    "eyelidHex": "#2d3a4b",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.132,
        0.066,
        0.154
      ],
      "max": [
        0.154,
        0.11,
        0.198
      ]
    },
    "center": [
      0.143,
      0.088,
      0.176
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.022,
    "pupilShape": "Round",
    "irisHex": "#ffc233",
    "eyelidHex": "#2d3a4b",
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


export const ASSET_ID = 'c6_mnt_stormfeather_hippogriff';
export const PACK_ID = 'pack_c6_wow_mounts_caravans_companions';
const VOXEL_SIZE_M = 0.022;

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function evenLo(v) {
  return v - (Math.abs(v) % 2);
}

// Stormfeather Hippogriff palette (never 0)
const PAL = Object.freeze({
  // Storm-blue, deep indigo & frost-silver eagle plumage
  stormDeep: 0x1e2c4a,
  stormBlue: 0x2f4d7a,
  stormCyan: 0x4b82b5,
  silverLight: 0xd8e2ed,
  silverMid: 0x9fb0c4,
  featherWhite: 0xf0f4f8,
  underCore: 0x3b4861,
  // Equine storm-roan hindquarters & flowing tail
  roanSilver: 0x9aa4b2,
  roanSlate: 0x677282,
  roanDark: 0x414a57,
  tailIndigo: 0x263554,
  tailSilver: 0xcbd5e3,
  // Hooked golden eagle beak & fierce raptor eyes
  beakGold: 0xe6a829,
  beakBright: 0xf7c548,
  beakShadow: 0xb87b16,
  beakTip: 0x2b241d,
  eyeGold: 0xffc233,
  eyePupil: 0x141216,
  eyeGlint: 0xf4f8fc,
  // Raptor talons & equine iron-shod hooves
  talonGold: 0xd99b29,
  talonShadow: 0xa66e14,
  clawBlack: 0x1c1b20,
  hoofDark: 0x232226,
  hoofIron: 0x5c6470,
  // Fitted brass-trimmed leather riding saddle & breastplate harness
  leatherRich: 0x6e321a,
  leatherDark: 0x4a2010,
  saddlePad: 0x23426e,
  brassGold: 0xe3b23c,
  brassBright: 0xf7d263,
  // Oral cavity anatomy (matching oralSculpt throat 0x351d29)
  throat: 0x351d29,
  palate: 0x8f434a,
  gum: 0x2e2420,
  tongue: 0xd97a7e,
});

function shadeHippogriffBody(x, y, z, v = 0) {
  const ax = Math.abs(x);
  const n = hash3(x >> 1, y >> 1, z >> 1);

  // Brass-trimmed leather breastplate strap across eagle chest (z = 11..15)
  if (z >= 12 && z <= 14 && v < 0.25 && v > -0.45) {
    if (ax <= 2 && z === 13) return PAL.brassBright;
    return PAL.leatherRich;
  }

  // Fitted saddlecloth & cinch girth wrapping mid-torso (z = -6..6)
  if (z >= -6 && z <= 6) {
    if (v > 0.22) {
      if (Math.abs(z) === 6 || (v < 0.32 && (z & 1) === 0)) return PAL.brassGold;
      return PAL.saddlePad;
    }
    // Leather cinch strap under belly at z = -1..1
    if (z >= -1 && z <= 1 && v < -0.1) {
      return ax === 0 ? PAL.brassGold : PAL.leatherDark;
    }
  }

  // Eagle feathered forequarters (z >= 2)
  if (z >= 2) {
    if (v < -0.35) return n > 0.35 ? PAL.featherWhite : PAL.silverLight;
    if (v > 0.45) return n > 0.45 ? PAL.stormDeep : PAL.stormBlue;
    return ((x + z) & 2) === 0 ? PAL.stormCyan : PAL.stormBlue;
  }

  // Dappled storm-roan equine hindquarters (z < 2)
  if (v < -0.45) return PAL.silverLight;
  if (v > 0.65 && ax <= 2) return PAL.roanDark;
  if (n > 0.72) return PAL.silverLight;
  return n > 0.3 ? PAL.roanSilver : PAL.roanSlate;
}

function shadeEagleHead(x, y, z) {
  const ax = Math.abs(x);
  const n = hash3(x, y, z);
  // Hooked golden eagle beak (z >= 35)
  if (z >= 35) {
    if (z >= 43 && y <= 67 && ax <= 2) return PAL.beakTip;
    if (y >= 68) return PAL.beakBright;
    return y <= 65 ? PAL.beakShadow : PAL.beakGold;
  }
  // Frost-white eagle crown & face with storm-blue nape feathers
  if (z <= 29 && y >= 68) return n > 0.4 ? PAL.stormBlue : PAL.stormDeep;
  return n > 0.35 ? PAL.featherWhite : PAL.silverLight;
}

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.20,
  moodTint: Object.freeze([1.0, 0.76, 0.20]),
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.132, 0.066, 0.154], max: [-0.11, 0.11, 0.198] }, center: [-0.121, 0.088, 0.176], facing: [-1, 0, 0], voxelSize: 0.022, pupilShape: 'Round', irisHex: '#ffc233', eyelidHex: '#2d3a4b', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.132, 0.066, 0.154], max: [0.154, 0.11, 0.198] }, center: [0.143, 0.088, 0.176], facing: [1, 0, 0], voxelSize: 0.022, pupilShape: 'Round', irisHex: '#ffc233', eyelidHex: '#2d3a4b', nocturnal: false },
]);

export const INTELLIGENCE_TIER = 'Medium';
export const ATTACK_STYLE = 'raptor_talon_dive';
export const EMERGENT_ACTIONS = Object.freeze(['doze', 'sleep', 'preen', 'flee_panic']);

export const HIPPOGRIFF_MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  idle: 'guard',
  strideHz: 1.55,
  sway: 0.055,
  lateral: 0.048,
  counter: 0.065,
  tailLag: 0.46,
  crestLag: 0.25,
  breathHz: 0.48,
  breath: 0.01,
  curiosity: 0.32,
  windup: 0.28,
  strike: 0.13,
  recovery: 0.32,
  anatomicalPreset: 'ungulate',
  wingBind: 'spread',
  eyeProfile: EYE_PROFILE,
  intelligenceTier: INTELLIGENCE_TIER,
  attackStyle: ATTACK_STYLE,
  emergentActions: EMERGENT_ACTIONS,
});

export const HIPPOGRIFF_AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'attack',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_wing_gust',
  'backstep',
  'hit_flinch',
  'sleep',
  'death',
]);

export const HIPPOGRIFF_JOINT_LIMITS = Object.freeze({
  neck_0: jointLimits('neck_0', false, { rx: [-0.4, 0.55], ry: [-0.5, 0.5], rz: [-0.22, 0.22] }),
  neck_1: jointLimits('neck_1', false, { rx: [-0.42, 0.52], ry: [-0.55, 0.55], rz: [-0.24, 0.24] }),
  head: jointLimits('head', false, { rx: [-0.36, 0.46], ry: [-0.58, 0.58], rz: [-0.22, 0.22] }),
  wing_L_shoulder: jointLimits('wing_L_shoulder', false, { rx: [-0.42, 0.42], ry: [-0.52, 0.52], rz: [-1.15, 0.95] }),
  wing_R_shoulder: jointLimits('wing_R_shoulder', false, { rx: [-0.42, 0.42], ry: [-0.52, 0.52], rz: [-0.95, 1.15] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [-0.08, 1.35], ry: [-0.06, 0.06], rz: [-0.06, 0.06] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [-0.08, 1.35], ry: [-0.06, 0.06], rz: [-0.06, 0.06] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.4, 0.55], ry: [-0.55, 0.55], rz: [-0.25, 0.25] }),
});

// Continuous regal hippogriff axial profile [z, centreY, rx, ry] from flowing equine tail (-50) to eagle beak (+44)
const HIPPOGRIFF_SECTIONS = axialProfile([
  [-50, 34.0, 2.4, 2.8],
  [-41, 40.5, 4.4, 4.8],
  [-32, 46.5, 4.8, 5.2],
  [-24, 48.0, 10.6, 10.2],
  [-8, 46.5, 11.4, 10.4],
  [8, 48.5, 12.2, 11.2],
  [16, 54.5, 8.2, 8.6],
  [22, 62.5, 6.8, 7.2],
  [28, 67.5, 7.6, 7.6],
  [35, 67.2, 6.2, 6.0],
  [40, 66.8, 4.6, 4.4],
  [44, 66.2, 3.0, 2.8],
]);

// Native quadrupedal ungulate motionFit (`preset: 'ungulate'`, FL/FR raptor talons + BL/BR hooves at y = 0)
const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const HIPPOGRIFF_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'ungulate',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'claw_FL']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 0.02]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'claw_FR']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 0.02]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 0.01]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 0.01]),
      ...FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, 0.0, 0.36]),
      ...FIT_FRAME,
    }),
  ]),
});

const MOUNT_SOCKETS = Object.freeze([
  Object.freeze({
    socketId: 'saddle_rider_primary',
    parentBoneId: 'torso',
    position: Object.freeze({ x: 0, y: 0.28, z: 0.0 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
  Object.freeze({
    socketId: 'bridle.head',
    parentBoneId: 'head',
    position: Object.freeze({ x: 0, y: -0.1, z: 0.32 }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  }),
]);

function fillEllipsoid(point, cx, cy, cz, rx, ry, rz, colorOrFn) {
  const fn = typeof colorOrFn === 'function' ? colorOrFn : () => colorOrFn;
  for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z++) {
    const dz = (z - cz) / rz;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const dy = (y - cy) / ry;
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x - cx) / rx;
        if (dx * dx + dy * dy + dz * dz <= 1) {
          const c = fn(x, y, z);
          if (c != null) point(x, y, z, c);
        }
      }
    }
  }
}

function _w7b_orig_buildVisual(ctx = {}) {
  const jawHinge = [0, 66, 26];
  const mouth = oralSculpt(HIPPOGRIFF_SECTIONS, {
    hinge: jawHinge,
    lip: () => 67,
    tip: 43,
    baleen: false,
    skin: shadeEagleHead,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'quadruped', { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 }, {
    lodLevel: ctx.lodLevel ?? ctx.lod ?? 0,
    lodStep: 2,
    oral: mouth.meta,
    limits: HIPPOGRIFF_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? HIPPOGRIFF_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? HIPPOGRIFF_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? HIPPOGRIFF_AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      const isFly =
        clip === 'fly' ||
        clip === 'fly_flap' ||
        clip === 'takeoff' ||
        clip === 'attack_wing_gust';
      const isGlide = clip === 'fly_glide';

      // Broad 4-segment storm-feathered wing kinematics
      if (n.name.startsWith('wing_')) {
        const s = n.side;
        const beat = isFly ? Math.sin(t * 6.4) : isGlide ? 0.1 * Math.sin(t * 1.8) : 0.04 * Math.sin(t * 2.0);
        if (n.name.endsWith('_shoulder')) {
          n.rotation.z = s * (isFly ? 0.58 * beat : isGlide ? 0.16 : -0.14 + 0.05 * beat);
        } else if (n.name.endsWith('_inner')) {
          n.rotation.z = s * (isFly ? 0.46 * Math.sin(t * 6.4 - 0.46) : 0);
        } else if (n.name.endsWith('_wrist')) {
          n.rotation.z = s * (isFly ? 0.4 * Math.sin(t * 6.4 - 0.92) : 0);
        } else if (n.name.endsWith('_tip')) {
          n.rotation.z = s * (isFly ? 0.34 * Math.sin(t * 6.4 - 1.38) : 0);
        }
      }

      // Sweeping crest feathers & flowing equine tail lag
      if (n.name === 'crest_L' || n.name === 'crest_R') {
        const s = n.name === 'crest_L' ? -1 : 1;
        n.rotation.z = s * (0.06 * Math.sin(t * 2.6 + s));
      }
      if (n.name.startsWith('tail_')) {
        const idx = Number(n.name.split('_')[1] || 0);
        n.rotation.y += Math.sin(t * 3.0 - idx * 0.55) * 0.14;
      }
    },
  });

  const semRig = {
    bone(name, parent, pivot, dims, anchor, sculptFn) {
      if (!sculptFn) return rigHandle.bone(name, parent, pivot);
      const defaultMat = /^(leg_B|hoof_B|pelvis|tail_)/.test(name)
        ? 'fur'
        : /^(talon_|hoof_|leg_F)/.test(name)
          ? 'scale'
          : 'feather';
      return rigHandle.bone(name, parent, pivot, dims, anchor, (g) => {
        const origSet = g.set.bind(g);
        g.set = (x, y, z, col, mat) => origSet(x, y, z, col, typeof mat === 'string' && mat.length > 0 ? mat : defaultMat);
        return sculptFn(g);
      });
    },
  };
  const part = createAnatomicalSculptor(semRig);

  // 1. AXIAL HYBRID BODY + FITTED BRASS-TRIMMED LEATHER SADDLE + FLOWING 3-SEGMENT EQUINE TAIL
  const axialSpecs = [
    { name: 'pelvis', parent: 'root', from: -28, to: -6, pivot: -16, bend: 0.26 },
    { name: 'torso', parent: 'pelvis', from: -6, to: 16, pivot: -6, bend: 0.26 },
    { name: 'neck_0', parent: 'torso', from: 16, to: 22, pivot: 16, bend: 0.38 },
    { name: 'neck_1', parent: 'neck_0', from: 22, to: 27, pivot: 22, bend: 0.4 },
    { name: 'tail_0', parent: 'pelvis', from: -35, to: -28, pivot: -28, bend: 0.44 },
    { name: 'tail_1', parent: 'tail_0', from: -43, to: -35, pivot: -35, bend: 0.44 },
    { name: 'tail_2', parent: 'tail_1', from: -50, to: -43, pivot: -43, bend: 0.44 },
  ];

  for (const { name, parent, from, to, pivot, bend } of axialSpecs) {
    const isTail = name.startsWith('tail_');
    const isNeck = name.startsWith('neck_');
    const isTorso = name === 'torso';
    const plug =
      parent === 'root'
        ? null
        : loftSocketPlug(HIPPOGRIFF_SECTIONS, pivot, isTail ? 1 : -1, bend, 2);
    const [pivotCy] = HIPPOGRIFF_SECTIONS(pivot);
    const zLo = evenLo(Math.min(from - 4, plug?.from ?? from));
    const zHi = Math.max(to + 4, plug?.to ?? to);
    const [cyFrom] = HIPPOGRIFF_SECTIONS(from);
    const [cyTo] = HIPPOGRIFF_SECTIONS(to);
    const yLo = evenLo(Math.min(cyFrom, cyTo, pivotCy) - 14);
    const yHi = Math.ceil(Math.max(cyFrom, cyTo, pivotCy) + (isTorso ? 18 : 14));

    part(
      name,
      parent,
      [0, Math.round(pivotCy), pivot],
      [evenLo(-15), Math.max(24, yLo), zLo],
      [15, Math.min(80, yHi), zHi],
      ({ point, loft, sweep }) => {
        plug?.draw(loft, PAL.underCore);
        if (parent !== 'root') {
          const [cy, w, h] = HIPPOGRIFF_SECTIONS(pivot);
          const hubR = Math.max(2.4, Math.min(w, h) - 0.8);
          const dir = isTail ? 1 : -1;
          const pZ = Math.max(-50, Math.min(44, pivot + dir * 3));
          const [pCy] = HIPPOGRIFF_SECTIONS(pZ);
          sweep(
            [
              { x: 0, y: cy, z: pivot, rx: hubR, ryTop: hubR * 0.95, ryBot: hubR * 0.95 },
              { x: 0, y: pCy, z: pZ, rx: hubR * 0.9, ryTop: hubR * 0.85, ryBot: hubR * 0.85 },
            ],
            () => (isTail ? PAL.tailIndigo : PAL.underCore)
          );
        }

        loft(HIPPOGRIFF_SECTIONS, from, to, (x, y, z, v) => {
          if (isTail) {
            return ((Math.abs(x) + Math.round(z)) & 2) === 0 ? PAL.tailSilver : PAL.tailIndigo;
          }
          if (isNeck) {
            if (v < -0.35) return PAL.featherWhite;
            return ((x + y) & 2) === 0 ? PAL.stormCyan : PAL.stormBlue;
          }
          return shadeHippogriffBody(x, y, z, v);
        });

        // Sculpted fitted brass-trimmed mahogany leather riding saddle on `torso`
        if (isTorso) {
          // Contoured saddle seat & padded side flaps (z = -5..5)
          for (let z = -5; z <= 5; z++) {
            for (let x = -9; x <= 9; x++) {
              const ax = Math.abs(x);
              if (ax <= 6) {
                // Raised cantle back (z = -5..-4) & front pommel horn (z = 4..5)
                const rimLift = z <= -4 ? 3 : z >= 4 ? 2 : 0;
                const yTop = 58 + rimLift - Math.floor(ax * 0.35);
                for (let y = 56; y <= yTop; y++) {
                  const isTrim = (z === -5 || z === 5 || ax === 6) && y === yTop;
                  point(x, y, z, isTrim ? PAL.brassGold : y === yTop ? PAL.leatherRich : PAL.leatherDark);
                }
              } else if (z >= -3 && z <= 3) {
                // Saddle side skirts & brass stirrup rings
                const skirtY = 55 - (ax - 6) * 2;
                for (let y = skirtY - 3; y <= skirtY; y++) {
                  const isBuckle = ax === 9 && Math.abs(z) <= 1 && y === skirtY - 2;
                  point(x, y, z, isBuckle ? PAL.brassBright : PAL.leatherRich);
                }
              }
            }
          }
        }
      }
    );
  }

  // 2. HEAD: Eagle skull, fierce golden eyes, hooked golden upper beak (`oralSculpt.upper`)

function sculptBoneWithMat(rigHandle, name, parent, pivot, lo, hi, draw, defaultMat = 'feather') {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  rigHandle.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const resolveMat = (mat) => (typeof mat === 'string' && mat.length > 0 ? mat : defaultMat);
    const clear = (x, y, z) => {
      if (typeof g.clear === 'function') g.clear(x - a, y - b, z - c);
      else g.set(x - a, y - b, z - c, 0);
    };
    const point = (x, y, z, color, mat = defaultMat) => {
      if (color != null) g.set(x - a, y - b, z - c, color, resolveMat(mat));
    };
    // parallel-transport sculpting handled via sweepTransportTube
    const loft = (profile, from, to, colorFn, mat = defaultMat) => {
      const resolvedMat = resolveMat(mat);
      const onlyEmpty = Boolean(mat && typeof mat === 'object' && mat.onlyEmpty);
      const z0 = Math.min(from, to);
      const z1 = Math.max(from, to);
      for (let z = z0; z <= z1; z++) {
        const [cy, rx, ry] = profile(z);
        const m = Math.ceil(rx);
        const n = Math.ceil(ry);
        for (let dy = -n; dy <= n; dy++) {
          for (let dx = -m; dx <= m; dx++) {
            const x = dx;
            const y = Math.round(cy) + dy;
            const d = Math.hypot(dx / Math.max(0.5, rx), dy / Math.max(0.5, ry));
            if (d > 1) continue;
            if (onlyEmpty && g.isSolid(x - a, y - b, z - c)) continue;
            const res = typeof colorFn === 'function' ? colorFn(x, y, z, dy / Math.max(0.5, ry), dx / Math.max(0.5, rx), 1 - d) : colorFn;
            if (res == null) continue;
            if (Array.isArray(res)) g.set(x - a, y - b, z - c, res[0], resolveMat(res[1]));
            else g.set(x - a, y - b, z - c, res, resolvedMat);
          }
        }
      }
    };
    draw({ point, loft, clear });
  });
}

  const headPlug = loftSocketPlug(HIPPOGRIFF_SECTIONS, 26, -1, 0.36, 2);
  sculptBoneWithMat(
    rigHandle,
    'head',
    'neck_1',
    [0, 67, 26],
    [evenLo(-11), evenLo(57), evenLo(Math.min(18, headPlug.from))],
    [11, 78, 47],
    ({ point, loft, clear }) => {
      headPlug.draw(loft, PAL.stormDeep);
      // Solid cranial throat housing behind jaw hinge (zero throat tear)
      fillEllipsoid(point, 0, 67, 25, 9.2, 7.8, 6.8, (x, y, z) => (z <= jawHinge[2] ? PAL.throat : null));

      loft(HIPPOGRIFF_SECTIONS, 26, 44, (x, y, z, v, u, depth) => {
        if (z >= jawHinge[2] && z <= 43) {
          return mouth.upper(x, y, z, v, u, depth);
        }
        return shadeEagleHead(x, y, z);
      });

      // Signature downward-hooked eagle beak tip (z = 44..45, y = 65..67)
      for (let x = -1; x <= 1; x++) {
        point(x, 66, 44, PAL.beakGold);
        point(x, 65, 45, PAL.beakTip);
        point(x, 66, 45, PAL.beakTip);
      }

      mouth.dentition({ point }, true);

      // Bold, uniform bright golden-amber eagle eyes (`eye_cornea`, lodStep:2-aligned 2x2 bins, zero competing dark/white pixels)
      for (const s of [-1, 1]) {
        // Clear any occluding skull/tuft voxels in front (+Z) of BOTH eyes so +Z view reads bright golden-amber
        for (const dy of [70, 71]) {
          for (const dz of [36, 37, 38]) {
            clear(s * 6, dy, dz);
            clear(s * 7, dy, dz);
          }
          // Uniform glowing golden-amber eye cornea fully exposed in +Z, FRONT 3/4, and SIDE (+X)
          for (const dz of [34, 35]) {
            point(s * 6, dy, dz, PAL.eyeGold, 'eye_cornea');
            point(s * 7, dy, dz, PAL.eyeGold, 'eye_cornea');
          }
        }
        // Flush upper eyelid / brow ridge strictly at z=33..34 (zero +Z overhang blocking golden eyes)
        for (const dz of [33, 34]) {
          point(s * 6, 72, dz, PAL.stormDeep, 'eyelid_skin');
          point(s * 7, 72, dz, PAL.stormDeep, 'eyelid_skin');
          point(s * 6, 73, dz, PAL.stormDeep, 'feather');
        }
      }
    }
  );

  // 3. JAW: Independent hinged lower eagle beak (`oralSculpt.lower` + condyle, inset inside upper cheek walls to eliminate +Z coplanar z-fighting)
  const jawInsetSections = (z) => {
    const [cy, rx, ry] = HIPPOGRIFF_SECTIONS(z);
    return [cy, Math.max(0.8, rx - 0.85), Math.max(0.8, ry - 0.65)];
  };
  part(
    'jaw',
    'head',
    jawHinge,
    [evenLo(-9), evenLo(57), evenLo(21)],
    [9, 71, 45],
    ({ point, loft }) => {
      loft(jawInsetSections, jawHinge[2], 42, (x, y, z, v, u, depth) =>
        mouth.lower(x, y, z, v, u, depth)
      );
      mouth.dentition({ point }, false);
    }
  );

  // 4. SWEPT FEATHERED EAGLE CREST PLUMES (`crest_L`, `crest_R` on `head`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const cx = s * 5;
    part(
      `crest_${side}`,
      'head',
      [cx, 73, 27],
      [evenLo(Math.min(cx, s * 10) - 2), evenLo(71), evenLo(16)],
      [Math.max(cx, s * 10) + 2, 82, 30],
      ({ sweep, point }) => {
        sweep(
          [
            { x: cx, y: 73.0, z: 27.0, rx: 1.9, ryTop: 1.4, ryBot: 1.4 },
            { x: s * 7.2, y: 77.2, z: 22.5, rx: 1.6, ryTop: 1.2, ryBot: 1.2 },
            { x: s * 9.4, y: 80.5, z: 17.5, rx: 0.9, ryTop: 0.7, ryBot: 0.7 },
          ],
          (x, y, z) => (z <= 20 ? PAL.featherWhite : y >= 76 ? PAL.stormCyan : PAL.stormBlue)
        );
        // Secondary shorter cheek-crest plume tucked beneath
        sweep(
          [
            { x: cx, y: 71.5, z: 26.0, rx: 1.3, ryTop: 1.0, ryBot: 1.0 },
            { x: s * 6.8, y: 74.2, z: 21.5, rx: 1.1, ryTop: 0.9, ryBot: 0.9 },
            { x: s * 8.4, y: 75.8, z: 17.8, rx: 0.7, ryTop: 0.5, ryBot: 0.5 },
          ],
          (x, y, z) => (z <= 20 ? PAL.silverLight : PAL.stormDeep)
        );
        point(s * 9, 80, 17, PAL.featherWhite);
      }
    );
  }

  // 5. TRUE 4-SEGMENT CAMBERED FEATHERED WINGS (ZERO FLAT PLANKS):
  //    Muscular humeral shoulder -> swept arched forearm -> fanned manus primaries -> tiered pinions
  const camberFeatherSheet = (point, xA, xB, zLeadFn, zTrailFn, yCenterFn, thickFn, featherCount, colFn) => {
    const xMin = Math.min(xA, xB);
    const xMax = Math.max(xA, xB);
    const span = Math.max(1, xMax - xMin);
    for (let x = xMin; x <= xMax; x++) {
      const t = xB < xA ? (xMax - x) / span : (x - xMin) / span;
      const zLead = zLeadFn(t);
      const zTrail = zTrailFn(t);
      const chord = Math.max(2, zLead - zTrail);
      const yMid = yCenterFn(t);
      const maxT = thickFn(t);
      // Individual scalloped feather trailing notches
      const fPhase = (t * featherCount) % 1;
      const notch = Math.sin(fPhase * Math.PI) * 2.2;
      const zEnd = Math.round(zTrail - notch);
      for (let z = zEnd; z <= Math.ceil(zLead); z++) {
        const c = (zLead - z) / Math.max(1, zLead - zEnd); // 0=leading edge, 1=trailing edge
        // Classic curved bird airfoil camber arching upward at ~30% chord
        const camber = Math.sin(Math.pow(Math.max(0, Math.min(1, c)), 0.72) * Math.PI) * (3.2 - c * 1.1);
        const halfThick = Math.max(0.6, maxT * Math.sin((1 - c * 0.85) * Math.PI * 0.5));
        const yTop = Math.round(yMid + camber + halfThick * 0.55);
        const yBot = Math.round(yMid + camber - halfThick * 0.65);
        for (let y = yBot; y <= yTop; y++) {
          const isTop = y === yTop;
          const isBot = y === yBot;
          const rib = (fPhase < 0.14 || fPhase > 0.86) && c > 0.48;
          point(x, y, z, colFn(t, c, isTop, isBot, rib));
        }
      }
    }
  };

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const x0 = s * 11;
    const x1 = s * 26;
    const x2 = s * 42;
    const x3 = s * 58;
    const x4 = s * 73;

    // Segment 1: muscular humeral shoulder with overlapping storm-indigo scapular coverts
    part(
      `wing_${side}_shoulder`,
      'torso',
      [x0, 53, 8],
      [evenLo(Math.min(x0, x1) - 4), evenLo(46), evenLo(-14)],
      [Math.max(x0, x1) + 4, 67, 17],
      ({ point, sweep }) => {
        sweep(
          [
            { x: x0, y: 53, z: 8, rx: 4.0, ryTop: 3.3, ryBot: 3.3 },
            { x: s * 18, y: 56.5, z: 8, rx: 3.7, ryTop: 3.0, ryBot: 3.0 },
            { x: x1, y: 59, z: 6.5, rx: 3.2, ryTop: 2.6, ryBot: 2.6 },
          ],
          (x, y, z) => (y >= 56 ? PAL.stormDeep : PAL.stormBlue)
        );
        camberFeatherSheet(
          point, x0, x1,
          (t) => 11.5 - t * 2.5,
          (t) => -5.5 - t * 3.0,
          (t) => 53.0 + t * 5.2,
          (t) => 2.5 - t * 0.4,
          4,
          (t, c, isTop, isBot, rib) => {
            if (isBot && c > 0.25) return PAL.silverMid;
            if (c < 0.24) return PAL.stormDeep;
            if (c < 0.56) return rib ? PAL.stormDeep : PAL.stormBlue;
            return c > 0.86 ? PAL.featherWhite : PAL.stormCyan;
          }
        );
      }
    );

    // Segment 2: swept arched forearm with tiered secondary coverts & alula flare
    part(
      `wing_${side}_inner`,
      `wing_${side}_shoulder`,
      [x1, 59, 6],
      [evenLo(Math.min(x1, x2) - 4), evenLo(50), evenLo(-20)],
      [Math.max(x1, x2) + 4, 70, 15],
      ({ point, sweep }) => {
        sweep(
          [
            { x: x1, y: 59, z: 6.5, rx: 3.2, ryTop: 2.5, ryBot: 2.5 },
            { x: s * 34, y: 62.5, z: 5.5, rx: 2.8, ryTop: 2.2, ryBot: 2.2 },
            { x: x2, y: 64, z: 4, rx: 2.5, ryTop: 2.0, ryBot: 2.0 },
          ],
          (x, y, z) => (z >= 4 ? PAL.stormDeep : PAL.stormBlue)
        );
        camberFeatherSheet(
          point, x1, x2,
          (t) => 9.0 - t * 2.2,
          (t) => -11.5 - t * 3.2,
          (t) => 58.2 + t * 4.5,
          (t) => 2.1 - t * 0.4,
          5,
          (t, c, isTop, isBot, rib) => {
            if (isBot && c > 0.28) return rib ? PAL.stormBlue : PAL.silverLight;
            if (c < 0.22) return PAL.stormDeep;
            if (c < 0.50) return PAL.stormBlue;
            if (c < 0.74) return rib ? PAL.stormBlue : PAL.stormCyan;
            return c > 0.88 ? PAL.featherWhite : PAL.silverLight;
          }
        );
      }
    );

    // Segment 3: angled manus wrist with long swept storm-blue & frost-silver primaries
    part(
      `wing_${side}_wrist`,
      `wing_${side}_inner`,
      [x2, 64, 4],
      [evenLo(Math.min(x2, x3) - 4), evenLo(51), evenLo(-22)],
      [Math.max(x2, x3) + 4, 72, 12],
      ({ point, sweep }) => {
        sweep(
          [
            { x: x2, y: 64, z: 4, rx: 2.5, ryTop: 1.9, ryBot: 1.9 },
            { x: s * 50, y: 62.8, z: 2, rx: 2.1, ryTop: 1.6, ryBot: 1.6 },
            { x: x3, y: 60.5, z: 0, rx: 1.8, ryTop: 1.4, ryBot: 1.4 },
          ],
          PAL.stormDeep
        );
        camberFeatherSheet(
          point, x2, x3,
          (t) => 6.8 - t * 3.8,
          (t) => -15.5 + t * 2.2,
          (t) => 62.2 - t * 3.8,
          (t) => 1.7 - t * 0.4,
          5,
          (t, c, isTop, isBot, rib) => {
            if (isBot) return rib ? PAL.roanDark : PAL.silverMid;
            if (c < 0.20) return PAL.stormDeep;
            if (c < 0.55) return rib ? PAL.stormDeep : PAL.stormCyan;
            return c > 0.84 ? PAL.featherWhite : PAL.silverLight;
          }
        );
      }
    );

    // Segment 4: dramatic fanned outer primary pinions curving back and down
    part(
      `wing_${side}_tip`,
      `wing_${side}_wrist`,
      [x3, 60, 0],
      [evenLo(Math.min(x3, x4) - 3), evenLo(48), evenLo(-19)],
      [Math.max(x3, x4) + 3, 68, 8],
      ({ point, sweep }) => {
        sweep(
          [
            { x: x3, y: 60.5, z: 0, rx: 1.8, ryTop: 1.4, ryBot: 1.4 },
            { x: s * 65, y: 57.5, z: -2.5, rx: 1.4, ryTop: 1.1, ryBot: 1.1 },
            { x: x4, y: 54.0, z: -5.5, rx: 0.9, ryTop: 0.8, ryBot: 0.8 },
          ],
          PAL.stormDeep
        );
        // Sculpted individual splayed primary pinion blades
        for (let k = 0; k < 5; k++) {
          const u = k / 4;
          const bx = x3 + s * (1 + u * 11);
          const by = 60.0 - u * 5.2;
          const bz = -u * 3.8;
          const lenZ = 14 - u * 4.5;
          sweep(
            [
              { x: bx, y: by, z: bz, rx: 1.15, ryTop: 0.8, ryBot: 0.8 },
              { x: bx + s * 3.2, y: by - 1.2, z: bz - lenZ * 0.55, rx: 0.95, ryTop: 0.65, ryBot: 0.65 },
              { x: bx + s * 5.6, y: by - 2.6, z: bz - lenZ, rx: 0.55, ryTop: 0.45, ryBot: 0.45 },
            ],
            (x, y, z) => (z <= bz - lenZ + 3 ? PAL.featherWhite : k % 2 === 0 ? PAL.stormDeep : PAL.stormCyan)
          );
        }
      }
    );
  }

  // 6. EAGLE FOREQUARTERS: RAPTOR FORELIMBS WITH CURVED TALONS (FL, FR grounded flush at y = 0)
  for (const [id, s] of [['FL', -1], ['FR', 1]]) {
    const sx = s * 8;
    const z = 11;
    const kneeZ = 10;
    const talonZ = 12;

    part(
      `leg_${id}_upper`,
      'torso',
      [sx, 41, z],
      [evenLo(sx - 6), evenLo(21), evenLo(z - 6)],
      [sx + 6, 48, z + 7],
      ({ sweep }) => {
        sweep([
            { x: sx, y: 44, z: z, rx: 4.8, ryTop: 5.2, ryBot: 5.2 },
            { x: sx, y: 33, z: z, rx: 4.0, ryTop: 4.2, ryBot: 4.2 },
            { x: sx, y: 23, z: kneeZ, rx: 3.0, ryTop: 3.1, ryBot: 3.1 },
          ], (x, y) => (y >= 28 ? PAL.stormBlue : PAL.silverLight));
      }
    );

    part(
      `leg_${id}_lower`,
      `leg_${id}_upper`,
      [sx, 23, kneeZ],
      [evenLo(sx - 4), evenLo(4), evenLo(kneeZ - 4)],
      [sx + 4, 26, talonZ + 5],
      ({ sweep }) => {
        sweep([
            { x: sx, y: 24, z: kneeZ, rx: 2.7, ryTop: 2.8, ryBot: 2.8 },
            { x: sx, y: 13, z: talonZ - 1, rx: 2.2, ryTop: 2.3, ryBot: 2.3 },
            { x: sx, y: 5, z: talonZ, rx: 2.1, ryTop: 2.1, ryBot: 2.1 },
          ], (x, y) => (y >= 17 ? PAL.silverLight : PAL.talonGold));
      }
    );

    // Splayed golden eagle foretalons with curved obsidian claws resting flush at y = 0..1
    part(
      `claw_${id}`,
      `leg_${id}_lower`,
      [sx, 5, talonZ],
      [evenLo(sx - 5), 0, evenLo(talonZ - 5)],
      [sx + 5, 7, talonZ + 8],
      ({ point, sweep }) => {
        sweep([
            { x: sx, y: 5, z: talonZ, rx: 1.9, ryTop: 1.9, ryBot: 1.9 },
            { x: sx, y: 1, z: talonZ, rx: 2.0, ryTop: 2.0, ryBot: 2.0 },
          ], () => (PAL.talonShadow));
        // Center forward toe & rear hallux talon
        for (let dz = -4; dz <= 6; dz++) {
          const isClaw = dz <= -3 || dz >= 5;
          const col = isClaw ? PAL.clawBlack : PAL.talonGold;
          point(sx, 0, talonZ + dz, col);
          point(sx, 1, talonZ + dz, col);
        }
        // Left & right splayed raptor toes with dark hooked claws
        for (const ts of [-1, 1]) {
          for (let i = 1; i <= 5; i++) {
            const tx = sx + ts * (i >= 3 ? 3 : i >= 2 ? 2 : 1);
            const tz = talonZ + i;
            const col = i >= 4 ? PAL.clawBlack : PAL.talonGold;
            point(tx, 0, tz, col);
            point(tx, 1, tz, col);
          }
        }
      }
    );
  }

  // 7. EQUINE HINDQUARTERS: SLENDER STAG/HORSE HINDLIMBS WITH IRON-SHOD HOOVES (BL, BR flush at y = 0)
  for (const [id, s] of [['BL', -1], ['BR', 1]]) {
    const sx = s * 8;
    const z = -20;
    const hockZ = -24;
    const hoofZ = -21;

    part(
      `leg_${id}_upper`,
      'pelvis',
      [sx, 41, z],
      [evenLo(sx - 5), evenLo(21), evenLo(hockZ - 4)],
      [sx + 5, 48, z + 6],
      ({ sweep }) => {
        sweep([
            { x: sx, y: 44, z: z, rx: 4.2, ryTop: 4.2, ryBot: 4.2 },
            { x: sx, y: 33, z: z - 1, rx: 3.3, ryTop: 3.3, ryBot: 3.3 },
            { x: sx, y: 23, z: hockZ, rx: 2.5, ryTop: 2.5, ryBot: 2.5 },
          ], (x, y) => (y >= 32 ? PAL.roanSilver : PAL.roanSlate));
      }
    );

    part(
      `leg_${id}_lower`,
      `leg_${id}_upper`,
      [sx, 23, hockZ],
      [evenLo(sx - 4), evenLo(4), evenLo(hockZ - 4)],
      [sx + 4, 26, hoofZ + 4],
      ({ sweep }) => {
        sweep([
            { x: sx, y: 24, z: hockZ, rx: 2.4, ryTop: 2.4, ryBot: 2.4 },
            { x: sx, y: 13, z: hoofZ, rx: 2.0, ryTop: 2.0, ryBot: 2.0 },
            { x: sx, y: 5, z: hoofZ, rx: 2.0, ryTop: 2.0, ryBot: 2.0 },
          ], () => (PAL.roanDark));
      }
    );

    // Iron-shod equine hind hoof resting flush at y = 0..1 (survives LOD1 step=2 at y = 0)
    part(
      `hoof_${id}`,
      `leg_${id}_lower`,
      [sx, 5, hoofZ],
      [evenLo(sx - 4), 0, evenLo(hoofZ - 4)],
      [sx + 4, 7, hoofZ + 5],
      ({ point, sweep }) => {
        sweep([
            { x: sx, y: 5, z: hoofZ, rx: 2.0, ryTop: 2.0, ryBot: 2.0 },
            { x: sx, y: 2, z: hoofZ, rx: 2.1, ryTop: 2.1, ryBot: 2.1 },
          ], (x, y) => (y >= 4 ? PAL.roanDark : PAL.hoofDark));
        for (let dz = -2; dz <= 3; dz++) {
          for (let dx = -2; dx <= 2; dx++) {
            point(sx + dx, 0, hoofZ + dz, Math.abs(dx) === 2 || dz === 3 ? PAL.hoofIron : PAL.hoofDark);
            point(sx + dx, 1, hoofZ + dz, PAL.hoofDark);
          }
        }
      }
    );
  }

  return rigHandle.complete();
}

function _w7b_orig_build(ctx = {}) {
  return buildVisual(ctx);
}

function _w7b_orig_createInstance() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ASSET_ID,
    name: '雷羽角鹰',
    nameEn: 'Storm-Feather Bridled Hippogriff',
    lore: '前爪如雕后躯似骏马的青羽有翼坐骑，配黄铜镶边皮鞍与胸带，宽大四段雷羽拍击可借峡谷上升气流振翅滑翔。',
    icon: `icon_${ASSET_ID}`,
    polityId: 'neutral_astral_monastic_order',
    tags: ['pets', 'mount', 'creature', 'hippogriff', 'winged_mount', 'glider'],
    sizeTier: 'large_fauna',
    bodySizeM: 2.15,
    rigCategory: 'quadruped',
    voxelSize: VOXEL_SIZE_M,
    habitatMedium: 'arboreal_avian',
    dietType: 'omnivore',
    buildRigFn() {
      return buildVisual({
        lodLevel: 0,
        motionProfile: HIPPOGRIFF_MOTION_PROFILE,
        availableActions: HIPPOGRIFF_AVAILABLE_ACTIONS,
      });
    },
  });
}

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '雷羽角鹰',
  nameEn: 'Storm-Feather Bridled Hippogriff',
  category: 'creature',
  subCategory: 'winged_riding_mount',
  baseClass: 'ArticulatedCreatureSculptBase',
  polityId: 'neutral_astral_monastic_order',
  rigCategory: 'quadruped',
  sizeTier: 'large_fauna',
  contractVersion: CONTRACT_VERSION,
  voxelSizeMeters: VOXEL_SIZE_M,
  sockets: MOUNT_SOCKETS,
  tags: Object.freeze(['pets', 'mount', 'creature', 'hippogriff', 'winged_mount', 'glider']),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: INTELLIGENCE_TIER,
  attackStyle: ATTACK_STYLE,
  emergentActions: EMERGENT_ACTIONS,
  motionProfile: HIPPOGRIFF_MOTION_PROFILE,
  motionFit: HIPPOGRIFF_MOTION_FIT,
  availableActions: HIPPOGRIFF_AVAILABLE_ACTIONS,
  createInstance,
  buildVisual(ctx = {}) {
    const handle = buildVisual(ctx);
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

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
