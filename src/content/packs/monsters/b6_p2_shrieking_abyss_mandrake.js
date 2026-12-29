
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
 * @file src/content/packs/monsters/b6_p2_shrieking_abyss_mandrake.js
 * S5 Phase 2 (Wave P2F06 / Seat neon02) standalone V3.2 monster module:
 * `c2_mon_shrieking_abyss_mandrake` (pack_c2_monsters_isekai_ecology).
 *
 * V3.2 continuous-loft shrieking root-fiend craft:
 * - Continuous `axialProfile` + `loft` + `loftSocketPlug` gnarled taproot body
 *   (`pelvis` -> `torso` -> `head`) topped by a bioluminescent abyssal leaf
 *   crown (`crest`).
 * - Wide shrieking maw sculpted with `oralSculpt` (deep abyssal-violet pharynx,
 *   woody dentition, tongue, condyle plug, and articulated `jaw` hinge, passed
 *   as `oral: mouth.meta`).
 * - Tendril root arms (`arm_{L,R}_upper/lower`) and bipedal root legs
 *   (`leg_{L,R}_upper/lower` + `foot_{L,R}`) with `motionFit: { preset:
 *   'humanoid', contacts: ['L', 'R'] }` grounded cleanly at `y = 0` on LOD0/LOD1.
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../shared/FacialExpressionContract.js';
import { rig } from '../../../core/VoxelV3RigKernel.js';
import { axialProfile, loftSocketPlug, sculptor } from '../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../core/creature_motion/OralSculpt.js';
import { MASTER } from '../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../registry/PolymorphicBaseClasses.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "botanical_treant_mandrake",
  archetype: "agile_biped",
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
      eyelidHex: "#3b2c1e",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.65,
      eyeGlowHex: "#e68aff",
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
        -0.09,
        0.09,
        0.195
      ],
      "max": [
        -0.06,
        0.12,
        0.225
      ]
    },
    "center": [
      -0.075,
      0.105,
      0.21
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.015,
    "pupilShape": "VerticalSlit",
    "irisHex": "#8ef538",
    "eyelidHex": "#3b2c1e",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#8ef538",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.075,
        0.09,
        0.195
      ],
      "max": [
        0.105,
        0.12,
        0.225
      ]
    },
    "center": [
      0.09,
      0.105,
      0.21
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.015,
    "pupilShape": "VerticalSlit",
    "irisHex": "#8ef538",
    "eyelidHex": "#3b2c1e",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#8ef538",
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


export const ITEM_ID = 'c2_mon_shrieking_abyss_mandrake';
export const PACK_ID = 'pack_c2_monsters_isekai_ecology';
export const VOXEL_SIZE_M = 0.015;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: 0.72,
  nightGlow: 0.55,
  moodTint: 'predator_gold',
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.105, 0.06, 0.18]),
      max: Object.freeze([-0.045, 0.15, 0.24]),
    }),
    center: Object.freeze([-0.075, 0.105, 0.2175]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.015,
    pupilShape: 'VerticalSlit',
    irisHex: 0x8ef538,
    eyelidHex: 0x3b2c1e,
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.06, 0.06, 0.18]),
      max: Object.freeze([0.12, 0.15, 0.24]),
    }),
    center: Object.freeze([0.09, 0.105, 0.2175]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.015,
    pupilShape: 'VerticalSlit',
    irisHex: 0x8ef538,
    eyelidHex: 0x3b2c1e,
    nocturnal: true,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const motionProfile = Object.freeze({
  intelligenceTier: 'Medium',
  attackStyle: 'club_overhead',
  canonicalAttackStyle: 'root_tendril_slam',
  emergentActions: Object.freeze(['sun_bask', 'doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  archetype: 'biped',
  idle: 'guard',
  strideHz: 1.38,
  crestLag: 0.35,
  breathHz: 0.44,
  breath: 0.008,
  sway: 0.064,
  counter: 0.088,
  tailLag: 0.48,
  curiosity: 0.16,
  windup: 0.42,
  strike: 0.19,
  recovery: 0.48,
});

export const availableActions = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'prowl',
  'backstep',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Root-foot pivots sit at y = 5 voxels (0.075m); splayed root soles rest flat at y = 0.
export const motionFit = Object.freeze({
  version: 1,
  preset: 'humanoid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 2 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 2 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([]),
});

const PALETTE = Object.freeze({
  barkBase: 0x5c4632,
  barkWarm: 0x785c42,
  barkDark: 0x3b2c20,
  barkGroove: 0x291e16,
  sapVein: 0x7b3db8,
  sapGlow: 0xb46ef0,
  mossPatch: 0x3a6136,
  mossBright: 0x57874b,
  leafDeep: 0x1e4d3a,
  leafMid: 0x2c7858,
  leafGlow: 0x5ce0a8,
  leafTipViolet: 0x9f5ce6,
  eyeHollow: 0x120a18,
  eyeGlow: 0xe68aff,
  woodTooth: 0xd9cca8,
  gum: 0x421a4f,
  palate: 0x592266,
  tongue: 0x993d8c,
  rootClaw: 0x302218,
});

function barkHash(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Bulbous lower taproot pelvis loft along Z
const pelvisProfile = axialProfile([
  [-11, 23.0, 4.2, 3.8],
  [-7, 23.8, 9.2, 7.2],
  [0, 24.4, 11.4, 8.2],
  [7, 23.8, 9.6, 7.2],
  [11, 23.0, 4.4, 3.8],
]);

// Gnarled woody root-stalk torso loft along Z (leaning subtly forward)
const torsoProfile = axialProfile([
  [-12, 33.5, 4.5, 4.4],
  [-7, 35.0, 10.6, 8.8],
  [0, 36.2, 12.6, 10.0],
  [7, 35.8, 10.8, 9.0],
  [12, 34.4, 5.2, 4.8],
]);

// Broad shrieking mandrake head loft along Z (+Z wide gaping snout/mouth)
const headProfile = axialProfile([
  [-9, 46.5, 5.4, 5.2],
  [-4, 48.0, 10.4, 8.8],
  [2, 48.6, 12.2, 9.6],
  [8, 48.2, 11.4, 8.8],
  [14, 47.4, 9.2, 7.2],
  [17, 46.8, 6.2, 5.0],
]);

function shadeBark(x, y, z, v, u) {
  const n = barkHash(x + 5, y + 13, z + 29);
  // Twisted vertical root-bark ridges and abyssal sap fissures
  const ridge = Math.sin(x * 0.55 + y * 0.25 + z * 0.35);
  if (ridge > 0.86 && n > 0.62) return PALETTE.sapGlow;
  if (ridge > 0.72 && n > 0.50) return PALETTE.sapVein;
  if (v > 0.52 && n > 0.70) return PALETTE.mossPatch;
  if (v > 0.68 && n > 0.82) return PALETTE.mossBright;
  if (ridge < -0.58) return PALETTE.barkGroove;
  if (Math.abs(u) > 0.72 && n < 0.35) return PALETTE.barkDark;
  return n < 0.36 ? PALETTE.barkWarm : PALETTE.barkBase;
}

function buildTendrilArm(part, s, side) {
  const sh = [s * 12, 39, 1];
  const elbow = [s * 17, 29, 4];
  const wrist = [s * 16, 19, 10];
  const xLo = s < 0 ? -24 : 8;
  const xHi = s < 0 ? -8 : 24;

  part(`arm_${side}_upper`, 'torso', sh, [xLo, 25, -4], [xHi, 43, 9], ({ rod }) => {
    rod([[...sh, 3.6], [s * 15, 34, 2.5, 3.1], [...elbow, 2.7]], PALETTE.barkBase);
    rod([[s * 13.5, 36, 2.5, 1.4], [s * 16.5, 31, 4.5, 1.1]], PALETTE.sapVein);
  });

  part(`arm_${side}_lower`, `arm_${side}_upper`, elbow, [xLo, 14, 0], [xHi, 33, 18], ({ rod }) => {
    rod([[...elbow, 2.6], [s * 17, 24, 7, 2.3], [...wrist, 2.0]], PALETTE.barkDark);
    // Three gnarled claw-tendril root fingers
    for (const [dx, dy, dz] of [[-2.5, -3.0, 5.5], [0, -3.5, 6.8], [2.5, -2.8, 5.2]]) {
      rod(
        [
          [...wrist, 1.3],
          [wrist[0] + dx, wrist[1] + dy, wrist[2] + dz, 0.8],
        ],
        PALETTE.rootClaw,
      );
    }
  });
}

function buildRootLeg(part, s, side) {
  const hip = [s * 7, 21, 0];
  const knee = [s * 8, 12, 1];
  const ankle = [s * 8, 5, 0];
  const xLo = s < 0 ? -16 : 2;
  const xHi = s < 0 ? -2 : 16;

  part(`leg_${side}_upper`, 'pelvis', hip, [xLo, 10, -6], [xHi, 25, 7], ({ rod }) => {
    rod([[...hip, 4.4], [s * 7.5, 16.5, 0.5, 3.6], [...knee, 3.1]], PALETTE.barkBase);
    rod([[s * 6.5, 19, 1.5, 1.5], [s * 8.0, 14, 2.0, 1.1]], PALETTE.mossPatch);
  });

  // Lower root-shin stops cleanly at y >= 5 so distal leg never penetrates floor
  part(`leg_${side}_lower`, `leg_${side}_upper`, knee, [xLo, 5, -5], [xHi, 15, 6], ({ rod }) => {
    rod([[...knee, 3.0], [ankle[0], 6.4, ankle[2], 2.5]], PALETTE.barkDark);
  });

  // Splayed gnarled root-foot resting flat on y = 0
  part(`foot_${side}`, `leg_${side}_lower`, ankle, [xLo, 0, -7], [xHi, 8, 10], ({ rod, point }) => {
    rod([[...ankle, 2.6], [ankle[0], 2.4, ankle[2] + 1, 2.8]], PALETTE.barkDark);
    // Flat basal root sole at y = 0..2
    for (let y = 0; y <= 2; y++) {
      for (let dx = -3; dx <= 3; dx++) {
        for (let dz = -2; dz <= 4; dz++) {
          point(ankle[0] + dx, y, ankle[2] + dz, y === 0 ? PALETTE.barkGroove : PALETTE.barkDark);
        }
      }
    }
    // Three forward root-toes and one rear stabilizing taproot spur at y = 0..1
    for (const [dx, len] of [[-3.2, 7.5], [0, 8.8], [3.2, 7.5]]) {
      rod(
        [
          [ankle[0] + dx * 0.4, 2.0, ankle[2] + 2, 1.4],
          [ankle[0] + dx, 0.8, ankle[2] + len, 0.9],
        ],
        PALETTE.rootClaw,
      );
    }
    rod([[ankle[0], 2.0, ankle[2] - 2, 1.3], [ankle[0], 0.8, ankle[2] - 6, 0.9]], PALETTE.rootClaw);
  });
}

function _w7b_orig_buildVisual(ctx = {}) {
  const hinge = [0, 44, 4];
  const mouth = oralSculpt(headProfile, {
    hinge,
    lip: () => 46,
    tip: 17,
    baleen: false,
    skin: shadeBark,
    gum: PALETTE.gum,
    palate: PALETTE.palate,
    tongue: PALETTE.tongue,
  });

  const model = rig(ITEM_ID, VOXEL_SIZE_M, 'biped', ctx, {
    oral: { ...mouth.meta, back: 9, tip: 15 },
    lodStep: 2,
    motionProfile,
    motionFit,
    availableActions,
  });
  _semWrapRigBones(model, (b) => b === 'crest' ? 'foliage' : 'timber', [[0x5c4632, 'timber'], [0x785c42, 'timber'], [0x3b2c20, 'timber'], [0x291e16, 'timber'], [0x7b3db8, 'emissive_rune'], [0xb46ef0, 'emissive_rune'], [0x9f5ce6, 'emissive_rune'], [0xe68aff, 'emissive_rune'], [0x3a6136, 'foliage'], [0x57874b, 'foliage'], [0x1e4d3a, 'foliage'], [0x2c7858, 'foliage'], [0x5ce0a8, 'foliage'], [0xd9cca8, 'plaster'], [0x302218, 'timber'], [0x421a4f, 'skin_living'], [0x592266, 'skin_living'], [0x993d8c, 'skin_living']], null);

function sculptorWithEyeMat(r) {
  const base = sculptor(r);
  return (name, parent, pivot, lo, hi, draw) => {
    if (name !== 'head' && name !== 'jaw') return base(name, parent, pivot, lo, hi, draw);
    const dims = lo.map((n, i) => hi[i] - n + 1);
    r.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const point = (x, y, z, color, mat = 1) => g.set(x - a, y - b, z - c, color, mat);
      const clear = (x, y, z) => g.clear(x - a, y - b, z - c);
      const rod = (nodes, color, mat = 1) => g.sculptTaperedSpine(
        nodes.map(([x, y, z, r0]) => ({ x: x - a, y: y - b, z: z - c, r: r0 })),
        { color, material: mat, stepsPerSeg: 44 },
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
  };
}

  const part = sculptorWithEyeMat(model);

  // 1. Bulbous Taproot Pelvis (main translating root child)
  part('pelvis', 'root', [0, 22, 0], [-14, 15, -13], [14, 33, 13], ({ loft, rod }) => {
    loft(pelvisProfile, -11, 11, shadeBark);
    // Hanging tangled rootlets around hip rim
    for (const [rx, rz] of [[-8, -7], [8, -7], [-10, 4], [10, 4]]) {
      rod([[rx, 22, rz, 1.6], [rx * 1.15, 17, rz * 1.1, 0.9]], PALETTE.barkGroove);
    }
  });

  // 2. Gnarled Root-Stalk Torso (socket-plugged into pelvis)
  const torsoPlug = loftSocketPlug(pelvisProfile, 0, -1, 0.25, 2);
  part('torso', 'pelvis', [0, 30, 0], [-15, 23, -14], [15, 47, 14], ({ loft, rod }) => {
    torsoPlug.draw(loft, () => PALETTE.barkDark);
    loft(torsoProfile, -12, 12, shadeBark);
    // Glowing abyssal-sap core knot embedded on chest
    rod([[0, 36, 9.5, 2.6], [0, 36, 11.2, 1.5]], PALETTE.sapGlow);
    rod([[-3.5, 34, 8.8, 1.3], [3.5, 34, 8.8, 1.3]], PALETTE.sapVein);
  });

  // 3. Shrieking Mandrake Head with Deep Oral Cavity, Woody Teeth and Glowing Hollow Eyes
  const headPlug = loftSocketPlug(headProfile, 2, -1, 0.36, 2);
  part('head', 'torso', [0, 44, 2], [-15, 37, -11], [15, 60, 19], ({ loft, rod, point, clear }) => {
    headPlug.draw(loft, () => PALETTE.barkDark);
    loft(headProfile, -9, 17, (x, y, z, v, u, depth) => {
      const col = mouth.upper(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.throat || col === mouth.meta.palate || col === mouth.meta.gum) {
        return shadeBark(x, y, z, v, u, depth);
      }
      return col;
    });
    mouth.dentition({ point }, true);
    // Interior-only sealed throat bulkhead at z = 4 inside bulbous mandrake cranium
    for (let x = -2; x <= 2; x++) {
      for (let y = 42; y <= 46; y++) point(x, y, 4, mouth.meta.throat);
    }
    // Interior-only vaulted palate roof across oral scan zone z=11..12
    for (let z = 11; z <= 12; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const roofY = ax <= 1 ? 49 : 47;
        for (let y = 43; y < roofY; y++) clear(x, y, z);
        if (ax === 0) {
          point(0, roofY, z, PALETTE.palate);
          point(0, roofY + 1, z, PALETTE.barkDark);
        } else {
          for (let y = roofY; y <= 49; y++) point(x, y, z, PALETTE.barkDark);
        }
      }
    }
    for (let z = 10; z <= 15; z++) {
      clear(0, 44, z);
      clear(0, 45, z);
    }

    // Gnarled furrowed brow and glowing violet-magenta abyssal eyes
    for (const s of [-1, 1]) {
      rod([[s * 5.0, 52.8, 12.0, 2.0], [s * 8.5, 51.6, 9.5, 1.6]], PALETTE.barkDark);
      rod([[s * 5.5, 50.2, 13.0, 1.8], [s * 6.5, 50.2, 12.2, 1.5]], PALETTE.eyeHollow, 'eyelid_skin');
      for (let dx = 4; dx <= 7; dx++) {
        for (let dz = 14; dz <= 17; dz++) {
          point(s * dx, 52, dz, PALETTE.barkDark, 'eyelid_skin');
          point(s * dx, 53, dz, PALETTE.barkDark, 'eyelid_skin');
          point(s * dx, 48, dz, PALETTE.eyeHollow, 'eyelid_skin');
        }
      }
      for (let dx = 5; dx <= 6; dx++) {
        for (let dy = 50; dy <= 51; dy++) {
          point(s * dx, dy, 15, PALETTE.eyeGlow, 'eye_cornea');
          point(s * dx, dy, 16, PALETTE.eyeGlow, 'eye_cornea');
        }
      }
    }
  });

  // 4. Articulated Lower Root-Jaw (`jaw`) with Condyle Plug, Tongue, and Woody Lower Teeth
  part('jaw', 'head', hinge, [-13, 37, 0], [13, 49, 18], ({ loft, rod, point, clear }) => {
    // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
    rod([[-3.432, 44, 4, 3.5], [3.432, 44, 4, 3.5]], PALETTE.barkDark);
    const mandible = (z) => {
      const [cy, w, h] = headProfile(z);
      return [cy - 1.5, w * 0.96, h + 1.5];
    };
    loft(mandible, 4, 17, (x, y, z, v, u, depth) => {
      const col = mouth.lower(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.tongue || col === mouth.meta.gum || col === mouth.meta.throat) {
        return shadeBark(x, y, z, v, u, depth);
      }
      return col;
    });
    mouth.dentition({ point }, false);
    // Interior-only recessed lower tongue trough across oral scan zone z=11..12
    for (let z = 11; z <= 12; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const troughY = ax <= 1 ? 42 : 44;
        for (let y = troughY + 1; y <= 48; y++) clear(x, y, z);
        point(x, 40, z, PALETTE.barkDark);
        point(x, 41, z, PALETTE.barkDark);
        if (ax === 0) {
          point(0, troughY, z, PALETTE.tongue);
        } else {
          for (let y = 42; y <= troughY; y++) point(x, y, z, PALETTE.barkDark);
        }
      }
    }
    point(0, 42, 13, PALETTE.barkDark);
  });

  // 5. Bioluminescent Abyssal Leaf Crown (`crest`, radiating rosette atop head)
  part('crest', 'head', [0, 55, 1], [-18, 52, -16], [18, 70, 16], ({ rod }) => {
    // Central woody crown stem & glowing bud
    rod([[0, 53.5, 1, 3.2], [0, 59.0, 1, 2.4]], PALETTE.leafDeep);
    rod([[0, 59.0, 1, 2.0], [0, 65.5, 1, 1.2]], PALETTE.leafTipViolet);

    // Six broad arching abyssal mandrake leaves fanning around the crown
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 + 0.25;
      const cx = Math.cos(a);
      const cz = Math.sin(a);
      rod(
        [
          [cx * 2.5, 56.5, 1 + cz * 2.5, 2.4],
          [cx * 8.5, 62.5, 1 + cz * 8.5, 2.6],
          [cx * 14.5, 65.5, 1 + cz * 14.5, 1.7],
        ],
        i % 2 === 0 ? PALETTE.leafMid : PALETTE.leafDeep,
      );
      rod(
        [
          [cx * 11.0, 64.0, 1 + cz * 11.0, 1.6],
          [cx * 16.0, 66.5, 1 + cz * 16.0, 1.0],
        ],
        i % 2 === 0 ? PALETTE.leafGlow : PALETTE.leafTipViolet,
      );
    }
  });

  // 6. Tendril Arms and Grounded Root Legs
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    buildTendrilArm(part, s, side);
    buildRootLeg(part, s, side);
  }

  const handle = model.complete();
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

function _w7b_orig_build(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.35, y: 0, z: -0.28 }),
  max: Object.freeze({ x: 0.35, y: 1.04, z: 0.30 }),
});

const DEFAULT_COLLIDER = Object.freeze({
  type: 'capsule',
  radius: 0.32,
  height: 1.02,
  center: Object.freeze({ x: 0, y: 0.51, z: 0 }),
});

function _w7b_orig_createInstance() {
  return new ArticulatedCreatureSculptBase({
    id: ITEM_ID,
    name: '深渊尖啸曼德拉草',
    nameEn: 'Shrieking Abyss Mandrake',
    lore: '扎根深渊腐殖岩缝的魔化根茎怪，顶生荧光深渊叶冠，拔土现身时大张深紫木齿巨口发出震慑心神的尖啸，须根双臂可抽打缠绕猎物。',
    icon: `icon_${ITEM_ID}`,
    tags: ['monster', 'plant', 'mandrake', 'abyss', 'shrieker', 'biped'],
    rigCategory: 'biped',
    voxelSize: VOXEL_SIZE_M,
    buildRigFn() {
      return buildVisual({ lodLevel: 0 });
    },
    animateRigFn(handle, animState = 'idle', elapsed = 0) {
      if (handle && typeof handle.animate === 'function') {
        handle.animate(elapsed, animState);
      }
    },
  });
}

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  id: ITEM_ID,
  i18nKey: `pack.monsters.${ITEM_ID}.name`,
  i18nLoreKey: `pack.monsters.${ITEM_ID}.lore`,
  name: '深渊尖啸曼德拉草',
  nameEn: 'Shrieking Abyss Mandrake',
  lore: '扎根深渊腐殖岩缝的魔化根茎怪，顶生荧光深渊叶冠，拔土现身时大张深紫木齿巨口发出震慑心神的尖啸，须根双臂可抽打缠绕猎物。',
  category: 'monster',
  domain: 'monsters',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'monster',
    'plant',
    'mandrake',
    'abyss',
    'shrieker',
    'biped',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: Object.freeze([DEFAULT_COLLIDER]),
  motionProfile,
  motionFit,
  availableActions,
  creatureMeta: Object.freeze({
    rigCategory: 'biped',
    sizeTier: 'small_fauna',
    voxelSizeMeters: VOXEL_SIZE_M,
    plainNamingVerified: true,
    animateStates: availableActions,
  }),
  motionProfile,
  motionFit,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  createInstance,
  buildVisual,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
