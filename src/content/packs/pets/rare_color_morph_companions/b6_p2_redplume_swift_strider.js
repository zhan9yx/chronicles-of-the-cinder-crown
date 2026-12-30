/**
 * @file src/content/packs/pets/rare_color_morph_companions/b6_p2_redplume_swift_strider.js
 * S5_PHASE2 Wave P2F53 Seat neon01:
 * `c9_pet_redplume_swift_strider` (packId: `pack_c9_rare_color_morph_companions`)
 * 赤羽疾走禽 / Crimson-Plumed Swift Strider (Rare Redrock-Mesa Bipedal Riding Mount).
 *
 * Creature V3.2 upgrades:
 * - Tall athletic bipedal riding strider bird lofted continuously (`axialProfile` + `sculptor` +
 *   `loftSocketPlug`) with layered crimson-to-gold neck/back plumage, warm cream underbelly,
 *   sweeping fanned crimson-gold tail plumes (`tail_0 -> tail_1`), and tucked vestigial
 *   plumage wings (`wing_L`, `wing_R`).
 * - Woven rattan riding saddle with raised leather pommel/cantle, forest-green saddle cloth
 *   trim, hanging leather stirrup straps with steel stirrups, rear traveler's canteen, and
 *   leather neck rein collar.
 * - Sleek crested avian head (`head`) with swept-back golden crown plumes, emerald eyes, and
 *   hooked amber-to-chestnut runner beak articulated via `oralSculpt` (`oral: mouth.meta`,
 *   `mouth.upper`, `mouth.lower`).
 * - Muscular 3-segment bipedal avian running legs (`leg_{L,R}_upper -> leg_{L,R}_lower ->
 *   foot_{L,R}`) with grounded 3-toed dark running talons strictly flush at `y = 0` on both
 *   LOD0 and LOD1, wired to `JointConstraints` (`jointLimits`) and `motionFit`
 *   (`preset: 'humanoid'`).
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
  loftAnatomical,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { coatFlowRelief } from '../../../../core/creature_motion/AnatomicalSections.js';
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
  clade: "poultry_waterfowl_songbird",
  archetype: "avian_percher_and_raptor",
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
        -0.16,
        0.032,
        0.096
      ],
      "max": [
        -0.096,
        0.096,
        0.192
      ]
    },
    "center": [
      -0.128,
      0.064,
      0.144
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.032,
    "pupilShape": "Round",
    "irisHex": "#e8b638",
    "eyelidHex": "#b91c1c",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.128,
        0.032,
        0.096
      ],
      "max": [
        0.192,
        0.096,
        0.192
      ]
    },
    "center": [
      0.16,
      0.064,
      0.144
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.032,
    "pupilShape": "Round",
    "irisHex": "#e8b638",
    "eyelidHex": "#b91c1c",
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


export const ASSET_ID = 'c9_pet_redplume_swift_strider';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c9_rare_color_morph_companions';
export const VOXEL_SIZE = 0.032;

const evenLo = (v) => Math.floor(v / 2) * 2;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_bite',
  'attack_charge',
  'backstep',
  'roar',
  'hit_flinch',
  'stagger',
  'sleep',
  'special',
  'death',
]);

export const EYE_PROFILE = Object.freeze({ pupilShape: 'Round', nocturnalDilate: false, nightGlow: 0.24, moodTint: Object.freeze([0.04, 0.56, 0.42]) });
const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.16, 0.032, 0.096], max: [-0.096, 0.096, 0.192] }, center: [-0.128, 0.064, 0.144], facing: [-1, 0, 0], voxelSize: 0.032, pupilShape: 'Round', irisHex: '#065f46', eyelidHex: '#b91c1c', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.128, 0.032, 0.096], max: [0.192, 0.096, 0.192] }, center: [0.16, 0.064, 0.144], facing: [1, 0, 0], voxelSize: 0.032, pupilShape: 'Round', irisHex: '#065f46', eyelidHex: '#b91c1c', nocturnal: false },
]);

function partMatOptB(boneFn, name, parent, pivot, lo, hi, draw, safeRodOffset = false) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  boneFn(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const point = (x, y, z, color, mat) => {
      const ix = Math.round(x) - a, iy = Math.round(y) - b, iz = Math.round(z) - c;
      if (ix < 0 || iy < 0 || iz < 0 || ix >= dims[0] || iy >= dims[1] || iz >= dims[2]) return;
      if (mat) g.set(ix, iy, iz, color, mat);
      else g.set(ix, iy, iz, color);
    };
    const clear = (x, y, z) => {
      const ix = Math.round(x) - a, iy = Math.round(y) - b, iz = Math.round(z) - c;
      if (ix < 0 || iy < 0 || iz < 0 || ix >= dims[0] || iy >= dims[1] || iz >= dims[2]) return;
      g.clear(ix, iy, iz);
    };
    const rod = (nodes, color) => {
      const colFn = safeRodOffset && typeof color === 'function'
        ? (x, y, z) => color(x + a, y + b, z + c)
        : color;
      g.sculptTaperedSpine(
        nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
        { color: colFn, stepsPerSeg: 44 }
      );
    };
    function loft(profile, start, end, shade) {
      for (let z = start; z <= end; z++) {
        const [cy, rx, ry] = profile(z);
        for (let x = -Math.floor(rx); x <= rx; x++) {
          const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
          for (let y = Math.ceil(cy - dy); y <= cy + dy; y++) {
            const color = shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
            if (color != null) point(x, y, z, color);
          }
        }
      }
    }
    draw({ point, clear, rod, loft, g });
  });
}

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'avian',
  wingBind: 'folded',
  attackStyle: 'beak_peck_spur',
  intelligenceTier: 'Low',
  emergentActions: Object.freeze(['doze', 'sleep', 'preen', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  idle: 'guard',
  strideHz: 1.95,
  sway: 0.044,
  bob: 0.032,
  headBob: 0.055,
  jawOpen: 0.44,
  tailLag: 0.48,
  crestLag: 0.24,
  breathHz: 0.56,
  breath: 0.014,
  curiosity: 0.42,
  windup: 0.24,
  strike: 0.11,
  recovery: 0.28,
  availableActions: AVAILABLE_ACTIONS,
});

const STRIDER_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.24, 0.3], ry: [-0.24, 0.24], rz: [-0.16, 0.16] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.46, 0.54], ry: [-0.52, 0.52], rz: [-0.24, 0.24], bend: 0.48 }),
  head: jointLimits('head', false, { rx: [-0.42, 0.48], ry: [-0.56, 0.56], rz: [-0.24, 0.24], bend: 0.46 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.44], ry: [0, 0], rz: [0, 0] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.3, 0.34], ry: [-0.4, 0.4], rz: [-0.16, 0.16], bend: 0.36 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.34, 0.38], ry: [-0.46, 0.46], rz: [-0.18, 0.18], bend: 0.42 }),
  wing_L: jointLimits('wing_L', false, { rx: [-0.36, 0.36], ry: [-0.42, 0.42], rz: [-0.65, 0.35] }),
  wing_R: jointLimits('wing_R', false, { rx: [-0.36, 0.36], ry: [-0.42, 0.42], rz: [-0.35, 0.65] }),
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
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -1 * VOXEL_SIZE, 14 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

// Grounded in official rareMountSpecs.js (c9_pet_redplume_swift_strider)
const PAL = Object.freeze({
  // Layered crimson-to-gold desert strider plumage
  plumeDeep: paint('scale', 0x7f1d1d),
  plumeWine: paint('scale', 0x991b1b),
  plumeCrimson: paint('scale', 0xb91c1c),
  plumeScarlet: paint('scale', 0xdc2626),
  plumeFlame: paint('scale', 0xea580c),
  plumeAmber: paint('scale', 0xf59e0b),
  plumeGold: paint('scale', 0xfbbf24),
  plumeSun: paint('glaze', 0xfacc15),
  plumeTip: 0xfef08a,
  bellyCream: paint('scale', 0xfef3c7),
  // Scaled running legs, beak & dark talons
  shinOchre: paint('scale', 0xd97706),
  shinGold: paint('scale', 0xf49d0c),
  beakTip: 0x451a03,
  talonDark: paint('ashlar', 0x27272a),
  talonEdge: 0x52525b,
  // Emerald eyes & oral cavity
  eyeEmerald: 0x065f46,
  eyeGlint: 0xfef9c3,
  throat: 0x461b04,
  palate: 0x9a3412,
  gum: 0x2e2420,
  tongue: 0xfb923c,
  // Woven rattan riding saddle, leather reins, steppe-green blanket & steel stirrups
  rattanMid: paint('ashlar', 0xb45309),
  rattanLight: paint('thatch', 0xd87607),
  leatherDark: paint('ashlar', 0x78350f),
  blanketGreen: paint('scale', 0x15803d),
  canteenGreen: paint('ashlar', 0x166534),
  stirrupSteel: 0xe2e8f0,
});

function evalColor(c, x, y, z, t = 0) {
  return typeof c === 'function' ? c(x, y, z, t) : c;
}

function shadeStriderPlume(x, y, z, ny = 0) {
  if (ny < -0.45) return evalColor(PAL.bellyCream, x, y, z);
  const rz = Math.round(z);
  const ax = Math.abs(Math.round(x));
  // Deep crimson dorsal ridge
  if (ny > 0.56 && ax <= 3) {
    return evalColor(((rz & 2) === 0) ? PAL.plumeDeep : PAL.plumeWine, x, y, z);
  }
  // Golden-amber flank accent feathers
  if (ax >= 6 && ((rz % 3) + 3) % 3 === 0) {
    return evalColor(PAL.plumeGold, x, y, z);
  }
  // Layered crimson-to-flame gradient
  if (ny > 0.18) return evalColor(((rz & 1) === 0) ? PAL.plumeScarlet : PAL.plumeCrimson, x, y, z);
  return evalColor(PAL.plumeFlame, x, y, z);
}

function shadeStriderHead(x, y, z, ny = 0) {
  if (z >= 33) return PAL.beakTip;
  if (z >= 27) return evalColor(PAL.plumeAmber, x, y, z);
  if (ny < -0.28) return evalColor(PAL.plumeFlame, x, y, z);
  return evalColor(ny > 0.3 ? PAL.plumeCrimson : PAL.plumeScarlet, x, y, z);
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

function fillCapsule(draw, a, b, rA, rB, shadeFn, steps = 12) {
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const cx = a[0] + (b[0] - a[0]) * t;
    const cy = a[1] + (b[1] - a[1]) * t;
    const cz = a[2] + (b[2] - a[2]) * t;
    const r = rA + (rB - rA) * t;
    fillEllipsoid(draw, cx, cy, cz, r, r, r, (x, y, z) => evalColor(shadeFn, x, y, z, t));
  }
}

function buildProfiles() {
  // Athletic streamlined runner body (z = -16..+16, strictly ascending)
  const body = axialProfile([
    [-16, 28.0, 5.2, 4.8],
    [-8, 29.2, 8.6, 7.6],
    [0, 30.0, 9.6, 8.4],
    [8, 31.2, 8.8, 7.8],
    [16, 33.4, 6.2, 5.8],
  ]);

  // Tall S-curved runner neck & crested avian beak head (z = 10..36, strictly ascending)
  const head = axialProfile([
    [10, 33.8, 5.4, 5.0],
    [14, 39.5, 4.2, 4.0],
    [18, 46.5, 3.8, 3.8],
    [22, 51.8, 4.8, 4.6],
    [27, 51.4, 3.4, 3.2],
    [32, 50.4, 2.2, 2.2],
    [36, 49.4, 1.3, 1.4],
  ]);

  // Sweeping crimson-gold fanned tail plumes (z = -38..-10, strictly ascending)
  const tail = axialProfile([
    [-38, 34.5, 5.8, 2.0],
    [-28, 32.0, 6.4, 2.6],
    [-18, 29.2, 5.4, 4.2],
    [-10, 28.4, 6.6, 5.4],
  ]);

  return { body, head, tail };
}

function buildRedplumeSwiftStriderRig(assetId, options = {}) {
  const {
    lodLevel = 0,
    motionProfile = MOTION_PROFILE,
    availableActions = AVAILABLE_ACTIONS,
    motionFit = MOTION_FIT,
  } = options;

  const { body, head, tail } = buildProfiles();

  const mouth = oralSculpt(head, {
    hinge: [0, 50.6, 25.0],
    lip: (z) => 50.6 - (z - 25.0) * 0.1,
    tip: 35.4,
    baleen: false,
    skin: (x, y, z, v) => shadeStriderHead(x, y, z, v),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const kernel = rig(
    assetId,
    VOXEL_SIZE,
    'biped',
    { ...options, lodLevel },
    {
      oral: { ...mouth.meta, back: 25, tip: 31 },
      limits: STRIDER_JOINT_LIMITS,
      motionFit,
      motionProfile,
      availableActions,
      lodStep: 2,
      solve(n, t, clip) {
        const isSprint = clip === 'run' || clip === 'attack_charge' || clip === 'special';
        const isAlert = clip === 'attack' || clip === 'roar';
        // Tucked vestigial plumage wings flaring for balance during high-speed sprints & feints
        if (n.name === 'wing_L' || n.name === 'wing_R') {
          const s = n.name === 'wing_L' ? 1 : -1;
          const flare = isSprint ? 0.36 + 0.16 * Math.sin(t * 9.0) : isAlert ? 0.44 * Math.sin(t * 7.0) : 0.06 * Math.sin(t * 2.4);
          n.rotation.z = s * flare;
          n.rotation.y = s * (isSprint ? 0.14 : 0.04);
        }
        // Flowing fanned tail plume counterbalance
        if (n.name === 'tail_0') {
          n.rotation.x += (isSprint ? 0.12 : 0.05) * Math.sin(t * 4.2);
        } else if (n.name === 'tail_1') {
          n.rotation.x += (isSprint ? 0.18 : 0.07) * Math.sin(t * 4.2 - 0.5);
        }
      },
    }
  );

const _w14ResolveMat_LUT = [
  [127, 29, 29, 'feather', null],
  [153, 27, 27, 'feather', null],
  [185, 28, 28, 'feather', null],
  [220, 38, 38, 'feather', null],
  [234, 88, 12, 'feather', null],
  [245, 158, 11, 'feather', null],
  [251, 191, 36, 'feather', null],
  [250, 204, 21, 'feather', null],
  [254, 240, 138, 'feather', null],
  [254, 243, 199, 'feather', null],
  [217, 119, 6, 'scale', null],
  [244, 157, 12, 'scale', null],
  [69, 26, 3, 'plaster', null],
  [39, 39, 42, 'plaster', null],
  [82, 82, 91, 'plaster', null],
  [70, 27, 4, 'skin_living', null],
  [154, 52, 18, 'skin_living', null],
  [46, 36, 32, 'skin_living', null],
  [251, 146, 60, 'skin_living', null],
  [180, 83, 9, 'thatch', null],
  [216, 118, 7, 'thatch', null],
  [120, 53, 15, 'fur', null],
  [21, 128, 61, 'fabric', null],
  [22, 101, 52, 'metal', null],
  [226, 232, 240, 'forged_metal', null],
];
function _w14ResolveMat(bn, r, g, b, fallback) {
  let bestD = 1e9, bestM = fallback;
  for (let i = 0; i < _w14ResolveMat_LUT.length; i++) {
    const e = _w14ResolveMat_LUT[i];
    if (e[4] && !e[4].test(bn)) continue;
    const dr = r - e[0], dg = g - e[1], db = b - e[2];
    const d = dr * dr + dg * dg + db * db;
    if (d < bestD) { bestD = d; bestM = e[3]; if (d === 0) break; }
  }
  return bestM;
}
  _i6w14WrapRigMaterials(kernel, 'feather', (bn, p) => _w14ResolveMat(bn, p.r, p.g, p.b, 'feather'));
  const part = sculptor(kernel);

  // 1. Feathered athletic runner haunches (`pelvis`, z = -16..0) + strapped green traveler's canteen
  const STRIDER_RELIEF = (x, y, z) => coatFlowRelief(x, y, z, 0.45, 0.15, 113);
  const STRIDER_LANDMARKS = [
    { mirror: true, x: 6.5, y: 29.0, z: -5, rx: 4.5, ry: 5.5, rz: 6.0, weight: 0.78 }, // muscular strider thighs
    { mirror: false, x: 0, y: 21.5, z: 9, rx: 4.5, ry: 4.0, rz: 7.0, weight: 0.70 },  // deep avian keel breast
    { mirror: false, x: 0, y: 38.0, z: 4, rx: 4.0, ry: 2.5, rz: 6.5, weight: 0.42 },  // dorsal saddle arch
  ];
  part('pelvis', 'root', [0, 29, -6], [-13, 19, -18], [13, 43, 4], (draw) => {
    loftAnatomical(draw.point, body, -16, 0, (x, y, z, ny) => shadeStriderPlume(x, y, z, ny), { relief: STRIDER_RELIEF, landmarks: STRIDER_LANDMARKS, maxReliefPad: 2.0 });
  });

  // 2. Sweeping fanned crimson-to-gold tail plumes (`tail_0` -> `tail_1`)
  const tail0Plug = loftSocketPlug(tail, -16, 1, 0.34, 2);
  part('tail_0', 'pelvis', [0, 29, -16], [-10, 22, -30], [10, 40, -12], (draw) => {
    draw.loft(tail, -28, -16, (x, y, z, ny) =>
      ny > 0.2 ? evalColor(PAL.plumeScarlet, x, y, z) : evalColor(PAL.plumeWine, x, y, z)
    );
    tail0Plug.draw(draw.loft, (x, y, z, ny) => shadeStriderPlume(x, y, z, ny));
  });

  const tail1Plug = loftSocketPlug(tail, -28, 1, 0.36, 2);
  part('tail_1', 'tail_0', [0, 32, -28], [-12, 26, -42], [12, 44, -24], (draw) => {
    draw.loft(tail, -38, -28, (x, y, z) =>
      z <= -35
        ? PAL.plumeTip
        : z <= -32
          ? evalColor(PAL.plumeGold, x, y, z)
          : evalColor(PAL.plumeScarlet, x, y, z)
    );
    tail1Plug.draw(draw.loft, (x, y, z, ny) => shadeStriderPlume(x, y, z, ny));
    // Individual sweeping tail plume quills flaring into golden tips
    for (const sx of [-7, -3, 0, 3, 7]) {
      fillCapsule(
        draw,
        [sx * 0.7, 34.5, -34.0],
        [sx * 1.4, 38.8, -41.0],
        1.1,
        0.65,
        (x, y, z, t) => (t > 0.6 ? PAL.plumeTip : PAL.plumeSun(x, y, z)),
        6
      );
    }
  });

  // 3. Streamlined bare torso (`torso`, z = 0..16) ready for decoupled swappable saddles
  const torsoPlug = loftSocketPlug(body, 0, -1, 0.3, 2);
  part('torso', 'pelvis', [0, 30, 0], [-15, 15, -4], [15, 45, 18], (draw) => {
    loftAnatomical(draw.point, body, 0, 16, (x, y, z, ny) => shadeStriderPlume(x, y, z, ny), { relief: STRIDER_RELIEF, landmarks: STRIDER_LANDMARKS, maxReliefPad: 2.0 });
    torsoPlug.draw(draw.loft, (x, y, z, ny) => shadeStriderPlume(x, y, z, ny));
  });

  // 4. Tucked athletic vestigial plumage wings (`wing_L`, `wing_R` on `torso`)
  for (const [side, sx] of [
    ['L', 1],
    ['R', -1],
  ]) {
    const pRoot = [sx * 9, 32, 9];
    const pMid = [sx * 12, 29, 0];
    const pTip = [sx * 10, 24, -10];
    part(
      `wing_${side}`,
      'torso',
      pRoot,
      [evenLo(Math.min(pRoot[0], pMid[0]) - 3), evenLo(20), evenLo(-13)],
      [Math.ceil(Math.max(pRoot[0], pMid[0]) + 3), 37, 13],
      (draw) => {
        fillCapsule(draw, pRoot, pMid, 2.8, 2.4, PAL.plumeCrimson, 8);
        fillCapsule(draw, pMid, pTip, 2.2, 1.3, PAL.plumeScarlet, 8);
        // Layered crimson-to-gold wing pinion feathers
        for (let i = 0; i <= 10; i++) {
          const t = i / 10;
          const wx = Math.round(pRoot[0] + (pTip[0] - pRoot[0]) * t + sx * 1.4);
          const wy = Math.round(pRoot[1] + (pTip[1] - pRoot[1]) * t);
          const wz = Math.round(pRoot[2] + (pTip[2] - pRoot[2]) * t);
          for (let dy = 0; dy <= 5; dy++) {
            const col =
              dy >= 4
                ? PAL.plumeSun(wx, wy - dy, wz)
                : dy >= 2
                  ? PAL.plumeAmber(wx, wy - dy, wz)
                  : PAL.plumeCrimson(wx, wy - dy, wz);
            draw.point(wx, wy - dy, wz, col);
            draw.point(wx - sx, wy - dy, wz, PAL.plumeWine(wx - sx, wy - dy, wz));
          }
        }
      }
    );
  }

  // 5. Tall S-curved runner neck (`neck_0`, z = 12..21) with crimson-gold hackles & leather rein collar
  const neckPlug = loftSocketPlug(head, 13, -1, 0.32, 2);
  part('neck_0', 'torso', [0, 34, 13], [-9, 28, 9], [9, 54, 24], (draw) => {
    loftAnatomical(draw.point, head, 12, 22, (x, y, z, ny) => {
      const t = (y - 34) / 18;
      if (ny > 0.35) return evalColor(t > 0.55 ? PAL.plumeGold : PAL.plumeScarlet, x, y, z);
      return evalColor(t > 0.5 ? PAL.plumeFlame : PAL.plumeCrimson, x, y, z);
    }, { relief: STRIDER_RELIEF, maxReliefPad: 1.5 });
    neckPlug.draw(draw.loft, (x, y, z, ny) => shadeStriderPlume(x, y, z, ny));

    // Layered crimson-to-gold dorsal neck hackle plumes
    for (let i = 0; i < 4; i++) {
      const hy = 38 + i * 3.2;
      const hz = 13.5 + i * 1.6;
      fillCapsule(
        draw,
        [0, hy, hz - 2.0],
        [0, hy + 2.6, hz - 6.0],
        1.4,
        0.7,
        (x, y, z, t) => (t > 0.55 ? PAL.plumeSun(x, y, z) : PAL.plumeCrimson(x, y, z)),
        6
      );
    }
  });

  // 6. Crested avian strider head (`head`, z = 20..36) with golden crown crest & emerald eyes
  const headPlug = loftSocketPlug(head, 21, -1, 0.3, 2);
  partMatOptB(kernel.bone, 'head', 'neck_0', [0, 51, 21], [-8, 44, 16], [8, 64, 38], (draw) => {
    draw.loft(head, 20, 36, (x, y, z, v) => {
      if (z >= 26 && y < 51) return null;
      return shadeStriderHead(x, y, z, v);
    });
    headPlug.draw(draw.loft, (x, y, z, ny) => shadeStriderHead(x, y, z, ny));
    // Strictly enclosed interior throat bulkhead (z = 23..25) + interior-only vaulted palate (z = 27..28)
    for (let z = 23; z <= 25; z++) {
      for (let x = -2; x <= 2; x++) {
        for (let y = 49; y <= 53; y++) draw.point(x, y, z, mouth.meta.throat);
        draw.point(x, 48, z, shadeStriderHead(x, 48, z, -0.5));
      }
      for (const sx of [-3, 3]) {
        for (let y = 49; y <= 53; y++) draw.point(sx, y, z, shadeStriderHead(sx, y, z, 0));
      }
    }
    for (let z = 27; z <= 28; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const yRoof = ax <= 1 ? 53 : 51;
        for (let y = 46; y < yRoof; y++) draw.clear(x, y, z);
        draw.point(x, yRoof, z, ax === 0 ? PAL.palate : shadeStriderHead(x, yRoof, z, 0.3));
      }
      draw.point(0, 54, z, shadeStriderHead(0, 54, z, 0.8));
    }

    // Swept-back golden crown crest plumes
    for (const sx of [-1.8, 0, 1.8]) {
      fillCapsule(
        draw,
        [sx, 55.2, 22.5],
        [sx * 1.4, 61.8, 14.5],
        1.4,
        0.65,
        (x, y, z, t) => (t > 0.6 ? PAL.plumeTip : PAL.plumeSun(x, y, z)),
        8
      );
    }

    // Option B locked living strider eyes at exact original coordinates (sx*4..5, y=52..54, z=24..26)
    for (const sx of [-1, 1]) {
      for (let dz = 24; dz <= 26; dz++) {
        for (let dy = 52; dy <= 54; dy++) {
          draw.clear(sx * 5, dy, dz);
          draw.clear(sx * 6, dy, dz);
        }
      }
      for (let dz = 24; dz <= 26; dz++) {
        for (let dy = 52; dy <= 53; dy++) {
          draw.point(sx * 3, dy, dz, 0x04241c);
          const isGlint = dy === 53 && dz === 25;
          const isPupil = dy === 52 && dz === 25;
          const col = isGlint ? PAL.eyeGlint : isPupil ? 0x041812 : PAL.eyeEmerald;
          draw.point(sx * 4, dy, dz, col, 'eye_cornea');
        }
        draw.point(sx * 4, 54, dz, 0xb91c1c, 'eyelid_skin');
        draw.point(sx * 5, 54, dz, 0xb91c1c, 'eyelid_skin');
        draw.point(sx * 4, 55, dz, 0x991b1b, 'eyelid_skin');
      }
    }
  });

  // 7. Articulated lower runner beak (`jaw` with interior-only tongue, reinforced amber lower beak for LOD1)
  partMatOptB(kernel.bone, 'jaw', 'head', [0, 51, 23], [-5, 45, 22], [5, 52, 36], (draw) => {
    for (let z = 23; z <= 25; z++) {
      for (let x = -1; x <= 1; x++) {
        for (let y = 49; y <= 51; y++) draw.point(x, y, z, evalColor(PAL.plumeCrimson, x, y, z));
      }
    }
    draw.loft(head, 24, 35, (x, y, z, v) => (y >= 51 ? null : shadeStriderHead(x, y, z, v)));
    fillCapsule(
      draw,
      [0, 48.2, 26.0],
      [0, 47.6, 34.4],
      1.8,
      0.95,
      (x, y, z, t) => (t > 0.7 ? PAL.beakTip : PAL.plumeAmber(x, y, z)),
      8
    );
    for (let z = 27; z <= 28; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const yTop = ax <= 1 ? 49 : 51;
        for (let y = yTop + 1; y <= 52; y++) draw.clear(x, y, z);
        if (ax === 0) {
          draw.point(0, 48, z, shadeStriderHead(0, 48, z, -0.5));
          draw.point(0, 49, z, PAL.tongue);
        } else {
          draw.point(x, yTop, z, shadeStriderHead(x, yTop, z, 0));
          if (ax === 2) draw.point(x, 50, z, shadeStriderHead(x, 50, z, 0));
        }
      }
    }
  });

  // 8. Powerful bipedal avian running legs (`leg_{L,R}_upper -> leg_{L,R}_lower -> foot_{L,R}`)
  //    Strictly flush at y = 0 on both LOD0 and LOD1
  for (const [key, sx] of [
    ['L', 1],
    ['R', -1],
  ]) {
    const pHip = [sx * 7, 26, -1];
    const pKnee = [sx * 8, 15, -5];
    const pAnkle = [sx * 7, 4, 0];

    part(
      `leg_${key}_upper`,
      'pelvis',
      pHip,
      [evenLo(Math.min(pHip[0], pKnee[0]) - 5), evenLo(10), evenLo(-10)],
      [Math.ceil(Math.max(pHip[0], pKnee[0]) + 5), 31, 5],
      (draw) => {
        // Muscular crimson-feathered drumstick thigh
        fillCapsule(draw, pHip, pKnee, 4.2, 2.8, (x, y, z, t) =>
          t > 0.72 ? PAL.shinGold(x, y, z) : PAL.plumeCrimson(x, y, z), 10);
      }
    );

    part(
      `leg_${key}_lower`,
      `leg_${key}_upper`,
      pKnee,
      [evenLo(Math.min(pKnee[0], pAnkle[0]) - 4), evenLo(2), evenLo(-9)],
      [Math.ceil(Math.max(pKnee[0], pAnkle[0]) + 4), 19, 4],
      (draw) => {
        // Scaled amber-gold avian tarsometatarsus shin
        fillCapsule(draw, pKnee, pAnkle, 2.4, 2.0, (x, y, z) =>
          ((Math.round(y) & 1) === 0) ? PAL.shinGold(x, y, z) : PAL.shinOchre(x, y, z), 10);
      }
    );

    part(
      `foot_${key}`,
      `leg_${key}_lower`,
      pAnkle,
      [evenLo(pAnkle[0] - 5), 0, evenLo(-6)],
      [Math.ceil(pAnkle[0] + 5), 7, 10],
      (draw) => {
        fillCapsule(draw, pAnkle, [pAnkle[0], 1.5, 1.5], 2.1, 1.9, PAL.shinOchre, 6);
        // Three forward running toes + rear spur strictly flush at y = 0 and y = 1 (LOD0 & LOD1)
        for (const [dx, dz] of [
          [-2.6, 7.2],
          [0, 8.6],
          [2.6, 7.2],
        ]) {
          fillCapsule(
            draw,
            [pAnkle[0] + dx * 0.3, 1.5, 1.5],
            [pAnkle[0] + dx, 1.0, dz],
            1.2,
            0.85,
            (x, y, z, t) => (t > 0.62 ? PAL.talonDark(x, y, z) : PAL.shinOchre(x, y, z)),
            6
          );
          const fx = Math.round(pAnkle[0] + dx);
          const fz = Math.round(dz);
          for (let ox = -1; ox <= 1; ox++) {
            for (let oz = -1; oz <= 1; oz++) {
              draw.point(fx + ox, 0, fz + oz, PAL.talonDark(fx + ox, 0, fz + oz));
              draw.point(fx + ox, 1, fz + oz, PAL.talonEdge);
            }
          }
        }
        // Rear balancing hallux spur flush at y = 0..1
        fillCapsule(draw, [pAnkle[0], 1.6, -1.0], [pAnkle[0], 1.0, -4.5], 1.1, 0.8, PAL.talonDark, 5);
        for (let ox = -1; ox <= 1; ox++) {
          draw.point(pAnkle[0] + ox, 0, -4, PAL.talonDark(pAnkle[0] + ox, 0, -4));
          draw.point(pAnkle[0] + ox, 1, -4, PAL.talonEdge);
        }
      }
    );
  }

  return kernel.complete();
}

function _w7b_orig_buildVisual(ctx = {}) {
  return buildRedplumeSwiftStriderRig(ASSET_ID, {
    ...ctx,
    lodLevel: ctx.lodLevel ?? ctx.lod ?? (ctx.quality === 'low' ? 1 : 0),
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
  });
}

function _w7b_orig_createInstance(ctx = {}) {
  return new IsekaiMonsterEcologyArchetypeBase({
    ...ASSET_ENTRY,
    ...ctx,
    buildVisual,
  });
}

function _w7b_orig_build(ctx = {}) {
  return buildVisual(ctx);
}

const REDPLUME_SWIFT_STRIDER_ARCHETYPE_INSTANCE = new IsekaiMonsterEcologyArchetypeBase({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '赤羽疾走禽',
  nameEn: 'Crimson-Plumed Swift Strider',
  category: 'creature',
  rigCategory: 'biped',
  sizeTier: 'large_beast',
  companionRole: 'mount',
  habitatMedium: 'land',
  dietType: 'omnivore',
  voxelSizeMeters: VOXEL_SIZE,
  craftTier: MASTER,
  contractVersion: CONTRACT_VERSION,
  coordinateSystem: CANONICAL_COORDINATES,
  units: CANONICAL_UNITS,
});

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  id: ASSET_ID,
  packId: PACK_ID,
  companionRole: 'mount',
  name: '赤羽疾走禽',
  nameEn: 'Crimson-Plumed Swift Strider',
  lore: '栖息于暖风红土台地的异色大型走禽，颈背层叠赤金渐变硬羽，双足健硕善跨沟壑，配轻巧藤编骑鞍与皮缰。',
  category: 'creature',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  rigCategory: 'biped',
  sizeTier: 'large_beast',
  saddleOffset: Object.freeze([0, 1.14, -0.04]),
  habitatMedium: 'land',
  dietType: 'omnivore',
  gaitStyle: 'perch_glide_hop',
  specialtyType: 'combat_feint_distract',
  voxelSizeMeters: VOXEL_SIZE,
  craftTier: MASTER,
  contractVersion: CONTRACT_VERSION,
  coordinateSystem: CANONICAL_COORDINATES,
  units: CANONICAL_UNITS,
  tags: Object.freeze([
    'pet',
    'mount',
    'rare_morph',
    'swift_strider_bird',
    'saddle_mount',
    'creature_v3_2',
  ]),
  metadata: Object.freeze({
    companionRole: 'mount',
    rarityTier: 3,
    familyId: 'mesa_runner_strider_mount',
    variantId: 'crimson_amber_plume_morph',
    saddleOffset: Object.freeze([0, 1.14, -0.04]),
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'redplume_swift_strider',
  }),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT,
  polymorphicInstance: REDPLUME_SWIFT_STRIDER_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }


function _i6w14RgbProps(col) {
  const c = (col >>> 0) & 0xffffff;
  const r = (c >> 16) & 255;
  const g = (c >> 8) & 255;
  const b = c & 255;
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const mx = Math.max(r, g, b);
  const mn = Math.min(r, g, b);
  const sat = mx > 0 ? (mx - mn) / mx : 0;
  return { r, g, b, lum, sat };
}

function _i6w14WrapRigMaterials(rigObj, primaryMat, classify) {
  if (!rigObj || typeof rigObj.bone !== 'function') return;
  const origBone = rigObj.bone.bind(rigObj);
  rigObj.bone = (name, parent, origin, dims, anchor, sculpt) => {
    if (typeof sculpt !== 'function') {
      return origBone(name, parent, origin, dims, anchor, sculpt);
    }
    return origBone(name, parent, origin, dims, anchor, (g, ...rest) => {
      if (g && Array.isArray(g.materialKeys)) {
        g.materialKeys = [primaryMat];
        g._matIndexByKey = new Map([[primaryMat, 1]]);
      }
      sculpt(g, ...rest);
      if (!g || !g.cells || typeof g._resolveMatId !== 'function') return;
      const bn = String(name || '');
      const cells = g.cells;
      const sx = g.dimX ?? g.sx ?? 1;
      const sy = g.dimY ?? g.sy ?? 1;
      const sz = g.dimZ ?? g.sz ?? 1;
      const strideY = g._strideY ?? (sx * sz);
      for (let i = 0; i < cells.length; i++) {
        const cell = cells[i];
        if (!cell) continue;
        const matId = cell >>> 24;
        if (matId !== 1) continue; // Strictly preserve eye_cornea, eyelid_skin, emissive_rune, and explicit slots >= 2
        const col = cell & 0xffffff;
        const p = _i6w14RgbProps(col);
        const y = Math.floor(i / strideY);
        const rem = i - y * strideY;
        const z = Math.floor(rem / sx);
        const x = rem - z * sx;
        const nextMat = classify(bn, p, x, y, z, sx, sy, sz);
        if (nextMat && nextMat !== primaryMat) {
          const id = g._resolveMatId(nextMat);
          cells[i] = ((id & 0xff) << 24) | col;
        }
      }
    });
  };
}
