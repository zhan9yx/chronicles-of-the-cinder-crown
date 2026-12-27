/**
 * @file src/content/packs/monsters/mh_monster_ecology_parts/b6_p2_silversilk_spider.js
 * S5_PHASE2 Wave P2F32 Seat neon01:
 * `c6_mhe_silversilk_spider` (packId: `pack_c6_mh_monster_ecology_parts`)
 * 银丝巨蛛 / 银丝洞蛛 / Silversilk Cavern Spider.
 *
 * Creature V3.2 upgrades:
 * - Giant cave-weaving silversilk spider lofted continuously (`axialProfile` + `sculptor` +
 *   `loftSocketPlug`) across plump silver-filigree segmented abdomen, narrow pedicel waist,
 *   and vaulted armored cephalothorax.
 * - Charcoal-black & dark amethyst-violet chitin exoskeleton adorned with cool silver silk
 *   chevron markings, posterior spinneret cluster (`tail_0`), glowing 8-eye spectral-blue
 *   ocular cluster, twin sensory pedipalps, and venomous chelicerae articulated via `oralSculpt`
 *   (`oral: mouth.meta`, `mouth.upper`, `mouth.lower`, `mouth.condyle`).
 * - Eight multi-segment high-arched arachnid walking legs (4 left/right pairs: `FL/FR`,
 *   `ML1/MR1`, `ML2/MR2`, `BL/BR`, 3 segments each) with silver-ringed joints and tarsal claws
 *   strictly flush at `y = 0` on both LOD0 and LOD1, paired with `JointConstraints` and
 *   `motionFit` (`preset: 'plantigrade'`).
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile,
  sculptor,
  loftSocketPlug, sweepTransportTube } from '../../../../core/creature_motion/AnatomyLoft.js';

// Wave-16C: parallel-transport tube helper via AnatomyLoft
function __w16cSweep(pointFn, nodes, color, mat) {
  const pts = nodes.map(([x, y, z, r]) => ({
    x, y, z, rx: r, ryTop: r * 1.03, ryBot: r * 0.98, p: 2.24,
  }));
  const shade = mat !== undefined ? () => ({ color, mat }) : (typeof color === 'function' ? color : () => color);
  return sweepTransportTube(pointFn, pts, shade, { capStart: true, capEnd: true });
}

import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { IsekaiMonsterEcologyArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "arachnid_insect",
  archetype: "arachnid_multileg",
  intelligenceTier: "Instinct",
  dignityTier: "WildPredator",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#3b322e",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.55,
      eyeGlowHex: "#ffbe44",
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
        -0.11,
        0.044,
        0.11
      ],
      "max": [
        -0.022,
        0.11,
        0.176
      ]
    },
    "center": [
      -0.066,
      0.077,
      0.143
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.022,
    "pupilShape": "Compound",
    "irisHex": "#38d0ff",
    "eyelidHex": "#1e1828",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#38d0ff",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.044,
        0.044,
        0.11
      ],
      "max": [
        0.132,
        0.11,
        0.176
      ]
    },
    "center": [
      0.088,
      0.077,
      0.143
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.022,
    "pupilShape": "Compound",
    "irisHex": "#38d0ff",
    "eyelidHex": "#1e1828",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#38d0ff",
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


export const ASSET_ID = 'c6_mhe_silversilk_spider';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c6_mh_monster_ecology_parts';
export const VOXEL_SIZE = 0.022;

const evenLo = (v) => Math.floor(v / 2) * 2;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'backstep',
  'attack',
  'attack_bite',
  'spider_web_drop',
  'spider_threat_rear',
  'hit_flinch',
  'stagger',
  'sleep',
  'special',
  'death',
]);


function sculptMatBone(rigObj, name, parent, pivot, lo, hi, draw, defaultMat = 'scale') {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  rigObj.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const safeMat = (m) => (typeof m === 'string' && m.length > 0 ? m : defaultMat);
    const point = (x, y, z, color, mat = defaultMat) => {
      g.set(x - a, y - b, z - c, color, safeMat(mat));
    };
    const clear = (x, y, z) => {
      if (typeof g.clear === 'function') g.clear(x - a, y - b, z - c);
      else g.set(x - a, y - b, z - c, 0);
    };
    const rod = (nodes, color, mat = defaultMat) => g.sculptTaperedSpine(
      nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
      { color, matKey: safeMat(mat), stepsPerSeg: 44 },
    );
    function loft(profile, start, end, shade, mat = defaultMat) {
      const mk = safeMat(mat);
      for (let z = start; z <= end; z++) {
        const [cy, rx, ry] = profile(z);
        for (let x = -Math.floor(rx); x <= rx; x++) {
          const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
          for (let y = Math.ceil(cy - dy); y <= cy + dy; y++) {
            const color = shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
            if (color == null) continue;
            if (Array.isArray(color)) point(x, y, z, color[0], color[1]);
            else point(x, y, z, color, mk);
          }
        }
      }
    }
    draw({ point, clear, rod, loft, g });
  });
}

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Compound',
  nocturnalDilate: true,
  nightGlow: 0.52,
  moodTint: Object.freeze([0.22, 0.82, 1.0]),
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.11, 0.022, 0.11], max: [0, 0.088, 0.154] }, center: [-0.055, 0.055, 0.132], facing: [0, 0, 1], voxelSize: 0.022, pupilShape: 'Compound', irisHex: '#38d0ff', eyelidHex: '#1e1828', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.022, 0.022, 0.11], max: [0.132, 0.088, 0.154] }, center: [0.077, 0.055, 0.132], facing: [0, 0, 1], voxelSize: 0.022, pupilShape: 'Compound', irisHex: '#38d0ff', eyelidHex: '#1e1828', nocturnal: true },
]);

export const MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'arachnid',
  bendSign: 1,
  intelligenceTier: 'Instinct',
  attackStyle: 'spider_fang_stab',
  emergentActions: Object.freeze(['web_weave', 'doze', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  archetype: 'crustacean_arachnid',
  idle: 'guard',
  strideHz: 1.95,
  sway: 0.046,
  lateral: 0.028,
  counter: 0.036,
  tailLag: 0.24,
  curiosity: 0.26,
  breathHz: 0.68,
  breath: 0.015,
  jawOpen: 0.42,
  windup: 0.24,
  strike: 0.12,
  recovery: 0.3,
  availableActions: AVAILABLE_ACTIONS,
});

const SPIDER_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.22, 0.26], ry: [-0.24, 0.24], rz: [-0.16, 0.16] }),
  head: jointLimits('head', false, { rx: [-0.24, 0.3], ry: [-0.26, 0.26], rz: [-0.16, 0.16], bend: 0.26 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.44], ry: [0, 0], rz: [0, 0] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.24, 0.28], ry: [-0.22, 0.22], rz: [-0.14, 0.14], bend: 0.24 }),
  leg_L1_lower: jointLimits('leg_L1_lower', false, { rx: [0, 0.68], ry: [-0.20, 0.20], rz: [-0.24, 0.24] }),
  leg_R1_lower: jointLimits('leg_R1_lower', false, { rx: [0, 0.68], ry: [-0.20, 0.20], rz: [-0.24, 0.24] }),
  leg_ML1_lower: jointLimits('leg_ML1_lower', false, { rx: [0, 0.68], ry: [-0.20, 0.20], rz: [-0.24, 0.24] }),
  leg_MR1_lower: jointLimits('leg_MR1_lower', false, { rx: [0, 0.68], ry: [-0.20, 0.20], rz: [-0.24, 0.24] }),
  leg_ML2_lower: jointLimits('leg_ML2_lower', false, { rx: [0, 0.68], ry: [-0.20, 0.20], rz: [-0.24, 0.24] }),
  leg_MR2_lower: jointLimits('leg_MR2_lower', false, { rx: [0, 0.68], ry: [-0.20, 0.20], rz: [-0.24, 0.24] }),
  leg_L3_lower: jointLimits('leg_L3_lower', false, { rx: [0, 0.68], ry: [-0.20, 0.20], rz: [-0.24, 0.24] }),
  leg_R3_lower: jointLimits('leg_R3_lower', false, { rx: [0, 0.68], ry: [-0.20, 0.20], rz: [-0.24, 0.24] }),
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'arachnid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_L1_upper', 'leg_L1_lower', 'paw_L1']),
      at: Object.freeze([0, -2 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_R1_upper', 'leg_R1_lower', 'paw_R1']),
      at: Object.freeze([0, -2 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_L3_upper', 'leg_L3_lower', 'paw_L3']),
      at: Object.freeze([0, -2 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_R3_upper', 'leg_R3_lower', 'paw_R3']),
      at: Object.freeze([0, -2 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'fangs',
      bone: 'head',
      at: Object.freeze([0, -2 * VOXEL_SIZE, 10 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

const PAL = Object.freeze({
  // Charcoal-black & dark violet arachnid carapace with cool silver silk patterns
  chitinBlack: paint('scale', 0x1e1b24),
  chitinViolet: paint('scale', 0x3b2a4d),
  chitinDeep: paint('ashlar', 0x131118),
  silverSilk: paint('glaze', 0xd6e6f2),
  silverDim: paint('scale', 0x8ea2b8),
  spinneretSilver: 0xe8f4ff,
  // Luminous spectral-blue 8-eye cluster
  eyeBlue: 0x38d0ff,
  eyeCore: 0x0e4d7a,
  eyeGlint: 0xf2fcff,
  // Venomous chelicerae & fangs
  fangObsidian: paint('ashlar', 0x18171c),
  venomTip: 0x62f2c8,
  // Oral cavity
  throat: 0x241428,
  palate: 0x522a5c,
  gum: 0x6b3a78,
  tongue: 0x8c5299,
});

function evalColor(c, x, y, z) {
  return typeof c === 'function' ? c(x, y, z) : c;
}

function shadeAbdomen(x, y, z, ny = 0) {
  const ax = Math.abs(x);
  // Ventral dark violet sternum
  if (ny < -0.35) return evalColor(PAL.chitinDeep, x, y, z);

  // Segmented horizontal abdomen bands
  const seg = ((Math.round(z) % 6) + 6) % 6;
  if (seg === 0 && ny > -0.1) return evalColor(PAL.chitinDeep, x, y, z);

  // Signature cool silver-silk chevron & dorsal filigree on abdomen
  const chevron = Math.abs((z + 18) * 0.55 + ax * 0.85);
  const onChevron = Math.abs((chevron % 5.5) - 2.75) < 0.65 && ny > 0.25 && z > -29 && z < -7;
  const onSpine = ax < 1.4 && ny > 0.72 && z > -28 && z < -8;
  if (onChevron || onSpine) {
    return evalColor(PAL.silverSilk, x, y, z);
  }
  if (ny > 0.35 && seg === 3) {
    return evalColor(PAL.chitinViolet, x, y, z);
  }
  return evalColor(PAL.chitinBlack, x, y, z);
}

function shadeCephalothorax(x, y, z, ny = 0) {
  const ax = Math.abs(x);
  if (ny < -0.35) return evalColor(PAL.chitinDeep, x, y, z);
  if (ny > 0.68 && ax < 1.5 && z > -1 && z < 11) return evalColor(PAL.silverDim, x, y, z);
  if (ny > 0.25) return evalColor(PAL.chitinViolet, x, y, z);
  return evalColor(PAL.chitinBlack, x, y, z);
}

function fillEllipsoid(draw, cx, cy, cz, rx, ry, rz, shadeFn, mat) {
  const x0 = Math.floor(cx - rx);
  const x1 = Math.ceil(cx + rx);
  const y0 = Math.floor(cy - ry);
  const y1 = Math.ceil(cy + ry);
  const z0 = Math.floor(cz - rz);
  const z1 = Math.ceil(cz + rz);
  const invX = 1 / Math.max(0.5, rx);
  const invY = 1 / Math.max(0.5, ry);
  const invZ = 1 / Math.max(0.5, rz);
  for (let z = z0; z <= z1; z++) {
    const dz = (z - cz) * invZ;
    const dz2 = dz * dz;
    if (dz2 > 1) continue;
    for (let y = y0; y <= y1; y++) {
      const dy = (y - cy) * invY;
      const dyz2 = dy * dy + dz2;
      if (dyz2 > 1) continue;
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) * invX;
        if (dx * dx + dyz2 <= 1) {
          draw.point(x, y, z, evalColor(shadeFn, x, y, z), mat);
        }
      }
    }
  }
}

function fillCapsule(draw, a, b, rA, rB, shadeFn, steps = 14, mat) {
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const cx = a[0] + (b[0] - a[0]) * t;
    const cy = a[1] + (b[1] - a[1]) * t;
    const cz = a[2] + (b[2] - a[2]) * t;
    const r = rA + (rB - rA) * t;
    fillEllipsoid(draw, cx, cy, cz, r, r, r, shadeFn, mat);
  }
}

function buildProfiles() {
  // Plump segmented spider abdomen -> narrow pedicel waist -> vaulted cephalothorax (z = -32..+18)
  const body = axialProfile([
    [-32, 16.5, 3.4, 3.0],
    [-26, 18.4, 9.2, 8.0],
    [-18, 19.2, 11.4, 9.8],
    [-10, 17.6, 8.6, 7.6],
    [-4, 14.8, 3.6, 3.4],
    [2, 15.0, 7.6, 5.8],
    [8, 14.8, 8.4, 6.2],
    [14, 14.2, 6.6, 5.2],
    [18, 13.6, 4.4, 4.0],
  ]);

  // Frontal ocular carapace & chelicerae base (z = 8..21)
  const head = axialProfile([
    [8, 14.8, 7.2, 5.6],
    [12, 14.5, 6.8, 5.4],
    [16, 13.8, 5.2, 4.6],
    [19, 13.0, 3.6, 3.6],
    [21, 12.2, 2.4, 2.8],
  ]);

  return { body, head };
}

export function buildSilversilkSpiderRig(assetId = ASSET_ID, ctx = {}) {
  const { body, head } = buildProfiles();
  const lodLevel = ctx.lodLevel ?? 0;
  const vs = ctx.voxelSizeMeters ?? VOXEL_SIZE;

  // Venomous chelicerae & lower mouthparts articulated via oralSculpt
  const hinge = [0, 12, 14];
  const mouth = oralSculpt(head, {
    hinge,
    lip: (z) => 12.2 - 0.12 * Math.max(0, z - 14),
    tip: 20,
    baleen: false,
    skin: (x, y, z, ny) => shadeCephalothorax(x, y, z, ny),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const plugTorsoPelvis = loftSocketPlug(body, -4, -1, 0.36, 3);
  const plugHeadTorso = loftSocketPlug(head, 12, -1, 0.28, 2);

  const kernel = rig(assetId, vs, 'arachnid', ctx, {
    oral: { ...mouth.meta, back: 15, tip: 20 },
    limits: SPIDER_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    lodStep: 2,
  });

  const semRig = {
    bone(name, parent, pivot, dims, anchor, sculptFn) {
      if (!sculptFn) return kernel.bone(name, parent, pivot);
      return kernel.bone(name, parent, pivot, dims, anchor, (g) => {
        const origSet = g.set.bind(g);
        g.set = (x, y, z, col, mat) => origSet(
          x,
          y,
          z,
          col,
          typeof mat === 'string' && mat.length > 0 ? mat : 'scale',
        );
        return sculptFn(g);
      });
    },
  };
  const part = sculptor({ bone: semRig.bone });

  // 1. Pelvis (plump segmented silver-silk filigree abdomen)
  sculptMatBone(semRig, 'pelvis', 'root', [0, 18, -17], [-13, 8, -33], [13, 30, 0], (draw) => {
    draw.loft(body, -31, -1, (x, y, z, ny) => {
      const c = shadeAbdomen(x, y, z, ny);
      const ax = Math.abs(x);
      const chevron = Math.abs((z + 18) * 0.55 + ax * 0.85);
      const onChevron = Math.abs((chevron % 5.5) - 2.75) < 0.65 && ny > 0.25 && z > -29 && z < -7;
      const onSpine = ax < 1.4 && ny > 0.72 && z > -28 && z < -8;
      return (onChevron || onSpine) ? [c, 'silk'] : [c, 'scale'];
    });
    // Raised dorsal violet-silver armor ridges & silk-gland crests on abdomen
    for (const s of [-1, 1]) {
      for (let z = -26; z <= -12; z += 5) {
        fillEllipsoid(draw, s * 5.2, 26.2 - Math.abs(z + 18) * 0.22, z, 1.4, 1.2, 1.8, PAL.silverDim, 'silk');
      }
    }
    // Central dorsal silversilk hourglass medallion
    fillEllipsoid(draw, 0, 28.4, -18, 2.0, 0.9, 2.8, PAL.spinneretSilver, 'silk');
  });

  // 2. Tail_0 (posterior silversilk spinneret cluster with silk-gland emitters)
  sculptMatBone(semRig, 'tail_0', 'pelvis', [0, 16, -31], [-5, 11, -38], [5, 21, -29], (draw) => {
    fillEllipsoid(draw, 0, 16.0, -31.8, 3.2, 2.6, 2.2, PAL.chitinViolet, 'scale');
    // 3 pairs of protruding silk-spinning nozzles with luminous silk-gland tips
    for (const s of [-1, 1]) {
      fillCapsule(draw, [s * 1.8, 16.8, -32.2], [s * 2.8, 17.6, -36.5], 1.1, 0.65, PAL.silverSilk, 8, 'silk');
      fillCapsule(draw, [s * 1.5, 14.8, -32.2], [s * 2.2, 14.0, -36.0], 1.0, 0.6, PAL.spinneretSilver, 8, 'silk');
      draw.point(Math.round(s * 3), 18, -37, PAL.spinneretSilver, 'emissive_rune');
    }
    fillCapsule(draw, [0, 15.8, -32.8], [0, 15.6, -37.2], 0.9, 0.55, PAL.spinneretSilver, 8, 'silk');
    draw.point(0, 16, -38, PAL.venomTip, 'emissive_rune');
  });

  // 3. Torso (vaulted armored cephalothorax leg hub)
  part('torso', 'pelvis', [0, 15, -3], [-10, 8, plugTorsoPelvis.from], [10, 23, 15], (draw) => {
    plugTorsoPelvis.draw(draw.loft, evalColor(PAL.chitinBlack, 0, 15, -4));
    draw.loft(body, -4, 14, shadeCephalothorax);
    // Vaulted carapace ridge & radial leg socket armor
    fillEllipsoid(draw, 0, 19.6, 5.5, 5.2, 2.2, 6.2, PAL.chitinViolet);
    for (const s of [-1, 1]) {
      fillEllipsoid(draw, s * 4.4, 18.8, 4.5, 1.4, 1.0, 3.8, PAL.silverDim);
    }
  });

  // 4. Head (ocular turret with 8 spectral-blue eyes, twin pedipalps & upper venomous chelicerae)
  sculptMatBone(semRig, 'head', 'torso', [0, 14, 12], [-11, 8, plugHeadTorso.from], [11, 22, 26], (draw) => {
    plugHeadTorso.draw(draw.loft, evalColor(PAL.chitinViolet, 0, 14, 12));
    draw.loft(head, 11, 20, (x, y, z, ny, nx, depth) => {
      const c = mouth.upper(x, y, z, ny, nx, depth);
      if (c == null) return null;
      if (c === mouth.meta.throat || c === PAL.palate || c === PAL.gum) {
        return shadeCephalothorax(x, y, z, ny);
      }
      return c;
    });

    // Interior-only sealed back wall of oral cavity (z = 14) and enclosed vaulted palate roof (z = 17)
    for (let x = -2; x <= 2; x++) {
      for (let y = 10; y <= 14; y++) draw.point(x, y, 14, mouth.meta.throat);
      draw.point(x, 9, 14, evalColor(PAL.chitinDeep, x, 9, 14));
    }
    for (const s of [-1, 1]) {
      for (let y = 10; y <= 14; y++) draw.point(s * 3, y, 14, evalColor(PAL.chitinDeep, s * 3, y, 14));
    }
    for (let y = 8; y < 15; y++) draw.clear(0, y, 17);
    draw.point(0, 15, 17, PAL.palate);
    draw.point(0, 16, 17, evalColor(PAL.chitinBlack, 0, 16, 17));
    for (const s of [-1, 1]) {
      for (let y = 8; y < 13; y++) draw.clear(s, y, 17);
      for (let y = 13; y <= 15; y++) draw.point(s, y, 17, evalColor(PAL.chitinDeep, s, y, 17));
      for (let y = 8; y < 12; y++) draw.clear(s * 2, y, 17);
      for (let y = 12; y <= 15; y++) draw.point(s * 2, y, 17, evalColor(PAL.chitinDeep, s * 2, y, 17));
    }
    draw.point(0, 15, 18, evalColor(PAL.chitinBlack, 0, 15, 18));
    // Clear lower-lip overlap on head at (0, 10, 18..19) so open-jaw ray clears cleanly (jaw fills it in bind pose)
    draw.clear(0, 10, 18);
    draw.clear(0, 10, 19);

    // Option B micro-recessed 8-eye spectral-blue arachnid ocular cluster
    for (const s of [-1, 1]) {
      for (let bx = 1; bx <= 5; bx++) {
        for (let by = 15; by <= 18; by++) {
          draw.clear(s * bx, by, 19);
          draw.clear(s * bx, by, 20);
          draw.point(s * bx, by, 16, PAL.chitinBlack);
        }
      }
      // Wave-16C: TRUE 8 glossy obsidian arachnid ocelli across prosoma front arc (ZERO horizontal bars)
      for (let bx = 1; bx <= 6; bx++) {
        draw.point(s * bx, 18, 18, evalColor(PAL.chitinDeep, s * bx, 18, 18), 'eyelid_skin');
        draw.point(s * bx, 17, 17, evalColor(PAL.chitinBlack, s * bx, 17, 17));
        draw.point(s * bx, 16, 17, evalColor(PAL.chitinBlack, s * bx, 16, 17));
      }
      const ocelliSpec = [
        { x: 2, y: 16, z: 18, glint: PAL.eyeCore },
        { x: 4, y: 16, z: 18, glint: PAL.eyeBlue },
        { x: 3, y: 18, z: 17, glint: PAL.eyeGlint },
        { x: 5, y: 16, z: 17, glint: PAL.eyeBlue },
      ];
      for (const oc of ocelliSpec) {
        draw.point(s * oc.x, oc.y, oc.z, 0x080a0e, 'eye_cornea');
        draw.point(s * oc.x, oc.y, oc.z + 1, oc.glint, 'eye_cornea');
        draw.point(s * oc.x, oc.y + 1, oc.z, 0x11151d, 'eyelid_skin');
      }
      // Sculpted carapace ocular brow arch & lateral carapace keels via sweepTransportTube
      __w16cSweep(draw.point, [
        [s * 0.5, 19.4, 17.8, 1.05],
        [s * 3.0, 19.0, 17.2, 1.15],
        [s * 5.8, 17.8, 15.5, 1.0],
        [s * 7.2, 16.2, 11.5, 1.1],
        [s * 6.4, 15.5, 6.5, 0.95],
      ], evalColor(PAL.chitinDeep, s * 3, 19, 17));

      // Twin articulated sensory pedipalps curving forward & down
      fillCapsule(draw, [s * 5.2, 13.4, 15.6], [s * 8.4, 14.8, 20.6], 1.35, 1.1, PAL.chitinViolet, 10);
      fillCapsule(draw, [s * 8.4, 14.8, 20.6], [s * 7.2, 10.6, 24.4], 1.05, 0.7, PAL.silverDim, 10);

      // Upper bulbous venomous chelicerae bases
      fillCapsule(draw, [s * 2.4, 13.6, 18.6], [s * 2.6, 11.4, 21.8], 1.55, 1.15, PAL.chitinBlack, 8);
    }
  });

  // 5. Jaw (lower chelicerae & curved venomous obsidian fangs via oralSculpt)
  sculptMatBone(semRig, 'jaw', 'head', hinge, [-5, 7, 14], [5, 13, 25], (draw) => {
    draw.loft(head, 14, 20, (x, y, z, ny, nx, depth) => {
      const c = mouth.lower(x, y, z, ny, nx, depth);
      if (c == null) return null;
      if (c === PAL.tongue || c === PAL.gum) return shadeCephalothorax(x, y, z, ny);
      return c;
    });
    for (let y = 11; y <= 13; y++) draw.clear(0, y, 17);
    draw.point(0, 9, 17, evalColor(PAL.chitinDeep, 0, 9, 17));
    draw.point(0, 10, 17, PAL.tongue);
    for (const s of [-1, 1]) {
      for (let y = 11; y <= 13; y++) draw.clear(s, y, 17);
      draw.point(s, 9, 17, evalColor(PAL.chitinDeep, s, 9, 17));
      draw.point(s, 10, 17, evalColor(PAL.chitinDeep, s, 10, 17));
      draw.clear(s * 2, 13, 17);
      for (let y = 9; y <= 12; y++) draw.point(s * 2, y, 17, evalColor(PAL.chitinDeep, s * 2, y, 17));
    }
    draw.point(0, 10, 18, evalColor(PAL.chitinDeep, 0, 10, 18));
    draw.point(0, 10, 19, evalColor(PAL.chitinDeep, 0, 10, 19));
    // Curved venomous obsidian fangs with luminous emerald-cyan venom tips
    for (const s of [-1, 1]) {
      fillCapsule(draw, [s * 2.4, 11.4, 20.2], [s * 1.8, 9.0, 23.4], 0.95, 0.65, PAL.fangObsidian, 8, 'scale');
      fillCapsule(draw, [s * 1.8, 9.0, 23.4], [s * 1.0, 8.2, 22.0], 0.65, 0.45, PAL.venomTip, 6, 'emissive_rune');
    }
  });

  // 6. Eight Multi-Segment High-Arched Spider Legs (4 pairs, strictly flush at y = 0)
  const legSpecs = [
    // Pair 1 (Front): L1 / R1
    { side: 'L1', hip: [-6, 14, 10], knee: [-18, 27, 17], foot: [-24, 2, 20] },
    { side: 'R1', hip: [6, 14, 10], knee: [18, 27, 17], foot: [24, 2, 20] },
    // Pair 2 (Mid-Front): ML1 / MR1
    { side: 'ML1', hip: [-7, 14, 6], knee: [-22, 29, 7], foot: [-30, 2, 6] },
    { side: 'MR1', hip: [7, 14, 6], knee: [22, 29, 7], foot: [30, 2, 6] },
    // Pair 3 (Mid-Back): ML2 / MR2
    { side: 'ML2', hip: [-7, 14, 2], knee: [-22, 29, -6], foot: [-30, 2, -10] },
    { side: 'MR2', hip: [7, 14, 2], knee: [22, 29, -6], foot: [30, 2, -10] },
    // Pair 4 (Rear): L3 / R3
    { side: 'L3', hip: [-6, 14, -2], knee: [-18, 27, -18], foot: [-24, 2, -24] },
    { side: 'R3', hip: [6, 14, -2], knee: [18, 27, -18], foot: [24, 2, -24] },
  ];

  for (const lg of legSpecs) {
    const kx = evenLo(lg.knee[0]);
    const kz = evenLo(lg.knee[2]);
    const fx = evenLo(lg.foot[0]);
    const fz = evenLo(lg.foot[2]);

    // Upper femur rising sharply to high-arched arachnid knee
    const uxMin = Math.min(lg.hip[0], kx) - 3;
    const uxMax = Math.max(lg.hip[0], kx) + 3;
    const uzMin = Math.min(lg.hip[2], kz) - 3;
    const uzMax = Math.max(lg.hip[2], kz) + 3;
    part(`leg_${lg.side}_upper`, 'torso', lg.hip, [uxMin, 11, uzMin], [uxMax, 33, uzMax], (draw) => {
      fillCapsule(draw, lg.hip, [kx, lg.knee[1], kz], 2.1, 1.55, (x, y, z) =>
        ((Math.round(y) & 3) === 0) ? PAL.chitinViolet(x, y, z) : PAL.chitinBlack(x, y, z)
      );
      // Silver-ringed patella knee joint cap
      fillEllipsoid(draw, kx, lg.knee[1], kz, 1.85, 1.85, 1.85, PAL.silverDim);
    });

    // Long slender tibia/metatarsus plunging cleanly to tarsal ankle
    const lxMin = Math.min(kx, fx) - 3;
    const lxMax = Math.max(kx, fx) + 3;
    const lzMin = Math.min(kz, fz) - 3;
    const lzMax = Math.max(kz, fz) + 3;
    part(`leg_${lg.side}_lower`, `leg_${lg.side}_upper`, [kx, lg.knee[1], kz], [lxMin, 1, lzMin], [lxMax, 31, lzMax], (draw) => {
      fillCapsule(draw, [kx, lg.knee[1], kz], [fx, 2.6, fz], 1.5, 1.05, (x, y, z) =>
        (Math.abs(y - 16) < 1.2 || Math.abs(y - 8) < 1.0) ? PAL.silverSilk(x, y, z) : PAL.chitinBlack(x, y, z)
      );
    });

    // Tarsal claw foot strictly grounded at y = 0 on both LOD0 and LOD1
    part(`paw_${lg.side}`, `leg_${lg.side}_lower`, [fx, 2, fz], [fx - 3, 0, fz - 3], [fx + 3, 4, fz + 3], (draw) => {
      for (let dx = -1; dx <= 1; dx++) {
        for (let dz = -1; dz <= 1; dz++) {
          draw.point(fx + dx, 0, fz + dz, evalColor(PAL.chitinDeep, fx + dx, 0, fz + dz));
          draw.point(fx + dx, 1, fz + dz, evalColor(PAL.chitinBlack, fx + dx, 1, fz + dz));
          draw.point(fx + dx, 2, fz + dz, evalColor(PAL.silverDim, fx + dx, 2, fz + dz));
        }
      }
      // Sharp outer tarsal hook tip at y = 0
      const outX = fx + (fx < 0 ? -2 : 2);
      draw.point(outX, 0, fz, evalColor(PAL.silverSilk, outX, 0, fz));
    });
  }

  const handle = kernel.complete();
  const baseAnimate = handle.animate.bind(handle);
  handle.animate = (timeSec, action = 'idle', dtSec = 1 / 60) => {
    const ok = baseAnimate(timeSec, action, dtSec);
    const j = handle.joints;
    const key = typeof action === 'string' ? action : 'idle';
    const isMoving = key === 'walk' || key === 'run' || key === 'prowl' || key === 'backstep' || key === 'attack_charge';
    const isSleep = key === 'sleep' || key === 'death';
    const isArachnidSpecial = key === 'spider_web_drop' || key === 'spider_threat_rear' || key === 'web_weave';
    if (isArachnidSpecial) {
      if (key === 'web_weave') {
        const w = Math.sin(timeSec * 5.2);
        if (j.pelvis) j.pelvis.rotation.y = 0.16 * w;
        if (j.tail_0) {
          j.tail_0.rotation.x = 0.24 + 0.10 * Math.cos(timeSec * 5.2);
          j.tail_0.rotation.y = 0.28 * w;
        }
        for (const [tag, s] of [['L3', -1], ['R3', 1]]) {
          if (j[`leg_${tag}_upper`]) j[`leg_${tag}_upper`].rotation.y = s * 0.24 * w;
          if (j[`leg_${tag}_lower`]) j[`leg_${tag}_lower`].rotation.x = 0.28 * Math.abs(w);
        }
      }
      return ok;
    }
    if (!isSleep) {
      if (j.pelvis) {
        if (j.pelvis.position && j.pelvis.pivotLocal) {
          j.pelvis.position.y = j.pelvis.pivotLocal.y + (isMoving ? Math.max(0, Math.sin(timeSec * (key === 'run' ? 10.0 : 6.0)) * 0.01) : 0);
        }
        j.pelvis.rotation.x = 0;
        j.pelvis.rotation.z = Math.max(-0.02, Math.min(0.02, j.pelvis.rotation.z));
      }
      if (j.torso) j.torso.rotation.x = 0;
      const allLegs = [
        ['L1', -1, -1, 0], ['R1', 1, -1, Math.PI],
        ['ML1', -1, -1, Math.PI], ['MR1', 1, -1, 0],
        ['ML2', -1, 1, 0], ['MR2', 1, 1, Math.PI],
        ['L3', -1, 1, Math.PI], ['R3', 1, 1, 0],
      ];
      if (isMoving) {
        const isFast = key === 'run' || key === 'attack_charge';
        const spd = isFast ? 10.0 : key === 'prowl' ? 4.4 : 6.0;
        for (const [tag, xSign, zSign, phOff] of allLegs) {
          const ph = timeSec * spd + phOff;
          const sw = Math.max(0, Math.sin(ph));
          const swp = Math.cos(ph);
          const up = j[`leg_${tag}_upper`];
          const lo = j[`leg_${tag}_lower`];
          const pw = j[`paw_${tag}`];
          if (up) { up.rotation.x = zSign * (isFast ? 0.22 : 0.14) * sw; up.rotation.y = xSign * (isFast ? 0.20 : 0.14) * swp; up.rotation.z = xSign * (isFast ? 0.18 : 0.12) * sw; }
          if (lo) { lo.rotation.x = (isFast ? 0.34 : 0.22) * sw; lo.rotation.y = 0; lo.rotation.z = -xSign * (isFast ? 0.10 : 0.06) * sw; }
          if (pw) { pw.rotation.x = 0; pw.rotation.y = 0; pw.rotation.z = 0; }
        }
      } else {
        for (const [tag] of allLegs) {
          for (const k of [`leg_${tag}_upper`, `leg_${tag}_lower`, `paw_${tag}`]) {
            if (j[k]) { j[k].rotation.x = 0; j[k].rotation.y = 0; j[k].rotation.z = 0; }
          }
        }
      }
    }
    return ok;
  };
  if (ctx.scope?.onDispose) {
    const dispose = handle.dispose.bind(handle);
    const cancel = ctx.scope.onDispose(dispose);
    handle.dispose = () => {
      cancel?.();
      dispose();
    };
  }
  return Object.assign(handle, {
    oral: { ...mouth.meta, back: 15, tip: 20 },
    availableActions: AVAILABLE_ACTIONS,
    motionProfile: MOTION_PROFILE,
    motionFit: MOTION_FIT,
    lodLevel,
  });
}

function _w8aOrig_buildVisual(ctx = {}) {
  return buildSilversilkSpiderRig(ASSET_ID, ctx);
}

function _w8aOrig_createInstance(ctx = {}) {
  return buildSilversilkSpiderRig(ASSET_ID, ctx);
}

function _w8aOrig_build(ctx = {}) {
  return buildSilversilkSpiderRig(ASSET_ID, ctx);
}

const SPIDER_ARCHETYPE_INSTANCE = new IsekaiMonsterEcologyArchetypeBase({
  id: ASSET_ID,
  name: '银丝巨蛛',
  nameEn: 'Silversilk Cavern Spider',
  lore: '倒悬于钟乳暗洞织设韧丝陷阱的大型银丝巨蛛，炭黑与暗紫甲壳绘有冷银丝纹，头胸具八目幽蓝眼簇与毒螯口器，配八条高拱多节细长步足。',
  tags: [
    'monster',
    'ecology',
    'arachnid',
    'silversilk_spider',
    'silk_weaver',
  ],
  rigCategory: 'arachnid',
  sizeTier: 'large_beast',
  threatRank: 'C',
  habitatBiome: 'karst_stalactite_cavern',
  breakableParts: ['silversilk_spinneret_sac', 'venom_chelicerae'],
  weaknessDamageType: 'fire_slashing',
  voxelSize: VOXEL_SIZE,
  buildRigFn(opts = {}) {
    return buildSilversilkSpiderRig(ASSET_ID, {
      lodLevel: 0,
      motionProfile: MOTION_PROFILE,
      availableActions: AVAILABLE_ACTIONS,
      motionFit: MOTION_FIT,
      ...opts,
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
  name: '银丝巨蛛',
  nameEn: 'Silversilk Cavern Spider',
  lore: '倒悬于钟乳暗洞织设韧丝陷阱的大型银丝巨蛛，炭黑与暗紫甲壳绘有冷银丝纹，头胸具八目幽蓝眼簇与毒螯口器，配八条高拱多节细长步足。',
  category: 'creature',
  domain: 'monsters',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  worldSize: Object.freeze({ w: 1.42, h: 0.68, d: 1.38 }),
  tags: Object.freeze([
    'monster',
    'ecology',
    'arachnid',
    'silversilk_spider',
    'silk_weaver',
  ]),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 156,
    maxPrimitives: 220,
    sharedMaterialKeys: Object.freeze(['scale', 'silk', 'emissive_rune', 'eye_cornea', 'eyelid_skin']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'arachnid',
    sizeTier: 'large_beast',
    threatRank: 'C',
    habitatBiome: 'karst_stalactite_cavern',
    breakableParts: Object.freeze(['silversilk_spinneret_sac', 'venom_chelicerae']),
    weaknessDamageType: 'fire_slashing',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'silversilk_spider',
  }),
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  polymorphicInstance: SPIDER_ARCHETYPE_INSTANCE,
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
