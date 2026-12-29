/**
 * @file src/content/packs/flora/seasonal_crops_orchards_fish/b6_p2_redspot_brook_trout.js
 * S5 Phase 2 (Wave P2F26 / Seat neon02) standalone V3.2 freshwater fauna module:
 * `c7_life_redspot_brook_trout` (pack_c7_seasonal_crops_orchards_fish).
 *
 * Red-spotted mountain brook trout (Salvelinus fontinalis) V3.2 sculpt:
 * - Sleek coldwater stream salmonid silhouette with deep olive-green vermiculated
 *   marbled back, silver-sage flanks dotted with crimson spots ringed in pale sky-blue
 *   halos, and warm golden-peach ventral belly.
 * - Articulated insect-snapping trout jaw via `oralSculpt` (`oral: mouth.meta`),
 *   sculpted operculum gill covers, and bright golden eyes.
 * - Continuous multi-segment flexible spine (`spine_0..spine_3` + `tail_0..tail_2`)
 *   with seamless `loftSocketPlug` overlaps, orange-red pectoral (`fin_L`, `fin_R`),
 *   pelvic (`pelvic_L`, `pelvic_R`), and anal fins trimmed with signature crisp
 *   white-and-black leading edges, mottled dorsal fin (`dorsal_fin`), dedicated
 *   fleshy salmonid adipose fin (`adipose_fin`), and slightly concave squared caudal
 *   tail fin (`tail_2`).
 * - Calibrated `JointConstraints`, `motionFit`, dual LOD (`LOD0` / `LOD1`), and
 *   agile coldstream `idle`, `swim`, `dash`, `run`, `dive`, `surface`, and `attack` actions.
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
  voxelSizeMeters: 0.005,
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
        -0.0125,
        -0.002,
        0.038
      ],
      "max": [
        -0.0075,
        0.013,
        0.053
      ]
    },
    "center": [
      -0.01,
      0.0055,
      0.0455
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.0045,
    "pupilShape": "Round",
    "irisHex": "#e5be42",
    "eyelidHex": "#3c5236",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.0175,
        -0.002,
        0.038
      ],
      "max": [
        0.0225,
        0.013,
        0.053
      ]
    },
    "center": [
      0.02,
      0.0055,
      0.0455
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.0045,
    "pupilShape": "Round",
    "irisHex": "#e5be42",
    "eyelidHex": "#3c5236",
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


export const ITEM_ID = 'c7_life_redspot_brook_trout';
export const PACK_ID = 'pack_c7_seasonal_crops_orchards_fish';
export const VOXEL_SIZE_M = 0.0045;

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
  moodTint: Object.freeze([0.90, 0.75, 0.26]),
});

const _W7B_LEGACY_eyeSockets = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.0125, -0.002, 0.038], max: [-0.0075, 0.013, 0.053] }, center: [-0.01, 0.0055, 0.0455], facing: [-1, 0, 0], voxelSize: 0.0045, pupilShape: 'Round', irisHex: '#e5be42', eyelidHex: '#3c5236', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.0175, -0.002, 0.038], max: [0.0225, 0.013, 0.053] }, center: [0.02, 0.0055, 0.0455], facing: [1, 0, 0], voxelSize: 0.0045, pupilShape: 'Round', irisHex: '#e5be42', eyelidHex: '#3c5236', nocturnal: false },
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
  strideHz: 1.9,
  sway: 0.06,
  breathHz: 0.7,
  breath: 0.005,
  jawOpen: 0.42,
  curiosity: 0.14,
  windup: 0.20,
  strike: 0.12,
  recovery: 0.26,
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
      at: Object.freeze([0, -13 * VOXEL_SIZE_M, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([]),
});

const TROUT_JOINT_LIMITS = Object.freeze({
  head: jointLimits('head', false, { rx: [-0.20, 0.20], ry: [-0.26, 0.26], rz: [-0.12, 0.12], bend: 0.28 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.44], ry: [0, 0], rz: [0, 0] }),
  spine_1: jointLimits('spine_1', false, { rx: [-0.18, 0.18], ry: [-0.32, 0.32], rz: [-0.12, 0.12], bend: 0.34 }),
  spine_2: jointLimits('spine_2', false, { rx: [-0.20, 0.20], ry: [-0.38, 0.38], rz: [-0.14, 0.14], bend: 0.40 }),
  spine_3: jointLimits('spine_3', false, { rx: [-0.22, 0.22], ry: [-0.44, 0.44], rz: [-0.16, 0.16], bend: 0.46 }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.24, 0.24], ry: [-0.48, 0.48], rz: [-0.18, 0.18], bend: 0.50 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.24, 0.24], ry: [-0.54, 0.54], rz: [-0.20, 0.20], bend: 0.56 }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.26, 0.26], ry: [-0.60, 0.60], rz: [-0.22, 0.22], bend: 0.62 }),
  fin_L: jointLimits('fin_L', false, { rx: [-0.44, 0.44], ry: [-0.48, 0.48], rz: [-0.54, 0.54] }),
  fin_R: jointLimits('fin_R', false, { rx: [-0.44, 0.44], ry: [-0.48, 0.48], rz: [-0.54, 0.54] }),
  pelvic_L: jointLimits('pelvic_L', false, { rx: [-0.32, 0.32], ry: [-0.34, 0.34], rz: [-0.34, 0.34] }),
  pelvic_R: jointLimits('pelvic_R', false, { rx: [-0.32, 0.32], ry: [-0.34, 0.34], rz: [-0.34, 0.34] }),
  dorsal_fin: jointLimits('dorsal_fin', false, { rx: [-0.12, 0.12], ry: [-0.24, 0.24], rz: [-0.20, 0.20] }),
  adipose_fin: jointLimits('adipose_fin', false, { rx: [-0.10, 0.10], ry: [-0.22, 0.22], rz: [-0.18, 0.18] }),
});

const PALETTE = Object.freeze({
  oliveDeep: 0x22381c,
  oliveMain: 0x335228,
  oliveVermic: 0x6f914c,
  flankSage: 0x7d9e85,
  flankSilver: 0x9eb8a5,
  spotCrimson: 0xd93524,
  spotBlueHalo: 0x78bddb,
  bellyCream: 0xf2dfb6,
  bellyOrange: 0xe6a86a,
  gillPlate: 0x8ea390,
  gillCleft: 0x1c2b21,
  finWhiteEdge: 0xf7f5ed,
  finBlackBar: 0x1b1d1c,
  finOrangeRed: 0xd95929,
  finRusset: 0xb5441d,
  dorsalOlive: 0x526b3a,
  dorsalSpot: 0x21301b,
  tailOlive: 0x6e6844,
  tailDarkBar: 0x2a2b20,
  tailWarmEdge: 0xc25b2d,
  eyeGold: 0xe5be42,
  eyePupil: 0x121414,
  eyeGlint: 0xfafaf5,
  gum: 0x2e2420,
  palate: 0x8a4c52,
  tongue: 0xd48a8c,
});

function scaleHash(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Streamlined coldwater brook trout profile: muscular peduncle (-35) to agile snout (+33).
const troutProfile = axialProfile([
  [-36, 12.0, 1.1, 1.7],
  [-31, 12.0, 1.6, 2.4],
  [-25, 12.2, 2.3, 3.2],
  [-18, 12.4, 3.3, 4.4],
  [-10, 12.6, 4.4, 5.5],
  [-2, 12.8, 5.2, 6.3],
  [6, 13.0, 5.6, 6.7],
  [14, 12.8, 5.4, 6.2],
  [21, 12.4, 4.4, 4.8],
  [27, 11.9, 3.2, 3.5],
  [31, 11.6, 2.1, 2.3],
  [33, 11.4, 1.3, 1.4],
]);

// Curated crimson-red spot centers with sky-blue halos along both trout flanks
const RED_SPOTS = Object.freeze([
  [11, 12],
  [5, 13],
  [-1, 12],
  [-7, 13],
  [-13, 12],
  [-19, 12],
  [-24, 12],
  [8, 10],
  [-4, 10],
  [-16, 10],
]);

function shadeBrookTrout(x, y, z, ny = 0, nx = 0) {
  const n = scaleHash(x + 13, y + 29, z + 41);
  // Sculpted operculum gill plate
  if (z >= 16 && z <= 19 && Math.abs(nx) > 0.72 && ny < 0.35) {
    return z === 16 ? PALETTE.gillCleft : PALETTE.gillPlate;
  }
  // Warm golden-peach & cream ventral belly
  if (ny < -0.52) return n > 0.50 ? PALETTE.bellyCream : PALETTE.bellyOrange;
  if (ny < -0.28) return n > 0.45 ? PALETTE.bellyOrange : PALETTE.flankSilver;

  // Deep olive-green marbled vermiculations across dorsal ridge
  if (ny > 0.32) {
    const vermic = Math.sin(z * 0.62 + Math.cos(x * 0.95) * 2.0 + y * 0.45);
    if (vermic > 0.56) return PALETTE.oliveVermic;
    return n > 0.55 ? PALETTE.oliveDeep : PALETTE.oliveMain;
  }

  // Signature crimson-red spots ringed by pale sky-blue halos on silver-sage flanks
  if (Math.abs(nx) > 0.62 && z > -28 && z < 15) {
    for (let i = 0; i < RED_SPOTS.length; i++) {
      const [sz, sy] = RED_SPOTS[i];
      const d = Math.hypot(z - sz, y - sy);
      if (d <= 0.85) return PALETTE.spotCrimson;
      if (d <= 1.55) return PALETTE.spotBlueHalo;
    }
  }
  return n > 0.50 ? PALETTE.flankSilver : PALETTE.flankSage;
}

function resolveActionName(action) {
  if (action === 'dash') return 'run';
  return action;
}

function _w7b_orig_buildVisual(ctx = {}) {
  const hinge = [0, 10, 23];
  const mouth = oralSculpt(troutProfile, {
    hinge,
    lip: (z) => 10.6 + 0.06 * (z - 23),
    tip: 33,
    baleen: false,
    skin: shadeBrookTrout,
    gum: PALETTE.gum,
    palate: PALETTE.palate,
    tongue: PALETTE.tongue,
  });

  // Seamless socket plugs across all continuous flexible spine & tail joints
  const plugHead = loftSocketPlug(troutProfile, 16, -1, 0.34, 3);
  const plugS1 = loftSocketPlug(troutProfile, 6, 1, 0.36, 3);
  const plugS2 = loftSocketPlug(troutProfile, -2, 1, 0.38, 3);
  const plugS3 = loftSocketPlug(troutProfile, -10, 1, 0.40, 3);
  const plugT0 = loftSocketPlug(troutProfile, -18, 1, 0.42, 3);
  const plugT1 = loftSocketPlug(troutProfile, -25, 1, 0.42, 3);
  const plugT2 = loftSocketPlug(troutProfile, -31, 1, 0.44, 3);

  const model = rig(ITEM_ID, VOXEL_SIZE_M, 'serpentine_aquatic', ctx, {
    oral: { ...mouth.meta, back: 25, tip: 31 },
    limits: TROUT_JOINT_LIMITS,
    motionProfile,
    motionFit,
    availableActions: RIG_ACTIONS,
    lodStep: 2,
  });
  {
    const _origBone = model.bone.bind(model);
    const _w13Primary = () => 'scale';
    const _w13Classify = (bn, rgb, x, y, z, dims, p) => {
      if (bn === 'head' || bn === 'jaw') {
        if (rgb === PALETTE.gillCleft || rgb === PALETTE.gum || rgb === PALETTE.palate || rgb === PALETTE.tongue) return 'skin_living';
      }
      return p;
    };
    model.bone = (boneName, parentName, pivot, dims, origin, drawFn) => {
      if (!dims || typeof drawFn !== 'function') {
        return _origBone(boneName, parentName, pivot, dims, origin, drawFn);
      }
      return _origBone(boneName, parentName, pivot, dims, origin, (g) => {
        const _p = _w13Primary(boneName);
        g.materialKeys = [_p];
        g._matIndexByKey = new Map([[_p, 1]]);
        drawFn(g);
        const [dx, dy, dz] = dims;
        const cells = g.cells;
        if (cells && typeof g._resolveMatId === 'function') {
          for (let z = 0; z < dz; z++) {
            for (let y = 0; y < dy; y++) {
              for (let x = 0; x < dx; x++) {
                const idx = x + y * dx + z * dx * dy;
                const val = cells[idx];
                if (!val || (val >>> 24) !== 1) continue;
                const rgb = val & 0xFFFFFF;
                const mk = _w13Classify(boneName, rgb, x, y, z, dims, _p);
                if (mk && mk !== _p) {
                  const mid = g._resolveMatId(mk);
                  cells[idx] = ((mid & 0xFF) << 24) | rgb;
                }
              }
            }
          }
        }
      });
    };
  }

  const part = sculptor(model);

  // 1. SPINE_0 (anterior trunk behind operculum, z = 6..16)
  part('spine_0', 'root', [0, 13, 11], [-7, 4, 1], [7, 21, 21], (draw) => {
    draw.loft(troutProfile, 6, 16, shadeBrookTrout);
    const [cyNeg, rxNeg, ryNeg] = troutProfile(6);
    const [cyPos, rxPos, ryPos] = troutProfile(16);
    const capLen = 3;
    draw.loft((z) => {
      const t = Math.max(0, Math.min(1, (6 - z) / capLen));
      const k = Math.sqrt(Math.max(0, 1 - t * t)) * 0.94;
      return [cyNeg, rxNeg * k, ryNeg * k];
    }, 6 - capLen, 5, shadeBrookTrout);
    draw.loft((z) => {
      const t = Math.max(0, Math.min(1, (z - 16) / capLen));
      const k = Math.sqrt(Math.max(0, 1 - t * t)) * 0.94;
      return [cyPos, rxPos * k, ryPos * k];
    }, 17, 16 + capLen, shadeBrookTrout);
  });

  // 2. HEAD (operculum gill covers, golden eyes, vermiculated crown, upper snapping jaw)
  partMat(model.bone, 'head', 'spine_0', [0, 13, 16], [-7, 5, 10], [7, 20, 35], (draw) => {
    plugHead.draw(draw.loft, PALETTE.oliveDeep);
    draw.loft(troutProfile, 16, 33, (x, y, z, v, u, depth) => {
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      if (c === mouth.meta.throat || c === PALETTE.palate || c === PALETTE.gum) {
        return shadeBrookTrout(x, y, z, v, u);
      }
      return c;
    });

    // Option B micro-recessed golden trout eyes (cornea at |x|=3 behind protruding |x|=4 brow rim)
    for (const s of [-1, 1]) {
      const ex = s * 4;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dz = -1; dz <= 1; dz++) {
          draw.clear(s * 5, 13 + dy, 24 + dz);
          draw.clear(ex, 13 + dy, 24 + dz);
          draw.point(s * 2, 13 + dy, 24 + dz, PALETTE.eyePupil);
          const col = dy === 0 && dz === 0
            ? PALETTE.eyePupil
            : dy === 1 && dz === 1
              ? PALETTE.eyeGlint
              : PALETTE.eyeGold;
          draw.point(s * 3, 13 + dy, 24 + dz, col, 'eye_cornea');
        }
      }
      for (let dz = -1; dz <= 1; dz++) {
        for (let dy = 2; dy <= 3; dy++) {
          draw.point(ex, 13 + dy, 24 + dz, 0x3c5236, 'eyelid_skin');
          draw.point(s * 3, 13 + dy, 24 + dz, 0x3c5236, 'eyelid_skin');
        }
      }
    }
    // Interior-only sealed throat bulkhead (z = 23) & enclosed vaulted upper palate (z = 27..28)
    for (let x = -2; x <= 2; x++) {
      for (let y = 8; y <= 12; y++) draw.point(x, y, 23, mouth.meta.throat);
      draw.point(x, 7, 23, PALETTE.bellyCream);
    }
    for (const s of [-1, 1]) {
      for (let y = 8; y <= 12; y++) draw.point(s * 3, y, 23, shadeBrookTrout(s * 3, y, 23, 0, s));
    }
    for (let z = 27; z <= 28; z++) {
      for (let y = 5; y < 13; y++) draw.clear(0, y, z);
      draw.point(0, 13, z, mouth.meta.palate);
      draw.point(0, 14, z, shadeBrookTrout(0, 14, z, 0.8, 0));
      for (const s of [-1, 1]) {
        for (let y = 5; y < 11; y++) draw.clear(s, y, z);
        for (let y = 11; y <= 13; y++) draw.point(s, y, z, shadeBrookTrout(s, y, z, 0.2, s * 0.4));
        for (let y = 5; y < 10; y++) draw.clear(s * 2, y, z);
        for (let y = 10; y <= 13; y++) draw.point(s * 2, y, z, shadeBrookTrout(s * 2, y, z, 0.0, s * 0.6));
      }
    }
    draw.point(0, 13, 29, shadeBrookTrout(0, 13, 29, 0.7, 0));
  });

  // 3. JAW (articulated snapping lower trout jaw via oralSculpt)
  partMat(model.bone, 'jaw', 'head', hinge, [-4, 6, 24], [4, 14, 34], (draw) => {
    draw.loft(troutProfile, 24, 32, (x, y, z, v, u, depth) => {
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      if (c === PALETTE.tongue || c === PALETTE.gum) return shadeBrookTrout(x, y, z, v, u);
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

  // 4-5. PAIRED PECTORAL FINS (`fin_L`, `fin_R`) — orange-red with crisp white-black leading edge
  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    const xLo = s < 0 ? -14 : 1;
    const xHi = s < 0 ? -1 : 14;
    part(`fin_${tag}`, 'spine_0', [s * 5, 8, 13], [xLo, 3, 2], [xHi, 12, 16], (draw) => {
      draw.rod([[s * 2.5, 9.2, 12.5, 2.0], [s * 5.2, 8.2, 13.0, 1.5]], PALETTE.finOrangeRed);
      for (let i = 0; i <= 7; i++) {
        const t = i / 7;
        const x = s * (5 + i);
        const y = Math.round(8.2 - t * 2.8);
        const zLead = Math.round(13.5 - t * 3.0);
        const chord = Math.max(2, Math.round(5.0 - Math.abs(t - 0.45) * 3.8));
        for (let dz = 0; dz <= chord; dz++) {
          const z = zLead - dz;
          const col = dz === 0
            ? PALETTE.finWhiteEdge
            : dz === 1
              ? PALETTE.finBlackBar
              : dz === chord
                ? PALETTE.finRusset
                : PALETTE.finOrangeRed;
          draw.point(x, y, z, col);
        }
      }
    });
  }

  // 6. SPINE_1 (anterior mid-body, z = -2..6)
  part('spine_1', 'spine_0', [0, 13, 6], [-7, 4, -7], [7, 21, 13], (draw) => {
    plugS1.draw(draw.loft, PALETTE.oliveDeep);
    draw.loft(troutProfile, -2, 6, shadeBrookTrout);
    const [cyNeg, rxNeg, ryNeg] = troutProfile(-2);
    const capLen = 3;
    draw.loft((z) => {
      const t = Math.max(0, Math.min(1, (-2 - z) / capLen));
      const k = Math.sqrt(Math.max(0, 1 - t * t)) * 0.94;
      return [cyNeg, rxNeg * k, ryNeg * k];
    }, -2 - capLen, -3, shadeBrookTrout);
  });

  // 7. DORSAL FIN (`dorsal_fin`, olive vermiculated brook-trout dorsal crest)
  part('dorsal_fin', 'spine_1', [0, 19, 4], [-2, 16, -10], [2, 28, 6], (draw) => {
    for (let z = -8; z <= 4; z++) {
      const t = (4 - z) / 12;
      const height = Math.max(2, Math.round(5.8 * Math.sin(Math.min(1, t * 1.1) * Math.PI * 0.78) + 1.5));
      const [cy, , ry] = troutProfile(z);
      const baseY = Math.floor(cy + ry) - 1;
      for (let dy = 0; dy <= height; dy++) {
        const col = z === 4
          ? PALETTE.finWhiteEdge
          : z === 3
            ? PALETTE.finBlackBar
            : (z + dy * 2) % 3 === 0
              ? PALETTE.dorsalSpot
              : PALETTE.dorsalOlive;
        draw.point(0, baseY + dy, z, col);
      }
    }
  });

  // 8-9. PAIRED VENTRAL PELVIC FINS (`pelvic_L`, `pelvic_R`) — tricolor white/black/orange-red, grounded at y = 0
  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    const xLo = s < 0 ? -9 : 0;
    const xHi = s < 0 ? 0 : 9;
    part(`pelvic_${tag}`, 'spine_1', [s * 2, 6, 1], [xLo, 0, -8], [xHi, 11, 3], (draw) => {
      draw.rod([[s * 1.2, 8.5, 0.5, 1.9], [s * 2.2, 5.2, 0.5, 1.4]], PALETTE.finOrangeRed);
      for (let i = 0; i <= 5; i++) {
        const t = i / 5;
        const x = s * Math.round(2.0 + t * 4.2);
        const y = Math.max(0, Math.round(5.2 - t * 5.2));
        const chord = Math.max(2, Math.round(4.6 - t * 1.6));
        for (let dz = 0; dz <= chord; dz++) {
          const z = 1 - Math.round(t * 2.2) - dz;
          const col = dz === 0
            ? PALETTE.finWhiteEdge
            : dz === 1
              ? PALETTE.finBlackBar
              : PALETTE.finOrangeRed;
          draw.point(x, y, z, col);
        }
      }
    });
  }

  // 10. SPINE_2 (mid-posterior body, z = -10..-2)
  part('spine_2', 'spine_1', [0, 13, -2], [-6, 4, -12], [6, 20, 5], (draw) => {
    plugS2.draw(draw.loft, PALETTE.oliveDeep);
    draw.loft(troutProfile, -10, -2, shadeBrookTrout);
  });

  // 11. SPINE_3 (posterior flank + tricolor ventral anal fin, z = -18..-10)
  part('spine_3', 'spine_2', [0, 12, -10], [-5, 1, -20], [5, 20, -4], (draw) => {
    plugS3.draw(draw.loft, PALETTE.oliveDeep);
    draw.loft(troutProfile, -18, -10, shadeBrookTrout);

    // Signature brook trout ventral anal fin (white-black leading edge + orange-red body)
    for (let z = -18; z <= -11; z++) {
      const t = (-11 - z) / 7;
      const h = Math.round(2.6 + Math.sin(t * Math.PI * 0.82) * 3.0);
      const [cy, , ry] = troutProfile(z);
      const botY = Math.ceil(cy - ry);
      for (let dy = 0; dy <= h; dy++) {
        const y = Math.max(1, botY - dy);
        const col = z === -11
          ? PALETTE.finWhiteEdge
          : z === -12
            ? PALETTE.finBlackBar
            : dy === h
              ? PALETTE.finRusset
              : PALETTE.finOrangeRed;
        draw.point(0, y, z, col);
      }
    }
  });

  // 12. TAIL_0 (anterior caudal peduncle, z = -25..-18)
  part('tail_0', 'spine_3', [0, 12, -18], [-5, 6, -27], [5, 19, -12], (draw) => {
    plugT0.draw(draw.loft, PALETTE.oliveDeep);
    draw.loft(troutProfile, -25, -18, shadeBrookTrout);
  });

  // 13. DEDICATED SALMONID ADIPOSE FIN (`adipose_fin`, parented to `tail_0`)
  part('adipose_fin', 'tail_0', [0, 16, -21], [-2, 14, -27], [2, 21, -19], (draw) => {
    for (let z = -25; z <= -20; z++) {
      const t = (-20 - z) / 5;
      const h = Math.max(1, Math.round(2.4 + Math.sin(t * Math.PI) * 1.4));
      const [cy, , ry] = troutProfile(z);
      const topY = Math.floor(cy + ry) - 1;
      for (let dy = 0; dy <= h; dy++) {
        const col = dy === h ? PALETTE.oliveDeep : PALETTE.oliveVermic;
        draw.point(0, topY + dy, z, col);
      }
    }
  });

  // 14. TAIL_1 (muscular salmonid caudal peduncle base, z = -31..-25)
  part('tail_1', 'tail_0', [0, 12, -25], [-4, 7, -33], [4, 17, -19], (draw) => {
    plugT1.draw(draw.loft, PALETTE.oliveDeep);
    draw.loft(troutProfile, -31, -25, shadeBrookTrout);
  });

  // 15. TAIL_2 (slightly concave squared-off brook trout caudal tail fin, z = -43..-31)
  part('tail_2', 'tail_1', [0, 12, -31], [-4, 1, -45], [4, 24, -25], (draw) => {
    plugT2.draw(draw.loft, PALETTE.oliveDeep);
    draw.loft(troutProfile, -34, -31, shadeBrookTrout);

    // Classic brook trout "squaretail" (微凹方尾鳍): broad squared profile with subtle center indent
    for (let z = -43; z <= -31; z++) {
      const t = (-31 - z) / 12;
      const halfY = Math.round(2.2 + t * 8.2);
      for (let dy = -halfY; dy <= halfY; dy++) {
        const ay = Math.abs(dy) / Math.max(1, halfY);
        if (z < -43 + 1.8 * (1 - ay)) continue; // shallow concave squaretail curve
        const y = 12 + dy;
        if (y < 1) continue;
        const isEdge = Math.abs(dy) >= halfY - 1;
        const isBar = (z + Math.abs(dy)) % 3 === 0;
        const col = isEdge
          ? PALETTE.tailWarmEdge
          : isBar
            ? PALETTE.tailDarkBar
            : PALETTE.tailOlive;
        draw.point(0, y, z, col);
      }
    }
  });

  const handle = model.complete();
  const baseAnimate = handle.animate.bind(handle);
  handle.animate = (timeSec, action = 'idle', dtSec) => {
    const res = baseAnimate(timeSec, resolveActionName(action), dtSec);
    const s0 = handle.joints?.spine_0;
    if (s0 && s0.position && s0.pivotLocal && s0.position.y < s0.pivotLocal.y - 0.012) {
      s0.position.y = s0.pivotLocal.y - 0.012;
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
  min: Object.freeze({ x: -0.065, y: 0, z: -0.20 }),
  max: Object.freeze({ x: 0.065, y: 0.13, z: 0.16 }),
});

const DEFAULT_COLLIDER = Object.freeze({
  type: 'capsule',
  radius: 0.065,
  height: 0.34,
  center: Object.freeze({ x: 0, y: 0.065, z: -0.02 }),
});

function _w7b_orig_createInstance() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ITEM_ID,
    name: '红点溪鳟',
    nameEn: 'Red-Spotted Mountain Brook Trout',
    lore: '栖息于富氧高寒山溪乱石急流中的冷水鳟鱼，深橄榄绿大理石虫纹背脊配银绿体侧与蓝晕朱红圆斑，胸腹臀鳍镶白黑前缘，具独立脂鳍与微凹方尾。',
    icon: `icon_${ITEM_ID}`,
    tags: [
      'flora',
      'fauna',
      'aquatic',
      'fish',
      'brook_trout',
      'stream',
      'slow_life',
    ],
    rigCategory: 'serpentine_aquatic',
    sizeTier: 'tiny_critter',
    bodySizeM: 0.31,
    voxelSize: VOXEL_SIZE_M,
    habitatMedium: 'amphibious',
    dietType: 'predator',
    enforcePlainNaming: true,
  });
}

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  id: ITEM_ID,
  i18nKey: `pack.c7_slow_life.${ITEM_ID}.name`,
  i18nLoreKey: `pack.c7_slow_life.${ITEM_ID}.lore`,
  name: '红点溪鳟',
  nameEn: 'Red-Spotted Mountain Brook Trout',
  lore: '栖息于富氧高寒山溪乱石急流中的冷水鳟鱼，深橄榄绿大理石虫纹背脊配银绿体侧与蓝晕朱红圆斑，胸腹臀鳍镶白黑前缘，具独立脂鳍与微凹方尾。',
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
    'brook_trout',
    'stream',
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
    sizeTier: 'tiny_critter',
    bodySizeM: 0.31,
    withersHeightM: 0.12,
    shoulderHeightM: 0.12,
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
