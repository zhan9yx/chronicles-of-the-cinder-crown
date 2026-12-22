/**
 * @file src/content/packs/pets/wow_mounts_caravans_companions/p3f_highland_pack_yak.js
 * Session 5 Phase 3 (Wave P3F02 / Seat neon03) standalone Creature V3.2 module:
 * `c6_mnt_highland_pack_yak` (pack_c6_wow_mounts_caravans_companions).
 *
 * Sculpted Highland Longhair Pack Yak (`高原牦牛`) mount & caravan pack beast:
 * - Continuous `axialProfile` + `loft` + `loftSocketPlug` articulated trunk,
 *   muscular shoulder hump, lowered neck, and broad shaggy bovine head.
 * - `oralSculpt` articulated herbivore muzzle & jaw (`oral: mouth.meta`).
 * - Long shaggy hanging wool skirt fringes, sweeping outward-and-upward
 *   crescent bull horns, crimson gold-trimmed woven saddle blanket, timber
 *   pack rack with lashed canvas grain panniers, and hanging brass cowbell.
 * - Four stout cloven-hoofed legs grounded flush at y = 0 with `ungulate`
 *   `MOTION_FIT` and `JointConstraints` limits.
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
      lashHex: '#221b18',
      eyelidHex: "#544438",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.05,
      eyeGlowHex: "#e8b654",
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
        -0.126,
        0,
        0.105
      ],
      "max": [
        -0.105,
        0.063,
        0.168
      ]
    },
    "center": [
      -0.1155,
      0.0315,
      0.1365
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.021,
    "pupilShape": "HorizontalRect",
    "irisHex": "#e8b654",
    "eyelidHex": "#3a2a20",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e8b654",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.126,
        0,
        0.105
      ],
      "max": [
        0.147,
        0.063,
        0.168
      ]
    },
    "center": [
      0.1365,
      0.0315,
      0.1365
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.021,
    "pupilShape": "HorizontalRect",
    "irisHex": "#e8b654",
    "eyelidHex": "#3a2a20",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e8b654",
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


export const ASSET_ID = 'c6_mnt_highland_pack_yak';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c6_wow_mounts_caravans_companions';
export const VOXEL_SIZE = 0.021;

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


function sculptMatBone(rigObj, name, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  rigObj.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const point = (x, y, z, color, mat) => {
      if (mat !== undefined) g.set(x - a, y - b, z - c, color, mat);
      else g.set(x - a, y - b, z - c, color);
    };
    const clear = (x, y, z) => {
      if (typeof g.clear === 'function') g.clear(x - a, y - b, z - c);
      else g.set(x - a, y - b, z - c, 0);
    };
    const rod = (nodes, color) => g.sculptTaperedSpine(
      nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
      { color, stepsPerSeg: 44 },
    );
    function loft(profile, start, end, shade) {
      for (let z = start; z <= end; z++) {
        const [cy, rx, ry] = profile(z);
        for (let x = -Math.floor(rx); x <= rx; x++) {
          const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
          for (let y = Math.ceil(cy - dy); y <= cy + dy; y++) {
            const color = shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
            if (color != null) point(x, y, z, color);
          }
        }
      }
    }
    draw({ point, clear, rod, loft, g });
  });
}

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: false,
  nightGlow: 0.12,
  moodTint: Object.freeze([0.24, 0.2, 0.16]),
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.126, 0, 0.105], max: [-0.105, 0.063, 0.168] }, center: [-0.1155, 0.0315, 0.1365], facing: [-1, 0, 0], voxelSize: 0.021, pupilShape: 'HorizontalRect', irisHex: '#2c2018', eyelidHex: '#3a2a20', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.126, 0, 0.105], max: [0.147, 0.063, 0.168] }, center: [0.1365, 0.0315, 0.1365], facing: [1, 0, 0], voxelSize: 0.021, pupilShape: 'HorizontalRect', irisHex: '#2c2018', eyelidHex: '#3a2a20', nocturnal: false },
]);

export const MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'ungulate',
  intelligenceTier: 'Low',
  attackStyle: 'horn_butt',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  archetype: 'quadruped',
  hearing: 'deer',
  idle: 'graze',
  strideHz: 1.55,
  breathHz: 0.42,
  breath: 0.015,
  sway: 0.032,
  lateral: 0.018,
  counter: 0.028,
  tailLag: 0.44,
  crestLag: 0.20,
  curiosity: 0.16,
  windup: 0.38,
  strike: 0.22,
  recovery: 0.46,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'ungulate',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'leg_FL_foot']),
      at: Object.freeze([0, -0.147, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'leg_FR_foot']),
      at: Object.freeze([0, -0.147, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'leg_BL_foot']),
      at: Object.freeze([0, -0.147, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'leg_BR_foot']),
      at: Object.freeze([0, -0.147, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'saddle',
      bone: 'torso',
      at: Object.freeze([0, 0.34, -0.06]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'snout',
      bone: 'head',
      at: Object.freeze([0, -0.1, 0.34]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'cowbell',
      bone: 'neck_0',
      at: Object.freeze([0, -0.34, 0.12]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const YAK_JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', true, { rx: [-0.22, 0.22], ry: [-0.24, 0.24], rz: [-0.18, 0.18] }),
  torso: jointLimits('torso', false, { rx: [-0.18, 0.18], ry: [-0.22, 0.22], rz: [-0.16, 0.16] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.35, 0.62], ry: [-0.42, 0.42], rz: [-0.22, 0.22] }),
  neck_1: jointLimits('neck_1', false, { rx: [-0.32, 0.58], ry: [-0.4, 0.4], rz: [-0.2, 0.2] }),
  head: jointLimits('head', false, { rx: [-0.35, 0.55], ry: [-0.48, 0.48], rz: [-0.25, 0.25] }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.42], ry: [-0.08, 0.08], rz: [-0.05, 0.05] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.22, 0.22], ry: [-0.25, 0.25], rz: [-0.35, 0.35] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.22, 0.22], ry: [-0.25, 0.25], rz: [-0.35, 0.35] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.35, 0.45], ry: [-0.45, 0.45], rz: [-0.35, 0.35] }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.38, 0.48], ry: [-0.5, 0.5], rz: [-0.38, 0.38] }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.42, 0.52], ry: [-0.55, 0.55], rz: [-0.42, 0.42] }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.62, 0.62], ry: [-0.16, 0.16], rz: [-0.18, 0.18] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 0.92], ry: [-0.1, 0.1], rz: [-0.12, 0.12] }),
  leg_FL_foot: jointLimits('leg_FL_foot', false, { rx: [-0.45, 0.45], ry: [-0.1, 0.1], rz: [-0.12, 0.12] }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.62, 0.62], ry: [-0.16, 0.16], rz: [-0.18, 0.18] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 0.92], ry: [-0.1, 0.1], rz: [-0.12, 0.12] }),
  leg_FR_foot: jointLimits('leg_FR_foot', false, { rx: [-0.45, 0.45], ry: [-0.1, 0.1], rz: [-0.12, 0.12] }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.62, 0.62], ry: [-0.16, 0.16], rz: [-0.18, 0.18] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.18, 0.92], ry: [-0.1, 0.1], rz: [-0.12, 0.12] }),
  leg_BL_foot: jointLimits('leg_BL_foot', false, { rx: [-0.45, 0.45], ry: [-0.1, 0.1], rz: [-0.12, 0.12] }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.62, 0.62], ry: [-0.16, 0.16], rz: [-0.18, 0.18] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.18, 0.92], ry: [-0.1, 0.1], rz: [-0.12, 0.12] }),
  leg_BR_foot: jointLimits('leg_BR_foot', false, { rx: [-0.45, 0.45], ry: [-0.1, 0.1], rz: [-0.12, 0.12] }),
});

const PAL = Object.freeze({
  coatMain: 0x443429,
  coatDark: 0x2d2119,
  shagDark: 0x1e1611,
  coatLight: 0x6e5645,
  humpHighlight: 0x7d624f,
  muzzle: 0x524c48,
  muzzleDark: 0x3b3633,
  nostril: 0x1c1918,
  hornBase: 0xb7b0a4,
  horn: 0xdad4c8,
  hornTip: 0x3a3530,
  hoof: 0x1b1816,
  hoofRim: 0x332e2b,
  sclera: 0xeee8da,
  eye: 0x12161f,
  blanket: 0x992622,
  blanketDeep: 0x731916,
  trim: 0xd9a93e,
  leather: 0x6d4526,
  leatherDark: 0x4b2e18,
  packCloth: 0xd2b387,
  packShade: 0xb09268,
  rope: 0x8f714c,
  metal: 0xdca532,
  metalBright: 0xf2c95c,
  metalShade: 0x9e6f1c,
  gum: 0x2e2420,
  palate: 0x5e3034,
  tongue: 0xb86c70,
});

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Continuous axial profile from rump (z = -34) across humped shoulders to snout (z = 52)
const BODY_PROFILE = axialProfile([
  [-34, 42.0, 6.2, 7.0],
  [-28, 43.5, 13.0, 12.8],
  [-18, 44.5, 15.2, 14.6],
  [-6, 45.0, 15.8, 15.2],
  [6, 46.2, 16.8, 16.6],
  [16, 48.0, 16.2, 18.8], // Prominent highland yak shoulder hump
  [23, 46.5, 13.0, 14.5],
  [29, 44.0, 9.8, 10.6],
  [35, 42.2, 8.2, 8.6],
  [41, 40.5, 7.2, 7.2],
  [47, 38.4, 5.8, 5.4],
  [52, 37.2, 4.4, 3.8],
]);

function yakCoatShade(x, y, z, v = 0, u = 0) {
  const n = hash3(x + 7, y + 13, z + 29);
  // Shaggy dark under-skirt wool
  if (y < 32 || v < -0.52) {
    return n > 0.72 ? PAL.coatDark : PAL.shagDark;
  }
  // Sun-bleached highland shoulder hump & dorsal ridge highlight
  if (y > 54 || (z >= 10 && z <= 22 && v > 0.55)) {
    return n > 0.58 ? PAL.humpHighlight : PAL.coatLight;
  }
  // Muzzle transition on anterior snout
  if (z >= 46) {
    return n > 0.65 ? PAL.muzzle : PAL.muzzleDark;
  }
  // Vertical shaggy fur striping along flanks
  const tuft = Math.sin(z * 0.65 + x * 0.45);
  if (tuft > 0.55 && Math.abs(u) > 0.4) return PAL.coatDark;
  if (n > 0.75) return PAL.coatLight;
  return n < 0.28 ? PAL.coatDark : PAL.coatMain;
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

function sculptShaggySkirt(draw, zStart, zEnd, baseX) {
  // Continuous hanging long-hair wool skirt tufts along both flanks down to y = 19
  for (const s of [-1, 1]) {
    for (let z = zStart; z <= zEnd; z += 3) {
      const wave = Math.sin(z * 0.55 + s * 0.8) * 1.4;
      const dropY = 19.5 + (hash3(s * 11, 0, z) * 3.5);
      draw.rod(
        [
          [s * (baseX - 1.2), 34.0, z, 2.8],
          [s * (baseX + 0.6), 27.0, z + wave * 0.3, 2.4],
          [s * (baseX + 1.4), dropY, z + wave * 0.5, 1.7],
        ],
        (x, y, zz) => (hash3(x, y, zz) > 0.68 ? PAL.coatDark : PAL.shagDark),
      );
    }
  }
}

function buildHighlandPackYakRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const rigCtx = { ...ctx, lodLevel };

  // Articulated herbivore muzzle & jaw via oralSculpt
  const mouth = oralSculpt(BODY_PROFILE, {
    hinge: [0, 36.2, 41],
    lip: (z) => 36.6 - 0.08 * (z - 41),
    tip: 51,
    skin: (x, y, z, ny, nx) => yakCoatShade(x, y, z, ny, nx),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  // Seamless socket plugs across every axial joint
  const plugTorso = loftSocketPlug(BODY_PROFILE, -6, -1, 0.48, 4);
  const plugNeck0 = loftSocketPlug(BODY_PROFILE, 22, -1, 0.38, 3);
  const plugNeck1 = loftSocketPlug(BODY_PROFILE, 29, -1, 0.38, 3);
  const plugHead = loftSocketPlug(BODY_PROFILE, 35, -1, 0.36, 3);

  const kernel = rig(id, VOXEL_SIZE, 'quadruped', rigCtx, {
    oral: mouth.meta,
    limits: YAK_JOINT_LIMITS,
    motionProfile: MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
    solve(n, t, clip) {
      if (clip === 'graze') {
        if (n.name === 'neck_0') n.rotation.x += 0.34;
        else if (n.name === 'neck_1') n.rotation.x += 0.30;
        else if (n.name === 'head') n.rotation.x += 0.22 + 0.06 * Math.sin(3.2 * t);
      }
    },
  });

  const part = sculptor(kernel);

  // 1. PELVIS (rear haunches + hanging rear wool skirt, z = -34..-2)
  part('pelvis', 'root', [0, 44, -20], [-20, 17, -36], [20, 62, 2], (draw) => {
    draw.loft(BODY_PROFILE, -34, -2, yakCoatShade);
    sculptShaggySkirt(draw, -27, -8, 14.0);
  });

  // 2. TORSO (humped shoulders, shaggy skirt, woven saddle blanket, timber rack & pannier sacks)
  part('torso', 'pelvis', [0, 45, -6], [-26, 17, -18], [26, 78, 26], (draw) => {
    plugTorso.draw(draw.loft, PAL.coatDark);
    draw.loft(BODY_PROFILE, -6, 22, yakCoatShade);
    sculptShaggySkirt(draw, -5, 18, 15.6);

    // Woven crimson expedition saddle blanket draped cleanly over mid-back with gold border
    for (let z = -8; z <= 10; z++) {
      const [cy, rx, ry] = BODY_PROFILE(z);
      const topY = Math.round(cy + ry);
      for (let x = -18; x <= 18; x++) {
        const ax = Math.abs(x);
        if (ax > Math.ceil(rx + 2)) continue;
        const drop = Math.max(0, Math.round((ax - rx * 0.45) * 0.9));
        const ySurf = topY - drop;
        const isEdge = z === -8 || z === 10 || ax >= Math.ceil(rx + 1);
        const col = isEdge
          ? PAL.trim
          : (Math.abs(x + z) % 4 === 0 ? PAL.blanketDeep : PAL.blanket);
        draw.point(x, ySurf + 1, z, col);
        draw.point(x, ySurf + 2, z, isEdge ? PAL.trim : PAL.blanket);
      }
    }

    // Timber highland pack rack frame + crossbars
    fillBox(draw, -13, 62, -7, 13, 65, 9, (x, y, z) => (
      hash3(x, y, z) > 0.6 ? PAL.leather : PAL.leatherDark
    ));
    for (const bz of [-4, 5]) {
      fillBox(draw, -14, 64, bz, 14, 72, bz + 1, PAL.leather);
    }

    // Twin lashed oilcloth mountain supply pannier bales on left & right flanks
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 12.5, 68.5, -5.5, 5.2],
          [s * 13.0, 69.2, 1.0, 5.8],
          [s * 12.5, 68.5, 7.5, 5.2],
        ],
        (x, y, z) => {
          if (Math.abs(z - 1) <= 1 || Math.abs(z + 4) <= 0.6 || Math.abs(z - 6) <= 0.6) {
            return PAL.rope;
          }
          return hash3(x, y, z) > 0.55 ? PAL.packCloth : PAL.packShade;
        },
      );
      // Hanging flank saddlebag pouches below the rack
      fillBox(draw, s * 16, 48, -6, s * 21, 59, 6, (x, y, z) => {
        if (y === 59 || y === 58) return PAL.leatherDark;
        if (Math.abs(z) <= 1 && y === 55) return PAL.metal;
        return hash3(x, y, z) > 0.6 ? PAL.packCloth : PAL.leather;
      });
    }
  });

  // 3. NECK_0 (powerful lowered yak neck + crimson collar strap & gleaming brass mountain cowbell)
  part('neck_0', 'torso', [0, 46, 22], [-15, 22, 16], [15, 63, 33], (draw) => {
    plugNeck0.draw(draw.loft, PAL.coatDark);
    draw.loft(BODY_PROFILE, 22, 29, yakCoatShade);
    // Crimson wool neck collar strap
    draw.rod(
      [
        [-9.5, 48.0, 25.0, 1.4],
        [-7.5, 39.0, 26.2, 1.4],
        [0.0, 32.5, 27.0, 1.5],
        [7.5, 39.0, 26.2, 1.4],
        [9.5, 48.0, 25.0, 1.4],
      ],
      PAL.blanket,
    );
    // Hammered brass highland cowbell hanging cleanly under throat
    draw.rod(
      [
        [0, 32.0, 27.0, 2.2],
        [0, 28.5, 27.2, 3.0],
        [0, 25.2, 27.4, 3.8],
      ],
      (x, y, z) => (y <= 26 ? PAL.metalBright : hash3(x, y, z) > 0.5 ? PAL.metal : PAL.metalShade),
    );
    draw.point(0, 24, 27, PAL.metalShade);
  });

  // 4. NECK_1 (anterior muscular crest leading to head)
  part('neck_1', 'neck_0', [0, 44, 29], [-12, 30, 24], [12, 57, 38], (draw) => {
    plugNeck1.draw(draw.loft, PAL.coatDark);
    draw.loft(BODY_PROFILE, 29, 35, yakCoatShade);
  });

  // 5. HEAD (broad shaggy forehead, sweeping outward-and-upward crescent horns, oralSculpt upper muzzle)
  const isOralCol = (c) => c === PAL.gum || c === PAL.palate || c === PAL.tongue || c === mouth.meta.throat;
  sculptMatBone(kernel, 'head', 'neck_1', [0, 42, 35], [-29, 31, 30], [29, 65, 54], (draw) => {
    plugHead.draw(draw.loft, PAL.coatDark);
    draw.loft(BODY_PROFILE, 35, 52, (x, y, z, v, u, depth) => {
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      return isOralCol(c) ? yakCoatShade(x, y, z, v, u) : c;
    });
    mouth.dentition(draw, true);
    // Sealed interior throat bulkhead at z = 41..42 wrapped in dark yak fur
    for (let z = 41; z <= 42; z++) {
      for (let y = 34; y <= 38; y++) {
        for (let x = -2; x <= 2; x++) draw.point(x, y, z, mouth.meta.throat);
        draw.point(-3, y, z, PAL.coatDark);
        draw.point(3, y, z, PAL.coatDark);
      }
      for (let x = -2; x <= 2; x++) {
        draw.point(x, 33, z, PAL.coatDark);
        draw.point(x, 39, z, PAL.coatDark);
      }
    }
    // Interior-only vaulted palate roof at z = 47..48 (shielded above, on sides, and in front)
    for (let z = 47; z <= 48; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const roofY = ax === 0 ? 39 : ax === 1 ? 37 : 36;
        for (let y = 31; y < roofY; y++) draw.clear(x, y, z);
        if (ax === 0) {
          draw.point(x, roofY, z, PAL.palate);
          draw.point(x, roofY + 1, z, PAL.coatMain);
        } else {
          for (let y = roofY; y <= 39; y++) draw.point(x, y, z, PAL.coatDark);
        }
      }
    }
    draw.point(0, 39, 49, PAL.coatDark);

    // Shaggy overhanging highland forehead bangs
    draw.rod(
      [
        [-5.2, 48.5, 39.0, 3.2],
        [0.0, 49.6, 40.5, 3.8],
        [5.2, 48.5, 39.0, 3.2],
      ],
      (x, y, z) => (hash3(x, y, z) > 0.55 ? PAL.coatMain : PAL.coatDark),
    );

    // Broad flared bovine nostrils on snout tip
    for (const s of [-1, 1]) {
      draw.point(s * 2, 38, 52, PAL.nostril);
      draw.point(s * 3, 38, 51, PAL.nostril);
    }

    // Option B micro-recessed bovine eyes with horizontal pupil & sliding eyelid shutter
    for (const s of [-1, 1]) {
      for (let y = 42; y <= 44; y++) {
        for (let z = 40; z <= 42; z++) {
          draw.clear(s * 7, y, z);
          draw.point(s * 5, y, z, PAL.eye);
          const col = z === 40 && y === 43 ? PAL.sclera : (y === 43 ? PAL.eye : 0x2c2018);
          draw.point(s * 6, y, z, col, 'eye_cornea');
        }
      }
      for (let z = 40; z <= 42; z++) {
        draw.point(s * 6, 45, z, PAL.coatDark, 'eyelid_skin');
        draw.point(s * 7, 45, z, PAL.coatDark, 'eyelid_skin');
      }
    }

    // Wide sweeping crescent bull horns curving outward to +/- 26 and upward to y = 62
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 6.0, 47.8, 36.5, 3.1],
          [s * 13.0, 47.0, 37.5, 2.7],
          [s * 19.5, 49.2, 39.2, 2.3],
          [s * 24.5, 54.5, 41.0, 1.8],
          [s * 26.2, 61.5, 42.5, 1.1],
        ],
        (x, y, z) => {
          if (y >= 57) return PAL.hornTip;
          if (Math.abs(x) <= 11) return PAL.hornBase;
          return hash3(x, y, z) > 0.65 ? PAL.hornBase : PAL.horn;
        },
      );
    }
  });

  // 6. JAW (articulated lower muzzle carved by oralSculpt)
  sculptMatBone(kernel, 'jaw', 'head', [0, 36, 41], [-7, 31, 39], [7, 40, 52], (draw) => {
    draw.loft(BODY_PROFILE, 40, 51, (x, y, z, v, u, depth) => {
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      return isOralCol(c) ? PAL.coatDark : c;
    });
    mouth.dentition(draw, false);
    draw.rod([[-3.0, 36.0, 41.0, 2.4], [3.0, 36.0, 41.0, 2.4]], PAL.coatDark);
    for (let z = 47; z <= 48; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const yTop = ax === 2 ? 35 : 33;
        for (let y = yTop + 1; y <= 40; y++) draw.clear(x, y, z);
        draw.point(x, 32, z, PAL.coatDark);
        if (ax === 2) {
          for (let y = 33; y <= 35; y++) draw.point(x, y, z, PAL.coatDark);
        } else if (ax === 1) {
          draw.point(x, 33, z, PAL.coatDark);
        } else {
          draw.point(x, 33, z, PAL.tongue);
        }
      }
    }
    for (let z = 49; z <= 51; z++) {
      for (let x = -2; x <= 2; x++) {
        draw.point(x, 32, z, PAL.coatDark);
        draw.point(x, 33, z, PAL.coatDark);
      }
    }
  });

  // 7. EARS (`ear_L`, `ear_R`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const eLoX = s < 0 ? -14 : 2;
    const eHiX = s < 0 ? -2 : 14;
    part(`ear_${side}`, 'head', [s * 7, 45, 36], [eLoX, 40, 32], [eHiX, 49, 40], (draw) => {
      draw.rod(
        [
          [s * 4.5, 44.5, 36.0, 2.4],
          [s * 7.2, 45.2, 36.0, 2.1],
          [s * 11.2, 43.4, 35.0, 1.6],
          [s * 12.6, 42.4, 34.4, 1.0],
        ],
        (x, y, z) => (y < 44 ? PAL.coatDark : PAL.coatMain),
      );
    });
  }

  // 8. BUSHY YAK TAIL (`tail_0` -> `tail_1` -> `tail_2`)
  part('tail_0', 'pelvis', [0, 46, -33], [-6, 33, -42], [6, 51, -28], (draw) => {
    draw.rod([[0, 46.5, -31.0, 3.6], [0, 46.0, -33.0, 3.2], [0, 38.0, -37.5, 3.4]], PAL.coatDark);
  });
  part('tail_1', 'tail_0', [0, 38, -38], [-7, 22, -45], [7, 43, -34], (draw) => {
    draw.rod([[0, 39.5, -37.0, 3.8], [0, 38.0, -38.0, 3.6], [0, 25.0, -40.5, 4.2]], PAL.shagDark);
  });
  part('tail_2', 'tail_1', [0, 25, -41], [-6, 12, -46], [6, 30, -36], (draw) => {
    draw.rod([[0, 27.0, -40.5, 4.2], [0, 25.0, -41.0, 4.0], [0, 15.0, -42.0, 2.6]], PAL.shagDark);
  });

  // 9. FOUR STOUT HEAVILY FURRED YAK LEGS & CLOVEN HOOVES (grounded flush at y = 0)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (const front of [true, false]) {
      const tag = (front ? 'F' : 'B') + side;
      const lx = s * 9;
      const lz = front ? 15 : -21;

      part(`leg_${tag}_upper`, front ? 'torso' : 'pelvis', [lx, 34, lz], [lx - 7, 16, lz - 7], [lx + 7, 46, lz + 7], (draw) => {
        draw.rod(
          [
            [s * 7.5, 42.0, lz, 5.6],
            [lx, 35.5, lz, 5.2],
            [lx, 26.0, lz, 4.5],
            [lx, 18.0, lz, 3.8],
          ],
          (x, y, z) => (y > 29 ? PAL.coatMain : PAL.shagDark),
        );
      });

      part(`leg_${tag}_lower`, `leg_${tag}_upper`, [lx, 18, lz], [lx - 6, 5, lz - 6], [lx + 6, 23, lz + 6], (draw) => {
        draw.rod(
          [
            [lx, 20.0, lz, 4.0],
            [lx, 18.5, lz, 3.6],
            [lx, 12.0, lz, 3.1],
            [lx, 7.0, lz + (front ? 0.4 : -0.4), 2.9],
          ],
          PAL.shagDark,
        );
      });

      part(`leg_${tag}_foot`, `leg_${tag}_lower`, [lx, 7, lz], [lx - 5, 0, lz - 6], [lx + 5, 11, lz + 7], (draw) => {
        // Fetlock tuft above cloven highland hoof resting flat on y = 0
        draw.rod([[lx, 8.5, lz, 3.0], [lx, 7.5, lz, 2.8], [lx, 4.5, lz + 0.5, 2.9]], PAL.coatDark);
        // Split cloven hoof toes at y = 0..4
        for (const toe of [-1, 1]) {
          fillBox(draw, lx + toe * 1.5 - 1, 0, lz - 2, lx + toe * 1.5 + 1, 4, lz + 3, (x, y) => (
            y >= 3 ? PAL.hoofRim : PAL.hoof
          ));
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
  const handle = buildHighlandPackYakRig(ASSET_ID, ctx);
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

const YAK_ARCHETYPE_INSTANCE = new NaturalFaunaSizeTierArchetypeBase({
  id: ASSET_ID,
  name: '高原牦牛',
  nameEn: 'Highland Longhair Pack Yak',
  rigCategory: 'quadruped',
  sizeTier: 'large_beast',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildHighlandPackYakRig(ASSET_ID, {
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
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '高原牦牛',
  nameEn: 'Highland Longhair Pack Yak',
  lore: '披覆垂腹长毛的耐寒高原驮牛，木制驮架两侧捆扎粮袋与铜铃，在稀薄寒风与积雪山道仍能稳步负重。',
  category: 'fauna',
  domain: 'pets',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  defaultPolityId: 'commonwealth_copperanvil',
  tags: Object.freeze(['pets', 'mount', 'fauna', 'highland_yak', 'pack_ox', 'mountain_freight']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 66,
    maxPrimitives: 160,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'woven_cloth', 'metallic_forged']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    bodySizeM: 2.25,
    habitatMedium: 'terrestrial',
    dietType: 'herbivore',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'highland_pack_yak',
    animateStates: AVAILABLE_ACTIONS,
  }),
  interactionSockets: Object.freeze([
    Object.freeze({
      socketId: 'saddle_rider_primary',
      socketType: 'mount_saddle',
      localPosition: Object.freeze({ x: 0, y: 0.7207, z: -0.096 }),
    }),
    Object.freeze({
      socketId: 'flank_pack_pannier',
      socketType: 'cargo_pannier',
      localPosition: Object.freeze({ x: 0.38, y: 1.02, z: -0.1 }),
    }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  availableActions: AVAILABLE_ACTIONS,
  polymorphicInstance: YAK_ARCHETYPE_INSTANCE,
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
