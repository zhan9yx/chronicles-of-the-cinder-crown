/**
 * @file src/content/packs/fauna/b6_p2_thicket_hedgehog.js
 * S5 Phase 2 (Wave P2F10 / Seat neon02) standalone V3.2 fauna module:
 * `c2_fauna_thicket_hedgehog` (pack_c2_fauna_natural_wildlife).
 *
 * Compact insectivore mammal V3.2 sculpt:
 * - Plump rounded body cloaked in a layered dark-umber and ivory-banded quill
 *   mantle with multi-clustered tilted voxel spines for an unmistakable spiny
 *   silhouette.
 * - Soft warm beige-cream face and underbelly fur, small rounded ears
 *   (`ear_L`, `ear_R`), glossy black button eyes, upturned sniffing black nose,
 *   short padded plantigrade paws (`paw_{FL,FR,BL,BR}`), tiny stub tail, and
 *   nibbling pointed snout (`oralSculpt`, `oral: mouth.meta`).
 * - Calibrated `motionFit` (`preset: 'plantigrade'`, four paw contacts) and
 *   scurry/curl action support including `idle / walk / run / graze / curl / attack / special`.
 */

import { rig } from '../../../core/VoxelV3RigKernel.js';
import { axialProfile, loftSocketPlug, sculptor, sweepTransportTube } from '../../../core/creature_motion/AnatomyLoft.js';

// Wave-17C: smooth bilateral AnatomyLoft parallel-transport helper
function __w17cSweep(pointFn, nodes, color, mat) {
  const pts = nodes.map(([x, y, z, r]) => ({
    x, y, z, rx: r, ryTop: r * 1.03, ryBot: r * 0.98, p: 2.26,
  }));
  const shade = mat !== undefined ? () => ({ color, mat }) : (typeof color === 'function' ? color : () => color);
  return sweepTransportTube(pointFn, pts, shade, { capStart: true, capEnd: true });
}

import { oralSculpt } from '../../../core/creature_motion/OralSculpt.js';
import { MASTER } from '../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import { NaturalFaunaSizeTierArchetypeBase } from '../../../registry/PolymorphicBaseClasses.js';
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
  voxelSizeMeters: 0.012,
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
        -0.042,
        0,
        0.024
      ],
      "max": [
        -0.03,
        0.012,
        0.042
      ]
    },
    "center": [
      -0.036,
      0.006,
      0.033
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.006,
    "pupilShape": "Round",
    "irisHex": "#f0bc52",
    "eyelidHex": 8019012,
    "nocturnal": true,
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
        0.036,
        0,
        0.024
      ],
      "max": [
        0.048,
        0.012,
        0.042
      ]
    },
    "center": [
      0.042,
      0.006,
      0.033
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.006,
    "pupilShape": "Round",
    "irisHex": "#f0bc52",
    "eyelidHex": 8019012,
    "nocturnal": true,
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


export const ITEM_ID = 'c2_fauna_thicket_hedgehog';
export const PACK_ID = 'pack_c2_fauna_natural_wildlife';
export const VOXEL_SIZE_M = 0.006;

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
  const _pbrOrigBone = bone;
const _hogPal = [
  0x3b2a1e, 'plaster', 0x573f2c, 'plaster', 0xe6dac4, 'plaster', 0xd1bfa2, 'plaster', 0x261a12, 'plaster', 0xd8cdb8, 'plaster',
  0xc9b08e, 'fur', 0xdcc7a8, 'fur', 0xa98d6b, 'fur', 0xd7c4a6, 'fur', 0xbfa684, 'fur', 0x8f7558, 'fur', 0x7a624c, 'fur',
  0x171414, 'skin_living', 0xc99c8c, 'skin_living', 0x9c7b67, 'skin_living', 0x6e5346, 'skin_living',
  0x2e2420, 'skin_living', 0xb86e78, 'skin_living', 0xd4838c, 'skin_living',
];
const _pbrClassify = (name, r, g, b) => {
  const rgb = ((r & 255) << 16) | ((g & 255) << 8) | (b & 255);
  const m = _i6w13SemPick(rgb, _hogPal, 'fur');
  if (m === 'plaster' && !/torso|pelvis|neck|spine|quill|back|foot|paw|leg|claw/.test(name)) return 'fur';
  if (m === 'skin_living' && !/head|jaw|snout|ear|foot|paw|leg/.test(name)) return 'fur';
  return m;
};
const _pbrBone = (name, parent, pivot, dims, pivotInGrid, sculptFn) => {
  if (typeof sculptFn !== 'function') return _pbrOrigBone(name, parent, pivot, dims, pivotInGrid, sculptFn);
  return _pbrOrigBone(name, parent, pivot, dims, pivotInGrid, (grid, ...rest) => {
    const _nm = String(name || '').toLowerCase();
    const _prim = 'fur';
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
  const part = sculptor({ bone: _pbrBone });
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
      min: Object.freeze([-0.042, -0.006, 0.024]),
      max: Object.freeze([-0.03, 0.024, 0.048]),
    }),
    center: Object.freeze([-0.036, 0.006, 0.036]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.006,
    pupilShape: 'Round',
    irisHex: 0x1a1412,
    eyelidHex: 0x7a5c44,
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.036, -0.006, 0.024]),
      max: Object.freeze([0.048, 0.024, 0.048]),
    }),
    center: Object.freeze([0.042, 0.006, 0.036]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.006,
    pupilShape: 'Round',
    irisHex: 0x1a1412,
    eyelidHex: 0x7a5c44,
    nocturnal: true,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;

export const motionProfile = Object.freeze({
  archetype: 'quadruped',
  idle: 'graze',
  strideHz: 2.35,
  breathHz: 0.56,
  breath: 0.014,
  sway: 0.064,
  counter: 0.088,
  curiosity: 0.24,
  tailLag: 0.32,
  crestLag: 0.20,
  windup: 0.42,
  strike: 0.18,
  recovery: 0.44,
  eyeProfile: EYE_PROFILE,
  anatomicalPreset: 'plantigrade',
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: 'Low',
  attackStyle: 'nimble_stab',
  emergentActions: Object.freeze(['paw_lick_groom', 'dust_bathe', 'sun_bask', 'doze', 'sleep', 'flee_panic']),
});

// Actions validated by CreatureActions.actionNames; `curl` is exposed via wrapper.
const RIG_DECLARED_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'graze',
  'attack',
  'special',
  'prowl',
  'backstep',
  'attack_bite',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const availableActions = Object.freeze([
  'idle',
  'walk',
  'run',
  'graze',
  'curl',
  'attack',
  'special',
  'prowl',
  'backstep',
  'attack_bite',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Short plantigrade paw pivots sit at y = 3 voxels (0.018m); soft pads rest flat at y = 0.
export const motionFit = Object.freeze({
  version: 1,
  preset: 'plantigrade',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'paw_FL']),
      at: Object.freeze([0, -3 * VOXEL_SIZE_M, 1 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'paw_FR']),
      at: Object.freeze([0, -3 * VOXEL_SIZE_M, 1 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'paw_BL']),
      at: Object.freeze([0, -3 * VOXEL_SIZE_M, 1 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'paw_BR']),
      at: Object.freeze([0, -3 * VOXEL_SIZE_M, 1 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([]),
});

const PALETTE = Object.freeze({
  quillDark: 0x3b2a1e,
  quillUmber: 0x573f2c,
  quillIvory: 0xe6dac4,
  quillCream: 0xd1bfa2,
  quillTip: 0x261a12,
  faceBeige: 0xc9b08e,
  faceLight: 0xdcc7a8,
  faceShade: 0xa98d6b,
  bellyCream: 0xd7c4a6,
  bellyTan: 0xbfa684,
  earOuter: 0x8f7558,
  earInner: 0xc99c8c,
  noseBlack: 0x171414,
  eyeBlack: 0x0e0c0c,
  eyeIris: 0xf4c44a,
  eyeIrisRim: 0xe6b43c,
  eyeGlint: 0xf5f7fa,
  pawSkin: 0x9c7b67,
  pawPad: 0x6e5346,
  clawPale: 0xd8cdb8,
  tailBrown: 0x7a624c,
  gum: 0x2e2420,
  palate: 0xb86e78,
  tongue: 0xd4838c,
});

function furHash(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Plump rounded teardrop hedgehog trunk (-Z rear dome to +Z forehead skirt).
const trunkProfile = axialProfile([
  [-24, 15.0, 5.0, 4.8],
  [-20, 16.4, 11.2, 10.4],
  [-13, 17.6, 15.4, 13.6],
  [-4, 18.0, 16.2, 14.0],
  [5, 17.4, 15.2, 13.0],
  [12, 16.0, 12.2, 10.6],
  [17, 14.4, 9.0, 8.0],
]);

// Compact tucked neck with generous rear margin for loftSocketPlug.
const neckProfile = axialProfile([
  [4, 15.2, 9.4, 8.4],
  [9, 14.8, 9.2, 8.2],
  [14, 14.5, 8.8, 7.8],
  [19, 14.2, 8.4, 7.4],
]);

// Pointed soft hedgehog snout with slight upturned black nose tip (+Z).
const headProfile = axialProfile([
  [8, 14.2, 8.2, 7.4],
  [13, 14.4, 8.8, 7.8],
  [17, 14.4, 9.2, 8.0],
  [21, 13.4, 7.8, 6.8],
  [25, 12.2, 5.6, 5.0],
  [29, 11.8, 3.6, 3.2],
  [33, 12.4, 2.0, 1.9],
]);

function shadeHedgehogBody(x, y, z, v, u) {
  const n = furHash(x + 11, y + 23, z + 31);
  // Soft cream-beige underbelly below the quill skirt
  if (v < -0.26) {
    if (v < -0.58) return n > 0.55 ? PALETTE.bellyCream : PALETTE.bellyTan;
    return n > 0.45 ? PALETTE.faceBeige : PALETTE.bellyTan;
  }
  // Layered dark-umber / ivory banded quill base coat
  const band = (Math.floor(Math.abs(x) * 0.7 + y * 0.7 + z * 0.6) + (n > 0.5 ? 1 : 0)) % 4;
  if (band === 0) return PALETTE.quillIvory;
  if (band === 1) return PALETTE.quillDark;
  if (band === 2) return PALETTE.quillUmber;
  return n > 0.52 ? PALETTE.quillCream : PALETTE.quillDark;
}

function shadeHedgehogHead(x, y, z, v, u) {
  const n = furHash(x + 7, y + 13, z + 19);
  // Upturned glossy black sniffing nose
  if (z >= 31) return PALETTE.noseBlack;
  // Overhanging spiny brow cap on the upper forehead
  if (z <= 19 && v > 0.34) {
    return n > 0.48 ? PALETTE.quillIvory : PALETTE.quillDark;
  }
  // Soft masked shading around the eyes and snout bridge
  if (z >= 22 && z <= 27 && v > 0.25 && Math.abs(u) < 0.45) {
    return PALETTE.faceShade;
  }
  if (v < -0.25) return PALETTE.faceLight;
  return n > 0.58 ? PALETTE.faceLight : PALETTE.faceBeige;
}

function sculptQuillSpikes(draw, zStart, zEnd, stepZ, isFrontCap) {
  // Multi-clustered slightly backward-tilted banded voxel spines around the dorsal dome
  const angles = [-1.18, -0.82, -0.46, -0.14, 0.14, 0.46, 0.82, 1.18];
  for (let z = zStart; z <= zEnd; z += stepZ) {
    const s = trunkProfile(z);
    if (!s) continue;
    for (let ai = 0; ai < angles.length; ai++) {
      const ang = angles[ai] + ((Math.round(z) % 2 === 0 ? 1 : -1) * 0.07);
      const nx = Math.sin(ang);
      const ny = Math.cos(ang);
      const bx = nx * (s.rx - 0.6);
      const by = s.cy + ny * (s.ry - 0.6);
      const len = isFrontCap && z > 10 ? 2.6 : 3.8 + (furHash(Math.round(bx), Math.round(by), Math.round(z)) * 1.4);
      // Tilt backward (-Z) and slightly outward along the dome normal
      const dzDir = isFrontCap && z > 10 ? -0.35 : -0.68;
      for (let k = 0; k <= Math.ceil(len); k++) {
        const t = k / Math.max(1, len);
        const px = Math.round(bx + nx * k * 0.85);
        const py = Math.round(by + ny * k * 0.85);
        const pz = Math.round(z + dzDir * k);
        let color = PALETTE.quillDark;
        if (t > 0.78) color = PALETTE.quillTip;
        else if (t > 0.44) color = PALETTE.quillIvory;
        else if (t > 0.22) color = PALETTE.quillUmber;
        draw.point(px, py, pz, color);
        if (k <= 1) {
          draw.point(px, py, pz - 1, PALETTE.quillDark);
        }
      }
    }
  }
}

function sculptHedgehogPaw(draw, cx, cz) {
  // Tiny stubby plantigrade ankle and padded foot resting flat at y = 0..3
  __w17cSweep(draw.point, 
    [
      [cx, 4.2, cz, 2.0],
      [cx, 2.2, cz + 0.6, 2.1],
    ],
    PALETTE.pawSkin,
  );
  for (let y = 0; y <= 1; y++) {
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -2; dz <= 3; dz++) {
        if (Math.abs(dx) === 2 && (dz === -2 || dz === 3)) continue;
        draw.point(cx + dx, y, cz + dz, y === 0 ? PALETTE.pawPad : PALETTE.pawSkin);
      }
    }
  }
  // Tiny pale digging toes at front edge
  for (const dx of [-1, 0, 1]) {
    draw.point(cx + dx, 0, cz + 4, PALETTE.clawPale);
  }
}

function wrapHedgehogHandle(handle) {
  const baseAnimate = handle.animate.bind(handle);
  const baseBindMotion = handle.bindMotion.bind(handle);

  function applyCurlOverlay(joints, t) {
    if (!joints) return;
    const pulse = 0.5 + 0.5 * Math.sin(t * Math.PI * 2.2);
    if (joints.neck_0) joints.neck_0.rotation.x = 0.44 + pulse * 0.06;
    if (joints.head) joints.head.rotation.x = 0.52 + pulse * 0.08;
    if (joints.torso) joints.torso.rotation.x = 0.22 + pulse * 0.05;
    if (joints.pelvis) joints.pelvis.rotation.x = -0.18 - pulse * 0.04;
    for (const side of ['FL', 'FR', 'BL', 'BR']) {
      const upper = joints[`leg_${side}_upper`];
      const lower = joints[`leg_${side}_lower`];
      if (upper) upper.rotation.x = side.startsWith('F') ? -0.45 : 0.45;
      if (lower) lower.rotation.x = -0.55;
    }
  }

  handle.availableActions = availableActions;
  handle.groundOffsetY = 0;
  handle.animate = function animateHedgehog(t, clip = 'idle', params) {
    if (clip === 'curl') {
      const res = baseAnimate(t, 'sleep', params);
      applyCurlOverlay(handle.joints, t);
      return res;
    }
    return baseAnimate(t, clip, params);
  };
  handle.bindMotion = function bindHedgehogMotion(group, dna, instanceId) {
    const driver = baseBindMotion(group, dna, instanceId);
    const baseUpdate = driver.update.bind(driver);
    driver.update = function updateHedgehog(t, clip = 'idle', params) {
      if (clip === 'curl') {
        const res = baseUpdate(t, 'sleep', params);
        applyCurlOverlay(driver.handle?.joints, t);
        return res;
      }
      return baseUpdate(t, clip, params);
    };
    return driver;
  };
  return handle;
}

function _w8aOrig_buildVisual(ctx = {}) {
  const hinge = [0, 11, 21];
  const mouth = oralSculpt(headProfile, {
    hinge,
    lip: (z) => Math.round(11.4 - Math.max(0, z - 21) * 0.08),
    tip: 31,
    baleen: false,
    skin: shadeHedgehogHead,
    gum: PALETTE.gum,
    palate: PALETTE.palate,
    tongue: PALETTE.tongue,
  });

  const model = rig(ITEM_ID, VOXEL_SIZE_M, 'quadruped', ctx, {
    oral: mouth.meta,
    lodStep: 2,
    motionProfile,
    motionFit,
    availableActions: RIG_DECLARED_ACTIONS,
    limits: {
      torso: { rx: [-0.45, 0.50], ry: [-0.36, 0.36], rz: [-0.28, 0.28], bend: 0.75 },
      neck_0: { rx: [-0.65, 0.75], ry: [-0.52, 0.52], rz: [-0.35, 0.35], bend: 0.90 },
      head: { rx: [-0.65, 0.85], ry: [-0.58, 0.58], rz: [-0.38, 0.38], bend: 1.00 },
      leg_FL_lower: { rx: [-1.45, 0], ry: [-0.16, 0.16], rz: [-0.16, 0.16] },
      leg_FR_lower: { rx: [-1.45, 0], ry: [-0.16, 0.16], rz: [-0.16, 0.16] },
      leg_BL_lower: { rx: [-1.25, 0], ry: [-0.16, 0.16], rz: [-0.16, 0.16] },
      leg_BR_lower: { rx: [-1.25, 0], ry: [-0.16, 0.16], rz: [-0.16, 0.16] },
    },
  });
  const { part, eyeBox } = createEyeSculptor(model);

  // 1. Plump Spiny Rear Dome / Pelvis
  part('pelvis', 'root', [0, 15, -11], [-22, 4, -30], [22, 38, 4], (draw) => {
    draw.loft(trunkProfile, -24, 1, shadeHedgehogBody, { capStart: true, capEnd: true });
    sculptQuillSpikes(draw, -21, -2, 3, false);
  });

  // 2. Spiny Barrel Torso with Layered Banded Quill Mantle
  const torsoPlug = loftSocketPlug(trunkProfile, -2, -1, 0.24, 2);
  part('torso', 'pelvis', [0, 16, -2], [-22, 4, -10], [22, 39, 20], (draw) => {
    draw.loft(trunkProfile, -2, 17, shadeHedgehogBody);
    for (const sx of [-1, 1]) {
      __w17cSweep(draw.point, [
        [sx * 6.5, 26.5, 13.0, 2.2],
        [sx * 9.8, 25.0, 7.5, 2.7],
        [sx * 8.8, 23.0, 0.5, 2.3],
      ], PALETTE.quillDark);
    }
    torsoPlug.draw(draw.loft, PALETTE.quillDark);
    sculptQuillSpikes(draw, 0, 14, 3, true);
  });

  // 3. Tiny Stub Tail tucked beneath the Rear Quill Skirt
  part('tail_0', 'pelvis', [0, 11, -23], [-3, 8, -28], [3, 14, -21], (draw) => {
    __w17cSweep(draw.point, 
      [
        [0, 11.4, -22.5, 1.8],
        [0, 10.6, -25.0, 1.4],
        [0, 9.8, -26.8, 0.9],
      ],
      PALETTE.tailBrown,
    );
  });

  // 4. Short Tucked Neck (`neck_0`)
  const neck0Plug = loftSocketPlug(neckProfile, 14, -1, 0.36, 2);
  part('neck_0', 'torso', [0, 15, 14], [-11, 6, 7], [11, 24, 21], (draw) => {
    draw.loft(neckProfile, 12, 19, shadeHedgehogBody, { capStart: true, capEnd: true });
    neck0Plug.draw(draw.loft, PALETTE.faceShade);
  });

  // 5. Pointed Sniffing Head with Quill Brow Cap, Glossy Button Eyes, and Black Nose
  const isOralCol = (c) => c === PALETTE.gum || c === PALETTE.palate || c === PALETTE.tongue || c === mouth.meta.throat;
  const headPlug = loftSocketPlug(headProfile, 17, -1, 0.40, 2);
  part('head', 'neck_0', [0, 15, 17], [-11, 6, 10], [11, 26, 35], (draw) => {
    draw.loft(headProfile, 14, 33, (x, y, z, v, u, depth) => {
      if (z === 28 && Math.abs(x) <= 2) {
        const ax = Math.abs(x);
        const yRoof = ax === 0 ? 13 : ax === 1 ? 11 : 10;
        if (y < yRoof) return null;
        if (ax === 0 && y === yRoof) return PALETTE.palate;
        return shadeHedgehogHead(x, y, z, v, u);
      }
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      return isOralCol(c) ? shadeHedgehogHead(x, y, z, v, u) : c;
    });
    // Sealed interior throat bulkhead at z = 22 wrapped in exterior face fur
    for (let y = 9; y <= 13; y++) {
      for (let x = -2; x <= 2; x++) draw.point(x, y, 22, mouth.meta.throat);
      draw.point(-3, y, 22, PALETTE.faceBeige);
      draw.point(3, y, 22, PALETTE.faceBeige);
    }
    for (let x = -2; x <= 2; x++) {
      draw.point(x, 8, 22, PALETTE.faceShade);
      draw.point(x, 14, 22, PALETTE.faceBeige);
    }
    for (const sx of [-2, 2]) draw.point(sx, 10, 28, PALETTE.faceBeige);
    for (const sx of [-1, 1]) draw.point(sx, 11, 28, PALETTE.faceBeige);
    draw.point(0, 13, 28, PALETTE.palate);
    draw.point(0, 14, 28, PALETTE.faceBeige);
    headPlug.draw(draw.loft, PALETTE.faceBeige);
    mouth.dentition({ point: draw.point }, true);
    // Subtle overhanging brow quills on the forehead crown
    for (let dx = -5; dx <= 5; dx += 2) {
      draw.point(dx, 22, 16, PALETTE.quillDark);
      draw.point(dx, 23, 15, PALETTE.quillIvory);
      draw.point(dx, 23, 14, PALETTE.quillTip);
    }
    // Luminous Option B amber-ringed button eyes (`eye_cornea`) with soft orbital lids (`eyelid_skin`)
    for (const s of [-1, 1]) {
      eyeBox(s * 6, 17, 21, s * 7, 18, 24, PALETTE.faceBeige, 'eyelid_skin');
      eyeBox(s * 6, 14, 21, s * 7, 14, 24, PALETTE.faceShade, 'eyelid_skin');
      eyeBox(s * 6, 15, 21, s * 7, 16, 23, (x, y, z) => {
        if (y === 16 && z === 23) return PALETTE.eyeGlint;
        if (y === 15 && z === 22) return PALETTE.eyeBlack;
        return y === 16 ? PALETTE.eyeIris : PALETTE.eyeIrisRim;
      }, 'eye_cornea');
    }
  });

  // 6. Articulated Nibbling Lower Jaw with Condyle Plug and Tongue
  part('jaw', 'head', hinge, [-7, 6, 18], [7, 14, 32], (draw) => {
    // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
    __w17cSweep(draw.point, [[-2.438, 11, 21, 3], [2.438, 11, 21, 3]], PALETTE.faceShade);
    draw.loft(headProfile, 20, 31, (x, y, z, v, u, depth) => {
      if (z === 28 && Math.abs(x) <= 2) {
        const ax = Math.abs(x);
        const yTop = ax === 2 ? 11 : 9;
        if (y > yTop) return null;
        if (ax === 0 && y === 9) return PALETTE.tongue;
        return y <= 8 ? PALETTE.faceShade : PALETTE.faceBeige;
      }
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      return isOralCol(c) ? PALETTE.faceShade : c;
    });
    for (let x = -2; x <= 2; x++) {
      draw.point(x, 8, 28, PALETTE.faceShade);
    }
    for (const sx of [-2, 2]) {
      for (let y = 9; y <= 11; y++) draw.point(sx, y, 28, PALETTE.faceBeige);
    }
    for (const sx of [-1, 1]) draw.point(sx, 9, 28, PALETTE.faceBeige);
    draw.point(0, 9, 28, PALETTE.tongue);
    for (let x = -1; x <= 1; x++) {
      draw.point(x, 8, 29, PALETTE.faceShade);
      draw.point(x, 9, 29, PALETTE.faceBeige);
    }
    mouth.dentition({ point: draw.point }, false);
  });

  // 7 & 8. Small Rounded Hedgehog Ears (`ear_L`, `ear_R`)
  for (const [name, s] of [['ear_L', -1], ['ear_R', 1]]) {
    const xLo = s < 0 ? -13 : 5;
    const xHi = s < 0 ? -5 : 13;
    part(name, 'head', [s * 7, 19, 18], [xLo, 17, 15], [xHi, 24, 21], (draw) => {
      __w17cSweep(draw.point, 
        [
          [s * 7.2, 18.8, 18.0, 2.0],
          [s * 9.4, 20.8, 18.0, 1.9],
          [s * 10.6, 21.8, 18.0, 1.3],
        ],
        PALETTE.earOuter,
      );
      draw.point(s * 9, 20, 19, PALETTE.earInner);
      draw.point(s * 10, 21, 19, PALETTE.earInner);
    });
  }

  // 9-14. Short Forelegs: Upper -> Lower (y >= 4) -> Padded Paw (y = 0)
  for (const [sideTag, s] of [['FL', -1], ['FR', 1]]) {
    const cx = s * 9;
    const cz = 8;
    const upperName = `leg_${sideTag}_upper`;
    const lowerName = `leg_${sideTag}_lower`;
    const pawName = `paw_${sideTag}`;

    part(upperName, 'torso', [cx, 11, cz], [cx - 4, 6, cz - 4], [cx + 4, 15, cz + 4], (draw) => {
      __w17cSweep(draw.point, 
        [
          [cx - s * 0.8, 12.6, cz, 3.0],
          [cx, 9.4, cz, 2.6],
          [cx, 7.2, cz, 2.3],
        ],
        PALETTE.bellyTan,
      );
    });

    // Lower foreleg ends cleanly above ankle y >= 4 so distal bone never clips ground
    part(lowerName, upperName, [cx, 7, cz], [cx - 4, 4, cz - 4], [cx + 4, 9, cz + 4], (draw) => {
      __w17cSweep(draw.point, 
        [
          [cx, 8.0, cz, 2.2],
          [cx, 5.0, cz, 2.0],
        ],
        PALETTE.pawSkin,
      );
    });

    part(pawName, lowerName, [cx, 3, cz], [cx - 4, 0, cz - 4], [cx + 4, 6, cz + 6], (draw) => {
      sculptHedgehogPaw(draw, cx, cz);
    });
  }

  // 15-20. Short Hindlegs: Upper -> Lower (y >= 4) -> Padded Paw (y = 0)
  for (const [sideTag, s] of [['BL', -1], ['BR', 1]]) {
    const cx = s * 9;
    const hipZ = -12;
    const pawZ = -13;
    const upperName = `leg_${sideTag}_upper`;
    const lowerName = `leg_${sideTag}_lower`;
    const pawName = `paw_${sideTag}`;

    part(upperName, 'pelvis', [cx, 11, hipZ], [cx - 4, 6, pawZ - 4], [cx + 4, 15, hipZ + 4], (draw) => {
      __w17cSweep(draw.point, 
        [
          [cx - s * 0.8, 12.6, hipZ, 3.2],
          [cx, 9.4, hipZ - 0.5, 2.6],
          [cx, 7.2, pawZ, 2.3],
        ],
        PALETTE.bellyTan,
      );
    });

    // Lower hindleg ends cleanly above ankle y >= 4 so distal bone never clips ground
    part(lowerName, upperName, [cx, 7, pawZ], [cx - 4, 4, pawZ - 4], [cx + 4, 9, pawZ + 4], (draw) => {
      __w17cSweep(draw.point, 
        [
          [cx, 8.0, pawZ, 2.2],
          [cx, 5.0, pawZ, 2.0],
        ],
        PALETTE.pawSkin,
      );
    });

    part(pawName, lowerName, [cx, 3, pawZ], [cx - 4, 0, pawZ - 4], [cx + 4, 6, pawZ + 6], (draw) => {
      sculptHedgehogPaw(draw, cx, pawZ);
    });
  }

  const handle = model.complete();
  if (ctx.scope?.onDispose) {
    const dispose = handle.dispose.bind(handle);
    const cancel = ctx.scope.onDispose(dispose);
    handle.dispose = () => {
      cancel?.();
      dispose();
    };
  }
  return wrapHedgehogHandle(handle);
}

function _w8aOrig_build(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.14, y: 0, z: -0.20 }),
  max: Object.freeze({ x: 0.14, y: 0.24, z: 0.20 }),
});

const DEFAULT_COLLIDER = Object.freeze({
  type: 'capsule',
  radius: 0.14,
  height: 0.24,
  center: Object.freeze({ x: 0, y: 0.12, z: 0 }),
});

function _w8aOrig_createInstance() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ITEM_ID,
    name: '灌丛刺猬',
    nameEn: 'Thicket Hedgehog',
    lore: '活跃于林缘灌木与落叶堆间的小型食虫哺乳动物，圆润身躯披覆深褐与象牙白环纹棘刺披风，尖翘小黑鼻不时轻嗅觅食，受惊时迅速蜷身竖起浑身棘刺自保。',
    icon: `icon_${ITEM_ID}`,
    tags: ['fauna', 'small_fauna', 'terrestrial', 'hedgehog', 'thicket', 'insectivore'],
    rigCategory: 'quadruped',
    sizeTier: 'small_fauna',
    bodySizeM: 0.38,
    voxelSize: VOXEL_SIZE_M,
    habitatMedium: 'terrestrial',
    dietType: 'omnivore',
    enforcePlainNaming: true,
  });
}

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  id: ITEM_ID,
  i18nKey: `pack.fauna.${ITEM_ID}.name`,
  i18nLoreKey: `pack.fauna.${ITEM_ID}.lore`,
  name: '灌丛刺猬',
  nameEn: 'Thicket Hedgehog',
  lore: '活跃于林缘灌木与落叶堆间的小型食虫哺乳动物，圆润身躯披覆深褐与象牙白环纹棘刺披风，尖翘小黑鼻不时轻嗅觅食，受惊时迅速蜷身竖起浑身棘刺自保。',
  category: 'fauna',
  domain: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'small_fauna',
    'terrestrial',
    'hedgehog',
    'thicket',
    'plantigrade',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: Object.freeze([DEFAULT_COLLIDER]),
  eyeSockets: EYE_SOCKETS,
  motionProfile,
  motionFit,
  availableActions,
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'small_fauna',
    bodySizeM: 0.38,
    withersHeightM: 0.22,
    shoulderHeightM: 0.22,
    voxelSizeMeters: VOXEL_SIZE_M,
    plainNamingVerified: true,
    animateStates: availableActions,
  }),
  createInstance,
  buildVisual,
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

function _i6w13SemPick(rgb, pal, fallback) {
  const r = (rgb >>> 16) & 255, g = (rgb >>> 8) & 255, b = rgb & 255;
  let best = fallback, bestD = 1e12;
  for (let i = 0; i < pal.length; i += 2) {
    const h = pal[i];
    const dr = r - ((h >>> 16) & 255);
    const dg = g - ((h >>> 8) & 255);
    const db = b - (h & 255);
    const d = dr * dr + dg * dg + db * db;
    if (d < bestD) { bestD = d; best = pal[i + 1]; }
  }
  return best;
}
