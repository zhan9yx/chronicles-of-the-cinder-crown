/**
 * @file src/content/packs/flora/seasonal_crops_orchards_fish/b6_p2_silverscale_minnow.js
 * S5_PHASE2 Wave P2F26 Seat neon04:
 * `c7_life_silverscale_minnow` (packId: `pack_c7_seasonal_crops_orchards_fish`)
 * 银鳞白条 / Silver-Scale Riffle Minnow.
 *
 * Creature V3.2 upgrades:
 * - Slender laterally-compressed stream minnow lofted continuously (`axialProfile` + `sculptor`
 *   + `loftSocketPlug`) across a 7-segment flexible spine (`spine_0 -> spine_1 -> spine_2 ->
 *   spine_3 -> tail_0 -> tail_1 -> tail_2`) with zero waist pinches or posed joint gaps.
 * - Pale blue-grey dorsal ridge, shimmering mirror-silver scales with a luminous silver-aqua
 *   lateral line, pure pearl-white belly, large bright black eyes, delicate dorsal/anal fins,
 *   paired pectoral and ventral pelvic fins, and a deeply forked silvery caudal fin (`tail_2`).
 * - Nibbling stream-foraging mouth articulated via `oralSculpt` (`oral: mouth.meta`,
 *   `mouth.upper`, `mouth.lower`, `mouth.condyle`) with sealed cranial throat wall.
 * - Paired with `JointConstraints` (`jointLimits`) and `motionFit` (`preset: 'gel'`, `base`
 *   support + `muzzle` foraging anchor), grounded flush at `y = 0` on both LOD0 and LOD1.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { NaturalFaunaSizeTierArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "aquatic_swimmer",
  archetype: "aquatic_swimmer",
  intelligenceTier: "Instinct",
  dignityTier: "SkittishPrey",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#3f525c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.1,
      eyeGlowHex: "#f2ca52",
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
        -0.0224,
        0.0056,
        0.0392
      ],
      "max": [
        -0.0168,
        0.0168,
        0.0504
      ]
    },
    "center": [
      -0.0196,
      0.0112,
      0.0448
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.0056,
    "pupilShape": "Round",
    "irisHex": "#eaf1f8",
    "eyelidHex": "#526370",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#eaf1f8",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.0224,
        0.0056,
        0.0392
      ],
      "max": [
        0.028,
        0.0168,
        0.0504
      ]
    },
    "center": [
      0.0252,
      0.0112,
      0.0448
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.0056,
    "pupilShape": "Round",
    "irisHex": "#eaf1f8",
    "eyelidHex": "#526370",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#eaf1f8",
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


export const ASSET_ID = 'c7_life_silverscale_minnow';
export const PACK_ID = 'pack_c7_seasonal_crops_orchards_fish';
const VOXEL_SIZE_M = 0.0056; // 5.6mm per voxel (~0.45m long nimble silver riffle minnow)

const evenLo = (v) => Math.floor(v / 2) * 2;
const cAt = (c, x, y, z) => (typeof c === 'function' ? c(x, y, z) : c);

function wrapPart(rawPart) {
  return (name, parent, pivot, lo, hi, draw) =>
    rawPart(name, parent, pivot, lo, hi, ({ point, loft, rod }) => {
      const safePoint = (x, y, z, col) => {
        if (col != null) point(x, y, z, cAt(col, x, y, z));
      };
      const safeRod = (nodes, col) =>
        rod(nodes, (x, y, z) => {
          const wx = x + lo[0];
          const wy = y + lo[1];
          const wz = z + lo[2];
          const res = typeof col === 'function' ? col(wx, wy, wz) : col;
          return cAt(res, wx, wy, wz);
        });
      const safeLoft = (profile, start, end, shade) =>
        loft(profile, start, end, (x, y, z, v, u, depth) => {
          const res = typeof shade === 'function' ? shade(x, y, z, v, u, depth) : shade;
          return res == null ? null : cAt(res, x, y, z);
        });
      draw({ point: safePoint, loft: safeLoft, rod: safeRod });
    });
}

/* ============================================================================
 * 1. Mirror-Silver Minnow Palette (Blue-Grey Back, Silver Scales, Aqua Lateral)
 * ========================================================================== */

const PAL = Object.freeze({
  backBlueGrey: paint('scale', 0x62748a),
  backSlate: paint('scale', 0x4f6176),
  silverMirror: paint('scale', 0xd8e2ec),
  silverBright: paint('scale', 0xedf3f9),
  lateralCyan: paint('scale', 0x99c4e8),
  bellyPearl: paint('scale', 0xf8fafc),
  underCore: paint('scale', 0x9aa8b8),
  finSilver: paint('scale', 0xaab7c4),
  finEdge: paint('scale', 0xe6edf5),
  finGoldTint: paint('scale', 0xd4ccb4),
  gillSilver: paint('scale', 0xc7d4e2),
  eyeDark: 0x0d1014,
  eyeSilverRing: 0xeaf1f8,
  eyeGlint: 0xffffff,
  throat: 0x3b4856,
  gum: 0x2e2420,
  palate: 0x738496,
  tongue: 0xa6b4c2,
});

/* ============================================================================
 * 2. Motion Profile, Joint Limits, Aquatic MotionFit & Action Contracts
 * ========================================================================== */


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
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.10,
  moodTint: Object.freeze([0.92, 0.95, 0.97]),
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.0224, 0.0056, 0.0392], max: [-0.0168, 0.0168, 0.0504] }, center: [-0.0196, 0.0112, 0.0448], facing: [-1, 0, 0], voxelSize: 0.0056, pupilShape: 'Round', irisHex: '#eaf1f8', eyelidHex: '#526370', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.0224, 0.0056, 0.0392], max: [0.028, 0.0168, 0.0504] }, center: [0.0252, 0.0112, 0.0448], facing: [1, 0, 0], voxelSize: 0.0056, pupilShape: 'Round', irisHex: '#eaf1f8', eyelidHex: '#526370', nocturnal: false },
]);

export const MINNOW_MOTION_PROFILE = Object.freeze({
  archetype: 'aquatic',
  anatomicalPreset: 'aquatic',
  intelligenceTier: 'Instinct',
  attackStyle: 'tail_whip',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  idle: 'forage',
  strideHz: 1.95,
  sway: 0.052,
  lateral: 0.016,
  counter: 0.04,
  wingAsymmetry: 0.04,
  glideRatio: 0.58,
  wingLag: 0.38,
  tailLag: 0.55,
  crestLag: 0.17,
  curiosity: 0.3,
  breathHz: 0.88,
  breath: 0.006,
  windup: 0.19,
  strike: 0.11,
  recovery: 0.25,
});

export const MINNOW_AVAILABLE_ACTIONS = Object.freeze([
  'swim',
  'dive',
  'surface',
  'bank',
  'attack_bite',
  'attack_tail_sweep',
  'hit_flinch',
  'sleep',
  'death',
]);

export const MINNOW_JOINT_LIMITS = Object.freeze({
  spine_1: jointLimits('spine_1', false, { rx: [-0.22, 0.22], ry: [-0.4, 0.4], rz: [-0.15, 0.15] }),
  spine_2: jointLimits('spine_2', false, { rx: [-0.24, 0.24], ry: [-0.46, 0.46], rz: [-0.16, 0.16] }),
  spine_3: jointLimits('spine_3', false, { rx: [-0.26, 0.26], ry: [-0.52, 0.52], rz: [-0.18, 0.18] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.28, 0.28], ry: [-0.58, 0.58], rz: [-0.2, 0.2] }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.3, 0.3], ry: [-0.64, 0.64], rz: [-0.22, 0.22] }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.32, 0.32], ry: [-0.7, 0.7], rz: [-0.24, 0.24] }),
  head: jointLimits('head', false, { rx: [-0.22, 0.22], ry: [-0.28, 0.28], rz: [-0.14, 0.14] }),
});

// Slender laterally compressed riffle minnow profile [z, centreY, rx, ry] from tail base (-33) to snout (+36)
const MINNOW_SECTIONS = axialProfile([
  [-33, 13.0, 1.3, 4.8],
  [-27, 13.0, 1.9, 5.0],
  [-20, 13.0, 2.7, 5.6],
  [-13, 13.0, 3.6, 6.4],
  [-5, 13.1, 4.6, 7.2],
  [3, 13.2, 5.3, 7.8],
  [11, 13.2, 5.5, 7.9],
  [18, 13.2, 5.8, 7.4],
  [23, 13.1, 5.2, 6.4],
  [28, 13.0, 4.4, 5.2],
  [33, 13.0, 3.4, 3.9],
  [36, 13.0, 2.4, 2.8],
  [38, 13.0, 1.6, 1.9],
]);

const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const MINNOW_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'gel',
  contacts: Object.freeze([
    Object.freeze({
      id: 'base',
      chain: Object.freeze(['spine_0']),
      at: Object.freeze([0, -13 * VOXEL_SIZE_M, 0]),
      ...FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, 0.0, 0.11]),
      ...FIT_FRAME,
    }),
  ]),
});

/* ============================================================================
 * 3. Mirror-Silver Scale & Luminous Lateral Line Shaders
 * ========================================================================== */

function shadeMinnowBody(x, y, z, v) {
  // Pale blue-grey translucent stream dorsal back
  if (v >= 0.42) {
    return (Math.abs(x + z) % 4 === 0) ? PAL.backSlate : PAL.backBlueGrey;
  }
  // Shimmering bright silver-aqua lateral stripe running head-to-tail
  if (v >= 0.05 && v <= 0.24) {
    return (Math.abs(z) % 3 === 0) ? PAL.silverBright : PAL.lateralCyan;
  }
  // Pure snow-pearl ventral belly
  if (v <= -0.35) {
    return PAL.bellyPearl;
  }
  // Mirror-silver diamond scale glint on flanks
  return (Math.abs(x + y + z) % 3 === 0) ? PAL.silverBright : PAL.silverMirror;
}

function shadeMinnowHead(x, y, z) {
  const ax = Math.abs(x);
  if (y >= 16) return PAL.backBlueGrey;
  if (z >= 19 && z <= 22 && ax >= 3 && y >= 10 && y <= 16) return PAL.gillSilver;
  if (y <= 10) return PAL.bellyPearl;
  return (Math.abs(y + z) % 3 === 0) ? PAL.silverBright : PAL.silverMirror;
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
 * 4. Metadata, Bounds, Colliders, Budget & Icon Recipe
 * ========================================================================== */

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.09, y: 0.0, z: -0.26 }),
  max: Object.freeze({ x: 0.09, y: 0.16, z: 0.22 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    kind: 'capsule',
    name: 'minnow_body',
    center: Object.freeze({ x: 0, y: 0.075, z: -0.02 }),
    radius: 0.045,
    height: 0.4,
  }),
]);

const BUDGET = Object.freeze({
  maxVertices: 48000,
  maxTriangles: 26000,
  maxDrawCalls: 4,
  lodLevels: 2,
});

const ICON_RECIPE = Object.freeze({
  recipeId: `icon_${ASSET_ID}`,
  category: 'fauna',
  palette: Object.freeze(['#62748a', '#d8e2ec', '#99c4e8', '#f8fafc']),
  silhouette: 'aquatic_silver_minnow',
});

const CREATURE_META = Object.freeze({
  ecologicalGroup: 'river_riffle_surface',
  polityId: 'kingdom_morningstar',
  sizeTier: 'tiny_critter',
  bodySizeM: 0.23,
  rigCategory: 'serpentine_aquatic',
  habitatMedium: 'aquatic',
  dietType: 'omnivore',
  familyId: 'fam_c7_schooling_cyprinid',
  biomeTags: Object.freeze(['clear_stream', 'river_riffle']),
  climateTags: Object.freeze(['temperate', 'freshwater']),
});

/* ============================================================================
 * 5. Primary Voxel V3.2 Builder (`buildVisual` & `build`)
 * ========================================================================== */

function _w8aOrig_buildVisual(ctx = {}) {
  const jawHinge = [0, 12, 27];
  const mouth = oralSculpt(MINNOW_SECTIONS, {
    hinge: jawHinge,
    lip: () => 13,
    tip: 37,
    baleen: false,
    skin: shadeMinnowHead,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'serpentine_aquatic', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: MINNOW_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? MINNOW_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? MINNOW_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? MINNOW_AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      const isDart = clip === 'run' || clip === 'attack' || clip === 'attack_bite' || clip === 'attack_tail_sweep';
      const isDive = clip === 'dive';
      const isSurface = clip === 'surface';
      const freq = isDart ? 11.5 : clip === 'swim' || clip === 'walk' ? 7.2 : 3.8;
      const amp = isDart ? 1.45 : clip === 'swim' || clip === 'walk' ? 1.0 : 0.42;

      // Crisp high-frequency schooling minnow tail flutter
      const waveMap = {
        spine_1: { phase: 0.35, gain: 0.1 },
        spine_2: { phase: 0.75, gain: 0.15 },
        spine_3: { phase: 1.2, gain: 0.2 },
        tail_0: { phase: 1.65, gain: 0.26 },
        tail_1: { phase: 2.15, gain: 0.32 },
        tail_2: { phase: 2.65, gain: 0.38 },
      };
      const seg = waveMap[n.name];
      if (seg) {
        n.rotation.y = Math.sin(t * freq - seg.phase) * seg.gain * amp;
        if (isDive) n.rotation.x = 0.08;
        else if (isSurface) n.rotation.x = -0.08;
      }

      if (n.name === 'spine_0') {
        n.rotation.x = isDive ? 0.26 : isSurface ? -0.26 : 0.03 * Math.sin(t * 2.5);
      }

      if (n.name.startsWith('fin_pectoral_')) {
        const s = n.name.endsWith('_L') ? -1 : 1;
        n.rotation.y = s * (0.14 + 0.2 * Math.sin(t * freq * 0.9 + s * 0.4));
      }

      // Quick surface crumb nibble on attack / surface / special
      if ((clip === 'attack' || clip === 'attack_bite' || clip === 'surface' || clip === 'special') && n.name === 'jaw') {
        n.rotation.x = 0.3 * Math.max(0, Math.sin(t * 9.5));
      }
    },
  });


  // I6-W13: Canonical multi-material PBR bone wrapper (preserves eye_cornea & eyelid_skin)
  const _w13OrigBone = rigHandle.bone;
  const _w13EnsureMat = (g, key) => {
    if (!g._matIndexByKey) g._matIndexByKey = new Map();
    let idx = g._matIndexByKey.get(key);
    if (!idx) {
      g.materialKeys.push(key);
      idx = g.materialKeys.length;
      g._matIndexByKey.set(key, idx);
    }
    return idx;
  };
  rigHandle.bone = (name, parent, origin, dims, anchor, sculptFn) => {
    if (!sculptFn) return _w13OrigBone(name, parent, origin, dims, anchor, sculptFn);
    const primaryMat = 'scale';
    return _w13OrigBone(name, parent, origin, dims, anchor, (g, ...rest) => {
      g.materialKeys = [primaryMat];
      g._matIndexByKey = new Map([[primaryMat, 1]]);
      sculptFn(g, ...rest);
      const cells = g.cells;
      if (!cells) return;
      for (let i = 0; i < cells.length; i++) {
        const val = cells[i];
        if (!val || (val >>> 24) !== 1) continue;
        const rgb = val & 0xFFFFFF;
        const r = (rgb >>> 16) & 255;
        const gr = (rgb >>> 8) & 255;
        const b = rgb & 255;
        const nextKey = primaryMat;
        if (nextKey !== primaryMat) {
          cells[i] = ((_w13EnsureMat(g, nextKey) << 24) | rgb) >>> 0;
        }
      }
    });
  };

  const part = wrapPart(sculptor(rigHandle));

  // --------------------------------------------------------------------------
  // 1. MULTI-SEGMENT CONTINUOUS FLEXIBLE SPINE (`spine_0..3 -> tail_0..1`)
  // --------------------------------------------------------------------------
  const axialSpecs = [
    { name: 'spine_0', parent: 'root', pivot: 12, from: 6, to: 18, plugDir: 0 },
    { name: 'spine_1', parent: 'spine_0', pivot: 6, from: -2, to: 6, plugDir: 1 },
    { name: 'spine_2', parent: 'spine_1', pivot: -2, from: -10, to: -2, plugDir: 1 },
    { name: 'spine_3', parent: 'spine_2', pivot: -10, from: -18, to: -10, plugDir: 1 },
    { name: 'tail_0', parent: 'spine_3', pivot: -18, from: -26, to: -18, plugDir: 1 },
    { name: 'tail_1', parent: 'tail_0', pivot: -26, from: -33, to: -26, plugDir: 1 },
  ];

  for (const { name, parent, pivot, from, to, plugDir } of axialSpecs) {
    const plug = plugDir !== 0 ? loftSocketPlug(MINNOW_SECTIONS, pivot, plugDir, 0.36, 2) : null;
    const zLo = evenLo(Math.min(from, plug ? plug.from : from) - 4);
    const zHi = Math.max(to, plug ? plug.to : to) + 4;
    const [py] = MINNOW_SECTIONS(pivot);

    part(
      name,
      parent,
      [0, Math.round(py), pivot],
      [evenLo(-9), evenLo(2), zLo],
      [9, 24, zHi],
      ({ loft, rod, point }) => {
        plug?.draw(loft, PAL.underCore);
        if (parent !== 'root') {
          const [cy, w, h] = MINNOW_SECTIONS(pivot);
          const hubR = Math.max(1.3, Math.min(w, h) - 0.5);
          const pZ = Math.min(36, pivot + 3);
          const [pCy] = MINNOW_SECTIONS(pZ);
          rod(
            [
              [0, cy, pivot, hubR],
              [0, pCy, pZ, hubR * 0.9],
            ],
            PAL.underCore
          );
        }

        loft(MINNOW_SECTIONS, from, to, (x, y, z, v) => shadeMinnowBody(x, y, z, v));
        if (name === 'spine_0' || name === 'spine_1') {
          const drawCap = (baseZ, dir) => {
            const [cy, rx, ry] = MINNOW_SECTIONS(baseZ);
            const caps = [[ 1, 0.84 ], [ 2, 0.58 ], [ 3, 0.28 ]];
            for (const [dz, sc] of caps) {
              const cz = baseZ + dir * dz;
              const crx = Math.max(1, rx * sc);
              const cry = Math.max(1, ry * sc);
              for (let x = -Math.floor(crx); x <= Math.floor(crx); x++) {
                const dy = cry * Math.sqrt(Math.max(0, 1 - (x / crx) ** 2));
                for (let y = Math.ceil(cy - dy); y <= Math.floor(cy + dy); y++) {
                  const c = shadeMinnowBody(x, y, cz, (y - cy) / cry);
                  if (c != null) point(x, y, cz, c);
                }
              }
            }
          };
          drawCap(from, -1);
          if (name === 'spine_0') drawCap(to, 1);
        }
      }
    );
  }

  // --------------------------------------------------------------------------
  // 2. DEEPLY FORKED SILVERY CAUDAL FIN (`tail_2`)
  // --------------------------------------------------------------------------
  part(
    'tail_2',
    'tail_1',
    [0, 13, -33],
    [evenLo(-4), evenLo(2), evenLo(-46)],
    [4, 24, -30],
    ({ rod }) => {
      rod(
        [
          [0, 13.0, -31.0, 2.0],
          [0, 13.0, -34.0, 1.5],
        ],
        PAL.finSilver
      );
      // Graceful deeply-forked translucent silver swallowtail lobes
      const rays = [
        { dy: 8.0, dz: -11.5, r: 1.05 },
        { dy: 5.5, dz: -9.8, r: 1.0 },
        { dy: 2.8, dz: -7.0, r: 0.95 },
        { dy: 0.0, dz: -5.2, r: 0.9 },
        { dy: -2.8, dz: -7.0, r: 0.95 },
        { dy: -5.5, dz: -9.8, r: 1.0 },
        { dy: -8.0, dz: -11.5, r: 1.05 },
      ];
      for (const ray of rays) {
        rod(
          [
            [0, 13.0 + ray.dy * 0.45, -32.0, 1.25],
            [0, 13.0 + ray.dy * 0.78, -33.0 + ray.dz * 0.55, ray.r],
            [0, 13.0 + ray.dy, -33.0 + ray.dz, 0.8],
          ],
          (x, y, z) => (z <= -41 ? PAL.finEdge : Math.abs(y - 13) >= 6 ? PAL.finGoldTint : PAL.finSilver)
        );
      }
    }
  );

  // --------------------------------------------------------------------------
  // 3. SLEEK HEAD, LARGE BRIGHT EYES & FORAGING MOUTH (`oralSculpt.upper`)
  // --------------------------------------------------------------------------
  const headPlug = loftSocketPlug(MINNOW_SECTIONS, 18, -1, 0.36, 2);
  partMat(
    rigHandle.bone,
    'head',
    'spine_0',
    [0, 13, 18],
    [evenLo(-9), evenLo(4), evenLo(Math.min(13, headPlug.from))],
    [9, 24, 40],
    ({ point, clear, loft }) => {
      headPlug.draw(loft, PAL.silverMirror);

      const isOralMinnow = (c) => c === PAL.gum || c === PAL.palate || c === PAL.tongue || c === mouth.meta.throat;
      loft(MINNOW_SECTIONS, 18, 38, (x, y, z, v, u, depth) => {
        if (z === 34 && Math.abs(x) <= 2 && Math.abs(u) < 0.70) {
          if (Math.abs(x) <= 1) {
            if (y < 16) return null;
            if (y === 16) return PAL.palate;
          } else {
            if (y < 13) return null;
            if (y === 13) return shadeMinnowHead(x, y, z);
          }
        }
        if (z >= jawHinge[2] && z <= 37) {
          const c = mouth.upper(x, y, z, v, u, depth);
          if (c == null) return null;
          if (isOralMinnow(c) && (Math.abs(u) >= 0.50 || z >= 36)) return shadeMinnowHead(x, y, z);
          return c;
        }
        return shadeMinnowHead(x, y, z);
      });

      // Internal recessed throat bulkhead strictly inside the cranial profile using mouth.meta.throat
      for (let z = 29; z <= 31; z++) {
        for (let y = 10; y <= 14; y++) {
          for (let x = -2; x <= 2; x++) {
            point(x, y, z, mouth.meta.throat);
          }
        }
      }
      // Outer silver-pearl cheek/chin/crown wrap so zero dark throat or palate bleeds outside slender head
      for (let z = 28; z <= 32; z++) {
        for (let y = 8; y <= 14; y++) {
          for (const s of [-3, 3]) point(s, y, z, shadeMinnowHead(s, y, z));
        }
        for (let x = -2; x <= 2; x++) {
          point(x, 8, z, PAL.bellyPearl);
          point(x, 9, z, PAL.bellyPearl);
        }
      }
      point(0, 17, 29, shadeMinnowHead(0, 17, 29));
      for (let x = -2; x <= 2; x++) {
        point(x, 17, 34, shadeMinnowHead(x, 17, 34));
        if (Math.abs(x) === 2) point(x, 16, 34, shadeMinnowHead(x, 16, 34));
      }
      for (let x = -1; x <= 1; x++) {
        point(x, 16, 35, shadeMinnowHead(x, 16, 35));
      }

      // Flush curved silver-slate gill operculum line along the cheek
      for (const s of [-1, 1]) {
        for (let y = 10; y <= 16; y++) {
          const gz = y <= 11 || y >= 15 ? 20 : 21;
          const [cy, rx, ry] = MINNOW_SECTIONS(gz);
          const span = Math.sqrt(Math.max(0, 1 - ((y - cy) / ry) ** 2));
          const gx = Math.max(2, Math.floor(rx * span));
          point(s * gx, y, gz, PAL.backSlate);
          if (gx > 2) point(s * (gx - 1), y, gz + 1, PAL.gillSilver);
        }
      }

      // Option B micro-recessed expressive minnow eyes ringed in mirror silver
      for (const s of [-1, 1]) {
        for (const y of [14, 15]) {
          for (const z of [25, 26]) {
            clear(s * 5, y, z);
            clear(s * 4, y, z);
            point(s * 3, y, z, PAL.eyeDark);
            const col = y === 15 && z === 25 ? PAL.eyeGlint : y === 14 && z === 25 ? PAL.eyeDark : PAL.eyeSilverRing;
            point(s * 4, y, z, col, 'eye_cornea');
          }
        }
        for (const y of [16, 17]) {
          for (const z of [24, 25, 26]) {
            point(s * 4, y, z, 0x526370, 'eyelid_skin');
            point(s * 3, y, z, 0x526370, 'eyelid_skin');
          }
        }
      }
    }
  );

  // --------------------------------------------------------------------------
  // 4. ARTICULATED LOWER JAW (`jaw`)
  // --------------------------------------------------------------------------
  part(
    'jaw',
    'head',
    jawHinge,
    [evenLo(-6), evenLo(6), evenLo(24)],
    [6, 15, 39],
    ({ point, loft, rod }) => {
      const isOralJaw = (c) => c === PAL.gum || c === PAL.palate || c === PAL.tongue || c === mouth.meta.throat;
      // Compact internal hinge & lower chin base (drawn before trough so it never fills the tongue cavity)
      rod(
        [
          [-1.5, 11.0, 27.2, 1.1],
          [1.5, 11.0, 27.2, 1.1],
        ],
        PAL.underCore
      );
      rod(
        [
          [0, 9.8, 28.0, 1.4],
          [0, 9.8, 32.5, 1.1],
          [0, 11.2, 36.2, 1.0],
        ],
        PAL.bellyPearl
      );
      loft(MINNOW_SECTIONS, jawHinge[2], 37, (x, y, z, v, u, depth) => {
        if (y < 13 && (Math.abs(u) >= 0.60 || z >= 36)) return PAL.bellyPearl;
        if (z === 34 && Math.abs(x) <= 2 && y < 13) {
          if (Math.abs(x) <= 1) {
            if (y > 10) return null;
            if (y === 10) return PAL.tongue;
            return PAL.bellyPearl;
          }
          return PAL.bellyPearl;
        }
        const c = mouth.lower(x, y, z, v, u, depth);
        if (c == null) return null;
        if (isOralJaw(c)) return PAL.bellyPearl;
        return c;
      });
      for (let x = -1; x <= 1; x++) {
        point(x, 10, 34, PAL.tongue);
        point(x, 9, 34, PAL.bellyPearl);
      }
      for (const s of [-2, 2]) {
        point(s, 12, 34, PAL.bellyPearl);
        point(s, 11, 34, PAL.bellyPearl);
        point(s, 10, 34, PAL.bellyPearl);
      }
      for (let x = -1; x <= 1; x++) {
        point(x, 10, 35, PAL.bellyPearl);
      }
    }
  );

  // --------------------------------------------------------------------------
  // 5. DELICATE HIGH DORSAL FIN (`fin_dorsal`) & SLENDER ANAL FIN (`fin_anal`)
  // --------------------------------------------------------------------------
  part(
    'fin_dorsal',
    'spine_1',
    [0, 20, 2],
    [evenLo(-3), evenLo(18), evenLo(-8)],
    [3, 29, 7],
    ({ rod }) => {
      const rays = [
        { z0: 4, z1: 1, h: 7.0 },
        { z0: 1, z1: -2, h: 6.2 },
        { z0: -2, z1: -5, h: 4.2 },
      ];
      for (const r of rays) {
        rod(
          [
            [0, 20.0, r.z0, 1.0],
            [0, 20.5 + r.h * 0.55, (r.z0 + r.z1) * 0.5, 0.85],
            [0, 20.5 + r.h, r.z1, 0.7],
          ],
          (x, y) => (y >= 25 ? PAL.finEdge : PAL.finSilver)
        );
      }
    }
  );

  part(
    'fin_anal',
    'spine_3',
    [0, 7, -14],
    [evenLo(-3), evenLo(1), evenLo(-23)],
    [3, 9, -10],
    ({ rod }) => {
      const rays = [
        { z0: -12, z1: -15, d: 5.0 },
        { z0: -15, z1: -19, d: 4.5 },
        { z0: -18, z1: -21, d: 3.4 },
      ];
      for (const r of rays) {
        rod(
          [
            [0, 7.6, r.z0, 1.0],
            [0, 7.2 - r.d * 0.55, (r.z0 + r.z1) * 0.5, 0.85],
            [0, 7.2 - r.d, r.z1, 0.7],
          ],
          (x, y) => (y <= 4 ? PAL.finEdge : PAL.finSilver)
        );
      }
    }
  );

  // --------------------------------------------------------------------------
  // 6. PAIRED PECTORAL FINS & VENTRAL PELVIC FINS (Flush at y = 0)
  // --------------------------------------------------------------------------
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';

    part(
      `fin_pectoral_${side}`,
      'spine_0',
      [s * 5, 9, 13],
      [evenLo(s < 0 ? -15 : 3), evenLo(3), evenLo(2)],
      [s < 0 ? -3 : 15, 12, 16],
      ({ rod }) => {
        const rays = [
          { dx: 7.5, dy: -1.8, dz: -3.5 },
          { dx: 8.2, dy: -2.8, dz: -6.5 },
          { dx: 6.2, dy: -3.2, dz: -8.5 },
        ];
        for (const r of rays) {
          rod(
            [
              [s * 4.8, 9.2, 13.0, 1.05],
              [s * (5.0 + r.dx * 0.55), 9.0 + r.dy * 0.55, 13.0 + r.dz * 0.55, 0.85],
              [s * (5.0 + r.dx), 9.0 + r.dy, 13.0 + r.dz, 0.7],
            ],
            (x) => (Math.abs(x) >= 11 ? PAL.finEdge : PAL.finGoldTint)
          );
        }
      }
    );

    // Delicate ventral pelvic fins touching y = 0..1 on both LOD0 and LOD1
    part(
      `fin_pelvic_${side}`,
      'spine_2',
      [s * 3, 6, -4],
      [evenLo(s < 0 ? -10 : 1), 0, evenLo(-13)],
      [s < 0 ? -1 : 10, 9, -1],
      ({ point, rod }) => {
        rod(
          [
            [s * 3.0, 6.4, -4.0, 1.1],
            [s * 5.2, 3.0, -7.2, 0.95],
            [s * 6.4, 1.0, -10.0, 0.8],
          ],
          (x, y) => (y <= 2 ? PAL.finEdge : PAL.finSilver)
        );
        rod(
          [
            [s * 3.0, 6.4, -4.5, 1.0],
            [s * 4.4, 2.2, -8.2, 0.9],
            [s * 5.0, 1.0, -10.8, 0.75],
          ],
          PAL.finSilver
        );
        point(s * 5, 0, -9, PAL.finEdge);
        point(s * 6, 0, -9, PAL.finEdge);
        point(s * 5, 1, -9, PAL.finSilver);
        point(s * 6, 1, -9, PAL.finSilver);
      }
    );
  }

  const handle = rigHandle.complete();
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

function _w8aOrig_build(ctx = {}) {
  return buildVisual(ctx);
}

function _w8aOrig_createInstance() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ASSET_ID,
    name: '银鳞白条',
    nameEn: 'Silver-Scale Riffle Minnow',
    lore: '成群穿梭在清浅河滩表层的细长小鱼，银白细鳞在阳光下闪耀，贪食面团碎屑，油炸酥脆可连骨同食。',
    icon: ICON_RECIPE.recipeId,
    tags: [
      'flora',
      'aquatic',
      'fish',
      'silver_minnow',
      'river_surface',
      'slow_life',
    ],
    sizeTier: 'tiny_critter',
    bodySizeM: 0.23,
    rigCategory: 'serpentine_aquatic',
    habitatMedium: 'aquatic',
    dietType: 'omnivore',
    voxelSize: VOXEL_SIZE_M,
    buildRigFn(opts = {}) {
      return build({
        lodLevel: 0,
        motionProfile: MINNOW_MOTION_PROFILE,
        availableActions: MINNOW_AVAILABLE_ACTIONS,
        motionFit: MINNOW_MOTION_FIT,
        ...opts,
      });
    },
    animateRigFn(handle, animState = 'idle', elapsed = 0) {
      if (handle && typeof handle.animate === 'function') {
        handle.animate(elapsed, animState);
      }
    },
  });
}

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  packId: PACK_ID,
  name: '银鳞白条',
  nameEn: 'Silver-Scale Riffle Minnow',
  lore: '成群穿梭在清浅河滩表层的细长小鱼，银白细鳞在阳光下闪耀，贪食面团碎屑，油炸酥脆可连骨同食。',
  category: 'fauna',
  domain: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'flora',
    'aquatic',
    'fish',
    'silver_minnow',
    'river_surface',
    'slow_life',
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
  motionProfile: MINNOW_MOTION_PROFILE,
  motionFit: MINNOW_MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: 'Instinct',
  attackStyle: 'tail_whip',
  availableActions: MINNOW_AVAILABLE_ACTIONS,
  createInstance,
  buildVisual,
}));

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;

export function buildVisual(...args) {
  return _w8aAttachContracts(_w8aOrig_buildVisual(...args));
}

export function build(...args) {
  return _w8aAttachContracts(_w8aOrig_build(...args));
}

export function createInstance(...args) {
  return _w8aAttachContracts(_w8aOrig_createInstance(...args));
}
