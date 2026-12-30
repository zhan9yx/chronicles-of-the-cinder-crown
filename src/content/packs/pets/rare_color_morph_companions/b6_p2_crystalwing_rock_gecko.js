/**
 * @file src/content/packs/pets/rare_color_morph_companions/b6_p2_crystalwing_rock_gecko.js
 * S5_PHASE2 Wave P2F52 Seat neon01:
 * `c9_pet_crystalwing_rock_gecko` (packId: `pack_c9_rare_color_morph_companions`)
 * 晶翼小岩蜥 / Crystal-Fin Rock Gecko (Tiny Amethyst-and-Tangerine Rare Companion).
 *
 * Creature V3.2 upgrades:
 * - Pocket-sized amethyst-crystal and tangerine-banded rock gecko lofted continuously
 *   (`axialProfile` + `sculptor` + `loftSocketPlug`) from a plump banded leopard-gecko
 *   nutrient tail (`tail_0 -> tail_1`) through a low-slung dappled torso (`pelvis -> torso`),
 *   braided-cord mini miner-lantern neck pendant (`neck_0`), and expressive wide-eyed gecko
 *   head (`head`) with articulated jaws via `oralSculpt` (`oral: mouth.meta`, `mouth.upper`,
 *   `mouth.lower`).
 * - Mandatory 4-segment folded prismatic crystal wing-fins on both sides
 *   (`wing_{L,R}_shoulder -> wing_{L,R}_inner -> wing_{L,R}_wrist -> wing_{L,R}_tip`)
 *   faceted in translucent amethyst (`0xc084fc` / `0xe879f9`) with refracting cyan edges
 *   (`0x67e8f9`).
 * - Four agile splayed gecko legs (`leg_{FL,FR,BL,BR}_{upper,lower}`, `paw_{FL,FR,BL,BR}`)
 *   with wide fan-splayed yellow adhesive toe pads resting strictly flush at `y = 0` on both
 *   LOD0 and LOD1, wired to `JointConstraints` (`jointLimits`) and `motionFit`
 *   (`preset: 'plantigrade'`).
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
  clade: "lizardfolk_reptile",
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
      lashHex: "#221b18",
      eyelidHex: "#3c362c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.55,
      eyeGlowHex: "#6ce6ff",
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
        -0.056,
        0.008,
        0.032
      ],
      "max": [
        -0.04,
        0.04,
        0.064
      ]
    },
    "center": [
      -0.048,
      0.024,
      0.048
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.008,
    "pupilShape": "VerticalSlit",
    "irisHex": "#6ce6ff",
    "eyelidHex": "#d67e38",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#6ce6ff",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.048,
        0.008,
        0.032
      ],
      "max": [
        0.064,
        0.04,
        0.064
      ]
    },
    "center": [
      0.056,
      0.024,
      0.048
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.008,
    "pupilShape": "VerticalSlit",
    "irisHex": "#6ce6ff",
    "eyelidHex": "#d67e38",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#6ce6ff",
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


export const ASSET_ID = 'c9_pet_crystalwing_rock_gecko';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c9_rare_color_morph_companions';
export const VOXEL_SIZE = 0.008;

const evenLo = (v) => Math.floor(v / 2) * 2;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'fly_flap',
  'fly_glide',
  'attack',
  'attack_bite',
  'roar',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'special',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: true,
  nightGlow: 0.42,
  moodTint: Object.freeze([0.88, 0.72, 0.34]),
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.056, 0.008, 0.032], max: [-0.04, 0.04, 0.064] }, center: [-0.048, 0.024, 0.048], facing: [-1, 0, 0], voxelSize: 0.008, pupilShape: 'VerticalSlit', irisHex: '#261d14', eyelidHex: '#d67e38', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.048, 0.008, 0.032], max: [0.064, 0.04, 0.064] }, center: [0.056, 0.024, 0.048], facing: [1, 0, 0], voxelSize: 0.008, pupilShape: 'VerticalSlit', irisHex: '#261d14', eyelidHex: '#d67e38', nocturnal: true },
]);

function sculptHeadWithMat(rigHandle, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  rigHandle.bone('head', parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const point = (x, y, z, color, mat = 1) => {
      if (color) g.set(x - a, y - b, z - c, color, mat);
    };
    const clear = (x, y, z) => {
      g.clear(x - a, y - b, z - c);
    };
    const rod = (nodes, color, mat = 1) => {
      g.sculptTaperedSpine(
        nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
        { color, material: mat, stepsPerSeg: 44 }
      );
    };
    const loft = (profile, start, end, shade) => {
      for (let z = start; z <= end; z++) {
        const [cy, rx, ry] = profile(z);
        for (let x = -Math.floor(rx); x <= rx; x++) {
          const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
          for (let y = Math.ceil(cy - dy); y <= cy + dy; y++) {
            const res = typeof shade === 'function'
              ? shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy))
              : shade;
            if (res == null) continue;
            if (Array.isArray(res)) point(x, y, z, res[0], res[1]);
            else point(x, y, z, res, 1);
          }
        }
      }
    };
    draw({ point, clear, rod, loft });
  });
}


export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'plantigrade',
  wingBind: 'spread',
  attackStyle: 'tongue_snap',
  intelligenceTier: 'Low',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  idle: 'guard',
  strideHz: 1.92,
  sway: 0.068,
  lateral: 0.052,
  bob: 0.002,
  headBob: 0.032,
  jawOpen: 0.42,
  tailLag: 0.48,
  crestLag: 0.24,
  breathHz: 0.62,
  breath: 0.002,
  curiosity: 0.52,
  windup: 0.2,
  strike: 0.1,
  recovery: 0.24,
  availableActions: AVAILABLE_ACTIONS,
});

const GECKO_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.24, 0.28], ry: [-0.34, 0.34], rz: [-0.18, 0.18] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.36, 0.42], ry: [-0.46, 0.46], rz: [-0.22, 0.22], bend: 0.4 }),
  head: jointLimits('head', false, { rx: [-0.34, 0.4], ry: [-0.52, 0.52], rz: [-0.24, 0.24], bend: 0.42 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.44], ry: [0, 0], rz: [0, 0] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.26, 0.3], ry: [-0.46, 0.46], rz: [-0.18, 0.18], bend: 0.4 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.28, 0.32], ry: [-0.54, 0.54], rz: [-0.2, 0.2], bend: 0.46 }),
  wing_L_shoulder: jointLimits('wing_L_shoulder', false, { rx: [-0.4, 0.4], ry: [-0.48, 0.48], rz: [-0.95, 0.85] }),
  wing_R_shoulder: jointLimits('wing_R_shoulder', false, { rx: [-0.4, 0.4], ry: [-0.48, 0.48], rz: [-0.85, 0.95] }),
  wing_L_inner: jointLimits('wing_L_inner', false, { rx: [-0.32, 0.32], ry: [-0.4, 0.4], rz: [-0.75, 0.75] }),
  wing_R_inner: jointLimits('wing_R_inner', false, { rx: [-0.32, 0.32], ry: [-0.4, 0.4], rz: [-0.75, 0.75] }),
  wing_L_wrist: jointLimits('wing_L_wrist', false, { rx: [-0.28, 0.28], ry: [-0.36, 0.36], rz: [-0.68, 0.68] }),
  wing_R_wrist: jointLimits('wing_R_wrist', false, { rx: [-0.28, 0.28], ry: [-0.36, 0.36], rz: [-0.68, 0.68] }),
  wing_L_tip: jointLimits('wing_L_tip', false, { rx: [-0.24, 0.24], ry: [-0.3, 0.3], rz: [-0.58, 0.58] }),
  wing_R_tip: jointLimits('wing_R_tip', false, { rx: [-0.24, 0.24], ry: [-0.3, 0.3], rz: [-0.58, 0.58] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 0.72], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 0.72], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.72, 0], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.72, 0], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'plantigrade',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'paw_FL']),
      at: Object.freeze([0, -3 * VOXEL_SIZE, 2 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'paw_FR']),
      at: Object.freeze([0, -3 * VOXEL_SIZE, 2 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'paw_BL']),
      at: Object.freeze([0, -3 * VOXEL_SIZE, 2 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'paw_BR']),
      at: Object.freeze([0, -3 * VOXEL_SIZE, 2 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, 0, 10 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

// Grounded in official rareCritterSpecs.js (c9_pet_crystalwing_rock_gecko)
const PAL = Object.freeze({
  // Amethyst-purple & tangerine-orange leopard-gecko skin
  dorsalPurple: paint('scale', 0x6b21a8),
  midPurple: paint('scale', 0xa855f7),
  coatOrange: paint('scale', 0xfb923c),
  limbOrange: paint('scale', 0xf97316),
  peachBand: paint('scale', 0xfdba74),
  bellyCream: paint('scale', 0xffedd5),
  morphSpot: paint('glaze', 0x38bdf8),
  // Translucent faceted amethyst-cyan crystal wing-fins
  crystalViolet: paint('glaze', 0xc084fc),
  crystalOrchid: paint('glaze', 0xe879f9),
  crystalCyan: paint('glaze', 0x67e8f9),
  crystalGlint: 0xfef9c3,
  // Splayed adhesive gecko toe pads
  toePadGold: 0xfde047,
  // Braided-cord mini miner-lantern neck pendant
  cordLeather: paint('ashlar', 0x78350f),
  cordTeal: paint('ashlar', 0x0f766e),
  cordTrim: 0x2dd4bf,
  lanternBrass: 0xfacc15,
  lanternGlow: 0xfef9c3,
  // Expressive gecko eyes, nose & mouth
  noseDark: 0x431407,
  eyeDark: 0x0f172a,
  eyeGlint: 0xfef9c3,
  throat: 0x4a1d2e,
  palate: 0x9d4edd,
  gum: 0x344226,
  tongue: 0xfda4af,
});

function evalColor(c, x, y, z, t = 0) {
  return typeof c === 'function' ? c(x, y, z, t) : c;
}

function shadeGeckoBody(x, y, z, ny = 0) {
  if (ny < -0.25) return evalColor(PAL.bellyCream, x, y, z);
  const ax = Math.abs(Math.round(x));
  const rz = Math.round(z);
  // Refracting sky-cyan morph spots along flanks
  if (ny > 0.05 && ny < 0.55 && ax >= 4 && ((rz % 6) + 6) % 6 === 2) {
    return evalColor(PAL.morphSpot, x, y, z);
  }
  // Alternating amethyst-purple & tangerine-orange leopard-gecko bands
  const band = ((Math.floor(rz / 3) % 2) + 2) % 2;
  if (ny > 0.62 && ax <= 2) {
    return evalColor(band === 0 ? PAL.dorsalPurple : PAL.crystalOrchid, x, y, z);
  }
  return evalColor(band === 0 ? PAL.midPurple : PAL.coatOrange, x, y, z);
}

function shadeGeckoHead(x, y, z, ny = 0) {
  if (ny < -0.24) return evalColor(PAL.bellyCream, x, y, z);
  if (ny > 0.55 && Math.abs(x) <= 2.5) return evalColor(PAL.dorsalPurple, x, y, z);
  if (z >= 25 && ny > 0.05) return evalColor(PAL.peachBand, x, y, z);
  return evalColor(((Math.round(z) & 2) === 0) ? PAL.coatOrange : PAL.midPurple, x, y, z);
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

function fillCapsule(draw, a, b, rA, rB, shadeFn, steps = 10) {
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const cx = a[0] + (b[0] - a[0]) * t;
    const cy = a[1] + (b[1] - a[1]) * t;
    const cz = a[2] + (b[2] - a[2]) * t;
    const r = rA + (rB - rA) * t;
    fillEllipsoid(draw, cx, cy, cz, r, r, r, (x, y, z) => evalColor(shadeFn, x, y, z, t));
  }
}

function paintCrystalFinPanel(draw, xStart, xEnd, yStart, yEnd, zFront0, zBack0, zFront1, zBack1) {
  const xMin = Math.min(xStart, xEnd);
  const xMax = Math.max(xStart, xEnd);
  const span = Math.max(1, xMax - xMin);
  for (let x = xMin; x <= xMax; x++) {
    const t = Math.abs(x - xStart) / span;
    const yCur = Math.round(yStart + (yEnd - yStart) * t);
    const zF = Math.round(zFront0 + (zFront1 - zFront0) * t);
    const zB = Math.round(zBack0 + (zBack1 - zBack0) * t);
    for (let z = zB; z <= zF; z++) {
      const isEdge = z >= zF - 1 || z <= zB + 1 || t > 0.86;
      const isFacet = ((Math.abs(x) + z) % 4 + 4) % 4 === 0;
      const col = isEdge
        ? PAL.crystalCyan(x, yCur, z)
        : isFacet
          ? PAL.crystalOrchid(x, yCur, z)
          : PAL.crystalViolet(x, yCur, z);
      draw.point(x, yCur, z, col);
      draw.point(x, yCur + 1, z, isEdge ? PAL.crystalGlint : PAL.crystalViolet(x, yCur + 1, z));
    }
  }
}

function buildProfiles() {
  // Low-slung agile gecko trunk & expressive wide head (z = -14..+32, strictly ascending)
  const body = axialProfile([
    [-14, 10.5, 5.4, 4.4],
    [-6, 11.2, 7.6, 5.4],
    [4, 11.8, 7.8, 5.6],
    [12, 13.0, 5.8, 4.8],
    [18, 15.6, 5.4, 4.6],
    [24, 17.0, 7.6, 6.0],
    [30, 16.4, 5.8, 4.6],
    [34, 15.8, 3.6, 3.4],
  ]);

  // Plump banded leopard-gecko nutrient tail (z = -40..-8, strictly ascending)
  const tail = axialProfile([
    [-40, 8.2, 1.8, 1.6],
    [-32, 9.6, 4.8, 3.8],
    [-22, 10.4, 6.2, 4.8],
    [-14, 10.6, 4.8, 4.0],
    [-8, 11.0, 6.4, 5.0],
  ]);

  return { body, tail };
}

function buildCrystalwingRockGeckoRig(assetId, options = {}) {
  const {
    lodLevel = 0,
    motionProfile = MOTION_PROFILE,
    availableActions = AVAILABLE_ACTIONS,
    motionFit = MOTION_FIT,
  } = options;

  const { body, tail } = buildProfiles();

  const mouth = oralSculpt(body, {
    hinge: [0, 15.6, 22.0],
    lip: (z) => 15.6 - (z - 22.0) * 0.05,
    tip: 33.4,
    baleen: false,
    skin: (x, y, z, v) => shadeGeckoHead(x, y, z, v),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const kernel = rig(
    assetId,
    VOXEL_SIZE,
    'quadruped',
    { ...options, lodLevel },
    {
      oral: { ...mouth.meta, back: 24, tip: 31 },
      limits: GECKO_JOINT_LIMITS,
      motionFit,
      motionProfile,
      availableActions,
      lodStep: 2,
      solve(n, t, clip) {
        const isGlide = clip === 'fly_flap' || clip === 'fly_glide' || clip === 'special';
        const isPlay = clip === 'attack' || clip === 'roar';
        // Shimmering crystal dorsal wing-fin flutter
        if (n.name.startsWith('wing_')) {
          const s = n.name.includes('_L_') ? 1 : -1;
          const freq = isGlide ? 8.0 : isPlay ? 6.2 : 2.6;
          const amp = isGlide ? 0.42 : isPlay ? 0.24 : 0.08;
          if (n.name.endsWith('_shoulder')) {
            n.rotation.z = s * (0.28 + amp * Math.sin(t * freq));
          } else if (n.name.endsWith('_inner')) {
            n.rotation.z = s * (amp * 0.75 * Math.sin(t * freq - 0.4));
          } else if (n.name.endsWith('_wrist')) {
            n.rotation.z = s * (amp * 0.65 * Math.sin(t * freq - 0.8));
          } else if (n.name.endsWith('_tip')) {
            n.rotation.z = s * (amp * 0.55 * Math.sin(t * freq - 1.2));
          }
        }
        // Happy plump leopard-gecko tail wag
        if (n.name === 'tail_0') {
          n.rotation.y += 0.16 * Math.sin(t * 3.4);
        } else if (n.name === 'tail_1') {
          n.rotation.y += 0.22 * Math.sin(t * 3.4 - 0.6);
        }
      },
    }
  );

  // I6-W14: Canonical multi-material PBR bone wrapper (preserves eye_cornea & eyelid_skin)
  const _w14OrigBone = kernel.bone;
  const _w14EnsureMat = (g, key) => {
    if (!g._matIndexByKey) g._matIndexByKey = new Map();
    let idx = g._matIndexByKey.get(key);
    if (!idx) {
      g.materialKeys.push(key);
      idx = g.materialKeys.length;
      g._matIndexByKey.set(key, idx);
    }
    return idx;
  };
const _w14ResolveMat_LUT = [
  [107, 33, 168, 'scale', null],
  [168, 85, 247, 'scale', null],
  [251, 146, 60, 'scale', null],
  [249, 115, 22, 'scale', null],
  [253, 186, 116, 'scale', null],
  [56, 189, 248, 'scale', null],
  [255, 237, 213, 'skin_living', null],
  [253, 224, 71, 'skin_living', null],
  [67, 20, 7, 'skin_living', null],
  [74, 29, 46, 'skin_living', null],
  [157, 78, 221, 'skin_living', null],
  [52, 66, 38, 'skin_living', null],
  [253, 164, 175, 'skin_living', null],
  [192, 132, 252, 'glass', null],
  [232, 121, 249, 'glass', null],
  [103, 232, 249, 'glass', null],
  [254, 249, 195, 'emissive_rune', null],
  [120, 53, 15, 'fur', null],
  [15, 118, 110, 'fabric', null],
  [45, 212, 191, 'fabric', null],
  [250, 204, 21, 'brass', null],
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
  kernel.bone = (name, parent, origin, dims, anchor, sculptFn) => {
    if (!sculptFn) return _w14OrigBone(name, parent, origin, dims, anchor, sculptFn);
    const primaryMat = 'scale';
    return _w14OrigBone(name, parent, origin, dims, anchor, (g, ...rest) => {
      g.materialKeys = [primaryMat];
      g._matIndexByKey = new Map([[primaryMat, 1]]);
      sculptFn(g, ...rest);
      const cells = g.cells;
      if (!cells) return;
      for (let i = 0; i < cells.length; i++) {
        const val = cells[i];
        if (!val) continue;
        const slot = val >>> 24;
        const curKey = slot > 0 ? g.materialKeys[slot - 1] : null;
        if (curKey === 'eye_cornea' || curKey === 'eyelid_skin') continue;
        const rgb = val & 0xFFFFFF;
        const r = (rgb >>> 16) & 255;
        const gr = (rgb >>> 8) & 255;
        const b = rgb & 255;
        const nextKey = _w14ResolveMat(name, r, gr, b, primaryMat);
        if (nextKey !== curKey) {
          cells[i] = ((_w14EnsureMat(g, nextKey) << 24) | rgb) >>> 0;
        }
      }
    });
  };

  const part = sculptor(kernel);

  // 1. Dappled gecko pelvis (`pelvis`, z = -14..0)
  part('pelvis', 'root', [0, 11, -7], [-10, 5, -18], [10, 20, 8], (draw) => {
    draw.loft(body, -14, 0, (x, y, z, ny) => shadeGeckoBody(x, y, z, ny), { capStart: true, capEnd: true });
  });

  // 2. Plump banded leopard-gecko nutrient tail (`tail_0` -> `tail_1`)
  const tail0Plug = loftSocketPlug(tail, -14, 1, 0.34, 2);
  part('tail_0', 'pelvis', [0, 11, -14], [-8, 5, -28], [8, 18, -10], (draw) => {
    draw.loft(tail, -26, -14, (x, y, z, ny) => {
      if (ny < -0.25) return evalColor(PAL.bellyCream, x, y, z);
      return ((Math.floor(Math.round(z) / 3) & 1) === 0)
        ? evalColor(PAL.midPurple, x, y, z)
        : evalColor(PAL.peachBand, x, y, z);
    });
    tail0Plug.draw(draw.loft, (x, y, z, ny) => shadeGeckoBody(x, y, z, ny));
  });

  const tail1Plug = loftSocketPlug(tail, -26, 1, 0.36, 2);
  part('tail_1', 'tail_0', [0, 10, -26], [-8, 4, -42], [8, 16, -22], (draw) => {
    draw.loft(tail, -40, -26, (x, y, z, ny) => {
      if (ny < -0.25) return evalColor(PAL.bellyCream, x, y, z);
      if (z <= -36) return evalColor(PAL.dorsalPurple, x, y, z);
      return ((Math.floor(Math.round(z) / 3) & 1) === 0)
        ? evalColor(PAL.midPurple, x, y, z)
        : evalColor(PAL.peachBand, x, y, z);
    });
    tail1Plug.draw(draw.loft, (x, y, z, ny) => shadeGeckoBody(x, y, z, ny));
  });

  // 3. Agile gecko torso (`torso`, z = 0..14) with crystal dorsal ridge nubs
  const torsoPlug = loftSocketPlug(body, 0, -1, 0.3, 2);
  part('torso', 'pelvis', [0, 12, 0], [-10, 5, -4], [10, 22, 16], (draw) => {
    draw.loft(body, 0, 14, (x, y, z, ny) => shadeGeckoBody(x, y, z, ny));
    torsoPlug.draw(draw.loft, (x, y, z, ny) => shadeGeckoBody(x, y, z, ny));
    for (const cz of [2, 6, 10]) {
      draw.point(0, 18, cz, PAL.crystalOrchid(0, 18, cz));
      draw.point(0, 19, cz, PAL.crystalCyan(0, 19, cz));
    }
  });

  // 4. Neck (`neck_0`, z = 12..20) fitted with braided-cord collar & mini miner-lantern pendant!
  const neckPlug = loftSocketPlug(body, 13, -1, 0.32, 2);
  part('neck_0', 'torso', [0, 13, 13], [-9, 4, 10], [9, 22, 22], (draw) => {
    draw.loft(body, 12, 20, (x, y, z, ny) => shadeGeckoBody(x, y, z, ny));
    neckPlug.draw(draw.loft, (x, y, z, ny) => shadeGeckoBody(x, y, z, ny));
    // Braided leather & teal-trim neck collar wrapping around z = 15..17
    for (let deg = 0; deg < 360; deg += 15) {
      const rad = (deg * Math.PI) / 180;
      const cx = Math.round(Math.cos(rad) * 6.2);
      const cy = Math.round(14.5 + Math.sin(rad) * 5.2);
      const col = (deg % 30 === 0) ? PAL.cordTrim : PAL.cordLeather(cx, cy, 16);
      draw.point(cx, cy, 15, col);
      draw.point(cx, cy, 16, PAL.cordLeather(cx, cy, 16));
      draw.point(cx, cy, 17, PAL.cordTeal(cx, cy, 17));
    }
    // Dangling miniature brass-capped miner-lantern pendant under the throat!
    fillEllipsoid(draw, 0, 8.5, 17.5, 2.2, 2.5, 2.2, (x, y) => {
      if (y >= 10 || y <= 6) return PAL.lanternBrass;
      if (Math.abs(x) >= 2) return PAL.cordLeather(x, y, 17);
      return PAL.lanternGlow;
    });
  });

  // 5. Expressive wide-eyed gecko head (`head`, z = 18..34)
  const headPlug = loftSocketPlug(body, 19, -1, 0.3, 2);
  sculptHeadWithMat(kernel, 'neck_0', [0, 16, 19], [-12, 10, 15], [12, 26, 36], (draw) => {
    draw.loft(body, 18, 34, (x, y, z, v) => {
      if (z >= 25 && y < 16) return null;
      return shadeGeckoHead(x, y, z, v);
    });
    headPlug.draw(draw.loft, (x, y, z, ny) => shadeGeckoHead(x, y, z, ny));
    // Strictly enclosed interior throat bulkhead (z = 22..24) + interior-only vaulted palate (z = 26..28)
    for (let z = 22; z <= 24; z++) {
      for (let x = -2; x <= 2; x++) {
        for (let y = 13; y <= 17; y++) draw.point(x, y, z, mouth.meta.throat);
        draw.point(x, 12, z, evalColor(PAL.bellyCream, x, 12, z));
      }
    }
    for (let z = 26; z <= 28; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const yRoof = ax <= 1 ? 18 : 16;
        for (let y = 10; y < yRoof; y++) draw.clear(x, y, z);
        draw.point(x, yRoof, z, ax === 0 ? mouth.meta.palate : shadeGeckoHead(x, yRoof, z, 0));
      }
    }

    for (const sx of [-1, 1]) {
      // Option B recessed living gecko eyes at exact original coordinates (cleared first)
      for (let ex = 5; ex <= 9; ex++) {
        for (let ey = 17; ey <= 22; ey++) {
          for (let ez = 22; ez <= 27; ez++) draw.clear(sx * ex, ey, ez);
        }
      }
      // Solid dark orbital backing behind eye
      for (let ey = 17; ey <= 20; ey++) {
        for (let ez = 23; ez <= 26; ez++) {
          draw.point(sx * 5, ey, ez, 0x100c14);
        }
      }
      // Layered orthogonal eye_cornea recessed behind eyelid_skin brow overhang (Option B)
      for (let ey = 17; ey <= 20; ey++) {
        for (let ez = 23; ez <= 25; ez++) {
          const isGlint = ez === 25 && ey >= 19;
          const isSlit = ez === 24 && ey >= 18 && ey <= 19;
          const col = isGlint ? PAL.eyeGlint : (isSlit ? 0x07060a : PAL.eyeDark);
          draw.point(sx * 6, ey, ez, col, 'eye_cornea');
        }
      }
      // Upper eyelid shutter rim + 1-voxel brow ridge overhang
      for (let ez = 22; ez <= 27; ez++) {
        draw.point(sx * 6, 21, ez, shadeGeckoHead(sx * 6, 21, ez, 0.6), 'eyelid_skin');
        draw.point(sx * 7, 21, ez, shadeGeckoHead(sx * 7, 21, ez, 0.6), 'eyelid_skin');
        draw.point(sx * 8, 21, ez, shadeGeckoHead(sx * 8, 21, ez, 0.7), 'eyelid_skin');
        draw.point(sx * 7, 22, ez, shadeGeckoHead(sx * 7, 22, ez, 0.8), 'eyelid_skin');
      }
      // Small amethyst crystal brow hornlets
      fillCapsule(
        draw,
        [sx * 4.4, 21.8, 21.5],
        [sx * 6.2, 24.4, 18.5],
        1.1,
        0.55,
        (x, y, z, t) => (t > 0.55 ? PAL.crystalCyan(x, y, z) : PAL.crystalOrchid(x, y, z)),
        6
      );
      // Cute nostrils on snout
      draw.point(sx * 2, 17, 33, PAL.noseDark);
    }
  });

  // 6. Articulated lower gecko jaw (`jaw` with interior-only tongue, reinforced cream chin for solid LOD1)
  part('jaw', 'head', [0, 15, 22], [-7, 10, 19], [7, 18, 35], (draw) => {
    draw.loft(body, 22, 33, (x, y, z, v) => {
      if (y >= 16) return null;
      if (z >= 26 && z <= 28 && Math.abs(x) <= 1 && y > 13) return null;
      return shadeGeckoHead(x, y, z, v);
    });
    fillCapsule(draw, [0, 11.4, 23.5], [0, 11.6, 32.0], 1.4, 1.0, PAL.bellyCream, 8);
    for (let z = 26; z <= 28; z++) {
      draw.point(0, 12, z, evalColor(PAL.bellyCream, 0, 12, z));
      draw.point(0, 13, z, mouth.meta.tongue);
      for (const sx of [-1, 1]) draw.point(sx, 13, z, evalColor(PAL.bellyCream, sx, 13, z));
      for (const sx of [-2, 2]) draw.point(sx, 15, z, evalColor(PAL.bellyCream, sx, 15, z));
    }
  });

  // 7. Mandatory 4-segment folded crystal wing-fins on both sides:
  //    wing_{L,R}_shoulder -> wing_{L,R}_inner -> wing_{L,R}_wrist -> wing_{L,R}_tip
  for (const [key, sx] of [
    ['L', 1],
    ['R', -1],
  ]) {
    const x0 = sx * 7;
    const x1 = sx * 15;
    const x2 = sx * 23;
    const x3 = sx * 30;
    const x4 = sx * 36;

    part(
      `wing_${key}_shoulder`,
      'torso',
      [x0, 15, 7],
      [evenLo(Math.min(x0, x1) - 2), evenLo(12), evenLo(-6)],
      [Math.ceil(Math.max(x0, x1) + 2), 24, 14],
      (draw) => {
        fillCapsule(draw, [x0, 15, 10], [x1, 19, 8], 1.5, 1.3, PAL.dorsalPurple, 7);
        paintCrystalFinPanel(draw, x0, x1, 15, 19, 11, -2, 10, -4);
      }
    );

    part(
      `wing_${key}_inner`,
      `wing_${key}_shoulder`,
      [x1, 19, 6],
      [evenLo(Math.min(x1, x2) - 2), evenLo(16), evenLo(-8)],
      [Math.ceil(Math.max(x1, x2) + 2), 28, 12],
      (draw) => {
        fillCapsule(draw, [x1, 19, 8], [x2, 23, 5], 1.3, 1.1, PAL.midPurple, 7);
        paintCrystalFinPanel(draw, x1, x2, 19, 23, 10, -4, 7, -6);
      }
    );

    part(
      `wing_${key}_wrist`,
      `wing_${key}_inner`,
      [x2, 23, 4],
      [evenLo(Math.min(x2, x3) - 2), evenLo(20), evenLo(-8)],
      [Math.ceil(Math.max(x2, x3) + 2), 31, 10],
      (draw) => {
        fillCapsule(draw, [x2, 23, 5], [x3, 26, 2], 1.1, 0.9, PAL.crystalOrchid, 7);
        paintCrystalFinPanel(draw, x2, x3, 23, 26, 7, -6, 4, -5);
      }
    );

    part(
      `wing_${key}_tip`,
      `wing_${key}_wrist`,
      [x3, 26, 1],
      [evenLo(Math.min(x3, x4) - 2), evenLo(22), evenLo(-7)],
      [Math.ceil(Math.max(x3, x4) + 2), 33, 6],
      (draw) => {
        fillCapsule(draw, [x3, 26, 2], [x4, 28, -1], 0.95, 0.65, PAL.crystalCyan, 6);
        paintCrystalFinPanel(draw, x3, x4, 26, 28, 4, -5, 0, -3);
      }
    );
  }

  // 8. Four splayed agile gecko legs with fan-splayed yellow adhesive toe pads strictly flush at y = 0
  const legDefs = [
    { id: 'FL', parent: 'torso', sx: 1, zHip: 9, zKnee: 11, zFoot: 13 },
    { id: 'FR', parent: 'torso', sx: -1, zHip: 9, zKnee: 11, zFoot: 13 },
    { id: 'BL', parent: 'pelvis', sx: 1, zHip: -9, zKnee: -11, zFoot: -12 },
    { id: 'BR', parent: 'pelvis', sx: -1, zHip: -9, zKnee: -11, zFoot: -12 },
  ];

  for (const { id, parent, sx, zHip, zKnee, zFoot } of legDefs) {
    const pHip = [sx * 7, 10, zHip];
    const pKnee = [sx * 14, 8, zKnee];
    const pAnkle = [sx * 16, 3, zFoot];

    part(
      `leg_${id}_upper`,
      parent,
      pHip,
      [evenLo(Math.min(pHip[0], pKnee[0]) - 3), evenLo(4), evenLo(Math.min(zHip, zKnee) - 3)],
      [Math.ceil(Math.max(pHip[0], pKnee[0]) + 3), 14, Math.ceil(Math.max(zHip, zKnee) + 3)],
      (draw) => {
        fillCapsule(draw, pHip, pKnee, 2.5, 2.1, PAL.coatOrange, 8);
      }
    );

    part(
      `leg_${id}_lower`,
      `leg_${id}_upper`,
      pKnee,
      [evenLo(Math.min(pKnee[0], pAnkle[0]) - 3), evenLo(1), evenLo(Math.min(zKnee, zFoot) - 3)],
      [Math.ceil(Math.max(pKnee[0], pAnkle[0]) + 3), 11, Math.ceil(Math.max(zKnee, zFoot) + 3)],
      (draw) => {
        fillCapsule(draw, pKnee, pAnkle, 2.0, 1.7, PAL.limbOrange, 8);
      }
    );

    part(
      `paw_${id}`,
      `leg_${id}_lower`,
      pAnkle,
      [evenLo(pAnkle[0] - 5), 0, evenLo(zFoot - 5)],
      [Math.ceil(pAnkle[0] + 5), 5, Math.ceil(zFoot + 6)],
      (draw) => {
        const fx = Math.round(pAnkle[0]);
        const fz = Math.round(zFoot);
        // Central gecko palm flush at y = 0..2
        for (let dz = -2; dz <= 2; dz++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (Math.abs(dx) + Math.abs(dz) <= 3) {
              draw.point(fx + dx, 0, fz + dz, PAL.limbOrange(fx + dx, 0, fz + dz));
              draw.point(fx + dx, 1, fz + dz, PAL.coatOrange(fx + dx, 1, fz + dz));
              draw.point(fx + dx, 2, fz + dz, PAL.coatOrange(fx + dx, 2, fz + dz));
            }
          }
        }
        // Four fan-splayed rounded yellow adhesive gecko toe pads strictly at y = 0 and y = 1
        const toeOffsets = [
          [sx * 3, 3],
          [sx * 1, 4],
          [-sx * 2, 3],
          [sx * 4, 0],
        ];
        for (const [tx, tz] of toeOffsets) {
          draw.point(fx + Math.round(tx * 0.5), 0, fz + Math.round(tz * 0.5), PAL.limbOrange(fx, 0, fz));
          draw.point(fx + Math.round(tx * 0.5), 1, fz + Math.round(tz * 0.5), PAL.coatOrange(fx, 1, fz));
          for (let ox = -1; ox <= 1; ox++) {
            for (let oz = -1; oz <= 1; oz++) {
              if (Math.abs(ox) + Math.abs(oz) <= 1) {
                draw.point(fx + tx + ox, 0, fz + tz + oz, PAL.toePadGold);
                draw.point(fx + tx + ox, 1, fz + tz + oz, PAL.toePadGold);
              }
            }
          }
        }
      }
    );
  }

  return kernel.complete();
}

function _w7b_orig_buildVisual(ctx = {}) {
  return buildCrystalwingRockGeckoRig(ASSET_ID, {
    ...ctx,
    lodLevel: ctx.lodLevel ?? ctx.lod ?? (ctx.quality === 'low' ? 1 : 0),
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
  });
}

function _w7b_orig_createInstance(ctx = {}) {
  return new IsekaiMonsterEcologyArchetypeBase({
    ...ASSET_ENTRY,
    ...ctx,
    buildVisual,
  });
}

function _w7b_orig_build(idOrCtx = ASSET_ID, ctx = {}) {
  const opts = typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : ctx;
  return buildVisual(opts);
}

const CRYSTALWING_ROCK_GECKO_ARCHETYPE_INSTANCE = new IsekaiMonsterEcologyArchetypeBase({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '晶翼小岩蜥',
  nameEn: 'Crystal-Fin Rock Gecko',
  category: 'creature',
  rigCategory: 'quadruped',
  sizeTier: 'tiny_critter',
  companionRole: 'companion',
  habitatMedium: 'land',
  dietType: 'insectivore',
  voxelSizeMeters: VOXEL_SIZE,
  craftTier: MASTER,
  contractVersion: CONTRACT_VERSION,
  coordinateSystem: CANONICAL_COORDINATES,
  units: CANONICAL_UNITS,
});

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  id: ASSET_ID,
  packId: PACK_ID,
  companionRole: 'companion',
  name: '晶翼小岩蜥',
  nameEn: 'Crystal-Fin Rock Gecko',
  lore: '晶脉石窟偶遇的紫晶橙纹袖珍岩守宫，胁侧舒展一对折光薄晶背鳍，颈系细巧编绳矿灯坠，善钻狭缝探查宝矿。',
  category: 'creature',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  rigCategory: 'quadruped',
  sizeTier: 'tiny_critter',
  habitatMedium: 'land',
  dietType: 'insectivore',
  gaitStyle: 'waddle_scurry',
  specialtyType: 'truffle_and_chest_sniff',
  voxelSizeMeters: VOXEL_SIZE,
  craftTier: MASTER,
  contractVersion: CONTRACT_VERSION,
  coordinateSystem: CANONICAL_COORDINATES,
  units: CANONICAL_UNITS,
  tags: Object.freeze([
    'pet',
    'companion',
    'rare_morph',
    'crystal_rock_gecko',
    'tiny_critter',
    'creature_v3_2',
  ]),
  metadata: Object.freeze({
    companionRole: 'companion',
    rarityTier: 3,
    familyId: 'rock_gecko_companion',
    variantId: 'amethyst_fin_tangerine_morph',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'crystalwing_rock_gecko',
  }),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT,
  polymorphicInstance: CRYSTALWING_ROCK_GECKO_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
