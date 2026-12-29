/**
 * @file src/content/packs/fauna/creature_families_wildlife/b6_p2_wildlife_chicken.js
 * Session 5 Phase 2 - Wave P2F13 Seat neon03:
 * `c4_wildlife_chicken` (packId: `pack_fauna_creature_families_wildlife`)
 * 庭院家鸡 / Domestic Chicken.
 *
 * Creature V3.2 (Skills 04 + 11 + 17) mastercraft:
 * - Plump barnyard chicken lofted continuously via `axialProfile` + `sculptor` +
 *   `loftSocketPlug` from the rounded tail base through the warm russet-gold
 *   teardrop torso, layered hackle neck, and compact head topped with a scalloped
 *   crimson comb and hanging twin red wattles.
 * - Strict 4-segment folded avian wings on both sides
 *   (`wing_{L,R}_shoulder -> wing_{L,R}_inner -> wing_{L,R}_wrist -> wing_{L,R}_tip`)
 *   with barred chestnut-amber coverts and dark slate-brown flight primaries, plus
 *   layered upright arched tail feathers (`tail`) with iridescent bronze-slate plumes.
 * - Articulated pecking beak carved via `oralSculpt` with hinged `jaw` (`oral: mouth.meta`).
 * - Three-segment legs (`leg_{L,R}_upper -> leg_{L,R}_lower -> foot_{L,R}`) with
 *   feathered drumsticks, scaly golden-ochre tarsi with rear spurs, and 3-front +
 *   1-hind clawed feet strictly grounded at `y = 0` (`groundOffsetY = 0`) with
 *   bipedal `motionFit` (`preset: 'humanoid'`, L/R contacts + `muzzle` beak anchor).
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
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
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { commitJoint, jointLimits } from '../../../../core/creature_motion/JointConstraints.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "poultry_waterfowl_songbird",
  archetype: "avian_percher_and_raptor",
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
      lashHex: "#221b18",
      eyelidHex: "#4e3f32",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.1,
      eyeGlowHex: "#e8b638",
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
        -0.032,
        0,
        0.024
      ],
      "max": [
        -0.016,
        0.016,
        0.04
      ]
    },
    "center": [
      -0.024,
      0.008,
      0.032
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.008,
    "pupilShape": "Round",
    "irisHex": "#e89c24",
    "eyelidHex": "#cc7e3c",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.024,
        0,
        0.024
      ],
      "max": [
        0.04,
        0.016,
        0.04
      ]
    },
    "center": [
      0.032,
      0.008,
      0.032
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.008,
    "pupilShape": "Round",
    "irisHex": "#e89c24",
    "eyelidHex": "#cc7e3c",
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


export const ASSET_ID = 'c4_wildlife_chicken';
export const PACK_ID = 'pack_fauna_creature_families_wildlife';
const VOXEL_SIZE = 0.008; // 8mm per voxel (~0.38m tall at comb, ~0.39m nose-to-tail)

/* ============================================================================
 * 1. Coherent Barnyard Chicken Plumage & Anatomy Palettes
 * ========================================================================== */

const FEATHER_RUSSET = paint('fur', 0xa8552a);
const FEATHER_AMBER = paint('fur', 0xcc7e3c);
const FEATHER_CREAM = paint('fur', 0xe8cfa4);
const FEATHER_MAHOGANY = paint('fur', 0x6e341c);
const FEATHER_DARK_PLUME = paint('fur', 0x262d2e);
const FEATHER_BRONZE = paint('fur', 0x3b4846);
const COMB_CRIMSON = 0xd62828;
const WATTLE_RED = 0xc42026;
const BEAK_GOLD = paint('ashlar', 0xe0a838);
const BEAK_TIP = paint('ashlar', 0xb88424);
const LEG_YELLOW = paint('ashlar', 0xdca030);
const CLAW_DARK = paint('ashlar', 0x2b241e);
const EYE_AMBER = 0xe89c24;
const EYE_PUPIL = 0x161210;

const ORAL_GUM = 0xb45c62;
const ORAL_PALATE = 0xc87076;
const ORAL_TONGUE = 0xdc8288;

/* ============================================================================
 * 2. Avian Motion Profile, Bipedal Contact Fit & Action Repertoire
 * ========================================================================== */

export const MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  anatomicalPreset: 'avian',
  bendSign: -1,
  wingBind: 'folded',
  attackStyle: 'beak_peck_spur',
  intelligenceTier: 'Low',
  eyeProfile: Object.freeze({ pupilShape: 'Round', nocturnalDilate: false, nightGlow: 0.08, moodTint: Object.freeze([0.86, 0.56, 0.14]) }),
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  idle: 'preen',
  strideHz: 1.52,
  sway: 0.085,
  lateral: 0.02,
  counter: 0.06,
  tailLag: 0.4,
  crestLag: 0.24,
  breathHz: 0.68,
  breath: 0.012,
  curiosity: 0.28,
  windup: 0.24,
  strike: 0.14,
  recovery: 0.3,
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'graze',
  'prowl',
  'backstep',
  'takeoff',
  'fly_flap',
  'land',
  'attack_bite',
  'attack_wing_gust',
  'special',
  'roar',
  'hit_flinch',
  'sleep',
  'death',
]);

// Bipedal chicken feet pivots sit at y = 2 voxels, soles strictly at y = 0 (-2 * 0.008 = -0.016m)
const SOLE_Y_M = Number((-2 * VOXEL_SIZE).toFixed(5));
const SOLE_Z_M = Number((2 * VOXEL_SIZE).toFixed(5));
const UP_AXIS = Object.freeze([0, 1, 0]);
const FWD_AXIS = Object.freeze([0, 0, 1]);


export const eyeProfile = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.08,
  moodTint: Object.freeze([0.86, 0.56, 0.14]),
});
export const intelligenceTier = 'Low';
export const emergentActions = Object.freeze(['doze', 'sleep', 'flee_panic']);

const _W7B_LEGACY_eyeSockets = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.032, 0, 0.024], max: [-0.016, 0.016, 0.04] }, center: [-0.024, 0.008, 0.032], facing: [-1, 0, 0], voxelSize: 0.008, pupilShape: 'Round', irisHex: '#e89c24', eyelidHex: '#cc7e3c', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.024, 0, 0.024], max: [0.04, 0.016, 0.04] }, center: [0.032, 0.008, 0.032], facing: [1, 0, 0], voxelSize: 0.008, pupilShape: 'Round', irisHex: '#e89c24', eyelidHex: '#cc7e3c', nocturnal: false },
]);


export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'avian',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, SOLE_Y_M, SOLE_Z_M]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, Number((-1.2 * VOXEL_SIZE).toFixed(5)), Number((9 * VOXEL_SIZE).toFixed(5))]),
      up: UP_AXIS,
      forward: FWD_AXIS,
    }),
  ]),
});

/* ============================================================================
 * 3. Continuous Plump Chicken Axial Profile (Rump -> Breast -> Neck -> Beak)
 * ========================================================================== */

const CHICKEN_JOINT_LIMITS = Object.freeze({
  neck: jointLimits('neck', false, { rx: [-0.55, 0.72], ry: [-0.45, 0.45], rz: [-0.24, 0.24], bend: 0.72 }),
  head: jointLimits('head', false, { rx: [-0.48, 0.52], ry: [-0.52, 0.52], rz: [-0.26, 0.26], bend: 0.54 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.42], ry: [0, 0], rz: [0, 0] }),
  tail: jointLimits('tail', false, { rx: [-0.38, 0.38], ry: [-0.32, 0.32], rz: [-0.22, 0.22] }),
  wing_L_shoulder: jointLimits('wing_L_shoulder', false, { rx: [-0.5, 0.5], ry: [-0.55, 0.55], rz: [-1.1, 1.1] }),
  wing_R_shoulder: jointLimits('wing_R_shoulder', false, { rx: [-0.5, 0.5], ry: [-0.55, 0.55], rz: [-1.1, 1.1] }),
  wing_L_inner: jointLimits('wing_L_inner', false, { rx: [-0.4, 0.4], ry: [-0.5, 0.5], rz: [-0.9, 0.9] }),
  wing_R_inner: jointLimits('wing_R_inner', false, { rx: [-0.4, 0.4], ry: [-0.5, 0.5], rz: [-0.9, 0.9] }),
  wing_L_wrist: jointLimits('wing_L_wrist', false, { rx: [-0.36, 0.36], ry: [-0.55, 0.55], rz: [-0.85, 0.85] }),
  wing_R_wrist: jointLimits('wing_R_wrist', false, { rx: [-0.36, 0.36], ry: [-0.55, 0.55], rz: [-0.85, 0.85] }),
  wing_L_tip: jointLimits('wing_L_tip', false, { rx: [-0.3, 0.3], ry: [-0.5, 0.5], rz: [-0.7, 0.7] }),
  wing_R_tip: jointLimits('wing_R_tip', false, { rx: [-0.3, 0.3], ry: [-0.5, 0.5], rz: [-0.7, 0.7] }),
});

const BODY_PROFILE = axialProfile([
  [-16, 20.5, 4.0, 4.2],
  [-10, 21.5, 8.2, 8.0],
  [-2, 20.5, 9.6, 9.2],
  [6, 21.0, 8.4, 8.5],
  [11, 25.0, 5.2, 5.4],
  [14, 31.5, 4.0, 4.2],
  [17, 36.5, 4.2, 4.2],
  [20, 35.8, 2.5, 2.5],
  [23, 35.1, 1.4, 1.5],
  [26, 34.4, 0.6, 0.7],
]);

const MOUTH_LIP = (z) => 35.0 - Math.max(0, (z - 19) * 0.12);

function shadeChickenPlumage(x, y, z, v, u) {
  // Golden-amber pecking beak
  if (z >= 20) {
    return z >= 23 ? BEAK_TIP(x, y, z) : BEAK_GOLD(x, y, z);
  }
  // Golden hackle feathers around neck and head
  if (z >= 10) {
    const hackle = Math.sin(x * 0.9 + y * 0.65);
    return hackle > 0.2 ? FEATHER_AMBER(x, y, z) : FEATHER_RUSSET(x, y, z);
  }
  // Plump torso: warm russet saddle, barred amber flanks, soft cream belly
  if (v < -0.35) return FEATHER_CREAM(x, y, z);
  const bar = Math.sin(z * 0.85 + Math.abs(x) * 0.35);
  if (v > 0.28) return bar > 0.3 ? FEATHER_MAHOGANY(x, y, z) : FEATHER_RUSSET(x, y, z);
  if (Math.abs(u) > 0.55 && bar < -0.25) return FEATHER_AMBER(x, y, z);
  return FEATHER_RUSSET(x, y, z);
}

/* ============================================================================
 * 4. Sculpt Helpers (Tube Feathers, 4-Segment Wings, 3-Toed Clawed Feet)
 * ========================================================================== */

function fillTaperedTube(point, x0, y0, z0, x1, y1, z1, r0, r1, shadeFn) {
  const steps = Math.max(8, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 1.6));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = x0 + (x1 - x0) * t;
    const cy = y0 + (y1 - y0) * t;
    const cz = z0 + (z1 - z0) * t;
    const r = r0 + (r1 - r0) * t;
    const ir = Math.ceil(r);
    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dz = -ir; dz <= ir; dz += 1) {
        for (let dx = -ir; dx <= ir; dx += 1) {
          if (dx * dx + dy * dy + dz * dz <= r * r) {
            const px = Math.round(cx + dx);
            const py = Math.round(cy + dy);
            const pz = Math.round(cz + dz);
            const col = shadeFn(px, py, pz, t);
            if (col != null) point(px, py, pz, col);
          }
        }
      }
    }
  }
}

/* ============================================================================
 * 5. Articulated Domestic Chicken Rig Builder (Lazy)
 * ========================================================================== */

function sculptBoneWithMat(model, name, parent, pivot, lo, hi, drawFn) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  model.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const point = (x, y, z, color, matKey) => g.set(Math.round(x) - a, Math.round(y) - b, Math.round(z) - c, color, matKey);
    const clear = (x, y, z) => g.clear(Math.round(x) - a, Math.round(y) - b, Math.round(z) - c);
    const rod = (nodes, color) =>
      g.sculptTaperedSpine(nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })), { color, stepsPerSeg: 44 });
    function loft(profile, start, end, shade) {
      for (let z = start; z <= end; z += 1) {
        const [cy, rx, ry] = profile(z);
        for (let x = -Math.floor(rx); x <= rx; x += 1) {
          const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
          for (let y = Math.ceil(cy - dy); y <= cy + dy; y += 1) {
            const color = shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
            if (color != null) point(x, y, z, color);
          }
        }
      }
    }
    drawFn({ point, rod, loft, clear });
  });
}

function _w7b_orig_build(ctx = {}) {
  const mouth = oralSculpt(BODY_PROFILE, {
    hinge: [0, 34.8, 19],
    lip: MOUTH_LIP,
    tip: 26,
    skin: shadeChickenPlumage,
    gum: ORAL_GUM,
    palate: ORAL_PALATE,
    tongue: ORAL_TONGUE,
  });

  const torsoToNeckPlug = loftSocketPlug(BODY_PROFILE, 10, 1, 0.24, 2);
  const neckToTorsoPlug = loftSocketPlug(BODY_PROFILE, 10, -1, 0.24, 2);
  const neckToHeadPlug = loftSocketPlug(BODY_PROFILE, 15, 1, 0.24, 2);
  const headToNeckPlug = loftSocketPlug(BODY_PROFILE, 15, -1, 0.24, 2);
  const tailToTorsoPlug = loftSocketPlug(BODY_PROFILE, -14, 1, 0.24, 2);

  const builder = rig(ASSET_ID, VOXEL_SIZE, 'avian', ctx, {
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    limits: CHICKEN_JOINT_LIMITS,
    oral: { ...mouth.meta, back: 19, tip: 24 },
    solve(n, t, clip) {
      const isPeck = clip === 'graze' || clip === 'attack_bite';
      const isCrow = clip === 'roar';

      if (n.name === 'neck') {
        if (isPeck) {
          const peck = Math.pow(0.5 + 0.5 * Math.sin(t * 7.2), 2);
          n.rotation.x += 0.35 + 0.58 * peck;
        } else if (isCrow) {
          n.rotation.x -= 0.28;
        }
      } else if (n.name === 'jaw' && (isPeck || isCrow)) {
        n.rotation.x += (isCrow ? 0.34 : 0.2) * (0.5 + 0.5 * Math.sin(t * (isCrow ? 4.5 : 7.2)));
      }
    },
  });

  const _pbrOrigBone = builder.bone.bind(builder);
const _pbrClassify = (name, r, g, b) => {
  const rgb = ((r & 255) << 16) | ((g & 255) << 8) | (b & 255);
  if (name.includes('head') || name.includes('jaw') || name.includes('comb') || name.includes('wattle')) {
    if (rgb === COMB_CRIMSON || rgb === WATTLE_RED || rgb === ORAL_GUM || rgb === ORAL_PALATE || rgb === ORAL_TONGUE) return 'skin_living';
    if (rgb === 0xe0a838 || rgb === 0xb88424) return 'plaster'; // BEAK_GOLD / BEAK_TIP
  }
  if (name.includes('beak') || name.includes('bill')) return 'plaster';
  if (name.includes('leg') || name.includes('foot') || name.includes('claw') || name.includes('shank')) {
    return rgb === 0x2b241e ? 'plaster' : 'scale'; // CLAW_DARK plaster, shanks/toes scale
  }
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
builder.bone = _pbrBone;
  const add = sculptor(builder);

  // 1. Torso: Plump Teardrop Barnyard Chicken Body
  add('torso', 'root', [0, 21, -2], [-11, 10, -17], [11, 31, 15], ({ loft }) => {
    loft(BODY_PROFILE, -15, 10, shadeChickenPlumage);
    torsoToNeckPlug.draw(loft, FEATHER_RUSSET);
  });

  // 2. Neck: Curved Golden-Russet Hackle Neck
  add('neck', 'torso', [0, 24, 10], [-7, 19, 5], [7, 38, 19], ({ point, loft }) => {
    loft(BODY_PROFILE, 10, 15, shadeChickenPlumage);
    neckToTorsoPlug.draw(loft, FEATHER_RUSSET);
    neckToHeadPlug.draw(loft, FEATHER_AMBER);
    fillTaperedTube(point, 0, 24, 10, 0, 35, 15, 4.6, 3.6, (x, y, z) =>
      (x + y) % 2 === 0 ? FEATHER_AMBER(x, y, z) : FEATHER_RUSSET(x, y, z),
    );
  });

  // 3. Head: Scalloped Red Comb, Compact Red Wattles, Dark Obsidian Eyes & Protruding Golden Conical Upper Beak
  sculptBoneWithMat(builder, 'head', 'neck', [0, 36, 15], [-6, 28, 10], [6, 47, 28], ({ point, loft, clear }) => {
    loft(BODY_PROFILE, 15, 26, (x, y, z, v, u) => {
      if (z >= 20 && y < MOUTH_LIP(z)) return null;
      return shadeChickenPlumage(x, y, z, v, u);
    });
    headToNeckPlug.draw(loft, FEATHER_AMBER);
    // Crisp pointed golden keratin upper beak tip
    point(0, 35, 25, BEAK_GOLD(0, 35, 25));
    point(0, 34, 26, BEAK_TIP(0, 34, 26));
    point(0, 34, 27, BEAK_TIP(0, 34, 27));

    // Prominent scalloped crimson comb along the crown (z = 14..21, y = 40..46)
    for (let z = 14; z <= 21; z += 1) {
      const peak =
        z === 15 || z === 17 || z === 19
          ? 45
          : z === 16 || z === 18
            ? 43
            : z === 20
              ? 44
              : 42;
      for (let y = 40; y <= peak; y += 1) {
        point(0, y, z, COMB_CRIMSON);
        if (y <= peak - 2) {
          point(-1, y, z, COMB_CRIMSON);
          point(1, y, z, COMB_CRIMSON);
        }
      }
    }

    // Compact twin hanging crimson wattles tucked neatly beneath the chin
    for (const sx of [-1, 1]) {
      for (let y = 31; y <= 33; y += 1) {
        for (let z = 19; z <= 20; z += 1) {
          point(sx, y, z, WATTLE_RED);
        }
      }
    }
    // Exact lodStep: 2 aligned dark obsidian eyes (lo=[-6,28,10]):
    // L: x=[-4,-3] (bin 1), R: x=[2,3] (bin 4), y=[36,37] (bin 4), z=[18,19] (bin 4).
    // Eliminates blank white 0xfaf5e8 glint winning LOD1 tie-break.
    for (const [x0, x1] of [[-4, -3], [4, 5]]) {
      const s = x0 < 0 ? -1 : 1;
      for (let y = 36; y <= 39; y += 1) {
        for (let z = 18; z <= 21; z += 1) {
          for (const dx of [3, 4, 5]) clear(s * dx, y, z);
        }
      }
      for (let x = x0; x <= x1; x += 1) {
        for (let y = 36; y <= 37; y += 1) {
          for (let z = 18; z <= 19; z += 1) {
            point(x, y, z, EYE_PUPIL, 'eye_cornea');
          }
        }
      }
      for (let x = x0; x <= x1; x += 1) {
        for (let y = 38; y <= 39; y += 1) {
          for (let z = 18; z <= 19; z += 1) {
            point(x, y, z, FEATHER_AMBER(x, y, z), 'eyelid_skin');
          }
        }
      }
    }
    // Interior-only throat bulkhead at z = 18 (enclosed in amber head) + vaulted interior palate at z = 21
    for (let x = -2; x <= 2; x += 1) {
      for (let y = 33; y <= 37; y += 1) point(x, y, 18, mouth.meta.throat);
      point(x, 32, 18, FEATHER_AMBER(x, 32, 18));
      const ax = Math.abs(x);
      const roofY = ax === 0 ? 36 : ax === 1 ? 34 : 33;
      for (let y = 29; y < roofY; y += 1) clear(x, y, 21);
      if (ax === 0) {
        point(0, roofY, 21, mouth.meta.palate);
        point(0, roofY + 1, 21, BEAK_GOLD(0, roofY + 1, 21));
      } else {
        for (let y = roofY; y <= 36; y += 1) point(x, y, 21, FEATHER_AMBER(x, y, 21));
      }
    }
    point(0, 36, 22, BEAK_GOLD(0, 36, 22));
    for (const s of [-1, 1]) point(s * 3, 33, 18, FEATHER_AMBER(s * 3, 33, 18));
  });

  // 4. Jaw: Compact Articulated Lower Beak Mandible (no oversized condyle or teeth)
  sculptBoneWithMat(builder, 'jaw', 'head', [0, 35, 18], [-3, 31, 18], [3, 36, 26], ({ point, rod, loft, clear }) => {
    rod([[-0.8, 34.8, 19, 0.65], [0.8, 34.8, 19, 0.65]], FEATHER_AMBER(0, 35, 19));
    loft(BODY_PROFILE, 22, 25, (x, y, z, v, u) => {
      if (y >= MOUTH_LIP(z)) return null;
      return z >= 23 ? BEAK_TIP(x, y, z) : BEAK_GOLD(x, y, z);
    });
    point(0, 34, 25, BEAK_TIP(0, 34, 25));
    // Solid TMJ anchor tucked inside amber skull (z = 18..20)
    for (let z = 18; z <= 20; z += 1) {
      for (let x = -1; x <= 1; x += 1) {
        for (let y = 34; y <= 35; y += 1) point(x, y, z, FEATHER_AMBER(x, y, z));
      }
    }
    // Interior-only cupped tongue trough at z = 21 enclosed by amber chin & beak walls
    for (let x = -2; x <= 2; x += 1) {
      for (let y = 31; y <= 36; y += 1) clear(x, y, 21);
    }
    point(0, 32, 21, FEATHER_AMBER(0, 32, 21));
    point(0, 33, 21, mouth.meta.tongue);
    for (const s of [-1, 1]) {
      for (let y = 32; y <= 35; y += 1) point(s, y, 21, BEAK_GOLD(s, y, 21));
    }
    point(0, 33, 22, BEAK_GOLD(0, 33, 22));
  });

  // 5. Layered Upright Arched Tail Feathers (`tail`)
  add('tail', 'torso', [0, 21, -14], [-6, 18, -28], [6, 39, -9], ({ point, loft }) => {
    tailToTorsoPlug.draw(loft, FEATHER_MAHOGANY);
    // Layered fan of upright arched dark bronze-slate sickle plumes
    const plumes = [
      [0, 35, -24, 2.2, 1.0],
      [-2, 33, -23, 1.9, 0.9],
      [2, 33, -23, 1.9, 0.9],
      [-4, 29, -21, 1.6, 0.8],
      [4, 29, -21, 1.6, 0.8],
      [0, 37, -21, 1.8, 0.9],
    ];
    for (const [tx, ty, tz, r0, r1] of plumes) {
      fillTaperedTube(point, tx * 0.35, 22, -14, tx, ty, tz, r0, r1, (x, y, z, t) =>
        t > 0.45 ? FEATHER_DARK_PLUME(x, y, z) : t > 0.2 ? FEATHER_BRONZE(x, y, z) : FEATHER_MAHOGANY(x, y, z),
      );
    }
  });

  // 6. Solid 4-Segment Folded Wings hugging the torso flanks along -Z
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const xPad = (a, b) => (sx < 0 ? [-b, -a] : [a, b]);
    const [sx0, sx1] = xPad(6, 13);
    add(
      `wing_${sideName}_shoulder`,
      'torso',
      [sx * 8, 22, 4],
      [sx0, 16, -3],
      [sx1, 28, 9],
      ({ point }) => {
        fillTaperedTube(point, sx * 8.2, 22.8, 5.5, sx * 9.8, 21.8, -0.5, 3.0, 2.8, (x, y, z) =>
          (x + y) % 2 === 0 ? FEATHER_AMBER(x, y, z) : FEATHER_RUSSET(x, y, z),
        );
      },
    );

    const [ix0, ix1] = xPad(7, 14);
    add(
      `wing_${sideName}_inner`,
      `wing_${sideName}_shoulder`,
      [sx * 10, 21, -1],
      [ix0, 14, -11],
      [ix1, 26, 3],
      ({ point }) => {
        fillTaperedTube(point, sx * 9.8, 21.8, 0.5, sx * 10.2, 20.8, -8.5, 2.4, 2.0, (x, y, z) =>
          FEATHER_RUSSET(x, y, z),
        );
        for (let z = -10; z <= 2; z += 1) {
          const t = (2 - z) / 12;
          const yTop = Math.round(24.0 - t * 2.2);
          const yBot = Math.round(16.0 - t * 0.8);
          const xCenter = Math.round(sx * (10.4 + Math.sin(t * Math.PI) * 0.8));
          for (let y = yBot; y <= yTop; y += 1) {
            const yt = (yTop - y) / Math.max(1, yTop - yBot);
            for (let dx = -1; dx <= 1; dx += 1) {
              const col =
                yt > 0.72
                  ? FEATHER_MAHOGANY(xCenter + dx, y, z)
                  : yt > 0.35
                    ? (z % 2 === 0 ? FEATHER_AMBER(xCenter + dx, y, z) : FEATHER_RUSSET(xCenter + dx, y, z))
                    : FEATHER_RUSSET(xCenter + dx, y, z);
              point(xCenter + dx, y, z, col);
            }
          }
        }
      },
    );

    const [wx0, wx1] = xPad(6, 13);
    add(
      `wing_${sideName}_wrist`,
      `wing_${sideName}_inner`,
      [sx * 10, 20, -9],
      [wx0, 14, -18],
      [wx1, 24, -6],
      ({ point }) => {
        for (let z = -17; z <= -8; z += 1) {
          const t = (-8 - z) / 9;
          const yTop = Math.round(22.2 - t * 1.4);
          const yBot = Math.round(16.0 + t * 0.8);
          const xCenter = Math.round(sx * (9.8 - t * 2.4));
          for (let y = yBot; y <= yTop; y += 1) {
            for (let dx = -1; dx <= 1; dx += 1) {
              const col =
                y <= yBot + 1 || t > 0.55
                  ? FEATHER_DARK_PLUME(xCenter + dx, y, z)
                  : y >= yTop - 1
                    ? FEATHER_AMBER(xCenter + dx, y, z)
                    : FEATHER_MAHOGANY(xCenter + dx, y, z);
              point(xCenter + dx, y, z, col);
            }
          }
        }
      },
    );

    const [tx0, tx1] = xPad(2, 10);
    add(
      `wing_${sideName}_tip`,
      `wing_${sideName}_wrist`,
      [sx * 7, 19, -15],
      [tx0, 15, -23],
      [tx1, 23, -13],
      ({ point }) => {
        for (let z = -22; z <= -14; z += 1) {
          const t = (-14 - z) / 8;
          const yTop = Math.round(21.2 - t * 1.0);
          const yBot = Math.round(17.2 + t * 1.0);
          const xCenter = Math.round(sx * (7.4 - t * 3.8));
          const halfThick = t > 0.65 ? 0 : 1;
          for (let y = yBot; y <= yTop; y += 1) {
            for (let dx = -halfThick; dx <= halfThick; dx += 1) {
              const col = t > 0.45 ? FEATHER_DARK_PLUME(xCenter + dx, y, z) : FEATHER_BRONZE(xCenter + dx, y, z);
              point(xCenter + dx, y, z, col);
            }
          }
        }
      },
    );
  }

  // 7. Three-Segment Chicken Legs (`leg_{L,R}_upper -> leg_{L,R}_lower -> foot_{L,R}`)
  for (const [sideName, sx] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const lx = sx * 4;
    // 7a. Plump feathered drumstick
    add(
      `leg_${sideName}_upper`,
      'torso',
      [lx, 14, -1],
      [lx - 3, 7, -5],
      [lx + 3, 17, 3],
      ({ point }) => {
        fillTaperedTube(point, lx, 15, -1, lx, 8, -2, 2.7, 1.5, (x, y, z, t) =>
          t < 0.72 ? FEATHER_CREAM(x, y, z) : LEG_YELLOW(x, y, z),
        );
      },
    );

    // 7b. Golden scaly tarsus with small rear spur
    add(
      `leg_${sideName}_lower`,
      `leg_${sideName}_upper`,
      [lx, 8, -2],
      [lx - 2, 1, -5],
      [lx + 2, 10, 2],
      ({ point }) => {
        fillTaperedTube(point, lx, 8, -2, lx, 2, 0, 1.25, 1.05, (x, y, z) =>
          LEG_YELLOW(x, y, z),
        );
        // Small sharp rear spur
        point(lx, 5, -3, CLAW_DARK(lx, 5, -3));
        point(lx, 5, -4, CLAW_DARK(lx, 5, -4));
      },
    );

    // 7c. Spread 3-front + 1-hind clawed chicken foot strictly grounded at y = 0
    add(
      `foot_${sideName}`,
      `leg_${sideName}_lower`,
      [lx, 2, 0],
      [lx - 4, 0, -5],
      [lx + 4, 3, 7],
      ({ point }) => {
        // Ankle pad
        for (let dx = -1; dx <= 1; dx += 1) {
          point(lx + dx, 0, 0, LEG_YELLOW(lx + dx, 0, 0));
          point(lx + dx, 1, 0, LEG_YELLOW(lx + dx, 1, 0));
        }
        // Three forward clawed toes strictly on y = 0..1
        const frontToes = [
          [0, 6],
          [-3, 5],
          [3, 5],
        ];
        for (const [tx, tz] of frontToes) {
          const steps = 7;
          for (let i = 0; i <= steps; i += 1) {
            const t = i / steps;
            const px = Math.round(lx + tx * t);
            const pz = Math.round(tz * t);
            const col = t > 0.82 ? CLAW_DARK(px, 0, pz) : LEG_YELLOW(px, 0, pz);
            point(px, 0, pz, col);
            if (t < 0.7) point(px, 1, pz, LEG_YELLOW(px, 1, pz));
          }
        }
        // Short rear hallux toe with claw
        for (let z = -4; z <= -1; z += 1) {
          point(lx, 0, z, z === -4 ? CLAW_DARK(lx, 0, z) : LEG_YELLOW(lx, 0, z));
        }
      },
    );
  }

  const handle = builder.complete();
  handle.motionFit = ctx.motionFit ?? MOTION_FIT;
  handle.groundOffsetY = 0;
  return wrapChickenWalkGait(handle);
}

function toJointMap(src) {
  if (!Array.isArray(src)) return src;
  const map = Object.create(null);
  for (const j of src) map[j.name] = j;
  return map;
}

function applyChickenWalkGait(joints, t, clip) {
  const key = typeof clip === 'string' ? clip : 'idle';
  if (key !== 'walk' && key !== 'run' && key !== 'prowl' && key !== 'backstep') return;
  const speed = key === 'run' ? 1.55 : key === 'prowl' ? 0.68 : key === 'backstep' ? -0.75 : 1.0;
  const amp = key === 'prowl' ? 0.65 : key === 'run' ? 1.2 : 1.0;
  const phi = t * Math.PI * 2 * MOTION_PROFILE.strideHz * speed + 4.65;
  const s = Math.sin(phi);
  const bob = Math.abs(Math.sin(phi));
  const nod = Math.sin(phi * 2 + 0.4);
  const touched = [];
  const touch = (name) => {
    const j = joints[name];
    if (j) touched.push(j);
    return j;
  };
  const torso = touch('torso');
  if (torso) {
    torso.rotation.x = (0.06 + 0.08 * bob) * amp;
    torso.rotation.z = -0.14 * s * amp;
    torso.rotation.y = -0.09 * s * amp;
    torso.position.y = torso.pivotLocal.y + 0.004 * bob * amp;
  }
  const neck = touch('neck');
  if (neck) neck.rotation.x = (0.14 + 0.34 * nod) * amp;
  const head = touch('head');
  if (head) head.rotation.x = (-0.08 - 0.22 * nod) * amp;
  const tail = touch('tail');
  if (tail) {
    tail.rotation.x = -0.20 * nod * amp;
    tail.rotation.y = 0.18 * s * amp;
  }
  const mainRx = torso ? torso.rotation.x : 0;
  for (const [side, dir] of [['L', 1], ['R', -1]]) {
    const swing = s * dir;
    const lift = Math.max(0, swing);
    const back = Math.max(0, -swing);
    const up = touch(`leg_${side}_upper`);
    const lo = touch(`leg_${side}_lower`);
    const ft = touch(`foot_${side}`);
    if (up) up.rotation.x = (-0.72 * lift + 0.40 * back) * amp;
    if (lo) lo.rotation.x = 0.90 * lift * amp;
    if (ft) ft.rotation.x = -(mainRx + (up ? up.rotation.x : 0) + (lo ? lo.rotation.x : 0) * 0.75) - 0.14 * lift * amp;
    const ws = touch(`wing_${side}_shoulder`);
    if (ws) ws.rotation.z += (side === 'L' ? -1 : 1) * 0.18 * bob * amp;
  }
  for (const j of touched) commitJoint(j);
}

function wrapChickenWalkGait(handle) {
  const baseAnimate = handle.animate.bind(handle);
  const baseBindMotion = handle.bindMotion.bind(handle);
  handle.animate = function animateChicken(t, clip = 'idle', params) {
    const res = baseAnimate(t, clip, params);
    if (res === false) return false;
    applyChickenWalkGait(handle.joints, t, clip);
    return res;
  };
  handle.bindMotion = function bindChickenMotion(group, dna, instanceId) {
    const driver = baseBindMotion(group, dna, instanceId);
    const baseUpdate = driver.update.bind(driver);
    const jmap = toJointMap(driver.handle.joints);
    driver.update = function updateChicken(t, clip = 'idle', params) {
      const res = baseUpdate(t, clip, params);
      if (res === false) return false;
      applyChickenWalkGait(jmap, t, clip);
      return res;
    };
    return driver;
  };
  return handle;
}

/* ============================================================================
 * 6. Lazy Pack Entry & Standard Polymorphic Exports
 * ========================================================================== */

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.3, y: 0, z: -0.24 }),
  max: Object.freeze({ x: 0.3, y: 0.38, z: 0.23 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    kind: 'box',
    purpose: 'solid',
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.11, y: 0, z: -0.18 }),
      max: Object.freeze({ x: 0.11, y: 0.36, z: 0.19 }),
    }),
  }),
]);

const CREATURE_SOCKETS = Object.freeze({
  muzzle: Object.freeze({
    bone: 'head',
    offset: Object.freeze([0, Number((-1.2 * VOXEL_SIZE).toFixed(5)), Number((9 * VOXEL_SIZE).toFixed(5))]),
  }),
  tail_tip: Object.freeze({ bone: 'tail', offset: Object.freeze([0, 0.12, -0.09]) }),
});

const BUDGET = Object.freeze({
  voxelSizeMeters: VOXEL_SIZE,
  maxVertices: 80000,
  maxDrawCalls: 22,
});

const ICON_RECIPE = Object.freeze({
  recipeId: 'icon_c4_wildlife_chicken',
  kind: 'creature_portrait',
  coatHex: 0xa8552a,
  eyeHex: 0xd62828,
});

const CREATURE_META = Object.freeze({
  rigCategory: 'avian',
  sizeTier: 'small_bird',
  voxelSizeMeters: VOXEL_SIZE,
  sockets: CREATURE_SOCKETS,
  colliders: COLLIDERS,
  animateStates: AVAILABLE_ACTIONS,
  eyeProfile,
  eyeSockets,
  intelligenceTier,
  emergentActions,
});

function _w7b_orig_buildVisual(ctx = {}) {
  const handle = build({
    ...ctx,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
  });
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

function _w7b_orig_createInstance() {
  return new ArticulatedCreatureSculptBase({
    id: ASSET_ID,
    name: '庭院家鸡',
    nameEn: 'Domestic Chicken',
    lore: '圆润活泼的庭院家鸡，栗红与琥珀羽衣配鲜红齿状鸡冠与双肉垂，四段折翼收拢贴体，翘尾羽叠层分明，三趾利爪稳立地面啄食。',
    icon: ICON_RECIPE.recipeId,
    tags: ['fauna', 'wildlife', 'chicken', 'avian', 'poultry', 'farm'],
    rigCategory: 'avian',
    voxelSize: VOXEL_SIZE,
    buildRigFn() {
      return build({
        lodLevel: 0,
        motionProfile: MOTION_PROFILE,
        availableActions: AVAILABLE_ACTIONS,
        motionFit: MOTION_FIT,
      });
    },
    animateRigFn(handle, animState = 'idle', elapsed = 0) {
      if (handle && typeof handle.animate === 'function') {
        handle.animate(elapsed, animState);
      }
    },
  });
}

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  packId: PACK_ID,
  name: '庭院家鸡',
  nameEn: 'Domestic Chicken',
  lore: '圆润活泼的庭院家鸡，栗红与琥珀羽衣配鲜红齿状鸡冠与双肉垂，四段折翼收拢贴体，翘尾羽叠层分明，三趾利爪稳立地面啄食。',
  category: 'fauna',
  subCategory: 'poultry',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  creatureFamily: Object.freeze({
    version: 1,
    id: 'chicken',
    ranks: Object.freeze(['adult']),
    forms: Object.freeze(['base', 'fan_tail']),
  }),
  tags: Object.freeze([
    'fauna',
    'wildlife',
    'chicken',
    'avian',
    'poultry',
    'farm',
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
  creatureMeta: CREATURE_META,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile,
  intelligenceTier,
  emergentActions,
  createInstance,
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
