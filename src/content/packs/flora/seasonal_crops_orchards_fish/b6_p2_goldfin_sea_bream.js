/**
 * @file src/content/packs/flora/seasonal_crops_orchards_fish/b6_p2_goldfin_sea_bream.js
 * Creature V3.2 coastal marine module: Goldfin Sea Bream (金鳍黄鲷, c7_life_goldfin_sea_bream).
 * Deep-bodied laterally compressed coastal sea bream with silver-rose to warm-gold large scales,
 * iconic golden interorbital brow band, sharp spiny dorsal fin, bright golden pectoral and pelvic
 * fins, articulated shell-crushing jaw via oralSculpt, continuous multi-segment flexible spine
 * (spine_0..spine_3 + tail_0..tail_2), and gold-trimmed crescent forked tail grounded at y = 0.
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, sculptor, loftSocketPlug } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import { CANONICAL_COORDINATES, CANONICAL_UNITS, CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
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
  voxelSizeMeters: 0.007,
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
        -0.021,
        0,
        0.056
      ],
      "max": [
        -0.014,
        0.014,
        0.077
      ]
    },
    "center": [
      -0.0175,
      0.007,
      0.0665
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.007,
    "pupilShape": "Round",
    "irisHex": "#f2c94c",
    "eyelidHex": "#c94258",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f2c94c",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.021,
        0,
        0.056
      ],
      "max": [
        0.028,
        0.014,
        0.077
      ]
    },
    "center": [
      0.0245,
      0.007,
      0.0665
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.007,
    "pupilShape": "Round",
    "irisHex": "#f2c94c",
    "eyelidHex": "#c94258",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f2c94c",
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


export const ASSET_ID = 'c7_life_goldfin_sea_bream';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c7_seasonal_crops_orchards_fish';
export const VOXEL_SIZE = 0.007;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'swim',
  'dive',
  'surface',
  'bank',
  'attack_charge',
  'attack_bite',
  'attack_tail_sweep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.14,
  moodTint: Object.freeze([0.95, 0.79, 0.30]),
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

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.021, 0, 0.056], max: [-0.014, 0.014, 0.077] }, center: [-0.0175, 0.007, 0.0665], facing: [-1, 0, 0], voxelSize: 0.007, pupilShape: 'Round', irisHex: '#f2c94c', eyelidHex: '#c94258', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.021, 0, 0.056], max: [0.028, 0.014, 0.077] }, center: [0.0245, 0.007, 0.0665], facing: [1, 0, 0], voxelSize: 0.007, pupilShape: 'Round', irisHex: '#f2c94c', eyelidHex: '#c94258', nocturnal: false },
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'aquatic',
  idle: 'coil',
  tailLag: 0.88,
  strideHz: 1.88,
  sway: 0.15,
  bob: 0.003,
  jawOpen: 0.38,
  availableActions: AVAILABLE_ACTIONS,
  anatomicalPreset: 'gel',
  attackStyle: 'tail_whip',
  intelligenceTier: 'Instinct',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
});

const BREAM_JOINT_LIMITS = Object.freeze({
  head: jointLimits('head', false, { rx: [-0.2, 0.2], ry: [-0.26, 0.26], rz: [-0.14, 0.14], bend: 0.28 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.44], ry: [0, 0], rz: [0, 0] }),
  spine_1: jointLimits('spine_1', false, { rx: [-0.18, 0.18], ry: [-0.3, 0.3], rz: [-0.14, 0.14], bend: 0.32 }),
  spine_2: jointLimits('spine_2', false, { rx: [-0.2, 0.2], ry: [-0.36, 0.36], rz: [-0.16, 0.16], bend: 0.38 }),
  spine_3: jointLimits('spine_3', false, { rx: [-0.22, 0.22], ry: [-0.42, 0.42], rz: [-0.18, 0.18], bend: 0.44 }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.24, 0.24], ry: [-0.48, 0.48], rz: [-0.2, 0.2], bend: 0.5 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.26, 0.26], ry: [-0.54, 0.54], rz: [-0.22, 0.22], bend: 0.56 }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.26, 0.26], ry: [-0.6, 0.6], rz: [-0.24, 0.24], bend: 0.62 }),
  fin_L: jointLimits('fin_L', false, { rx: [-0.46, 0.46], ry: [-0.5, 0.5], rz: [-0.56, 0.56] }),
  fin_R: jointLimits('fin_R', false, { rx: [-0.46, 0.46], ry: [-0.5, 0.5], rz: [-0.56, 0.56] }),
  pelvic_fin_L: jointLimits('pelvic_fin_L', false, { rx: [-0.36, 0.36], ry: [-0.38, 0.38], rz: [-0.42, 0.42] }),
  pelvic_fin_R: jointLimits('pelvic_fin_R', false, { rx: [-0.36, 0.36], ry: [-0.38, 0.38], rz: [-0.42, 0.42] }),
  dorsal_fin: jointLimits('dorsal_fin', false, { rx: [-0.18, 0.18], ry: [-0.28, 0.28], rz: [-0.3, 0.3] }),
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'gel',
  contacts: Object.freeze([
    Object.freeze({
      id: 'base',
      chain: Object.freeze(['spine_0']),
      at: Object.freeze([0, -12 * VOXEL_SIZE, 0]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'snout_tip',
      bone: 'head',
      at: Object.freeze([0, -2 * VOXEL_SIZE, 16 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

const PAL = Object.freeze({
  // Silver-rose to warm-gold large sea bream scales
  backCrimson: 0xc94258,
  backRose: 0xe37684,
  flankSilverRose: 0xf4c7ce,
  flankGoldSheen: 0xf4d89e,
  flankSilver: 0xeef1f6,
  bellyPearl: 0xfdf5f6,
  scaleBlueGlint: 0x4ea8de,
  // Signature golden interorbital brow band & gill accents
  browGoldBright: 0xfde67a,
  browGold: 0xf0be26,
  gillCrimson: 0x9c2038,
  gillGoldRim: 0xe6b52e,
  // Bright golden fins & gold-trimmed crescent tail
  finGoldBright: 0xfbe574,
  finGoldMain: 0xeab308,
  finAmber: 0xc98a12,
  tailCrimson: 0xb82e46,
  tailRose: 0xd9556c,
  // Bright marine eyes
  eyeGold: 0xf2c94c,
  eyePupil: 0x14161c,
  eyeGlint: 0xffffff,
  // Oral cavity
  throat: 0x703442,
  palate: 0xa6505f,
  gum: 0x2e2420,
  tongue: 0xe698a4,
});

function hash3(x, y, z) {
  const n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647);
  const m = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((m ^ (m >>> 16)) >>> 0) / 4294967295;
}

function breamScaleShade(x, y, z, ny = 0, nx = 0) {
  const h = hash3(x, y, z);
  // Signature golden interorbital brow band across forehead between eyes (z = 21..24, ny > 0.35)
  if (z >= 21 && z <= 24 && ny > 0.35) {
    return z === 22 || z === 23 ? PAL.browGoldBright : PAL.browGold;
  }
  // Operculum gill cleft & golden opercular edge (z = 14..16)
  if (z === 15 && Math.abs(nx) > 0.55 && ny < 0.35) return PAL.gillCrimson;
  if (z === 16 && Math.abs(nx) > 0.6 && ny < 0.25) return PAL.gillGoldRim;
  // Pearlescent white-rose belly
  if (ny < -0.45) {
    return h > 0.55 ? PAL.bellyPearl : PAL.flankSilver;
  }
  // High arched crimson-rose dorsal back
  if (ny > 0.4) {
    if (h > 0.88 && z > -14 && z < 14) return PAL.scaleBlueGlint;
    return h > 0.5 ? PAL.backRose : PAL.backCrimson;
  }
  // Large imbricated silver-rose & warm-gold flank scales
  const scalePattern = ((z >> 1) + (y >> 1)) % 3;
  if (scalePattern === 0) return PAL.flankGoldSheen;
  if (scalePattern === 1) return PAL.flankSilverRose;
  return h > 0.6 ? PAL.flankSilver : PAL.flankSilverRose;
}

function buildBodyProfile() {
  // Deep-bodied, laterally compressed high-backed sea bream (ry significantly > rx)
  return axialProfile([
    [-22, 16.0, 1.4, 2.8],
    [-16, 16.2, 2.2, 4.6],
    [-8, 16.6, 3.4, 7.6],
    [0, 17.2, 4.4, 10.0],
    [8, 17.4, 4.8, 10.6],
    [15, 16.8, 4.6, 9.6],
    [21, 15.8, 4.0, 7.8],
    [26, 14.4, 3.0, 5.4],
    [30, 13.0, 2.0, 3.4],
    [32, 12.2, 1.3, 2.0],
  ]);
}

function buildBreamRig(id = ASSET_ID, ctx = {}) {
  const profile = buildBodyProfile();
  const lodStep = ctx.lodLevel >= 1 ? 2 : 1;

  // Articulated sea bream shell-crushing mouth via oralSculpt
  const hinge = [0, 11, 22];
  const mouth = oralSculpt(profile, {
    hinge,
    lip: (z) => 11.4 + 0.08 * (z - 22),
    tip: 32,
    baleen: false,
    skin: breamScaleShade,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const plugHead = loftSocketPlug(profile, 14, -1, 0.3, 2);
  const plugS1 = loftSocketPlug(profile, 6, 1, 0.34, 2);
  const plugS2 = loftSocketPlug(profile, -2, 1, 0.38, 2);
  const plugS3 = loftSocketPlug(profile, -10, 1, 0.42, 2);
  const plugT0 = loftSocketPlug(profile, -16, 1, 0.46, 2);

  const kernel = rig(id, VOXEL_SIZE, 'serpentine_aquatic', ctx, {
    oral: mouth.meta,
    limits: BREAM_JOINT_LIMITS,
    motionFit: MOTION_FIT,
    eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
  });

  const _pbrOrigBone = kernel.bone.bind(kernel);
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
kernel.bone = _pbrBone;
  const part = sculptor(kernel);

  // 1. SPINE_0 (deep high-backed shoulder trunk behind gills, z = 6..15)
  part('spine_0', 'root', [0, 12, 11], [-7, 5, 2], [7, 29, 19], (draw) => {
    draw.loft(profile, 6, 15, breamScaleShade);
    const [cy0, rx0, ry0] = profile(6);
    const [cy1, rx1, ry1] = profile(15);
    for (const [dz, sc] of [[1, 0.84], [2, 0.62], [3, 0.36]]) {
      const zNeg = 6 - dz;
      const zPos = 15 + dz;
      draw.loft(() => [cy0, Math.max(1, rx0 * sc), Math.max(1, ry0 * sc)], zNeg, zNeg, breamScaleShade);
      draw.loft(() => [cy1, Math.max(1, rx1 * sc), Math.max(1, ry1 * sc)], zPos, zPos, breamScaleShade);
    }
  });

  // 2. HEAD (golden interorbital brow band, bright golden eyes, steep sea bream forehead & oralSculpt snout)
  sculptHeadWithMat(kernel, 'head', 'spine_0', [0, 16, 14], [-7, 6, plugHead.from], [7, 27, 34], (draw) => {
    plugHead.draw(draw.loft, PAL.backCrimson);
    draw.loft(profile, 14, 31, (x, y, z, ny, nx, depth) => {
      if (Math.abs(x) >= 3 && (z - 23) ** 2 + (y - 17) ** 2 <= 2.4) return null;
      return mouth.upper(x, y, z, ny, nx, depth);
    });
    mouth.dentition(draw, true);
    // Strictly enclosed internal throat bulkhead (z=22..23) deep inside sea bream head behind jaw
    for (let z = 22; z <= 23; z++) {
      for (let x = -2; x <= 2; x++) {
        for (let y = 9; y <= 13; y++) draw.point(x, y, z, mouth.meta.throat);
      }
      for (const sx of [-3, 3]) {
        for (let y = 9; y <= 13; y++) draw.point(sx, y, z, PAL.flankSilverRose);
      }
    }
    // Strictly interior upper palate vault (z=29) enclosed by solid bream snout & lips
    draw.point(-2, 12, 29, PAL.flankSilverRose);
    draw.point(2, 12, 29, PAL.flankSilverRose);
    for (let x = -1; x <= 1; x++) {
      const roofY = x === 0 ? 15 : 14;
      for (let y = 11; y < roofY; y++) draw.clear(x, y, 29);
      draw.point(x, roofY, 29, PAL.palate);
      draw.point(x, roofY + 1, 29, PAL.flankSilverRose);
    }
    // Seal front snout tip (z=30..32) in solid silver-rose scales
    for (let z = 30; z <= 32; z++) {
      for (let x = -1; x <= 1; x++) {
        if (Math.abs(x) <= (z >= 32 ? 0 : 1)) {
          draw.point(x, 12, z, PAL.flankSilverRose);
          draw.point(x, 13, z, PAL.backRose);
        }
      }
    }

    // Option B micro-recessed golden-ringed marine eyes
    for (const s of [-1, 1]) {
      for (let ey = 16; ey <= 19; ey++) {
        for (let ez = 22; ez <= 25; ez++) {
          draw.clear(s * 5, ey, ez);
          draw.clear(s * 4, ey, ez);
          draw.point(s * 2, ey, ez, 0x101218);
        }
      }
      for (let ez = 22; ez <= 24; ez++) {
        draw.point(s * 3, 19, ez, PAL.backCrimson);
        draw.point(s * 3, 18, ez, PAL.backCrimson, 'eyelid_skin');
        draw.point(s * 2, 18, ez, PAL.backCrimson, 'eyelid_skin');
      }
      for (let ey = 16; ey <= 17; ey++) {
        for (let ez = 22; ez <= 24; ez++) {
          const isPupil = ey === 17 && ez === 23;
          const isGlint = ey === 17 && ez === 24;
          const col = isPupil ? PAL.eyePupil : isGlint ? PAL.eyeGlint : PAL.eyeGold;
          draw.point(s * 3, ey, ez, col, 'eye_cornea');
        }
      }
    }
  });

  // 3. JAW (articulated lower bream jaw with crush-teeth & tongue)
  sculptHeadWithMat(kernel, 'jaw', 'head', hinge, [-4, 7, hinge[2] - 2], [4, 15, 33], (draw) => {
    draw.loft(profile, hinge[2], 31, mouth.lower);
    mouth.dentition(draw, false);
    // Strictly interior recessed tongue trough (z=29) enclosed by solid pearlescent lower lip & chin
    draw.point(-2, 12, 29, PAL.bellyPearl);
    draw.point(2, 12, 29, PAL.bellyPearl);
    draw.point(-2, 11, 29, PAL.bellyPearl);
    draw.point(2, 11, 29, PAL.bellyPearl);
    draw.point(-2, 10, 29, PAL.bellyPearl);
    draw.point(2, 10, 29, PAL.bellyPearl);
    for (let x = -1; x <= 1; x++) {
      const floorY = x === 0 ? 9 : 10;
      for (let y = 13; y > floorY; y--) draw.clear(x, y, 29);
      draw.point(x, floorY, 29, PAL.tongue);
      draw.point(x, floorY - 1, 29, PAL.bellyPearl);
    }
    // Solid pearlescent chin wrap at z=22..24 hiding internal throat bulkhead completely at rest
    for (let z = 22; z <= 24; z++) {
      for (let x = -3; x <= 3; x++) {
        for (let y = 8; y <= 10; y++) {
          if (Math.abs(x) <= (y === 8 ? 2 : 3)) draw.point(x, y, z, PAL.bellyPearl);
        }
      }
    }
    // Seal front lower chin (z=30..31) in solid pearlescent silver
    for (let z = 30; z <= 31; z++) {
      for (let x = -1; x <= 1; x++) {
        for (let y = 9; y <= 11; y++) draw.point(x, y, z, PAL.bellyPearl);
      }
    }
  });

  // 4-5. LONG GOLDEN PECTORAL FINS (`fin_L`, `fin_R`)
  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    const x0 = s < 0 ? -15 : 3;
    const x1 = s < 0 ? -3 : 15;
    part(`fin_${tag}`, 'spine_0', [s * 4, 12, 13], [x0, 5, 1], [x1, 16, 15], (draw) => {
      for (let i = 0; i <= 10; i++) {
        const t = i / 10;
        const x = Math.round(s * (4 + t * 9.5));
        const yLead = Math.round(12.2 - t * 3.4);
        const zLead = Math.round(13.5 - t * 4.5);
        const chord = Math.max(2, Math.round(6.5 * (1 - t * 0.45)));
        for (let dz = 0; dz <= chord; dz++) {
          const z = zLead - dz;
          const y = Math.round(yLead - dz * 0.15);
          const col = dz === 0 ? PAL.finGoldBright : dz === chord ? PAL.finAmber : PAL.finGoldMain;
          draw.point(x, y, z, col);
        }
      }
    });
  }

  // 6. SPINE_1 (deep mid-anterior trunk supporting spiny dorsal fin & golden pelvic fins, z = -2..6)
  part('spine_1', 'spine_0', [0, 17, 6], [-7, 5, -6], [7, 29, plugS1.to + 1], (draw) => {
    plugS1.draw(draw.loft, PAL.backRose);
    draw.loft(profile, -2, 6, breamScaleShade);
    const [cy0, rx0, ry0] = profile(-2);
    for (const [dz, sc] of [[1, 0.84], [2, 0.62], [3, 0.36]]) {
      const zNeg = -2 - dz;
      draw.loft(() => [cy0, Math.max(1, rx0 * sc), Math.max(1, ry0 * sc)], zNeg, zNeg, breamScaleShade);
    }
  });

  // 7. DORSAL_FIN (sharp spiny sea bream dorsal ridge with serrated spines & golden trim)
  part('dorsal_fin', 'spine_1', [0, 27, 4], [-2, 24, -14], [2, 37, 13], (draw) => {
    for (let z = -12; z <= 11; z++) {
      const t = (11 - z) / 23;
      const spineArch = Math.sin(t * Math.PI) * 7.5 + 2.0;
      // Sharp serrated dorsal spines along the anterior half (z >= -2)
      const isSpine = z >= -2 && z % 2 === 0;
      const tipBoost = isSpine ? 2 : 0;
      const h = Math.round(spineArch + tipBoost);
      const yBase = Math.round(25.5 - Math.abs(z - 4) * 0.16);
      for (let dy = 0; dy <= h; dy++) {
        const y = yBase + dy;
        const col =
          dy >= h - 1
            ? PAL.finGoldBright
            : isSpine
              ? PAL.finGoldMain
              : dy < 2
                ? PAL.backRose
                : PAL.finAmber;
        draw.point(0, y, z, col);
      }
    }
  });

  // 8-9. BRIGHT GOLDEN PELVIC FINS (`pelvic_fin_L`, `pelvic_fin_R`) touching y = 0 cleanly for dual-LOD grounding
  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    const x0 = s < 0 ? -8 : 0;
    const x1 = s < 0 ? 0 : 8;
    part(`pelvic_fin_${tag}`, 'spine_1', [s * 2, 7, 5], [x0, 0, -6], [x1, 9, 8], (draw) => {
      for (let i = 0; i <= 5; i++) {
        const t = i / 5;
        const x = Math.round(s * (1 + t * 5.0));
        const yBot = Math.max(0, Math.round(6.5 - t * 6.5));
        const zLead = Math.round(6 - t * 3.5);
        const chord = Math.max(2, Math.round(5.0 * (1 - t * 0.25)));
        for (let dz = 0; dz <= chord; dz++) {
          const z = zLead - dz;
          const col = dz === 0 ? PAL.finGoldBright : dz === chord ? PAL.finAmber : PAL.finGoldMain;
          draw.point(x, yBot, z, col);
          if (yBot + 1 <= 7) draw.point(x, yBot + 1, z, PAL.finGoldMain);
        }
      }
    });
  }

  // 10. SPINE_2 (mid-posterior tapering trunk with gold-trimmed anal fin, z = -10..-2)
  part('spine_2', 'spine_1', [0, 17, -2], [-6, 3, -12], [6, 26, plugS2.to + 1], (draw) => {
    plugS2.draw(draw.loft, PAL.backRose);
    draw.loft(profile, -10, -2, breamScaleShade);
    // Gold-trimmed spiny anal fin
    for (let z = -11; z <= -3; z++) {
      const t = (-3 - z) / 8;
      const depth = Math.round(Math.sin(t * Math.PI) * 5.0 + 1.5);
      for (let dy = 0; dy <= depth; dy++) {
        const col = dy >= depth - 1 ? PAL.finGoldBright : z % 2 === 0 ? PAL.finGoldMain : PAL.finAmber;
        draw.point(0, 9 - dy, z, col);
      }
    }
  });

  // 11. SPINE_3 (anterior caudal peduncle, z = -16..-10)
  part('spine_3', 'spine_2', [0, 16, -10], [-5, 9, -18], [5, 24, plugS3.to + 1], (draw) => {
    plugS3.draw(draw.loft, PAL.flankSilverRose);
    draw.loft(profile, -16, -10, breamScaleShade);
  });

  // 12. TAIL_0 (muscular compact caudal peduncle, z = -22..-16)
  part('tail_0', 'spine_3', [0, 16, -16], [-4, 11, -23], [4, 21, plugT0.to + 1], (draw) => {
    plugT0.draw(draw.loft, PAL.backRose);
    draw.loft(profile, -22, -16, breamScaleShade);
  });

  // 13. TAIL_1 (crescent tail inner fan web, z = -29..-21)
  part('tail_1', 'tail_0', [0, 16, -22], [-3, 7, -30], [3, 25, -20], (draw) => {
    for (let z = -29; z <= -21; z++) {
      const t = (-21 - z) / 8;
      const halfH = Math.round(2.8 + t * 5.8);
      for (let dy = -halfH; dy <= halfH; dy++) {
        const y = 16 + dy;
        const isEdge = Math.abs(dy) >= halfH - 1;
        const col = isEdge ? PAL.finGoldMain : Math.abs(dy) < 2 ? PAL.tailRose : PAL.tailCrimson;
        draw.point(0, y, z, col);
        if (t < 0.35 && Math.abs(dy) <= 2) {
          draw.point(-1, y, z, PAL.tailRose);
          draw.point(1, y, z, PAL.tailRose);
        }
      }
    }
  });

  // 14. TAIL_2 (sharp gold-trimmed crescent forked tail lobes, z = -39..-28)
  part('tail_2', 'tail_1', [0, 16, -29], [-2, 3, -40], [2, 29, -27], (draw) => {
    for (let z = -39; z <= -28; z++) {
      const t = (-28 - z) / 11;
      const outerH = Math.round(8.6 + t * 3.8);
      const notchH = Math.round(1.5 + t * 8.2);
      for (let dy = -outerH; dy <= outerH; dy++) {
        // Sharp crescent fork notch formed by omitting center voxels
        if (Math.abs(dy) < notchH) continue;
        const y = 16 + dy;
        const isGoldRim = Math.abs(dy) >= outerH - 1 || Math.abs(dy) <= notchH + 1 || z <= -37;
        const col = isGoldRim ? PAL.finGoldBright : dy % 2 === 0 ? PAL.tailRose : PAL.tailCrimson;
        draw.point(0, y, z, col);
      }
    }
  });

  const handle = kernel.complete();
  handle.lodLevel = ctx.lodLevel ?? 0;
  handle.lodStep = lodStep;
  return handle;
}

function _w8aOrig_buildVisual(ctx = {}) {
  const handle = buildBreamRig(ASSET_ID, ctx);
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

const BREAM_ARCHETYPE_INSTANCE = new ArticulatedCreatureSculptBase({
  id: ASSET_ID,
  name: '金鳍黄鲷',
  nameEn: 'Gold-Finned Coastal Sea Bream',
  rigCategory: 'serpentine_aquatic',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildBreamRig(ASSET_ID, {
      lodLevel: 0,
      voxelSizeMeters: voxelSize,
      materials,
    });
  },
  animateRigFn(rigHandle, animState = 'idle', elapsed = 0) {
    if (rigHandle && typeof rigHandle.animate === 'function') {
      rigHandle.animate(elapsed, animState);
    }
  },
});

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  id: ASSET_ID,
  itemId: ITEM_ID,
  packId: PACK_ID,
  name: '金鳍黄鲷',
  nameEn: 'Gold-Finned Coastal Sea Bream',
  lore: '栖息在近海岩礁贝壳床的侧扁高背海鲷，银粉至暖金大鳞光泽耀眼，眉间横贯金带，棘状背鳍锐利，金黄胸腹鳍配镶金边新月叉尾。',
  category: 'fauna',
  subCategory: 'coastal_marine',
  domain: 'flora',
  baseClass: 'ArticulatedCreatureSculptBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  worldSize: Object.freeze({ w: 0.21, h: 0.26, d: 0.51 }),
  tags: Object.freeze(['flora', 'aquatic', 'fish', 'sea_bream', 'rocky_bay', 'slow_life']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 108,
    maxPrimitives: 162,
    sharedMaterialKeys: Object.freeze(['scale', 'eye_cornea', 'eyelid_skin']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'serpentine_aquatic',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'goldfin_sea_bream',
  }),
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT,
  polymorphicInstance: BREAM_ARCHETYPE_INSTANCE,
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
