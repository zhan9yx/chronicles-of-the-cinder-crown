/**
 * @file src/content/packs/fauna/ambient_wildlife_and_critters/b6_p2_woodland_pheasant.js
 * S5_PHASE2 Wave P2F23 Seat neon04:
 * `c10_amb_woodland_pheasant` (packId: `pack_c10_ambient_wildlife_and_critters`)
 * 林地花斑雉 / Woodland Mottled Pheasant (Ring-Necked Woodland Pheasant).
 *
 * Creature V3.2 upgrades:
 * - Unified axial body loft (`axialProfile` + `sculptor` + `loftSocketPlug`) from multi-segment
 *   long barred tail (`tail_0 -> tail_1 -> tail_2`) through copper-gold scaled breast/belly,
 *   crisp snow-white neck ring (`neck_0`), and iridescent emerald-blue head (`head`).
 * - Vivid crimson eye-ring facial wattles, twin crown ear-tufts, and articulated foraging beak
 *   via `oralSculpt` (`oral: mouth.meta`, `mouth.upper`, `mouth.lower`, `mouth.condyle`).
 * - Mandatory 4-segment folded wings (`wing_{L,R}_{shoulder,inner,wrist,tip}`) with mottled
 *   copper-gold and dark-barred covert plumage.
 * - Slender running galliform legs with rear tarsal spur and 3-toed feet (`foot_L`, `foot_R`)
 *   strictly flush at `y = 0` on both LOD0 and LOD1, paired with `JointConstraints`
 *   (`jointLimits`) and bipedal `motionFit` (`preset: 'avian'`, L/R contacts + `muzzle`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { createDefaultHumanoidExpressionSpec } from '../../shared/FacialExpressionContract.js';

export const ASSET_ID = 'c10_amb_woodland_pheasant';
export const PACK_ID = 'pack_c10_ambient_wildlife_and_critters';
const VOXEL_SIZE_M = 0.0105; // 10.5mm per voxel (~0.44m tall, ~0.92m long with barred tail)

const evenLo = (v) => Math.floor(v / 2) * 2;

function resolveColor(c, x, y, z) {
  let out = c;
  while (typeof out === 'function') out = out(x, y, z);
  return out;
}

/* ============================================================================
 * 1. Ring-Necked Pheasant Palette (Emerald Head, Scarlet Wattle, Copper Gold)
 * ========================================================================== */

const PAL = Object.freeze({
  headEmerald: paint('feather', 0x185c44),
  headTeal: paint('feather', 0x1a4d62),
  headIndigo: paint('feather', 0x263560),
  wattleRed: paint('silk', 0xdc2626),
  wattleDeep: paint('silk', 0xa61c22),
  collarWhite: paint('feather', 0xf6f3eb),
  breastCopper: paint('feather', 0xa84a22),
  breastRusset: paint('feather', 0x873419),
  goldOchre: paint('scale', 0xc98b34),
  goldBright: paint('scale', 0xdfa749),
  scaleDark: paint('feather', 0x2c2019),
  wingBuff: paint('feather', 0xd5b47c),
  wingUmber: paint('feather', 0x6b472b),
  tailTan: paint('feather', 0xc49a56),
  tailBar: paint('feather', 0x2b2018),
  underCore: paint('feather', 0x7d4626),
  beakHorn: paint('ashlar', 0xdcc588),
  beakTip: paint('ashlar', 0xb39a62),
  eyeAmber: 0xe6a82e,
  eyeDark: 0x111214,
  eyeGlint: 0xfbf8ef,
  throat: 0x522128,
  gum: 0x994e58,
  palate: 0xae5f6a,
  tongue: 0xc9737e,
  legGrey: paint('scale', 0x6f685e),
  legLight: paint('scale', 0x8a8277),
  clawDark: paint('ashlar', 0x24201c),
});

/* ============================================================================
 * 2. Motion Profile, Joint Limits, Bipedal Contact Fit & Action Contracts
 * ========================================================================== */

function createEyeSculptor(r) {
  let eyeG = null;
  let eyeLo = null;
  const origBone = r.bone.bind(r);
  const bone = (name, parent, pivot, dims, pivotInGrid, fn) => {
    if (!fn) return origBone(name, parent, pivot, dims, pivotInGrid);
    return origBone(name, parent, pivot, dims, pivotInGrid, (g) => {
      const prevG = eyeG;
      const prevLo = eyeLo;
      if (name === 'head') {
        eyeG = g;
        eyeLo = [pivot[0] - pivotInGrid[0], pivot[1] - pivotInGrid[1], pivot[2] - pivotInGrid[2]];
      }
      fn(g);
      eyeG = prevG;
      eyeLo = prevLo;
    });
  };
  const _pbrOrigBone = bone;
const _pheasPal = [
  0x185c44, 'feather', 0x1a4d62, 'feather', 0x263560, 'feather', 0xf6f3eb, 'feather',
  0xa84a22, 'feather', 0x873419, 'feather', 0xc98b34, 'feather', 0xdfa749, 'feather',
  0x2c2019, 'feather', 0xd5b47c, 'feather', 0x6b472b, 'feather', 0xc49a56, 'feather',
  0x2b2018, 'feather', 0x7d4626, 'feather',
  0xdc2626, 'skin_living', 0xa61c22, 'skin_living', 0x522128, 'skin_living',
  0x994e58, 'skin_living', 0xae5f6a, 'skin_living', 0xc9737e, 'skin_living',
  0x7c3f44, 'skin_living', 0x9e4c52, 'skin_living', 0x2a1418, 'skin_living',
  0xdcc588, 'plaster', 0xb39a62, 'plaster', 0x24201c, 'plaster',
  0x6f685e, 'scale', 0x8a8277, 'scale',
];
const _pbrClassify = (name, r, g, b) => {
  const rgb = ((r & 255) << 16) | ((g & 255) << 8) | (b & 255);
  const m = _i6w13SemPick(rgb, _pheasPal, 'feather');
  if (m === 'plaster' && !/head|jaw|beak|leg|foot|claw|spur/.test(name)) return 'feather';
  if (m === 'scale' && !/leg|foot|claw|spur/.test(name)) return 'feather';
  return m;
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
      if (c != null) eyeG.set(lx, ly, lz, c, mat);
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
    const lx = Math.round(x) - eyeLo[0], ly = Math.round(y) - eyeLo[1], lz = Math.round(z) - eyeLo[2];
    if (lx >= 0 && ly >= 0 && lz >= 0 && lx < eyeG.dimX && ly < eyeG.dimY && lz < eyeG.dimZ) eyeG.clear(lx, ly, lz);
  };
  return { part, eyeSet, eyeBox, eyeClear };
}

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: 0.3,
  nightGlow: 0.15,
  moodTint: 'natural_amber',
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});
export const eyeProfile = EYE_PROFILE;

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'poultry_waterfowl_songbird',
  archetype: 'avian_percher_and_raptor',
  intelligenceTier: 'Instinct',
  dignityTier: 'SkittishPrey',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.0105,
  speciesRigTarget: 'avian_face',
  speciesClade: 'poultry_waterfowl_songbird',
  eyeLodModes: Object.freeze({
    nearLod0: 'option_2',
    farLod1: 'option_1',
  }),
  channels: {
    eyelids: {
      socketRefs: ['L', 'R'],
      eyeWidthV: 2,
      eyeHeightV: 2,
      recessDepthV: 1,
      open01: 1.0,
      lashHex: '#221d1a',
      eyelidHex: '#7a6654',
      lashStyle: 'straight_wing',
    },
    brows: {
      bone: 'head',
      restOffset: { raiseV: 0, tiltDeg: 0 },
      parts: [
        { id: 'brow_L', side: 'L', bone: 'head', widthV: 3, thicknessV: 1, reliefZ: 0, hex: '#7a6654' },
        { id: 'brow_R', side: 'R', bone: 'head', widthV: 3, thicknessV: 1, reliefZ: 0, hex: '#7a6654' },
      ],
    },
    mouth: {
      bone: 'jaw',
      defaultPose: 'neutral',
      lipHex: '#5c3c34',
      backingHex: '#241414',
      preserveMustache: false,
    },
    overlays: {
      cheekFlush01: 0.0,
      cheekBounds: null,
      eyeGlow01: 0.15,
      eyeGlowHex: '#e8b24c',
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const PHEASANT_MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  idle: 'forage',
  strideHz: 1.56,
  sway: 0.08,
  lateral: 0.022,
  counter: 0.085,
  wingLag: 0.46,
  wingAsymmetry: 0.07,
  glideRatio: 0.28,
  tailLag: 0.66,
  crestLag: 0.22,
  curiosity: 0.34,
  breathHz: 0.78,
  breath: 0.008,
  windup: 0.2,
  strike: 0.18,
  recovery: 0.34,
  eyeProfile: EYE_PROFILE,
  intelligenceTier: 'Low',
  attackStyle: 'beak_peck_spur',
  emergentActions: Object.freeze(['preen', 'dust_bathe', 'doze', 'sleep', 'flee_panic']),
  anatomicalPreset: 'avian',
  bendSign: -1,
  wingBind: 'folded',
});

export const PHEASANT_AVAILABLE_ACTIONS = Object.freeze([
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'attack_bite',
  'attack_wing_gust',
  'backstep',
  'graze',
  'hit_flinch',
  'sleep',
  'death',
]);

export const PHEASANT_JOINT_LIMITS = Object.freeze({
  neck_0: jointLimits('neck_0', false, { rx: [-0.48, 0.58], ry: [-0.7, 0.7], rz: [-0.28, 0.28] }),
  head: jointLimits('head', false, { rx: [-0.45, 0.55], ry: [-0.68, 0.68], rz: [-0.28, 0.28] }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.36], ry: [0, 0], rz: [0, 0] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.32, 0.35], ry: [-0.28, 0.28], rz: [-0.15, 0.15] }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.32, 0.35], ry: [-0.28, 0.28], rz: [-0.15, 0.15] }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.32, 0.35], ry: [-0.28, 0.28], rz: [-0.15, 0.15] }),
  wing_L_shoulder: jointLimits('wing_L_shoulder', false, { rx: [-0.3, 0.3], ry: [-0.14, 0.14], rz: [-0.18, 0.52] }),
  wing_R_shoulder: jointLimits('wing_R_shoulder', false, { rx: [-0.3, 0.3], ry: [-0.14, 0.14], rz: [-0.52, 0.18] }),
  wing_L_inner: jointLimits('wing_L_inner', false, { rx: [-0.22, 0.22], ry: [-0.16, 0.16], rz: [-0.45, 0.45] }),
  wing_R_inner: jointLimits('wing_R_inner', false, { rx: [-0.22, 0.22], ry: [-0.16, 0.16], rz: [-0.45, 0.45] }),
  wing_L_wrist: jointLimits('wing_L_wrist', false, { rx: [-0.2, 0.2], ry: [-0.16, 0.16], rz: [-0.45, 0.45] }),
  wing_R_wrist: jointLimits('wing_R_wrist', false, { rx: [-0.2, 0.2], ry: [-0.16, 0.16], rz: [-0.45, 0.45] }),
  wing_L_tip: jointLimits('wing_L_tip', false, { rx: [-0.18, 0.18], ry: [-0.16, 0.16], rz: [-0.45, 0.45] }),
  wing_R_tip: jointLimits('wing_R_tip', false, { rx: [-0.18, 0.18], ry: [-0.16, 0.16], rz: [-0.45, 0.45] }),
  leg_L_lower: Object.freeze({ rx: Object.freeze([-1.1, 0]), ry: Object.freeze([-0.16, 0.16]), rz: Object.freeze([-0.16, 0.16]) }),
  leg_R_lower: Object.freeze({ rx: Object.freeze([-1.1, 0]), ry: Object.freeze([-0.16, 0.16]), rz: Object.freeze([-0.16, 0.16]) }),
});

// Graceful long-tailed pheasant axial profile [z, centreY, rx, ry] from long barred tail (-50) to horn beak (+33)
const PHEASANT_SECTIONS = axialProfile([
  [-50, 18.8, 0.85, 0.7],
  [-41, 18.2, 1.45, 0.9],
  [-32, 17.8, 2.15, 1.15],
  [-23, 17.6, 3.1, 1.6],
  [-15, 18.0, 4.6, 3.4],
  [-9, 18.8, 6.6, 5.6],
  [-2, 20.2, 7.8, 7.0],
  [5, 22.0, 7.6, 6.8],
  [10, 25.4, 5.4, 5.2],
  [13, 29.8, 4.2, 4.1],
  [15, 34.0, 4.9, 4.8],
  [19, 35.8, 5.2, 5.0],
  [22, 35.4, 4.4, 4.3],
  [25, 35.2, 3.2, 3.4],
  [29, 35.0, 2.2, 2.5],
  [32, 35.0, 1.4, 1.7],
  [33, 35.0, 0.95, 1.05],
]);

const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const PHEASANT_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'avian',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 0.015]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 0.015]),
      ...FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, 0.0, 0.15]),
      ...FIT_FRAME,
    }),
  ]),
});

/* ============================================================================
 * 3. Ring-Necked Pheasant Plumage Shaders
 * ========================================================================== */

function shadePheasantBody(x, y, z, v) {
  // Crisp snow-white ring-necked pheasant collar around lower neck
  if (z >= 10 && z <= 13 && y >= 27 && y <= 29) {
    return PAL.collarWhite;
  }
  // Iridescent emerald-teal upper neck above the white ring
  if (z >= 12 && y >= 30) {
    return (Math.abs(x + y) % 3 === 0) ? PAL.headTeal : PAL.headEmerald;
  }
  // Scaled copper-gold breast & belly with dark scalloped feather rims
  const scaleRim = (Math.abs(x * 2 + y * 3 + z * 2) % 6 === 0);
  if (v < 0.05) {
    if (scaleRim) return PAL.scaleDark;
    return (Math.abs(x + z) % 3 === 0) ? PAL.breastRusset : PAL.breastCopper;
  }
  // Golden-ochre & copper-mottled upper back and saddle
  if (scaleRim) return PAL.scaleDark;
  if (v >= 0.45) {
    return (Math.abs(x + z) % 4 === 0) ? PAL.goldBright : PAL.goldOchre;
  }
  return (Math.abs(y + z) % 3 === 0) ? PAL.goldOchre : PAL.breastCopper;
}

function shadePheasantHead(x, y, z) {
  // Pale ivory-horn galliform beak
  if (z >= 23) {
    return z >= 30 ? PAL.beakTip : PAL.beakHorn;
  }
  const ax = Math.abs(x);
  // Vivid scarlet-crimson facial wattle patches around eyes and cheeks
  if (ax >= 3 && y >= 34 && y <= 38 && z >= 17 && z <= 22) {
    return (y === 34 || z === 22) ? PAL.wattleDeep : PAL.wattleRed;
  }
  // Iridescent metallic emerald-green & blue-violet head sheen
  if (z <= 16) {
    return (Math.abs(x + y) % 3 === 0) ? PAL.headIndigo : PAL.headTeal;
  }
  return (Math.abs(x + y + z) % 4 === 0) ? PAL.headTeal : PAL.headEmerald;
}

function shadePheasantTail(x, y, z) {
  // Crisp dark horizontal barring across warm golden-tan long tail feathers
  const bar = Math.abs(Math.round(z)) % 4 === 0;
  if (bar) return PAL.tailBar;
  return Math.abs(x) <= 1 ? PAL.goldOchre : PAL.tailTan;
}

function fillEllipsoid(point, cx, cy, cz, rx, ry, rz, colorOrFn) {
  const fn = typeof colorOrFn === 'function' ? colorOrFn : () => colorOrFn;
  for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z++) {
    const dz = (z - cz) / rz;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      const dy = (y - cy) / ry;
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x - cx) / rx;
        if (dx * dx + dy * dy + dz * dz <= 1) {
          const c = fn(x, y, z);
          if (c != null) point(x, y, z, c);
        }
      }
    }
  }
}

/* ============================================================================
 * 4. Metadata, Bounds, Colliders, Budget & Icon Recipe
 * ========================================================================== */

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.14, y: 0.0, z: -0.54 }),
  max: Object.freeze({ x: 0.14, y: 0.46, z: 0.35 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    kind: 'capsule',
    name: 'pheasant_body',
    center: Object.freeze({ x: 0, y: 0.22, z: -0.02 }),
    radius: 0.12,
    height: 0.42,
  }),
]);

const BUDGET = Object.freeze({
  maxVertices: 52000,
  maxTriangles: 30000,
  maxDrawCalls: 4,
  lodLevels: 2,
});

const ICON_RECIPE = Object.freeze({
  recipeId: `icon_${ASSET_ID}`,
  category: 'fauna',
  palette: Object.freeze(['#185c44', '#dc2626', '#f6f3eb', '#c98b34']),
  silhouette: 'avian_longtail_pheasant',
});

const CREATURE_META = Object.freeze({
  ecologicalGroup: 'forest_and_meadow',
  polityId: 'kingdom_morningstar',
  sizeTier: 'small_fauna',
  bodySizeM: 0.65,
  rigCategory: 'avian',
  habitatMedium: 'terrestrial',
  dietType: 'omnivore',
  familyId: 'fam_c10_ground_galliform',
  biomeTags: Object.freeze(['shrub_foothill', 'sunlit_meadow']),
  climateTags: Object.freeze(['temperate', 'dry']),
});

/* ============================================================================
 * 5. Primary Voxel V3.2 Builder (`buildVisual` & `build`)
 * ========================================================================== */

export function buildVisual(ctx = {}) {
  const jawHinge = [0, 34, 22];
  const PHEASANT_ORAL = Object.freeze({ back: 23, tip: 29, palate: 0x7c3f44, tongue: 0x9e4c52, throat: 0x2a1418 });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'avian', ctx, {
    lodStep: 2,
    oral: PHEASANT_ORAL,
    limits: PHEASANT_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? PHEASANT_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? PHEASANT_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? PHEASANT_AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      const isStrut = clip === 'special' || clip === 'walk' || clip === 'run';
      const isWalk = clip === 'walk' || clip === 'run';
      const isPeck = clip === 'attack' || clip === 'attack_bite';

      if (isWalk) {
        const bob = Math.sin(t * 14.0);
        if (n.name === 'neck_0') n.rotation.x += 0.2 * bob;
        if (n.name === 'head') n.rotation.x -= 0.14 * bob;
      } else if (isPeck) {
        if (n.name === 'neck_0') n.rotation.x += 0.34;
        if (n.name === 'head') n.rotation.x += 0.2 * Math.sin(t * 12.0);
      }

      // Proud flowing 3-segment barred pheasant tail wave
      if (n.name === 'tail_0') {
        n.rotation.x = isStrut ? 0.14 + 0.08 * Math.sin(t * 14.0) : 0.04 * Math.sin(t * 2.2);
      } else if (n.name === 'tail_1') {
        n.rotation.x = 0.08 * Math.sin(t * 7.0 - 0.6);
        n.rotation.y = 0.08 * Math.cos(t * 7.0);
      } else if (n.name === 'tail_2') {
        n.rotation.x = 0.1 * Math.sin(t * 7.0 - 1.2);
        n.rotation.y = 0.12 * Math.cos(t * 7.0 - 0.6);
      }
    },
  });

  const { part: rawPart, eyeBox, eyeClear } = createEyeSculptor(rigHandle);
  const part = (name, parent, pivot, lo, hi, drawFn) =>
    rawPart(name, parent, pivot, lo, hi, ({ point, rod, loft }) => {
      const [ox, oy, oz] = lo;
      const safePoint = (x, y, z, color) => {
        const hex = resolveColor(color, x, y, z);
        if (hex != null) point(x, y, z, hex);
      };
      const safeRod = (nodes, color) =>
        rod(
          nodes,
          typeof color === 'function'
            ? (lx, ly, lz) => resolveColor(color, lx + ox, ly + oy, lz + oz)
            : color
        );
      const safeLoft = (profile, start, end, shade, opts = {}) =>
        loft(profile, start, end, (x, y, z, v, u, depth) => {
          const out = typeof shade === 'function' ? shade(x, y, z, v, u, depth) : shade;
          return resolveColor(out, x, y, z);
        }, opts);
      drawFn({ point: safePoint, rod: safeRod, loft: safeLoft });
    });

  // --------------------------------------------------------------------------
  // 1. AXIAL BODY CHAIN: tail_2 <- tail_1 <- tail_0 <- pelvis -> torso -> neck_0
  // --------------------------------------------------------------------------
  const axialSpecs = [
    { name: 'pelvis', parent: 'root', pivot: -9, from: -15, to: -2, plugDir: 0 },
    { name: 'tail_0', parent: 'pelvis', pivot: -15, from: -27, to: -15, plugDir: 1, isTail: true },
    { name: 'tail_1', parent: 'tail_0', pivot: -27, from: -39, to: -27, plugDir: 1, isTail: true },
    { name: 'tail_2', parent: 'tail_1', pivot: -39, from: -50, to: -39, plugDir: 1, isTail: true },
    { name: 'torso', parent: 'pelvis', pivot: -2, from: -2, to: 10, plugDir: -1 },
    { name: 'neck_0', parent: 'torso', pivot: 10, from: 10, to: 15, plugDir: -1 },
  ];

  for (const { name, parent, pivot, from, to, plugDir, isTail } of axialSpecs) {
    const plug = plugDir !== 0 ? loftSocketPlug(PHEASANT_SECTIONS, pivot, plugDir, 0.36, 2) : null;
    const zLo = evenLo(Math.min(from, plug ? plug.from : from) - 4);
    const zHi = Math.max(to, plug ? plug.to : to) + 6;
    const [py] = PHEASANT_SECTIONS(pivot);

    part(
      name,
      parent,
      [0, Math.round(py), pivot],
      [evenLo(-12), evenLo(10), zLo],
      [12, 40, zHi],
      ({ loft, rod }) => {
        plug?.draw(loft, isTail ? PAL.tailTan : PAL.underCore);
        if (parent !== 'root') {
          const [cy, w, h] = PHEASANT_SECTIONS(pivot);
          const hubR = Math.max(1.2, Math.min(w, h) - 0.6);
          const dir = isTail ? 1 : -1;
          const pZ = Math.max(-50, Math.min(33, pivot + dir * 3));
          const [pCy] = PHEASANT_SECTIONS(pZ);
          rod(
            [
              [0, cy, pivot, hubR],
              [0, pCy, pZ, hubR * 0.9],
            ],
            isTail ? PAL.tailTan : PAL.underCore
          );
        }

        loft(PHEASANT_SECTIONS, from, to, (x, y, z, v) =>
          isTail ? shadePheasantTail(x, y, z) : shadePheasantBody(x, y, z, v)
        , { capStart: true, capEnd: true });
      }
    );
  }

  // --------------------------------------------------------------------------
  // 2. HEAD: Iridescent emerald-blue head, scarlet wattles, ear-tufts & compact horn beak
  // --------------------------------------------------------------------------
  const headPlug = loftSocketPlug(PHEASANT_SECTIONS, 15, -1, 0.36, 2);
  part(
    'head',
    'neck_0',
    [0, 34, 15],
    [evenLo(-8), evenLo(28), evenLo(Math.min(10, headPlug.from))],
    [8, 43, 32],
    ({ point, loft }) => {
      headPlug.draw(loft, PAL.headEmerald);
      // Clean rounded iridescent emerald-green pheasant head (no purple vulture throat sphere)
      fillEllipsoid(point, 0, 35.8, 17.8, 4.9, 4.7, 5.2, (x, y, z) =>
        shadePheasantHead(x, y, Math.min(z, 22))
      );

      // Compact symmetric ivory-horn galliform upper beak (z = 22..29; halfW>=1 avoids lopsided x=0 LOD1 cell snap)
      for (let z = 22; z <= 29; z++) {
        const t = (z - 22) / 7;
        const halfW = t < 0.35 ? 2 : 1;
        const yBot = z === 29 ? 34 : 35;
        const yTop = Math.round(37.0 - t * 1.8);
        for (let x = -halfW; x <= halfW; x++) {
          if (halfW === 2 && Math.abs(x) === 2 && yTop > 35) continue;
          for (let y = yBot; y <= Math.max(yBot, yTop); y++) {
            point(x, y, z, z >= 27 ? PAL.beakTip : PAL.beakHorn);
          }
        }
      }

      // Interior-only throat bulkhead (z = 22) wrapped below/sides in emerald head plumage + vaulted upper beak palate
      for (let x = -3; x <= 3; x++) point(x, 31, 22, PAL.headEmerald);
      for (let y = 32; y <= 36; y++) {
        for (const sx of [-3, 3]) point(sx, y, 22, PAL.headEmerald);
        for (let x = -2; x <= 2; x++) point(x, y, 22, PHEASANT_ORAL.throat);
      }
      for (let z = 25; z <= 26; z++) {
        for (const sx of [-1, 1]) {
          for (let y = 34; y <= 36; y++) point(sx, y, z, PAL.beakHorn);
        }
        eyeClear(0, 34, z);
        eyeClear(0, 35, z);
        point(0, 36, z, PHEASANT_ORAL.palate);
        point(0, 37, z, PAL.beakHorn);
      }

      // Twin subtle emerald-indigo crown ear-tufts swept back from nape
      for (const s of [-1, 1]) {
        point(s * 3, 40, 15, PAL.headEmerald);
        point(s * 3, 41, 14, PAL.headTeal);
        point(s * 3, 41, 13, PAL.headIndigo);
      }

      // Exact lodStep: 2 aligned scarlet wattles & uniform dark eyes (lo=[-8,28,even]):
      // L: x=[-4,-3] (bin 2), R: x=[4,5] (bin 6); eye y=[36,37] (bin 4), z=[20,21].
      for (const [x0, x1] of [[-4, -3], [4, 5]]) {
        eyeClear(x0 < 0 ? -5 : 6, 35, 19);
        for (let y = 34; y <= 39; y++) {
          for (let z = 19; z <= 22; z++) {
            eyeClear(x0, y, z);
            eyeClear(x1, y, z);
          }
        }
        eyeBox(x0, 34, 19, x1, 35, 22, PAL.wattleRed, 'eyelid_skin');
        eyeBox(x0, 38, 19, x1, 39, 22, PAL.wattleRed, 'eyelid_skin');
        eyeBox(x0, 36, 19, x1, 37, 19, PAL.wattleRed, 'eyelid_skin');
        eyeBox(x0, 36, 20, x1, 37, 21, PAL.eyeDark, 'eye_cornea');
      }
    }
  );

  // --------------------------------------------------------------------------
  // 3. JAW: Compact hinged lower ivory-horn pheasant mandible
  // --------------------------------------------------------------------------
  part(
    'jaw',
    'head',
    jawHinge,
    [evenLo(-3), evenLo(30), 23],
    [3, 35, 30],
    ({ point }) => {
      for (let z = 23; z <= 28; z++) {
        const t = (z - 21) / 7;
        const halfW = (z <= 26 || t < 0.55) ? 1 : 0;
        for (let x = -halfW; x <= halfW; x++) {
          if (z >= 25 && z <= 26) {
            if (x === 0) {
              point(0, 31, z, PAL.beakHorn);
              point(0, 32, z, PHEASANT_ORAL.tongue);
            } else {
              point(x, 31, z, PAL.beakHorn);
              point(x, 32, z, PAL.beakHorn);
              point(x, 33, z, PAL.beakHorn);
              point(x, 34, z, PAL.beakHorn);
            }
            continue;
          }
          const yBot = z <= 24 ? 33 : z === 27 ? 32 : 34;
          for (let y = yBot; y <= 34; y++) {
            const col = z >= 27 ? PAL.beakTip : PAL.beakHorn;
            point(x, y, z, col);
          }
        }
      }
    }
  );

  // --------------------------------------------------------------------------
  // 4. MANDATORY 4-SEGMENT SOLID FOLDED WINGS (`wing_{L,R}_{shoulder,inner,wrist,tip}`)
  //    Mottled copper-gold, buff-cream, and dark-barred woodland covert wings hugging the flanks.
  // --------------------------------------------------------------------------
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const xPad = (a, b) => (s < 0 ? [evenLo(-b), -a] : [evenLo(a), b]);

    const [sx0, sx1] = xPad(5, 12);
    part(`wing_${side}_shoulder`, 'torso', [s * 8, 22, 4], [sx0, 17, -3], [sx1, 28, 9], ({ point }) => {
      for (let z = -2; z <= 7; z++) {
        const t = (7 - z) / 9;
        const [cy, rx] = PHEASANT_SECTIONS(z);
        const yBot = Math.round(cy - 2.4 - t * 0.8);
        const yTop = Math.round(cy + 4.4 - t * 0.4);
        for (let y = yBot; y <= yTop; y++) {
          const bulge = Math.max(0, 1.4 - Math.abs(y - (yBot + yTop) * 0.5) * 0.26);
          const xOut = Math.round(rx + 0.5 + bulge);
          const bar = (Math.abs(z) + Math.abs(y)) % 3 === 0;
          for (let d = 0; d <= 2; d++) {
            const col = bar ? PAL.goldBright : y <= yBot + 1 ? PAL.breastCopper : PAL.goldOchre;
            point(s * (xOut - d), y, z, d === 2 ? PAL.breastRusset : col);
          }
        }
      }
    });

    const [ix0, ix1] = xPad(5, 12);
    part(`wing_${side}_inner`, `wing_${side}_shoulder`, [s * 8, 21, -1], [ix0, 16, -10], [ix1, 27, 1], ({ point }) => {
      for (let z = -9; z <= 0; z++) {
        const t = (0 - z) / 9;
        const [cy, rx] = PHEASANT_SECTIONS(z);
        const yBot = Math.round(cy - 2.4 + t * 0.4);
        const yTop = Math.round(cy + 4.2 - t * 0.8);
        for (let y = yBot; y <= yTop; y++) {
          const bulge = Math.max(0, 1.4 - Math.abs(y - (yBot + yTop) * 0.5) * 0.26);
          const xOut = Math.round(rx + 0.6 + bulge);
          const isDark = (Math.abs(z * 2 + y * 3) % 5) === 0;
          const isBuff = (Math.abs(z + y) % 3) === 0;
          for (let d = 0; d <= 2; d++) {
            const col = isDark ? PAL.scaleDark : isBuff ? PAL.wingBuff : PAL.goldOchre;
            point(s * (xOut - d), y, z, d === 2 ? PAL.wingUmber : col);
          }
        }
      }
    });

    const [wx0, wx1] = xPad(3, 11);
    part(`wing_${side}_wrist`, `wing_${side}_inner`, [s * 7, 20, -8], [wx0, 15, -17], [wx1, 25, -6], ({ point }) => {
      for (let z = -16; z <= -7; z++) {
        const t = (-7 - z) / 9;
        const [cy, rx] = PHEASANT_SECTIONS(z);
        const yBot = Math.round(cy - 1.8 + t * 0.8);
        const yTop = Math.round(cy + 3.4 - t * 1.4);
        const xOut = Math.round(rx + 0.8 - t * 0.4);
        for (let y = yBot; y <= yTop; y++) {
          const col = y === yBot ? PAL.wingBuff : (Math.abs(z) % 3 === 0) ? PAL.scaleDark : PAL.wingUmber;
          for (let d = 0; d <= 2; d++) {
            point(s * (xOut - d), y, z, d === 0 ? col : PAL.wingUmber);
          }
        }
      }
    });

    const [tx0, tx1] = xPad(1, 8);
    part(`wing_${side}_tip`, `wing_${side}_wrist`, [s * 5, 19, -15], [tx0, 16, -24], [tx1, 22, -13], ({ rod }) => {
      rod(
        [
          [s * 4.8, 19.2, -14.4, 1.8],
          [s * 3.6, 18.8, -18.8, 1.3],
          [s * 2.2, 18.4, -22.6, 0.85],
        ],
        (x, y, z) => (Math.abs(Math.round(z)) % 3 === 0 ? PAL.wingBuff : PAL.wingUmber)
      );
    });
  }

  // --------------------------------------------------------------------------
  // 5. SLENDER RUNNING LEGS, TARSAL SPUR & 3-TOED FEET (Flush at y = 0)
  // --------------------------------------------------------------------------
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const lx = s * 4;

    part(
      `leg_${side}_upper`,
      'pelvis',
      [lx, 16, -2],
      [evenLo(lx - 4), evenLo(8), evenLo(-7)],
      [lx + 4, 19, 3],
      ({ rod }) => {
        rod(
          [
            [lx, 16.5, -2.0, 2.5],
            [lx, 9.0, -3.5, 1.4],
          ],
          (x, y) => (y >= 12 ? PAL.breastRusset : PAL.legGrey)
        );
      }
    );

    part(
      `leg_${side}_lower`,
      `leg_${side}_upper`,
      [lx, 9, -3],
      [evenLo(lx - 3), evenLo(3), evenLo(-7)],
      [lx + 3, 11, 2],
      ({ point, rod }) => {
        rod(
          [
            [lx, 9.0, -3.5, 1.35],
            [lx, 4.0, -1.0, 1.2],
          ],
          PAL.legGrey
        );
        // Characteristic male pheasant rear tarsal spur
        point(lx, 6, -3, PAL.legLight);
        point(lx, 6, -4, PAL.clawDark);
      }
    );

    // Slender running 3-toed galliform foot + rear hallux strictly flush at y = 0..1
    part(
      `foot_${side}`,
      `leg_${side}_lower`,
      [lx, 4, -1],
      [evenLo(lx - 4), 0, evenLo(-6)],
      [lx + 4, 6, 7],
      ({ point, rod }) => {
        rod(
          [
            [lx, 4.0, -1.0, 1.2],
            [lx, 1.0, -1.0, 1.2],
          ],
          PAL.legGrey
        );
        // Central ankle pad
        point(lx, 0, -1, PAL.legGrey);
        point(lx, 1, -1, PAL.legLight);
        // Rear hallux toe
        point(lx, 0, -2, PAL.legGrey);
        point(lx, 0, -3, PAL.clawDark);
        // Middle forward running toe
        for (let i = 1; i <= 4; i++) {
          point(lx, 0, -1 + i, i === 4 ? PAL.clawDark : PAL.legGrey);
          if (i <= 3) point(lx, 1, -1 + i, PAL.legLight);
        }
        // Splayed inner & outer forward toes
        for (const ts of [-1, 1]) {
          for (let i = 1; i <= 3; i++) {
            const tx = lx + ts * (i >= 2 ? 2 : 1);
            point(tx, 0, -1 + i, i === 3 ? PAL.clawDark : PAL.legGrey);
            if (i <= 2) point(tx, 1, -1 + i, PAL.legLight);
          }
        }
      }
    );
  }

  const handle = rigHandle.complete();
  if (ctx.scope?.onDispose) {
    const dispose = handle.dispose.bind(handle);
    const cancel = ctx.scope.onDispose(dispose);
    handle.dispose = () => {
      cancel?.();
      dispose();
    };
  }
  handle.expressionSpec = EXPRESSION_SPEC;
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  handle.eyeSockets = EYE_SOCKETS;
  return handle;
}

export function build(ctx = {}) {
  return buildVisual(ctx);
}

export function createInstance() {
  return new ArticulatedCreatureSculptBase({
    id: ASSET_ID,
    name: '林地花斑雉',
    nameEn: 'Woodland Mottled Pheasant',
    lore: '偏爱灌木缓坡与麦田林缘的长尾走禽，羽衣交织铜褐与翠绿斑纹，清晨踏着露水啄食草籽与野莓。',
    icon: ICON_RECIPE.recipeId,
    tags: [
      'fauna',
      'c10_ambient_wildlife',
      'forest_meadow',
      'pheasant',
      'avian',
      'galliform',
    ],
    rigCategory: 'avian',
    voxelSize: VOXEL_SIZE_M,
    buildRigFn(opts = {}) {
      return build({
        lodLevel: 0,
        motionProfile: PHEASANT_MOTION_PROFILE,
        availableActions: PHEASANT_AVAILABLE_ACTIONS,
        motionFit: PHEASANT_MOTION_FIT,
        ...opts,
      });
    },
    animateRigFn(handle, animState = 'idle', elapsed = 0) {
      if (handle && typeof handle.animate === 'function') {
        handle.animate(elapsed, animState);
      }
    },
  });
}

export const EYE_SOCKETS = Object.freeze([
  {
    "side": "L",
    "bone": "head",
    "bounds": {
      "min": [
        -0.05245,
        0.0315,
        0.0525
      ],
      "max": [
        -0.03145,
        0.0525,
        0.0735
      ]
    },
    "center": [
      -0.04195,
      0.042,
      0.063
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.0105,
    "pupilShape": "Round",
    "irisHex": 13930020,
    "eyelidHex": 12067874,
    "nocturnal": false,
    "nearLodMode": "option_2_recessed_cornea",
    "farLodMode": "option_1_baked_emissive"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.04205,
        0.0315,
        0.0525
      ],
      "max": [
        0.06305,
        0.0525,
        0.0735
      ]
    },
    "center": [
      0.05255,
      0.042,
      0.063
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.0105,
    "pupilShape": "Round",
    "irisHex": 13930020,
    "eyelidHex": 12067874,
    "nocturnal": false,
    "nearLodMode": "option_2_recessed_cornea",
    "farLodMode": "option_1_baked_emissive"
  }
]);
export const eyeSockets = EYE_SOCKETS;

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  packId: PACK_ID,
  name: '林地花斑雉',
  nameEn: 'Woodland Mottled Pheasant',
  lore: '偏爱灌木缓坡与麦田林缘的长尾走禽，羽衣交织铜褐与翠绿斑纹，清晨踏着露水啄食草籽与野莓。',
  category: 'fauna',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'c10_ambient_wildlife',
    'forest_meadow',
    'pheasant',
    'avian',
    'galliform',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: BUDGET,
  iconRecipe: ICON_RECIPE,
  creatureMeta: Object.freeze({
    ...CREATURE_META,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
  }),
  motionProfile: PHEASANT_MOTION_PROFILE,
  motionFit: PHEASANT_MOTION_FIT,
  availableActions: PHEASANT_AVAILABLE_ACTIONS,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  createInstance,
  buildVisual,
  eyeSockets: EYE_SOCKETS,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;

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
