
function _w12WrapBones(rigObj, bonePrimaryFn, classifyRgbFn) {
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
      if (typeof sculptFn === 'function') sculptFn(g, ...rest);
      if (classifyRgbFn && g && g.cells && typeof g._resolveMatId === 'function') {
        const cells = g.cells;
        for (let i = 0; i < cells.length; i += 1) {
          const v = cells[i];
          if (!v) continue;
          const slot = v >>> 24;
          const curKey = slot > 0 ? g.materialKeys[slot - 1] : undefined;
          if (curKey === 'eye_cornea' || curKey === 'eyelid_skin') continue;
          const rgb = v & 0xFFFFFF;
          const r = (rgb >>> 16) & 0xFF;
          const gr = (rgb >>> 8) & 0xFF;
          const b = rgb & 0xFF;
          const nextKey = classifyRgbFn(bn, r, gr, b, primary);
          if (nextKey && nextKey !== curKey) {
            cells[i] = ((g._resolveMatId(nextKey) << 24) | rgb) >>> 0;
          }
        }
      }
    }
  );
  return rigObj;
}

/**
 * @file src/content/packs/monsters/mh_monster_ecology_parts/b6_p2_venomcrest_salamander.js
 * S5_PHASE2 Wave P2F32 Seat neon04:
 * `c6_mhe_venomcrest_salamander` (packId: `pack_c6_mh_monster_ecology_parts`)
 * 毒冠火蜥 / Venomcrest Ember Salamander.
 *
 * Creature V3.2 upgrades:
 * - Monster-Hunter-tier cavernous amphibian salamander lofted continuously (`axialProfile`
 *   + `sculptor` + `loftSocketPlug`) from a flexible 4-segment flattened paddle tail
 *   (`tail_0 -> tail_1 -> tail_2 -> tail_3`) through low-slung pelvis, broad dorsal-finned
 *   torso, swollen gular-sac neck (`neck_0`), and wide venomous salamander head (`head`).
 * - Articulated flared lateral venom-gland neck frills (`frill_L`, `frill_R`) in vivid magenta
 *   and bioluminescent acid-green that fan wide during threat roars and acid-spit attacks.
 * - Wide fanged amphibian mouth articulated via `oralSculpt` (`oral: mouth.meta`, `mouth.upper`,
 *   `mouth.lower`, `mouth.condyle`, `mouth.dentition`) with sealed cranial throat wall and
 *   luminous chartreuse nocturnal eyes.
 * - Four wide-sprawled amphibian limbs (`leg_{FL,FR,BL,BR}_upper -> lower -> foot_{FL,FR,BL,BR}`)
 *   with splayed 4-toed webbed feet strictly flush at `y = 0` on both LOD0 and LOD1, paired with
 *   `JointConstraints` (`jointLimits`) and `motionFit` (`preset: 'plantigrade'`, FL/FR/BL/BR
 *   contacts + `muzzle` anchor).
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
  clade: "lizardfolk_reptile",
  archetype: "digitigrade_predator",
  intelligenceTier: "Low",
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
      eyelidHex: "#3c362c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.55,
      eyeGlowHex: "#f5b22e",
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
        -0.168,
        0.096,
        0.168
      ],
      "max": [
        -0.144,
        0.168,
        0.24
      ]
    },
    "center": [
      -0.156,
      0.132,
      0.204
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.024,
    "pupilShape": "VerticalSlit",
    "irisHex": "#bef264",
    "eyelidHex": "#262932",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#bef264",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.168,
        0.096,
        0.168
      ],
      "max": [
        0.192,
        0.168,
        0.24
      ]
    },
    "center": [
      0.18,
      0.132,
      0.204
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.024,
    "pupilShape": "VerticalSlit",
    "irisHex": "#bef264",
    "eyelidHex": "#262932",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#bef264",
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


export const ASSET_ID = 'c6_mhe_venomcrest_salamander';
export const PACK_ID = 'pack_c6_mh_monster_ecology_parts';
const VOXEL_SIZE_M = 0.024; // 2.4cm per voxel (~0.85m tall venom crest, ~1.2m sprawling width, ~2.6m long)

const evenLo = (v) => Math.floor(v / 2) * 2;

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/* ============================================================================
 * 1. Venomcrest Salamander Palette (Wet Charcoal-Violet, Ink-Green, Acid-Green & Magenta)
 * ========================================================================== */

const PAL = Object.freeze({
  skinCharcoal: paint('glaze', 0x261f33),
  skinPlum: paint('glaze', 0x3b264a),
  skinSwamp: paint('glaze', 0x1d3b32),
  bellyPale: paint('glaze', 0x4b5c54),
  underCore: paint('glaze', 0x211b2b),
  venomGreen: paint('glaze', 0x4ade80),
  venomNeon: paint('glaze', 0xa3e635),
  venomMagenta: paint('glaze', 0xd946ef),
  venomCrimson: paint('glaze', 0xbe185d),
  finSpine: paint('ashlar', 0x1e1629),
  legDark: paint('glaze', 0x231d2e),
  legSwamp: paint('glaze', 0x264238),
  footWeb: paint('glaze', 0x3f2a4f),
  clawDark: paint('ashlar', 0x18141f),
  eyeAcid: paint('glaze', 0xbef264),
  eyeSlit: 0x120e16,
  eyeGlint: 0xf7fee7,
  throat: 0x351d29,
  palate: 0x7a2e4d,
  gum: 0x344226,
  tongue: 0xc04f7a,
});

/* ============================================================================
 * 2. Motion Profile, Joint Limits, Sprawling Plantigrade Fit & Action Contracts
 * ========================================================================== */


function sculptMatBone(rigObj, name, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  rigObj.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const point = (x, y, z, color, mat) => {
      if (mat !== undefined) g.set(x - a, y - b, z - c, color, mat);
      else g.set(x - a, y - b, z - c, color);
    };
    const clear = (x, y, z) => {
      if (typeof g.clear === 'function') g.clear(x - a, y - b, z - c);
      else g.set(x - a, y - b, z - c, 0);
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
  pupilShape: 'VerticalSlit',
  nocturnalDilate: true,
  nightGlow: 0.5,
  moodTint: Object.freeze([0.75, 0.95, 0.39]),
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.168, 0.096, 0.168], max: [-0.144, 0.168, 0.24] }, center: [-0.156, 0.132, 0.204], facing: [-1, 0, 0], voxelSize: 0.024, pupilShape: 'VerticalSlit', irisHex: '#bef264', eyelidHex: '#262932', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.168, 0.096, 0.168], max: [0.192, 0.168, 0.24] }, center: [0.18, 0.132, 0.204], facing: [1, 0, 0], voxelSize: 0.024, pupilShape: 'VerticalSlit', irisHex: '#bef264', eyelidHex: '#262932', nocturnal: true },
]);

export const SALAMANDER_MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'plantigrade',
  intelligenceTier: 'Low',
  attackStyle: 'tongue_snap',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 1.56,
  sway: 0.068,
  lateral: 0.048,
  counter: 0.062,
  tailLag: 0.62,
  crestLag: 0.24,
  curiosity: 0.3,
  breathHz: 0.52,
  breath: 0.014,
  windup: 0.32,
  strike: 0.14,
  recovery: 0.36,
});

export const SALAMANDER_AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_bite',
  'attack_charge',
  'roar',
  'prowl',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const SALAMANDER_JOINT_LIMITS = Object.freeze({
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 1.35], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 1.35], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [0, 1.35], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [0, 1.35], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
  torso: jointLimits('torso', false, { rx: [-0.22, 0.22], ry: [-0.36, 0.36], rz: [-0.16, 0.16] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.28, 0.34], ry: [-0.36, 0.36], rz: [-0.18, 0.18] }),
  head: jointLimits('head', false, { rx: [-0.34, 0.38], ry: [-0.44, 0.44], rz: [-0.2, 0.2] }),
  frill_L: jointLimits('frill_L', false, { rx: [-0.25, 0.25], ry: [-0.55, 0.25], rz: [-0.55, 0.35] }),
  frill_R: jointLimits('frill_R', false, { rx: [-0.25, 0.25], ry: [-0.25, 0.55], rz: [-0.35, 0.55] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.22, 0.26], ry: [-0.38, 0.38], rz: [-0.18, 0.18] }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.16, 0.18], ry: [-0.28, 0.28], rz: [-0.14, 0.14] }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.16, 0.18], ry: [-0.28, 0.28], rz: [-0.14, 0.14] }),
});

// Low-slung sprawling salamander axial profile [z, centreY, rx, ry] from paddle tail (-64) to wide snout (+40)
const SALAMANDER_SECTIONS = axialProfile([
  [-64, 15.0, 1.4, 3.6],
  [-54, 15.5, 2.4, 5.2],
  [-42, 16.0, 3.8, 5.8],
  [-30, 16.6, 5.6, 6.4],
  [-20, 17.0, 9.2, 7.6],
  [-10, 17.5, 11.2, 8.4],
  [0, 18.2, 12.0, 8.8],
  [10, 19.0, 11.6, 8.8],
  [17, 19.8, 9.6, 8.6],
  [22, 20.6, 10.6, 8.8],
  [28, 20.4, 10.2, 8.4],
  [34, 19.8, 8.4, 7.2],
  [40, 19.2, 5.4, 5.0],
]);

const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const SALAMANDER_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'plantigrade',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'foot_FL']),
      at: Object.freeze([-4 * VOXEL_SIZE_M, -10 * VOXEL_SIZE_M, 0.024]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'foot_FR']),
      at: Object.freeze([4 * VOXEL_SIZE_M, -10 * VOXEL_SIZE_M, 0.024]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'foot_BL']),
      at: Object.freeze([-4 * VOXEL_SIZE_M, -10 * VOXEL_SIZE_M, 0.024]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'foot_BR']),
      at: Object.freeze([4 * VOXEL_SIZE_M, -10 * VOXEL_SIZE_M, 0.024]),
      ...FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -0.02, 0.44]),
      ...FIT_FRAME,
    }),
  ]),
});

/* ============================================================================
 * 3. Procedural Wet Amphibian Skin & Fluorescent Venom-Spot Shading
 * ========================================================================== */

function shadeSalamanderBody(x, y, z, v = 0, u = 0, depth = 0) {
  if (depth > 2.4) return PAL.underCore;
  const n = hash3(x >> 1, y >> 1, z >> 1);
  // Swollen magenta-crimson gular venom sac bulging under throat (z = 13..21, v < -0.25)
  if (z >= 13 && z <= 21 && v < -0.25) {
    return n > 0.55 ? PAL.venomMagenta : PAL.venomCrimson;
  }
  // Glossy pale-sage amphibian belly
  if (v < -0.4) return PAL.bellyPale;
  // Bioluminescent acid-green & vivid magenta toxic pustule spots along upper flanks
  const spot = hash3((x + 13) >> 2, (y + 5) >> 2, (z + 7) >> 2);
  if (v > 0.05 && spot > 0.78) {
    return n > 0.52 ? PAL.venomNeon : PAL.venomMagenta;
  }
  if (v > 0.35) {
    return ((x + z) & 2) === 0 ? PAL.skinSwamp : PAL.skinCharcoal;
  }
  return n > 0.48 ? PAL.skinPlum : PAL.skinCharcoal;
}

function shadeSalamanderHead(x, y, z) {
  const n = hash3(x, y, z);
  const spot = hash3((x + 9) >> 1, (y + 3) >> 1, (z + 11) >> 1);
  if (y >= 24 && spot > 0.74) return n > 0.5 ? PAL.venomGreen : PAL.venomMagenta;
  if (z >= 36 && y <= 20) return PAL.skinSwamp;
  return n > 0.48 ? PAL.skinPlum : PAL.skinCharcoal;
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
  const jawHinge = [0, 18, 22];
  const mouth = oralSculpt(SALAMANDER_SECTIONS, {
    hinge: jawHinge,
    lip: () => 19,
    tip: 40,
    baleen: false,
    skin: shadeSalamanderHead,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'quadruped', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: SALAMANDER_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? SALAMANDER_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? SALAMANDER_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? SALAMANDER_AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      const isSpit = clip === 'roar' || clip === 'special' || clip === 'attack' || clip === 'attack_bite';
      const isMove = clip === 'walk' || clip === 'run';

      // Dramatic flaring of lateral magenta-and-green venom neck frills
      if (n.name === 'frill_L' || n.name === 'frill_R') {
        const s = n.name === 'frill_L' ? -1 : 1;
        const flare = isSpit
          ? 0.44 + 0.1 * Math.sin(t * 10.0)
          : 0.08 * Math.sin(t * 2.4 + s);
        n.rotation.y = s * (-flare);
        n.rotation.z = s * (-flare * 0.55);
      }

      // Sinusoidal amphibian undulation along 4-segment flattened paddle tail
      if (n.name.startsWith('tail_')) {
        const idx = Number(n.name.split('_')[1] || 0);
        const speed = clip === 'run' ? 6.8 : isMove ? 4.4 : 2.2;
        const amp = isMove ? 0.24 : 0.12;
        n.rotation.y += Math.sin(t * speed - idx * 0.65) * amp;
      }
    },
  });
  const _salLut = [
    [0x261f33, 'skin_living'], [0x3b264a, 'skin_living'], [0x1d3b32, 'skin_living'],
    [0x4b5c54, 'skin_living'], [0x211b2b, 'skin_living'], [0x1e1629, 'skin_living'],
    [0x231d2e, 'skin_living'], [0x264238, 'skin_living'], [0x3f2a4f, 'skin_living'],
    [0x351d29, 'skin_living'], [0x7a2e4d, 'skin_living'], [0x344226, 'skin_living'],
    [0xc04f7a, 'skin_living'],
    [0x4ade80, 'emissive_rune'], [0xa3e635, 'emissive_rune'],
    [0xd946ef, 'emissive_rune'], [0xbe185d, 'emissive_rune'],
    [0x18141f, 'plaster'],
  ];
  _w12WrapBones(rigHandle, () => 'skin_living', (bn, r, gr, b, p) => {
    let bestD = 1e9, bestK = p;
    for (let j = 0; j < _salLut.length; j++) {
      const hx = _salLut[j][0];
      const dr = r - ((hx >>> 16) & 255), dg = gr - ((hx >>> 8) & 255), db = b - (hx & 255);
      const d = dr * dr + dg * dg + db * db;
      if (d < bestD) { bestD = d; bestK = _salLut[j][1]; }
    }
    if (bestK === 'plaster' && !/foot|claw/.test(bn)) return 'skin_living';
    return bestK;
  });

  const part = sculptor(rigHandle);

  // --------------------------------------------------------------------------
  // 1. AXIAL BODY: Pelvis, Finned Torso, Venom-Sac Neck & 4-Segment Paddle Tail
  // --------------------------------------------------------------------------
  const axialSpecs = [
    { name: 'pelvis', parent: 'root', from: -22, to: -4, pivot: -12, bend: 0.26 },
    { name: 'torso', parent: 'pelvis', from: -4, to: 14, pivot: -4, bend: 0.28 },
    { name: 'neck_0', parent: 'torso', from: 14, to: 22, pivot: 14, bend: 0.56 },
    { name: 'tail_0', parent: 'pelvis', from: -32, to: -22, pivot: -22, bend: 0.62 },
    { name: 'tail_1', parent: 'tail_0', from: -43, to: -32, pivot: -32, bend: 0.68 },
    { name: 'tail_2', parent: 'tail_1', from: -64, to: -43, pivot: -43, bend: 0.72 },
  ];

  for (const { name, parent, from, to, pivot, bend } of axialSpecs) {
    const isTail = name.startsWith('tail_');
    const isTorso = name === 'torso';
    const isNeck = name === 'neck_0';
    const plug =
      parent === 'root'
        ? null
        : loftSocketPlug(SALAMANDER_SECTIONS, pivot, isTail ? 1 : -1, bend, 2);
    const [pivotCy] = SALAMANDER_SECTIONS(pivot);
    const zLo = evenLo(Math.min(from - 4, plug?.from ?? from));
    const zHi = Math.max(to + 4, plug?.to ?? to);
    const [cyFrom, rxFrom, ryFrom] = SALAMANDER_SECTIONS(from);
    const [cyTo, rxTo, ryTo] = SALAMANDER_SECTIONS(to);
    const rxMax = Math.ceil(Math.max(rxFrom, rxTo)) + 5;
    const yLo = evenLo(Math.floor(Math.min(cyFrom - ryFrom, cyTo - ryTo)) - (isNeck ? 6 : 4));
    const yHi = Math.ceil(Math.max(cyFrom + ryFrom, cyTo + ryTo)) + 10;

    part(
      name,
      parent,
      [0, Math.round(pivotCy), pivot],
      [evenLo(-rxMax), yLo, zLo],
      [rxMax, yHi, zHi],
      ({ point, loft, rod }) => {
        if (plug) plug.draw(loft, PAL.underCore);
        loft(SALAMANDER_SECTIONS, from, to, (x, y, z, v, u, depth) =>
          shadeSalamanderBody(x, y, z, v, u, depth)
        );
        if (name === 'pelvis') {
          const [cy, rx0, ry0] = SALAMANDER_SECTIONS(to);
          for (let i = 1; i <= 3; i++) {
            const z = to + i;
            const scale = Math.sqrt(Math.max(0.08, 1 - (i / 3.25) ** 2));
            const rx = rx0 * scale;
            const ry = ry0 * scale;
            for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
              for (let x = Math.floor(-rx); x <= Math.ceil(rx); x++) {
                if (Math.hypot(x / rx, (y - cy) / ry) <= 1.0) {
                  point(x, y, z, shadeSalamanderBody(x, y, z, (y - cy) / ry, x / rx, 0));
                }
              }
            }
          }
        }

        // Tall venomous dorsal crest fin & spines running from neck through torso & paddle tail
        const finFrom = plug && !isTail ? Math.min(from, plug.from) : from;
        const finTo = plug && isTail ? Math.max(to, plug.to) : to;
        for (let z = finFrom; z <= finTo; z++) {
          const [cy, , ry] = SALAMANDER_SECTIONS(z);
          const finBase = Math.round(cy + ry) - 1;
          const finH = isTail
            ? Math.round(4 + 3 * Math.sin(((z + 64) / 42) * Math.PI))
            : isTorso
              ? 6 + ((z & 2) === 0 ? 1 : 0)
              : 5;
          const isRay = (Math.abs(z) % 4) === 0;
          for (let h = 0; h <= finH; h++) {
            const col =
              h >= finH - 1
                ? PAL.venomNeon
                : isRay
                  ? PAL.finSpine
                  : h >= finH - 3
                    ? PAL.venomMagenta
                    : PAL.venomCrimson;
            point(0, finBase + h, z, col);
            if (h <= 2) {
              point(-1, finBase + h, z, PAL.skinPlum);
              point(1, finBase + h, z, PAL.skinPlum);
            }
          }
          // Ventral swimming fin keel on flattened tail segments
          if (isTail && z <= -30) {
            const keelBase = Math.round(cy - ry) + 1;
            for (let k = 0; k <= 3; k++) {
              point(0, keelBase - k, z, k >= 2 ? PAL.venomGreen : PAL.venomCrimson);
            }
          }
        }

        // Swollen translucent-glowing gular venom sac bulging below neck_0
        if (isNeck) {
          fillEllipsoid(point, 0, 12.5, 18.0, 6.2, 4.4, 5.0, (x, y, z) => {
            const n = hash3(x, y, z);
            if (y <= 10) return PAL.venomNeon;
            return n > 0.5 ? PAL.venomMagenta : PAL.venomCrimson;
          });
        }

        // Toxic dorsal shoulder pustule nodules on torso
        if (isTorso) {
          for (const s of [-1, 1]) {
            for (const sz of [0, 8]) {
              rod(
                [
                  [s * 8, 25, sz, 2.0],
                  [s * 10, 27.5, sz - 1, 1.0],
                ],
                PAL.venomNeon
              );
            }
          }
        }
      }
    );
  }

  // --------------------------------------------------------------------------
  // 2. FLARED LATERAL VENOM-GLAND NECK FRILLS (`frill_L`, `frill_R` on `neck_0`)
  // --------------------------------------------------------------------------
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const fx0 = s * 9;
    const fx1 = s * 22;
    part(
      `frill_${side}`,
      'neck_0',
      [fx0, 22, 20],
      [evenLo(Math.min(fx0, fx1) - 3), evenLo(14), evenLo(8)],
      [Math.max(fx0, fx1) + 3, 36, 23],
      ({ point, rod }) => {
        // Three radiating external gill-like venomous crest ribs fanning out & back
        const ribs = [
          [fx0, 25, 20, s * 18, 33, 13],
          [fx0, 22, 20, s * 21, 26, 11],
          [fx0, 19, 20, s * 19, 18, 13],
        ];
        for (const [x0, y0, z0, x1, y1, z1] of ribs) {
          rod(
            [
              [x0, y0, z0, 1.5],
              [x1, y1, z1, 0.8],
            ],
            (x) => (Math.abs(x) >= 18 ? PAL.venomNeon : PAL.finSpine)
          );
        }
        // Vivid magenta & acid-green toxic frill membrane spanning the ribs
        for (let i = 1; i <= 11; i++) {
          const t = i / 11;
          const x = Math.round(fx0 + s * i);
          const z = Math.round(20 - t * 8);
          const yLo = Math.round(18 - t * 1);
          const yHi = Math.round(26 + t * 6);
          for (let y = yLo; y <= yHi; y++) {
            const isEdge = i >= 10 || y === yHi || y === yLo;
            const col = isEdge ? PAL.venomGreen : ((y + i) & 2) === 0 ? PAL.venomMagenta : PAL.venomCrimson;
            point(x, y, z, col);
            point(x, y, z + 1, PAL.venomCrimson);
          }
        }
      }
    );
  }

  // --------------------------------------------------------------------------
  // 3. HEAD: Wide Venomous Salamander Skull, Acid-Green Eyes & Fanged Upper Jaw
  // --------------------------------------------------------------------------
  const headPlug = loftSocketPlug(SALAMANDER_SECTIONS, 22, -1, 0.34, 2);
  sculptMatBone(
    rigHandle,
    'head',
    'neck_0',
    [0, 20, 22],
    [evenLo(-13), evenLo(10), evenLo(Math.min(16, headPlug.from))],
    [13, 33, 43],
    ({ point, clear, loft, rod }) => {
      headPlug.draw(loft, PAL.skinCharcoal);
      // Solid cranial throat housing behind & below jaw hinge (zero throat leaks/tears)
      fillEllipsoid(point, 0, 18.5, 21.0, 10.2, 8.8, 7.6, (x, y, z) =>
        z <= jawHinge[2] ? PAL.throat : null
      );

      loft(SALAMANDER_SECTIONS, 22, 40, (x, y, z, v, u, depth) => {
        if (z >= jawHinge[2] && z <= 40) {
          const c = mouth.upper(x, y, z, v, u, depth);
          if (c === null) return null;
          if ((Math.abs(u) >= 0.62 || z >= 37) && (c === PAL.gum || c === PAL.palate || c === PAL.tongue)) {
            return shadeSalamanderHead(x, y, z);
          }
          return c;
        }
        return shadeSalamanderHead(x, y, z);
      });

      mouth.dentition({ point }, true);

      // Sweeping cranial venom-crest hornlets atop brow
      for (const s of [-1, 1]) {
        rod(
          [
            [s * 5.5, 27.5, 26.0, 1.6],
            [s * 7.5, 31.0, 21.5, 0.8],
          ],
          (x, y) => (y >= 30 ? PAL.venomNeon : PAL.venomMagenta)
        );
      }

      // Option B micro-recessed nocturnal chartreuse-green salamander eyes with vertical slits
      for (const s of [-1, 1]) {
        for (let z = 29; z <= 31; z++) {
          for (let y = 24; y <= 26; y++) {
            clear(s * 8, y, z);
            clear(s * 9, y, z);
            point(s * 6, y, z, PAL.eyeSlit);
          }
        }
        for (let dy = 0; dy <= 2; dy++) {
          point(s * 7, 24 + dy, 29, PAL.eyeAcid, 'eye_cornea');
          point(s * 7, 24 + dy, 30, PAL.eyeSlit, 'eye_cornea');
          point(s * 7, 24 + dy, 31, PAL.eyeAcid, 'eye_cornea');
        }
        point(s * 7, 26, 31, PAL.eyeGlint, 'eye_cornea');
        for (let z = 29; z <= 31; z++) {
          point(s * 7, 27, z, PAL.skinCharcoal, 'eyelid_skin');
          point(s * 8, 27, z, PAL.skinCharcoal, 'eyelid_skin');
          point(s * 8, 28, z, PAL.skinCharcoal);
        }
      }
    }
  );

  // --------------------------------------------------------------------------
  // 4. JAW: Wide Articulated Fanged Lower Jaw (`jaw` on `head`)
  // --------------------------------------------------------------------------
  part(
    'jaw',
    'head',
    jawHinge,
    [evenLo(-11), evenLo(10), evenLo(16)],
    [11, 24, 42],
    ({ point, loft, rod }) => {
      loft(SALAMANDER_SECTIONS, jawHinge[2], 40, (x, y, z, v, u, depth) => {
        const c = mouth.lower(x, y, z, v, u, depth);
        if (c === null) return null;
        if ((Math.abs(u) >= 0.62 || z >= 37) && (c === PAL.gum || c === PAL.palate || c === PAL.tongue)) {
          return shadeSalamanderHead(x, y, z);
        }
        return c;
      });
      mouth.dentition({ point }, false);
    }
  );

  // --------------------------------------------------------------------------
  // 5. FOUR SPRAWLING AMPHIBIAN LIMBS WITH WEBBED CLAWED FEET (flush at y = 0)
  //    leg_{FL,FR,BL,BR}_upper -> lower -> foot_{FL,FR,BL,BR}
  // --------------------------------------------------------------------------
  const legSpecs = [
    { id: 'FL', parent: 'torso', s: -1, xHip: -10, xKnee: -18, xFoot: -21, zHip: 10, zKnee: 12, zFoot: 15 },
    { id: 'FR', parent: 'torso', s: 1, xHip: 10, xKnee: 18, xFoot: 21, zHip: 10, zKnee: 12, zFoot: 15 },
    { id: 'BL', parent: 'pelvis', s: -1, xHip: -9, xKnee: -17, xFoot: -20, zHip: -14, zKnee: -17, zFoot: -14 },
    { id: 'BR', parent: 'pelvis', s: 1, xHip: 9, xKnee: 17, xFoot: 20, zHip: -14, zKnee: -17, zFoot: -14 },
  ];

  for (const { id, parent, s, xHip, xKnee, xFoot, zHip, zKnee, zFoot } of legSpecs) {
    // Sprawling upper salamander limb extending outward from low-slung flank
    part(
      `leg_${id}_upper`,
      parent,
      [xHip, 15, zHip],
      [evenLo(Math.min(xHip, xKnee) - 5), evenLo(9), evenLo(Math.min(zHip, zKnee) - 5)],
      [Math.max(xHip, xKnee) + 5, 22, Math.max(zHip, zKnee) + 5],
      ({ rod }) => {
        rod(
          [
            [xHip - s * 2, 15.5, zHip, 3.8],
            [xHip, 15.5, zHip, 3.4],
            [xKnee, 14.0, zKnee, 2.9],
          ],
          (x, y, z) => (hash3(x, y, z) > 0.78 ? PAL.venomGreen : PAL.legSwamp)
        );
      }
    );

    // Lower amphibian forearm/shin descending to ground
    part(
      `leg_${id}_lower`,
      `leg_${id}_upper`,
      [xKnee, 14, zKnee],
      [evenLo(Math.min(xKnee, xFoot) - 4), evenLo(3), evenLo(Math.min(zKnee, zFoot) - 4)],
      [Math.max(xKnee, xFoot) + 4, 17, Math.max(zKnee, zFoot) + 4],
      ({ rod }) => {
        rod(
          [
            [xKnee, 14.0, zKnee, 2.8],
            [Math.round((xKnee + xFoot) * 0.5), 8.5, Math.round((zKnee + zFoot) * 0.5), 2.5],
            [xFoot, 4.0, zFoot, 2.4],
          ],
          PAL.legDark
        );
      }
    );

    // Broad splayed 4-toed webbed amphibian foot strictly flush at y = 0..1
    part(
      `foot_${id}`,
      `leg_${id}_lower`,
      [xFoot, 4, zFoot],
      [evenLo(xFoot - 6), 0, evenLo(zFoot - 4)],
      [xFoot + 6, 6, zFoot + 8],
      ({ point, rod }) => {
        rod(
          [
            [xFoot, 4, zFoot, 2.3],
            [xFoot, 1.5, zFoot + 1, 2.5],
          ],
          PAL.legDark
        );
        // Webbed palm pad resting flush at y = 0..1
        for (let dx = -3; dx <= 3; dx++) {
          for (let dz = -2; dz <= 2; dz++) {
            point(xFoot + dx, 0, zFoot + dz, PAL.footWeb);
            point(xFoot + dx, 1, zFoot + dz, PAL.legSwamp);
          }
        }
        // Four splayed amphibian toes with dark claws & neon-green toxic pads
        for (const [txOff, len] of [[-3, 4], [-1, 5], [1, 5], [3, 4]]) {
          for (let dz = 2; dz <= len; dz++) {
            const col = dz === len ? PAL.clawDark : dz === len - 1 ? PAL.venomGreen : PAL.footWeb;
            point(xFoot + txOff, 0, zFoot + dz, col);
            point(xFoot + txOff, 1, zFoot + dz, col);
          }
        }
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
  name: '毒冠火蜥',
  nameEn: 'Venomcrest Ember Salamander',
  lore: '穿梭于硫磺毒沼浅滩，受惊时颈侧紫红毒褶张开喷溅酸液，优先击破喉下鼓胀毒囊可绝后患。',
  category: 'creature',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  rigCategory: 'quadruped',
  sizeTier: 'large_beast',
  threatRank: 'B',
  habitatBiome: 'sulfur_fumarole_fen',
  breakableParts: Object.freeze(['flared_poison_hood', 'gular_venom_sac']),
  weaknessDamageType: 'ice_slashing',
  dietCategory: 'carnivore',
  trophicTier: 3,
  circadianHabit: 'nocturnal',
  voxelSizeMeters: VOXEL_SIZE_M,
  craftTier: MASTER,
  contractVersion: CONTRACT_VERSION,
  coordinateSystem: CANONICAL_COORDINATES,
  units: CANONICAL_UNITS,
  tags: Object.freeze([
    'monster',
    'ecology',
    'amphibian',
    'venomcrest_salamander',
    'poison_gland',
    'creature_v3_2',
  ]),
  motionProfile: SALAMANDER_MOTION_PROFILE,
  motionFit: SALAMANDER_MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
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
