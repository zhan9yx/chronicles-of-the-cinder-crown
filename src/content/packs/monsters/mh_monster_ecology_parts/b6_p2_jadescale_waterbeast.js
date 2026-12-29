
function _semWrapRigBones(rigObj, bonePrimaryFn, hexTable, overrideFn) {
  if (!rigObj || typeof rigObj.bone !== 'function') return rigObj;
  const _origBone = rigObj.bone.bind(rigObj);
  rigObj.bone = (bName, parent, origin, dims, anchor, sculptFn) => !sculptFn ? _origBone(bName, parent, origin, dims, anchor, sculptFn) : _origBone(
    bName, parent, origin, dims, anchor,
    (g, ...rest) => {
      const bn = String(bName || '');
      const primary = bonePrimaryFn(bn);
      if (g && Array.isArray(g.materialKeys)) {
        g.materialKeys = [primary];
        g._matIndexByKey = new Map([[primary, 1]]);
      }
      const out = sculptFn(g, ...rest);
      if (g && g.cells && typeof g._resolveMatId === 'function') {
        for (let i = 0; i < g.cells.length; i += 1) {
          const v = g.cells[i];
          if ((v >>> 24) !== 1) continue;
          const rgb = v & 0xFFFFFF;
          let mk = overrideFn ? overrideFn(bn, rgb) : null;
          if (!mk) {
            let bestDist = Infinity;
            mk = primary;
            const r = (rgb >> 16) & 255, gr = (rgb >> 8) & 255, b = rgb & 255;
            for (let j = 0; j < hexTable.length; j += 1) {
              const hx = hexTable[j][0];
              const dr = r - ((hx >> 16) & 255);
              const dg = gr - ((hx >> 8) & 255);
              const db = b - (hx & 255);
              const d = dr * dr + dg * dg + db * db;
              if (d < bestDist) {
                bestDist = d;
                mk = hexTable[j][1];
              }
            }
          }
          if (mk === 'eye_cornea' || mk === 'eyelid_skin') continue;
          if (mk && mk !== primary) {
            g.cells[i] = ((g._resolveMatId(mk) & 0xFF) << 24) | rgb;
          }
        }
      }
      return out;
    }
  );
  return rigObj;
}

/**
 * @file src/content/packs/monsters/mh_monster_ecology_parts/b6_p2_jadescale_waterbeast.js
 * S5 Phase 2 (Wave P2F29 / Seat neon02) standalone V3.2 monster ecology module:
 * `c6_mhe_jadescale_waterbeast` (pack_c6_mh_monster_ecology_parts).
 *
 * Jadescale Marsh Waterbeast (large amphibious leviathan monster) V3.2 sculpt:
 * - Elongated emerald-jade scaled amphibious torso with glossy jade dorsal ridges,
 *   pale cream-ochre ventral armor, and thick porous pale-yellow spongy water-retaining
 *   mane ruff wrapping the neck and shoulders (`spine_2`, `spine_3`).
 * - Long crocodilian-leviathan head (`head`) and fanged articulated jaw (`jaw`)
 *   sculpted via `OralSculpt` (`oral: mouth.meta`) with conical ivory teeth and
 *   amber-slit predator eyes.
 * - Continuous multi-segment flexible spine (`spine_0..spine_3`) and 4-segment
 *   fin-crested swimming tail (`tail_0..tail_3`) with seamless `loftSocketPlug`
 *   overlaps, plus four sturdy amphibious limbs ending in broad webbed clawed paws
 *   (`paw_{FL,FR,BL,BR}`) grounded flush at `y = 0`.
 * - Calibrated `JointConstraints`, `motionFit` (`preset: 'heavy'`), dual LOD
 *   (`LOD0` / `LOD1`), and full terrestrial + aquatic animations (`idle`, `walk`, `run`,
 *   `swim`, `dive`, `surface`, `prowl`, `roar`, `attack`, `special`).
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, loftSocketPlug, loftAnatomical } from '../../../../core/creature_motion/AnatomyLoft.js';
import { sculptor } from '../../../../core/creature_motion/AnatomyLoft.js';
import { coatFlowRelief } from '../../../../core/creature_motion/AnatomicalSections.js';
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
  clade: "aquatic_swimmer",
  archetype: "aquatic_swimmer",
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
      eyelidHex: "#3f525c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.1,
      eyeGlowHex: "#f2ca52",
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
        -0.084,
        0.056,
        0.14
      ],
      "max": [
        -0.056,
        0.112,
        0.196
      ]
    },
    "center": [
      -0.07,
      0.084,
      0.168
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.028,
    "pupilShape": "Round",
    "irisHex": "#f2ca52",
    "eyelidHex": 3580796,
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f2ca52",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.084,
        0.056,
        0.14
      ],
      "max": [
        0.112,
        0.112,
        0.196
      ]
    },
    "center": [
      0.098,
      0.084,
      0.168
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.028,
    "pupilShape": "Round",
    "irisHex": "#f2ca52",
    "eyelidHex": 3580796,
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f2ca52",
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


export const ITEM_ID = 'c6_mhe_jadescale_waterbeast';
export const PACK_ID = 'pack_c6_mh_monster_ecology_parts';
export const VOXEL_SIZE_M = 0.028;

export const availableActions = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'swim',
  'dive',
  'surface',
  'roar',
  'attack',
  'special',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_tail_sweep',
  'attack_charge',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({ pupilShape: 'Round', nocturnalDilate: 0.3, nightGlow: 0.15, moodTint: 'natural_amber' });

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.112, 0.028, 0.112]),
      max: Object.freeze([-0.056, 0.14, 0.224]),
    }),
    center: Object.freeze([-0.084, 0.084, 0.168]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.028,
    pupilShape: 'Round',
    irisHex: 0xf0ad29,
    eyelidHex: 0x36a37c,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.084, 0.028, 0.112]),
      max: Object.freeze([0.14, 0.14, 0.224]),
    }),
    center: Object.freeze([0.112, 0.084, 0.168]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.028,
    pupilShape: 'Round',
    irisHex: 0xf0ad29,
    eyelidHex: 0x36a37c,
    nocturnal: false,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;

export const motionProfile = Object.freeze({
  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 1.45,
  tailLag: 0.78,
  sway: 0.10,
  counter: 0.08,
  breathHz: 0.40,
  breath: 0.008,
  curiosity: 0.18,
  jawOpen: 0.56,
  availableActions,
  intelligenceTier: 'Low',
  attackStyle: 'tail_whip',
  emergentActions: Object.freeze(['sun_bask', 'tail_swish', 'doze', 'sleep', 'flee_panic']),
  anatomicalPreset: 'heavy',
  bendSign: 1,
  eyeProfile: EYE_PROFILE,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Broad webbed amphibious paws have ankle/wrist pivots at y = 4 voxels; soles sit flush at y = 0.
export const motionFit = Object.freeze({
  version: 1,
  preset: 'heavy',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'paw_FL']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 1 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'paw_FR']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 1 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'paw_BL']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 1 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'paw_BR']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 1 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([]),
});

const WATERBEAST_JOINT_LIMITS = Object.freeze({
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [-1.1, 0], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [-1.1, 0], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [0, 1.25], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [0, 1.25], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  head: jointLimits('head', false, { rx: [-0.26, 0.26], ry: [-0.34, 0.34], rz: [-0.16, 0.16], bend: 0.32 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.58], ry: [0, 0], rz: [0, 0] }),
  spine_1: jointLimits('spine_1', false, { rx: [-0.18, 0.18], ry: [-0.28, 0.28], rz: [-0.14, 0.14], bend: 0.30 }),
  spine_2: jointLimits('spine_2', false, { rx: [-0.18, 0.18], ry: [-0.30, 0.30], rz: [-0.14, 0.14], bend: 0.32 }),
  spine_3: jointLimits('spine_3', false, { rx: [-0.22, 0.22], ry: [-0.34, 0.34], rz: [-0.16, 0.16], bend: 0.36 }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.22, 0.22], ry: [-0.42, 0.42], rz: [-0.18, 0.18], bend: 0.44 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.24, 0.24], ry: [-0.48, 0.48], rz: [-0.20, 0.20], bend: 0.50 }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.26, 0.26], ry: [-0.54, 0.54], rz: [-0.22, 0.22], bend: 0.56 }),
  tail_3: jointLimits('tail_3', false, { rx: [-0.28, 0.28], ry: [-0.60, 0.60], rz: [-0.24, 0.24], bend: 0.62 }),
});

const PALETTE = Object.freeze({
  jadeDeep: 0x165947,
  jadeMain: 0x227d60,
  jadeBright: 0x36a37c,
  tealHighlight: 0x52c7a4,
  scaleDark: 0x0f3d31,
  bellyCream: 0xe6e0b8,
  bellyOchre: 0xcfc493,
  spongeBright: 0xf7e38d,
  spongeMain: 0xe8cc68,
  spongePore: 0xb89639,
  spongeDeep: 0x99792a,
  finMembrane: 0x45b899,
  finRay: 0x1a634f,
  finEdge: 0x7ce6c4,
  webTeal: 0x3b8f74,
  clawDark: 0x2e2a24,
  clawTip: 0x5c5446,
  toothIvory: 0xf4efe2,
  eyeAmber: 0xf0ad29,
  eyeSlit: 0x14120e,
  gum: 0x2e2420,
  palate: 0x7d3640,
  tongue: 0xc46872,
});

function scaleHash(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Elongated amphibious leviathan profile: paddle tail tip (-54) -> torso -> spongy ruff -> crocodilian snout (+42).
const beastProfile = axialProfile([
  [-54, 10.5, 0.9, 1.4],
  [-44, 11.2, 1.8, 2.5],
  [-34, 12.0, 3.0, 3.8],
  [-24, 12.8, 4.4, 5.2],
  [-14, 13.6, 6.2, 6.4],
  [-4, 14.0, 7.2, 6.8],
  [6, 14.4, 7.8, 7.2],
  [16, 15.2, 7.2, 6.8],
  [24, 16.4, 5.4, 5.2],
  [30, 16.6, 4.8, 4.4],
  [36, 15.6, 3.6, 3.0],
  [42, 14.8, 2.2, 2.0],
]);

function shadeJadeHide(x, y, z, ny = 0, nx = 0) {
  const n = scaleHash(x + 11, y + 23, z + 37);
  // Pale cream-ochre segmented ventral belly
  if (ny < -0.42) {
    return (z % 3 === 0) ? PALETTE.bellyOchre : PALETTE.bellyCream;
  }
  // Glossy emerald-jade dorsal scute ridge
  if (ny > 0.55) {
    if (Math.abs(x) <= 1 && (z % 2 === 0)) return PALETTE.tealHighlight;
    return n > 0.52 ? PALETTE.jadeDeep : PALETTE.jadeMain;
  }
  // Lateral jade scale shimmer
  if (Math.abs(nx) > 0.65 && (z + y) % 4 === 0) return PALETTE.jadeBright;
  return n > 0.54 ? PALETTE.jadeMain : PALETTE.scaleDark;
}

function shadeSpongeMane(x, y, z) {
  const n = scaleHash(x + 19, y + 31, z + 43);
  // Porous water-retaining yellow sponge dimples
  if (n > 0.80) return PALETTE.spongePore;
  if (n > 0.66) return PALETTE.spongeDeep;
  return n > 0.34 ? PALETTE.spongeMain : PALETTE.spongeBright;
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

function sculptWebbedAmphibiousPaw(draw, wx, wz) {
  // Thick ankle cuff & scaly palm resting at y = 1..4
  fillEllipsoid(draw, wx, 2.8, wz + 0.5, 3.4, 2.2, 3.6, shadeJadeHide);
  // Flat webbed palm pad flush at y = 0..1
  for (let z = wz - 2; z <= wz + 4; z++) {
    for (let x = wx - 3; x <= wx + 3; x++) {
      draw.point(x, 0, z, PALETTE.webTeal);
      draw.point(x, 1, z, PALETTE.jadeDeep);
    }
  }
  // Four splayed clawed toes connected by olive-teal swimming webbing at y = 0
  const toeXs = [-3, -1, 1, 3];
  for (const dx of toeXs) {
    const zLen = Math.abs(dx) === 3 ? 5 : 6;
    for (let dz = 2; dz <= zLen; dz++) {
      const isClaw = dz === zLen;
      draw.point(wx + dx, 0, wz + dz, isClaw ? PALETTE.clawTip : PALETTE.jadeMain);
      if (!isClaw && dz <= zLen - 1) draw.point(wx + dx, 1, wz + dz, PALETTE.jadeBright);
    }
    // Webbing membrane between adjacent toes at y = 0
    if (dx < 3) {
      for (let dz = 2; dz <= 4; dz++) {
        draw.point(wx + dx + 1, 0, wz + dz, PALETTE.webTeal);
      }
    }
  }
}

function _w8aOrig_buildVisual(ctx = {}) {
  const hinge = [0, 15, 29];
  const mouth = oralSculpt(beastProfile, {
    hinge,
    lip: (z) => 15.2 - Math.max(0, z - 29) * 0.06,
    tip: 42,
    baleen: false,
    skin: shadeJadeHide,
    gum: PALETTE.gum,
    palate: PALETTE.palate,
    tongue: PALETTE.tongue,
  });

  // Seamless socket plugs across all continuous flexible spine & tail joints
  const plugS1 = loftSocketPlug(beastProfile, -4, -1, 0.34, 3);
  const plugS2 = loftSocketPlug(beastProfile, 6, -1, 0.34, 3);
  const plugS3 = loftSocketPlug(beastProfile, 16, -1, 0.34, 3);
  const plugHead = loftSocketPlug(beastProfile, 26, -1, 0.34, 3);
  const plugT0 = loftSocketPlug(beastProfile, -14, 1, 0.36, 3);
  const plugT1 = loftSocketPlug(beastProfile, -24, 1, 0.38, 3);
  const plugT2 = loftSocketPlug(beastProfile, -34, 1, 0.40, 3);
  const plugT3 = loftSocketPlug(beastProfile, -44, 1, 0.42, 3);

  const model = rig(ITEM_ID, VOXEL_SIZE_M, 'quadruped', ctx, {
    oral: { ...mouth.meta, back: 31, tip: 38 },
    limits: WATERBEAST_JOINT_LIMITS,
    motionProfile,
    motionFit,
    availableActions,
    lodStep: 2,
  });
  _semWrapRigBones(model, (b) => 'scale', [[0x165947, 'scale'], [0x227d60, 'scale'], [0x36a37c, 'scale'], [0x52c7a4, 'scale'], [0x0f3d31, 'scale'], [0xe6e0b8, 'scale'], [0xcfc493, 'scale'], [0x45b899, 'scale'], [0x1a634f, 'scale'], [0x7ce6c4, 'scale'], [0x3b8f74, 'scale'], [0xf7e38d, 'skin_living'], [0xe8cc68, 'skin_living'], [0xb89639, 'skin_living'], [0x99792a, 'skin_living'], [0x2e2a24, 'plaster'], [0x5c5446, 'plaster'], [0xf4efe2, 'plaster'], [0x2e2420, 'skin_living'], [0x7d3640, 'skin_living'], [0xc46872, 'skin_living']], null);

  const part = sculptor(model);
  const partEye = (name, parent, pivot, lo, hi, fn) =>
    model.bone(name, parent, pivot, lo.map((n, i) => hi[i] - n + 1), pivot.map((v, i) => v - lo[i]), (g) => {
      const rawPart = sculptor({ bone: (_n, _p, _pv, _d, _lp, inner) => { if (typeof inner === 'function') inner(g); } });
      const setMat = (x, y, z, col, mat) => {
        const c = typeof col === 'function' ? col(x, y, z) : col;
        const ix = Math.round(x) - lo[0];
        const iy = Math.round(y) - lo[1];
        const iz = Math.round(z) - lo[2];
        if (ix >= 0 && iy >= 0 && iz >= 0 && ix <= hi[0] - lo[0] && iy <= hi[1] - lo[1] && iz <= hi[2] - lo[2]) {
          if (!c) g.clear(ix, iy, iz);
          else g.set(ix, iy, iz, c, mat);
        }
      };
      rawPart(name, parent, pivot, lo, hi, (ops) => fn(ops, setMat));
    });

  const JADE_RELIEF = (x, y, z) => coatFlowRelief(x, y, z, 0.45, 0.17, 73);
  const JADE_LANDMARKS = [
    { mirror: true, x: 6.2, y: 15.5, z: -9, rx: 4.5, ry: 4.8, rz: 6.0, weight: 0.72 },
    { mirror: true, x: 7.5, y: 16.5, z: 10, rx: 5.0, ry: 5.5, rz: 6.5, weight: 0.85 },
    { mirror: false, x: 0, y: 20.5, z: 1, rx: 3.5, ry: 2.5, rz: 10.0, weight: 0.48 },
  ];
  // 1. SPINE_0 (posterior hip/pelvis trunk, parented to root, z = -14..-4)
  part('spine_0', 'root', [0, 14, -9], [-10, 5, -16], [10, 24, -2], (draw) => {
    loftAnatomical(draw.point, beastProfile, -14, -4, shadeJadeHide, { relief: JADE_RELIEF, landmarks: JADE_LANDMARKS, maxReliefPad: 2.0 });
  });

  // 2. SPINE_1 (mid-torso with emerald dorsal crest, z = -4..6)
  part('spine_1', 'spine_0', [0, 14, -4], [-11, 5, -10], [11, 25, 8], (draw) => {
    plugS1.draw(draw.loft, PALETTE.jadeDeep);
    loftAnatomical(draw.point, beastProfile, -4, 6, shadeJadeHide, { relief: JADE_RELIEF, landmarks: JADE_LANDMARKS, maxReliefPad: 2.0 });
    // Low emerald dorsal crest spikes along mid-back
    for (let z = -3; z <= 5; z += 2) {
      draw.point(0, 22, z, PALETTE.tealHighlight);
      draw.point(0, 21, z, PALETTE.jadeBright);
    }
  });

  // 3. SPINE_2 (broad chest/shoulders with rear spongy yellow water-mane lobes, z = 6..16)
  part('spine_2', 'spine_1', [0, 15, 6], [-14, 5, 0], [14, 28, 19], (draw) => {
    plugS2.draw(draw.loft, PALETTE.jadeDeep);
    loftAnatomical(draw.point, beastProfile, 6, 16, shadeJadeHide, { relief: JADE_RELIEF, landmarks: JADE_LANDMARKS, maxReliefPad: 2.0 });
    // Rear shoulder spongy yellow water-retaining lobes wrapping upper back & sides
    for (const s of [-1, 1]) {
      fillEllipsoid(draw, s * 8.2, 16.5, 14.2, 4.2, 5.2, 4.6, shadeSpongeMane);
      fillEllipsoid(draw, s * 5.2, 21.4, 14.8, 3.8, 4.0, 4.2, shadeSpongeMane);
    }
    fillEllipsoid(draw, 0, 22.8, 14.5, 4.6, 3.6, 4.4, shadeSpongeMane);
  });

  // 4. SPINE_3 (neck completely framed by iconic thick pale-yellow spongy water-mane ruff, z = 16..26)
  part('spine_3', 'spine_2', [0, 16, 16], [-14, 7, 10], [14, 29, 28], (draw) => {
    plugS3.draw(draw.loft, PALETTE.jadeDeep);
    loftAnatomical(draw.point, beastProfile, 16, 26, shadeJadeHide, { relief: JADE_RELIEF, maxReliefPad: 1.5 });
    // Iconic Royal-Ludroth-style puffy porous yellow sponge collar (7 radial sponge cushions)
    for (let i = 0; i < 7; i++) {
      const ang = -Math.PI * 0.12 + (i / 6) * Math.PI * 1.24; // wraps sides and over top of neck
      const mx = Math.cos(ang) * 8.4;
      const my = 16.8 + Math.sin(ang) * 7.6;
      const mz = 21.0 + (i % 2 === 0 ? 1.2 : -1.0);
      fillEllipsoid(draw, mx, my, mz, 3.8, 3.8, 4.8, shadeSpongeMane);
    }
    // Lower chin-ruff sponge cushions under throat
    for (const s of [-1, 1]) {
      fillEllipsoid(draw, s * 5.5, 12.2, 20.5, 3.2, 2.8, 4.0, shadeSpongeMane);
    }
  });

  // 5. HEAD (long crocodilian-leviathan fanged head, golden-slit eyes, armored jade brow)
  partEye('head', 'spine_3', [0, 16, 26], [-7, 10, 20], [7, 24, 44], (draw, setMat) => {
    const isOral = (c) => c === mouth.meta.throat || c === mouth.meta.gum || c === mouth.meta.palate || c === mouth.meta.tongue;
    plugHead.draw(draw.loft, PALETTE.jadeDeep);
    draw.loft(beastProfile, 26, 42, (x, y, z, v, u, depth) => {
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      return isOral(c) ? shadeJadeHide(x, y, z, v, u) : c;
    });
    mouth.dentition(draw, true);
    // Compact interior-only throat bulkhead at z = 29 strictly enclosed inside jade skull
    for (let x = -2; x <= 2; x++) {
      for (let y = 13; y <= 17; y++) draw.point(x, y, 29, mouth.meta.throat);
      draw.point(x, 12, 29, PALETTE.jadeDeep);
    }
    for (const s of [-1, 1]) {
      for (let y = 12; y <= 17; y++) draw.point(s * 3, y, 29, PALETTE.jadeDeep);
    }
    // Vaulted interior palate (z = 33..35) strictly enclosed beneath jade snout ridge and cheek walls
    for (let z = 33; z <= 35; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const yRoof = ax === 0 ? 18 : ax === 1 ? 16 : 15;
        for (let y = 10; y < yRoof; y++) setMat(x, y, z, 0, 0);
        if (ax === 0) {
          draw.point(0, yRoof, z, mouth.meta.palate);
          draw.point(0, yRoof + 1, z, PALETTE.jadeDeep);
        } else {
          for (let y = yRoof; y <= 18; y++) draw.point(x, y, z, PALETTE.jadeDeep);
        }
      }
    }
    for (let z = 36; z <= 38; z++) {
      draw.point(0, 18, z, PALETTE.jadeDeep);
    }

    // Armored jade supraorbital brow ridges & amber-slit predator eyes
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 3.6, 20.4, 28.5, 1.3],
          [s * 3.8, 20.8, 31.5, 1.2],
          [s * 3.2, 19.6, 34.5, 1.0],
        ],
        PALETTE.jadeBright,
      );
      for (let y = 17; y <= 20; y++) {
        for (let z = 30; z <= 33; z++) {
          const isCore = y >= 18 && y <= 19 && z >= 31 && z <= 32;
          if (isCore) {
            setMat(s * 4, y, z, 0, 0);
            const col = (y === 18 && z === 32) ? PALETTE.eyeSlit : PALETTE.eyeAmber;
            setMat(s * 3, y, z, col, 'eye_cornea');
          } else if (y === 20 || y === 17 || z === 30 || z === 33) {
            setMat(s * 3, y, z, PALETTE.jadeBright, 'eyelid_skin');
            setMat(s * 4, y, z, PALETTE.jadeBright, 'eyelid_skin');
          }
        }
      }

      // Conical ivory upper fangs protruding down along crocodilian snout
      for (let z = 32; z <= 40; z += 2) {
        const w = Math.max(1, Math.round(3.4 - (z - 32) * 0.25));
        draw.point(s * w, 14, z, PALETTE.toothIvory);
        draw.point(s * w, 13, z, PALETTE.toothIvory);
      }
      // Raised nostrils near snout tip
      draw.point(s * 1, 17, 40, PALETTE.scaleDark);
    }
  });

  // 6. JAW (articulated crocodilian lower jaw with ivory fangs via oralSculpt)
  partEye('jaw', 'head', hinge, [-5, 10, 27], [5, 17, 43], (draw, setMat) => {
    const isOral = (c) => c === mouth.meta.throat || c === mouth.meta.gum || c === mouth.meta.palate || c === mouth.meta.tongue;
    // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
    draw.rod([[-1.483, 15, 29, 1.75], [1.483, 15, 29, 1.75]], PALETTE.jadeDeep);
    draw.loft(beastProfile, 29, 41, (x, y, z, v, u, depth) => {
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      return isOral(c) ? shadeJadeHide(x, y, z, v, u) : c;
    });
    mouth.dentition(draw, false);
    // Interior-only cupped tongue trough (z = 33..35) strictly enclosed by jade chin & jaw walls
    for (let z = 33; z <= 35; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const troughY = ax === 0 ? 12 : ax === 1 ? 13 : 15;
        for (let y = troughY + 1; y <= 17; y++) setMat(x, y, z, 0, 0);
        draw.point(x, 11, z, PALETTE.jadeDeep);
        if (ax === 0) {
          draw.point(0, troughY, z, mouth.meta.tongue);
        } else {
          for (let y = 12; y <= troughY; y++) draw.point(x, y, z, PALETTE.jadeDeep);
        }
      }
    }
    for (let z = 36; z <= 38; z++) {
      draw.point(0, 12, z, PALETTE.jadeDeep);
    }

    for (const s of [-1, 1]) {
      for (let z = 33; z <= 39; z += 2) {
        const w = Math.max(1, Math.round(2.8 - (z - 33) * 0.24));
        draw.point(s * w, 15, z, PALETTE.toothIvory);
      }
    }
  });

  // 7-10. FOUR-SEGMENT FLEXIBLE SWIMMING TAIL WITH DORSAL FIN (`tail_0..tail_3`)
  part('tail_0', 'spine_0', [0, 13, -14], [-7, 6, -26], [7, 25, -8], (draw) => {
    plugT0.draw(draw.loft, PALETTE.jadeDeep);
    draw.loft(beastProfile, -24, -14, shadeJadeHide);
    for (let z = -23; z <= -15; z++) {
      const [cy, , ry] = beastProfile(z);
      const topY = Math.floor(cy + ry);
      for (let dy = 0; dy <= 3; dy++) {
        draw.point(0, topY + dy, z, dy === 3 ? PALETTE.finEdge : z % 2 === 0 ? PALETTE.finRay : PALETTE.finMembrane);
      }
    }
  });

  part('tail_1', 'tail_0', [0, 12, -24], [-6, 5, -36], [6, 25, -18], (draw) => {
    plugT1.draw(draw.loft, PALETTE.jadeDeep);
    draw.loft(beastProfile, -34, -24, shadeJadeHide);
    for (let z = -33; z <= -25; z++) {
      const [cy, , ry] = beastProfile(z);
      const topY = Math.floor(cy + ry);
      const botY = Math.ceil(cy - ry);
      for (let dy = 0; dy <= 5; dy++) {
        draw.point(0, topY + dy, z, dy === 5 ? PALETTE.finEdge : z % 2 === 0 ? PALETTE.finRay : PALETTE.finMembrane);
      }
      draw.point(0, Math.max(2, botY - 1), z, PALETTE.finMembrane);
    }
  });

  part('tail_2', 'tail_1', [0, 11, -34], [-5, 4, -46], [5, 24, -28], (draw) => {
    plugT2.draw(draw.loft, PALETTE.jadeDeep);
    draw.loft(beastProfile, -44, -34, shadeJadeHide);
    for (let z = -43; z <= -35; z++) {
      const [cy, , ry] = beastProfile(z);
      const topY = Math.floor(cy + ry);
      const botY = Math.ceil(cy - ry);
      for (let dy = 0; dy <= 6; dy++) {
        draw.point(0, topY + dy, z, dy === 6 ? PALETTE.finEdge : z % 2 === 0 ? PALETTE.finRay : PALETTE.finMembrane);
      }
      for (let dy = 1; dy <= 3; dy++) {
        draw.point(0, Math.max(2, botY - dy), z, dy === 3 ? PALETTE.finEdge : PALETTE.finMembrane);
      }
    }
  });

  part('tail_3', 'tail_2', [0, 11, -44], [-4, 4, -58], [4, 22, -38], (draw) => {
    plugT3.draw(draw.loft, PALETTE.jadeDeep);
    draw.loft(beastProfile, -54, -44, shadeJadeHide);
    // Broad undulating emerald-teal swimming tail paddle blade
    for (let z = -56; z <= -45; z++) {
      const t = (-45 - z) / 11;
      const halfY = Math.max(1, Math.round(5.5 * Math.sin(Math.min(1, t * 0.92 + 0.08) * Math.PI) + 1.5));
      for (let dy = -halfY; dy <= halfY; dy++) {
        const y = 11 + dy;
        if (y < 2) continue;
        const isEdge = Math.abs(dy) >= halfY - 1;
        const col = isEdge ? PALETTE.finEdge : (z % 2 === 0 ? PALETTE.finRay : PALETTE.finMembrane);
        draw.point(0, y, z, col);
      }
    }
  });

  // 11-22. FOUR STURDY AMPHIBIOUS WEBBED LIMBS (FL, FR, BL, BR) grounded flush at y = 0
  const limbs = [
    { id: 'FL', s: -1, parent: 'spine_2', hipZ: 11, midZ: 9, pawZ: 13 },
    { id: 'FR', s: 1, parent: 'spine_2', hipZ: 11, midZ: 9, pawZ: 13 },
    { id: 'BL', s: -1, parent: 'spine_0', hipZ: -9, midZ: -12, pawZ: -8 },
    { id: 'BR', s: 1, parent: 'spine_0', hipZ: -9, midZ: -12, pawZ: -8 },
  ];

  for (const { id, s, parent, hipZ, midZ, pawZ } of limbs) {
    const hipX = s * 8;
    const midX = s * 11;
    const pawX = s * 11;

    // Upper sprawling amphibious thigh/humerus
    part(
      `leg_${id}_upper`,
      parent,
      [hipX, 12, hipZ],
      [Math.min(hipX, midX) - 5, 5, Math.min(hipZ, midZ) - 5],
      [Math.max(hipX, midX) + 5, 17, Math.max(hipZ, midZ) + 5],
      (draw) => {
        draw.rod(
          [
            [hipX, 13.0, hipZ, 3.6],
            [(hipX + midX) * 0.5, 10.6, (hipZ + midZ) * 0.5, 3.1],
            [midX, 8.6, midZ, 2.7],
          ],
          shadeJadeHide,
        );
      },
    );

    // Lower sturdy forearm/shin angling forward to wrist/ankle above y = 4
    part(
      `leg_${id}_lower`,
      `leg_${id}_upper`,
      [midX, 8, midZ],
      [Math.min(midX, pawX) - 4, 3, Math.min(midZ, pawZ) - 4],
      [Math.max(midX, pawX) + 4, 12, Math.max(midZ, pawZ) + 4],
      (draw) => {
        draw.rod(
          [
            [midX, 8.8, midZ, 2.6],
            [pawX, 6.4, (midZ + pawZ) * 0.5, 2.3],
            [pawX, 4.4, pawZ, 2.2],
          ],
          shadeJadeHide,
        );
      },
    );

    // Broad webbed clawed amphibious paw grounded flush at y = 0
    part(
      `paw_${id}`,
      `leg_${id}_lower`,
      [pawX, 4, pawZ],
      [pawX - 5, 0, pawZ - 4],
      [pawX + 5, 6, pawZ + 8],
      (draw) => {
        sculptWebbedAmphibiousPaw(draw, pawX, pawZ);
      },
    );
  }

  const handle = model.complete();
  const baseAnimate = handle.animate.bind(handle);
  handle.animate = (timeSec, action = 'idle', params) => {
    const res = baseAnimate(timeSec, action, params);
    if (action === 'idle') {
      const sp0 = handle.joints.spine_0;
      if (sp0?.position && sp0?.pivotLocal) {
        sp0.position.y = sp0.pivotLocal.y;
      }
      for (const side of ['FL', 'FR', 'BL', 'BR']) {
        const up = handle.joints[`leg_${side}_upper`];
        const lo = handle.joints[`leg_${side}_lower`];
        if (up?.rotation) { up.rotation.x = 0; up.rotation.z = 0; }
        if (lo?.rotation) { lo.rotation.x = 0; lo.rotation.z = 0; }
      }
    }
    return res;
  };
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

function _w8aOrig_build(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.45, y: 0, z: -1.62 }),
  max: Object.freeze({ x: 0.45, y: 0.80, z: 1.24 }),
});

const DEFAULT_COLLIDER = Object.freeze({
  type: 'capsule',
  radius: 0.42,
  height: 2.70,
  center: Object.freeze({ x: 0, y: 0.40, z: -0.18 }),
});

function _w8aOrig_createInstance() {
  const inst = new IsekaiMonsterEcologyArchetypeBase({
    id: ITEM_ID,
    name: '翠鳞水兽',
    nameEn: 'Jadescale Marsh Waterbeast',
    lore: '栖居大泽芦苇泥滩的大型两栖水兽，翡翠青绿亮鳞修长躯干环绕厚实淡黄海绵储水褶领，配备长吻利齿鳄颌、强壮蹼爪四肢与带背鳍的柔性泳尾。',
    tags: ['monster', 'ecology', 'leviathan', 'jadescale_waterbeast', 'amphibious'],
    icon: `icon_${ITEM_ID}`,
    rigCategory: 'quadruped',
    voxelSize: VOXEL_SIZE_M,
    combatStats: {
      level: 8,
      maxHp: 136,
      ac: 17,
      speed: 8.5,
      abilities: { STR: 18, DEX: 14, CON: 18, INT: 5, WIS: 12, CHA: 9 },
      actions: ['attack_bite', 'attack_claw_l', 'attack_claw_r', 'attack_tail_sweep', 'attack_charge', 'roar'],
      xpReward: 560,
    },
    primaryStratumIndex: 2,
    habitatStrata: ['reed_delta_mudflats', 'river_estuary_marsh'],
    dietCategory: 'carnivore',
    trophicTier: 3,
    preyIds: ['goldwhisker_river_carp', 'marsh_crab'],
    predatorIds: [],
    circadianHabit: 'diurnal',
    magicStoneTier: 'B',
    ecologicalWeaknesses: [
      {
        id: 'wk_waterbeast_dry_sponge_mane',
        mechanismType: 'fire_dehydrate_water_mane',
        triggerTags: ['fire', 'thunder', 'flame'],
        requiredToolOrElement: 'fire_thunder',
        checkSkill: '自然',
        checkDc: 14,
        damageMultiplier: 1.55,
      },
    ],
  });
  inst.sizeTier = 'large_beast';
  return inst;
}

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  id: ITEM_ID,
  i18nKey: `pack.c6_mh_ecology.${ITEM_ID}.name`,
  i18nLoreKey: `pack.c6_mh_ecology.${ITEM_ID}.lore`,
  name: '翠鳞水兽',
  nameEn: 'Jadescale Marsh Waterbeast',
  lore: '栖居大泽芦苇泥滩的大型两栖水兽，翡翠青绿亮鳞修长躯干环绕厚实淡黄海绵储水褶领，配备长吻利齿鳄颌、强壮蹼爪四肢与带背鳍的柔性泳尾。',
  category: 'monster',
  subCategory: 'amphibious_leviathan_monster',
  domain: 'monsters',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  craftTier: MASTER,
  rigCategory: 'quadruped',
  sizeTier: 'large_beast',
  voxelSizeMeters: VOXEL_SIZE_M,
  tags: Object.freeze([
    'monster',
    'ecology',
    'leviathan',
    'jadescale_waterbeast',
    'amphibious',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: Object.freeze([DEFAULT_COLLIDER]),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionProfile,
  motionFit,
  availableActions,
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    bodySizeM: 2.75,
    withersHeightM: 0.78,
    shoulderHeightM: 0.78,
    voxelSizeMeters: VOXEL_SIZE_M,
    plainNamingVerified: true,
    animateStates: availableActions,
  }),
  createInstance,
  buildVisual,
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
