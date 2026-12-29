/**
 * @file src/content/packs/monsters/mh_apex_monsters_and_gear/b6_p2_blacksteel_taildrake.js
 * S5_PHASE2 Wave P2F41 Seat neon04:
 * `c7_apex_blacksteel_taildrake` (packId: `pack_c7_mh_apex_monsters_and_gear`)
 * 黑钢锤尾龙 / Blacksteel Clubtail Drake (Apex S-Tier Brute Wyvern).
 *
 * Creature V3.2 upgrades:
 * - Apex colossal bipedal brute wyvern lofted continuously (`axialProfile` + `sculptor` +
 *   `loftSocketPlug`) from a high-cocked 3-segment iron-slag hammer tail
 *   (`tail_0 -> tail_1 -> tail_2`) through a massive obsidian-blacksteel armored torso with
 *   layered metallic dorsal plates and volcanic ember seams, stout armored neck (`neck`), and
 *   heavy iron-jawed brute drake skull (`head`).
 * - Twin swept blacksteel brow horns, blazing molten-amber apex eyes, and heavy crushing jaws
 *   articulated via `oralSculpt` (`oral: mouth.meta`, `mouth.upper`, `mouth.lower`,
 *   `mouth.condyle`) with sealed cranial throat housing.
 * - Powerful bipedal pillar hindlegs (`leg_{L,R}_upper -> lower -> foot_{L,R}`) with three-toed
 *   forged-steel claws resting strictly flush at `y = 0` on both LOD0 and LOD1, plus muscular
 *   clawed brute-wyvern forelimbs (`arm_L`, `arm_R`), wired to `JointConstraints` (`jointLimits`)
 *   and `motionFit` (`preset: 'digitigrade_biped'`).
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { IsekaiMonsterEcologyArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "dragon",
  archetype: "draconic_winged_apex",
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
      eyelidHex: "#252a34",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.72,
      eyeGlowHex: "#ffaa28",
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
        -0.336,
        0.084,
        0.336
      ],
      "max": [
        -0.294,
        0.168,
        0.42
      ]
    },
    "center": [
      -0.315,
      0.126,
      0.378
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.042,
    "pupilShape": "VerticalSlit",
    "irisHex": "#ff9d1c",
    "eyelidHex": "#1e222a",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#ff9d1c",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.336,
        0.084,
        0.336
      ],
      "max": [
        0.378,
        0.168,
        0.42
      ]
    },
    "center": [
      0.357,
      0.126,
      0.378
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.042,
    "pupilShape": "VerticalSlit",
    "irisHex": "#ff9d1c",
    "eyelidHex": "#1e222a",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#ff9d1c",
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


export const ASSET_ID = 'c7_apex_blacksteel_taildrake';
export const PACK_ID = 'pack_c7_mh_apex_monsters_and_gear';
const VOXEL_SIZE_M = 0.042; // 4.2cm per voxel (~4.3m long colossal apex brute wyvern, ~2.3m tall)

const evenLo = (v) => Math.floor(v / 2) * 2;

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

/* ============================================================================
 * 1. Palette: Obsidian Blacksteel Armor, Volcanic Iron-Slag & Molten Ember Veins
 * ========================================================================== */

const PAL = Object.freeze({
  steelBlack: 0x18181b,
  steelDark: 0x262830,
  steelMid: 0x3b3f4a,
  steelEdge: 0x626978,
  slagIron: 0x4a4240,
  bellyAsh: 0x525660,
  bellyDark: 0x343840,
  underCore: 0x121216,
  emberCore: 0xffd266,
  emberOrange: 0xf26d21,
  emberRed: 0xb82d14,
  clawSteel: 0x22252b,
  clawEdge: 0x7a8294,
  fangIvory: 0xede6d5,
  eyeMolten: 0xff9d1c,
  eyePupil: 0x120804,
  eyeGlint: 0xfff5cc,
  throat: 0x45181c,
  palate: 0x873a42,
  gum: 0x2e2420,
  tongue: 0xc96570,
});

/* ============================================================================
 * 2. Motion Profile, Joint Limits, Bipedal Contact Fit & Action Contracts
 * ========================================================================== */

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: true,
  nightGlow: 0.52,
  moodTint: Object.freeze([1.0, 0.62, 0.11]),
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.336, 0.084, 0.336], max: [-0.294, 0.168, 0.42] }, center: [-0.315, 0.126, 0.378], facing: [-1, 0, 0], voxelSize: 0.042, pupilShape: 'VerticalSlit', irisHex: '#ff9d1c', eyelidHex: '#1e222a', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.336, 0.084, 0.336], max: [0.378, 0.168, 0.42] }, center: [0.357, 0.126, 0.378], facing: [1, 0, 0], voxelSize: 0.042, pupilShape: 'VerticalSlit', irisHex: '#ff9d1c', eyelidHex: '#1e222a', nocturnal: true },
]);

export const INTELLIGENCE_TIER = 'Medium';
export const ATTACK_STYLE = 'tail_whip';
export const EMERGENT_ACTIONS = Object.freeze(['doze', 'sleep', 'flee_panic']);

export const APEX_DRAKE_MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  idle: 'guard',
  strideHz: 1.08,
  sway: 0.048,
  lateral: 0.032,
  counter: 0.06,
  tailLag: 0.48,
  crestLag: 0.16,
  breathHz: 0.38,
  breath: 0.015,
  curiosity: 0.22,
  windup: 0.38,
  strike: 0.15,
  recovery: 0.42,
  anatomicalPreset: 'humanoid',
  speciesId: 'humanoid_standard',
  bendSign: 1,
  eyeProfile: EYE_PROFILE,
  intelligenceTier: INTELLIGENCE_TIER,
  attackStyle: ATTACK_STYLE,
  emergentActions: EMERGENT_ACTIONS,
});

export const APEX_DRAKE_AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_bite',
  'roar',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const APEX_DRAKE_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.22, 0.28], ry: [-0.24, 0.24], rz: [-0.14, 0.14] }),
  neck: jointLimits('neck', false, { rx: [-0.26, 0.3], ry: [-0.32, 0.32], rz: [-0.14, 0.14] }),
  head: jointLimits('head', false, { rx: [-0.28, 0.34], ry: [-0.42, 0.42], rz: [-0.16, 0.16] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.28, 0.32], ry: [-0.36, 0.36], rz: [-0.14, 0.14] }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.26, 0.3], ry: [-0.38, 0.38], rz: [-0.14, 0.14] }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.24, 0.28], ry: [-0.34, 0.34], rz: [-0.12, 0.12] }),
  arm_L: jointLimits('arm_L', false, { rx: [-0.48, 0.52], ry: [-0.3, 0.3], rz: [-0.3, 0.3] }),
  arm_R: jointLimits('arm_R', false, { rx: [-0.48, 0.52], ry: [-0.3, 0.3], rz: [-0.3, 0.3] }),
  leg_L_upper: jointLimits('leg_L_upper', false, { rx: [-0.72, 0.68], ry: [-0.18, 0.18], rz: [-0.16, 0.16] }),
  leg_L_lower: jointLimits('leg_L_lower', false, { rx: [0, 0.96], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
  foot_L: jointLimits('foot_L', false, { rx: [-0.42, 0.42], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
  leg_R_upper: jointLimits('leg_R_upper', false, { rx: [-0.72, 0.68], ry: [-0.18, 0.18], rz: [-0.16, 0.16] }),
  leg_R_lower: jointLimits('leg_R_lower', false, { rx: [0, 0.96], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
  foot_R: jointLimits('foot_R', false, { rx: [-0.42, 0.42], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
});

// Apex bipedal brute-wyvern axial profile [z, centreY, rx, ry] from high-cocked clubtail (-56) to jaw (+44)
const DRAKE_SECTIONS = axialProfile([
  [-56, 36.0, 5.2, 5.0],
  [-42, 31.0, 5.8, 5.4],
  [-28, 28.5, 7.6, 7.2],
  [-14, 29.0, 10.6, 9.8],
  [0, 32.5, 13.0, 12.2],
  [12, 36.5, 12.6, 11.8],
  [18, 39.5, 10.0, 9.6],
  [24, 42.0, 9.6, 9.4],
  [31, 42.5, 8.8, 8.6],
  [38, 42.0, 7.0, 6.8],
  [44, 41.4, 4.8, 4.6],
]);

const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const APEX_DRAKE_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
  bendSign: Object.freeze({ L: 1, R: 1 }),
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 0.042]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 0.042]),
      ...FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -0.02, 0.72]),
      ...FIT_FRAME,
    }),
  ]),
});

/* ============================================================================
 * 3. Procedural Obsidian Blacksteel Plate & Volcanic Ember-Seam Shading
 * ========================================================================== */

function shadeApexBody(x, y, z, v = 0, u = 0, depth = 0) {
  if (depth > 2.4) return PAL.underCore;
  const n = hash3(x >> 1, y >> 1, z >> 1);
  // Heavy gunmetal-ash armored belly plates
  if (v < -0.35) {
    return (z & 3) === 0 ? PAL.bellyDark : PAL.bellyAsh;
  }
  // Layered blacksteel dorsal carapace plates with metallic beveled edges
  if (v > 0.42) {
    if ((z & 3) === 0) return PAL.steelEdge;
    if ((z & 3) === 1 && n > 0.78) return PAL.emberOrange;
    return n > 0.45 ? PAL.steelBlack : PAL.steelDark;
  }
  // Glowing volcanic magma fissure seams along armored flanks
  if (v >= -0.05 && v <= 0.3 && ((z + 60) % 9 === 0) && n > 0.65) {
    return PAL.emberRed;
  }
  return n > 0.48 ? PAL.steelMid : PAL.steelDark;
}

function shadeApexHead(x, y, z) {
  const n = hash3(x, y, z);
  // Heavy forged-blacksteel chin battering plate on lower jaw
  if (y <= 37) return (z & 2) === 0 ? PAL.steelEdge : PAL.steelBlack;
  // Crowned obsidian-steel helm ridge
  if (y >= 46) return (z & 2) === 0 ? PAL.steelEdge : PAL.steelBlack;
  return n > 0.48 ? PAL.steelMid : PAL.steelDark;
}

function fillEllipsoid(point, cx, cy, cz, rx, ry, rz, colorOrFn) {
  const fn = typeof colorOrFn === 'function' ? colorOrFn : () => colorOrFn;
  for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z++) {
    const dz = (z - cz) / rz;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const dy = (y - cy) / ry;
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x - cx) / rx;
        if (dx * dx + dy * dy + dz * dz <= 1) {
          const c = fn(x, y, z);
          if (c != null) point(x, y, z, c);
        }
      }
    }
  }
}

/* ============================================================================
 * 4. Creature V3.2 Visual Builder
 * ========================================================================== */

function _w7b_orig_buildVisual(ctx = {}) {
  const jawHinge = [0, 41, 26];
  const mouth = oralSculpt(DRAKE_SECTIONS, {
    hinge: jawHinge,
    lip: () => 42,
    tip: 44,
    baleen: false,
    skin: shadeApexHead,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'biped', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: APEX_DRAKE_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? APEX_DRAKE_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? APEX_DRAKE_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? APEX_DRAKE_AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      const isTailSlam = clip === 'attack' || clip === 'special';
      const isRoar = clip === 'roar' || clip === 'attack_bite';

      // High-cocked blacksteel clubtail wind-up & sweeping ground slam
      if (n.name.startsWith('tail_')) {
        const idx = Number(n.name.split('_')[1] || 0);
        if (isTailSlam) {
          n.rotation.y += (0.28 + idx * 0.04) * Math.sin(t * 5.2 - idx * 0.55);
          n.rotation.x += -0.18 * Math.cos(t * 5.2 - idx * 0.45);
        } else {
          n.rotation.y += (0.14 + idx * 0.03) * Math.sin(t * 2.4 - idx * 0.7);
        }
      }

      // Apex brute-wyvern roaring head rear & clenched forelimb brace
      if (n.name === 'neck' || n.name === 'head') {
        n.rotation.x += isRoar ? -0.16 : 0.03 * Math.sin(t * 2.1);
      }
      if (n.name === 'arm_L' || n.name === 'arm_R') {
        const phase = n.name === 'arm_L' ? 0 : 0.8;
        n.rotation.x = isRoar ? -0.35 : -0.15 + 0.08 * Math.sin(t * 2.6 + phase);
      }
    },
  });


  // I6-W12-R1: Explicit palette-LUT + anatomy PBR bone wrapper (preserves eye_cornea & eyelid_skin)
  const _w12OrigBone = rigHandle.bone;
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
  const _w12PalLut = [[0xede6d5, 'plaster'], [0x45181c, 'skin_living'], [0x873a42, 'skin_living'], [0x2e2420, 'skin_living'], [0xc96570, 'skin_living'], [0xffd266, 'emissive_rune'], [0xf26d21, 'emissive_rune'], [0xb82d14, 'emissive_rune'], [0x22252b, 'scale'], [0x7a8294, 'scale']];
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
  rigHandle.bone = (name, parent, origin, dims, anchor, sculptFn) => {
    if (!sculptFn) return _w12OrigBone(name, parent, origin, dims, anchor, sculptFn);
    const bn = String(name || '');
    const primaryMat = ((n) => (/tail_2/.test(n) ? 'forged_metal' : 'scale'))(bn);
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
        if (bn === 'tail_2' && nextKey !== 'emissive_rune') nextKey = 'forged_metal';
        if (nextKey === 'skin_living' && !/head|jaw/.test(bn)) nextKey = 'scale';
        if (nextKey === 'plaster' && !/head|jaw/.test(bn)) nextKey = 'scale';
        if (/foot|claw/.test(bn) && r > 105 && gr > 110 && b > 125) nextKey = 'plaster';
        if (nextKey && nextKey !== curKey) {
          cells[i] = ((_w12EnsureMat(g, nextKey) << 24) | rgb) >>> 0;
        }
      }
    });
  };

  const part = sculptor(rigHandle);

  // --------------------------------------------------------------------------
  // 1. AXIAL BODY: Pelvis, Armored Brute Torso, Bull Neck & 3-Segment Blacksteel Clubtail
  // --------------------------------------------------------------------------
  const axialSpecs = [
    { name: 'pelvis', parent: 'root', from: -14, to: 0, pivot: -7, bend: 0.22 },
    { name: 'torso', parent: 'pelvis', from: 0, to: 16, pivot: 0, bend: 0.28 },
    { name: 'neck', parent: 'torso', from: 16, to: 24, pivot: 16, bend: 0.42 },
    { name: 'tail_0', parent: 'pelvis', from: -28, to: -14, pivot: -14, bend: 0.42 },
    { name: 'tail_1', parent: 'tail_0', from: -42, to: -28, pivot: -28, bend: 0.44 },
    { name: 'tail_2', parent: 'tail_1', from: -56, to: -42, pivot: -42, bend: 0.44 },
  ];

  for (const { name, parent, from, to, pivot, bend } of axialSpecs) {
    const isTail = name.startsWith('tail_');
    const plug =
      parent === 'root'
        ? null
        : loftSocketPlug(DRAKE_SECTIONS, pivot, isTail ? 1 : -1, bend, 4);
    const [pivotCy] = DRAKE_SECTIONS(pivot);
    const zLo = evenLo(Math.min(from - (name === 'tail_2' ? 12 : 6), plug?.from ?? from));
    const zHi = Math.max(to + 8, plug?.to ?? to);
    const [cyFrom, rxFrom, ryFrom] = DRAKE_SECTIONS(from);
    const [cyTo, rxTo, ryTo] = DRAKE_SECTIONS(to);
    const rxMax = Math.ceil(Math.max(rxFrom, rxTo)) + (name === 'tail_2' ? 9 : 4);
    const yLo = evenLo(Math.floor(Math.min(cyFrom - ryFrom, cyTo - ryTo)) - (name === 'tail_2' ? 7 : 4));
    const yHi = Math.ceil(Math.max(cyFrom + ryFrom, cyTo + ryTo)) + (name === 'tail_2' ? 10 : 8);

    part(
      name,
      parent,
      [0, Math.round(pivotCy), pivot],
      [evenLo(-rxMax), yLo, zLo],
      [rxMax, yHi, zHi],
      ({ point, loft }) => {
        if (plug) plug.draw(loft, PAL.underCore);
        loft(DRAKE_SECTIONS, from, to, (x, y, z, v, u, depth) =>
          shadeApexBody(x, y, z, v, u, depth)
        , { capStart: true, capEnd: true });

        // Forged blacksteel dorsal ridge blades along torso, neck, pelvis & tail_0..1
        if (name !== 'tail_2') {
          for (let z = from + 2; z <= to - 2; z += 4) {
            const [cy, , ry] = DRAKE_SECTIONS(z);
            const topY = Math.round(cy + ry);
            const h = name === 'torso' ? 5 : 4;
            for (let dy = 0; dy <= h; dy++) {
              const w = dy >= h - 1 ? 0 : 1;
              const col =
                dy >= h - 1
                  ? PAL.steelEdge
                  : dy === 1 && name === 'torso'
                    ? PAL.emberOrange
                    : PAL.steelBlack;
              for (let dx = -w; dx <= w; dx++) {
                point(dx, topY + dy, z, col);
                if (dy <= h - 1) point(dx, topY + dy, z - 1, PAL.steelDark);
              }
            }
          }
        }

        // Signature colossal blacksteel iron-slag tail hammer on tail_2!
        if (name === 'tail_2') {
          fillEllipsoid(point, 0, 37.5, -55.5, 11.2, 9.8, 9.6, (x, y, z) => {
            const ax = Math.abs(x);
            const n = hash3(x, y, z);
            // Glowing molten volcanic slag seams inside the hammer core
            if (Math.abs(y - 37) <= 1 && ((z + 80) % 4 === 0)) {
              return n > 0.45 ? PAL.emberCore : PAL.emberOrange;
            }
            if (ax >= 9 || y >= 45 || z <= -63) return PAL.steelEdge;
            return n > 0.5 ? PAL.steelBlack : PAL.slagIron;
          });
          // Heavy forged-steel anvil impact flanges protruding left, right, and top
          for (const s of [-1, 1]) {
            for (let dz = -60; dz <= -50; dz += 4) {
              for (let dy = -2; dy <= 2; dy++) {
                point(s * 11, 37 + dy, dz, PAL.steelBlack);
                point(s * 12, 37 + dy, dz, Math.abs(dy) <= 1 ? PAL.steelEdge : PAL.slagIron);
              }
              point(s * 13, 37, dz, PAL.emberOrange);
            }
          }
        }
      }
    );
  }

  // --------------------------------------------------------------------------
  // 2. HEAD: Heavy Armored Brute-Wyvern Skull, Swept Blacksteel Horns & Molten Eyes
  // --------------------------------------------------------------------------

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

  const headPlug = loftSocketPlug(DRAKE_SECTIONS, 24, -1, 0.42, 4);
  sculptBoneWithMat(
    rigHandle,
    'head',
    'neck',
    [0, 42, 24],
    [evenLo(-14), evenLo(32), evenLo(Math.min(18, headPlug.from))],
    [14, 58, 48],
    ({ point, loft, rod, clear }) => {
      headPlug.draw(loft, PAL.steelBlack);
      // Generous solid cranial throat housing behind & below jaw hinge (zero throat leaks)
      fillEllipsoid(point, 0, 41.5, 24.0, 9.8, 9.4, 8.2, (x, y, z) =>
        z <= jawHinge[2] ? PAL.throat : null
      );

      loft(DRAKE_SECTIONS, 24, 44, (x, y, z, v, u, depth) => {
        if (z >= jawHinge[2] && z <= 44) {
          return mouth.upper(x, y, z, v, u, depth);
        }
        return shadeApexHead(x, y, z);
      });

      // Heavy forged blacksteel battering nasal crest
      for (let z = 35; z <= 43; z++) {
        for (let x = -2; x <= 2; x++) {
          point(x, 46, z, z >= 40 ? PAL.steelEdge : PAL.steelBlack);
          if (Math.abs(x) <= 1) point(x, 47, z, PAL.steelEdge);
        }
      }

      // Twin swept blacksteel apex brow horns with glowing slag roots
      for (const s of [-1, 1]) {
        rod(
          [
            [s * 6.0, 48.0, 29.0, 2.8],
            [s * 10.0, 52.5, 24.5, 2.1],
            [s * 12.0, 55.5, 19.5, 1.2],
          ],
          (x, y) => (y >= 53 ? PAL.steelEdge : y <= 49 ? PAL.emberOrange : PAL.steelBlack)
        );
        // Option B micro-recessed molten-amber predator eyes (eye_cornea) + steel brow eyelid shutter (eyelid_skin)
        for (const dz of [32, 33]) {
          for (const dy of [44, 45]) {
            clear(s * 9, dy, dz);
            point(s * 7, dy, dz, PAL.eyePupil, 1);
            const col = (dy === 45 && dz === 33) ? PAL.eyeGlint : (dy === 44 && dz === 33) ? PAL.eyePupil : PAL.eyeMolten;
            point(s * 8, dy, dz, col, 'eye_luminous');
          }
        }
        for (let bz = 30; bz <= 35; bz++) {
          point(s * 8, 46, bz, PAL.steelBlack, 'eyelid_skin');
          point(s * 9, 46, bz, PAL.steelEdge, 'eyelid_skin');
          point(s * 8, 47, bz, PAL.steelBlack, 1);
        }
        // Heavy jagged fangs along upper brute-wyvern jaw
        for (const fz of [34, 38, 42]) {
          const fx = fz === 42 ? s * 3 : s * 5;
          point(fx, 41, fz, PAL.fangIvory);
          point(fx, 40, fz, PAL.fangIvory);
        }
      }

      mouth.dentition({ point }, true);
    }
  );

  // --------------------------------------------------------------------------
  // 3. JAW: Heavy Iron-Plated Crushing Brute-Wyvern Lower Jaw (`jaw` on `head`)
  // --------------------------------------------------------------------------
  part(
    'jaw',
    'head',
    jawHinge,
    [evenLo(-10), evenLo(32), evenLo(20)],
    [10, 46, 46],
    ({ point, loft, rod }) => {
      loft(DRAKE_SECTIONS, jawHinge[2], 44, (x, y, z, v, u, depth) =>
        mouth.lower(x, y, z, v, u, depth)
      );
      mouth.dentition({ point }, false);
    }
  );

  // --------------------------------------------------------------------------
  // 4. MUSCULAR CLAWED BRUTE-WYVERN FORELIMBS (`arm_L`, `arm_R` on `torso`)
  // --------------------------------------------------------------------------
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const ax0 = s * 11;
    part(
      `arm_${side}`,
      'torso',
      [ax0, 29, 12],
      [evenLo(Math.min(ax0, s * 16) - 4), evenLo(16), evenLo(8)],
      [Math.max(ax0, s * 16) + 4, 33, 24],
      ({ point, rod }) => {
        rod(
          [
            [ax0, 29, 12, 3.2],
            [s * 14, 24, 15, 2.6],
            [s * 14, 20, 20, 2.2],
          ],
          (x, y) => (y >= 26 ? PAL.steelBlack : PAL.steelMid)
        );
        // Twin forged steel fore-claws
        for (const dx of [-1, 1]) {
          point(s * 14 + dx, 19, 22, PAL.clawEdge);
          point(s * 14 + dx, 18, 23, PAL.clawSteel);
        }
      }
    );
  }

  // --------------------------------------------------------------------------
  // 5. MASSIVE BIPEDAL PILLAR HINDLEGS (`leg_{L,R}_upper -> lower -> foot_{L,R}`)
  //    Strictly flush at y = 0 on both LOD0 and LOD1
  // --------------------------------------------------------------------------
  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const sx = s * 11;
    const zHip = -6;
    const zKnee = -3;
    const zFoot = -6;

    // Massive armored brute-wyvern thigh angling forward into +Z knee
    part(
      `leg_${side}_upper`,
      'pelvis',
      [sx, 27, zHip],
      [evenLo(sx - 6), evenLo(13), evenLo(zHip - 6)],
      [sx + 6, 34, zKnee + 6],
      ({ rod }) => {
        rod(
          [
            [sx, 28, zHip, 5.4],
            [sx + s, 21, zHip + 1.5, 4.6],
            [sx + s, 15, zKnee, 3.8],
          ],
          (x, y) => (y >= 22 ? PAL.steelBlack : PAL.steelDark)
        );
      }
    );

    // Steel-plated lower shin & ankle greave sweeping cleanly down from forward knee to foot
    part(
      `leg_${side}_lower`,
      `leg_${side}_upper`,
      [sx + s, 15, zKnee],
      [evenLo(sx + s - 5), evenLo(4), evenLo(zFoot - 5)],
      [sx + s + 5, 19, zKnee + 5],
      ({ rod }) => {
        rod(
          [
            [sx + s, 15, zKnee, 3.7],
            [sx + s, 10, Math.round((zKnee + zFoot) / 2), 3.3],
            [sx + s, 5, zFoot, 3.2],
          ],
          (x, y) => ((Math.round(y) & 2) === 0 ? PAL.steelEdge : PAL.steelMid)
        );
      }
    );

    // Broad three-toed forged-steel brute-wyvern foot strictly flush at y = 0..1
    part(
      `foot_${side}`,
      `leg_${side}_lower`,
      [sx + s, 5, zFoot],
      [evenLo(sx + s - 6), 0, evenLo(zFoot - 5)],
      [sx + s + 6, 7, zFoot + 10],
      ({ point, rod }) => {
        const fx = sx + s;
        rod(
          [
            [fx, 5, zFoot, 3.2],
            [fx, 2, zFoot + 1, 3.6],
          ],
          PAL.steelBlack
        );
        // Heavy armored footpad flush at y = 0..1
        for (let dx = -4; dx <= 4; dx++) {
          for (let dz = -4; dz <= 5; dz++) {
            if (Math.abs(dx) + Math.abs(dz) <= 6) {
              point(fx + dx, 0, zFoot + dz, PAL.steelBlack);
              point(fx + dx, 1, zFoot + dz, PAL.steelDark);
            }
          }
        }
        // Three heavy forged-steel forward claws + rear spur claw flush at y = 0..1
        for (const cx of [-3, 0, 3]) {
          for (let dz = 5; dz <= 8; dz++) {
            point(fx + cx, 0, zFoot + dz, dz >= 7 ? PAL.clawEdge : PAL.clawSteel);
            point(fx + cx, 1, zFoot + dz, PAL.clawSteel);
          }
        }
        point(fx, 0, zFoot - 5, PAL.clawEdge);
        point(fx, 1, zFoot - 5, PAL.clawSteel);
      }
    );
  }

  return rigHandle.complete();
}

/* ============================================================================
 * 5. Asset Registry Entry & Polymorphic Archetype Exports
 * ========================================================================== */

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '黑钢锤尾龙',
  nameEn: 'Blacksteel Clubtail Drake',
  lore: '游荡于富铁火山矿脉，高翘包裹铁渣的重尾蓄力即回旋重砸前兆，待尾锤砸入地面拔出前猛砍尾根可断黑钢尾。',
  category: 'creature',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  rigCategory: 'biped',
  sizeTier: 'colossal_megafauna',
  habitatZone: 'volcanic_magma_rift',
  threatTier: 'S',
  weaknessDamageType: 'ice_slashing',
  dietCategory: 'lithovore',
  trophicTier: 5,
  circadianHabit: 'diurnal',
  voxelSizeMeters: VOXEL_SIZE_M,
  craftTier: MASTER,
  contractVersion: CONTRACT_VERSION,
  coordinateSystem: CANONICAL_COORDINATES,
  units: CANONICAL_UNITS,
  tags: Object.freeze([
    'monster',
    'apex',
    'volcanic_magma_rift',
    'blacksteel_taildrake',
    'brute_drake',
    'creature_v3_2',
  ]),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: INTELLIGENCE_TIER,
  attackStyle: ATTACK_STYLE,
  emergentActions: EMERGENT_ACTIONS,
  motionProfile: APEX_DRAKE_MOTION_PROFILE,
  motionFit: APEX_DRAKE_MOTION_FIT,
  availableActions: APEX_DRAKE_AVAILABLE_ACTIONS,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

function _w7b_orig_createInstance(ctx = {}) {
  return new IsekaiMonsterEcologyArchetypeBase({
    ...ASSET_ENTRY,
    ...ctx,
    buildVisual,
  });
}

function _w7b_orig_build(ctx = {}) {
  return buildVisual(ctx);
}

export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
