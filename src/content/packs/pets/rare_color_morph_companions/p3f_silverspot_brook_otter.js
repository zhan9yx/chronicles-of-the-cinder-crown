/**
 * @file src/content/packs/pets/rare_color_morph_companions/p3f_silverspot_brook_otter.js
 * Session 5 Phase 3 (Wave P3F24 / Seat neon04) standalone Creature V3.2 module:
 * `c9_pet_silverspot_brook_otter` (pack_c9_rare_color_morph_companions).
 *
 * Silverspot Brook Otter (银斑溪水獭):
 * - Streamlined river-companion otter sculpted with continuous `axialProfile` +
 *   `loft` + `loftSocketPlug`: sleek waterproof deep-brown glossy coat dappled
 *   with bright silver-white water spots, soft pale silver-grey throat and
 *   chest, subtle brook-cord chest net cradling a smooth river pebble, agile
 *   2-segment neck (`neck_0` -> `neck_1`), rounded whiskered head with small
 *   waterproof ears (`ear_L`, `ear_R`) and `oralSculpt` teeth + tongue
 *   (`oral: mouth.meta`), and a thick tapered 3-segment swimming rudder tail
 *   (`tail_0` -> `tail_1` -> `tail_2`).
 * - Short agile 3-segment limbs (`leg_{FL,FR,BL,BR}_upper` -> `_lower` ->
 *   `hoof_{FL,FR,BL,BR}`) terminating in broad webbed paws grounded strictly
 *   flush at y = 0, wired with `JointConstraints` and `motionFit`
 *   (`preset: 'plantigrade'`, `muzzle` anchor) for `graze`, `swim`, `dive`,
 *   `surface`, `prowl`, and `attack_bite`.
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, loftSocketPlug, createAnatomicalSculptor, sweepTransportTube } from '../../../../core/creature_motion/AnatomyLoft.js';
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
        -0.07,
        0.02,
        0.04
      ],
      "max": [
        -0.05,
        0.04,
        0.07
      ]
    },
    "center": [
      -0.06,
      0.03,
      0.055
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.01,
    "pupilShape": "Round",
    "irisHex": "#f0bc4a",
    "eyelidHex": "#4b3a2e",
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
        0.06,
        0.02,
        0.04
      ],
      "max": [
        0.08,
        0.04,
        0.07
      ]
    },
    "center": [
      0.07,
      0.03,
      0.055
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.01,
    "pupilShape": "Round",
    "irisHex": "#f0bc4a",
    "eyelidHex": "#4b3a2e",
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


export const ASSET_ID = 'c9_pet_silverspot_brook_otter';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c9_rare_color_morph_companions';
export const VOXEL_SIZE = 0.01;

export const EYE_PROFILE = Object.freeze({ pupilShape: 'Round', nocturnalDilate: false, nightGlow: 0.18, moodTint: Object.freeze([0.47, 0.21, 0.06]) });
const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.07, 0.02, 0.04], max: [-0.05, 0.04, 0.07] }, center: [-0.06, 0.03, 0.055], facing: [-1, 0, 0], voxelSize: 0.01, pupilShape: 'Round', irisHex: '#78350f', eyelidHex: '#4b3a2e', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.06, 0.02, 0.04], max: [0.08, 0.04, 0.07] }, center: [0.07, 0.03, 0.055], facing: [1, 0, 0], voxelSize: 0.01, pupilShape: 'Round', irisHex: '#78350f', eyelidHex: '#4b3a2e', nocturnal: false },
]);

function partMatOptB(boneFn, name, parent, pivot, lo, hi, draw, safeRodOffset = false) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  boneFn(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const point = (x, y, z, color, mat) => {
      const ix = Math.round(x) - a, iy = Math.round(y) - b, iz = Math.round(z) - c;
      if (ix < 0 || iy < 0 || iz < 0 || ix >= dims[0] || iy >= dims[1] || iz >= dims[2]) return;
      if (mat) g.set(ix, iy, iz, color, mat);
      else g.set(ix, iy, iz, color);
    };
    const clear = (x, y, z) => {
      const ix = Math.round(x) - a, iy = Math.round(y) - b, iz = Math.round(z) - c;
      if (ix < 0 || iy < 0 || iz < 0 || ix >= dims[0] || iy >= dims[1] || iz >= dims[2]) return;
      g.clear(ix, iy, iz);
    };
    const sweep = (pts, colFn, opts) => {
      const localPts = pts.map((p) => ({
        x: p.x - a,
        y: p.y - b,
        z: p.z - c,
        rx: p.rx ?? p.r ?? 1.5,
        ryTop: p.ryTop ?? p.r ?? 1.5,
        ryBot: p.ryBot ?? p.r ?? 1.5,
      }));
      sweepTransportTube(
        (lx, ly, lz, col) => point(Math.round(lx + a), Math.round(ly + b), Math.round(lz + c), col),
        localPts,
        (lx, ly, lz) => (typeof colFn === 'function' ? colFn(lx + a, ly + b, lz + c) : colFn),
        opts ?? { stepsPerSeg: 24 },
      );
    };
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
    draw({ point, clear, sweep, loft, g });
  });
}

export const motionProfile = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'quadruped',
  attackStyle: 'canid_lunge_bite',
  intelligenceTier: 'Medium',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  idle: 'prowl',
  strideHz: 1.60,
  breathHz: 0.42,
  breath: 0.01,
  sway: 0.082,
  counter: 0.07,
  curiosity: 0.24,
  tailLag: 0.7,
  crestLag: 0.22,
});

// Strictly whitelisted from CreatureActions.actionNames
export const availableActions = Object.freeze([
  'idle',
  'walk',
  'run',
  'swim',
  'dive',
  'surface',
  'attack',
  'special',
  'prowl',
  'attack_bite',
  'hit_flinch',
  'graze',
  'sleep',
  'death',
]);

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Webbed paw pivot sits at y = 4 voxels (0.04m); sole & webbed toes rest strictly flush at y = 0.
// Head pivot sits at [0, 23, 30]; blunt whiskered snout tip sits at [0, 22, 44] -> local [0, -1, 14] vox.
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
      at: Object.freeze([0, -1 * VOXEL_SIZE, 14 * VOXEL_SIZE]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const PAL = Object.freeze({
  // Waterproof glossy deep-brown otter fur & silver water-spots
  furDeep: 0x2b1c17,
  furDark: 0x3f2a22,
  furMid: 0x563c31,
  furGloss: 0x6f5143,
  // Silver-white water speckles & pale silver-grey throat/chest/belly
  silverSpot: 0xe2e8f0,
  silverBright: 0xf8fafc,
  throatSilver: 0xcbd5e1,
  throatPale: 0xdce4ee,
  // Whiskers, nose leather & webbed paws
  noseDark: 0x181312,
  whiskerWhite: 0xf1f5f9,
  earInner: 0x8d6e63,
  webMembrane: 0x3b322e,
  pawPad: 0x241c19,
  clawIvory: 0xd6d3d1,
  // Brook-cord chest net & smooth river pebble charm
  cordTeal: 0x0e7490,
  cordLight: 0x38bdf8,
  pebbleSlate: 0x94a3b8,
  pebbleGloss: 0xcad4e0,
  // Bright dark river-otter eyes
  eyeDark: 0x0f172a,
  eyeAmber: 0x78350f,
  eyeGlint: 0xffffff,
  // Oral cavity, neat otter teeth & tongue
  palate: 0x7c3340,
  gum: 0x2e2420,
  tongue: 0xd67482,
  toothIvory: 0xf7f9fb,
});

function hash3(x, y, z) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

// Waterproof sleek deep-brown fur speckled with silver-white water spots and pale silver-grey belly/throat
function shadeOtterCoat(x, y, z, ny = 0, nx = 0) {
  const n = hash3(x, y, z);
  // Pale silver-grey belly & lower throat
  if (ny < -0.4) {
    return n > 0.45 ? PAL.throatPale : PAL.throatSilver;
  }
  // Subtle silver-grey blend along lower flanks
  if (ny < -0.15 && Math.abs(nx) > 0.55) {
    return n > 0.5 ? PAL.throatSilver : PAL.furMid;
  }
  // Crisp silver-white water-drop speckles scattered over the sleek dorsal coat
  if (ny > 0.05) {
    const cellX = Math.floor((x + 100) / 3);
    const cellZ = Math.floor((z + 100) / 3);
    const cellY = Math.floor((y + 100) / 3);
    const spotHash = hash3(cellX * 13, cellY * 7, cellZ * 17);
    if (spotHash > 0.87) {
      return spotHash > 0.94 ? PAL.silverBright : PAL.silverSpot;
    }
  }
  // Wet sheen highlight along the upper dorsal ridge
  if (ny > 0.72) {
    return n > 0.52 ? PAL.furGloss : PAL.furMid;
  }
  if (ny > 0.3) {
    return n > 0.55 ? PAL.furMid : PAL.furDark;
  }
  return n > 0.5 ? PAL.furDark : PAL.furDeep;
}

function shadeOtterHead(x, y, z, ny = 0, nx = 0) {
  const n = hash3(x, y, z);
  // Dark waterproof leather nose pad at blunt snout tip (z >= 42)
  if (z >= 42 && Math.abs(x) <= 2 && ny > -0.18) {
    return PAL.noseDark;
  }
  // Soft pale silver-grey cheek & muzzle whiskering pads
  if (z >= 36 && ny < 0.14 && Math.abs(nx) > 0.25) {
    return n > 0.4 ? PAL.throatPale : PAL.throatSilver;
  }
  if (ny < -0.35) {
    return PAL.throatPale;
  }
  // Tiny forehead silver-drop flecks
  if (ny > 0.5 && z >= 26 && z <= 35) {
    const sh = hash3(Math.floor(x / 2) * 11, Math.floor(y / 2) * 5, Math.floor(z / 2) * 13);
    if (sh > 0.89) return PAL.silverSpot;
  }
  return n > 0.5 ? PAL.furMid : PAL.furDark;
}

function shadeOtterLeg(x, y, z) {
  const n = hash3(x, y, z);
  if (y <= 4) return PAL.furDeep;
  return n > 0.5 ? PAL.furDark : PAL.furMid;
}

function shadeOtterTail(x, y, z, ny = 0) {
  const n = hash3(x, y, z);
  if (ny < -0.5) return PAL.throatSilver;
  if (ny > 0.15) {
    const sh = hash3(Math.floor((x + 60) / 3) * 9, Math.floor(y / 3) * 5, Math.floor((z + 80) / 3) * 13);
    if (sh > 0.86) return PAL.silverSpot;
  }
  return ny > 0.65 ? (n > 0.5 ? PAL.furGloss : PAL.furMid) : n > 0.5 ? PAL.furDark : PAL.furDeep;
}

// Streamlined elongated river-otter trunk (z = -26..+24)
const TRUNK_PROFILE = axialProfile([
  [-26, 15.0, 5.2, 4.8],
  [-20, 15.6, 8.0, 7.0],
  [-12, 16.0, 9.2, 7.6],
  [-2, 16.2, 9.4, 7.8],
  [8, 16.5, 9.0, 7.6],
  [16, 17.0, 8.0, 7.2],
  [22, 17.8, 6.6, 6.2],
  [24, 18.2, 5.6, 5.4],
]);

// Agile sleek otter neck rising gently toward the alert head (z = 12..34)
const NECK_PROFILE = axialProfile([
  [12, 17.2, 7.4, 6.8],
  [18, 18.2, 6.8, 6.4],
  [24, 19.8, 6.2, 6.0],
  [30, 21.6, 5.8, 5.8],
  [34, 22.8, 5.4, 5.4],
]);

// Broad, gently flattened rounded otter head with compact blunt whiskered muzzle (z = 22..44)
const HEAD_PROFILE = axialProfile([
  [22, 23.4, 5.8, 5.4],
  [26, 24.4, 7.2, 6.2],
  [30, 24.6, 8.0, 6.4],
  [34, 24.2, 7.6, 5.8],
  [38, 23.2, 6.2, 4.8],
  [41, 22.4, 4.8, 3.8],
  [43, 22.0, 3.4, 2.8],
  [44, 21.8, 2.2, 2.0],
]);

// Thick muscular conical swimming rudder tail, slightly flattened toward the tip (z = -62..-16)
const TAIL_PROFILE = axialProfile([
  [-62, 6.2, 1.6, 1.1],
  [-54, 7.8, 2.8, 1.8],
  [-44, 10.2, 4.2, 2.8],
  [-34, 12.6, 5.4, 4.0],
  [-24, 14.6, 6.4, 5.2],
  [-16, 15.4, 7.2, 6.0],
]);

function buildJointLimits() {
  return {
    torso: jointLimits('torso', false, { rx: [-0.18, 0.18], ry: [-0.26, 0.26], rz: [-0.14, 0.14], bend: 0.26 }),
    neck_0: jointLimits('neck_0', false, { rx: [-0.32, 0.52], ry: [-0.38, 0.38], rz: [-0.18, 0.18], bend: 0.4 }),
    head: jointLimits('head', false, { rx: [-0.3, 0.48], ry: [-0.4, 0.4], rz: [-0.2, 0.2], bend: 0.38 }),
    jaw: jointLimits('jaw', false, { rx: [0, 0.68], ry: [0, 0], rz: [0, 0] }),
    ear_L: jointLimits('ear_L', false, { rx: [-0.22, 0.22], ry: [-0.22, 0.22], rz: [-0.22, 0.22] }),
    ear_R: jointLimits('ear_R', false, { rx: [-0.22, 0.22], ry: [-0.22, 0.22], rz: [-0.22, 0.22] }),
    tail_0: jointLimits('tail_0', false, { rx: [-0.24, 0.24], ry: [-0.42, 0.42], rz: [-0.16, 0.16], bend: 0.42 }),
    tail_1: jointLimits('tail_1', false, { rx: [-0.24, 0.24], ry: [-0.46, 0.46], rz: [-0.16, 0.16], bend: 0.46 }),
    tail_2: jointLimits('tail_2', false, { rx: [-0.26, 0.26], ry: [-0.5, 0.5], rz: [-0.18, 0.18], bend: 0.5 }),
    leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.54, 0.6], ry: [-0.22, 0.22], rz: [-0.2, 0.2], bend: 0.48 }),
    leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 0.7], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.5 }),
    hoof_FL: jointLimits('hoof_FL', false, { rx: [-0.42, 0.42], ry: [-0.14, 0.14], rz: [-0.14, 0.14], bend: 0.38 }),
    leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.54, 0.6], ry: [-0.22, 0.22], rz: [-0.2, 0.2], bend: 0.48 }),
    leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 0.7], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.5 }),
    hoof_FR: jointLimits('hoof_FR', false, { rx: [-0.42, 0.42], ry: [-0.14, 0.14], rz: [-0.14, 0.14], bend: 0.38 }),
    leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.54, 0.58], ry: [-0.22, 0.22], rz: [-0.2, 0.2], bend: 0.48 }),
    leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.66, 0], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.5 }),
    hoof_BL: jointLimits('hoof_BL', false, { rx: [-0.42, 0.42], ry: [-0.14, 0.14], rz: [-0.14, 0.14], bend: 0.38 }),
    leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.54, 0.58], ry: [-0.22, 0.22], rz: [-0.2, 0.2], bend: 0.48 }),
    leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.66, 0], ry: [-0.12, 0.12], rz: [-0.12, 0.12], bend: 0.5 }),
    hoof_BR: jointLimits('hoof_BR', false, { rx: [-0.42, 0.42], ry: [-0.14, 0.14], rz: [-0.14, 0.14], bend: 0.38 }),
  };
}

function buildOtterRig(id = ASSET_ID, ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const rigCtx = { ...ctx, lodLevel };

  // Articulated compact otter oral cavity tucked cleanly inside the blunt muzzle
  const hinge = [0, 21, 33];
  const mouth = oralSculpt(HEAD_PROFILE, {
    hinge,
    lip: () => 21.0,
    tip: 43,
    skin: shadeOtterHead,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });
  const isOralInner = (c) => c === PAL.gum || c === PAL.palate || c === PAL.tongue || c === mouth.meta.throat;
  const shadeUpperHead = (x, y, z, v, u, depth) => {
    const c = mouth.upper(x, y, z, v, u, depth);
    if (c === null) return null;
    if (isOralInner(c) && (Math.abs(u) > 0.48 || z >= 41 || z <= 38)) return shadeOtterHead(x, y, z, v, u);
    return c;
  };
  const shadeLowerJaw = (x, y, z, v, u, depth) => {
    const c = mouth.lower(x, y, z, v, u, depth);
    if (c === null) return null;
    if (isOralInner(c) && (Math.abs(u) > 0.48 || z >= 41 || z <= 38)) return PAL.throatPale;
    return c;
  };

  const torsoPlug = loftSocketPlug(TRUNK_PROFILE, -2, -1, 0.28, 3);
  const neck0Plug = loftSocketPlug(NECK_PROFILE, 16, -1, 0.36, 3);
  const headPlug = loftSocketPlug(HEAD_PROFILE, 30, -1, 0.4, 3);
  const tail0Plug = loftSocketPlug(TAIL_PROFILE, -24, 1, 0.44, 3);
  const tail1Plug = loftSocketPlug(TAIL_PROFILE, -37, 1, 0.48, 3);
  const tail2Plug = loftSocketPlug(TAIL_PROFILE, -50, 1, 0.52, 3);

  const model = rig(id, VOXEL_SIZE, 'quadruped', rigCtx, {
    oral: mouth.meta,
    limits: buildJointLimits(),
    motionFit,
    motionProfile,
    availableActions,
    lodStep: 2,
  });

const _w14ResolveMat_LUT = [
  [43, 28, 23, 'fur', null],
  [63, 42, 34, 'fur', null],
  [86, 60, 49, 'fur', null],
  [111, 81, 67, 'fur', null],
  [226, 232, 240, 'fur', null],
  [248, 250, 252, 'fur', null],
  [203, 213, 225, 'fur', null],
  [220, 228, 238, 'fur', null],
  [241, 245, 249, 'fur', null],
  [59, 50, 46, 'fur', null],
  [24, 19, 18, 'skin_living', null],
  [141, 110, 99, 'skin_living', null],
  [36, 28, 25, 'skin_living', null],
  [124, 51, 64, 'skin_living', null],
  [46, 36, 32, 'skin_living', null],
  [214, 116, 130, 'skin_living', null],
  [214, 211, 209, 'plaster', null],
  [247, 249, 251, 'plaster', null],
  [14, 116, 144, 'fabric', null],
  [56, 189, 248, 'fabric', null],
  [148, 163, 184, 'stone', null],
  [202, 212, 224, 'stone', null],
];
function _w14ResolveMat(bn, r, g, b, fallback) {
  let bestD = 1e9, bestM = fallback;
  for (let i = 0; i < _w14ResolveMat_LUT.length; i++) {
    const e = _w14ResolveMat_LUT[i];
    if (e[4] && !e[4].test(bn)) continue;
    const dr = r - e[0], dg = g - e[1], db = b - e[2];
    const d = dr * dr + dg * dg + db * db;
    if (d < bestD) { bestD = d; bestM = e[3]; if (d === 0) break; }
  }
  return bestM;
}
  _i6w14WrapRigMaterials(model, 'fur', (bn, p) => _w14ResolveMat(bn, p.r, p.g, p.b, 'fur'));

  const part = createAnatomicalSculptor(model);

  // 1. PELVIS (streamlined silver-spotted otter hindquarters, z = -25..0)
  part('pelvis', 'root', [0, 16, -12], [-12, 6, -27], [12, 26, 2], (draw) => {
    draw.loft(TRUNK_PROFILE, -25, 0, shadeOtterCoat);
  });

  // 2. TORSO (elongated sleek waterproof ribcage + brook-cord chest net cradling a smooth river pebble, z = -2..22)
  part('torso', 'pelvis', [0, 16, -2], [-12, 6, torsoPlug.from - 1], [12, 27, 24], (draw) => {
    torsoPlug.draw(draw.loft, () => PAL.furDeep);
    draw.loft(TRUNK_PROFILE, -2, 22, shadeOtterCoat);

    // Subtle woven brook-cord neck strap & chest net holding a favorite smooth river pebble
    for (let x = -7; x <= 7; x++) {
      const [yc, rx, ry] = TRUNK_PROFILE(14);
      const nx = x / Math.max(1, rx);
      if (Math.abs(nx) <= 0.92) {
        const dy = Math.round(ry * Math.sqrt(Math.max(0.05, 1 - nx * nx)));
        draw.point(x, Math.round(yc + dy), 14, (x + 10) % 2 === 0 ? PAL.cordTeal : PAL.cordLight);
        draw.point(x, Math.round(yc - dy), 14, (x + 10) % 2 === 0 ? PAL.cordTeal : PAL.cordLight);
      }
    }
    // Smooth oval river pebble tucked cleanly on the silver-grey chest net (z = 16..20, y = 10..13)
    for (let x = -2; x <= 2; x++) {
      for (let y = 10; y <= 13; y++) {
        for (let z = 16; z <= 19; z++) {
          const d = (x * x) / 5.2 + ((y - 11.5) * (y - 11.5)) / 3.2 + ((z - 17.5) * (z - 17.5)) / 3.2;
          if (d <= 1.0) {
            const isNet = (Math.abs(x) === 2 || y === 10) && (x + y + z) % 2 === 0;
            draw.point(x, y, z, isNet ? PAL.cordTeal : y >= 12 ? PAL.pebbleGloss : PAL.pebbleSlate);
          }
        }
      }
    }
  });

  // 3. NECK_0 (sleek continuous otter neck meeting the rounded skull, z = 16..32)
  part('neck_0', 'torso', [0, 18, 16], [-9, 10, neck0Plug.from - 1], [9, 31, 34], (draw) => {
    neck0Plug.draw(draw.loft, () => PAL.furDeep);
    draw.loft(NECK_PROFILE, 16, 32, shadeOtterCoat);
  });

  // 4. HEAD (broad rounded otter skull, dark glossy eyes, blunt whiskered muzzle, tucked oral cavity)
  partMatOptB(model.bone, 'head', 'neck_0', [0, 23, 30], [-11, 16, headPlug.from - 1], [11, 34, 46], (draw) => {
    // Transverse cheek/jowl housing rod BEFORE headPlug & draw.loft
    draw.sweep([{ x: -6.2, y: 22.4, z: 31.5, rx: 4.0, ryTop: 4.0, ryBot: 4.0 }, { x: 6.2, y: 22.4, z: 31.5, rx: 4.0, ryTop: 4.0, ryBot: 4.0 }], () => PAL.furDark);
    headPlug.draw(draw.loft, () => PAL.furDeep);
    draw.loft(HEAD_PROFILE, 24, 44, shadeUpperHead);

    // Solid internal throat bulkhead (z=36..38) & vaulted palate roof (z=39..40, sigma=1.20)
    for (let bz = 36; bz <= 38; bz++) {
      for (let bx = -2; bx <= 2; bx++) {
        for (let by = 19; by <= 24; by++) draw.point(bx, by, bz, mouth.meta.throat);
      }
    }
    for (let pz = 39; pz <= 40; pz++) {
      for (let y = 21; y <= 24; y++) draw.clear(0, y, pz);
      draw.point(0, 25, pz, PAL.palate);
      for (const sx of [-1, 1]) {
        for (let y = 21; y <= 23; y++) draw.clear(sx, y, pz);
        draw.point(sx, 24, pz, PAL.palate);
      }
      for (const sx of [-2, 2]) {
        draw.clear(sx, 21, pz);
        draw.point(sx, 22, pz, PAL.gum);
      }
    }

    // Option B locked living otter eyes at exact original coordinates (s*6..7, y=25..27, z=34..36)
    for (const s of [-1, 1]) {
      for (let dz = 34; dz <= 36; dz++) {
        for (let dy = 25; dy <= 27; dy++) {
          draw.clear(s * 7, dy, dz);
          draw.clear(s * 8, dy, dz);
        }
      }
      for (let dz = 34; dz <= 36; dz++) {
        for (let dy = 25; dy <= 26; dy++) {
          draw.point(s * 5, dy, dz, 0x0c0e14);
          const isGlint = dy === 26 && dz === 36;
          const isIris = dy === 25 && dz === 34;
          const col = isGlint ? PAL.eyeGlint : isIris ? PAL.eyeAmber : PAL.eyeDark;
          draw.point(s * 6, dy, dz, col, 'eye_cornea');
          draw.point(s * 7, dy, dz, col, 'eye_cornea');
        }
        draw.point(s * 6, 27, dz, 0x4b3a2e, 'eyelid_skin');
        draw.point(s * 7, 27, dz, 0x4b3a2e, 'eyelid_skin');
        draw.point(s * 6, 28, dz, 0x3b2c22, 'eyelid_skin');
      }

      // Compact silver-white whisker tufts attached cleanly to the blunt cheek pads
      draw.point(s * 5, 22, 40, PAL.whiskerWhite);
      draw.point(s * 6, 22, 40, PAL.whiskerWhite);
      draw.point(s * 6, 21, 39, PAL.whiskerWhite);
      draw.point(s * 7, 21, 39, PAL.whiskerWhite);
    }
    // Rounded dark leather nose pad at blunt tip
    for (let dx = -1; dx <= 1; dx++) {
      draw.point(dx, 22, 44, PAL.noseDark);
      draw.point(dx, 23, 43, PAL.noseDark);
    }
  });

  // 6. JAW (articulated compact lower jaw with neatly tucked teeth)
  partMatOptB(model.bone, 'jaw', 'head', hinge, [-8, 16, 31], [8, 24, 44], (draw) => {
    draw.loft(HEAD_PROFILE, 33, 43, shadeLowerJaw);
    // Solid pale silver-grey chin floor beneath tongue trough & throat
    for (let cz = 35; cz <= 42; cz++) {
      for (let cx = -3; cx <= 3; cx++) {
        draw.point(cx, 18, cz, PAL.throatPale);
        draw.point(cx, 19, cz, PAL.throatPale);
      }
    }
    // Sculpted tongue trough (z=39..40, [23, 21, 20, 21, 23], sigma=1.20)
    for (let tz = 39; tz <= 40; tz++) {
      for (let y = 21; y <= 23; y++) draw.clear(0, y, tz);
      draw.point(0, 20, tz, PAL.tongue);
      for (const sx of [-1, 1]) {
        for (let y = 22; y <= 23; y++) draw.clear(sx, y, tz);
        draw.point(sx, 21, tz, PAL.tongue);
      }
      for (const sx of [-2, 2]) {
        draw.point(sx, 23, tz, PAL.gum);
      }
    }
    for (const s of [-1, 1]) {
      for (const zf of [38, 40]) {
        draw.point(s * 2, 20, zf, PAL.toothIvory);
      }
    }
    // Resting closed front lip seal on jaw
    for (let lz = 41; lz <= 43; lz++) {
      for (let lx = -2; lx <= 2; lx++) {
        for (let ly = 20; ly <= 21; ly++) draw.point(lx, ly, lz, PAL.throatPale);
      }
    }
  });

  // 7-8. SMALL ROUNDED WATERPROOF OTTER EARS (`ear_L`, `ear_R`)
  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    const x0 = s < 0 ? -11 : 4;
    const x1 = s < 0 ? -4 : 11;
    part(`ear_${tag}`, 'head', [s * 6.5, 28, 29], [x0, 26, 25], [x1, 34, 33], (draw) => {
      draw.sweep([
          { x: s * 6.2, y: 28.0, z: 29.0, rx: 2.2, ryTop: 2.2, ryBot: 2.2 },
          { x: s * 7.6, y: 29.6, z: 28.4, rx: 2.0, ryTop: 2.0, ryBot: 2.0 },
          { x: s * 8.2, y: 30.6, z: 28.0, rx: 1.4, ryTop: 1.4, ryBot: 1.4 },
        ], (x, y, z) => (z >= 29 && Math.abs(x) >= 6.5 ? PAL.earInner : PAL.furDark));
    });
  }

  // 9-11. THICK TAPERED 3-SEGMENT SWIMMING RUDDER TAIL (`tail_0` -> `tail_1` -> `tail_2`)
  part('tail_0', 'pelvis', [0, 15, -24], [-8, 6, -39], [8, 22, tail0Plug.to + 2], (draw) => {
    tail0Plug.draw(draw.loft, () => PAL.furDeep);
    draw.loft(TAIL_PROFILE, -37, -24, shadeOtterTail);
  });

  part('tail_1', 'tail_0', [0, 12, -37], [-6, 5, -52], [6, 18, tail1Plug.to + 2], (draw) => {
    // W16B anatomical detail: sleek hydro-dynamic rudder keel with silver-frost flank spots
    draw.sweep(
      [
        { x: 0, y: 12.2, z: -38.0, rx: 3.6, ryTop: 2.1, ryBot: 2.0 },
        { x: 0, y: 10.6, z: -44.5, rx: 4.1, ryTop: 1.9, ryBot: 1.8 },
        { x: 0, y: 9.2, z: -50.8, rx: 3.4, ryTop: 1.7, ryBot: 1.6 },
      ],
      (x, y, zz) => ((Math.abs(x) >= 2.6 && Math.abs(Math.round(zz)) % 4 === 0) ? 0xcfd9e2 : 0x5d4c3e),
    );
    tail1Plug.draw(draw.loft, () => PAL.furDeep);
    draw.loft(TAIL_PROFILE, -50, -37, shadeOtterTail);
  });

  part('tail_2', 'tail_1', [0, 9, -50], [-5, 3, -64], [5, 14, tail2Plug.to + 2], (draw) => {
    tail2Plug.draw(draw.loft, () => PAL.furDeep);
    draw.loft(TAIL_PROFILE, -62, -50, shadeOtterTail);
  });

  // 12-23. FOUR SHORT AGILE OTTER LIMBS WITH BROAD WEBBED PAWS FLUSH AT y = 0
  const legs = [
    ['FL', 'torso', -1, 10, 11],
    ['FR', 'torso', 1, 10, 11],
    ['BL', 'pelvis', -1, -14, -15],
    ['BR', 'pelvis', 1, -14, -15],
  ];

  for (const [idTag, parentBone, s, zHip, zFoot] of legs) {
    const xHip = s * 8;
    const xKnee = s * 10;
    const xFoot = s * 10;
    const xMin = Math.min(xHip, xFoot) - 5;
    const xMax = Math.max(xHip, xFoot) + 5;
    const zMin = Math.min(zHip, zFoot) - 5;
    const zMax = Math.max(zHip, zFoot) + 7;

    // Muscular short upper otter leg (y = 8..16)
    part(`leg_${idTag}_upper`, parentBone, [xHip, 14, zHip], [xMin, 6, zMin], [xMax, 18, zMax], (draw) => {
      draw.sweep([
          { x: xHip - s * 1, y: 15.0, z: zHip, rx: 3.2, ryTop: 3.2, ryBot: 3.2 },
          { x: xKnee, y: 10.5, z: zFoot, rx: 2.8, ryTop: 2.8, ryBot: 2.8 },
          { x: xKnee, y: 8.8, z: zFoot, rx: 2.6, ryTop: 2.6, ryBot: 2.6 },
        ], shadeOtterLeg);
    });

    // Lower otter forearm/shin descending to webbed wrist/ankle (y = 3..10)
    part(`leg_${idTag}_lower`, `leg_${idTag}_upper`, [xKnee, 9, zFoot], [xMin, 2, zMin], [xMax, 12, zMax], (draw) => {
      draw.sweep([
          { x: xKnee, y: 10.0, z: zFoot, rx: 2.5, ryTop: 2.5, ryBot: 2.5 },
          { x: xFoot, y: 6.5, z: zFoot, rx: 2.3, ryTop: 2.3, ryBot: 2.3 },
          { x: xFoot, y: 4.0, z: zFoot, rx: 2.2, ryTop: 2.2, ryBot: 2.2 },
        ], shadeOtterLeg);
    });

    // Broad webbed river-otter paw resting strictly flush at y = 0 (y = 0..5)
    part(`hoof_${idTag}`, `leg_${idTag}_lower`, [xFoot, 4, zFoot], [xMin, 0, zMin], [xMax, 6, zMax + 2], (draw) => {
      // Rounded paw heel & palm pad flush at y = 0
      for (let y = 0; y <= 4; y++) {
        const r = y <= 1 ? 2.6 : 2.1;
        for (let dx = -3; dx <= 3; dx++) {
          for (let dz = -3; dz <= 3; dz++) {
            if (dx * dx + dz * dz <= r * r) {
              draw.point(xFoot + dx, y, zFoot + dz, y === 0 ? PAL.pawPad : PAL.furDeep);
            }
          }
        }
      }
      // Webbed inter-digital membrane spanning the front of the paw at y = 0..1
      for (let dx = -3; dx <= 3; dx++) {
        for (let dz = 1; dz <= 4; dz++) {
          if (dx * dx * 0.7 + (dz - 1) * (dz - 1) <= 10.5) {
            draw.point(xFoot + dx, 0, zFoot + dz, PAL.webMembrane);
            if (dz <= 3) draw.point(xFoot + dx, 1, zFoot + dz, PAL.webMembrane);
          }
        }
      }
      // Four fanned webbed toes with small ivory claws touching y = 0
      const toeOffsets = [
        [-2.2, 3.2],
        [-0.8, 4.0],
        [0.8, 4.0],
        [2.2, 3.2],
      ];
      for (const [tdx, tdz] of toeOffsets) {
        draw.sweep([
            { x: xFoot + tdx * 0.4, y: 1.8, z: zFoot + tdz * 0.4, rx: 0.9, ryTop: 0.9, ryBot: 0.9 },
            { x: xFoot + tdx * 0.9, y: 0.8, z: zFoot + tdz * 0.9, rx: 0.8, ryTop: 0.8, ryBot: 0.8 },
          ], () => PAL.furDeep);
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
  const handle = buildOtterRig(ASSET_ID, ctx);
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

const OTTER_ARCHETYPE_INSTANCE = new NaturalFaunaSizeTierArchetypeBase({
  id: ASSET_ID,
  name: '银斑溪水獭',
  nameEn: 'Silverspot Brook Otter',
  sizeTier: 'small_companion',
  rigCategory: 'quadruped',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildOtterRig(ASSET_ID, {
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
  name: '银斑溪水獭',
  nameEn: 'Silverspot Brook Otter',
  lore: '栖息于清冽溪涧的稀有异色伴侣水獭，深褐防水亮毛上点缀银白水斑，浅银灰喉胸配圆润短耳与灵敏胡须，身后拖曳厚实锥形三节长舵尾，四只宽大蹼掌在激流与鹅卵石滩间行动自如。',
  category: 'fauna',
  subCategory: 'rare_brook_companion',
  domain: 'pets',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  worldSize: Object.freeze({ w: 0.32, h: 0.36, d: 1.2 }),
  tags: Object.freeze(['pet', 'companion', 'rare_morph', 'brook_otter', 'amphibious']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 124,
    maxPrimitives: 160,
    sharedMaterialKeys: Object.freeze(['fur', 'skin_living', 'plaster', 'fabric', 'stone', 'eye_cornea', 'eyelid_skin']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'small_companion',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'silverspot_brook_otter',
  }),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionProfile,
  availableActions,
  motionFit,
  polymorphicInstance: OTTER_ARCHETYPE_INSTANCE,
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


function _i6w14RgbProps(col) {
  const c = (col >>> 0) & 0xffffff;
  const r = (c >> 16) & 255;
  const g = (c >> 8) & 255;
  const b = c & 255;
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const mx = Math.max(r, g, b);
  const mn = Math.min(r, g, b);
  const sat = mx > 0 ? (mx - mn) / mx : 0;
  return { r, g, b, lum, sat };
}

function _i6w14WrapRigMaterials(rigObj, primaryMat, classify) {
  if (!rigObj || typeof rigObj.bone !== 'function') return;
  const origBone = rigObj.bone.bind(rigObj);
  rigObj.bone = (name, parent, origin, dims, anchor, sculpt) => {
    if (typeof sculpt !== 'function') {
      return origBone(name, parent, origin, dims, anchor, sculpt);
    }
    return origBone(name, parent, origin, dims, anchor, (g, ...rest) => {
      if (g && Array.isArray(g.materialKeys)) {
        g.materialKeys = [primaryMat];
        g._matIndexByKey = new Map([[primaryMat, 1]]);
      }
      sculpt(g, ...rest);
      if (!g || !g.cells || typeof g._resolveMatId !== 'function') return;
      const bn = String(name || '');
      const cells = g.cells;
      const sx = g.dimX ?? g.sx ?? 1;
      const sy = g.dimY ?? g.sy ?? 1;
      const sz = g.dimZ ?? g.sz ?? 1;
      const strideY = g._strideY ?? (sx * sz);
      for (let i = 0; i < cells.length; i++) {
        const cell = cells[i];
        if (!cell) continue;
        const matId = cell >>> 24;
        if (matId !== 1) continue; // Strictly preserve eye_cornea, eyelid_skin, emissive_rune, and explicit slots >= 2
        const col = cell & 0xffffff;
        const p = _i6w14RgbProps(col);
        const y = Math.floor(i / strideY);
        const rem = i - y * strideY;
        const z = Math.floor(rem / sx);
        const x = rem - z * sx;
        const nextMat = classify(bn, p, x, y, z, sx, sy, sz);
        if (nextMat && nextMat !== primaryMat) {
          const id = g._resolveMatId(nextMat);
          cells[i] = ((id & 0xff) << 24) | col;
        }
      }
    });
  };
}
