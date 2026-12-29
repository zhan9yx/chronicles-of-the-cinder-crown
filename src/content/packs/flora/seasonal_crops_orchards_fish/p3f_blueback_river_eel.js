/**
 * @file src/content/packs/flora/seasonal_crops_orchards_fish/p3f_blueback_river_eel.js
 * Creature V3.2 freshwater aquatic module: Slate-Back Freshwater River Eel (青背河鳗, c7_life_blueback_river_eel).
 * Nocturnal crevice-dwelling scaleless river eel with wet slate-blue-grey dorsal skin,
 * glossy pale-white ventral belly, continuous dorsal-caudal-anal ribbon fin merging at the tail tip,
 * small rounded pectoral fins behind the gill slits, tapered flattened snout with amber eyes,
 * articulated jaw and fine teeth via oralSculpt, and an 8-segment sinuous aquatic spine chain
 * (spine_0..spine_4 + tail_0..tail_2) grounded flush at y = 0.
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
  dignityTier: "WildPredator",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.005,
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
        -0.0222,
        0.0178,
        0.0728
      ],
      "max": [
        -0.0172,
        0.0278,
        0.0878
      ]
    },
    "center": [
      -0.0197,
      0.0228,
      0.0803
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.0046,
    "pupilShape": "Round",
    "irisHex": "#facc15",
    "eyelidHex": "#1e293b",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#facc15",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.0278,
        0.0178,
        0.0728
      ],
      "max": [
        0.0328,
        0.0278,
        0.0878
      ]
    },
    "center": [
      0.0303,
      0.0228,
      0.0803
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.0046,
    "pupilShape": "Round",
    "irisHex": "#facc15",
    "eyelidHex": "#1e293b",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#facc15",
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


export const ASSET_ID = 'c7_life_blueback_river_eel';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c7_seasonal_crops_orchards_fish';
export const VOXEL_SIZE = 0.0046;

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
  nocturnalDilate: true,
  nightGlow: 0.25,
  moodTint: Object.freeze([0.98, 0.80, 0.08]),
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
  { side: 'L', bone: 'head', bounds: { min: [-0.0222, 0.0178, 0.0728], max: [-0.0172, 0.0278, 0.0878] }, center: [-0.0197, 0.0228, 0.0803], facing: [-1, 0, 0], voxelSize: 0.0046, pupilShape: 'Round', irisHex: '#facc15', eyelidHex: '#1e293b', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.0278, 0.0178, 0.0728], max: [0.0328, 0.0278, 0.0878] }, center: [0.0303, 0.0228, 0.0803], facing: [1, 0, 0], voxelSize: 0.0046, pupilShape: 'Round', irisHex: '#facc15', eyelidHex: '#1e293b', nocturnal: true },
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'aquatic',
  idle: 'coil',
  tailLag: 0.96,
  strideHz: 1.92,
  sway: 0.22,
  bob: 0.015,
  jawOpen: 0.42,
  availableActions: AVAILABLE_ACTIONS,
  anatomicalPreset: 'gel',
  attackStyle: 'tail_whip',
  intelligenceTier: 'Instinct',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
});

const EEL_JOINT_LIMITS = Object.freeze({
  head: jointLimits('head', false, { rx: [-0.18, 0.18], ry: [-0.32, 0.32], rz: [-0.12, 0.12], bend: 0.32 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.42], ry: [0, 0], rz: [0, 0] }),
  spine_1: jointLimits('spine_1', false, { rx: [-0.14, 0.14], ry: [-0.32, 0.32], rz: [-0.1, 0.1], bend: 0.34 }),
  spine_2: jointLimits('spine_2', false, { rx: [-0.14, 0.14], ry: [-0.36, 0.36], rz: [-0.1, 0.1], bend: 0.38 }),
  spine_3: jointLimits('spine_3', false, { rx: [-0.14, 0.14], ry: [-0.4, 0.4], rz: [-0.1, 0.1], bend: 0.42 }),
  spine_4: jointLimits('spine_4', false, { rx: [-0.14, 0.14], ry: [-0.44, 0.44], rz: [-0.1, 0.1], bend: 0.46 }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.14, 0.14], ry: [-0.48, 0.48], rz: [-0.1, 0.1], bend: 0.5 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.14, 0.14], ry: [-0.52, 0.52], rz: [-0.1, 0.1], bend: 0.54 }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.14, 0.14], ry: [-0.54, 0.54], rz: [-0.1, 0.1], bend: 0.56 }),
  fin_L: jointLimits('fin_L', false, { rx: [-0.46, 0.46], ry: [-0.5, 0.5], rz: [-0.52, 0.52] }),
  fin_R: jointLimits('fin_R', false, { rx: [-0.46, 0.46], ry: [-0.5, 0.5], rz: [-0.52, 0.52] }),
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'gel',
  contacts: Object.freeze([
    Object.freeze({
      id: 'base',
      chain: Object.freeze(['spine_0']),
      at: Object.freeze([0, -7 * VOXEL_SIZE, 0]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'snout_tip',
      bone: 'head',
      at: Object.freeze([0, -1 * VOXEL_SIZE, 30 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

const PAL = Object.freeze({
  // Wet slate-blue-grey scaleless dorsal coat with subtle aquatic sheen
  backDeep: 0x1a2536,
  backMain: 0x1e293b,
  backSheen: 0x3b4d66,
  flankMid: 0x334155,
  flankTeal: 0x1f4552,
  lateralLine: 0x64748b,
  // Smooth pale-white glossy belly
  bellyBright: 0xf1f5f9,
  bellySilver: 0xe2e8f0,
  bellyCream: 0xcbd5e1,
  // Gill slit and nostril accents
  gillShadow: 0x0f172a,
  nostrilTip: 0x475569,
  // Continuous dorsal-caudal-anal ribbon fin and rounded pectoral fins
  finBase: 0x3f4e63,
  finMid: 0x52647c,
  finPale: 0x7b8ea8,
  finEdge: 0x94a3b8,
  // Small glossy amber eyes
  eyeAmber: 0xfacc15,
  eyeWarm: 0xd97706,
  eyePupil: 0x111827,
  eyeGlint: 0xffffff,
  // Oral cavity and fine eel teeth
  palate: 0x9e5b68,
  gum: 0x2e2420,
  tongue: 0xe3a6ae,
  toothIvory: 0xf8fafc,
});

function hash3(x, y, z) {
  const n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647);
  const m = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((m ^ (m >>> 16)) >>> 0) / 4294967295;
}

function eelShade(x, y, z, ny = 0, nx = 0) {
  const h = hash3(x, y, z);
  // Subtle curved gill slit right behind operculum (z = 39..41)
  if ((z === 39 || z === 40) && Math.abs(nx) > 0.68 && ny > -0.35 && ny < 0.25) {
    return PAL.gillShadow;
  }
  // Smooth pale-white ventral belly
  if (ny < -0.22) {
    if (ny < -0.58) return h > 0.25 ? PAL.bellyBright : PAL.bellySilver;
    return h > 0.5 ? PAL.bellySilver : PAL.bellyCream;
  }
  // Soft silver-slate transition band along the lower flank
  if (ny < 0.04) {
    return h > 0.55 ? PAL.lateralLine : PAL.flankMid;
  }
  // Wet specular dorsal sheen along the upper spine ridge
  if (ny > 0.72 && Math.abs(nx) < 0.35) {
    const sheenWave = Math.sin(z * 0.22 + x * 0.35);
    return sheenWave > 0.35 ? PAL.backSheen : PAL.backDeep;
  }
  // Slate-blue-grey dorsal flanks with faint deep-teal organic mottling
  const mottle = Math.sin(z * 0.26 + x * 0.42) * Math.cos(z * 0.16 - y * 0.38);
  if (mottle > 0.52) return PAL.flankTeal;
  if (ny > 0.38) return h > 0.5 ? PAL.backMain : PAL.backDeep;
  return h > 0.55 ? PAL.flankMid : PAL.backMain;
}

function buildBodyProfile() {
  // Long sinuous river eel: rounded cylindrical anterior trunk transitioning to laterally compressed ribbon tail
  return axialProfile([
    [-82, 7.2, 1.3, 3.2],
    [-68, 7.2, 2.0, 4.0],
    [-50, 7.2, 2.9, 4.8],
    [-32, 7.1, 3.9, 5.5],
    [-14, 7.1, 4.9, 6.1],
    [4, 7.0, 5.6, 6.6],
    [22, 7.0, 6.1, 7.0],
    [34, 7.0, 6.2, 7.0],
    [42, 7.0, 6.6, 7.0],
    [52, 7.0, 6.6, 7.0],
    [62, 6.6, 5.6, 6.0],
    [70, 6.0, 3.8, 4.0],
    [74, 5.6, 2.2, 2.3],
  ]);
}

function drawContinuousRibbonFins(draw, profile, zStart, zEnd, dorsalHeightFn, ventralDepthFn) {
  for (let z = zStart; z <= zEnd; z++) {
    const [yc, , ry] = profile(z);
    const yTop = Math.round(yc + ry);
    const yBot = Math.round(yc - ry);

    const dH = dorsalHeightFn ? dorsalHeightFn(z) : 0;
    if (dH > 0) {
      for (let dy = 0; dy <= dH; dy++) {
        const y = yTop - 1 + dy;
        const isEdge = dy === dH;
        const isRay = (z & 1) === 0 && dy > 0 && dy < dH;
        const col = isEdge ? PAL.finEdge : isRay ? PAL.finPale : dy <= 1 ? PAL.finBase : PAL.finMid;
        draw.point(0, y, z, col);
        if (dy <= 1) {
          draw.point(-1, y, z, PAL.finBase);
          draw.point(1, y, z, PAL.finBase);
        }
      }
    }

    const vD = ventralDepthFn ? ventralDepthFn(z) : 0;
    if (vD > 0) {
      for (let dy = 0; dy <= vD; dy++) {
        const y = Math.max(0, yBot + 1 - dy);
        const isEdge = dy === vD || y === 0;
        const isRay = (z & 1) === 0 && dy > 0 && dy < vD;
        const col = isEdge ? PAL.finEdge : isRay ? PAL.finPale : dy <= 1 ? PAL.finBase : PAL.finMid;
        draw.point(0, y, z, col);
        if (dy <= 1) {
          draw.point(-1, y, z, PAL.finBase);
          draw.point(1, y, z, PAL.finBase);
        }
      }
    }
  }
}

function buildEelRig(id = ASSET_ID, ctx = {}) {
  const profile = buildBodyProfile();
  const lodStep = ctx.lodLevel >= 1 ? 2 : 1;

  // Articulated predatory eel mouth via oralSculpt (20-voxel span for clean roof/trough relief and zero leaks)
  const hinge = [0, 6, 52];
  const mouth = oralSculpt(profile, {
    hinge,
    lip: (z) => 6.6 - Math.max(0, z - 52) * 0.06,
    tip: 72,
    baleen: false,
    skin: eelShade,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const plugHead = loftSocketPlug(profile, 42, -1, 0.45, 3);
  const plugS1 = loftSocketPlug(profile, 22, 1, 0.48, 3);
  const plugS2 = loftSocketPlug(profile, 4, 1, 0.52, 3);
  const plugS3 = loftSocketPlug(profile, -14, 1, 0.56, 3);
  const plugS4 = loftSocketPlug(profile, -32, 1, 0.6, 3);
  const plugT0 = loftSocketPlug(profile, -50, 1, 0.65, 3);
  const plugT1 = loftSocketPlug(profile, -66, 1, 0.72, 3);
  const plugT2 = loftSocketPlug(profile, -78, 1, 0.72, 3);

  const kernel = rig(id, VOXEL_SIZE, 'serpentine_aquatic', ctx, {
    oral: mouth.meta,
    limits: EEL_JOINT_LIMITS,
    motionFit: MOTION_FIT,
    eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
  });

  _i6w13WrapRigMaterials(kernel, 'skin_living', (bn) => {
    if (/head|jaw/i.test(bn)) return 'skin_living';
    return 'skin_living';
  });

  const part = sculptor(kernel);

  // 1. SPINE_0 (anterior cylindrical trunk behind gill slits, flush at y = 0, z = 22..43)
  part('spine_0', 'root', [0, 7, 32], [-8, 0, 15], [8, 16, 51], (draw) => {
    draw.loft(profile, 22, 43, eelShade, { capStart: true, capEnd: true });
  });

  // 2. HEAD (slightly pointed flattened head, glossy amber eyes, tubular nostrils, oralSculpt upper jaw)
  sculptHeadWithMat(kernel, 'head', 'spine_0', [0, 7, 42], [-8, 0, plugHead.from - 1], [8, 17, 75], (draw) => {
    // Operculum cheek housing behind jaw hinge to enclose condyle completely at full gape
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 4.2, 5.6, 48, 3.4],
          [s * 4.0, 5.6, 55, 3.0],
        ],
        () => PAL.backMain,
      );
    }
    plugHead.draw(draw.loft, () => PAL.backMain);
    draw.loft(profile, 42, 72, mouth.upper);

    // Option B micro-recessed glossy amber eyes set forward above the mouth line
    for (const s of [-1, 1]) {
      for (let ey = 10; ey <= 13; ey++) {
        for (let ez = 56; ez <= 59; ez++) {
          draw.clear(s * 7, ey, ez);
          draw.clear(s * 6, ey, ez);
          draw.point(s * 4, ey, ez, 0x101620);
        }
      }
      for (let ez = 56; ez <= 59; ez++) {
        draw.point(s * 6, 14, ez, PAL.backDeep);
        draw.point(s * 5, 14, ez, PAL.backDeep);
        draw.point(s * 6, 12, ez, PAL.backMain, 'eyelid_skin');
        draw.point(s * 6, 13, ez, PAL.backMain, 'eyelid_skin');
        draw.point(s * 5, 12, ez, PAL.backMain, 'eyelid_skin');
        draw.point(s * 5, 13, ez, PAL.backMain, 'eyelid_skin');
      }
      for (let ey = 10; ey <= 11; ey++) {
        for (let ez = 56; ez <= 58; ez++) {
          const isPupil = ey === 11 && ez === 58;
          const isGlint = ey === 11 && ez === 57;
          const col = isPupil ? PAL.eyePupil : isGlint ? PAL.eyeGlint : PAL.eyeAmber;
          draw.point(s * 5, ey, ez, col, 'eye_cornea');
        }
      }
      // Small tubular anterior nostrils near the tapered snout tip
      draw.point(s * 2, 7, 71, PAL.nostrilTip);
      // Fine upper jaw needle teeth along lip margin
      draw.point(s * 3, 5, 62, PAL.toothIvory);
      draw.point(s * 2, 5, 66, PAL.toothIvory);
      draw.point(s * 1, 5, 70, PAL.toothIvory);
    }
  });

  // 3. JAW (articulated slender lower jaw with oralSculpt tongue trough and fine teeth)
  part('jaw', 'head', hinge, [-5, 0, hinge[2] - 2], [5, 10, 73], (draw) => {
    draw.loft(profile, hinge[2], 71, mouth.lower);
    for (const s of [-1, 1]) {
      draw.point(s * 3, 5, 61, PAL.toothIvory);
      draw.point(s * 2, 5, 65, PAL.toothIvory);
      draw.point(s * 1, 5, 69, PAL.toothIvory);
    }
  });

  // 4-5. SMALL ROUNDED PECTORAL FINS (`fin_L`, `fin_R`) behind the gill slits
  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    const x0 = s < 0 ? -15 : 4;
    const x1 = s < 0 ? -4 : 15;
    part(`fin_${tag}`, 'spine_0', [s * 6, 6, 37], [x0, 1, 26], [x1, 11, 39], (draw) => {
      for (let i = 0; i <= 8; i++) {
        const t = i / 8;
        const x = Math.round(s * (5 + t * 8.0));
        const y = Math.round(6.2 - t * 2.0);
        const zLead = Math.round(37.5 - t * 3.0);
        const chord = Math.max(2, Math.round(6.8 * Math.sin((t * 0.78 + 0.16) * Math.PI)));
        for (let dz = 0; dz <= chord; dz++) {
          const z = zLead - dz;
          const col = dz === chord || i === 8 ? PAL.finEdge : dz === 0 ? PAL.finPale : PAL.finMid;
          draw.point(x, y, z, col);
          draw.point(x, y + 1, z, col);
        }
      }
    });
  }

  // 6. SPINE_1 (mid-anterior trunk where the continuous dorsal fin begins, z = 4..22)
  part('spine_1', 'spine_0', [0, 7, 22], [-8, 0, 2], [8, 20, plugS1.to + 2], (draw) => {
    plugS1.draw(draw.loft, () => PAL.backMain);
    draw.loft(profile, 4, 22, eelShade);
    drawContinuousRibbonFins(
      draw,
      profile,
      4,
      19,
      (z) => Math.max(1, Math.round(1.0 + ((19 - z) / 15) * 3.4)),
      null,
    );
  });

  // 7. SPINE_2 (mid-body carrying full dorsal ribbon fin and starting ventral anal ribbon fin, z = -14..4)
  part('spine_2', 'spine_1', [0, 7, 4], [-7, 0, -16], [7, 20, plugS2.to + 2], (draw) => {
    plugS2.draw(draw.loft, () => PAL.backMain);
    draw.loft(profile, -14, 4, eelShade);
    drawContinuousRibbonFins(
      draw,
      profile,
      -14,
      5,
      () => 4,
      (z) => (z <= -2 ? Math.max(1, Math.round(1.0 + ((-2 - z) / 12) * 2.2)) : 0),
    );
  });

  // 8. SPINE_3 (mid-posterior tapering trunk with continuous dorsal + anal ribbon fins, z = -32..-14)
  part('spine_3', 'spine_2', [0, 7, -14], [-7, 0, -34], [7, 19, plugS3.to + 2], (draw) => {
    plugS3.draw(draw.loft, () => PAL.backMain);
    draw.loft(profile, -32, -14, eelShade);
    drawContinuousRibbonFins(draw, profile, -32, -11, () => 4, () => 3);
  });

  // 9. SPINE_4 (posterior laterally compressed segment with dorsal + anal ribbon fins, z = -50..-32)
  part('spine_4', 'spine_3', [0, 7, -32], [-6, 0, -52], [6, 18, plugS4.to + 2], (draw) => {
    plugS4.draw(draw.loft, () => PAL.backDeep);
    draw.loft(profile, -50, -32, eelShade);
    drawContinuousRibbonFins(draw, profile, -50, -29, () => 4, () => 3);
  });

  // 10. TAIL_0 (anterior ribbon tail segment with tall continuous dorsal + anal fins, z = -66..-50)
  part('tail_0', 'spine_4', [0, 7, -50], [-5, 0, -68], [5, 18, plugT0.to + 2], (draw) => {
    plugT0.draw(draw.loft, () => PAL.backDeep);
    draw.loft(profile, -66, -50, eelShade);
    drawContinuousRibbonFins(draw, profile, -66, -47, () => 4, () => 3);
  });

  // 11. TAIL_1 (slender compressed tail segment, z = -78..-66)
  part('tail_1', 'tail_0', [0, 7, -66], [-4, 0, -80], [4, 17, plugT1.to + 2], (draw) => {
    plugT1.draw(draw.loft, () => PAL.backDeep);
    draw.loft(profile, -78, -66, eelShade);
    drawContinuousRibbonFins(draw, profile, -78, -63, () => 4, () => 3);
  });

  // 12. TAIL_2 (confluent dorsal-caudal-anal ribbon fin tip, tapering smoothly to rounded point, z = -94..-76)
  part('tail_2', 'tail_1', [0, 7, -78], [-3, 0, -95], [3, 17, plugT2.to + 2], (draw) => {
    plugT2.draw(draw.loft, () => PAL.backDeep);
    for (let z = -94; z <= -75; z++) {
      const t = (-76 - z) / 18;
      const halfH = Math.max(1, Math.round(6.6 * Math.sqrt(Math.max(0.05, 1 - t * t * 0.94))));
      for (let dy = -halfH; dy <= halfH; dy++) {
        const y = Math.max(0, 7 + dy);
        const isRim = Math.abs(dy) === halfH || z <= -93;
        const isCore = t < 0.45 && Math.abs(dy) <= 2;
        const col = isRim ? PAL.finEdge : isCore ? PAL.backMain : (z + dy) % 2 === 0 ? PAL.finPale : PAL.finMid;
        draw.point(0, y, z, col);
        if (isCore && t < 0.3) {
          draw.point(-1, y, z, PAL.flankMid);
          draw.point(1, y, z, PAL.flankMid);
        }
      }
    }
  });

  const handle = kernel.complete();
  handle.lodLevel = ctx.lodLevel ?? 0;
  handle.lodStep = lodStep;
  return handle;
}

function _w8aOrig_buildVisual(ctx = {}) {
  const handle = buildEelRig(ASSET_ID, ctx);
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

const EEL_ARCHETYPE_INSTANCE = new ArticulatedCreatureSculptBase({
  id: ASSET_ID,
  name: '青背河鳗',
  nameEn: 'Slate-Back Freshwater River Eel',
  rigCategory: 'serpentine_aquatic',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildEelRig(ASSET_ID, {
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
  name: '青背河鳗',
  nameEn: 'Slate-Back Freshwater River Eel',
  lore: '昼伏石缝夜出觅食的修长无鳞河鳗，背青灰而腹洁白滑腻，体表带湿润微光泽，沿背腹延伸的连续带状背鳍与臀鳍汇合于尾尖，鳃裂后生一对圆小胸鳍，微尖扁头配琥珀小眼。',
  category: 'fauna',
  subCategory: 'freshwater_aquatic',
  domain: 'flora',
  baseClass: 'ArticulatedCreatureSculptBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  worldSize: Object.freeze({ w: 0.14, h: 0.1, d: 0.78 }),
  tags: Object.freeze(['flora', 'aquatic', 'fish', 'river_eel', 'nocturnal_fish', 'slow_life']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 112,
    maxPrimitives: 160,
    sharedMaterialKeys: Object.freeze(['skin_living', 'eye_cornea', 'eyelid_skin']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'serpentine_aquatic',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'blueback_river_eel',
  }),
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT,
  polymorphicInstance: EEL_ARCHETYPE_INSTANCE,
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


function _i6w13RgbProps(col) {
  const c = (col >>> 0) & 0xffffff;
  const r = (c >> 16) & 255;
  const g = (c >> 8) & 255;
  const b = c & 255;
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const mx = Math.max(r, g, b);
  const mn = Math.min(r, g, b);
  const sat = mx > 0 ? (mx - mn) / mx : 0;
  return { r, g, b, lum, sat };
}

function _i6w13WrapRigMaterials(rigObj, primaryMat, classify) {
  if (!rigObj || typeof rigObj.bone !== 'function') return;
  const origBone = rigObj.bone.bind(rigObj);
  rigObj.bone = (name, parent, origin, dims, anchor, sculpt) => {
    if (typeof sculpt !== 'function') {
      return origBone(name, parent, origin, dims, anchor, sculpt);
    }
    return origBone(name, parent, origin, dims, anchor, (g, ...rest) => {
      if (g && Array.isArray(g.materialKeys)) {
        g.materialKeys = [primaryMat];
        g._matIndexByKey = new Map([[primaryMat, 1]]);
      }
      sculpt(g, ...rest);
      if (!g || !g.cells || typeof g._resolveMatId !== 'function') return;
      const bn = String(name || '');
      const cells = g.cells;
      const sx = g.dimX ?? g.sx ?? 1;
      const sy = g.dimY ?? g.sy ?? 1;
      const sz = g.dimZ ?? g.sz ?? 1;
      const strideY = g._strideY ?? (sx * sz);
      for (let i = 0; i < cells.length; i++) {
        const cell = cells[i];
        if (!cell) continue;
        const matId = cell >>> 24;
        if (matId !== 1) continue; // Strictly preserve eye_cornea, eyelid_skin, emissive_rune, and explicit slots >= 2
        const col = cell & 0xffffff;
        const p = _i6w13RgbProps(col);
        const y = Math.floor(i / strideY);
        const rem = i - y * strideY;
        const z = Math.floor(rem / sx);
        const x = rem - z * sx;
        const nextMat = classify(bn, p, x, y, z, sx, sy, sz);
        if (nextMat && nextMat !== primaryMat) {
          const id = g._resolveMatId(nextMat);
          cells[i] = ((id & 0xff) << 24) | col;
        }
      }
    });
  };
}
