/**
 * @file src/content/packs/flora/seasonal_crops_orchards_fish/p3f_deeppool_snakehead.js
 * Session 5 Phase 3 - Wave P3F18 - Seat neon02
 *
 * Asset: `c7_life_deeppool_snakehead`
 * Pack: `pack_c7_seasonal_crops_orchards_fish`
 * Name: 深潭黑乌鳢 / Python-Patterned Deep-Pool Snakehead
 *
 * Creature V3.2 Craft Highlights:
 * - Continuously lofted cylindrical benthic predator (`axialProfile`, `sculptor`, `loftSocketPlug`)
 *   with flattened snake-like head, slightly protruding lower jaw, glossy wet dark-umber scales
 *   (`glaze`), bold python-like irregular jet-black dorsal/lateral blotches, pale
 *   ash-white belly, continuous long dorsal & anal fins, broad rounded fan caudal fin, and wide
 *   fan-shaped pectoral fins (`pectoral_L/R`).
 * - Flexible 5-segment articulating spine & tail chain (`spine_01 -> spine_02 -> spine_03 ->
 *   tail_01 -> tail_02`) driving sinuous swimming and tail-sweep strikes.
 * - Full predatory oral cavity, tongue & sharp fine teeth via `oralSculpt` (`oral: mouth.meta`).
 * - Wired to `JointConstraints` (`jointLimits`) and `motionFit` (`preset: 'gel'`), with ventral
 *   fin/belly baseline strictly flush at `y = 0` on both LOD0 and LOD1.
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "aquatic_swimmer",
  archetype: "aquatic_swimmer",
  intelligenceTier: "Instinct",
  dignityTier: "WildPredator",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.0085,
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
        -0.04245,
        0.0085,
        0.0595
      ],
      "max": [
        -0.03395,
        0.0255,
        0.085
      ]
    },
    "center": [
      -0.0382,
      0.017,
      0.07225
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.0085,
    "pupilShape": "Round",
    "irisHex": "#e89422",
    "eyelidHex": "#383024",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e89422",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.04255,
        0.0085,
        0.0595
      ],
      "max": [
        0.05105,
        0.0255,
        0.085
      ]
    },
    "center": [
      0.0468,
      0.017,
      0.07225
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.0085,
    "pupilShape": "Round",
    "irisHex": "#e89422",
    "eyelidHex": "#383024",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e89422",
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


export const ASSET_ID = 'c7_life_deeppool_snakehead';
export const PACK_ID = 'pack_c7_seasonal_crops_orchards_fish';
export const VOXEL_SIZE = 0.0085;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'swim',
  'dive',
  'surface',
  'bank',
  'attack',
  'special',
  'attack_bite',
  'attack_tail_sweep',
  'hit_flinch',
  'stagger',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.24,
  moodTint: Object.freeze([0.91, 0.58, 0.13]),
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.04245, 0.0085, 0.0595], max: [-0.03395, 0.0255, 0.085] }, center: [-0.0382, 0.017, 0.07225], facing: [-1, 0, 0], voxelSize: 0.0085, pupilShape: 'Round', irisHex: '#e89422', eyelidHex: '#383024', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.04255, 0.0085, 0.0595], max: [0.05105, 0.0255, 0.085] }, center: [0.0468, 0.017, 0.07225], facing: [1, 0, 0], voxelSize: 0.0085, pupilShape: 'Round', irisHex: '#e89422', eyelidHex: '#383024', nocturnal: true },
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'aquatic',
  strideHz: 1.15,
  sway: 0.16,
  lateral: 0.09,
  counter: 0.06,
  tailLag: 0.86,
  crestLag: 0.24,
  breathHz: 0.52,
  breath: 0.012,
  curiosity: 0.28,
  idle: 'prowl',
  windup: 0.24,
  strike: 0.12,
  recovery: 0.34,
  availableActions: AVAILABLE_ACTIONS,
  anatomicalPreset: 'gel',
  attackStyle: 'tongue_snap',
  intelligenceTier: 'Instinct',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
});

// Python-patterned deep-pool snakehead palette (never 0)
const PAL = Object.freeze({
  umberDeep: 0x262119,
  umberMid: 0x383024,
  umberOlive: 0x4b412e,
  oliveRim: 0x62553a,
  pythonBlack: 0x171615,
  pythonEdge: 0x22201d,
  bellyAsh: 0xc9c8bf,
  bellyShade: 0xa6a59a,
  finMembrane: 0x3d362a,
  finRay: 0x241f18,
  finTip: 0x5c523e,
  pectoralBase: 0x4a4233,
  pectoralEdge: 0x6e644f,
  gillSlit: 0x1c1715,
  eyeAmber: 0xe89422,
  eyePupil: 0x161210,
  eyeGlint: 0xfaf7ef,
  toothIvory: 0xf7f2e6,
  throat: 0x3b1b22,
  palate: 0x823b48,
  gum: 0x2e2420,
  tongue: 0xd16e80,
});

// Irregular python-like dark blotch centers along dorsal & lateral flanks [z, vCenter, rZ, rV]
const PYTHON_BLOTCHES = Object.freeze([
  [26, 0.38, 3.4, 0.36],
  [18, 0.42, 4.2, 0.38],
  [13, -0.05, 3.6, 0.32],
  [5, 0.44, 4.6, 0.4],
  [-1, -0.08, 4.0, 0.34],
  [-9, 0.4, 4.5, 0.38],
  [-15, -0.06, 3.8, 0.32],
  [-22, 0.38, 4.2, 0.36],
  [-29, -0.04, 3.5, 0.32],
  [-34, 0.36, 3.2, 0.34],
]);

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function shadeSnakehead(x, y, z, v = 0) {
  const n = hash3(x, y, z);
  // Ash-white benthic belly with subtle dark speckles
  if (v < -0.42) {
    if (n > 0.92) return PAL.umberMid;
    return v < -0.65 ? PAL.bellyAsh : PAL.bellyShade;
  }

  // Python-patterned irregular jet-black dorsal & lateral blotches
  const wobble = Math.sin(z * 0.42 + x * 0.35) * 0.14;
  for (let i = 0; i < PYTHON_BLOTCHES.length; i++) {
    const [bz, bv, rz, rv] = PYTHON_BLOTCHES[i];
    const dz = (z - bz) / rz;
    const dv = (v - bv) / rv;
    const d = Math.sqrt(dz * dz + dv * dv) + wobble;
    if (d <= 0.85) return d > 0.62 ? PAL.pythonEdge : PAL.pythonBlack;
    if (d <= 1.05 && v > -0.25) return PAL.oliveRim;
  }

  if (v > 0.55) return n > 0.45 ? PAL.umberDeep : PAL.umberMid;
  return n > 0.65 ? PAL.umberOlive : n > 0.25 ? PAL.umberMid : PAL.umberDeep;
}

export const JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.24, 0.24], ry: [-0.28, 0.28], rz: [-0.25, 0.25] }),
  head: jointLimits('head', false, { rx: [-0.24, 0.26], ry: [-0.34, 0.34], rz: [-0.22, 0.22] }),
  jaw: jointLimits('jaw', false, { rx: [-0.04, 0.65], ry: [-0.05, 0.05], rz: [-0.05, 0.05] }),
  pectoral_L: jointLimits('pectoral_L', false, { rx: [-0.45, 0.45], ry: [-0.6, 0.5], rz: [-0.45, 0.45] }),
  pectoral_R: jointLimits('pectoral_R', false, { rx: [-0.45, 0.45], ry: [-0.5, 0.6], rz: [-0.45, 0.45] }),
  spine_01: jointLimits('spine_01', false, { rx: [-0.22, 0.22], ry: [-0.42, 0.42], rz: [-0.24, 0.24] }),
  spine_02: jointLimits('spine_02', false, { rx: [-0.18, 0.18], ry: [-0.36, 0.36], rz: [-0.18, 0.18] }),
  spine_03: jointLimits('spine_03', false, { rx: [-0.18, 0.18], ry: [-0.38, 0.38], rz: [-0.18, 0.18] }),
  tail_01: jointLimits('tail_01', false, { rx: [-0.20, 0.20], ry: [-0.42, 0.42], rz: [-0.20, 0.20] }),
  tail_02: jointLimits('tail_02', false, { rx: [-0.3, 0.3], ry: [-0.72, 0.72], rz: [-0.35, 0.35] }),
});

// Aquatic gel-base motionFit contact anchored to ventral torso baseline at y = 0
export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'gel',
  contacts: Object.freeze([
    Object.freeze({
      id: 'base',
      chain: Object.freeze(['torso']),
      at: Object.freeze([0, -10 * VOXEL_SIZE, 0]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

// Cylindrical predatory snakehead axial profile [z, centreY, rx, ry] (-39 to +38)
const SNAKEHEAD_PROFILE = axialProfile([
  [-39, 10.2, 2.0, 3.6],
  [-30, 10.4, 3.4, 5.2],
  [-20, 10.6, 5.2, 6.6],
  [-8, 10.8, 6.6, 7.6],
  [6, 11.0, 7.4, 8.0],
  [18, 10.8, 7.6, 7.4],
  [26, 10.4, 7.2, 5.8],
  [33, 9.8, 5.8, 4.0],
  [38, 9.4, 3.6, 2.4],
]);

// Material-aware bone sculptor for glossy wet fish scales (`glaze`)
function createMaterialPart(rigHandle) {
  return (name, parent, pivot, lo, hi, draw) => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    rigHandle.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const clear = (x, y, z) => g.clear(x - a, y - b, z - c);
      const point = (x, y, z, color, mat = 1) => {
        if (color) g.set(x - a, y - b, z - c, color, mat);
      };
      const rod = (nodes, color, mat = 1) => {
        g.sculptTaperedSpine(
          nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
          { color, material: mat, stepsPerSeg: 44 }
        );
      };
      const loft = (profile, start, end, shade) => {
        for (let z = start; z <= end; z++) {
          const [cy, rx, ry] = profile(z);
          for (let x = -Math.floor(rx); x <= rx; x++) {
            const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
            for (let y = Math.ceil(cy - dy); y <= cy + dy; y++) {
              const res = shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
              if (res == null) continue;
              if (Array.isArray(res)) point(x, y, z, res[0], res[1]);
              else point(x, y, z, res, 1);
            }
          }
        }
      };
      draw({ point, clear, rod, loft });
    });
  };
}

function fillBox(point, x0, y0, z0, x1, y1, z1, colorOrFn, mat = 1) {
  const fn = typeof colorOrFn === 'function' ? colorOrFn : () => colorOrFn;
  for (let z = z0; z <= z1; z++) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const res = fn(x, y, z);
        if (res == null) continue;
        if (Array.isArray(res)) point(x, y, z, res[0], res[1]);
        else point(x, y, z, res, mat);
      }
    }
  }
}

/**
 * Draw continuous snakehead dorsal fin ridge on top of any spine segment.
 */
function drawDorsalFinRibbon(point, zStart, zEnd, height = 5) {
  for (let z = zStart; z <= zEnd; z++) {
    const [cy, , ry] = SNAKEHEAD_PROFILE(z);
    const yBase = Math.floor(cy + ry) - 1;
    const isRay = (Math.abs(z) % 3 === 0);
    for (let h = 0; h <= height; h++) {
      const y = yBase + h;
      const col = h === height ? PAL.finTip : (isRay ? PAL.finRay : PAL.finMembrane);
      point(0, y, z, col);
      if (h <= 1) {
        point(-1, y, z, PAL.finRay);
        point(1, y, z, PAL.finRay);
      }
    }
  }
}

/**
 * Draw continuous snakehead anal fin ribbon underneath posterior spine segments,
 * reaching strictly flush to y = 0..1 on the deepest section so min.y === 0.
 */
function drawAnalFinRibbon(point, zStart, zEnd, yFloor = 0) {
  for (let z = zStart; z <= zEnd; z++) {
    const [cy, , ry] = SNAKEHEAD_PROFILE(z);
    const yTop = Math.ceil(cy - ry) + 1;
    const isRay = (Math.abs(z) % 3 === 0);
    for (let y = yFloor; y <= yTop; y++) {
      const col = y === yFloor ? PAL.finTip : (isRay ? PAL.finRay : PAL.finMembrane);
      point(0, y, z, col);
      if (y <= yFloor + 1) {
        point(-1, y, z, PAL.finRay);
        point(1, y, z, PAL.finRay);
      }
    }
  }
}

function _w8aOrig_buildVisual(ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const normalizedCtx = { ...ctx, lodLevel };

  const mouth = oralSculpt(SNAKEHEAD_PROFILE, {
    hinge: [0, 8.4, 27],
    lip: () => 9.2,
    tip: 38,
    baleen: false,
    skin: (x, y, z) => (y <= 7 ? PAL.bellyShade : shadeSnakehead(x, y, z, 0)),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE, 'serpentine_aquatic', normalizedCtx, {
    eyeProfile: EYE_PROFILE,
    eyeSockets: EYE_SOCKETS,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    limits: JOINT_LIMITS,
    motionFit: MOTION_FIT,
    oral: { ...mouth.meta, back: 29, tip: 36 },
    lodStep: 2,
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
        if (!val) continue;
        const _s = val >>> 24;
        const _ck = _s > 0 ? g.materialKeys[_s - 1] : undefined;
        if (_ck === 'eye_cornea' || _ck === 'eyelid_skin') continue;
        const rgb = val & 0xFFFFFF;
        const r = (rgb >>> 16) & 255;
        const gr = (rgb >>> 8) & 255;
        const b = rgb & 255;
        const nextKey = (/jaw/.test(name) && r > 195 && gr > 185 && b > 165) ? 'plaster' : (/jaw|head/.test(name) && r > 115 && r > gr + 25) ? 'skin_living' : 'scale';
        if (nextKey && nextKey !== _ck) {
          cells[i] = ((_w13EnsureMat(g, nextKey) << 24) | rgb) >>> 0;
        }
      }
    });
  };

  const part = sculptor(rigHandle);
  const partMat = createMaterialPart(rigHandle);

  const plugHead = loftSocketPlug(SNAKEHEAD_PROFILE, 22, -1, 0.34, 2);
  const plugS1 = loftSocketPlug(SNAKEHEAD_PROFILE, 8, 1, 0.62, 3);
  const plugS2 = loftSocketPlug(SNAKEHEAD_PROFILE, -4, 1, 0.62, 3);
  const plugS3 = loftSocketPlug(SNAKEHEAD_PROFILE, -16, 1, 0.62, 3);
  const plugT1 = loftSocketPlug(SNAKEHEAD_PROFILE, -28, 1, 0.62, 3);

  // 1. TORSO: Broad muscular anterior trunk with gill covers, dorsal fin origin & ventral fins
  partMat('torso', 'root', [0, 10, 14], [-9, 0, 6], [9, 25, 24], ({ point, loft }) => {
    loft(SNAKEHEAD_PROFILE, 8, 22, (x, y, z, v) => {
      // Curved operculum gill slit line near z = 20..21
      if (z === 21 && Math.abs(x) >= 6 && v > -0.35 && v < 0.35) return PAL.gillSlit;
      if (v > -0.35) return [shadeSnakehead(x, y, z, v), 'scale'];
      return shadeSnakehead(x, y, z, v);
    });
    drawDorsalFinRibbon(point, 8, 16, 4);
    // Paired small pelvic ventral fins touching y = 0..2 so anterior resting plane is flush
    for (const s of [-1, 1]) {
      fillBox(point, s * 3 - 1, 0, 10, s * 3 + 1, 3, 15, (x, y, z) => {
        if (y === 0 && (z === 10 || z === 15)) return null;
        return y <= 1 ? PAL.finTip : PAL.finMembrane;
      });
    }
  });

  // 2. HEAD: Flattened snake-like predatory skull, amber eyes & sharp upper teeth
  const isOralCol = (c) => c === PAL.gum || c === PAL.palate || c === PAL.tongue || c === mouth.meta.throat || c === PAL.throat;
  partMat('head', 'torso', [0, 10, 22], [-9, 5, 19], [9, 19, 40], ({ point, clear, loft }) => {
    plugHead.draw(loft, (x, y, z) => shadeSnakehead(x, y, z, 0));
    loft(SNAKEHEAD_PROFILE, 22, 38, (x, y, z, v, u, depth) => {
      if (z >= 27) {
        const oral = mouth.upper(x, y, z, v, u, depth);
        if (oral === null) return null;
        if (isOralCol(oral)) return shadeSnakehead(x, y, z, v);
      }
      if (v > -0.3) return [shadeSnakehead(x, y, z, v), 'scale'];
      return shadeSnakehead(x, y, z, v);
    });

    mouth.dentition({ point }, true);

    // Option B micro-recessed amber-orange snakehead eyes perched on flattened brow
    for (const s of [-1, 1]) {
      for (let ey = 11; ey <= 14; ey++) {
        for (let ez = 29; ez <= 32; ez++) {
          clear(s * 7, ey, ez);
          clear(s * 6, ey, ez);
          point(s * 4, ey, ez, 0x161210);
        }
      }
      for (let ez = 29; ez <= 32; ez++) {
        point(s * 6, 15, ez, PAL.umberDeep);
        point(s * 5, 15, ez, PAL.umberDeep);
        point(s * 6, 13, ez, PAL.umberMid, 'eyelid_skin');
        point(s * 6, 14, ez, PAL.umberMid, 'eyelid_skin');
        point(s * 5, 13, ez, PAL.umberMid, 'eyelid_skin');
        point(s * 5, 14, ez, PAL.umberMid, 'eyelid_skin');
      }
      for (let ey = 11; ey <= 12; ey++) {
        for (let ez = 29; ez <= 31; ez++) {
          const isPupil = ey === 12 && ez === 30;
          const isGlint = ey === 12 && ez === 31;
          const col = isPupil ? PAL.eyePupil : isGlint ? PAL.eyeGlint : PAL.eyeAmber;
          point(s * 5, ey, ez, col, 'eye_cornea');
        }
      }
      // Tubular anterior sensory nostrils near snout tip
      point(s * 2, 12, 36, PAL.umberDeep);
    }
    // Sealed interior throat bulkhead at z = 27..28 wrapped in exterior snakehead scales
    for (let z = 27; z <= 28; z++) {
      for (let y = 6; y <= 10; y++) {
        for (let x = -2; x <= 2; x++) point(x, y, z, mouth.meta.throat);
        point(-3, y, z, PAL.umberDeep);
        point(3, y, z, PAL.umberDeep);
      }
      for (let x = -2; x <= 2; x++) {
        point(x, 5, z, PAL.bellyShade);
        point(x, 11, z, PAL.umberMid);
      }
    }
    // Interior-only vaulted palate cavity at z = 31..33
    for (let z = 31; z <= 33; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const roofY = ax === 0 ? 11 : ax === 1 ? 9 : 8;
        for (let y = 5; y < roofY; y++) clear(x, y, z);
        if (ax === 0) {
          point(x, roofY, z, PAL.palate);
          point(x, roofY + 1, z, PAL.umberMid);
        } else {
          for (let y = roofY; y <= 11; y++) point(x, y, z, PAL.umberDeep);
        }
      }
    }
    for (let z = 34; z <= 39; z++) {
      for (let x = -1; x <= 1; x++) {
        for (let y = 5; y <= 8; y++) clear(x, y, z);
      }
    }
    point(0, 11, 34, PAL.umberMid);
  });

  // 3. JAW: Slightly protruding lower snakehead jaw with sharp fine teeth via oralSculpt
  part('jaw', 'head', [0, 8, 27], [-6, 3, 27], [6, 11, 40], ({ point, rod, loft }) => {
    const troughAt = (x) => (Math.abs(x) === 2 ? 8 : 6);
    const safePt = (x, y, z, col) => {
      if (z >= 31 && z <= 33 && Math.abs(x) <= 2 && y > troughAt(x)) return;
      point(x, y, z, col);
    };
    loft(SNAKEHEAD_PROFILE, 27, 38, (x, y, z, v, u, depth) => {
      if (z >= 31 && z <= 33 && Math.abs(x) <= 2 && y > troughAt(x)) return null;
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      return isOralCol(c) ? (y <= 6 ? PAL.bellyShade : PAL.umberDeep) : c;
    });
    mouth.dentition({ point: safePt }, false);
    // Signature slightly jutting snakehead lower chin lip at z = 39
    fillBox(safePt, -2, 7, 38, 2, 9, 39, (x, y, z) => {
      if (y === 9 && z === 39 && Math.abs(x) <= 1) return PAL.toothIvory;
      return y === 7 ? PAL.bellyShade : PAL.umberDeep;
    });
    for (let z = 31; z <= 33; z++) {
      for (let x = -2; x <= 2; x++) point(x, 5, z, PAL.bellyShade);
      for (const sx of [-2, 2]) {
        for (let y = 6; y <= 8; y++) point(sx, y, z, PAL.umberDeep);
      }
      for (const sx of [-1, 1]) point(sx, 6, z, PAL.bellyShade);
      point(0, 6, z, PAL.tongue);
    }
    for (let z = 34; z <= 38; z++) {
      for (let x = -1; x <= 1; x++) {
        point(x, 5, z, PAL.bellyShade);
        point(x, 6, z, PAL.bellyShade);
      }
    }
  });

  // 4 & 5. PECTORAL_L / PECTORAL_R: Broad muscular fan-shaped pectoral fins
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const loX = s < 0 ? -18 : 6;
    const hiX = s < 0 ? -6 : 18;
    part(`pectoral_${side}`, 'torso', [s * 7, 7, 19], [loX, 3, 11], [hiX, 11, 21], ({ point }) => {
      for (let d = 0; d <= 9; d++) {
        const t = d / 9;
        const fx = Math.round(s * (7.2 + t * 9.5));
        const fzCenter = 19 - t * 6.0;
        const fyCenter = 7.2 - t * 1.4;
        const halfH = Math.max(1, Math.round(1.5 + Math.sin(t * Math.PI) * 2.2));
        const halfZ = Math.max(1, Math.round(1.5 + t * 1.5));
        for (let z = Math.round(fzCenter - halfZ); z <= Math.round(fzCenter + halfZ); z++) {
          for (let y = Math.round(fyCenter - halfH); y <= Math.round(fyCenter + halfH); y++) {
            const isEdge = d >= 8 || Math.abs(y - fyCenter) >= halfH;
            const isRay = (Math.abs(y) % 2 === 0);
            point(fx, y, z, isEdge ? PAL.pectoralEdge : (isRay ? PAL.finRay : PAL.pectoralBase));
          }
        }
      }
    });
  }

  // 6. SPINE_01: Anterior-mid flexible trunk segment with long dorsal fin ribbon
  partMat('spine_01', 'torso', [0, 11, 8], [-9, 2, -6], [9, 25, plugS1.to + 2], ({ point, loft }) => {
    plugS1.draw(loft, (x, y, z) => shadeSnakehead(x, y, z, 0));
    loft(SNAKEHEAD_PROFILE, -4, 8, (x, y, z, v) => {
      if (v > -0.35) return [shadeSnakehead(x, y, z, v), 'scale'];
      return shadeSnakehead(x, y, z, v);
    });
    drawDorsalFinRibbon(point, -4, 8, 5);
  });

  // 7. SPINE_02: Mid-posterior flexible trunk segment with long dorsal + anal fin flush at y = 0
  partMat('spine_02', 'spine_01', [0, 11, -4], [-8, 0, -18], [8, 25, plugS2.to + 2], ({ point, loft }) => {
    plugS2.draw(loft, (x, y, z) => shadeSnakehead(x, y, z, 0));
    loft(SNAKEHEAD_PROFILE, -16, -4, (x, y, z, v) => {
      if (v > -0.35) return [shadeSnakehead(x, y, z, v), 'scale'];
      return shadeSnakehead(x, y, z, v);
    });
    drawDorsalFinRibbon(point, -16, 0, 5);
    drawAnalFinRibbon(point, -16, 0, 0);
  });

  // 8. SPINE_03: Posterior flexible trunk segment with continuous dorsal + anal fins
  partMat('spine_03', 'spine_02', [0, 10.5, -16], [-7, 0, -30], [7, 23, plugS3.to + 2], ({ point, loft }) => {
    plugS3.draw(loft, (x, y, z) => shadeSnakehead(x, y, z, 0));
    loft(SNAKEHEAD_PROFILE, -28, -16, (x, y, z, v) => {
      if (v > -0.35) return [shadeSnakehead(x, y, z, v), 'scale'];
      return shadeSnakehead(x, y, z, v);
    });
    drawDorsalFinRibbon(point, -28, -12, 4);
    drawAnalFinRibbon(point, -28, -12, 1);
  });

  // 9. TAIL_01: Muscular narrowing caudal peduncle with dorsal & anal fin tapers
  partMat('tail_01', 'spine_03', [0, 10.2, -28], [-5, 2, -41], [5, 21, plugT1.to + 2], ({ point, loft }) => {
    plugT1.draw(loft, (x, y, z) => shadeSnakehead(x, y, z, 0));
    loft(SNAKEHEAD_PROFILE, -39, -28, (x, y, z, v) => {
      if (v > -0.3) return [shadeSnakehead(x, y, z, v), 'scale'];
      return shadeSnakehead(x, y, z, v);
    });
    drawDorsalFinRibbon(point, -36, -24, 3);
    drawAnalFinRibbon(point, -36, -24, 3);
  });

  // 10. TAIL_02: Signature broad rounded fan-shaped snakehead caudal fin with dark bands
  part('tail_02', 'tail_01', [0, 10.2, -39], [-3, 1, -53], [3, 20, -37], ({ point }) => {
    for (let d = 0; d <= 13; d++) {
      const t = d / 13;
      const z = -39 - d;
      // Classic rounded snakehead fan profile (not forked!)
      const halfH = Math.round(3.6 + Math.sin(Math.min(1, t * 1.08) * Math.PI * 0.72) * 5.6);
      const yMin = Math.max(1, Math.round(10.2 - halfH));
      const yMax = Math.min(19, Math.round(10.2 + halfH));
      for (let y = yMin; y <= yMax; y++) {
        // Round off rear corners cleanly
        const dy = (y - 10.2) / (halfH + 0.5);
        if (t > 0.75 && dy * dy + ((t - 0.75) / 0.28) ** 2 > 1.05) continue;
        const isBand = (d === 4 || d === 9);
        const isRay = (Math.abs(y - 10) % 2 === 0);
        const col = d >= 12 ? PAL.finTip : (isBand ? PAL.pythonBlack : (isRay ? PAL.finRay : PAL.finMembrane));
        point(0, y, z, col);
        if (d <= 3) {
          point(-1, y, z, PAL.finRay);
          point(1, y, z, PAL.finRay);
        }
      }
    }
  });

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

function _w8aOrig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

function _w8aOrig_build(ctx = {}) {
  return buildVisual(ctx);
}

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '深潭黑乌鳢',
  nameEn: 'Python-Patterned Deep-Pool Snakehead',
  lore: '老潭水底枯木间静伏的圆筒黑斑猛鱼，头扁似蛇且生命力强悍，喜吞水面青蛙拟饵，片出雪白鱼片煮酸汤极嫩。',
  category: 'fauna',
  domain: 'flora',
  rigCategory: 'aquatic',
  sizeTier: 'small_fauna',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  voxelSizeMeters: VOXEL_SIZE,
  tags: Object.freeze(['flora', 'aquatic', 'fish', 'black_snakehead', 'deep_pool']),
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  buildVisual,
  createInstance,
  build,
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
