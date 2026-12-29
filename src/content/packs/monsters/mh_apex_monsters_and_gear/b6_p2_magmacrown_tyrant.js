/**
 * @file src/content/packs/monsters/mh_apex_monsters_and_gear/b6_p2_magmacrown_tyrant.js
 * S5_PHASE2 Wave P2F44 Seat neon01:
 * `c7_apex_magmacrown_tyrant` (packId: `pack_c7_mh_apex_monsters_and_gear`)
 * 熔冠暴君龙 / 熔冠暴君蜥 / Magmacrown Tyrant (SS-Tier Apex).
 *
 * Creature V3.2 upgrades:
 * - Colossal SS-tier bipedal brute-wyvern tyrannosaur lofted continuously (`axialProfile` +
 *   `sculptor` + `loftSocketPlug`) with obsidian-basalt dorsal armor plates, glowing magma
 *   fissures, crimson muscular flanks, and ribbed molten-amber chest scutes.
 * - Massive tyrant skull crowned with a three-pronged radiant molten-gold horn crown,
 *   blazing golden eyes, and bone-crushing flame jaws articulated via `oralSculpt`
 *   (`oral: mouth.meta`, `mouth.upper`, `mouth.lower`).
 * - Compact muscular 2-clawed tyrannosaur forelimbs (`arm_{L,R}_{upper,lower}`), colossal
 *   digitigrade theropod hindlegs (`leg_{L,R}_{upper,lower} -> foot_{L,R}`) strictly flush
 *   at `y = 0` on both LOD0 and LOD1, and a heavy 4-segment counterbalancing magma-spined
 *   tail (`tail_0 -> tail_1 -> tail_2 -> tail_3`), paired with `JointConstraints` and
 *   `motionFit`.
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
  archetype: "heavy_biped",
  intelligenceTier: "High",
  dignityTier: "ApexRegal",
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
        -0.21,
        0.03,
        0.27
      ],
      "max": [
        -0.18,
        0.09,
        0.36
      ]
    },
    "center": [
      -0.195,
      0.06,
      0.315
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.03,
    "pupilShape": "VerticalSlit",
    "irisHex": "#facc15",
    "eyelidHex": "#262228",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#facc15",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.21,
        0.03,
        0.27
      ],
      "max": [
        0.24,
        0.09,
        0.36
      ]
    },
    "center": [
      0.225,
      0.06,
      0.315
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.03,
    "pupilShape": "VerticalSlit",
    "irisHex": "#facc15",
    "eyelidHex": "#262228",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#facc15",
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


export const ASSET_ID = 'c7_apex_magmacrown_tyrant';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c7_mh_apex_monsters_and_gear';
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
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'sleep',
  'special',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: true,
  nightGlow: 0.55,
  moodTint: Object.freeze([0.98, 0.80, 0.08]),
});


function sculptHeadWithMat(rigHandle, name, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  const origin = pivot.map((v, i) => v - lo[i]);
  rigHandle.bone(name, parent, pivot, dims, origin, (g) => {
    const [a, b, c] = lo;
    const point = (x, y, z, color, mat = 1) => g.set(x - a, y - b, z - c, color, mat);
    const clear = (x, y, z) => g.clear(x - a, y - b, z - c);
    const rod = (nodes, color) => g.sculptTaperedSpine(
      nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
      { color, stepsPerSeg: 44 }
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

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.21, 0.03, 0.27], max: [-0.18, 0.09, 0.36] }, center: [-0.195, 0.06, 0.315], facing: [-1, 0, 0], voxelSize: 0.03, pupilShape: 'VerticalSlit', irisHex: '#facc15', eyelidHex: '#262228', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.21, 0.03, 0.27], max: [0.24, 0.09, 0.36] }, center: [0.225, 0.06, 0.315], facing: [1, 0, 0], voxelSize: 0.03, pupilShape: 'VerticalSlit', irisHex: '#facc15', eyelidHex: '#262228', nocturnal: true },
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  idle: 'guard',
  strideHz: 1.38,
  sway: 0.056,
  bob: 0.032,
  headBob: 0.044,
  jawOpen: 0.56,
  tailLag: 0.58,
  crestLag: 0.14,
  breathHz: 0.42,
  breath: 0.018,
  windup: 0.38,
  strike: 0.16,
  recovery: 0.44,
  availableActions: AVAILABLE_ACTIONS,
  anatomicalPreset: 'digitigrade_biped',
  attackStyle: 'canid_lunge_bite',
  intelligenceTier: 'Medium',
  emergentActions: Object.freeze(['doze', 'sleep']),
  eyeProfile: EYE_PROFILE,
});

const TYRANT_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.28, 0.34], ry: [-0.26, 0.26], rz: [-0.18, 0.18] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.4, 0.48], ry: [-0.44, 0.44], rz: [-0.22, 0.22], bend: 0.44 }),
  head: jointLimits('head', false, { rx: [-0.38, 0.46], ry: [-0.48, 0.48], rz: [-0.22, 0.22], bend: 0.42 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.56], ry: [0, 0], rz: [0, 0] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.28, 0.32], ry: [-0.42, 0.42], rz: [-0.18, 0.18], bend: 0.38 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.3, 0.34], ry: [-0.48, 0.48], rz: [-0.2, 0.2], bend: 0.42 }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.32, 0.36], ry: [-0.54, 0.54], rz: [-0.22, 0.22], bend: 0.46 }),
  tail_3: jointLimits('tail_3', false, { rx: [-0.32, 0.36], ry: [-0.6, 0.6], rz: [-0.22, 0.22], bend: 0.5 }),
  arm_L_upper: jointLimits('arm_L_upper', false, { rx: [-0.5, 0.5], ry: [-0.3, 0.3], rz: [-0.35, 0.35] }),
  arm_R_upper: jointLimits('arm_R_upper', false, { rx: [-0.5, 0.5], ry: [-0.3, 0.3], rz: [-0.35, 0.35] }),
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'digitigrade_biped',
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
      at: Object.freeze([0, -1 * VOXEL_SIZE, 18 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

// Grounded in official apexMonsterSpecs.js (c7_apex_magmacrown_tyrant)
const PAL = Object.freeze({
  // Obsidian-basalt dorsal armor & deep volcanic crimson flanks
  basaltBlack: paint('ashlar', 0x18181b),
  basaltChar: paint('ashlar', 0x27272a),
  crimsonDeep: paint('scale', 0x450a0a),
  crimsonDark: paint('scale', 0x7f1d1d),
  crimsonFlank: paint('scale', 0x991b1b),
  // Molten amber belly plates & glowing magma crown
  bellyAmber: paint('scale', 0xd97706),
  magmaEmber: paint('glaze', 0xea580c),
  magmaOrange: paint('glaze', 0xf97316),
  crownGold: paint('glaze', 0xfacc15),
  crownWhiteHot: paint('glaze', 0xfef08a),
  // Blazing golden eyes & colossal fangs
  eyeGold: 0xfacc15,
  eyeCore: 0xfef9c3,
  eyePupil: 0x0f172a,
  fangBone: 0xfafaf9,
  // Fiery oral cavity
  throat: 0x460b0b,
  palate: 0x9a1c1c,
  gum: 0x2e2420,
  tongue: 0xf87215,
  // Heavy obsidian claws
  clawDark: paint('ashlar', 0x18181b),
  clawRim: 0x52525b,
});

function evalColor(c, x, y, z, t = 0) {
  return typeof c === 'function' ? c(x, y, z, t) : c;
}

function shadeTyrantHide(x, y, z, ny = 0) {
  if (ny < -0.28) {
    const scute = ((Math.round(z) % 3) + 3) % 3;
    return evalColor(scute === 0 ? PAL.crimsonDeep : PAL.bellyAmber, x, y, z);
  }
  // Glowing molten magma veins threading the basalt armor plates
  const fissure = Math.sin(z * 0.34 + Math.abs(x) * 0.42);
  if (Math.abs(fissure) < 0.11 && ny > 0.05) {
    return evalColor(ny > 0.45 ? PAL.crownGold : PAL.magmaOrange, x, y, z);
  }
  if (ny > 0.42) return evalColor(PAL.basaltChar, x, y, z);
  if (ny > 0.12) return evalColor(PAL.crimsonFlank, x, y, z);
  return evalColor(PAL.crimsonDark, x, y, z);
}

function shadeSkullHide(x, y, z, ny = 0) {
  if (ny < -0.25) return evalColor(PAL.crimsonDeep, x, y, z);
  if (ny > 0.4) return evalColor(PAL.basaltBlack, x, y, z);
  if (Math.abs(Math.sin(z * 0.4 + Math.abs(x) * 0.3)) < 0.12) {
    return evalColor(PAL.magmaEmber, x, y, z);
  }
  return evalColor(PAL.crimsonDark, x, y, z);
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

function paintMagmaSpine(draw, base, tip, rBase, hotTip = false) {
  fillCapsule(
    draw,
    base,
    tip,
    rBase,
    0.6,
    (x, y, z, t) =>
      t > 0.62
        ? hotTip
          ? PAL.crownWhiteHot(x, y, z)
          : PAL.crownGold(x, y, z)
        : t < 0.25
          ? PAL.basaltBlack(x, y, z)
          : PAL.magmaOrange(x, y, z),
    10
  );
}

function buildProfiles() {
  // Colossal hunched bipedal tyrannosaur trunk (z = -24..+22, strictly ascending)
  const body = axialProfile([
    [-24, 24.4, 7.2, 6.8],
    [-14, 26.8, 10.6, 10.0],
    [-4, 29.0, 12.6, 12.2],
    [6, 31.2, 13.4, 13.0],
    [14, 33.4, 11.4, 11.0],
    [22, 35.6, 8.8, 8.4],
  ]);

  // Massive high-crested tyrannosaur skull & heavy crushing jaws (z = 16..48, strictly ascending)
  const head = axialProfile([
    [16, 36.6, 7.8, 7.4],
    [24, 38.8, 8.4, 8.0],
    [32, 39.2, 8.0, 7.8],
    [40, 38.2, 6.4, 6.6],
    [48, 37.0, 4.6, 5.0],
  ]);

  // Heavy 4-segment counterbalancing giant theropod tail (z = -76..-10, strictly ascending)
  const tail = axialProfile([
    [-76, 20.6, 2.2, 2.2],
    [-60, 21.6, 3.6, 3.4],
    [-44, 22.8, 5.2, 4.8],
    [-28, 24.2, 7.0, 6.4],
    [-10, 26.4, 9.4, 8.8],
  ]);

  return { body, head, tail };
}

function buildMagmacrownTyrantRig(assetId, options = {}) {
  const {
    lodLevel = 0,
    motionProfile = MOTION_PROFILE,
    availableActions = AVAILABLE_ACTIONS,
    motionFit = MOTION_FIT,
  } = options;

  const { body, head, tail } = buildProfiles();

  const mouth = oralSculpt(head, {
    hinge: [0, 36.2, 28.0],
    lip: (z) => 36.0 - (z - 28.0) * 0.06,
    tip: 47.2,
    baleen: false,
    skin: (x, y, z, v) => shadeSkullHide(x, y, z, v),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const kernel = rig(
    assetId,
    VOXEL_SIZE,
    'biped',
    { ...options, lodLevel },
    {
      oral: { ...mouth.meta, back: 30, tip: 37 },
      limits: TYRANT_JOINT_LIMITS,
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
  const _w12PalLut = [[0xfef08a, 'emissive_rune'], [0xfacc15, 'emissive_rune'], [0xea580c, 'emissive_rune'], [0xf97316, 'emissive_rune'], [0xfafaf9, 'plaster'], [0x52525b, 'plaster'], [0x450a0a, 'scale'], [0x7f1d1d, 'scale'], [0x991b1b, 'scale'], [0xd97706, 'scale'], [0x18181b, 'stone'], [0x27272a, 'stone'], [0x2e2420, 'skin_living'], [0x460b0b, 'skin_living'], [0x9a1c1c, 'skin_living'], [0xf87215, 'skin_living']];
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
        if (/jaw/.test(bn) && nextKey !== 'emissive_rune' && nextKey !== 'plaster') nextKey = 'skin_living';
        if (/foot|claw/.test(bn) && nextKey === 'stone') nextKey = 'plaster';
        if (nextKey === 'plaster' && !/head|jaw|foot|claw|leg/.test(bn)) nextKey = 'scale';
        if (nextKey && nextKey !== curKey) {
          cells[i] = ((_w12EnsureMat(g, nextKey) << 24) | rgb) >>> 0;
        }
      }
    });
  };

  const part = sculptor(kernel);

  // 1. Massive bipedal pelvis & dorsal volcanic plates (z = -24..0)
  part('pelvis', 'root', [0, 27, -10], [-16, 14, -26], [16, 44, 4], (draw) => {
    draw.loft(body, -24, 0, (x, y, z, ny) => shadeTyrantHide(x, y, z, ny));
    const [cy, rx, ry] = body(0);
    for (let k = 1; k <= 3; k++) {
      const s = Math.sqrt(Math.max(0.08, 1 - (k / 3.45) ** 2));
      draw.loft(() => [cy, Math.max(1.0, rx * s), Math.max(1.0, ry * s)], k, k, (x, y, z, ny) => shadeTyrantHide(x, y, z, ny));
    }
    paintMagmaSpine(draw, [0, 36.0, -16.0], [0, 41.8, -20.5], 2.0, false);
    paintMagmaSpine(draw, [0, 39.2, -6.5], [0, 45.2, -10.8], 2.2, false);
  });

  // 2. Heavy 4-segment counterbalancing theropod tail (tail_0 -> tail_1 -> tail_2 -> tail_3)
  const tail0Plug = loftSocketPlug(tail, -22, 1, 0.34, 2);
  part('tail_0', 'pelvis', [0, 24, -22], [-12, 14, -38], [12, 36, -16], (draw) => {
    draw.loft(tail, -36, -20, (x, y, z, ny) => shadeTyrantHide(x, y, z, ny));
    tail0Plug.draw(draw.loft, (x, y, z, ny) => shadeTyrantHide(x, y, z, ny));
    paintMagmaSpine(draw, [0, 30.2, -25.0], [0, 35.0, -29.2], 1.8, false);
    paintMagmaSpine(draw, [0, 29.0, -33.0], [0, 33.4, -36.8], 1.6, false);
  });

  const tail1Plug = loftSocketPlug(tail, -36, 1, 0.36, 2);
  part('tail_1', 'tail_0', [0, 23, -36], [-10, 14, -52], [10, 34, -32], (draw) => {
    draw.loft(tail, -50, -36, (x, y, z, ny) => shadeTyrantHide(x, y, z, ny));
    tail1Plug.draw(draw.loft, (x, y, z, ny) => shadeTyrantHide(x, y, z, ny));
    paintMagmaSpine(draw, [0, 27.6, -41.0], [0, 31.8, -44.8], 1.5, false);
    paintMagmaSpine(draw, [0, 26.6, -47.5], [0, 30.4, -51.0], 1.4, false);
  });

  const tail2Plug = loftSocketPlug(tail, -50, 1, 0.36, 2);
  part('tail_2', 'tail_1', [0, 22, -50], [-8, 14, -66], [8, 32, -46], (draw) => {
    draw.loft(tail, -64, -50, (x, y, z, ny) => shadeTyrantHide(x, y, z, ny));
    tail2Plug.draw(draw.loft, (x, y, z, ny) => shadeTyrantHide(x, y, z, ny));
    paintMagmaSpine(draw, [0, 25.4, -55.5], [0, 29.0, -59.0], 1.3, false);
    paintMagmaSpine(draw, [0, 24.6, -61.5], [0, 28.0, -64.5], 1.2, false);
  });

  const tail3Plug = loftSocketPlug(tail, -64, 1, 0.36, 2);
  part('tail_3', 'tail_2', [0, 21, -64], [-8, 14, -82], [8, 30, -60], (draw) => {
    draw.loft(tail, -76, -64, (x, y, z, ny) => shadeTyrantHide(x, y, z, ny));
    tail3Plug.draw(draw.loft, (x, y, z, ny) => shadeTyrantHide(x, y, z, ny));
    // Glowing volcanic basalt tail ridge tip
    fillEllipsoid(draw, 0, 21.0, -76.5, 3.2, 2.8, 4.2, PAL.basaltBlack);
    paintMagmaSpine(draw, [0, 23.0, -73.0], [0, 26.2, -80.0], 1.4, true);
  });

  // 3. Barrel-chested tyrant torso & basalt magma spine (z = 0..22)
  const torsoPlug = loftSocketPlug(body, 0, -1, 0.34, 2);
  part('torso', 'pelvis', [0, 30, 0], [-18, 16, -4], [18, 52, 24], (draw) => {
    draw.loft(body, 0, 22, (x, y, z, ny) => shadeTyrantHide(x, y, z, ny));
    torsoPlug.draw(draw.loft, (x, y, z, ny) => shadeTyrantHide(x, y, z, ny));

    // Heavy glowing volcanic dorsal spines
    paintMagmaSpine(draw, [0, 42.6, 3.5], [0, 49.4, -1.2], 2.4, false);
    paintMagmaSpine(draw, [0, 44.0, 12.0], [0, 50.6, 7.6], 2.3, false);

    // Armored basalt shoulder pauldrons
    for (const sx of [-1, 1]) {
      fillEllipsoid(draw, sx * 11.4, 33.0, 11.5, 4.2, 5.2, 6.2, PAL.basaltChar);
      paintMagmaSpine(draw, [sx * 12.6, 36.2, 11.0], [sx * 16.4, 41.2, 8.0], 1.7, false);
    }
  });

  // 4. Thick muscular tyrannosaur neck (neck_0)
  const neckPlug = loftSocketPlug(body, 18, -1, 0.34, 2);
  part('neck_0', 'torso', [0, 36, 18], [-12, 24, 12], [12, 50, 28], (draw) => {
    draw.loft(head, 16, 26, (x, y, z, ny) => shadeTyrantHide(x, y, z, ny));
    neckPlug.draw(draw.loft, (x, y, z, ny) => shadeTyrantHide(x, y, z, ny));
    paintMagmaSpine(draw, [0, 44.6, 20.5], [0, 49.6, 16.0], 2.0, false);
  });

  // 5. Colossal tyrant skull, 3-pronged molten-gold horn crown & upper flame jaw
  const headPlug = loftSocketPlug(head, 24, -1, 0.32, 2);
  sculptHeadWithMat(kernel, 'head', 'neck_0', [0, 39, 25], [-16, 26, 20], [16, 62, 52], (draw) => {
    draw.loft(head, 23, 48, (x, y, z, ny, nx, depth) => {
      const c = mouth.upper(x, y, z, ny, nx, depth);
      if (c === mouth.meta.throat && y < 34) return shadeSkullHide(x, y, z, ny);
      return c;
    });
    headPlug.draw(draw.loft, (x, y, z, ny) => shadeSkullHide(x, y, z, ny));

    // Signature 3-pronged radiant molten-gold tyrant crown
    // Central towering magma-gold crown spire
    paintMagmaSpine(draw, [0, 45.6, 31.5], [0, 59.5, 22.0], 3.0, true);
    // Flanking twin swept molten-gold brow horns
    for (const sx of [-1, 1]) {
      paintMagmaSpine(draw, [sx * 5.2, 44.6, 30.2], [sx * 12.6, 55.2, 20.6], 2.3, true);
      // Heavy overhanging basalt brow & Option B recessed blazing golden tyrant eyes
      fillEllipsoid(draw, sx * 7.2, 43.2, 34.4, 2.2, 1.8, 3.8, PAL.basaltBlack);
      for (let ey = 40; ey <= 43; ey++) {
        for (let ez = 34; ez <= 37; ez++) {
          draw.clear(sx * 9, ey, ez);
          draw.clear(sx * 8, ey, ez);
          draw.point(sx * 6, ey, ez, 0x100c12);
        }
      }
      for (let ez = 34; ez <= 37; ez++) {
        draw.point(sx * 8, 44, ez, PAL.basaltBlack);
        draw.point(sx * 7, 44, ez, PAL.basaltBlack);
        draw.point(sx * 8, 42, ez, 0x262228, 'eyelid_skin');
        draw.point(sx * 8, 43, ez, 0x262228, 'eyelid_skin');
        draw.point(sx * 7, 42, ez, 0x262228, 'eyelid_skin');
        draw.point(sx * 7, 43, ez, 0x262228, 'eyelid_skin');
      }
      for (let ey = 40; ey <= 41; ey++) {
        for (let ez = 34; ez <= 36; ez++) {
          const isPupil = ez === 36;
          const isGlint = ey === 41 && ez === 35;
          const col = isPupil ? PAL.eyePupil : isGlint ? PAL.eyeCore : PAL.eyeGold;
          draw.point(sx * 7, ey, ez, col, 'eye_luminous');
        }
      }

      // Colossal bone-white upper tyrannosaur fangs
      for (const tz of [36.5, 40.5, 44.2]) {
        draw.point(sx * 4.4, 34.6, tz, PAL.fangBone);
        draw.point(sx * 4.4, 33.4, tz, PAL.fangBone);
        draw.point(sx * 4.4, 32.4, tz, PAL.fangBone);
      }
    }

    // Volcanic nasal crest ridge
    paintMagmaSpine(draw, [0, 42.2, 42.6], [0, 46.8, 45.8], 1.6, true);
    // Sealed throat bulkhead + vaulted palate cavity
    for (let z = 27; z <= 30; z++) {
      for (let x = -2; x <= 2; x++) {
        for (let y = 34; y <= 38; y++) draw.point(x, y, z, mouth.meta.throat);
      }
    }
    for (let z = 32; z <= 34; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const roofY = 37 + (ax === 0 ? 3 : ax === 1 ? 1 : 0);
        for (let y = 26; y < roofY; y++) draw.clear(x, y, z);
        draw.point(x, roofY, z, PAL.palate);
      }
    }
    for (let z = 35; z <= 49; z++) {
      for (let x = -1; x <= 1; x++) {
        for (let y = 35; y <= 36; y++) draw.clear(x, y, z);
      }
    }
  });

  // 6. Massive bone-crushing lower tyrant jaw via oralSculpt
  part('jaw', 'head', [0, 36, 28], [-10, 26, 28], [10, 40, 50], (draw) => {
    const troughAt = (x) => {
      const ax = Math.abs(x);
      return 35 - (ax === 0 ? 3 : ax === 1 ? 1 : 0);
    };
    const safePt = (x, y, z, col) => {
      const rx = Math.round(x), ry = Math.round(y), rz = Math.round(z);
      if (rz >= 32 && rz <= 34 && Math.abs(rx) <= 2 && ry > troughAt(rx)) return;
      draw.point(x, y, z, col);
    };
    const safeDraw = { ...draw, point: safePt };
    for (let z = 28; z <= 30; z++) {
      for (let x = -1; x <= 1; x++) {
        for (let y = 35; y <= 37; y++) draw.point(x, y, z, mouth.meta.throat);
      }
    }
    draw.loft(head, 28, 47, (x, y, z, v, u, depth) => {
      if (z >= 32 && z <= 34 && Math.abs(x) <= 2 && y > troughAt(x)) return null;
      return mouth.lower(x, y, z, v, u, depth);
    });
    // Thick armored volcanic chin mandible (guarantees solid LOD1)
    fillCapsule(
      safeDraw,
      [0, 32.2, 30.0],
      [0, 31.8, 45.6],
      3.6,
      2.2,
      (x, y, z, t) => (t > 0.7 ? PAL.basaltBlack(x, y, z) : PAL.crimsonDeep(x, y, z)),
      10
    );
    // Molten chin barb
    paintMagmaSpine(safeDraw, [0, 30.4, 41.0], [0, 27.6, 44.2], 1.3, false);
    for (const sx of [-1, 1]) {
      for (const tz of [38.2, 42.4, 45.2]) {
        safePt(sx * 3.8, 34.8, tz, PAL.fangBone);
        safePt(sx * 3.8, 35.8, tz, PAL.fangBone);
      }
    }
    for (let z = 32; z <= 34; z++) {
      for (let x = -2; x <= 2; x++) {
        draw.point(x, troughAt(x), z, PAL.tongue);
      }
    }
  });

  // 7. Compact, muscular 2-clawed tyrannosaur forelimbs (arm_{L,R}_{upper,lower})
  for (const side of [
    { key: 'L', sx: 1 },
    { key: 'R', sx: -1 },
  ]) {
    const { key, sx } = side;
    const sh = [sx * 10, 26, 15];
    const el = [sx * 12, 20, 17];
    const ha = [sx * 11, 16, 22];

    part(
      `arm_${key}_upper`,
      'torso',
      sh,
      [evenLo(Math.min(sh[0], el[0]) - 4), 16, 10],
      [Math.ceil(Math.max(sh[0], el[0]) + 4), 30, 22],
      (draw) => {
        fillCapsule(draw, sh, el, 3.0, 2.3, PAL.crimsonDark, 8);
      }
    );

    part(
      `arm_${key}_lower`,
      `arm_${key}_upper`,
      el,
      [evenLo(Math.min(el[0], ha[0]) - 4), 12, 14],
      [Math.ceil(Math.max(el[0], ha[0]) + 4), 24, 28],
      (draw) => {
        fillCapsule(draw, el, ha, 2.2, 1.7, PAL.basaltChar, 8);
        // Two curved obsidian tyrannosaur forearm claws
        for (const dx of [-1.0, 1.0]) {
          fillCapsule(draw, [ha[0] + dx, ha[1], ha[2]], [ha[0] + dx, ha[1] - 2.6, ha[2] + 3.4], 0.9, 0.45, PAL.clawDark, 6);
        }
      }
    );
  }

  // 8. Colossal digitigrade theropod hindlegs strictly grounded at y = 0 on both LOD0 and LOD1
  for (const side of [
    { key: 'L', sx: 1 },
    { key: 'R', sx: -1 },
  ]) {
    const { key, sx } = side;
    const hip = [sx * 10, 25, -4];
    const knee = [sx * 12, 14, -1];
    const hock = [sx * 12, 6, -6];
    const ankle = [sx * 12, 4, -2];

    part(
      `leg_${key}_upper`,
      'pelvis',
      hip,
      [evenLo(hip[0] - 7), 8, -14],
      [Math.ceil(hip[0] + 7), 34, 8],
      (draw) => {
        fillCapsule(draw, hip, knee, 6.4, 4.6, PAL.crimsonDark, 12);
        // Basalt armor crest on outer thigh
        fillEllipsoid(draw, hip[0] + sx * 2.8, hip[1] + 0.8, hip[2], 3.0, 5.2, 5.4, PAL.basaltChar);
        paintMagmaSpine(draw, [knee[0] + sx * 2.0, knee[1] + 3.0, knee[2] - 1.0], [knee[0] + sx * 4.2, knee[1] + 5.2, knee[2] - 6.0], 1.5, false);
      }
    );

    part(
      `leg_${key}_lower`,
      `leg_${key}_upper`,
      knee,
      [evenLo(knee[0] - 5), 2, -12],
      [Math.ceil(knee[0] + 5), 18, 4],
      (draw) => {
        fillCapsule(draw, knee, hock, 4.2, 3.4, PAL.crimsonDeep, 10);
        fillCapsule(draw, hock, ankle, 3.4, 3.0, PAL.basaltChar, 8);
      }
    );

    part(
      `foot_${key}`,
      `leg_${key}_lower`,
      ankle,
      [evenLo(ankle[0] - 7), 0, -12],
      [Math.ceil(ankle[0] + 7), 9, 14],
      (draw) => {
        fillEllipsoid(draw, ankle[0], 2.4, ankle[2] + 0.8, 3.8, 2.4, 4.0, PAL.basaltChar);
        // Flat grounded tyrannosaur sole pad at y = 0 and y = 1
        for (let pz = Math.floor(ankle[2] - 2); pz <= Math.ceil(ankle[2] + 4); pz++) {
          for (let px = Math.floor(ankle[0] - 3); px <= Math.ceil(ankle[0] + 3); px++) {
            draw.point(px, 0, pz, evalColor(PAL.basaltBlack, px, 0, pz));
            draw.point(px, 1, pz, evalColor(PAL.basaltChar, px, 1, pz));
          }
        }

        // Three massive splayed obsidian tyrannosaur toes & talons + rear dewclaw
        for (const toe of [
          { dx: -3.6, dz: 8.4 },
          { dx: 0, dz: 10.2 },
          { dx: 3.6, dz: 8.4 },
        ]) {
          const midX = ankle[0] + toe.dx * 0.65;
          const midZ = ankle[2] + toe.dz * 0.62;
          const tipX = ankle[0] + toe.dx;
          const tipZ = ankle[2] + toe.dz;
          fillCapsule(draw, [ankle[0], 2.0, ankle[2] + 1.4], [midX, 1.6, midZ], 1.6, 1.25, PAL.basaltChar, 8);
          fillCapsule(
            draw,
            [midX, 1.6, midZ],
            [tipX, 0.4, tipZ],
            1.25,
            0.6,
            (x, y, z, t) => (t > 0.45 ? PAL.clawDark(x, y, z) : PAL.clawRim),
            7
          );
          draw.point(Math.round(tipX), 0, Math.round(tipZ), evalColor(PAL.clawDark, tipX, 0, tipZ));
        }

        fillCapsule(draw, [ankle[0], 2.0, ankle[2] - 1.6], [ankle[0], 0.4, ankle[2] - 6.8], 1.25, 0.6, PAL.clawDark, 6);
        draw.point(Math.round(ankle[0]), 0, Math.round(ankle[2] - 6.8), evalColor(PAL.clawDark, ankle[0], 0, ankle[2] - 7));
      }
    );
  }

  return kernel.complete();
}

function _w7b_orig_buildVisual(idOrOptions = {}, maybeOptions) {
  const options = typeof idOrOptions === 'string' ? (maybeOptions || {}) : (idOrOptions || {});
  const id = typeof idOrOptions === 'string' ? idOrOptions : ASSET_ID;
  return buildMagmacrownTyrantRig(id, {
    lodLevel: 0,
    eyeProfile: EYE_PROFILE,
    eyeSockets: EYE_SOCKETS,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    motionFit: MOTION_FIT,
    ...options,
  });
}

function _w7b_orig_createInstance(idOrOptions = {}, maybeOptions) {
  return buildVisual(idOrOptions, maybeOptions);
}

function _w7b_orig_build(idOrOptions = {}, maybeOptions) {
  return buildVisual(idOrOptions, maybeOptions);
}

export const MAGMACROWN_TYRANT_ARCHETYPE_INSTANCE = new IsekaiMonsterEcologyArchetypeBase({
  id: ASSET_ID,
  name: '熔冠暴君龙',
  nameEn: 'Magmacrown Tyrant',
  packId: PACK_ID,
  speciesId: 'magmacrown_tyrant',
  rigCategory: 'biped',
  sizeTier: 'colossal_megafauna',
  threatRank: 'SS',
  habitatBiome: 'volcanic_magma_rift',
  breakableParts: ['molten_gold_crown', 'basalt_tail_ridge'],
  weaknessDamageType: 'water_ice_bludgeoning',
  voxelSize: VOXEL_SIZE,
  buildRigFn(opts = {}) {
    return buildMagmacrownTyrantRig(ASSET_ID, {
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
  name: '熔冠暴君龙',
  nameEn: 'Magmacrown Tyrant',
  lore: '称霸火山口熔岩湖畔的 SS 级巨型双足霸王兽龙，通体披覆赤黑玄武岩鳞甲与炽热熔岩裂纹，头顶三叉熔金角冠与烈焰巨颌极具毁灭威压，强健双后肢与多段平衡巨尾令大地战栗。',
  category: 'creature',
  domain: 'monsters',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  worldSize: Object.freeze({ w: 1.24, h: 1.84, d: 3.96 }),
  tags: Object.freeze([
    'monsters',
    'apex',
    'volcanic_magma_rift',
    'magmacrown_tyrant',
    'theropod',
    'biped',
  ]),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 180,
    maxPrimitives: 252,
    sharedMaterialKeys: Object.freeze(['scale', 'emissive_rune', 'plaster', 'skin_living', 'stone', 'eye_cornea', 'eyelid_skin']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'biped',
    sizeTier: 'colossal_megafauna',
    threatRank: 'SS',
    habitatBiome: 'volcanic_magma_rift',
    breakableParts: Object.freeze(['molten_gold_crown', 'basalt_tail_ridge']),
    weaknessDamageType: 'water_ice_bludgeoning',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'magmacrown_tyrant',
  }),
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT,
  polymorphicInstance: MAGMACROWN_TYRANT_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
