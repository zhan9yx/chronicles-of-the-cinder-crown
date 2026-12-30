import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, sculptor, loftSocketPlug, loftAnatomical, sweepTransportTube, coatFlowRelief } from '../../../../core/creature_motion/AnatomyLoft.js';

// AnatomyLoft v2 parallel-transport & superellipse helpers (Wave-13A)
function __w13aSweep(point, nodes, color, mat) {
  const pts = nodes.map(([x, y, z, r]) => ({
    x, y, z, rx: r, ryTop: r * 1.02, ryBot: r * 0.99, p: 2.24,
  }));
  return sweepTransportTube(point, pts, mat !== undefined ? () => ({ color, mat }) : () => color, { capStart: true, capEnd: true });
}
function __w13aLoft(point, profile, start, end, shade) {
  return loftAnatomical(point, (z) => {
    const [cy, rx, ry] = profile(z);
    return {
      z, cy, rx, ry, ryTop: ry, ryBot: ry,
      p: 2.24, dorsalKeel: 0.06, ventralKeel: 0.09,
      flankFlat: 0.15, pearBias: 0.09, croupGroove: 0.03,
    };
  }, start, end, (x, y, z, vN, uN, info) => shade(x, y, z, vN, uN, info.depthBottom), {
    relief: (x, y, z) => coatFlowRelief(x, y, z, 0.12, 0.27, 14),
  });
}
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import { CANONICAL_COORDINATES, CANONICAL_UNITS, CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { TameablePetArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "wolf_canid",
  archetype: "digitigrade_predator",
  intelligenceTier: "Medium",
  dignityTier: "WildPredator",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.01,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#4a3a2c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.25,
      eyeGlowHex: "#f2b434",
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
        -0.05,
        0.01,
        0.05
      ],
      "max": [
        -0.04,
        0.04,
        0.09
      ]
    },
    "center": [
      -0.045,
      0.025,
      0.07
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.01,
    "pupilShape": "Round",
    "irisHex": "#f2b434",
    "eyelidHex": "#8d5a34",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f2b434",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.05,
        0.01,
        0.05
      ],
      "max": [
        0.06,
        0.04,
        0.09
      ]
    },
    "center": [
      0.055,
      0.025,
      0.07
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.01,
    "pupilShape": "Round",
    "irisHex": "#f2b434",
    "eyelidHex": "#8d5a34",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f2b434",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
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


export const ASSET_ID = 'c6_mnt_short_leg_hound';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c6_wow_mounts_caravans_companions';
export const VOXEL_SIZE = 0.01;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack_pounce',
  'roar',
  'attack',
  'special',
  'prowl',
  'backstep',
  'attack_bite',
  'hit_flinch',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.18,
  moodTint: Object.freeze([0.48, 0.27, 0.12]),
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.05, 0.01, 0.05], max: [-0.04, 0.04, 0.09] }, center: [-0.045, 0.025, 0.07], facing: [-1, 0, 0], voxelSize: 0.01, pupilShape: 'Round', irisHex: '#7a441e', eyelidHex: '#8d5a34', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.05, 0.01, 0.05], max: [0.06, 0.04, 0.09] }, center: [0.055, 0.025, 0.07], facing: [1, 0, 0], voxelSize: 0.01, pupilShape: 'Round', irisHex: '#7a441e', eyelidHex: '#8d5a34', nocturnal: true },
]);

export const INTELLIGENCE_TIER = 'Medium';
export const ATTACK_STYLE = 'canid_lunge_bite';
export const EMERGENT_ACTIONS = Object.freeze(['doze', 'sleep', 'flee_panic']);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  hearing: 'hound',
  idle: 'prowl',
  strideHz: 1.95,
  sway: 0.036,
  stanceRoll: 0.022,
  bob: 0.014,
  headBob: 0.035,
  earTwitch: 0.34,
  jawOpen: 0.38,
  anatomicalPreset: 'canid',
  eyeProfile: EYE_PROFILE,
  intelligenceTier: INTELLIGENCE_TIER,
  attackStyle: ATTACK_STYLE,
  emergentActions: EMERGENT_ACTIONS,
  availableActions: AVAILABLE_ACTIONS,
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'canid',
  bendSign: Object.freeze({ FL: 1, FR: 1, BL: -1, BR: -1 }),
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'paw_FL']),
      at: Object.freeze([0, -3 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'paw_FR']),
      at: Object.freeze([0, -3 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'paw_BL']),
      at: Object.freeze([0, -3 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'paw_BR']),
      at: Object.freeze([0, -3 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'pet_head',
      bone: 'head',
      at: Object.freeze([0, 8 * VOXEL_SIZE, 2 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'nose_tip',
      bone: 'head',
      at: Object.freeze([0, 1 * VOXEL_SIZE, 17 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

const PAL = Object.freeze({
  tanMain: 0xb87638,
  tanLight: 0xd69a5c,
  tanShade: 0x945a28,
  mantleDark: 0x3b281c,
  mantleMid: 0x543927,
  white: 0xf4ede2,
  whiteShade: 0xd9cfc0,
  earOuter: 0x5a3820,
  earDark: 0x412715,
  earInner: 0x915e46,
  nose: 0x1d1816,
  eyeDark: 0x261710,
  eyeIris: 0xf2b434,
  sclera: 0xf7f2e8,
  gum: 0x2e2420,
  palate: 0x803743,
  tongue: 0xd97380,
  collarRed: 0x8f2924,
  brassBright: 0xdeb04a,
  brassDark: 0xa67b26,
  bagBody: 0x6f4324,
  bagShade: 0x533018,
  bagFlap: 0x8e5b36,
  bagStitch: 0xb5865a,
  strapDark: 0x362113,
  pawPad: 0x2f2520,
  claw: 0x3b332c,
});

function hash3(x, y, z) {
  const n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  const m = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((m ^ (m >>> 16)) >>> 0) / 4294967295;
}

function furShade(x, y, z, ny = 0, nx = 0) {
  const n = hash3(x, y, z);
  // Dark espresso saddleback mantle along upper spine
  if (ny > 0.42 && Math.abs(nx) < 0.72 && z > -21 && z < 16) {
    return n > 0.68 ? PAL.mantleMid : PAL.mantleDark;
  }
  // Creamy white chest blaze and underside
  if (ny < -0.42 || (z > 10 && ny < 0.05 && Math.abs(nx) < 0.55)) {
    return n > 0.65 ? PAL.whiteShade : PAL.white;
  }
  return n > 0.68 ? PAL.tanLight : n < 0.24 ? PAL.tanShade : PAL.tanMain;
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
  // Long, low-slung barrel-chested hound body continuing smoothly into neck (z = -25..24)
  const body = axialProfile([
    [-25, 20.0, 4.2, 4.4],
    [-21, 20.4, 7.6, 7.0],
    [-16, 20.2, 9.2, 8.2],
    [-10, 19.6, 9.4, 8.4],
    [-2, 19.2, 9.8, 8.8],
    [6, 19.8, 10.2, 9.2],
    [13, 21.4, 9.2, 8.6],
    [17, 23.6, 7.0, 6.8],
    [21, 26.8, 6.0, 5.8],
    [24, 29.0, 5.6, 5.4],
  ]);

  // Hound cranium tapering cleanly into tracking muzzle along +Z (z = 16..39)
  const head = axialProfile([
    [13, 26.8, 5.2, 4.8],
    [16, 28.0, 5.6, 5.2],
    [20, 30.2, 7.2, 6.6],
    [24, 30.6, 7.8, 7.0],
    [28, 29.6, 6.6, 5.8],
    [32, 28.2, 4.8, 4.4],
    [36, 27.6, 3.8, 3.6],
    [39, 27.4, 2.6, 2.6],
  ]);

  // Perky upward-curved hound tail (z = -35..-20)
  const tail = axialProfile([
    [-35, 34.0, 1.5, 1.5],
    [-32, 31.4, 2.2, 2.2],
    [-28, 27.4, 2.8, 2.8],
    [-24, 23.6, 3.2, 3.2],
    [-20, 21.2, 3.6, 3.6],
    [-15, 20.4, 4.0, 4.0],
  ]);

  return { body, head, tail };
}

function buildShortLegHoundRig(id = ASSET_ID, ctx = {}) {
  const { body, head, tail } = buildProfiles();
  const lodStep = ctx.lodLevel >= 1 ? 2 : 1;

  const mouth = oralSculpt(head, {
    hinge: [0, 26, 25],
    lip: (z) => 26.2 + 0.04 * (z - 25),
    tip: 38,
    skin: (x, y, z, ny, nx) => {
      if (z >= 36 && ny > 0.1 && Math.abs(nx) < 0.65) return PAL.nose;
      if (z >= 29 && ny < 0.15) return PAL.white;
      return furShade(x, y, z, ny, nx);
    },
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const plugTorsoNeck = loftSocketPlug(body, 15, -1, 0.42, 3);
  const plugNeckHead = loftSocketPlug(head, 22, -1, 0.4, 3);
  const plugTorsoTail = loftSocketPlug(tail, -22, 1, 0.42, 3);

  const kernel = rig(id, VOXEL_SIZE, 'quadruped', ctx, {
    oral: mouth.meta,
    motionFit: MOTION_FIT,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
  });

  const _pbrOrigBone = kernel.bone.bind(kernel);
const _i6w14HoundLut = new Map([
  [PAL.tanMain, 'fur'],
  [PAL.tanLight, 'fur'],
  [PAL.tanShade, 'fur'],
  [PAL.mantleDark, 'fur'],
  [PAL.mantleMid, 'fur'],
  [PAL.white, 'fur'],
  [PAL.whiteShade, 'fur'],
  [PAL.earOuter, 'fur'],
  [PAL.earDark, 'fur'],
  [PAL.earInner, 'skin_living'],
  [PAL.nose, 'skin_living'],
  [PAL.gum, 'skin_living'],
  [PAL.palate, 'skin_living'],
  [PAL.tongue, 'skin_living'],
  [PAL.collarRed, 'fabric'],
  [PAL.brassBright, 'brass'],
  [PAL.brassDark, 'brass'],
  [PAL.bagBody, 'fur'],
  [PAL.bagShade, 'fur'],
  [PAL.bagFlap, 'fur'],
  [PAL.bagStitch, 'fabric'],
  [PAL.strapDark, 'fur'],
  [PAL.pawPad, 'skin_living'],
  [PAL.claw, 'plaster'],
]);
const _pbrClassify = (_name, rgb, curKey) => _i6w14HoundLut.get(rgb) || curKey || 'fur';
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
        const _curSlot = _v >>> 24;
        if (!_v || _curSlot === 0) continue;
        const _curKey = grid.materialKeys[_curSlot - 1];
        if (_curKey === 'eye_cornea' || _curKey === 'eyelid_skin') continue;
        const _rgb = _v & 0x00ffffff;
        const _key = _pbrClassify(_nm, _rgb, _curKey);
        if (_key && _key !== _curKey) {
          const _slot = grid._resolveMatId(_key);
          _cells[_i] = ((_slot & 255) << 24) | _rgb;
        }
      }
    }
    return _out;
  });
};
kernel.bone = _pbrBone;
  const part = sculptor(kernel);

  // 1. TORSO (long low-slung hound trunk + tightly fitted twin leather pack pouches with flap, straps & brass buckles)
  part('torso', 'root', [0, 19, 0], [-18, 9, -27], [18, 31, 18], (draw) => {
    __w13aLoft(draw.point, body, -25, 16, (x, y, z, ny, nx) => {
      // Leather belly girth & chest harness straps hugging torso tightly
      if ((Math.abs(z - 4) <= 1 || Math.abs(z + 8) <= 1) && y <= 27) {
        return Math.abs(x) <= 1 && y < 13 ? PAL.brassBright : PAL.strapDark;
      }
      // Leather pack-bridge pad across upper back (thin harness pad, NOT a rideable saddle/seat)
      if (z >= -11 && z <= 6 && ny > 0.72) {
        return z === -11 || z === 6 ? PAL.strapDark : PAL.bagShade;
      }
      return furShade(x, y, z, ny, nx);
    });

    // Twin fitted leather pack pouches hugging left & right ribcage flanks (z = -12..+5, y = 13..26)
    for (const side of [-1, 1]) {
      const innerX = side * 9;
      const outerX = side * 15;
      const minX = Math.min(innerX, outerX);
      const maxX = Math.max(innerX, outerX);

      // Main curved leather pouch body
      fillBox(draw, minX, 13, -11, maxX, 24, 4, (x, y, z) => {
        // Round pouch corners softly
        const edgeZ = z === -11 || z === 4;
        const edgeY = y === 13 || y === 24;
        if (edgeZ && edgeY) return null;
        if (x === outerX && (edgeZ || edgeY)) return null;

        // Vertical cinch straps wrapping each pouch
        if (Math.abs(z + 7) <= 0 || Math.abs(z - 0) <= 0) {
          // Gleaming brass buckles centered on the outer face of each cinch strap
          if (Math.abs(x - outerX) <= 1 && y >= 17 && y <= 19) {
            return y === 18 && x === outerX ? PAL.brassBright : PAL.brassDark;
          }
          return PAL.strapDark;
        }

        // Stitched leather flap lid covering upper half of pouch (y = 20..24)
        if (y >= 20) {
          if (y === 20 && x === outerX) return PAL.bagStitch;
          return hash3(x, y, z) > 0.7 ? PAL.bagStitch : PAL.bagFlap;
        }
        return hash3(x, y, z) > 0.75 ? PAL.bagShade : PAL.bagBody;
      });

      // Raised outer flap overhang & brass buckle pin
      fillBox(draw, outerX + side, 20, -10, outerX + side, 24, 3, (x, y, z) => {
        if (y === 20 && (z === -10 || z === 3)) return null;
        if (z === -7 || z === 0) return PAL.strapDark;
        return y === 20 ? PAL.bagStitch : PAL.bagFlap;
      });
      // Brass buckle studs standing proud on outer strap
      for (const bz of [-7, 0]) {
        draw.point(outerX + side, 18, bz, PAL.brassBright);
        draw.point(outerX + side, 19, bz, PAL.brassDark);
      }
    }
  });

  // 2. NECK_0 (alert muscular neck + crimson leather collar & brass tag)
  part('neck_0', 'torso', [0, 23, 15], [-9, 16, 10], [9, 34, 25], (draw) => {
    plugTorsoNeck.draw(draw.loft, PAL.tanShade);
    __w13aLoft(draw.point, body, 14, 24, (x, y, z, ny, nx) => {
      // Red leather collar band around neck
      if (z >= 17 && z <= 20 && Math.abs(y - (24 + (z - 17) * 0.8)) <= 4.8) {
        if (z >= 18 && z <= 19) return PAL.collarRed;
      }
      return furShade(x, y, z, ny, nx);
    });
    // Hanging brass collar tag beneath throat
    fillBox(draw, -1, 18, 19, 1, 20, 21, PAL.brassBright);
  });


function sculptBoneWithMat(rigHandle, name, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  rigHandle.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const clear = (x, y, z) => {
      if (typeof g.clear === 'function') g.clear(x - a, y - b, z - c);
      else g.set(x - a, y - b, z - c, 0);
    };
    const point = (x, y, z, color, mat = 1) => {
      if (color != null) g.set(x - a, y - b, z - c, color, mat);
    };
    const __legacySweep = (nodes, color, mat = 1) => {
      g.sculptTaperedSpine(
        nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
        { color, material: mat, stepsPerSeg: 44 },
      );
    };
    const loft = (profile, from, to, colorFn, mat = 1) => {
      const z0 = Math.min(from, to);
      const z1 = Math.max(from, to);
      for (let z = z0; z <= z1; z++) {
        const [cy, rx, ry] = profile(z);
        const m = Math.ceil(rx);
        const n = Math.ceil(ry);
        for (let dy = -n; dy <= n; dy++) {
          for (let dx = -m; dx <= m; dx++) {
            const x = dx;
            const y = Math.round(cy) + dy;
            const d = Math.hypot(dx / Math.max(0.5, rx), dy / Math.max(0.5, ry));
            if (d > 1) continue;
            const res = typeof colorFn === 'function' ? colorFn(x, y, z, dy / Math.max(0.5, ry), dx / Math.max(0.5, rx), 1 - d) : colorFn;
            if (res == null) continue;
            if (Array.isArray(res)) g.set(x - a, y - b, z - c, res[0], res[1] ?? mat);
            else g.set(x - a, y - b, z - c, res, mat);
          }
        }
      }
    };
    draw({ point, sweepLegacy: __legacySweep, loft, clear });
  });
}

  // 3. HEAD (continuous loft with oralSculpt upper cavity, tracking nose, Option B living eyes, pet_head crown)
  sculptBoneWithMat(kernel, 'head', 'neck_0', [0, 29, 22], [-10, 22, 15], [10, 38, 40], (draw) => {
    plugNeckHead.draw(draw.loft, PAL.tanShade);
    const isOralHnd = (c) => c === PAL.gum || c === PAL.palate || c === PAL.tongue || c === mouth.meta.throat;
    __w13aLoft(draw.point, head, 19, 39, (x, y, z, ny, nx, depth) => {
      const c = mouth.upper(x, y, z, ny, nx, depth);
      if (c == null) return null;
      if (isOralHnd(c) && (Math.abs(nx) >= 0.55 || z >= 36)) {
        if (z >= 36 && ny > 0.1 && Math.abs(nx) < 0.65) return PAL.nose;
        if (z >= 29 && ny < 0.15) return PAL.white;
        return furShade(x, y, z, ny, nx);
      }
      return c;
    });
    // Sculpted recessed interior palate dome at z=29..34, x=-1..1 (sealed behind outer muzzle & lips)
    for (let z = 29; z <= 34; z++) {
      const lipZ = Math.round(26.2 + 0.04 * (z - 25));
      for (let x = -1; x <= 1; x++) {
        draw.clear(x, lipZ, z);
        draw.clear(x, lipZ + 1, z);
        draw.point(x, lipZ + 2, z, PAL.palate);
      }
    }
    mouth.dentition(draw, true);

    // Wet sculpted nose leather at snout tip
    fillEllipsoid(draw, 0, 28, 38, 2.4, 1.9, 1.9, PAL.nose);

    // Option B micro-recessed hound eyes (eye_cornea) + sliding upper eyelid shutter (eyelid_skin) + brow ridge
    for (const side of [-1, 1]) {
      for (let z = 27; z <= 30; z++) {
        for (let y = 30; y <= 32; y++) {
          draw.clear(side * 6, y, z);
          draw.point(side * 4, y, z, PAL.eyeDark, 1);
          const col = (z === 30 && y === 31) ? PAL.sclera : (z === 29 && y === 31) ? PAL.eyeDark : PAL.eyeIris;
          draw.point(side * 5, y, z, col, 'eye_cornea');
        }
        draw.point(side * 5, 33, z, PAL.tanLight, 'eyelid_skin');
        draw.point(side * 6, 33, z, PAL.tanLight, 'eyelid_skin');
      }
      for (let z = 28; z <= 30; z++) {
        draw.point(side * 5, 34, z, PAL.tanShade, 1);
      }
    }
  });

  // 4. JAW (independent articulated lower jaw with recessed tongue trough + sealed white chin)
  part('jaw', 'head', [0, 26, 25], [-7, 21, 23], [7, 29, 39], (draw) => {
    const isOralHndJaw = (c) => c === PAL.gum || c === PAL.palate || c === PAL.tongue || c === mouth.meta.throat;
    __w13aLoft(draw.point, head, 24, 38, (x, y, z, ny, nx, depth) => {
      const lipZ = Math.round(26.2 + 0.04 * (z - 25));
      if (y < lipZ && (Math.abs(nx) >= 0.55 || z >= 36)) return PAL.white;
      if (z >= 29 && z <= 35 && Math.abs(x) <= 2 && y < lipZ) {
        if (Math.abs(x) <= 1) {
          if (y > lipZ - 3) return null;
          if (y === lipZ - 3) return PAL.tongue;
          return PAL.white;
        }
        return PAL.white;
      }
      const c = mouth.lower(x, y, z, ny, nx, depth);
      if (c == null) return null;
      if (isOralHndJaw(c) && (Math.abs(nx) >= 0.55 || z >= 36)) return PAL.white;
      return c;
    });
    for (let z = 29; z <= 35; z++) {
      const lipZ = Math.round(26.2 + 0.04 * (z - 25));
      for (let x = -1; x <= 1; x++) {
        draw.point(x, lipZ - 3, z, PAL.tongue);
        draw.point(x, lipZ - 4, z, PAL.white);
      }
      for (const s of [-2, 2]) {
        for (let y = lipZ - 4; y <= lipZ - 1; y++) {
          draw.point(s, y, z, PAL.white);
        }
      }
    }
    // Solid front white chin wall at z=36..38 hiding internal tongue trough when jaw is closed
    for (let z = 36; z <= 38; z++) {
      const lipZ = Math.round(26.2 + 0.04 * (z - 25));
      const hw = z === 36 ? 2 : 1;
      for (let x = -hw; x <= hw; x++) {
        for (let y = lipZ - 4; y <= lipZ - 1; y++) {
          draw.point(x, y, z, PAL.white);
        }
      }
    }
    mouth.dentition(draw, false);
  });

  // 5. EARS (ear_L and ear_R: independent velvety hound ears for hearing: 'hound' alert twitching)
  for (const side of [-1, 1]) {
    const earName = side < 0 ? 'ear_L' : 'ear_R';
    const px = side * 7;
    const minX = Math.min(px, side * 12) - 1;
    const maxX = Math.max(px, side * 12) + 1;

    part(earName, 'head', [px, 34, 22], [minX, 20, 17], [maxX, 37, 27], (draw) => {
      // Ear flap curving out from temple and hanging softly down beside cheek
      for (let y = 22; y <= 35; y++) {
        const ty = (y - 22) / 13;
        const cx = side * (8.2 + Math.sin(ty * Math.PI) * 2.4);
        const halfZ = 2.0 + Math.sin(ty * Math.PI * 0.85) * 1.8;
        for (let dz = -Math.ceil(halfZ); dz <= Math.ceil(halfZ); dz++) {
          const z = Math.round(22 + dz);
          for (let dx = -1; dx <= 1; dx++) {
            const x = Math.round(cx + dx);
            const isInner = dx * side < 0 && y > 24 && y < 33;
            draw.point(x, y, z, isInner ? PAL.earInner : y < 25 ? PAL.earDark : PAL.earOuter);
          }
        }
      }
    });
  }

  // 6. TAIL (tail_0 -> tail_1 continuous loft with white tip)
  part('tail_0', 'torso', [0, 22, -22], [-5, 18, -31], [5, 31, -18], (draw) => {
    plugTorsoTail.draw(draw.loft, PAL.mantleDark);
    __w13aLoft(draw.point, tail, -29, -20, (x, y, z, ny) => (ny > 0.2 ? PAL.mantleDark : PAL.tanMain));
  });

  part('tail_1', 'tail_0', [0, 29, -29], [-4, 26, -36], [4, 36, -27], (draw) => {
    __w13aLoft(draw.point, tail, -35, -28, (x, y, z) => (z <= -32 ? PAL.white : PAL.tanLight));
  });

  // 7. FOUR SHORT GROUNDED LEGS & PAWS (leg_{FL,FR,BL,BR}_upper -> lower -> paw_{FL,FR,BL,BR})
  const limbs = [
    { id: 'FL', side: -1, hipZ: 12, kneeZ: 12, ankleZ: 13, isFront: true },
    { id: 'FR', side: 1, hipZ: 12, kneeZ: 12, ankleZ: 13, isFront: true },
    { id: 'BL', side: -1, hipZ: -16, kneeZ: -18, ankleZ: -16, isFront: false },
    { id: 'BR', side: 1, hipZ: -16, kneeZ: -18, ankleZ: -16, isFront: false },
  ];

  for (const l of limbs) {
    const lx = l.side * 7;
    const hipY = l.isFront ? 15 : 16;
    const kneeY = l.isFront ? 8 : 9;

    part(
      `leg_${l.id}_upper`,
      'torso',
      [lx, hipY, l.hipZ],
      [lx - 4, kneeY - 2, Math.min(l.hipZ, l.kneeZ) - 4],
      [lx + 4, hipY + 4, Math.max(l.hipZ, l.kneeZ) + 4],
      (draw) => {
        __w13aSweep(draw.point, 
          [
            [lx, hipY + 1, l.hipZ, l.isFront ? 3.2 : 3.6],
            [lx, kneeY, l.kneeZ, 2.5],
          ],
          PAL.tanMain,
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
        __w13aSweep(draw.point, 
          [
            [lx, kneeY, l.kneeZ, 2.4],
            [lx, 3, l.ankleZ, 2.1],
          ],
          PAL.tanLight,
        );
      },
    );

    // Padded hound paw flat on exact y === 0
    part(
      `paw_${l.id}`,
      `leg_${l.id}_lower`,
      [lx, 3, l.ankleZ],
      [lx - 4, 0, l.ankleZ - 3],
      [lx + 4, 5, l.ankleZ + 6],
      (draw) => {
        fillBox(draw, lx - 2, 0, l.ankleZ - 2, lx + 2, 3, l.ankleZ + 3, (x, y, z) => {
          if (y === 0) return PAL.pawPad;
          return z >= l.ankleZ + 1 ? PAL.white : PAL.tanLight;
        });
        // Claws & white toes touching y = 0..1
        for (const tx of [-2, 0, 2]) {
          draw.point(lx + tx, 0, l.ankleZ + 4, PAL.claw);
          draw.point(lx + tx, 1, l.ankleZ + 4, PAL.white);
        }
      },
    );
  }

  const handle = kernel.complete();
  handle.lodLevel = ctx.lodLevel ?? 0;
  handle.lodStep = lodStep;
  return handle;
}

function _w7b_orig_buildVisual(ctx = {}) {
  const handle = buildShortLegHoundRig(ASSET_ID, ctx);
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

const PET_ARCHETYPE_INSTANCE = new TameablePetArchetypeBase({
  id: ASSET_ID,
  name: '短腿驼袋猎犬',
  nameEn: 'Short-Legged Pack Hound',
  rigCategory: 'quadruped',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildShortLegHoundRig(ASSET_ID, {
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

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '短腿驼袋猎犬',
  nameEn: 'Short-Legged Pack Hound',
  lore: '躯干低矮修长、双侧紧贴皮革驼袋与黄铜扣的追踪猎犬，双耳灵敏警觉且头顶保留拍头互动锚点，四足短腿稳健接地。',
  category: 'pet',
  domain: 'pets',
  baseClass: 'TameablePetArchetypeBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  tags: Object.freeze(['pets', 'companion', 'pet', 'trail_hound', 'pack_pouch', 'tracker', 'quadruped']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 96,
    maxPrimitives: 160,
    sharedMaterialKeys: Object.freeze(['fur', 'fabric', 'brass', 'skin_living', 'plaster', 'eye_cornea', 'eyelid_skin']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'short_leg_hound',
  }),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: INTELLIGENCE_TIER,
  attackStyle: ATTACK_STYLE,
  emergentActions: EMERGENT_ACTIONS,
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT,
  polymorphicInstance: PET_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
