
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
 * @file src/content/packs/monsters/mh_monster_ecology_parts/b6_p2_sandstone_boa.js
 * Session 5 Phase 2 - Wave P2F31 Seat neon03:
 * `c6_mhe_sandstone_boa` (packId: `pack_c6_mh_monster_ecology_parts`)
 * 砂岩土蟒 / Sandstone Burrowing Boa.
 *
 * Creature V3.2 (Skills 04 + 11 + 17) mastercraft:
 * - Desert rock-armored giant boa lofted continuously via `axialProfile` +
 *   `sculptor` + `loftSocketPlug` across ochre-sandstone scales banded with
 *   dark-umber canyon rings, layered sandstone dorsal slab plates, dune crest
 *   ridges, and grooved pale-sand ventral scales.
 * - Multi-segment flexible serpentine spine chain
 *   (`spine_0 -> spine_1 -> spine_2 -> spine_3 -> spine_4 -> tail_0 -> tail_1 -> tail_2 -> tail_3 -> rattle`)
 *   paired with an elevated striking neck (`neck_0`), wedge armored viper
 *   head (`head`), and segmented stony desert rattle (`rattle`).
 * - Wide-gaping articulated serpent jaws sculpted via `oralSculpt`
 *   (`oral: mouth.meta`), equipped with twin curved ivory venom fangs and a
 *   flickering forked crimson tongue.
 * - Strictly grounded at `y = 0` (`groundOffsetY = 0`) with serpentine
 *   `motionFit` (`preset: 'gel'`, ventral coil contact + `muzzle` and
 *   `rattle_tip` anchors).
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
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "draconic_wyrm_serpent",
  archetype: "serpentine_limbless",
  intelligenceTier: "Medium",
  dignityTier: "WildPredator",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.02,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#36382c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.6,
      eyeGlowHex: "#f2b830",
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
        -0.14,
        0.04,
        0.22
      ],
      "max": [
        -0.12,
        0.08,
        0.26
      ]
    },
    "center": [
      -0.13,
      0.06,
      0.24
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.02,
    "pupilShape": "VerticalSlit",
    "irisHex": "#f2b830",
    "eyelidHex": "#8b7355",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f2b830",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.14,
        0.04,
        0.22
      ],
      "max": [
        0.16,
        0.08,
        0.26
      ]
    },
    "center": [
      0.15,
      0.06,
      0.24
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.02,
    "pupilShape": "VerticalSlit",
    "irisHex": "#f2b830",
    "eyelidHex": "#8b7355",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f2b830",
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


export const ASSET_ID = 'c6_mhe_sandstone_boa';
export const PACK_ID = 'pack_c6_mh_monster_ecology_parts';
const VOXEL_SIZE = 0.02; // 20mm per voxel (~2.95m long, ~0.72m tall, ~0.48m wide)

/* ============================================================================
 * 1. Coherent Ochre Sandstone, Canyon Banding & Stony Rattle Palettes
 * ========================================================================== */

const SAND_OCHRE = paint('ashlar', 0xc89956);
const SAND_WARM = paint('ashlar', 0xb07c3e);
const BAND_UMBER = paint('ashlar', 0x563920);
const BAND_DARK = paint('ashlar', 0x3b2615);
const SLAB_STONE = paint('ashlar', 0x9c7b56);
const SLAB_RIDGE = paint('ashlar', 0xd8b884);
const BELLY_CREAM = paint('fur', 0xe6d4ae);
const BELLY_SEAM = paint('fur', 0xc9b288);
const RATTLE_STONE = paint('ashlar', 0xd8ccb2);
const RATTLE_CREVICE = paint('ashlar', 0x7a6a52);
const FANG_IVORY = 0xf4f0e4;
const TONGUE_CRIMSON = 0xd63646;
const EYE_AMBER_RED = 0xf27218;
const EYE_PUPIL = 0x120a08;

const ORAL_GUM = 0xa8464c;
const ORAL_PALATE = 0xc05e64;
const ORAL_TONGUE = 0xd84654;

/* ============================================================================
 * 2. Serpentine Boa Motion Profile, Ventral Contact Fit & Action Repertoire
 * ========================================================================== */

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: 0.72,
  nightGlow: 0.55,
  moodTint: 'predator_gold',
});
export const eyeProfile = EYE_PROFILE;

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.16, 0.04, 0.2]),
      max: Object.freeze([-0.12, 0.12, 0.28]),
    }),
    center: Object.freeze([-0.14, 0.06, 0.24]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.02,
    pupilShape: 'VerticalSlit',
    irisHex: 0xe04820,
    eyelidHex: 0x8b7355,
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.14, 0.04, 0.2]),
      max: Object.freeze([0.18, 0.12, 0.28]),
    }),
    center: Object.freeze([0.16, 0.06, 0.24]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.02,
    pupilShape: 'VerticalSlit',
    irisHex: 0xe04820,
    eyelidHex: 0x8b7355,
    nocturnal: true,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;


export const MOTION_PROFILE = Object.freeze({
  archetype: 'serpentine',
  idle: 'coil',
  strideHz: 1.56,
  sway: 0.11,
  lateral: 0.068,
  counter: 0.072,
  tailLag: 0.78,
  crestLag: 0.22,
  breathHz: 0.46,
  breath: 0.011,
  curiosity: 0.34,
  windup: 0.28,
  strike: 0.1,
  recovery: 0.32,
  intelligenceTier: 'Low',
  attackStyle: 'tail_whip',
  emergentActions: Object.freeze(['sun_bask', 'tail_swish', 'doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  anatomicalPreset: 'gel',
  bendSign: 1,
  eyeSockets: EYE_SOCKETS,
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'prowl',
  'swim',
  'attack_bite',
  'attack_tail_sweep',
  'attack_charge',
  'roar',
  'special',
  'hit_flinch',
  'sleep',
  'death',
]);

// Ventral scale keel rests strictly at y = 0 (spine_0 pivot at y = 8 => -8 * 0.02 = -0.16m)
const KEEL_Y_M = Number((-8 * VOXEL_SIZE).toFixed(5));
const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'gel',
  contacts: Object.freeze([
    Object.freeze({
      id: 'base',
      chain: Object.freeze(['spine_0']),
      at: Object.freeze([0, KEEL_Y_M, 0]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([
        0,
        Number((-1.0 * VOXEL_SIZE).toFixed(5)),
        Number((18 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'rattle_tip',
      bone: 'rattle',
      at: Object.freeze([
        0,
        Number((4 * VOXEL_SIZE).toFixed(5)),
        Number((-12 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

/* ============================================================================
 * 3. Continuous Sandstone Boa Axial Profile (Tail Taper -> Coiled Body -> Raised Head)
 * ========================================================================== */

const BODY_PROFILE = axialProfile([
  [-68, 4.2, 3.0, 2.8],
  [-54, 5.4, 4.4, 4.0],
  [-40, 6.4, 5.8, 5.2],
  [-26, 7.2, 7.2, 6.4],
  [-12, 7.8, 8.2, 7.4],
  [2, 8.2, 8.6, 7.8],
  [16, 9.2, 8.0, 7.4],
  [28, 16.5, 6.4, 6.2],
  [36, 22.8, 5.8, 5.4],
  [44, 24.4, 8.2, 5.6],
  [52, 23.4, 6.0, 4.2],
  [58, 22.6, 3.4, 2.8],
]);

const MOUTH_LIP = (z) => 22.0 - Math.max(0, (z - 44) * 0.06);

function shadeSandstoneBoa(x, y, z, v, u) {
  // Grooved pale-sand ventral belly scales
  if (v < -0.44) {
    return Math.abs(z % 3) === 0 ? BELLY_SEAM(x, y, z) : BELLY_CREAM(x, y, z);
  }
  // Layered sandstone dorsal slab plates along the upper back
  if (v > 0.5) {
    const slab = Math.abs(z % 6);
    if (slab === 0) return BAND_DARK(x, y, z);
    if (slab === 3) return SLAB_RIDGE(x, y, z);
    return SLAB_STONE(x, y, z);
  }
  // Iconic dark-umber canyon banding rings & diamond saddles across ochre scales
  const bandCycle = Math.abs((z + Math.round(Math.abs(x) * 0.5)) % 12);
  if (bandCycle <= 2) {
    return bandCycle === 1 ? BAND_DARK(x, y, z) : BAND_UMBER(x, y, z);
  }
  if (Math.abs(u) > 0.6 && bandCycle === 6) {
    return BAND_UMBER(x, y, z);
  }
  return ((x + z) & 2) === 0 ? SAND_WARM(x, y, z) : SAND_OCHRE(x, y, z);
}

/* ============================================================================
 * 4. Sculpt Helpers (Dune Crest Ridges, Curved Fangs & Stony Rattle)
 * ========================================================================== */

function addDuneCrestRow(point, zStart, zEnd, yFn, height) {
  for (let z = zStart; z <= zEnd; z += 3) {
    const yBase = Math.round(yFn(z));
    for (let h = 0; h <= height; h += 1) {
      const py = yBase + h;
      const pz = z - Math.floor(h * 0.5);
      const col = h === height
        ? SLAB_RIDGE(0, py, pz)
        : h === 0
          ? BAND_DARK(0, py, pz)
          : SLAB_STONE(0, py, pz);
      point(0, py, pz, col);
      if (h <= 1) {
        point(-1, py, pz, SLAB_STONE(-1, py, pz));
        point(1, py, pz, SLAB_STONE(1, py, pz));
      }
    }
  }
}

/* ============================================================================
 * 5. Articulated Sandstone Burrowing Boa Rig Builder (Lazy)
 * ========================================================================== */

function _w7b_orig_build(ctx = {}) {
  const mouth = oralSculpt(BODY_PROFILE, {
    hinge: [0, 21.8, 43],
    lip: MOUTH_LIP,
    tip: 57,
    skin: shadeSandstoneBoa,
    gum: ORAL_GUM,
    palate: ORAL_PALATE,
    tongue: ORAL_TONGUE,
  });

  // Seamless socket plugs across the entire flexible serpentine spine chain
  const s0ToNeckPlug = loftSocketPlug(BODY_PROFILE, 18, 1, 0.2, 2);
  const neckToS0Plug = loftSocketPlug(BODY_PROFILE, 18, -1, 0.2, 2);
  const neckToHeadPlug = loftSocketPlug(BODY_PROFILE, 36, 1, 0.2, 2);
  const headToNeckPlug = loftSocketPlug(BODY_PROFILE, 36, -1, 0.2, 2);
  const s0ToS1Plug = loftSocketPlug(BODY_PROFILE, 2, -1, 0.2, 2);
  const s1ToS0Plug = loftSocketPlug(BODY_PROFILE, 2, 1, 0.2, 2);
  const s1ToS2Plug = loftSocketPlug(BODY_PROFILE, -12, -1, 0.2, 2);
  const s2ToS1Plug = loftSocketPlug(BODY_PROFILE, -12, 1, 0.2, 2);
  const s2ToS3Plug = loftSocketPlug(BODY_PROFILE, -26, -1, 0.2, 2);
  const s3ToS2Plug = loftSocketPlug(BODY_PROFILE, -26, 1, 0.2, 2);
  const s3ToS4Plug = loftSocketPlug(BODY_PROFILE, -40, -1, 0.2, 2);
  const s4ToS3Plug = loftSocketPlug(BODY_PROFILE, -40, 1, 0.2, 2);
  const s4ToT0Plug = loftSocketPlug(BODY_PROFILE, -52, -1, 0.2, 2);
  const t0ToS4Plug = loftSocketPlug(BODY_PROFILE, -52, 1, 0.2, 2);
  const t0ToT1Plug = loftSocketPlug(BODY_PROFILE, -62, -1, 0.18, 2);

  const builder = rig(ASSET_ID, VOXEL_SIZE, 'serpentine_aquatic', ctx, {
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    oral: { ...mouth.meta, back: 48, tip: 54 },
    solve(n, t, clip) {
      const isStrike = clip === 'attack' || clip === 'attack_bite' || clip === 'attack_charge' || clip === 'special';
      const isFast = clip === 'run' || isStrike;
      const isSlither = clip === 'walk' || clip === 'run' || clip === 'prowl' || clip === 'swim';
      const freq = isFast ? 6.4 : isSlither ? 3.8 : 2.0;
      const amp = isFast ? 0.34 : isSlither ? 0.24 : 0.1;

      if (n.name === 'spine_0') {
        n.rotation.y += amp * 0.25 * Math.sin(t * freq);
      } else if (n.name === 'neck_0') {
        if (isStrike) {
          const lunge = Math.pow(Math.max(0, Math.sin(t * 5.8)), 2);
          n.rotation.x += 0.48 * lunge;
        } else {
          n.rotation.y += 0.14 * Math.sin(t * 1.8);
          n.rotation.x += 0.06 * Math.sin(t * 2.2);
        }
      } else if (n.name === 'jaw') {
        // Dramatic wide serpent strike gape exposing venom fangs
        n.rotation.x += isStrike || clip === 'roar'
          ? 0.66 * (0.5 + 0.5 * Math.sin(t * 6.5))
          : 0.06 * (0.5 + 0.5 * Math.sin(t * 2.4));
      } else if (n.name === 'spine_1') {
        n.rotation.y += amp * 0.45 * Math.sin(t * freq - 0.5);
      } else if (n.name === 'spine_2') {
        n.rotation.y += amp * 0.65 * Math.sin(t * freq - 1.0);
      } else if (n.name === 'spine_3') {
        n.rotation.y += amp * 0.82 * Math.sin(t * freq - 1.5);
      } else if (n.name === 'spine_4') {
        n.rotation.y += amp * 0.96 * Math.sin(t * freq - 2.0);
      } else if (n.name === 'tail_0') {
        n.rotation.y += amp * 1.08 * Math.sin(t * freq - 2.5);
      } else if (n.name === 'tail_1') {
        n.rotation.y += amp * 1.18 * Math.sin(t * freq - 3.0);
      } else if (n.name === 'tail_2') {
        n.rotation.y += amp * 1.24 * Math.sin(t * freq - 3.5);
      } else if (n.name === 'tail_3') {
        n.rotation.y += amp * 1.28 * Math.sin(t * freq - 4.0);
      } else if (n.name === 'rattle') {
        // High-frequency desert stone-rattle warning buzz
        const buzz = isStrike || clip === 'roar' || clip === 'idle' ? 0.22 : 0.06;
        n.rotation.y += buzz * Math.sin(t * 28.0);
        n.rotation.z += buzz * 0.6 * Math.cos(t * 28.0);
      }
    },
  });
  _semWrapRigBones(builder, (b) => b === 'rattle' ? 'plaster' : 'scale', [[0xc89956, 'scale'], [0xb07c3e, 'scale'], [0x563920, 'scale'], [0x3b2615, 'scale'], [0x9c7b56, 'scale'], [0xd8b884, 'scale'], [0xe6d4ae, 'scale'], [0xc9b288, 'scale'], [0xd8ccb2, 'plaster'], [0x7a6a52, 'plaster'], [0xf4f0e4, 'plaster'], [0xd63646, 'skin_living'], [0xa8464c, 'skin_living'], [0xc05e64, 'skin_living'], [0xd84654, 'skin_living']], null);


function sculptorWithEyeMat(r) {
  const base = sculptor(r);
  return (name, parent, pivot, lo, hi, fn) => {
    if (name !== 'head' && name !== 'jaw') return base(name, parent, pivot, lo, hi, fn);
    const dims = lo.map((n, i) => hi[i] - n + 1);
    r.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const clear = (x, y, z) => g.clear(x - a, y - b, z - c);
      const point = (x, y, z, color, mat = 1) => {
        if (mat === 'eye_cornea' || mat === 'eyelid_skin') {
          g.clear(x - a, y - b, z - c);
          g.set(x - a, y - b, z - c, 0x161414, 1);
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

  const add = sculptorWithEyeMat(builder);

  // 1. Spine 0 (Grounded Anterior Coil Base strictly touching y = 0)
  add('spine_0', 'root', [0, 8, 10], [-11, 0, -2], [11, 21, 22], ({ point, loft }) => {
    loft(BODY_PROFILE, 2, 18, shadeSandstoneBoa);
    s0ToNeckPlug.draw(loft, SAND_OCHRE);
    s0ToS1Plug.draw(loft, SAND_OCHRE);
    addDuneCrestRow(point, 3, 16, () => 16, 3);
    // Guarantee exact y = 0 ventral contact across both LOD0 and LOD1
    for (let z = 4; z <= 14; z += 1) {
      for (let x = -3; x <= 3; x += 1) {
        point(x, 0, z, BELLY_CREAM(x, 0, z));
      }
    }
  });

  // 2. Neck 0 (Elevated Striking Viper Neck Arching Upward)
  add('neck_0', 'spine_0', [0, 10, 18], [-9, 4, 15], [9, 31, 40], ({ point, loft }) => {
    loft(BODY_PROFILE, 18, 36, shadeSandstoneBoa);
    neckToS0Plug.draw(loft, SAND_OCHRE);
    neckToHeadPlug.draw(loft, SAND_OCHRE);
    addDuneCrestRow(point, 20, 34, (z) => 15 + (z - 20) * 0.82, 3);
  });

  // 3. Head: Broad Wedge-Shaped Armored Viper Skull, Brow Horns, Venom Fangs & Upper Jaw
  add('head', 'neck_0', [0, 23, 36], [-11, 17, 33], [11, 33, 60], ({ point, clear, loft }) => {
    loft(BODY_PROFILE, 36, 58, (x, y, z, v, u, depth) => {
      const col = mouth.upper(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.throat || col === mouth.meta.palate || col === mouth.meta.gum) {
        return shadeSandstoneBoa(x, y, z, v, u, depth);
      }
      return col;
    });
    mouth.dentition({ point }, true);
    // Interior-only throat bulkhead at z = 43 wrapped in desert sandstone scales
    for (let x = -2; x <= 2; x += 1) {
      for (let y = 19; y <= 23; y += 1) point(x, y, 43, mouth.meta.throat);
      point(x, 18, 43, BELLY_CREAM(x, 18, 43));
    }
    for (let y = 19; y <= 23; y += 1) {
      for (const sx of [-3, 3]) point(sx, y, 43, SAND_OCHRE(sx, y, 43));
    }
    // Interior-only vaulted palate roof (z = 50..51) strictly below sandstone snout top
    for (let z = 50; z <= 51; z += 1) {
      for (let x = -2; x <= 2; x += 1) {
        const ax = Math.abs(x);
        const roofY = ax <= 1 ? 24 : 22;
        for (let y = 17; y < roofY; y += 1) clear(x, y, z);
        if (ax === 0) {
          point(0, roofY, z, ORAL_PALATE);
          point(0, roofY + 1, z, SAND_OCHRE(0, roofY + 1, z));
        } else {
          for (let y = roofY; y <= 24; y += 1) point(x, y, z, SAND_OCHRE(x, y, z));
        }
      }
    }
    for (let z = 49; z <= 54; z += 1) clear(0, 21, z);
    headToNeckPlug.draw(loft, SAND_OCHRE);

    // Armored sandstone supraorbital brow ridges, cheek horns & slit eyes
    for (const sx of [-1, 1]) {
      for (let z = 43; z <= 51; z += 1) {
        point(sx * 6, 28, z, SLAB_RIDGE(sx * 6, 28, z));
        point(sx * 7, 27, z, SLAB_STONE(sx * 7, 27, z));
      }
      // Swept rear sandstone crown horns accentuating the wedge viper skull
      for (let i = 0; i < 5; i += 1) {
        point(sx * (7 + Math.floor(i * 0.5)), 27 + Math.floor(i * 0.4), 41 - i,
          i >= 3 ? SLAB_RIDGE(sx * 8, 28, 41 - i) : SLAB_STONE(sx * 8, 28, 41 - i));
      }
      // Glowing amber-red viper eyes with vertical slit pupils (Option B recessed 1 voxel behind orbital rim)
      for (let dy = 25; dy <= 26; dy += 1) {
        clear(sx * 8, dy, 47);
        clear(sx * 8, dy, 48);
        for (let dx = 6; dx <= 7; dx += 1) {
          point(sx * dx, dy, 47, EYE_AMBER_RED, 'eye_cornea');
          point(sx * dx, dy, 48, EYE_PUPIL, 'eye_cornea');
        }
      }
      for (let dx = 7; dx <= 8; dx += 1) {
        for (let dz = 46; dz <= 49; dz += 1) {
          point(sx * dx, 27, dz, SLAB_STONE(sx * dx, 27, dz), 'eyelid_skin');
          point(sx * dx, 28, dz, SLAB_RIDGE(sx * dx, 28, dz), 'eyelid_skin');
        }
      }

      // Twin long curved ivory venom fangs hanging from anterior upper jaw
      point(sx * 2, 21, 55, FANG_IVORY);
      point(sx * 2, 20, 55, FANG_IVORY);
      point(sx * 2, 19, 54, FANG_IVORY);
    }
  });

  // 4. Jaw: Wide-Gaping Lower Serpent Mandible with Flickering Forked Crimson Tongue
  add('jaw', 'head', [0, 21.5, 43], [-7, 17, 42], [7, 24, 62], ({ point, clear, rod, loft }) => {
    // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
    rod([[-2.509, 21.8, 43, 1.75], [2.509, 21.8, 43, 1.75]], SAND_OCHRE(0, 22, 43));
    loft(BODY_PROFILE, 43, 57, (x, y, z, v, u, depth) => {
      const col = mouth.lower(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.tongue || col === mouth.meta.gum || col === mouth.meta.throat) {
        return shadeSandstoneBoa(x, y, z, v, u, depth);
      }
      return col;
    });
    mouth.dentition({ point }, false);
    // Interior-only recessed tongue trough (z = 50..51) above cream serpent chin
    for (let z = 50; z <= 51; z += 1) {
      for (let x = -2; x <= 2; x += 1) {
        const ax = Math.abs(x);
        const floorY = ax <= 1 ? 19 : 21;
        for (let y = floorY + 1; y <= 24; y += 1) clear(x, y, z);
        point(x, 18, z, BELLY_CREAM(x, 18, z));
        if (ax === 0) {
          point(0, floorY, z, ORAL_TONGUE);
        } else {
          for (let y = 19; y <= floorY; y += 1) point(x, y, z, SAND_OCHRE(x, y, z));
        }
      }
    }
    point(0, 19, 52, BELLY_CREAM(0, 19, 52));

    // Flickering forked crimson serpent tongue extending out from jaw tip
    for (let z = 56; z <= 58; z += 1) {
      point(0, 22, z, TONGUE_CRIMSON);
    }
    point(-1, 22, 59, TONGUE_CRIMSON);
    point(1, 22, 59, TONGUE_CRIMSON);
    point(-2, 21, 60, TONGUE_CRIMSON);
    point(2, 21, 60, TONGUE_CRIMSON);
  });

  // 5. Spine 1..4 (Continuous Flexible Canyon-Banded Serpent Trunk)
  add('spine_1', 'spine_0', [0, 8, 2], [-10, 0, -15], [10, 19, 5], ({ point, loft }) => {
    loft(BODY_PROFILE, -12, 2, shadeSandstoneBoa);
    s1ToS0Plug.draw(loft, SAND_OCHRE);
    s1ToS2Plug.draw(loft, SAND_OCHRE);
    addDuneCrestRow(point, -10, 1, () => 15, 3);
  });

  add('spine_2', 'spine_1', [0, 8, -12], [-9, 1, -29], [9, 18, -9], ({ point, loft }) => {
    loft(BODY_PROFILE, -26, -12, shadeSandstoneBoa);
    s2ToS1Plug.draw(loft, SAND_OCHRE);
    s2ToS3Plug.draw(loft, SAND_OCHRE);
    addDuneCrestRow(point, -24, -13, () => 14, 3);
  });

  add('spine_3', 'spine_2', [0, 7, -26], [-8, 1, -43], [8, 16, -23], ({ point, loft }) => {
    loft(BODY_PROFILE, -40, -26, shadeSandstoneBoa);
    s3ToS2Plug.draw(loft, SAND_OCHRE);
    s3ToS4Plug.draw(loft, SAND_OCHRE);
    addDuneCrestRow(point, -38, -27, () => 12, 2);
  });

  add('spine_4', 'spine_3', [0, 6, -40], [-7, 1, -55], [7, 14, -37], ({ point, loft }) => {
    loft(BODY_PROFILE, -52, -40, shadeSandstoneBoa);
    s4ToS3Plug.draw(loft, SAND_OCHRE);
    s4ToT0Plug.draw(loft, SAND_OCHRE);
    addDuneCrestRow(point, -50, -41, () => 10, 2);
  });

  // 6. Tail 0..3 (Tapering Serpentine Tail Leading into Upcurved Rattle)
  add('tail_0', 'spine_4', [0, 5, -52], [-6, 1, -65], [6, 12, -49], ({ loft }) => {
    loft(BODY_PROFILE, -62, -52, shadeSandstoneBoa);
    t0ToS4Plug.draw(loft, SAND_WARM);
    t0ToT1Plug.draw(loft, SAND_WARM);
  });

  add('tail_1', 'tail_0', [0, 4, -62], [-5, 1, -70], [5, 10, -60], ({ loft }) => {
    loft(BODY_PROFILE, -68, -62, shadeSandstoneBoa);
  });

  add('tail_2', 'tail_1', [0, 4, -68], [-4, 1, -78], [4, 9, -66], ({ point }) => {
    for (let z = -76; z <= -67; z += 1) {
      const u = (-67 - z) / 9;
      const r = 2.8 - 0.8 * u;
      const yc = 4 + u * 1.4;
      const ir = Math.ceil(r);
      for (let dx = -ir; dx <= ir; dx += 1) {
        for (let dy = -ir; dy <= ir; dy += 1) {
          if (dx * dx + dy * dy <= r * r) {
            const py = Math.round(yc + dy);
            point(dx, py, z, z % 3 === 0 ? BAND_UMBER(dx, py, z) : SAND_OCHRE(dx, py, z));
          }
        }
      }
    }
  });

  add('tail_3', 'tail_2', [0, 5, -76], [-4, 2, -85], [4, 11, -74], ({ point }) => {
    for (let z = -83; z <= -75; z += 1) {
      const u = (-75 - z) / 8;
      const r = 2.1 - 0.4 * u;
      const yc = 5.4 + u * 2.4;
      const ir = Math.ceil(r);
      for (let dx = -ir; dx <= ir; dx += 1) {
        for (let dy = -ir; dy <= ir; dy += 1) {
          if (dx * dx + dy * dy <= r * r) {
            const py = Math.round(yc + dy);
            point(dx, py, z, z % 2 === 0 ? BAND_DARK(dx, py, z) : SAND_WARM(dx, py, z));
          }
        }
      }
    }
  });

  // 7. Segmented Stony Desert Rattle (`rattle`) Raised Warningly at Tail End
  add('rattle', 'tail_3', [0, 8, -83], [-4, 5, -96], [4, 18, -81], ({ point }) => {
    // Five interlocking bulbous sandstone rattle beads curving gently upward
    for (let bead = 0; bead < 5; bead += 1) {
      const cz = -84 - bead * 2.4;
      const cy = 8.5 + bead * 1.45;
      const rx = 2.4 - bead * 0.28;
      const ry = 2.1 - bead * 0.24;
      const rz = 1.3;
      for (let dx = -3; dx <= 3; dx += 1) {
        for (let dy = -3; dy <= 3; dy += 1) {
          for (let dz = -2; dz <= 2; dz += 1) {
            const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) + (dz * dz) / (rz * rz);
            if (d <= 1.0) {
              const px = dx;
              const py = Math.round(cy + dy);
              const pz = Math.round(cz + dz);
              const isCrevice = Math.abs(dz) === 1;
              point(px, py, pz, isCrevice ? RATTLE_CREVICE(px, py, pz) : RATTLE_STONE(px, py, pz));
            }
          }
        }
      }
    }
  });

  const handle = builder.complete();
  handle.groundOffsetY = 0;
  return handle;
}

/* ============================================================================
 * 6. Lazy-Load Catalog Exports
 * ========================================================================== */

export const DEFAULT_BOUNDS = Object.freeze({
  width: 0.44,
  height: 0.66,
  depth: 3.12,
});

export const COLLIDERS = Object.freeze([
  Object.freeze({
    type: 'capsule',
    radius: 0.24,
    height: 3.0,
    offset: Object.freeze({ x: 0, y: 0.24, z: -0.3 }),
  }),
]);

export const BUDGET = Object.freeze({
  maxVertices: 90000,
  maxTriangles: 64000,
  maxDrawCalls: 22,
});

export const ICON_RECIPE = Object.freeze({
  cameraOffset: Object.freeze([1.8, 1.15, 1.9]),
  targetOffset: Object.freeze([0, 0.3, -0.2]),
  fov: 35,
});

export const CREATURE_META = Object.freeze({
  ecologicalGroup: 'canyon_desert_serpent',
  polityId: 'neutral_dune_wastes',
  sizeTier: 'large_beast',
  bodySizeM: 2.95,
  rigCategory: 'serpentine',
  habitatMedium: 'terrestrial',
  dietType: 'predator',
  sculptMode: 'sandstone_boa',
});

function _w7b_orig_buildVisual(ctx = {}) {
  return build(ctx);
}

function _w7b_orig_createInstance(config = {}) {
  return new ArticulatedCreatureSculptBase({
    id: ASSET_ID,
    packId: PACK_ID,
    name: ASSET_ENTRY.name,
    nameEn: ASSET_ENTRY.nameEn,
    category: ASSET_ENTRY.category,
    subCategory: ASSET_ENTRY.subCategory,
    bounds: DEFAULT_BOUNDS,
    colliders: COLLIDERS,
    config,
    buildRigFn() {
      return build({
        lodLevel: 0,
        motionProfile: MOTION_PROFILE,
        availableActions: AVAILABLE_ACTIONS,
        motionFit: MOTION_FIT,
      });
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
  id: ASSET_ID,
  packId: PACK_ID,
  name: '砂岩土蟒',
  nameEn: 'Sandstone Burrowing Boa',
  lore: '盘卷于干涸河床砂岩缝隙伺机绞杀，换皮期旧蜕留于洞口，冰霜冷却其腹部鳞片可大幅迟缓盘绕。',
  category: 'creature',
  subCategory: 'serpent_monster',
  domain: 'monsters',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'monster',
    'c6_mh_monster_ecology',
    'sandstone_boa',
    'boa',
    'serpentine',
    'desert',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: BUDGET,
  iconRecipe: ICON_RECIPE,
  creatureMeta: CREATURE_META,
  eyeSockets: EYE_SOCKETS,
  motionProfile: MOTION_PROFILE,
  eyeProfile: EYE_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  createInstance,
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
