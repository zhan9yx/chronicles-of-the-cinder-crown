/**
 * @file src/content/packs/flora/seasonal_crops_orchards_fish/b6_p2_mottled_swimming_crab.js
 * Creature V3.2 coastal crustacean module: Mottled Swimming Crab (花纹梭子蟹, c7_life_mottled_swimming_crab).
 * Wide spindle-shaped teal-olive carapace with sharp lateral spines and cream-white mottling,
 * upright stalked compound eyes, articulated crustacean mouthparts via oralSculpt, paired
 * serrated pincer chelipeds (arm_{L,R}_upper -> lower -> claw_{L,R}), three pairs of jointed
 * walking legs grounded flush at y = 0, and trailing flat paddle swimming legs.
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
  clade: "crustacean_crab",
  archetype: "arachnid_multileg",
  intelligenceTier: "Instinct",
  dignityTier: "SkittishPrey",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.008,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#5a4438",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.1,
      eyeGlowHex: "#f2c852",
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
        -0.04,
        0.032,
        0.032
      ],
      "max": [
        -0.024,
        0.056,
        0.048
      ]
    },
    "center": [
      -0.032,
      0.044,
      0.04
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.008,
    "pupilShape": "Compound",
    "irisHex": "#f2c852",
    "eyelidHex": "#c9d6d0",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f2c852",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.032,
        0.032,
        0.032
      ],
      "max": [
        0.048,
        0.056,
        0.048
      ]
    },
    "center": [
      0.04,
      0.044,
      0.04
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.008,
    "pupilShape": "Compound",
    "irisHex": "#f2c852",
    "eyelidHex": "#c9d6d0",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f2c852",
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


export const ASSET_ID = 'c7_life_mottled_swimming_crab';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c7_seasonal_crops_orchards_fish';
export const VOXEL_SIZE = 0.008;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'swim',
  'dive',
  'surface',
  'backstep',
  'attack_claw_l',
  'attack_claw_r',
  'attack_bite',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);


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
  pupilShape: 'Compound',
  nocturnalDilate: false,
  nightGlow: 0.14,
  moodTint: Object.freeze([0.08, 0.09, 0.11]),
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.048, 0.032, 0.024], max: [-0.024, 0.056, 0.048] }, center: [-0.036, 0.044, 0.036], facing: [-1, 0, 0], voxelSize: 0.008, pupilShape: 'Compound', irisHex: '#13161c', eyelidHex: '#c9d6d0', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.032, 0.032, 0.024], max: [0.056, 0.056, 0.048] }, center: [0.044, 0.044, 0.036], facing: [1, 0, 0], voxelSize: 0.008, pupilShape: 'Compound', irisHex: '#13161c', eyelidHex: '#c9d6d0', nocturnal: false },
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'crustacean_arachnid',
  anatomicalPreset: 'arachnid',
  intelligenceTier: 'Instinct',
  attackStyle: 'spider_fang_stab',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  idle: 'forage',
  strideHz: 1.75,
  breathHz: 0.6,
  breath: 0.004,
  lateral: 0.044,
  sway: 0.032,
  jawOpen: 0.32,
  windup: 0.24,
  strike: 0.14,
  recovery: 0.28,
  availableActions: AVAILABLE_ACTIONS,
});

const CRAB_JOINT_LIMITS = Object.freeze({
  head: jointLimits('head', false, { rx: [-0.22, 0.22], ry: [-0.24, 0.24], rz: [-0.14, 0.14], bend: 0.24 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.36], ry: [0, 0], rz: [0, 0] }),
  arm_L_upper: jointLimits('arm_L_upper', false, { rx: [-0.5, 0.5], ry: [-0.55, 0.55], rz: [-0.5, 0.5] }),
  arm_R_upper: jointLimits('arm_R_upper', false, { rx: [-0.5, 0.5], ry: [-0.55, 0.55], rz: [-0.5, 0.5] }),
  arm_L_lower: jointLimits('arm_L_lower', false, { rx: [-0.45, 0.45], ry: [-0.6, 0.6], rz: [-0.45, 0.45] }),
  arm_R_lower: jointLimits('arm_R_lower', false, { rx: [-0.45, 0.45], ry: [-0.6, 0.6], rz: [-0.45, 0.45] }),
  claw_L: jointLimits('claw_L', false, { rx: [-0.4, 0.4], ry: [-0.5, 0.5], rz: [-0.4, 0.4] }),
  claw_R: jointLimits('claw_R', false, { rx: [-0.4, 0.4], ry: [-0.5, 0.5], rz: [-0.4, 0.4] }),
  paddle_L_upper: jointLimits('paddle_L_upper', false, { rx: [-0.5, 0.5], ry: [-0.65, 0.65], rz: [-0.5, 0.5] }),
  paddle_R_upper: jointLimits('paddle_R_upper', false, { rx: [-0.5, 0.5], ry: [-0.65, 0.65], rz: [-0.5, 0.5] }),
  paddle_L_fin: jointLimits('paddle_L_fin', false, { rx: [-0.45, 0.45], ry: [-0.7, 0.7], rz: [-0.55, 0.55] }),
  paddle_R_fin: jointLimits('paddle_R_fin', false, { rx: [-0.45, 0.45], ry: [-0.7, 0.7], rz: [-0.55, 0.55] }),
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'gel',
  contacts: Object.freeze([
    Object.freeze({
      id: 'base',
      chain: Object.freeze(['torso']),
      at: Object.freeze([0, -9 * VOXEL_SIZE, 0]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'mouth_front',
      bone: 'head',
      at: Object.freeze([0, 0, 5 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

const PAL = Object.freeze({
  // Teal-olive mottled carapace with cream-white spots
  shellDeep: 0x1d4754,
  shellTeal: 0x2c6878,
  shellOlive: 0x3f5b52,
  mottleCream: 0xeef3eb,
  mottlePale: 0xcbe0e4,
  bellyIvory: 0xf7f6f0,
  bellyShade: 0xdedcd2,
  // Sharp lateral spines & serrated frontal teeth
  spineTip: 0xd9c9a8,
  // Cheliped claws: teal-blue base blending to coral-orange serrated tips
  clawBlue: 0x2a7691,
  clawLight: 0x6cb4cc,
  clawCoral: 0xc95224,
  clawTip: 0xe67b3c,
  clawTooth: 0xf5ecd8,
  // Walking legs & flat swimming paddles
  legTeal: 0x357688,
  legJoint: 0xd17e47,
  legTip: 0x8f4e28,
  paddleBlue: 0x38849c,
  paddleRim: 0xaadcf0,
  // Stalked compound eyes & antennae
  eyeStalk: 0xc9d6d0,
  eyeDark: 0x13161c,
  eyeGlint: 0xffffff,
  antenna: 0xc26c38,
  // Oral cavity
  throat: 0x452b34,
  palate: 0x8a5860,
  gum: 0x2e2420,
  tongue: 0xd69ea2,
});

function hash3(x, y, z) {
  const n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647);
  const m = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((m ^ (m >>> 16)) >>> 0) / 4294967295;
}

function fillEllipsoid({ point }, cx, cy, cz, rx, ry, rz, shadeFn) {
  const ix0 = Math.floor(cx - rx);
  const ix1 = Math.ceil(cx + rx);
  const iy0 = Math.floor(cy - ry);
  const iy1 = Math.ceil(cy + ry);
  const iz0 = Math.floor(cz - rz);
  const iz1 = Math.ceil(cz + rz);
  for (let z = iz0; z <= iz1; z++) {
    const dz = (z - cz) / rz;
    for (let y = iy0; y <= iy1; y++) {
      const dy = (y - cy) / ry;
      for (let x = ix0; x <= ix1; x++) {
        const dx = (x - cx) / rx;
        if (dx * dx + dy * dy + dz * dz <= 1) {
          const c = typeof shadeFn === 'function' ? shadeFn(x, y, z, dx, dy, dz) : shadeFn;
          if (c != null) point(x, y, z, c);
        }
      }
    }
  }
}

function shadeCarapace(x, y, z, ny = 0, nx = 0) {
  const h = hash3(x, y, z);
  // Smooth ivory-cream ventral sternum plate
  if (ny < -0.25) {
    return h > 0.6 ? PAL.bellyShade : PAL.bellyIvory;
  }
  // Organic mottled cream-white patches scattered across dorsal teal-olive shell
  const cluster = Math.sin(x * 0.55 + z * 0.45) * Math.cos(x * 0.35 - z * 0.65);
  if (ny > 0.2 && (cluster > 0.58 || h > 0.86)) {
    return cluster > 0.72 ? PAL.mottleCream : PAL.mottlePale;
  }
  if (Math.abs(nx) > 0.85) return PAL.shellDeep;
  return h > 0.62 ? PAL.shellOlive : h < 0.26 ? PAL.shellDeep : PAL.shellTeal;
}

function buildProfiles() {
  // Wide spindle-shaped swimming crab carapace (rx >> ry, widest at z = 0..2)
  const carapace = axialProfile([
    [-12, 8.8, 7.2, 2.4],
    [-8, 9.2, 12.2, 3.8],
    [-3, 9.6, 15.8, 4.6],
    [2, 9.8, 16.6, 4.8],
    [6, 9.4, 13.4, 4.2],
    [9, 9.0, 9.0, 3.4],
    [11, 8.6, 6.2, 2.6],
  ]);

  // Compact anterior frontal rostrum & mouthpart frame (z = 4..13)
  const front = axialProfile([
    [4, 9.0, 7.0, 3.2],
    [8, 8.8, 6.2, 3.0],
    [11, 8.6, 5.2, 2.4],
    [13, 8.4, 3.6, 1.8],
  ]);

  return { carapace, front };
}

function buildCrabRig(id = ASSET_ID, ctx = {}) {
  const { carapace, front } = buildProfiles();
  const lodStep = ctx.lodLevel >= 1 ? 2 : 1;

  // Articulated crustacean mouthparts / mandibles via oralSculpt
  const hinge = [0, 8, 9];
  const mouth = oralSculpt(front, {
    hinge,
    lip: (z) => 8.2 - 0.04 * (z - 9),
    tip: 12,
    baleen: false,
    skin: shadeCarapace,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const plugFront = loftSocketPlug(front, 8, -1, 0.28, 2);

  const kernel = rig(id, VOXEL_SIZE, 'arachnid', ctx, {
    oral: { ...mouth.meta, back: 9, tip: 15 },
    limits: CRAB_JOINT_LIMITS,
    motionFit: MOTION_FIT,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
  });


  // I6-W13: Canonical multi-material PBR bone wrapper (preserves eye_cornea & eyelid_skin)
  const _w13OrigBone = kernel.bone;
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
  kernel.bone = (name, parent, origin, dims, anchor, sculptFn) => {
    if (!sculptFn) return _w13OrigBone(name, parent, origin, dims, anchor, sculptFn);
    const primaryMat = ((n) => (/claw|pincer|leg|paddle/.test(n) ? 'plaster' : 'scale'))(name);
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
        const nextKey = ((n, _r, _g, _b, base) => {
      if (/claw|pincer|leg|paddle/i.test(n)) return 'plaster';
      return base;
    })(name, r, gr, b, primaryMat);
        if (nextKey !== primaryMat) {
          cells[i] = ((_w13EnsureMat(g, nextKey) << 24) | rgb) >>> 0;
        }
      }
    });
  };

  const part = sculptor(kernel);

  // 1. TORSO (wide mottled spindle carapace with sharp lateral spines & anterolateral teeth)
  part('torso', 'root', [0, 9, 0], [-25, 4, -14], [25, 16, 11], (draw) => {
    draw.loft(carapace, -12, 9, shadeCarapace);

    // Signature sharp spindle lateral spines extending out to x = +-23 at z = 1..2
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 15.5, 9.6, 1.8, 2.2],
          [s * 19.5, 9.8, 2.2, 1.4],
          [s * 23.0, 10.0, 2.5, 0.75],
        ],
        (x) => (Math.abs(x) >= 21 ? PAL.spineTip : PAL.shellDeep),
      );
      // Anterolateral serrated carapace margin teeth (z = 4, 6, 8)
      draw.point(s * 15, 10, 4, PAL.spineTip);
      draw.point(s * 13, 10, 6, PAL.spineTip);
      draw.point(s * 11, 10, 8, PAL.spineTip);
    }
  });

  // 2. HEAD (frontal rostrum teeth, upright stalked compound eyes, antennae & upper mouthparts)
  partMat(kernel.bone, 'head', 'torso', [0, 9, 8], [-8, 5, plugFront.from], [8, 17, 17], (draw) => {
    plugFront.draw(draw.loft, PAL.shellDeep);
    draw.loft(front, 8, 13, (x, y, z, v, u, depth) => {
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      if (c === mouth.meta.throat || c === PAL.palate || c === PAL.gum) {
        return shadeCarapace(x, y, z, v, u);
      }
      return c;
    });

    // Option B stalked compound crab eyes anchored solidly to carapace with orbital hood & lateral cheek
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 3.6, 9.5, 10.5, 1.5],
          [s * 4.5, 13.5, 11.5, 1.4],
        ],
        PAL.eyeStalk,
      );
      for (const dx of [4, 5]) {
        for (const y of [13, 14, 15]) {
          draw.point(s * dx, y, 11, PAL.eyeStalk);
          for (const z of [12, 13]) {
            const col = z === 13 && y === 15 && dx === 5 ? PAL.eyeGlint : PAL.eyeDark;
            draw.point(s * dx, y, z, col, 'eye_cornea');
          }
        }
        for (const y of [16, 17]) {
          for (const z of [11, 12, 13]) {
            draw.point(s * dx, y, z, PAL.eyeStalk, 'eyelid_skin');
          }
        }
      }
      // Solid attached lateral orbital ridge at dx = 6, z = 11 (backs eye_cornea with 1-voxel recess, zero float)
      for (const y of [13, 14, 15, 16]) {
        draw.point(s * 6, y, 11, PAL.eyeStalk, 'eyelid_skin');
      }

      // Fine forward sensory antennae
      draw.rod(
        [
          [s * 1.8, 9.6, 12.2, 0.65],
          [s * 3.4, 10.0, 15.2, 0.55],
        ],
        PAL.antenna,
      );
    }
    // Four tiny rostral frontal teeth between the eye stalks
    draw.point(-2, 10, 12, PAL.spineTip);
    draw.point(-1, 10, 13, PAL.spineTip);
    draw.point(1, 10, 13, PAL.spineTip);
    draw.point(2, 10, 12, PAL.spineTip);
    // Interior-only sealed throat bulkhead (z = 9) & enclosed vaulted upper oral cavity (z = 11..12)
    for (let x = -2; x <= 2; x++) {
      for (let y = 6; y <= 10; y++) draw.point(x, y, 9, mouth.meta.throat);
      draw.point(x, 5, 9, PAL.bellyIvory);
    }
    for (const s of [-1, 1]) {
      for (let y = 6; y <= 10; y++) draw.point(s * 3, y, 9, PAL.shellDeep);
    }
    for (let z = 11; z <= 12; z++) {
      for (let y = 5; y < 10; y++) draw.clear(0, y, z);
      draw.point(0, 10, z, mouth.meta.palate);
      draw.point(0, 11, z, shadeCarapace(0, 11, z, 0.8, 0));
      for (const s of [-1, 1]) {
        for (let y = 5; y < 8; y++) draw.clear(s, y, z);
        for (let y = 8; y <= 10; y++) draw.point(s, y, z, shadeCarapace(s, y, z, 0.2, s * 0.3));
        for (let y = 5; y < 7; y++) draw.clear(s * 2, y, z);
        for (let y = 7; y <= 10; y++) draw.point(s * 2, y, z, shadeCarapace(s * 2, y, z, 0.0, s * 0.5));
      }
    }
    draw.point(0, 10, 13, shadeCarapace(0, 10, 13, 0.6, 0));
    draw.point(0, 11, 13, shadeCarapace(0, 11, 13, 0.8, 0));
    for (let z = 13; z <= 15; z++) {
      for (let y = 6; y <= 8; y++) {
        for (let x = -1; x <= 1; x++) draw.clear(x, y, z);
      }
    }
  });

  // 3. JAW (articulated lower crustacean mouthparts / maxillipeds)
  partMat(kernel.bone, 'jaw', 'head', hinge, [-5, 5, 10], [5, 10, 16], (draw) => {
    draw.loft(front, 10, 13, (x, y, z, v, u, depth) => {
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      if (c === PAL.tongue || c === PAL.gum) return shadeCarapace(x, y, z, v, u);
      return c;
    });
    for (let z = 11; z <= 12; z++) {
      for (let y = 7; y <= 10; y++) draw.clear(0, y, z);
      draw.point(0, 5, z, PAL.bellyIvory);
      draw.point(0, 6, z, mouth.meta.tongue);
      for (const s of [-1, 1]) {
        for (let y = 7; y <= 10; y++) draw.clear(s, y, z);
        draw.point(s, 5, z, PAL.bellyIvory);
        draw.point(s, 6, z, PAL.bellyIvory);
        for (let y = 9; y <= 10; y++) draw.clear(s * 2, y, z);
        for (let y = 5; y <= 8; y++) draw.point(s * 2, y, z, PAL.bellyIvory);
      }
    }
    draw.point(0, 6, 13, PAL.bellyIvory);
    draw.point(0, 7, 13, PAL.bellyIvory);
  });

  // 4-9. PAIRED STRONG SERRATED CHELIPED CLAWS (arm_{L,R}_upper -> arm_{L,R}_lower -> claw_{L,R})
  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const xPad = (a, b) => (s < 0 ? [-b, -a] : [a, b]);

    // Merus (arm_{L,R}_upper) sweeping outward-forward from anterolateral carapace
    const [ux0, ux1] = xPad(8, 22);
    part(`arm_${side}_upper`, 'torso', [s * 10, 8, 7], [ux0, 5, 5], [ux1, 13, 16], (draw) => {
      draw.rod(
        [
          [s * 10.0, 8.4, 7.2, 2.2],
          [s * 15.0, 8.8, 10.5, 2.1],
          [s * 19.5, 9.2, 13.5, 1.9],
        ],
        (x, y, z) => {
          const h = hash3(x, y, z);
          if (h > 0.82) return PAL.mottleCream;
          return y < 8 ? PAL.bellyIvory : PAL.clawBlue;
        },
      );
      // Inner merus spines along leading edge
      draw.point(s * 14, 9, 13, PAL.spineTip);
      draw.point(s * 17, 9, 15, PAL.spineTip);
    });

    // Carpus (arm_{L,R}_lower) elbow curving sharply inward-forward
    const [lx0, lx1] = xPad(11, 22);
    part(`arm_${side}_lower`, `arm_${side}_upper`, [s * 19, 9, 13], [lx0, 6, 11], [lx1, 14, 21], (draw) => {
      draw.rod(
        [
          [s * 19.5, 9.2, 13.5, 2.1],
          [s * 17.5, 9.6, 17.0, 2.3],
          [s * 14.5, 9.8, 19.0, 2.2],
        ],
        (x, y, z) => (hash3(x, y, z) > 0.78 ? PAL.clawLight : PAL.clawBlue),
      );
    });

    // Strong serrated pincer claw (claw_{L,R}) with upper movable dactyl & lower fixed finger
    const [cx0, cx1] = xPad(2, 18);
    part(`claw_${side}`, `arm_${side}_lower`, [s * 15, 10, 19], [cx0, 5, 16], [cx1, 15, 27], (draw) => {
      // Heavy mottled palm
      fillEllipsoid(draw, s * 13.0, 9.8, 20.4, 3.0, 2.6, 2.8, (x, y, z) =>
        y < 8 ? PAL.bellyIvory : hash3(x, y, z) > 0.72 ? PAL.clawLight : PAL.clawBlue,
      );
      // Upper pincer finger (coral-orange tip + ivory inner teeth)
      draw.rod(
        [
          [s * 11.4, 11.2, 21.8, 1.5],
          [s * 8.0, 11.4, 23.6, 1.2],
          [s * 4.8, 10.6, 24.4, 0.9],
        ],
        (x) => (Math.abs(x) <= 8 ? PAL.clawTip : PAL.clawCoral),
      );
      // Lower pincer finger (fixed propodus with serrated inner teeth)
      draw.rod(
        [
          [s * 11.2, 8.2, 21.6, 1.5],
          [s * 7.8, 8.2, 23.4, 1.2],
          [s * 4.6, 8.8, 24.2, 0.9],
        ],
        (x) => (Math.abs(x) <= 8 ? PAL.clawTip : PAL.clawCoral),
      );
      // Crisp ivory serration teeth lining the pincer gap
      draw.point(s * 9, 10, 23, PAL.clawTooth);
      draw.point(s * 7, 10, 24, PAL.clawTooth);
      draw.point(s * 8, 9, 23, PAL.clawTooth);
    });
  }

  // 10-21. THREE PAIRS OF JOINTED WALKING LEGS (leg_{L,R}{1,2,3}_upper -> _lower, flush at y = 0)
  const legRows = [
    { idx: 1, zHip: 3.5, zKnee: 5.0, zTip: 6.5 },
    { idx: 2, zHip: -0.5, zKnee: -0.5, zTip: -0.5 },
    { idx: 3, zHip: -4.5, zKnee: -6.0, zTip: -7.5 },
  ];

  for (const row of legRows) {
    for (const [side, s] of [['L', -1], ['R', 1]]) {
      const xHip = s * 11.5;
      const xKnee = s * 20.5;
      const xTip = s * 25.0;
      const xPad = (a, b) => (s < 0 ? [-b, -a] : [a, b]);

      // Upper walking segment (merus arching up-outward)
      const [ux0, ux1] = xPad(9, 23);
      part(
        `leg_${side}${row.idx}_upper`,
        'torso',
        [xHip, 7, row.zHip],
        [ux0, 5, Math.floor(Math.min(row.zHip, row.zKnee) - 3)],
        [ux1, 13, Math.ceil(Math.max(row.zHip, row.zKnee) + 3)],
        (draw) => {
          draw.rod(
            [
              [xHip, 7.4, row.zHip, 1.5],
              [s * 16.5, 10.2, (row.zHip + row.zKnee) * 0.5, 1.35],
              [xKnee, 9.6, row.zKnee, 1.3],
            ],
            (x, y, z) => (Math.abs(x) >= 19 ? PAL.legJoint : hash3(x, y, z) > 0.78 ? PAL.mottlePale : PAL.legTeal),
          );
        },
      );

      // Lower walking segment (propodus + dactylus curving down cleanly to y = 0)
      const [lx0, lx1] = xPad(16, 28);
      part(
        `leg_${side}${row.idx}_lower`,
        `leg_${side}${row.idx}_upper`,
        [xKnee, 9, row.zKnee],
        [lx0, 0, Math.floor(Math.min(row.zHip, row.zKnee, row.zTip) - 3)],
        [lx1, 13, Math.ceil(Math.max(row.zHip, row.zKnee, row.zTip) + 3)],
        (draw) => {
          draw.rod(
            [
              [s * 18.0, 10.0, (row.zHip + row.zKnee) * 0.5, 1.8],
              [xKnee, 9.6, row.zKnee, 1.6],
              [s * 23.0, 5.2, (row.zKnee + row.zTip) * 0.5, 1.2],
              [xTip, 1.2, row.zTip, 1.0],
            ],
            (x, y) => (y <= 2.5 ? PAL.legTip : y >= 8 ? PAL.legJoint : PAL.legTeal),
          );
          // Crisp grounded walking toe pad at y = 0..1 (ensures exact y = 0 on both LOD0 and LOD1)
          const tx = Math.round(xTip);
          const tz = Math.round(row.zTip);
          draw.point(tx, 0, tz, PAL.legTip);
          draw.point(tx - s, 0, tz, PAL.legTip);
          draw.point(tx, 1, tz, PAL.legJoint);
          draw.point(tx - s, 1, tz, PAL.legTeal);
        },
      );
    }
  }

  // 22-25. TRAILING FLAT PADDLE SWIMMING LEGS (paddle_{L,R}_upper -> paddle_{L,R}_fin)
  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const xPad = (a, b) => (s < 0 ? [-b, -a] : [a, b]);

    // Upper swimming leg shaft angling back-outward
    const [ux0, ux1] = xPad(7, 20);
    part(`paddle_${side}_upper`, 'torso', [s * 9, 7, -8], [ux0, 4, -16], [ux1, 12, -6], (draw) => {
      draw.rod(
        [
          [s * 9.0, 7.6, -8.2, 1.5],
          [s * 14.0, 8.2, -11.5, 1.3],
          [s * 17.5, 7.6, -14.0, 1.25],
        ],
        (x, y, z) => (z <= -13 ? PAL.legJoint : hash3(x, y, z) > 0.75 ? PAL.mottlePale : PAL.paddleBlue),
      );
    });

    // Signature broad flat oval swimming paddle blade (staying above y = 2)
    const [fx0, fx1] = xPad(13, 28);
    part(`paddle_${side}_fin`, `paddle_${side}_upper`, [s * 18, 8, -14], [fx0, 4, -24], [fx1, 11, -10], (draw) => {
      draw.rod([[s * 15.5, 8.0, -12.5, 1.8], [s * 18.5, 7.6, -15.0, 1.8], [s * 21.0, 7.4, -17.5, 1.5]], PAL.paddleBlue);
      fillEllipsoid(draw, s * 21.5, 7.4, -18.2, 4.6, 1.2, 4.4, (x, y, z, dx, dy, dz) => {
        const r2 = dx * dx + dz * dz;
        if (r2 > 0.72) return PAL.paddleRim;
        return hash3(x, y, z) > 0.75 ? PAL.mottlePale : PAL.paddleBlue;
      });
    });
  }

  const handle = kernel.complete();
  handle.lodLevel = ctx.lodLevel ?? 0;
  handle.lodStep = lodStep;
  return handle;
}

function _w8aOrig_buildVisual(ctx = {}) {
  const handle = buildCrabRig(ASSET_ID, ctx);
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

const CRAB_ARCHETYPE_INSTANCE = new ArticulatedCreatureSculptBase({
  id: ASSET_ID,
  name: '花纹梭子蟹',
  nameEn: 'Mottled Sharp-Spined Swimming Crab',
  rigCategory: 'arachnid',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildCrabRig(ASSET_ID, {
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
  name: '花纹梭子蟹',
  nameEn: 'Mottled Sharp-Spined Swimming Crab',
  lore: '甲壳两端尖如织梭的青褐花斑大游蟹，竖立双柄眼与强壮锯齿螯钳威武灵动，三对关节步足善横行，末对扁平桨状游泳足可在海湾迅捷划水。',
  category: 'fauna',
  subCategory: 'coastal_crustacean',
  domain: 'flora',
  baseClass: 'ArticulatedCreatureSculptBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  worldSize: Object.freeze({ w: 0.44, h: 0.14, d: 0.41 }),
  tags: Object.freeze(['flora', 'aquatic', 'crustacean', 'swimming_crab', 'tidal_bay', 'slow_life']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 122,
    maxPrimitives: 176,
    sharedMaterialKeys: Object.freeze(['scale', 'plaster', 'eye_cornea', 'eyelid_skin']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'arachnid',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'mottled_swimming_crab',
  }),
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: 'Instinct',
  attackStyle: 'spider_fang_stab',
  polymorphicInstance: CRAB_ARCHETYPE_INSTANCE,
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
