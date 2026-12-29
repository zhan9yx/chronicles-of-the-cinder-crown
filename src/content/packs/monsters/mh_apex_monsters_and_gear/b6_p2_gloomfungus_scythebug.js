/**
 * @file src/content/packs/monsters/mh_apex_monsters_and_gear/b6_p2_gloomfungus_scythebug.js
 * S5 Phase 2 (Wave P2F43 / Seat neon02) standalone V3.2 apex subterranean insect module:
 * `c7_apex_gloomfungus_scythebug` (pack_c7_mh_apex_monsters_and_gear).
 *
 * Gloomfungus Giant Scythebug (A-tier apex symbiotic fungal mantis-beetle) V3.2 sculpt:
 * - Armored obsidian-violet chitin thorax (`pelvis`, `torso`) and 2-segment beetle-mantis
 *   abdomen (`abdomen_0`, `abdomen_1`) with glowing ghost-green spore seams and towering
 *   symbiotic dark-purple / phosphorescent-green bioluminescent mushroom caps across the back.
 * - Triangular insect head (`head`) with bulging luminous lime compound eyes, twin swept
 *   antennae, and serrated arthropod mandibles (`jaw`) sculpted via `OralSculpt` (`oral: mouth.meta`).
 * - Pair of massive raised raptorial scythe forelimbs (`arm_{L,R}_upper`, `claw_{L,R}`)
 *   armed with curved razor-edged jade-green serrated chitin blades.
 * - Six segmented insect walking legs (4 primary `motionFit` support legs `FL/FR/BL/BR` +
 *   2 mid-thoracic walking legs `ML/MR`), all tarsal tips grounded flush at `y = 0`.
 * - Calibrated `JointConstraints`, `motionFit` (`preset: 'heavy'`), dual LOD (`LOD0` / `LOD1`),
 *   and full arthropod slashing/prowl combat action support.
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
import { IsekaiMonsterEcologyArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "arachnid_insect",
  archetype: "arachnid_multileg",
  intelligenceTier: "Instinct",
  dignityTier: "WildPredator",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#3b322e",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.55,
      eyeGlowHex: "#ffbe44",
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
        -0.21,
        0,
        0.09
      ],
      "max": [
        -0.09,
        0.12,
        0.21
      ]
    },
    "center": [
      -0.15,
      0.06,
      0.15
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.03,
    "pupilShape": "Compound",
    "irisHex": "#7aff47",
    "eyelidHex": "#2d3338",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#7aff47",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.12,
        0,
        0.09
      ],
      "max": [
        0.24,
        0.12,
        0.21
      ]
    },
    "center": [
      0.18,
      0.06,
      0.15
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.03,
    "pupilShape": "Compound",
    "irisHex": "#7aff47",
    "eyelidHex": "#2d3338",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#7aff47",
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


export const ITEM_ID = 'c7_apex_gloomfungus_scythebug';
export const PACK_ID = 'pack_c7_mh_apex_monsters_and_gear';
export const VOXEL_SIZE_M = 0.030;

export const availableActions = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'backstep',
  'roar',
  'attack',
  'special',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_charge',
  'attack_pounce',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Compound',
  nocturnalDilate: false,
  nightGlow: 0.64,
  moodTint: Object.freeze([0.48, 1.0, 0.28]),
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.21, 0, 0.09], max: [-0.09, 0.12, 0.21] }, center: [-0.15, 0.06, 0.15], facing: [-1, 0, 0], voxelSize: 0.03, pupilShape: 'Compound', irisHex: '#7aff47', eyelidHex: '#2d3338', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.12, 0, 0.09], max: [0.24, 0.12, 0.21] }, center: [0.18, 0.06, 0.15], facing: [1, 0, 0], voxelSize: 0.03, pupilShape: 'Compound', irisHex: '#7aff47', eyelidHex: '#2d3338', nocturnal: true },
]);

export const INTELLIGENCE_TIER = 'Instinct';
export const ATTACK_STYLE = 'spider_fang_stab';
export const EMERGENT_ACTIONS = Object.freeze(['doze', 'sleep', 'flee_panic']);

export const motionProfile = Object.freeze({
  archetype: 'crustacean_arachnid',
  idle: 'forage',
  strideHz: 1.72,
  tailLag: 0.62,
  sway: 0.11,
  lateral: 0.032,
  counter: 0.08,
  crestLag: 0.42,
  breathHz: 0.50,
  breath: 0.010,
  curiosity: 0.22,
  jawOpen: 0.62,
  windup: 0.34,
  strike: 0.14,
  recovery: 0.40,
  anatomicalPreset: 'heavy',
  bendSign: 1,
  eyeProfile: EYE_PROFILE,
  intelligenceTier: INTELLIGENCE_TIER,
  attackStyle: ATTACK_STYLE,
  emergentActions: EMERGENT_ACTIONS,
  availableActions,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Insect tarsal claws: ankle pivots at y = 4 voxels, tarsal tips strictly flush at y = 0.
export const motionFit = Object.freeze({
  version: 1,
  preset: 'arachnid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_L1_upper', 'leg_L1_lower', 'paw_L1']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_R1_upper', 'leg_R1_lower', 'paw_R1']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_L3_upper', 'leg_L3_lower', 'paw_L3']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_R3_upper', 'leg_R3_lower', 'paw_R3']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const SCYTHEBUG_JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', false, { rx: [-0.14, 0.16], ry: [-0.20, 0.20], rz: [-0.12, 0.12], bend: 0.22 }),
  torso: jointLimits('torso', false, { rx: [-0.22, 0.24], ry: [-0.28, 0.28], rz: [-0.14, 0.14], bend: 0.30 }),
  abdomen_0: jointLimits('abdomen_0', false, { rx: [-0.18, 0.20], ry: [-0.24, 0.24], rz: [-0.14, 0.14], bend: 0.26 }),
  abdomen_1: jointLimits('abdomen_1', false, { rx: [-0.22, 0.24], ry: [-0.30, 0.30], rz: [-0.16, 0.16], bend: 0.32 }),
  head: jointLimits('head', false, { rx: [-0.36, 0.36], ry: [-0.56, 0.56], rz: [-0.28, 0.28], bend: 0.58 }),
  jaw: jointLimits('jaw', false, { rx: [-0.04, 0.66], ry: [-0.04, 0.04], rz: [-0.04, 0.04], bend: 0.66 }),
  arm_L_upper: jointLimits('arm_L_upper', false, { rx: [-0.72, 0.72], ry: [-0.55, 0.55], rz: [-0.45, 0.45], bend: 0.74 }),
  claw_L: jointLimits('claw_L', false, { rx: [-0.85, 0.65], ry: [-0.35, 0.35], rz: [-0.35, 0.35], bend: 0.85 }),
  arm_R_upper: jointLimits('arm_R_upper', false, { rx: [-0.72, 0.72], ry: [-0.55, 0.55], rz: [-0.45, 0.45], bend: 0.74 }),
  claw_R: jointLimits('claw_R', false, { rx: [-0.85, 0.65], ry: [-0.35, 0.35], rz: [-0.35, 0.35], bend: 0.85 }),
  leg_L1_upper: jointLimits('leg_L1_upper', false, { rx: [-0.58, 0.58], ry: [-0.32, 0.32], rz: [-0.34, 0.34], bend: 0.60 }),
  leg_L1_lower: jointLimits('leg_L1_lower', false, { rx: [0, 0.66], ry: [-0.16, 0.16], rz: [-0.16, 0.16], bend: 0.66 }),
  paw_L1: jointLimits('paw_L1', false, { rx: [-0.34, 0.40], ry: [-0.18, 0.18], rz: [-0.18, 0.18], bend: 0.40 }),
  leg_R1_upper: jointLimits('leg_R1_upper', false, { rx: [-0.58, 0.58], ry: [-0.32, 0.32], rz: [-0.34, 0.34], bend: 0.60 }),
  leg_R1_lower: jointLimits('leg_R1_lower', false, { rx: [0, 0.66], ry: [-0.16, 0.16], rz: [-0.16, 0.16], bend: 0.66 }),
  paw_R1: jointLimits('paw_R1', false, { rx: [-0.34, 0.40], ry: [-0.18, 0.18], rz: [-0.18, 0.18], bend: 0.40 }),
  leg_L3_upper: jointLimits('leg_L3_upper', false, { rx: [-0.58, 0.58], ry: [-0.32, 0.32], rz: [-0.34, 0.34], bend: 0.60 }),
  leg_L3_lower: jointLimits('leg_L3_lower', false, { rx: [0, 0.66], ry: [-0.16, 0.16], rz: [-0.16, 0.16], bend: 0.66 }),
  paw_L3: jointLimits('paw_L3', false, { rx: [-0.34, 0.40], ry: [-0.18, 0.18], rz: [-0.18, 0.18], bend: 0.40 }),
  leg_R3_upper: jointLimits('leg_R3_upper', false, { rx: [-0.58, 0.58], ry: [-0.32, 0.32], rz: [-0.34, 0.34], bend: 0.60 }),
  leg_R3_lower: jointLimits('leg_R3_lower', false, { rx: [0, 0.66], ry: [-0.16, 0.16], rz: [-0.16, 0.16], bend: 0.66 }),
  paw_R3: jointLimits('paw_R3', false, { rx: [-0.34, 0.40], ry: [-0.18, 0.18], rz: [-0.18, 0.18], bend: 0.40 }),
  leg_L2_upper: jointLimits('leg_L2_upper', false, { rx: [-0.40, 0.40], ry: [-0.28, 0.28], rz: [-0.28, 0.28], bend: 0.42 }),
  leg_R2_upper: jointLimits('leg_R2_upper', false, { rx: [-0.40, 0.40], ry: [-0.28, 0.28], rz: [-0.28, 0.28], bend: 0.42 }),
});

const PAL = Object.freeze({
  chitinDark: 0x1b1526,
  chitinViolet: 0x322547,
  chitinRidge: 0x4c3a69,
  underbellyPlum: 0x291e38,
  fungusCapDark: 0x4d206e,
  fungusCapMid: 0x7a34ab,
  fungusGreenGlow: 0x4de68a,
  fungusCoreBright: 0xa6ffbe,
  fungusStem: 0xc4b8d6,
  scytheEdge: 0x8cf2b8,
  scytheSpine: 0x2d4d42,
  eyeLime: 0x7aff47,
  mandibleIvory: 0xd9d4c5,
  gumPurple: 0x592954,
  palateDark: 0x3b1838,
  tongueSpore: 0x5ce096,
});

function scaleHash(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Fungal mantis-beetle body profile:
// segmented abdomen (-38..-8) -> armored metathorax (-8..6) -> elevated fungal prothorax (6..20) -> triangular insect head (+20..30).
const bugProfile = axialProfile([
  [-40, 12.6, 2.2, 2.0],
  [-30, 15.2, 7.6, 5.8],
  [-18, 16.4, 9.6, 7.2],
  [-8, 15.6, 7.4, 5.8],
  [2, 16.6, 8.8, 6.8],
  [12, 19.6, 8.4, 7.0],
  [19, 22.8, 6.2, 5.6],
  [24, 24.4, 5.6, 4.8],
  [28, 23.6, 4.0, 3.6],
  [31, 22.6, 2.2, 2.2],
]);

function shadeChitin(x, y, z, ny = 0) {
  const n = scaleHash(x + 11, y + 23, z + 37);
  // Segmented ventral sternites
  if (ny < -0.40) {
    return ((z + 60) % 4 === 0) ? PAL.chitinDark : PAL.underbellyPlum;
  }
  // Phosphorescent ghost-green inter-segmental spore seams on abdomen & thorax
  const segBand = (((z + 60) % 6) + 6) % 6;
  if (segBand === 0 && ny > 0.0) {
    return n > 0.55 ? PAL.fungusCoreBright : PAL.fungusGreenGlow;
  }
  if (segBand === 1 && ny > 0.25) return PAL.chitinRidge;
  if (n > 0.78) return PAL.chitinRidge;
  return n > 0.36 ? PAL.chitinViolet : PAL.chitinDark;
}

function fillEllipsoid(draw, cx, cy, cz, rx, ry, rz, colorFn) {
  const x0 = Math.floor(cx - rx);
  const x1 = Math.ceil(cx + rx);
  const y0 = Math.floor(cy - ry);
  const y1 = Math.ceil(cy + ry);
  const z0 = Math.floor(cz - rz);
  const z1 = Math.ceil(cz + rz);
  for (let x = x0; x <= x1; x++) {
    const dx = (x - cx) / rx;
    for (let y = y0; y <= y1; y++) {
      const dy = (y - cy) / ry;
      for (let z = z0; z <= z1; z++) {
        const dz = (z - cz) / rz;
        if (dx * dx + dy * dy + dz * dz <= 1.0) {
          const col = typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn;
          draw.point(x, y, z, col);
        }
      }
    }
  }
}

function drawGloomMushroomCap(draw, bx, by, bz, stemH, capR, leanX, leanZ) {
  const topX = bx + leanX;
  const topY = by + stemH;
  const topZ = bz + leanZ;
  // Pale fibrous fungal stalk
  draw.rod(
    [
      [bx, by - 1, bz, Math.max(1.1, capR * 0.26)],
      [topX, topY, topZ, Math.max(0.9, capR * 0.22)],
    ],
    PAL.fungusStem,
  );
  // Broad bioluminescent umbrella mushroom cap (purple dome + glowing ghost-green gills & spots)
  const rInt = Math.ceil(capR);
  const capH = Math.max(2, Math.round(capR * 0.52));
  for (let dx = -rInt; dx <= rInt; dx++) {
    for (let dz = -rInt; dz <= rInt; dz++) {
      const rNorm = Math.hypot(dx, dz) / capR;
      if (rNorm > 1.0) continue;
      const domeY = Math.round(topY + (1.0 - rNorm * rNorm) * capH);
      const x = Math.round(topX + dx);
      const z = Math.round(topZ + dz);
      // Glowing ghost-green spore gills underneath cap
      draw.point(x, Math.round(topY), z, rNorm > 0.72 ? PAL.fungusCoreBright : PAL.fungusGreenGlow);
      // Dark-purple dome top with glowing mint-green bioluminescent spots
      const isSpot = ((Math.abs(x * 3 + z * 5) % 9) === 0) && rNorm < 0.88;
      for (let y = Math.round(topY) + 1; y <= domeY; y++) {
        const isTop = y === domeY;
        const col = isTop
          ? (isSpot ? PAL.fungusCoreBright : (rNorm > 0.7 ? PAL.fungusCapMid : PAL.fungusCapDark))
          : PAL.fungusCapDark;
        draw.point(x, y, z, col);
      }
    }
  }
}

function sculptInsectTarsus(draw, ax, az) {
  // Pointed armored insect tarsus claw flush at y = 0
  draw.rod(
    [
      [ax, 4.0, az, 1.5],
      [ax, 1.6, az + 1.0, 1.2],
      [ax, 0.2, az + 2.4, 0.85],
    ],
    (x, y, z) => (y <= 1 ? PAL.chitinDark : PAL.chitinViolet),
  );
  draw.point(ax, 0, az + 2, PAL.scytheEdge);
  draw.point(ax - 1, 0, az + 1, PAL.chitinDark);
  draw.point(ax + 1, 0, az + 1, PAL.chitinDark);
}

function _w8aOrig_buildVisual(ctx = {}) {
  const hinge = [0, 23.0, 25];
  const mouth = oralSculpt(bugProfile, {
    hinge,
    lip: (z) => 23.2 - Math.max(0, z - 25) * 0.10,
    tip: 31,
    baleen: false,
    skin: shadeChitin,
    gum: PAL.gumPurple,
    palate: PAL.palateDark,
    tongue: PAL.tongueSpore,
  });

  // Seamless socket plugs across insect thorax, abdomen, and head
  const plugTorso = loftSocketPlug(bugProfile, 6, -1, 0.34, 3);
  const plugHead = loftSocketPlug(bugProfile, 21, -1, 0.36, 3);
  const plugAbd0 = loftSocketPlug(bugProfile, -8, 1, 0.36, 3);
  const plugAbd1 = loftSocketPlug(bugProfile, -24, 1, 0.38, 3);

  const model = rig(ITEM_ID, VOXEL_SIZE_M, 'arachnid', ctx, {
    oral: { ...mouth.meta, back: 26, tip: 31 },
    limits: SCYTHEBUG_JOINT_LIMITS,
    motionProfile,
    motionFit,
    availableActions,
    lodStep: 2,
  });


  // I6-W12-R1: Explicit palette-LUT + anatomy PBR bone wrapper (preserves eye_cornea & eyelid_skin)
  const _w12OrigBone = model.bone;
  const _w12EnsureMat = (g, key) => {
    if (!g._matIndexByKey) g._matIndexByKey = new Map();
    let idx = g._matIndexByKey.get(key);
    if (!idx) {
      g.materialKeys.push(key);
      idx = g.materialKeys.length;
      g._matIndexByKey.set(key, idx);
    }
    return idx;
  };
  const _w12PalLut = [[0x4d206e, 'foliage'], [0x7a34ab, 'foliage'], [0xc4b8d6, 'foliage'], [0x4de68a, 'emissive_rune'], [0xa6ffbe, 'emissive_rune'], [0x8cf2b8, 'emissive_rune'], [0xd9d4c5, 'plaster'], [0x592954, 'skin_living'], [0x3b1838, 'skin_living'], [0x5ce096, 'skin_living'], [0x1b1526, 'scale'], [0x322547, 'scale'], [0x4c3a69, 'scale'], [0x291e38, 'scale'], [0x2d4d42, 'scale']];
  const _w12NearestPal = (r, g, b, fallback) => {
    let bestD = 1e9, bestK = fallback;
    for (let j = 0; j < _w12PalLut.length; j++) {
      const p = _w12PalLut[j];
      const hx = p[0];
      const dr = r - ((hx >>> 16) & 255);
      const dg = g - ((hx >>> 8) & 255);
      const db = b - (hx & 255);
      const d = dr * dr + dg * dg + db * db;
      if (d < bestD) { bestD = d; bestK = p[1]; }
    }
    return bestK;
  };
  model.bone = (name, parent, origin, dims, anchor, sculptFn) => {
    if (!sculptFn) return _w12OrigBone(name, parent, origin, dims, anchor, sculptFn);
    const bn = String(name || '');
    const primaryMat = ((n) => 'scale')(bn);
    return _w12OrigBone(name, parent, origin, dims, anchor, (g, ...rest) => {
      g.materialKeys = [primaryMat];
      g._matIndexByKey = new Map([[primaryMat, 1]]);
      sculptFn(g, ...rest);
      const cells = g.cells;
      if (!cells) return;
      for (let i = 0; i < cells.length; i++) {
        const val = cells[i];
        if (!val) continue;
        const slot = val >>> 24;
        const curKey = slot > 0 ? g.materialKeys[slot - 1] : undefined;
        if (curKey === 'eye_cornea' || curKey === 'eyelid_skin') continue;
        const rgb = val & 0xFFFFFF;
        const r = (rgb >>> 16) & 255;
        const gr = (rgb >>> 8) & 255;
        const b = rgb & 255;
        let nextKey = _w12NearestPal(r, gr, b, primaryMat);
        if (nextKey === 'skin_living' && !/head|jaw/.test(bn)) nextKey = 'scale';
        if (nextKey === 'plaster' && !/head|jaw/.test(bn)) nextKey = 'scale';
        if (nextKey && nextKey !== curKey) {
          cells[i] = ((_w12EnsureMat(g, nextKey) << 24) | rgb) >>> 0;
        }
      }
    });
  };

  const part = sculptor(model);

  // 1. PELVIS (central armored metathorax with flanking glowing shelf mushrooms, z = -8..6)
  part('pelvis', 'root', [0, 16, -1], [-14, 9, -11], [14, 32, 9], (draw) => {
    draw.loft(bugProfile, -8, 6, shadeChitin);
    for (const s of [-1, 1]) {
      drawGloomMushroomCap(draw, s * 6.4, 21.6, 0.0, 4.4, 4.8, s * 2.2, -1.0);
    }
  });

  // 2. TORSO (elevated pronotum shield crowned with towering gloom-mushroom cap, z = 6..21)
  part('torso', 'pelvis', [0, 17, 6], [-14, 11, 2], [14, 42, 24], (draw) => {
    plugTorso.draw(draw.loft, PAL.chitinDark);
    draw.loft(bugProfile, 6, 21, shadeChitin);
    // Towering primary symbiotic gloom-fungus umbrella cap crowning the thorax
    drawGloomMushroomCap(draw, 0, 26.2, 12.0, 6.8, 7.6, 0.0, -2.0);
    for (const s of [-1, 1]) {
      drawGloomMushroomCap(draw, s * 6.0, 25.0, 15.0, 4.2, 4.4, s * 2.0, 0.8);
    }
  });

  // 3. ABDOMEN_0 (broad segmented fungal-beetle abdomen base, z = -24..-8)
  part('abdomen_0', 'pelvis', [0, 16, -8], [-14, 8, -27], [14, 34, -4], (draw) => {
    plugAbd0.draw(draw.loft, PAL.chitinDark);
    draw.loft(bugProfile, -24, -8, shadeChitin);
    drawGloomMushroomCap(draw, 0, 23.4, -17.0, 5.2, 6.2, 0.0, -2.0);
  });

  // 4. ABDOMEN_1 (tapering rear abdomen & forked spiny cerci tail tip, z = -40..-24)
  part('abdomen_1', 'abdomen_0', [0, 15, -24], [-10, 8, -44], [10, 26, -20], (draw) => {
    plugAbd1.draw(draw.loft, PAL.chitinDark);
    draw.loft(bugProfile, -40, -24, shadeChitin);
    // Forked chitin cerci & glowing spore vents at tail tip
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 2.2, 12.8, -38.5, 1.1],
          [s * 4.4, 14.2, -42.6, 0.7],
        ],
        (x, y, z) => (z < -41 ? PAL.fungusGreenGlow : PAL.chitinDark),
      );
    }
  });


function sculptBoneWithMat(rigHandle, name, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  rigHandle.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const resolveMat = (matOrOpts, fallback = 'scale') => {
      if (typeof matOrOpts === 'string') return matOrOpts;
      if (typeof matOrOpts === 'number' && matOrOpts !== 1) return matOrOpts;
      if (matOrOpts && typeof matOrOpts === 'object') {
        const inner = matOrOpts.material ?? matOrOpts.mat;
        if (typeof inner === 'string') return inner;
        if (typeof inner === 'number' && inner !== 1) return inner;
      }
      return fallback;
    };
    const clear = (x, y, z) => {
      if (typeof g.clear === 'function') g.clear(x - a, y - b, z - c);
      else g.set(x - a, y - b, z - c, 0);
    };
    const point = (x, y, z, color, mat = 'scale') => {
      if (color != null) g.set(x - a, y - b, z - c, color, resolveMat(mat, 'scale'));
    };
    const rod = (nodes, color, mat = 'scale') => {
      g.sculptTaperedSpine(
        nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
        { color, material: resolveMat(mat, 'scale'), stepsPerSeg: 44 },
      );
    };
    const loft = (profile, from, to, colorFn, matOrOpts = 'scale') => {
      const mat = resolveMat(matOrOpts, 'scale');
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
            const res = typeof colorFn === 'function' ? colorFn(x, y, z, dy / Math.max(0.5, ry), dx / Math.max(0.5, rx), 1 - d) : colorFn;
            if (res == null) continue;
            if (Array.isArray(res)) g.set(x - a, y - b, z - c, res[0], resolveMat(res[1], mat));
            else g.set(x - a, y - b, z - c, res, mat);
          }
        }
      }
    };
    draw({ point, rod, loft, clear });
  });
}

  // 5. HEAD (triangular mantis-beetle head, Option B glowing lime compound eyes, swept antennae, upper mandibles)
  sculptBoneWithMat(model, 'head', 'torso', [0, 24, 21], [-12, 18, 12], [12, 36, 36], (draw) => {
    plugHead.draw(draw.loft, PAL.chitinDark);
    draw.loft(bugProfile, 21, 31, (x, y, z, v, u, depth) => {
      const col = mouth.upper(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.throat || col === mouth.meta.palate || col === mouth.meta.gum) {
        return shadeChitin(x, y, z, v, u, depth);
      }
      return col;
    });
    mouth.dentition(draw, true);

    for (const s of [-1, 1]) {
      // Option B phosphorescent lime-green compound eyes (eye_cornea) + chitin orbital rim (eyelid_skin)
      const eyeDraw = {
        point: (x, y, z, col) => {
          if (Math.abs(x) <= 5) draw.point(x, y, z, col, 'eye_cornea');
        },
      };
      fillEllipsoid(eyeDraw, s * 4.6, 25.4, 25.6, 1.5, 2.2, 2.2, (x, y, z) =>
        (x + y + z) % 3 === 0 ? PAL.fungusCoreBright : PAL.eyeLime,
      );
      for (let dz = 24; dz <= 27; dz++) {
        for (const dx of [4, 5, 6]) {
          draw.point(s * dx, 28, dz, PAL.chitinDark, 'eyelid_skin');
          draw.point(s * dx, 29, dz, PAL.chitinRidge, 'eyelid_skin');
        }
      }
      // Long swept-back segmented sensory antennae
      draw.rod(
        [
          [s * 2.4, 28.0, 26.8, 0.85],
          [s * 6.2, 32.2, 23.0, 0.72],
          [s * 9.8, 34.4, 15.0, 0.55],
        ],
        (x, y, z) => (z < 19 ? PAL.fungusGreenGlow : PAL.chitinRidge),
      );
      // Curved serrated arthropod upper pincer mandibles
      draw.rod(
        [
          [s * 3.2, 22.8, 29.6, 1.0],
          [s * 3.6, 21.8, 33.4, 0.85],
          [s * 1.4, 21.4, 34.8, 0.65],
        ],
        PAL.mandibleIvory,
      );
    }
    // Interior-only sealed throat bulkhead at z = 25 wrapped in dark chitin
    for (let x = -2; x <= 2; x++) {
      for (let y = 21; y <= 25; y++) draw.point(x, y, 25, mouth.meta.throat);
      draw.point(x, 20, 25, PAL.chitinDark);
    }
    for (let y = 21; y <= 25; y++) {
      for (const sx of [-3, 3]) draw.point(sx, y, 25, PAL.chitinDark);
    }
    // Interior-only vaulted buccal palate at z = 28 strictly at x = 0 beneath dorsal chitin
    for (let x = -2; x <= 2; x++) {
      const ax = Math.abs(x);
      const roofY = ax <= 1 ? 25 : 23;
      for (let y = 18; y < roofY; y++) draw.clear(x, y, 28);
      if (ax === 0) {
        draw.point(0, roofY, 28, PAL.palateDark);
        draw.point(0, roofY + 1, 28, PAL.chitinDark);
      } else {
        for (let y = roofY; y <= 25; y++) draw.point(x, y, 28, PAL.chitinDark);
      }
    }
    draw.point(0, 25, 29, PAL.chitinDark);
    for (let z = 28; z <= 31; z++) draw.clear(0, 23, z);
  });

  // 6. JAW (lower arthropod labium & secondary serrated palps)
  part('jaw', 'head', hinge, [-6, 18, 25], [6, 24, 34], (draw) => {
    const troughAt = (x) => (Math.abs(x) <= 1 ? 20 : 22);
    const safePt = (x, y, z, col) => {
      if (z === 28 && Math.abs(x) <= 2 && y > troughAt(x)) return;
      draw.point(x, y, z, col);
    };
    for (let z = 25; z <= 27; z++) {
      for (let x = -1; x <= 1; x++) {
        for (let y = 22; y <= 24; y++) draw.point(x, y, z, PAL.chitinDark);
      }
    }
    draw.loft(bugProfile, 25, 31, (x, y, z, v, u, depth) => {
      if (z === 28 && Math.abs(x) <= 2 && y > troughAt(x)) return null;
      const col = mouth.lower(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.tongue || col === mouth.meta.gum || col === mouth.meta.throat) {
        return shadeChitin(x, y, z, v, u, depth);
      }
      return col;
    });
    mouth.dentition({ ...draw, point: safePt }, false);
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 2.2, 20.0, 29.0, 0.8],
          [s * 1.4, 20.0, 32.8, 0.6],
        ],
        PAL.mandibleIvory,
      );
    }
    for (let x = -2; x <= 2; x++) {
      const ax = Math.abs(x);
      draw.point(x, 18, 28, PAL.chitinDark);
      draw.point(x, 19, 28, PAL.chitinDark);
      if (ax === 0) {
        draw.point(0, 20, 28, PAL.tongueSpore);
      } else {
        for (let y = 20; y <= troughAt(x); y++) draw.point(x, y, 28, PAL.chitinDark);
      }
    }
    draw.point(0, 20, 29, PAL.chitinDark);
  });

  // 7-10. GIANT RAISED RAPTORIAL SCYTHE FORELIMBS (`arm_{L,R}_upper`, `claw_{L,R}`)
  for (const [sideTag, s] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const shX = s * 8;
    const elX = s * 15;
    const minX = Math.min(shX, elX) - 6;
    const maxX = Math.max(shX, elX) + 6;

    part(`arm_${sideTag}_upper`, 'torso', [shX, 20, 17], [minX, 16, 14], [maxX, 34, 34], (draw) => {
      // Heavy armored raptorial mantis femur lifting upward & forward
      draw.rod(
        [
          [shX, 20.0, 17.0, 2.8],
          [s * 12.2, 24.4, 23.6, 2.5],
          [elX, 28.0, 29.5, 2.2],
        ],
        shadeChitin,
      );
      // Spiny chitin guard teeth along raptorial femur
      draw.point(elX, 30, 28, PAL.fungusGreenGlow);
    });

    part(`claw_${sideTag}`, `arm_${sideTag}_upper`, [elX, 28, 30], [elX - 6, 8, 25], [elX + 6, 32, 48], (draw) => {
      // HUGE CURVED SERRATED JADE-EDGED SCYTHE BLADE sweeping forward & downward
      draw.rod(
        [
          [elX, 28.0, 30.0, 2.0],
          [elX + s * 1.6, 26.8, 37.5, 1.8],
          [elX + s * 2.2, 21.5, 43.6, 1.5],
          [elX + s * 1.2, 13.5, 45.2, 1.0],
          [elX, 10.2, 42.4, 0.65],
        ],
        (x, y, z) => (z > 41 || y < 17 ? PAL.scytheEdge : PAL.scytheSpine),
      );
      // Inner serrated jade-green razor edge & teeth along the scythe curve
      for (const [by, bz] of [
        [24.5, 36.0],
        [21.0, 40.5],
        [17.5, 42.6],
        [14.0, 43.2],
      ]) {
        draw.point(Math.round(elX + s * 1.0), Math.round(by), Math.round(bz), PAL.scytheEdge);
        draw.point(Math.round(elX + s * 1.0), Math.round(by - 1), Math.round(bz - 1), PAL.fungusCoreBright);
      }
    });
  }

  // 11-16. FRONT ARTHROPOD WALKING LEGS (`L1` / `R1`)
  for (const [tag, s] of [
    ['L1', -1],
    ['R1', 1],
  ]) {
    const hx = s * 8;
    const kx = s * 17;
    const ax = s * 20;
    const minX = Math.min(hx, ax) - 4;
    const maxX = Math.max(hx, ax) + 4;

    part(`leg_${tag}_upper`, 'torso', [hx, 16, 10], [minX, 11, 5], [maxX, 23, 18], (draw) => {
      draw.rod(
        [
          [hx, 16.0, 10.0, 2.4],
          [s * 13.0, 19.2, 12.6, 2.0],
          [kx, 16.0, 14.8, 1.8],
        ],
        shadeChitin,
      );
    });

    part(`leg_${tag}_lower`, `leg_${tag}_upper`, [kx, 16, 15], [minX, 3, 11], [maxX, 18, 20], (draw) => {
      draw.rod(
        [
          [kx, 16.0, 14.8, 1.8],
          [ax, 4.0, 16.4, 1.5],
        ],
        shadeChitin,
      );
      draw.point(kx + s * 1, 12, 15, PAL.fungusGreenGlow);
    });

    part(`paw_${tag}`, `leg_${tag}_lower`, [ax, 4, 16], [ax - 3, 0, 13], [ax + 3, 5, 20], (draw) => {
      sculptInsectTarsus(draw, ax, 16);
    });
  }

  // 17-22. REAR ARTHROPOD WALKING LEGS (`L3` / `R3`)
  for (const [tag, s] of [
    ['L3', -1],
    ['R3', 1],
  ]) {
    const hx = s * 8;
    const kx = s * 18;
    const ax = s * 21;
    const minX = Math.min(hx, ax) - 4;
    const maxX = Math.max(hx, ax) + 4;

    part(`leg_${tag}_upper`, 'pelvis', [hx, 15, -10], [minX, 10, -22], [maxX, 23, -6], (draw) => {
      draw.rod(
        [
          [hx, 15.0, -10.0, 2.6],
          [s * 13.6, 19.0, -14.2, 2.1],
          [kx, 16.0, -17.4, 1.8],
        ],
        shadeChitin,
      );
    });

    part(`leg_${tag}_lower`, `leg_${tag}_upper`, [kx, 16, -17], [minX, 3, -24], [maxX, 18, -14], (draw) => {
      draw.rod(
        [
          [kx, 16.0, -17.4, 1.8],
          [ax, 4.0, -20.0, 1.5],
        ],
        shadeChitin,
      );
      draw.point(kx + s * 1, 12, -18, PAL.fungusGreenGlow);
    });

    part(`paw_${tag}`, `leg_${tag}_lower`, [ax, 4, -20], [ax - 3, 0, -23], [ax + 3, 5, -16], (draw) => {
      sculptInsectTarsus(draw, ax, -20);
    });
  }

  // 23-24. MID-THORACIC ARTHROPOD WALKING LEGS (`leg_L2_upper`, `leg_R2_upper`) completing the 6-legged stance flush at y = 0
  for (const [sideTag, s] of [
    ['L2', -1],
    ['R2', 1],
  ]) {
    const hx = s * 8;
    const kx = s * 19;
    const ax = s * 22;
    const minX = Math.min(hx, ax) - 4;
    const maxX = Math.max(hx, ax) + 4;

    part(`leg_${sideTag}_upper`, 'pelvis', [hx, 15, -1], [minX, 0, -6], [maxX, 22, 5], (draw) => {
      draw.rod(
        [
          [hx, 15.4, -1.0, 2.2],
          [s * 14.0, 18.8, -1.5, 1.9],
          [kx, 14.5, -2.0, 1.6],
          [ax, 2.0, -2.0, 1.3],
          [ax, 0.2, -1.0, 0.85],
        ],
        shadeChitin,
      );
      draw.point(ax, 0, -1, PAL.scytheEdge);
    });
  }

  const handle = model.complete();
  handle.availableActions = availableActions;
  handle.groundOffsetY = 0;

  if (ctx.scope?.onDispose) {
    const dispose = handle.dispose.bind(handle);
    ctx.scope.onDispose(() => dispose());
  }

  return handle;
}

function _w8aOrig_build(opts = {}) {
  return buildVisual(opts);
}

export class GloomfungusScythebugAsset extends IsekaiMonsterEcologyArchetypeBase {
  constructor() {
    super({
      id: ITEM_ID,
      packId: PACK_ID,
      name: '幽蕈巨镰虫',
      nameEn: 'Gloomfungus Giant Scythebug',
      lore: '寄生地下发光巨蕈林，摩擦锯齿胸甲散播麻痹孢粉即突刺前兆，火把焚尽菌丝后劈砍前胸背板可破镰虫锯齿甲。',
      ecosystemBiome: 'subterranean_gloom_cavern',
      threatTier: 'A',
      rigCategory: 'arachnid',
      sizeTier: 'large_beast',
      voxelSizeMeters: VOXEL_SIZE_M,
      dietCategory: 'symbiotic_colonial',
      trophicTier: 4,
      circadianHabit: 'subterranean_aseasonal',
      weaknessTag: 'fire_slashing',
      rarityTier: 4,
      climateTags: ['subterranean', 'humid'],
      tags: ['monster', 'apex', 'subterranean_gloom_cavern', 'gloomfungus_scythebug', 'fungal_insect'],
      availableActions,
      motionProfile,
      motionFit,
      surfaceCraftTier: MASTER,
      contractVersion: CONTRACT_VERSION,
      canonicalUnits: CANONICAL_UNITS,
      canonicalCoordinates: CANONICAL_COORDINATES,
    });
  }

  buildVisual(opts = {}) {
    return buildVisual(opts);
  }
}

function _w8aOrig_createInstance() {
  return new GloomfungusScythebugAsset();
}

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  id: ITEM_ID,
  packId: PACK_ID,
  name: '幽蕈巨镰虫',
  nameEn: 'Gloomfungus Giant Scythebug',
  domain: 'monsters',
  ecosystemBiome: 'subterranean_gloom_cavern',
  threatTier: 'A',
  rigCategory: 'arachnid',
  sizeTier: 'large_beast',
  voxelSizeMeters: VOXEL_SIZE_M,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: INTELLIGENCE_TIER,
  attackStyle: ATTACK_STYLE,
  emergentActions: EMERGENT_ACTIONS,
  availableActions,
  motionProfile,
  motionFit,
  buildVisual,
  build,
  createInstance,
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
