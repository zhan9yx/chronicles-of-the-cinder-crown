/**
 * @file src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/b6_p2_windblade_horned_drake.js
 * S5_PHASE2 Wave P2F41 Seat neon01:
 * `c11_mhb_mon_windblade_horned_drake` (packId: `pack_c11_mh_ecosystem_mid_tier_beasts`)
 * 风刃角龙 / 风刃角龙兽 / Windblade Horned Drake.
 *
 * Creature V3.2 upgrades:
 * - Streamlined gale wyvern drake lofted continuously (`axialProfile` + `sculptor` +
 *   `loftSocketPlug`) clad in celadon-white and wind-green layered scales with aerodynamic
 *   dorsal gale fins.
 * - Swept-back twin flat wind-blade horns, fierce amber drake eyes, and bladed fanged jaws
 *   articulated via `oralSculpt` (`oral: mouth.meta`, `mouth.upper`, `mouth.lower`,
 *   `mouth.condyle`).
 * - Mandatory 4-segment folded wyvern wings (`wing_{L,R}_{shoulder,inner,wrist,tip}`) with
 *   armored jade leading wing-spars, carpal blade spurs, and stretched wind-green membranes
 *   veined with luminous celadon-cyan airflow ribs.
 * - Three-segment bladed drake tail (`tail_0 -> tail_1 -> tail_2`) terminating in a wide
 *   wind-cutting tail scythe, plus powerful clawed wyvern hindlegs strictly flush at `y = 0`
 *   on both LOD0 and LOD1, paired with `JointConstraints` and `motionFit`.
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { IsekaiMonsterEcologyArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "dragon",
  archetype: "draconic_winged_apex",
  intelligenceTier: "Medium",
  dignityTier: "WildPredator",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#342c28",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.68,
      eyeGlowHex: "#ffb02e",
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
        -0.15,
        0.05,
        0.175
      ],
      "max": [
        -0.1,
        0.1,
        0.225
      ]
    },
    "center": [
      -0.125,
      0.075,
      0.2
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.025,
    "pupilShape": "VerticalSlit",
    "irisHex": "#f0a829",
    "eyelidHex": "#416b63",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0a829",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.125,
        0.05,
        0.175
      ],
      "max": [
        0.175,
        0.1,
        0.225
      ]
    },
    "center": [
      0.15,
      0.075,
      0.2
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.025,
    "pupilShape": "VerticalSlit",
    "irisHex": "#f0a829",
    "eyelidHex": "#416b63",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0a829",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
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


export const ASSET_ID = 'c11_mhb_mon_windblade_horned_drake';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c11_mh_ecosystem_mid_tier_beasts';
export const VOXEL_SIZE = 0.025;

const evenLo = (v) => Math.floor(v / 2) * 2;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'attack',
  'attack_bite',
  'attack_charge',
  'attack_wing_gust',
  'backstep',
  'roar',
  'hit_flinch',
  'stagger',
  'sleep',
  'special',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: "VerticalSlit",
  nocturnalDilate: 0.72,
  nightGlow: 0.55,
  moodTint: "predator_gold",
});
export const eyeProfile = EYE_PROFILE;

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.175, 0.025, 0.175]),
      max: Object.freeze([-0.075, 0.125, 0.225]),
    }),
    center: Object.freeze([-0.125, 0.075, 0.2]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.025,
    pupilShape: 'VerticalSlit',
    irisHex: 0xf0a829,
    eyelidHex: 0x416b63,
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.1, 0.025, 0.175]),
      max: Object.freeze([0.2, 0.125, 0.225]),
    }),
    center: Object.freeze([0.15, 0.075, 0.2]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.025,
    pupilShape: 'VerticalSlit',
    irisHex: 0xf0a829,
    eyelidHex: 0x416b63,
    nocturnal: true,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const MOTION_PROFILE = Object.freeze({
  intelligenceTier: "Medium",
  attackStyle: "raptor_talon_dive",
  emergentActions: Object.freeze(["sun_bask", "doze", "sleep", "flee_panic"]),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  anatomicalPreset: "avian",
  bendSign: -1,
  wingBind: "spread",

  archetype: 'avian_winged',
  idle: 'guard',
  wingLag: 0.34,
  glideRatio: 0.48,
  strideHz: 1.78,
  sway: 0.048,
  bob: 0.024,
  headBob: 0.042,
  jawOpen: 0.5,
  tailLag: 0.48,
  crestLag: 0.2,
  windup: 0.3,
  strike: 0.15,
  recovery: 0.36,
  availableActions: AVAILABLE_ACTIONS,
});

const DRAKE_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.28, 0.32], ry: [-0.26, 0.26], rz: [-0.18, 0.18] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.46, 0.52], ry: [-0.5, 0.5], rz: [-0.24, 0.24], bend: 0.5 }),
  head: jointLimits('head', false, { rx: [-0.42, 0.48], ry: [-0.54, 0.54], rz: [-0.24, 0.24], bend: 0.48 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.5], ry: [0, 0], rz: [0, 0] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.34, 0.38], ry: [-0.46, 0.46], rz: [-0.2, 0.2], bend: 0.42 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.36, 0.4], ry: [-0.52, 0.52], rz: [-0.22, 0.22], bend: 0.46 }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.34, 0.38], ry: [-0.58, 0.58], rz: [-0.22, 0.22], bend: 0.5 }),
  wing_L_shoulder: jointLimits('wing_L_shoulder', false, { rx: [-0.52, 0.52], ry: [-0.54, 0.54], rz: [-1.18, 1.18] }),
  wing_R_shoulder: jointLimits('wing_R_shoulder', false, { rx: [-0.52, 0.52], ry: [-0.54, 0.54], rz: [-1.18, 1.18] }),
  wing_L_inner: jointLimits('wing_L_inner', false, { rx: [-0.4, 0.4], ry: [-0.5, 0.5], rz: [-0.94, 0.94] }),
  wing_R_inner: jointLimits('wing_R_inner', false, { rx: [-0.4, 0.4], ry: [-0.5, 0.5], rz: [-0.94, 0.94] }),
  wing_L_wrist: jointLimits('wing_L_wrist', false, { rx: [-0.36, 0.36], ry: [-0.56, 0.56], rz: [-0.88, 0.88] }),
  wing_R_wrist: jointLimits('wing_R_wrist', false, { rx: [-0.36, 0.36], ry: [-0.56, 0.56], rz: [-0.88, 0.88] }),
  wing_L_tip: jointLimits('wing_L_tip', false, { rx: [-0.32, 0.32], ry: [-0.5, 0.5], rz: [-0.74, 0.74] }),
  wing_R_tip: jointLimits('wing_R_tip', false, { rx: [-0.32, 0.32], ry: [-0.5, 0.5], rz: [-0.74, 0.74] }),
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'avian',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 2 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 2 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -1 * VOXEL_SIZE, 15 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

// Grounded in official PAL_WINDBLADE_DRAKE from midTierBeastSpecs.js
const PAL = Object.freeze({
  // Deep viridian & wind-green layered drake scales
  scaleDeep: paint('scale', 0x1f2b29),
  scaleDark: paint('scale', 0x2f423f),
  scaleJade: paint('scale', 0x3f5954),
  scaleMoss: paint('scale', 0x486660),
  scaleMid: paint('scale', 0x52736d),
  scaleLight: paint('scale', 0x5d827b),
  // Wing patagium & gale-green highlights
  wingMembrane: paint('scale', 0x68918a),
  wingSeafoam: paint('scale', 0x84b5ad),
  wingRib: paint('scale', 0x99d4c9),
  // Celadon-white belly scales & wind-blade horn/tail edges
  bellyCeladon: paint('scale', 0xc2d9d4),
  bladeGlow: paint('glaze', 0xc4fff2),
  // Amber-gold drake eyes & fangs
  eyeAmber: 0xffb338,
  eyePupil: 0x111716,
  eyeGlint: 0xffffff,
  fangWhite: 0xf4faf8,
  // Oral cavity
  throat: 0x243330,
  palate: 0x4c6e66,
  gum: 0x688f86,
  tongue: 0x8cb8ae,
  // Heavy obsidian-jade drake talons
  clawDark: paint('ashlar', 0x1a2422),
  clawEdge: 0x7da39c,
});

function evalColor(c, x, y, z, t = 0) {
  return typeof c === 'function' ? c(x, y, z, t) : c;
}

function shadeDrakeScale(x, y, z, ny = 0) {
  if (ny < -0.25) {
    // Segmented celadon-white ventral drake plates
    const scute = ((Math.round(z) % 3) + 3) % 3;
    return evalColor(scute === 0 ? PAL.wingSeafoam : PAL.bellyCeladon, x, y, z);
  }
  // Layered wind-green scale rows with celadon-cyan dorsal highlights
  const row = ((Math.round(z + Math.abs(x) * 0.4) % 4) + 4) % 4;
  if (ny > 0.62 && Math.abs(x) < 2.6) {
    return evalColor(row === 0 ? PAL.bladeGlow : PAL.scaleDeep, x, y, z);
  }
  if (row === 0) return evalColor(PAL.scaleDark, x, y, z);
  if (row === 3 && ny > 0.2) return evalColor(PAL.wingSeafoam, x, y, z);
  return evalColor(ny > 0.35 ? PAL.scaleJade : PAL.scaleLight, x, y, z);
}

function shadeHeadScale(x, y, z, ny = 0) {
  if (ny < -0.22) return evalColor(PAL.bellyCeladon, x, y, z);
  if (ny > 0.45 && Math.abs(x) < 2.2) return evalColor(PAL.scaleDeep, x, y, z);
  if (z > 26 && ny > 0.1) return evalColor(PAL.wingRib, x, y, z);
  return evalColor(ny > 0.25 ? PAL.scaleJade : PAL.scaleMid, x, y, z);
}

function fillEllipsoid(draw, cx, cy, cz, rx, ry, rz, shadeFn) {
  const x0 = Math.floor(cx - rx);
  const x1 = Math.ceil(cx + rx);
  const y0 = Math.floor(cy - ry);
  const y1 = Math.ceil(cy + ry);
  const z0 = Math.floor(cz - rz);
  const z1 = Math.ceil(cz + rz);
  const invX = 1 / Math.max(0.5, rx);
  const invY = 1 / Math.max(0.5, ry);
  const invZ = 1 / Math.max(0.5, rz);
  for (let z = z0; z <= z1; z++) {
    const dz = (z - cz) * invZ;
    const dz2 = dz * dz;
    if (dz2 > 1) continue;
    for (let y = y0; y <= y1; y++) {
      const dy = (y - cy) * invY;
      const dyz2 = dy * dy + dz2;
      if (dyz2 > 1) continue;
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) * invX;
        if (dx * dx + dyz2 <= 1) {
          draw.point(x, y, z, evalColor(shadeFn, x, y, z));
        }
      }
    }
  }
}

function fillCapsule(draw, a, b, rA, rB, shadeFn, steps = 14) {
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const cx = a[0] + (b[0] - a[0]) * t;
    const cy = a[1] + (b[1] - a[1]) * t;
    const cz = a[2] + (b[2] - a[2]) * t;
    const r = rA + (rB - rA) * t;
    fillEllipsoid(draw, cx, cy, cz, r, r, r, (x, y, z) => evalColor(shadeFn, x, y, z, t));
  }
}

function paintWingMembraneRibbon(draw, rootPt, tipPt, width, thick, shadeFn, steps = 12) {
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const cx = rootPt[0] + (tipPt[0] - rootPt[0]) * t;
    const cy = rootPt[1] + (tipPt[1] - rootPt[1]) * t;
    const cz = rootPt[2] + (tipPt[2] - rootPt[2]) * t;
    const taper = 1 - t * 0.42;
    fillEllipsoid(
      draw,
      cx,
      cy,
      cz,
      Math.max(0.85, width * taper),
      Math.max(0.7, thick * (1 - t * 0.25)),
      Math.max(0.85, width * 0.78 * taper),
      (x, y, z) => evalColor(shadeFn, x, y, z, t)
    );
  }
}

function paintAeroFin(draw, base, tip, rBase) {
  fillCapsule(
    draw,
    base,
    tip,
    rBase,
    0.55,
    (x, y, z, t) =>
      t > 0.65 ? PAL.bladeGlow(x, y, z) : t < 0.3 ? PAL.scaleDeep(x, y, z) : PAL.wingRib(x, y, z),
    10
  );
}

function buildProfiles() {
  // Streamlined gale wyvern torso (z = -20..+16, strictly ascending)
  const body = axialProfile([
    [-20, 19.6, 5.4, 4.8],
    [-12, 22.0, 8.2, 7.2],
    [-4, 24.0, 9.6, 8.4],
    [4, 25.8, 10.0, 9.0],
    [11, 27.0, 8.0, 7.2],
    [16, 28.0, 6.0, 5.4],
  ]);

  // Aerodynamic horned drake neck & wedge skull (z = 10..34, strictly ascending)
  const head = axialProfile([
    [10, 28.6, 5.2, 4.8],
    [16, 30.8, 5.0, 4.6],
    [22, 31.8, 5.6, 5.0],
    [28, 30.8, 4.4, 4.2],
    [34, 29.8, 3.0, 3.0],
  ]);

  // Three-segment muscular bladed drake tail (z = -54..-14, strictly ascending)
  const tail = axialProfile([
    [-54, 15.6, 2.0, 1.8],
    [-42, 16.4, 3.0, 2.6],
    [-30, 17.6, 4.2, 3.6],
    [-20, 19.2, 5.2, 4.4],
    [-14, 20.2, 5.8, 5.0],
  ]);

  return { body, head, tail };
}

function buildWindbladeHornedDrakeRig(assetId, options = {}) {
  const {
    lodLevel = 0,
    motionProfile = MOTION_PROFILE,
    availableActions = AVAILABLE_ACTIONS,
    motionFit = MOTION_FIT,
  } = options;

  const { body, head, tail } = buildProfiles();

  const mouth = oralSculpt(head, {
    hinge: [0, 30.2, 22.0],
    voxelSize: VOXEL_SIZE,
    lip: (z) => 30.0 - (z - 22.0) * 0.08,
    tip: 33.4,
    baleen: false,
    skin: (x, y, z, ny) => shadeHeadScale(x, y, z, ny),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const kernel = rig(
    assetId,
    VOXEL_SIZE,
    'avian',
    { ...options, lodLevel },
    {
      oral: { ...mouth.meta, back: 26, tip: 33 },
      limits: DRAKE_JOINT_LIMITS,
      motionFit,
      motionProfile,
      availableActions,
      lodStep: 2,
    }
  );

  const _pbrOrigBone = kernel.bone.bind(kernel);
  kernel.bone = (bName, parent, origin, dims, anchor, sculptFn) =>
    typeof sculptFn !== 'function' ? _pbrOrigBone(bName, parent, origin, dims, anchor, sculptFn) : _pbrOrigBone(bName, parent, origin, dims, anchor, (g, ...rest) => {
      const bn = String(bName || '');

const _I6W12_SEM_PAL = [[0x1f2b29, 'scale'], [0x2f423f, 'scale'], [0x3f5954, 'scale'], [0x486660, 'scale'], [0x52736d, 'scale'], [0x5d827b, 'scale'], [0x68918a, 'scale'], [0x84b5ad, 'scale'], [0x99d4c9, 'scale'], [0xc2d9d4, 'scale'], [0xc4fff2, 'emissive_rune'], [0xf4faf8, 'plaster'], [0x243330, 'skin_living'], [0x4c6e66, 'skin_living'], [0x688f86, 'skin_living'], [0x8cb8ae, 'skin_living'], [0x1a2422, 'plaster'], [0x7da39c, 'plaster']];
function _i6w12PickMat(rgb, fallback) {
  const r = (rgb >>> 16) & 255, gr = (rgb >>> 8) & 255, b = rgb & 255;
  let best = fallback;
  let bestD = 1e9;
  for (let k = 0; k < _I6W12_SEM_PAL.length; k += 1) {
    const [hx, mk] = _I6W12_SEM_PAL[k];
    const dr = r - ((hx >>> 16) & 255);
    const dg = gr - ((hx >>> 8) & 255);
    const db = b - (hx & 255);
    const d = dr * dr + dg * dg + db * db;
    if (d < bestD) {
      bestD = d;
      best = mk;
    }
  }
  return best;
}
      const primary = 'scale';
      g.materialKeys = [primary];
      g._matIndexByKey = new Map([[primary, 1]]);
      const out = typeof sculptFn === 'function' ? sculptFn(g, ...rest) : undefined;
      if (g.cells && typeof g._resolveMatId === 'function') {
        for (let i = 0; i < g.cells.length; i += 1) {
          const v = g.cells[i];
          if ((v >>> 24) !== 1) continue;
          const rgb = v & 0xFFFFFF;
          const mk = _i6w12PickMat(rgb, primary);
          if (mk !== primary) g.cells[i] = ((g._resolveMatId(mk) & 0xFF) << 24) | rgb;
        }
      }
      return out;
    });

    const _origBone = kernel.bone.bind(kernel);
  kernel.bone = (boneName, parentName, pivot, dims, origin, drawFn) => {
    if ((boneName !== 'head' && boneName !== 'jaw') || typeof drawFn !== 'function') {
      return _origBone(boneName, parentName, pivot, dims, origin, drawFn);
    }
    return _origBone(boneName, parentName, pivot, dims, origin, (g) => {
      drawFn(g);
      {
        const lx0 = pivot[0] - origin[0];
        const ly0 = pivot[1] - origin[1];
        const lz0 = pivot[2] - origin[2];
        const clearSem = (wx, wy, wz) => {
          const gx = Math.round(wx - lx0);
          const gy = Math.round(wy - ly0);
          const gz = Math.round(wz - lz0);
          if (gx >= 0 && gx < dims[0] && gy >= 0 && gy < dims[1] && gz >= 0 && gz < dims[2]) {
            g.clear(gx, gy, gz);
          }
        };
        const stampSem = (wx, wy, wz, col, mat) => {
          const gx = Math.round(wx - lx0);
          const gy = Math.round(wy - ly0);
          const gz = Math.round(wz - lz0);
          if (gx >= 0 && gx < dims[0] && gy >= 0 && gy < dims[1] && gz >= 0 && gz < dims[2]) {
            g.set(gx, gy, gz, col, mat);
          }
        };
        if (boneName === 'jaw') {
          for (let z = 28; z <= 30; z++) {
            for (let x = -2; x <= 2; x++) {
              const ax = Math.abs(x);
              const troughY = ax <= 1 ? 28 : 30;
              for (let y = troughY + 1; y <= 34; y++) clearSem(x, y, z);
              stampSem(x, 26, z, PAL.bellyCeladon(x, 26, z), 1);
              stampSem(x, 27, z, PAL.bellyCeladon(x, 27, z), 1);
              if (ax === 0) {
                stampSem(0, troughY, z, mouth.meta.tongue, 1);
              } else {
                for (let y = 28; y <= troughY; y++) stampSem(x, y, z, PAL.scaleDeep(x, y, z), 1);
              }
            }
          }
          stampSem(0, 28, 31, PAL.bellyCeladon(0, 28, 31), 1);
          stampSem(0, 27, 31, PAL.bellyCeladon(0, 27, 31), 1);
          return;
        }
        // Interior-only throat bulkhead at z = 22 wrapped in deep drake scales
        for (let x = -2; x <= 2; x++) {
          for (let y = 28; y <= 32; y++) stampSem(x, y, 22, mouth.meta.throat, 1);
          stampSem(x, 27, 22, PAL.scaleDeep(x, 27, 22), 1);
        }
        for (let y = 28; y <= 32; y++) {
          for (const sx of [-3, 3]) stampSem(sx, y, 22, PAL.scaleDeep(sx, y, 22), 1);
        }
        // Interior-only vaulted palate roof (z = 28..30) enclosed under dorsal snout scales
        for (let z = 28; z <= 30; z++) {
          for (let x = -2; x <= 2; x++) {
            const ax = Math.abs(x);
            const roofY = ax <= 1 ? 32 : 30;
            for (let y = 22; y < roofY; y++) clearSem(x, y, z);
            if (ax === 0) {
              stampSem(0, roofY, z, mouth.meta.palate, 1);
              stampSem(0, roofY + 1, z, PAL.scaleDeep(0, roofY + 1, z), 1);
            } else {
              for (let y = roofY; y <= 32; y++) stampSem(x, y, z, PAL.scaleDeep(x, y, z), 1);
            }
          }
        }
        for (let z = 28; z <= 33; z++) clearSem(0, 30, z);
        // Option B eyes in-place: clear old voxels, carve 1-voxel recessed dark socket,
        // place layered eye_cornea + 1-voxel brow overhang & hard-edge eyelid_skin shutter (LOD0 & LOD1)
        for (const s of [-1, 1]) {
          const ex = s * 5;
          for (let ox = -1; ox <= 1; ox++) {
            for (let oy = 0; oy <= 1; oy++) {
              for (let oz = 0; oz <= 1; oz++) {
                clearSem(ex + s * ox, 33 + oy, 25 + oz);
              }
            }
          }
          for (let oy = 0; oy <= 1; oy++) {
            for (let oz = -1; oz <= 1; oz++) {
              stampSem(ex - s, 33 + oy, 25 + oz, 0x0e0f12, 1);
            }
          }
          for (let ox = 0; ox <= 1; ox++) {
            for (let oy = 0; oy <= 1; oy++) {
              for (let oz = 0; oz <= 1; oz++) {
                const isPupil = ox === 0 && oy === 0 && oz === 1;
                stampSem(ex + s * ox, 33 + oy, 25 + oz, isPupil ? 0x14181c : 0xf0a829, 'eye_cornea');
              }
            }
          }
          for (let ox = -1; ox <= 2; ox++) {
            for (let oz = 0; oz <= 1; oz++) {
              stampSem(ex + s * ox, 33 + 2, 25 + oz, 0x416b63, 'eyelid_skin');
            }
          }
          for (let ox = -1; ox <= 1; ox++) {
            for (let oz = 0; oz <= 1; oz++) {
              stampSem(ex + s * ox, 33 - 1, 25 + oz, 0x416b63, 'eyelid_skin');
            }
          }
        }
      }
    });
  };
  const part = sculptor(kernel);

  // 1. Muscular wyvern pelvis (z = -20..0)
  part('pelvis', 'root', [0, 22, -10], [-14, 12, -22], [14, 34, 4], (draw) => {
    draw.loft(body, -20, 0, (x, y, z, ny) => shadeDrakeScale(x, y, z, ny), { capStart: true, capEnd: true });
    paintAeroFin(draw, [0, 29.2, -10.5], [0, 33.4, -15.0], 1.6);
    paintAeroFin(draw, [0, 31.0, -3.5], [0, 35.4, -7.8], 1.8);
  });

  // 2. Three-segment bladed drake tail (tail_0 -> tail_1 -> tail_2)
  const tail0Plug = loftSocketPlug(tail, -18, 1, 0.34, 2);
  part('tail_0', 'pelvis', [0, 19, -18], [-10, 12, -32], [10, 28, -14], (draw) => {
    draw.loft(tail, -30, -16, (x, y, z, ny) => shadeDrakeScale(x, y, z, ny));
    tail0Plug.draw(draw.loft, (x, y, z, ny) => shadeDrakeScale(x, y, z, ny));
    paintAeroFin(draw, [0, 22.6, -21.0], [0, 26.2, -25.2], 1.4);
    paintAeroFin(draw, [0, 21.4, -27.5], [0, 24.8, -31.2], 1.3);
  });

  const tail1Plug = loftSocketPlug(tail, -30, 1, 0.36, 2);
  part('tail_1', 'tail_0', [0, 17, -30], [-8, 10, -44], [8, 26, -26], (draw) => {
    draw.loft(tail, -42, -30, (x, y, z, ny) => shadeDrakeScale(x, y, z, ny));
    tail1Plug.draw(draw.loft, (x, y, z, ny) => shadeDrakeScale(x, y, z, ny));
    paintAeroFin(draw, [0, 19.8, -34.0], [0, 23.0, -38.0], 1.25);
    paintAeroFin(draw, [0, 19.0, -39.5], [0, 22.0, -43.0], 1.15);
  });

  const tail2Plug = loftSocketPlug(tail, -42, 1, 0.36, 2);
  part('tail_2', 'tail_1', [0, 16, -42], [-12, 10, -60], [12, 24, -38], (draw) => {
    draw.loft(tail, -54, -42, (x, y, z, ny) => shadeDrakeScale(x, y, z, ny));
    tail2Plug.draw(draw.loft, (x, y, z, ny) => shadeDrakeScale(x, y, z, ny));
    // Twin-edged celadon-cyan windblade tail scythe flukes
    for (const sx of [-1, 1]) {
      paintWingMembraneRibbon(
        draw,
        [sx * 1.4, 16.0, -44.5],
        [sx * 8.6, 16.4, -56.5],
        2.6,
        0.95,
        (x, y, z, t) => (t > 0.58 ? PAL.bladeGlow(x, y, z) : PAL.wingRib(x, y, z)),
        10
      );
    }
    paintAeroFin(draw, [0, 17.4, -49.0], [0, 19.6, -58.5], 1.25);
  });

  // 3. Streamlined drake torso & dorsal gale keel (z = 0..16)
  const torsoPlug = loftSocketPlug(body, 0, -1, 0.34, 2);
  part('torso', 'pelvis', [0, 24, 0], [-14, 14, -4], [14, 38, 18], (draw) => {
    draw.loft(body, 0, 16, (x, y, z, ny) => shadeDrakeScale(x, y, z, ny));
    torsoPlug.draw(draw.loft, (x, y, z, ny) => shadeDrakeScale(x, y, z, ny));

    // Aerodynamic dorsal gale-fin crest along spine
    paintAeroFin(draw, [0, 32.8, 3.0], [0, 37.6, -1.6], 1.9);
    paintAeroFin(draw, [0, 33.4, 9.6], [0, 37.8, 5.2], 1.8);
    // Pale celadon armored chest keel
    fillEllipsoid(draw, 0, 18.6, 7.6, 6.4, 3.0, 7.2, PAL.bellyCeladon);
  });

  // 4. Sinuous armored drake neck (neck_0)
  const neckPlug = loftSocketPlug(body, 13, -1, 0.34, 2);
  part('neck_0', 'torso', [0, 28, 13], [-10, 20, 8], [10, 38, 22], (draw) => {
    draw.loft(head, 10, 19, (x, y, z, ny) => shadeDrakeScale(x, y, z, ny));
    neckPlug.draw(draw.loft, (x, y, z, ny) => shadeDrakeScale(x, y, z, ny));
    paintAeroFin(draw, [0, 34.4, 15.0], [0, 37.8, 11.4], 1.4);
  });

  // 5. Horned windblade drake head, swept twin blade-horns & upper fanged jaw
  const headPlug = loftSocketPlug(head, 17, -1, 0.32, 2);
  part('head', 'neck_0', [0, 31, 18], [-14, 22, 14], [14, 44, 38], (draw) => {
    draw.loft(head, 18, 34, (x, y, z, ny, nx, depth) => {
      const col = mouth.upper(x, y, z, ny, nx, depth);
      if (col == null) return null;
      if (col === mouth.meta.throat || col === mouth.meta.palate || col === mouth.meta.gum) {
        return shadeHeadScale(x, y, z, ny);
      }
      return col;
    });
    headPlug.draw(draw.loft, (x, y, z, ny) => shadeHeadScale(x, y, z, ny));

    // Twin sharp swept-back flat windblade horns crowning the skull
    for (const sx of [-1, 1]) {
      fillCapsule(
        draw,
        [sx * 4.2, 35.4, 21.6],
        [sx * 9.8, 39.6, 13.4],
        2.1,
        1.1,
        (x, y, z, t) =>
          t > 0.65 ? PAL.bladeGlow(x, y, z) : t < 0.25 ? PAL.scaleDeep(x, y, z) : PAL.bellyCeladon(x, y, z),
        12
      );
      // Extended razor horn tip sweeping further back
      fillCapsule(
        draw,
        [sx * 9.8, 39.6, 13.4],
        [sx * 12.2, 42.6, 7.2],
        1.1,
        0.55,
        (x, y, z, t) => (t > 0.45 ? PAL.bladeGlow(x, y, z) : PAL.bellyCeladon(x, y, z)),
        8
      );

      // Swept-back cheek wind-fins & fierce amber drake eyes
      fillCapsule(draw, [sx * 5.2, 31.6, 23.0], [sx * 8.4, 32.0, 17.6], 1.4, 0.7, PAL.wingRib, 7);
      draw.point(sx * 4.8, 33.4, 25.0, PAL.eyeAmber, 'eye_cornea');
      draw.point(sx * 4.8, 33.4, 25.8, PAL.eyePupil);
      draw.point(sx * 4.9, 34.0, 25.2, PAL.eyeGlint, 'eye_cornea');

      // Razor upper drake fangs
      for (const tz of [27.0, 29.8, 32.0]) {
        draw.point(sx * 2.8, 28.8, tz, PAL.fangWhite);
        draw.point(sx * 2.8, 27.8, tz, PAL.fangWhite);
      }
    }

    // Bladed nasal prow horn on snout tip
    paintAeroFin(draw, [0, 32.4, 32.0], [0, 35.0, 36.2], 1.15);
  });

  // 6. Articulated bladed lower jaw via oralSculpt
  part('jaw', 'head', [0, 30, 22], [-8, 22, 18], [8, 34, 36], (draw) => {
    draw.loft(head, 22, 34, (x, y, z, ny, nx, depth) => {
      const col = mouth.lower(x, y, z, ny, nx, depth);
      if (col == null) return null;
      if (col === mouth.meta.tongue || col === mouth.meta.gum || col === mouth.meta.throat) {
        return shadeHeadScale(x, y, z, ny);
      }
      return col;
    });
    // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
    draw.rod([[-2.039, 30.2, 22, 2], [2.039, 30.2, 22, 2]], PAL.scaleDeep(0, 30, 22));
    // Razor celadon lower jaw chin-blade (guarantees crisp LOD1 thickness)
    fillCapsule(
      draw,
      [0, 27.4, 23.5],
      [0, 26.8, 33.2],
      2.6,
      1.3,
      (x, y, z, t) => (t > 0.72 ? PAL.bladeGlow(x, y, z) : PAL.bellyCeladon(x, y, z)),
      10
    );
    for (const sx of [-1, 1]) {
      draw.point(sx * 2.4, 29.2, 31.2, PAL.fangWhite);
      draw.point(sx * 2.6, 29.2, 28.2, PAL.fangWhite);
    }
  });

  // 7. Mandatory 4-segment folded wyvern wings (wing_{L,R}_{shoulder,inner,wrist,tip})
  for (const side of [
    { key: 'L', sx: 1 },
    { key: 'R', sx: -1 },
  ]) {
    const { key, sx } = side;
    const pSh = [sx * 9, 27, 7];
    const pIn = [sx * 20, 30, 3];
    const pWr = [sx * 33, 32, 6];
    const pTp = [sx * 47, 30, 2];

    // Segment 1: wing_{L,R}_shoulder (armored jade humerus spar + inner patagium)
    part(
      `wing_${key}_shoulder`,
      'torso',
      pSh,
      [evenLo(Math.min(pSh[0], pIn[0]) - 4), 16, -10],
      [Math.ceil(Math.max(pSh[0], pIn[0]) + 4), 38, 12],
      (draw) => {
        fillCapsule(draw, pSh, pIn, 3.6, 3.0, PAL.scaleJade, 10);
        for (let i = 0; i < 3; i++) {
          const t = i / 2;
          const bx = pSh[0] + (pIn[0] - pSh[0]) * t;
          const by = pSh[1] + (pIn[1] - pSh[1]) * t;
          const bz = pSh[2] + (pIn[2] - pSh[2]) * t;
          paintWingMembraneRibbon(
            draw,
            [bx, by, bz],
            [bx + sx * 1.6, by - 4.0, bz - 10.6],
            2.4,
            0.95,
            (x, y, z, ft) => (ft > 0.7 ? PAL.wingRib(x, y, z) : PAL.wingMembrane(x, y, z)),
            9
          );
        }
      }
    );

    // Segment 2: wing_{L,R}_inner (forearm spar + broad wind-green patagium membrane)
    part(
      `wing_${key}_inner`,
      `wing_${key}_shoulder`,
      pIn,
      [evenLo(Math.min(pIn[0], pWr[0]) - 4), 14, -14],
      [Math.ceil(Math.max(pIn[0], pWr[0]) + 4), 40, 12],
      (draw) => {
        fillCapsule(draw, pIn, pWr, 2.9, 2.5, PAL.scaleDark, 10);
        for (let i = 0; i < 5; i++) {
          const t = i / 4;
          const bx = pIn[0] + (pWr[0] - pIn[0]) * t;
          const by = pIn[1] + (pWr[1] - pIn[1]) * t;
          const bz = pIn[2] + (pWr[2] - pIn[2]) * t;
          paintWingMembraneRibbon(
            draw,
            [bx, by, bz],
            [bx + sx * 1.8, by - 4.2, bz - 13.6],
            2.3,
            0.9,
            (x, y, z, ft) =>
              ft < 0.25 ? PAL.scaleLight(x, y, z) : ft > 0.78 ? PAL.bladeGlow(x, y, z) : PAL.wingSeafoam(x, y, z),
            10
          );
        }
      }
    );

    // Segment 3: wing_{L,R}_wrist (carpal joint + forward razor windblade wing-claw spur)
    part(
      `wing_${key}_wrist`,
      `wing_${key}_inner`,
      pWr,
      [evenLo(Math.min(pWr[0], pTp[0]) - 4), 14, -14],
      [Math.ceil(Math.max(pWr[0], pTp[0]) + 4), 40, 16],
      (draw) => {
        fillCapsule(draw, pWr, pTp, 2.4, 1.8, PAL.scaleDeep, 10);
        // Forward-curving celadon windblade carpal spur
        paintAeroFin(draw, [pWr[0], pWr[1] + 0.6, pWr[2] + 1.0], [pWr[0] + sx * 3.8, pWr[1] + 3.8, pWr[2] + 8.6], 1.5);
        for (let i = 0; i < 4; i++) {
          const t = i / 3;
          const bx = pWr[0] + (pTp[0] - pWr[0]) * t;
          const by = pWr[1] + (pTp[1] - pWr[1]) * t;
          const bz = pWr[2] + (pTp[2] - pWr[2]) * t;
          paintWingMembraneRibbon(
            draw,
            [bx, by, bz],
            [bx + sx * 3.2, by - 3.6, bz - 13.2],
            2.2,
            0.85,
            (x, y, z, ft) => (ft > 0.72 ? PAL.bladeGlow(x, y, z) : PAL.wingMembrane(x, y, z)),
            10
          );
        }
      }
    );

    // Segment 4: wing_{L,R}_tip (swept aerodynamic finger-ribs & luminous windblade leading edge)
    const tipMinX = evenLo(Math.min(pTp[0] - 4, pTp[0] + sx * 15));
    const tipMaxX = Math.ceil(Math.max(pTp[0] + 4, pTp[0] + sx * 15));
    part(
      `wing_${key}_tip`,
      `wing_${key}_wrist`,
      pTp,
      [tipMinX, 16, -16],
      [tipMaxX, 38, 10],
      (draw) => {
        fillEllipsoid(draw, pTp[0], pTp[1], pTp[2], 2.1, 1.5, 2.1, PAL.scaleDeep);
        // Five swept wyvern wing-finger blades
        for (let i = 0; i < 5; i++) {
          const spread = (i - 1.5) * 0.24;
          const len = 13.8 - i * 1.1;
          const tipX = pTp[0] + sx * len * Math.cos(spread);
          const tipY = pTp[1] + 1.6 - i * 0.8;
          const tipZ = pTp[2] - len * Math.sin(spread) - i * 1.8;
          paintWingMembraneRibbon(
            draw,
            [pTp[0], pTp[1], pTp[2] - i * 0.5],
            [tipX, tipY, tipZ],
            1.75,
            0.8,
            (x, y, z, ft) =>
              i === 0 && ft > 0.45 ? PAL.bladeGlow(x, y, z) : ft > 0.7 ? PAL.wingRib(x, y, z) : PAL.wingSeafoam(x, y, z),
            10
          );
        }
      }
    );
  }

  // 8. Powerful clawed wyvern hindlegs (strictly grounded at y = 0 on both LOD0 and LOD1)
  for (const side of [
    { key: 'L', sx: 1 },
    { key: 'R', sx: -1 },
  ]) {
    const { key, sx } = side;
    const hip = [sx * 7, 19, -4];
    const knee = [sx * 8, 11, -7];
    const ankle = [sx * 8, 4, -3];

    part(
      `leg_${key}_upper`,
      'pelvis',
      hip,
      [evenLo(hip[0] - 5), 6, -12],
      [Math.ceil(hip[0] + 5), 25, 4],
      (draw) => {
        fillCapsule(
          draw,
          hip,
          knee,
          4.4,
          3.1,
          (x, y, z) => (x * sx > Math.abs(hip[0]) ? PAL.scaleJade(x, y, z) : PAL.scaleLight(x, y, z)),
          10
        );
        // Swept thigh wind-spur
        paintAeroFin(draw, [knee[0] + sx * 1.4, knee[1] + 2.0, knee[2] - 1.0], [knee[0] + sx * 3.0, knee[1] + 3.4, knee[2] - 5.2], 1.15);
      }
    );

    part(
      `leg_${key}_lower`,
      `leg_${key}_upper`,
      knee,
      [evenLo(knee[0] - 4), 2, -11],
      [Math.ceil(knee[0] + 4), 15, 2],
      (draw) => {
        fillCapsule(draw, knee, ankle, 2.7, 2.2, PAL.scaleDark, 10);
      }
    );

    part(
      `foot_${key}`,
      `leg_${key}_lower`,
      ankle,
      [evenLo(ankle[0] - 6), 0, -10],
      [Math.ceil(ankle[0] + 6), 8, 10],
      (draw) => {
        fillEllipsoid(draw, ankle[0], 2.0, ankle[2] + 0.6, 2.8, 2.0, 3.0, PAL.scaleDark);
        // Flat sole pad anchored at y = 0 and y = 1 for exact dual-LOD grounding
        for (let pz = Math.floor(ankle[2] - 2); pz <= Math.ceil(ankle[2] + 3); pz++) {
          for (let px = Math.floor(ankle[0] - 2); px <= Math.ceil(ankle[0] + 2); px++) {
            draw.point(px, 0, pz, evalColor(PAL.scaleDeep, px, 0, pz));
            draw.point(px, 1, pz, evalColor(PAL.scaleDark, px, 1, pz));
          }
        }

        // Three forward clawed wyvern toes + rear dewclaw
        for (const toe of [
          { dx: -2.6, dz: 6.6 },
          { dx: 0, dz: 8.0 },
          { dx: 2.6, dz: 6.6 },
        ]) {
          const midX = ankle[0] + toe.dx * 0.68;
          const midZ = ankle[2] + toe.dz * 0.64;
          const tipX = ankle[0] + toe.dx;
          const tipZ = ankle[2] + toe.dz;
          fillCapsule(draw, [ankle[0], 1.6, ankle[2] + 1.0], [midX, 1.4, midZ], 1.2, 0.95, PAL.scaleJade, 7);
          fillCapsule(
            draw,
            [midX, 1.4, midZ],
            [tipX, 0.4, tipZ],
            0.95,
            0.55,
            (x, y, z, t) => (t > 0.45 ? PAL.clawDark(x, y, z) : PAL.clawEdge),
            7
          );
          draw.point(Math.round(tipX), 0, Math.round(tipZ), evalColor(PAL.clawDark, tipX, 0, tipZ));
        }

        fillCapsule(draw, [ankle[0], 1.6, ankle[2] - 1.2], [ankle[0], 0.4, ankle[2] - 5.6], 1.0, 0.55, PAL.clawDark, 6);
        draw.point(Math.round(ankle[0]), 0, Math.round(ankle[2] - 5.6), evalColor(PAL.clawDark, ankle[0], 0, ankle[2] - 6));
      }
    );
  }

  return kernel.complete();
}

function _w7b_orig_buildVisual(options = {}) {
  return buildWindbladeHornedDrakeRig(ASSET_ID, {
    lodLevel: 0,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    motionFit: MOTION_FIT,
    ...options,
  });
}

function _w7b_orig_createInstance(options = {}) {
  return buildVisual(options);
}

function _w7b_orig_build(idOrCtx = ASSET_ID, ctx = {}) {
  const opts = typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : ctx;
  return buildVisual(opts);
}

export const WINDBLADE_DRAKE_ARCHETYPE_INSTANCE = new IsekaiMonsterEcologyArchetypeBase({
  id: ASSET_ID,
  name: '风刃角龙',
  nameEn: 'Windblade Horned Drake',
  packId: PACK_ID,
  speciesId: 'windblade_horned_drake',
  rigCategory: 'avian',
  sizeTier: 'large_beast',
  threatRank: 'B',
  habitatBiome: 'steppe_canyon',
  breakableParts: ['windblade_horns', 'tail_scythe_fluke'],
  weaknessDamageType: 'fire',
  voxelSize: VOXEL_SIZE,
  buildRigFn(opts = {}) {
    return buildWindbladeHornedDrakeRig(ASSET_ID, {
      lodLevel: 0,
      motionProfile: MOTION_PROFILE,
      availableActions: AVAILABLE_ACTIONS,
      motionFit: MOTION_FIT,
      ...opts,
    });
  },
  animateRigFn(rigHandle, animState = 'idle', elapsed = 0) {
    if (rigHandle && typeof rigHandle.animate === 'function') {
      rigHandle.animate(elapsed, animState);
    }
  },
});

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  id: ASSET_ID,
  itemId: ITEM_ID,
  packId: PACK_ID,
  name: '风刃角龙',
  nameEn: 'Windblade Horned Drake',
  lore: '穿行于大峡谷强风走廊的流线疾风飞龙，通体覆以青白与风绿鳞甲，头生锐利后掠扁平风刃双角与刃状颌部，挥展四段宽阔翼膜与末端刃尾可劈开气流甩出弧形风刃。',
  category: 'creature',
  domain: 'monsters',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  worldSize: Object.freeze({ w: 3.04, h: 1.08, d: 2.42 }),
  tags: Object.freeze([
    'monsters',
    'c11_mid_tier_beast',
    'steppe_canyon',
    'windblade_drake',
    'wyvern',
    'winged',
  ]),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 172,
    maxPrimitives: 240,
    sharedMaterialKeys: Object.freeze(['scale', 'plaster', 'stone', 'fabric', 'emissive_rune', 'eye_cornea', 'eyelid_skin']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'avian',
    sizeTier: 'large_beast',
    threatRank: 'B',
    habitatBiome: 'steppe_canyon',
    breakableParts: Object.freeze(['windblade_horns', 'tail_scythe_fluke']),
    weaknessDamageType: 'fire',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'windblade_horned_drake',
  }),
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT,
  polymorphicInstance: WINDBLADE_DRAKE_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
