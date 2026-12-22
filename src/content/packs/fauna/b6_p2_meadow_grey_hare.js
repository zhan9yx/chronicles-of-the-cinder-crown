import { rig } from '../../../core/VoxelV3RigKernel.js';
import { axialProfile, sculptor, loftSocketPlug } from '../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../core/VoxelV3SurfaceCraft.js';
import { CANONICAL_COORDINATES, CANONICAL_UNITS, CONTRACT_VERSION } from '../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../registry/PolymorphicBaseClasses.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "rodent_lagomorph",
  archetype: "digitigrade_predator",
  intelligenceTier: "Low",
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
      eyelidHex: "#58483c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.05,
      eyeGlowHex: "#f0bc52",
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
        0,
        0.024
      ],
      "max": [
        -0.024,
        0.04,
        0.048
      ]
    },
    "center": [
      -0.032,
      0.016,
      0.036
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.008,
    "pupilShape": "Round",
    "irisHex": "#f0bc52",
    "eyelidHex": 9141098,
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0bc52",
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
        0,
        0.024
      ],
      "max": [
        0.048,
        0.04,
        0.048
      ]
    },
    "center": [
      0.04,
      0.016,
      0.036
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.008,
    "pupilShape": "Round",
    "irisHex": "#f0bc52",
    "eyelidHex": 9141098,
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0bc52",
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


export const ASSET_ID = 'c2_fauna_meadow_grey_hare';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c2_fauna_natural_wildlife';
export const VOXEL_SIZE = 0.008;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'prowl',
  'backstep',
  'attack_bite',
  'attack_pounce',
  'hit_flinch',
  'stagger',
  'graze',
  'sleep',
  'death',
]);

function createEyeSculptor(r) {
  let eyeG = null;
  let eyeLo = null;
  const origBone = r.bone.bind(r);
  const bone = (name, parent, pivot, dims, pivotInGrid, fn) => {
    if (!fn) return origBone(name, parent, pivot, dims, pivotInGrid);
    return origBone(name, parent, pivot, dims, pivotInGrid, (g) => {
      const prevG = eyeG;
      const prevLo = eyeLo;
      if (name === 'head' || name === 'eye_L' || name === 'eye_R') {
        eyeG = g;
        eyeLo = [pivot[0] - pivotInGrid[0], pivot[1] - pivotInGrid[1], pivot[2] - pivotInGrid[2]];
      }
      fn(g);
      eyeG = prevG;
      eyeLo = prevLo;
    });
  };
  const part = sculptor({ bone });
  const eyeSet = (x, y, z, color, mat) => {
    if (!eyeG || !eyeLo) return;
    const xi = Math.round(x);
    const yi = Math.round(y);
    const zi = Math.round(z);
    const lx = xi - eyeLo[0];
    const ly = yi - eyeLo[1];
    const lz = zi - eyeLo[2];
    if (lx >= 0 && lx < eyeG.dimX && ly >= 0 && ly < eyeG.dimY && lz >= 0 && lz < eyeG.dimZ) {
      const c = typeof color === 'function' ? color(xi, yi, zi) : color;
      if (c != null) {
        eyeG.clear(lx, ly, lz);
        eyeG.set(lx, ly, lz, 0x161414, 1);
        eyeG.set(lx, ly, lz, c, mat);
      }
    }
  };
  const eyeBox = (x0, y0, z0, x1, y1, z1, colorOrFn, mat) => {
    const xa = Math.min(x0, x1), xb = Math.max(x0, x1);
    const ya = Math.min(y0, y1), yb = Math.max(y0, y1);
    const za = Math.min(z0, z1), zb = Math.max(z0, z1);
    for (let z = za; z <= zb; z++) {
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const c = typeof colorOrFn === 'function' ? colorOrFn(x, y, z) : colorOrFn;
          if (c != null) eyeSet(x, y, z, c, mat);
        }
      }
    }
  };
  return { part, eyeSet, eyeBox };
}

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: 0.3,
  nightGlow: 0.15,
  moodTint: 'natural_amber',
});
export const eyeProfile = EYE_PROFILE;

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.04, 0, 0.024]),
      max: Object.freeze([-0.024, 0.04, 0.048]),
    }),
    center: Object.freeze([-0.032, 0.016, 0.036]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.008,
    pupilShape: 'Round',
    irisHex: 0x6b4423,
    eyelidHex: 0x8b7b6a,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.032, 0, 0.024]),
      max: Object.freeze([0.048, 0.04, 0.048]),
    }),
    center: Object.freeze([0.04, 0.016, 0.036]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.008,
    pupilShape: 'Round',
    irisHex: 0x6b4423,
    eyelidHex: 0x8b7b6a,
    nocturnal: false,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  hearing: 'hound',
  idle: 'graze',
  strideHz: 2.6,
  sway: 0.032,
  stanceRoll: 0.02,
  bob: 0.024,
  headBob: 0.042,
  earTwitch: 0.42,
  jawOpen: 0.28,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  anatomicalPreset: 'canid',
  bendSign: 1,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: 'Low',
  attackStyle: 'nimble_stab',
  emergentActions: Object.freeze(['paw_lick_groom', 'dust_bathe', 'sun_bask', 'doze', 'sleep', 'flee_panic']),
});

const HARE_JOINT_LIMITS = Object.freeze({
  neck_0: jointLimits('neck_0', false, { rx: [-0.45, 0.48], ry: [-0.42, 0.42], rz: [-0.22, 0.22], bend: 0.48 }),
  head: jointLimits('head', false, { rx: [-0.42, 0.46], ry: [-0.48, 0.48], rz: [-0.26, 0.26], bend: 0.5 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.36], ry: [0, 0], rz: [0, 0] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.45, 0.45], ry: [-0.35, 0.35], rz: [-0.42, 0.42] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.45, 0.45], ry: [-0.35, 0.35], rz: [-0.42, 0.42] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.35, 0.35], ry: [-0.28, 0.28], rz: [-0.2, 0.2] }),
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'canid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'paw_FL']),
      at: Object.freeze([0, -2 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'paw_FR']),
      at: Object.freeze([0, -2 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'paw_BL']),
      at: Object.freeze([0, -3 * VOXEL_SIZE, 5 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'paw_BR']),
      at: Object.freeze([0, -3 * VOXEL_SIZE, 5 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'nose_tip',
      bone: 'head',
      at: Object.freeze([0, -1 * VOXEL_SIZE, 11 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

const PAL = Object.freeze({
  greyLight: 0xa9a69e,
  greyMid: 0x8d8b84,
  taupeMid: 0x7c6b58,
  taupeDark: 0x5f5143,
  spineTick: 0x484038,
  bellyCream: 0xf0ebe0,
  bellyShade: 0xd9d2c3,
  tailWhite: 0xf8f6ef,
  tailShadow: 0xe3dfd4,
  earOuter: 0x80766a,
  earInner: 0xc48b7c,
  earInnerDeep: 0xa46d60,
  earTipBlack: 0x1e1c1d,
  nosePink: 0xd6858b,
  eyeAmber: 0xdc8c2a,
  eyePupil: 0x22160e,
  eyeGlint: 0xf7f2e8,
  gum: 0x2e2420,
  palate: 0x85404b,
  tongue: 0xd97c87,
  pawPad: 0x5a4f46,
  claw: 0x3b342e,
});

function hash3(x, y, z) {
  const n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  const m = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((m ^ (m >>> 16)) >>> 0) / 4294967295;
}

function hareFurShade(x, y, z, ny = 0, nx = 0) {
  const n = hash3(x, y, z);
  // Soft cream chest & belly
  if (ny < -0.35 || (z > 8 && ny < 0.05 && Math.abs(nx) < 0.5)) {
    return n > 0.65 ? PAL.bellyShade : PAL.bellyCream;
  }
  // Agouti dorsal ticking & mottled meadow taupe-grey fur
  if (ny > 0.55 && Math.abs(nx) < 0.55) {
    return n > 0.72 ? PAL.spineTick : n > 0.35 ? PAL.taupeDark : PAL.taupeMid;
  }
  if (n > 0.72) return PAL.greyLight;
  if (n > 0.42) return PAL.greyMid;
  return n > 0.18 ? PAL.taupeMid : PAL.taupeDark;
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
  // Arched streamlined hare back rising over the haunches and tapering into alert upright neck (z = -18..19)
  const body = axialProfile([
    [-18, 17.0, 3.6, 4.0],
    [-14, 19.2, 6.8, 7.2],
    [-8, 20.6, 8.2, 8.6],
    [-2, 20.4, 7.8, 8.0],
    [4, 19.6, 7.2, 7.2],
    [10, 19.8, 6.4, 6.4],
    [14, 21.8, 5.2, 5.2],
    [17, 24.4, 4.6, 4.6],
    [19, 26.2, 4.4, 4.4],
  ]);

  // Compact ovoid hare head tapering to twitching nibbling muzzle (z = 11..28)
  const head = axialProfile([
    [11, 25.0, 4.4, 4.2],
    [15, 27.6, 5.8, 5.4],
    [19, 28.0, 6.2, 5.6],
    [23, 27.0, 4.8, 4.4],
    [26, 26.2, 3.4, 3.2],
    [28, 25.8, 2.2, 2.2],
  ]);

  return { body, head };
}

function buildMeadowGreyHareRig(id = ASSET_ID, ctx = {}) {
  const { body, head } = buildProfiles();
  const lodStep = ctx.lodLevel >= 1 ? 2 : 1;

  // Small nibbling oral cavity carved into the hare's muzzle
  const mouth = oralSculpt(head, {
    hinge: [0, 24, 19],
    lip: (z) => 24.4 + 0.05 * (z - 19),
    tip: 27,
    skin: (x, y, z, ny, nx) => {
      if (z >= 27 && ny > -0.1 && Math.abs(nx) < 0.6) return PAL.nosePink;
      return hareFurShade(x, y, z, ny, nx);
    },
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const plugTorsoNeck = loftSocketPlug(body, 12, -1, 0.4, 3);
  const plugNeckHead = loftSocketPlug(head, 17, -1, 0.4, 3);

  const kernel = rig(id, VOXEL_SIZE, 'quadruped', ctx, {
    oral: { ...mouth.meta, back: 21, tip: 27 },
    limits: HARE_JOINT_LIMITS,
    motionFit: MOTION_FIT,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
  });

  const { part, eyeBox } = createEyeSculptor(kernel);

  // 1. TORSO (arched streamlined agouti meadow hare back + cream chest)
  part('torso', 'root', [0, 17, 0], [-10, 10, -20], [10, 31, 15], (draw) => {
    draw.loft(body, -18, 13, hareFurShade);
  });

  // 2. NECK_0 (alert upright hare neck)
  part('neck_0', 'torso', [0, 21, 12], [-7, 15, 7], [7, 31, 20], (draw) => {
    plugTorsoNeck.draw(draw.loft, PAL.taupeDark);
    draw.loft(body, 11, 19, hareFurShade);
  });

  // 3. HEAD (oralSculpt nibbling upper muzzle + rosy twitching nose + bright amber eyes)
  const isOralCol = (c) => c === PAL.gum || c === PAL.palate || c === PAL.tongue || c === mouth.meta.throat;
  part('head', 'neck_0', [0, 27, 17], [-8, 21, 10], [8, 35, 30], (draw) => {
    plugNeckHead.draw(draw.loft, PAL.taupeDark);
    draw.loft(head, 14, 28, (x, y, z, v, u, depth) => {
      if (z >= 23 && z <= 24 && Math.abs(x) <= 2) {
        const ax = Math.abs(x);
        const roofY = ax === 0 ? 28 : ax === 1 ? 26 : 25;
        if (y < roofY) return null;
        if (ax === 0 && y === roofY) return PAL.palate;
        return hareFurShade(x, y, z, v, u);
      }
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      return isOralCol(c) ? hareFurShade(x, y, z, v, u) : c;
    });
    // Sealed interior throat bulkhead at z = 19..20 wrapped in meadow hare fur
    for (let z = 19; z <= 20; z++) {
      for (let y = 22; y <= 26; y++) {
        for (let x = -2; x <= 2; x++) draw.point(x, y, z, mouth.meta.throat);
        draw.point(-3, y, z, PAL.taupeDark);
        draw.point(3, y, z, PAL.taupeDark);
      }
      for (let x = -2; x <= 2; x++) {
        draw.point(x, 21, z, PAL.taupeDark);
        draw.point(x, 27, z, PAL.taupeDark);
      }
    }
    for (let z = 23; z <= 24; z++) {
      draw.point(0, 28, z, PAL.palate);
      draw.point(0, 29, z, hareFurShade(0, 29, z, 0, 0));
      for (const sx of [-1, 1]) {
        for (let y = 26; y <= 28; y++) draw.point(sx, y, z, hareFurShade(sx, y, z, 0, 0));
      }
      for (const sx of [-2, 2]) {
        for (let y = 25; y <= 28; y++) draw.point(sx, y, z, hareFurShade(sx, y, z, 0, 0));
      }
    }
    draw.point(0, 28, 25, hareFurShade(0, 28, 25, 0, 0));
    draw.point(0, 28, 26, hareFurShade(0, 28, 26, 0, 0));
    mouth.dentition(draw, true);

    // Twitching pink Y-nose at snout tip
    fillBox(draw, -1, 26, 27, 1, 27, 29, PAL.nosePink);

    // Bright amber eyes (`eye_cornea`) with orbital lids (`eyelid_skin`)
    for (const s of [-1, 1]) {
      eyeBox(s * 4, 30, 20, s * 5, 31, 22, PAL.taupeDark, 'eyelid_skin');
      eyeBox(s * 4, 27, 20, s * 5, 27, 22, PAL.taupeDark, 'eyelid_skin');
      eyeBox(s * 4, 28, 20, s * 5, 29, 22, (x, y, z) => {
        if (y === 28 && z === 21) return PAL.eyePupil;
        if (y === 29 && z === 21) return PAL.eyeGlint;
        return PAL.eyeAmber;
      }, 'eye_cornea');
    }
  });

  // 4. JAW (independent nibbling lower jaw carved by oralSculpt)
  part('jaw', 'head', [0, 24, 19], [-6, 21, 18], [6, 27, 28], (draw) => {
    draw.loft(head, 18, 27, (x, y, z, v, u, depth) => {
      if (z >= 23 && z <= 24 && Math.abs(x) <= 2) {
        const ax = Math.abs(x);
        const topY = ax === 2 ? 26 : 24;
        if (y > topY) return null;
        if (ax === 0 && y === 24) return PAL.tongue;
        return hareFurShade(x, y, z, -0.5, u);
      }
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      return isOralCol(c) ? hareFurShade(x, y, z, -0.5, u) : c;
    });
    for (let z = 23; z <= 24; z++) {
      for (let x = -2; x <= 2; x++) draw.point(x, 23, z, hareFurShade(x, 23, z, -0.6, 0));
      for (const sx of [-2, 2]) {
        for (let y = 24; y <= 26; y++) draw.point(sx, y, z, hareFurShade(sx, y, z, -0.3, 0));
      }
      for (const sx of [-1, 1]) draw.point(sx, 24, z, hareFurShade(sx, 24, z, -0.5, 0));
      draw.point(0, 24, z, PAL.tongue);
    }
    for (let z = 25; z <= 26; z++) {
      for (let x = -1; x <= 1; x++) {
        draw.point(x, 23, z, hareFurShade(x, 23, z, -0.6, 0));
        draw.point(x, 24, z, hareFurShade(x, 24, z, -0.5, 0));
      }
    }
    mouth.dentition(draw, false);
  });

  // 5. TALL UPRIGHT BLACK-TIPPED EARS (`ear_L`, `ear_R`)
  for (const side of [-1, 1]) {
    const earName = side < 0 ? 'ear_L' : 'ear_R';
    const px = side * 3;
    const tipX = side * 6;
    part(
      earName,
      'head',
      [px, 32, 16],
      [Math.min(px, tipX) - 3, 30, 10],
      [Math.max(px, tipX) + 3, 54, 20],
      (draw) => {
        for (let y = 32; y <= 52; y++) {
          const t = (y - 32) / 20;
          const cx = px + side * (t * 3.0);
          const cz = 16 - t * 3.5;
          const halfW = Math.max(0.8, 2.2 * Math.sin(Math.min(1, t * 0.92 + 0.12) * Math.PI));
          for (let dx = -Math.ceil(halfW); dx <= Math.ceil(halfW); dx++) {
            const x = Math.round(cx + dx);
            for (let dz = -1; dz <= 1; dz++) {
              const z = Math.round(cz + dz);
              // Signature jet-black ear tips on upper 24% of ear
              let col;
              if (t >= 0.76) {
                col = PAL.earTipBlack;
              } else if (dz > 0 && Math.abs(dx) <= 1 && t > 0.12) {
                col = t > 0.5 ? PAL.earInnerDeep : PAL.earInner;
              } else {
                col = hash3(x, y, z) > 0.6 ? PAL.greyMid : PAL.earOuter;
              }
              draw.point(x, y, z, col);
            }
          }
        }
      },
    );
  }

  // 6. FLUFFY SNOW-WHITE COTTONTAIL PUFF (`tail_0`)
  part('tail_0', 'torso', [0, 18, -16], [-5, 14, -24], [5, 25, -14], (draw) => {
    fillEllipsoid(draw, 0, 20, -19, 3.6, 3.8, 3.8, (x, y, z, dx, dy) => {
      if (dy > 0.45 && Math.abs(dx) < 0.55) return PAL.spineTick;
      return hash3(x, y, z) > 0.65 ? PAL.tailShadow : PAL.tailWhite;
    });
  });

  // 7. AGILE FORE LEGS & POWERFUL FOLDED LONG HIND LEGS
  for (const side of [-1, 1]) {
    const tag = side < 0 ? 'L' : 'R';
    const fx = side * 5;
    const bx = side * 7;

    // Front legs: leg_F*_upper -> leg_F*_lower -> paw_F*
    part(`leg_F${tag}_upper`, 'torso', [fx, 15, 10], [fx - 3, 7, 6], [fx + 3, 18, 13], (draw) => {
      draw.rod(
        [
          [fx, 15, 10, 2.3],
          [fx, 8, 9, 1.8],
        ],
        PAL.greyMid,
      );
    });

    part(`leg_F${tag}_lower`, `leg_F${tag}_upper`, [fx, 8, 9], [fx - 3, 1, 7], [fx + 3, 10, 13], (draw) => {
      draw.rod(
        [
          [fx, 8, 9, 1.7],
          [fx, 2, 10, 1.5],
        ],
        PAL.greyLight,
      );
    });

    part(`paw_F${tag}`, `leg_F${tag}_lower`, [fx, 2, 10], [fx - 3, 0, 8], [fx + 3, 4, 14], (draw) => {
      fillBox(draw, fx - 1, 0, 9, fx + 1, 2, 12, (x, y) => (y === 0 ? PAL.pawPad : PAL.bellyCream));
      draw.point(fx - 1, 0, 13, PAL.claw);
      draw.point(fx + 1, 0, 13, PAL.claw);
    });

    // Powerful folded long hind legs: leg_B*_upper -> leg_B*_lower -> paw_B*
    part(`leg_B${tag}_upper`, 'torso', [bx, 18, -11], [bx - 4, 8, -16], [bx + 4, 23, -2], (draw) => {
      draw.rod(
        [
          [bx, 18, -11, 3.8],
          [bx, 15, -8, 3.4],
          [bx, 11, -5, 2.6],
        ],
        PAL.taupeMid,
      );
    });

    part(`leg_B${tag}_lower`, `leg_B${tag}_upper`, [bx, 11, -5], [bx - 3, 2, -17], [bx + 3, 13, -3], (draw) => {
      draw.rod(
        [
          [bx, 11, -5, 2.4],
          [bx, 7, -10, 2.0],
          [bx, 3, -15, 1.8],
        ],
        PAL.greyMid,
      );
    });

    // Long elongated hare hind foot resting flat at exact y === 0 (z = -16..-4)
    part(`paw_B${tag}`, `leg_B${tag}_lower`, [bx, 3, -15], [bx - 3, 0, -17], [bx + 3, 5, -2], (draw) => {
      fillBox(draw, bx - 1, 0, -16, bx + 1, 2, -5, (x, y, z) => {
        if (y === 0) return PAL.pawPad;
        return z > -9 ? PAL.bellyCream : PAL.greyLight;
      });
      // Claws at tip of long hind foot
      for (const tx of [-1, 0, 1]) {
        draw.point(bx + tx, 0, -4, PAL.claw);
      }
    });
  }

  const handle = kernel.complete();
  handle.lodLevel = ctx.lodLevel ?? 0;
  handle.lodStep = lodStep;
  return handle;
}

function _w8aOrig_buildVisual(ctx = {}) {
  const handle = buildMeadowGreyHareRig(ASSET_ID, ctx);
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

const HARE_ARCHETYPE_INSTANCE = new ArticulatedCreatureSculptBase({
  id: ASSET_ID,
  name: '草甸灰野兔',
  nameEn: 'Meadow Grey Hare',
  rigCategory: 'quadruped',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildMeadowGreyHareRig(ASSET_ID, {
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
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '草甸灰野兔',
  nameEn: 'Meadow Grey Hare',
  lore: '栖息于开阔草甸的敏捷灰野兔，高竖黑尖长耳警觉聆听四方，拱背蓄力与折叠长后肢令其能瞬间腾跃疾驰。',
  category: 'fauna',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  tags: Object.freeze(['fauna', 'wildlife', 'meadow', 'hare', 'rabbit', 'quadruped']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 96,
    maxPrimitives: 160,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'soft_fur', 'amber_eye']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'meadow_grey_hare',
  }),
  eyeSockets: EYE_SOCKETS,
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT,
  polymorphicInstance: HARE_ARCHETYPE_INSTANCE,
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
