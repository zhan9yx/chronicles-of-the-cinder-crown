/**
 * @file src/content/packs/fauna/ranch_livestock_pets_and_coops/b6_p2_whitecrest_sun_cockatoo.js
 * S5_PHASE2 | Wave P2F19 | Seat neon04
 *
 * Asset: `c8_rnch_whitecrest_sun_cockatoo`
 * Pack: `pack_c8_ranch_livestock_pets_and_coops`
 * Name: 白冠葵花鹦 / White-Crested Sun Parrot
 *
 * V3.2 Avian Companion Craft & Rig Highlights:
 * - Sulphur-crested sun cockatoo lofted continuously via `axialProfile` + `loft` + `loftSocketPlug`:
 *   snowy pure-white plumage with sunlit yellow cheek blush and warm yellow underwing/undertail wash,
 *   dramatic articulated sweeping sulphur-yellow crown crest (`crest_0`), broad square-tipped tail
 *   (`tail_0`), and heavy hooked charcoal parrot beak articulated via `oralSculpt` (`oral: mouth.meta`)
 *   with independent hinged `jaw`.
 * - Mandatory 4-segment articulated avian wings (`wing_L/R_shoulder -> inner -> wrist -> tip`)
 *   with snowy white upper coverts and luminous sunlit-yellow undersides.
 * - Bipedal gripping zygodactyl parrot feet (2 toes forward, 2 toes backward on `foot_L/R`) resting
 *   flush at y = 0 on both LOD0 and LOD1, paired with `JointConstraints` (`jointLimits`) and
 *   bipedal `motionFit` (`preset: 'humanoid'`, L/R contacts + `muzzle` beak anchor).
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
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { TameablePetArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { CONTRACT_VERSION } from '../../../../contracts/validators.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "poultry_waterfowl_songbird",
  archetype: "avian_percher_and_raptor",
  intelligenceTier: "Low",
  dignityTier: "SkittishPrey",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.008,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#4e3f32",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.1,
      eyeGlowHex: "#e8b638",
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
        0.016,
        0.04
      ],
      "max": [
        -0.04,
        0.032,
        0.064
      ]
    },
    "center": [
      -0.048,
      0.024,
      0.052
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.008,
    "pupilShape": "Round",
    "irisHex": "#e8b638",
    "eyelidHex": "#bae6fd",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.048,
        0.016,
        0.04
      ],
      "max": [
        0.064,
        0.032,
        0.064
      ]
    },
    "center": [
      0.056,
      0.024,
      0.052
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.008,
    "pupilShape": "Round",
    "irisHex": "#e8b638",
    "eyelidHex": "#bae6fd",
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


export const ASSET_ID = 'c8_rnch_whitecrest_sun_cockatoo';
export const PACK_ID = 'pack_c8_ranch_livestock_pets_and_coops';
const VOXEL_SIZE_M = 0.008;

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function evenLo(v) {
  return v - (Math.abs(v) % 2);
}

// Whitecrest Sun Cockatoo palette (never 0)
const PAL = Object.freeze({
  // Snowy white plumage
  whiteBright: 0xfcfaf5,
  whitePure: 0xf2efe8,
  whiteCream: 0xe6e1d5,
  underCore: 0xc8c4b8,
  // Sunlit sulphur-yellow crest, cheek blush & underwing accents
  sunYellow: 0xf7d231,
  sunGold: 0xebb61c,
  sunLemon: 0xfff078,
  cheekYellow: 0xf5de6e,
  // Heavy hooked dark parrot beak & pale periophthalmic eye ring
  beakDark: 0x26252b,
  beakSlate: 0x3f3e47,
  beakTip: 0x17161a,
  eyeRing: 0xd9e8f5,
  eyeDark: 0x141214,
  eyeGlint: 0xf4f8fc,
  // Gripping zygodactyl slate-grey feet & claws
  footGrey: 0x5c5b63,
  footLight: 0x7a7882,
  clawDark: 0x222126,
  // Oral cavity anatomy (matching oralSculpt throat 0x351d29)
  throat: 0x351d29,
  palate: 0x8f434a,
  gum: 0x2e2420,
  tongue: 0xd97a7e,
});

function shadeCockatooBody(x, y, z, v = 0) {
  const n = hash3(x >> 1, y >> 1, z >> 1);
  // Warm sunlit-yellow undertail/lower vent wash
  if (z <= -10 && v < -0.2) return PAL.cheekYellow;
  if (v < -0.45) return PAL.whiteCream;
  return n > 0.35 ? PAL.whiteBright : PAL.whitePure;
}

function shadeCockatooHead(x, y, z) {
  const ax = Math.abs(x);
  const n = hash3(x, y, z);
  // Heavy hooked dark charcoal parrot beak (z >= 25)
  if (z >= 25) {
    if (z >= 30) return PAL.beakTip;
    return y >= 36 ? PAL.beakSlate : PAL.beakDark;
  }
  // Soft sunlit-yellow ear-covert cheek blush on both sides
  if (ax >= 5 && y >= 33 && y <= 37 && z >= 16 && z <= 21) {
    return PAL.cheekYellow;
  }
  return n > 0.3 ? PAL.whiteBright : PAL.whitePure;
}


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
  nocturnalDilate: false,
  nightGlow: 0.14,
  moodTint: Object.freeze([0.18, 0.22, 0.28]),
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.056, 0.016, 0.04], max: [-0.04, 0.032, 0.064] }, center: [-0.048, 0.024, 0.052], facing: [-1, 0, 0], voxelSize: 0.008, pupilShape: 'Round', irisHex: '#0f172a', eyelidHex: '#bae6fd', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.048, 0.016, 0.04], max: [0.064, 0.032, 0.064] }, center: [0.056, 0.024, 0.052], facing: [1, 0, 0], voxelSize: 0.008, pupilShape: 'Round', irisHex: '#0f172a', eyelidHex: '#bae6fd', nocturnal: false },
]);

export const COCKATOO_MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'avian',
  wingBind: 'folded',
  intelligenceTier: 'High',
  attackStyle: 'beak_peck_spur',
  emergentActions: Object.freeze(['doze', 'sleep', 'preen', 'dance', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  archetype: 'avian_winged',
  idle: 'perch',
  strideHz: 1.54,
  sway: 0.095,
  lateral: 0.06,
  counter: 0.07,
  tailLag: 0.38,
  crestLag: 0.32,
  breathHz: 0.68,
  breath: 0.012,
  curiosity: 0.56,
  windup: 0.22,
  strike: 0.16,
  recovery: 0.3,
});

export const COCKATOO_AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'attack',
  'attack_bite',
  'attack_wing_gust',
  'backstep',
  'graze',
  'hit_flinch',
  'sleep',
  'death',
]);

export const COCKATOO_JOINT_LIMITS = Object.freeze({
  neck_0: jointLimits('neck_0', false, { rx: [-0.48, 0.58], ry: [-0.72, 0.72], rz: [-0.3, 0.3] }),
  head: jointLimits('head', false, { rx: [-0.45, 0.55], ry: [-0.65, 0.65], rz: [-0.28, 0.28] }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.38], ry: [0, 0], rz: [0, 0] }),
  crest_0: jointLimits('crest_0', false, { rx: [-0.55, 0.45], ry: [-0.2, 0.2], rz: [-0.2, 0.2] }),
  wing_L_shoulder: jointLimits('wing_L_shoulder', false, { rx: [-0.35, 0.35], ry: [-0.35, 0.35], rz: [-0.35, 1.55] }),
  wing_R_shoulder: jointLimits('wing_R_shoulder', false, { rx: [-0.35, 0.35], ry: [-0.35, 0.35], rz: [-1.55, 0.35] }),
  leg_L_lower: jointLimits('leg_L_lower', false, { rx: [-0.75, 0], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  leg_R_lower: jointLimits('leg_R_lower', false, { rx: [-0.75, 0], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  wing_L_inner: jointLimits('wing_L_inner', false, { rx: [-0.22, 0.22], ry: [-0.18, 0.18], rz: [-0.24, 0.45] }),
  wing_R_inner: jointLimits('wing_R_inner', false, { rx: [-0.22, 0.22], ry: [-0.18, 0.18], rz: [-0.45, 0.24] }),
  wing_L_wrist: jointLimits('wing_L_wrist', false, { rx: [-0.2, 0.2], ry: [-0.16, 0.16], rz: [-0.2, 0.32] }),
  wing_R_wrist: jointLimits('wing_R_wrist', false, { rx: [-0.2, 0.2], ry: [-0.16, 0.16], rz: [-0.32, 0.2] }),
  wing_L_tip: jointLimits('wing_L_tip', false, { rx: [-0.18, 0.18], ry: [-0.16, 0.16], rz: [-0.18, 0.18] }),
  wing_R_tip: jointLimits('wing_R_tip', false, { rx: [-0.18, 0.18], ry: [-0.16, 0.16], rz: [-0.18, 0.18] }),
});

// Continuous upright cockatoo axial profile [z, centreY, rx, ry] from square tail (-27) to hooked beak (+32)
const COCKATOO_SECTIONS = axialProfile([
  [-27, 13.5, 4.8, 2.0],
  [-16, 16.5, 6.8, 5.8],
  [-5, 19.0, 9.8, 8.8],
  [6, 22.5, 10.2, 9.4],
  [12, 29.0, 7.6, 7.6],
  [17, 35.0, 7.8, 7.8],
  [23, 35.2, 6.4, 6.4],
  [28, 34.8, 4.8, 5.0],
  [32, 34.2, 3.0, 3.4],
]);

// Bipedal avian motionFit (`preset: 'humanoid'`, L/R zygodactyl foot contacts at y = 0 + beak anchor)
const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const COCKATOO_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'avian',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 0.015]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 0.015]),
      ...FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, 0.0, 0.14]),
      ...FIT_FRAME,
    }),
  ]),
});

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

function _w7b_orig_buildVisual(ctx = {}) {
  const jawHinge = [0, 33, 21];
  const oralPalate = 0xd4847e;
  const oralTongue = 0xe29892;
  const oralThroat = 0x4a1f26;

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'avian', ctx, {
    lodStep: 2,
    oral: { back: 23, tip: 30, palate: oralPalate, tongue: oralTongue, throat: oralThroat },
    limits: COCKATOO_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? COCKATOO_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? COCKATOO_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? COCKATOO_AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      const isExcited = clip === 'special' || clip === 'attack' || clip === 'attack_bite';
      const isWalk = clip === 'walk' || clip === 'run';

      // Dramatic sulphur-yellow crest flare & rhythmic parrot head-bob dance
      if (n.name === 'crest_0') {
        n.rotation.x = isExcited
          ? -0.36 + 0.16 * Math.sin(t * 8.0)
          : isWalk
            ? -0.08 + 0.1 * Math.sin(t * 14.0)
            : -0.06 + 0.08 * Math.sin(t * 2.2);
      }
      if (isWalk) {
        const bob = Math.sin(t * 14.0);
        if (n.name === 'neck_0') n.rotation.x += 0.16 * bob;
        if (n.name === 'head') {
          n.rotation.x -= 0.12 * bob;
          n.rotation.z += 0.08 * Math.sin(t * 7.0);
        }
        if (n.name === 'tail_0') n.rotation.x -= 0.1 * bob;
      }
      if ((clip === 'attack' || clip === 'attack_bite') && n.name === 'neck_0') {
        n.rotation.x += 0.28;
      }
      if ((clip === 'attack' || clip === 'attack_bite') && n.name === 'head') {
        n.rotation.x += 0.18 * Math.sin(t * 12.0);
      }
      if (clip === 'special' && n.name === 'head') {
        n.rotation.x += 0.22 * Math.sin(t * 7.5);
        n.rotation.z += 0.14 * Math.cos(t * 3.75);
      }
      if (clip === 'special' && n.name === 'jaw') {
        n.rotation.x = 0.22 * Math.max(0, Math.sin(t * 7.5));
      }
      const isFly = clip === 'fly' || clip === 'fly_flap' || clip === 'fly_glide';
      if (isFly) {
        const freq = clip === 'fly_glide' ? 2.4 : 12.5;
        const flap = Math.sin(t * freq);
        if (n.name === 'pelvis') {
          n.position.y += 0.08 + 0.016 * Math.sin(t * freq - 0.8);
        } else if (n.name === 'wing_L_shoulder') {
          n.rotation.z = 1.12 + 0.36 * flap;
          n.rotation.y = 0.22;
        } else if (n.name === 'wing_R_shoulder') {
          n.rotation.z = -1.12 - 0.36 * flap;
          n.rotation.y = -0.22;
        } else if (n.name === 'wing_L_inner') {
          n.rotation.z = 0.24 + 0.16 * flap;
        } else if (n.name === 'wing_R_inner') {
          n.rotation.z = -0.24 - 0.16 * flap;
        } else if (n.name === 'wing_L_wrist') {
          n.rotation.z = 0.16 + 0.12 * flap;
        } else if (n.name === 'wing_R_wrist') {
          n.rotation.z = -0.16 - 0.12 * flap;
        } else if (n.name === 'leg_L_upper' || n.name === 'leg_R_upper') {
          n.rotation.x += 0.42;
        }
      }
    },
  });


  // I6-W14: Canonical multi-material PBR bone wrapper (preserves eye_cornea & eyelid_skin)
  const _w14OrigBone = rigHandle.bone;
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
  [252, 250, 245, 'feather', null],
  [242, 239, 232, 'feather', null],
  [230, 225, 213, 'feather', null],
  [200, 196, 184, 'feather', null],
  [247, 210, 49, 'feather', null],
  [235, 182, 28, 'feather', null],
  [255, 240, 120, 'feather', null],
  [245, 222, 110, 'feather', null],
  [38, 37, 43, 'plaster', null],
  [63, 62, 71, 'plaster', null],
  [23, 22, 26, 'plaster', null],
  [34, 33, 38, 'plaster', null],
  [92, 91, 99, 'scale', null],
  [122, 120, 130, 'scale', null],
  [53, 29, 41, 'skin_living', null],
  [143, 67, 74, 'skin_living', null],
  [46, 36, 32, 'skin_living', null],
  [217, 122, 126, 'skin_living', null],
  [212, 132, 126, 'skin_living', null],
  [226, 152, 146, 'skin_living', null],
  [74, 31, 38, 'skin_living', null],
  [217, 232, 245, 'skin_living', null],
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
  rigHandle.bone = (name, parent, origin, dims, anchor, sculptFn) => {
    if (!sculptFn) return _w14OrigBone(name, parent, origin, dims, anchor, sculptFn);
    const primaryMat = (/foot|toe/.test(name) ? 'scale' : 'feather');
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

  const part = sculptor(rigHandle);

  // 1. AXIAL SNOWY COCKATOO BODY: pelvis -> torso -> neck_0 + broad square-tipped tail_0
  const axialSpecs = [
    { name: 'pelvis', parent: 'root', from: -16, to: -3, pivot: -9, bend: 0.28 },
    { name: 'torso', parent: 'pelvis', from: -3, to: 12, pivot: -3, bend: 0.26 },
    { name: 'neck_0', parent: 'torso', from: 12, to: 16, pivot: 12, bend: 0.42 },
    { name: 'tail_0', parent: 'pelvis', from: -27, to: -16, pivot: -16, bend: 0.42 },
  ];

  for (const { name, parent, from, to, pivot, bend } of axialSpecs) {
    const isTail = name === 'tail_0';
    const plug =
      parent === 'root'
        ? null
        : loftSocketPlug(COCKATOO_SECTIONS, pivot, isTail ? 1 : -1, bend, 2);
    const [pivotCy] = COCKATOO_SECTIONS(pivot);
    const zLo = evenLo(Math.min(from - 4, plug?.from ?? from));
    const zHi = Math.max(to + 4, plug?.to ?? to);

    part(
      name,
      parent,
      [0, Math.round(pivotCy), pivot],
      [evenLo(-13), evenLo(8), zLo],
      [13, 42, zHi],
      ({ loft, rod, point }) => {
        plug?.draw(loft, PAL.underCore);
        if (parent !== 'root') {
          const [cy, w, h] = COCKATOO_SECTIONS(pivot);
          const hubR = Math.max(2.0, Math.min(w, h) - 0.8);
          const dir = isTail ? 1 : -1;
          const pZ = Math.max(-27, Math.min(32, pivot + dir * 3));
          const [pCy] = COCKATOO_SECTIONS(pZ);
          rod(
            [
              [0, cy, pivot, hubR],
              [0, pCy, pZ, hubR * 0.9],
            ],
            PAL.underCore
          );
        }

        loft(COCKATOO_SECTIONS, from, to, (x, y, z, v) => {
          if (isTail) {
            // Broad square-tipped cockatoo tail: white above, sunlit yellow wash underneath
            return v < -0.15 ? PAL.cheekYellow : PAL.whiteBright;
          }
          return shadeCockatooBody(x, y, z, v);
        });
        if (name === 'pelvis') {
          const [cy, rx, ry] = COCKATOO_SECTIONS(to);
          const caps = [[ to + 1, 0.84 ], [ to + 2, 0.60 ], [ to + 3, 0.30 ]];
          for (const [cz, sc] of caps) {
            const crx = Math.max(1, rx * sc);
            const cry = Math.max(1, ry * sc);
            for (let x = -Math.floor(crx); x <= Math.floor(crx); x++) {
              const dy = cry * Math.sqrt(Math.max(0, 1 - (x / crx) ** 2));
              for (let y = Math.ceil(cy - dy); y <= Math.floor(cy + dy); y++) {
                const c = shadeCockatooBody(x, y, cz, (y - cy) / cry);
                if (c != null) point(x, y, cz, c);
              }
            }
          }
        }
      }
    );
  }

  // 2. HEAD: Plump snowy-white cockatoo head, sunlit cheek blush & compact hooked charcoal parrot beak
  const headPlug = loftSocketPlug(COCKATOO_SECTIONS, 15, -1, 0.36, 2);
  sculptMatBone(
    rigHandle,
    'head',
    'neck_0',
    [0, 35, 15],
    [evenLo(-10), evenLo(26), evenLo(Math.min(10, headPlug.from))],
    [10, 45, 34],
    ({ point, clear, loft }) => {
      headPlug.draw(loft, PAL.whiteCream);
      // Lush rounded snowy-white cranium & nape (no protruding purple throat sphere)
      fillEllipsoid(point, 0, 36.2, 18.5, 7.6, 7.4, 7.2, (x, y, z) => shadeCockatooHead(x, y, Math.min(z, 24)));

      // Compact, rounded, smoothly downward-hooked dark charcoal upper parrot beak (z = 24..31)
      for (let z = 24; z <= 31; z++) {
        const t = (z - 24) / 7;
        const halfW = t < 0.4 ? 3 : t < 0.72 ? 2 : 1;
        const yBot = Math.round(33.5 - t * t * 3.8);
        const yTop = Math.round(37.6 - t * 2.0 - t * t * 2.6);
        for (let x = -halfW; x <= halfW; x++) {
          if (Math.abs(x) === halfW && halfW >= 2 && z >= 28) continue;
          for (let y = yBot; y <= Math.max(yBot, yTop); y++) {
            const col = z >= 30 || y <= 31 ? PAL.beakTip : y >= yTop - 1 ? PAL.beakSlate : PAL.beakDark;
            point(x, y, z, col);
          }
        }
      }
      // Crisp curved dark hook tip
      point(0, 30, 31, PAL.beakTip);
      point(0, 29, 31, PAL.beakTip);
      point(0, 30, 32, PAL.beakTip);

      // Option B micro-recessed glossy dark cockatoo eyes + powder-blue eyelid ring
      for (const s of [-1, 1]) {
        for (let ey = 37; ey <= 40; ey++) {
          for (let ez = 20; ez <= 22; ez++) {
            clear(s * 7, ey, ez);
            clear(s * 6, ey, ez);
          }
        }
        for (let ey = 37; ey <= 38; ey++) {
          for (let ez = 20; ez <= 22; ez++) {
            point(s * 5, ey, ez, 0x0f172a);
            const isGlint = ey === 38 && ez === 22;
            const col = isGlint ? PAL.eyeGlint : PAL.eyeDark;
            point(s * 6, ey, ez, col, 'eye_cornea');
          }
        }
        for (let ez = 20; ez <= 22; ez++) {
          point(s * 6, 39, ez, PAL.eyeRing, 'eyelid_skin');
          point(s * 7, 39, ez, PAL.eyeRing, 'eyelid_skin');
          point(s * 6, 40, ez, PAL.eyeRing, 'eyelid_skin');
          point(s * 7, 40, ez, PAL.eyeRing, 'eyelid_skin');
        }
      }
      // Sealed interior throat bulkhead at z = 21..22 wrapped in white head plumage + interior-only vaulted palate
      for (let z = 21; z <= 22; z++) {
        for (let y = 31; y <= 35; y++) {
          for (let x = -2; x <= 2; x++) point(x, y, z, oralThroat);
          point(-3, y, z, PAL.whitePure);
          point(3, y, z, PAL.whitePure);
        }
        for (let x = -2; x <= 2; x++) {
          point(x, 30, z, PAL.whitePure);
          point(x, 36, z, PAL.whitePure);
        }
      }
      for (let z = 25; z <= 27; z++) {
        for (let x = -2; x <= 2; x++) {
          const ax = Math.abs(x);
          const roofY = ax === 0 ? 35 : ax === 1 ? 33 : 32;
          for (let y = 26; y < roofY; y++) clear(x, y, z);
          if (ax === 0) {
            point(x, roofY, z, oralPalate);
            point(x, roofY + 1, z, PAL.beakSlate);
          } else {
            for (let y = roofY; y <= 35; y++) point(x, y, z, PAL.beakDark);
          }
        }
      }
      point(0, 35, 28, PAL.beakDark);
    }
  );

  // 3. JAW: Compact hinged lower charcoal parrot mandible tucked cleanly under upper hook
  part(
    'jaw',
    'head',
    jawHinge,
    [evenLo(-4), evenLo(28), evenLo(21)],
    [4, 34, 30],
    ({ point }) => {
      const troughAt = (x) => (Math.abs(x) === 2 ? 32 : 30);
      for (let z = 23; z <= 28; z++) {
        const t = (z - 23) / 5;
        const halfW = t < 0.6 ? 2 : 1;
        const yBot = z <= 25 ? 29 : 30;
        const yTop = z <= 26 ? 32 : 33;
        for (let x = -halfW; x <= halfW; x++) {
          for (let y = yBot; y <= yTop; y++) {
            if (z >= 25 && z <= 27 && Math.abs(x) <= 2 && y > troughAt(x)) continue;
            const col = z === 23 ? PAL.whitePure : z >= 27 ? PAL.beakTip : PAL.beakDark;
            point(x, y, z, col);
          }
        }
      }
      for (let z = 25; z <= 27; z++) {
        for (let x = -2; x <= 2; x++) point(x, 29, z, PAL.beakDark);
        for (const sx of [-2, 2]) {
          for (let y = 30; y <= 32; y++) point(sx, y, z, PAL.beakDark);
        }
        for (const sx of [-1, 1]) point(sx, 30, z, PAL.beakDark);
        point(0, 30, z, oralTongue);
      }
      for (let x = -1; x <= 1; x++) {
        point(x, 29, 28, PAL.beakTip);
        point(x, 30, 28, PAL.beakTip);
      }
    }
  );

  // 4. DRAMATIC SWEEPING SULPHUR-YELLOW CROWN CREST (`crest_0` on `head`)
  part(
    'crest_0',
    'head',
    [0, 42, 20],
    [evenLo(-4), evenLo(40), evenLo(7)],
    [4, 56, 26],
    ({ rod }) => {
      const crestCol = (x, y) => (y >= 51 ? PAL.sunLemon : y >= 46 ? PAL.sunYellow : PAL.sunGold);
      // Tall central sweeping sulphur-yellow plume arching up, back & curling forward at tip
      rod(
        [
          [0, 41.5, 21.0, 1.8],
          [0, 47.0, 17.5, 1.5],
          [0, 52.0, 13.0, 1.2],
          [0, 54.0, 10.5, 0.9],
        ],
        crestCol
      );
      // Secondary flanking crest plumes fanning out gracefully
      for (const s of [-1, 1]) {
        rod(
          [
            [s * 1.2, 41.5, 19.5, 1.3],
            [s * 2.0, 46.0, 15.0, 1.1],
            [s * 2.2, 49.5, 10.5, 0.85],
          ],
          crestCol
        );
      }
      // White anterior crest coverts overlapping the sulphur base
      rod(
        [
          [0, 42.0, 22.5, 1.4],
          [0, 46.5, 20.5, 1.0],
        ],
        PAL.whiteBright
      );
    }
  );

  // 5. MANDATORY 4-SEGMENT SOLID FOLDED WINGS: wing_L/R_shoulder -> inner -> wrist -> tip
  // Plush snowy-white layered folded wings hugging the upright torso along -Z with warm yellow trim.
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const xPad = (a, b) => (s < 0 ? [evenLo(-b), -a] : [evenLo(a), b]);

    const [sx0, sx1] = xPad(7, 14);
    part(`wing_${side}_shoulder`, 'torso', [s * 9, 24, 4], [sx0, 17, -4], [sx1, 31, 10], ({ point }) => {
      for (let z = -3; z <= 8; z++) {
        const t = (8 - z) / 11;
        const [cy, rx] = COCKATOO_SECTIONS(z);
        const yBot = Math.round(cy - 3.0 - t * 1.4);
        const yTop = Math.round(cy + 5.6 + Math.sin(t * Math.PI) * 1.2);
        for (let y = yBot; y <= yTop; y++) {
          const bulge = Math.max(0, 1.5 - Math.abs(y - (yBot + yTop) * 0.5) * 0.24);
          const xOut = Math.round(rx + 0.5 + bulge);
          for (let d = 0; d <= 2; d++) {
            const col = y === yBot ? PAL.cheekYellow : d === 0 ? PAL.whiteBright : PAL.whitePure;
            point(s * (xOut - d), y, z, col);
          }
        }
      }
    });

    const [ix0, ix1] = xPad(6, 14);
    part(`wing_${side}_inner`, `wing_${side}_shoulder`, [s * 10, 22, -2], [ix0, 14, -11], [ix1, 30, 1], ({ point }) => {
      for (let z = -10; z <= 0; z++) {
        const t = (0 - z) / 10;
        const [cy, rx] = COCKATOO_SECTIONS(z);
        const yBot = Math.round(cy - 3.6 + t * 0.4);
        const yTop = Math.round(cy + 5.2 - t * 1.0);
        for (let y = yBot; y <= yTop; y++) {
          const bulge = Math.max(0, 1.5 - Math.abs(y - (yBot + yTop) * 0.5) * 0.24);
          const xOut = Math.round(rx + 0.7 + bulge);
          for (let d = 0; d <= 2; d++) {
            const isRim = y === yBot;
            const col = isRim ? PAL.sunYellow : ((z + y) & 2) === 0 ? PAL.whiteBright : PAL.whitePure;
            point(s * (xOut - d), y, z, d === 2 ? PAL.whiteCream : col);
          }
        }
      }
    });

    const [wx0, wx1] = xPad(4, 13);
    part(`wing_${side}_wrist`, `wing_${side}_inner`, [s * 9, 19, -9], [wx0, 12, -18], [wx1, 26, -6], ({ point }) => {
      for (let z = -17; z <= -8; z++) {
        const t = (-8 - z) / 9;
        const [cy, rx] = COCKATOO_SECTIONS(z);
        const yBot = Math.round(cy - 2.6 + t * 0.8);
        const yTop = Math.round(cy + 4.2 - t * 1.6);
        const xOut = Math.round(rx + 0.9 - t * 0.4);
        for (let y = yBot; y <= yTop; y++) {
          for (let d = 0; d <= 2; d++) {
            const col = y === yBot ? PAL.sunLemon : d === 0 ? PAL.whiteBright : PAL.whiteCream;
            point(s * (xOut - d), y, z, col);
          }
        }
      }
    });

    const [tx0, tx1] = xPad(2, 10);
    part(`wing_${side}_tip`, `wing_${side}_wrist`, [s * 7, 17, -16], [tx0, 11, -24], [tx1, 22, -13], ({ rod }) => {
      rod(
        [
          [s * 7.0, 17.2, -15.2, 2.0],
          [s * 5.6, 15.8, -19.2, 1.5],
          [s * 4.2, 14.6, -22.8, 1.0],
        ],
        PAL.whitePure
      );
    });
  }

  // 6. BIPEDAL GRIPPING ZYGODACTYL FEET (2 toes forward + 2 toes backward, grounded flush at y = 0)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const lx = s * 5;

    part(
      `leg_${side}_upper`,
      'pelvis',
      [lx, 13, -2],
      [evenLo(lx - 4), evenLo(7), evenLo(-6)],
      [lx + 4, 16, 2],
      ({ rod }) => {
        rod(
          [
            [lx, 14, -2, 2.5],
            [lx, 8, -3, 1.7],
          ],
          (x, y) => (y >= 4 ? PAL.whitePure : PAL.footGrey)
        );
      }
    );

    part(
      `leg_${side}_lower`,
      `leg_${side}_upper`,
      [lx, 8, -3],
      [evenLo(lx - 3), evenLo(3), evenLo(-7)],
      [lx + 3, 10, 1],
      ({ rod }) => {
        rod(
          [
            [lx, 8, -3, 1.6],
            [lx, 4, -1, 1.5],
          ],
          PAL.footGrey
        );
      }
    );

    // Gripping zygodactyl parrot foot (2 splayed forward toes + 2 splayed rear toes) at y = 0..1
    part(
      `foot_${side}`,
      `leg_${side}_lower`,
      [lx, 4, -1],
      [evenLo(lx - 4), 0, evenLo(-6)],
      [lx + 4, 6, 6],
      ({ point, rod }) => {
        rod(
          [
            [lx, 4, -1, 1.5],
            [lx, 1, -1, 1.5],
          ],
          PAL.footGrey
        );
        // Central foot pad
        for (let dx = -1; dx <= 1; dx++) {
          point(lx + dx, 0, -1, PAL.footGrey);
          point(lx + dx, 1, -1, PAL.footLight);
        }
        // Two forward toes & two rear toes (true zygodactyl X-grip)
        for (const ts of [-1, 1]) {
          for (let i = 1; i <= 3; i++) {
            const tx = lx + ts * (i >= 2 ? 2 : 1);
            const col = i === 3 ? PAL.clawDark : PAL.footGrey;
            const hiCol = i === 3 ? PAL.clawDark : PAL.footLight;
            // Forward toe pair
            point(tx, 0, -1 + i, col);
            point(tx, 1, -1 + i, hiCol);
            // Backward toe pair
            point(tx, 0, -1 - i, col);
            point(tx, 1, -1 - i, hiCol);
          }
        }
      }
    );
  }

  return rigHandle.complete();
}

function _w7b_orig_build(ctx = {}) {
  return buildVisual(ctx);
}

function _w7b_orig_createInstance() {
  return new TameablePetArchetypeBase({
    id: ASSET_ID,
    name: '白冠葵花鹦',
    nameEn: 'White-Crested Sun Parrot',
    lore: '头顶鹅黄羽冠随心情开合，爱嗑炒葵花籽，能模仿牧人呼哨声招呼羊群回棚，高兴时还会点头踏拍。',
    icon: `icon_${ASSET_ID}`,
    tags: ['pet', 'ranch', 'companion', 'cockatoo', 'parrot', 'avian'],
    sizeTier: 'tiny_critter',
    bodySizeM: 0.34,
    rigCategory: 'avian',
    voxelSize: VOXEL_SIZE_M,
    habitatMedium: 'aerial',
    dietType: 'herbivore',
    buildRigFn() {
      return buildVisual({
        lodLevel: 0,
        motionProfile: COCKATOO_MOTION_PROFILE,
        availableActions: COCKATOO_AVAILABLE_ACTIONS,
      });
    },
  });
}

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '白冠葵花鹦',
  nameEn: 'White-Crested Sun Parrot',
  category: 'pet',
  subCategory: 'ranch_avian_companion',
  baseClass: 'TameablePetArchetypeBase',
  rigCategory: 'avian',
  sizeTier: 'tiny_critter',
  contractVersion: CONTRACT_VERSION,
  voxelSizeMeters: VOXEL_SIZE_M,
  tags: Object.freeze(['pet', 'ranch', 'companion', 'cockatoo', 'parrot', 'avian']),
  motionProfile: COCKATOO_MOTION_PROFILE,
  motionFit: COCKATOO_MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  availableActions: COCKATOO_AVAILABLE_ACTIONS,
  createInstance,
  buildVisual(ctx = {}) {
    const handle = buildVisual(ctx);
    if (ctx.scope?.onDispose) {
      const dispose = handle.dispose.bind(handle);
      const cancel = ctx.scope.onDispose(dispose);
      handle.dispose = () => {
        cancel?.();
        dispose();
      };
    }
    return handle;
  },
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
