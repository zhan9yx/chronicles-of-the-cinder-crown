/**
 * @file src/content/packs/fauna/creature_families_expansion/fam_boarfolk_base.js
 * Session 5 Phase 4 - Wave P4F01 (Boarfolk Base / Raider).
 *
 * Implements the V3.2 Mastercraft articulated biped model for the boarfolk
 * family (`boarfolk` / `cfam_boarfolk_base`): thick-shouldered forward-leaning
 * porcine head with moist flat snout disc, upturned lower ivory tusks, drooping
 * ears, stiff dorsal bristle mane, hemp-rope and hide apron, and L = -X / R = +X
 * symmetry with detachable equipment sockets (`hand.R`, `hand.L`, `back.high`, `head`).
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
import { commitJoint, jointLimits } from '../../../../core/creature_motion/JointConstraints.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "ogre_troll",
  archetype: "agile_biped",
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
      eyelidHex: "#443830",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.35,
      eyeGlowHex: "#e6a83a",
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
        -0.114,
        0.057,
        0.095
      ],
      "max": [
        -0.076,
        0.095,
        0.152
      ]
    },
    "center": [
      -0.095,
      0.076,
      0.1235
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.019,
    "pupilShape": "HorizontalRect",
    "irisHex": "#e6a83a",
    "eyelidHex": "#4a382c",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.095,
        0.057,
        0.133
      ],
      "max": [
        0.133,
        0.095,
        0.152
      ]
    },
    "center": [
      0.114,
      0.076,
      0.1425
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.019,
    "pupilShape": "HorizontalRect",
    "irisHex": "#e6a83a",
    "eyelidHex": "#4a382c",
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


export const ASSET_ID = 'cfam_boarfolk_base';
export const PACK_ID = 'pack_fauna_creature_families_expansion';
export const VOXEL_SIZE = 0.019;

const RANKS = Object.freeze(['common', 'veteran']);
const FORMS = Object.freeze(['base', 'long_tusks']);
const COATS = Object.freeze([null, 'mud_bristle']);

const DEFAULT_LOOK = Object.freeze({
  familyId: 'boarfolk',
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
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'roar',
  'graze',
  'sleep',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  idle: 'forage',
  strideHz: 1.48,
  sway: 0.064,
  lateral: 0.026,
  counter: 0.095,
  crestLag: 0.24,
  breathHz: 0.52,
  breath: 0.011,
  curiosity: 0.22,
  windup: 0.36,
  strike: 0.18,
  recovery: 0.44,
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'tusk_gore',
  intelligenceTier: 'Medium',
  emergentActions: Object.freeze(['yawn', 'doze', 'dust_bathe']),
  eyeProfile: Object.freeze({ pupilShape: 'HorizontalRect', nocturnalDilate: 0.35, nightGlow: 0.1, moodTint: 'blood_amber' }),
});

export const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'boarfolk',
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze([
    Object.freeze({ familyId: 'boarfolk', rank: 'common', specialty: null, form: 'base', regional: null }),
    Object.freeze({ familyId: 'boarfolk', rank: 'common', specialty: null, form: 'long_tusks', regional: null }),
    Object.freeze({ familyId: 'boarfolk', rank: 'veteran', specialty: null, form: 'base', regional: 'mud_bristle' }),
    Object.freeze({ familyId: 'boarfolk', rank: 'veteran', specialty: null, form: 'long_tusks', regional: 'mud_bristle' }),
  ]),
});

export const VARIANT_MATRIX = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  familyId: 'boarfolk',
  speciesId: 'boarfolk',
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
      look: Object.freeze({ familyId: 'boarfolk', rank: 'common', specialty: null, form: 'base', regional: null }),
      structuralSummary: 'Thick-shouldered russet-brown boarfolk raider with moist flat pink snout disc, upturned lower ivory tusks, drooping ears, stiff dorsal bristle mane, hemp-rope belt, and raw hide apron.',
    }),
    Object.freeze({
      key: 'common_long_tusks_plain',
      look: Object.freeze({ familyId: 'boarfolk', rank: 'common', specialty: null, form: 'long_tusks', regional: null }),
      structuralSummary: 'Elongated flaring ivory boar tusks and broader snout bridge over the stocky russet raider frame.',
    }),
    Object.freeze({
      key: 'veteran_base_mud_bristle',
      look: Object.freeze({ familyId: 'boarfolk', rank: 'veteran', specialty: null, form: 'base', regional: 'mud_bristle' }),
      structuralSummary: 'Mud-caked bristle coat with iron-ringed rope harness, reinforced hide shoulder wrap, and thicker dorsal bristle crest.',
    }),
    Object.freeze({
      key: 'veteran_long_tusks_mud_bristle',
      look: Object.freeze({ familyId: 'boarfolk', rank: 'veteran', specialty: null, form: 'long_tusks', regional: 'mud_bristle' }),
      structuralSummary: 'Full veteran mud-bristle boarfolk charger with heavy elongated tusks, iron-ringed hemp harness, and reinforced hide wrap.',
    }),
  ]),
  botwRoleVariants: Object.freeze([
    'veteran',
    'butcher',
    'banner_chief',
    'horn_blower',
  ]),
});

const BOAR_BASE_SPEC_SET = new Set(['butcher', 'banner_chief', 'horn_blower', 'horn_lookout', 'lookout']);

function resolveLook(rawLook) {
  if (!rawLook || typeof rawLook !== 'object') return DEFAULT_LOOK;
  const rawSpec = typeof rawLook.specialty === 'string' ? rawLook.specialty.trim().toLowerCase() : null;
  return {
    familyId: rawLook.familyId ?? 'boarfolk',
    rank: rawLook.rank === 'veteran' || rawLook.rank === 'chief' || rawLook.rank === 'lord' ? 'veteran' : 'common',
    specialty: rawSpec && BOAR_BASE_SPEC_SET.has(rawSpec) ? rawSpec : null,
    form: rawLook.form === 'long_tusks' ? 'long_tusks' : 'base',
    regional: rawLook.regional === 'mud_bristle' ? 'mud_bristle' : null,
  };
}

function makePalette() {
  return {
    boarHideRusset: paint('fur', 0x6e4a34),
    boarHideDark: paint('fur', 0x4b3122),
    boarHideMud: paint('fur', 0x574233),
    boarHideBelly: paint('fur', 0x8f6b52),
    snoutPink: paint('plaster', 0xc97b74),
    snoutNostril: paint('ashlar', 0x472323),
    bristleMane: paint('fur', 0x2d1e17),
    ivoryTusk: paint('plaster', 0xede0c2),
    tuskBase: paint('plaster', 0xcab996),
    hempRope: paint('timber', 0xa88f62),
    hideApron: paint('fur', 0x563c28),
    muddyHide: paint('ashlar', 0x463628),
    clovenHoof: paint('ashlar', 0x2c2522),
    eyeAmber: paint('glaze', 0xd88824),
    ironRing: paint('metal', 0x52575e),
    oralGumHex: 0x8c3a44,
    oralPalateHex: 0x682732,
    oralTongueHex: 0xcf5d68,
  };
}

function makeHeadProfile() {
  // Strictly ascending Z tuples: [z, centreY, rx, ry]
  // Heavy forward-leaning porcine skull tapering smoothly into a broad projecting snout
  return axialProfile([
    [-4, 75.5, 5.2, 5.4],
    [1, 76.4, 7.6, 7.2],
    [6, 76.2, 7.8, 7.0],
    [11, 74.8, 6.2, 5.8],
    [16, 73.2, 4.6, 4.4],
    [20, 72.4, 3.6, 3.6],
  ]);
}

function box(point, x0, y0, z0, x1, y1, z1, colorFn, matKey) {
  const sx = Math.floor(Math.min(x0, x1));
  const ex = Math.ceil(Math.max(x0, x1));
  const sy = Math.floor(Math.min(y0, y1));
  const ey = Math.ceil(Math.max(y0, y1));
  const sz = Math.floor(Math.min(z0, z1));
  const ez = Math.ceil(Math.max(z0, z1));
  for (let x = sx; x <= ex; x += 1) {
    for (let y = sy; y <= ey; y += 1) {
      for (let z = sz; z <= ez; z += 1) {
        const col = typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn;
        if (col != null && col !== 0) point(x, y, z, col, matKey);
      }
    }
  }
}

function makeLimits() {
  return {
    pelvis: jointLimits('pelvis', true, { rx: [-0.34, 0.36], ry: [-0.32, 0.32], rz: [-0.24, 0.24] }),
    torso: jointLimits('torso', false, { rx: [-0.28, 0.36], ry: [-0.38, 0.38], rz: [-0.24, 0.24], bend: 0.42 }),
    neck: jointLimits('neck', false, { rx: [-0.32, 0.44], ry: [-0.46, 0.46], rz: [-0.22, 0.22], bend: 0.48 }),
    head: jointLimits('head', false, { rx: [-0.36, 0.46], ry: [-0.52, 0.52], rz: [-0.24, 0.24], bend: 0.54 }),
    jaw: jointLimits('jaw', false, { rx: [-0.04, 0.62], ry: [0, 0], rz: [0, 0] }),
    ear_L: jointLimits('ear_L', false, { rx: [-0.36, 0.36], ry: [-0.30, 0.30], rz: [-0.46, 0.46] }),
    ear_R: jointLimits('ear_R', false, { rx: [-0.36, 0.36], ry: [-0.30, 0.30], rz: [-0.46, 0.46] }),
    tail_0: jointLimits('tail_0', false, { rx: [-0.35, 0.40], ry: [-0.48, 0.48], rz: [-0.28, 0.28] }),
    arm_L_upper: jointLimits('arm_L_upper', false, { rx: [-1.45, 0.95], ry: [-0.48, 0.48], rz: [-0.62, 0.36] }),
    arm_L_lower: jointLimits('arm_L_lower', false, { rx: [-1.38, 0.24], ry: [-0.30, 0.30], rz: [-0.22, 0.22] }),
    arm_R_upper: jointLimits('arm_R_upper', false, { rx: [-1.45, 0.95], ry: [-0.48, 0.48], rz: [-0.36, 0.62] }),
    arm_R_lower: jointLimits('arm_R_lower', false, { rx: [-1.38, 0.24], ry: [-0.30, 0.30], rz: [-0.22, 0.22] }),
    leg_L_upper: jointLimits('leg_L_upper', false, { rx: [-0.88, 0.78], ry: [-0.24, 0.24], rz: [-0.22, 0.22] }),
    leg_L_lower: jointLimits('leg_L_lower', false, { rx: [0, 0.98], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
    leg_R_upper: jointLimits('leg_R_upper', false, { rx: [-0.88, 0.78], ry: [-0.24, 0.24], rz: [-0.22, 0.22] }),
    leg_R_lower: jointLimits('leg_R_lower', false, { rx: [0, 0.98], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  };
}

function makeMotionFit() {
  const vs = VOXEL_SIZE;
  return {
    version: 1,
    preset: 'humanoid',
    contacts: [
      { id: 'L', chain: ['leg_L_upper', 'leg_L_lower'], at: [0, -18 * vs, 1 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'R', chain: ['leg_R_upper', 'leg_R_lower'], at: [0, -18 * vs, 1 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
    anchors: [
      { id: 'hand_r', bone: 'arm_R_lower', at: [1 * vs, -16 * vs, 5 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'hand_l', bone: 'arm_L_lower', at: [-1 * vs, -16 * vs, 5 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
      { id: 'back_high', bone: 'torso', at: [0, 22 * vs, -11 * vs], up: [0, 1, 0], forward: [0, 0, -1] },
      { id: 'head_top', bone: 'head', at: [0, 10 * vs, 1 * vs], up: [0, 1, 0], forward: [0, 0, 1] },
    ],
  };
}

export const MOTION_FIT = Object.freeze(makeMotionFit());

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: 0.35,
  nightGlow: 0.1,
  moodTint: 'blood_amber',
});
const INTELLIGENCE_TIER = 'Medium';
const EMERGENT_PRIMITIVES = Object.freeze(['doze', 'sleep', 'dance', 'flee_panic']);

function applyBoarfolkMotion(n, t, clip) {
  const a = String(clip || 'idle').toLowerCase();

  // Drooping boar ears bob naturally while sniffing, running, or charging
  const earBob = (a === 'run' || a === 'attack_charge') ? 0.22 * Math.sin(t * 7.4) : 0.08 * Math.sin(t * 2.8);
  if (n.name === 'ear_L') n.rotation.z -= earBob;
  if (n.name === 'ear_R') n.rotation.z += earBob;
  if (n.name === 'tail_0') n.rotation.y += 0.26 * Math.sin(t * 5.6);

  if (a === 'attack_charge') {
    // Head-down bull-rush tusk gore posture
    if (n.name === 'torso') n.rotation.x += 0.24;
    if (n.name === 'neck') n.rotation.x += 0.28;
    if (n.name === 'head') n.rotation.x += 0.16;
    if (n.name === 'jaw') n.rotation.x += 0.18 + 0.12 * Math.abs(Math.sin(t * 6.5));
  } else if (a === 'roar' || a === 'special') {
    const surge = 0.5 + 0.5 * Math.sin(t * 5.0);
    if (n.name === 'head') n.rotation.x -= 0.24 * surge;
    if (n.name === 'jaw') n.rotation.x += 0.48 * surge;
    if (n.name === 'arm_L_upper' || n.name === 'arm_R_upper') n.rotation.x -= 0.55 * surge;
  } else if (a === 'graze') {
    // Rooting snout toward ground for tubers and acorns
    const sniff = Math.sin(t * 6.8);
    if (n.name === 'torso') n.rotation.x += 0.20;
    if (n.name === 'neck') n.rotation.x += 0.34 + 0.06 * sniff;
    if (n.name === 'head') n.rotation.x += 0.22 - 0.05 * sniff;
    if (n.name === 'jaw') n.rotation.x += 0.12 * Math.abs(sniff);
  } else if (a === 'attack' || a === 'attack_bite') {
    const strike = Math.max(0, Math.sin(t * 6.2));
    if (n.name === 'arm_R_upper') n.rotation.x -= 0.92 * strike;
    if (n.name === 'arm_R_lower') n.rotation.x -= 0.42 * strike;
    if (n.name === 'jaw') n.rotation.x += 0.34 * strike;
  }
}

function buildBoarfolkRig(id, ctx = {}) {
  const look = resolveLook(ctx.look);
  const isVeteran = look.rank === 'veteran';
  const isButcher = look.specialty === 'butcher';
  const isHornBlower = look.specialty === 'horn_blower' || look.specialty === 'horn_lookout' || look.specialty === 'lookout';
  const isBannerChief = look.specialty === 'banner_chief';
  const isLongTusks = look.form === 'long_tusks';
  const isMudBristle = look.regional === 'mud_bristle';

  const pal = makePalette();
  const headProfile = makeHeadProfile();
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? (ctx.quality === 'low' ? 1 : 0);

  const primaryHide = isMudBristle ? pal.boarHideMud : pal.boarHideRusset;

  const boarSkin = (x, y, z, v = 0) => {
    if (z >= 7 && Math.abs(x) <= 6) return pal.boarHideBelly(x, y, z);
    if (v < -0.38 || z <= -7) return pal.boarHideDark(x, y, z);
    return primaryHide(x, y, z);
  };

  const headSkin = (x, y, z, v = 0) => {
    if (z >= 19 && Math.abs(x) <= 3 && y >= 70 && y <= 75) return pal.snoutPink(x, y, z);
    if (Math.abs(x) <= 2 && y >= 78 && z <= 9) return pal.bristleMane(x, y, z);
    if (v < -0.35) return pal.boarHideDark(x, y, z);
    return primaryHide(x, y, z);
  };

  const jawHinge = [0, 71, 10];
  const mouth = oralSculpt(headProfile, {
    hinge: jawHinge,
    lip: z => 72.0 - (z - 10) * 0.08,
    tip: 20,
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
      solve: applyBoarfolkMotion,
    },
  );

  sculptor({ bone: r.bone });
  const part = (name, parent, pivot, lo, hi, drawFn, defaultMat = 'fur') => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    r.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const point = (x, y, z, color, matKey = defaultMat) => {
        const hex = typeof color === 'function' ? color(x, y, z) : color;
        if (hex != null && hex !== 0) g.set(x - a, y - b, z - c, hex, matKey ?? defaultMat);
      };
      const rod = (nodes, color, matKey = defaultMat) => {
        const fn = typeof color === 'function' ? (lx, ly, lz) => color(lx + a, ly + b, lz + c) : null;
        g.sculptTaperedSpine(
          nodes.map(([x, y, z, rad]) => ({ x: x - a, y: y - b, z: z - c, r: rad })),
          { color: typeof color === 'number' && color !== 0 ? color : 0x6e4a34, colorFn: fn, matKey: matKey ?? defaultMat, stepsPerSeg: 42 },
        );
      };
      const loft = (profile, start, end, shade, matKey = defaultMat) => {
        for (let z = start; z <= end; z += 1) {
          const [cy, rx, ry] = profile(z);
          for (let x = -Math.floor(rx); x <= rx; x += 1) {
            const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
            for (let y = Math.ceil(cy - dy); y <= cy + dy; y += 1) {
              const col = shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
              if (col != null) point(x, y, z, col, matKey ?? defaultMat);
            }
          }
        }
      };
      drawFn({ point, rod, loft });
    });
  };

  // 1. PELVIS ([0, 36, 0]) - Broad hips, coarse hemp rope belt, raw hide loin-apron & tuber pouch
  part('pelvis', 'root', [0, 36, 0], [-15, 24, -12], [15, 45, 13], ({ point, rod }) => {
    // Muscular porcine hip core
    rod([[0, 34, 0, 10.5], [0, 42, 0, 10.0]], boarSkin);
    // Coarse hemp rope waist belt (double twisted band)
    box(point, -12, 39, -9, 12, 42, 9, (x, y, z) => {
      if (Math.abs(x) >= 11 && Math.abs(z) >= 8) return null;
      if (y === 41 && ((x + z) & 1) === 0) return pal.hempRope(x, y, z);
      if (y === 40) return pal.hempRope(x, y, z);
      return pal.hideApron(x, y, z);
    });
    // Knotted hemp rope clasp & optional veteran iron belt ring at front
    box(point, -3, 39, 9, 3, 42, 11, isVeteran ? pal.ironRing : pal.hempRope);
    box(point, -2, 35, 10, -1, 39, 11, pal.hempRope);
    box(point, 1, 36, 10, 2, 39, 11, pal.hempRope);

    // Front & rear rugged hide apron flaps
    for (let x = -7; x <= 7; x += 1) {
      const drop = 26 + (Math.abs(x) % 3);
      box(point, x, drop, 7, x, 39, 9, Math.abs(x) <= 2 ? pal.muddyHide : pal.hideApron);
      box(point, x, drop + 1, -9, x, 39, -7, pal.hideApron);
    }

    // Foraging tuber & acorn leather pouch on left hip (L = -X)
    box(point, -14, 33, -3, -10, 39, 4, pal.muddyHide);
    box(point, -14, 38, -2, -11, 39, 3, pal.hempRope);
  });

  // 2. TAIL_0 ([0, 35, -9]) - Short curly tufted boar tail
  part('tail_0', 'pelvis', [0, 35, -9], [-4, 30, -18], [4, 41, -8], ({ rod }) => {
    rod(
      [
        [0, 35.5, -9.0, 2.0],
        [0.5, 36.2, -13.0, 1.5],
        [-0.5, 38.0, -15.2, 1.3],
      ],
      pal.boarHideDark,
    );
    rod([[-0.5, 38.0, -15.2, 1.8], [0, 36.8, -16.5, 1.6]], pal.bristleMane);
  });

  // 3. TORSO ([0, 42, 0]) - Thick hunched boar shoulders, barrel chest, stiff dorsal bristle mane
  part('torso', 'pelvis', [0, 42, 0], [-20, 40, -15], [20, 74, 15], ({ point, rod }) => {
    // Barrel-chested hunched boarfolk torso
    rod(
      [
        [0, 42, 0.5, 11.2],
        [0, 50, 1.5, 13.4],
        [0, 59, 2.2, 14.8],
        [0, 66, 2.6, 13.2],
      ],
      boarSkin,
    );
    // Broad hunched boar trapezius & shoulder hump
    rod([[-14, 64, 0, 6.2], [0, 69, -2.5, 8.6], [14, 64, 0, 6.2]], pal.boarHideDark);

    // Broad muscular chest & round belly shading
    box(point, -8, 46, 9, 8, 60, 12, (x, y, z) => {
      if (Math.hypot(x * 0.7, (y - 53) * 0.8) > 7.8) return null;
      return pal.boarHideBelly(x, y, z);
    });

    // Stiff dark-brown dorsal bristle mane ridge down hunched spine
    for (let y = 48; y <= 71; y += 1) {
      const zBack = y < 58 ? -11 : -10 + Math.round((y - 58) * 0.25);
      const ridgeH = isVeteran ? 3 : 2;
      box(point, -2, y, zBack - ridgeH, 2, y, zBack, pal.bristleMane);
    }

    // Coarse hemp-rope diagonal chest sling across torso
    rod([[-13, 66, 6, 1.6], [-3, 56, 12, 1.6], [8, 46, 10, 1.6]], pal.hempRope);
    rod([[-13, 66, -6, 1.6], [-2, 55, -11, 1.6], [9, 45, -9, 1.6]], pal.hempRope);
    if (isVeteran) {
      // Veteran reinforced hide shoulder wrap on L (-X) shoulder + iron plate rim
      box(point, -18, 63, -7, -8, 70, 7, pal.hideApron, 'forged_metal');
      box(point, -4, 54, 11, 0, 58, 13, pal.ironRing, 'forged_metal');
      rod([[4, 62, 10, 1.0], [10, 56, 11, 1.0]], 0xa83828);
    }
    if (isButcher) {
      // Stained butcher bib apron & dorsal iron meat-hooks
      box(point, -7, 43, 10, 7, 57, 12, 0x7c2620);
      for (const hx of [-6, 0, 6]) {
        rod([[hx, 64, -10, 1.1], [hx, 58, -13, 0.9], [hx, 55, -11, 0.8]], pal.ironRing, 'forged_metal');
      }
    }
    if (isHornBlower) {
      rod([[-12, 65, 7, 1.5], [-2, 56, 13, 1.7], [9, 53, 11, 2.0]], pal.ivoryTusk);
      box(point, 7, 51, 10, 11, 56, 13, 0xd6893e, 'forged_metal');
    }
    if (isBannerChief) {
      rod([[-10, 58, -9, 1.1], [-12, 73, -12, 0.9]], pal.ironRing, 'forged_metal');
      box(point, -17, 62, -13, -12, 72, -11, 0x8a2a22);
    }
  });

  // 4. NECK ([0, 67, 4]) - Thick muscular forward-leaning boar neck with bristle mane
  part('neck', 'torso', [0, 67, 4], [-10, 63, -4], [10, 76, 13], ({ point, rod }) => {
    loftSocketPlug(headProfile, 0, -1, 0.08, 2);
    rod([[0, 66, 3, 6.6], [0, 71, 5.5, 6.2], [0, 74, 7.0, 5.8]], boarSkin);
    // Thick stiff bristle crest continuing up back of neck
    box(point, -2, 67, -2, 2, 75, 2, pal.bristleMane);
  });

  // 5. HEAD ([0, 73, 7]) - Forward-leaning boar skull, vaulted oral palate, sealed throat, keen semantic eyes & mane
  {
    const headLo = [-12, 68, -6];
    const headHi = [12, 87, 23];
    const headPivot = [0, 73, 7];
    const headDims = headLo.map((n, i) => headHi[i] - n + 1);
    const headLocalPivot = headPivot.map((v, i) => v - headLo[i]);
    r.bone('head', 'neck', headPivot, headDims, headLocalPivot, (g) => {
      const [a, b, c] = headLo;
      const point = (x, y, z, color, matKey = 'skin_living') => {
        const hex = typeof color === 'function' ? color(x, y, z) : color;
        if (hex != null && hex !== 0) g.set(x - a, y - b, z - c, hex, matKey ?? 'skin_living');
      };
      const clearPt = (x, y, z) => {
        g.clear(x - a, y - b, z - c);
      };
      const rod = (nodes, color, matKey = 'skin_living') => {
        const fn = typeof color === 'function'
          ? (lx, ly, lz) => color(lx + a, ly + b, lz + c)
          : null;
        g.sculptTaperedSpine(
          nodes.map(([x, y, z, rad]) => ({ x: x - a, y: y - b, z: z - c, r: rad })),
          {
            color: typeof color === 'number' && color !== 0 ? color : 0x6e4a34,
            colorFn: fn,
            matKey: matKey ?? 'skin_living',
            stepsPerSeg: 42,
          },
        );
      };
      const loft = (profile, start, end, shade, matKey = 'skin_living') => {
        for (let z = start; z <= end; z += 1) {
          const [cy, rx, ry] = profile(z);
          for (let x = -Math.floor(rx); x <= rx; x += 1) {
            const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
            for (let y = Math.ceil(cy - dy); y <= cy + dy; y += 1) {
              const col = shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
              if (col != null) point(x, y, z, col, matKey ?? 'skin_living');
            }
          }
        }
      };

      loft(headProfile, -4, 20, mouth.upper);

      // True recessed domed oral palate roof (z = 14..18) + sealed back throat wall (z = 10..13)
      for (let z = 14; z <= 18; z += 1) {
        for (let x = -3; x <= 3; x += 1) {
          const archRise = Math.abs(x) === 0 ? 4 : Math.abs(x) === 1 ? 3 : Math.abs(x) === 2 ? 1 : 0;
          const roofY = 72 + archRise;
          for (let y = 68; y < roofY; y += 1) clearPt(x, y, z);
          point(x, roofY, z, Math.abs(x) <= 2 ? mouth.meta.palate : mouth.meta.gum);
        }
      }
      // Solid sealed throat wall behind oral cavity (guarantees zero see-through rays)
      box(point, -3, 68, 10, 3, 75, 13, mouth.meta.throat);

      // Prominent moist flat porcine snout disc at nose tip (z = 19..22, strictly above oral opening)
      box(point, -4, 72, 19, 4, 76, 22, (x, y, z) => {
        if (Math.abs(x) === 4 && (y === 72 || y === 76)) return null;
        // Twin dark oval boar nostrils on the front face of the flat snout disc
        if (z === 22 && (x === -2 || x === 2) && (y === 73 || y === 74)) return pal.snoutNostril(x, y, z);
        return pal.snoutPink(x, y, z);
      });

      // Heavy bristly supraorbital brow, eyelid orbital rim ('eyelid_skin') & keen amber boar eyes ('eye_cornea')
      box(point, -7, 78, 10, 7, 80, 14, pal.boarHideDark);
      for (const s of [-1, 1]) {
        // Eyelid / orbital rim around eye socket
        box(point, s * 5 - 1, 75, 11, s * 6 + 1, 78, 14, (x, y, z) => {
          const inEye = (x === s * 5 || x === s * 6) && (y === 76 || y === 77) && z >= 12 && z <= 14;
          if (inEye) return null;
          if (z < 12 && y < 77) return null;
          return pal.boarHideDark(x, y, z);
        }, 'eyelid_skin');
        // Eye cornea voxels (iris + dark horizontal pupil)
        box(point, s * 5, 76, 12, s * 6, 77, 14, pal.eyeAmber, 'eye_cornea');
        point(s * 5, 76, 14, pal.snoutNostril(s * 5, 76, 14), 'eye_cornea');
      }

      // Thick stiff dark-brown bristle mane mohawk crest over crown
      rod([[0, 81, -2, 2.6], [0, 83, 4, 2.8], [0, 82, 10, 2.2]], pal.bristleMane);
      if (isVeteran) {
        // Iron nose ring pierced through lower snout septum
        box(point, -1, 70, 21, 1, 72, 22, pal.ironRing);
      }
    });
  }

  // 6. DROOPING NOTCHED BOAR EARS (ear_L at -X, ear_R at +X)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;
    part(`ear_${side}`, 'head', [s * 7, 79, 5], [s * 7 - 6, 70, 0], [s * 7 + 6, 84, 11], ({ point, rod }) => {
      rod(
        [
          [s * 7.0, 79.0, 5.0, 2.3],
          [s * 10.2, 77.6, 6.2, 2.2],
          [s * 11.4, 74.2, 7.6, 1.8],
        ],
        primaryHide,
      );
      // Soft pink inner ear flap facing forward/downward
      box(point, s * 9, 75, 7, s * 10, 77, 8, pal.snoutPink);
    });
  }

  // 7. ARTICULATED JAW & UPTURNED CURVED LOWER IVORY TUSKS (jaw)
  part('jaw', 'head', jawHinge, [-11, 66, 8], [11, 82, 22], ({ point, rod, loft }) => {
    // Solid lower mandible chin shell strictly below oral floor (preserves recessed tongue trough)
    box(point, -4, 67, 11, 4, 68, 18, pal.boarHideDark);
    box(point, -3, 68, 18, 3, 69, 20, pal.boarHideRusset);
    loft(headProfile, 10, 20, (x, y, z, v, u, depth) => {
      if (z >= 14 && z <= 18 && Math.abs(x) <= 2) {
        const tongueTop = Math.abs(x) === 0 ? 71 : Math.abs(x) === 1 ? 70 : 68;
        if (y > tongueTop) return null;
      }
      return mouth.lower(x, y, z, v, u, depth);
    });
    // Sculpted central raised tongue muscle & deeper lateral troughs for true oral relief
    for (let z = 14; z <= 18; z += 1) {
      for (let x = -2; x <= 2; x += 1) {
        const tongueTop = Math.abs(x) === 0 ? 71 : Math.abs(x) === 1 ? 70 : 68;
        const col = Math.abs(x) <= 1 ? mouth.meta.tongue : mouth.meta.gum;
        for (let y = 68; y <= tongueTop; y += 1) point(x, y, z, col);
      }
    }

    // Pair of upturned curved ivory lower boar tusks flaring from both sides (L = -X, R = +X)
    const tipY = isLongTusks ? 80.5 : 78.2;
    const flareX = isLongTusks ? 9.2 : 7.4;
    for (const s of [-1, 1]) {
      rod(
        [
          [s * 4.5, 70.0, 15.5, 1.8],
          [s * (flareX - 1.2), 73.2, 17.5, 1.5],
          [s * flareX, tipY, 16.5, 1.1],
        ],
        (x, y, z) => (y < 71.8 ? pal.tuskBase(x, y, z) : pal.ivoryTusk(x, y, z)),
      );
    }
  });

  // 8. STOCKY MUSCULAR ARMS WITH HEMP ROPE WRIST WRAPS (L = -X, R = +X)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;

    part(`arm_${side}_upper`, 'torso', [s * 16, 63, 1], [s * 16 - 7, 45, -7], [s * 16 + 7, 70, 9], ({ rod }) => {
      rod(
        [
          [s * 15.5, 64.0, 1.0, 5.2],
          [s * 17.2, 55.5, 1.2, 4.4],
          [s * 17.8, 47.0, 1.8, 3.8],
        ],
        boarSkin,
      );
    });

    part(`arm_${side}_lower`, `arm_${side}_upper`, [s * 18, 47, 2], [s * 18 - 6, 27, -5], [s * 18 + 6, 50, 11], ({ point, rod }) => {
      // Heavy muscular forearm tapering to sturdy open-grip hand ready for hand.L / hand.R sockets
      rod(
        [
          [s * 18.0, 47.0, 2.0, 4.0],
          [s * 18.4, 38.0, 3.5, 3.6],
          [s * 18.2, 31.5, 5.0, 3.2],
        ],
        boarSkin,
      );
      // Coarse hemp rope & hide forearm wrist wraps
      box(point, s * 18 - 4, 35, 1, s * 18 + 4, 41, 7, (x, y, z) => {
        if (Math.hypot(x - s * 18, z - 4) > 4.2) return null;
        return y % 2 === 0 ? pal.hempRope(x, y, z) : pal.hideApron(x, y, z);
      });
      // Sturdy five-knuckle boar hand with curved open grip cavity
      box(point, s * 18 - 3, 28, 3, s * 18 + 3, 32, 8, pal.boarHideDark);
      box(point, s * 18 - 2, 28, 8, s * 18 + 2, 30, 9, pal.clovenHoof);
    });
  }

  // 9. THICK BOWED LEGS, HEMP LEG BINDINGS & CLOVEN-HOOF BOOTS (L = -X, R = +X, flush at y = 0)
  for (const side of ['L', 'R']) {
    const s = side === 'L' ? -1 : 1;

    part(`leg_${side}_upper`, 'pelvis', [s * 8, 35, 0], [s * 8 - 6, 16, -7], [s * 8 + 6, 39, 8], ({ rod }) => {
      rod(
        [
          [s * 8.0, 36.0, 0.0, 5.2],
          [s * 8.5, 27.0, 0.8, 4.5],
          [s * 8.5, 18.5, 0.5, 3.9],
        ],
        boarSkin,
      );
    });

    // Even-Y lower pivot at y = 18, lo[1] = 0, solid foot block at y = 0..4 guarantees min.y === 0 on LOD0 & LOD1
    part(`leg_${side}_lower`, `leg_${side}_upper`, [s * 8, 18, 0], [s * 8 - 6, 0, -7], [s * 8 + 6, 20, 11], ({ point, rod }) => {
      rod([[s * 8.5, 18.5, 0.5, 3.8], [s * 8.5, 6.0, 0.8, 3.3]], pal.muddyHide);
      // Crossed hemp rope shin bindings over hide leg-wraps
      box(point, s * 8 - 4, 6, -3, s * 8 + 4, 16, 4, (x, y, z) => {
        if (Math.hypot(x - s * 8.5, z - 0.5) > 4.1) return null;
        if (y === 8 || y === 11 || y === 14) return pal.hempRope(x, y, z);
        return pal.hideApron(x, y, z);
      });
      // Grounded sturdy cloven-toe boarfoot & strapped leather boot flush at y = 0..4
      box(point, s * 8 - 4, 0, -5, s * 8 + 4, 4, 7, (x, y, z) => {
        if (y === 0) return pal.clovenHoof(x, y, z);
        if (y === 4) return pal.hempRope(x, y, z);
        return pal.muddyHide(x, y, z);
      });
      // Split twin keratin cloven hooves at front of foot
      box(point, s * 8 - 4, 0, 6, s * 8 - 1, 3, 9, pal.clovenHoof);
      box(point, s * 8 + 1, 0, 6, s * 8 + 4, 3, 9, pal.clovenHoof);
    });
  }

  const handle = r.complete();
  const baseAnimate = handle.animate.bind(handle);
  const baseBindMotion = handle.bindMotion.bind(handle);
  const applyBoarBaseBotw = (joints, t, clip) => {
    const key = String(clip || '').trim().toLowerCase();
    const setClips = new Set(['roast_food', 'warm_fire', 'doze_nod', 'blow_alarm_horn', 'point_taunt', 'rock_toss', 'cower_rain', 'campfire_banter', 'celebrate_beat', 'grab_weapon']);
    if (!setClips.has(key)) return false;
    const byName = Array.isArray(joints) ? Object.fromEntries(joints.map((jj) => [jj.name, jj])) : joints;
    if (!byName?.pelvis) return false;
    for (const jj of Object.values(byName)) {
      if (!jj?.pivotLocal) continue;
      jj.position.x = jj.pivotLocal.x; jj.position.y = jj.pivotLocal.y; jj.position.z = jj.pivotLocal.z;
      jj.rotation.x = 0; jj.rotation.y = 0; jj.rotation.z = 0;
    }
    const setJ = (nm, rx, ry, rz) => { const jn = byName[nm]; if (!jn) return; jn.rotation.x = rx ?? 0; jn.rotation.y = ry ?? 0; jn.rotation.z = rz ?? 0; commitJoint(jn); };
    const s = Math.sin(t * 2.2), c = Math.cos(t * 2.2), s2 = Math.sin(t * 4.4);
    const sm = (v) => (v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v));
    let pRx = 0, legUp = -0.08, legLo = 0.16;
    if (key === 'roast_food') {
      pRx = 0.08; legUp = -0.24; legLo = 0.4; setJ('torso', 0.15 + 0.03 * s, 0.08 * c, 0); setJ('head', 0.18 + 0.04 * s2, 0.1 * c, 0); setJ('jaw', 0.14 * Math.max(0, s2), 0, 0);
      setJ('arm_R_upper', -0.78 + 0.12 * s, 0.08, 0.12); setJ('arm_R_lower', -0.9 + 0.14 * c, 0, 0); setJ('arm_L_upper', -0.46, 0, -0.12); setJ('arm_L_lower', -0.72, 0, 0); setJ('tail_0', 0, 0.24 * s, 0);
    } else if (key === 'warm_fire') {
      pRx = 0.06; legUp = -0.26; legLo = 0.46; setJ('torso', 0.14, 0.05 * s, 0.04 * Math.sin(t * 6.5)); setJ('head', 0.1, 0.06 * s, 0);
      setJ('arm_L_upper', -0.82 + 0.06 * s2, 0.1, -0.1); setJ('arm_L_lower', -0.68, 0, 0); setJ('arm_R_upper', -0.82 - 0.06 * s2, -0.1, 0.1); setJ('arm_R_lower', -0.68, 0, 0);
    } else if (key === 'doze_nod') {
      const u = ((t % 3.2) + 3.2) % 3.2 / 3.2, snap = sm((u - 0.7) / 0.1) * (1 - sm((u - 0.88) / 0.12)), dr = (1 - snap) * (0.45 + 0.55 * Math.min(1, u / 0.7));
      pRx = 0.04 * dr; setJ('torso', 0.16 * dr - 0.12 * snap, 0, 0.04 * s * dr); setJ('neck', 0.22 * dr - 0.16 * snap, 0, 0); setJ('head', 0.32 * dr - 0.24 * snap, 0, 0.12 * dr);
      setJ('ear_L', 0, 0, -0.2 * dr + 0.2 * snap); setJ('ear_R', 0, 0, 0.2 * dr - 0.2 * snap); setJ('arm_L_upper', 0.14 * dr - 0.36 * snap, 0, -0.1); setJ('arm_R_upper', 0.14 * dr - 0.36 * snap, 0, 0.1);
    } else if (key === 'blow_alarm_horn') {
      const bl = sm(0.5 + 0.5 * Math.sin(t * 2.4)); pRx = -0.05 * bl; setJ('torso', -0.18 * bl, 0.1 * bl, 0); setJ('head', -0.24 * bl, 0, 0); setJ('jaw', 0.38 * bl, 0, 0);
      setJ('arm_R_upper', -1.16 - 0.12 * bl, 0.16, 0.16); setJ('arm_R_lower', -1.1, 0, 0); setJ('arm_L_upper', -0.44 + 0.1 * bl, 0, -0.2); setJ('arm_L_lower', -0.68, 0, 0);
    } else if (key === 'point_taunt') {
      const jab = Math.max(0, Math.sin(t * 4.2)); pRx = 0.05; setJ('torso', 0.12, -0.2 + 0.32 * jab, 0.04 * s); setJ('head', -0.12, 0.18 * s, 0); setJ('jaw', 0.42 * Math.abs(Math.sin(t * 6.0)), 0, 0);
      setJ('arm_R_upper', -1.2 - 0.12 * jab, -0.08, 0.12); setJ('arm_R_lower', -0.16, 0, 0); setJ('arm_L_upper', 0.24 - 0.14 * s, 0, -0.22); setJ('arm_L_lower', -0.8, 0, 0);
    } else if (key === 'rock_toss') {
      const u = ((t % 1.8) + 1.8) % 1.8 / 1.8, sc = sm(u / 0.28) * (1 - sm((u - 0.28) / 0.14)), wn = sm((u - 0.25) / 0.22) * (1 - sm((u - 0.5) / 0.14)), th = sm((u - 0.5) / 0.14) * (1 - sm((u - 0.72) / 0.28));
      pRx = 0.12 * sc - 0.06 * wn + 0.1 * th; legUp = -0.32 * sc - 0.16 * wn - 0.2 * th; legLo = 0.56 * sc + 0.28 * wn + 0.34 * th;
      setJ('torso', 0.16 * sc - 0.16 * wn + 0.16 * th, 0.26 * wn - 0.3 * th, 0); setJ('head', 0.08 * sc - 0.14 * wn + 0.14 * th, -0.12 * wn + 0.14 * th, 0);
      setJ('arm_R_upper', -0.45 * sc - 1.3 * wn - 0.38 * th, 0.18 * wn - 0.18 * th, 0.2 * wn); setJ('arm_R_lower', -0.4 * sc - 1.0 * wn - 0.16 * th, 0, 0); setJ('arm_L_upper', -0.3 * wn + 0.24 * th, 0, -0.18);
    } else if (key === 'cower_rain') {
      pRx = 0.06; legUp = -0.3; legLo = 0.56; setJ('torso', 0.17, 0, 0.05 * Math.sin(t * 10.5)); setJ('head', 0.22, 0, 0.08 * s);
      setJ('arm_L_upper', -1.14, 0.22, -0.16); setJ('arm_L_lower', -1.1, 0, 0); setJ('arm_R_upper', -1.14, -0.22, 0.16); setJ('arm_R_lower', -1.1, 0, 0);
    } else if (key === 'campfire_banter') {
      const tk = Math.sin(t * 3.4); pRx = 0.04; setJ('torso', 0.06 + 0.04 * c, 0.18 * tk, 0.04 * s); setJ('head', 0.08 * s2, 0.2 * c, 0); setJ('jaw', 0.34 * Math.abs(Math.sin(t * 5.8)), 0, 0);
      setJ('arm_L_upper', -0.62 + 0.28 * tk, 0, -0.12); setJ('arm_L_lower', -0.84 + 0.18 * c, 0, 0); setJ('arm_R_upper', -0.62 - 0.28 * tk, 0, 0.12); setJ('arm_R_lower', -0.84 - 0.18 * c, 0, 0);
    } else if (key === 'celebrate_beat') {
      const bt = Math.sin(t * 5.4), hp = 0.5 + 0.5 * Math.sin(t * 10.8); pRx = -0.04; legUp = -0.16 - 0.14 * (1 - hp); legLo = 0.28 + 0.24 * (1 - hp);
      setJ('torso', -0.14, 0.14 * bt, 0.05 * s); setJ('head', -0.18, 0, 0); setJ('jaw', 0.4 * Math.abs(bt), 0, 0);
      setJ('arm_L_upper', -0.92 + 0.32 * bt, 0.12, -0.18); setJ('arm_L_lower', -1.04, 0, 0); setJ('arm_R_upper', -0.92 - 0.32 * bt, -0.12, 0.18); setJ('arm_R_lower', -1.04, 0, 0);
    } else if (key === 'grab_weapon') {
      const u = ((t % 1.6) + 1.6) % 1.6 / 1.6, st = sm(u / 0.38) * (1 - sm((u - 0.38) / 0.24)), ri = sm((u - 0.44) / 0.26);
      pRx = 0.12 * st - 0.04 * ri; legUp = -0.4 * st - 0.14 * ri; legLo = 0.72 * st + 0.24 * ri;
      setJ('torso', 0.17 * st - 0.06 * ri, -0.16 * st + 0.16 * ri, 0); setJ('head', 0.22 * st - 0.1 * ri, 0, 0);
      setJ('arm_R_upper', -0.62 * st - 0.88 * ri, 0, 0.12); setJ('arm_R_lower', -0.34 * st - 0.94 * ri, 0, 0); setJ('arm_L_upper', -0.36 * st - 0.22 * ri, 0, -0.12); setJ('arm_L_lower', -0.5, 0, 0);
    }
    setJ('pelvis', pRx, 0, 0);
    for (const sd of ['L', 'R']) { setJ(`leg_${sd}_upper`, legUp, 0, 0); setJ(`leg_${sd}_lower`, legLo, 0, 0); }
    const p = byName.pelvis, rt = byName.root;
    if (p && rt) {
      let minY = Infinity;
      const vs = VOXEL_SIZE;
      const rot = (vx, vy, vz, rx, ry, rz) => {
        const cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), cz = Math.cos(rz), sz = Math.sin(rz);
        const y1 = vy * cx - vz * sx, z1 = vy * sx + vz * cx, x2 = vx * cy + z1 * sy, z2 = -vx * sy + z1 * cy;
        return [x2 * cz - y1 * sz, x2 * sz + y1 * cz, z2];
      };
      const soles = [[-4 * vs, -18 * vs, -5 * vs], [4 * vs, -18 * vs, -5 * vs], [-4 * vs, -18 * vs, 9 * vs], [4 * vs, -18 * vs, 9 * vs]];
      for (const sd of ['L', 'R']) {
        const up = byName[`leg_${sd}_upper`], lo = byName[`leg_${sd}_lower`];
        if (!up || !lo) continue;
        for (const pt of soles) {
          let [x, y, z] = rot(pt[0], pt[1], pt[2], lo.rotation.x, lo.rotation.y, lo.rotation.z); x += lo.position.x; y += lo.position.y; z += lo.position.z;
          [x, y, z] = rot(x, y, z, up.rotation.x, up.rotation.y, up.rotation.z); x += up.position.x; y += up.position.y; z += up.position.z;
          [x, y, z] = rot(x, y, z, p.rotation.x, p.rotation.y, p.rotation.z);
          minY = Math.min(minY, rt.position.y + p.position.y + y);
        }
      }
      if (Number.isFinite(minY)) { p.position.y -= minY; p.object3D?.position.set(p.position.x, p.position.y, p.position.z); }
    }
    return true;
  };
  handle.animate = (t, clip = 'idle', params) => applyBoarBaseBotw(handle.joints, t, clip) || baseAnimate(t, clip, params);
  handle.bindMotion = (group, dna, instanceId) => {
    const driver = baseBindMotion(group, dna, instanceId);
    const bu = driver.update.bind(driver);
    driver.update = (t, clip = 'idle', params) => applyBoarBaseBotw(driver.handle?.joints, t, clip) || bu(t, clip, params);
    return driver;
  };
  return handle;
}

/* ==========================================================================
 * FROZEN ASSET ENTRY DESCRIPTOR, SOCKETS AND EXPORTS
 * ========================================================================== */

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.456, y: 0, z: -0.342 }),
  max: Object.freeze({ x: 0.456, y: 1.653, z: 0.437 }),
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
  makeSocket('back.high', 'torso', 0, 0.418, -0.209),
  makeSocket('head', 'head', 0, 0.190, 0.019),
]);

function _w7b_orig_buildVisual(ctx = {}) {
  const handle = buildBoarfolkRig(ASSET_ID, ctx);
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
  return buildBoarfolkRig(id || ASSET_ID, ctx);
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
      return buildBoarfolkRig(ASSET_ENTRY.id, { ...ctx, look: ctx.look ?? seededLook });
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

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.114, 0.038, 0.076]),
      max: Object.freeze([-0.076, 0.114, 0.152]),
    }),
    center: Object.freeze([-0.095, 0.076, 0.1235]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.019,
    pupilShape: 'HorizontalRect',
    irisHex: 0xb85a24,
    eyelidHex: 0x4a382c,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.076, 0.038, 0.076]),
      max: Object.freeze([0.152, 0.114, 0.152]),
    }),
    center: Object.freeze([0.114, 0.076, 0.1235]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.019,
    pupilShape: 'HorizontalRect',
    irisHex: 0xb85a24,
    eyelidHex: 0x4a382c,
    nocturnal: false,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  packId: PACK_ID,
  name: '猪头人基础阶',
  nameEn: 'Boarfolk Raider',
  lore: '肩背厚实、獠牙外拱的粗豪亚人族群，与兽人并无血缘，惯在林缘与丘陵洼地筑起泥栅猪寨。嗅觉极敏，嗜食块茎与橡果，正面冲撞势大力沉。',
  category: 'creature',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'creature',
    'creature_family',
    'boarfolk',
    'biped',
    'deep_forest',
    'hills',
    'farmland',
    'ruin',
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
    declaredPrimitives: 16,
    maxVertices: 8000,
    declaredVertices: 7200,
    maxDrawCalls: 4,
    declaredDrawCalls: 2,
    sharedMaterialKeys: Object.freeze(['opaque_voxel']),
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
  eyeProfile: EYE_PROFILE,
  intelligenceTier: INTELLIGENCE_TIER,
  emergentPrimitives: EMERGENT_PRIMITIVES,
  creatureMeta: Object.freeze({
    rigCategory: 'biped',
    sizeTier: 'medium',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'boarfolk',
    eyeProfile: EYE_PROFILE,
    intelligenceTier: INTELLIGENCE_TIER,
    emergentPrimitives: EMERGENT_PRIMITIVES,
    bodyProfile: Object.freeze({
      raceId: ASSET_ID,
      stature: 1.653,
      shoulderWidth: 0.684,
      chestDepth: 0.456,
      waistWidth: 0.456,
      hipWidth: 0.494,
      armLength: 0.684,
      legLength: 0.665,
      headScale: 1.18,
      footPlaneY: 0,
    }),
    sockets: SOCKETS,
    colliders: COLLIDERS,
    animateStates: Object.freeze(['idle', 'walk', 'run', 'attack', 'attack_charge', 'roar', 'graze']),
  }),
  combatStats: Object.freeze({
    level: 3,
    maxHp: 44,
    ac: 13,
    speed: 9.0,
    abilities: Object.freeze({ STR: 16, DEX: 11, CON: 15, INT: 8, WIS: 12, CHA: 9 }),
    actions: Object.freeze(['tusk_gore_charge', 'club_smash', 'boar_bellow']),
    xpReward: 150,
  }),
  createInstance,
  buildVisual,
  build,
  eyeSockets: EYE_SOCKETS,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
