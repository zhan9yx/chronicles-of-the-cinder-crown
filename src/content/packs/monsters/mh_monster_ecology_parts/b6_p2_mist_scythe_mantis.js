/**
 * @file src/content/packs/monsters/mh_monster_ecology_parts/b6_p2_mist_scythe_mantis.js
 * S5_PHASE2 Wave P2F30 Seat neon01:
 * `c6_mhe_mist_scythe_mantis` (packId: `pack_c6_mh_monster_ecology_parts`)
 * 雾镰螳螂 / Mist-Scythe Bog Mantis.
 *
 * Creature V3.2 upgrades:
 * - Predatory Monster-Hunter-grade bog mantis lofted continuously (`axialProfile` + `sculptor`
 *   + `loftSocketPlug`) across segmented tapered abdomen, slender mesothorax, upright elongated
 *   prothorax, and iconic inverted-triangle mantis head.
 * - Bog-jade & mist-cyan chitin exoskeleton with spectral mist veining, bulging faceted amber
 *   compound eyes with pseudopupils, twin swept antennae, and articulated predatory mandibles
 *   via `oralSculpt` (`oral: mouth.meta`, `mouth.upper`, `mouth.lower`, `mouth.condyle`).
 * - Multi-segment raptorial fore-scythes (`arm_{L,R}_upper -> arm_{L,R}_lower`) armed with
 *   serrated ivory-mist cutting spines and hooked tips.
 * - Mandatory 4-segment folded thin mist wings (`wing_{L,R}_{shoulder,inner,wrist,tip}`) folded
 *   sleekly along the abdomen.
 * - Four long articulated cursorial walking legs (`leg_{FL,FR,BL,BR}_{upper,lower} -> paw_*`)
 *   grounded strictly flush at `y = 0` on both LOD0 and LOD1, paired with `JointConstraints`
 *   and `motionFit` (`preset: 'plantigrade'`).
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
      lashHex: "#221b18",
      eyelidHex: "#2e2624",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.45,
      eyeGlowHex: "#e8be3c",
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
        -0.198,
        0.044,
        0.066
      ],
      "max": [
        -0.132,
        0.11,
        0.132
      ]
    },
    "center": [
      -0.165,
      0.077,
      0.099
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.022,
    "pupilShape": "Compound",
    "irisHex": "#d99b26",
    "eyelidHex": "#2d4a36",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.154,
        0.044,
        0.066
      ],
      "max": [
        0.22,
        0.11,
        0.132
      ]
    },
    "center": [
      0.187,
      0.077,
      0.099
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.022,
    "pupilShape": "Compound",
    "irisHex": "#d99b26",
    "eyelidHex": "#2d4a36",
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


export const ASSET_ID = 'c6_mhe_mist_scythe_mantis';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c6_mh_monster_ecology_parts';
export const VOXEL_SIZE = 0.022;

const evenLo = (v) => Math.floor(v / 2) * 2;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'backstep',
  'attack',
  'attack_bite',
  'attack_wing_gust',
  'hit_flinch',
  'stagger',
  'sleep',
  'special',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Compound',
  nocturnalDilate: 0.15,
  nightGlow: 0.1,
  moodTint: 'amber_chitin',
});
export const eyeProfile = EYE_PROFILE;

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.198, 0.022, 0.044]),
      max: Object.freeze([-0.11, 0.154, 0.132]),
    }),
    center: Object.freeze([-0.165, 0.077, 0.099]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.022,
    pupilShape: 'Compound',
    irisHex: 0xd99b26,
    eyelidHex: 0x2d4a36,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.132, 0.022, 0.044]),
      max: Object.freeze([0.22, 0.154, 0.132]),
    }),
    center: Object.freeze([0.187, 0.077, 0.099]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.022,
    pupilShape: 'Compound',
    irisHex: 0xd99b26,
    eyelidHex: 0x2d4a36,
    nocturnal: false,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;


export const MOTION_PROFILE = Object.freeze({
  archetype: 'crustacean_arachnid',
  idle: 'guard',
  strideHz: 1.9,
  sway: 0.056,
  lateral: 0.024,
  counter: 0.048,
  wingLag: 0.32,
  tailLag: 0.28,
  curiosity: 0.36,
  breathHz: 0.64,
  breath: 0.012,
  jawOpen: 0.38,
  windup: 0.22,
  strike: 0.1,
  recovery: 0.28,
  availableActions: AVAILABLE_ACTIONS,
  wingBind: 'folded',
  intelligenceTier: 'Instinct',
  attackStyle: 'spider_fang_stab',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  anatomicalPreset: 'arachnid',
  bendSign: 1,
  eyeSockets: EYE_SOCKETS,
});

const MANTIS_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.26, 0.3], ry: [-0.28, 0.28], rz: [-0.18, 0.18] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.4, 0.48], ry: [-0.52, 0.52], rz: [-0.24, 0.24], bend: 0.48 }),
  head: jointLimits('head', false, { rx: [-0.46, 0.52], ry: [-0.72, 0.72], rz: [-0.32, 0.32], bend: 0.54 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.4], ry: [0, 0], rz: [0, 0] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.28, 0.34], ry: [-0.26, 0.26], rz: [-0.16, 0.16], bend: 0.3 }),
  wing_L_shoulder: jointLimits('wing_L_shoulder', false, { rx: [-0.44, 0.44], ry: [-0.48, 0.48], rz: [-0.95, 0.95] }),
  wing_R_shoulder: jointLimits('wing_R_shoulder', false, { rx: [-0.44, 0.44], ry: [-0.48, 0.48], rz: [-0.95, 0.95] }),
  wing_L_inner: jointLimits('wing_L_inner', false, { rx: [-0.36, 0.36], ry: [-0.44, 0.44], rz: [-0.8, 0.8] }),
  wing_R_inner: jointLimits('wing_R_inner', false, { rx: [-0.36, 0.36], ry: [-0.44, 0.44], rz: [-0.8, 0.8] }),
  wing_L_wrist: jointLimits('wing_L_wrist', false, { rx: [-0.32, 0.32], ry: [-0.46, 0.46], rz: [-0.72, 0.72] }),
  wing_R_wrist: jointLimits('wing_R_wrist', false, { rx: [-0.32, 0.32], ry: [-0.46, 0.46], rz: [-0.72, 0.72] }),
  wing_L_tip: jointLimits('wing_L_tip', false, { rx: [-0.28, 0.28], ry: [-0.42, 0.42], rz: [-0.62, 0.62] }),
  wing_R_tip: jointLimits('wing_R_tip', false, { rx: [-0.28, 0.28], ry: [-0.42, 0.42], rz: [-0.62, 0.62] }),
  leg_L1_upper: jointLimits('leg_L1_upper', false, { rx: [-0.48, 0.48], ry: [-0.38, 0.38], rz: [-0.38, 0.44] }),
  leg_L1_lower: jointLimits('leg_L1_lower', false, { rx: [0, 0.65], ry: [-0.20, 0.20], rz: [-0.24, 0.24] }),
  paw_L1: jointLimits('paw_L1', false, { rx: [-0.40, 0.40], ry: [-0.20, 0.20], rz: [-0.20, 0.20] }),
  leg_R1_upper: jointLimits('leg_R1_upper', false, { rx: [-0.48, 0.48], ry: [-0.38, 0.38], rz: [-0.44, 0.38] }),
  leg_R1_lower: jointLimits('leg_R1_lower', false, { rx: [0, 0.65], ry: [-0.20, 0.20], rz: [-0.24, 0.24] }),
  paw_R1: jointLimits('paw_R1', false, { rx: [-0.40, 0.40], ry: [-0.20, 0.20], rz: [-0.20, 0.20] }),
  leg_L3_upper: jointLimits('leg_L3_upper', false, { rx: [-0.48, 0.48], ry: [-0.38, 0.38], rz: [-0.38, 0.44] }),
  leg_L3_lower: jointLimits('leg_L3_lower', false, { rx: [0, 0.65], ry: [-0.20, 0.20], rz: [-0.24, 0.24] }),
  paw_L3: jointLimits('paw_L3', false, { rx: [-0.40, 0.40], ry: [-0.20, 0.20], rz: [-0.20, 0.20] }),
  leg_R3_upper: jointLimits('leg_R3_upper', false, { rx: [-0.48, 0.48], ry: [-0.38, 0.38], rz: [-0.44, 0.38] }),
  leg_R3_lower: jointLimits('leg_R3_lower', false, { rx: [0, 0.65], ry: [-0.20, 0.20], rz: [-0.24, 0.24] }),
  paw_R3: jointLimits('paw_R3', false, { rx: [-0.40, 0.40], ry: [-0.20, 0.20], rz: [-0.20, 0.20] }),
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'arachnid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_L1_upper', 'leg_L1_lower', 'paw_L1']),
      at: Object.freeze([0, -2 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_R1_upper', 'leg_R1_lower', 'paw_R1']),
      at: Object.freeze([0, -2 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_L3_upper', 'leg_L3_lower', 'paw_L3']),
      at: Object.freeze([0, -2 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_R3_upper', 'leg_R3_lower', 'paw_R3']),
      at: Object.freeze([0, -2 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'mandible',
      bone: 'head',
      at: Object.freeze([0, -3 * VOXEL_SIZE, 6 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

const PAL = Object.freeze({
  // Bog-jade & mist-cyan chitin with spectral mist accents
  chitinJade: paint('scale', 0x2f7d6a),
  chitinMist: paint('scale', 0x6fb8a8),
  chitinDeep: paint('scale', 0x1b4d44),
  chitinBark: paint('ashlar', 0x45544a),
  mistGlow: paint('glaze', 0x9ef0df),
  wingVeil: paint('glaze', 0x7fd4c4),
  wingVein: paint('scale', 0x3b8f7c),
  // Serrated ivory-mist scythe blades
  bladeIvory: paint('ashlar', 0xdceae5),
  bladeEdge: 0xf4fffc,
  bladeSpine: paint('scale', 0x245e52),
  // Faceted amber compound eyes
  eyeAmber: 0xf0c948,
  eyeRim: 0xb38a24,
  eyePseudo: 0x15201d,
  eyeGlint: 0xffffff,
  // Oral cavity / mandibles
  throat: 0x1e332d,
  palate: 0x3c665a,
  gum: 0x528274,
  tongue: 0x78ad9c,
  // Tarsal claws
  clawDark: paint('ashlar', 0x222c28),
});

function evalColor(c, x, y, z, t = 0) {
  return typeof c === 'function' ? c(x, y, z, t) : c;
}

function shadeMantisChitin(x, y, z, ny = 0) {
  // Segmented exoskeleton bands along Z
  const segBand = ((Math.round(z) % 5) + 5) % 5;
  if (segBand === 0) {
    return evalColor(PAL.chitinDeep, x, y, z);
  }
  // Spectral mist vein along dorsal midline & lateral flank ridges
  const ax = Math.abs(x);
  if (ny > 0.65 && ax < 1.8) {
    return evalColor(segBand === 2 ? PAL.mistGlow : PAL.chitinMist, x, y, z);
  }
  if (ny < -0.3) {
    return evalColor(PAL.chitinBark, x, y, z);
  }
  if (segBand === 3 && ny > 0.15) {
    return evalColor(PAL.chitinMist, x, y, z);
  }
  return evalColor(PAL.chitinJade, x, y, z);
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
    fillEllipsoid(draw, cx, cy, cz, r, r, r, shadeFn);
  }
}

function paintWingBlade(draw, p0, p1, halfH, thick, shadeFn, steps = 14) {
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const cx = p0[0] + (p1[0] - p0[0]) * t;
    const cy = p0[1] + (p1[1] - p0[1]) * t;
    const cz = p0[2] + (p1[2] - p0[2]) * t;
    const taper = Math.sin(Math.min(1, t * 0.9 + 0.1) * Math.PI * 0.85);
    const h = Math.max(0.6, halfH * (0.45 + 0.55 * taper));
    const th = Math.max(0.55, thick * (1 - t * 0.28));
    fillEllipsoid(draw, cx, cy, cz, th, h, Math.max(1.0, h * 0.75), (x, y, z) =>
      evalColor(shadeFn, x, y, z, t)
    );
  }
}

function buildProfiles() {
  // Segmented mantis abdomen -> slender mesothorax -> upright elongated prothorax (z = -38..+19)
  const body = axialProfile([
    [-38, 22.8, 1.4, 1.2],
    [-31, 23.6, 4.4, 3.6],
    [-22, 23.2, 7.2, 5.8],
    [-13, 21.8, 6.2, 5.2],
    [-6, 21.0, 4.4, 4.2],
    [1, 22.8, 5.2, 4.8],
    [7, 29.0, 4.0, 3.8],
    [12, 37.5, 3.4, 3.4],
    [16, 45.0, 3.2, 3.2],
    [19, 48.0, 3.0, 3.0],
  ]);

  // Iconic inverted-triangle mantis head tapering down to mandibles (z = 11..25)
  const head = axialProfile([
    [11, 47.2, 3.4, 3.4],
    [15, 48.2, 4.6, 4.4],
    [19, 48.0, 5.4, 4.8],
    [22, 46.8, 3.6, 3.8],
    [25, 45.0, 1.9, 2.4],
  ]);

  return { body, head };
}

export function buildMistScytheMantisRig(assetId = ASSET_ID, ctx = {}) {
  const { body, head } = buildProfiles();
  const lodLevel = ctx.lodLevel ?? 0;
  const vs = ctx.voxelSizeMeters ?? VOXEL_SIZE;

  // Predatory mantis mandibles articulated via oralSculpt
  const hinge = [0, 45, 18];
  const mouth = oralSculpt(head, {
    hinge,
    lip: (z) => 45.4 - 0.18 * Math.max(0, z - 18),
    tip: 25,
    baleen: false,
    skin: (x, y, z, ny) => {
      if (z >= 23) return evalColor(PAL.bladeIvory, x, y, z);
      if (ny > 0.45) return evalColor(PAL.chitinMist, x, y, z);
      return evalColor(PAL.chitinJade, x, y, z);
    },
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const plugTorsoPelvis = loftSocketPlug(body, -6, -1, 0.36, 3);
  const plugNeckTorso = loftSocketPlug(body, 4, -1, 0.28, 2);
  const plugHeadNeck = loftSocketPlug(head, 15, -1, 0.3, 2);
  const plugTailPelvis = loftSocketPlug(body, -27, 1, 0.24, 2);

  const kernel = rig(assetId, vs, 'arachnid', ctx, {
    oral: { ...mouth.meta, back: 19, tip: 25 },
    limits: MANTIS_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    lodStep: 2,
  });


  const semRig = {
    bone(name, parent, pivot, dims, anchor, sculptFn) {
      if (!sculptFn) return kernel.bone(name, parent, pivot);
      const defaultMat = /^wing_/.test(name) ? 'glaze' : 'scale';
      return kernel.bone(name, parent, pivot, dims, anchor, (g) => {
        const origSet = g.set.bind(g);
        g.set = (x, y, z, col, mat) => origSet(
          x,
          y,
          z,
          col,
          typeof mat === 'string' && mat.length > 0 ? mat : defaultMat,
        );
        return sculptFn(g);
      });
    },
  };

function sculptorWithEyeMat(r) {
  const base = sculptor({ bone: r.bone });
  return (name, parent, pivot, lo, hi, fn) => {
    if (name !== 'head' && name !== 'jaw') return base(name, parent, pivot, lo, hi, fn);
    const dims = lo.map((n, i) => hi[i] - n + 1);
    r.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const clear = (x, y, z) => g.clear(x - a, y - b, z - c);
      const point = (x, y, z, color, mat = 'scale') => {
        if (mat === 'eye_cornea' || mat === 'eyelid_skin') {
          g.clear(x - a, y - b, z - c);
          g.set(x - a, y - b, z - c, 0x161414, 'eyelid_skin');
        }
        g.set(x - a, y - b, z - c, color, mat);
      };
      // Same rasterization as AnatomyLoft.sculptor, so the head keeps its canonical silhouette and shading.
      const rod = (nodes, color) => g.sculptTaperedSpine(
        nodes.map(([x, y, z, r0]) => ({ x: x - a, y: y - b, z: z - c, r: r0 })),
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
      fn({ point, clear, loft, rod });
    });
  };
}

  const part = sculptorWithEyeMat(semRig);

  // 1. Pelvis (segmented broad mid-abdomen)
  part('pelvis', 'root', [0, 22, -16], [-10, 14, -29], [10, 32, -2], (draw) => {
    draw.loft(body, -28, -3, shadeMantisChitin);
    // Lateral abdominal leaf-frill flanges
    for (const s of [-1, 1]) {
      for (let z = -25; z <= -11; z += 4) {
        fillEllipsoid(draw, s * 7.2, 22.4, z, 1.5, 1.0, 2.0, PAL.chitinMist);
      }
    }
  });

  // 2. Tail_0 (tapered abdominal tip + twin sensory cerci)
  part('tail_0', 'pelvis', [0, 23, -27], [-7, 17, -42], [7, 29, plugTailPelvis.to ?? -21], (draw) => {
    plugTailPelvis.draw(draw.loft, evalColor(PAL.chitinDeep, 0, 23, -27));
    draw.loft(body, -38, -26, shadeMantisChitin);
    // Twin slender pointed cerci at tip of abdomen
    for (const s of [-1, 1]) {
      fillCapsule(draw, [s * 1.4, 23.0, -36.5], [s * 3.0, 24.4, -41.0], 0.85, 0.45, PAL.mistGlow, 8);
    }
  });

  // 3. Torso (mesothorax & metathorax waist hub)
  part('torso', 'pelvis', [0, 22, -6], [-9, 15, plugTorsoPelvis.from], [9, 31, 7], (draw) => {
    plugTorsoPelvis.draw(draw.loft, evalColor(PAL.chitinJade, 0, 22, -7));
    draw.loft(body, -7, 5, shadeMantisChitin);
  });

  // 4. Neck_0 (elongated upright armored mantis prothorax with dorsal serrated keel)
  part('neck_0', 'torso', [0, 26, 4], [-7, 21, plugNeckTorso.from], [7, 50, 20], (draw) => {
    plugNeckTorso.draw(draw.loft, evalColor(PAL.chitinJade, 0, 26, 4));
    draw.loft(body, 4, 18, shadeMantisChitin);
    // Lateral flared pronotum shield ridges & dorsal mist spines
    for (let k = 0; k < 5; k++) {
      const t = k / 4;
      const py = 29 + t * 16;
      const pz = 7 + t * 9;
      fillEllipsoid(draw, 0, py + 2.8, pz - 1.6, 0.9, 1.3, 1.2, PAL.mistGlow);
      for (const s of [-1, 1]) {
        fillEllipsoid(draw, s * (4.2 - t * 0.6), py, pz, 1.2, 1.0, 1.8, PAL.chitinMist);
      }
    }
  });

  // 5. Head (triangular mantis head, bulging faceted amber compound eyes, twin swept antennae)
  part('head', 'neck_0', [0, 47, 16], [-12, 42, 6], [12, 62, 28], (draw) => {
    plugHeadNeck.draw(draw.loft, evalColor(PAL.chitinJade, 0, 47, 15));
    draw.loft(head, 14, 25, (x, y, z, ny, nx, depth) => {
      const c = mouth.upper(x, y, z, ny, nx, depth);
      if (c == null) return null;
      if (c === mouth.meta.throat || c === PAL.palate || c === PAL.gum) {
        if (z >= 23) return evalColor(PAL.bladeIvory, x, y, z);
        if (ny > 0.45) return evalColor(PAL.chitinMist, x, y, z);
        return evalColor(PAL.chitinJade, x, y, z);
      }
      return c;
    });

    // Interior-only sealed oral back wall (z = 18..19) and enclosed vaulted palate roof (z = 21..22)
    for (let z = 18; z <= 19; z++) {
      for (let x = -2; x <= 2; x++) {
        for (let y = 43; y <= 47; y++) draw.point(x, y, z, mouth.meta.throat);
        draw.point(x, 42, z, evalColor(PAL.chitinDeep, x, 42, z));
      }
      for (const s of [-1, 1]) {
        for (let y = 43; y <= 47; y++) draw.point(s * 3, y, z, evalColor(PAL.chitinDeep, s * 3, y, z));
      }
    }
    for (let z = 21; z <= 22; z++) {
      for (let y = 42; y < 48; y++) draw.clear(0, y, z);
      draw.point(0, 48, z, PAL.palate);
      draw.point(0, 49, z, evalColor(PAL.chitinJade, 0, 49, z));
      for (const s of [-1, 1]) {
        for (let y = 42; y < 46; y++) draw.clear(s, y, z);
        for (let y = 46; y <= 48; y++) draw.point(s, y, z, evalColor(PAL.chitinJade, s, y, z));
        for (let y = 42; y < 45; y++) draw.clear(s * 2, y, z);
        for (let y = 45; y <= 48; y++) draw.point(s * 2, y, z, evalColor(PAL.chitinJade, s * 2, y, z));
      }
    }
    draw.point(0, 48, 23, evalColor(PAL.chitinJade, 0, 48, 23));

    // Iconic wide-set bulging faceted compound eyes & long sweeping antennae
    for (const s of [-1, 1]) {
      fillEllipsoid(draw, s * 6.4, 50.2, 19.6, 2.4, 2.6, 2.4, (x, y, z) =>
        y < 49.0 ? PAL.eyeRim : PAL.eyeAmber
      );
      for (let dx = 7; dx <= 9; dx++) {
        for (let dy = 49; dy <= 51; dy++) {
          for (let dz = 19; dz <= 21; dz++) {
            const c = (dx === 8 && dy === 50 && dz === 21) ? PAL.eyePseudo : (dx === 8 && dy === 51 && dz === 21) ? PAL.eyeGlint : PAL.eyeAmber;
            draw.point(s * dx, dy, dz, c, 'eye_cornea');
          }
        }
      }
      for (let dx = 6; dx <= 8; dx++) {
        for (let dz = 18; dz <= 21; dz++) {
          draw.point(s * dx, 52, dz, PAL.eyeRim, 'eyelid_skin');
          draw.point(s * dx, 53, dz, PAL.eyeRim, 'eyelid_skin');
          draw.point(s * dx, 48, dz, PAL.eyeRim, 'eyelid_skin');
        }
      }

      // Swept-back slender sensory antennae
      fillCapsule(draw, [s * 2.4, 51.6, 21.0], [s * 6.5, 58.5, 16.0], 0.75, 0.55, PAL.chitinMist, 10);
      fillCapsule(draw, [s * 6.5, 58.5, 16.0], [s * 10.6, 60.5, 8.2], 0.55, 0.45, PAL.mistGlow, 10);
    }
  });

  // 6. Jaw (articulated predatory lower mandibles via oralSculpt)
  part('jaw', 'head', hinge, [-4, 41, 17], [4, 46, 26], (draw) => {
    draw.loft(head, 18, 25, (x, y, z, ny, nx, depth) => {
      const c = mouth.lower(x, y, z, ny, nx, depth);
      if (c == null) return null;
      if (c === PAL.tongue || c === PAL.gum) {
        return z >= 23 ? evalColor(PAL.bladeIvory, x, y, z) : evalColor(PAL.chitinJade, x, y, z);
      }
      return c;
    });
    for (let z = 21; z <= 22; z++) {
      for (let y = 44; y <= 46; y++) draw.clear(0, y, z);
      draw.point(0, 42, z, evalColor(PAL.chitinDeep, 0, 42, z));
      draw.point(0, 43, z, PAL.tongue);
      for (const s of [-1, 1]) {
        for (let y = 44; y <= 46; y++) draw.clear(s, y, z);
        draw.point(s, 42, z, evalColor(PAL.chitinDeep, s, 42, z));
        draw.point(s, 43, z, evalColor(PAL.chitinDeep, s, 43, z));
        draw.clear(s * 2, 46, z);
        for (let y = 42; y <= 45; y++) draw.point(s * 2, y, z, evalColor(PAL.chitinJade, s * 2, y, z));
      }
    }
    draw.point(0, 43, 23, evalColor(PAL.bladeIvory, 0, 43, 23));
  });

  // 7. Strong Raptorial Scythe Forelimbs (multi-segment with serrated mist-ivory blade edges)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const xRange = (inner, outer) => (s < 0 ? [-outer, -inner] : [inner, outer]);

    // Upper raptorial arm (elongated coxa + muscular serrated femur held ready)
    const [ux0, ux1] = xRange(2, 16);
    part(`arm_${side}_upper`, 'neck_0', [s * 4, 42, 14], [ux0, 24, 12], [ux1, 45, 29], (draw) => {
      // Coxa dropping down-forward from prothorax
      fillCapsule(draw, [s * 4.0, 42.0, 14.5], [s * 9.5, 29.5, 18.5], 2.1, 2.0, PAL.chitinJade, 12);
      // Muscular raptorial femur angling forward-up with ventral mist spines
      fillCapsule(draw, [s * 9.5, 29.5, 18.5], [s * 11.8, 37.5, 27.2], 2.5, 2.2, (x, y, z) =>
        y > 35 ? PAL.chitinMist(x, y, z) : PAL.chitinJade(x, y, z)
      );
      // Serrated ventral femoral teeth
      for (let k = 0; k < 4; k++) {
        const t = (k + 1) / 5;
        const tx = s * (9.8 + 1.8 * t);
        const ty = 29.0 + 7.0 * t - 2.2;
        const tz = 19.0 + 8.0 * t;
        fillEllipsoid(draw, tx, ty, tz, 0.7, 1.3, 0.8, PAL.bladeIvory);
      }
    });

    // Lower raptorial scythe blade (curved mist-edged tibia + razor hook)
    const [lx0, lx1] = xRange(5, 17);
    part(`arm_${side}_lower`, `arm_${side}_upper`, [s * 12, 37, 27], [lx0, 14, 18], [lx1, 40, 38], (draw) => {
      // Curved outer spine of the scythe
      fillCapsule(draw, [s * 11.8, 37.5, 27.5], [s * 11.2, 28.0, 34.5], 1.8, 1.5, PAL.bladeSpine, 12);
      fillCapsule(draw, [s * 11.2, 28.0, 34.5], [s * 9.4, 16.5, 29.0], 1.5, 0.85, PAL.mistGlow, 14);
      // Razor inner ivory cutting edge + serrated scythe teeth
      for (let k = 0; k < 6; k++) {
        const t = k / 5;
        const bx = s * (11.2 - t * 1.4);
        const by = 34.5 - t * 14.5;
        const bz = 29.2 + Math.sin(t * Math.PI) * 3.8 - t * 1.2;
        fillEllipsoid(draw, bx, by, bz - 1.6, 0.7, 1.2, 1.8, k % 2 === 0 ? PAL.bladeEdge : PAL.bladeIvory);
      }
      // Razor hooked scythe tip
      fillCapsule(draw, [s * 9.4, 16.5, 29.0], [s * 8.6, 15.2, 25.4], 0.85, 0.5, PAL.bladeEdge, 6);
    });
  }

  // 8. Mandatory 4-Segment Folded Thin Mist Wings (wing_{L,R}_{shoulder,inner,wrist,tip})
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const xRange = (inner, outer) => (s < 0 ? [-outer, -inner] : [inner, outer]);

    const [sx0, sx1] = xRange(2, 10);
    part(`wing_${side}_shoulder`, 'torso', [s * 4, 26, 2], [sx0, 22, -6], [sx1, 31, 5], (draw) => {
      fillEllipsoid(draw, s * 5.2, 26.8, -0.5, 2.2, 2.2, 3.8, PAL.chitinJade);
      paintWingBlade(draw, [s * 5.0, 27.8, 2.0], [s * 6.8, 27.2, -5.0], 1.5, 0.8, PAL.chitinMist, 8);
    });

    const [ix0, ix1] = xRange(3, 12);
    part(`wing_${side}_inner`, `wing_${side}_shoulder`, [s * 6, 27, -4], [ix0, 21, -17], [ix1, 32, -2], (draw) => {
      paintWingBlade(
        draw,
        [s * 6.2, 27.6, -3.5],
        [s * 8.2, 26.8, -15.5],
        2.6,
        0.75,
        (x, y, z, t) =>
          ((Math.round(z) & 3) === 0) ? PAL.wingVein(x, y, z) : t > 0.5 ? PAL.wingVeil(x, y, z) : PAL.chitinMist(x, y, z),
        12
      );
    });

    const [wx0, wx1] = xRange(3, 13);
    part(`wing_${side}_wrist`, `wing_${side}_inner`, [s * 8, 27, -15], [wx0, 20, -28], [wx1, 32, -13], (draw) => {
      paintWingBlade(
        draw,
        [s * 8.0, 26.8, -14.5],
        [s * 7.8, 26.2, -26.5],
        2.5,
        0.7,
        (x, y, z, t) =>
          t > 0.65 ? PAL.mistGlow(x, y, z) : ((Math.round(z) & 3) === 0) ? PAL.wingVein(x, y, z) : PAL.wingVeil(x, y, z),
        12
      );
    });

    const [tx0, tx1] = xRange(2, 12);
    part(`wing_${side}_tip`, `wing_${side}_wrist`, [s * 7, 26, -26], [tx0, 20, -39], [tx1, 31, -24], (draw) => {
      paintWingBlade(
        draw,
        [s * 7.4, 26.2, -25.5],
        [s * 4.4, 25.4, -37.5],
        2.0,
        0.65,
        (x, y, z, t) =>
          t > 0.6 ? PAL.mistGlow(x, y, z) : PAL.wingVeil(x, y, z),
        12
      );
    });
  }

  // 9. Four Long Slender Articulated Cursorial Walking Legs (grounded strictly flush at y = 0)
  const legSpecs = [
    { side: 'L1', parent: 'torso', s: -1, hip: [-5, 20, 1], knee: [-16, 23, 5], foot: [-18, 2, 6] },
    { side: 'R1', parent: 'torso', s: 1, hip: [5, 20, 1], knee: [16, 23, 5], foot: [18, 2, 6] },
    { side: 'L3', parent: 'pelvis', s: -1, hip: [-6, 20, -10], knee: [-18, 24, -15], foot: [-20, 2, -18] },
    { side: 'R3', parent: 'pelvis', s: 1, hip: [6, 20, -10], knee: [18, 24, -15], foot: [20, 2, -18] },
  ];

  for (const lg of legSpecs) {
    const fx = evenLo(lg.foot[0]);
    const fz = evenLo(lg.foot[2]);
    const kx = evenLo(lg.knee[0]);
    const kz = evenLo(lg.knee[2]);

    // Slender femur rising outward to elevated insect knee
    const uxMin = Math.min(lg.hip[0], kx) - 3;
    const uxMax = Math.max(lg.hip[0], kx) + 3;
    const uzMin = Math.min(lg.hip[2], kz) - 3;
    const uzMax = Math.max(lg.hip[2], kz) + 3;
    part(`leg_${lg.side}_upper`, lg.parent, lg.hip, [uxMin, 16, uzMin], [uxMax, 28, uzMax], (draw) => {
      fillCapsule(draw, lg.hip, [kx, lg.knee[1], kz], 2.0, 1.5, PAL.chitinJade, 12);
      // Leaf-like camouflage knee lobe
      fillEllipsoid(draw, kx, lg.knee[1] + 1.2, kz, 1.6, 2.0, 1.6, PAL.chitinBark);
    });

    // Long slender tibia sweeping down to tarsus ankle
    const lxMin = Math.min(kx, fx) - 3;
    const lxMax = Math.max(kx, fx) + 3;
    const lzMin = Math.min(kz, fz) - 3;
    const lzMax = Math.max(kz, fz) + 3;
    part(`leg_${lg.side}_lower`, `leg_${lg.side}_upper`, [kx, lg.knee[1], kz], [lxMin, 1, lzMin], [lxMax, 26, lzMax], (draw) => {
      fillCapsule(draw, [kx, lg.knee[1], kz], [fx, 2.6, fz], 1.45, 1.1, (x, y, z) =>
        ((Math.round(y) & 3) === 0) ? PAL.chitinMist(x, y, z) : PAL.chitinJade(x, y, z)
      );
    });

    // Articulated insect tarsal foot grounded strictly flush at y = 0 on both LOD0 and LOD1
    part(`paw_${lg.side}`, `leg_${lg.side}_lower`, [fx, 2, fz], [fx - 4, 0, fz - 4], [fx + 4, 4, fz + 4], (draw) => {
      for (let dx = -1; dx <= 1; dx++) {
        for (let dz = -1; dz <= 1; dz++) {
          draw.point(fx + dx, 0, fz + dz, evalColor(PAL.clawDark, fx + dx, 0, fz + dz));
          draw.point(fx + dx, 1, fz + dz, evalColor(PAL.chitinBark, fx + dx, 1, fz + dz));
          draw.point(fx + dx, 2, fz + dz, evalColor(PAL.chitinJade, fx + dx, 2, fz + dz));
        }
      }
      // Spreading twin insect tarsal claws at y = 0
      for (const cdx of [-2, 2]) {
        draw.point(fx + cdx, 0, fz + 2, evalColor(PAL.clawDark, fx + cdx, 0, fz + 2));
        draw.point(fx + cdx, 0, fz - 2, evalColor(PAL.clawDark, fx + cdx, 0, fz - 2));
      }
    });
  }

  const handle = kernel.complete();
  const baseAnimate = handle.animate.bind(handle);
  handle.animate = (timeSec, action = 'idle', dtSec = 1 / 60) => {
    baseAnimate(timeSec, action, dtSec);
    const j = handle.joints;
    const key = typeof action === 'string' ? action : 'idle';
    const isMoving = key === 'walk' || key === 'run' || key === 'prowl' || key === 'backstep' || key === 'attack_charge';
    const isSleep = key === 'sleep' || key === 'death';
    if (!isSleep) {
      if (j.pelvis) {
        if (j.pelvis.position && j.pelvis.pivotLocal) {
          j.pelvis.position.y = j.pelvis.pivotLocal.y + (isMoving ? Math.max(0, Math.sin(timeSec * (key === 'run' ? 9.5 : 5.8)) * 0.01) : 0);
        }
        j.pelvis.rotation.x = 0;
        j.pelvis.rotation.z = Math.max(-0.02, Math.min(0.02, j.pelvis.rotation.z));
      }
      if (j.torso) j.torso.rotation.x = Math.max(-0.04, Math.min(0.02, j.torso.rotation.x));
      if (isMoving) {
        const isFast = key === 'run' || key === 'attack_charge';
        const spd = isFast ? 9.5 : key === 'prowl' ? 4.2 : 5.8;
        for (const [tag, xSign, zSign, phOff] of [['L1', -1, -1, 0], ['R1', 1, -1, Math.PI], ['L3', -1, 1, Math.PI], ['R3', 1, 1, 0]]) {
          const ph = timeSec * spd + phOff;
          const sw = Math.max(0, Math.sin(ph));
          const swp = Math.cos(ph);
          const up = j[`leg_${tag}_upper`];
          const lo = j[`leg_${tag}_lower`];
          const pw = j[`paw_${tag}`];
          if (up) { up.rotation.x = zSign * (isFast ? 0.24 : 0.16) * sw; up.rotation.y = xSign * (isFast ? 0.22 : 0.15) * swp; up.rotation.z = xSign * (isFast ? 0.18 : 0.12) * sw; }
          if (lo) { lo.rotation.x = (isFast ? 0.34 : 0.22) * sw; lo.rotation.y = 0; lo.rotation.z = -xSign * (isFast ? 0.10 : 0.06) * sw; }
          if (pw) { pw.rotation.x = 0; pw.rotation.y = 0; pw.rotation.z = 0; }
        }
      } else {
        for (const tag of ['L1', 'R1', 'L3', 'R3']) {
          for (const k of [`leg_${tag}_upper`, `leg_${tag}_lower`, `paw_${tag}`]) {
            if (j[k]) { j[k].rotation.x = 0; j[k].rotation.y = 0; j[k].rotation.z = 0; }
          }
        }
      }
    }
  };
  if (ctx.scope?.onDispose) {
    const dispose = handle.dispose.bind(handle);
    const cancel = ctx.scope.onDispose(dispose);
    handle.dispose = () => {
      cancel?.();
      dispose();
    };
  }
  return Object.assign(handle, {
    oral: { ...mouth.meta, back: 19, tip: 25 },
    availableActions: AVAILABLE_ACTIONS,
    motionProfile: MOTION_PROFILE,
    motionFit: MOTION_FIT,
    lodLevel,
  });
}

function _w7b_orig_buildVisual(ctx = {}) {
  return buildMistScytheMantisRig(ASSET_ID, ctx);
}

function _w7b_orig_createInstance(ctx = {}) {
  return buildMistScytheMantisRig(ASSET_ID, ctx);
}

function _w7b_orig_build(ctx = {}) {
  return buildMistScytheMantisRig(ASSET_ID, ctx);
}

const MANTIS_ARCHETYPE_INSTANCE = new IsekaiMonsterEcologyArchetypeBase({
  id: ASSET_ID,
  name: '雾镰螳螂',
  nameEn: 'Mist-Scythe Bog Mantis',
  lore: '借浓雾伪装潜伏于沼泽古柏间的猎杀型螳螂怪物，雾青苍翠甲壳缀以幽雾纹路，双前镰布满锯齿刃缘，并配四段折叠薄翼与四条细长步足。',
  tags: [
    'monster',
    'ecology',
    'insect',
    'mist_scythe_mantis',
    'raptorial_scythe',
    'winged',
  ],
  rigCategory: 'arachnid',
  sizeTier: 'large_beast',
  threatRank: 'B',
  habitatBiome: 'mistfen_cypress_bog',
  breakableParts: ['raptorial_fore_scythes', 'mist_wing_elytra'],
  weaknessDamageType: 'fire_slashing',
  voxelSize: VOXEL_SIZE,
  buildRigFn(opts = {}) {
    return buildMistScytheMantisRig(ASSET_ID, {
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
  id: ASSET_ID,
  itemId: ITEM_ID,
  packId: PACK_ID,
  name: '雾镰螳螂',
  nameEn: 'Mist-Scythe Bog Mantis',
  lore: '借浓雾伪装潜伏于沼泽古柏间的猎杀型螳螂怪物，雾青苍翠甲壳缀以幽雾纹路，双前镰布满锯齿刃缘，并配四段折叠薄翼与四条细长步足。',
  category: 'creature',
  domain: 'monsters',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  worldSize: Object.freeze({ w: 0.98, h: 1.38, d: 1.76 }),
  tags: Object.freeze([
    'monster',
    'ecology',
    'insect',
    'mist_scythe_mantis',
    'raptorial_scythe',
    'winged',
  ]),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 152,
    maxPrimitives: 216,
    sharedMaterialKeys: Object.freeze(['scale_chitin', 'jade_chitin', 'mist_wing', 'scythe_blade']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'arachnid',
    sizeTier: 'large_beast',
    threatRank: 'B',
    habitatBiome: 'mistfen_cypress_bog',
    breakableParts: Object.freeze(['raptorial_fore_scythes', 'mist_wing_elytra']),
    weaknessDamageType: 'fire_slashing',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'mist_scythe_mantis',
  }),
  eyeSockets: EYE_SOCKETS,
  motionProfile: MOTION_PROFILE,
  eyeProfile: EYE_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT,
  polymorphicInstance: MANTIS_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
