/**
 * @file src/content/packs/monsters/mh_subspecies_and_endgame_gear/b6_p2_abyssjaw_lanternwhale.js
 * S5_PHASE2 Wave P2F45 Seat neon01:
 * `c8_end_abyssjaw_lanternwhale` (packId: `pack_c8_mh_subspecies_and_endgame_gear`)
 * 渊颚灯笼鲸 / Abyssjaw Lantern Leviathan (SS-Tier Hadal Aquatic Apex).
 *
 * Creature V3.2 upgrades:
 * - Colossal hadal trench leviathan whale lofted continuously (`axialProfile` + `sculptor`
 *   + `loftSocketPlug`) with midnight-obsidian and abyssal-indigo skin, slate pleated throat
 *   grooves, and lateral rows of glowing cyan bioluminescent photophores.
 * - Continuous multi-segment flexible aquatic spine (`torso -> pelvis -> tail_0 -> tail_1 ->
 *   tail_2 -> tail_3 -> tail_4`) terminating in broad horizontal crescent whale flukes rimmed
 *   with electric cyan bioluminescence, flanked by 2-segment swept pectoral flippers
 *   (`fin_{L,R}_{inner,tip}`).
 * - Cavernous predatory abyssal jaws articulated via `oralSculpt` (`oral: mouth.meta`,
 *   `mouth.upper`, `mouth.lower`) with glowing bioluminescent palate/tongue, predatory fangs,
 *   and a hanging curtain of luminous deep-cyan lantern lure barbels beneath the lower jaw.
 * - Strictly grounded flush at `y = 0` on both LOD0 and LOD1, paired with `JointConstraints`
 *   and `motionFit` (`preset: 'heavy'`).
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
      eyeGlowHex: "#70e8ff",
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
        -0.33,
        0.06,
        0.27
      ],
      "max": [
        -0.3,
        0.15,
        0.39
      ]
    },
    "center": [
      -0.315,
      0.105,
      0.33
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.03,
    "pupilShape": "GlowingCore",
    "irisHex": "#38bdf8",
    "eyelidHex": "#1a2238",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#38bdf8",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.33,
        0.06,
        0.27
      ],
      "max": [
        0.36,
        0.15,
        0.39
      ]
    },
    "center": [
      0.345,
      0.105,
      0.33
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.03,
    "pupilShape": "GlowingCore",
    "irisHex": "#38bdf8",
    "eyelidHex": "#1a2238",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#38bdf8",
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


export const ASSET_ID = 'c8_end_abyssjaw_lanternwhale';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c8_mh_subspecies_and_endgame_gear';
export const VOXEL_SIZE = 0.03;

const evenLo = (v) => Math.floor(v / 2) * 2;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'backstep',
  'roar',
  'attack',
  'attack_bite',
  'attack_charge',
  'hit_flinch',
  'stagger',
  'sleep',
  'special',
  'death',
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

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'GlowingCore',
  nocturnalDilate: true,
  nightGlow: 0.85,
  moodTint: Object.freeze([0.22, 0.74, 0.97]),
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.33, 0.06, 0.27], max: [-0.3, 0.15, 0.39] }, center: [-0.315, 0.105, 0.33], facing: [-1, 0, 0], voxelSize: 0.03, pupilShape: 'GlowingCore', irisHex: '#38bdf8', eyelidHex: '#1a2238', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.33, 0.06, 0.27], max: [0.36, 0.15, 0.39] }, center: [0.345, 0.105, 0.33], facing: [1, 0, 0], voxelSize: 0.03, pupilShape: 'GlowingCore', irisHex: '#38bdf8', eyelidHex: '#1a2238', nocturnal: true },
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'aquatic',
  anatomicalPreset: 'aquatic',
  intelligenceTier: 'Low',
  attackStyle: 'canid_lunge_bite',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  idle: 'prowl',
  strideHz: 0.92,
  sway: 0.16,
  lateral: 0.035,
  counter: 0.04,
  tailLag: 0.82,
  crestLag: 0.24,
  curiosity: 0.16,
  breathHz: 0.34,
  breath: 0.022,
  jawOpen: 0.58,
  windup: 0.48,
  strike: 0.2,
  recovery: 0.52,
  availableActions: AVAILABLE_ACTIONS,
});

const WHALE_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.22, 0.24], ry: [-0.22, 0.22], rz: [-0.14, 0.14] }),
  head: jointLimits('head', false, { rx: [-0.24, 0.28], ry: [-0.26, 0.26], rz: [-0.14, 0.14], bend: 0.26 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.58], ry: [0, 0], rz: [0, 0] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.26, 0.26], ry: [-0.34, 0.34], rz: [-0.14, 0.14], bend: 0.32 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.3, 0.3], ry: [-0.4, 0.4], rz: [-0.16, 0.16], bend: 0.38 }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.34, 0.34], ry: [-0.46, 0.46], rz: [-0.18, 0.18], bend: 0.44 }),
  tail_3: jointLimits('tail_3', false, { rx: [-0.38, 0.38], ry: [-0.52, 0.52], rz: [-0.2, 0.2], bend: 0.5 }),
  tail_4: jointLimits('tail_4', false, { rx: [-0.44, 0.44], ry: [-0.56, 0.56], rz: [-0.22, 0.22], bend: 0.54 }),
  fin_L_inner: jointLimits('fin_L_inner', false, { rx: [-0.38, 0.38], ry: [-0.42, 0.42], rz: [-0.52, 0.52] }),
  fin_R_inner: jointLimits('fin_R_inner', false, { rx: [-0.38, 0.38], ry: [-0.42, 0.42], rz: [-0.52, 0.52] }),
  fin_L_tip: jointLimits('fin_L_tip', false, { rx: [-0.32, 0.32], ry: [-0.36, 0.36], rz: [-0.42, 0.42] }),
  fin_R_tip: jointLimits('fin_R_tip', false, { rx: [-0.32, 0.32], ry: [-0.36, 0.36], rz: [-0.42, 0.42] }),
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'gel',
  contacts: Object.freeze([
    Object.freeze({
      id: 'base',
      chain: Object.freeze(['pelvis']),
      at: Object.freeze([0, -14 * VOXEL_SIZE, 8 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, 0, 24 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

// Grounded in official endgameMonsterSpecs.js (c8_end_abyssjaw_lanternwhale)
const PAL = Object.freeze({
  // Hadal midnight-black & abyssal indigo whale skin
  abyssBlack: paint('scale', 0x020617),
  abyssNavy: paint('scale', 0x0f172a),
  abyssIndigo: paint('scale', 0x1e1b4b),
  abyssSlate: paint('scale', 0x1e293b),
  // Pleated ventral whale throat grooves
  bellySlate: paint('scale', 0x334155),
  bellyGroove: paint('scale', 0x475569),
  // Bioluminescent hadal cyan-blue lure barbels, photophores & fluke rims
  bioDeep: paint('glaze', 0x0284c7),
  bioCyan: paint('glaze', 0x22d3ee),
  bioSky: paint('glaze', 0x38bdf8),
  bioBright: paint('glaze', 0x67e8f9),
  bioBulb: paint('glaze', 0xa5f3fc),
  // Abyssal eyes & predatory whale fangs
  eyeCyan: 0x38bdf8,
  eyeCore: 0xe0f2fe,
  eyePupil: 0x020617,
  fangIvory: 0xf8fafc,
  // Cavernous glowing oral cavity
  throat: 0x0c1428,
  palate: 0x1e3a5f,
  gum: 0x0369a1,
  tongue: 0x0ea5e9,
});

function evalColor(c, x, y, z, t = 0) {
  return typeof c === 'function' ? c(x, y, z, t) : c;
}

function shadeWhaleSkin(x, y, z, ny = 0) {
  if (ny < -0.3) {
    // Classic pleated whale ventral throat/belly grooves
    const pleat = ((Math.round(x) % 2) + 2) % 2;
    return evalColor(pleat === 0 ? PAL.bellySlate : PAL.bellyGroove, x, y, z);
  }
  // Bioluminescent lateral photophore spots along the flanks
  if (Math.abs(ny) < 0.16 && Math.abs(x) > 5) {
    const spot = ((Math.round(z) % 7) + 7) % 7;
    if (spot === 0) return evalColor(PAL.bioCyan, x, y, z);
  }
  if (ny > 0.52) return evalColor(PAL.abyssBlack, x, y, z);
  if (ny > 0.15) return evalColor(PAL.abyssNavy, x, y, z);
  return evalColor(PAL.abyssIndigo, x, y, z);
}

function shadeHeadSkin(x, y, z, ny = 0) {
  if (ny < -0.26) {
    const pleat = ((Math.round(x) % 2) + 2) % 2;
    return evalColor(pleat === 0 ? PAL.bellySlate : PAL.abyssSlate, x, y, z);
  }
  if (ny > 0.45) return evalColor(PAL.abyssBlack, x, y, z);
  if (z > 30 && Math.abs(ny) < 0.14 && ((Math.round(z) % 6) + 6) % 6 === 0) {
    return evalColor(PAL.bioSky, x, y, z);
  }
  return evalColor(PAL.abyssIndigo, x, y, z);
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

function paintFinBlade(draw, a, b, wA, wB, thick, shadeFn, steps = 14) {
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const cx = a[0] + (b[0] - a[0]) * t;
    const cy = a[1] + (b[1] - a[1]) * t;
    const cz = a[2] + (b[2] - a[2]) * t;
    const w = wA + (wB - wA) * t;
    fillEllipsoid(
      draw,
      cx,
      cy,
      cz,
      Math.max(0.9, w * 0.72),
      Math.max(0.75, thick * (1 - t * 0.3)),
      Math.max(0.9, w),
      (x, y, z) => evalColor(shadeFn, x, y, z, t)
    );
  }
}

function buildProfiles() {
  // Colossal fusiform abyssal whale trunk (z = -22..+24, strictly ascending)
  // Deepest ventral belly rests near y = 0..1 at torso (z = 6..18)
  const body = axialProfile([
    [-22, 13.0, 9.2, 8.2],
    [-12, 13.4, 11.8, 10.4],
    [-2, 13.8, 14.0, 12.2],
    [8, 14.2, 15.2, 13.2],
    [18, 14.6, 14.4, 12.6],
    [24, 14.8, 13.2, 11.6],
  ]);

  // Cavernous predatory abyssal whale head & jaws (z = 16..52, strictly ascending)
  const head = axialProfile([
    [10, 14.4, 14.0, 12.2],
    [16, 14.8, 13.4, 11.8],
    [26, 15.2, 12.6, 11.2],
    [36, 15.4, 11.0, 9.8],
    [45, 15.2, 8.6, 7.8],
    [52, 14.8, 6.0, 5.6],
  ]);

  // Continuous 5-segment tapering aquatic tail peduncle (z = -84..-10, strictly ascending)
  const tail = axialProfile([
    [-84, 12.4, 2.2, 2.0],
    [-70, 12.4, 3.2, 3.0],
    [-56, 12.6, 4.6, 4.2],
    [-42, 12.8, 6.2, 5.6],
    [-28, 13.0, 8.2, 7.4],
    [-10, 13.4, 11.8, 10.2],
  ]);

  return { body, head, tail };
}

function buildAbyssjawLanternwhaleRig(assetId, options = {}) {
  const {
    lodLevel = 0,
    motionProfile = MOTION_PROFILE,
    availableActions = AVAILABLE_ACTIONS,
    motionFit = MOTION_FIT,
  } = options;

  const { body, head, tail } = buildProfiles();

  const mouth = oralSculpt(head, {
    hinge: [0, 13.6, 24.0],
    lip: (z) => 13.8 - (z - 24.0) * 0.03,
    tip: 51.0,
    baleen: false,
    skin: (x, y, z, v) => shadeHeadSkin(x, y, z, v),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const kernel = rig(
    assetId,
    VOXEL_SIZE,
    'serpentine_aquatic',
    options,
    {
      oral: mouth.meta,
      limits: WHALE_JOINT_LIMITS,
      motionFit,
      motionProfile,
      availableActions,
      lodStep: 2,
    }
  );

  // I6-W12-R1: Explicit palette-LUT + anatomy PBR bone wrapper (preserves eye_cornea & eyelid_skin)
  const _w12OrigBone = kernel.bone;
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
  const _w12PalLut = [[0xf8fafc, 'plaster'], [0x0284c7, 'emissive_rune'], [0x22d3ee, 'emissive_rune'], [0x38bdf8, 'emissive_rune'], [0x67e8f9, 'emissive_rune'], [0xa5f3fc, 'emissive_rune'], [0x0c1428, 'skin_living'], [0x1e3a5f, 'skin_living'], [0x0369a1, 'skin_living'], [0x0ea5e9, 'skin_living'], [0x020617, 'skin_living'], [0x0f172a, 'skin_living'], [0x1e1b4b, 'skin_living'], [0x1e293b, 'skin_living'], [0x334155, 'skin_living'], [0x475569, 'skin_living']];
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
  kernel.bone = (name, parent, origin, dims, anchor, sculptFn) => {
    if (!sculptFn) return _w12OrigBone(name, parent, origin, dims, anchor, sculptFn);
    const bn = String(name || '');
    const primaryMat = ((n) => (/lure|lantern/.test(n) ? 'emissive_rune' : 'skin_living'))(bn);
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
        if (nextKey === 'plaster' && !/head|jaw/.test(bn)) nextKey = 'skin_living';
        if (nextKey && nextKey !== curKey) {
          cells[i] = ((_w12EnsureMat(g, nextKey) << 24) | rgb) >>> 0;
        }
      }
    });
  };

  const part = sculptor(kernel);

  // 1. Muscular mid-posterior whale body (pelvis, z = -22..0)
  part('pelvis', 'root', [0, 13, -10], [-16, 2, -24], [16, 28, 5], (draw) => {
    draw.loft(body, -22, 0, (x, y, z, ny) => shadeWhaleSkin(x, y, z, ny));
    const [pCy, pRx, pRy] = body(0);
    for (const [dz, sc] of [[1, 0.86], [2, 0.66], [3, 0.42]]) {
      draw.loft(() => [pCy, pRx * sc, pRy * sc], dz, dz, (x, y, z, ny) => shadeWhaleSkin(x, y, z, ny));
    }
    // Low swept dorsal ridge fin
    fillCapsule(
      draw,
      [0, 23.6, -4.0],
      [0, 27.6, -16.5],
      2.4,
      0.9,
      (x, y, z, t) => (t > 0.65 ? PAL.bioCyan(x, y, z) : PAL.abyssBlack(x, y, z)),
      10
    );
  });

  // 2. Five-segment continuous flexible aquatic tail & broad crescent horizontal flukes
  const tail0Plug = loftSocketPlug(tail, -20, 1, 0.32, 2);
  part('tail_0', 'pelvis', [0, 13, -20], [-12, 4, -36], [12, 24, -14], (draw) => {
    draw.loft(tail, -34, -18, (x, y, z, ny) => shadeWhaleSkin(x, y, z, ny));
    tail0Plug.draw(draw.loft, (x, y, z, ny) => shadeWhaleSkin(x, y, z, ny));
  });

  const tail1Plug = loftSocketPlug(tail, -34, 1, 0.34, 2);
  part('tail_1', 'tail_0', [0, 13, -34], [-10, 4, -50], [10, 22, -30], (draw) => {
    draw.loft(tail, -48, -34, (x, y, z, ny) => shadeWhaleSkin(x, y, z, ny));
    tail1Plug.draw(draw.loft, (x, y, z, ny) => shadeWhaleSkin(x, y, z, ny));
  });

  const tail2Plug = loftSocketPlug(tail, -48, 1, 0.34, 2);
  part('tail_2', 'tail_1', [0, 13, -48], [-8, 6, -64], [8, 20, -44], (draw) => {
    draw.loft(tail, -62, -48, (x, y, z, ny) => shadeWhaleSkin(x, y, z, ny));
    tail2Plug.draw(draw.loft, (x, y, z, ny) => shadeWhaleSkin(x, y, z, ny));
  });

  const tail3Plug = loftSocketPlug(tail, -62, 1, 0.36, 2);
  part('tail_3', 'tail_2', [0, 12, -62], [-8, 6, -76], [8, 20, -58], (draw) => {
    draw.loft(tail, -74, -62, (x, y, z, ny) => shadeWhaleSkin(x, y, z, ny));
    tail3Plug.draw(draw.loft, (x, y, z, ny) => shadeWhaleSkin(x, y, z, ny));
  });

  const tail4Plug = loftSocketPlug(tail, -74, 1, 0.36, 2);
  part('tail_4', 'tail_3', [0, 12, -74], [-30, 8, -94], [30, 18, -70], (draw) => {
    draw.loft(tail, -84, -74, (x, y, z, ny) => shadeWhaleSkin(x, y, z, ny));
    tail4Plug.draw(draw.loft, (x, y, z, ny) => shadeWhaleSkin(x, y, z, ny));

    // Broad swept horizontal crescent whale flukes rimmed with bioluminescent cyan
    for (const sx of [-1, 1]) {
      paintFinBlade(
        draw,
        [sx * 2.0, 12.4, -76.5],
        [sx * 26.5, 13.0, -90.0],
        5.8,
        1.6,
        1.4,
        (x, y, z, t) =>
          t > 0.72 || z < -86.5 ? PAL.bioCyan(x, y, z) : t > 0.35 ? PAL.abyssIndigo(x, y, z) : PAL.abyssNavy(x, y, z),
        16
      );
    }
  });

  // 3. Colossal barrel-chested anterior whale torso (z = 0..22, ventral keel grounded at y = 0)
  const torsoPlug = loftSocketPlug(body, 0, -1, 0.32, 2);
  part('torso', 'pelvis', [0, 14, 0], [-18, 0, -4], [18, 30, 24], (draw) => {
    draw.loft(body, 0, 22, (x, y, z, ny) => shadeWhaleSkin(x, y, z, ny));
    torsoPlug.draw(draw.loft, (x, y, z, ny) => shadeWhaleSkin(x, y, z, ny));

    // Grounded ventral resting keel strictly flush at y = 0 and y = 1 on both LOD0 and LOD1
    for (let pz = 4; pz <= 16; pz++) {
      for (let px = -4; px <= 4; px++) {
        draw.point(px, 0, pz, evalColor(PAL.bellySlate, px, 0, pz));
        draw.point(px, 1, pz, evalColor(PAL.bellyGroove, px, 1, pz));
      }
    }
  });

  // 4. Swept 2-segment abyssal pectoral flippers (fin_{L,R}_{inner,tip})
  for (const side of [
    { key: 'L', sx: 1 },
    { key: 'R', sx: -1 },
  ]) {
    const { key, sx } = side;
    const pBase = [sx * 13, 10, 14];
    const pMid = [sx * 26, 7, 5];
    const pTip = [sx * 38, 4, -4];

    part(
      `fin_${key}_inner`,
      'torso',
      pBase,
      [evenLo(Math.min(pBase[0], pMid[0]) - 5), 2, -2],
      [Math.ceil(Math.max(pBase[0], pMid[0]) + 5), 16, 20],
      (draw) => {
        paintFinBlade(
          draw,
          pBase,
          pMid,
          5.6,
          4.4,
          1.9,
          (x, y, z, t) => (z > 10 - t * 6 ? PAL.bioSky(x, y, z) : PAL.abyssSlate(x, y, z)),
          12
        );
      }
    );

    part(
      `fin_${key}_tip`,
      `fin_${key}_inner`,
      pMid,
      [evenLo(Math.min(pMid[0], pTip[0]) - 5), 2, -10],
      [Math.ceil(Math.max(pMid[0], pTip[0]) + 5), 12, 12],
      (draw) => {
        paintFinBlade(
          draw,
          pMid,
          pTip,
          4.2,
          1.4,
          1.4,
          (x, y, z, t) => (t > 0.68 ? PAL.bioCyan(x, y, z) : PAL.abyssSlate(x, y, z)),
          12
        );
      }
    );
  }

  // 5. Colossal abyssal whale cranium, glowing cyan eyes, dorsal lure esca & upper jaw
  const headPlug = loftSocketPlug(head, 20, -1, 0.3, 2);
  partMat(kernel.bone, 'head', 'torso', [0, 15, 20], [-16, 4, 16], [16, 34, 56], (draw) => {
    draw.loft(head, 18, 52, (x, y, z, v, u, depth) => {
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      if (c === mouth.meta.throat || c === PAL.palate || c === PAL.gum) {
        return shadeHeadSkin(x, y, z, v);
      }
      return c;
    });
    headPlug.draw(draw.loft, (x, y, z, ny) => shadeHeadSkin(x, y, z, ny));
    // Interior-only sealed throat bulkhead (z = 24..25, x = -4..4, y = 12..16) & centerline vaulted palate
    for (let z = 24; z <= 25; z++) {
      for (let x = -4; x <= 4; x++) {
        for (let y = 12; y <= 16; y++) draw.point(x, y, z, mouth.meta.throat);
      }
    }
    for (let z = 31; z <= 48; z++) {
      for (let x = -5; x <= 5; x++) {
        const ax = Math.abs(x);
        const roofY = ax <= 1 ? 18 : ax <= 3 ? 16 : 15;
        for (let y = 4; y < roofY; y++) draw.clear(x, y, z);
        if (x === 0) {
          draw.point(0, 18, z, PAL.palate);
          draw.point(0, 19, z, shadeHeadSkin(0, 19, z, 0.4));
        } else {
          for (let y = roofY; y <= 18; y++) draw.point(x, y, z, shadeHeadSkin(x, y, z, 0.1));
        }
      }
    }
    draw.point(0, 18, 49, shadeHeadSkin(0, 18, 49, 0.4));

    // Bioluminescent dorsal brow lantern-esca arching forward over the snout
    fillCapsule(
      draw,
      [0, 25.0, 28.0],
      [0, 31.2, 42.0],
      1.6,
      0.8,
      (x, y, z, t) => (t > 0.6 ? PAL.bioSky(x, y, z) : PAL.abyssIndigo(x, y, z)),
      12
    );
    fillEllipsoid(draw, 0, 29.8, 43.4, 2.2, 2.4, 2.2, (x, y, z) =>
      y < 29.5 ? PAL.bioBulb(x, y, z) : PAL.bioCyan(x, y, z)
    );

    // Option B micro-recessed glowing abyssal-cyan whale eyes & upper fangs
    for (const sx of [-1, 1]) {
      for (const y of [17, 18, 19]) {
        for (const z of [29, 30, 31, 32]) {
          draw.clear(sx * 12, y, z);
          draw.clear(sx * 11, y, z);
          draw.point(sx * 10, y, z, PAL.eyePupil);
          const col = y === 18 && (z === 30 || z === 31)
            ? PAL.eyeCore
            : y === 17 && z === 31
              ? PAL.eyePupil
              : PAL.eyeCyan;
          draw.point(sx * 11, y, z, col, 'eye_luminous');
        }
      }
      for (const y of [20, 21]) {
        for (const z of [29, 30, 31, 32]) {
          draw.point(sx * 11, y, z, 0x1a2238, 'eyelid_skin');
          draw.point(sx * 10, y, z, 0x1a2238, 'eyelid_skin');
        }
      }

      for (const tz of [31.0, 36.0, 41.0, 46.0]) {
        const fx = sx * (tz < 38 ? 8.2 : tz < 43 ? 6.8 : 4.8);
        draw.point(Math.round(fx), 13.0, tz, PAL.fangIvory);
        draw.point(Math.round(fx), 11.8, tz, PAL.fangIvory);
      }
    }
  });

  // 6. Articulated cavernous lower jaw & curtain of dangling bioluminescent lantern lure barbels
  part('jaw', 'head', [0, 14, 24], [-14, 1, 20], [14, 18, 54], (draw) => {
    // Reinforced pleated lower chin arch for solid LOD1
    fillCapsule(draw, [0, 8.0, 26.0], [0, 9.8, 48.0], 5.6, 3.0, PAL.abyssSlate, 12);
    // TMJ hinge pin & rear condyle seal behind jaw pivot
    draw.rod([[-6.5, 13.6, 24, 3.2], [6.5, 13.6, 24, 3.2]], PAL.abyssSlate);
    draw.loft(head, 23, 51, (x, y, z, v, u, depth) => {
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      if (c === PAL.gum) return shadeHeadSkin(x, y, z, v);
      if (c === PAL.tongue && (Math.abs(x) > 1 || z < 31 || z > 48)) return shadeHeadSkin(x, y, z, v);
      return c;
    });
    // Interior-only bioluminescent tongue strip on top of oral trough (shielded on +Y, -Y, ±X, +Z)
    for (let z = 45; z <= 47; z++) {
      draw.point(0, 12, z, PAL.tongue);
    }

    // Lower predatory whale fangs
    for (const sx of [-1, 1]) {
      for (const tz of [33.5, 38.5, 43.5, 48.0]) {
        const fx = sx * (tz < 39 ? 7.6 : tz < 44 ? 6.2 : 4.2);
        draw.point(Math.round(fx), 13.2, tz, PAL.fangIvory);
        draw.point(Math.round(fx), 14.2, tz, PAL.fangIvory);
      }
    }

    // Signature curtain of 11 dangling glowing cyan lantern lure barbels hanging beneath the jaw
    const barbelAnchors = [
      [0, 50.0, 1.4],
      [-2.8, 48.2, 1.6],
      [2.8, 48.2, 1.6],
      [-5.2, 44.5, 1.8],
      [5.2, 44.5, 1.8],
      [-7.2, 39.8, 2.0],
      [7.2, 39.8, 2.0],
      [-8.4, 34.5, 2.2],
      [8.4, 34.5, 2.2],
      [-6.2, 30.0, 2.4],
      [6.2, 30.0, 2.4],
    ];
    for (const [bx, bz, tipY] of barbelAnchors) {
      const startY = bz > 45 ? 9.2 : 7.6;
      const tipX = bx * 1.12;
      const tipZ = bz + 1.8;
      fillCapsule(
        draw,
        [bx, startY, bz],
        [tipX, tipY, tipZ],
        0.95,
        0.65,
        (x, y, z, t) =>
          t > 0.72 ? PAL.bioBulb(x, y, z) : t > 0.35 ? PAL.bioCyan(x, y, z) : PAL.bioDeep(x, y, z),
        8
      );
      // Glowing bioluminescent lantern bulb at the tip of each lure barbel
      fillEllipsoid(draw, tipX, tipY + 0.5, tipZ, 1.15, 1.15, 1.15, PAL.bioBright);
    }
  });

  return kernel.complete();
}

function _w7b_orig_buildVisual(options = {}) {
  return buildAbyssjawLanternwhaleRig(ASSET_ID, {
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

function _w7b_orig_build(idOrCtx = {}, ctx) {
  const opts = typeof idOrCtx === 'string' ? (ctx || {}) : (idOrCtx || {});
  return buildVisual(opts);
}

export const ABYSSJAW_LANTERNWHALE_ARCHETYPE_INSTANCE = new IsekaiMonsterEcologyArchetypeBase({
  id: ASSET_ID,
  name: '渊颚灯笼鲸',
  nameEn: 'Abyssjaw Lantern Leviathan',
  packId: PACK_ID,
  speciesId: 'abyssjaw_lanternwhale',
  rigCategory: 'aquatic',
  sizeTier: 'colossal_megafauna',
  threatRank: 'SS',
  habitatBiome: 'hadal_bioluminescent_trench',
  breakableParts: ['lure_lantern_barbels', 'abyssal_tail_flukes'],
  weaknessDamageType: 'thunder_piercing',
  voxelSize: VOXEL_SIZE,
  buildRigFn(opts = {}) {
    return buildAbyssjawLanternwhaleRig(ASSET_ID, {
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
  name: '渊颚灯笼鲸',
  nameEn: 'Abyssjaw Lantern Leviathan',
  lore: '潜游无光海渊裂谷的 SS 级巨颚古鲸，深蓝玄黑鲸身两侧闪烁幽蓝发光器，下颌垂落成帘的发光诱光触须与灯笼须球诱捕猎物，尾段多节柔韧脊柱驱动宽阔荧光新月尾叶。',
  category: 'creature',
  domain: 'monsters',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  worldSize: Object.freeze({ w: 2.38, h: 1.02, d: 4.38 }),
  tags: Object.freeze([
    'monsters',
    'subspecies',
    'endgame',
    'abyssjaw_lanternwhale',
    'abyss_whale',
    'aquatic',
  ]),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 174,
    maxPrimitives: 244,
    sharedMaterialKeys: Object.freeze(['skin_living', 'scale', 'plaster', 'emissive_rune', 'eye_cornea', 'eyelid_skin']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'aquatic',
    sizeTier: 'colossal_megafauna',
    threatRank: 'SS',
    habitatBiome: 'hadal_bioluminescent_trench',
    breakableParts: Object.freeze(['lure_lantern_barbels', 'abyssal_tail_flukes']),
    weaknessDamageType: 'thunder_piercing',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'abyssjaw_lanternwhale',
  }),
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: 'Low',
  attackStyle: 'canid_lunge_bite',
  polymorphicInstance: ABYSSJAW_LANTERNWHALE_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
