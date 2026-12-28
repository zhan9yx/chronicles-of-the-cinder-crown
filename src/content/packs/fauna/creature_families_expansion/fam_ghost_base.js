/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_ghost_base.js
 * Session 5 Phase 4 - Wave P4F06 (Ghost Base / Lingering Crypt Specter).
 *
 * Implements the V3.2 Mastercraft articulated floating-ethereal model for the
 * ghost family (`ghost` / `cfam_ghost_base`): tattered hooded burial shroud,
 * translucent ice-cyan spectral body (`translucent_crystal` bound directly to
 * mesh buffers), hollow glowing soul-fire eyes and chest soul core
 * (`emissive_rune` bound directly to mesh buffers), and wispy mist-tail veil
 * trailing flush to y = 0, with L = -X / R = +X symmetry and detachable sockets.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { axialProfile, loftSocketPlug } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "skeleton_undead",
  archetype: "agile_biped",
  intelligenceTier: "Instinct",
  dignityTier: "MindlessUndead",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#3c3a44",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.7,
      eyeGlowHex: "#78f0ff",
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
        -0.076,
        0.076,
        0.133
      ],
      "max": [
        -0.038,
        0.133,
        0.152
      ]
    },
    "center": [
      -0.057,
      0.1045,
      0.1425
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.019,
    "pupilShape": "GlowingCore",
    "irisHex": "#7ef2ff",
    "eyelidHex": "#263240",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#7ef2ff",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.057,
        0.076,
        0.133
      ],
      "max": [
        0.095,
        0.133,
        0.152
      ]
    },
    "center": [
      0.076,
      0.1045,
      0.1425
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.019,
    "pupilShape": "GlowingCore",
    "irisHex": "#7ef2ff",
    "eyelidHex": "#263240",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#7ef2ff",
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


export const ASSET_ID = 'cfam_ghost_base';
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.019;

const RANKS = Object.freeze(['common', 'wraith']);
const FORMS = Object.freeze(['base', 'shackled']);
const COATS = Object.freeze([null, 'pale_frost']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'ghost',
  rank: 'common',
  specialty: null,
  form: 'base',
  regional: null,
});

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'prowl',
  'backstep',
  'attack_charge',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'floating_ethereal',
  idle: 'guard',
  strideHz: 1.50,
  sway: 0.078,
  lateral: 0.036,
  counter: 0.064,
  crestLag: 0.34,
  tailLag: 0.56,
  breathHz: 0.44,
  breath: 0.022,
  curiosity: 0.20,
  windup: 0.34,
  strike: 0.18,
  recovery: 0.42,
  anatomicalPreset: 'gel',
  bendSign: 1,
  attackStyle: 'slime_body_slam',
  intelligenceTier: 'Low',
  emergentActions: Object.freeze(['doze', 'flee_panic']),
  eyeProfile: Object.freeze({ pupilShape: 'GlowingCore', nocturnalDilate: 0.0, nightGlow: 0.88, moodTint: 'spectral_cyan' }),
});

const SPECIAL_MATERIAL_CHANNELS = Object.freeze([
  {
    channel: 'translucent_crystal',
    parts: ['pelvis', 'tail_0', 'tail_1', 'torso', 'neck', 'head', 'jaw', 'arm_L_upper', 'arm_L_lower', 'arm_R_upper', 'arm_R_lower'],
    note: 'Translucent ice-cyan and ghostly blue ectoplasmic body, wispy trailing mist-tail veil, and spectral claw hands',
  },
  {
    channel: 'emissive_rune',
    parts: ['torso', 'head', 'jaw', 'arm_L_lower', 'arm_R_lower', 'tail_1'],
    note: 'Hollow glowing soul-fire eyes, incandescent spectral chest soul core, wailing maw soul-flame, and ethereal wisp sparks',
  },
]);

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'ghost',
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze([
    Object.freeze({ familyId: 'ghost', rank: 'common', specialty: null, form: 'base', regional: null }),
    Object.freeze({ familyId: 'ghost', rank: 'common', specialty: null, form: 'shackled', regional: null }),
    Object.freeze({ familyId: 'ghost', rank: 'wraith', specialty: null, form: 'base', regional: 'pale_frost' }),
    Object.freeze({ familyId: 'ghost', rank: 'wraith', specialty: null, form: 'shackled', regional: 'pale_frost' }),
  ]),
});

export const VARIANT_MATRIX = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  familyId: 'ghost',
  speciesId: 'ghost',
  assetId: ASSET_ID,
  voxelSizeMeters: VOXEL_SIZE,
  defaultLook: DEFAULT_LOOK,
  ranks: RANKS,
  forms: FORMS,
  regionalCoats: COATS,
  coveredCount: 4,
  looks: Object.freeze([
    Object.freeze({
      key: 'common_base_plain',
      look: Object.freeze({ familyId: 'ghost', rank: 'common', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Hooded tattered-shroud crypt ghost with translucent ice-cyan spectral body, glowing soul-fire eyes and chest core, reaching phantom claws, and trailing mist-tail veil.',
    }),
    Object.freeze({
      key: 'common_shackled_plain',
      look: Object.freeze({ familyId: 'ghost', rank: 'common', specialty: null, form: 'shackled', regional: null }),
      structuralSummary: 'Rusted dungeon iron wrist shackles and dangling waist chain links weighing down the drifting spectral form.',
    }),
    Object.freeze({
      key: 'wraith_base_pale_frost',
      look: Object.freeze({ familyId: 'ghost', rank: 'wraith', specialty: null, form: 'base', regional: 'pale_frost' }),
      structuralSummary: 'Pale frost-white ethereal glow with deeper violet-indigo burial cowl and brighter radiant soul-fire core.',
    }),
    Object.freeze({
      key: 'wraith_shackled_pale_frost',
      look: Object.freeze({ familyId: 'ghost', rank: 'wraith', specialty: null, form: 'shackled', regional: 'pale_frost' }),
      structuralSummary: 'Full frost-pale shackled wraith with blazing soul core, rusted dungeon chains, and ragged shroud mantle.',
    }),
  ]),
});

function resolveLook(rawLook) {
  if (!rawLook || typeof rawLook !== 'object') return DEFAULT_LOOK;
  return {
    familyId: rawLook.familyId ?? 'ghost',
    rank: rawLook.rank === 'wraith' ? 'wraith' : 'common',
    specialty: null,
    form: rawLook.form === 'shackled' ? 'shackled' : 'base',
    regional: rawLook.regional === 'pale_frost' ? 'pale_frost' : null,
  };
}

function makePalette() {
  return {
    shroudDark: paint('silk', 0x262d3d),
    shroudMid: paint('silk', 0x384359),
    shroudEdge: paint('silk', 0x4c5d78),
    shroudWraith: paint('silk', 0x2d2642),
    ectoCyan: paint('glaze', 0x62d2e8),
    ectoBlue: paint('glaze', 0x3b96c8),
    ectoDeep: paint('glaze', 0x245d8c),
    ectoFrost: paint('glaze', 0x9ce8f8),
    soulCore: paint('glaze', 0x8ef8ff),
    soulBright: paint('glaze', 0xe2ffff),
    soulTeal: paint('glaze', 0x38e2d4),
    ironChain: paint('metal', 0x484d54),
    ironRust: paint('metal', 0x664b3a),
    voidShadow: paint('ashlar', 0x161b26),
    oralGumHex: 0x2a6c8e,
    oralPalateHex: 0x1a3852,
    oralTongueHex: 0x6ef4ff,
  };
}

function makeHeadProfile() {
  // Strictly ascending Z tuples: [z, centreY, rx, ry]
  // Gaunt spectral visage recessed inside a tall pointed burial cowl
  return axialProfile([
    [-5, 70.5, 4.4, 5.2],
    [-1, 71.0, 5.6, 6.0],
    [3, 70.8, 5.4, 5.8],
    [7, 70.2, 4.6, 5.0],
    [11, 69.8, 3.4, 3.8],
  ]);
}

function box(point, x0, y0, z0, x1, y1, z1, colorFn, mat = 'fabric') {
  const sx = Math.floor(Math.min(x0, x1));
  const ex = Math.ceil(Math.max(x0, x1));
  const sy = Math.floor(Math.min(y0, y1));
  const ey = Math.ceil(Math.max(y0, y1));
  const sz = Math.floor(Math.min(z0, z1));
  const ez = Math.ceil(Math.max(z0, z1));
  for (let x = sx; x <= ex; x += 1) {
    for (let y = sy; y <= ey; y += 1) {
      for (let z = sz; z <= ez; z += 1) {
        const res = typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn;
        if (res == null || res === 0) continue;
        if (Array.isArray(res)) {
          if (res[0] != null && res[0] !== 0) point(x, y, z, res[0], res[1] ?? mat);
        } else {
          point(x, y, z, res, mat);
        }
      }
    }
  }
}

function makeLimits() {
  return {
    pelvis: jointLimits('pelvis', true, { rx: [-0.30, 0.32], ry: [-0.42, 0.42], rz: [-0.26, 0.26] }),
    tail_0: jointLimits('tail_0', false, { rx: [-0.36, 0.36], ry: [-0.46, 0.46], rz: [-0.34, 0.34] }),
    tail_1: jointLimits('tail_1', false, { rx: [-0.42, 0.42], ry: [-0.52, 0.52], rz: [-0.38, 0.38] }),
    torso: jointLimits('torso', false, { rx: [-0.28, 0.34], ry: [-0.44, 0.44], rz: [-0.28, 0.28], bend: 0.44 }),
    neck: jointLimits('neck', false, { rx: [-0.30, 0.36], ry: [-0.48, 0.48], rz: [-0.24, 0.24], bend: 0.48 }),
    head: jointLimits('head', false, { rx: [-0.34, 0.40], ry: [-0.54, 0.54], rz: [-0.26, 0.26], bend: 0.52 }),
    jaw: jointLimits('jaw', false, { rx: [-0.04, 0.64], ry: [0, 0], rz: [0, 0] }),
    arm_L_upper: jointLimits('arm_L_upper', false, { rx: [-1.46, 0.92], ry: [-0.52, 0.52], rz: [-0.62, 0.36] }),
    arm_L_lower: jointLimits('arm_L_lower', false, { rx: [-1.36, 0.26], ry: [-0.34, 0.34], rz: [-0.24, 0.24] }),
    arm_R_upper: jointLimits('arm_R_upper', false, { rx: [-1.46, 0.92], ry: [-0.52, 0.52], rz: [-0.36, 0.62] }),
    arm_R_lower: jointLimits('arm_R_lower', false, { rx: [-1.36, 0.26], ry: [-0.34, 0.34], rz: [-0.24, 0.24] }),
    wisp_L: jointLimits('wisp_L', false, { rx: [-0.4, 0.4], ry: [-0.6, 0.6], rz: [-0.4, 0.4] }),
    wisp_R: jointLimits('wisp_R', false, { rx: [-0.4, 0.4], ry: [-0.6, 0.6], rz: [-0.4, 0.4] }),
  };
}

function makeMotionFit() {
  const vs = VOXEL_SIZE;
  return {
    version: 1,
    preset: 'gel',
    contacts: [
      { id: 'base', chain: ['pelvis'], at: [0, -32 * vs, 0], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
    anchors: [
      { id: 'hand_r', bone: 'arm_R_lower', at: [1 * vs, -16 * vs, 5 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'hand_l', bone: 'arm_L_lower', at: [-1 * vs, -16 * vs, 5 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'back_high', bone: 'torso', at: [0, 20 * vs, -9 * vs], up: [0, 1, 0], forward: [0, 0, -1] },
      { id: 'head_top', bone: 'head', at: [0, 12 * vs, 0], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'soul_core', bone: 'torso', at: [0, 12 * vs, 6 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
  };
}

export const MOTION_FIT = Object.freeze(makeMotionFit());

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'GlowingCore',
  nocturnalDilate: 0.0,
  nightGlow: 0.88,
  moodTint: 'spectral_cyan',
});
const INTELLIGENCE_TIER = 'Instinct';
const EMERGENT_PRIMITIVES = Object.freeze(['doze', 'sleep', 'flee_panic']);

function applyGhostMotion(n, t, clip) {
  const a = String(clip || 'idle').toLowerCase();
  if (n.name === 'pelvis' && (a === 'attack_charge' || a === 'attack') && n.pivotLocal) {
    const dz = n.position.z - n.pivotLocal.z;
    if (Math.abs(dz) > 0.40) n.position.z = n.pivotLocal.z + Math.sign(dz) * 0.40;
  }

  // Continuous eerie ethereal drift & trailing mist-tail undulation
  const drift = a === 'death' ? 0 : 1.0;
  if (n.name === 'tail_0') {
    n.rotation.z += 0.14 * Math.sin(t * 2.4) * drift;
    n.rotation.x += 0.10 * Math.cos(t * 2.0) * drift;
  }
  if (n.name === 'tail_1') {
    n.rotation.z += 0.20 * Math.sin(t * 2.4 - 0.8) * drift;
    n.rotation.x += 0.14 * Math.cos(t * 2.0 - 0.6) * drift;
  }

  if (n.name === 'wisp_L' || n.name === 'wisp_R') {
    const sign = n.name === 'wisp_L' ? -1 : 1;
    n.rotation.y += sign * 0.35 * Math.sin(t * 3.1) * drift;
    n.rotation.z += sign * 0.22 * Math.cos(t * 2.5) * drift;
  }

  if (a === 'roar' || a === 'special') {
    // Haunting banshee wail & anti-phase spectral wisp charge/release
    const wail = 0.5 + 0.5 * Math.sin(t * 4.6);
    if (n.name === 'head') n.rotation.x -= 0.22 * wail;
    if (n.name === 'jaw') n.rotation.x += 0.58 * wail;
    if (n.name === 'arm_L_upper' || n.name === 'arm_R_upper') n.rotation.x -= 0.78 * wail;
    if (n.name === 'wisp_L') n.rotation.y -= 0.52 * Math.sin(t * 6.0);
    if (n.name === 'wisp_R') n.rotation.y += 0.52 * Math.sin(t * 6.0);
  } else if (a === 'attack' || a === 'attack_charge') {
    const lunge = Math.max(0, Math.sin(t * 5.8));
    if (n.name === 'torso') n.rotation.x += 0.22 * lunge;
    if (n.name === 'arm_R_upper') n.rotation.x -= 1.04 * lunge;
    if (n.name === 'arm_L_upper') n.rotation.x -= 0.82 * lunge;
    if (n.name === 'jaw') n.rotation.x += 0.40 * lunge;
  } else if (a === 'idle') {
    if (n.name === 'arm_L_upper' || n.name === 'arm_R_upper') {
      n.rotation.x -= 0.28 + 0.08 * Math.sin(t * 2.2);
    }
  }
}

function makeMaterialSculptor(boneFn) {
  boneFn('root', null, [0, 0, 0]);
  return (name, parent, pivot, lo, hi, draw) => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    if (dims.some((n) => n < 2 || n > 256)) throw RangeError('Split oversized bone ' + name);
    boneFn(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const point = (x, y, z, color, matKey = 'fabric') => {
        if (color == null || color === 0) return;
        const col = typeof color === 'function' ? color(x, y, z) : color;
        if (col != null && col !== 0) g.set(x - a, y - b, z - c, col, matKey);
      };
      const rod = (nodes, color, matKey = 'fabric') => {
        const colorFn = typeof color === 'function'
          ? (lx, ly, lz) => color(lx + a, ly + b, lz + c)
          : null;
        g.sculptTaperedSpine(
          nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
          { color: typeof color === 'number' ? color : 0x62d2e8, colorFn, matKey, stepsPerSeg: 44 },
        );
      };
      function loft(profile, start, end, shade, matKey = 'fabric') {
        for (let z = start; z <= end; z += 1) {
          const [cy, rx, ry] = profile(z);
          for (let x = -Math.floor(rx); x <= rx; x += 1) {
            const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
            for (let y = Math.ceil(cy - dy); y <= cy + dy; y += 1) {
              const res = shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
              if (res == null || res === 0) continue;
              if (Array.isArray(res)) point(x, y, z, res[0], res[1] ?? matKey);
              else point(x, y, z, res, matKey);
            }
          }
        }
      }
      const clearPt = (x, y, z) => {
        g.clear(x - a, y - b, z - c);
      };
      draw({ g, point, clearPt, rod, loft });
    });
  };
}

function buildGhostRig(id, ctx = {}) {
  const look = resolveLook(ctx.look);
  const isWraith = look.rank === 'wraith';
  const isShackled = look.form === 'shackled';
  const isPaleFrost = look.regional === 'pale_frost';

  const pal = makePalette();
  const headProfile = makeHeadProfile();
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? (ctx.quality === 'low' ? 1 : 0);

  const primaryShroud = isWraith ? pal.shroudWraith : pal.shroudDark;
  const primaryEcto = isPaleFrost ? pal.ectoFrost : pal.ectoCyan;

  const ectoShader = (x, y, z, v = 0) => {
    if (v > 0.45) return pal.ectoFrost(x, y, z);
    if (v < -0.35) return pal.ectoDeep(x, y, z);
    return primaryEcto(x, y, z);
  };

  const shroudShader = (x, y, z) => {
    if (((x + y + z) & 7) === 0) return pal.shroudEdge(x, y, z);
    if (((x * 3 + z * 5) & 3) === 0) return pal.shroudMid(x, y, z);
    return primaryShroud(x, y, z);
  };

  const jawHinge = [0, 65, 1];
  const mouth = oralSculpt(headProfile, {
    hinge: jawHinge,
    lip: z => 66.4 - (z - 1) * 0.05,
    tip: 11,
    baleen: false,
    skin: ectoShader,
    throat: 0x162238,
    gum: pal.oralGumHex,
    palate: pal.oralPalateHex,
    tongue: pal.oralTongueHex,
  });

  const limits = makeLimits();
  const motionFit = makeMotionFit();

  const r = rig(
    id,
    VOXEL_SIZE,
    'floating_ethereal',
    { ...ctx, lodLevel },
    {
      lodStep: 2,
      oral: mouth.meta,
      limits,
      motionFit,
      motionProfile: MOTION_PROFILE,
      availableActions: AVAILABLE_ACTIONS,
      solve: applyGhostMotion,
    },
  );

  const part = makeMaterialSculptor(r.bone);

  // 1. PELVIS ([0, 32, 0]) - Translucent ectoplasmic waist core + tattered burial shroud sash
  part('pelvis', 'root', [0, 32, 0], [-12, 24, -10], [12, 40, 10], ({ point, rod }) => {
    // Core translucent spectral waist (`translucent_crystal`)
    rod([[0, 28, 0, 7.2], [0, 38, 0, 7.8]], ectoShader, 'translucent_crystal');
    // Tattered burial-robe waist sash & hanging ragged strips (`fabric`)
    box(point, -9, 32, -7, 9, 36, 7, (x, y, z) => {
      if (Math.hypot(x * 0.85, z * 0.95) < 6.4 || Math.hypot(x * 0.85, z * 0.95) > 8.6) return null;
      return shroudShader(x, y, z);
    }, 'fabric');
    for (let x = -7; x <= 7; x += 2) {
      const drop = 25 + (Math.abs(x) % 4);
      box(point, x, drop, 6, x + 1, 33, 7, shroudShader, 'fabric');
      box(point, x, drop + 1, -7, x + 1, 33, -6, shroudShader, 'fabric');
    }
    if (isShackled) {
      box(point, -9, 33, -8, 9, 35, 8, (x, y, z) => {
        if (Math.abs(x) < 8 && Math.abs(z) < 7) return null;
        return ((x + z) & 1) === 0 ? pal.ironChain(x, y, z) : pal.ironRust(x, y, z);
      }, 'iron');
      // Dangling rusted chain tail links at sides
      for (const s of [-1, 1]) {
        box(point, s * 9, 25, -1, s * 10, 33, 1, (x, y, z) => (y % 2 === 0 ? pal.ironChain(x, y, z) : pal.ironRust(x, y, z)), 'iron');
      }
    }
  });

  // 2. TAIL_0 ([0, 30, 0]) - Swirling Translucent Ice-Blue Spectral Mist-Tail Upper Veil
  part('tail_0', 'pelvis', [0, 30, 0], [-11, 12, -11], [11, 32, 10], ({ point, rod }) => {
    rod(
      [
        [0, 30, 0, 7.0],
        [0, 22, -1.0, 5.8],
        [0, 14, -2.0, 4.6],
      ],
      (x, y, z) => (y < 20 ? pal.ectoBlue(x, y, z) : primaryEcto(x, y, z)),
      'translucent_crystal',
    );
    // Floating outer ragged mist-shroud ribbons
    for (const s of [-1, 1]) {
      rod([[s * 7.5, 29, -1, 1.5], [s * 8.2, 20, -2, 1.3], [s * 6.5, 13, -3, 1.0]], pal.shroudEdge, 'translucent_crystal');
    }
    // Faint glowing soul-wisp filament winding inside mist tail
    box(point, -1, 16, 2, 1, 27, 4, pal.soulTeal, 'translucent_crystal');
  });

  // 3. TAIL_1 ([0, 14, -2]) - Wispy Spectral Mist-Veil Tendrils Trailing Flush to Y = 0
  // Even-Y pivot at y = 14, lo[1] = 0, solid mist veil at y = 0..4 guarantees min.y === 0 on BOTH LOD0 & LOD1
  part('tail_1', 'tail_0', [0, 14, -2], [-9, 0, -11], [9, 16, 8], ({ point, rod }) => {
    rod(
      [
        [0, 14.5, -2.0, 4.6],
        [0, 7.5, -3.5, 4.0],
        [0, 2.0, -4.5, 4.4],
      ],
      (x, y, z) => (y <= 3 ? pal.ectoDeep(x, y, z) : pal.ectoBlue(x, y, z)),
      'translucent_crystal',
    );
    // Ground-kissing trailing wispy mist-veil tendrils flush at y = 0..3 (`translucent_crystal` + `emissive_rune`)
    box(point, -6, 0, -8, 6, 3, 2, (x, y, z) => {
      const d = Math.hypot(x * 0.85, (z + 3) * 0.85);
      if (d > 5.6) return null;
      if (d < 2.2 && y <= 1) return [pal.soulCore(x, y, z), 'translucent_crystal'];
      return [y === 0 ? pal.ectoDeep(x, y, z) : primaryEcto(x, y, z), 'translucent_crystal'];
    }, 'translucent_crystal');
  });

  // 4. TORSO ([0, 38, 0]) - Translucent Spectral Ribcage, Blazing Soul-Fire Core & Tattered Burial Mantle
  part('torso', 'pelvis', [0, 38, 0], [-16, 36, -12], [16, 66, 12], ({ point, rod }) => {
    // Translucent ice-cyan spectral torso body (`translucent_crystal`)
    rod(
      [
        [0, 38, 0, 8.0],
        [0, 48, 0.5, 9.6],
        [0, 58, 0.8, 10.6],
        [0, 63, 0.5, 8.4],
      ],
      ectoShader,
      'translucent_crystal',
    );

    // Incandescent glowing chest soul-fire core recessed in front (`emissive_rune`)
    box(point, -4, 48, 5, 4, 57, 10, (x, y, z) => {
      const d = Math.hypot(x * 0.9, (y - 52.5) * 0.78, (z - 7.5) * 0.85);
      if (d > 4.2) return null;
      if (d <= 1.8) return [pal.soulBright(x, y, z), 'emissive_rune'];
      if (d <= 3.1) return [pal.soulCore(x, y, z), 'emissive_rune'];
      return [pal.soulTeal(x, y, z), 'translucent_crystal'];
    }, 'emissive_rune');

    // Tattered dark burial-shroud cape & hunched shoulder mantle (`fabric`)
    box(point, -14, 54, -10, 14, 65, 5, (x, y, z) => {
      if (y < 60 && z > -2) return null;
      if (Math.hypot(x * 0.72, z * 0.95) > 10.6) return null;
      return shroudShader(x, y, z);
    }, 'fabric');
    // Hanging ragged cloak back panels
    for (let x = -10; x <= 10; x += 2) {
      const drop = 39 + ((Math.abs(x) * 3) % 6);
      box(point, x, drop, -10, x + 1, 57, -8, shroudShader, 'fabric');
    }
    // Wraith rank: flared jagged spectral shoulder horns & high upturned burial collar
    if (isWraith) {
      for (const s of [-1, 1]) {
        rod(
          [
            [s * 10, 62, -2, 2.2],
            [s * 13, 66, -4, 1.8],
            [s * 15, 70, -6, 1.2],
          ],
          shroudShader,
          'fabric',
        );
        box(point, s * 13, 68, -7, s * 15, 70, -5, pal.soulCore, 'emissive_rune');
      }
      box(point, -8, 63, -9, 8, 68, -6, (x, y, z) => {
        if (Math.abs(x) < 5 && y > 66) return null;
        return y === 68 ? [pal.soulCore(x, y, z), 'emissive_rune'] : [shroudShader(x, y, z), 'fabric'];
      }, 'fabric');
    }
  });

  // 5. NECK ([0, 62, 1]) - Translucent spectral neck wisp
  part('neck', 'torso', [0, 62, 1], [-7, 60, -5], [7, 70, 7], ({ rod }) => {
    loftSocketPlug(headProfile, 0, -1, 0.08, 2);
    rod([[0, 61, 1, 4.4], [0, 67, 2, 4.0]], ectoShader, 'translucent_crystal');
  });

  // 6. HEAD ([0, 67, 2]) - Pointed Burial Cowl, Vaulted Spectral Maw & Semantic Glowing Soul-Fire Eyes
  part('head', 'neck', [0, 67, 2], [-11, 62, -10], [11, 86, 13], ({ point, clearPt, rod, loft }) => {
    // Gaunt spectral skull lofted via AnatomyLoft + OralSculpt (`translucent_crystal`)
    loft(headProfile, -5, 11, (x, y, z, v, u, depth) => {
      const col = mouth.upper(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.palate || col === mouth.meta.gum) return ectoShader(x, y, z);
      return col;
    }, 'translucent_crystal');

    // Shadowed inner cowl face void framing the glowing eyes (`fabric`)
    box(point, -5, 70, 6, 5, 75, 10, (x, y, z) => {
      if (z < 8 && Math.abs(x) < 4) return null;
      return pal.voidShadow(x, y, z);
    }, 'fabric');

    // Interior-only vaulted spectral palate roof (z = 5..9): palate strictly at x = 0, z = 8 behind spectral lip
    for (let z = 5; z <= 9; z += 1) {
      for (let x = -2; x <= 2; x += 1) {
        const ax = Math.abs(x);
        const roofY = ax <= 1 ? 68 : 66;
        for (let y = 62; y < roofY; y += 1) clearPt(x, y, z);
        if (ax === 0 && z === 8) {
          point(0, roofY, 8, mouth.meta.palate, 'translucent_crystal');
          point(0, roofY + 1, 8, ectoShader(0, roofY + 1, 8), 'translucent_crystal');
        } else {
          for (let y = roofY; y <= 68; y += 1) point(x, y, z, ectoShader(x, y, z), 'translucent_crystal');
        }
      }
    }

    // Twin hollow piercing glowing soul-fire eyes recessed 1 voxel at z = 9 inside z = 10 shadowed cowl void
    for (const s of [-1, 1]) {
      const xLo = Math.min(s * 2, s * 4);
      const xHi = Math.max(s * 2, s * 4);
      for (let x = xLo; x <= xHi; x += 1) {
        for (let y = 71; y <= 73; y += 1) {
          clearPt(x, y, 10);
          clearPt(x, y, 11);
          point(x, y, 7, pal.voidShadow(x, y, 7), 'fabric');
        }
      }
      box(point, xLo, 74, 9, xHi, 74, 10, pal.voidShadow, 'eyelid_skin');
      box(point, xLo, 70, 9, xHi, 70, 10, pal.voidShadow, 'eyelid_skin');
      // 2-voxel Z depth (z=8..9) preserves LOD0 recess at z=9 and aligns even gz at z=8 for LOD1
      box(point, xLo, 71, 8, xHi, 73, 9, (x, y, z) => {
        if (x === s * 3 && y === 72) return [pal.soulBright(x, y, z), 'eye_cornea'];
        return [pal.soulCore(x, y, z), 'eye_cornea'];
      }, 'eye_cornea');
    }

    // Tall tattered pointed burial cowl hood draping over skull & tapering back (`fabric`)
    rod(
      [
        [0, 72, 2, 7.4],
        [0, 77, 0, 6.8],
        [0, 81, -4, 4.6],
        [0, 83, -8, 2.2],
      ],
      shroudShader,
      'fabric',
    );
    // Overhanging hood visor brow framing the shadowy face
    box(point, -7, 74, 6, 7, 77, 11, shroudShader, 'fabric');
    for (const s of [-1, 1]) {
      box(point, s * 6, 65, 1, s * 8, 76, 9, shroudShader, 'fabric');
    }
    // Wraith rank: spectral frost-crown crest tines rising above the burial cowl
    if (isWraith) {
      for (const [cx, cz, ch] of [[0, 6, 5], [-4, 4, 4], [4, 4, 4]]) {
        box(point, cx, 78, cz, cx, 78 + ch, cz + 1, pal.soulBright, 'emissive_rune');
      }
    }
    // Re-stamp recessed glowing soul-fire cornea at z = 8..9 AFTER cowl hood rod so hood never overwrites z = 8 (preserves LOD1)
    for (const s of [-1, 1]) {
      const xLo = Math.min(s * 2, s * 4);
      const xHi = Math.max(s * 2, s * 4);
      box(point, xLo, 71, 8, xHi, 73, 9, (x, y, z) => {
        if (x === s * 3 && y === 72) return [pal.soulBright(x, y, z), 'eye_cornea'];
        return [pal.soulCore(x, y, z), 'eye_cornea'];
      }, 'eye_cornea');
    }
    // Re-stamp solid sealed back throat wall after burial cowl so zero see-through rays leak
    box(point, -3, 62, 1, 3, 69, 4, mouth.meta.throat, 'translucent_crystal');
    // Re-stamp recessed interior palate voxel after burial cowl hood rod
    point(0, 68, 8, mouth.meta.palate, 'translucent_crystal');
  });

  // 7. ARTICULATED WAILING SPECTRAL LOWER JAW (jaw)
  part('jaw', 'head', jawHinge, [-5, 60, 0], [5, 68, 12], ({ point, clearPt, loft }) => {
    box(point, -3, 61, 2, 3, 62, 10, primaryEcto, 'translucent_crystal');
    loft(headProfile, 1, 11, (x, y, z, v, u, depth) => {
      if (z >= 5 && z <= 9 && Math.abs(x) <= 2) {
        const tongueTop = Math.abs(x) <= 1 ? 62 : 64;
        if (y > tongueTop) return null;
      }
      const col = mouth.lower(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.tongue || col === mouth.meta.gum || col === mouth.meta.throat) {
        return primaryEcto(x, y, z);
      }
      return col;
    }, 'translucent_crystal');
    // Interior-only recessed spectral tongue trough (z = 8) behind z = 9 ectoplasmic lip
    for (let z = 5; z <= 9; z += 1) {
      for (let x = -2; x <= 2; x += 1) {
        const ax = Math.abs(x);
        const tongueTop = ax <= 1 ? 62 : 64;
        for (let y = tongueTop + 1; y <= 67; y += 1) clearPt(x, y, z);
        if (ax === 0 && z === 8) {
          point(0, 62, 8, mouth.meta.tongue, 'translucent_crystal');
        } else {
          for (let y = 62; y <= tongueTop; y += 1) point(x, y, z, primaryEcto(x, y, z), 'translucent_crystal');
        }
      }
    }
  });

  // 8. TATTERED SHROUD SLEEVES & TRANSLUCENT CLAWED PHANTOM HANDS (L = -X, R = +X)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;

    part(`arm_${side}_upper`, 'torso', [s * 13, 60, 1], [s * 13 - 6, 42, -6], [s * 13 + 6, 66, 7], ({ point, rod }) => {
      // Translucent ectoplasmic upper arm core (`translucent_crystal`)
      rod([[s * 13, 60, 1, 3.2], [s * 14.5, 44, 2, 2.6]], ectoShader, 'translucent_crystal');
      // Draped ragged burial-shroud sleeve (`fabric`)
      box(point, s * 13 - 4, 48, -4, s * 13 + 4, 64, 5, (x, y, z) => {
        if (Math.hypot(x - s * 13, z - 1) < 2.8) return null;
        return shroudShader(x, y, z);
      }, 'fabric');
    });

    part(`arm_${side}_lower`, `arm_${side}_upper`, [s * 15, 44, 2], [s * 15 - 6, 24, -4], [s * 15 + 6, 46, 12], ({ point, rod }) => {
      // Translucent spectral forearm & wispy reaching phantom claws (`translucent_crystal`)
      rod(
        [
          [s * 15.0, 44.0, 2.0, 2.8],
          [s * 15.2, 35.0, 4.0, 2.4],
          [s * 15.0, 29.0, 6.0, 2.2],
        ],
        ectoShader,
        'translucent_crystal',
      );
      // Ragged hanging sleeve drape beneath forearm
      box(point, s * 15 - 2, 31, 0, s * 15 + 2, 42, 3, shroudShader, 'translucent_crystal');
      // Optional rusted dungeon wrist shackle
      if (isShackled) {
        box(point, s * 15 - 3, 32, 3, s * 15 + 3, 34, 7, pal.ironChain, 'iron');
      }
      // Three slender reaching spectral claw fingers tipped with glowing soul-fire (`emissive_rune`)
      for (const dx of [-2, 0, 2]) {
        rod([[s * 15 + dx, 29, 6, 0.9], [s * 15 + dx, 26, 9, 0.7]], primaryEcto, 'translucent_crystal');
        point(s * 15 + dx, 26, 9, pal.soulBright(s * 15 + dx, 26, 9), 'emissive_rune');
      }
    });
  }

  // 9. ORBITING SPECTRAL SOUL-FIRE WISPS (wisp_L / wisp_R - tethered floating_ethereal secondary nodes)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    const wx = s * 17;
    const wy = 58;
    const wz = 5;
    const loX = Math.min(s * 7, wx - 3);
    const hiX = Math.max(s * 7, wx + 3);
    part(`wisp_${side}`, 'torso', [s * 9, 57, 2], [loX, 54, -1], [hiX, 62, wz + 3], ({ point, rod }) => {
      rod(
        [
          [s * 8, 57, 2, 2.2],
          [s * 13, 57.5, 3.5, 1.5],
          [wx, wy, wz, 1.2],
        ],
        pal.soulTeal,
        'emissive_rune',
      );
      box(point, wx - 2, wy - 2, wz - 2, wx + 2, wy + 2, wz + 2, (x, y, z) => {
        const d = Math.hypot(x - wx, y - wy, z - wz);
        if (d > 2.2) return null;
        return d <= 1.1 ? pal.soulBright(x, y, z) : pal.soulCore(x, y, z);
      }, 'emissive_rune');
      box(point, wx - 1, wy + 2, wz - 1, wx + 1, wy + 3, wz + 1, pal.soulTeal, 'emissive_rune');
    });
  }

  const out = r.complete();
  const baseAnimate = out.animate.bind(out);
  out.animate = (t, clip, opts) => {
    const res = baseAnimate(t, clip, opts);
    const p = out.joints?.pelvis;
    if (p && p.pivotLocal && String(clip || '').toLowerCase().startsWith('attack')) {
      const dz = p.position.z - p.pivotLocal.z;
      if (Math.abs(dz) > 0.40) p.position.z = p.pivotLocal.z + Math.sign(dz) * 0.40;
    }
    return res;
  };
  out.specialMaterialChannels = SPECIAL_MATERIAL_CHANNELS;
  return out;
}

/* ==========================================================================
 * FROZEN ASSET ENTRY DESCRIPTOR, SOCKETS AND EXPORTS
 * ========================================================================== */

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.399, y: 0, z: -0.228 }),
  max: Object.freeze({ x: 0.399, y: 1.634, z: 0.266 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    id: `col_${ASSET_ID}`,
    kind: 'aabb',
    layerMask: 4,
    isTrigger: false,
    ownerId: ASSET_ID,
    floorId: 0,
    revision: 1,
    tag: 'monster_hitbox',
    bounds: DEFAULT_BOUNDS,
  }),
]);

function makeSocket(socketId, parentBoneId, x, y, z) {
  return Object.freeze({
    socketId,
    parentBoneId,
    position: Object.freeze({ x, y, z }),
    rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  });
}

// Strict L = -X, R = +X socket conventions
const SOCKETS = Object.freeze([
  makeSocket('hand.R', 'arm_R_lower', 0.019, -0.304, 0.095),
  makeSocket('hand.L', 'arm_L_lower', -0.019, -0.304, 0.095),
  makeSocket('back.high', 'torso', 0, 0.380, -0.171),
  makeSocket('head', 'head', 0, 0.228, 0),
]);

function _w8aOrig_buildVisual(ctx = {}) {
  const handle = buildGhostRig(ASSET_ID, ctx);
  if (ctx.scope && typeof ctx.scope.onDispose === 'function' && !ctx.scope.disposed) {
    const rawDispose = handle.dispose.bind(handle);
    const cancel = ctx.scope.onDispose(rawDispose);
    handle.dispose = () => {
      cancel?.();
      rawDispose();
    };
  }
  return handle;
}

function _w8aOrig_build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    return buildVisual(id);
  }
  return buildGhostRig(id || ASSET_ID, ctx);
}

function _w8aOrig_createInstance(ctx = {}) {
  const inst = new ArticulatedCreatureSculptBase({
    id: ASSET_ENTRY.id,
    name: ASSET_ENTRY.name,
    nameEn: ASSET_ENTRY.nameEn,
    lore: ASSET_ENTRY.lore,
    tags: [...ASSET_ENTRY.tags],
    icon: ASSET_ENTRY.iconRecipe.recipeId,
    rigCategory: 'floating_ethereal',
    voxelSize: VOXEL_SIZE,
    combatStats: {
      ...ASSET_ENTRY.combatStats,
      abilities: { ...ASSET_ENTRY.combatStats.abilities },
      actions: [...ASSET_ENTRY.combatStats.actions],
    },
    buildRigFn(_materials, _voxelSize = VOXEL_SIZE, variantSeed = 0) {
      const seededLook = VARIANT_MATRIX.looks[Math.abs(Number(variantSeed) || 0) % VARIANT_MATRIX.looks.length].look;
      return buildGhostRig(ASSET_ENTRY.id, { ...ctx, look: ctx.look ?? seededLook });
    },
    animateRigFn(rigHandle, animState = 'idle', elapsed = 0) {
      if (rigHandle && typeof rigHandle.animate === 'function') {
        return rigHandle.animate(elapsed, animState);
      }
      return null;
    },
  });
  inst.sizeTier = 'medium';
  return inst;
}

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.076, 0.076, 0.133]),
      max: Object.freeze([-0.038, 0.133, 0.152]),
    }),
    center: Object.freeze([-0.057, 0.1045, 0.1425]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.019,
    pupilShape: 'GlowingCore',
    irisHex: '#7ef2ff',
    eyelidHex: '#263240',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.057, 0.076, 0.133]),
      max: Object.freeze([0.095, 0.133, 0.152]),
    }),
    center: Object.freeze([0.076, 0.1045, 0.1425]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.019,
    pupilShape: 'GlowingCore',
    irisHex: '#7ef2ff',
    eyelidHex: '#263240',
    nocturnal: true,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  packId: PACK_ID,
  name: '幽灵基础阶',
  nameEn: 'Lingering Crypt Ghost',
  lore: '受执念滞留古墓、废墟与地牢的半透明灵体，残破兜帽灵袍裹覆冰青幽蓝魂躯，空洞魂瞳与胸口幽火魂核微光闪烁，缕状灵尾雾幔拖曳拂地。',
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'creature',
    'creature_family',
    'ghost',
    'floating_ethereal',
    'crypt',
    'ruin',
    'dungeon',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: Object.freeze({
    category: 'creature',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 160,
    declaredPrimitives: 11,
    maxVertices: 8000,
    declaredVertices: 6400,
    maxDrawCalls: 6,
    declaredDrawCalls: 3,
    sharedMaterialKeys: Object.freeze(['fabric', 'translucent_crystal', 'emissive_rune', 'iron', 'eye_cornea', 'eyelid_skin']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  }),
  iconRecipe: Object.freeze({
    recipeId: `icon_${ASSET_ID}`,
    assetId: ASSET_ID,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${ASSET_ID}`,
    azimuthDeg: 32,
    elevationDeg: 20,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.86,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  }),
  creatureFamily: CREATURE_FAMILY,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  specialMaterialChannels: SPECIAL_MATERIAL_CHANNELS,
  eyeProfile: EYE_PROFILE,
  intelligenceTier: INTELLIGENCE_TIER,
  emergentPrimitives: EMERGENT_PRIMITIVES,
  creatureMeta: Object.freeze({
    rigCategory: 'floating_ethereal',
    sizeTier: 'medium',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'ghost',
    eyeProfile: EYE_PROFILE,
    intelligenceTier: INTELLIGENCE_TIER,
    emergentPrimitives: EMERGENT_PRIMITIVES,
    bodyProfile: Object.freeze({
      raceId: ASSET_ID,
      stature: 1.634,
      shoulderWidth: 0.570,
      chestDepth: 0.380,
      waistWidth: 0.342,
      hipWidth: 0.342,
      armLength: 0.684,
      legLength: 0.608,
      headScale: 1.06,
      footPlaneY: 0,
    }),
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: Object.freeze(['idle', 'walk', 'run', 'attack', 'special', 'roar']),
  }),
  combatStats: Object.freeze({
    level: 4,
    maxHp: 42,
    ac: 13,
    speed: 10.0,
    abilities: Object.freeze({ STR: 7, DEX: 14, CON: 10, INT: 11, WIS: 12, CHA: 15 }),
    actions: Object.freeze(['chilling_touch', 'spectral_wail', 'ethereal_drift']),
    xpReward: 190,
  }),
  createInstance,
  buildVisual,
  build,
  eyeSockets: EYE_SOCKETS,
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
