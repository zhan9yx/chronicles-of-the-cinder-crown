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
  voxelSizeMeters: 0.006,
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
        -0.024,
        0.006,
        0.018
      ],
      "max": [
        -0.018,
        0.018,
        0.03
      ]
    },
    "center": [
      -0.021,
      0.012,
      0.024
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.006,
    "pupilShape": "Round",
    "irisHex": "#f0bc52",
    "eyelidHex": "#b04822",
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
        0.024,
        0.006,
        0.018
      ],
      "max": [
        0.03,
        0.018,
        0.03
      ]
    },
    "center": [
      0.027,
      0.012,
      0.024
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.006,
    "pupilShape": "Round",
    "irisHex": "#f0bc52",
    "eyelidHex": "#b04822",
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


export const ASSET_ID = 'c2_fauna_pine_red_squirrel';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c2_fauna_natural_wildlife';
export const VOXEL_SIZE = 0.006;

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
  const eyeClear = (x, y, z) => {
    if (!eyeG || !eyeLo) return;
    const lx = Math.round(x) - eyeLo[0];
    const ly = Math.round(y) - eyeLo[1];
    const lz = Math.round(z) - eyeLo[2];
    if (lx >= 0 && lx < eyeG.dimX && ly >= 0 && ly < eyeG.dimY && lz >= 0 && lz < eyeG.dimZ) {
      eyeG.clear(lx, ly, lz);
    }
  };
  return { part, eyeSet, eyeBox, eyeClear };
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
      min: Object.freeze([-0.024, 0.006, 0.018]),
      max: Object.freeze([-0.018, 0.018, 0.03]),
    }),
    center: Object.freeze([-0.021, 0.012, 0.024]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.006,
    pupilShape: 'Round',
    irisHex: '#141214',
    eyelidHex: '#b04822',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.024, 0.006, 0.018]),
      max: Object.freeze([0.03, 0.018, 0.03]),
    }),
    center: Object.freeze([0.027, 0.012, 0.024]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.006,
    pupilShape: 'Round',
    irisHex: '#141214',
    eyelidHex: '#b04822',
    nocturnal: false,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  hearing: 'hound',
  idle: 'graze',
  strideHz: 2.9,
  tailLag: 0.72,
  sway: 0.038,
  stanceRoll: 0.024,
  bob: 0.022,
  headBob: 0.048,
  earTwitch: 0.36,
  jawOpen: 0.3,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  anatomicalPreset: 'canid',
  bendSign: 1,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: 'Low',
  attackStyle: 'nimble_stab',
  emergentActions: Object.freeze(['paw_lick_groom', 'dust_bathe', 'sun_bask', 'doze', 'sleep', 'flee_panic']),
});

const SQUIRREL_JOINT_LIMITS = Object.freeze({
  neck_0: jointLimits('neck_0', false, { rx: [-0.45, 0.48], ry: [-0.46, 0.46], rz: [-0.24, 0.24], bend: 0.5 }),
  head: jointLimits('head', false, { rx: [-0.44, 0.46], ry: [-0.5, 0.5], rz: [-0.28, 0.28], bend: 0.52 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.38], ry: [0, 0], rz: [0, 0] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.36, 0.36], ry: [-0.3, 0.3], rz: [-0.36, 0.36] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.36, 0.36], ry: [-0.3, 0.3], rz: [-0.36, 0.36] }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.42, 0.42], ry: [-0.36, 0.36], rz: [-0.24, 0.24], bend: 0.45 }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.46, 0.46], ry: [-0.4, 0.4], rz: [-0.28, 0.28], bend: 0.48 }),
  tail_3: jointLimits('tail_3', false, { rx: [-0.5, 0.5], ry: [-0.44, 0.44], rz: [-0.3, 0.3], bend: 0.52 }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 1.35], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 1.35], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [0, 1.35], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [0, 1.35], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'canid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'paw_FL']),
      at: Object.freeze([0, -2 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'paw_FR']),
      at: Object.freeze([0, -2 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'paw_BL']),
      at: Object.freeze([0, -2 * VOXEL_SIZE, 2.5 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'paw_BR']),
      at: Object.freeze([0, -2 * VOXEL_SIZE, 2.5 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'nose_tip',
      bone: 'head',
      at: Object.freeze([0, -1 * VOXEL_SIZE, 10 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

const PAL = Object.freeze({
  russetDeep: 0x7a2c14,
  russetMid: 0xb04822,
  russetBright: 0xc95f30,
  copperLight: 0xde7c44,
  tailFrost: 0xe8c7a0,
  bellyCream: 0xf6f0e3,
  bellyShade: 0xe0d7c5,
  earOuter: 0xa3401e,
  earInner: 0xd19078,
  earTuft: 0x5c2010,
  eyeBlack: 0x141214,
  eyeGlint: 0xf8f6f0,
  eyeRing: 0xe8d9c2,
  noseDark: 0x70383e,
  gum: 0x2e2420,
  palate: 0x823e49,
  tongue: 0xd97b86,
  pawPad: 0x5e3c30,
  claw: 0x332722,
});

function hash3(x, y, z) {
  const n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  const m = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((m ^ (m >>> 16)) >>> 0) / 4294967295;
}

function squirrelFurShade(x, y, z, ny = 0, nx = 0) {
  const n = hash3(x, y, z);
  // Crisp cream-white chest & underside
  if (ny < -0.32 || (z > 6 && ny < 0.08 && Math.abs(nx) < 0.52)) {
    return n > 0.65 ? PAL.bellyShade : PAL.bellyCream;
  }
  // Rich cinnamon-russet back with warm copper highlights
  if (ny > 0.55 && Math.abs(nx) < 0.5) {
    return n > 0.68 ? PAL.russetDeep : PAL.russetMid;
  }
  return n > 0.72 ? PAL.copperLight : n > 0.35 ? PAL.russetBright : PAL.russetMid;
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
  // Nimble arched squirrel torso continuing smoothly into neck (z = -16..17)
  const body = axialProfile([
    [-16, 15.0, 3.6, 3.8],
    [-12, 16.4, 6.4, 6.2],
    [-6, 17.2, 7.2, 6.8],
    [0, 16.8, 6.8, 6.4],
    [6, 16.8, 6.2, 5.8],
    [11, 18.6, 5.2, 5.0],
    [15, 21.2, 4.6, 4.4],
    [17, 22.8, 4.4, 4.2],
  ]);

  // Rounded pine-squirrel cranium tapering to nibbling pinecone snout (z = 10..25)
  const head = axialProfile([
    [10, 21.6, 4.2, 4.0],
    [14, 24.0, 5.8, 5.4],
    [18, 24.2, 6.0, 5.4],
    [21, 23.2, 4.4, 4.0],
    [24, 22.4, 2.8, 2.8],
    [25, 22.2, 1.9, 2.0],
  ]);

  // Tail base rising cleanly from rump (z = -23..-10)
  const tailBase = axialProfile([
    [-23, 25.5, 4.8, 4.6],
    [-20, 21.5, 4.4, 4.2],
    [-16, 17.2, 3.8, 3.8],
    [-10, 15.6, 4.4, 4.2],
  ]);

  return { body, head, tailBase };
}

function buildPineRedSquirrelRig(id = ASSET_ID, ctx = {}) {
  const { body, head, tailBase } = buildProfiles();
  const lodStep = ctx.lodLevel >= 1 ? 2 : 1;

  // Pinecone-nibbling oral cavity carved into the muzzle
  const mouth = oralSculpt(head, {
    hinge: [0, 20, 17],
    lip: (z) => 20.6 + 0.05 * (z - 17),
    tip: 24,
    skin: (x, y, z, ny, nx) => {
      if (z >= 24 && ny > -0.1 && Math.abs(nx) < 0.6) return PAL.noseDark;
      return squirrelFurShade(x, y, z, ny, nx);
    },
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const plugTorsoNeck = loftSocketPlug(body, 10, -1, 0.4, 3);
  const plugNeckHead = loftSocketPlug(head, 15, -1, 0.4, 3);
  const plugTailBase = loftSocketPlug(tailBase, -15, 1, 0.4, 3);

  const kernel = rig(id, VOXEL_SIZE, 'quadruped', ctx, {
    oral: { ...mouth.meta, back: 17, tip: 24 },
    limits: SQUIRREL_JOINT_LIMITS,
    motionFit: MOTION_FIT,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
  });

  const { part, eyeBox, eyeClear } = createEyeSculptor(kernel);

  // 1. TORSO (cinnamon-russet back + cream-white chest & belly)
  part('torso', 'root', [0, 14, 0], [-9, 8, -18], [9, 26, 13], (draw) => {
    draw.loft(body, -16, 11, squirrelFurShade);
  });

  // 2. NECK_0 (agile alert neck)
  part('neck_0', 'torso', [0, 18, 10], [-7, 13, 5], [7, 28, 18], (draw) => {
    plugTorsoNeck.draw(draw.loft, PAL.russetDeep);
    draw.loft(body, 9, 17, squirrelFurShade);
  });

  // 3. HEAD (oralSculpt nibbling muzzle + recessed glossy black round eyes with flush russet orbital rim)
  part('head', 'neck_0', [0, 23, 15], [-8, 17, 9], [8, 31, 27], (draw) => {
    plugNeckHead.draw(draw.loft, PAL.russetDeep);
    draw.loft(head, 12, 25, (x, y, z, ny, nx, depth) => {
      if (z >= 19 && z <= 21 && Math.abs(x) <= 2) {
        const yRoof = Math.abs(x) <= 1 ? 23 : 21;
        if (y < yRoof) return null;
      }
      const col = mouth.upper(x, y, z, ny, nx, depth);
      if (col == null) return null;
      if (col === mouth.meta.throat || col === PAL.palate || col === PAL.gum) {
        return squirrelFurShade(x, y, z, ny, nx);
      }
      return col;
    });
    // Interior-only vertical throat bulkhead at z = 17 wrapped below/sides in cream chin/cheek fur
    for (let x = -2; x <= 2; x++) draw.point(x, 17, 17, PAL.bellyCream);
    for (let y = 18; y <= 22; y++) {
      for (const sx of [-3, 3]) draw.point(sx, y, 17, PAL.bellyCream);
      for (let x = -2; x <= 2; x++) draw.point(x, y, 17, mouth.meta.throat);
    }
    // Interior-only vaulted palate roof (z = 19..21)
    for (let z = 19; z <= 21; z++) {
      for (const sx of [-2, 2]) {
        for (let y = 21; y <= 23; y++) draw.point(sx, y, z, squirrelFurShade(sx, y, z, 0, sx / 4));
      }
      for (let x = -1; x <= 1; x++) {
        draw.point(x, 23, z, x === 0 ? PAL.palate : squirrelFurShade(x, 23, z, 0, x / 4));
        draw.point(x, 24, z, PAL.russetMid);
      }
    }
    mouth.dentition(draw, true);

    // Cute dark-pink nose button
    fillBox(draw, -1, 22, 24, 1, 23, 26, PAL.noseDark);

    // Option B recessed glossy round jet-black eyes seated 1 voxel inside the |x|=5 skull contour (zero white goggle box)
    for (const s of [-1, 1]) {
      for (let y = 23; y <= 27; y++) {
        for (let z = 17; z <= 20; z++) eyeClear(s * 6, y, z);
      }
      for (let y = 24; y <= 25; y++) {
        for (let z = 18; z <= 19; z++) {
          eyeClear(s * 5, y, z);
          draw.point(s * 3, y, z, PAL.eyeBlack);
        }
      }
      eyeBox(s * 4, 24, 18, s * 4, 25, 19, (x, y, z) => (
        y === 25 && z === 19 ? PAL.eyeGlint : PAL.eyeBlack
      ), 'eye_cornea');
      // Flush reddish-brown squirrel fur brow & lower orbital rim strictly at |x| = 4..5
      for (let z = 18; z <= 19; z++) {
        eyeBox(s * 5, 26, z, s * 5, 26, z, PAL.russetMid, 'eyelid_skin');
        eyeBox(s * 4, 26, z, s * 4, 26, z, PAL.russetDeep, 'eyelid_skin');
        eyeBox(s * 5, 23, z, s * 5, 23, z, PAL.russetMid, 'eyelid_skin');
      }
      for (let y = 23; y <= 26; y++) {
        draw.point(s * 5, y, 17, squirrelFurShade(s * 5, y, 17, 0.2, s * 0.8));
        draw.point(s * 5, y, 20, squirrelFurShade(s * 5, y, 20, 0.2, s * 0.8));
      }
    }
  });

  // 4. JAW (independent pinecone-nibbling lower jaw carved by oralSculpt)
  part('jaw', 'head', [0, 20, 17], [-5, 17, 16], [5, 23, 25], (draw) => {
    draw.loft(head, 16, 24, (x, y, z, ny, nx, depth) => {
      if (z >= 19 && z <= 21 && Math.abs(x) <= 2) {
        const yTop = Math.abs(x) === 2 ? 20 : 18;
        if (y > yTop) return null;
      }
      const col = mouth.lower(x, y, z, ny, nx, depth);
      if (col == null) return null;
      if (col === mouth.meta.throat || col === PAL.tongue || col === PAL.gum) {
        return PAL.bellyCream;
      }
      return col;
    });
    for (let z = 17; z <= 18; z++) {
      for (let x = -2; x <= 2; x++) {
        for (let y = 18; y <= 20; y++) draw.point(x, y, z, PAL.bellyCream);
      }
    }
    for (let z = 19; z <= 21; z++) {
      for (const sx of [-2, 2]) {
        for (let y = 18; y <= 20; y++) draw.point(sx, y, z, PAL.bellyCream);
      }
      for (let x = -1; x <= 1; x++) {
        draw.point(x, 17, z, PAL.bellyCream);
        draw.point(x, 18, z, x === 0 ? PAL.tongue : PAL.bellyCream);
      }
    }
    for (let z = 22; z <= 23; z++) {
      for (let x = -1; x <= 1; x++) {
        draw.point(x, 18, z, PAL.bellyCream);
        draw.point(x, 19, z, PAL.bellyCream);
      }
    }
    mouth.dentition(draw, false);
  });

  // 5. ICONIC TUFTED POINTED EARS (`ear_L`, `ear_R`)
  for (const side of [-1, 1]) {
    const earName = side < 0 ? 'ear_L' : 'ear_R';
    const px = side * 4;
    part(earName, 'head', [px, 28, 14], [px - 3, 26, 11], [px + 3, 39, 17], (draw) => {
      // Pointed pinna (y = 28..34)
      for (let y = 28; y <= 34; y++) {
        const t = (y - 28) / 6;
        const halfW = Math.max(0, Math.round(2 * (1 - t * 0.7)));
        for (let dx = -halfW; dx <= halfW; dx++) {
          for (let dz = -1; dz <= 1; dz++) {
            const isInner = dz === 1 && Math.abs(dx) <= 1 && y < 33;
            draw.point(px + dx, y, 14 + dz, isInner ? PAL.earInner : PAL.earOuter);
          }
        }
      }
      // Signature wispy dark-russet pine-squirrel ear tufts rising above tip (y = 35..38)
      draw.rod(
        [
          [px, 34, 14, 1.1],
          [px + side * 1, 38, 13, 0.7],
        ],
        PAL.earTuft,
      );
    });
  }

  // 6. MULTI-SEGMENT FLUFFY ARCHED S-SHAPED BUSHY TAIL (`tail_1 -> tail_2 -> tail_3`)
  const tailPlumeShade = (x, y, z, dx = 0, dy = 0, dz = 0) => {
    const n = hash3(x, y, z);
    const r = Math.hypot(dx, dy, dz);
    if (r > 0.78 && n > 0.55) return PAL.tailFrost;
    if (r > 0.65) return n > 0.5 ? PAL.copperLight : PAL.russetBright;
    return n > 0.6 ? PAL.russetMid : PAL.russetDeep;
  };

  part('tail_1', 'torso', [0, 15, -14], [-7, 12, -25], [7, 29, -9], (draw) => {
    plugTailBase.draw(draw.loft, PAL.russetDeep);
    draw.loft(tailBase, -23, -14, (x, y, z) => (hash3(x, y, z) > 0.6 ? PAL.russetBright : PAL.russetMid));
    fillEllipsoid(draw, 0, 22, -20, 4.8, 5.2, 4.6, tailPlumeShade);
  });

  part('tail_2', 'tail_1', [0, 26, -21], [-8, 22, -26], [8, 39, -9], (draw) => {
    // Sweeping plush middle plume curving high upward and forward over the back
    fillEllipsoid(draw, 0, 30, -19, 5.8, 6.2, 5.4, tailPlumeShade);
    fillEllipsoid(draw, 0, 34, -15, 6.2, 5.6, 5.6, tailPlumeShade);
  });

  part('tail_3', 'tail_2', [0, 36, -12], [-8, 31, -17], [8, 44, 2], (draw) => {
    // High S-curved fluffy plume crest arching forward above the shoulders
    fillEllipsoid(draw, 0, 38, -8, 6.0, 5.0, 6.0, tailPlumeShade);
    fillEllipsoid(draw, 0, 37, -2, 4.6, 4.0, 4.2, (x, y, z, dx, dy, dz) => {
      if (dz > 0.35 && hash3(x, y, z) > 0.45) return PAL.tailFrost;
      return tailPlumeShade(x, y, z, dx, dy, dz);
    });
  });

  // 7. NIMBLE FORE LEGS & SPRINGY HIND LEGS (leg_{FL,FR,BL,BR}_upper -> lower -> paw_{FL,FR,BL,BR})
  for (const side of [-1, 1]) {
    const tag = side < 0 ? 'L' : 'R';
    const fx = side * 5;
    const bx = side * 6;

    // Front grasping limbs
    part(`leg_F${tag}_upper`, 'torso', [fx, 12, 8], [fx - 3, 5, 4], [fx + 3, 15, 11], (draw) => {
      draw.rod(
        [
          [fx, 12, 8, 2.2],
          [fx, 6, 7, 1.7],
        ],
        PAL.russetMid,
      );
    });

    part(`leg_F${tag}_lower`, `leg_F${tag}_upper`, [fx, 6, 7], [fx - 3, 1, 5], [fx + 3, 8, 11], (draw) => {
      draw.rod(
        [
          [fx, 6, 7, 1.6],
          [fx, 2, 8, 1.4],
        ],
        PAL.russetBright,
      );
    });

    part(`paw_F${tag}`, `leg_F${tag}_lower`, [fx, 2, 8], [fx - 3, 0, 6], [fx + 3, 4, 13], (draw) => {
      fillBox(draw, fx - 1, 0, 7, fx + 1, 2, 10, (x, y) => (y === 0 ? PAL.pawPad : PAL.copperLight));
      // Nimble arboreal fingers & tiny claws at y = 0
      for (const tx of [-1, 0, 1]) {
        draw.point(fx + tx, 0, 11, PAL.claw);
        draw.point(fx + tx, 1, 11, PAL.copperLight);
      }
    });

    // Springy arboreal hind limbs
    part(`leg_B${tag}_upper`, 'torso', [bx, 14, -10], [bx - 4, 6, -14], [bx + 4, 19, -4], (draw) => {
      draw.rod(
        [
          [bx, 15, -10, 3.2],
          [bx, 8, -7, 2.3],
        ],
        PAL.russetMid,
      );
    });

    part(`leg_B${tag}_lower`, `leg_B${tag}_upper`, [bx, 8, -7], [bx - 3, 1, -14], [bx + 3, 10, -5], (draw) => {
      draw.rod(
        [
          [bx, 8, -7, 2.1],
          [bx, 2, -12, 1.6],
        ],
        PAL.russetBright,
      );
    });

    // Long gripping arboreal hind foot grounded flat at exact y === 0
    part(`paw_B${tag}`, `leg_B${tag}_lower`, [bx, 2, -12], [bx - 3, 0, -14], [bx + 3, 4, -5], (draw) => {
      fillBox(draw, bx - 1, 0, -13, bx + 1, 2, -7, (x, y) => (y === 0 ? PAL.pawPad : PAL.copperLight));
      for (const tx of [-1, 0, 1]) {
        draw.point(bx + tx, 0, -6, PAL.claw);
      }
    });
  }

  const handle = kernel.complete();
  handle.lodLevel = ctx.lodLevel ?? 0;
  handle.lodStep = lodStep;
  return handle;
}

function _w8aOrig_buildVisual(ctx = {}) {
  const handle = buildPineRedSquirrelRig(ASSET_ID, ctx);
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

const SQUIRREL_ARCHETYPE_INSTANCE = new ArticulatedCreatureSculptBase({
  id: ASSET_ID,
  name: '松林红松鼠',
  nameEn: 'Pine Red Squirrel',
  rigCategory: 'quadruped',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildPineRedSquirrelRig(ASSET_ID, {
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
  name: '松林红松鼠',
  nameEn: 'Pine Red Squirrel',
  lore: '穿梭于针叶松林冠层的灵巧红松鼠，红棕肉桂背毛配奶油白腹与标志性耳簇毛，身后高高卷拱三段蓬松大毛尾。',
  category: 'fauna',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  tags: Object.freeze(['fauna', 'wildlife', 'pine_forest', 'squirrel', 'rodent', 'quadruped']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 96,
    maxPrimitives: 160,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'soft_fur', 'glossy_eye']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'pine_red_squirrel',
  }),
  eyeSockets: EYE_SOCKETS,
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT,
  polymorphicInstance: SQUIRREL_ARCHETYPE_INSTANCE,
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
