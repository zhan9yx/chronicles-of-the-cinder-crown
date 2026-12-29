/**
 * @file src/content/packs/fauna/ambient_wildlife_and_critters/b6_p2_cliff_grey_rockdove.js
 * Creature V3.2 ambient wildlife module: Cliff Grey Rockdove (山崖灰岩鸽, c10_amb_cliff_grey_rockdove).
 * Wild slate-grey rock dove with iridescent emerald-violet neck sheen, crisp white rump patch,
 * mandatory 4-segment folded wings (wing_{L,R}_{shoulder,inner,wrist,tip}) displaying twin
 * charcoal wing bars, slender beak articulated via oralSculpt, dark-tipped fan tail,
 * and coral-pink 3-toed avian feet grounded flush at y = 0.
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, sculptor, loftSocketPlug } from '../../../../core/creature_motion/AnatomyLoft.js';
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
  clade: "poultry_waterfowl_songbird",
  archetype: "avian_percher_and_raptor",
  intelligenceTier: "Medium",
  dignityTier: "SkittishPrey",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.0085,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#5a4e44",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.05,
      eyeGlowHex: "#f0c452",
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
        -0.0425,
        0.0085,
        0.034
      ],
      "max": [
        -0.034,
        0.034,
        0.0595
      ]
    },
    "center": [
      -0.03825,
      0.02125,
      0.04675
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.0085,
    "pupilShape": "Round",
    "irisHex": "#f0c452",
    "eyelidHex": 6582397,
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0c452",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.034,
        0.0085,
        0.034
      ],
      "max": [
        0.0425,
        0.034,
        0.0595
      ]
    },
    "center": [
      0.03825,
      0.02125,
      0.04675
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.0085,
    "pupilShape": "Round",
    "irisHex": "#f0c452",
    "eyelidHex": 6582397,
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0c452",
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


export const ASSET_ID = 'c10_amb_cliff_grey_rockdove';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c10_ambient_wildlife_and_critters';
export const VOXEL_SIZE = 0.0085;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'attack',
  'attack_bite',
  'attack_wing_gust',
  'backstep',
  'graze',
  'hit_flinch',
  'stagger',
  'sleep',
  'special',
  'death',
]);

export const EYE_PROFILE = Object.freeze({ pupilShape: 'Round', nocturnalDilate: 0.3, nightGlow: 0.15, moodTint: 'natural_amber' });
const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.0425, 0, 0.0255]),
      max: Object.freeze([-0.0255, 0.0425, 0.068]),
    }),
    center: Object.freeze([-0.034, 0.02125, 0.04675]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.0085,
    pupilShape: 'Round',
    irisHex: 0xe07a22,
    eyelidHex: 0x64707d,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.034, 0, 0.0255]),
      max: Object.freeze([0.051, 0.0425, 0.068]),
    }),
    center: Object.freeze([0.0425, 0.02125, 0.04675]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.0085,
    pupilShape: 'Round',
    irisHex: 0xe07a22,
    eyelidHex: 0x64707d,
    nocturnal: false,
  }),
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  idle: 'graze',
  wingLag: 0.34,
  glideRatio: 0.42,
  strideHz: 1.62,
  sway: 0.075,
  counter: 0.085,
  bob: 0.016,
  headBob: 0.068,
  jawOpen: 0.3,
  tailLag: 0.32,
  windup: 0.22,
  strike: 0.18,
  recovery: 0.34,
  availableActions: AVAILABLE_ACTIONS,
  intelligenceTier: 'Low',
  attackStyle: 'raptor_talon_dive',
  emergentActions: Object.freeze(['preen', 'sun_bask', 'doze', 'sleep', 'flee_panic']),
  anatomicalPreset: 'avian',
  bendSign: -1,
  wingBind: 'spread',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});

const ROCKDOVE_JOINT_LIMITS = Object.freeze({
  neck_0: jointLimits('neck_0', false, { rx: [-0.5, 0.56], ry: [-0.56, 0.56], rz: [-0.26, 0.26], bend: 0.54 }),
  head: jointLimits('head', false, { rx: [-0.46, 0.5], ry: [-0.6, 0.6], rz: [-0.26, 0.26], bend: 0.52 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.38], ry: [0, 0], rz: [0, 0] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.36, 0.36], ry: [-0.28, 0.28], rz: [-0.18, 0.18], bend: 0.36 }),
  wing_L_shoulder: jointLimits('wing_L_shoulder', false, { rx: [-0.3, 0.3], ry: [-0.14, 0.14], rz: [-0.18, 0.52] }),
  wing_R_shoulder: jointLimits('wing_R_shoulder', false, { rx: [-0.3, 0.3], ry: [-0.14, 0.14], rz: [-0.52, 0.18] }),
  wing_L_inner: jointLimits('wing_L_inner', false, { rx: [-0.28, 0.28], ry: [-0.22, 0.22], rz: [-0.85, 1.15] }),
  wing_R_inner: jointLimits('wing_R_inner', false, { rx: [-0.28, 0.28], ry: [-0.22, 0.22], rz: [-1.15, 0.85] }),
  wing_L_wrist: jointLimits('wing_L_wrist', false, { rx: [-0.24, 0.24], ry: [-0.20, 0.20], rz: [-0.85, 1.15] }),
  wing_R_wrist: jointLimits('wing_R_wrist', false, { rx: [-0.24, 0.24], ry: [-0.20, 0.20], rz: [-1.15, 0.85] }),
  wing_L_tip: jointLimits('wing_L_tip', false, { rx: [-0.22, 0.22], ry: [-0.18, 0.18], rz: [-0.85, 1.15] }),
  wing_R_tip: jointLimits('wing_R_tip', false, { rx: [-0.22, 0.22], ry: [-0.18, 0.18], rz: [-1.15, 0.85] }),
  leg_L_lower: jointLimits('leg_L_lower', false, { rx: [-1.05, 0], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
  leg_R_lower: jointLimits('leg_R_lower', false, { rx: [-1.05, 0], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'avian',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, -3 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, -3 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'beak_tip',
      bone: 'head',
      at: Object.freeze([0, -1 * VOXEL_SIZE, 11 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

const PAL = Object.freeze({
  // Slate-grey cliff rockdove plumage
  slateLight: 0x99a7b8,
  slateMain: 0x738296,
  slateDeep: 0x4f5c6e,
  breastMist: 0x8493a6,
  // Signature crisp white rump patch
  rumpWhite: 0xf2f5f8,
  rumpShade: 0xd8e0e8,
  // Iridescent emerald-green & violet-magenta neck sheen
  neckEmerald: 0x188c6c,
  neckTeal: 0x1b7e86,
  neckViolet: 0x723cb4,
  neckMagenta: 0x943c92,
  // Double charcoal wing bars, dark flight pinions & terminal tail band
  wingBarCharcoal: 0x1c222b,
  flightSlate: 0x2a3340,
  tailBandDark: 0x181d26,
  // Slender dark beak, pale waxy cere & amber-orange eyes
  cereWhite: 0xf0ebe2,
  beakDark: 0x2e333c,
  beakTip: 0x1b1e24,
  eyeAmber: 0xee7820,
  eyePupil: 0x151418,
  eyeGlint: 0xf8fbff,
  // Oral cavity
  throat: 0x351d29,
  palate: 0x8f444c,
  gum: 0x2e2420,
  tongue: 0xda7c80,
  // Coral-pink avian legs & feet
  footCoral: 0xd96870,
  footBright: 0xec868e,
  footShadow: 0xb04d56,
  clawDark: 0x342b2e,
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

function shadeIridescentNeck(x, y, z) {
  const h = hash3(x, y, z);
  const band = (y + Math.abs(x)) % 4;
  if (band === 0) return h > 0.45 ? PAL.neckEmerald : PAL.neckTeal;
  if (band === 1) return h > 0.45 ? PAL.neckViolet : PAL.neckMagenta;
  if (band === 2) return PAL.neckTeal;
  return PAL.slateDeep;
}

function shadeDoveBody(x, y, z, ny = 0, nx = 0) {
  const h = hash3(x, y, z);
  // Crisp white rump patch across dorsal lower back (z = -15..-7)
  if (z >= -15 && z <= -7 && ny > 0.25 && Math.abs(nx) < 0.78) {
    return h > 0.65 ? PAL.rumpShade : PAL.rumpWhite;
  }
  // Soft pale mist breast
  if (ny < -0.3) {
    return h > 0.55 ? PAL.slateLight : PAL.breastMist;
  }
  return h > 0.7 ? PAL.slateLight : h < 0.24 ? PAL.slateDeep : PAL.slateMain;
}

function buildProfiles() {
  // Plump streamlined cliff rockdove torso rising smoothly into neck (z = -18..14)
  const body = axialProfile([
    [-18, 16.5, 4.2, 4.0],
    [-12, 17.6, 7.6, 6.8],
    [-4, 18.6, 9.2, 8.2],
    [4, 20.6, 9.0, 8.2],
    [10, 24.4, 6.6, 6.6],
    [14, 28.4, 5.4, 5.4],
  ]);

  // Sleek dove head tapering into slender dark beak with white cere (z = 8..31)
  const head = axialProfile([
    [8, 28.2, 5.0, 5.0],
    [13, 30.8, 5.6, 5.6],
    [18, 31.2, 5.2, 5.0],
    [22, 30.6, 3.6, 3.6],
    [26, 29.8, 2.0, 2.2],
    [29, 29.4, 1.3, 1.5],
    [31, 29.1, 0.9, 1.0],
  ]);

  // Broad flat rockdove fan tail extending behind rump (z = -31..-12)
  const tail = axialProfile([
    [-31, 14.0, 5.6, 1.2],
    [-25, 15.2, 5.2, 1.6],
    [-19, 16.2, 4.6, 2.6],
    [-12, 17.2, 4.4, 3.6],
  ]);

  return { body, head, tail };
}

function buildRockdoveRig(id = ASSET_ID, ctx = {}) {
  const { body, head, tail } = buildProfiles();
  const lodStep = ctx.lodLevel >= 1 ? 2 : 1;

  // Clean articulated rockdove beak without external pink gum tint
  const hinge = [0, 29, 20];
  const beakLipY = (z) => 29.2 - 0.06 * Math.max(0, z - 22);
  const shadeHeadFeather = (x, y, z, ny, nx) => {
    if (z >= 22 && z <= 24 && ny > 0.28 && Math.abs(nx) < 0.72) return PAL.cereWhite;
    if (z >= 29) return PAL.beakTip;
    if (z >= 23) return PAL.beakDark;
    return hash3(x, y, z) > 0.65 ? PAL.slateLight : PAL.slateMain;
  };

  const plugNeckTorso = loftSocketPlug(body, 9, -1, 0.34, 2);
  const plugHeadNeck = loftSocketPlug(head, 13, -1, 0.36, 2);
  const plugTailTorso = loftSocketPlug(tail, -17, 1, 0.32, 2);

  const kernel = rig(id, VOXEL_SIZE, 'avian', ctx, {
    oral: { tip: 26, back: 21, palate: 0xc28a8a, tongue: 0xd47a84, throat: 0x3b1c22 },
    limits: ROCKDOVE_JOINT_LIMITS,
    motionFit: MOTION_FIT,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
    solve(n, t, clip) {
      const isWalk = clip === 'walk' || clip === 'run';
      const isPeck = clip === 'attack' || clip === 'attack_bite';
      if (isWalk) {
        const bob = Math.sin(t * 14.0);
        if (n.name === 'neck_0') n.rotation.x += 0.22 * bob;
        if (n.name === 'head') n.rotation.x -= 0.16 * bob;
        if (n.name === 'tail_0') n.rotation.x -= 0.12 * bob;
      } else if (isPeck) {
        if (n.name === 'neck_0') n.rotation.x += 0.32;
        if (n.name === 'head') n.rotation.x += 0.18 * Math.sin(t * 12.0);
      }
    },
  });

  const _pbrOrigBone = kernel.bone.bind(kernel);
const _pbrHexLut = new Map([
  [PAL.slateLight, 'feather'],
  [PAL.slateMain, 'feather'],
  [PAL.slateDeep, 'feather'],
  [PAL.breastMist, 'feather'],
  [PAL.rumpWhite, 'feather'],
  [PAL.rumpShade, 'feather'],
  [PAL.neckEmerald, 'feather'],
  [PAL.neckTeal, 'feather'],
  [PAL.neckViolet, 'feather'],
  [PAL.neckMagenta, 'feather'],
  [PAL.wingBarCharcoal, 'feather'],
  [PAL.flightSlate, 'feather'],
  [PAL.tailBandDark, 'feather'],
  [PAL.cereWhite, 'skin_living'],
  [PAL.beakDark, 'plaster'],
  [PAL.beakTip, 'plaster'],
  [PAL.throat, 'skin_living'],
  [PAL.palate, 'skin_living'],
  [PAL.gum, 'skin_living'],
  [PAL.tongue, 'skin_living'],
  [PAL.footCoral, 'scale'],
  [PAL.footBright, 'scale'],
  [PAL.footShadow, 'scale'],
  [PAL.clawDark, 'plaster'],
]);
const _pbrClassify = (name, r, g, b) => {
  const rgb = (r << 16) | (g << 8) | b;
  if (_pbrHexLut.has(rgb)) return _pbrHexLut.get(rgb);
  if (name.includes('claw') || name.includes('talon')) return 'plaster';
  if (name.includes('leg') || name.includes('foot')) return 'scale';
  return 'feather';
};
const _pbrBone = (name, parent, pivot, dims, pivotInGrid, sculptFn) => {
  if (typeof sculptFn !== 'function') return _pbrOrigBone(name, parent, pivot, dims, pivotInGrid, sculptFn);
  return _pbrOrigBone(name, parent, pivot, dims, pivotInGrid, (grid, ...rest) => {
    const _nm = String(name || '').toLowerCase();
    const _prim = 'feather';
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
  const partEye = (name, parent, pivot, lo, hi, fn) =>
    kernel.bone(name, parent, pivot, lo.map((n, i) => hi[i] - n + 1), pivot.map((v, i) => v - lo[i]), (g) => {
      const rawPart = sculptor({ bone: (_n, _p, _pv, _d, _lp, inner) => { if (typeof inner === 'function') inner(g); } });
      const setMat = (x, y, z, col, mat) => {
        const c = typeof col === 'function' ? col(x, y, z) : col;
        const ix = Math.round(x) - lo[0];
        const iy = Math.round(y) - lo[1];
        const iz = Math.round(z) - lo[2];
        if (c && ix >= 0 && iy >= 0 && iz >= 0 && ix <= hi[0] - lo[0] && iy <= hi[1] - lo[1] && iz <= hi[2] - lo[2]) {
          g.set(ix, iy, iz, c, mat);
        }
      };
      const clearMat = (x, y, z) => {
        const ix = Math.round(x) - lo[0];
        const iy = Math.round(y) - lo[1];
        const iz = Math.round(z) - lo[2];
        if (ix >= 0 && iy >= 0 && iz >= 0 && ix <= hi[0] - lo[0] && iy <= hi[1] - lo[1] && iz <= hi[2] - lo[2]) {
          g.clear(ix, iy, iz);
        }
      };
      rawPart(name, parent, pivot, lo, hi, (ops) => fn(ops, setMat, clearMat));
    });

  // 1. TORSO (slate-grey rockdove body with bright white rump patch; trimmed at z=8 to avoid coplanar z-fighting with neck_0 at z=9)
  part('torso', 'root', [0, 19, 0], [-11, 10, -20], [11, 30, 12], (draw) => {
    draw.loft(body, -18, 8, shadeDoveBody);
  });

  // 2. NECK_0 (iridescent emerald-green & violet-magenta neck sheen collar)
  part('neck_0', 'torso', [0, 24, 9], [-8, 18, plugNeckTorso.from], [8, 32, 16], (draw) => {
    plugNeckTorso.draw(draw.loft, PAL.slateDeep);
    draw.loft(body, 9, 14, (x, y, z) => {
      if (y >= 22 && y <= 29) return shadeIridescentNeck(x, y, z);
      return shadeDoveBody(x, y, z, 0.1, 0);
    });
  });

  // 3. HEAD (slate-grey dove head, white waxy cere, slender dark upper beak, amber-orange eyes)
  partEye('head', 'neck_0', [0, 29, 13], [-8, 24, plugHeadNeck.from], [8, 37, 33], (draw, setMat, clearMat) => {
    plugHeadNeck.draw(draw.loft, (x, y, z) => (y <= 29 ? shadeIridescentNeck(x, y, z) : PAL.slateMain));
    draw.loft(head, 12, 31, (x, y, z, ny, nx) => {
      // Recessed orbital eye sockets
      if (Math.abs(x) >= 3 && (z - 18) ** 2 + (y - 31) ** 2 <= 2) return null;
      if (z >= 23 && y < beakLipY(z)) return null;
      return shadeHeadFeather(x, y, z, ny, nx);
    });

    // Prominent white waxy cere saddle on upper beak base
    draw.point(0, 32, 23, PAL.cereWhite);
    draw.point(-1, 32, 23, PAL.cereWhite);
    draw.point(1, 32, 23, PAL.cereWhite);
    draw.point(0, 32, 24, PAL.cereWhite);

    // Flush uniform amber-orange rockdove eyes aligned to lodStep: 2 bins for +X and +Z readability
    for (const s of [-1, 1]) {
      for (let y = 29; y <= 33; y++) {
        for (let z = 16; z <= 22; z++) {
          clearMat(s * 4, y, z);
          clearMat(s * 5, y, z);
        }
      }
      // Solid dark orbital backing behind eye
      for (let y = 30; y <= 31; y++) {
        for (let z = 17; z <= 20; z++) {
          setMat(s * 3, y, z, 0x161414, 1);
        }
      }
      // Uniform bright amber-orange eye cornea across s*4..s*5, y=30..31, z=18..20 (no competing dark pupil in bin)
      for (let y = 30; y <= 31; y++) {
        for (let z = 18; z <= 20; z++) {
          setMat(s * 4, y, z, PAL.eyeAmber, 'eye_cornea');
          setMat(s * 5, y, z, PAL.eyeAmber, 'eye_cornea');
        }
      }
      // Clean upper/lower eyelid framing behind front face only (never protruding at z=20+)
      for (let z = 16; z <= 19; z++) {
        setMat(s * 4, 32, z, PAL.slateMain, 'eyelid_skin');
        setMat(s * 4, 29, z, PAL.slateMain, 'eyelid_skin');
      }
    }
    // Interior-only throat bulkhead at z = 20 (enclosed in slate skull) + vaulted interior palate at z = 23
    for (let x = -2; x <= 2; x++) {
      for (let y = 27; y <= 31; y++) setMat(x, y, 20, 0x3b1c22, 1);
      setMat(x, 26, 20, PAL.slateMain, 1);
      const ax = Math.abs(x);
      const yRoof = ax === 0 ? 31 : ax === 1 ? 29 : 28;
      for (let y = 24; y < yRoof; y++) clearMat(x, y, 23);
      if (ax === 0) {
        setMat(0, yRoof, 23, 0xc28a8a, 1);
        setMat(0, yRoof + 1, 23, PAL.cereWhite, 1);
      } else {
        for (let y = yRoof; y <= 31; y++) setMat(x, y, 23, PAL.slateMain, 1);
      }
    }
    setMat(0, 31, 24, PAL.beakDark, 1);
    for (const s of [-1, 1]) setMat(s * 3, 27, 20, PAL.slateMain, 1);
  });

  // 4. JAW (slender articulated lower beak in natural dark slate keratin + interior-only oral tongue)
  partEye('jaw', 'head', hinge, [-3, 25, hinge[2]], [3, 30, 30], (draw, setMat, clearMat) => {
    // Solid TMJ anchor tucked inside slate skull (z = 20..22)
    for (let z = 20; z <= 22; z++) {
      for (let x = -1; x <= 1; x++) {
        for (let y = 28; y <= 29; y++) draw.point(x, y, z, PAL.slateDeep);
      }
    }
    // Interior-only cupped tongue trough at z = 23 enclosed by slate feathers
    setMat(0, 26, 23, PAL.slateMain, 1);
    setMat(0, 27, 23, 0xd47a84, 1);
    for (const s of [-1, 1]) {
      for (let y = 26; y <= 29; y++) setMat(s, y, 23, PAL.slateMain, 1);
    }
    setMat(0, 27, 24, PAL.beakDark, 1);
    // Clean untouched slender tapered lower beak (z = 24..29)
    for (let z = 24; z <= 29; z++) {
      const t = (z - 21) / 8;
      const halfW = t < 0.55 ? 1 : 0;
      const yTop = Math.floor(beakLipY(z));
      const yBot = z <= 24 ? yTop - 1 : yTop;
      for (let x = -halfW; x <= halfW; x++) {
        for (let y = yBot; y <= yTop; y++) {
          const col = z >= 28 ? PAL.beakTip : PAL.beakDark;
          draw.point(x, y, z, col);
        }
      }
    }
  });

  // 5-12. MANDATORY 4-SEGMENT FOLDED WINGS WITH DOUBLE CHARCOAL WING BARS
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    const xPad = (a, b) => (s < 0 ? [-b, -a] : [a, b]);

    // Segment 1: wing_{L,R}_shoulder (slate-grey lesser coverts anchored cleanly to torso flank)
    const [sx0, sx1] = xPad(6, 13);
    part(`wing_${side}_shoulder`, 'torso', [s * 8, 21, 3], [sx0, 16, -4], [sx1, 26, 9], (draw) => {
      fillEllipsoid(draw, s * 9.0, 21.0, 2.5, 2.8, 3.8, 4.6, (x, y, z) =>
        y > 22 ? PAL.slateLight : PAL.slateMain,
      );
    });

    // Segment 2: wing_{L,R}_inner (slate-grey median coverts crossed by 1st bold charcoal wing bar)
    const [ix0, ix1] = xPad(6, 14);
    part(`wing_${side}_inner`, `wing_${side}_shoulder`, [s * 10, 20, -2], [ix0, 14, -12], [ix1, 25, 3], (draw) => {
      fillEllipsoid(draw, s * 9.8, 20.0, -1.6, 2.2, 3.0, 2.8, PAL.slateDeep);
      for (let z = -11; z <= 1; z++) {
        const t = (1 - z) / 12;
        const yTop = Math.round(23.5 - t * 3.4);
        const yBot = Math.round(16.8 - t * 2.8);
        const xCenter = s * (10.2 + Math.sin(t * Math.PI) * 0.9);
        // 1st signature charcoal rockdove wing bar at z = -6..-4
        const isBar1 = z >= -6 && z <= -4;
        for (let y = yBot; y <= yTop; y++) {
          for (let dx = -1; dx <= 1; dx++) {
            const x = Math.round(xCenter) + dx;
            const col = isBar1 ? PAL.wingBarCharcoal : y > yTop - 2 ? PAL.slateLight : PAL.slateMain;
            draw.point(x, y, z, col);
          }
        }
      }
    });

    // Segment 3: wing_{L,R}_wrist (greater coverts crossed by 2nd bold charcoal wing bar)
    const [wx0, wx1] = xPad(6, 14);
    part(`wing_${side}_wrist`, `wing_${side}_inner`, [s * 10, 18, -9], [wx0, 12, -20], [wx1, 22, -6], (draw) => {
      fillEllipsoid(draw, s * 10.0, 18.2, -9.2, 2.0, 2.6, 2.4, PAL.slateMain);
      for (let z = -19; z <= -8; z++) {
        const t = (-8 - z) / 11;
        const yTop = Math.round(20.6 - t * 3.0);
        const yBot = Math.round(15.2 - t * 2.6);
        const xCenter = s * (9.8 - t * 1.8);
        // 2nd signature charcoal rockdove wing bar at z = -13..-11
        const isBar2 = z >= -13 && z <= -11;
        for (let y = yBot; y <= yTop; y++) {
          for (let dx = -1; dx <= 1; dx++) {
            const x = Math.round(xCenter) + dx;
            const col = isBar2 ? PAL.wingBarCharcoal : z <= -16 ? PAL.flightSlate : PAL.slateMain;
            draw.point(x, y, z, col);
          }
        }
      }
    });

    // Segment 4: wing_{L,R}_tip (dark charcoal primary flight pinions tapering neatly over tail base)
    const [tx0, tx1] = xPad(3, 12);
    part(`wing_${side}_tip`, `wing_${side}_wrist`, [s * 8, 16, -17], [tx0, 11, -27], [tx1, 20, -14], (draw) => {
      fillEllipsoid(draw, s * 8.0, 16.2, -16.8, 1.8, 2.1, 2.0, PAL.flightSlate);
      for (let z = -26; z <= -16; z++) {
        const t = (-16 - z) / 10;
        const yTop = Math.round(18.2 - t * 2.8);
        const yBot = Math.round(14.2 - t * 2.4);
        const xCenter = s * (8.0 - t * 3.6);
        const halfThick = t > 0.65 ? 0 : 1;
        for (let y = yBot; y <= yTop; y++) {
          for (let dx = -halfThick; dx <= halfThick; dx++) {
            const x = Math.round(xCenter) + dx;
            const col = t > 0.45 ? PAL.wingBarCharcoal : PAL.flightSlate;
            draw.point(x, y, z, col);
          }
        }
      }
    });
  }

  // 13. BROAD FAN TAIL WITH DARK CHARCOAL TERMINAL BAND (tail_0)
  part('tail_0', 'torso', [0, 17, -17], [-8, 11, -33], [8, 21, plugTailTorso.to + 1], (draw) => {
    plugTailTorso.draw(draw.loft, PAL.rumpWhite);
    draw.loft(tail, -31, -17, (x, y, z) => {
      // Signature dark charcoal terminal tail band on outer tip (z <= -26)
      if (z <= -26) return PAL.tailBandDark;
      if (z >= -19 && y >= 17) return PAL.rumpWhite;
      return hash3(x, y, z) > 0.55 ? PAL.slateLight : PAL.slateMain;
    });
  });

  // 14-19. CORAL-PINK 3-TOED AVIAN FEET (leg_{L,R}_upper -> lower -> foot_{L,R}, flush at y = 0)
  for (const [side, s] of [['L', -1], ['R', 1]]) {
    const xLeg = s * 4.2;
    const zLeg = -1.5;
    const cx = Math.round(xLeg);
    const cz = Math.round(zLeg);

    part(
      `leg_${side}_upper`,
      'torso',
      [xLeg, 13, zLeg],
      [cx - 4, 7, cz - 4],
      [cx + 4, 18, cz + 4],
      (draw) => {
        fillEllipsoid(draw, xLeg, 13.5, zLeg, 2.6, 3.4, 2.8, PAL.slateLight);
        draw.rod(
          [
            [xLeg, 13.0, zLeg, 1.9],
            [xLeg, 8.5, zLeg - 0.8, 1.4],
          ],
          (x, y) => (y >= 3.5 ? PAL.slateMain : PAL.footCoral),
        );
      },
    );

    part(
      `leg_${side}_lower`,
      `leg_${side}_upper`,
      [xLeg, 8, zLeg - 0.8],
      [cx - 3, 2, cz - 3],
      [cx + 3, 10, cz + 3],
      (draw) => {
        draw.rod(
          [
            [xLeg, 8.8, zLeg - 0.8, 1.35],
            [xLeg, 5.2, zLeg, 1.2],
            [xLeg, 2.4, zLeg + 0.4, 1.3],
          ],
          (x, y, z) => (hash3(x, y, z) > 0.55 ? PAL.footBright : PAL.footCoral),
        );
      },
    );

    // 3 forward toes + rear hallux in coral-pink with dark claws flush at y = 0
    part(
      `foot_${side}`,
      `leg_${side}_lower`,
      [cx, 2, cz],
      [cx - 4, 0, cz - 5],
      [cx + 4, 5, cz + 6],
      (draw) => {
        // Solid ankle pad at y = 0..2
        for (let y = 0; y <= 2; y++) {
          for (let dx = -1; dx <= 1; dx++) {
            for (let dz = -1; dz <= 1; dz++) {
              draw.point(cx + dx, y, cz + dz, y === 0 ? PAL.footShadow : PAL.footCoral);
            }
          }
        }
        // Center forward toe & rear hallux
        for (let dz = -4; dz <= 5; dz++) {
          const isClaw = dz === -4 || dz === 5;
          draw.point(cx, 0, cz + dz, isClaw ? PAL.clawDark : PAL.footCoral);
          draw.point(cx, 1, cz + dz, isClaw ? PAL.clawDark : PAL.footBright);
        }
        // Left & right splayed forward toes
        for (const ts of [-1, 1]) {
          for (let i = 1; i <= 4; i++) {
            const tx = cx + ts * (i >= 3 ? 2 : 1);
            const tz = cz + i;
            const isClaw = i === 4;
            draw.point(tx, 0, tz, isClaw ? PAL.clawDark : PAL.footCoral);
            draw.point(tx, 1, tz, isClaw ? PAL.clawDark : PAL.footBright);
          }
        }
      },
    );
  }

  const handle = kernel.complete();
  handle.lodLevel = ctx.lodLevel ?? 0;
  handle.lodStep = lodStep;
  return handle;
}

function _w8aOrig_buildVisual(ctx = {}) {
  const handle = buildRockdoveRig(ASSET_ID, ctx);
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

const ROCKDOVE_ARCHETYPE_INSTANCE = new ArticulatedCreatureSculptBase({
  id: ASSET_ID,
  name: '山崖灰岩鸽',
  nameEn: 'Crag-Ledge Slate Grey Rock Dove',
  rigCategory: 'avian',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildRockdoveRig(ASSET_ID, {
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
  name: '山崖灰岩鸽',
  nameEn: 'Crag-Ledge Slate Grey Rock Dove',
  lore: '营巢于陡峭石灰岩山崖风蚀凹槽中的野生岩鸽，青灰羽衣配翠紫虹彩颈环与雪白腰斑，双翅横贯两道炭黑翅纹，尾端黑带分明。',
  category: 'fauna',
  subCategory: 'alpine_arid_nocturnal',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  worldSize: Object.freeze({ w: 0.24, h: 0.31, d: 0.54 }),
  tags: Object.freeze(['fauna', 'c10_ambient_wildlife', 'alpine_arid_nocturnal', 'rock_dove', 'avian', 'winged']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 112,
    maxPrimitives: 164,
    sharedMaterialKeys: Object.freeze(['feather', 'scale', 'plaster', 'skin_living', 'eye_cornea', 'eyelid_skin']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'avian',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'cliff_grey_rockdove',
  }),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT,
  polymorphicInstance: ROCKDOVE_ARCHETYPE_INSTANCE,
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
