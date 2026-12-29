/**
 * @file src/content/packs/monsters/b6_p2_crimson_miasma_carrion_roc.js
 * S5 Phase 2 (Wave P2F05 / Seat neon02) standalone V3.2 giant raptor module:
 * `c2_mon_crimson_miasma_carrion_roc` (pack_c2_monsters_isekai_ecology).
 *
 * V3.2 four-segment folded-wing giant raptor craft:
 * - Four-segment articulated folded wings (`wing_{L,R}_shoulder` -> `_inner` ->
 *   `_wrist` -> `_tip`) with continuous chord-filled camber panels sharing each
 *   Z-hinge line, layered crimson dark coverts, and miasma-violet primary tips.
 * - Continuous `axialProfile` + `loft` + `loftSocketPlug` avian torso, hunched
 *   vulture-roc neck (`neck_0` -> `neck_1`), hooked iron-bone raptor beak with
 *   `oralSculpt` oral cavity and articulated lower beak `jaw` (`oral: mouth.meta`),
 *   plus 3-segment fanned tail plumage (`tail_0..2`).
 * - Bipedal raptor legs (`leg_{L,R}_upper` -> `_lower` -> `foot_{L,R}`) with
 *   calibrated `motionFit: { preset: 'avian', contacts: ['L', 'R'] }` grounded
 *   cleanly at `y = 0` on both LOD0 and LOD1.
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
  clade: "bird_raptor",
  archetype: "avian_percher_and_raptor",
  intelligenceTier: "Low",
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
      eyelidHex: "#4a3c30",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.25,
      eyeGlowHex: "#f2b632",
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
        -0.176,
        0.044,
        0.242
      ],
      "max": [
        -0.154,
        0.088,
        0.286
      ]
    },
    "center": [
      -0.165,
      0.066,
      0.264
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.022,
    "pupilShape": "Round",
    "irisHex": "#f5a623",
    "eyelidHex": "#4a3533",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.176,
        0.044,
        0.242
      ],
      "max": [
        0.198,
        0.088,
        0.286
      ]
    },
    "center": [
      0.187,
      0.066,
      0.264
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.022,
    "pupilShape": "Round",
    "irisHex": "#f5a623",
    "eyelidHex": "#4a3533",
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


export const ITEM_ID = 'c2_mon_crimson_miasma_carrion_roc';
export const PACK_ID = 'pack_c2_monsters_isekai_ecology';
export const VOXEL_SIZE_M = 0.022;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: 0.3,
  nightGlow: 0.15,
  moodTint: 'natural_amber',
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.176, 0.022, 0.198]),
      max: Object.freeze([-0.132, 0.132, 0.33]),
    }),
    center: Object.freeze([-0.154, 0.066, 0.264]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.022,
    pupilShape: 'Round',
    irisHex: 0xf5a623,
    eyelidHex: 0x4a3533,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.154, 0.022, 0.198]),
      max: Object.freeze([0.198, 0.132, 0.33]),
    }),
    center: Object.freeze([0.176, 0.066, 0.264]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.022,
    pupilShape: 'Round',
    irisHex: 0xf5a623,
    eyelidHex: 0x4a3533,
    nocturnal: false,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const motionProfile = Object.freeze({
  intelligenceTier: 'Low',
  attackStyle: 'raptor_talon_dive',
  emergentActions: Object.freeze(['preen', 'sun_bask', 'doze', 'sleep', 'flee_panic']),
  anatomicalPreset: 'avian',
  bendSign: -1,
  wingBind: 'spread',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  archetype: 'avian_winged',
  idle: 'perch',
  strideHz: 1.24,
  wingLag: 0.62,
  glideRatio: 0.56,
  tailLag: 0.68,
  crestLag: 0.25,
  breathHz: 0.36,
  breath: 0.011,
  sway: 0.046,
  counter: 0.058,
  curiosity: 0.14,
  windup: 0.56,
  strike: 0.20,
  recovery: 0.62,
});

export const availableActions = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'prowl',
  'backstep',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_wing_gust',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Foot pivots sit at y = 7 voxels (0.154m); flat raptor talon soles sit at global y = 0.
export const motionFit = Object.freeze({
  version: 1,
  preset: 'avian',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, -7 * VOXEL_SIZE_M, 4 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, -7 * VOXEL_SIZE_M, 4 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([]),
});

const PALETTE = Object.freeze({
  plumeDark: 0x3b1824,
  plumeCrimson: 0x7e1f2d,
  plumeRust: 0xa33238,
  plumeRuff: 0x5c2434,
  plumeBreast: 0x59212c,
  miasmaDeep: 0x4c1d63,
  miasmaTip: 0x8f3cb8,
  miasmaGlow: 0xc26ce6,
  skinBare: 0x9c3d46,
  skinWrinkle: 0x6b2530,
  beakBase: 0x4a3d42,
  beakIron: 0x2b252a,
  beakHook: 0x1a171c,
  eyeAmber: 0xf7b933,
  eyePupil: 0x140d12,
  legScale: 0x6f5a46,
  legDark: 0x47382c,
  talonIvory: 0x221d20,
  talonTip: 0x3d353a,
  wingSpar: 0x4b1b26,
  gum: 0x2e2420,
  palate: 0x8f3445,
  tongue: 0xc95566,
});

// Continuous raptor spine from tail fan tip (-86) through keeled breast to hooked beak tip (+94).
const rocProfile = axialProfile([
  [-86, 41, 3.0, 1.4],
  [-68, 43, 6.2, 2.4],
  [-48, 46, 7.6, 4.2],
  [-28, 49, 10.2, 9.4],
  [-12, 51, 13.8, 13.6],
  [4, 54, 16.4, 16.8],
  [20, 58, 17.6, 18.2],
  [33, 64, 13.0, 13.8],
  [46, 74, 8.8, 9.6],
  [58, 83, 8.2, 8.8],
  [66, 86, 9.6, 9.6],
  [76, 85, 8.4, 8.0],
  [85, 82, 5.8, 5.6],
  [91, 79, 3.6, 3.8],
  [94, 77, 2.2, 2.6],
]);

function shadeRocBody(x, y, z, v, u) {
  // Hooked iron-bone raptor beak for z >= 76
  if (z >= 76) {
    if (z >= 88) return PALETTE.beakHook;
    return v > 0.35 ? PALETTE.beakIron : PALETTE.beakBase;
  }
  // Bare wrinkled crimson carrion head & upper neck
  if (z >= 52 && z < 76) {
    return Math.floor((z + y) / 3) % 2 === 0 ? PALETTE.skinBare : PALETTE.skinWrinkle;
  }
  // Shaggy carrion ruff collar around lower neck base
  if (z >= 26 && z < 52) {
    if (v > 0.35 && Math.abs(u) > 0.4) return PALETTE.miasmaDeep;
    return Math.floor((x + z) / 3) % 2 === 0 ? PALETTE.plumeRuff : PALETTE.plumeCrimson;
  }
  // Tail plumage fading into miasma-violet feather tips
  if (z <= -36) {
    if (z <= -72) return PALETTE.miasmaTip;
    if (z <= -54) return Math.abs(u) > 0.55 ? PALETTE.miasmaDeep : PALETTE.plumeDark;
    return PALETTE.plumeCrimson;
  }
  // Keeled breast and dark crimson back feathers
  if (v < -0.45) return Math.floor(z / 5) % 2 === 0 ? PALETTE.plumeBreast : PALETTE.plumeDark;
  if (v > 0.72 && Math.abs(u) < 0.35) return PALETTE.plumeDark;
  return Math.floor((y + z * 0.5) / 5) % 3 === 0 ? PALETTE.plumeRust : PALETTE.plumeCrimson;
}

function buildFourFoldRaptorWing(part, s, side) {
  const names = ['shoulder', 'inner', 'wrist', 'tip'];
  const cuts = [14, 34, 58, 82, 108];
  const chordAt = (u, along) =>
    Math.floor(
      Math.min(
        13 + 1.2 * (u - 14),
        5 + Math.pow(Math.max(0.02, 1 - (u - 14) / 98), 0.55) * (46 - 8 * Math.sin(Math.PI * along)),
      ),
    );
  const ridge = (u) => 66 + Math.round(9 * Math.sin((u - 14) * 0.038));
  const edge = (u) => 22 + Math.round(7 * Math.sin((u - 14) * 0.040) - 0.19 * (u - 14));

  for (let i = 0; i < 4; i++) {
    const start = cuts[i];
    const end = cuts[i + 1];
    const bonePrefix = `wing_${side}_`;
    const parent = i === 0 ? 'torso' : `${bonePrefix}${names[i - 1]}`;
    const xLo = s < 0 ? -end - 1 : start - 1;
    const xHi = s < 0 ? 1 - start : end + 1;

    part(
      `${bonePrefix}${names[i]}`,
      parent,
      [s * start, ridge(start), edge(start)],
      [xLo, 42, -40],
      [xHi, 84, 34],
      ({ point, rod }) => {
        // Fill every chord across the span with shared Z-hinge lines and layered wing plumage
        for (let u = start - 1; u <= end; u++) {
          const along = (u - start) / (end - start);
          const chord = chordAt(u, along);
          const top = ridge(u);
          const front = edge(u);
          let previous = top;
          // Slotted outer primary pinion feather notches on wing tip
          const pinionNotch = i === 3 && (u % 4 === 0) ? 4 : 0;
          const effChord = Math.max(4, chord - pinionNotch);

          for (let z = 0; z <= effChord; z++) {
            const camber = Math.max(0, Math.sin(Math.PI * along));
            const y = top - camber * (4.2 * (z / effChord) + 2.6 * Math.sin((Math.PI * z) / effChord));
            const ratio = z / effChord;
            const tint =
              z < 4
                ? PALETTE.plumeRust
                : ratio > 0.80
                  ? (i >= 2 ? PALETTE.miasmaGlow : PALETTE.miasmaTip)
                  : ratio > 0.56
                    ? PALETTE.miasmaDeep
                    : ratio > 0.30
                      ? PALETTE.plumeCrimson
                      : PALETTE.plumeDark;
            const next = Math.round(y);
            for (let j = Math.min(previous, next) - 1; j <= Math.max(previous, next); j++) {
              point(s * u, j, front - z, tint);
            }
            previous = next;
          }
        }
        // Leading feathered wing spar
        rod(
          [
            [s * start, ridge(start), edge(start), 2.8],
            [s * end, ridge(end), edge(end), 1.5],
          ],
          PALETTE.wingSpar,
        );
        // Secondary covert quill shaft along each hinge
        const reach = chordAt(start, 0);
        rod(
          [
            [s * start, ridge(start), edge(start), 1.9],
            [s * (start + 2), ridge(start) - 1, edge(start) - reach + 5, 1.0],
          ],
          PALETTE.plumeDark,
        );
      },
    );
  }
}

function buildRaptorLeg(part, s, side) {
  const hip = [s * 11, 46, -4];
  const knee = [s * 13, 25, -10];
  const ankle = [s * 13, 7, -4];
  const xLo = s < 0 ? -24 : 3;
  const xHi = s < 0 ? -3 : 24;

  // Feathered upper drumstick thigh
  part(`leg_${side}_upper`, 'pelvis', hip, [xLo, 20, -18], [xHi, 54, 6], ({ rod }) => {
    rod([[...hip, 6.4], [s * 12, 36, -7, 5.2], [...knee, 3.8]], PALETTE.plumeDark);
    rod([[s * 12, 42, -2, 4.4], [s * 13, 30, -8, 3.4]], PALETTE.plumeCrimson);
  });

  // Scaly avian tarsometatarsus stopping cleanly at y >= 7 (zero ground penetration)
  part(`leg_${side}_lower`, `leg_${side}_upper`, knee, [xLo, 7, -15], [xHi, 30, 2], ({ rod }) => {
    rod([[...knee, 3.4], [ankle[0], 8.8, ankle[2], 2.8]], PALETTE.legScale);
    rod([[...knee, 2.2], [s * 13, 16, -7, 2.0]], PALETTE.legDark);
  });

  // Grounded 4-talon raptor foot resting flat on y = 0
  part(`foot_${side}`, `leg_${side}_lower`, ankle, [xLo, 0, -16], [xHi, 11, 14], ({ rod, point }) => {
    rod([[...ankle, 2.8], [ankle[0], 3.0, ankle[2] + 2, 3.0]], PALETTE.legScale);
    // Flat central plantar pad at y = 0..2
    for (let y = 0; y <= 2; y++) {
      for (let dx = -3; dx <= 3; dx++) {
        for (let dz = -2; dz <= 4; dz++) {
          point(ankle[0] + dx, y, ankle[2] + dz, y === 0 ? PALETTE.legDark : PALETTE.legScale);
        }
      }
    }
    // Three forward-splayed raptor toes with curved talons at y = 0..1
    for (const [dx, len] of [[-4, 10], [0, 13], [4, 10]]) {
      rod(
        [
          [ankle[0] + dx * 0.4, 2.4, ankle[2] + 3, 1.5],
          [ankle[0] + dx, 1.4, ankle[2] + len - 2, 1.3],
        ],
        PALETTE.legScale,
      );
      rod(
        [
          [ankle[0] + dx, 1.4, ankle[2] + len - 2, 1.2],
          [ankle[0] + dx * 1.15, 0.5, ankle[2] + len + 2, 0.9],
        ],
        PALETTE.talonIvory,
      );
    }
    // Rear grasping hallux talon
    rod(
      [
        [ankle[0], 2.4, ankle[2] - 2, 1.4],
        [ankle[0], 0.8, ankle[2] - 8, 1.0],
      ],
      PALETTE.talonTip,
    );
  });
}

function _w7b_orig_buildVisual(ctx = {}) {
  const hinge = [0, 81, 69];
  const mouth = oralSculpt(rocProfile, {
    hinge,
    lip: (z) => Math.round(82.5 - Math.max(0, z - 69) * 0.22),
    tip: 93,
    baleen: false,
    skin: shadeRocBody,
    gum: PALETTE.gum,
    palate: PALETTE.palate,
    tongue: PALETTE.tongue,
  });

  const model = rig(ITEM_ID, VOXEL_SIZE_M, 'winged_drake', ctx, {
    oral: { ...mouth.meta, back: 74, tip: 80 },
    limits: {
      tail_1: { rx: [-0.16, 0.16], ry: [-0.2, 0.2], rz: [-0.12, 0.12] },
    },
    lodStep: 2,
    motionProfile,
    motionFit,
    availableActions,
  });


  const _origBone = model.bone.bind(model);
  model.bone = (bName, parent, origin, dims, anchor, sculptFn) =>
    typeof sculptFn !== 'function' ? _origBone(bName, parent, origin, dims, anchor, sculptFn) : _origBone(bName, parent, origin, dims, anchor, (g, ...rest) => {
      const bn = String(bName || '');

const _I6W12_SEM_PAL = [[0x3b1824, 'feather'], [0x7e1f2d, 'feather'], [0xa33238, 'feather'], [0x5c2434, 'feather'], [0x59212c, 'feather'], [0x4b1b26, 'feather'], [0x4c1d63, 'feather'], [0x8f3cb8, 'emissive_rune'], [0xc26ce6, 'emissive_rune'], [0x9c3d46, 'skin_living'], [0x6b2530, 'skin_living'], [0x4a3d42, 'plaster'], [0x2b252a, 'plaster'], [0x1a171c, 'plaster'], [0x6f5a46, 'scale'], [0x47382c, 'scale'], [0x221d20, 'plaster'], [0x3d353a, 'plaster'], [0x2e2420, 'skin_living'], [0x8f3445, 'skin_living'], [0xc95566, 'skin_living']];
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
      const primary = /beak|talon|claw|foot/.test(bn) ? 'plaster' : /head|jaw/.test(bn) ? 'skin_living' : 'feather';
      g.materialKeys = [primary];
      g._matIndexByKey = new Map([[primary, 1]]);
      const out = sculptFn(g, ...rest);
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

function sculptorWithEyeMat(r) {
  const base = sculptor(r);
  return (name, parent, pivot, lo, hi, draw) => {
    if (name !== 'head') return base(name, parent, pivot, lo, hi, draw);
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

  // 1. Continuous Raptor Spine (pelvis, keeled torso, dual-segment hunched neck, 3-segment fan tail)
  const spineChain = [
    ['pelvis', 'root', -28, -1, -14],
    ['torso', 'pelvis', 0, 32, 0],
    ['neck_0', 'torso', 33, 47, 33],
    ['neck_1', 'neck_0', 48, 61, 48],
    ['tail_0', 'pelvis', -48, -29, -29],
    ['tail_1', 'tail_0', -86, -49, -49],
  ];

  for (const [name, parent, from, to, pivot] of spineChain) {
    const isTail = name.startsWith('tail');
    const plug =
      parent === 'root'
        ? null
        : loftSocketPlug(rocProfile, pivot, isTail ? 1 : -1, isTail ? 0.40 : name === 'torso' ? 0.24 : 0.36);
    const pivotY = Math.round(rocProfile(pivot)[0]);
    const zLo = Math.min(from - 6, plug?.from ?? from);
    const zHi = Math.max(to + 10, plug?.to ?? to);
    const xSpan = isTail ? 24 : 20;

    part(name, parent, [0, pivotY, pivot], [-xSpan, 30, zLo], [xSpan, 100, zHi], ({ loft, rod, point }) => {
      plug?.draw(loft, () => PALETTE.plumeDark);
      if (isTail) {
        const [cy, w, h] = rocProfile(pivot);
        const rad = Math.max(5.0, Math.min(w, h) + 1.2);
        rod([[0, cy, pivot - 3, rad], [0, cy, pivot + 9, rad * 0.95]], PALETTE.plumeDark);
        if (name === 'tail_0') {
          const [cyEnd] = rocProfile(-49);
          rod([[0, cyEnd, -50, 5.2], [0, cyEnd, -41, 5.4]], PALETTE.plumeDark);
        }
      }
      loft(rocProfile, from, to, shadeRocBody);

      if (name === 'pelvis') {
        const [cyF, rxF, ryF] = rocProfile(to);
        for (let step = 1; step <= 4; step++) {
          const zc = to + step;
          const sc = Math.sqrt(Math.max(0.08, 1 - (step / 4.4) ** 2));
          const rrx = Math.max(1, rxF * sc);
          const rry = Math.max(1, ryF * sc);
          for (let dx = -Math.ceil(rrx); dx <= Math.ceil(rrx); dx++) {
            for (let dy = -Math.ceil(rry); dy <= Math.ceil(rry); dy++) {
              if ((dx / rrx) ** 2 + (dy / rry) ** 2 <= 1.0) {
                point(dx, Math.round(cyF + dy), zc, PALETTE.plumeDark);
              }
            }
          }
        }
      }

      // Ruffled carrion feather hackles around lower neck and shoulders
      if (name === 'torso' || name === 'neck_0') {
        for (let z = Math.max(20, from); z < Math.min(44, to); z += 6) {
          const [cy, rx, ry] = rocProfile(z);
          for (const s of [-1, 1]) {
            rod(
              [
                [s * (rx - 2), cy + ry * 0.4, z, 2.2],
                [s * (rx + 3), cy + ry * 0.8, z - 5, 1.1],
              ],
              PALETTE.plumeRuff,
            );
          }
        }
      }

      // Layered fan-tail rectrices spreading outward across merged `tail_1`
      if (name === 'tail_1') {
        for (const [fanBaseZ, fanTipZ, spread] of [[-50, -68, 12], [-69, -86, 20]]) {
          for (const frac of [-1, -0.5, 0, 0.5, 1]) {
            rod(
              [
                [frac * (spread * 0.45), 44, fanBaseZ, 2.0],
                [frac * spread, 41, fanTipZ, 1.3],
              ],
              Math.abs(frac) > 0.6 ? PALETTE.miasmaTip : PALETTE.plumeCrimson,
            );
          }
        }
      }
    });
  }

  // 2. Carrion Roc Head with Hooked Iron-Bone Beak, Miasma Crest, Eyes and Interior-Only Oral Cavity
  part('head', 'neck_1', [0, 84, 62], [-14, 70, 48], [14, 102, 98], ({ loft, rod, point, clear }) => {
    loftSocketPlug(rocProfile, 62, -1, 0.44).draw(loft, PALETTE.skinWrinkle);
    rod([[0, 84, 62, 7.6], [0, 83, 61, 6.8]], PALETTE.skinWrinkle);
    for (let z = 57; z <= 63; z++) {
      for (let dx = -7; dx <= 7; dx++) {
        for (let dy = -7; dy <= 7; dy++) {
          if (dx * dx + dy * dy <= 52) point(dx, 83 + dy, z, PALETTE.skinWrinkle, 'feather');
        }
      }
    }
    const lipAt = (z) => Math.round(82.5 - Math.max(0, z - 69) * 0.22);
    loft(rocProfile, 62, 94, (x, y, z, v, u) => {
      if (z >= 75 && y < lipAt(z)) return null;
      if (z >= 76 && z <= 77 && Math.abs(x) <= 1 && y < 83) return null;
      return shadeRocBody(x, y, z, v, u);
    });
    // Strictly enclosed interior throat bulkhead (z = 69..74) + interior-only vaulted palate (z = 76..77)
    for (let z = 69; z <= 74; z++) {
      for (let x = -2; x <= 2; x++) {
        for (let y = 79; y <= 83; y++) point(x, y, z, mouth.meta.throat);
      }
    }
    for (let z = 76; z <= 77; z++) {
      point(0, 83, z, PALETTE.palate);
      for (const sx of [-1, 1]) point(sx, 83, z, PALETTE.beakBase);
      for (const sx of [-2, 2]) point(sx, 81, z, PALETTE.beakBase);
    }

    // Sharp downward-hooked raptor beak tip overhanging past z = 94
    rod(
      [
        [0, 79.0, 91.0, 2.6],
        [0, 76.5, 95.0, 1.9],
        [0, 72.5, 96.2, 1.1],
      ],
      PALETTE.beakHook,
    );

    // Swept-back miasma-plume occipital crest
    for (const s of [-1, 0, 1]) {
      rod(
        [
          [s * 3.2, 92.0, 65.0, 1.9],
          [s * 5.0, 96.5, 57.0, 1.4],
          [s * 6.2, 99.0, 50.5, 0.9],
        ],
        s === 0 ? PALETTE.miasmaGlow : PALETTE.miasmaTip,
      );
    }

    // Fierce overhanging brow ridge and piercing symmetric amber raptor eyes
    for (const s of [-1, 1]) {
      rod([[s * 7.0, 90.0, 74.0, 1.8], [s * 8.6, 89.5, 68.0, 1.5]], PALETTE.skinWrinkle);
      for (let bz = 71; bz <= 75; bz++) {
        for (let dx = 7; dx <= 8; dx++) {
          point(s * dx, 88, bz, PALETTE.skinWrinkle, 'eyelid_skin');
          point(s * dx, 89, bz, PALETTE.skinWrinkle, 'eyelid_skin');
          point(s * dx, 85, bz, PALETTE.skinWrinkle, 'eyelid_skin');
        }
      }
      // Clear forward sightline so both eyes read cleanly in +Z
      for (let bz = 76; bz <= 79; bz++) {
        for (let dy = 86; dy <= 87; dy++) {
          for (let dx = 6; dx <= 8; dx++) {
            clear(s * dx, dy, bz);
          }
        }
      }
      for (let dx = 6; dx <= 8; dx++) {
        for (let dz = 73; dz <= 75; dz++) {
          point(s * dx, 87, dz, PALETTE.eyeAmber, 'eye_cornea');
          point(s * dx, 86, dz, dx === 8 && dz === 73 ? PALETTE.eyePupil : PALETTE.eyeAmber, 'eye_cornea');
        }
      }
    }
  });

  // 3. Articulated Lower Beak (`jaw`) with Interior-Only Tongue and Condyle Plug
  part('jaw', 'head', hinge, [-10, 71, 64], [10, 85, 94], ({ loft, rod, point }) => {
    // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
    rod([[-2.887, 81, 69, 3], [2.887, 81, 69, 3]], PALETTE.skinWrinkle);
    const lipAt = (z) => Math.round(82.5 - Math.max(0, z - 69) * 0.22);
    const mandible = (z) => {
      const [cy, w, h] = rocProfile(z);
      return [cy - 1.5, w * 0.92, h + 1.5];
    };
    loft(mandible, 70, 92, (x, y, z, v, u) => {
      if (y >= lipAt(z)) return null;
      if (z >= 76 && z <= 77 && Math.abs(x) <= 1 && y > 78) return null;
      return shadeRocBody(x, y, z, v, u);
    });
    for (let z = 76; z <= 77; z++) {
      point(0, 78, z, PALETTE.tongue);
      for (const sx of [-1, 1]) point(sx, 78, z, PALETTE.beakBase);
      for (const sx of [-2, 2]) point(sx, 80, z, PALETTE.beakBase);
    }
  });

  // 4. Four-Segment Folded Raptor Wings and Bipedal Taloned Legs
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    buildFourFoldRaptorWing(part, s, side);
    buildRaptorLeg(part, s, side);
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
  min: Object.freeze({ x: -2.42, y: 0, z: -2.05 }),
  max: Object.freeze({ x: 2.42, y: 2.25, z: 2.20 }),
});

const DEFAULT_COLLIDER = Object.freeze({
  type: 'capsule',
  radius: 0.92,
  height: 2.20,
  center: Object.freeze({ x: 0, y: 1.10, z: 0 }),
});

function _w7b_orig_createInstance() {
  return new ArticulatedCreatureSculptBase({
    id: ITEM_ID,
    name: '绯红瘴气食腐巨鹏',
    nameEn: 'Crimson Miasma Carrion Roc',
    lore: '盘旋于瘴气裂谷上空的巨型食腐猛禽，展开四段折翼时绯红暗羽与瘴紫羽梢蔽日生风，铁钩巨喙与四趾利爪可撕裂重甲。',
    icon: `icon_${ITEM_ID}`,
    tags: ['monster', 'raptor', 'roc', 'carrion', 'miasma', 'winged_drake', 'avian'],
    rigCategory: 'winged_drake',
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
  name: '绯红瘴气食腐巨鹏',
  nameEn: 'Crimson Miasma Carrion Roc',
  lore: '盘旋于瘴气裂谷上空的巨型食腐猛禽，展开四段折翼时绯红暗羽与瘴紫羽梢蔽日生风，铁钩巨喙与四趾利爪可撕裂重甲。',
  category: 'monster',
  domain: 'monsters',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'monster',
    'raptor',
    'roc',
    'carrion',
    'miasma',
    'winged_drake',
    'avian',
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
    rigCategory: 'winged_drake',
    sizeTier: 'huge',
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
