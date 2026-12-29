/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/b6_p2_ancient_stalactite_tortoise.js
 * S5_PHASE2 Wave P2F49 Seat neon01:
 * `c9_dws_mon_ancient_stalactite_tortoise` (packId: `pack_c9_deepwell_secret_floors_and_bosses`)
 * 古岩钟乳巨龟 / Ancient Stalactite-Backed Cavern Tortoise (Colossal Armored Testudine).
 *
 * Creature V3.2 upgrades:
 * - Century-old karst cavern tortoise lofted continuously (`axialProfile` + `sculptor` +
 *   `loftSocketPlug`) with a massive hexagonal-scute calcified limestone dome carapace,
 *   towering symbiotic stalagmite spires, damp cavern moss patches, and luminous
 *   fluorite-cyan crystal veins (`MPAL_KARST_TORTOISE`).
 * - Articulated armored tortoise neck (`neck_0`) emerging beneath the vaulted front shell
 *   overhang, heavy craggy rock-armored skull (`head`), glowing fluorite cavern eyes, and
 *   crushing rocky beak jaws via `oralSculpt` (`oral: mouth.meta`, `mouth.upper`, `mouth.lower`).
 * - Four thick columnar pillar tortoise legs (`leg_{FL,FR,BL,BR}_{upper,lower}`,
 *   `paw_{FL,FR,BL,BR}`) with blunt stone-horn toenails resting strictly flush at `y = 0`
 *   on both LOD0 and LOD1, wired to `JointConstraints` (`jointLimits`) and `motionFit`
 *   (`preset: 'heavy'`).
 */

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
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "chelonian_turtle",
  archetype: "ungulate_quadruped",
  intelligenceTier: "Low",
  dignityTier: "StoicConstruct",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#4d5c48",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.1,
      eyeGlowHex: "#e6c656",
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
        -0.192,
        0.032,
        0.16
      ],
      "max": [
        -0.128,
        0.096,
        0.288
      ]
    },
    "center": [
      -0.16,
      0.064,
      0.224
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.032,
    "pupilShape": "Round",
    "irisHex": "#2dd4bf",
    "eyelidHex": "#475569",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#2dd4bf",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.16,
        0.032,
        0.16
      ],
      "max": [
        0.224,
        0.096,
        0.288
      ]
    },
    "center": [
      0.192,
      0.064,
      0.224
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.032,
    "pupilShape": "Round",
    "irisHex": "#2dd4bf",
    "eyelidHex": "#475569",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#2dd4bf",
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


export const ASSET_ID = 'c9_dws_mon_ancient_stalactite_tortoise';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c9_deepwell_secret_floors_and_bosses';
export const VOXEL_SIZE = 0.032;

const evenLo = (v) => Math.floor(v / 2) * 2;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_bite',
  'attack_charge',
  'backstep',
  'roar',
  'hit_flinch',
  'stagger',
  'sleep',
  'special',
  'death',
]);


function sculptMatBone(rigObj, name, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  rigObj.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const point = (x, y, z, color, mat) => {
      const rx = Math.round(x) - a;
      const ry = Math.round(y) - b;
      const rz = Math.round(z) - c;
      if (mat !== undefined) g.set(rx, ry, rz, color, mat);
      else g.set(rx, ry, rz, color);
    };
    const clear = (x, y, z) => {
      const rx = Math.round(x) - a;
      const ry = Math.round(y) - b;
      const rz = Math.round(z) - c;
      if (typeof g.clear === 'function') g.clear(rx, ry, rz);
      else g.set(rx, ry, rz, 0);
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
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.44,
  moodTint: Object.freeze([0.22, 0.88, 0.72]),
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.192, 0.032, 0.16], max: [-0.128, 0.096, 0.288] }, center: [-0.16, 0.064, 0.224], facing: [-1, 0, 0], voxelSize: 0.032, pupilShape: 'Round', irisHex: '#2dd4bf', eyelidHex: '#475569', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.16, 0.032, 0.16], max: [0.224, 0.096, 0.288] }, center: [0.192, 0.064, 0.224], facing: [1, 0, 0], voxelSize: 0.032, pupilShape: 'Round', irisHex: '#2dd4bf', eyelidHex: '#475569', nocturnal: true },
]);

export const MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'heavy',
  intelligenceTier: 'Low',
  attackStyle: 'bear_maul',
  emergentActions: Object.freeze(['doze', 'sleep', 'graze', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 0.92,
  sway: 0.028,
  bob: 0.012,
  headBob: 0.022,
  jawOpen: 0.42,
  tailLag: 0.36,
  crestLag: 0.08,
  breathHz: 0.36,
  breath: 0.01,
  curiosity: 0.16,
  windup: 0.46,
  strike: 0.2,
  recovery: 0.52,
  availableActions: AVAILABLE_ACTIONS,
});

const TORTOISE_JOINT_LIMITS = Object.freeze({
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [-0.65, 0], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [-0.65, 0], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.65, 0], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.65, 0], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  torso: jointLimits('torso', false, { rx: [-0.14, 0.16], ry: [-0.12, 0.12], rz: [-0.1, 0.1] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.36, 0.42], ry: [-0.4, 0.4], rz: [-0.18, 0.18], bend: 0.38 }),
  head: jointLimits('head', false, { rx: [-0.34, 0.4], ry: [-0.42, 0.42], rz: [-0.18, 0.18], bend: 0.36 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.44], ry: [0, 0], rz: [0, 0] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.24, 0.28], ry: [-0.32, 0.32], rz: [-0.14, 0.14], bend: 0.3 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.26, 0.3], ry: [-0.36, 0.36], rz: [-0.16, 0.16], bend: 0.34 }),
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'heavy',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'paw_FL']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'paw_FR']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'paw_BL']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'paw_BR']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -1 * VOXEL_SIZE, 12 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

// Grounded in official MPAL_KARST_TORTOISE from secretMonsterAndRelicSpecs.js
const PAL = Object.freeze({
  // Deep karst limestone & ancient calcified shell rock
  rockAbyss: paint('ashlar', 0x2b2924),
  rockDark: paint('ashlar', 0x3d3a33),
  rockMid: paint('ashlar', 0x545046),
  rockWarm: paint('ashlar', 0x6e685b),
  rockLight: paint('ashlar', 0x878070),
  rockPale: paint('ashlar', 0xa39b89),
  // Symbiotic cavern moss patches
  mossDeep: paint('scale', 0x455e4b),
  mossMid: paint('scale', 0x5d7d65),
  mossLight: paint('scale', 0x7da387),
  // Glowing fluorite-cyan crystal veins & cavern eyes
  crystalCyan: paint('glaze', 0x75e0c2),
  crystalBright: paint('glaze', 0xd9fff2),
  eyeGlow: 0x75e0c2,
  eyeGlint: 0xd9fff2,
  eyePupil: 0x2b2924,
  // Oral cavity & rocky beak
  throat: 0x2b2924,
  palate: 0x544a42,
  gum: 0x78685c,
  tongue: 0x997c6b,
  clawStone: 0xa39b89,
});

function evalColor(c, x, y, z, t = 0) {
  return typeof c === 'function' ? c(x, y, z, t) : c;
}

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function shadeKarstShell(x, y, z, ny = 0) {
  // Flat calcified plastron underbelly
  if (ny < -0.25) {
    const seam = ((Math.round(z) % 5) + 5) % 5;
    return evalColor(seam === 0 ? PAL.rockDark : PAL.rockWarm, x, y, z);
  }
  const rx = Math.round(x);
  const ry = Math.round(y);
  const rz = Math.round(z);
  const h = hash3(rx >> 1, ry >> 1, rz >> 1);
  // Hexagonal calcified scute groove lines with luminous fluorite mineral seams
  const hexU = ((rx + rz) % 7 + 7) % 7;
  const hexV = ((rx - rz) % 7 + 7) % 7;
  if (ny > 0.15 && (hexU === 0 || hexV === 0)) {
    return evalColor(h > 0.78 ? PAL.crystalCyan : PAL.rockAbyss, x, y, z);
  }
  // Damp cavern moss clinging to upper flanks & crevices
  if (ny > 0.35 && h > 0.68) {
    return evalColor(h > 0.85 ? PAL.mossLight : PAL.mossMid, x, y, z);
  }
  if (ny > 0.6) return evalColor(h > 0.5 ? PAL.rockLight : PAL.rockWarm, x, y, z);
  return evalColor(h > 0.45 ? PAL.rockMid : PAL.rockDark, x, y, z);
}

function shadeTortoiseHide(x, y, z, ny = 0) {
  const h = hash3(Math.round(x), Math.round(y), Math.round(z));
  if (ny > 0.45 && h > 0.72) return evalColor(PAL.mossDeep, x, y, z);
  if (ny < -0.25) return evalColor(PAL.rockWarm, x, y, z);
  return evalColor(h > 0.5 ? PAL.rockMid : PAL.rockDark, x, y, z);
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

function paintStalagmiteSpire(draw, base, tip, rBase, hasCrystalVein = false) {
  fillCapsule(
    draw,
    base,
    tip,
    rBase,
    0.7,
    (x, y, z, t) => {
      if (hasCrystalVein && t > 0.65) {
        return t > 0.86 ? PAL.crystalBright(x, y, z) : PAL.crystalCyan(x, y, z);
      }
      if (t < 0.25 && ((Math.round(x + z) & 1) === 0)) {
        return PAL.mossDeep(x, y, z);
      }
      if (t > 0.72) return PAL.rockPale(x, y, z);
      return t > 0.38 ? PAL.rockLight(x, y, z) : PAL.rockMid(x, y, z);
    },
    12
  );
}

function buildProfiles() {
  // Broad vaulted karst-shell torso & pelvis (z = -24..+22, strictly ascending)
  const shell = axialProfile([
    [-24, 18.0, 9.0, 6.2],
    [-16, 22.0, 17.5, 11.4],
    [-6, 24.5, 21.5, 13.8],
    [4, 24.8, 21.8, 14.0],
    [14, 22.2, 17.5, 11.2],
    [22, 18.2, 10.5, 6.8],
  ]);

  // Armored tortoise neck & craggy limestone beak head (z = 16..42, strictly ascending)
  const head = axialProfile([
    [10, 16.0, 6.4, 5.8],
    [16, 16.5, 5.8, 5.2],
    [22, 17.8, 5.2, 4.8],
    [28, 19.6, 5.8, 5.4],
    [35, 19.2, 5.2, 4.8],
    [42, 18.2, 3.6, 3.6],
  ]);

  // Stubby calcified rock-plated tortoise tail (z = -38..-18, strictly ascending)
  const tail = axialProfile([
    [-38, 13.0, 2.0, 1.8],
    [-30, 14.2, 3.4, 3.0],
    [-22, 15.6, 4.8, 4.2],
    [-18, 16.4, 5.6, 4.8],
    [-12, 17.2, 6.6, 5.6],
  ]);

  return { shell, head, tail };
}

function buildAncientStalactiteTortoiseRig(assetId, options = {}) {
  const {
    lodLevel = 0,
    motionProfile = MOTION_PROFILE,
    availableActions = AVAILABLE_ACTIONS,
    motionFit = MOTION_FIT,
  } = options;

  const { shell, head, tail } = buildProfiles();

  const mouth = oralSculpt(head, {
    hinge: [0, 18.0, 29.0],
    lip: (z) => 18.0 - (z - 29.0) * 0.06,
    tip: 41.2,
    baleen: false,
    skin: (x, y, z, v) => shadeTortoiseHide(x, y, z, v),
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
      oral: { ...mouth.meta, back: 33, tip: 40 },
      limits: TORTOISE_JOINT_LIMITS,
      motionFit,
      motionProfile,
      availableActions,
      lodStep: 2,
    }
  );
  _i6w12WrapRigMaterials(kernel, 'scale', (() => {
  const _palEntries = [
      [0x2b2924, 'stone'], [0x3d3a33, 'stone'], [0x545046, 'ashlar'], [0x6e685b, 'ashlar'],
      [0x878070, 'ashlar'], [0xa39b89, 'ashlar'],
      [0x455e4b, 'scale'], [0x5d7d65, 'scale'], [0x7da387, 'scale'],
      [0x75e0c2, 'glass'], [0xd9fff2, 'emissive_rune'],
    ];
    const _exact = _i6w12BuildExactMap(_palEntries);
    return (bName, rgb, base) => {
      const isLiving = /neck|head|jaw|leg|paw|foot|tail/.test(bName);
      if (/head|jaw/.test(bName)) {
        if (rgb === 0x544a42 || rgb === 0x78685c || rgb === 0x997c6b) return 'skin_living';
        if (rgb === 0xa39b89) return 'plaster';
      }
      if (/paw|foot|claw/.test(bName) && rgb === 0xa39b89) return 'plaster';
      if (rgb === 0xd9fff2) return 'emissive_rune';
      if (rgb === 0x75e0c2) return 'glass';
      if (isLiving) return 'scale';
      return _i6w12MatchPaletteKey(rgb, _exact, _palEntries, 'ashlar');
    };
  })());
  const part = sculptor(kernel);

  // 1. Rear vaulted karst-limestone carapace (`pelvis`, z = -24..-1)
  part('pelvis', 'root', [0, 20, -10], [-24, 8, -26], [24, 56, 4], (draw) => {
    draw.loft(shell, -24, -1, (x, y, z, ny) => shadeKarstShell(x, y, z, ny));
    // Flared calcified rear shell rim & moss fringe
    for (const sx of [-1, 1]) {
      fillCapsule(draw, [sx * 16.5, 16.5, -14.0], [sx * 21.0, 15.5, -3.0], 2.8, 3.0, PAL.rockWarm, 8);
      // Flanking rear karst stalagmite spires
      paintStalagmiteSpire(draw, [sx * 11.0, 31.5, -11.0], [sx * 13.2, 47.0, -14.5], 3.2, true);
      paintStalagmiteSpire(draw, [sx * 5.8, 34.0, -17.0], [sx * 6.8, 44.5, -20.0], 2.4, false);
    }
    // Tall central rear stalagmite spire with glowing fluorite vein tip
    paintStalagmiteSpire(draw, [0, 35.5, -8.0], [0, 54.0, -10.5], 4.2, true);
  });

  // 2. Stubby rock-armored tortoise tail (`tail_0` -> `tail_1`)
  const tail0Plug = loftSocketPlug(tail, -22, 1, 0.3, 2);
  part('tail_0', 'pelvis', [0, 15, -22], [-8, 10, -32], [8, 22, -18], (draw) => {
    draw.loft(tail, -30, -20, (x, y, z, ny) => shadeTortoiseHide(x, y, z, ny));
    tail0Plug.draw(draw.loft, (x, y, z, ny) => shadeTortoiseHide(x, y, z, ny));
    paintStalagmiteSpire(draw, [0, 18.2, -25.0], [0, 21.2, -27.5], 1.4, false);
  });

  const tail1Plug = loftSocketPlug(tail, -30, 1, 0.32, 2);
  part('tail_1', 'tail_0', [0, 14, -30], [-6, 10, -40], [6, 20, -26], (draw) => {
    draw.loft(tail, -38, -30, (x, y, z, ny) => shadeTortoiseHide(x, y, z, ny));
    tail1Plug.draw(draw.loft, (x, y, z, ny) => shadeTortoiseHide(x, y, z, ny));
  });

  // 3. Massive front vaulted karst dome (`torso`, z = -1..22) with stalagmite forest & crystal seams
  const torsoPlug = loftSocketPlug(shell, -1, -1, 0.24, 2);
  part('torso', 'pelvis', [0, 22, -1], [-24, 8, -5], [24, 62, 24], (draw) => {
    draw.loft(shell, -1, 22, (x, y, z, ny) => shadeKarstShell(x, y, z, ny));
    torsoPlug.draw(draw.loft, (x, y, z, ny) => shadeKarstShell(x, y, z, ny));

    // Heavy calcified limestone rim eaves & moss-draped frontal brow overhang
    for (const sx of [-1, 1]) {
      fillCapsule(draw, [sx * 21.0, 15.5, 0.0], [sx * 16.5, 16.2, 15.0], 3.0, 2.8, PAL.rockWarm, 8);
      // Flanking stalagmite towers rising from the carapace
      paintStalagmiteSpire(draw, [sx * 12.2, 32.0, 5.0], [sx * 14.8, 50.0, 2.5], 3.6, true);
      paintStalagmiteSpire(draw, [sx * 7.5, 33.0, 13.5], [sx * 9.0, 44.0, 13.0], 2.5, false);
    }
    // Towering crown karst stalagmite peak at dome apex + glowing cavern fluorite cluster
    paintStalagmiteSpire(draw, [0, 36.5, 3.5], [0, 60.5, 1.5], 5.2, true);
    paintStalagmiteSpire(draw, [0, 34.0, 13.5], [0, 47.0, 15.0], 3.0, true);
    // Glowing fluorite crystal cluster nestled into front carapace fissure
    fillEllipsoid(draw, 0, 30.0, 17.5, 3.4, 2.6, 2.4, (x, y, z) =>
      y >= 31.0 ? PAL.crystalBright(x, y, z) : PAL.crystalCyan(x, y, z)
    );
  });

  // 4. Thick wrinkled armored tortoise neck (`neck_0`)
  const neckPlug = loftSocketPlug(head, 18, -1, 0.34, 2);
  part('neck_0', 'torso', [0, 17, 18], [-10, 10, 14], [10, 28, 30], (draw) => {
    draw.loft(head, 16, 28, (x, y, z, ny) => shadeTortoiseHide(x, y, z, ny));
    neckPlug.draw(draw.loft, (x, y, z, ny) => shadeTortoiseHide(x, y, z, ny));
    // Calcified limestone neck osteoderm rings
    for (const nz of [20.5, 24.5]) {
      paintStalagmiteSpire(draw, [0, 22.0, nz], [0, 25.8, nz - 1.5], 1.5, false);
    }
  });

  // 5. Heavy craggy rock-armored tortoise head (`head`) with glowing fluorite eyes & hooked rock beak
  const headPlug = loftSocketPlug(head, 27, -1, 0.32, 2);
  sculptMatBone(kernel, 'head', 'neck_0', [0, 19, 27], [-12, 12, 22], [12, 32, 44], (draw) => {
    draw.loft(head, 26, 42, (x, y, z, v, u, depth) => {
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      if (c === mouth.meta.throat || c === PAL.palate || c === PAL.gum) {
        return shadeTortoiseHide(x, y, z, v);
      }
      return c;
    });
    headPlug.draw(draw.loft, (x, y, z, ny) => shadeTortoiseHide(x, y, z, ny));

    // Craggy mossy rock-crown plates & horned limestone brow ridges
    for (const sx of [-1, 1]) {
      paintStalagmiteSpire(draw, [sx * 4.2, 23.2, 29.0], [sx * 6.8, 28.4, 25.0], 1.8, false);
      // Option B micro-recessed fluorite cavern eyes + limestone eyelid shutter
      for (let ey = 20; ey <= 23; ey++) {
        for (let ez = 32; ez <= 35; ez++) {
          draw.clear(sx * 6, ey, ez);
          draw.clear(sx * 5, ey, ez);
        }
      }
      for (let ey = 20; ey <= 21; ey++) {
        for (let ez = 32; ez <= 35; ez++) {
          draw.point(sx * 4, ey, ez, 0x0f172a);
          const isPupil = ey === 21 && ez === 34;
          const isGlint = ey === 21 && ez === 33;
          const col = isGlint ? PAL.eyeGlint : isPupil ? PAL.eyePupil : PAL.eyeGlow;
          draw.point(sx * 5, ey, ez, col, 'eye_cornea');
        }
      }
      for (let ez = 32; ez <= 35; ez++) {
        draw.point(sx * 5, 22, ez, 0x475569, 'eyelid_skin');
        draw.point(sx * 6, 22, ez, 0x475569, 'eyelid_skin');
        draw.point(sx * 5, 23, ez, 0x475569, 'eyelid_skin');
        draw.point(sx * 6, 23, ez, 0x475569, 'eyelid_skin');
      }
    }
    // Central moss-capped rock nose boss
    fillEllipsoid(draw, 0, 22.4, 36.0, 3.2, 2.2, 3.0, (x, y, z) =>
      y >= 24.0 ? PAL.mossMid(x, y, z) : PAL.rockLight(x, y, z)
    );
    // Interior-only sealed throat bulkhead (z = 29..30) & enclosed vaulted palate (z = 35..37)
    for (let z = 29; z <= 30; z++) {
      for (let x = -2; x <= 2; x++) {
        for (let y = 16; y <= 20; y++) draw.point(x, y, z, mouth.meta.throat);
        draw.point(x, 15, z, shadeTortoiseHide(x, 15, z, -0.8));
      }
      for (const s of [-1, 1]) {
        for (let y = 16; y <= 20; y++) draw.point(s * 3, y, z, shadeTortoiseHide(s * 3, y, z, 0));
      }
    }
    for (let z = 35; z <= 37; z++) {
      for (let y = 12; y < 22; y++) draw.clear(0, y, z);
      draw.point(0, 22, z, PAL.palate);
      draw.point(0, 23, z, shadeTortoiseHide(0, 23, z, 0.7));
      for (const s of [-1, 1]) {
        for (let y = 12; y < 20; y++) draw.clear(s, y, z);
        for (let y = 20; y <= 22; y++) draw.point(s, y, z, shadeTortoiseHide(s, y, z, 0.2));
        for (let y = 12; y < 19; y++) draw.clear(s * 2, y, z);
        for (let y = 19; y <= 22; y++) draw.point(s * 2, y, z, shadeTortoiseHide(s * 2, y, z, 0.0));
      }
    }
    draw.point(0, 22, 38, shadeTortoiseHide(0, 22, 38, 0.7));
    for (let z = 38; z <= 42; z++) {
      for (let x = -1; x <= 1; x++) {
        for (let y = 16; y <= 18; y++) draw.clear(x, y, z);
      }
    }
  });

  // 6. Heavy rocky crushing lower tortoise mandible (`jaw` via oralSculpt)
  sculptMatBone(kernel, 'jaw', 'head', [0, 18, 29], [-8, 12, 25], [8, 22, 43], (draw) => {
    draw.loft(head, 28, 41, (x, y, z, v, u, depth) => {
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      if (c === PAL.tongue || c === PAL.gum) return shadeTortoiseHide(x, y, z, v);
      return c;
    });
    // Solid calcified limestone chin keel (guarantees dense LOD1)
    fillCapsule(
      draw,
      [0, 15.2, 30.5],
      [0, 15.0, 40.2],
      3.0,
      1.8,
      (x, y, z, t) => (t > 0.7 ? PAL.rockPale(x, y, z) : PAL.rockMid(x, y, z)),
      10
    );
    for (let z = 35; z <= 37; z++) {
      for (let y = 17; y <= 22; y++) draw.clear(0, y, z);
      draw.point(0, 15, z, evalColor(PAL.rockMid, 0, 15, z));
      draw.point(0, 16, z, PAL.tongue);
      for (const s of [-1, 1]) {
        for (let y = 17; y <= 22; y++) draw.clear(s, y, z);
        draw.point(s, 15, z, evalColor(PAL.rockMid, s, 15, z));
        draw.point(s, 16, z, evalColor(PAL.rockMid, s, 16, z));
        for (let y = 19; y <= 22; y++) draw.clear(s * 2, y, z);
        for (let y = 15; y <= 18; y++) draw.point(s * 2, y, z, shadeTortoiseHide(s * 2, y, z, -0.3));
      }
    }
    draw.point(0, 16, 38, evalColor(PAL.rockPale, 0, 16, 38));
  });

  // 7. Four thick columnar rock-scaled tortoise pillar legs (strictly flush at y = 0 on LOD0 & LOD1)
  const legDefs = [
    { id: 'FL', parent: 'torso', sx: 1, zHip: 12, zFoot: 15 },
    { id: 'FR', parent: 'torso', sx: -1, zHip: 12, zFoot: 15 },
    { id: 'BL', parent: 'pelvis', sx: 1, zHip: -13, zFoot: -16 },
    { id: 'BR', parent: 'pelvis', sx: -1, zHip: -13, zFoot: -16 },
  ];

  for (const { id, parent, sx, zHip, zFoot } of legDefs) {
    const pHip = [sx * 16, 15, zHip];
    const pKnee = [sx * 19, 9, zFoot];
    const pAnkle = [sx * 18, 4, zFoot];

    part(
      `leg_${id}_upper`,
      parent,
      pHip,
      [evenLo(Math.min(pHip[0], pKnee[0]) - 6), evenLo(4), evenLo(Math.min(zHip, zFoot) - 6)],
      [Math.ceil(Math.max(pHip[0], pKnee[0]) + 6), 21, Math.ceil(Math.max(zHip, zFoot) + 6)],
      (draw) => {
        fillCapsule(draw, pHip, pKnee, 5.2, 4.6, (x, y, z) => shadeTortoiseHide(x, y, z, 0.3), 10);
        // Rocky knee armor osteoderm plate
        fillEllipsoid(draw, pKnee[0] + sx * 2.2, pKnee[1] + 2.0, pKnee[2], 2.8, 3.0, 3.2, PAL.rockLight);
      }
    );

    part(
      `leg_${id}_lower`,
      `leg_${id}_upper`,
      pKnee,
      [evenLo(Math.min(pKnee[0], pAnkle[0]) - 6), evenLo(2), evenLo(zFoot - 6)],
      [Math.ceil(Math.max(pKnee[0], pAnkle[0]) + 6), 14, Math.ceil(zFoot + 6)],
      (draw) => {
        fillCapsule(draw, pKnee, pAnkle, 4.5, 4.2, (x, y, z) => shadeTortoiseHide(x, y, z, 0.1), 8);
      }
    );

    part(
      `paw_${id}`,
      `leg_${id}_lower`,
      pAnkle,
      [evenLo(pAnkle[0] - 6), 0, evenLo(zFoot - 6)],
      [Math.ceil(pAnkle[0] + 6), 7, Math.ceil(zFoot + 7)],
      (draw) => {
        // Broad columnar tortoise foot pad flush at y = 0 and y = 1 (LOD0 & LOD1)
        const fx = Math.round(pAnkle[0]);
        const fz = Math.round(zFoot);
        for (let y = 0; y <= 4; y++) {
          const rad = y <= 1 ? 4.4 : 4.0;
          for (let dz = -5; dz <= 5; dz++) {
            for (let dx = -5; dx <= 5; dx++) {
              if (dx * dx + dz * dz <= rad * rad) {
                const col =
                  y <= 1 && dz >= 3 && Math.abs(dx) <= 3
                    ? PAL.clawStone
                    : shadeTortoiseHide(fx + dx, y, fz + dz, y === 0 ? -0.5 : 0.1);
                draw.point(fx + dx, y, fz + dz, col);
              }
            }
          }
        }
        // Three blunt stone-horn tortoise toenails projecting forward at y = 0..2
        for (const ox of [-2, 0, 2]) {
          for (let oz = 4; oz <= 6; oz++) {
            draw.point(fx + ox, 0, fz + oz, PAL.rockAbyss(fx + ox, 0, fz + oz));
            draw.point(fx + ox, 1, fz + oz, PAL.clawStone);
            draw.point(fx + ox, 2, fz + oz - 1, PAL.clawStone);
          }
        }
      }
    );
  }

  return kernel.complete();
}

function _w8aOrig_buildVisual(ctx = {}) {
  return buildAncientStalactiteTortoiseRig(ASSET_ID, {
    ...ctx,
    lodLevel: ctx.lodLevel ?? ctx.lod ?? (ctx.quality === 'low' ? 1 : 0),
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
  });
}

function _w8aOrig_createInstance(ctx = {}) {
  return new IsekaiMonsterEcologyArchetypeBase({
    ...ASSET_ENTRY,
    ...ctx,
    buildVisual,
  });
}

function _w8aOrig_build(ctx = {}) {
  return buildVisual(ctx);
}

const ANCIENT_STALACTITE_TORTOISE_ARCHETYPE_INSTANCE = new IsekaiMonsterEcologyArchetypeBase({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '古岩钟乳巨龟',
  nameEn: 'Ancient Stalactite-Backed Cavern Tortoise',
  category: 'creature',
  rigCategory: 'armored_testudine',
  sizeTier: 'colossal_megafauna',
  polityId: 'commonwealth_copperanvil',
  magicStoneTier: 'B',
  dietCategory: 'herbivore',
  voxelSizeMeters: VOXEL_SIZE,
  craftTier: MASTER,
  contractVersion: CONTRACT_VERSION,
  coordinateSystem: CANONICAL_COORDINATES,
  units: CANONICAL_UNITS,
});

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  pairedRelicId: 'c9_dws_rel_stalactite_tortoise_shell',
  name: '古岩钟乳巨龟',
  nameEn: 'Ancient Stalactite-Backed Cavern Tortoise',
  lore: '寿逾百载的溶洞重甲陆龟，背甲与滴水石灰岩长年共生耸起林立石笋，伏地不动时与天然岩堆无异。',
  category: 'creature',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  rigCategory: 'armored_testudine',
  sizeTier: 'colossal_megafauna',
  polityId: 'commonwealth_copperanvil',
  secretFloorRange: Object.freeze([60, 88]),
  primaryStratumIndex: 5,
  dietCategory: 'herbivore',
  magicStoneTier: 'B',
  rarityTier: 4,
  voxelSizeMeters: VOXEL_SIZE,
  craftTier: MASTER,
  contractVersion: CONTRACT_VERSION,
  coordinateSystem: CANONICAL_COORDINATES,
  units: CANONICAL_UNITS,
  tags: Object.freeze([
    'labyrinth_structures',
    'c9_secret_monster',
    'stalactite_tortoise',
    'camouflaged_tank',
    'creature_v3_2',
  ]),
  metadata: Object.freeze({
    pairedRelicId: 'c9_dws_rel_stalactite_tortoise_shell',
    polityId: 'commonwealth_copperanvil',
    breakableParts: Object.freeze(['calcified_stalagmite_carapace', 'karst_beak_skull']),
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'ancient_stalactite_tortoise',
  }),
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  polymorphicInstance: ANCIENT_STALACTITE_TORTOISE_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
  build,
}));

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) {
  return _w8aAttachContracts(_w8aOrig_buildVisual(...args));
}


function _i6w12BuildExactMap(palEntries) {
  const m = new Map();
  for (let i = 0; i < palEntries.length; i += 1) {
    const [hex, key] = palEntries[i];
    if (!m.has(hex)) m.set(hex, key);
  }
  return m;
}

function _i6w12MatchPaletteKey(rgb, exactMap, palEntries, fallback) {
  const hit = exactMap.get(rgb);
  if (hit) return hit;
  const r = (rgb >>> 16) & 255;
  const g = (rgb >>> 8) & 255;
  const b = rgb & 255;
  let bestKey = fallback;
  let bestDist = Infinity;
  for (let i = 0; i < palEntries.length; i += 1) {
    const [hex, key] = palEntries[i];
    const dr = r - ((hex >>> 16) & 255);
    const dg = g - ((hex >>> 8) & 255);
    const db = b - (hex & 255);
    const d = dr * dr + dg * dg + db * db;
    if (d < bestDist) {
      bestDist = d;
      bestKey = key;
    }
  }
  return bestKey;
}

function _i6w12WrapRigMaterials(rigObj, primaryMat, classifyBoneCell) {
  if (!rigObj || typeof rigObj.bone !== 'function') return rigObj;
  const _origBone = rigObj.bone.bind(rigObj);
  rigObj.bone = (name, parent, origin, dims, anchor, sculpt) => {
    if (!sculpt) return _origBone(name, parent, origin, dims, anchor, sculpt);
    return _origBone(name, parent, origin, dims, anchor, (g, ...rest) => {
      g.materialKeys = [primaryMat];
      g._matIndexByKey = new Map([[primaryMat, 1]]);
      sculpt(g, ...rest);
      const cells = g.cells;
      if (!cells) return;
      const bName = String(name || '');
      for (let i = 0; i < cells.length; i += 1) {
        const val = cells[i];
        if (!val) continue;
        const slot = val >>> 24;
        const existingMat = slot > 0 ? g.materialKeys[slot - 1] : null;
        if (existingMat === 'eye_cornea' || existingMat === 'eyelid_skin') continue;
        const rgb = val & 0xffffff;
        const matKey = classifyBoneCell(bName, rgb, primaryMat);
        if (matKey && matKey !== existingMat) {
          cells[i] = (g._resolveMatId(matKey) << 24) | rgb;
        }
      }
    });
  };
  return rigObj;
}

export function build(...args) {
  return _w8aAttachContracts(_w8aOrig_build(...args));
}

export function createInstance(...args) {
  return _w8aAttachContracts(_w8aOrig_createInstance(...args));
}
