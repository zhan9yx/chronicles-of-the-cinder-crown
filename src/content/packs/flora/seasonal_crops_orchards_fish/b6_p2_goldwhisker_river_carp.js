/**
 * @file src/content/packs/flora/seasonal_crops_orchards_fish/b6_p2_goldwhisker_river_carp.js
 * S5 Phase 2 (Wave P2F25 / Seat neon02) standalone V3.2 freshwater fauna module:
 * `c7_life_goldwhisker_river_carp` (pack_c7_seasonal_crops_orchards_fish).
 *
 * Gold-barbelled riverbed carp (wild Cyprinus carpio) V3.2 sculpt:
 * - Full-bodied, deep-chested river carp silhouette with bronze-brown dorsal back,
 *   amber-gold large diamond-edged scales, and pale warm-gold ventral belly.
 * - Rounded bottom-foraging snout with articulated jaw via `oralSculpt` (`oral: mouth.meta`),
 *   paired long sweeping golden corner barbels plus shorter anterior barbels,
 *   amber-ringed eyes, and sculpted bronze operculum gill plates.
 * - Continuous multi-segment flexible spine (`spine_0..spine_3` + `tail_0..tail_2`)
 *   with seamless `loftSocketPlug` overlaps, broad rounded pectoral fins (`fin_L`, `fin_R`),
 *   paired ventral pelvic fins (`pelvic_L`, `pelvic_R`), signature long-based dorsal fin
 *   (`dorsal_fin`), sturdy anal fin, and vibrant vermilion-red forked caudal tail fin (`tail_2`).
 * - Calibrated `JointConstraints`, `motionFit`, dual LOD (`LOD0` / `LOD1`), and
 *   fluid freshwater `idle`, `swim`, `dash`, `run`, `dive`, `surface`, and `attack` actions.
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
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

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "aquatic_swimmer",
  archetype: "aquatic_swimmer",
  intelligenceTier: "Instinct",
  dignityTier: "SkittishPrey",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.006,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#38464c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.15,
      eyeGlowHex: "#ecc03c",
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
        -0.024,
        -0.006,
        0.036
      ],
      "max": [
        -0.018,
        0.012,
        0.054
      ]
    },
    "center": [
      -0.021,
      0.003,
      0.045
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.006,
    "pupilShape": "Round",
    "irisHex": "#e8b53a",
    "eyelidHex": "#8b6b3e",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.024,
        -0.006,
        0.036
      ],
      "max": [
        0.03,
        0.012,
        0.054
      ]
    },
    "center": [
      0.027,
      0.003,
      0.045
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.006,
    "pupilShape": "Round",
    "irisHex": "#e8b53a",
    "eyelidHex": "#8b6b3e",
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


export const ITEM_ID = 'c7_life_goldwhisker_river_carp';
export const PACK_ID = 'pack_c7_seasonal_crops_orchards_fish';
export const VOXEL_SIZE_M = 0.006;

const RIG_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'swim',
  'dive',
  'surface',
  'bank',
  'attack',
  'special',
  'attack_bite',
  'attack_tail_sweep',
  'attack_charge',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const availableActions = Object.freeze([
  ...RIG_ACTIONS,
  'dash',
]);


function partMat(bone, name, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const point = (x, y, z, color, mat = 1) => g.set(x - a, y - b, z - c, color, mat);
    const clear = (x, y, z) => g.clear(x - a, y - b, z - c);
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
    draw({ point, clear, rod, loft });
  });
}

export const eyeProfile = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.12,
  moodTint: Object.freeze([0.91, 0.71, 0.23]),
});

const _W7B_LEGACY_eyeSockets = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.024, -0.006, 0.036], max: [-0.018, 0.012, 0.054] }, center: [-0.021, 0.003, 0.045], facing: [-1, 0, 0], voxelSize: 0.006, pupilShape: 'Round', irisHex: '#e8b53a', eyelidHex: '#8b6b3e', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.024, -0.006, 0.036], max: [0.03, 0.012, 0.054] }, center: [0.027, 0.003, 0.045], facing: [1, 0, 0], voxelSize: 0.006, pupilShape: 'Round', irisHex: '#e8b53a', eyelidHex: '#8b6b3e', nocturnal: false },
]);

export const motionProfile = Object.freeze({
  archetype: 'aquatic',
  anatomicalPreset: 'aquatic',
  intelligenceTier: 'Instinct',
  attackStyle: 'tail_whip',
  eyeProfile,
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  idle: 'coil',
  tailLag: 0.78,
  strideHz: 1.85,
  sway: 0.06,
  breathHz: 0.65,
  breath: 0.005,
  jawOpen: 0.36,
  curiosity: 0.16,
  windup: 0.22,
  strike: 0.12,
  recovery: 0.28,
  availableActions: RIG_ACTIONS,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

export const motionFit = Object.freeze({
  version: 1,
  preset: 'gel',
  contacts: Object.freeze([
    Object.freeze({
      id: 'base',
      chain: Object.freeze(['spine_0']),
      at: Object.freeze([0, -14 * VOXEL_SIZE_M, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([]),
});

const CARP_JOINT_LIMITS = Object.freeze({
  head: jointLimits('head', false, { rx: [-0.20, 0.20], ry: [-0.24, 0.24], rz: [-0.12, 0.12], bend: 0.26 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.38], ry: [0, 0], rz: [0, 0] }),
  spine_1: jointLimits('spine_1', false, { rx: [-0.18, 0.18], ry: [-0.30, 0.30], rz: [-0.12, 0.12], bend: 0.32 }),
  spine_2: jointLimits('spine_2', false, { rx: [-0.20, 0.20], ry: [-0.36, 0.36], rz: [-0.14, 0.14], bend: 0.38 }),
  spine_3: jointLimits('spine_3', false, { rx: [-0.22, 0.22], ry: [-0.42, 0.42], rz: [-0.16, 0.16], bend: 0.44 }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.24, 0.24], ry: [-0.48, 0.48], rz: [-0.18, 0.18], bend: 0.50 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.24, 0.24], ry: [-0.54, 0.54], rz: [-0.20, 0.20], bend: 0.56 }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.26, 0.26], ry: [-0.60, 0.60], rz: [-0.22, 0.22], bend: 0.62 }),
  fin_L: jointLimits('fin_L', false, { rx: [-0.44, 0.44], ry: [-0.48, 0.48], rz: [-0.52, 0.52] }),
  fin_R: jointLimits('fin_R', false, { rx: [-0.44, 0.44], ry: [-0.48, 0.48], rz: [-0.52, 0.52] }),
  pelvic_L: jointLimits('pelvic_L', false, { rx: [-0.32, 0.32], ry: [-0.34, 0.34], rz: [-0.34, 0.34] }),
  pelvic_R: jointLimits('pelvic_R', false, { rx: [-0.32, 0.32], ry: [-0.34, 0.34], rz: [-0.34, 0.34] }),
  dorsal_fin: jointLimits('dorsal_fin', false, { rx: [-0.12, 0.12], ry: [-0.24, 0.24], rz: [-0.20, 0.20] }),
});

const PALETTE = Object.freeze({
  bronzeDeep: 0x5c3610,
  bronzeMain: 0x7d4c17,
  bronzeWarm: 0x9e631e,
  amberFlank: 0xc98324,
  amberBright: 0xe3a436,
  goldScaleHi: 0xf5cc58,
  scaleRimDark: 0x4f2e0d,
  bellyGold: 0xf5e093,
  bellyCream: 0xe8cd78,
  gillPlate: 0xb87b28,
  gillCleft: 0x3b2109,
  whiskerGold: 0xf7c948,
  whiskerTip: 0xffe484,
  dorsalLead: 0x593412,
  dorsalMembrane: 0x996426,
  dorsalRay: 0xc28330,
  finAmber: 0xd4882c,
  finRedWash: 0xc94224,
  tailVermilion: 0xd6361e,
  tailCrimson: 0xb32514,
  tailFlameEdge: 0xeb5a2d,
  eyeAmber: 0xe8b53a,
  eyePupil: 0x141210,
  eyeGlint: 0xfaf7e8,
  gum: 0x2e2420,
  palate: 0x9c5a4c,
  tongue: 0xd99282,
});

function scaleHash(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Plump deep-bodied wild river carp profile: sturdy peduncle (-35) to rounded blunt snout (+31).
const carpProfile = axialProfile([
  [-36, 12.6, 1.2, 1.8],
  [-31, 12.6, 1.8, 2.6],
  [-25, 12.8, 2.7, 3.8],
  [-18, 13.0, 4.0, 5.4],
  [-10, 13.4, 5.4, 6.8],
  [-2, 13.8, 6.5, 7.9],
  [6, 14.0, 7.0, 8.2],
  [14, 13.4, 6.6, 7.2],
  [20, 12.6, 5.4, 5.8],
  [26, 11.8, 3.8, 4.2],
  [29, 11.3, 2.7, 2.9],
  [31, 11.0, 1.8, 2.0],
]);

function shadeCarpBody(x, y, z, ny = 0, nx = 0) {
  const n = scaleHash(x + 9, y + 19, z + 31);
  // Sculpted bronze operculum gill cover
  if (z >= 16 && z <= 19 && Math.abs(nx) > 0.72 && ny < 0.35) {
    return z === 16 ? PALETTE.gillCleft : PALETTE.gillPlate;
  }
  // Pale golden-cream ventral belly
  if (ny < -0.46) {
    return n > 0.52 ? PALETTE.bellyCream : PALETTE.bellyGold;
  }
  // Large diamond-patterned wild carp scales on flanks and upper back
  const scalePhase = ((z + Math.floor(y * 1.3)) % 3 + 3) % 3;
  const scaleRim = scalePhase === 0 && Math.abs(nx) > 0.58 && z < 16 && z > -28;
  // Deep bronze-brown arched dorsal back
  if (ny > 0.38) {
    if (scaleRim) return PALETTE.scaleRimDark;
    if (ny > 0.72) return n > 0.55 ? PALETTE.bronzeDeep : PALETTE.bronzeMain;
    return n > 0.50 ? PALETTE.bronzeWarm : PALETTE.bronzeMain;
  }
  // Rich amber-gold flanks with lustrous large scale highlights
  if (scaleRim) return PALETTE.bronzeMain;
  if (scalePhase === 1 && Math.abs(nx) > 0.68 && ny > -0.15 && z < 15 && z > -26) {
    return PALETTE.goldScaleHi;
  }
  return n > 0.48 ? PALETTE.amberBright : PALETTE.amberFlank;
}

function resolveActionName(action) {
  if (action === 'dash') return 'run';
  return action;
}

function _w7b_orig_buildVisual(ctx = {}) {
  const hinge = [0, 10, 22];
  const mouth = oralSculpt(carpProfile, {
    hinge,
    lip: (z) => 10.2 + 0.04 * (z - 22),
    tip: 31,
    baleen: false,
    skin: shadeCarpBody,
    gum: PALETTE.gum,
    palate: PALETTE.palate,
    tongue: PALETTE.tongue,
  });

  // Seamless socket plugs across all continuous flexible spine & tail joints
  const plugHead = loftSocketPlug(carpProfile, 16, -1, 0.34, 3);
  const plugS1 = loftSocketPlug(carpProfile, 6, 1, 0.36, 3);
  const plugS2 = loftSocketPlug(carpProfile, -2, 1, 0.38, 3);
  const plugS3 = loftSocketPlug(carpProfile, -10, 1, 0.40, 3);
  const plugT0 = loftSocketPlug(carpProfile, -18, 1, 0.42, 3);
  const plugT1 = loftSocketPlug(carpProfile, -25, 1, 0.42, 3);
  const plugT2 = loftSocketPlug(carpProfile, -31, 1, 0.44, 3);

  const model = rig(ITEM_ID, VOXEL_SIZE_M, 'serpentine_aquatic', ctx, {
    oral: { ...mouth.meta, back: 25, tip: 31 },
    limits: CARP_JOINT_LIMITS,
    motionProfile,
    motionFit,
    availableActions: RIG_ACTIONS,
    lodStep: 2,
  });

  _w13WrapBones(
    model,
    (n) => /barbel|whisker/i.test(n) ? 'skin_living' : 'scale',
    (n) => /barbel|whisker/i.test(n) ? 'skin_living' : 'scale',
  );

  const part = sculptor(model);

  // 1. SPINE_0 (thick muscular anterior trunk behind gills, z = 6..16)
  part('spine_0', 'root', [0, 14, 11], [-8, 4, 4], [8, 23, 18], (draw) => {
    draw.loft(carpProfile, 6, 16, shadeCarpBody, { capStart: true, capEnd: true });
  });

  // 2. HEAD (bronze operculum, amber eyes, paired long golden carp whiskers, upper snout)
  partMat(model.bone, 'head', 'spine_0', [0, 13, 16], [-9, 4, 10], [9, 22, 36], (draw) => {
    plugHead.draw(draw.loft, PALETTE.bronzeDeep);
    draw.loft(carpProfile, 16, 31, (x, y, z, v, u, depth) => {
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      if (c === mouth.meta.throat || c === PALETTE.palate || c === PALETTE.gum) {
        return shadeCarpBody(x, y, z, v, u);
      }
      return c;
    });

    for (const s of [-1, 1]) {
      // Option B micro-recessed living amber carp eyes (clear static -> backing -> recessed cornea -> brow shutter)
      const ex = s * 4;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dz = -1; dz <= 1; dz++) {
          draw.clear(s * 5, 13 + dy, 23 + dz);
          draw.clear(ex, 13 + dy, 23 + dz);
          draw.point(s * 3, 13 + dy, 23 + dz, PALETTE.eyePupil);
          const col = dy === 0 && dz === 0
            ? PALETTE.eyePupil
            : dy === 1 && dz === 1
              ? PALETTE.eyeGlint
              : PALETTE.eyeAmber;
          draw.point(ex, 13 + dy, 23 + dz, col, 'eye_cornea');
        }
      }
      for (let dz = -1; dz <= 1; dz++) {
        for (let dy = 2; dy <= 3; dy++) {
          draw.point(ex, 13 + dy, 23 + dz, 0x8b6b3e, 'eyelid_skin');
          draw.point(s * 3, 13 + dy, 23 + dz, 0x8b6b3e, 'eyelid_skin');
        }
      }

      // Signature long sweeping golden corner barbels (修长金色触须)
      draw.rod(
        [
          [s * 2.5, 10.0, 27.6, 0.85],
          [s * 4.4, 8.8, 29.8, 0.72],
          [s * 6.2, 7.8, 32.0, 0.60],
          [s * 7.6, 7.6, 33.8, 0.48],
        ],
        PALETTE.whiskerGold,
      );
      draw.point(s * 8, 8, 34, PALETTE.whiskerTip);
      draw.point(s * 8, 8, 35, PALETTE.whiskerTip);

      // Shorter anterior rostral barbel pair
      draw.rod(
        [
          [s * 1.8, 10.6, 29.6, 0.60],
          [s * 3.0, 9.8, 31.6, 0.50],
        ],
        PALETTE.whiskerTip,
      );
    }
    // Interior-only sealed throat bulkhead (z = 22) & enclosed vaulted upper palate (z = 27..28)
    for (let x = -2; x <= 2; x++) {
      for (let y = 8; y <= 12; y++) draw.point(x, y, 22, mouth.meta.throat);
      draw.point(x, 7, 22, PALETTE.bellyCream);
    }
    for (const s of [-1, 1]) {
      for (let y = 8; y <= 12; y++) draw.point(s * 3, y, 22, shadeCarpBody(s * 3, y, 22, 0, s));
    }
    for (let z = 27; z <= 28; z++) {
      for (let y = 4; y < 13; y++) draw.clear(0, y, z);
      draw.point(0, 13, z, mouth.meta.palate);
      draw.point(0, 14, z, shadeCarpBody(0, 14, z, 0.8, 0));
      for (const s of [-1, 1]) {
        for (let y = 4; y < 11; y++) draw.clear(s, y, z);
        for (let y = 11; y <= 13; y++) draw.point(s, y, z, shadeCarpBody(s, y, z, 0.2, s * 0.3));
        for (let y = 4; y < 10; y++) draw.clear(s * 2, y, z);
        for (let y = 10; y <= 13; y++) draw.point(s * 2, y, z, shadeCarpBody(s * 2, y, z, 0.0, s * 0.6));
      }
    }
    draw.point(0, 13, 29, shadeCarpBody(0, 13, 29, 0.8, 0));
  });

  // 3. JAW (articulated bottom-foraging lower carp lip/jaw via oralSculpt)
  partMat(model.bone, 'jaw', 'head', hinge, [-4, 6, 23], [4, 14, 32], (draw) => {
    draw.loft(carpProfile, 23, 30, (x, y, z, v, u, depth) => {
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      if (c === PALETTE.tongue || c === PALETTE.gum) return shadeCarpBody(x, y, z, v, u);
      return c;
    });
    for (let z = 27; z <= 28; z++) {
      for (let y = 9; y <= 14; y++) draw.clear(0, y, z);
      draw.point(0, 7, z, PALETTE.bellyCream);
      draw.point(0, 8, z, mouth.meta.tongue);
      for (const s of [-1, 1]) {
        for (let y = 9; y <= 14; y++) draw.clear(s, y, z);
        draw.point(s, 7, z, PALETTE.bellyCream);
        draw.point(s, 8, z, PALETTE.bellyCream);
        for (let y = 11; y <= 14; y++) draw.clear(s * 2, y, z);
        for (let y = 7; y <= 10; y++) draw.point(s * 2, y, z, PALETTE.bellyCream);
      }
    }
    draw.point(0, 8, 29, PALETTE.bellyCream);
  });

  // 4-5. PAIRED PECTORAL FINS (`fin_L`, `fin_R`) — broad rounded golden-vermilion fans
  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    const xLo = s < 0 ? -15 : 1;
    const xHi = s < 0 ? -1 : 15;
    part(`fin_${tag}`, 'spine_0', [s * 6, 8, 13], [xLo, 3, 2], [xHi, 12, 16], (draw) => {
      draw.rod([[s * 3.0, 9.2, 12.5, 2.0], [s * 6.0, 8.2, 13.0, 1.5]], PALETTE.finAmber);
      for (let i = 0; i <= 8; i++) {
        const t = i / 8;
        const x = s * (6 + i);
        const y = Math.round(8.2 - t * 2.8);
        const zLead = Math.round(13.5 - t * 3.0);
        const chord = Math.max(2, Math.round(5.6 - Math.abs(t - 0.42) * 4.4));
        for (let dz = 0; dz <= chord; dz++) {
          const z = zLead - dz;
          const col = dz === 0
            ? PALETTE.dorsalLead
            : dz >= chord - 1
              ? PALETTE.finRedWash
              : PALETTE.finAmber;
          draw.point(x, y, z, col);
        }
      }
    });
  }

  // 6. SPINE_1 (deep anterior mid-body, z = -2..6)
  part('spine_1', 'spine_0', [0, 14, 6], [-8, 4, -4], [8, 23, 13], (draw) => {
    plugS1.draw(draw.loft, PALETTE.bronzeDeep);
    draw.loft(carpProfile, -2, 6, shadeCarpBody, { capStart: true, capEnd: true });
  });

  // 7. LONG-BASED CARP DORSAL FIN (`dorsal_fin`, spanning z = -15..6, parented to `spine_1`)
  part('dorsal_fin', 'spine_1', [0, 21, 5], [-2, 17, -17], [2, 30, 8], (draw) => {
    for (let z = -15; z <= 6; z++) {
      const t = (6 - z) / 21;
      const height = Math.max(2, Math.round(6.2 - t * 2.6 + Math.sin(t * Math.PI) * 1.4));
      const [cy, , ry] = carpProfile(z);
      const baseY = Math.floor(cy + ry) - 1;
      for (let dy = 0; dy <= height; dy++) {
        const isLead = z >= 5;
        const isTip = dy === height;
        const isRay = Math.abs(z) % 2 === 0;
        const col = isLead
          ? PALETTE.dorsalLead
          : isTip
            ? PALETTE.finRedWash
            : isRay
              ? PALETTE.dorsalRay
              : PALETTE.dorsalMembrane;
        draw.point(0, baseY + dy, z, col);
      }
    }
  });

  // 8-9. PAIRED VENTRAL PELVIC FINS (`pelvic_L`, `pelvic_R`) touching y = 0 cleanly
  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    const xLo = s < 0 ? -9 : 0;
    const xHi = s < 0 ? 0 : 9;
    part(`pelvic_${tag}`, 'spine_1', [s * 3, 6, 1], [xLo, 0, -9], [xHi, 11, 3], (draw) => {
      draw.rod([[s * 1.5, 8.5, 0.5, 1.9], [s * 2.8, 5.4, 0.5, 1.4]], PALETTE.finRedWash);
      for (let i = 0; i <= 5; i++) {
        const t = i / 5;
        const x = s * Math.round(2.5 + t * 4.5);
        const y = Math.max(0, Math.round(5.4 - t * 5.4));
        const chord = Math.max(2, Math.round(5.0 - t * 1.8));
        for (let dz = 0; dz <= chord; dz++) {
          const z = 1 - Math.round(t * 2.4) - dz;
          const col = dz === 0
            ? PALETTE.dorsalLead
            : dz >= chord - 1
              ? PALETTE.tailVermilion
              : PALETTE.finRedWash;
          draw.point(x, y, z, col);
        }
      }
    });
  }

  // 10. SPINE_2 (broad mid-posterior body, z = -10..-2)
  part('spine_2', 'spine_1', [0, 14, -2], [-7, 4, -12], [7, 22, 5], (draw) => {
    plugS2.draw(draw.loft, PALETTE.bronzeDeep);
    draw.loft(carpProfile, -10, -2, shadeCarpBody);
  });

  // 11. SPINE_3 (posterior trunk + sturdy vermilion-amber ventral anal fin, z = -18..-10)
  part('spine_3', 'spine_2', [0, 13, -10], [-6, 1, -20], [6, 21, -4], (draw) => {
    plugS3.draw(draw.loft, PALETTE.bronzeDeep);
    draw.loft(carpProfile, -18, -10, shadeCarpBody);

    // Sturdy carp ventral anal fin with crimson-orange wash
    for (let z = -18; z <= -11; z++) {
      const t = (-11 - z) / 7;
      const h = Math.round(2.8 + Math.sin(t * Math.PI * 0.85) * 3.4);
      const [cy, , ry] = carpProfile(z);
      const botY = Math.ceil(cy - ry);
      for (let dy = 0; dy <= h; dy++) {
        const y = Math.max(1, botY - dy);
        const col = z === -11
          ? PALETTE.dorsalLead
          : dy >= h - 1
            ? PALETTE.tailVermilion
            : PALETTE.finRedWash;
        draw.point(0, y, z, col);
      }
    }
  });

  // 12. TAIL_0 (muscular anterior caudal peduncle, z = -25..-18)
  part('tail_0', 'spine_3', [0, 13, -18], [-5, 6, -27], [5, 20, -12], (draw) => {
    plugT0.draw(draw.loft, PALETTE.bronzeDeep);
    draw.loft(carpProfile, -25, -18, shadeCarpBody);
  });

  // 13. TAIL_1 (caudal peduncle base, z = -31..-25)
  part('tail_1', 'tail_0', [0, 13, -25], [-4, 7, -33], [4, 18, -19], (draw) => {
    plugT1.draw(draw.loft, PALETTE.bronzeDeep);
    draw.loft(carpProfile, -31, -25, shadeCarpBody);
  });

  // 14. TAIL_2 (broad powerful vermilion-red forked carp tail fin, z = -44..-31)
  part('tail_2', 'tail_1', [0, 13, -31], [-4, 1, -46], [4, 25, -25], (draw) => {
    plugT2.draw(draw.loft, PALETTE.bronzeDeep);
    draw.loft(carpProfile, -35, -31, shadeCarpBody);

    for (let z = -44; z <= -31; z++) {
      const t = (-31 - z) / 13;
      const halfY = Math.round(2.4 + t * 9.2);
      for (let dy = -halfY; dy <= halfY; dy++) {
        const ay = Math.abs(dy) / Math.max(1, halfY);
        if (z < -44 + 4.4 * (1 - ay)) continue; // broad forked carp tail notch
        const y = 13 + dy;
        if (y < 1) continue;
        const isEdge = Math.abs(dy) >= halfY - 1;
        const isRay = Math.abs(dy) % 2 === 0;
        const col = isEdge
          ? PALETTE.tailCrimson
          : t > 0.72
            ? PALETTE.tailFlameEdge
            : isRay
              ? PALETTE.tailVermilion
              : PALETTE.finRedWash;
        draw.point(0, y, z, col);
      }
    }
  });

  const handle = model.complete();
  const baseAnimate = handle.animate.bind(handle);
  handle.animate = (timeSec, action = 'idle', dtSec) => {
    const res = baseAnimate(timeSec, resolveActionName(action), dtSec);
    const s0 = handle.joints?.spine_0;
    if (s0 && s0.position && s0.pivotLocal && s0.position.y < s0.pivotLocal.y - 0.016) {
      s0.position.y = s0.pivotLocal.y - 0.016;
    }
    return res;
  };
  if (typeof handle.bindMotion === 'function') {
    const baseBind = handle.bindMotion.bind(handle);
    handle.bindMotion = (opts = {}) => {
      const ctrl = baseBind(opts);
      if (ctrl && typeof ctrl.setAction === 'function') {
        const baseSet = ctrl.setAction.bind(ctrl);
        ctrl.setAction = (action, ...rest) => baseSet(resolveActionName(action), ...rest);
      }
      return ctrl;
    };
  }
  handle.availableActions = availableActions;
  handle.groundOffsetY = 0;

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

function _w7b_orig_build(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.09, y: 0, z: -0.27 }),
  max: Object.freeze({ x: 0.09, y: 0.18, z: 0.22 }),
});

const DEFAULT_COLLIDER = Object.freeze({
  type: 'capsule',
  radius: 0.095,
  height: 0.44,
  center: Object.freeze({ x: 0, y: 0.09, z: -0.02 }),
});

function _w7b_orig_createInstance() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ITEM_ID,
    name: '金须河鲤',
    nameEn: 'Gold-Barbelled Riverbed Carp',
    lore: '大江缓湾泥沙底觅食的饱满野生河鲤，古铜金褐与琥珀光泽大鳞配淡金腹部，嘴角垂挂成对修长金色触须，舒展长基底背鳍与朱红叉尾稳健巡游。',
    icon: `icon_${ITEM_ID}`,
    tags: [
      'flora',
      'fauna',
      'aquatic',
      'fish',
      'river_carp',
      'freshwater',
      'slow_life',
    ],
    rigCategory: 'serpentine_aquatic',
    sizeTier: 'small_fauna',
    bodySizeM: 0.42,
    voxelSize: VOXEL_SIZE_M,
    habitatMedium: 'amphibious',
    dietType: 'omnivore',
    enforcePlainNaming: true,
  });
}

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  id: ITEM_ID,
  i18nKey: `pack.c7_slow_life.${ITEM_ID}.name`,
  i18nLoreKey: `pack.c7_slow_life.${ITEM_ID}.lore`,
  name: '金须河鲤',
  nameEn: 'Gold-Barbelled Riverbed Carp',
  lore: '大江缓湾泥沙底觅食的饱满野生河鲤，古铜金褐与琥珀光泽大鳞配淡金腹部，嘴角垂挂成对修长金色触须，舒展长基底背鳍与朱红叉尾稳健巡游。',
  category: 'fauna',
  subCategory: 'freshwater_fish',
  domain: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'flora',
    'fauna',
    'aquatic',
    'fish',
    'river_carp',
    'freshwater',
    'slow_life',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: Object.freeze([DEFAULT_COLLIDER]),
  motionProfile,
  motionFit,
  eyeProfile,
  eyeSockets,
  intelligenceTier: 'Instinct',
  attackStyle: 'tail_whip',
  availableActions,
  creatureMeta: Object.freeze({
    rigCategory: 'serpentine_aquatic',
    sizeTier: 'small_fauna',
    bodySizeM: 0.42,
    withersHeightM: 0.17,
    shoulderHeightM: 0.17,
    voxelSizeMeters: VOXEL_SIZE_M,
    plainNamingVerified: true,
    animateStates: availableActions,
  }),
  createInstance,
  buildVisual,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }

function _w13WrapBones(rigObj, bonePrimaryFn, classifyRgbFn) {
  if (!rigObj || typeof rigObj.bone !== 'function') return rigObj;
  const _origBone = rigObj.bone.bind(rigObj);
  rigObj.bone = (bName, parent, origin, dims, anchor, sculptFn) => !sculptFn ? _origBone(bName, parent, origin, dims, anchor, sculptFn) : _origBone(
    bName, parent, origin, dims, anchor,
    (g, ...rest) => {
      const primary = bonePrimaryFn(String(bName || ''));
      if (g && Array.isArray(g.materialKeys)) {
        g.materialKeys = [primary];
        g._matIndexByKey = new Map([[primary, 1]]);
      }
      if (typeof sculptFn === 'function') sculptFn(g, ...rest);
      if (classifyRgbFn && g && g.cells && typeof g._resolveMatId === 'function') {
        const cells = g.cells;
        for (let i = 0; i < cells.length; i += 1) {
          const v = cells[i];
          if (!v) continue;
          const _s = v >>> 24;
          const _ck = _s > 0 ? g.materialKeys[_s - 1] : undefined;
          if (_ck === 'eye_cornea' || _ck === 'eyelid_skin') continue;
          const rgb = v & 0xFFFFFF;
          const r = (rgb >>> 16) & 0xFF;
          const gr = (rgb >>> 8) & 0xFF;
          const b = rgb & 0xFF;
          const nextKey = classifyRgbFn(String(bName || ''), r, gr, b, primary);
          if (nextKey && nextKey !== _ck) {
            const matId = g._resolveMatId(nextKey);
            if (matId > 0) cells[i] = (((matId & 0xFF) << 24) | rgb) >>> 0;
          }
        }
      }
    },
  );
  return rigObj;
}
