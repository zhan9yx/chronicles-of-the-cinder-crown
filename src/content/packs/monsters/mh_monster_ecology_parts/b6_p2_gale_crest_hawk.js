
function _semWrapRigBones(rigObj, bonePrimaryFn, hexTable, overrideFn) {
  if (!rigObj || typeof rigObj.bone !== 'function') return rigObj;
  const _origBone = rigObj.bone.bind(rigObj);
  rigObj.bone = (bName, parent, origin, dims, anchor, sculptFn) => !sculptFn ? _origBone(bName, parent, origin, dims, anchor, sculptFn) : _origBone(
    bName, parent, origin, dims, anchor,
    (g, ...rest) => {
      const bn = String(bName || '');
      const primary = bonePrimaryFn(bn);
      if (g && Array.isArray(g.materialKeys)) {
        g.materialKeys = [primary];
        g._matIndexByKey = new Map([[primary, 1]]);
      }
      const out = sculptFn(g, ...rest);
      if (g && g.cells && typeof g._resolveMatId === 'function') {
        for (let i = 0; i < g.cells.length; i += 1) {
          const v = g.cells[i];
          if ((v >>> 24) !== 1) continue;
          const rgb = v & 0xFFFFFF;
          let mk = overrideFn ? overrideFn(bn, rgb) : null;
          if (!mk) {
            let bestDist = Infinity;
            mk = primary;
            const r = (rgb >> 16) & 255, gr = (rgb >> 8) & 255, b = rgb & 255;
            for (let j = 0; j < hexTable.length; j += 1) {
              const hx = hexTable[j][0];
              const dr = r - ((hx >> 16) & 255);
              const dg = gr - ((hx >> 8) & 255);
              const db = b - (hx & 255);
              const d = dr * dr + dg * dg + db * db;
              if (d < bestDist) {
                bestDist = d;
                mk = hexTable[j][1];
              }
            }
          }
          if (mk === 'eye_cornea' || mk === 'eyelid_skin') continue;
          if (mk && mk !== primary) {
            g.cells[i] = ((g._resolveMatId(mk) & 0xFF) << 24) | rgb;
          }
        }
      }
      return out;
    }
  );
  return rigObj;
}

/**
 * @file src/content/packs/monsters/mh_monster_ecology_parts/b6_p2_gale_crest_hawk.js
 * S5_PHASE2 Wave P2F28 Seat neon01:
 * `c6_mhe_gale_crest_hawk` (packId: `pack_c6_mh_monster_ecology_parts`)
 * 疾风冠鹰 / 青羽岚鹰 / Galecrest Azure Hawk.
 *
 * Creature V3.2 upgrades:
 * - Monster-Hunter-grade large wind-element raptor lofted continuously (`axialProfile` +
 *   `sculptor` + `loftSocketPlug`) from forked tail root through muscular pelvis, deep keeled
 *   raptor chest, upright curved neck, and fierce brow-ridged skull.
 * - Azure-cyan to iron-grey layered plumage, sweeping cyan-gold aero head crest, fierce hooked
 *   golden beak articulated via `oralSculpt` (`oral: mouth.meta`, `mouth.upper`, `mouth.lower`,
 *   `mouth.condyle`), and forked two-segment long tail plumes (`tail_0 -> tail_1`).
 * - Mandatory 4-segment folded raptor wings (`wing_{L,R}_{shoulder,inner,wrist,tip}`) with
 *   overlapping covert layers and slotted storm-slate/cyan primary pinions.
 * - Muscular feathered thighs, golden-scaled tarsi, and 4-toed obsidian raptor talons grounded
 *   strictly flush at `y = 0` on both LOD0 and LOD1, paired with `JointConstraints` and
 *   `motionFit` (`preset: 'avian'`).
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { IsekaiMonsterEcologyArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "bird_raptor",
  archetype: "avian_percher_and_raptor",
  intelligenceTier: "Low",
  dignityTier: "WildPredator",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#524438",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.2,
      eyeGlowHex: "#ffca42",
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
        -0.11,
        0.022,
        0.044
      ],
      "max": [
        -0.066,
        0.088,
        0.11
      ]
    },
    "center": [
      -0.088,
      0.055,
      0.077
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.022,
    "pupilShape": "Round",
    "irisHex": "#ffca42",
    "eyelidHex": 3685442,
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#ffca42",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.088,
        0.022,
        0.044
      ],
      "max": [
        0.132,
        0.088,
        0.11
      ]
    },
    "center": [
      0.11,
      0.055,
      0.077
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.022,
    "pupilShape": "Round",
    "irisHex": "#ffca42",
    "eyelidHex": 3685442,
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#ffca42",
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


export const ASSET_ID = 'c6_mhe_gale_crest_hawk';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c6_mh_monster_ecology_parts';
export const VOXEL_SIZE = 0.022;

const evenLo = (v) => Math.floor(v / 2) * 2;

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
  'roar',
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
      min: Object.freeze([-0.11, 0, 0.022]),
      max: Object.freeze([-0.066, 0.11, 0.132]),
    }),
    center: Object.freeze([-0.088, 0.055, 0.077]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.022,
    pupilShape: 'Round',
    irisHex: 0xf0b828,
    eyelidHex: 0x383c42,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.088, 0, 0.022]),
      max: Object.freeze([0.132, 0.11, 0.132]),
    }),
    center: Object.freeze([0.11, 0.055, 0.077]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.022,
    pupilShape: 'Round',
    irisHex: 0xf0b828,
    eyelidHex: 0x383c42,
    nocturnal: false,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;

export const MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  idle: 'guard',
  wingLag: 0.34,
  glideRatio: 0.42,
  strideHz: 1.95,
  sway: 0.045,
  bob: 0.022,
  headBob: 0.048,
  jawOpen: 0.44,
  tailLag: 0.38,
  crestLag: 0.24,
  windup: 0.28,
  strike: 0.14,
  recovery: 0.34,
  availableActions: AVAILABLE_ACTIONS,
  intelligenceTier: 'Low',
  attackStyle: 'raptor_talon_dive',
  emergentActions: Object.freeze(['preen', 'sun_bask', 'doze', 'sleep', 'flee_panic']),
  anatomicalPreset: 'avian',
  bendSign: -1,
  wingBind: 'spread',
  eyeProfile: EYE_PROFILE,
});

const HAWK_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.28, 0.32], ry: [-0.24, 0.24], rz: [-0.18, 0.18] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.46, 0.56], ry: [-0.52, 0.52], rz: [-0.26, 0.26], bend: 0.54 }),
  head: jointLimits('head', false, { rx: [-0.44, 0.52], ry: [-0.58, 0.58], rz: [-0.26, 0.26], bend: 0.52 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.46], ry: [0, 0], rz: [0, 0] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.38, 0.42], ry: [-0.32, 0.32], rz: [-0.2, 0.2], bend: 0.38 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.24, 0.24], ry: [-0.24, 0.24], rz: [-0.12, 0.12], bend: 0.26 }),
  wing_L_shoulder: jointLimits('wing_L_shoulder', false, { rx: [-0.52, 0.52], ry: [-0.54, 0.54], rz: [-1.18, 1.18] }),
  wing_R_shoulder: jointLimits('wing_R_shoulder', false, { rx: [-0.52, 0.52], ry: [-0.54, 0.54], rz: [-1.18, 1.18] }),
  wing_L_inner: jointLimits('wing_L_inner', false, { rx: [-0.4, 0.4], ry: [-0.5, 0.5], rz: [-0.94, 0.94] }),
  wing_R_inner: jointLimits('wing_R_inner', false, { rx: [-0.4, 0.4], ry: [-0.5, 0.5], rz: [-0.94, 0.94] }),
  wing_L_wrist: jointLimits('wing_L_wrist', false, { rx: [-0.36, 0.36], ry: [-0.56, 0.56], rz: [-0.88, 0.88] }),
  wing_R_wrist: jointLimits('wing_R_wrist', false, { rx: [-0.36, 0.36], ry: [-0.56, 0.56], rz: [-0.88, 0.88] }),
  wing_L_tip: jointLimits('wing_L_tip', false, { rx: [-0.32, 0.32], ry: [-0.5, 0.5], rz: [-0.74, 0.74] }),
  wing_R_tip: jointLimits('wing_R_tip', false, { rx: [-0.32, 0.32], ry: [-0.5, 0.5], rz: [-0.74, 0.74] }),
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'avian',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 2 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 2 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'beak_tip',
      bone: 'head',
      at: Object.freeze([0, -2 * VOXEL_SIZE, 13 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

const PAL = Object.freeze({
  // Azure-cyan to iron-grey wind-element raptor plumage
  plumeAzure: paint('feather', 0x2b7ea4),
  plumeGaleCyan: paint('feather', 0x4eb8d9),
  plumeIronGrey: paint('feather', 0x3c4a58),
  plumeStormSlate: paint('feather', 0x222f3c),
  breastSilver: paint('feather', 0xdde9f2),
  breastMist: paint('feather', 0xb4c8d8),
  // Flowing cyan-gold gale head crest
  crestCyan: paint('feather', 0x35cfe8),
  crestGold: paint('feather', 0xe8b840),
  crestTipGold: 0xf8df82,
  // Fierce hooked golden beak & brow
  beakGold: paint('scale', 0xe6ab2c),
  beakTip: paint('scale', 0x915c16),
  cereGold: 0xf2c850,
  browIron: 0x24313d,
  // Piercing amber raptor eyes
  eyeAmber: 0xffc629,
  eyePupil: 0x12151a,
  eyeGlint: 0xffffff,
  // Oral cavity
  throat: 0x381924,
  palate: 0x8a3d48,
  gum: 0x2e2420,
  tongue: 0xce6a72,
  // Feathered thighs, golden scaled tarsi & curved obsidian talons
  thighFeather: paint('feather', 0xc9d9e6),
  thighBar: paint('feather', 0x455869),
  scaleGold: paint('scale', 0xdca026),
  scaleShade: paint('scale', 0xa67118),
  talonObsidian: paint('ashlar', 0x1c1f25),
  talonRim: 0x3e4550,
});

function hash3(x, y, z) {
  const n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647);
  const m = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((m ^ (m >>> 16)) >>> 0) / 4294967295;
}

function evalColor(c, x, y, z, t = 0) {
  return typeof c === 'function' ? c(x, y, z, t) : c;
}

function shadeHawkBody(x, y, z, ny = 0) {
  const ax = Math.abs(x);
  const h = hash3(x, y, z);

  // Silver-white breast & belly with subtle raptor chevron barring
  if (ny < -0.18 || (z > 6 && ny < 0.08 && ax < 6.5)) {
    const barWave = Math.sin(z * 0.72 + ax * 0.45);
    if (barWave > 0.72 && y > 18 && z > -10 && z < 11) {
      return evalColor(PAL.plumeIronGrey, x, y, z);
    }
    return evalColor(ny < -0.5 ? PAL.breastMist : PAL.breastSilver, x, y, z);
  }

  // Dorsal mantle: iron-grey spine with azure-cyan flanks and gale-cyan feather rims
  if (ny > 0.42) {
    if (ax < 3.6 && h > 0.25) return evalColor(PAL.plumeIronGrey, x, y, z);
    if (((Math.round(z) & 3) === 0) && h > 0.55) return evalColor(PAL.plumeGaleCyan, x, y, z);
    return evalColor(PAL.plumeAzure, x, y, z);
  }

  return evalColor(h > 0.74 ? PAL.plumeGaleCyan : PAL.plumeAzure, x, y, z);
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

function fillCapsule(draw, a, b, rA, rB, shadeFn, steps = 16) {
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const cx = a[0] + (b[0] - a[0]) * t;
    const cy = a[1] + (b[1] - a[1]) * t;
    const cz = a[2] + (b[2] - a[2]) * t;
    const r = rA + (rB - rA) * t;
    fillEllipsoid(draw, cx, cy, cz, r, r, r, shadeFn);
  }
}

function paintFeatherBlade(draw, p0, p1, halfW, thick, shadeFn, steps = 14) {
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const cx = p0[0] + (p1[0] - p0[0]) * t;
    const cy = p0[1] + (p1[1] - p0[1]) * t;
    const cz = p0[2] + (p1[2] - p0[2]) * t;
    const taper = Math.sin(Math.min(1, t * 0.92 + 0.08) * Math.PI * 0.85);
    const w = Math.max(0.65, halfW * (0.42 + 0.58 * taper));
    const th = Math.max(0.55, thick * (1 - t * 0.35));
    fillEllipsoid(draw, cx, cy, cz, th, w, Math.max(1.0, w * 0.8), (x, y, z) =>
      evalColor(shadeFn, x, y, z, t)
    );
  }
}

function buildProfiles() {
  // Continuous raptor torso-neck profile from tail root (-20) to occiput (+21)
  const body = axialProfile([
    [-20, 21.0, 4.2, 3.6],
    [-14, 22.8, 7.6, 6.8],
    [-6, 25.5, 9.8, 9.0],
    [2, 28.5, 11.2, 10.6],
    [10, 32.5, 9.2, 9.2],
    [15, 37.5, 6.4, 6.4],
    [19, 43.0, 5.2, 5.2],
    [21, 46.5, 5.4, 5.4],
  ]);

  // Fierce raptor cranium tapering forward into hooked golden beak (z = 16..34)
  const head = axialProfile([
    [12, 44.0, 4.8, 4.6],
    [16, 46.0, 5.2, 5.0],
    [20, 47.4, 5.8, 5.4],
    [24, 47.2, 4.8, 4.6],
    [27, 46.6, 3.3, 3.2],
    [30, 46.0, 2.2, 2.3],
    [33, 45.2, 1.4, 1.7],
    [34, 44.5, 1.0, 1.3],
  ]);

  // Tail root profile (z = -31..-17)
  const tail = axialProfile([
    [-31, 18.8, 5.8, 1.4],
    [-26, 19.6, 5.6, 2.0],
    [-21, 20.6, 5.4, 2.9],
    [-17, 21.2, 5.2, 3.6],
    [-14, 21.8, 5.6, 4.2],
    [-10, 22.6, 6.2, 4.8],
  ]);

  return { body, head, tail };
}

export function buildGaleCrestHawkRig(assetId = ASSET_ID, ctx = {}) {
  const { body, head, tail } = buildProfiles();
  const lodLevel = ctx.lodLevel ?? 0;
  const vs = ctx.voxelSizeMeters ?? VOXEL_SIZE;

  // Fierce hooked golden raptor beak articulated via clean interior-only oral cavity
  const hinge = [0, 46, 22];
  const shadeHawkHead = (x, y, z, ny, nx) => {
    if (z >= 31) return evalColor(PAL.beakTip, x, y, z);
    if (z >= 26) return evalColor(PAL.beakGold, x, y, z);
    if (z >= 25 && y >= 46.8) return PAL.cereGold;
    if (y < 45.2 && z > 20) return evalColor(PAL.breastSilver, x, y, z);
    if (ny > 0.55) return evalColor(PAL.plumeIronGrey, x, y, z);
    if (z >= 21 && z <= 25 && y >= 45.4 && y <= 46.8 && Math.abs(nx) > 0.55) {
      return evalColor(PAL.crestGold, x, y, z);
    }
    return evalColor(PAL.plumeAzure, x, y, z);
  };
  const mouth = oralSculpt(head, {
    hinge,
    lip: (z) => 45.8 - 0.14 * Math.max(0, z - 24),
    tip: 33,
    baleen: false,
    skin: shadeHawkHead,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const plugTorsoPelvis = loftSocketPlug(body, -2, -1, 0.24, 2);
  const plugNeckTorso = loftSocketPlug(body, 13, -1, 0.3, 2);
  const plugHeadNeck = loftSocketPlug(head, 19, -1, 0.34, 2);
  const plugTailPelvis = loftSocketPlug(tail, -19, 1, 0.28, 2);

  const kernel = rig(assetId, vs, 'avian', ctx, {
    oral: { ...mouth.meta, back: 24, tip: 30 },
    limits: HAWK_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    lodStep: 2,
  });
  _semWrapRigBones(kernel, (b) => b === 'jaw' ? 'plaster' : ((b.startsWith('foot') || b.endsWith('_lower')) ? 'scale' : 'feather'), [[0x2b7ea4, 'feather'], [0x4eb8d9, 'feather'], [0x3c4a58, 'feather'], [0x222f3c, 'feather'], [0xdde9f2, 'feather'], [0xb4c8d8, 'feather'], [0x35cfe8, 'feather'], [0xe8b840, 'feather'], [0xf8df82, 'feather'], [0x24313d, 'feather'], [0xc9d9e6, 'feather'], [0x455869, 'feather'], [0xe6ab2c, 'plaster'], [0x915c16, 'plaster'], [0xf2c850, 'plaster'], [0x1c1f25, 'plaster'], [0x3e4550, 'plaster'], [0xdca026, 'scale'], [0xa67118, 'scale'], [0x381924, 'skin_living'], [0x8a3d48, 'skin_living'], [0x2e2420, 'skin_living'], [0xce6a72, 'skin_living']], null);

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
      rawPart(name, parent, pivot, lo, hi, (ops) => fn(ops, setMat));
    });

  // 1. Pelvis (posterior torso & rump)
  part('pelvis', 'root', [0, 24, -6], [-12, 14, -22], [12, 34, 5], (draw) => {
    draw.loft(body, -20, -1, shadeHawkBody);
    const [cy0, rx0, ry0] = body(-1);
    const capLen = 4;
    draw.loft((z) => {
      const t = Math.max(0, Math.min(1, (z - (-1)) / capLen));
      const k = Math.sqrt(Math.max(0, 1 - t * t)) * 0.94;
      return [cy0, rx0 * k, ry0 * k];
    }, 0, -1 + capLen, shadeHawkBody);
  });

  // 2. Torso (broad muscular raptor keel & shoulder girdle)
  part('torso', 'pelvis', [0, 28, 2], [-14, 16, plugTorsoPelvis.from], [14, 42, 16], (draw) => {
    plugTorsoPelvis.draw(draw.loft, evalColor(PAL.plumeAzure, 0, 28, -2));
    draw.loft(body, -2, 14, shadeHawkBody);

    // Muscular flight pectoral swell & shoulder mantle
    for (const s of [-1, 1]) {
      fillEllipsoid(draw, s * 6.5, 29.5, 4.5, 5.2, 5.8, 7.0, (x, y, z) =>
        y > 31 ? PAL.plumeIronGrey(x, y, z) : shadeHawkBody(x, y, z, 0.1)
      );
    }
    // Prominent sternal keel breast
    fillEllipsoid(draw, 0, 24.5, 6.5, 4.6, 4.2, 6.8, PAL.breastSilver);
  });

  // 3. Neck (upright muscular raptor neck with swept gale hackle ruff)
  part('neck_0', 'torso', [0, 36, 14], [-9, 28, plugNeckTorso.from], [9, 48, 23], (draw) => {
    plugNeckTorso.draw(draw.loft, evalColor(PAL.plumeAzure, 0, 34, 12));
    draw.loft(body, 12, 21, (x, y, z, ny) => {
      if (y < 38 && z > 13 && Math.abs(x) < 5) {
        return evalColor(PAL.breastSilver, x, y, z);
      }
      return shadeHawkBody(x, y, z, ny);
    });

    // Swept-back gale hackle collar feathers along the nape
    for (let i = -2; i <= 2; i++) {
      const ax = i * 2.2;
      paintFeatherBlade(
        draw,
        [ax, 42.5 - Math.abs(i) * 0.7, 14.5],
        [ax * 1.25, 36.5 - Math.abs(i) * 0.6, 9.0],
        1.4,
        1.0,
        (x, y, z, t) =>
          t > 0.65 ? PAL.plumeGaleCyan(x, y, z) : PAL.plumeAzure(x, y, z),
        10
      );
    }
  });

  // 4. Head (raptor cranium, overhanging iron brow, amber eyes, hooked golden beak & cyan-gold gale crest)
  partEye('head', 'neck_0', [0, 46, 20], [-11, 40, 4], [11, 62, 36], (draw, setMat) => {
    plugHeadNeck.draw(draw.loft, evalColor(PAL.plumeAzure, 0, 46, 19));
    draw.loft(head, 16, 33, (x, y, z, ny, nx) => {
      // Recessed orbital eye sockets
      if (Math.abs(x) >= 3 && (z - 23) ** 2 + (y - 48) ** 2 <= 2.2) return null;
      if (z >= 25 && y < 46) return null;
      if (z >= 26 && z <= 27 && Math.abs(x) <= 1 && y < 48) return null;
      return shadeHawkHead(x, y, z, ny, nx);
    });

    // Strictly enclosed interior throat bulkhead (z = 22..24) + interior-only vaulted palate (z = 26..27)
    for (let z = 22; z <= 24; z++) {
      for (let x = -2; x <= 2; x++) {
        for (let y = 44; y <= 48; y++) draw.point(x, y, z, mouth.meta.throat);
        draw.point(x, 43, z, evalColor(PAL.breastSilver, x, 43, z));
      }
      for (const sx of [-3, 3]) {
        for (let y = 44; y <= 48; y++) draw.point(sx, y, z, evalColor(PAL.plumeAzure, sx, y, z));
      }
    }
    for (let z = 26; z <= 27; z++) {
      draw.point(0, 48, z, mouth.meta.palate);
      draw.point(0, 49, z, evalColor(PAL.beakGold, 0, 49, z));
      for (const sx of [-1, 1]) draw.point(sx, 48, z, evalColor(PAL.beakGold, sx, 48, z));
      for (const sx of [-2, 2]) draw.point(sx, 46, z, evalColor(PAL.beakGold, sx, 46, z));
    }

    // Signature curved hooked raptor beak tip extending down past the upper maxilla
    fillCapsule(draw, [0, 46.2, 32.0], [0, 43.8, 34.6], 1.45, 0.85, PAL.beakTip, 10);
    fillCapsule(draw, [0, 44.0, 34.5], [0, 42.4, 34.0], 0.85, 0.55, PAL.beakTip, 6);

    // Fierce overhanging supraorbital brow ridges & piercing amber-gold raptor eyes
    for (const s of [-1, 1]) {
      fillCapsule(draw, [s * 4.0, 50.0, 25.0], [s * 5.2, 50.6, 20.4], 1.2, 1.1, PAL.browIron, 10);
      for (let x = Math.min(s * 4, s * 5); x <= Math.max(s * 4, s * 5); x++) {
        for (let y = 46; y <= 50; y++) {
          for (let z = 21; z <= 25; z++) {
            const isCore = y >= 47 && y <= 49 && z >= 22 && z <= 24;
            if (isCore) {
              const col = (Math.abs(x) === 5 && y === 49 && z === 24) ? PAL.eyeGlint
                : (Math.abs(x) === 5 && y === 48 && z === 23 ? PAL.eyePupil : PAL.eyeAmber);
              setMat(x, y, z, col, 'eye_cornea');
            } else if (y === 50 && z >= 22 && z <= 24) {
              setMat(x, y, z, PAL.browIron, 'eyelid_skin');
            }
          }
        }
      }
    }

    // Flowing cyan-gold gale head crest (central razor plume + twin sweeping lateral plumes)
    paintFeatherBlade(
      draw,
      [0, 51.0, 23.2],
      [0, 58.6, 7.6],
      2.3,
      1.2,
      (x, y, z, t) =>
        t > 0.72
          ? PAL.crestTipGold
          : t > 0.44
            ? PAL.crestGold(x, y, z)
            : PAL.crestCyan(x, y, z),
      16
    );
    for (const s of [-1, 1]) {
      paintFeatherBlade(
        draw,
        [s * 2.2, 50.6, 22.0],
        [s * 6.8, 56.8, 6.8],
        1.85,
        1.0,
        (x, y, z, t) =>
          t > 0.68
            ? PAL.crestTipGold
            : t > 0.36
              ? PAL.crestCyan(x, y, z)
              : PAL.plumeAzure(x, y, z),
        14
      );
      paintFeatherBlade(
        draw,
        [s * 3.8, 49.4, 20.5],
        [s * 8.6, 53.2, 9.2],
        1.4,
        0.9,
        (x, y, z, t) =>
          t > 0.58 ? PAL.crestGold(x, y, z) : PAL.plumeGaleCyan(x, y, z),
        12
      );
    }
  });

  // 5. Jaw (articulated lower raptor mandible with interior-only tongue)
  part('jaw', 'head', hinge, [-5, 41, 21], [5, 47, 33], (draw) => {
    draw.loft(head, 22, 32, (x, y, z, ny, nx) => {
      if (y >= 46) return null;
      if (z >= 26 && z <= 27 && Math.abs(x) <= 1 && y > 44) return null;
      return shadeHawkHead(x, y, z, ny, nx);
    });
    for (let z = 26; z <= 27; z++) {
      draw.point(0, 43, z, evalColor(PAL.beakGold, 0, 43, z));
      draw.point(0, 44, z, mouth.meta.tongue);
      for (const sx of [-1, 1]) draw.point(sx, 44, z, evalColor(PAL.beakGold, sx, 44, z));
      for (const sx of [-2, 2]) draw.point(sx, 46, z, evalColor(PAL.beakGold, sx, 46, z));
    }
    // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
    draw.rod([[-1.207, 46, 22, 1.25], [1.207, 46, 22, 1.25]], evalColor(PAL.breastSilver, 0, 46, 22));
  });

  // 6. Forked Long Tail Plumes (tail_0 -> tail_1)
  part('tail_0', 'pelvis', [0, 21, -19], [-11, 14, -33], [11, 27, plugTailPelvis.to ?? -16], (draw) => {
    plugTailPelvis.draw(draw.loft, evalColor(PAL.plumeIronGrey, 0, 21, -19));
    draw.loft(tail, -30, -18, (x, y, z) =>
      z < -26 ? evalColor(PAL.plumeIronGrey, x, y, z) : evalColor(PAL.plumeAzure, x, y, z)
    );
    for (const s of [-1, 1]) {
      paintFeatherBlade(
        draw,
        [s * 1.8, 20.6, -19.5],
        [s * 6.2, 18.8, -31.5],
        2.1,
        1.05,
        (x, y, z, t) =>
          t > 0.62 ? PAL.plumeIronGrey(x, y, z) : PAL.plumeAzure(x, y, z),
        12
      );
    }
  });

  part('tail_1', 'tail_0', [0, 19, -30], [-14, 10, -48], [14, 24, -22], (draw) => {
    draw.rod([[0, 19, -32, 3.8], [0, 19, -24, 3.4]], evalColor(PAL.plumeIronGrey, 0, 19, -30));
    // Long forked swallowtail gale streamers with golden tips
    for (const s of [-1, 1]) {
      paintFeatherBlade(
        draw,
        [s * 5.2, 18.8, -29.5],
        [s * 10.6, 15.6, -45.5],
        2.0,
        0.95,
        (x, y, z, t) =>
          t > 0.78
            ? PAL.crestGold(x, y, z)
            : t > 0.45
              ? PAL.plumeStormSlate(x, y, z)
              : PAL.plumeGaleCyan(x, y, z),
        14
      );
      paintFeatherBlade(
        draw,
        [s * 3.0, 19.0, -29.5],
        [s * 6.6, 16.6, -41.5],
        1.65,
        0.9,
        (x, y, z, t) =>
          t > 0.68 ? PAL.plumeStormSlate(x, y, z) : PAL.plumeAzure(x, y, z),
        12
      );
    }
  });

  // 7. Mandatory 4-Segment Folded Raptor Wings (wing_{L,R}_{shoulder,inner,wrist,tip})
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const xRange = (inner, outer) => (s < 0 ? [-outer, -inner] : [inner, outer]);

    // Segment 1: Shoulder covert cap & humeral joint
    const [sx0, sx1] = xRange(6, 17);
    part(`wing_${side}_shoulder`, 'torso', [s * 10, 32, 6], [sx0, 24, -2], [sx1, 38, 13], (draw) => {
      fillEllipsoid(draw, s * 11.0, 31.8, 5.5, 4.2, 4.8, 5.6, (x, y, z) =>
        y > 33 ? PAL.plumeIronGrey(x, y, z) : PAL.plumeAzure(x, y, z)
      );
      // Alula aero-fin edge at leading shoulder
      paintFeatherBlade(
        draw,
        [s * 12.2, 33.2, 9.2],
        [s * 14.4, 31.6, 1.5],
        1.8,
        1.1,
        (x, y, z, t) =>
          t > 0.5 ? PAL.crestGold(x, y, z) : PAL.plumeGaleCyan(x, y, z),
        10
      );
    });

    // Segment 2: Inner wing (broad layered secondary coverts sweeping along flanks)
    const [ix0, ix1] = xRange(10, 21);
    part(`wing_${side}_inner`, `wing_${side}_shoulder`, [s * 14, 31, 3], [ix0, 19, -14], [ix1, 36, 8], (draw) => {
      fillEllipsoid(draw, s * 15.2, 29.8, -2.0, 3.2, 5.6, 8.6, (x, y, z) => {
        if (y > 31.5) return PAL.plumeIronGrey(x, y, z);
        if (Math.abs(z + 2) < 2.2) return PAL.plumeGaleCyan(x, y, z);
        return PAL.plumeAzure(x, y, z);
      });
      for (let k = 0; k < 3; k++) {
        paintFeatherBlade(
          draw,
          [s * (15.4 + k * 0.4), 28.8 - k * 1.6, 2.5 - k * 2.2],
          [s * (16.4 + k * 0.5), 24.4 - k * 1.4, -12.0 - k * 0.6],
          2.0,
          1.05,
          (x, y, z, t) =>
            t > 0.65
              ? PAL.plumeStormSlate(x, y, z)
              : k === 0
                ? PAL.plumeGaleCyan(x, y, z)
                : PAL.plumeAzure(x, y, z),
          12
        );
      }
    });

    // Segment 3: Wrist (carpal bend & overlapping primary wing panel)
    const [wx0, wx1] = xRange(12, 23);
    part(`wing_${side}_wrist`, `wing_${side}_inner`, [s * 17, 29, -5], [wx0, 16, -24], [wx1, 33, -2], (draw) => {
      fillEllipsoid(draw, s * 17.5, 28.5, -7.0, 2.6, 4.0, 5.0, PAL.plumeIronGrey);
      for (let k = 0; k < 4; k++) {
        paintFeatherBlade(
          draw,
          [s * (17.2 + k * 0.35), 28.4 - k * 1.8, -5.5 - k * 1.2],
          [s * (16.6 + k * 0.45), 23.2 - k * 1.7, -22.0 - k * 0.5],
          1.9,
          0.95,
          (x, y, z, t) =>
            t > 0.6
              ? PAL.plumeStormSlate(x, y, z)
              : t > 0.3
                ? PAL.plumeIronGrey(x, y, z)
                : PAL.plumeGaleCyan(x, y, z),
          12
        );
      }
    });

    // Segment 4: Wing tip (slotted raptor primary pinions with gale-cyan outer vanes)
    const [tx0, tx1] = xRange(11, 24);
    part(`wing_${side}_tip`, `wing_${side}_wrist`, [s * 17, 25, -18], [tx0, 13, -35], [tx1, 30, -15], (draw) => {
      for (let k = 0; k < 4; k++) {
        paintFeatherBlade(
          draw,
          [s * (17.2 + k * 0.2), 26.2 - k * 1.9, -17.5 - k * 0.6],
          [s * (14.4 + k * 1.3), 21.8 - k * 2.1, -33.5 + k * 1.4],
          1.55,
          0.85,
          (x, y, z, t) =>
            t > 0.66
              ? PAL.plumeStormSlate(x, y, z)
              : k === 0 && t > 0.3
                ? PAL.crestGold(x, y, z)
                : PAL.plumeGaleCyan(x, y, z),
          12
        );
      }
    });
  }

  // 8. Strong Raptor Legs & Golden Talons (flush at y = 0 on both LOD0 and LOD1)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const px = evenLo(s * 6);

    // Feathered muscular thigh ("raptor trousers")
    part(`leg_${side}_upper`, 'pelvis', [px, 21, -4], [px - 5, 10, -10], [px + 5, 26, 3], (draw) => {
      fillCapsule(
        draw,
        [px, 22.0, -4.5],
        [px, 12.2, -1.5],
        4.2,
        2.6,
        (x, y, z) =>
          ((Math.round(y) & 3) === 0) ? PAL.thighBar(x, y, z) : PAL.thighFeather(x, y, z),
        14
      );
    });

    // Golden-scaled tarsus (shins)
    part(`leg_${side}_lower`, `leg_${side}_upper`, [px, 12, -1], [px - 4, 2, -7], [px + 4, 14, 2], (draw) => {
      fillCapsule(
        draw,
        [px, 12.0, -1.5],
        [px, 4.0, -3.0],
        2.1,
        1.7,
        (x, y, z) =>
          ((Math.round(y) & 1) === 0) ? PAL.scaleGold(x, y, z) : PAL.scaleShade(x, y, z),
        12
      );
    });

    // Raptor foot with 3 forward toes + 1 rear hallux, obsidian talons, strictly flush at y = 0
    part(`foot_${side}`, `leg_${side}_lower`, [px, 4, -3], [px - 6, 0, -11], [px + 6, 6, 7], (draw) => {
      // Plantar pad grounded cleanly at y = 0..2 (even coordinates for LOD1 step=2)
      for (let dx = -2; dx <= 2; dx++) {
        for (let dz = -4; dz <= -1; dz++) {
          draw.point(px + dx, 0, dz, evalColor(PAL.scaleShade, px + dx, 0, dz));
          draw.point(px + dx, 1, dz, evalColor(PAL.scaleGold, px + dx, 1, dz));
          draw.point(px + dx, 2, dz, evalColor(PAL.scaleGold, px + dx, 2, dz));
        }
      }
      fillEllipsoid(draw, px, 3.2, -2.8, 1.9, 1.4, 1.9, PAL.scaleGold);

      // 3 forward spreading raptor toes + curved obsidian claws grounded at y = 0
      const toeOffsets = [
        { dx: -2.8, dz: 6.2 },
        { dx: 0.0, dz: 7.4 },
        { dx: 2.8, dz: 6.2 },
      ];
      for (const toe of toeOffsets) {
        for (let i = 1; i <= 7; i++) {
          const t = i / 7;
          const tx = Math.round(px + toe.dx * t);
          const tz = Math.round(-2.0 + toe.dz * t);
          const isClaw = i >= 6;
          const col = isClaw ? evalColor(PAL.talonObsidian, tx, 0, tz) : evalColor(PAL.scaleGold, tx, 1, tz);
          draw.point(tx, 0, tz, col);
          draw.point(tx, 1, tz, isClaw ? PAL.talonRim : col);
          if (!isClaw && i <= 3) {
            draw.point(tx, 2, tz, evalColor(PAL.scaleGold, tx, 2, tz));
          }
        }
      }

      // Rear hallux grasping toe + curved talon grounded at y = 0
      for (let i = 1; i <= 6; i++) {
        const tz = -3 - i;
        const isClaw = i >= 5;
        const col = isClaw ? evalColor(PAL.talonObsidian, px, 0, tz) : evalColor(PAL.scaleGold, px, 1, tz);
        draw.point(px, 0, tz, col);
        draw.point(px, 1, tz, isClaw ? PAL.talonRim : col);
      }
    });
  }

  const handle = kernel.complete();
  if (ctx.scope?.onDispose) {
    const dispose = handle.dispose.bind(handle);
    const cancel = ctx.scope.onDispose(dispose);
    handle.dispose = () => {
      cancel?.();
      dispose();
    };
  }
  return Object.assign(handle, {
    oral: { ...mouth.meta, back: 24, tip: 30 },
    availableActions: AVAILABLE_ACTIONS,
    motionProfile: MOTION_PROFILE,
    motionFit: MOTION_FIT,
    lodLevel,
  });
}

function _w8aOrig_buildVisual(ctx = {}) {
  return buildGaleCrestHawkRig(ASSET_ID, ctx);
}

function _w8aOrig_createInstance(ctx = {}) {
  return buildGaleCrestHawkRig(ASSET_ID, ctx);
}

function _w8aOrig_build(ctx = {}) {
  return buildGaleCrestHawkRig(ASSET_ID, ctx);
}

const HAWK_ARCHETYPE_INSTANCE = new IsekaiMonsterEcologyArchetypeBase({
  id: ASSET_ID,
  name: '疾风冠鹰',
  nameEn: 'Galecrest Azure Hawk',
  lore: '借峡谷上升气流盘旋俯冲的大型风元素猛禽，青金色疾风羽冠能割裂风压，宽阔四段折叠双翼与金色猎鹰利爪兼具高速掠击与强风压制。',
  tags: [
    'monster',
    'ecology',
    'avian',
    'gale_crest_hawk',
    'aerial_predator',
    'winged',
  ],
  rigCategory: 'avian',
  sizeTier: 'large_beast',
  threatRank: 'C',
  habitatBiome: 'windswept_canyon_spires',
  breakableParts: ['azure_aero_crest', 'primary_wind_pinions', 'rudder_tail_fan'],
  weaknessDamageType: 'piercing_thunder',
  voxelSize: VOXEL_SIZE,
  buildRigFn(opts = {}) {
    return buildGaleCrestHawkRig(ASSET_ID, {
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

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  id: ASSET_ID,
  itemId: ITEM_ID,
  packId: PACK_ID,
  name: '疾风冠鹰',
  nameEn: 'Galecrest Azure Hawk',
  lore: '借峡谷上升气流盘旋俯冲的大型风元素猛禽，青金色疾风羽冠能割裂风压，宽阔四段折叠双翼与金色猎鹰利爪兼具高速掠击与强风压制。',
  category: 'creature',
  domain: 'monsters',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  worldSize: Object.freeze({ w: 1.06, h: 1.32, d: 1.8 }),
  tags: Object.freeze([
    'monster',
    'ecology',
    'avian',
    'gale_crest_hawk',
    'aerial_predator',
    'winged',
  ]),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 148,
    maxPrimitives: 210,
    sharedMaterialKeys: Object.freeze(['feather', 'scale', 'plaster', 'brass', 'emissive_rune']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'avian',
    sizeTier: 'large_beast',
    threatRank: 'C',
    habitatBiome: 'windswept_canyon_spires',
    breakableParts: Object.freeze(['azure_aero_crest', 'primary_wind_pinions', 'rudder_tail_fan']),
    weaknessDamageType: 'piercing_thunder',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'gale_crest_hawk',
  }),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT,
  polymorphicInstance: HAWK_ARCHETYPE_INSTANCE,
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
