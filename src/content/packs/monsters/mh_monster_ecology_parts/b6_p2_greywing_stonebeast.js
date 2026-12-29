
function _w12WrapBones(rigObj, bonePrimaryFn, classifyRgbFn) {
  if (!rigObj || typeof rigObj.bone !== 'function') return rigObj;
  const _origBone = rigObj.bone.bind(rigObj);
  rigObj.bone = (bName, parent, origin, dims, anchor, sculptFn) => !sculptFn ? _origBone(bName, parent, origin, dims, anchor, sculptFn) : _origBone(
    bName, parent, origin, dims, anchor,
    (g, ...rest) => {
      const primary = bonePrimaryFn(String(bName || ''));
      if (g && Array.isArray(g.materialKeys)) {
        g.materialKeys = [primary];
        g._matIndexByKey = new Map([[primary, 1]]);
      }
      if (typeof sculptFn === 'function') sculptFn(g, ...rest);
      if (classifyRgbFn && g && g.cells && typeof g._resolveMatId === 'function') {
        const cells = g.cells;
        for (let i = 0; i < cells.length; i += 1) {
          const v = cells[i];
          if (!v || ((v >>> 24) !== 1)) continue;
          const rgb = v & 0xFFFFFF;
          const r = (rgb >>> 16) & 0xFF;
          const gr = (rgb >>> 8) & 0xFF;
          const b = rgb & 0xFF;
          const nextKey = classifyRgbFn(String(bName || ''), r, gr, b, primary);
          if (nextKey && nextKey !== primary) {
            cells[i] = (g._resolveMatId(nextKey) << 24) | rgb;
          }
        }
      }
    }
  );
  return rigObj;
}

/**
 * @file src/content/packs/monsters/mh_monster_ecology_parts/b6_p2_greywing_stonebeast.js
 * S5_PHASE2 Wave P2F28 Seat neon04:
 * `c6_mhe_greywing_stonebeast` (packId: `pack_c6_mh_monster_ecology_parts`)
 * 灰翼石兽 / Greywing Gargoyle Stonebeast.
 *
 * Creature V3.2 upgrades:
 * - Monster-Hunter-tier winged granite gargoyle stonebeast lofted continuously (`axialProfile`
 *   + `sculptor` + `loftSocketPlug`) from a 3-segment stone-mace tail (`tail_0 -> tail_1 -> tail_2`)
 *   through muscular stone-armored pelvis, broad ridge-spined chest (`torso`), thick stone-maned
 *   neck (`neck_0 -> neck_1`), and heavy leonine horned skull (`head`).
 * - Swept calcified granite brow horns (`horn_L`, `horn_R`), luminous amber-gold eyes, and heavy
 *   fanged jaws articulated via `oralSculpt` (`oral: mouth.meta`, `mouth.upper`, `mouth.lower`,
 *   `mouth.condyle`, `mouth.dentition`) with sealed cranial throat wall.
 * - Mandatory 4-segment articulated broad grey stone-membrane wings
 *   (`wing_{L,R}_shoulder -> inner -> wrist -> tip`) with calcified bone leading-edge spars,
 *   wrist thumb spurs, and scalloped granite-slate wing membranes.
 * - Four heavy clawed stone limbs (`leg_{FL,FR,BL,BR}_upper -> lower -> paw_{FL,FR,BL,BR}`)
 *   strictly flush at `y = 0` on both LOD0 and LOD1, paired with `JointConstraints`
 *   (`jointLimits`) and `motionFit` (`preset: 'heavy'`, FL/FR/BL/BR contacts + `muzzle` anchor).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { IsekaiMonsterEcologyArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug, sweepTransportTube } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "construct_golem",
  archetype: "heavy_biped",
  intelligenceTier: "Low",
  dignityTier: "StoicConstruct",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#4a4642",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.65,
      eyeGlowHex: "#6ef2d8",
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
        -0.192,
        0.048,
        0.144
      ],
      "max": [
        -0.168,
        0.096,
        0.216
      ]
    },
    "center": [
      -0.18,
      0.072,
      0.18
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.024,
    "pupilShape": "GlowingCore",
    "irisHex": "#6ef2d8",
    "eyelidHex": 4869716,
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#6ef2d8",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.192,
        0.048,
        0.144
      ],
      "max": [
        0.216,
        0.096,
        0.216
      ]
    },
    "center": [
      0.204,
      0.072,
      0.18
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.024,
    "pupilShape": "GlowingCore",
    "irisHex": "#6ef2d8",
    "eyelidHex": 4869716,
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#6ef2d8",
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


export const ASSET_ID = 'c6_mhe_greywing_stonebeast';
export const PACK_ID = 'pack_c6_mh_monster_ecology_parts';

function _w16aLoftTube(pointFn, nodes, shadeFn, opts = {}) {
  const rxMul = opts.rxMul ?? 1.04;
  const ryMul = opts.ryMul ?? 1.06;
  const stations = nodes.map((pt) => {
    const [x, y, z, r = 1.0] = pt;
    const rad = Math.max(0.55, r);
    return { x, y, z, rx: rad * rxMul, ry: rad * ryMul };
  });
  const colFn = typeof shadeFn === 'function' ? shadeFn : () => shadeFn;
  return sweepTransportTube(
    (x, y, z, col) => pointFn(x, y, z, col),
    stations,
    (x, y, z, u, v, t) => colFn(x, y, z, u, v, t),
    {
      capStart: opts.capStart ?? true,
      capEnd: opts.capEnd ?? true,
      linear: opts.linear ?? false,
      relief: opts.relief ?? null,
      maxReliefPad: opts.maxReliefPad ?? 2.0,
    }
  );
}

const VOXEL_SIZE_M = 0.024; // 2.4cm per voxel (~1.65m tall hunched gargoyle, ~3.4m wingspan)

const evenLo = (v) => Math.floor(v / 2) * 2;
const cAt = (c, x, y, z) => (typeof c === 'function' ? c(x, y, z) : c);

function wrapPart(rawPart) {
  return (name, parent, pivot, lo, hi, draw) =>
    rawPart(name, parent, pivot, lo, hi, ({ point, loft }) => {
      const safePoint = (x, y, z, col) => {
        if (col != null) point(x, y, z, cAt(col, x, y, z));
      };
      const safeRod = (nodes, col) =>
        _w16aLoftTube(point, nodes, (x, y, z) => {
          const wx = x + lo[0];
          const wy = y + lo[1];
          const wz = z + lo[2];
          const res = typeof col === 'function' ? col(wx, wy, wz) : col;
          return cAt(res, wx, wy, wz);
        }, { rxMul: 1.08, ryMul: 1.12, relief: (u, v, t) => Math.sin(t * 9.0 + u * 2.0) * 0.25 });
      const safeLoft = (profile, start, end, shade) =>
        loft(profile, start, end, (x, y, z, v, u, depth) => {
          const res = typeof shade === 'function' ? shade(x, y, z, v, u, depth) : shade;
          return res == null ? null : cAt(res, x, y, z);
        });
      draw({ point: safePoint, loft: safeLoft, rod: safeRod });
    });
}

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/* ============================================================================
 * 1. Greywing Gargoyle Stonebeast Palette (Granite Armor, Bone Spars, Amber Eyes)
 * ========================================================================== */

const PAL = Object.freeze({
  graniteMid: paint('ashlar', 0x6b7280),
  graniteLight: paint('ashlar', 0x949ba6),
  graniteDark: paint('ashlar', 0x454b54),
  graniteSlate: paint('ashlar', 0x58606d),
  graniteDeep: paint('ashlar', 0x333840),
  mossDust: paint('plaster', 0x7c857a),
  bellyStone: paint('plaster', 0x8a919c),
  underCore: paint('ashlar', 0x4b525c),
  hornBone: paint('plaster', 0xbab4a8),
  hornShadow: paint('ashlar', 0x7d7a72),
  hornTip: paint('ashlar', 0x32363d),
  wingSpar: paint('plaster', 0xa6acb6),
  wingMembrane: paint('ashlar', 0x505662),
  wingMembraneDark: paint('ashlar', 0x3c414b),
  wingMembraneInner: paint('plaster', 0x69707d),
  clawObsidian: paint('ashlar', 0x262930),
  eyeAmber: paint('glaze', 0xf59e0b),
  eyeGlint: 0xfef08a,
  eyePupil: 0x1a120a,
  noseStone: 0x2c3038,
  throat: 0x381d25,
  gum: 0x7f3d44,
  palate: 0x693038,
  tongue: 0xa14f58,
  fang: 0xeae5dc,
});

/* ============================================================================
 * 2. Motion Profile, Joint Limits, Heavy Quadruped Contact Fit & Actions
 * ========================================================================== */

export const EYE_PROFILE = Object.freeze({ pupilShape: 'GlowingCore', nocturnalDilate: 0.1, nightGlow: 0.85, moodTint: 'arcane_ember' });

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.216, 0.024, 0.12]),
      max: Object.freeze([-0.168, 0.144, 0.264]),
    }),
    center: Object.freeze([-0.192, 0.072, 0.18]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.024,
    pupilShape: 'GlowingCore',
    irisHex: 0xf0a030,
    eyelidHex: 0x4a4e54,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.192, 0.024, 0.12]),
      max: Object.freeze([0.24, 0.144, 0.264]),
    }),
    center: Object.freeze([0.216, 0.072, 0.18]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.024,
    pupilShape: 'GlowingCore',
    irisHex: 0xf0a030,
    eyelidHex: 0x4a4e54,
    nocturnal: false,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;

export const GREYWING_MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 1.48,
  sway: 0.048,
  lateral: 0.022,
  counter: 0.056,
  tailLag: 0.54,
  crestLag: 0.2,
  curiosity: 0.26,
  breathHz: 0.44,
  breath: 0.012,
  windup: 0.36,
  strike: 0.16,
  recovery: 0.4,
  intelligenceTier: 'Instinct',
  attackStyle: 'raptor_talon_dive',
  emergentActions: Object.freeze(['sun_bask', 'doze', 'flee_panic']),
  wingBind: 'spread',
  anatomicalPreset: 'heavy',
  eyeProfile: EYE_PROFILE,
});

export const GREYWING_AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'attack',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_wing_gust',
  'roar',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const GREYWING_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.24, 0.26], ry: [-0.22, 0.22], rz: [-0.15, 0.15] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.42, 0.56], ry: [-0.46, 0.46], rz: [-0.22, 0.22] }),
  neck_1: jointLimits('neck_1', false, { rx: [-0.38, 0.52], ry: [-0.48, 0.48], rz: [-0.22, 0.22] }),
  head: jointLimits('head', false, { rx: [-0.4, 0.48], ry: [-0.55, 0.55], rz: [-0.24, 0.24] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.36, 0.44], ry: [-0.55, 0.55], rz: [-0.25, 0.25] }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.38, 0.46], ry: [-0.6, 0.6], rz: [-0.28, 0.28] }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.42, 0.5], ry: [-0.65, 0.65], rz: [-0.3, 0.3] }),
  wing_L_shoulder: jointLimits('wing_L_shoulder', false, { rx: [-0.44, 0.44], ry: [-0.52, 0.52], rz: [-1.18, 0.96] }),
  wing_R_shoulder: jointLimits('wing_R_shoulder', false, { rx: [-0.44, 0.44], ry: [-0.52, 0.52], rz: [-0.96, 1.18] }),
  wing_L_inner: jointLimits('wing_L_inner', false, { rx: [-0.36, 0.36], ry: [-0.46, 0.46], rz: [-0.92, 0.92] }),
  wing_R_inner: jointLimits('wing_R_inner', false, { rx: [-0.36, 0.36], ry: [-0.46, 0.46], rz: [-0.92, 0.92] }),
  wing_L_wrist: jointLimits('wing_L_wrist', false, { rx: [-0.34, 0.34], ry: [-0.42, 0.42], rz: [-0.85, 0.85] }),
  wing_R_wrist: jointLimits('wing_R_wrist', false, { rx: [-0.34, 0.34], ry: [-0.42, 0.42], rz: [-0.85, 0.85] }),
  wing_L_tip: jointLimits('wing_L_tip', false, { rx: [-0.3, 0.3], ry: [-0.36, 0.36], rz: [-0.74, 0.74] }),
  wing_R_tip: jointLimits('wing_R_tip', false, { rx: [-0.3, 0.3], ry: [-0.36, 0.36], rz: [-0.74, 0.74] }),
});

// Gargoyle stonebeast axial profile [z, centreY, rx, ry] from mace-tail (-52) to lion muzzle (+42)
const STONEBEAST_SECTIONS = axialProfile([
  [-52, 24.0, 2.2, 2.2],
  [-46, 24.5, 4.4, 4.4],
  [-41, 25.5, 2.8, 2.8],
  [-34, 27.5, 3.4, 3.4],
  [-26, 30.5, 4.4, 4.4],
  [-20, 32.5, 8.8, 8.2],
  [-12, 33.5, 10.2, 9.4],
  [-4, 34.5, 9.8, 9.2],
  [4, 37.0, 11.4, 10.6],
  [12, 39.5, 12.2, 11.2],
  [17, 42.5, 10.0, 9.6],
  [21, 45.5, 8.2, 8.0],
  [25, 48.0, 7.6, 7.6],
  [29, 50.8, 9.4, 9.4],
  [35, 50.2, 8.8, 8.6],
  [41, 48.8, 7.4, 7.0],
  [46, 47.6, 4.8, 4.6],
]);

const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const GREYWING_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'heavy',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'paw_FL']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 0.024]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'paw_FR']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 0.024]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'paw_BL']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 0.024]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'paw_BR']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 0.024]),
      ...FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -2 * VOXEL_SIZE_M, 13 * VOXEL_SIZE_M]),
      ...FIT_FRAME,
    }),
  ]),
});

/* ============================================================================
 * 3. Procedural Granite & Stone-Armor Shading Helpers
 * ========================================================================== */

function shadeStoneBody(x, y, z, v = 0, u = 0, depth = 0) {
  if (depth > 2.4) return PAL.underCore;
  const ax = Math.abs(x);
  const n = hash3(x >> 1, y >> 1, z >> 1);
  // Chiseled granite seam cracks & weathered ashlar mottling
  const isCrack = ((x * 5 + y * 7 + z * 3) & 31) === 0 && n > 0.58;
  if (isCrack) return PAL.graniteDeep;
  // Dorsal ridge plating along spine
  if (v > 0.62 && ax <= 3) return n > 0.42 ? PAL.graniteLight : PAL.hornBone;
  // Lichen / parapet weathering on upper flanks
  if (v > 0.25 && n > 0.84) return PAL.mossDust;
  // Armored rib-plate chest & belly
  if (z >= 4 && z <= 16 && v < -0.22) {
    return (z & 2) === 0 ? PAL.bellyStone : PAL.graniteMid;
  }
  if (v < -0.45) return PAL.bellyStone;
  if (v > 0.32) return n > 0.45 ? PAL.graniteSlate : PAL.graniteDark;
  return n > 0.52 ? PAL.graniteMid : PAL.graniteSlate;
}

function shadeStoneHead(x, y, z) {
  const ax = Math.abs(x);
  const n = hash3(x, y, z);
  // Broad dark stone nose bridge & snout tip
  if (z >= 39 && ax <= 3 && y >= 47 && y <= 50) return PAL.noseStone;
  // Heavy chiseled stone lion brow & cheekbone ridges
  if (y >= 52 && z >= 28 && z <= 36) return n > 0.4 ? PAL.graniteLight : PAL.graniteMid;
  // Chiseled stone mane collar framing rear skull
  if (z <= 28 && (ax >= 5 || y >= 53)) return n > 0.45 ? PAL.graniteDark : PAL.graniteSlate;
  if (n > 0.82) return PAL.mossDust;
  return n > 0.48 ? PAL.graniteMid : PAL.graniteSlate;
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
 * 4. Creature V3.2 Visual Builder
 * ========================================================================== */

function _w8aOrig_buildVisual(ctx = {}) {
  const jawHinge = [0, 47, 29];
  const mouth = oralSculpt(STONEBEAST_SECTIONS, {
    hinge: jawHinge,
    lip: () => 48.0,
    tip: 46,
    baleen: false,
    skin: shadeStoneHead,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
    fang: PAL.fang,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'quadruped', ctx, {
    lodStep: 2,
    oral: { ...mouth.meta, back: 33, tip: 43 },
    limits: GREYWING_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? GREYWING_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? GREYWING_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? GREYWING_AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      const isFly =
        clip === 'fly' ||
        clip === 'fly_flap' ||
        clip === 'takeoff' ||
        clip === 'attack_wing_gust' ||
        clip === 'special';
      const isGlide = clip === 'fly_glide';
      const isAttack =
        clip === 'attack' ||
        clip === 'attack_bite' ||
        clip === 'attack_tail_slam' ||
        clip === 'roar';

      // Broad 4-segment grey granite membrane wing kinematics
      if (n.name.startsWith('wing_')) {
        const s = n.side;
        const beat = isFly
          ? Math.sin(t * 5.6)
          : isGlide
            ? 0.09 * Math.sin(t * 1.6)
            : isAttack
              ? 0.35 * Math.sin(t * 7.2)
              : 0.04 * Math.sin(t * 1.8);
        if (n.name.endsWith('_shoulder')) {
          n.rotation.z = s * (isFly ? 0.56 * beat : isGlide ? 0.14 : -0.18 + 0.06 * beat);
        } else if (n.name.endsWith('_inner')) {
          n.rotation.z = s * (isFly ? 0.44 * Math.sin(t * 5.6 - 0.45) : -0.06);
        } else if (n.name.endsWith('_wrist')) {
          n.rotation.z = s * (isFly ? 0.38 * Math.sin(t * 5.6 - 0.9) : -0.08);
        } else if (n.name.endsWith('_tip')) {
          n.rotation.z = s * (isFly ? 0.32 * Math.sin(t * 5.6 - 1.35) : -0.05);
        }
      }

      // Heavy stone mace-tail counterbalance & slam sweep
      if (n.name.startsWith('tail_')) {
        const idx = Number(n.name.split('_')[1] || 0);
        const amp = clip === 'attack_tail_slam' || clip === 'special' ? 0.36 : 0.14;
        const spd = clip === 'attack_tail_slam' ? 6.2 : 2.6;
        n.rotation.y += Math.sin(t * spd - idx * 0.55) * amp;
        if (clip === 'attack_tail_slam') {
          n.rotation.x += Math.cos(t * spd - idx * 0.4) * 0.18;
        }
      }
    },
  });
  _w12WrapBones(rigHandle, (b) => b.startsWith('wing') ? 'ashlar' : 'stone', (b, r, g, bl, p) => {
      if (r > 195 && g > 185 && bl > 155) return 'plaster';
      if (g > r + 15 && g > bl + 10) return 'foliage';
      if (bl > 175 && g > 165 && r < 140) return 'emissive_rune';
      if (r > 125 && g > 125 && bl > 125 && Math.abs(r - bl) < 22) return 'ashlar';
      return p;
    });

  const part = wrapPart(sculptor(rigHandle));
  const partEye = (name, parent, pivot, lo, hi, fn) =>
    rigHandle.bone(name, parent, pivot, lo.map((n, i) => hi[i] - n + 1), pivot.map((v, i) => v - lo[i]), (g) => {
      const rawPart = wrapPart(sculptor({ bone: (_n, _p, _pv, _d, _lp, inner) => { if (typeof inner === 'function') inner(g); } }));
      const setMat = (x, y, z, col, mat) => {
        const c = cAt(typeof col === 'function' ? col(x, y, z) : col, x, y, z);
        const ix = Math.round(x) - lo[0];
        const iy = Math.round(y) - lo[1];
        const iz = Math.round(z) - lo[2];
        if (ix >= 0 && iy >= 0 && iz >= 0 && ix <= hi[0] - lo[0] && iy <= hi[1] - lo[1] && iz <= hi[2] - lo[2]) {
          if (!c) g.clear(ix, iy, iz);
          else g.set(ix, iy, iz, c, mat);
        }
      };
      rawPart(name, parent, pivot, lo, hi, (ops) => fn(ops, setMat));
    });

  // --------------------------------------------------------------------------
  // 1. AXIAL BODY: Pelvis, Spined Granite Torso, Armored Neck & 3-Segment Mace Tail
  // --------------------------------------------------------------------------
  const axialSpecs = [
    { name: 'pelvis', parent: 'root', from: -22, to: -4, pivot: -12, bend: 0.24 },
    { name: 'torso', parent: 'pelvis', from: -4, to: 16, pivot: -4, bend: 0.26 },
    { name: 'neck_0', parent: 'torso', from: 16, to: 22, pivot: 16, bend: 0.36 },
    { name: 'neck_1', parent: 'neck_0', from: 22, to: 28, pivot: 22, bend: 0.38 },
    { name: 'tail_0', parent: 'pelvis', from: -31, to: -22, pivot: -22, bend: 0.42 },
    { name: 'tail_1', parent: 'tail_0', from: -41, to: -31, pivot: -31, bend: 0.44 },
    { name: 'tail_2', parent: 'tail_1', from: -52, to: -41, pivot: -41, bend: 0.46 },
  ];

  for (const { name, parent, from, to, pivot, bend } of axialSpecs) {
    const isTail = name.startsWith('tail_');
    const isTorso = name === 'torso';
    const isPelvis = name === 'pelvis';
    const isNeck = name.startsWith('neck_');
    const plug =
      parent === 'root'
        ? null
        : loftSocketPlug(STONEBEAST_SECTIONS, pivot, isTail ? 1 : -1, bend, 2);
    const [pivotCy] = STONEBEAST_SECTIONS(pivot);
    const zLo = evenLo(Math.min(from - 4, plug?.from ?? from));
    const zHi = Math.max(to + 4, plug?.to ?? to);
    const [cyFrom, rxFrom, ryFrom] = STONEBEAST_SECTIONS(from);
    const [cyTo, rxTo, ryTo] = STONEBEAST_SECTIONS(to);
    const rxMax = Math.ceil(Math.max(rxFrom, rxTo)) + (isTorso ? 6 : 5);
    const yLo = evenLo(Math.floor(Math.min(cyFrom - ryFrom, cyTo - ryTo)) - 5);
    const yHi = Math.ceil(Math.max(cyFrom + ryFrom, cyTo + ryTo)) + (isTorso ? 9 : 7);

    part(name, parent, [0, Math.round(pivotCy), pivot], [evenLo(-rxMax), yLo, zLo], [rxMax, yHi, zHi], ({ point, loft, rod }) => {
      if (plug) plug.draw(loft, PAL.graniteDark);
      loft(STONEBEAST_SECTIONS, from, to, (x, y, z, v, u, depth) =>
        shadeStoneBody(x, y, z, v, u, depth)
      );

      // Torso: jagged granite dorsal spine plates & broad armored shoulder pauldrons
      if (isTorso) {
        for (const sz of [-1, 4, 9, 14]) {
          const [cy, , ry] = STONEBEAST_SECTIONS(sz);
          const topY = Math.round(cy + ry);
          _w16aLoftTube(point, 
            [
              [0, topY - 1, sz, 2.0],
              [0, topY + 4.2, sz - 1.4, 1.3],
              [0, topY + 6.5, sz - 2.6, 0.7],
            ],
            (x, y) => (y >= topY + 4 ? PAL.hornBone : PAL.graniteLight)
          , { rxMul: 1.08, ryMul: 1.12, relief: (u, v, t) => Math.sin(t * 9.0 + u * 2.0) * 0.25 });
        }
        // Shoulder granite ridge spikes framing wing roots
        for (const s of [-1, 1]) {
          _w16aLoftTube(point, 
            [
              [s * 10, 44, 11, 2.8],
              [s * 13.5, 48.5, 10, 2.0],
              [s * 15.0, 51.0, 8.5, 1.1],
            ],
            (x, y) => (y >= 49 ? PAL.hornBone : PAL.graniteLight)
          , { rxMul: 1.08, ryMul: 1.12, relief: (u, v, t) => Math.sin(t * 9.0 + u * 2.0) * 0.25 });
        }
      }

      // Pelvis: rear dorsal granite ridge plate
      if (isPelvis) {
        for (const sz of [-16, -9]) {
          const [cy, , ry] = STONEBEAST_SECTIONS(sz);
          const topY = Math.round(cy + ry);
          _w16aLoftTube(point, 
            [
              [0, topY - 1, sz, 1.8],
              [0, topY + 3.6, sz - 1.2, 0.9],
            ],
            PAL.graniteLight
          , { rxMul: 1.08, ryMul: 1.12, relief: (u, v, t) => Math.sin(t * 9.0 + u * 2.0) * 0.25 });
        }
      }

      // Neck: thick chiseled stone lion mane collar plates
      if (isNeck) {
        const zMid = Math.round((from + to) * 0.5);
        const [cy, rx, ry] = STONEBEAST_SECTIONS(zMid);
        for (const s of [-1, 1]) {
          _w16aLoftTube(point, 
            [
              [s * (rx * 0.72), cy + ry * 0.25, zMid, 2.4],
              [s * (rx * 0.98), cy + ry * 0.45, zMid - 2.2, 1.5],
            ],
            PAL.graniteDark
          , { rxMul: 1.08, ryMul: 1.12, relief: (u, v, t) => Math.sin(t * 9.0 + u * 2.0) * 0.25 });
        }
      }

      // Tail tip (`tail_2`): heavy spiked granite hammer-mace club
      if (name === 'tail_2') {
        fillEllipsoid(point, 0, 24.5, -47.0, 5.2, 4.8, 5.0, (x, y, z) => {
          const n = hash3(x, y, z);
          if (Math.abs(x) >= 4 || y >= 28) return PAL.graniteLight;
          return n > 0.45 ? PAL.graniteDark : PAL.graniteSlate;
        });
        // Lateral & dorsal mace spikes
        for (const s of [-1, 1]) {
          _w16aLoftTube(point, 
            [
              [s * 4.2, 24.5, -47.0, 1.7],
              [s * 7.8, 25.0, -47.5, 0.8],
            ],
            PAL.hornBone
          , { rxMul: 1.08, ryMul: 1.12, relief: (u, v, t) => Math.sin(t * 9.0 + u * 2.0) * 0.25 });
        }
        _w16aLoftTube(point, 
          [
            [0, 28.0, -47.0, 1.6],
            [0, 31.8, -48.2, 0.8],
          ],
          PAL.hornBone
        , { rxMul: 1.08, ryMul: 1.12, relief: (u, v, t) => Math.sin(t * 9.0 + u * 2.0) * 0.25 });
      }
    });
  }

  // --------------------------------------------------------------------------
  // 2. HEAD: Heavy Leonine Gargoyle Skull, Glowing Amber Eyes & Upper Jaw
  // --------------------------------------------------------------------------
  const headPlug = loftSocketPlug(STONEBEAST_SECTIONS, 28, -1, 0.36, 2);
  partEye(
    'head',
    'neck_1',
    [0, 49, 28],
    [evenLo(-11), evenLo(38), evenLo(Math.min(22, headPlug.from))],
    [11, 62, 49],
    ({ point, loft }, setMat) => {
      headPlug.draw(loft, PAL.graniteDark);
      const isOral = (c) => c === mouth.meta.throat || c === PAL.throat || c === PAL.gum || c === PAL.palate || c === PAL.tongue;

      loft(STONEBEAST_SECTIONS, 28, 46, (x, y, z, v, u, depth) => {
        if (z >= jawHinge[2] && z <= 46) {
          const c = mouth.upper(x, y, z, v, u, depth);
          if (c == null) return null;
          return isOral(c) ? shadeStoneHead(x, y, z) : c;
        }
        return shadeStoneHead(x, y, z);
      });

      // Compact interior-only throat bulkhead at z = 29 strictly inside granite skull
      for (let x = -2; x <= 2; x++) {
        for (let y = 45; y <= 49; y++) point(x, y, 29, mouth.meta.throat);
        point(x, 44, 29, PAL.graniteDark);
      }
      // Vaulted interior palate (z = 35..40) strictly enclosed beneath chiseled granite snout
      for (let z = 35; z <= 40; z++) {
        for (let x = -2; x <= 2; x++) {
          const ax = Math.abs(x);
          const yRoof = ax === 0 ? 50 : ax === 1 ? 48 : 47;
          for (let y = 40; y < yRoof; y++) setMat(x, y, z, 0, 0);
          if (ax === 0) {
            point(0, yRoof, z, PAL.palate);
            point(0, yRoof + 1, z, shadeStoneHead(0, yRoof + 1, z));
          } else {
            for (let y = yRoof; y <= 50; y++) point(x, y, z, shadeStoneHead(x, y, z));
          }
        }
      }
      for (let z = 41; z <= 45; z++) {
        point(0, 50, z, shadeStoneHead(0, 50, z));
      }

      mouth.dentition({ point }, true);

      // Luminous amber-gold gargoyle eyes recessed under heavy granite brow plates (Option B)
      for (const s of [-1, 1]) {
        for (let y = 50; y <= 54; y++) {
          for (let z = 33; z <= 38; z++) {
            const isCore = y >= 51 && y <= 52 && z >= 34 && z <= 36;
            if (isCore) {
              setMat(s * 9, y, z, 0, 0);
              const col = (y === 52 && z === 35) ? PAL.eyeGlint
                : (y === 51 && z === 36 ? PAL.eyePupil : PAL.eyeAmber);
              setMat(s * 8, y, z, col, 'eye_luminous');
            } else if (y >= 53 || y === 50 || z === 33 || z >= 37) {
              const lid = y >= 53 ? PAL.graniteLight : PAL.graniteDark;
              setMat(s * 8, y, z, lid, 'eyelid_skin');
              setMat(s * 9, y, z, lid, 'eyelid_skin');
            }
          }
        }
      }
    }
  );

  // --------------------------------------------------------------------------
  // 3. JAW: Independent Articulated Lower Stone Jaw (`oralSculpt.lower` + condyle)
  // --------------------------------------------------------------------------
  partEye(
    'jaw',
    'head',
    jawHinge,
    [evenLo(-9), evenLo(38), evenLo(24)],
    [9, 52, 48],
    ({ point, loft }, setMat) => {
      const isOral = (c) => c === mouth.meta.throat || c === PAL.throat || c === PAL.gum || c === PAL.palate || c === PAL.tongue;
      // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
      _w16aLoftTube(point, [[-2.6, 47, 29, 4], [2.6, 47, 29, 4]], PAL.graniteDark, { rxMul: 1.08, ryMul: 1.12, relief: (u, v, t) => Math.sin(t * 9.0 + u * 2.0) * 0.25 });
      loft(STONEBEAST_SECTIONS, jawHinge[2], 46, (x, y, z, v, u, depth) => {
        const c = mouth.lower(x, y, z, v, u, depth);
        if (c == null) return null;
        return isOral(c) ? shadeStoneHead(x, y, z) : c;
      });
      // Interior-only cupped tongue trough (z = 35..40) strictly enclosed by granite chin & jaw walls
      for (let z = 35; z <= 40; z++) {
        for (let x = -2; x <= 2; x++) {
          const ax = Math.abs(x);
          const yTop = ax === 0 ? 44 : ax === 1 ? 45 : 47;
          for (let y = yTop + 1; y <= 52; y++) setMat(x, y, z, 0, 0);
          point(x, 43, z, PAL.graniteDark);
          if (ax === 0) {
            point(0, yTop, z, PAL.tongue);
          } else {
            for (let y = 44; y <= yTop; y++) point(x, y, z, shadeStoneHead(x, y, z));
          }
        }
      }
      for (let z = 41; z <= 45; z++) {
        point(0, 44, z, PAL.graniteDark);
      }
      mouth.dentition({ point }, false);
    }
  );

  // --------------------------------------------------------------------------
  // 4. SWEPT CALCIFIED GRANITE BROW HORNS (`horn_L`, `horn_R` on `head`)
  // --------------------------------------------------------------------------
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const hx = s * 5;
    part(
      `horn_${side}`,
      'head',
      [hx, 55, 31],
      [evenLo(Math.min(hx, s * 16) - 3), evenLo(53), evenLo(14)],
      [Math.max(hx, s * 16) + 3, 69, 34],
      ({ point }) => {
        _w16aLoftTube(point, 
          [
            [hx, 55.0, 31.0, 2.8],
            [s * 8.5, 59.0, 27.5, 2.4],
            [s * 12.0, 62.5, 22.5, 1.9],
            [s * 14.5, 65.5, 17.5, 1.2],
            [s * 15.2, 67.2, 15.5, 0.7],
          ],
          (x, y, z) => {
            if (z <= 18) return PAL.hornTip;
            return ((Math.round(y) + Math.round(z)) & 2) === 0 ? PAL.hornBone : PAL.hornShadow;
          }
        , { rxMul: 1.08, ryMul: 1.12, relief: (u, v, t) => Math.sin(t * 9.0 + u * 2.0) * 0.25 });
      }
    );
  }

  // --------------------------------------------------------------------------
  // 5. MANDATORY 4-SEGMENT ARTICULATED GREY GRANITE MEMBRANE WINGS:
  //    wing_{L,R}_shoulder -> wing_{L,R}_inner -> wing_{L,R}_wrist -> wing_{L,R}_tip
  //    Broad, cambered, 3-voxel-thick sculpted stone-leather membranes with raised ribs.
  // --------------------------------------------------------------------------
  const drawStoneMembrane = (point, xStart, xEnd, yStart, yEnd, zLeadStart, zLeadEnd, zTrailStart, zTrailEnd, scallop, thick) => {
    const xLo = Math.min(xStart, xEnd);
    const xHi = Math.max(xStart, xEnd);
    const spanX = Math.max(1, xHi - xLo);
    for (let x = xLo; x <= xHi; x++) {
      const t = Math.abs(x - xStart) / spanX;
      const yLead = yStart + (yEnd - yStart) * t;
      const zLead = Math.round(zLeadStart + (zLeadEnd - zLeadStart) * t);
      const sc = scallop ? Math.round(Math.sin(t * Math.PI) * scallop) : 0;
      const zTrail = Math.round(zTrailStart + (zTrailEnd - zTrailStart) * t) + sc;
      const chord = Math.max(2, zLead - zTrail);
      const isRib = Math.abs(x) % 5 === 0;
      for (let z = zTrail; z <= zLead; z++) {
        const cf = (zLead - z) / chord; // 0 at leading edge -> 1 at trailing edge
        const arch = Math.sin(cf * Math.PI) * 2.0 - cf * 2.6;
        const yTop = Math.round(yLead + arch) + (isRib && cf > 0.15 ? 1 : 0);
        const n = hash3(x >> 1, yTop >> 1, z >> 1);
        let topCol = n > 0.58 ? PAL.graniteSlate : PAL.wingMembrane;
        if (isRib && cf > 0.12) topCol = PAL.graniteDark;
        else if (z <= zTrail + 1) topCol = PAL.wingMembraneDark;
        else if (cf < 0.2) topCol = PAL.wingSpar;
        else if (cf > 0.4 && cf < 0.7 && n > 0.84) topCol = PAL.mossDust;
        const layers = cf < 0.28 || isRib ? thick : Math.max(2, thick - 1);
        for (let dy = 0; dy < layers; dy++) {
          const col = dy === layers - 1 ? (isRib ? PAL.graniteDeep : PAL.wingMembraneInner) : topCol;
          point(x, yTop - dy, z, col);
        }
      }
    }
  };

  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const x0 = s * 11;
    const x1 = s * 26;
    const x2 = s * 42;
    const x3 = s * 58;
    const x4 = s * 72;

    // Segment 1: wing shoulder (muscular granite scapular mount & broad inner membrane)
    part(
      `wing_${side}_shoulder`,
      'torso',
      [x0, 46, 9],
      [evenLo(Math.min(x0, x1) - 4), evenLo(36), evenLo(-16)],
      [Math.max(x0, x1) + 4, 54, 16],
      ({ point }) => {
        _w16aLoftTube(point, 
          [
            [x0 - s * 2, 46, 9, 4.0],
            [x1 + s * 1, 49, 6, 3.4],
          ],
          (x, y) => (y >= 48 ? PAL.wingSpar : PAL.graniteDark)
        , { rxMul: 1.08, ryMul: 1.12, relief: (u, v, t) => Math.sin(t * 9.0 + u * 2.0) * 0.25 });
        drawStoneMembrane(point, x0 - s * 2, x1 + s * 1, 46, 49, 10, 7, -11, -15, 2, 3);
      }
    );

    // Segment 2: wing inner (heavy calcified forearm spar & broad stone membrane)
    part(
      `wing_${side}_inner`,
      `wing_${side}_shoulder`,
      [x1, 49, 6],
      [evenLo(Math.min(x1, x2) - 4), evenLo(38), evenLo(-28)],
      [Math.max(x1, x2) + 4, 57, 13],
      ({ point }) => {
        _w16aLoftTube(point, 
          [
            [x1 - s * 2, 49, 6, 3.3],
            [x2 + s * 1, 51, 5, 2.9],
          ],
          PAL.wingSpar
        , { rxMul: 1.08, ryMul: 1.12, relief: (u, v, t) => Math.sin(t * 9.0 + u * 2.0) * 0.25 });
        drawStoneMembrane(point, x1 - s * 2, x2 + s * 1, 49, 51, 7, 6, -15, -23, 3, 3);
        // Sculpted calcified finger ribs across inner patagium
        _w16aLoftTube(point, 
          [
            [x1 + s * 4, 49.5, 4, 1.5],
            [x1 + s * 8, 47.0, -18, 1.1],
          ],
          PAL.hornShadow
        , { rxMul: 1.08, ryMul: 1.12, relief: (u, v, t) => Math.sin(t * 9.0 + u * 2.0) * 0.25 });
        _w16aLoftTube(point, 
          [
            [x1 + s * 11, 50.5, 4, 1.4],
            [x1 + s * 14, 48.0, -21, 1.0],
          ],
          PAL.hornShadow
        , { rxMul: 1.08, ryMul: 1.12, relief: (u, v, t) => Math.sin(t * 9.0 + u * 2.0) * 0.25 });
      }
    );

    // Segment 3: wing wrist (calcified wrist knuckle with thumb claw spur & broad scalloped membrane)
    part(
      `wing_${side}_wrist`,
      `wing_${side}_inner`,
      [x2, 51, 5],
      [evenLo(Math.min(x2, x3) - 4), evenLo(39), evenLo(-28)],
      [Math.max(x2, x3) + 4, 58, 14],
      ({ point }) => {
        _w16aLoftTube(point, 
          [
            [x2 - s * 2, 51, 5, 2.8],
            [x3 + s * 1, 50, 2, 2.3],
          ],
          PAL.wingSpar
        , { rxMul: 1.08, ryMul: 1.12, relief: (u, v, t) => Math.sin(t * 9.0 + u * 2.0) * 0.25 });
        // Forward-curving gargoyle wing thumb spur at wrist joint
        _w16aLoftTube(point, 
          [
            [x2, 52, 6, 1.9],
            [x2 + s * 2, 55, 10, 1.4],
            [x2 + s * 3, 56, 12, 0.9],
          ],
          (x, y, z) => (z >= 10 ? PAL.clawObsidian : PAL.hornBone)
        , { rxMul: 1.08, ryMul: 1.12, relief: (u, v, t) => Math.sin(t * 9.0 + u * 2.0) * 0.25 });
        drawStoneMembrane(point, x2 - s * 2, x3 + s * 1, 51, 50, 5, 3, -23, -19, 3, 3);
        _w16aLoftTube(point, 
          [
            [x2 + s * 3, 51.0, 3, 1.45],
            [x2 + s * 8, 48.0, -20, 1.0],
          ],
          PAL.hornShadow
        , { rxMul: 1.08, ryMul: 1.12, relief: (u, v, t) => Math.sin(t * 9.0 + u * 2.0) * 0.25 });
        _w16aLoftTube(point, 
          [
            [x2 + s * 10, 50.5, 2, 1.35],
            [x2 + s * 14, 47.5, -18, 0.95],
          ],
          PAL.hornShadow
        , { rxMul: 1.08, ryMul: 1.12, relief: (u, v, t) => Math.sin(t * 9.0 + u * 2.0) * 0.25 });
      }
    );

    // Segment 4: wing tip (tapering calcified pinion spar & solid scalloped granite membrane tip)
    part(
      `wing_${side}_tip`,
      `wing_${side}_wrist`,
      [x3, 50, 2],
      [evenLo(Math.min(x3, x4) - 4), evenLo(40), evenLo(-22)],
      [Math.max(x3, x4) + 4, 55, 7],
      ({ point }) => {
        _w16aLoftTube(point, 
          [
            [x3 - s * 2, 50, 2, 2.2],
            [x4, 48, -3, 1.2],
          ],
          (x, y, z) => (z <= -1 ? PAL.graniteDark : PAL.wingSpar)
        , { rxMul: 1.08, ryMul: 1.12, relief: (u, v, t) => Math.sin(t * 9.0 + u * 2.0) * 0.25 });
        drawStoneMembrane(point, x3 - s * 2, x4, 50, 48, 3, -2, -19, -8, 2, 2);
      }
    );
  }

  // --------------------------------------------------------------------------
  // 6. FOUR POWERFUL CLAWED STONE LIMBS (FL, FR, BL, BR grounded flush at y = 0)
  // --------------------------------------------------------------------------
  const legSpecs = [
    { id: 'FL', parent: 'torso', s: -1, sx: -10, hipY: 36, z: 10, kneeZ: 9, pawZ: 12 },
    { id: 'FR', parent: 'torso', s: 1, sx: 10, hipY: 36, z: 10, kneeZ: 9, pawZ: 12 },
    { id: 'BL', parent: 'pelvis', s: -1, sx: -9, hipY: 31, z: -13, kneeZ: -16, pawZ: -13 },
    { id: 'BR', parent: 'pelvis', s: 1, sx: 9, hipY: 31, z: -13, kneeZ: -16, pawZ: -13 },
  ];

  for (const { id, parent, sx, hipY, z, kneeZ, pawZ } of legSpecs) {
    const isFront = id.startsWith('F');
    const kneeY = isFront ? 19 : 17;

    // Upper stone leg
    part(
      `leg_${id}_upper`,
      parent,
      [sx, hipY, z],
      [evenLo(sx - 6), evenLo(kneeY - 3), evenLo(Math.min(z, kneeZ) - 6)],
      [sx + 6, hipY + 7, Math.max(z, kneeZ) + 6],
      ({ point }) => {
        _w16aLoftTube(point, 
          [
            [sx, hipY + 2, z, isFront ? 4.4 : 4.2],
            [sx, Math.round((hipY + kneeY) * 0.5), Math.round((z + kneeZ) * 0.5), 3.6],
            [sx, kneeY, kneeZ, 3.0],
          ],
          (x, y, zz) => {
            const n = hash3(x, y, zz);
            return n > 0.55 ? PAL.graniteMid : PAL.graniteSlate;
          }
        , { rxMul: 1.08, ryMul: 1.12, relief: (u, v, t) => Math.sin(t * 9.0 + u * 2.0) * 0.25 });
      }
    );

    // Lower stone shin with jagged stone ankle spur
    part(
      `leg_${id}_lower`,
      `leg_${id}_upper`,
      [sx, kneeY, kneeZ],
      [evenLo(sx - 5), evenLo(4), evenLo(Math.min(kneeZ, pawZ) - 5)],
      [sx + 5, kneeY + 4, Math.max(kneeZ, pawZ) + 5],
      ({ point }) => {
        _w16aLoftTube(point, 
          [
            [sx, kneeY + 1, kneeZ, 2.9],
            [sx, Math.round((kneeY + 5) * 0.5), Math.round((kneeZ + pawZ) * 0.5), 2.5],
            [sx, 5, pawZ, 2.4],
          ],
          (x, y) => (y <= 8 ? PAL.graniteDark : PAL.graniteSlate)
        , { rxMul: 1.08, ryMul: 1.12, relief: (u, v, t) => Math.sin(t * 9.0 + u * 2.0) * 0.25 });
      }
    );

    // Heavy splayed 3-toed stone paw with curved obsidian claws resting flush at y = 0..1
    part(
      `paw_${id}`,
      `leg_${id}_lower`,
      [sx, 5, pawZ],
      [evenLo(sx - 6), 0, evenLo(pawZ - 5)],
      [sx + 6, 7, pawZ + 8],
      ({ point }) => {
        _w16aLoftTube(point, 
          [
            [sx, 5, pawZ, 2.5],
            [sx, 2, pawZ + 1, 2.8],
          ],
          PAL.graniteDark
        , { rxMul: 1.08, ryMul: 1.12, relief: (u, v, t) => Math.sin(t * 9.0 + u * 2.0) * 0.25 });
        // Solid stone palm resting flush at y = 0..2
        for (let dx = -3; dx <= 3; dx++) {
          for (let dz = -2; dz <= 3; dz++) {
            point(sx + dx, 0, pawZ + dz, PAL.graniteDeep);
            point(sx + dx, 1, pawZ + dz, PAL.graniteSlate);
            point(sx + dx, 2, pawZ + dz, PAL.graniteMid);
          }
        }
        // Three heavy forward stone toes with dark obsidian claws at y = 0..1
        for (const txOff of [-3, 0, 3]) {
          for (let dz = 3; dz <= 6; dz++) {
            const isClaw = dz >= 5;
            const col = isClaw ? PAL.clawObsidian : PAL.graniteLight;
            point(sx + txOff, 0, pawZ + dz, col);
            point(sx + txOff, 1, pawZ + dz, col);
          }
        }
      }
    );
  }

  return rigHandle.complete();
}

/* ============================================================================
 * 5. Asset Registry Entry & Polymorphic Archetype Exports
 * ========================================================================== */

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '灰翼石兽',
  nameEn: 'Greywing Gargoyle Stonebeast',
  lore: '常伪装成古堡残垣风化石像，灰岩翼膜拍击掀起砂尘，重锤猛砸钙化翼骨关节可使其无法腾空。',
  category: 'creature',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  rigCategory: 'winged_wyvern',
  sizeTier: 'large_beast',
  threatRank: 'A',
  habitatBiome: 'ruined_citadel_parapets',
  breakableParts: Object.freeze(['calcified_wing_spars', 'granite_brow_horns']),
  weaknessDamageType: 'bludgeoning_water',
  dietCategory: 'lithovore',
  trophicTier: 4,
  circadianHabit: 'nocturnal',
  voxelSizeMeters: VOXEL_SIZE_M,
  craftTier: MASTER,
  contractVersion: CONTRACT_VERSION,
  coordinateSystem: CANONICAL_COORDINATES,
  units: CANONICAL_UNITS,
  tags: Object.freeze([
    'monster',
    'ecology',
    'gargoyle',
    'greywing_stonebeast',
    'stone_wing',
    'winged_wyvern',
    'creature_v3_2',
  ]),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionProfile: GREYWING_MOTION_PROFILE,
  motionFit: GREYWING_MOTION_FIT,
  buildVisual,
  createInstance,
}));

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

function _w8aOrig_createInstance(ctx = {}) {
  return new IsekaiMonsterEcologyArchetypeBase({
    ...ASSET_ENTRY,
    ...ctx,
    buildVisual,
  });
}

function _w8aOrig_build(ctx = {}) {
  return buildVisual(ctx);
}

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
