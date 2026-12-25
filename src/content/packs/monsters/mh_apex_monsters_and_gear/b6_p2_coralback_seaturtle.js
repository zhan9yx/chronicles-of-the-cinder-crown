/**
 * @file src/content/packs/monsters/mh_apex_monsters_and_gear/b6_p2_coralback_seaturtle.js
 * S5 Phase 2 (Wave P2F42 / Seat neon02) standalone V3.2 colossal apex marine module:
 * `c7_apex_coralback_seaturtle` (pack_c7_mh_apex_monsters_and_gear).
 *
 * Coralback Reef Seaturtle (S-tier colossal apex reef-island seaturtle) V3.2 sculpt:
 * - Broad massive deep-sea teal-slate carapace (`spine_0..spine_2`) over a warm sand-gold
 *   ventral plastron, crowned with a vibrant living reef ecosystem of crimson-red staghorn
 *   coral branches, soft pink coral fans, and emerald/jade sea-coral spires.
 * - Heavy scaly sea-turtle neck (`spine_3`) and armored beaked head (`head`) with
 *   articulated keratinous lower beak (`jaw`) sculpted via `OralSculpt` (`oral: mouth.meta`).
 * - Four wide powerful sea-turtle paddle flippers (`leg_{FL,FR,BL,BR}_{upper,lower}`,
 *   `flipper_{FL,FR,BL,BR}`) plated with marine osteoderms and braced flush at `y = 0`.
 * - Thick 2-segment scaled tail (`tail_0`, `tail_1`) with seamless `loftSocketPlug` overlaps.
 * - Calibrated `JointConstraints`, `motionFit` (`preset: 'heavy'`), dual LOD (`LOD0` / `LOD1`),
 *   and full amphibious + deep-sea swimming action support.
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, loftSocketPlug, sculptor } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { IsekaiMonsterEcologyArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "chelonian_turtle",
  archetype: "ungulate_quadruped",
  intelligenceTier: "Low",
  dignityTier: "ApexRegal",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#3e4a34",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.2,
      eyeGlowHex: "#e6b83c",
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
        -0.18,
        0.072,
        0.18
      ],
      "max": [
        -0.144,
        0.144,
        0.252
      ]
    },
    "center": [
      -0.162,
      0.108,
      0.216
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.036,
    "pupilShape": "Round",
    "irisHex": "#f5be38",
    "eyelidHex": "#1e4d54",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.18,
        0.072,
        0.18
      ],
      "max": [
        0.216,
        0.144,
        0.252
      ]
    },
    "center": [
      0.198,
      0.108,
      0.216
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.036,
    "pupilShape": "Round",
    "irisHex": "#f5be38",
    "eyelidHex": "#1e4d54",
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


export const ITEM_ID = 'c7_apex_coralback_seaturtle';
export const PACK_ID = 'pack_c7_mh_apex_monsters_and_gear';
export const VOXEL_SIZE_M = 0.036;

export const availableActions = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'backstep',
  'swim',
  'dive',
  'surface',
  'roar',
  'attack',
  'special',
  'attack_bite',
  'attack_stomp',
  'attack_charge',
  'attack_breach_slam',
  'attack_tail_sweep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.24,
  moodTint: Object.freeze([0.96, 0.75, 0.22]),
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.18, 0.072, 0.18], max: [-0.144, 0.144, 0.252] }, center: [-0.162, 0.108, 0.216], facing: [-1, 0, 0], voxelSize: 0.036, pupilShape: 'Round', irisHex: '#f5be38', eyelidHex: '#1e4d54', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.18, 0.072, 0.18], max: [0.216, 0.144, 0.252] }, center: [0.198, 0.108, 0.216], facing: [1, 0, 0], voxelSize: 0.036, pupilShape: 'Round', irisHex: '#f5be38', eyelidHex: '#1e4d54', nocturnal: false },
]);

export const INTELLIGENCE_TIER = 'Low';
export const ATTACK_STYLE = 'canid_lunge_bite';
export const EMERGENT_ACTIONS = Object.freeze(['doze', 'sleep', 'flee_panic']);

export const motionProfile = Object.freeze({
  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 0.92,
  tailLag: 0.68,
  sway: 0.0005,
  lateral: 0.0003,
  counter: 0.0005,
  crestLag: 0.28,
  breathHz: 0.34,
  breath: 0.003,
  curiosity: 0.12,
  jawOpen: 0.54,
  windup: 0.46,
  strike: 0.18,
  recovery: 0.50,
  anatomicalPreset: 'heavy',
  bendSign: 1,
  eyeProfile: EYE_PROFILE,
  intelligenceTier: INTELLIGENCE_TIER,
  attackStyle: ATTACK_STYLE,
  emergentActions: EMERGENT_ACTIONS,
  availableActions,
});

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Broad grounded sea-turtle paddle flippers: flipper pivots at y = 3 voxels, undersides flush at y = 0.
export const motionFit = Object.freeze({
  version: 1,
  preset: 'heavy',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'flipper_FL']),
      at: Object.freeze([0, -3 * VOXEL_SIZE_M, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'flipper_FR']),
      at: Object.freeze([0, -3 * VOXEL_SIZE_M, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'flipper_BL']),
      at: Object.freeze([0, -3 * VOXEL_SIZE_M, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'flipper_BR']),
      at: Object.freeze([0, -3 * VOXEL_SIZE_M, 0]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
});

const SEATURTLE_JOINT_LIMITS = Object.freeze({
  spine_0: jointLimits('spine_0', false, { rx: [-0.08, 0.10], ry: [-0.10, 0.10], rz: [-0.08, 0.08], bend: 0.12 }),
  spine_1: jointLimits('spine_1', false, { rx: [-0.08, 0.10], ry: [-0.10, 0.10], rz: [-0.08, 0.08], bend: 0.12 }),
  spine_2: jointLimits('spine_2', false, { rx: [-0.10, 0.12], ry: [-0.12, 0.12], rz: [-0.08, 0.08], bend: 0.14 }),
  spine_3: jointLimits('spine_3', false, { rx: [-0.26, 0.28], ry: [-0.36, 0.36], rz: [-0.16, 0.16], bend: 0.38 }),
  head: jointLimits('head', false, { rx: [-0.32, 0.30], ry: [-0.42, 0.42], rz: [-0.18, 0.18], bend: 0.44 }),
  jaw: jointLimits('jaw', false, { rx: [-0.04, 0.60], ry: [-0.04, 0.04], rz: [-0.04, 0.04], bend: 0.60 }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.52, 0.52], ry: [-0.34, 0.34], rz: [-0.42, 0.42], bend: 0.56 }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 0.48], ry: [-0.24, 0.24], rz: [-0.26, 0.26], bend: 0.48 }),
  flipper_FL: jointLimits('flipper_FL', false, { rx: [-0.30, 0.34], ry: [-0.24, 0.24], rz: [-0.24, 0.24], bend: 0.34 }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.52, 0.52], ry: [-0.34, 0.34], rz: [-0.42, 0.42], bend: 0.56 }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 0.48], ry: [-0.24, 0.24], rz: [-0.26, 0.26], bend: 0.48 }),
  flipper_FR: jointLimits('flipper_FR', false, { rx: [-0.30, 0.34], ry: [-0.24, 0.24], rz: [-0.24, 0.24], bend: 0.34 }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.50, 0.50], ry: [-0.30, 0.30], rz: [-0.36, 0.36], bend: 0.52 }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [0, 0.48], ry: [-0.22, 0.22], rz: [-0.24, 0.24], bend: 0.48 }),
  flipper_BL: jointLimits('flipper_BL', false, { rx: [-0.28, 0.32], ry: [-0.22, 0.22], rz: [-0.22, 0.22], bend: 0.32 }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.50, 0.50], ry: [-0.30, 0.30], rz: [-0.36, 0.36], bend: 0.52 }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [0, 0.48], ry: [-0.22, 0.22], rz: [-0.24, 0.24], bend: 0.48 }),
  flipper_BR: jointLimits('flipper_BR', false, { rx: [-0.28, 0.32], ry: [-0.22, 0.22], rz: [-0.22, 0.22], bend: 0.32 }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.20, 0.22], ry: [-0.38, 0.38], rz: [-0.16, 0.16], bend: 0.40 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.22, 0.24], ry: [-0.44, 0.44], rz: [-0.18, 0.18], bend: 0.46 }),
});

const PAL = Object.freeze({
  abyssTealDark: 0x1a3642,
  seaSlate: 0x2a515e,
  seaTealLight: 0x427280,
  calcSeam: 0x9ab0b3,
  skinBlueGreen: 0x325d63,
  skinScaleLight: 0x528287,
  plastronGold: 0xded0a4,
  plastronShade: 0xbda979,
  coralCrimson: 0xc92c3e,
  coralRed: 0xeb4b55,
  coralPink: 0xf78da0,
  coralBlush: 0xffc2ce,
  coralJadeDark: 0x1e7a5c,
  coralJade: 0x32b587,
  coralEmeraldTip: 0x76e8bc,
  beakIvory: 0xd9cfa8,
  spurDark: 0x202b30,
  eyeGold: 0xf5be38,
  eyePupil: 0x0f1a20,
  gumRose: 0xa64e5a,
  palateDark: 0x75323d,
  tonguePink: 0xc96875,
});

function scaleHash(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Colossal apex reef-island seaturtle profile:
// thick scaled tail (-36) -> massive wide domed teal-slate carapace (-18..18) -> heavy neck (18..25) -> beaked marine head (+36).
const seaturtleProfile = axialProfile([
  [-36, 9.2, 1.4, 1.5],
  [-28, 10.2, 3.2, 2.8],
  [-20, 11.4, 6.4, 4.6],
  [-14, 13.8, 14.6, 7.6],
  [-4, 15.6, 18.6, 9.8],
  [6, 15.8, 18.8, 10.0],
  [14, 14.6, 15.4, 8.4],
  [20, 12.8, 8.6, 5.8],
  [25, 12.8, 5.8, 4.8],
  [30, 12.8, 6.0, 4.6],
  [34, 12.4, 4.6, 3.6],
  [37, 11.8, 2.8, 2.6],
]);

function shadeAbyssCarapace(x, y, z, ny = 0) {
  const n = scaleHash(x + 11, y + 23, z + 37);
  // Warm sand-gold plastron
  if (ny < -0.32) {
    const seam = Math.abs(x) <= 1 || ((z + 80) % 6 === 0);
    return seam ? PAL.plastronShade : PAL.plastronGold;
  }
  // Calcified hexagonal shell seams
  const seam = ((Math.abs(x) + Math.abs(z) + 80) % 8 === 0) || ((z + 80) % 9 === 0);
  if (seam) return n > 0.55 ? PAL.calcSeam : PAL.abyssTealDark;
  // Living reef moss/coral crust flecks
  if (ny > 0.50 && n > 0.86) return PAL.coralJade;
  if (ny > 0.45 && n > 0.78) return PAL.coralCrimson;
  return n > 0.48 ? PAL.seaSlate : (n > 0.22 ? PAL.seaTealLight : PAL.abyssTealDark);
}

function shadeMarineSkin(x, y, z, ny = 0) {
  const n = scaleHash(x + 19, y + 31, z + 43);
  if (ny < -0.45) return n > 0.5 ? PAL.plastronShade : PAL.plastronGold;
  if (n > 0.72) return PAL.skinScaleLight;
  if (n < 0.24) return PAL.abyssTealDark;
  return PAL.skinBlueGreen;
}

function fillEllipsoid(draw, cx, cy, cz, rx, ry, rz, colorFn) {
  const x0 = Math.floor(cx - rx);
  const x1 = Math.ceil(cx + rx);
  const y0 = Math.floor(cy - ry);
  const y1 = Math.ceil(cy + ry);
  const z0 = Math.floor(cz - rz);
  const z1 = Math.ceil(cz + rz);
  for (let x = x0; x <= x1; x++) {
    const dx = (x - cx) / rx;
    for (let y = y0; y <= y1; y++) {
      const dy = (y - cy) / ry;
      for (let z = z0; z <= z1; z++) {
        const dz = (z - cz) / rz;
        if (dx * dx + dy * dy + dz * dz <= 1.0) {
          const col = typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn;
          draw.point(x, y, z, col);
        }
      }
    }
  }
}

function drawReefCoralTree(draw, bx, by, bz, height, leanX, leanZ, theme) {
  const colorFn = (x, y, z) => {
    const h = (y - by) / Math.max(1, height);
    if (theme === 'jade') {
      if (h > 0.68) return PAL.coralEmeraldTip;
      if (h > 0.32) return PAL.coralJade;
      return PAL.coralJadeDark;
    }
    if (theme === 'pink') {
      if (h > 0.68) return PAL.coralBlush;
      if (h > 0.34) return PAL.coralPink;
      return PAL.coralRed;
    }
    if (h > 0.72) return PAL.coralPink;
    if (h > 0.36) return PAL.coralRed;
    return PAL.coralCrimson;
  };

  const midX = bx + leanX * 0.5;
  const midY = by + height * 0.52;
  const midZ = bz + leanZ * 0.5;
  draw.rod(
    [
      [bx, by - 1, bz, 2.0],
      [midX, midY, midZ, 1.5],
      [bx + leanX, by + height, bz + leanZ, 0.95],
    ],
    colorFn,
  );
  // Forked staghorn coral branches
  draw.rod(
    [
      [midX, midY, midZ, 1.3],
      [midX + (leanX >= 0 ? 3.2 : -3.2), midY + height * 0.42, midZ - 1.8, 0.85],
    ],
    colorFn,
  );
  draw.rod(
    [
      [bx, by + 2.0, bz, 1.2],
      [bx + (leanX >= 0 ? -2.6 : 2.6), by + height * 0.56, bz + 2.0, 0.8],
    ],
    colorFn,
  );
}

function sculptPaddleFlipper(draw, side, fx, fz, isFront) {
  // Broad wing-like sea-turtle paddle flipper resting flat & flush on the ground (y = 0..3)
  const spanX = isFront ? 13 : 9;
  const chordZ = isFront ? 8 : 6;
  for (let ix = 0; ix <= spanX; ix++) {
    const t = ix / spanX;
    const x = fx + side * ix;
    const zLead = fz + (isFront ? 2.5 : 1.0) - t * (isFront ? 4.5 : 3.5);
    const localChord = Math.max(2, Math.round(chordZ * (1.0 - t * 0.55)));
    for (let ic = 0; ic <= localChord; ic++) {
      const z = Math.round(zLead - ic);
      const isEdge = ic === 0 || ic === localChord || ix >= spanX - 1;
      const isScaleBand = ((ix + ic) % 3 === 0);
      draw.point(x, 0, z, isEdge ? PAL.abyssTealDark : PAL.plastronShade);
      draw.point(x, 1, z, isEdge ? PAL.calcSeam : (isScaleBand ? PAL.skinScaleLight : PAL.skinBlueGreen));
      if (ic <= localChord * 0.65 && ix <= spanX * 0.65) {
        draw.point(x, 2, z, isScaleBand ? PAL.seaTealLight : PAL.seaSlate);
      }
    }
  }
  // Leading-edge keratin flipper spur
  draw.point(fx + side * Math.round(spanX * 0.45), 1, Math.round(fz + (isFront ? 2 : 1)), PAL.beakIvory);
}

function _w7b_orig_buildVisual(ctx = {}) {
  const hinge = [0, 12.0, 29];
  const mouth = oralSculpt(seaturtleProfile, {
    hinge,
    lip: (z) => 12.2 - Math.max(0, z - 29) * 0.08,
    tip: 37,
    baleen: false,
    skin: shadeMarineSkin,
    gum: PAL.gumRose,
    palate: PAL.palateDark,
    tongue: PAL.tonguePink,
  });

  // Seamless socket plugs across colossal carapace segments, neck, head, and scaled tail
  const plugS1 = loftSocketPlug(seaturtleProfile, -8, -1, 0.30, 3);
  const plugS2 = loftSocketPlug(seaturtleProfile, 6, -1, 0.30, 3);
  const plugS3 = loftSocketPlug(seaturtleProfile, 18, -1, 0.34, 3);
  const plugHead = loftSocketPlug(seaturtleProfile, 26, -1, 0.36, 3);
  const plugT0 = loftSocketPlug(seaturtleProfile, -18, 1, 0.55, 5);
  const plugT1 = loftSocketPlug(seaturtleProfile, -26, 1, 0.40, 3);

  const model = rig(ITEM_ID, VOXEL_SIZE_M, 'quadruped', ctx, {
    oral: { ...mouth.meta, back: 31, tip: 37 },
    limits: SEATURTLE_JOINT_LIMITS,
    motionProfile,
    motionFit,
    availableActions,
    lodStep: 2,
  });

  const semModel = {
    bone(name, parent, pivot, dims, anchor, sculptFn) {
      if (!sculptFn) return model.bone(name, parent, pivot);
      return model.bone(name, parent, pivot, dims, anchor, (g) => {
        const origSet = g.set.bind(g);
        g.set = (x, y, z, col, mat) => origSet(x, y, z, col, typeof mat === 'string' && mat.length > 0 ? mat : 'scale');
        return sculptFn(g);
      });
    },
  };
  const part = sculptor(semModel);

  // 1. SPINE_0 (posterior deep-sea carapace & rear reef corals, z = -18..-8)
  part('spine_0', 'root', [0, 14, -13], [-21, 5, -22], [21, 35, -4], (draw) => {
    draw.loft(seaturtleProfile, -18, -8, shadeAbyssCarapace);
    drawReefCoralTree(draw, 0, 22.8, -12.0, 9.2, 0.0, -2.4, 'red');
    for (const s of [-1, 1]) {
      drawReefCoralTree(draw, s * 8.6, 20.6, -12.5, 7.6, s * 2.4, -1.8, 'jade');
    }
  });

  // 2. SPINE_1 (colossal central reef-island dome with red/pink/jade coral forest, z = -8..6)
  part('spine_1', 'spine_0', [0, 15, -8], [-22, 5, -14], [22, 42, 10], (draw) => {
    plugS1.draw(draw.loft, PAL.abyssTealDark);
    draw.loft(seaturtleProfile, -8, 6, shadeAbyssCarapace);
    // Towering multi-color reef island coral spires on top of the shell dome
    drawReefCoralTree(draw, 0, 25.4, -1.0, 12.8, 0.6, -1.6, 'red');
    drawReefCoralTree(draw, 0, 25.0, 4.6, 10.2, -0.6, 1.4, 'pink');
    for (const s of [-1, 1]) {
      drawReefCoralTree(draw, s * 9.8, 23.4, -4.0, 10.4, s * 3.0, -1.4, 'pink');
      drawReefCoralTree(draw, s * 10.6, 22.8, 3.2, 9.6, s * 3.2, 1.2, 'jade');
      drawReefCoralTree(draw, s * 14.2, 18.2, -0.5, 6.8, s * 2.8, 0.0, 'red');
    }
  });

  // 3. SPINE_2 (anterior carapace arch & front coral crest, z = 6..18)
  part('spine_2', 'spine_1', [0, 14, 6], [-21, 5, 1], [21, 36, 22], (draw) => {
    plugS2.draw(draw.loft, PAL.abyssTealDark);
    draw.loft(seaturtleProfile, 6, 18, shadeAbyssCarapace);
    drawReefCoralTree(draw, 0, 23.2, 11.4, 9.0, 0.0, 2.0, 'jade');
    for (const s of [-1, 1]) {
      drawReefCoralTree(draw, s * 8.2, 21.0, 11.8, 8.2, s * 2.4, 1.8, 'red');
    }
  });

  // 4. SPINE_3 (thick marine-scaled sea-turtle neck, z = 18..26)
  part('spine_3', 'spine_2', [0, 13, 18], [-9, 7, 14], [9, 20, 29], (draw) => {
    plugS3.draw(draw.loft, PAL.abyssTealDark);
    draw.loft(seaturtleProfile, 18, 26, shadeMarineSkin);
    for (let z = 19; z <= 25; z += 3) {
      draw.point(0, 18, z, PAL.calcSeam);
    }
  });


function sculptBoneWithMat(rigHandle, name, parent, pivot, lo, hi, draw, defaultMat = 'scale') {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  rigHandle.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const resolveMat = (mat) => (typeof mat === 'string' && mat.length > 0 ? mat : defaultMat);
    const clear = (x, y, z) => {
      if (typeof g.clear === 'function') g.clear(x - a, y - b, z - c);
      else g.set(x - a, y - b, z - c, 0);
    };
    const point = (x, y, z, color, mat = defaultMat) => {
      if (color != null) g.set(x - a, y - b, z - c, color, resolveMat(mat));
    };
    const rod = (nodes, color, mat = defaultMat) => {
      g.sculptTaperedSpine(
        nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
        { color, matKey: resolveMat(mat), stepsPerSeg: 44 },
      );
    };
    const loft = (profile, from, to, colorFn, mat = defaultMat) => {
      const resolvedMat = resolveMat(mat);
      const onlyEmpty = Boolean(mat && typeof mat === 'object' && mat.onlyEmpty);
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
            if (onlyEmpty && g.isSolid(x - a, y - b, z - c)) continue;
            const res = typeof colorFn === 'function' ? colorFn(x, y, z, dy / Math.max(0.5, ry), dx / Math.max(0.5, rx), 1 - d) : colorFn;
            if (res == null) continue;
            if (Array.isArray(res)) g.set(x - a, y - b, z - c, res[0], resolveMat(res[1]));
            else g.set(x - a, y - b, z - c, res, resolvedMat);
          }
        }
      }
    };
    draw({ point, rod, loft, clear });
  });
}

  // 5. HEAD (heavy armored beaked sea-turtle head with Option B sea-gold eyes)
  sculptBoneWithMat(model, 'head', 'spine_3', [0, 13, 26], [-9, 8, 21], [9, 21, 40], (draw) => {
    plugHead.draw(draw.loft, PAL.abyssTealDark);
    draw.loft(seaturtleProfile, 26, 37, (x, y, z, v, u, depth) => {
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      if (c === mouth.meta.throat || c === PAL.palateDark || c === PAL.gumRose) {
        return shadeMarineSkin(x, y, z, v, u);
      }
      return c;
    });
    mouth.dentition(draw, true);
    // Interior-only sealed throat bulkhead (z = 29..30) & enclosed vaulted palate (z = 33..34)
    for (let z = 29; z <= 30; z++) {
      for (let x = -2; x <= 2; x++) {
        for (let y = 10; y <= 14; y++) draw.point(x, y, z, mouth.meta.throat);
        draw.point(x, 9, z, PAL.plastronShade);
      }
      for (const s of [-1, 1]) {
        for (let y = 10; y <= 14; y++) draw.point(s * 3, y, z, shadeMarineSkin(s * 3, y, z, 0, s));
      }
    }
    for (let z = 33; z <= 34; z++) {
      for (let y = 8; y < 15; y++) draw.clear(0, y, z);
      draw.point(0, 15, z, PAL.palateDark);
      draw.point(0, 16, z, shadeMarineSkin(0, 16, z, 0.7, 0));
      for (const s of [-1, 1]) {
        for (let y = 8; y < 13; y++) draw.clear(s, y, z);
        for (let y = 13; y <= 15; y++) draw.point(s, y, z, shadeMarineSkin(s, y, z, 0.2, s * 0.3));
        for (let y = 8; y < 12; y++) draw.clear(s * 2, y, z);
        for (let y = 12; y <= 15; y++) draw.point(s * 2, y, z, shadeMarineSkin(s * 2, y, z, 0.0, s * 0.5));
      }
    }
    draw.point(0, 15, 35, shadeMarineSkin(0, 15, 35, 0.6, 0));

    for (const s of [-1, 1]) {
      // Heavy armored supraorbital sea-slate plates
      draw.rod(
        [
          [s * 4.4, 16.8, 29.0, 1.5],
          [s * 5.8, 17.8, 25.8, 1.2],
        ],
        PAL.seaTealLight,
      );
      // Option B micro-recessed sea-gold marine eyes (eye_cornea) + supraorbital eyelid shutter (eyelid_skin)
      for (const dz of [31, 32]) {
        for (const dy of [15, 16]) {
          draw.clear(s * 6, dy, dz);
          draw.point(s * 4, dy, dz, PAL.eyePupil, 'scale');
          const col = (dy === 15 && dz === 32) ? PAL.eyePupil : PAL.eyeGold;
          draw.point(s * 5, dy, dz, col, 'eye_cornea');
        }
        draw.point(s * 5, 17, dz, PAL.seaTealLight, 'eyelid_skin');
        draw.point(s * 6, 17, dz, PAL.seaTealLight, 'eyelid_skin');
      }
    }
    // Heavy hooked keratinous sea-turtle upper beak
    draw.rod(
      [
        [0, 13.0, 36.2, 1.5],
        [0, 11.4, 37.8, 1.1],
        [0, 10.2, 37.6, 0.8],
      ],
      PAL.beakIvory,
    );
    // Small coral crest sprig on forehead
    draw.point(0, 18, 28, PAL.coralRed);
    draw.point(0, 19, 28, PAL.coralPink);
  });

  // 6. JAW (heavy keratinous lower sea-turtle beak)
  sculptBoneWithMat(model, 'jaw', 'head', hinge, [-7, 7, 28], [7, 14, 38], (draw) => {
    draw.loft(seaturtleProfile, 29, 37, (x, y, z, v, u, depth) => {
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      if (c === PAL.tonguePink || c === PAL.gumRose) {
        return shadeMarineSkin(x, y, z, v, u);
      }
      return c;
    });
    mouth.dentition(draw, false);
    for (let z = 33; z <= 34; z++) {
      for (let y = 10; y <= 13; y++) draw.clear(0, y, z);
      draw.point(0, 8, z, PAL.plastronShade);
      draw.point(0, 9, z, PAL.tonguePink);
      for (const s of [-1, 1]) {
        for (let y = 10; y <= 13; y++) draw.clear(s, y, z);
        draw.point(s, 8, z, PAL.plastronShade);
        draw.point(s, 9, z, PAL.plastronShade);
        for (let y = 12; y <= 13; y++) draw.clear(s * 2, y, z);
        for (let y = 8; y <= 11; y++) draw.point(s * 2, y, z, shadeMarineSkin(s * 2, y, z, -0.3, s * 0.5));
      }
    }
    draw.point(0, 9, 35, PAL.plastronShade);
    draw.rod(
      [
        [0, 10.4, 35.8, 1.2],
        [0, 11.4, 36.8, 0.9],
      ],
      PAL.beakIvory,
    );
  });

  // 7-12. FRONT WIDE SEA-TURTLE PADDLE FLIPPERS (FL / FR)
  for (const [tag, s] of [
    ['FL', -1],
    ['FR', 1],
  ]) {
    const sx = s * 13;
    const ex = s * 19;
    const fx = s * 22;
    const minX = Math.min(sx, fx + s * 14) - 4;
    const maxX = Math.max(sx, fx + s * 14) + 4;

    part(`leg_${tag}_upper`, 'spine_2', [sx, 11, 12], [Math.min(sx, ex) - 4, 5, 6], [Math.max(sx, ex) + 4, 16, 18], (draw) => {
      draw.rod(
        [
          [sx, 11.4, 12.0, 3.8],
          [ex, 7.2, 12.6, 3.2],
        ],
        shadeMarineSkin,
      );
    });

    part(`leg_${tag}_lower`, `leg_${tag}_upper`, [ex, 7, 13], [Math.min(ex, fx) - 4, 2, 7], [Math.max(ex, fx) + 4, 10, 18], (draw) => {
      draw.rod(
        [
          [ex, 7.4, 12.6, 3.1],
          [fx, 3.0, 12.4, 2.7],
        ],
        shadeMarineSkin,
      );
    });

    part(`flipper_${tag}`, `leg_${tag}_lower`, [fx, 3, 12], [minX, 0, 0], [maxX, 5, 17], (draw) => {
      sculptPaddleFlipper(draw, s, fx, 12, true);
    });
  }

  // 13-18. BACK WIDE SEA-TURTLE PADDLE FLIPPERS (BL / BR)
  for (const [tag, s] of [
    ['BL', -1],
    ['BR', 1],
  ]) {
    const sx = s * 12;
    const kx = s * 17;
    const fx = s * 20;
    const minX = Math.min(sx, fx + s * 10) - 4;
    const maxX = Math.max(sx, fx + s * 10) + 4;

    part(`leg_${tag}_upper`, 'spine_0', [sx, 11, -12], [Math.min(sx, kx) - 4, 5, -18], [Math.max(sx, kx) + 4, 16, -6], (draw) => {
      draw.rod(
        [
          [sx, 11.4, -12.0, 3.6],
          [kx, 7.2, -13.0, 3.0],
        ],
        shadeMarineSkin,
      );
    });

    part(`leg_${tag}_lower`, `leg_${tag}_upper`, [kx, 7, -13], [Math.min(kx, fx) - 4, 2, -19], [Math.max(kx, fx) + 4, 10, -8], (draw) => {
      draw.rod(
        [
          [kx, 7.4, -13.0, 2.9],
          [fx, 3.0, -13.4, 2.5],
        ],
        shadeMarineSkin,
      );
    });

    part(`flipper_${tag}`, `leg_${tag}_lower`, [fx, 3, -13], [minX, 0, -24], [maxX, 5, -9], (draw) => {
      sculptPaddleFlipper(draw, s, fx, -13, false);
    });
  }

  // 19-20. THICK SCALED SEA-TURTLE TAIL (tail_0, tail_1)
  part('tail_0', 'spine_0', [0, 11, -18], [-8, 6, -28], [8, 18, -10], (draw) => {
    plugT0.draw(draw.loft, PAL.abyssTealDark);
    draw.rod([[0, 12.0, -11.5, 5.2], [0, 11.4, -18.0, 5.0], [0, 11.0, -21.0, 4.4]], PAL.abyssTealDark);
    draw.loft(seaturtleProfile, -26, -18, shadeMarineSkin);
    for (let z = -25; z <= -19; z += 3) {
      draw.point(0, 15, z, PAL.calcSeam);
    }
  });

  part('tail_1', 'tail_0', [0, 10, -26], [-6, 6, -39], [6, 16, -22], (draw) => {
    plugT1.draw(draw.loft, PAL.abyssTealDark);
    draw.loft(seaturtleProfile, -36, -26, shadeMarineSkin);
    draw.rod(
      [
        [0, 9.4, -35.0, 1.0],
        [0, 10.6, -38.2, 0.65],
      ],
      PAL.coralJade,
    );
  });

  const handle = model.complete();
  handle.availableActions = availableActions;
  handle.groundOffsetY = 0;

  if (ctx.scope?.onDispose) {
    const dispose = handle.dispose.bind(handle);
    ctx.scope.onDispose(() => dispose());
  }

  return handle;
}

function _w7b_orig_build(opts = {}) {
  return buildVisual(opts);
}

export class CoralbackSeaturtleAsset extends IsekaiMonsterEcologyArchetypeBase {
  constructor() {
    super({
      id: ITEM_ID,
      packId: PACK_ID,
      name: '珊甲巨海龟',
      nameEn: 'Coralback Reef Seaturtle',
      lore: '栖息深海珊瑚海沟，缩首入壳并震动背礁即高压水柱喷发前兆，钝锤敲击甲脊钙化接缝可震落海龟珊瑚背。',
      ecosystemBiome: 'abyssal_storm_sea',
      threatTier: 'S',
      rigCategory: 'aquatic',
      sizeTier: 'colossal_megafauna',
      voxelSizeMeters: VOXEL_SIZE_M,
      dietCategory: 'omnivore',
      trophicTier: 4,
      circadianHabit: 'diurnal',
      weaknessTag: 'bludgeoning_thunder',
      rarityTier: 4,
      climateTags: ['maritime', 'abyssal'],
      tags: ['monster', 'apex', 'abyssal_storm_sea', 'coralback_seaturtle', 'coral_turtle'],
      availableActions,
      motionProfile,
      motionFit,
      surfaceCraftTier: MASTER,
      contractVersion: CONTRACT_VERSION,
      canonicalUnits: CANONICAL_UNITS,
      canonicalCoordinates: CANONICAL_COORDINATES,
    });
  }

  buildVisual(opts = {}) {

    return _w7bAttachContracts(buildVisual(opts));

  }
}

function _w7b_orig_createInstance() {
  return new CoralbackSeaturtleAsset();
}

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  id: ITEM_ID,
  packId: PACK_ID,
  name: '珊甲巨海龟',
  nameEn: 'Coralback Reef Seaturtle',
  domain: 'monsters',
  ecosystemBiome: 'abyssal_storm_sea',
  threatTier: 'S',
  rigCategory: 'aquatic',
  sizeTier: 'colossal_megafauna',
  voxelSizeMeters: VOXEL_SIZE_M,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: INTELLIGENCE_TIER,
  attackStyle: ATTACK_STYLE,
  emergentActions: EMERGENT_ACTIONS,
  availableActions,
  motionProfile,
  motionFit,
  buildVisual,
  build,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
