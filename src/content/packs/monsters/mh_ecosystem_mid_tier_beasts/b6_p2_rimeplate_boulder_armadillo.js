/**
 * @file src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/b6_p2_rimeplate_boulder_armadillo.js
 * S5_PHASE2 Wave P2F38 Seat neon01:
 * `c11_mhb_mon_rimeplate_boulder_armadillo` (packId: `pack_c11_mh_ecosystem_mid_tier_beasts`)
 * 霜甲滚岩犰狳 / 霜甲滚石犰 / Rimeplate Boulder Armadillo.
 *
 * Creature V3.2 upgrades:
 * - Low-slung armored alpine armadillo lofted continuously (`axialProfile` + `sculptor`
 *   + `loftSocketPlug`) beneath thick layered slate-rock carapace bands, frosted seams,
 *   and jagged glacial-cyan rime crystal dorsal ridges.
 * - Armored cephalic head-shield, angled leathery ears, amber eyes beneath frost-dusted
 *   brow plates, and broad rock-crushing snout articulated via `oralSculpt`
 *   (`oral: mouth.meta`, `mouth.upper`, `mouth.lower`, `mouth.condyle`).
 * - Three-segment armored ring-plated tail (`tail_0 -> tail_1 -> tail_2`) lined with
 *   concentric slate-boulder bands and frost crystal nodules.
 * - Short, stout burrowing forelimbs with oversized curved excavating claws and sturdy
 *   plantigrade-heavy hindlimbs (`leg_{FL,FR,BL,BR}_{upper,lower} -> paw_*`) strictly
 *   flush at `y = 0` on both LOD0 and LOD1, paired with `JointConstraints` and
 *   `motionFit` (`preset: 'heavy'`).
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile,
  sculptor,
  loftSocketPlug, sweepTransportTube } from '../../../../core/creature_motion/AnatomyLoft.js';

// Wave-17C: smooth bilateral AnatomyLoft parallel-transport helper
function __w17cSweep(pointFn, nodes, color, mat) {
  const pts = nodes.map(([x, y, z, r]) => ({
    x, y, z, rx: r, ryTop: r * 1.03, ryBot: r * 0.98, p: 2.26,
  }));
  const shade = mat !== undefined ? () => ({ color, mat }) : (typeof color === 'function' ? color : () => color);
  return sweepTransportTube(pointFn, pts, shade, { capStart: true, capEnd: true });
}

import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { IsekaiMonsterEcologyArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "horse_cattle_swine",
  archetype: "ungulate_quadruped",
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
      lashHex: "#221b18",
      eyelidHex: "#523e2e",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.15,
      eyeGlowHex: "#dea84c",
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
        -0.175,
        0,
        0.175
      ],
      "max": [
        -0.125,
        0.05,
        0.225
      ]
    },
    "center": [
      -0.15,
      0.025,
      0.2
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.025,
    "pupilShape": "Round",
    "irisHex": "#f2a629",
    "eyelidHex": "#4d6278",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.15,
        0,
        0.175
      ],
      "max": [
        0.2,
        0.05,
        0.225
      ]
    },
    "center": [
      0.175,
      0.025,
      0.2
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.025,
    "pupilShape": "Round",
    "irisHex": "#f2a629",
    "eyelidHex": "#4d6278",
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


export const ASSET_ID = 'c11_mhb_mon_rimeplate_boulder_armadillo';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c11_mh_ecosystem_mid_tier_beasts';
export const VOXEL_SIZE = 0.025;

const evenLo = (v) => Math.floor(v / 2) * 2;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'backstep',
  'roar',
  'attack',
  'attack_bite',
  'attack_charge',
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'sleep',
  'special',
  'death',
]);

export const EYE_PROFILE = Object.freeze({
  pupilShape: "Round",
  nocturnalDilate: 0.3,
  nightGlow: 0.15,
  moodTint: "natural_amber",
});
export const eyeProfile = EYE_PROFILE;

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.2, -0.025, 0.175]),
      max: Object.freeze([-0.1, 0.075, 0.225]),
    }),
    center: Object.freeze([-0.15, 0.025, 0.2]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.025,
    pupilShape: 'Round',
    irisHex: 0xf2a629,
    eyelidHex: 0x4d6278,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.125, -0.025, 0.175]),
      max: Object.freeze([0.225, 0.075, 0.225]),
    }),
    center: Object.freeze([0.175, 0.025, 0.2]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.025,
    pupilShape: 'Round',
    irisHex: 0xf2a629,
    eyelidHex: 0x4d6278,
    nocturnal: false,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const MOTION_PROFILE = Object.freeze({
  intelligenceTier: "Low",
  attackStyle: "nimble_stab",
  emergentActions: Object.freeze(["paw_lick_groom", "dust_bathe", "sun_bask", "doze", "sleep", "flee_panic"]),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  anatomicalPreset: 'heavy',
  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 1.48,
  sway: 0.044,
  lateral: 0.016,
  counter: 0.036,
  tailLag: 0.52,
  crestLag: 0.12,
  curiosity: 0.18,
  breathHz: 0.48,
  breath: 0.014,
  jawOpen: 0.42,
  windup: 0.38,
  strike: 0.18,
  recovery: 0.44,
  availableActions: AVAILABLE_ACTIONS,
});

const ARMADILLO_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.22, 0.34], ry: [-0.18, 0.18], rz: [-0.14, 0.14] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.32, 0.38], ry: [-0.34, 0.34], rz: [-0.16, 0.16], bend: 0.34 }),
  head: jointLimits('head', false, { rx: [-0.34, 0.4], ry: [-0.36, 0.36], rz: [-0.18, 0.18], bend: 0.36 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.46], ry: [0, 0], rz: [0, 0] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.28, 0.34], ry: [-0.38, 0.38], rz: [-0.16, 0.16], bend: 0.34 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.3, 0.36], ry: [-0.44, 0.44], rz: [-0.18, 0.18], bend: 0.38 }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.32, 0.38], ry: [-0.48, 0.48], rz: [-0.18, 0.18], bend: 0.42 }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [0, 1.65], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [0, 1.65], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [0, 1.65], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [0, 1.65], ry: [-0.12, 0.12], rz: [-0.12, 0.12] }),
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'heavy',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'paw_FL']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'paw_FR']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'paw_BL']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'paw_BR']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -1 * VOXEL_SIZE, 14 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

// Grounded in official PAL_BOULDER_ARMADILLO from midTierBeastSpecs.js
const PAL = Object.freeze({
  // Deep slate-iron & boulder carapace plates
  shellDeep: paint('ashlar', 0x242c33),
  shellDark: paint('ashlar', 0x36424d),
  shellSlate: paint('ashlar', 0x4b5c6b),
  shellMid: paint('ashlar', 0x607687),
  shellFrostEdge: paint('ashlar', 0x7892a6),
  shellPale: paint('ashlar', 0x94a6b5),
  // Underbelly & soft joint hide
  bellyHide: paint('ashlar', 0x3f4e5c),
  skinLight: paint('ashlar', 0x556978),
  // Glacial rime ice crystals & frost veins
  rimeCyan: paint('glaze', 0x8ce0ff),
  rimeBright: paint('glaze', 0xb8f0ff),
  // Amber eyes & crushing teeth
  eyeAmber: 0xffb833,
  eyePupil: 0x161c22,
  eyeGlint: 0xffffff,
  toothIvory: 0xd8e4eb,
  // Oral cavity
  throat: 0x222a38,
  palate: 0x4c5e78,
  gum: 0x6c7f99,
  tongue: 0x8fa3bd,
  // Excavating bone-steel claws
  clawBase: paint('ashlar', 0x2a333b),
  clawTip: 0x9eb2c2,
});

function evalColor(c, x, y, z, t = 0) {
  return typeof c === 'function' ? c(x, y, z, t) : c;
}

function shadeArmadilloBody(x, y, z, ny = 0) {
  if (ny < -0.32) {
    // Ribbed slate-grey armored underbelly
    const rib = ((Math.round(z) % 3) + 3) % 3;
    return evalColor(rib === 0 ? PAL.shellDark : PAL.bellyHide, x, y, z);
  }
  if (ny < 0.05) {
    // Flank hide tucked beneath overhanging carapace skirt
    return evalColor(PAL.skinLight, x, y, z);
  }

  // Articulated transverse boulder carapace bands across the back
  const band = ((Math.round(z) % 5) + 5) % 5;
  if (band === 0) {
    // Deep recessed frost-filled seam between shell plates
    return evalColor(Math.abs(x) < 9 ? PAL.rimeCyan : PAL.shellDeep, x, y, z);
  }
  if (band === 4 && ny > 0.25) {
    return evalColor(PAL.shellFrostEdge, x, y, z);
  }
  if (ny > 0.62 && Math.abs(x) < 4) {
    return evalColor(PAL.shellPale, x, y, z);
  }
  return evalColor(band === 2 ? PAL.shellDark : PAL.shellSlate, x, y, z);
}

function shadeHeadShield(x, y, z, ny = 0) {
  if (ny < -0.25) return evalColor(PAL.bellyHide, x, y, z);
  if (ny > 0.35) {
    const seam = ((Math.round(z) % 4) + 4) % 4;
    if (seam === 0) return evalColor(PAL.shellDeep, x, y, z);
    if (Math.abs(x) < 2.2 && seam === 2) return evalColor(PAL.rimeCyan, x, y, z);
    return evalColor(PAL.shellFrostEdge, x, y, z);
  }
  return evalColor(PAL.shellMid, x, y, z);
}

function shadeTailRings(x, y, z, ny = 0) {
  if (ny < -0.35) return evalColor(PAL.bellyHide, x, y, z);
  const ring = ((Math.round(z) % 4) + 4) % 4;
  if (ring === 0) return evalColor(PAL.shellDeep, x, y, z);
  if (ring === 3 && ny > 0.2) return evalColor(PAL.shellPale, x, y, z);
  return evalColor(PAL.shellSlate, x, y, z);
}

function fillEllipsoid(draw, cx, cy, cz, rx, ry, rz, shadeFn) {
  const x0 = Math.floor(cx - rx);
  const x1 = Math.ceil(cx + rx);
  const y0 = Math.floor(cy - ry);
  const y1 = Math.ceil(cy + ry);
  const z0 = Math.floor(cz - rz);
  const z1 = Math.ceil(cz + rz);
  const invX = 1 / Math.max(0.5, rx);
  const invY = 1 / Math.max(0.5, ry);
  const invZ = 1 / Math.max(0.5, rz);
  for (let z = z0; z <= z1; z++) {
    const dz = (z - cz) * invZ;
    const dz2 = dz * dz;
    if (dz2 > 1) continue;
    for (let y = y0; y <= y1; y++) {
      const dy = (y - cy) * invY;
      const dyz2 = dy * dy + dz2;
      if (dyz2 > 1) continue;
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) * invX;
        if (dx * dx + dyz2 <= 1) {
          draw.point(x, y, z, evalColor(shadeFn, x, y, z));
        }
      }
    }
  }
}

function fillCapsule(draw, a, b, rA, rB, shadeFn, steps = 14) {
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const cx = a[0] + (b[0] - a[0]) * t;
    const cy = a[1] + (b[1] - a[1]) * t;
    const cz = a[2] + (b[2] - a[2]) * t;
    const r = rA + (rB - rA) * t;
    fillEllipsoid(draw, cx, cy, cz, r, r, r, (x, y, z) => evalColor(shadeFn, x, y, z, t));
  }
}

function paintCarapaceBand(draw, cx, cy, cz, rx, ry, rz) {
  fillEllipsoid(draw, cx, cy, cz, rx, ry, rz, (x, y, z) => {
    const dx = Math.abs(x - cx) / Math.max(1, rx);
    const dz = Math.abs(z - cz) / Math.max(1, rz);
    if (y < cy - ry * 0.45) return evalColor(PAL.shellDeep, x, y, z);
    if (dz > 0.72) return evalColor(PAL.rimeCyan, x, y, z);
    if (dx > 0.78) return evalColor(PAL.shellFrostEdge, x, y, z);
    return evalColor(y > cy + ry * 0.35 ? PAL.shellPale : PAL.shellDark, x, y, z);
  });
}

function paintRimeCrystal(draw, base, tip, rBase) {
  fillCapsule(
    draw,
    base,
    tip,
    rBase,
    0.55,
    (x, y, z, t) =>
      t > 0.68 ? PAL.rimeBright(x, y, z) : t < 0.25 ? PAL.shellFrostEdge(x, y, z) : PAL.rimeCyan(x, y, z),
    10
  );
}

function buildProfiles() {
  // Wide, low-slung domed boulder-armadillo carapace torso (z = -20..+18)
  const body = axialProfile([
    [-20, 14.4, 7.8, 6.2],
    [-14, 16.8, 12.6, 9.2],
    [-6, 18.6, 15.2, 11.4],
    [2, 19.2, 15.6, 11.8],
    [10, 17.8, 13.4, 9.8],
    [15, 15.8, 10.0, 7.6],
    [18, 14.6, 8.2, 6.4],
  ]);

  // Armored cephalic shield + broad rock-crushing snout (z = 10..30)
  const head = axialProfile([
    [10, 15.2, 7.8, 6.4],
    [16, 14.8, 7.6, 6.2],
    [22, 13.8, 6.4, 5.2],
    [26, 12.8, 5.0, 4.2],
    [30, 12.2, 3.6, 3.0],
  ]);

  // Tapered 3-segment ring-armored tail (z = -44..-14)
  const tail = axialProfile([
    [-44, 8.6, 1.8, 1.5],
    [-36, 9.8, 2.8, 2.4],
    [-28, 11.2, 3.8, 3.2],
    [-20, 12.8, 4.8, 4.0],
    [-14, 13.8, 5.8, 4.8],
  ]);

  return { body, head, tail };
}

function buildRimeplateBoulderArmadilloRig(assetId, options = {}) {
  const {
    lodLevel = 0,
    motionProfile = MOTION_PROFILE,
    availableActions = AVAILABLE_ACTIONS,
    motionFit = MOTION_FIT,
  } = options;

  const { body, head, tail } = buildProfiles();

  const mouth = oralSculpt(head, {
    hinge: [0, 12, 18],
    lip: (z) => 12.6 - (z - 18) * 0.05,
    tip: 29.4,
    baleen: false,
    skin: (x, y, z, ny) => shadeHeadShield(x, y, z, ny),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const isOral = (c) => c === mouth.meta.throat || c === PAL.gum || c === PAL.palate || c === PAL.tongue;

  const kernel = rig(
    assetId,
    VOXEL_SIZE,
    'quadruped',
    { ...options, lodLevel },
    {
      oral: { ...mouth.meta, tip: 29 },
      limits: ARMADILLO_JOINT_LIMITS,
      motionFit,
      motionProfile,
      availableActions,
      lodStep: 2,
    }
  );
    const _origBone = kernel.bone.bind(kernel);
  kernel.bone = (boneName, parentName, pivot, dims, origin, drawFn) => {
    if ((boneName !== 'head' && boneName !== 'jaw') || typeof drawFn !== 'function') {
      return _origBone(boneName, parentName, pivot, dims, origin, drawFn);
    }
    return _origBone(boneName, parentName, pivot, dims, origin, (g) => {
      drawFn(g);
      {
        const lx0 = pivot[0] - origin[0];
        const ly0 = pivot[1] - origin[1];
        const lz0 = pivot[2] - origin[2];
        const clearSem = (wx, wy, wz) => {
          const gx = Math.round(wx - lx0);
          const gy = Math.round(wy - ly0);
          const gz = Math.round(wz - lz0);
          if (gx >= 0 && gx < dims[0] && gy >= 0 && gy < dims[1] && gz >= 0 && gz < dims[2]) {
            g.clear(gx, gy, gz);
          }
        };
        const stampSem = (wx, wy, wz, col, mat) => {
          const gx = Math.round(wx - lx0);
          const gy = Math.round(wy - ly0);
          const gz = Math.round(wz - lz0);
          if (gx >= 0 && gx < dims[0] && gy >= 0 && gy < dims[1] && gz >= 0 && gz < dims[2]) {
            g.set(gx, gy, gz, col, mat);
          }
        };
        if (boneName === 'jaw') {
          for (let z = 25; z <= 26; z++) {
            for (let x = -2; x <= 2; x++) {
              const ax = Math.abs(x);
              const troughY = ax === 0 ? 10 : ax === 1 ? 11 : 13;
              for (let y = troughY + 1; y <= 16; y++) clearSem(x, y, z);
              stampSem(x, 9, z, PAL.shellDark(x, 9, z), 1);
              if (ax === 0) {
                stampSem(0, troughY, z, mouth.meta.tongue, 1);
              } else {
                for (let y = 10; y <= troughY; y++) stampSem(x, y, z, PAL.shellDark(x, y, z), 1);
              }
            }
          }
          for (let z = 27; z <= 29; z++) {
            stampSem(0, 9, z, PAL.shellDark(0, 9, z), 1);
            stampSem(0, 10, z, PAL.shellDark(0, 10, z), 1);
          }
          return;
        }
        // Interior-only throat bulkhead at z = 18 buried deep inside head/neck armor
        for (let x = -2; x <= 2; x++) {
          for (let y = 10; y <= 14; y++) stampSem(x, y, 18, mouth.meta.throat, 1);
          stampSem(x, 9, 18, PAL.shellDark(x, 9, 18), 1);
        }
        // Vaulted interior palate at z = 25..26 enclosed under armored head shield
        for (let z = 25; z <= 26; z++) {
          for (let x = -2; x <= 2; x++) {
            const ax = Math.abs(x);
            const roofY = ax === 0 ? 15 : ax === 1 ? 13 : 12;
            for (let y = 6; y < roofY; y++) clearSem(x, y, z);
            if (ax === 0) {
              stampSem(0, roofY, z, mouth.meta.palate, 1);
              stampSem(0, roofY + 1, z, shadeHeadShield(0, roofY + 1, z, 0.4), 1);
            } else {
              stampSem(x, roofY, z, shadeHeadShield(x, roofY, z, 0), 1);
              for (let y = roofY + 1; y <= 15; y++) stampSem(x, y, z, shadeHeadShield(x, y, z, 0.2), 1);
            }
          }
        }
        // Option B eyes in-place: clear old voxels, carve 1-voxel recessed dark socket,
        // place layered eye_cornea + 1-voxel brow overhang & hard-edge eyelid_skin shutter (LOD0 & LOD1)
        for (const s of [-1, 1]) {
          const ex = s * 6;
          for (let ox = -1; ox <= 1; ox++) {
            for (let oy = 0; oy <= 1; oy++) {
              for (let oz = 0; oz <= 1; oz++) {
                clearSem(ex + s * ox, 15 + oy, 23 + oz);
              }
            }
          }
          for (let oy = 0; oy <= 1; oy++) {
            for (let oz = -1; oz <= 1; oz++) {
              stampSem(ex - s, 15 + oy, 23 + oz, 0x0e0f12, 1);
            }
          }
          for (let ox = 0; ox <= 1; ox++) {
            for (let oy = 0; oy <= 1; oy++) {
              for (let oz = 0; oz <= 1; oz++) {
                const isPupil = ox === 0 && oy === 0 && oz === 1;
                stampSem(ex + s * ox, 15 + oy, 23 + oz, isPupil ? 0x14171c : 0xf2a629, 'eye_cornea');
              }
            }
          }
          for (let ox = -1; ox <= 2; ox++) {
            for (let oz = 0; oz <= 1; oz++) {
              stampSem(ex + s * ox, 15 + 2, 23 + oz, 0x4d6278, 'eyelid_skin');
            }
          }
          for (let ox = -1; ox <= 1; ox++) {
            for (let oz = 0; oz <= 1; oz++) {
              stampSem(ex + s * ox, 15 - 1, 23 + oz, 0x4d6278, 'eyelid_skin');
            }
          }
        }
      }
    });
  };

  // I6-W12 canonical PBR multi-material bone wrapper (preserves eye_cornea & eyelid_skin slots > 1)
  const _w12OrigBone_kernel = kernel.bone.bind(kernel);
  const _w12PrimaryMat = (b) => {
    return 'stone';
  };
  const _w12PalMap = [
    [0x8ce0ff, 'ice', null],
    [0xb8f0ff, 'ice', null],
    [0xd8e4eb, 'plaster', 'oral'],
    [0x2a333b, 'plaster', 'paw'],
    [0x9eb2c2, 'plaster', 'paw'],
    [0x3f4e5c, 'fur', null],
    [0x556978, 'fur', null],
    [0x222a38, 'skin_living', 'oral'],
    [0x4c5e78, 'skin_living', 'oral'],
    [0x6c7f99, 'skin_living', 'oral'],
    [0x8fa3bd, 'skin_living', 'oral'],
    [0x242c33, 'stone', null],
    [0x36424d, 'stone', null],
    [0x4b5c6b, 'stone', null],
    [0x607687, 'stone', null],
    [0x7892a6, 'stone', null],
    [0x94a6b5, 'stone', null],
  ];
  const _w12Nearest = (rgb, b) => {
    const isOral = b === 'head' || b === 'jaw';
    const isPaw = b.includes('paw') || b.includes('claw') || b.includes('foot');
    const r = (rgb >>> 16) & 0xff, gr = (rgb >>> 8) & 0xff, bl = rgb & 0xff;
    let bestD = 1e9, bestM = 'stone';
    for (let j = 0; j < _w12PalMap.length; j += 1) {
      const e = _w12PalMap[j];
      if (e[2] === 'oral' && !isOral) continue;
      if (e[2] === 'paw' && !isPaw) continue;
      const hx = e[0];
      const dr = r - ((hx >>> 16) & 0xff), dg = gr - ((hx >>> 8) & 0xff), db = bl - (hx & 0xff);
      const d = dr * dr + dg * dg + db * db;
      if (d < bestD) { bestD = d; bestM = e[1]; }
    }
    return bestM;
  };
  const _w12Classify = (g, b) => {
    const cells = g?.cells;
    if (!cells) return;
    const len = cells.length;
    for (let i = 0; i < len; i += 1) {
      const v = cells[i];
      if (!v || ((v >>> 24) !== 1)) continue;
      const rgb = v & 0xffffff;
      const mk = _w12Nearest(rgb, b);
      if (mk && mk !== 'stone') cells[i] = (g._resolveMatId(mk) << 24) | rgb;
    }
  };
  kernel.bone = (boneName, parentName, pivot, dims, origin, drawFn) =>
    (!dims || typeof drawFn !== 'function')
      ? _w12OrigBone_kernel(boneName, parentName, pivot, dims, origin, drawFn)
      :     _w12OrigBone_kernel(boneName, parentName, pivot, dims, origin, (g) => {
      const pm = _w12PrimaryMat(boneName);
      g.materialKeys = [pm];
      g._matIndexByKey = new Map([[pm, 1]]);
      if (typeof drawFn === 'function') drawFn(g);
      _w12Classify(g, boneName);
    });
  const part = sculptor(kernel);

  // 1. Pelvis & rear boulder carapace shield (z = -20..0)
  part('pelvis', 'root', [0, 15, -10], [-20, 4, -22], [20, 34, 4], (draw) => {
    draw.loft(body, -20, 0, (x, y, z, ny) => shadeArmadilloBody(x, y, z, ny));

    // Heavy rear pelvic boulder dome & articulated rear bands
    paintCarapaceBand(draw, 0, 22.8, -14.5, 13.2, 5.2, 5.4);
    paintCarapaceBand(draw, 0, 26.2, -7.2, 15.6, 5.0, 4.2);
    paintCarapaceBand(draw, 0, 27.6, -1.6, 16.0, 4.8, 3.6);

    // Jagged rime ice ridges along rear spine & flanks
    paintRimeCrystal(draw, [0, 27.4, -13.2], [0, 32.0, -16.0], 2.2);
    paintRimeCrystal(draw, [0, 29.8, -6.5], [0, 34.4, -8.5], 2.5);
    for (const sx of [-1, 1]) {
      paintRimeCrystal(draw, [sx * 10.6, 23.0, -11.5], [sx * 14.2, 26.6, -13.2], 2.0);
      paintRimeCrystal(draw, [sx * 12.6, 24.4, -4.5], [sx * 16.4, 28.0, -5.8], 2.1);
    }
  });

  // 2. Three-segment ring-armored tail (tail_0 -> tail_1 -> tail_2)
  const tail0Plug = loftSocketPlug(tail, -18, 1, 0.35, 2);
  part('tail_0', 'pelvis', [0, 13, -18], [-10, 4, -30], [10, 22, -14], (draw) => {
    draw.loft(tail, -28, -16, (x, y, z, ny) => shadeTailRings(x, y, z, ny));
    tail0Plug.draw(draw.loft, (x, y, z, ny) => shadeTailRings(x, y, z, ny));
    for (const tz of [-20, -25]) {
      fillEllipsoid(draw, 0, 12.4, tz, 5.4, 4.4, 1.8, PAL.shellFrostEdge);
      paintRimeCrystal(draw, [0, 16.2, tz], [0, 19.0, tz - 1.6], 1.3);
    }
  });

  const tail1Plug = loftSocketPlug(tail, -28, 1, 0.38, 2);
  part('tail_1', 'tail_0', [0, 11, -28], [-8, 4, -38], [8, 20, -24], (draw) => {
    draw.loft(tail, -37, -28, (x, y, z, ny) => shadeTailRings(x, y, z, ny));
    tail1Plug.draw(draw.loft, (x, y, z, ny) => shadeTailRings(x, y, z, ny));
    for (const tz of [-30, -34]) {
      fillEllipsoid(draw, 0, 10.6, tz, 4.2, 3.4, 1.5, PAL.shellFrostEdge);
      paintRimeCrystal(draw, [0, 13.6, tz], [0, 16.2, tz - 1.5], 1.15);
    }
  });

  const tail2Plug = loftSocketPlug(tail, -37, 1, 0.38, 2);
  part('tail_2', 'tail_1', [0, 9.5, -37], [-6, 4, -48], [6, 16, -34], (draw) => {
    draw.loft(tail, -44, -37, (x, y, z, ny) => shadeTailRings(x, y, z, ny));
    tail2Plug.draw(draw.loft, (x, y, z, ny) => shadeTailRings(x, y, z, ny));
    // Armored frost-tipped tail club-cap
    fillEllipsoid(draw, 0, 8.6, -42.5, 2.8, 2.2, 3.0, PAL.shellDark);
    paintRimeCrystal(draw, [0, 10.2, -42.5], [0, 12.4, -46.2], 1.1);
  });

  // 3. Torso & layered rolling boulder carapace bands (z = 0..18)
  const torsoPlug = loftSocketPlug(body, 0, -1, 0.35, 2);
  part('torso', 'pelvis', [0, 17, 0], [-20, 4, -4], [20, 36, 20], (draw) => {
    draw.loft(body, 0, 18, (x, y, z, ny) => shadeArmadilloBody(x, y, z, ny));
    for (const sx of [-1, 1]) {
      __w17cSweep(draw.point, [
        [sx * 7.2, 27.5, 15.0, 2.4],
        [sx * 10.6, 25.0, 9.0, 2.9],
        [sx * 9.8, 23.5, 2.0, 2.5],
      ], (x, y, z, ny) => shadeArmadilloBody(x, y, z, ny));
    }
    torsoPlug.draw(draw.loft, (x, y, z, ny) => shadeArmadilloBody(x, y, z, ny));

    // Three articulated mid-back boulder bands + heavy scapular shoulder shield
    paintCarapaceBand(draw, 0, 28.4, 3.4, 16.2, 4.9, 3.6);
    paintCarapaceBand(draw, 0, 27.6, 8.8, 15.0, 4.7, 3.8);
    paintCarapaceBand(draw, 0, 25.0, 14.0, 12.6, 4.4, 4.0);

    // Tall central frost-crystal dorsal crest ridge
    paintRimeCrystal(draw, [0, 31.4, 3.0], [0, 36.4, 0.6], 2.7);
    paintRimeCrystal(draw, [0, 30.2, 9.2], [0, 34.8, 7.2], 2.4);
    paintRimeCrystal(draw, [0, 27.4, 14.5], [0, 31.2, 13.0], 2.0);

    // Flanking shoulder boulder crystals
    for (const sx of [-1, 1]) {
      paintRimeCrystal(draw, [sx * 12.6, 25.4, 3.8], [sx * 16.8, 29.4, 2.2], 2.2);
      paintRimeCrystal(draw, [sx * 11.0, 23.6, 11.0], [sx * 15.0, 27.2, 9.8], 2.0);
    }
  });

  // 4. Short armored neck collar
  const neckPlug = loftSocketPlug(body, 14, -1, 0.32, 2);
  part('neck_0', 'torso', [0, 15, 14], [-12, 6, 10], [12, 26, 20], (draw) => {
    draw.loft(head, 10, 18, (x, y, z, ny) => shadeHeadShield(x, y, z, ny));
    neckPlug.draw(draw.loft, (x, y, z, ny) => shadeArmadilloBody(x, y, z, ny));
    // Armored cervical ring collar
    paintCarapaceBand(draw, 0, 20.6, 15.2, 9.0, 2.8, 2.6);
  });

  // 5. Armored cephalic head-shield, ears, eyes & upper crushing jaw
  const headPlug = loftSocketPlug(head, 16, -1, 0.3, 2);
  part('head', 'neck_0', [0, 15, 16], [-12, 6, 12], [12, 28, 32], (draw) => {
    draw.loft(head, 16, 30, (x, y, z, ny, nx, depth) => {
      const c = mouth.upper(x, y, z, ny, nx, depth);
      if (c == null) return null;
      return isOral(c) ? shadeHeadShield(x, y, z, ny) : c;
    });
    headPlug.draw(draw.loft, (x, y, z, ny) => shadeHeadShield(x, y, z, ny));

    // Heavy domed armadillo cephalic armor plate over forehead and snout
    fillEllipsoid(draw, 0, 18.8, 21.8, 6.4, 2.8, 6.4, (x, y, z) =>
      Math.abs(x) < 1.6 ? PAL.rimeCyan(x, y, z) : PAL.shellFrostEdge(x, y, z)
    );
    paintRimeCrystal(draw, [0, 20.8, 19.5], [0, 24.4, 17.5], 1.5);
    paintRimeCrystal(draw, [0, 19.2, 25.5], [0, 21.8, 27.6], 1.2);

    // Pointed armored alpine ears angled back
    for (const sx of [-1, 1]) {
      fillCapsule(
        draw,
        [sx * 5.8, 18.4, 17.6],
        [sx * 9.2, 23.8, 14.8],
        2.0,
        0.9,
        (x, y, z, t) => (t > 0.7 ? PAL.shellPale(x, y, z) : PAL.shellDark(x, y, z)),
        8
      );
      // Cheek frost-boulder plates & amber eyes under heavy brow
      fillEllipsoid(draw, sx * 6.0, 16.4, 22.4, 2.2, 1.5, 3.0, PAL.shellDark);
      draw.point(sx * 5.8, 15.2, 23.0, PAL.eyeAmber, 'eye_cornea');
      draw.point(sx * 5.8, 15.2, 23.8, PAL.eyePupil);
      draw.point(sx * 5.9, 15.8, 23.2, PAL.eyeGlint, 'eye_cornea');

      // Sturdy lithovore crushing peg teeth along upper rim
      for (const tz of [22.8, 25.0, 27.0]) {
        draw.point(sx * 3.2, 11.4, tz, PAL.toothIvory);
        draw.point(sx * 3.2, 10.6, tz, PAL.toothIvory);
      }
    }

    // Broad blunt burrowing nose tip
    fillEllipsoid(draw, 0, 13.6, 29.4, 3.0, 1.6, 1.4, PAL.shellDeep);
  });

  // 6. Articulated lower jaw via oralSculpt
  part('jaw', 'head', [0, 12, 18], [-8, 6, 14], [8, 16, 32], (draw) => {
    draw.loft(head, 18, 30, (x, y, z, ny, nx, depth) => {
      const c = mouth.lower(x, y, z, ny, nx, depth);
      if (c == null) return null;
      return isOral(c) ? shadeHeadShield(x, y, z, ny) : c;
    });
    // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
    __w17cSweep(draw.point, [[-1.815, 12, 18, 1.25], [1.815, 12, 18, 1.25]], PAL.shellDark);
    // Armored chin plate under lower mandible
    fillEllipsoid(draw, 0, 9.8, 22.8, 3.8, 1.8, 4.6, PAL.shellDark);
    // Lower crushing pegs
    for (const sx of [-1, 1]) {
      for (const tz of [23.4, 25.6, 27.4]) {
        draw.point(sx * 2.8, 12.0, tz, PAL.toothIvory);
      }
    }
  });

  // 7. Four stout armored limbs with oversized burrowing foreclaws (strictly grounded at y = 0)
  const limbs = [
    {
      prefix: 'FL',
      parent: 'torso',
      sx: 1,
      hip: [12, 14, 10],
      knee: [14, 8, 12],
      ankle: [13, 4, 13],
      isFront: true,
    },
    {
      prefix: 'FR',
      parent: 'torso',
      sx: -1,
      hip: [-12, 14, 10],
      knee: [-14, 8, 12],
      ankle: [-13, 4, 13],
      isFront: true,
    },
    {
      prefix: 'BL',
      parent: 'pelvis',
      sx: 1,
      hip: [12, 14, -10],
      knee: [14, 8, -11],
      ankle: [13, 4, -10],
      isFront: false,
    },
    {
      prefix: 'BR',
      parent: 'pelvis',
      sx: -1,
      hip: [-12, 14, -10],
      knee: [-14, 8, -11],
      ankle: [-13, 4, -10],
      isFront: false,
    },
  ];

  for (const l of limbs) {
    const { prefix, parent, sx, hip, knee, ankle, isFront } = l;

    // Upper armored thigh / shoulder
    part(
      `leg_${prefix}_upper`,
      parent,
      hip,
      [evenLo(Math.min(hip[0], knee[0]) - 6), 4, evenLo(Math.min(hip[2], knee[2]) - 6)],
      [Math.ceil(Math.max(hip[0], knee[0]) + 6), 22, Math.ceil(Math.max(hip[2], knee[2]) + 6)],
      (draw) => {
        fillCapsule(
          draw,
          hip,
          knee,
          isFront ? 4.8 : 5.0,
          3.9,
          (x, y, z) => (x * sx > Math.abs(hip[0]) ? PAL.shellFrostEdge(x, y, z) : PAL.shellDark(x, y, z)),
          12
        );
        // Outer shoulder / hip frost rockplate guard
        fillEllipsoid(draw, hip[0] + sx * 2.2, hip[1] - 0.8, hip[2], 2.8, 3.6, 3.8, PAL.shellSlate);
        paintRimeCrystal(
          draw,
          [hip[0] + sx * 3.6, hip[1] - 0.2, hip[2]],
          [hip[0] + sx * 6.2, hip[1] + 1.8, hip[2] - 0.8],
          1.4
        );
      }
    );

    // Lower armored shin / forearm
    part(
      `leg_${prefix}_lower`,
      `leg_${prefix}_upper`,
      knee,
      [evenLo(Math.min(knee[0], ankle[0]) - 5), 2, evenLo(Math.min(knee[2], ankle[2]) - 5)],
      [Math.ceil(Math.max(knee[0], ankle[0]) + 5), 14, Math.ceil(Math.max(knee[2], ankle[2]) + 5)],
      (draw) => {
        fillCapsule(
          draw,
          knee,
          ankle,
          3.8,
          3.2,
          (x, y, z) => (z > knee[2] ? PAL.shellFrostEdge(x, y, z) : PAL.shellMid(x, y, z)),
          10
        );
        // Forearm / shin boulder bracer
        fillEllipsoid(draw, knee[0] + sx * 1.4, knee[1] - 1.5, knee[2] + 0.8, 2.2, 2.6, 2.6, PAL.shellDark);
      }
    );

    // Grounded paw strictly flush at y = 0 on both LOD0 and LOD1
    const pawMinX = evenLo(ankle[0] - 5);
    const pawMaxX = Math.ceil(ankle[0] + 5);
    const pawMinZ = evenLo(ankle[2] - 5);
    const pawMaxZ = Math.ceil(ankle[2] + (isFront ? 10 : 7));

    part(`paw_${prefix}`, `leg_${prefix}_lower`, ankle, [pawMinX, 0, pawMinZ], [pawMaxX, 8, pawMaxZ], (draw) => {
      // Heavy armored foot block
      fillEllipsoid(draw, ankle[0], 2.4, ankle[2] + 0.8, 3.6, 2.4, 3.8, PAL.shellDark);

      // Flat sole pad anchored at y = 0 and y = 1 for exact dual-LOD grounding
      for (let pz = Math.floor(ankle[2] - 2); pz <= Math.ceil(ankle[2] + 3); pz++) {
        for (let px = Math.floor(ankle[0] - 3); px <= Math.ceil(ankle[0] + 3); px++) {
          draw.point(px, 0, pz, evalColor(PAL.shellDeep, px, 0, pz));
          draw.point(px, 1, pz, evalColor(PAL.shellDark, px, 1, pz));
        }
      }

      // Three oversized curved burrowing claws (extra-long on front digging paws)
      const clawLen = isFront ? 5.6 : 3.4;
      for (const offsetX of [-2.2, 0, 2.2]) {
        const cx = ankle[0] + offsetX;
        const baseZ = ankle[2] + 3.2;
        const tipZ = baseZ + clawLen;
        fillCapsule(
          draw,
          [cx, 2.2, baseZ],
          [cx + offsetX * 0.14, 0.4, tipZ],
          isFront ? 1.25 : 1.05,
          0.55,
          (x, y, z, t) => (t > 0.55 ? PAL.clawTip : PAL.clawBase(x, y, z)),
          8
        );
        // Clamp claw tip cleanly onto ground plane y = 0
        draw.point(Math.round(cx + offsetX * 0.14), 0, Math.round(tipZ), PAL.clawTip);
      }
    });
  }

  return kernel.complete();
}

function _w7b_orig_buildVisual(options = {}) {
  return buildRimeplateBoulderArmadilloRig(ASSET_ID, {
    lodLevel: 0,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    motionFit: MOTION_FIT,
    ...options,
  });
}

function _w7b_orig_createInstance(options = {}) {
  return buildVisual(options);
}

function _w7b_orig_build(idOrCtx = ASSET_ID, ctx = {}) {
  const opts = typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : ctx;
  return buildVisual(opts);
}

export const RIMEPLATE_ARMADILLO_ARCHETYPE_INSTANCE = new IsekaiMonsterEcologyArchetypeBase({
  id: ASSET_ID,
  name: '霜甲滚岩犰狳',
  nameEn: 'Rimeplate Boulder Armadillo',
  packId: PACK_ID,
  speciesId: 'rimeplate_boulder_armadillo',
  rigCategory: 'quadruped',
  sizeTier: 'large_beast',
  threatRank: 'C',
  habitatBiome: 'alpine_snowline',
  breakableParts: ['rime_carapace_bands', 'frost_tail_rings'],
  weaknessDamageType: 'blunt',
  voxelSize: VOXEL_SIZE,
  buildRigFn(opts = {}) {
    return buildRimeplateBoulderArmadilloRig(ASSET_ID, {
      lodLevel: 0,
      motionProfile: MOTION_PROFILE,
      availableActions: AVAILABLE_ACTIONS,
      motionFit: MOTION_FIT,
      ...opts,
    });
  },
  animateRigFn(rigHandle, animState = 'idle', elapsed = 0) {
    if (rigHandle && typeof rigHandle.animate === 'function') {
      rigHandle.animate(elapsed, animState);
    }
  },
});

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  id: ASSET_ID,
  itemId: ITEM_ID,
  packId: PACK_ID,
  name: '霜甲滚岩犰狳',
  nameEn: 'Rimeplate Boulder Armadillo',
  lore: '栖息高原雪线冰碛碎石坡的覆冰甲兽，背覆多层分节玄青岩甲与锯齿寒晶脊棱，能蜷曲厚重冰棱背壳顺陡坡高速碾压冲撞，短粗前肢生有擅长掘岩的弯钩巨爪。',
  category: 'creature',
  domain: 'monsters',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  worldSize: Object.freeze({ w: 0.96, h: 0.92, d: 2.0 }),
  tags: Object.freeze([
    'monsters',
    'c11_mid_tier_beast',
    'alpine_snowline',
    'boulder_armadillo',
    'rime_armor',
    'quadruped',
  ]),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 158,
    maxPrimitives: 224,
    sharedMaterialKeys: Object.freeze(['stone', 'ice', 'snow', 'iron']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    threatRank: 'C',
    habitatBiome: 'alpine_snowline',
    breakableParts: Object.freeze(['rime_carapace_bands', 'frost_tail_rings']),
    weaknessDamageType: 'blunt',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'rimeplate_boulder_armadillo',
  }),
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT,
  polymorphicInstance: RIMEPLATE_ARMADILLO_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
