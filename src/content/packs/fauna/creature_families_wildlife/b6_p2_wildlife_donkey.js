import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, sculptor, loftSocketPlug } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import { CANONICAL_COORDINATES, CANONICAL_UNITS, CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "horse_cattle_swine",
  archetype: "ungulate_quadruped",
  intelligenceTier: "Low",
  dignityTier: "SkittishPrey",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#523e2e",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.15,
      eyeGlowHex: "#dea84c",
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
        -0.1,
        0.02,
        0.1
      ],
      "max": [
        -0.08,
        0.06,
        0.16
      ]
    },
    "center": [
      -0.09,
      0.04,
      0.13
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.02,
    "pupilShape": "HorizontalRect",
    "irisHex": "#dea84c",
    "eyelidHex": "#7c746a",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.1,
        0.02,
        0.1
      ],
      "max": [
        0.12,
        0.06,
        0.16
      ]
    },
    "center": [
      0.11,
      0.04,
      0.13
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.02,
    "pupilShape": "HorizontalRect",
    "irisHex": "#dea84c",
    "eyelidHex": "#7c746a",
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


export const ASSET_ID = 'c4_wildlife_donkey';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_wildlife';
export const VOXEL_SIZE = 0.02;

export const eyeProfile = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: false,
  nightGlow: 0.12,
  moodTint: Object.freeze([0.28, 0.20, 0.15]),
});
const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.1, 0.02, 0.1]),
      max: Object.freeze([-0.08, 0.06, 0.16]),
    }),
    center: Object.freeze([-0.09, 0.04, 0.13]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.02,
    pupilShape: 'HorizontalRect',
    irisHex: '#463222',
    eyelidHex: '#7c746a',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.1, 0.02, 0.1]),
      max: Object.freeze([0.12, 0.06, 0.16]),
    }),
    center: Object.freeze([0.11, 0.04, 0.13]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.02,
    pupilShape: 'HorizontalRect',
    irisHex: '#463222',
    eyelidHex: '#7c746a',
    nocturnal: false,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;


export const intelligenceTier = 'Low';

export const emergentActions = Object.freeze(['doze', 'sleep', 'flee_panic']);

export const RANKS = Object.freeze(['adult']);
export const FORMS = Object.freeze(['base', 'long_ears']);

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'backstep',
  'attack_charge',
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'roar',
  'graze',
  'sleep',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'graze',
  strideHz: 1.55,
  sway: 0.036,
  stanceRoll: 0.02,
  bob: 0.018,
  headBob: 0.04,
  earTwitch: 0.32,
  jawOpen: 0.36,
  availableActions: AVAILABLE_ACTIONS,
  anatomicalPreset: 'ungulate',
  bendSign: -1,
  attackStyle: 'hoof_kick',
  intelligenceTier: 'Low',
  windup: 0.4,
  strike: 0.2,
  recovery: 0.46,
  eyeProfile,
  eyeSockets: EYE_SOCKETS,
  emergentActions,
});

const DONKEY_JOINT_LIMITS = Object.freeze({
  neck_0: jointLimits('neck_0', false, { rx: [-0.48, 0.56], ry: [-0.4, 0.4], rz: [-0.2, 0.2], bend: 0.56 }),
  head: jointLimits('head', false, { rx: [-0.44, 0.48], ry: [-0.44, 0.44], rz: [-0.24, 0.24], bend: 0.5 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.42], ry: [0, 0], rz: [0, 0] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.45, 0.45], ry: [-0.38, 0.38], rz: [-0.45, 0.45] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.45, 0.45], ry: [-0.38, 0.38], rz: [-0.45, 0.45] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.32, 0.32], ry: [-0.42, 0.42], rz: [-0.25, 0.25] }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.36, 0.36], ry: [-0.48, 0.48], rz: [-0.28, 0.28] }),
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'ungulate',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle_tip',
      bone: 'head',
      at: Object.freeze([0, -2 * VOXEL_SIZE, 18 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

const PAL = Object.freeze({
  coatLight: 0xa49f98,
  coatMid: 0x8d8882,
  coatDark: 0x736e68,
  crossStripe: 0x3b3835,
  crossEdge: 0x4f4b46,
  bellyPale: 0xeee8dc,
  bellyShade: 0xd6cfc2,
  muzzlePale: 0xf2ede2,
  noseSlate: 0x45413e,
  maneDark: 0x2d2a28,
  maneMid: 0x46423e,
  earEdge: 0x3a3734,
  earInner: 0xc9bdb0,
  eyeDark: 0x1e1713,
  eyeIris: 0xdea84c,
  eyeGlint: 0xf7f2ea,
  hoofBlack: 0x232121,
  hoofRim: 0x3a3737,
  gum: 0x2e2420,
  palate: 0x733a42,
  tongue: 0xc9737b,
});

function hash3(x, y, z) {
  const n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  const m = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((m ^ (m >>> 16)) >>> 0) / 4294967295;
}

function donkeyCoatShade(x, y, z, ny = 0, nx = 0) {
  const n = hash3(x, y, z);
  // Pale ivory-cream ventral belly
  if (ny < -0.35 && z > -24 && z < 22) {
    return n > 0.6 ? PAL.bellyShade : PAL.bellyPale;
  }
  // Signature dark dorsal eel-stripe + transverse shoulder-cross stripe across withers (z = 8..13)
  if (ny > 0.72 && Math.abs(nx) < 0.24 && z > -26 && z < 22) {
    return PAL.crossStripe;
  }
  if (z >= 8 && z <= 12 && ny > 0.05) {
    return z === 8 || z === 12 ? PAL.crossEdge : PAL.crossStripe;
  }
  return n > 0.7 ? PAL.coatLight : n < 0.24 ? PAL.coatDark : PAL.coatMid;
}

function fillBox({ point }, x0, y0, z0, x1, y1, z1, shadeFn) {
  const ix0 = Math.floor(Math.min(x0, x1));
  const ix1 = Math.ceil(Math.max(x0, x1));
  const iy0 = Math.floor(Math.min(y0, y1));
  const iy1 = Math.ceil(Math.max(y0, y1));
  const iz0 = Math.floor(Math.min(z0, z1));
  const iz1 = Math.ceil(Math.max(z0, z1));
  for (let z = iz0; z <= iz1; z++) {
    for (let y = iy0; y <= iy1; y++) {
      for (let x = ix0; x <= ix1; x++) {
        const c = typeof shadeFn === 'function' ? shadeFn(x, y, z) : shadeFn;
        if (c != null) point(x, y, z, c);
      }
    }
  }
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

function buildProfiles() {
  // Sturdy compact donkey barrel torso rising cleanly into upright neck (z = -28..33)
  const body = axialProfile([
    [-28, 39.0, 4.6, 5.2],
    [-23, 40.2, 8.8, 8.8],
    [-14, 39.6, 10.6, 10.4],
    [-2, 39.2, 11.2, 10.8],
    [10, 40.6, 11.0, 10.8],
    [18, 43.2, 9.0, 9.4],
    [24, 48.0, 6.8, 7.6],
    [29, 53.0, 6.0, 6.6],
    [33, 56.2, 5.6, 6.0],
  ]);

  // Classic broad donkey head tapering to pale grazing muzzle along +Z (z = 22..50)
  const head = axialProfile([
    [22, 54.0, 5.4, 5.4],
    [28, 57.0, 7.0, 6.8],
    [34, 57.2, 7.2, 6.8],
    [40, 55.6, 5.6, 5.4],
    [45, 54.4, 4.4, 4.6],
    [49, 53.8, 3.6, 4.0],
    [51, 53.6, 2.6, 3.0],
  ]);

  return { body, head };
}

function resolveLook(ctx = {}) {
  const raw = ctx.look ?? ctx.variant ?? ctx;
  const form = FORMS.includes(raw?.form) ? raw.form : 'base';
  return { rank: 'adult', form };
}

function buildDonkeyRig(id = ASSET_ID, ctx = {}) {
  const look = resolveLook(ctx);
  const longEars = look.form === 'long_ears';
  const { body, head } = buildProfiles();
  const lodStep = ctx.lodLevel >= 1 ? 2 : 1;

  // Grazing donkey oral cavity with pale muzzle
  const mouth = oralSculpt(head, {
    hinge: [0, 52, 34],
    lip: (z) => 52.6 + 0.04 * (z - 34),
    tip: 49,
    skin: (x, y, z, ny, nx) => {
      if (z >= 49 && ny > 0 && Math.abs(nx) < 0.72) return PAL.noseSlate;
      if (z >= 43) return hash3(x, y, z) > 0.65 ? PAL.bellyShade : PAL.muzzlePale;
      return donkeyCoatShade(x, y, z, ny, nx);
    },
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const plugTorsoNeck = loftSocketPlug(body, 18, -1, 0.38, 3);
  const plugNeckHead = loftSocketPlug(head, 30, -1, 0.38, 3);

  const kernel = rig(id, VOXEL_SIZE, 'quadruped', ctx, {
    oral: mouth.meta,
    limits: DONKEY_JOINT_LIMITS,
    motionFit: MOTION_FIT,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
  });

  const part = sculptor(kernel);

  // 1. TORSO (sturdy ash-grey donkey barrel with dorsal shoulder-cross stripe & pale belly)
  part('torso', 'root', [0, 39, 0], [-13, 26, -30], [13, 54, 21], (draw) => {
    draw.loft(body, -28, 19, donkeyCoatShade);
  });

  // 2. NECK_0 (sturdy neck crowned with iconic upright bristled charcoal mane)
  part('neck_0', 'torso', [0, 44, 18], [-9, 34, 11], [9, 66, 35], (draw) => {
    plugTorsoNeck.draw(draw.loft, PAL.coatDark);
    draw.loft(body, 17, 33, donkeyCoatShade);

    // Upright bristled donkey mane along dorsal ridge of neck (z = 16..31)
    for (let z = 16; z <= 31; z++) {
      const [cy, , ry] = body(z);
      const topY = Math.floor(cy + ry);
      const h = 4 + (z % 2);
      for (let dy = 0; dy <= h; dy++) {
        const col = dy >= h - 1 ? PAL.maneDark : PAL.maneMid;
        draw.point(0, topY + dy, z, col);
        if (dy <= 2) {
          draw.point(-1, topY + dy, z, PAL.maneDark);
          draw.point(1, topY + dy, z, PAL.maneDark);
        }
      }
    }
  });

  // 3. HEAD (oralSculpt pale muzzle + flush grey orbital rims + recessed dark eyes + bristled forelock)
  const isOralCol = (c) => c === PAL.gum || c === PAL.palate || c === PAL.tongue || c === mouth.meta.throat;
  sculptBoneWithMat(kernel, 'head', 'neck_0', [0, 56, 30], [-9, 48, 22], [9, 67, 53], (draw) => {
    plugNeckHead.draw(draw.loft, PAL.coatDark);
    draw.loft(head, 27, 51, (x, y, z, v, u, depth) => {
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      return isOralCol(c) ? (z >= 43 ? PAL.muzzlePale : donkeyCoatShade(x, y, z, v, u)) : c;
    });
    mouth.dentition(draw, true);

    // Soft velvety nose pad & nostrils
    fillEllipsoid(draw, 0, 54, 50, 2.4, 2.0, 1.6, PAL.noseSlate);

    // Option B recessed gentle dark donkey eyes seated 1v inside |x|=6 skull contour with flush natural grey eyelid rims
    for (const side of [-1, 1]) {
      for (let z = 34; z <= 38; z++) {
        for (let y = 56; y <= 59; y++) {
          draw.clear(side * 7, y, z);
        }
      }
      for (let z = 35; z <= 37; z++) {
        for (let y = 57; y <= 58; y++) {
          draw.clear(side * 6, y, z);
          draw.point(side * 4, y, z, 0x111014);
          const col = (y === 57 && z === 36) ? PAL.eyeDark : (y === 58 && z === 36) ? PAL.eyeGlint : PAL.eyeIris;
          draw.point(side * 5, y, z, col, 'eye_cornea');
        }
        draw.point(side * 5, 59, z, PAL.coatDark, 'eyelid_skin');
        draw.point(side * 6, 59, z, PAL.coatMid, 'eyelid_skin');
        draw.point(side * 5, 56, z, PAL.coatMid, 'eyelid_skin');
        draw.point(side * 6, 56, z, PAL.coatMid, 'eyelid_skin');
      }
      for (let y = 56; y <= 59; y++) {
        draw.point(side * 5, y, 34, 0x111014);
        draw.point(side * 6, y, 34, PAL.coatMid);
        draw.point(side * 6, y, 38, PAL.coatMid);
      }
    }
    // Sealed interior throat bulkhead at z = 34..35 wrapped in donkey coat + interior-only vaulted palate
    for (let z = 34; z <= 35; z++) {
      for (let y = 50; y <= 54; y++) {
        for (let x = -2; x <= 2; x++) draw.point(x, y, z, mouth.meta.throat);
        draw.point(-3, y, z, PAL.coatDark);
        draw.point(3, y, z, PAL.coatDark);
      }
      for (let x = -2; x <= 2; x++) {
        draw.point(x, 49, z, PAL.coatDark);
        draw.point(x, 55, z, PAL.coatMid);
      }
    }
    for (let z = 41; z <= 46; z++) {
      const coatCol = z >= 43 ? PAL.muzzlePale : PAL.coatMid;
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const roofY = ax === 0 ? 55 : ax === 1 ? 53 : 52;
        for (let y = 48; y < roofY; y++) draw.clear(x, y, z);
        if (ax === 0) {
          draw.point(x, roofY, z, PAL.palate);
          draw.point(x, roofY + 1, z, coatCol);
        } else {
          for (let y = roofY; y <= 55; y++) draw.point(x, y, z, coatCol);
        }
      }
    }
    draw.point(0, 55, 47, PAL.muzzlePale);

    // Small bristled forelock tuft between ears
    fillBox(draw, -1, 63, 30, 1, 66, 33, PAL.maneDark);
  });

  // 4. JAW (independent grazing lower jaw carved by oralSculpt)
  sculptBoneWithMat(kernel, 'jaw', 'head', [0, 52, 34], [-6, 47, 32], [6, 55, 50], (draw) => {
    draw.loft(head, 33, 49, (x, y, z, v, u, depth) => {
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      return isOralCol(c) ? (z >= 43 ? PAL.muzzlePale : PAL.bellyShade) : c;
    });
    mouth.dentition(draw, false);
    for (let z = 41; z <= 46; z++) {
      const lipCol = z >= 43 ? PAL.muzzlePale : PAL.coatMid;
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const topY = ax === 2 ? 52 : 50;
        for (let y = topY + 1; y <= 55; y++) draw.clear(x, y, z);
        draw.point(x, 49, z, PAL.bellyShade);
        if (ax === 2) {
          for (let y = 50; y <= 52; y++) draw.point(x, y, z, lipCol);
        } else if (ax === 1) {
          draw.point(x, 50, z, PAL.bellyShade);
        } else {
          draw.point(x, 50, z, PAL.tongue);
        }
      }
    }
    for (let z = 47; z <= 49; z++) {
      for (let x = -1; x <= 1; x++) {
        draw.point(x, 49, z, PAL.bellyShade);
        draw.point(x, 50, z, PAL.muzzlePale);
      }
    }
  });

  // 5. LONG UPRIGHT DONKEY EARS (`ear_L`, `ear_R`, extra tall in `long_ears` form)
  const earLen = longEars ? 21 : 16;
  for (const side of [-1, 1]) {
    const earName = side < 0 ? 'ear_L' : 'ear_R';
    const px = side * 4;
    const tipX = side * (longEars ? 11 : 9);
    part(
      earName,
      'head',
      [px, 62, 31],
      [Math.min(px, tipX) - 3, 60, 25],
      [Math.max(px, tipX) + 3, 64 + earLen, 34],
      (draw) => {
        for (let s = 0; s <= earLen; s++) {
          const t = s / earLen;
          const cx = px + side * (t * (longEars ? 7.0 : 5.0));
          const cy = 62 + s;
          const cz = 31 - t * 3.0;
          const halfW = Math.max(0.9, 2.4 * Math.sin(Math.min(1, t * 0.9 + 0.14) * Math.PI));
          for (let dx = -Math.ceil(halfW); dx <= Math.ceil(halfW); dx++) {
            const x = Math.round(cx + dx);
            for (let dz = -1; dz <= 1; dz++) {
              const z = Math.round(cz + dz);
              let col;
              if (t >= 0.82 || Math.abs(dx) >= Math.ceil(halfW)) {
                col = PAL.earEdge;
              } else if (dz > 0 && Math.abs(dx) <= 1) {
                col = PAL.earInner;
              } else {
                col = PAL.coatMid;
              }
              draw.point(x, cy, z, col);
            }
          }
        }
      },
    );
  }

  // 6. TUFTED ROPE-LIKE DONKEY TAIL (`tail_0` -> `tail_1` with bushy charcoal switch)
  part('tail_0', 'torso', [0, 41, -27], [-4, 27, -34], [4, 44, -25], (draw) => {
    draw.rod(
      [
        [0, 41, -27, 1.8],
        [0, 35, -30, 1.4],
        [0, 29, -31, 1.3],
      ],
      PAL.coatDark,
    );
  });

  part('tail_1', 'tail_0', [0, 29, -31], [-4, 15, -35], [4, 31, -28], (draw) => {
    draw.rod(
      [
        [0, 29, -31, 1.3],
        [0, 22, -32, 1.3],
      ],
      PAL.coatDark,
    );
    // Bushy dark charcoal hair tassel switch at tail end
    fillEllipsoid(draw, 0, 19, -32, 2.2, 3.6, 2.2, (x, y, z) =>
      hash3(x, y, z) > 0.6 ? PAL.maneMid : PAL.maneDark,
    );
  });

  // 7. STURDY UNGULATE LEGS & SOLID DARK HOOVES
  const limbs = [
    { id: 'FL', side: -1, hipZ: 13, kneeZ: 13, ankleZ: 14, isFront: true },
    { id: 'FR', side: 1, hipZ: 13, kneeZ: 13, ankleZ: 14, isFront: true },
    { id: 'BL', side: -1, hipZ: -18, kneeZ: -21, ankleZ: -19, isFront: false },
    { id: 'BR', side: 1, hipZ: -18, kneeZ: -21, ankleZ: -19, isFront: false },
  ];

  for (const l of limbs) {
    const lx = l.side * 7;
    const hipY = l.isFront ? 35 : 36;
    const kneeY = l.isFront ? 19 : 20;

    part(
      `leg_${l.id}_upper`,
      'torso',
      [lx, hipY, l.hipZ],
      [lx - 5, kneeY - 2, Math.min(l.hipZ, l.kneeZ) - 5],
      [lx + 5, hipY + 5, Math.max(l.hipZ, l.kneeZ) + 5],
      (draw) => {
        draw.rod(
          [
            [lx, hipY + 1, l.hipZ, l.isFront ? 3.8 : 4.4],
            [lx, kneeY, l.kneeZ, 2.5],
          ],
          PAL.coatMid,
        );
      },
    );

    part(
      `leg_${l.id}_lower`,
      `leg_${l.id}_upper`,
      [lx, kneeY, l.kneeZ],
      [lx - 4, 2, Math.min(l.kneeZ, l.ankleZ) - 4],
      [lx + 4, kneeY + 3, Math.max(l.kneeZ, l.ankleZ) + 4],
      (draw) => {
        draw.rod(
          [
            [lx, kneeY, l.kneeZ, 2.3],
            [lx, 4, l.ankleZ, 2.0],
          ],
          PAL.coatLight,
        );
      },
    );

    // Sturdy solid dark keratin donkey hoof flat at exact y === 0
    part(
      `hoof_${l.id}`,
      `leg_${l.id}_lower`,
      [lx, 4, l.ankleZ],
      [lx - 4, 0, l.ankleZ - 3],
      [lx + 4, 6, l.ankleZ + 5],
      (draw) => {
        fillBox(draw, lx - 2, 0, l.ankleZ - 2, lx + 2, 3, l.ankleZ + 3, (x, y, z) => {
          if (Math.abs(x - lx) === 2 && (z === l.ankleZ - 2 || z === l.ankleZ + 3)) return null;
          return y === 3 ? PAL.hoofRim : PAL.hoofBlack;
        });
        fillBox(draw, lx - 2, 3, l.ankleZ - 1, lx + 2, 5, l.ankleZ + 2, PAL.coatDark);
      },
    );
  }

  const handle = kernel.complete();
  handle.look = Object.freeze({ ...look });
  handle.lodLevel = ctx.lodLevel ?? 0;
  handle.lodStep = lodStep;
  return handle;
}

function _w7b_orig_buildVisual(ctx = {}) {
  const handle = buildDonkeyRig(ASSET_ID, ctx);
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

function _w7b_orig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

function _w7b_orig_build(ctx = {}) {
  return buildVisual(ctx);
}

const DONKEY_ARCHETYPE_INSTANCE = new ArticulatedCreatureSculptBase({
  id: ASSET_ID,
  name: '村镇毛驴',
  nameEn: 'Village Donkey',
  rigCategory: 'quadruped',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildDonkeyRig(ASSET_ID, {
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


/* Option B in-place recessed eye socket sculptor (LOD0 + LOD1 resilient) */
function carveOptionBEyeSocket(draw, cfg) {
  const { s, ex, ey, ez, irisHex, pupilHex, glintHex, eyelidHex } = cfg;
  const backHex = 0x161214;
  const xOuter = s * ex;
  const xInner = s * Math.max(1, ex - 1);
  const xBack = s * Math.max(0, ex - 2);
  // 1. Clear outer eye recess 1 voxel inward
  if (typeof draw.clear === 'function') {
    for (let dy = 0; dy <= 1; dy += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        draw.clear(xOuter, ey + dy, ez + dz);
      }
    }
  }
  // 2. Solid dark socket backing behind cornea
  for (let dy = -1; dy <= 2; dy += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      draw.point(xBack, ey + dy, ez + dz, backHex);
    }
  }
  // 3. Layered eye_cornea (ID 30) 2x2x3 block for crisp LOD0 & LOD1 survival
  for (let dy = 0; dy <= 1; dy += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      const col = (dy === 1 && dz === 1) ? glintHex : (dy === 0 && dz === 0) ? pupilHex : irisHex;
      draw.point(xInner, ey + dy, ez + dz, col, 'eye_cornea');
      draw.point(xOuter, ey + dy, ez + dz, col, 'eye_cornea');
    }
  }
  // 4. Sculpted brow overhang + lower shutter rim (eyelid_skin ID 31, 2x2+ for LOD1 survival)
  for (let dz = -1; dz <= 1; dz += 1) {
    draw.point(xOuter, ey + 2, ez + dz, eyelidHex, 'eyelid_skin');
    draw.point(xInner, ey + 2, ez + dz, eyelidHex, 'eyelid_skin');
    draw.point(xOuter, ey - 1, ez + dz, eyelidHex, 'eyelid_skin');
    draw.point(xInner, ey - 1, ez + dz, eyelidHex, 'eyelid_skin');
  }
}

function sculptBoneWithMat(model, name, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  model.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const clear = (x, y, z) => g.clear(Math.round(x) - a, Math.round(y) - b, Math.round(z) - c);
    const point = (x, y, z, color, matKey = 1) => g.set(x - a, y - b, z - c, color, matKey);
    const rod = (nodes, color, matKey = 1) => g.sculptTaperedSpine(
      nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
      { color, stepsPerSeg: 44, matKey },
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

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '村镇毛驴',
  nameEn: 'Village Donkey',
  lore: '结实耐劳的村镇灰毛驴，竖立长耳与直立黑鬃鲜明，肩背饰有标志性深色十字纹，浅米白吻腹配垂尾毛簇与黑实硬蹄。',
  category: 'fauna',
  subCategory: 'livestock_equine',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  tags: Object.freeze(['fauna', 'wildlife', 'donkey', 'equine', 'ungulate', 'livestock']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 112,
    maxPrimitives: 160,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'ash_coat', 'keratin_hoof']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  eyeProfile,
  intelligenceTier,
  emergentActions,
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'donkey',
    eyeProfile,
    intelligenceTier,
    emergentActions,
  }),
  creatureFamily: Object.freeze({
    version: 1,
    id: 'donkey',
    ranks: RANKS,
    forms: FORMS,
  }),
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT,
  polymorphicInstance: DONKEY_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
