/**
 * @file src/content/packs/flora/seasonal_crops_orchards_fish/p3f_redshell_sea_prawn.js
 * Creature V3.2 marine crustacean module: Crimson-Shell Deepwater Sea Prawn
 * (红壳海虾, c7_life_redshell_sea_prawn).
 * Coastal benthic tiger-banded sea prawn with glossy orange-red carapace, deep-crimson and
 * warm-ivory ringed abdominal somite bands, serrated dorsal rostrum, stalked jet-black compound
 * eyes, pair of long streamlined sweeping antennae, slender pereiopod walking legs and ventral
 * pleopods, articulated mouthparts via oralSculpt, and a 6-segment arched abdomen/tail-fan spine
 * chain (spine_0..spine_3 + tail_0..tail_1) grounded flush at y = 0.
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
  voxelSizeMeters: 0.005,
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
      eyeGlowHex: "#ffae42",
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const EYE_SOCKETS = Object.freeze([
  {
    "side": "L",
    "bone": "head",
    "bounds": {
      "min": [-0.0286, 0.0214, 0.1306],
      "max": [-0.0186, 0.0364, 0.1406]
    },
    "center": [-0.0236, 0.0289, 0.1356],
    "facing": [0, 0, 1],
    "voxelSize": 0.0042,
    "pupilShape": "Compound",
    "irisHex": "#ffae42",
    "eyelidHex": "#dc2626",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#ffae42",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [0.0364, 0.0214, 0.1306],
      "max": [0.0464, 0.0364, 0.1406]
    },
    "center": [0.0414, 0.0289, 0.1356],
    "facing": [0, 0, 1],
    "voxelSize": 0.0042,
    "pupilShape": "Compound",
    "irisHex": "#ffae42",
    "eyelidHex": "#dc2626",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#ffae42",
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


export const ASSET_ID = 'c7_life_redshell_sea_prawn';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c7_seasonal_crops_orchards_fish';
export const VOXEL_SIZE = 0.0042;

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
  'backstep',
  'attack_charge',
  'attack_bite',
  'attack_tail_sweep',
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
  moodTint: Object.freeze([0.07, 0.09, 0.15]),
});

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.0336, 0.0214, 0.1306], max: [-0.0186, 0.0364, 0.1456] }, center: [-0.0261, 0.0289, 0.1381], facing: [-1, 0, 0], voxelSize: 0.0042, pupilShape: 'Compound', irisHex: '#111827', eyelidHex: '#dc2626', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.0364, 0.0214, 0.1306], max: [0.0514, 0.0364, 0.1456] }, center: [0.0439, 0.0289, 0.1381], facing: [1, 0, 0], voxelSize: 0.0042, pupilShape: 'Compound', irisHex: '#111827', eyelidHex: '#dc2626', nocturnal: false },
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'aquatic',
  anatomicalPreset: 'aquatic',
  intelligenceTier: 'Instinct',
  attackStyle: 'tail_whip',
  eyeProfile: EYE_PROFILE,
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  idle: 'coil',
  tailLag: 0.84,
  strideHz: 1.85,
  sway: 0.07,
  breathHz: 0.65,
  breath: 0.005,
  jawOpen: 0.36,
  windup: 0.22,
  strike: 0.12,
  recovery: 0.28,
  availableActions: AVAILABLE_ACTIONS,
});

const PRAWN_JOINT_LIMITS = Object.freeze({
  head: jointLimits('head', false, { rx: [-0.18, 0.18], ry: [-0.26, 0.26], rz: [-0.12, 0.12], bend: 0.26 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.42], ry: [0, 0], rz: [0, 0] }),
  spine_1: jointLimits('spine_1', false, { rx: [-0.16, 0.16], ry: [-0.26, 0.26], rz: [-0.1, 0.1], bend: 0.28 }),
  spine_2: jointLimits('spine_2', false, { rx: [-0.16, 0.16], ry: [-0.3, 0.3], rz: [-0.1, 0.1], bend: 0.32 }),
  spine_3: jointLimits('spine_3', false, { rx: [-0.18, 0.18], ry: [-0.34, 0.34], rz: [-0.1, 0.1], bend: 0.36 }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.18, 0.18], ry: [-0.38, 0.38], rz: [-0.1, 0.1], bend: 0.4 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.2, 0.2], ry: [-0.42, 0.42], rz: [-0.12, 0.12], bend: 0.44 }),
  fin_L: jointLimits('fin_L', false, { rx: [-0.36, 0.36], ry: [-0.42, 0.42], rz: [-0.38, 0.38] }),
  fin_R: jointLimits('fin_R', false, { rx: [-0.36, 0.36], ry: [-0.42, 0.42], rz: [-0.38, 0.38] }),
  pelvic_fin_L: jointLimits('pelvic_fin_L', false, { rx: [-0.36, 0.36], ry: [-0.34, 0.34], rz: [-0.34, 0.34] }),
  pelvic_fin_R: jointLimits('pelvic_fin_R', false, { rx: [-0.36, 0.36], ry: [-0.34, 0.34], rz: [-0.34, 0.34] }),
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'gel',
  contacts: Object.freeze([
    Object.freeze({
      id: 'base',
      chain: Object.freeze(['spine_0']),
      at: Object.freeze([0, -8 * VOXEL_SIZE, 0]),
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
  // Glossy orange-red prawn carapace with deep-crimson and warm-ivory rings
  shellDeep: 0x991b1b,
  shellCrimson: 0xb91c1c,
  shellVermilion: 0xef4444,
  shellOrange: 0xf97316,
  shellHighlight: 0xfb923c,
  bandIvory: 0xfef3c7,
  bellyCream: 0xfed7aa,
  // Serrated rostrum & long sweeping antennae
  rostrumRed: 0xdc2626,
  rostrumTip: 0xfef3c7,
  antennaMain: 0xea580c,
  antennaTip: 0xfdba74,
  // Vibrant crimson fan tail (telson + uropods)
  fanDeep: 0x991b1b,
  fanRed: 0xdc2626,
  fanBright: 0xf97316,
  fanTrim: 0xfef3c7,
  // Walking legs (pereiopods) & swimming legs (pleopods)
  legOrange: 0xea580c,
  legJoint: 0xfef3c7,
  pleopodPale: 0xfdba74,
  // Stalked glossy black compound eyes
  eyeStalk: 0xdc2626,
  eyeBlack: 0x111827,
  eyeGlint: 0xffffff,
  // Oral cavity & mouthparts
  palate: 0x7c2d3a,
  gum: 0x2e2420,
  tongue: 0xe58a82,
});

function hash3(x, y, z) {
  const n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647);
  const m = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((m ^ (m >>> 16)) >>> 0) / 4294967295;
}

function prawnShade(x, y, z, ny = 0, nx = 0) {
  const h = hash3(x, y, z);
  // Soft warm-cream ventral sternites
  if (ny < -0.42) {
    return h > 0.45 ? PAL.bellyCream : PAL.bandIvory;
  }
  // Bold tiger-prawn transverse ring bands along abdominal somites (z < 6)
  if (z < 6) {
    const phase = ((z % 9) + 9) % 9;
    if (phase === 0 || phase === 1) return PAL.shellDeep;
    if (phase === 2) return ny > 0.15 ? PAL.bandIvory : PAL.bellyCream;
    if (phase === 3) return PAL.shellCrimson;
  }
  // Cephalothorax subtle carapace mottling & glossy dorsal sheen
  if (ny > 0.72 && Math.abs(nx) < 0.35) {
    return h > 0.45 ? PAL.shellHighlight : PAL.shellOrange;
  }
  if (ny > 0.25) {
    return h > 0.55 ? PAL.shellVermilion : PAL.shellCrimson;
  }
  return h > 0.5 ? PAL.shellOrange : PAL.shellVermilion;
}

function buildBodyProfile() {
  // Arched sea prawn silhouette: tapered caudal somite (-Z) -> proud arched abdomen -> plump cephalothorax (+Z)
  return axialProfile([
    [-54, 6.2, 2.0, 2.4],
    [-46, 6.8, 3.0, 3.4],
    [-36, 8.2, 4.2, 4.6],
    [-24, 9.8, 5.4, 5.8],
    [-10, 10.2, 6.2, 6.6],
    [4, 8.8, 6.8, 7.6],
    [16, 8.0, 7.2, 8.0],
    [26, 8.0, 7.4, 7.6],
    [36, 7.4, 6.6, 6.8],
    [44, 6.8, 5.0, 5.0],
    [48, 6.2, 2.8, 2.8],
  ]);
}

function drawVentralPleopods(draw, profile, zPositions) {
  for (const zBase of zPositions) {
    const [yc, rx, ry] = profile(zBase);
    const yRoot = Math.max(1, Math.round(yc - ry) + 1);
    const xRoot = Math.max(2, Math.round(rx * 0.55));
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * xRoot, yRoot, zBase, 0.9],
          [s * (xRoot + 1.2), Math.max(1, yRoot - 2.6), zBase - 2.2, 0.75],
          [s * (xRoot + 1.6), Math.max(1, yRoot - 4.2), zBase - 4.0, 0.6],
        ],
        (x, y) => (y <= yRoot - 3 ? PAL.bandIvory : PAL.pleopodPale),
      );
    }
  }
}

function buildPrawnRig(id = ASSET_ID, ctx = {}) {
  const profile = buildBodyProfile();
  const lodStep = ctx.lodLevel >= 1 ? 2 : 1;

  // Articulated crustacean mouthparts/maxillipeds via oralSculpt (proven 20-voxel span)
  const hinge = [0, 7, 26];
  const mouth = oralSculpt(profile, {
    hinge,
    lip: (z) => 7.6 - Math.max(0, z - 26) * 0.06,
    tip: 46,
    baleen: false,
    skin: prawnShade,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const plugHead = loftSocketPlug(profile, 16, -1, 0.42, 3);
  const plugS1 = loftSocketPlug(profile, 4, 1, 0.44, 3);
  const plugS2 = loftSocketPlug(profile, -10, 1, 0.48, 3);
  const plugS3 = loftSocketPlug(profile, -24, 1, 0.52, 3);
  const plugT0 = loftSocketPlug(profile, -38, 1, 0.56, 3);
  const plugT1 = loftSocketPlug(profile, -50, 1, 0.62, 3);

  const kernel = rig(id, VOXEL_SIZE, 'serpentine_aquatic', ctx, {
    oral: { ...mouth.meta, back: 30, tip: 37 },
    limits: PRAWN_JOINT_LIMITS,
    motionFit: MOTION_FIT,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
  });

  _i6w13WrapRigMaterials(kernel, 'scale', (bn, p) => {
  if (/tail|fan/i.test(bn)) return p.lum > 155 ? 'plaster' : 'scale';
  if (p.lum > 195 && p.sat < 0.25) return 'plaster';
  return 'scale';
});

  const part = sculptor(kernel);

  // 1. SPINE_0 (cephalothorax carapace grounded flush at y = 0, z = 4..18)
  part('spine_0', 'root', [0, 8, 11], [-9, 0, 0], [9, 18, 22], (draw) => {
    draw.loft(profile, 4, 18, prawnShade);
    for (const [zEdge, dir] of [[4, -1], [18, 1]]) {
      const [cy, rx, ry] = profile(zEdge);
      for (let k = 1; k <= 3; k++) {
        const s = Math.sqrt(Math.max(0.08, 1 - (k / 3.45) ** 2));
        const z = zEdge + dir * k;
        draw.loft(() => [cy, Math.max(1.0, rx * s), Math.max(1.0, ry * s)], z, z, prawnShade);
      }
    }
    // Subtle dorsal carapace keel crest
    for (let z = 5; z <= 17; z++) {
      const [yc, , ry] = profile(z);
      draw.point(0, Math.round(yc + ry), z, z % 3 === 0 ? PAL.bandIvory : PAL.shellDeep);
    }
  });

  // 2. HEAD (anterior carapace, serrated dorsal rostrum, stalked jet-black compound eyes, oralSculpt upper mouth)
  partMat(kernel.bone, 'head', 'spine_0', [0, 8, 16], [-9, 0, plugHead.from - 1], [9, 20, 62], (draw) => {
    // Cheek carapace housing around jaw hinge to seal oral cavity cleanly
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 4.4, 6.4, 22, 3.6],
          [s * 4.2, 6.6, 29, 3.2],
        ],
        () => PAL.shellCrimson,
      );
    }
    plugHead.draw(draw.loft, () => PAL.shellCrimson);
    draw.loft(profile, 16, 46, (x, y, z, v, u, depth) => {
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      if (c === mouth.meta.throat || c === PAL.palate || c === PAL.gum) {
        return prawnShade(x, y, z, v, u);
      }
      return c;
    });
    // Interior-only sealed throat bulkhead (z = 26..27) & enclosed vaulted palate (z = 32..34)
    for (let z = 26; z <= 27; z++) {
      for (let x = -2; x <= 2; x++) {
        for (let y = 5; y <= 9; y++) draw.point(x, y, z, mouth.meta.throat);
      }
    }
    for (let z = 32; z <= 34; z++) {
      for (let y = 0; y < 11; y++) draw.clear(0, y, z);
      draw.point(0, 11, z, PAL.palate);
      draw.point(0, 12, z, prawnShade(0, 12, z, 0.7, 0));
      for (const s of [-1, 1]) {
        for (let y = 0; y < 9; y++) draw.clear(s, y, z);
        for (let y = 9; y <= 11; y++) draw.point(s, y, z, prawnShade(s, y, z, 0.2, s * 0.2));
        for (let y = 0; y < 8; y++) draw.clear(s * 2, y, z);
        for (let y = 8; y <= 11; y++) draw.point(s * 2, y, z, prawnShade(s * 2, y, z, 0.0, s * 0.4));
      }
    }
    draw.point(0, 11, 35, prawnShade(0, 11, 35, 0.7, 0));

    // Prominent serrated dorsal rostrum (锯齿额角) sweeping forward-upward from carapace crown
    draw.rod(
      [
        [0, 14.2, 30, 1.4],
        [0, 14.0, 42, 1.1],
        [0, 14.6, 52, 0.85],
        [0, 15.6, 60, 0.65],
      ],
      (x, y, z) => (z >= 57 ? PAL.rostrumTip : PAL.rostrumRed),
    );
    // Crisp dorsal serration teeth along rostrum crest
    for (const zTooth of [34, 38, 42, 46, 50, 54]) {
      const yBase = zTooth >= 50 ? 15 : 14;
      draw.point(0, yBase + 2, zTooth, PAL.rostrumTip);
      draw.point(0, yBase + 1, zTooth, PAL.shellDeep);
    }

    // Option B micro-recessed stalked compound prawn eyes with dorsal orbital hood
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 4.0, 11.2, 38, 0.9],
          [s * 6.4, 12.0, 41, 1.1],
        ],
        () => PAL.eyeStalk,
      );
      for (const dx of [6, 7, 8]) {
        for (const y of [11, 12, 13]) {
          for (const z of [41, 42, 43, 44]) {
            draw.clear(s * dx, y, z);
            if (dx === 8 || z >= 43) continue;
            const col = z === 42 && y === 13 && dx === 7 ? PAL.eyeGlint : (y === 12 && dx === 7 ? PAL.eyeBlack : 0xffae42);
            draw.point(s * dx, y, z, col, 'eye_cornea');
          }
        }
        for (const z of [41, 42]) {
          draw.point(s * dx, 14, z, PAL.eyeStalk, 'eyelid_skin');
        }
      }
    }
  });

  // 3. JAW (articulated ventral mouthparts & maxilliped palps)
  part('jaw', 'head', hinge, [-5, 0, hinge[2] - 2], [5, 11, 48], (draw) => {
    draw.loft(profile, hinge[2], 45, (x, y, z, v, u, depth) => {
      if (z >= 32 && z <= 34 && Math.abs(x) <= 2) {
        const troughY = Math.abs(x) === 2 ? 6 : 4;
        if (y > troughY) return null;
        if (x === 0 && y === 4) return PAL.tongue;
        return prawnShade(x, y, z, v, u);
      }
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      if (c === PAL.tongue || c === PAL.gum) return prawnShade(x, y, z, v, u);
      return c;
    });
    for (let z = 32; z <= 34; z++) {
      draw.point(0, 3, z, PAL.bellyCream);
      draw.point(0, 4, z, PAL.tongue);
      for (const s of [-1, 1]) {
        draw.point(s, 3, z, PAL.bellyCream);
        draw.point(s, 4, z, PAL.bellyCream);
        for (let y = 3; y <= 6; y++) draw.point(s * 2, y, z, prawnShade(s * 2, y, z, -0.3, s * 0.4));
      }
    }
    draw.point(0, 4, 35, PAL.bellyCream);
    // Short sensory mouthpart palps flanking exterior rim
    for (const s of [-1, 1]) {
      draw.point(s * 2, 4, 46, PAL.legOrange);
      draw.point(s * 2, 3, 47, PAL.legJoint);
    }
  });

  // 4-5. PAIR OF LONG STREAMLINED SWEEPING ANTENNAE (`fin_L`, `fin_R`)
  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    const x0 = s < 0 ? -18 : 2;
    const x1 = s < 0 ? -2 : 18;
    part(`fin_${tag}`, 'head', [s * 4, 10, 42], [x0, 6, 4], [x1, 17, 64], (draw) => {
      // Main long whip-like orange-red antenna sweeping forward, outward, then gracefully trailing back
      draw.rod(
        [
          [s * 4.0, 10.0, 42, 1.3],
          [s * 7.8, 10.6, 52, 1.0],
          [s * 12.2, 11.4, 58, 0.85],
          [s * 15.6, 12.6, 44, 0.75],
          [s * 16.0, 13.8, 24, 0.7],
          [s * 14.4, 14.8, 6, 0.6],
        ],
        (x, y, z) => (z < 16 ? PAL.antennaTip : Math.abs(z) % 6 === 0 ? PAL.bandIvory : PAL.antennaMain),
      );
      // Shorter forward antennule feeler
      draw.rod(
        [
          [s * 3.6, 11.0, 43, 0.9],
          [s * 6.0, 12.2, 54, 0.7],
          [s * 7.4, 13.4, 62, 0.6],
        ],
        (x, y, z) => (z >= 58 ? PAL.antennaTip : PAL.shellVermilion),
      );
    });
  }

  // 6-7. SLENDER WALKING LEGS / PEREIOPODS (`pelvic_fin_L`, `pelvic_fin_R`)
  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    const x0 = s < 0 ? -13 : 3;
    const x1 = s < 0 ? -3 : 13;
    part(`pelvic_fin_${tag}`, 'spine_0', [s * 5, 4, 14], [x0, 0, 2], [x1, 7, 26], (draw) => {
      // Three pairs of slender jointed crustacean walking legs extending downward-forward
      for (const [zOff, reach, zFwd] of [[18, 5.2, 7], [13, 5.8, 4], [8, 5.4, 1]]) {
        draw.rod(
          [
            [s * 5.0, 4.2, zOff, 0.95],
            [s * (5.0 + reach * 0.65), 2.4, zOff + zFwd * 0.5, 0.8],
            [s * (5.0 + reach), 0.6, zOff + zFwd, 0.65],
          ],
          (x, y) => (y <= 1.2 ? PAL.legJoint : PAL.legOrange),
        );
      }
    });
  }

  // 8. SPINE_1 (1st-2nd arched banded abdominal somites + pleopods, z = -10..4)
  part('spine_1', 'spine_0', [0, 9, 4], [-8, 0, -12], [8, 19, plugS1.to + 2], (draw) => {
    plugS1.draw(draw.loft, () => PAL.shellCrimson);
    draw.loft(profile, -10, 4, prawnShade);
    drawVentralPleopods(draw, profile, [-2, -8]);
  });

  // 9. SPINE_2 (3rd-4th high-arched banded abdominal somites + pleopods, z = -24..-10)
  part('spine_2', 'spine_1', [0, 10, -10], [-8, 1, -26], [8, 19, plugS2.to + 2], (draw) => {
    plugS2.draw(draw.loft, () => PAL.shellCrimson);
    draw.loft(profile, -24, -10, prawnShade);
    drawVentralPleopods(draw, profile, [-14, -21]);
  });

  // 10. SPINE_3 (5th tapering arched abdominal somite + posterior pleopods, z = -38..-24)
  part('spine_3', 'spine_2', [0, 9, -24], [-7, 1, -40], [7, 17, plugS3.to + 2], (draw) => {
    plugS3.draw(draw.loft, () => PAL.shellCrimson);
    draw.loft(profile, -38, -24, prawnShade);
    drawVentralPleopods(draw, profile, [-30]);
  });

  // 11. TAIL_0 (6th elongated muscular caudal somite, z = -50..-38)
  part('tail_0', 'spine_3', [0, 7, -38], [-6, 2, -52], [6, 14, plugT0.to + 2], (draw) => {
    plugT0.draw(draw.loft, () => PAL.shellDeep);
    draw.loft(profile, -50, -38, prawnShade);
  });

  // 12. TAIL_1 (vibrant crimson 5-lobed fan tail: central pointed telson + paired uropod blades, z = -66..-48)
  part('tail_1', 'tail_0', [0, 6, -50], [-14, 2, -67], [14, 12, plugT1.to + 2], (draw) => {
    plugT1.draw(draw.loft, () => PAL.shellDeep);
    draw.loft(profile, -54, -50, prawnShade);

    // Central pointed telson spine
    for (let z = -64; z <= -50; z++) {
      const t = (-50 - z) / 14;
      const hw = Math.max(0, Math.round((1 - t) * 2.2));
      for (let x = -hw; x <= hw; x++) {
        const col = z <= -62 || Math.abs(x) === hw ? PAL.fanTrim : PAL.fanDeep;
        draw.point(x, 6, z, col);
        if (t < 0.5) draw.point(x, 7, z, PAL.fanRed);
      }
    }

    // Paired inner & outer uropod fan blades fanning out into a crisp crimson-and-gold prawn tail fan
    for (const s of [-1, 1]) {
      for (let z = -66; z <= -49; z++) {
        const t = (-49 - z) / 17;
        const innerX = Math.max(1, Math.round(1.5 + t * 2.5));
        const outerX = Math.round(2.5 + Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.72) * 10.5);
        const yFan = Math.round(6.2 - t * 1.6);
        for (let x = innerX; x <= outerX; x++) {
          const isRim = x === outerX || z <= -65;
          const isNotch = x === Math.round((innerX + outerX) * 0.52) && t > 0.65;
          if (isNotch) continue;
          const isEyeSpot = t > 0.55 && t < 0.8 && x >= outerX - 3 && x <= outerX - 1;
          const col = isRim ? PAL.fanTrim : isEyeSpot ? PAL.fanDeep : t > 0.4 ? PAL.fanBright : PAL.fanRed;
          draw.point(s * x, yFan, z, col);
          if (t < 0.55) draw.point(s * x, yFan + 1, z, PAL.fanRed);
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
  const handle = buildPrawnRig(ASSET_ID, ctx);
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

const PRAWN_ARCHETYPE_INSTANCE = new ArticulatedCreatureSculptBase({
  id: ASSET_ID,
  name: '红壳海虾',
  nameEn: 'Crimson-Shell Deepwater Sea Prawn',
  rigCategory: 'serpentine_aquatic',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildPrawnRig(ASSET_ID, {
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
  name: '红壳海虾',
  nameEn: 'Crimson-Shell Deepwater Sea Prawn',
  lore: '近海沙泥海床群居的橘红斑节大海虾，光泽橘红甲壳配深红与象牙白环状斑节，锯齿额角配一对修长流线橘红长须，饱满弓形多节虾腹与艳红扇形尾节轻盈游曳。',
  category: 'fauna',
  subCategory: 'marine_crustacean',
  domain: 'flora',
  baseClass: 'ArticulatedCreatureSculptBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  worldSize: Object.freeze({ w: 0.14, h: 0.09, d: 0.54 }),
  tags: Object.freeze(['flora', 'aquatic', 'crustacean', 'sea_prawn', 'coastal_sand', 'slow_life']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 116,
    maxPrimitives: 160,
    sharedMaterialKeys: Object.freeze(['scale', 'plaster']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'serpentine_aquatic',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'redshell_sea_prawn',
  }),
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: 'Instinct',
  attackStyle: 'tail_whip',
  polymorphicInstance: PRAWN_ARCHETYPE_INSTANCE,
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
