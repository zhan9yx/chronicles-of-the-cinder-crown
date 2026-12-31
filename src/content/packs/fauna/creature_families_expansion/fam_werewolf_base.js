/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_werewolf_base.js
 * Session 5 Phase 4 - Wave P4F04 (Werewolf Base / Woodland Stalker).
 *
 * Implements the V3.2 Mastercraft articulated biped model for the werewolf
 * family (`werewolf` / `cfam_werewolf_base`): towering lupine-humanoid frame,
 * plush grey-brown neck ruff mane, elongated wolf muzzle and pointed ears,
 * forward-leaning broad shoulders with long claws, digitigrade clawed hind
 * legs, bushy two-segment wolf tail, and tattered hunter hide rope-belt,
 * with L = -X / R = +X symmetry and detachable equipment sockets.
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
import { axialProfile, sculptor, loftSocketPlug } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "wolf_canid",
  archetype: "heavy_biped",
  intelligenceTier: "Medium",
  dignityTier: "WildPredator",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#3a3430",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.65,
      eyeGlowHex: "#f5b832",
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
        0.06,
        0.12
      ],
      "max": [
        -0.06,
        0.1,
        0.18
      ]
    },
    "center": [
      -0.08,
      0.08,
      0.15
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.02,
    "pupilShape": "VerticalSlit",
    "irisHex": "#fbbf24",
    "eyelidHex": "#252b34",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#fbbf24",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.08,
        0.06,
        0.12
      ],
      "max": [
        0.12,
        0.1,
        0.18
      ]
    },
    "center": [
      0.1,
      0.08,
      0.15
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.02,
    "pupilShape": "VerticalSlit",
    "irisHex": "#fbbf24",
    "eyelidHex": "#252b34",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#fbbf24",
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


export const ASSET_ID = 'cfam_werewolf_base';
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.020;

const RANKS = Object.freeze(['common', 'alpha']);
const FORMS = Object.freeze(['base', 'heavy_mane']);
const COATS = Object.freeze([null, 'frost_pelt']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'werewolf',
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
  'attack_bite',
  'attack_pounce',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'VerticalSlit',
  nocturnalDilate: 0.9,
  nightGlow: 0.52,
  moodTint: 'lunar_gold',
});
const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.12, 0.04, 0.12]),
      max: Object.freeze([-0.04, 0.14, 0.2]),
    }),
    center: Object.freeze([-0.08, 0.08, 0.15]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.02,
    pupilShape: 'VerticalSlit',
    irisHex: 0xfbbf24,
    eyelidHex: 0x252b34,
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.06, 0.04, 0.12]),
      max: Object.freeze([0.14, 0.14, 0.2]),
    }),
    center: Object.freeze([0.1, 0.08, 0.15]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.02,
    pupilShape: 'VerticalSlit',
    irisHex: 0xfbbf24,
    eyelidHex: 0x252b34,
    nocturnal: true,
  }),
]);
export const INTELLIGENCE_TIER = 'Medium';
export const EMERGENT_PRIMITIVES = Object.freeze(['doze', 'sleep', 'prowl', 'flee_panic']);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  speciesId: 'humanoid_standard',
  bendSign: 1,
  attackStyle: 'feline_pounce_rake',
  intelligenceTier: INTELLIGENCE_TIER,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  emergentActions: EMERGENT_PRIMITIVES,
  idle: 'prowl',
  strideHz: 1.56,
  sway: 0.062,
  lateral: 0.028,
  counter: 0.098,
  crestLag: 0.26,
  tailLag: 0.42,
  breathHz: 0.54,
  breath: 0,
  curiosity: 0.24,
  windup: 0.30,
  strike: 0.16,
  recovery: 0.38,
});

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'werewolf',
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze([
    Object.freeze({ familyId: 'werewolf', rank: 'common', specialty: null, form: 'base', regional: null }),
    Object.freeze({ familyId: 'werewolf', rank: 'common', specialty: null, form: 'heavy_mane', regional: null }),
    Object.freeze({ familyId: 'werewolf', rank: 'alpha', specialty: null, form: 'base', regional: 'frost_pelt' }),
    Object.freeze({ familyId: 'werewolf', rank: 'alpha', specialty: null, form: 'heavy_mane', regional: 'frost_pelt' }),
  ]),
});

export const VARIANT_MATRIX = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  familyId: 'werewolf',
  speciesId: 'werewolf',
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
      look: Object.freeze({ familyId: 'werewolf', rank: 'common', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Hunched grey-brown werewolf stalker with plush shoulder mane, snarling lupine muzzle and tall pointed ears, long curved claws, digitigrade wolf hind paws, bushy tail, and tattered hunter hide belt.',
    }),
    Object.freeze({
      key: 'common_heavy_mane_plain',
      look: Object.freeze({ familyId: 'werewolf', rank: 'common', specialty: null, form: 'heavy_mane', regional: null }),
      structuralSummary: 'Thicker cascading silver-grey ruff mane framing the hunched lupine neck and broad shoulders.',
    }),
    Object.freeze({
      key: 'alpha_base_frost_pelt',
      look: Object.freeze({ familyId: 'werewolf', rank: 'alpha', specialty: null, form: 'base', regional: 'frost_pelt' }),
      structuralSummary: 'Snow-pass frost-silver pelt alpha stalker with heavier iron-buckled hunter straps and battle-scarred chest.',
    }),
    Object.freeze({
      key: 'alpha_heavy_mane_frost_pelt',
      look: Object.freeze({ familyId: 'werewolf', rank: 'alpha', specialty: null, form: 'heavy_mane', regional: 'frost_pelt' }),
      structuralSummary: 'Full alpha frost-pelt lycanthrope with dense silver-frosted mane ruff, prominent fangs, and tattered hunting leather.',
    }),
  ]),
});

function resolveLook(rawLook) {
  if (!rawLook || typeof rawLook !== 'object') return DEFAULT_LOOK;
  return {
    familyId: rawLook.familyId ?? 'werewolf',
    rank: rawLook.rank === 'alpha' ? 'alpha' : 'common',
    specialty: null,
    form: rawLook.form === 'heavy_mane' ? 'heavy_mane' : 'base',
    regional: rawLook.regional === 'frost_pelt' ? 'frost_pelt' : null,
  };
}

function makePalette() {
  return {
    peltGreyBrown: paint('fur', 0x5c534a),
    peltDark: paint('fur', 0x38322e),
    peltMane: paint('fur', 0x7a7066),
    peltBelly: paint('fur', 0x9b9184),
    peltFrost: paint('fur', 0x8d959c),
    noseBlack: paint('glaze', 0x1d1b1a),
    clawDark: paint('ashlar', 0x262321),
    fangIvory: paint('plaster', 0xf0e8d4),
    eyeAmber: paint('glaze', 0xf0a824),
    tatteredLeather: paint('timber', 0x4b3322),
    hempRope: paint('timber', 0xa28b62),
    ironBuckle: paint('metal', 0x575d64),
    scarPink: paint('plaster', 0x8c5652),
    oralGumHex: 0x8c303a,
    oralPalateHex: 0x621e28,
    oralTongueHex: 0xd85a68,
  };
}

function makeHeadProfile() {
  // Strictly ascending Z tuples: [z, centreY, rx, ry]
  // Predatory canine skull tapering forward into a long snarling wolf snout
  return axialProfile([
    [-2, 79.0, 5.0, 5.2],
    [3, 80.0, 7.0, 6.8],
    [8, 79.2, 6.8, 6.8],
    [13, 77.8, 5.6, 5.8],
    [18, 76.8, 4.2, 4.4],
    [22, 76.2, 3.2, 3.4],
  ]);
}

function box(point, x0, y0, z0, x1, y1, z1, colorFn, mat) {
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
        } else if (typeof res === 'object' && 'color' in res) {
          if (res.color != null && res.color !== 0) point(x, y, z, res.color, res.mat ?? mat);
        } else {
          point(x, y, z, res, mat);
        }
      }
    }
  }
}

function makeLimits() {
  return {
    pelvis: jointLimits('pelvis', true, { rx: [-0.36, 0.38], ry: [-0.36, 0.36], rz: [-0.24, 0.24] }),
    torso: jointLimits('torso', false, { rx: [-0.32, 0.40], ry: [-0.42, 0.42], rz: [-0.26, 0.26], bend: 0.44 }),
    neck: jointLimits('neck', false, { rx: [-0.40, 0.48], ry: [-0.52, 0.52], rz: [-0.24, 0.24], bend: 0.50 }),
    head: jointLimits('head', false, { rx: [-0.42, 0.48], ry: [-0.56, 0.56], rz: [-0.26, 0.26], bend: 0.56 }),
    jaw: jointLimits('jaw', false, { rx: [-0.04, 0.68], ry: [0, 0], rz: [0, 0] }),
    ear_L: jointLimits('ear_L', false, { rx: [-0.34, 0.34], ry: [-0.30, 0.30], rz: [-0.36, 0.36] }),
    ear_R: jointLimits('ear_R', false, { rx: [-0.34, 0.34], ry: [-0.30, 0.30], rz: [-0.36, 0.36] }),
    tail_0: jointLimits('tail_0', false, { rx: [-0.42, 0.44], ry: [-0.52, 0.52], rz: [-0.28, 0.28] }),
    tail_1: jointLimits('tail_1', false, { rx: [-0.46, 0.46], ry: [-0.56, 0.56], rz: [-0.30, 0.30] }),
    arm_L_upper: jointLimits('arm_L_upper', false, { rx: [-1.52, 0.96], ry: [-0.52, 0.52], rz: [-0.66, 0.38] }),
    arm_L_lower: jointLimits('arm_L_lower', false, { rx: [-1.42, 0.26], ry: [-0.32, 0.32], rz: [-0.22, 0.22] }),
    arm_R_upper: jointLimits('arm_R_upper', false, { rx: [-1.52, 0.96], ry: [-0.52, 0.52], rz: [-0.38, 0.66] }),
    arm_R_lower: jointLimits('arm_R_lower', false, { rx: [-1.42, 0.26], ry: [-0.32, 0.32], rz: [-0.22, 0.22] }),
    leg_L_upper: jointLimits('leg_L_upper', false, { rx: [-0.94, 0.84], ry: [-0.26, 0.26], rz: [-0.22, 0.22] }),
    leg_L_lower: jointLimits('leg_L_lower', false, { rx: [0, 1.06], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
    leg_R_upper: jointLimits('leg_R_upper', false, { rx: [-0.94, 0.84], ry: [-0.26, 0.26], rz: [-0.22, 0.22] }),
    leg_R_lower: jointLimits('leg_R_lower', false, { rx: [0, 1.06], ry: [-0.18, 0.18], rz: [-0.18, 0.18] }),
  };
}

function makeMotionFit() {
  const vs = VOXEL_SIZE;
  return {
    version: 1,
    preset: 'humanoid',
    bendSign: { L: 1, R: 1 },
    contacts: [
      { id: 'L', chain: ['leg_L_upper', 'leg_L_lower'], at: [0, -20 * vs, 7 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'R', chain: ['leg_R_upper', 'leg_R_lower'], at: [0, -20 * vs, 7 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
    anchors: [
      { id: 'hand_r', bone: 'arm_R_lower', at: [1 * vs, -20 * vs, 5 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'hand_l', bone: 'arm_L_lower', at: [-1 * vs, -20 * vs, 5 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'back_high', bone: 'torso', at: [0, 22 * vs, -10 * vs], up: [0, 1, 0], forward: [0, 0, -1] },
      { id: 'head_top', bone: 'head', at: [0, 10 * vs, 1 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
  };
}

export const MOTION_FIT = Object.freeze(makeMotionFit());

function applyWerewolfMotion(n, t, clip) {
  const a = String(clip || 'idle').toLowerCase();

  // Flowing two-segment wolf tail sway
  const tailFreq = (a === 'run' || a === 'attack_charge') ? 6.8 : 2.6;
  if (n.name === 'tail_0') n.rotation.y += 0.22 * Math.sin(t * tailFreq);
  if (n.name === 'tail_1') n.rotation.y += 0.28 * Math.sin(t * tailFreq - 0.7);

  if (a === 'roar' || a === 'special') {
    // Moonward wolf howl: head thrown back, jaw wide open, arms flared
    const howl = 0.5 + 0.5 * Math.sin(t * 3.8);
    if (n.name === 'torso') n.rotation.x -= 0.16 * howl;
    if (n.name === 'neck') n.rotation.x -= 0.34 * howl;
    if (n.name === 'head') n.rotation.x -= 0.36 * howl;
    if (n.name === 'jaw') n.rotation.x += 0.56 * howl;
    if (n.name === 'arm_L_upper' || n.name === 'arm_R_upper') n.rotation.x -= 0.48 * howl;
  } else if (a === 'prowl') {
    if (n.name === 'torso') n.rotation.x += 0.24;
    if (n.name === 'neck') n.rotation.x += 0.18;
  } else if (a === 'attack' || a === 'attack_bite' || a === 'attack_pounce') {
    const slash = Math.max(0, Math.sin(t * 6.8));
    if (n.name === 'arm_R_upper') n.rotation.x -= 1.08 * slash;
    if (n.name === 'arm_L_upper') n.rotation.x -= 0.72 * slash;
    if (n.name === 'jaw') n.rotation.x += 0.46 * slash;
  }
}

function buildWerewolfRig(id, ctx = {}) {
  const look = resolveLook(ctx.look);
  const isAlpha = look.rank === 'alpha';
  const isHeavyMane = look.form === 'heavy_mane';
  const isFrostPelt = look.regional === 'frost_pelt';
  const isBloodmoon = isAlpha && isHeavyMane && !isFrostPelt;
  const isPackRender = isAlpha && isHeavyMane && isFrostPelt;

  const pal = makePalette();
  const headProfile = makeHeadProfile();
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? (ctx.quality === 'low' ? 1 : 0);

  const primaryPelt = isFrostPelt ? pal.peltFrost : pal.peltGreyBrown;
  const maneTone = isFrostPelt ? pal.peltBelly : pal.peltMane;

  const wolfSkin = (x, y, z, v = 0) => {
    if (z >= 7 && Math.abs(x) <= 6) return pal.peltBelly(x, y, z);
    if (v < -0.38 || z <= -7) return pal.peltDark(x, y, z);
    return primaryPelt(x, y, z);
  };

  const headSkin = (x, y, z, v = 0) => {
    if (z >= 15 && y <= 76) return pal.peltBelly(x, y, z);
    if (v < -0.35 || z <= 3) return pal.peltDark(x, y, z);
    return primaryPelt(x, y, z);
  };

  const jawHinge = [0, 76, 5];
  const mouth = oralSculpt(headProfile, {
    hinge: jawHinge,
    lip: () => 76,
    tip: 22.5,
    baleen: false,
    skin: headSkin,
    gum: pal.oralGumHex,
    palate: pal.oralPalateHex,
    tongue: pal.oralTongueHex,
  });

  const limits = makeLimits();
  const motionFit = makeMotionFit();

  const r = rig(
    id,
    VOXEL_SIZE,
    'biped',
    { ...ctx, lodLevel },
    {
      lodStep: 2,
      oral: mouth.meta,
      limits,
      motionFit,
      motionProfile: MOTION_PROFILE,
      availableActions: AVAILABLE_ACTIONS,
      solve: applyWerewolfMotion,
    },
  );

  const origRBone = r.bone.bind(r);
  const semRig = {
    bone(name, parent, pivot, dims, anchor, fn) {
      if (!fn) return origRBone(name, parent, pivot, dims, anchor);
      return origRBone(name, parent, pivot, dims, anchor, (g) => {
        const origSet = g.set.bind(g);
        g.set = (x, y, z, col, mat) => origSet(
          x, y, z, col,
          typeof mat === 'string' && mat.length > 0 ? mat : 'fur',
        );
        fn(g);
      });
    },
  };
  // Ensure canonical root bone exists via sculptor contract
  sculptor({ bone: semRig.bone });
  const evalCol = (col, x, y, z, v = 0) => (typeof col === 'function' ? col(x, y, z, v) : col);
  const partMat = (name, parent, pivot, lo, hi, drawFn, defaultMat = 'fur') => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    semRig.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const safeMat = (m) => (typeof m === 'string' && m.length > 0 ? m : defaultMat);
      const point = (x, y, z, color, matKey = defaultMat) => {
        const hex = evalCol(color, x, y, z);
        if (hex != null && hex !== 0) g.set(x - a, y - b, z - c, hex, safeMat(matKey));
      };
      const clear = (x, y, z) => g.clear(x - a, y - b, z - c);
      const rod = (nodes, color, matKey = defaultMat) => {
        const mk = safeMat(matKey);
        const fn = typeof color === 'function'
          ? (lx, ly, lz, _gt, _dx, dy) => evalCol(color, lx + a, ly + b, lz + c, dy ?? 0)
          : null;
        g.sculptTaperedSpine(
          nodes.map((node) => (
            Array.isArray(node)
              ? { x: node[0] - a, y: node[1] - b, z: node[2] - c, r: node[3] }
              : { ...node, x: node.x - a, y: node.y - b, z: node.z - c }
          )),
          {
            color: typeof color === 'number' && color !== 0 ? color : 0x5c534a,
            colorFn: fn,
            matKey: mk,
            stepsPerSeg: 44,
          },
        );
      };
      function loft(profile, start, end, shade, opts = {}) {
        const mk = safeMat(opts.mat);
        for (let z = start; z <= end; z++) {
          const [cy, rx, ry] = profile(z);
          for (let x = -Math.floor(rx); x <= rx; x++) {
            const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
            for (let y = Math.ceil(cy - dy); y <= cy + dy; y++) {
              const res = shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
              if (res == null || (opts.onlyEmpty && g.isSolid(x - a, y - b, z - c))) continue;
              if (Array.isArray(res)) point(x, y, z, res[0], res[1]);
              else if (typeof res === 'object' && 'color' in res) point(x, y, z, res.color, res.mat ?? mk);
              else point(x, y, z, res, mk);
            }
          }
        }
      }
      drawFn({ point, clear, rod, loft });
    });
  };

  const dorsalPelt = (x, y, z, v = 0) => {
    const ridge = Math.abs(x) <= 2 && z <= -8;
    if (ridge || z <= -10) return pal.peltDark(x, y, z);
    if (y >= 67) return maneTone(x, y, z);
    return v < -0.25 ? pal.peltDark(x, y, z) : primaryPelt(x, y, z);
  };

  const maneTuftShade = (x, y, z) => {
    const streak = ((Math.round(x) * 13 + Math.round(z) * 7) & 3);
    if (y >= 68 || (y >= 63 && streak === 0)) return maneTone(x, y, z);
    if (y <= 59 || streak === 3) return pal.peltDark(x, y, z);
    return primaryPelt(x, y, z);
  };

  const plugHead = loftSocketPlug(headProfile, 0, -1, 0.30, 2);

  // 1. PELVIS ([0, 40, 0]) - Muscular lupine hips, tattered hunter hide loin-wrap & rope belt
  partMat('pelvis', 'root', [0, 40, 0], [-14, 28, -11], [14, 48, 12], ({ point, rod }) => {
    rod(
      [
        { x: 0, y: 38, z: 0, rx: 9.2, ry: 6.4, rz: 8.4 },
        { x: 0, y: 45, z: 0.3, rx: 8.8, ry: 5.0, rz: 8.2 },
      ],
      wolfSkin,
      'fur',
    );
    // Tattered hunter hide belt & frayed hemp rope waist wrap
    box(point, -10, 42, -8, 10, 45, 8, (x, y, z) => {
      if (Math.abs(x) >= 9 && Math.abs(z) >= 7) return null;
      if (y === 44) return pal.hempRope(x, y, z);
      return pal.tatteredLeather(x, y, z);
    }, 'fur');
    // Weathered iron hunter buckle at front waist
    box(point, -2, 42, 8, 2, 45, 10, pal.ironBuckle, 'fur');
    // Shredded hunter hide loin flaps
    for (let x = -7; x <= 7; x += 1) {
      const drop = 30 + ((Math.abs(x) * 3) % 5);
      box(point, x, drop, 6, x, 42, 8, pal.tatteredLeather, 'fur');
      box(point, x, drop + 1, -8, x, 42, -6, pal.tatteredLeather, 'fur');
    }
  });

  // 2. BUSHY TWO-SEGMENT WOLF TAIL (tail_0, tail_1)
  partMat('tail_0', 'pelvis', [0, 41, -8], [-5, 34, -20], [5, 45, -7], ({ rod }) => {
    rod(
      [
        [0, 41.0, -8.0, 2.8],
        [0, 40.0, -13.0, 3.6],
        [0, 39.0, -18.0, 3.8],
      ],
      (x, y, z) => (y < 38.5 ? pal.peltBelly(x, y, z) : primaryPelt(x, y, z)),
      'fur',
    );
  });

  partMat('tail_1', 'tail_0', [0, 39, -18], [-5, 31, -30], [5, 43, -17], ({ rod }) => {
    rod(
      [
        [0, 39.0, -18.0, 3.6],
        [0, 37.5, -23.0, 3.2],
        [0, 36.8, -28.0, 1.8],
      ],
      (x, y, z) => (z < -24 ? pal.peltBelly(x, y, z) : pal.peltDark(x, y, z)),
      'fur',
    );
  });

  // 3. TORSO ([0, 47, 0]) - Forward-Leaning Broad Lupine Chest & Plush Grey-Brown Neck/Shoulder Mane
  partMat('torso', 'pelvis', [0, 47, 0], [-22, 44, -18], [22, 83, 18], ({ rod }) => {
    // Deep barrel wolf ribcage with explicit 3-axis radii (zero flat top/back/front clipping)
    rod(
      [
        { x: 0, y: 47.0, z: 0.5, rx: 9.2, ry: 5.5, rz: 8.4 },
        { x: 0, y: 55.0, z: 1.4, rx: 12.0, ry: 6.8, rz: 10.6 },
        { x: 0, y: 64.0, z: 2.2, rx: 14.0, ry: 7.2, rz: 11.6 },
        { x: 0, y: 70.5, z: 1.8, rx: 12.4, ry: 5.4, rz: 9.6 },
      ],
      wolfSkin,
      'fur',
    );

    // Sculpted bilateral latissimus & trapezius dorsal ridges framing a natural spine valley
    for (const s of [-1, 1]) {
      rod(
        [
          { x: s * 4.8, y: 52.0, z: -6.2, rx: 3.6, ry: 4.0, rz: 3.0 },
          { x: s * 7.2, y: 63.0, z: -7.4, rx: 4.8, ry: 5.0, rz: 3.8 },
          { x: s * 5.2, y: 71.5, z: -5.4, rx: 4.4, ry: 4.0, rz: 3.8 },
        ],
        dorsalPelt,
        'fur',
      );
    }

    // Plush shaggy grey-brown neck & shoulder ruff mane draping upper back and clavicles
    const maneScale = isHeavyMane ? 1.16 : 1.0;
    rod(
      [
        { x: -14.5, y: 67.5, z: -0.5, rx: 4.2 * maneScale, ry: 3.8 * maneScale, rz: 4.4 * maneScale },
        { x: -7.5, y: 72.2, z: -4.2, rx: 5.0 * maneScale, ry: 4.4 * maneScale, rz: 4.8 * maneScale },
        { x: 0, y: 74.0, z: -5.8, rx: 5.6 * maneScale, ry: 4.6 * maneScale, rz: 5.0 * maneScale },
        { x: 7.5, y: 72.2, z: -4.2, rx: 5.0 * maneScale, ry: 4.4 * maneScale, rz: 4.8 * maneScale },
        { x: 14.5, y: 67.5, z: -0.5, rx: 4.2 * maneScale, ry: 3.8 * maneScale, rz: 4.4 * maneScale },
      ],
      maneTone,
      'fur',
    );

    // Sculpted layered cascading dorsal mane plumes tapering down upper & mid spine
    rod(
      [
        { x: 0, y: 73.5, z: -8.0, rx: 4.2 * maneScale, ry: 3.2, rz: 3.0 },
        { x: 0, y: 65.5, z: -10.2, rx: 3.2 * maneScale, ry: 2.8, rz: 2.5 },
        { x: 0, y: 56.5, z: -9.4, rx: 1.9, ry: 2.2, rz: 1.7 },
        { x: 0, y: 50.5, z: -8.2, rx: 1.3, ry: 1.6, rz: 1.3 },
      ],
      maneTuftShade,
      'fur',
    );
    for (const s of [-1, 1]) {
      // Flanking scapular mane locks sweeping organically down shoulder blades
      rod(
        [
          { x: s * 9.0, y: 71.0, z: -6.2, rx: 3.4 * maneScale, ry: 2.8, rz: 2.8 },
          { x: s * 6.5, y: 63.0, z: -9.2, rx: 2.5 * maneScale, ry: 2.4, rz: 2.2 },
          { x: s * 4.2, y: 56.5, z: -8.8, rx: 1.5, ry: 1.8, rz: 1.4 },
        ],
        maneTuftShade,
        'fur',
      );
      // Outer shoulder-cape fur tufts
      rod(
        [
          { x: s * 13.0, y: 68.0, z: -3.8, rx: 2.8 * maneScale, ry: 2.6, rz: 2.6 },
          { x: s * 11.4, y: 60.5, z: -6.6, rx: 1.7, ry: 2.0, rz: 1.6 },
        ],
        maneTuftShade,
        'fur',
      );
    }

    // Torn hunter strap remnant draping continuously across the sculpted barrel chest
    rod(
      [
        [-10.5, 70.0, 9.2, 1.2],
        [-3.0, 62.5, 13.4, 1.2],
        [4.5, 54.5, 12.4, 1.2],
        [8.2, 48.0, 9.2, 1.2],
      ],
      pal.tatteredLeather,
      'fur',
    );
    if (isAlpha) {
      // Battle scar slash across right chest
      rod([[3, 66, 12.2, 0.9], [7, 60, 11.2, 0.9]], pal.scarPink, 'fur');
    }
    if (isBloodmoon) {
      // Crimson-streaked bristling bloodmoon dorsal hackles across upper spine & shoulders
      for (const s of [-1, 1]) {
        rod([[s * 12, 71, -3, 2.8], [s * 17, 75, -7, 1.4]], 0x7c1d26, 'fur');
      }
      for (const [hy, hz, hr] of [[74, -10.5, 2.2], [67, -12.0, 2.0], [60, -11.2, 1.6]]) {
        rod([[0, hy, hz, hr], [0, hy + 2.4, hz - 3.2, 0.9]], 0x8f202c, 'fur');
      }
    } else if (isPackRender) {
      // Towering frosted silver alpha shoulder-mane & triple claw-rake chest scars
      rod(
        [
          { x: -15.5, y: 70.0, z: -1.0, rx: 4.6, ry: 4.2, rz: 4.6 },
          { x: 0, y: 75.5, z: -6.2, rx: 5.6, ry: 4.8, rz: 5.2 },
          { x: 15.5, y: 70.0, z: -1.0, rx: 4.6, ry: 4.2, rz: 4.6 },
        ],
        pal.peltBelly,
        'fur',
      );
      rod([[-7, 68, 12.4, 1.0], [-2, 61, 13.0, 1.0]], pal.scarPink, 'fur');
    }
  });

  // 4. NECK ([0, 72, 3]) - Powerful forward-thrusting wolf neck wrapped in plush sculpted ruff
  partMat('neck', 'torso', [0, 72, 3], [-10, 68, -7], [10, 82, 13], ({ rod }) => {
    rod([[0, 71, 3, 6.2], [0, 75, 5.5, 5.6], [0, 78, 7.5, 5.2]], wolfSkin, 'fur');
    // Sculpted shaggy nape ruff sweeping smoothly from occiput into upper back mane
    rod(
      [
        { x: 0, y: 79.0, z: 1.5, rx: 4.0, ry: 2.6, rz: 3.0 },
        { x: 0, y: 75.2, z: -1.5, rx: 4.8, ry: 3.0, rz: 3.4 },
        { x: 0, y: 70.5, z: -3.2, rx: 5.2, ry: 2.8, rz: 3.2 },
      ],
      maneTone,
      'fur',
    );
    for (const s of [-1, 1]) {
      rod(
        [
          { x: s * 3.8, y: 76.5, z: 2.0, rx: 2.6, ry: 2.4, rz: 2.4 },
          { x: s * 5.2, y: 71.0, z: -1.8, rx: 3.2, ry: 2.4, rz: 2.6 },
        ],
        maneTone,
        'fur',
      );
    }
  });

  // 5. HEAD ([0, 77, 7]) - Snarling Wolf Skull, Long Muzzle, Piercing Amber Eyes & Upper Fangs
  partMat('head', 'neck', [0, 77, 7], [-11, 71, -5], [11, 88, 24], ({ point, clear, rod, loft }) => {
    // Transverse cheek/jowl housing rod BEFORE oralSculpt loft to seal rear throat cavity
    rod([[-5.4, 76.5, 5.0, 4.4], [5.4, 76.5, 5.0, 4.4]], headSkin, 'fur');
    plugHead.draw(loft, headSkin);
    loft(headProfile, -2, 22, mouth.upper);

    // Wet black canine nose tip at end of elongated wolf muzzle (rounded corners)
    box(point, -2, 76, 21, 2, 79, 23, (x, y, z) => {
      if (Math.abs(x) === 2 && (y === 76 || y === 79) && z === 23) return null;
      return pal.noseBlack(x, y, z);
    }, 'fur');

    // Option B in-place recessed lupine sockets: clear old region, dark backing, 2-tall brow shutter & recessed amber eyes
    box(point, -6, 84, 10, 6, 84, 14, pal.peltDark, 'fur');
    for (const s of [-1, 1]) {
      const x0 = Math.min(s * 3, s * 6);
      const x1 = Math.max(s * 3, s * 6);
      for (let x = x0; x <= x1; x += 1) {
        for (let y = 79; y <= 83; y += 1) {
          for (let z = 12; z <= 16; z += 1) clear(x, y, z);
        }
      }
      // Solid dark orbital backing wall (z = 12)
      box(point, x0, 79, 12, x1, 82, 12, pal.peltDark, 'fur');
      // Recessed golden-amber (or blazing crimson on Bloodmoon Stalker) cornea + vertical slit pupil
      for (let x = 4; x <= 5; x += 1) {
        for (let y = 80; y <= 81; y += 1) {
          for (let z = 13; z <= 15; z += 1) {
            point(s * x, y, z, isBloodmoon ? 0xff2e38 : pal.eyeAmber(s * x, y, z), 'eye_cornea');
          }
        }
      }
      point(s * 4, 80, 15, pal.noseBlack(s * 4, 80, 15), 'eye_cornea');
      point(s * 4, 81, 15, isBloodmoon ? 0xff949a : 0xfef08a, 'eye_cornea');
      // Lower eyelid rim (y = 79) & 2-voxel overhanging lupine brow shutter (y = 82..83, z = 13..16)
      for (let x = x0; x <= x1; x += 1) {
        for (let z = 13; z <= 15; z += 1) {
          point(x, 79, z, pal.peltDark(x, 79, z), 'eyelid_skin');
        }
        for (let y = 82; y <= 83; y += 1) {
          for (let z = 13; z <= 16; z += 1) {
            point(x, y, z, pal.peltDark(x, y, z), 'eyelid_skin');
          }
        }
      }
      // Shaggy cheek ruff flares
      rod([[s * 6, 77, 6, 2.4], [s * 9, 76, 4, 1.8]], maneTone, 'fur');
      // Prominent upper canine wolf fangs
      box(point, s * 3, 74, 18, s * 3, 76, 19, pal.fangIvory, 'fur');
    }
  });

  // 6. TALL POINTED WOLF EARS (ear_L at -X, ear_R at +X)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    partMat(`ear_${side}`, 'head', [s * 5, 84, 5], [s * 5 - 5, 82, 0], [s * 5 + 5, 94, 9], ({ point, rod }) => {
      rod(
        [
          [s * 5.0, 84.0, 5.0, 2.2],
          [s * 6.5, 88.5, 4.0, 1.7],
          [s * 7.5, 92.5, 3.0, 1.0],
        ],
        pal.peltDark,
        'fur',
      );
      box(point, s * 6, 85, 5, s * 6, 89, 6, pal.peltBelly, 'fur');
    });
  }

  // 7. ARTICULATED SNAPPING LUPINE LOWER JAW & FANGS (jaw)
  partMat('jaw', 'head', jawHinge, [-7, 69, 4], [7, 79, 23], ({ point, clear, loft }) => {
    loft(headProfile, 5, 22, mouth.lower);
    // Lift isolated 1-voxel chin speck (0,72,13) to close chin floor pinhole at (0,73,13)
    clear(0, 72, 13);
    point(0, 73, 13, headSkin(0, 73, 13), 'fur');
    // Lower canine fangs
    for (const s of [-1, 1]) {
      box(point, s * 3, 75, 18, s * 3, 77, 19, pal.fangIvory, 'fur');
    }
  });

  // 8. LONG POWERFUL PREDATOR ARMS & CURVED BLACK CLAWS (L = -X, R = +X)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;

    partMat(`arm_${side}_upper`, 'torso', [s * 16, 68, 2], [s * 16 - 7, 46, -6], [s * 16 + 7, 74, 9], ({ rod }) => {
      rod(
        [
          [s * 15.5, 68.5, 2.0, 4.8],
          [s * 17.5, 58.0, 2.4, 4.0],
          [s * 18.0, 48.0, 3.0, 3.4],
        ],
        wolfSkin,
        'fur',
      );
    });

    partMat(`arm_${side}_lower`, `arm_${side}_upper`, [s * 18, 48, 3], [s * 18 - 6, 24, -4], [s * 18 + 6, 50, 13], ({ point, rod }) => {
      rod(
        [
          [s * 18.0, 48.0, 3.0, 3.5],
          [s * 18.5, 38.0, 4.8, 3.2],
          [s * 18.2, 30.0, 6.2, 2.9],
        ],
        wolfSkin,
        'fur',
      );
      // Tattered hunter rope & leather wrist wrap (+ shattered iron alpha shackles on Pack-Render Alpha)
      box(point, s * 18 - 4, 35, 2, s * 18 + 4, 40, 8, (x, y, z) => {
        if (Math.hypot(x - s * 18.3, z - 5) > 3.7) return null;
        if (isPackRender) return y % 2 === 0 ? 0x9aa4b2 : 0x4b535e;
        return y % 2 === 0 ? pal.hempRope(x, y, z) : pal.tatteredLeather(x, y, z);
      }, 'fur');
      // Clawed wolf hand (open grip ready for hand.L / hand.R sockets)
      box(point, s * 18 - 3, 27, 4, s * 18 + 3, 31, 9, pal.peltDark, 'fur');
      // Long curved black lupine claws
      for (const dx of [-2, 0, 2]) {
        rod([[s * 18 + dx, 28, 9, 0.9], [s * 18 + dx, 25, 11, 0.7]], pal.clawDark, 'fur');
      }
    });
  }

  // 9. DIGITIGRADE REVERSE-JOINTED CLAWED WOLF HIND LEGS (L = -X, R = +X, flush at y = 0)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;

    // Upper leg: muscular lupine thigh sweeping back to rear hock at [s*8, 20, -5] (EVEN Y = 20)
    partMat(`leg_${side}_upper`, 'pelvis', [s * 8, 39, 0], [s * 8 - 6, 18, -10], [s * 8 + 6, 43, 9], ({ rod }) => {
      rod(
        [
          [s * 8.0, 40.0, 0.5, 5.0],
          [s * 8.4, 31.0, 4.0, 4.3],
          [s * 8.4, 20.5, -5.0, 3.4],
        ],
        wolfSkin,
        'fur',
      );
    });

    // Lower leg: reverse-jointed hock at y = 20, z = -5, angling forward to broad clawed wolf paw flush at y = 0
    partMat(`leg_${side}_lower`, `leg_${side}_upper`, [s * 8, 20, -5], [s * 8 - 6, 0, -9], [s * 8 + 6, 22, 11], ({ point, rod }) => {
      rod(
        [
          [s * 8.4, 20.5, -5.0, 3.2],
          [s * 8.4, 11.5, -1.0, 2.7],
          [s * 8.4, 4.2, 2.5, 2.8],
        ],
        pal.peltDark,
        'fur',
      );
      // Broad grounded lupine hind paw flush at y = 0..4 (guarantees min.y === 0 on LOD0 & LOD1)
      box(point, s * 8 - 4, 0, -1, s * 8 + 4, 4, 7, pal.peltDark, 'fur');
      // Four clawed wolf toes extending forward at y = 0..2
      for (const dx of [-3, -1, 1, 3]) {
        box(point, s * 8 + dx, 0, 7, s * 8 + dx, 2, 9, pal.clawDark, 'fur');
      }
    });
  }

  return r.complete();
}

/* ==========================================================================
 * FROZEN ASSET ENTRY DESCRIPTOR, SOCKETS AND EXPORTS
 * ========================================================================== */

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.480, y: 0, z: -0.600 }),
  max: Object.freeze({ x: 0.480, y: 1.880, z: 0.480 }),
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
  makeSocket('hand.R', 'arm_R_lower', 0.020, -0.400, 0.100),
  makeSocket('hand.L', 'arm_L_lower', -0.020, -0.400, 0.100),
  makeSocket('back.high', 'torso', 0, 0.440, -0.200),
  makeSocket('head', 'head', 0, 0.200, 0.020),
]);

function _w7b_orig_buildVisual(ctx = {}) {
  const handle = buildWerewolfRig(ASSET_ID, ctx);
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

function _w7b_orig_build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    return buildVisual(id);
  }
  return buildWerewolfRig(id || ASSET_ID, ctx);
}

function _w7b_orig_createInstance(ctx = {}) {
  const inst = new ArticulatedCreatureSculptBase({
    id: ASSET_ENTRY.id,
    name: ASSET_ENTRY.name,
    nameEn: ASSET_ENTRY.nameEn,
    lore: ASSET_ENTRY.lore,
    tags: [...ASSET_ENTRY.tags],
    icon: ASSET_ENTRY.iconRecipe.recipeId,
    rigCategory: 'biped',
    voxelSize: VOXEL_SIZE,
    combatStats: {
      ...ASSET_ENTRY.combatStats,
      abilities: { ...ASSET_ENTRY.combatStats.abilities },
      actions: [...ASSET_ENTRY.combatStats.actions],
    },
    buildRigFn(_materials, _voxelSize = VOXEL_SIZE, variantSeed = 0) {
      const seededLook = VARIANT_MATRIX.looks[Math.abs(Number(variantSeed) || 0) % VARIANT_MATRIX.looks.length].look;
      return buildWerewolfRig(ASSET_ENTRY.id, { ...ctx, look: ctx.look ?? seededLook });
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

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  packId: PACK_ID,
  name: '狼人巡林猎手',
  nameEn: 'Werewolf Woodland Stalker',
  lore: '游荡于深林、丘陵与雪隘的兽化人形巨狼猎手，灰褐蓬松颈鬃衬托宽阔前倾肩背，狼吻獠牙与金琥珀锐目摄人心魄，反曲狼爪双足与蓬松长尾迅捷如风。',
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'creature',
    'creature_family',
    'werewolf',
    'biped',
    'deep_forest',
    'hills',
    'snow_pass',
    'grove',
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
    declaredPrimitives: 18,
    maxVertices: 8000,
    declaredVertices: 7400,
    maxDrawCalls: 4,
    declaredDrawCalls: 2,
    sharedMaterialKeys: Object.freeze(['fur', 'eye_cornea', 'eyelid_skin']),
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
  eyeSockets: EYE_SOCKETS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: Object.freeze({ pupilShape: 'VerticalSlit', nocturnalDilate: 0.9, nightGlow: 0.52, moodTint: 'lunar_gold' }),
  intelligenceTier: 'Medium',
  emergentPrimitives: Object.freeze(['doze', 'sleep', 'dance', 'flee_panic']),
  creatureMeta: Object.freeze({
    rigCategory: 'biped',
    eyeProfile: Object.freeze({ pupilShape: 'VerticalSlit', nocturnalDilate: 0.9, nightGlow: 0.52, moodTint: 'lunar_gold' }),
    intelligenceTier: 'Medium',
    emergentPrimitives: Object.freeze(['doze', 'sleep', 'dance', 'flee_panic']),
    sizeTier: 'medium',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'werewolf',
    bodyProfile: Object.freeze({
      raceId: ASSET_ID,
      stature: 1.880,
      shoulderWidth: 0.720,
      chestDepth: 0.480,
      waistWidth: 0.400,
      hipWidth: 0.440,
      armLength: 0.840,
      legLength: 0.800,
      headScale: 1.12,
      footPlaneY: 0,
    }),
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: Object.freeze(['idle', 'walk', 'run', 'prowl', 'attack', 'attack_pounce', 'roar']),
  }),
  combatStats: Object.freeze({
    level: 4,
    maxHp: 56,
    ac: 14,
    speed: 11.0,
    abilities: Object.freeze({ STR: 17, DEX: 15, CON: 15, INT: 10, WIS: 13, CHA: 10 }),
    actions: Object.freeze(['rending_claws', 'lupine_pounce', 'moon_howl']),
    xpReward: 210,
  }),
  createInstance,
  buildVisual,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
