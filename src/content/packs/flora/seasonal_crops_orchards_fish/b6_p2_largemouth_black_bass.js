/**
 * @file src/content/packs/flora/seasonal_crops_orchards_fish/b6_p2_largemouth_black_bass.js
 * Session 5 Phase 2 - Wave P2F25 Seat neon03:
 * `c7_life_largemouth_black_bass` (packId: `pack_c7_seasonal_crops_orchards_fish`)
 * 宽口黑鲈 / Largemouth Dark-Back River Bass.
 *
 * Creature V3.2 (Skills 04 + 11 + 17) mastercraft:
 * - Muscular ambush-predator largemouth black bass lofted continuously via
 *   `axialProfile` + `sculptor` + `loftSocketPlug` across a streamlined
 *   olive-green dorsal back, jagged dark-umber lateral stripe, silvery-white
 *   belly, and deeply cleft gaping predator jaw with slightly projecting lower lip.
 * - Multi-segment flexible aquatic spine chain
 *   (`spine_0 -> spine_1 -> spine_2 -> spine_3 -> tail_0 -> tail_1 -> tail_2`)
 *   paired with articulated dual dorsal fins (`fin_dorsal_front` spiny anterior
 *   and `fin_dorsal_rear` soft-ray posterior), paired pectoral fins
 *   (`fin_pectoral_L`, `fin_pectoral_R`), paired pelvic fins
 *   (`fin_pelvic_L`, `fin_pelvic_R`), anal fin (`fin_anal`), and broad fan tail.
 * - Deeply cleft ambush mouth articulated via `oralSculpt` with hinged `jaw`
 *   (`oral: mouth.meta`) for sudden suction-strike gulps.
 * - Strictly grounded at `y = 0` (`groundOffsetY = 0`) with aquatic
 *   `motionFit` (`preset: 'gel'`, ventral contact + `muzzle` and
 *   `dorsal_crest` anchors).
 */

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
        -0.038,
        0.0152,
        0.0532
      ],
      "max": [
        -0.0304,
        0.0304,
        0.0684
      ]
    },
    "center": [
      -0.0342,
      0.0228,
      0.0608
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.0076,
    "pupilShape": "Round",
    "irisHex": "#d6a632",
    "eyelidHex": "#3b4d2b",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#d6a632",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.038,
        0.0152,
        0.0532
      ],
      "max": [
        0.0456,
        0.0304,
        0.0684
      ]
    },
    "center": [
      0.0418,
      0.0228,
      0.0608
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.0076,
    "pupilShape": "Round",
    "irisHex": "#d6a632",
    "eyelidHex": "#3b4d2b",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#d6a632",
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


export const ASSET_ID = 'c7_life_largemouth_black_bass';
export const PACK_ID = 'pack_c7_seasonal_crops_orchards_fish';
const VOXEL_SIZE = 0.0076; // 7.6mm per voxel (~0.57m long, ~0.22m tall, ~0.27m pectoral span)

/* ============================================================================
 * 1. Coherent Largemouth Black Bass Scale, Stripe & Fin Palettes
 * ========================================================================== */

const BACK_OLIVE_DARK = paint('ashlar', 0x263b22);
const BACK_OLIVE = paint('ashlar', 0x3b5830);
const FLANK_SAGE = paint('ashlar', 0x6f875c);
const STRIPE_UMBER = paint('ashlar', 0x1d2318);
const STRIPE_BLOTCH = paint('ashlar', 0x2a3322);
const BELLY_SILVER = paint('ashlar', 0xd6dfd8);
const BELLY_CREAM = paint('ashlar', 0xe8efe8);
const FIN_OLIVE = paint('ashlar', 0x34462c);
const FIN_SPINE = paint('ashlar', 0x4f6444);
const FIN_EDGE = paint('ashlar', 0x202b1b);
const GILL_DARK = paint('ashlar', 0x1b2617);
const JAW_EDGE = paint('ashlar', 0x4e6046);
const EYE_GOLD = 0xd6a632;
const EYE_PUPIL = 0x101210;

const ORAL_GUM = 0xb47478;
const ORAL_PALATE = 0xc88a8e;
const ORAL_TONGUE = 0xdc9ca0;

/* ============================================================================
 * 2. Predatory Aquatic Motion Profile, Ventral Contact Fit & Actions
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
  nightGlow: 0.14,
  moodTint: Object.freeze([0.84, 0.65, 0.20]),
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.038, 0.0152, 0.0532], max: [-0.0304, 0.0304, 0.0684] }, center: [-0.0342, 0.0228, 0.0608], facing: [-1, 0, 0], voxelSize: 0.0076, pupilShape: 'Round', irisHex: '#d6a632', eyelidHex: '#3b4d2b', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.038, 0.0152, 0.0532], max: [0.0456, 0.0304, 0.0684] }, center: [0.0418, 0.0228, 0.0608], facing: [1, 0, 0], voxelSize: 0.0076, pupilShape: 'Round', irisHex: '#d6a632', eyelidHex: '#3b4d2b', nocturnal: false },
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'aquatic',
  anatomicalPreset: 'aquatic',
  intelligenceTier: 'Instinct',
  attackStyle: 'canid_lunge_bite',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  idle: 'coil',
  strideHz: 1.9,
  sway: 0.056,
  lateral: 0.018,
  counter: 0.048,
  tailLag: 0.66,
  crestLag: 0.2,
  breathHz: 0.72,
  breath: 0.006,
  curiosity: 0.34,
  windup: 0.2,
  strike: 0.11,
  recovery: 0.26,
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'swim',
  'dive',
  'surface',
  'bank',
  'attack_bite',
  'attack_tail_sweep',
  'special',
  'hit_flinch',
  'sleep',
  'death',
]);

// Ventral belly keel rests strictly at y = 0 (spine_0 pivot at y = 10 => -10 * 0.0076 = -0.076m)
const KEEL_Y_M = Number((-10 * VOXEL_SIZE).toFixed(5));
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
        Number((-0.6 * VOXEL_SIZE).toFixed(5)),
        Number((15 * VOXEL_SIZE).toFixed(5)),
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'dorsal_crest',
      bone: 'fin_dorsal_front',
      at: Object.freeze([
        0,
        Number((7 * VOXEL_SIZE).toFixed(5)),
        0,
      ]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

/* ============================================================================
 * 3. Continuous Streamlined Black Bass Axial Profile (Peduncle -> Gaping Jaw)
 * ========================================================================== */

const BODY_PROFILE = axialProfile([
  [-29, 10.8, 1.6, 3.4],
  [-22, 11.0, 2.8, 5.0],
  [-14, 11.0, 4.4, 6.8],
  [-5, 10.8, 6.2, 8.6],
  [4, 10.5, 7.2, 9.8],
  [13, 10.6, 7.4, 9.8],
  [21, 10.8, 6.4, 8.2],
  [28, 10.6, 4.8, 6.0],
  [34, 10.4, 3.0, 3.8],
]);

// Deeply cleft bass mouth sloping slightly up toward the jutting lower jaw tip
const MOUTH_LIP = (z) => 9.8 + Math.max(0, (z - 23) * 0.08);

function shadeBlackBassScale(x, y, z, v, u) {
  // Deeply cleft predator jaw margins
  if (z >= 32) {
    return JAW_EDGE(x, y, z);
  }
  // Operculum gill crease & dark cheek bar
  if (Math.abs(u) > 0.72 && Math.abs(z - 19 + Math.round((y - 10) * 0.2)) <= 0) {
    return GILL_DARK(x, y, z);
  }
  // Silvery-white lower belly
  if (v < -0.4) {
    return v < -0.68 ? BELLY_CREAM(x, y, z) : BELLY_SILVER(x, y, z);
  }
  // Iconic jagged dark-umber lateral stripe running from gill to tail base
  const jag = 0.08 * Math.sin(z * 0.55) + 0.05 * Math.cos(z * 1.15);
  if (Math.abs(u) > 0.5 && Math.abs(v - jag) < 0.2) {
    return ((z + y) & 2) === 0 ? STRIPE_UMBER(x, y, z) : STRIPE_BLOTCH(x, y, z);
  }
  // Dark mottled olive-green dorsal back
  if (v > 0.42) {
    const mottle = Math.sin(z * 0.42 + x * 0.65) > 0.15;
    return mottle ? BACK_OLIVE_DARK(x, y, z) : BACK_OLIVE(x, y, z);
  }
  // Upper-flank olive-sage scales
  return v > 0.15 ? BACK_OLIVE(x, y, z) : FLANK_SAGE(x, y, z);
}

/* ============================================================================
 * 4. Sculpt Helpers (Spiny/Soft Dual Dorsal Fins, Lateral Fins & Broad Tail)
 * ========================================================================== */

function fillVerticalBassFin(point, zStart, zEnd, yBaseFn, heightFn, spiny, thick) {
  const zMin = Math.min(zStart, zEnd);
  const zMax = Math.max(zStart, zEnd);
  const span = Math.max(1, zMax - zMin);
  for (let z = zMin; z <= zMax; z += 1) {
    const u = (z - zMin) / span;
    const yBase = Math.round(yBaseFn(u));
    const hRaw = heightFn(u);
    const dir = hRaw >= 0 ? 1 : -1;
    const steps = Math.max(1, Math.round(Math.abs(hRaw)));
    const isSpineCol = spiny && (Math.abs(z) % 2 === 0);

    for (let i = 0; i <= steps; i += 1) {
      // Sawtooth spiny tips along the front dorsal crest
      if (spiny && !isSpineCol && i === steps && steps > 2) continue;
      const py = yBase + dir * i;
      if (py < 0) continue;
      const isEdge = i === steps;
      const halfT = i <= 1 ? thick : 0;
      for (let dx = -halfT; dx <= halfT; dx += 1) {
        const col = isEdge
          ? FIN_EDGE(dx, py, z)
          : isSpineCol || (Math.abs(z) % 2 === 0)
            ? FIN_SPINE(dx, py, z)
            : FIN_OLIVE(dx, py, z);
        point(dx, py, z, col);
      }
    }
  }
}

function fillPairedBassFin(point, sx, xBase, yBase, zBase, spanX, chordZ, droopY) {
  for (let ix = 0; ix <= spanX; ix += 1) {
    const u = ix / Math.max(1, spanX);
    const x = xBase + sx * ix;
    const localChord = Math.max(2, Math.round(chordZ * (1.0 - 0.4 * u * u)));
    const zLead = Math.round(zBase - u * 3.8);
    const yCenter = Math.max(0, Math.round(yBase - droopY * u));

    for (let iz = 0; iz < localChord; iz += 1) {
      const z = zLead - iz;
      const v = iz / Math.max(1, localChord - 1);
      const isEdge = u > 0.85 || v > 0.85;
      const isRay = iz % 2 === 0;
      const col = isEdge
        ? FIN_EDGE(x, yCenter, z)
        : isRay
          ? FIN_SPINE(x, yCenter, z)
          : FIN_OLIVE(x, yCenter, z);
      point(x, yCenter, z, col);
      if (u < 0.3 && iz < localChord - 1) {
        point(x, yCenter + 1, z, FIN_OLIVE(x, yCenter + 1, z));
      }
    }
  }
}

/* ============================================================================
 * 5. Articulated Largemouth Black Bass Rig Builder (Lazy)
 * ========================================================================== */

function _w8aOrig_build(ctx = {}) {
  const mouth = oralSculpt(BODY_PROFILE, {
    hinge: [0, 9.6, 23],
    lip: MOUTH_LIP,
    tip: 34,
    skin: shadeBlackBassScale,
    gum: ORAL_GUM,
    palate: ORAL_PALATE,
    tongue: ORAL_TONGUE,
  });

  // Seamless socket plugs across all 7 spine segments + head
  const s0ToHeadPlug = loftSocketPlug(BODY_PROFILE, 18, 1, 0.2, 2);
  const headToS0Plug = loftSocketPlug(BODY_PROFILE, 18, -1, 0.2, 2);
  const s0ToS1Plug = loftSocketPlug(BODY_PROFILE, 4, -1, 0.2, 2);
  const s1ToS0Plug = loftSocketPlug(BODY_PROFILE, 4, 1, 0.2, 2);
  const s1ToS2Plug = loftSocketPlug(BODY_PROFILE, -5, -1, 0.2, 2);
  const s2ToS1Plug = loftSocketPlug(BODY_PROFILE, -5, 1, 0.2, 2);
  const s2ToS3Plug = loftSocketPlug(BODY_PROFILE, -14, -1, 0.2, 2);
  const s3ToS2Plug = loftSocketPlug(BODY_PROFILE, -14, 1, 0.2, 2);
  const s3ToT0Plug = loftSocketPlug(BODY_PROFILE, -21, -1, 0.2, 2);
  const t0ToS3Plug = loftSocketPlug(BODY_PROFILE, -21, 1, 0.2, 2);
  const t0ToT1Plug = loftSocketPlug(BODY_PROFILE, -26, -1, 0.18, 2);

  const builder = rig(ASSET_ID, VOXEL_SIZE, 'serpentine_aquatic', ctx, {
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    oral: mouth.meta,
    solve(n, t, clip) {
      const isAmbush = clip === 'run' || clip === 'attack' || clip === 'attack_bite' || clip === 'attack_tail_sweep' || clip === 'special';
      const isDive = clip === 'dive';
      const isSurface = clip === 'surface';
      const isBite = clip === 'attack' || clip === 'attack_bite';
      const freq = isAmbush ? 8.2 : clip === 'swim' ? 4.8 : clip === 'sleep' ? 1.2 : 2.8;
      const amp = isAmbush ? 0.28 : clip === 'swim' ? 0.18 : clip === 'sleep' ? 0.04 : 0.09;

      if (n.name === 'spine_0') {
        n.rotation.y += amp * 0.24 * Math.sin(t * freq);
        if (isDive) n.rotation.x += 0.36;
        else if (isSurface) n.rotation.x -= 0.34;
        else if (clip === 'bank') n.rotation.z += 0.3 * Math.sin(t * 2.4);
      } else if (n.name === 'spine_1') {
        n.rotation.y += amp * 0.46 * Math.sin(t * freq - 0.5);
      } else if (n.name === 'spine_2') {
        n.rotation.y += amp * 0.68 * Math.sin(t * freq - 1.0);
      } else if (n.name === 'spine_3') {
        n.rotation.y += amp * 0.86 * Math.sin(t * freq - 1.5);
      } else if (n.name === 'tail_0') {
        n.rotation.y += amp * 1.0 * Math.sin(t * freq - 2.0);
      } else if (n.name === 'tail_1') {
        n.rotation.y += amp * 1.18 * Math.sin(t * freq - 2.5);
      } else if (n.name === 'tail_2') {
        n.rotation.y += amp * 1.35 * Math.sin(t * freq - 3.0);
      } else if (n.name === 'fin_pectoral_L' || n.name === 'fin_pectoral_R') {
        const s = n.name.endsWith('_R') ? 1 : -1;
        n.rotation.y += s * (0.24 * Math.sin(t * freq * 0.8 + (s > 0 ? 0.45 : 0)));
        n.rotation.z += s * (0.14 * Math.cos(t * freq * 0.8));
      } else if (n.name === 'fin_pelvic_L' || n.name === 'fin_pelvic_R') {
        const s = n.name.endsWith('_R') ? 1 : -1;
        n.rotation.z += s * 0.14 * Math.sin(t * freq * 0.7 - 0.5);
      } else if (n.name === 'fin_dorsal_front') {
        // Flare spiny dorsal crest upright during ambush strike
        n.rotation.x -= isAmbush ? 0.18 : 0.04 * Math.sin(t * freq);
      } else if (n.name === 'fin_dorsal_rear') {
        n.rotation.z += 0.1 * Math.sin(t * freq - 0.9);
      } else if (n.name === 'jaw') {
        // Signature wide gaping suction-strike jaw drop
        const gape = isBite
          ? 0.54 * (0.5 + 0.5 * Math.sin(t * 7.8))
          : 0.1 * (0.5 + 0.5 * Math.sin(t * 2.4));
        n.rotation.x += gape;
      }
    },
  });

  const _pbrOrigBone = builder.bone.bind(builder);
const _pbrClassify = () => 'scale';
const _pbrBone = (name, parent, pivot, dims, pivotInGrid, sculptFn) => {
  if (typeof sculptFn !== 'function') return _pbrOrigBone(name, parent, pivot, dims, pivotInGrid, sculptFn);
  return _pbrOrigBone(name, parent, pivot, dims, pivotInGrid, (grid, ...rest) => {
    const _nm = String(name || '').toLowerCase();
    const _prim = 'scale';
    grid.materialKeys = [_prim];
    grid._matIndexByKey = new Map([[_prim, 1]]);
    const _out = sculptFn(grid, ...rest);
    if (grid && grid.cells && typeof grid._resolveMatId === 'function') {
      const _cells = grid.cells;
      for (let _i = 0; _i < _cells.length; _i += 1) {
        const _v = _cells[_i];
        if ((_v >>> 24) !== 1) continue;
        const _r = (_v >>> 16) & 255;
        const _g = (_v >>> 8) & 255;
        const _b = _v & 255;
        const _maxC = _r > _g ? (_r > _b ? _r : _b) : (_g > _b ? _g : _b);
        const _minC = _r < _g ? (_r < _b ? _r : _b) : (_g < _b ? _g : _b);
        const _lum = (_r * 299 + _g * 587 + _b * 114) / 1000;
        const _key = _pbrClassify(_nm, _r, _g, _b, _maxC, _minC, _lum);
        if (_key !== _prim) {
          const _slot = grid._resolveMatId(_key);
          _cells[_i] = ((_slot & 255) << 24) | (_v & 0x00ffffff);
        }
      }
    }
    return _out;
  });
};
builder.bone = _pbrBone;
  const add = sculptor(builder);

  // 1. Spine 0 (Anterior Predator Thorax & Grounded Belly Keel at y = 0)
  add('spine_0', 'root', [0, 10, 11], [-9, 0, 1], [9, 21, 22], ({ point, loft }) => {
    loft(BODY_PROFILE, 4, 18, shadeBlackBassScale);
    s0ToHeadPlug.draw(loft, BACK_OLIVE);
    s0ToS1Plug.draw(loft, BACK_OLIVE);
    // Guarantee exact y = 0 contact across both LOD0 and LOD1
    for (let z = 6; z <= 14; z += 1) {
      for (let x = -2; x <= 2; x += 1) {
        point(x, 0, z, BELLY_CREAM(x, 0, z));
      }
    }
  });

  // 2. Head: Streamlined Predator Skull, Golden Eyes & Deeply Cleft Upper Jaw
  partMat(builder.bone, 'head', 'spine_0', [0, 11, 18], [-8, 3, 15], [8, 20, 35], ({ point, clear, loft }) => {
    loft(BODY_PROFILE, 18, 34, mouth.upper);
    mouth.dentition({ point }, true);
    headToS0Plug.draw(loft, BACK_OLIVE);

    // Option B micro-recessed golden-amber predator eyes
    for (const sx of [-1, 1]) {
      const ex = sx * 5;
      for (const y of [13, 14]) {
        for (const z of [25, 26]) {
          clear(sx * 6, y, z);
          clear(ex, y, z);
          point(sx * 4, y, z, EYE_PUPIL);
          const col = y === 13 && z === 26 ? EYE_PUPIL : y === 14 && z === 26 ? 0xfaf7e8 : EYE_GOLD;
          point(ex, y, z, col, 'eye_cornea');
        }
      }
      for (const y of [15, 16]) {
        for (const z of [24, 25, 26]) {
          point(ex, y, z, 0x3b4d2b, 'eyelid_skin');
          point(sx * 4, y, z, 0x3b4d2b, 'eyelid_skin');
        }
      }
      // Dark maxillary cheek stripe extending behind eye
      point(sx * 6, 10, 22, GILL_DARK(sx * 6, 10, 22));
      point(sx * 6, 9, 21, GILL_DARK(sx * 6, 9, 21));
    }
    // Interior-only vaulted palate roof for deep ambush mouth (exterior scale walls at |x| >= 1)
    for (let z = 30; z <= 31; z += 1) {
      for (let y = 3; y < 13; y += 1) clear(0, y, z);
      point(0, 13, z, mouth.meta.palate);
      point(0, 14, z, BACK_OLIVE(0, 14, z));
      for (const s of [-1, 1]) {
        for (let y = 3; y < 12; y += 1) clear(s, y, z);
        for (let y = 12; y <= 13; y += 1) point(s, y, z, shadeBlackBassScale(s, y, z, 0.2, s * 0.3));
        for (let y = 3; y < 10; y += 1) clear(s * 2, y, z);
        for (let y = 10; y <= 13; y += 1) point(s * 2, y, z, shadeBlackBassScale(s * 2, y, z, 0.0, s * 0.5));
      }
    }
  });

  // 3. Jaw: Deeply Cleft Wide Lower Mandible with Slightly Jutting Chin Tip
  partMat(builder.bone, 'jaw', 'head', [0, 9.5, 23], [-5, 5, 22], [5, 12, 36], ({ point, clear, loft }) => {
    loft(BODY_PROFILE, 23, 34, (x, y, z, v, u, depth) => {
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      if (c === mouth.meta.tongue || c === mouth.meta.gum) return shadeBlackBassScale(x, y, z, v, u);
      return c;
    });
    mouth.dentition({ point }, false);
    // Signature slightly projecting lower bass lip at z = 35
    for (let dx = -2; dx <= 2; dx += 1) {
      point(dx, 10, 35, JAW_EDGE(dx, 10, 35));
      if (Math.abs(dx) <= 1) {
        point(dx, 9, 35, BELLY_SILVER(dx, 9, 35));
      }
    }
    for (let z = 30; z <= 31; z += 1) {
      for (let y = 11; y <= 12; y += 1) clear(0, y, z);
      point(0, 9, z, BELLY_SILVER(0, 9, z));
      point(0, 10, z, mouth.meta.tongue);
      for (const s of [-1, 1]) {
        for (let y = 10; y <= 12; y += 1) clear(s, y, z);
        point(s, 9, z, BELLY_SILVER(s, 9, z));
        for (let y = 8; y <= 12; y += 1) clear(s * 2, y, z);
        point(s * 2, 7, z, BELLY_SILVER(s * 2, 7, z));
      }
    }
  });

  // 4. Spine 1 (Mid-Body Lateral Stripe Segment)
  add('spine_1', 'spine_0', [0, 11, 4], [-8, 1, -8], [8, 21, 7], ({ loft }) => {
    loft(BODY_PROFILE, -5, 4, shadeBlackBassScale);
    s1ToS0Plug.draw(loft, BACK_OLIVE);
    s1ToS2Plug.draw(loft, BACK_OLIVE);
  });

  // 5. Spine 2 (Posterior Muscular Flanks)
  add('spine_2', 'spine_1', [0, 11, -5], [-7, 2, -17], [7, 20, -2], ({ loft }) => {
    loft(BODY_PROFILE, -14, -5, shadeBlackBassScale);
    s2ToS1Plug.draw(loft, BACK_OLIVE);
    s2ToS3Plug.draw(loft, BACK_OLIVE);
  });

  // 6. Spine 3 (Pre-Peduncle Taper)
  add('spine_3', 'spine_2', [0, 11, -14], [-5, 4, -24], [5, 18, -11], ({ loft }) => {
    loft(BODY_PROFILE, -21, -14, shadeBlackBassScale);
    s3ToS2Plug.draw(loft, BACK_OLIVE);
    s3ToT0Plug.draw(loft, BACK_OLIVE_DARK);
  });

  // 7. Tail 0 (Caudal Peduncle)
  add('tail_0', 'spine_3', [0, 11, -21], [-4, 5, -29], [4, 17, -18], ({ loft }) => {
    loft(BODY_PROFILE, -26, -21, shadeBlackBassScale);
    t0ToS3Plug.draw(loft, BACK_OLIVE_DARK);
    t0ToT1Plug.draw(loft, BACK_OLIVE_DARK);
  });

  // 8. Tail 1 (Caudal Fin Root)
  add('tail_1', 'tail_0', [0, 11, -26], [-3, 3, -36], [3, 19, -24], ({ point, loft }) => {
    loft(BODY_PROFILE, -29, -26, shadeBlackBassScale);
    for (let z = -34; z <= -28; z += 1) {
      const u = (-28 - z) / 4;
      const halfH = Math.round(3.5 + 4.5 * u);
      for (let dy = -halfH; dy <= halfH; dy += 1) {
        const py = 11 + dy;
        const col = Math.abs(dy) % 2 === 0 ? FIN_SPINE(0, py, z) : FIN_OLIVE(0, py, z);
        point(0, py, z, col);
        if (Math.abs(dy) <= 4 && z >= -34) {
          point(-1, py, z, FIN_OLIVE(-1, py, z));
          point(1, py, z, FIN_OLIVE(1, py, z));
          if (Math.abs(dy) <= 2 && z <= -30) {
            point(-2, py, z, FIN_OLIVE(-2, py, z));
            point(2, py, z, FIN_OLIVE(2, py, z));
          }
        }
      }
    }
  });

  // 9. Tail 2 (Broad Powerful Fan Caudal Fin with Gentle Shallow Notch)
  add('tail_2', 'tail_1', [0, 11, -32], [-2, 1, -42], [2, 22, -28], ({ point }) => {
    for (let z = -34; z <= -28; z += 1) {
      for (let dy = -4; dy <= 4; dy += 1) {
        for (let dx = -1; dx <= 1; dx += 1) point(dx, 11 + dy, z, FIN_OLIVE(dx, 11 + dy, z));
      }
    }
    for (let z = -41; z <= -31; z += 1) {
      const u = (-31 - z) / 10;
      const outerH = Math.round(8.0 + 3.2 * u);
      const notchH = u > 0.6 ? Math.round((u - 0.6) * 7.5) : 0;
      for (let dy = -outerH; dy <= outerH; dy += 1) {
        if (Math.abs(dy) < notchH) continue;
        const py = 11 + dy;
        if (py < 1 || py > 21) continue;
        const isEdge = z === -41 || Math.abs(dy) === outerH || Math.abs(dy) === notchH;
        const isRay = Math.abs(dy) % 2 === 0;
        const col = isEdge
          ? FIN_EDGE(0, py, z)
          : isRay
            ? FIN_SPINE(0, py, z)
            : FIN_OLIVE(0, py, z);
        point(0, py, z, col);
      }
    }
  });

  // 10a. Anterior Spiny Dorsal Fin (`fin_dorsal_front`)
  add('fin_dorsal_front', 'spine_0', [0, 20, 8], [-2, 18, 0], [2, 29, 15], ({ point }) => {
    fillVerticalBassFin(
      point,
      2,
      14,
      () => 19.5,
      (u) => 3 + 5.2 * Math.sin(u * Math.PI * 0.9),
      true,
      1,
    );
  });

  // 10b. Posterior Soft-Ray Dorsal Fin (`fin_dorsal_rear`)
  add('fin_dorsal_rear', 'spine_2', [0, 19, -8], [-2, 16, -16], [2, 28, -1], ({ point }) => {
    fillVerticalBassFin(
      point,
      -15,
      -2,
      (u) => 17.8 + 1.4 * u,
      (u) => 3.5 + 4.5 * Math.sin(u * Math.PI),
      false,
      1,
    );
  });

  // 11. Paired Pectoral Fins (`fin_pectoral_L`, `fin_pectoral_R`)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const xBase = sx * 6;
    add(
      `fin_pectoral_${sideName}`,
      'spine_0',
      [xBase, 6, 15],
      [Math.min(xBase, xBase + sx * 10) - 1, 1, 5],
      [Math.max(xBase, xBase + sx * 10) + 1, 10, 17],
      ({ point }) => {
        fillPairedBassFin(point, sx, xBase, 6, 15, 9, 6, 2.8);
      },
    );
  }

  // 12. Paired Pelvic Fins (`fin_pelvic_L`, `fin_pelvic_R`)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const xBase = sx * 4;
    add(
      `fin_pelvic_${sideName}`,
      'spine_1',
      [xBase, 3, 5],
      [Math.min(xBase, xBase + sx * 7) - 1, 0, -4],
      [Math.max(xBase, xBase + sx * 7) + 1, 6, 7],
      ({ point }) => {
        fillPairedBassFin(point, sx, xBase, 3, 5, 6, 5, 2.2);
      },
    );
  }

  // 13. Anal Fin (`fin_anal`)
  add('fin_anal', 'spine_3', [0, 5, -14], [-2, 1, -22], [2, 8, -10], ({ point }) => {
    fillVerticalBassFin(
      point,
      -20,
      -11,
      () => 5.5,
      (u) => -(2.2 + 3.2 * Math.sin(u * Math.PI)),
      false,
      0,
    );
  });

  const handle = builder.complete();
  handle.groundOffsetY = 0;
  return handle;
}

/* ============================================================================
 * 6. Lazy-Load Catalog Exports
 * ========================================================================== */

export const DEFAULT_BOUNDS = Object.freeze({
  width: 0.27,
  height: 0.22,
  depth: 0.59,
});

export const COLLIDERS = Object.freeze([
  Object.freeze({
    type: 'capsule',
    radius: 0.12,
    height: 0.58,
    offset: Object.freeze({ x: 0, y: 0.11, z: 0 }),
  }),
]);

export const BUDGET = Object.freeze({
  maxVertices: 45000,
  maxTriangles: 32000,
  maxDrawCalls: 22,
});

export const ICON_RECIPE = Object.freeze({
  cameraOffset: Object.freeze([0.46, 0.24, 0.5]),
  targetOffset: Object.freeze([0, 0.1, -0.02]),
  fov: 34,
});

export const CREATURE_META = Object.freeze({
  ecologicalGroup: 'river_ambush_predator',
  polityId: 'concord_emerald_bough',
  sizeTier: 'small_fauna',
  bodySizeM: 0.4,
  rigCategory: 'serpentine_aquatic',
  habitatMedium: 'amphibious',
  dietType: 'predator',
  sculptMode: 'fish_deep_carp_bream',
});

function _w8aOrig_buildVisual(ctx = {}) {
  return build(ctx);
}

function _w8aOrig_createInstance(config = {}) {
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

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  packId: PACK_ID,
  name: '宽口黑鲈',
  nameEn: 'Largemouth Dark-Back River Bass',
  lore: '潜伏在沉木与水草阴影处伏击小鱼的凶猛江鲈，背呈墨绿且口裂宽阔，中钩后挣扎猛烈，清蒸蒜瓣肉无小刺。',
  category: 'fauna',
  subCategory: 'freshwater_fish',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'flora',
    'aquatic',
    'fish',
    'black_bass',
    'river_predator',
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
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: 'Instinct',
  attackStyle: 'canid_lunge_bite',
  availableActions: AVAILABLE_ACTIONS,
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
