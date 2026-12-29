/**
 * @file src/content/packs/monsters/mh_subspecies_and_endgame_gear/b6_p2_galewing_dunefish.js
 * S5_PHASE2 Wave P2F46 Seat neon01:
 * `c8_end_galewing_dunefish` (packId: `pack_c8_mh_subspecies_and_endgame_gear`)
 * 飓翼沙海鳐 / Galewing Dune-Glider Ray (S-Tier Gliding Sand-Ray Subspecies).
 *
 * Creature V3.2 upgrades:
 * - Wide-winged desert-storm gliding manta ray lofted continuously (`axialProfile` +
 *   `sculptor` + `loftSocketPlug`) with sun-baked bronze/amber-ochre dune-striped carapace,
 *   warm golden-sand ventral sled keel, and staggered dorsal aero-fin spires.
 * - Mandatory 4-segment foldable ray pectoral wings (`wing_{L,R}_{shoulder,inner,wrist,tip}`)
 *   sculpted into sweeping diamond manta wings lined with glowing turquoise wind-sac
 *   levitation vents and dune-storm striations.
 * - Twin forward-curving cephalic wind-scoop lobes, sky-cyan eyes, and wide gaping ray maw
 *   articulated via `oralSculpt` (`oral: mouth.meta`, `mouth.upper`, `mouth.lower`).
 * - Continuous 4-segment flexible whip-stinger tail (`tail_0 -> tail_1 -> tail_2 -> tail_3`),
 *   strictly grounded flush at `y = 0` on both LOD0 and LOD1, paired with `JointConstraints`
 *   and `motionFit` (`preset: 'gel'` on main `pelvis` with `archetype: 'avian_winged'`).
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

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "aquatic_swimmer",
  archetype: "aquatic_swimmer",
  intelligenceTier: "Instinct",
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
      eyelidHex: "#38464c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.15,
      eyeGlowHex: "#ecc03c",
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
        -0.128,
        0.032,
        0.16
      ],
      "max": [
        -0.112,
        0.064,
        0.224
      ]
    },
    "center": [
      -0.12,
      0.048,
      0.192
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.016,
    "pupilShape": "Round",
    "irisHex": "#38bdf8",
    "eyelidHex": "#92623a",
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
        0.16
      ],
      "max": [
        0.144,
        0.064,
        0.224
      ]
    },
    "center": [
      0.136,
      0.048,
      0.192
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.016,
    "pupilShape": "Round",
    "irisHex": "#38bdf8",
    "eyelidHex": "#92623a",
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


export const ASSET_ID = 'c8_end_galewing_dunefish';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c8_mh_subspecies_and_endgame_gear';
export const VOXEL_SIZE = 0.016;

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
  'attack_charge',
  'attack_wing_gust',
  'backstep',
  'roar',
  'hit_flinch',
  'stagger',
  'sleep',
  'special',
  'death',
]);


function sculptMatBone(rigObj, name, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  rigObj.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const point = (x, y, z, color, mat) => {
      const rx = Math.round(x) - a;
      const ry = Math.round(y) - b;
      const rz = Math.round(z) - c;
      if (mat !== undefined) g.set(rx, ry, rz, color, mat);
      else g.set(rx, ry, rz, color);
    };
    const clear = (x, y, z) => {
      const rx = Math.round(x) - a;
      const ry = Math.round(y) - b;
      const rz = Math.round(z) - c;
      if (typeof g.clear === 'function') g.clear(rx, ry, rz);
      else g.set(rx, ry, rz, 0);
    };
    const rod = (nodes, color) => g.sculptTaperedSpine(
      nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
      { color, stepsPerSeg: 44 },
    );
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

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.42,
  moodTint: Object.freeze([0.22, 0.74, 0.97]),
});

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.128, 0.032, 0.16], max: [-0.112, 0.064, 0.224] }, center: [-0.12, 0.048, 0.192], facing: [-1, 0, 0], voxelSize: 0.016, pupilShape: 'Round', irisHex: '#38bdf8', eyelidHex: '#92623a', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.128, 0.032, 0.16], max: [0.144, 0.064, 0.224] }, center: [0.136, 0.048, 0.192], facing: [1, 0, 0], voxelSize: 0.016, pupilShape: 'Round', irisHex: '#38bdf8', eyelidHex: '#92623a', nocturnal: false },
]);

export const MOTION_PROFILE = Object.freeze({
  anatomicalPreset: 'gel',
  wingBind: 'spread',
  intelligenceTier: 'Low',
  attackStyle: 'tail_whip',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  archetype: 'avian_winged',
  idle: 'guard',
  wingLag: 0.42,
  glideRatio: 0.72,
  strideHz: 1.24,
  sway: 0.08,
  bob: 0.02,
  headBob: 0.025,
  jawOpen: 0.48,
  tailLag: 0.68,
  crestLag: 0.22,
  windup: 0.34,
  strike: 0.16,
  recovery: 0.4,
  availableActions: AVAILABLE_ACTIONS,
});

const DUNEFISH_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.2, 0.22], ry: [-0.24, 0.24], rz: [-0.16, 0.16] }),
  head: jointLimits('head', false, { rx: [-0.22, 0.26], ry: [-0.28, 0.28], rz: [-0.16, 0.16], bend: 0.26 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.48], ry: [0, 0], rz: [0, 0] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.28, 0.28], ry: [-0.42, 0.42], rz: [-0.16, 0.16], bend: 0.38 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.32, 0.32], ry: [-0.5, 0.5], rz: [-0.18, 0.18], bend: 0.44 }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.36, 0.36], ry: [-0.58, 0.58], rz: [-0.2, 0.2], bend: 0.5 }),
  tail_3: jointLimits('tail_3', false, { rx: [-0.38, 0.38], ry: [-0.64, 0.64], rz: [-0.22, 0.22], bend: 0.54 }),
  wing_L_shoulder: jointLimits('wing_L_shoulder', false, { rx: [-0.32, 0.32], ry: [-0.36, 0.36], rz: [-0.36, 0.04] }),
  wing_R_shoulder: jointLimits('wing_R_shoulder', false, { rx: [-0.32, 0.32], ry: [-0.36, 0.36], rz: [-0.04, 0.36] }),
  wing_L_inner: jointLimits('wing_L_inner', false, { rx: [-0.26, 0.26], ry: [-0.34, 0.34], rz: [-0.24, 0.06] }),
  wing_R_inner: jointLimits('wing_R_inner', false, { rx: [-0.26, 0.26], ry: [-0.34, 0.34], rz: [-0.06, 0.24] }),
  wing_L_wrist: jointLimits('wing_L_wrist', false, { rx: [-0.24, 0.24], ry: [-0.36, 0.36], rz: [-0.2, 0.08] }),
  wing_R_wrist: jointLimits('wing_R_wrist', false, { rx: [-0.24, 0.24], ry: [-0.36, 0.36], rz: [-0.08, 0.2] }),
  wing_L_tip: jointLimits('wing_L_tip', false, { rx: [-0.2, 0.2], ry: [-0.34, 0.34], rz: [-0.18, 0.1] }),
  wing_R_tip: jointLimits('wing_R_tip', false, { rx: [-0.2, 0.2], ry: [-0.34, 0.34], rz: [-0.1, 0.18] }),
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'gel',
  contacts: Object.freeze([
    Object.freeze({
      id: 'base',
      chain: Object.freeze(['pelvis']),
      at: Object.freeze([0, -7 * VOXEL_SIZE, 0]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, 0, 14 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

// Grounded in official endgameMonsterSpecs.js (c8_end_galewing_dunefish)
const PAL = Object.freeze({
  // Sun-baked bronze & desert-amber sand-ray carapace
  duneDeep: paint('scale', 0x78350f),
  duneBronze: paint('scale', 0x92400e),
  duneOchre: paint('scale', 0xb45309),
  duneAmber: paint('scale', 0xd97706),
  duneGold: paint('scale', 0xf59e0b),
  duneBright: paint('scale', 0xfacc15),
  // Warm golden-sand ventral sled belly
  bellySand: paint('scale', 0xfde68a),
  bellyCream: paint('scale', 0xfef3c7),
  // Glowing turquoise wind-sac levitation vents & aero-fin rims
  aeroDeep: paint('glaze', 0x0d9488),
  aeroTeal: paint('glaze', 0x2dd4bf),
  aeroGlow: paint('glaze', 0x5eead4),
  aeroMist: paint('glaze', 0x99f6e4),
  // Sky-cyan eyes & teeth
  eyeSky: 0x38bdf8,
  eyePupil: 0x0f172a,
  eyeGlint: 0xffffff,
  toothSand: 0xfef3c7,
  // Oral cavity
  throat: 0x451a03,
  palate: 0x92400e,
  gum: 0x2e2420,
  tongue: 0x2dd4bf,
});

function evalColor(c, x, y, z, t = 0) {
  return typeof c === 'function' ? c(x, y, z, t) : c;
}

function shadeRayBody(x, y, z, ny = 0) {
  if (ny < -0.22) {
    return evalColor(ny < -0.55 ? PAL.bellyCream : PAL.bellySand, x, y, z);
  }
  // Swept desert-storm wind ripples across the golden-bronze ray back
  const wave = Math.sin(z * 0.34 - Math.abs(x) * 0.28);
  if (Math.abs(wave) < 0.14 && ny > 0.1) {
    return evalColor(PAL.duneGold, x, y, z);
  }
  if (ny > 0.55) return evalColor(PAL.duneBronze, x, y, z);
  return evalColor(PAL.duneAmber, x, y, z);
}

function shadeRayHead(x, y, z, ny = 0) {
  if (ny < -0.22) return evalColor(PAL.bellyCream, x, y, z);
  if (ny > 0.45 && Math.abs(x) < 3.0) return evalColor(PAL.duneDeep, x, y, z);
  return evalColor(PAL.duneAmber, x, y, z);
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

function paintWingRibbon(draw, rootPt, tipPt, chord, thick, shadeFn, steps = 12) {
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const cx = rootPt[0] + (tipPt[0] - rootPt[0]) * t;
    const cy = rootPt[1] + (tipPt[1] - rootPt[1]) * t;
    const cz = rootPt[2] + (tipPt[2] - rootPt[2]) * t;
    const taper = 1 - t * 0.38;
    fillEllipsoid(
      draw,
      cx,
      cy,
      cz,
      Math.max(1.2, chord * 0.72 * taper),
      Math.max(1.25, thick * (1 - t * 0.15)),
      Math.max(1.2, chord * taper),
      (x, y, z) => evalColor(shadeFn, x, y, z, t)
    );
  }
}

function paintRayWingDeck(draw, leadA, leadB, trailA, trailB, thick, shadeFn, ventPts = []) {
  const stepsU = Math.max(12, Math.ceil(Math.hypot(leadB[0] - leadA[0], leadB[1] - leadA[1], leadB[2] - leadA[2]) * 1.5));
  for (let iu = 0; iu <= stepsU; iu++) {
    const u = iu / stepsU;
    const lx = leadA[0] + (leadB[0] - leadA[0]) * u;
    const ly = leadA[1] + (leadB[1] - leadA[1]) * u;
    const lz = leadA[2] + (leadB[2] - leadA[2]) * u;
    const tx = trailA[0] + (trailB[0] - trailA[0]) * u;
    const ty = trailA[1] + (trailB[1] - trailA[1]) * u;
    const tz = trailA[2] + (trailB[2] - trailA[2]) * u;
    const stepsV = Math.max(8, Math.ceil(Math.hypot(tx - lx, ty - ly, tz - lz) * 1.5));
    for (let iv = 0; iv <= stepsV; iv++) {
      const v = iv / stepsV;
      const camber = Math.sin(v * Math.PI) * 1.2;
      const x = Math.round(lx + (tx - lx) * v);
      const y = Math.round(ly + (ty - ly) * v + camber);
      const z = Math.round(lz + (tz - lz) * v);
      const col = evalColor(shadeFn, x, y, z, v);
      const under = PAL.bellySand(x, y, z);
      const layers = v < 0.35 ? Math.max(3, thick) : thick;
      for (let dy = 0; dy < layers; dy++) {
        draw.point(x, y - dy, z, dy === layers - 1 ? under : col);
      }
    }
  }
  for (const [vx, vy, vz, rx, rz] of ventPts) {
    fillEllipsoid(draw, vx, vy, vz, rx, 1.35, rz, PAL.aeroGlow);
  }
}

function paintAeroSpire(draw, base, tip, rBase) {
  fillCapsule(
    draw,
    base,
    tip,
    rBase,
    0.55,
    (x, y, z, t) =>
      t > 0.62 ? PAL.aeroGlow(x, y, z) : t < 0.3 ? PAL.duneDeep(x, y, z) : PAL.aeroTeal(x, y, z),
    8
  );
}

function buildProfiles() {
  // Sleek broad flattened manta-ray fuselage (z = -18..+20, strictly ascending)
  const body = axialProfile([
    [-18, 7.6, 5.2, 3.6],
    [-10, 7.8, 8.6, 5.0],
    [-2, 8.0, 11.4, 6.2],
    [6, 8.2, 12.6, 6.6],
    [14, 8.4, 11.0, 5.8],
    [20, 8.6, 8.8, 4.8],
  ]);

  // Wide flattened manta cephalic head & gaping mouth (z = 10..34, strictly ascending)
  const head = axialProfile([
    [10, 8.4, 11.4, 5.8],
    [18, 8.6, 9.8, 5.2],
    [26, 8.6, 8.2, 4.4],
    [34, 8.4, 6.0, 3.4],
  ]);

  // Continuous 4-segment slender desert-ray whip tail (z = -68..-10, strictly ascending)
  const tail = axialProfile([
    [-68, 5.8, 1.4, 1.3],
    [-54, 6.2, 2.0, 1.8],
    [-40, 6.6, 2.8, 2.4],
    [-26, 7.2, 4.0, 3.2],
    [-10, 7.8, 7.8, 4.8],
  ]);

  return { body, head, tail };
}

function buildGalewingDunefishRig(assetId, options = {}) {
  const {
    lodLevel = 0,
    motionProfile = MOTION_PROFILE,
    availableActions = AVAILABLE_ACTIONS,
    motionFit = MOTION_FIT,
  } = options;

  const { body, head, tail } = buildProfiles();

  const mouth = oralSculpt(head, {
    hinge: [0, 7.6, 20.0],
    lip: (z) => 7.6 - (z - 20.0) * 0.02,
    tip: 33.2,
    baleen: false,
    skin: (x, y, z, v) => shadeRayHead(x, y, z, v),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const kernel = rig(
    assetId,
    VOXEL_SIZE,
    'avian',
    { ...options, lodLevel },
    {
      oral: { ...mouth.meta, back: 24, tip: 31 },
      limits: DUNEFISH_JOINT_LIMITS,
      motionFit,
      motionProfile,
      availableActions,
      lodStep: 2,
      solve(n, t, clip) {
        const isGlide = clip === 'walk' || clip === 'run';
        const isAtk = clip === 'attack' || clip === 'attack_bite' || clip === 'roar';
        if (n.name.startsWith('tail_')) {
          const idx = Number(n.name.slice(5)) || 0;
          const amp = isGlide ? 0.24 : isAtk ? 0.28 : 0.08;
          n.rotation.y += amp * Math.sin(t * 7.8 - idx * 0.65);
          n.rotation.x += (isGlide ? 0.08 : 0.04) * Math.cos(t * 7.8 - idx * 0.5);
        } else if (n.name === 'head' && isGlide) {
          n.rotation.y += 0.1 * Math.sin(t * 7.8 + 0.6);
        }
      },
    }
  );

  // I6-W12-R1: Explicit palette-LUT + anatomy PBR bone wrapper (preserves eye_cornea & eyelid_skin)
  const _w12OrigBone = kernel.bone;
  const _w12EnsureMat = (g, key) => {
    if (!g._matIndexByKey) g._matIndexByKey = new Map();
    let idx = g._matIndexByKey.get(key);
    if (!idx) {
      g.materialKeys.push(key);
      idx = g.materialKeys.length;
      g._matIndexByKey.set(key, idx);
    }
    return idx;
  };
  const _w12PalLut = [[0xfef3c7, 'plaster'], [0x451a03, 'skin_living'], [0x92400e, 'skin_living'], [0x2e2420, 'skin_living'], [0x0d9488, 'emissive_rune'], [0x2dd4bf, 'emissive_rune'], [0x5eead4, 'emissive_rune'], [0x99f6e4, 'emissive_rune'], [0x78350f, 'scale'], [0xb45309, 'scale'], [0xd97706, 'scale'], [0xf59e0b, 'scale'], [0xfacc15, 'scale'], [0xfde68a, 'scale']];
  const _w12NearestPal = (r, g, b, fallback) => {
    let bestD = 1e9, bestK = fallback;
    for (let j = 0; j < _w12PalLut.length; j++) {
      const p = _w12PalLut[j];
      const hx = p[0];
      const dr = r - ((hx >>> 16) & 255);
      const dg = g - ((hx >>> 8) & 255);
      const db = b - (hx & 255);
      const d = dr * dr + dg * dg + db * db;
      if (d < bestD) { bestD = d; bestK = p[1]; }
    }
    return bestK;
  };
  kernel.bone = (name, parent, origin, dims, anchor, sculptFn) => {
    if (!sculptFn) return _w12OrigBone(name, parent, origin, dims, anchor, sculptFn);
    const bn = String(name || '');
    const primaryMat = ((n) => 'scale')(bn);
    return _w12OrigBone(name, parent, origin, dims, anchor, (g, ...rest) => {
      g.materialKeys = [primaryMat];
      g._matIndexByKey = new Map([[primaryMat, 1]]);
      sculptFn(g, ...rest);
      const cells = g.cells;
      if (!cells) return;
      for (let i = 0; i < cells.length; i++) {
        const val = cells[i];
        if (!val) continue;
        const slot = val >>> 24;
        const curKey = slot > 0 ? g.materialKeys[slot - 1] : undefined;
        if (curKey === 'eye_cornea' || curKey === 'eyelid_skin') continue;
        const rgb = val & 0xFFFFFF;
        const r = (rgb >>> 16) & 255;
        const gr = (rgb >>> 8) & 255;
        const b = rgb & 255;
        let nextKey = _w12NearestPal(r, gr, b, primaryMat);
        if (nextKey === 'skin_living' && !/head|jaw/.test(bn)) nextKey = 'scale';
        if (nextKey === 'plaster' && !/head|jaw/.test(bn)) nextKey = 'scale';
        if (nextKey && nextKey !== curKey) {
          cells[i] = ((_w12EnsureMat(g, nextKey) << 24) | rgb) >>> 0;
        }
      }
    });
  };

  const part = sculptor(kernel);

  // 1. Posterior ray disc (pelvis, z = -18..0)
  part('pelvis', 'root', [0, 8, -8], [-14, 2, -20], [14, 20, 4], (draw) => {
    draw.loft(body, -18, 0, (x, y, z, ny) => shadeRayBody(x, y, z, ny));
    // Staggered dorsal aero-fin spires
    paintAeroSpire(draw, [0, 12.6, -12.0], [0, 17.6, -15.5], 1.5);
    paintAeroSpire(draw, [0, 13.6, -4.0], [0, 19.2, -7.5], 1.7);
  });

  // 2. Continuous 4-segment whip-stinger tail (tail_0 -> tail_1 -> tail_2 -> tail_3)
  const tail0Plug = loftSocketPlug(tail, -16, 1, 0.32, 2);
  part('tail_0', 'pelvis', [0, 7, -16], [-8, 2, -30], [8, 16, -12], (draw) => {
    draw.loft(tail, -28, -14, (x, y, z, ny) => shadeRayBody(x, y, z, ny));
    tail0Plug.draw(draw.loft, (x, y, z, ny) => shadeRayBody(x, y, z, ny));
    paintAeroSpire(draw, [0, 10.2, -22.0], [0, 14.2, -25.2], 1.2);
  });

  const tail1Plug = loftSocketPlug(tail, -28, 1, 0.34, 2);
  part('tail_1', 'tail_0', [0, 7, -28], [-6, 2, -44], [6, 14, -24], (draw) => {
    draw.loft(tail, -42, -28, (x, y, z, ny) => shadeRayBody(x, y, z, ny));
    tail1Plug.draw(draw.loft, (x, y, z, ny) => shadeRayBody(x, y, z, ny));
    paintAeroSpire(draw, [0, 9.2, -35.0], [0, 12.8, -38.0], 1.1);
  });

  const tail2Plug = loftSocketPlug(tail, -42, 1, 0.34, 2);
  part('tail_2', 'tail_1', [0, 6, -42], [-6, 2, -58], [6, 14, -38], (draw) => {
    draw.loft(tail, -56, -42, (x, y, z, ny) => shadeRayBody(x, y, z, ny));
    tail2Plug.draw(draw.loft, (x, y, z, ny) => shadeRayBody(x, y, z, ny));
    paintAeroSpire(draw, [0, 8.2, -49.0], [0, 11.4, -52.0], 1.0);
  });

  const tail3Plug = loftSocketPlug(tail, -56, 1, 0.34, 2);
  part('tail_3', 'tail_2', [0, 6, -56], [-8, 2, -74], [8, 12, -52], (draw) => {
    draw.loft(tail, -68, -56, (x, y, z, ny) => shadeRayBody(x, y, z, ny));
    tail3Plug.draw(draw.loft, (x, y, z, ny) => shadeRayBody(x, y, z, ny));
    // Glowing turquoise aero-stinger fluke tip
    for (const sx of [-1, 1]) {
      paintWingRibbon(draw, [sx * 1.0, 5.8, -62.0], [sx * 5.2, 6.0, -71.5], 1.8, 0.85, PAL.aeroGlow, 8);
    }
    paintAeroSpire(draw, [0, 6.8, -64.0], [0, 8.8, -73.0], 1.0);
  });

  // 3. Broad central sand-ray torso & ventral sand-sled keel grounded at y = 0 (z = 0..18)
  const torsoPlug = loftSocketPlug(body, 0, -1, 0.3, 2);
  part('torso', 'pelvis', [0, 8, 0], [-16, 0, -4], [16, 22, 22], (draw) => {
    draw.loft(body, 0, 18, (x, y, z, ny) => shadeRayBody(x, y, z, ny));
    torsoPlug.draw(draw.loft, (x, y, z, ny) => shadeRayBody(x, y, z, ny));

    // Staggered dorsal aero-fin spires
    paintAeroSpire(draw, [0, 14.6, 4.0], [0, 20.6, 0.2], 1.8);
    paintAeroSpire(draw, [0, 14.2, 11.5], [0, 19.4, 8.0], 1.6);

    // Ventral sand-sled resting keel strictly flush at y = 0 and y = 1 on both LOD0 and LOD1
    for (let pz = 0; pz <= 14; pz++) {
      for (let px = -4; px <= 4; px++) {
        draw.point(px, 0, pz, evalColor(PAL.bellyCream, px, 0, pz));
        draw.point(px, 1, pz, evalColor(PAL.bellySand, px, 1, pz));
      }
    }
  });

  // 4. Cephalic wind-scoop lobes, sky-cyan eyes & upper ray maw
  const headPlug = loftSocketPlug(head, 16, -1, 0.28, 2);
  sculptMatBone(kernel, 'head', 'torso', [0, 8, 16], [-14, 4, 12], [14, 18, 44], (draw) => {
    draw.loft(head, 15, 34, (x, y, z, v, u, depth) => {
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      if (c === mouth.meta.throat || c === PAL.palate || c === PAL.gum) {
        return shadeRayHead(x, y, z, v);
      }
      return c;
    });
    headPlug.draw(draw.loft, (x, y, z, ny) => shadeRayHead(x, y, z, ny));
    // Interior-only sealed throat bulkhead (z = 20) & enclosed vaulted palate (z = 26..28)
    for (let x = -2; x <= 2; x++) {
      for (let y = 5; y <= 9; y++) draw.point(x, y, 20, mouth.meta.throat);
      draw.point(x, 4, 20, evalColor(PAL.bellyCream, x, 4, 20));
    }
    for (const s of [-1, 1]) {
      for (let y = 5; y <= 9; y++) draw.point(s * 3, y, 20, shadeRayHead(s * 3, y, 20, 0));
    }
    for (let z = 26; z <= 28; z++) {
      for (let y = 4; y < 11; y++) draw.clear(0, y, z);
      draw.point(0, 11, z, mouth.meta.palate);
      draw.point(0, 12, z, shadeRayHead(0, 12, z, 0.7));
      for (const s of [-1, 1]) {
        for (let y = 4; y < 9; y++) draw.clear(s, y, z);
        for (let y = 9; y <= 11; y++) draw.point(s, y, z, shadeRayHead(s, y, z, 0.2));
        for (let y = 4; y < 8; y++) draw.clear(s * 2, y, z);
        for (let y = 8; y <= 11; y++) draw.point(s * 2, y, z, shadeRayHead(s * 2, y, z, 0.0));
      }
    }
    draw.point(0, 11, 29, shadeRayHead(0, 11, 29, 0.6));

    // Iconic twin forward-curving manta-ray cephalic wind-scoop lobes (+Z)
    for (const sx of [-1, 1]) {
      fillCapsule(
        draw,
        [sx * 6.4, 8.8, 28.0],
        [sx * 9.0, 10.6, 41.5],
        2.4,
        1.1,
        (x, y, z, t) =>
          t > 0.68 ? PAL.duneBright(x, y, z) : t < 0.25 ? PAL.duneAmber(x, y, z) : PAL.duneGold(x, y, z),
        10
      );
      // Glowing turquoise inner scoop edge (thickened so LOD1 stays connected)
      fillCapsule(draw, [sx * 5.2, 9.0, 29.0], [sx * 7.8, 10.4, 40.5], 1.25, 0.95, PAL.aeroGlow, 10);

      // Option B micro-recessed wide-set sky-cyan ray eyes
      for (let ey = 10; ey <= 13; ey++) {
        for (let ez = 26; ez <= 29; ez++) {
          draw.clear(sx * 9, ey, ez);
          draw.clear(sx * 8, ey, ez);
        }
      }
      for (let ey = 10; ey <= 11; ey++) {
        for (let ez = 26; ez <= 29; ez++) {
          draw.point(sx * 7, ey, ez, 0x0f172a);
          const isPupil = ey === 11 && ez === 28;
          const isGlint = ey === 11 && ez === 27;
          const col = isGlint ? PAL.eyeGlint : isPupil ? PAL.eyePupil : PAL.eyeSky;
          draw.point(sx * 8, ey, ez, col, 'eye_cornea');
        }
      }
      for (let ez = 26; ez <= 29; ez++) {
        draw.point(sx * 8, 12, ez, 0x92623a, 'eyelid_skin');
        draw.point(sx * 9, 12, ez, 0x92623a, 'eyelid_skin');
        draw.point(sx * 8, 13, ez, 0x92623a, 'eyelid_skin');
        draw.point(sx * 9, 13, ez, 0x92623a, 'eyelid_skin');
      }

      // Fine upper jaw sand-teeth
      for (const tz of [25.0, 28.0, 31.0]) {
        draw.point(sx * 4.4, 7.0, tz, PAL.toothSand);
      }
    }
  });

  // 5. Articulated wide lower ray jaw via oralSculpt
  sculptMatBone(kernel, 'jaw', 'head', [0, 7, 20], [-10, 2, 18], [10, 10, 35], (draw) => {
    draw.loft(head, 20, 33, (x, y, z, v, u, depth) => {
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      if (c === PAL.tongue || c === PAL.gum) return shadeRayHead(x, y, z, v);
      return c;
    });
    // Solid golden-sand lower jaw rim so LOD1 remains crisp and non-empty
    fillCapsule(draw, [0, 4.8, 21.5], [0, 5.4, 31.8], 4.2, 2.2, PAL.bellyCream, 10);
    for (let z = 26; z <= 28; z++) {
      for (let y = 6; y <= 9; y++) draw.clear(0, y, z);
      draw.point(0, 4, z, evalColor(PAL.bellyCream, 0, 4, z));
      draw.point(0, 5, z, mouth.meta.tongue);
      for (const s of [-1, 1]) {
        for (let y = 6; y <= 9; y++) draw.clear(s, y, z);
        draw.point(s, 4, z, evalColor(PAL.bellyCream, s, 4, z));
        draw.point(s, 5, z, evalColor(PAL.bellyCream, s, 5, z));
        for (let y = 8; y <= 9; y++) draw.clear(s * 2, y, z);
        for (let y = 4; y <= 7; y++) draw.point(s * 2, y, z, evalColor(PAL.bellyCream, s * 2, y, z));
      }
    }
    draw.point(0, 5, 29, evalColor(PAL.bellyCream, 0, 5, 29));
  });

  // 6. Mandatory 4-segment foldable diamond manta-ray pectoral wings (canonical L = -X, R = +X)
  for (const side of [
    { key: 'L', sx: -1 },
    { key: 'R', sx: 1 },
  ]) {
    const { key, sx } = side;
    const pSh = [sx * 11, 11, 10];
    const pIn = [sx * 24, 13, 6];
    const pWr = [sx * 38, 15, 1];
    const pTp = [sx * 52, 17, -5];
    const pEnd = [sx * 64, 19, -10];

    // Segment 1: wing_{L,R}_shoulder (solid continuous inner pectoral disc + embedded wind-sac vents)
    part(
      `wing_${key}_shoulder`,
      'torso',
      pSh,
      [evenLo(Math.min(pSh[0], pIn[0]) - 5), 4, -14],
      [Math.ceil(Math.max(pSh[0], pIn[0]) + 5), 20, 22],
      (draw) => {
        fillCapsule(draw, [pSh[0] - sx * 2, pSh[1], pSh[2] + 2], [pIn[0] + sx * 1, pIn[1], pIn[2] + 1], 3.2, 2.7, PAL.duneBronze, 12);
        paintRayWingDeck(
          draw,
          [pSh[0] - sx * 2, pSh[1], pSh[2] + 4],
          [pIn[0] + sx * 1, pIn[1], pIn[2] + 3],
          [pSh[0] - sx * 2, pSh[1] - 1, -8],
          [pIn[0] + sx * 1, pIn[1] - 1, -10],
          3,
          (x, y, z, v) =>
            v > 0.78 ? PAL.aeroTeal(x, y, z) : v < 0.25 ? PAL.duneBronze(x, y, z) : PAL.duneGold(x, y, z),
          [
            [pSh[0] + sx * 6.5, pSh[1] + 1.2, 4, 2.2, 1.3],
            [pSh[0] + sx * 6.5, pSh[1] + 1.4, -2, 2.2, 1.3],
          ]
        );
      }
    );

    // Segment 2: wing_{L,R}_inner (continuous mid-wing storm-striped deck + embedded aero-sac vents)
    part(
      `wing_${key}_inner`,
      `wing_${key}_shoulder`,
      pIn,
      [evenLo(Math.min(pIn[0], pWr[0]) - 5), 6, -16],
      [Math.ceil(Math.max(pIn[0], pWr[0]) + 5), 22, 18],
      (draw) => {
        fillCapsule(draw, [pIn[0] - sx * 2, pIn[1], pIn[2] + 1], [pWr[0] + sx * 1, pWr[1], pWr[2]], 2.6, 2.2, PAL.duneOchre, 12);
        paintRayWingDeck(
          draw,
          [pIn[0] - sx * 2, pIn[1], pIn[2] + 3],
          [pWr[0] + sx * 1, pWr[1], pWr[2] + 2],
          [pIn[0] - sx * 2, pIn[1] - 1, -10],
          [pWr[0] + sx * 1, pWr[1] - 1, -12],
          3,
          (x, y, z, v) =>
            v > 0.76 ? PAL.aeroGlow(x, y, z) : v % 0.35 < 0.14 ? PAL.duneAmber(x, y, z) : PAL.duneGold(x, y, z),
          [
            [pIn[0] + sx * 7.0, pIn[1] + 1.4, 1, 2.0, 1.2],
            [pIn[0] + sx * 7.0, pIn[1] + 1.5, -5, 2.0, 1.2],
          ]
        );
      }
    );

    // Segment 3: wing_{L,R}_wrist (continuous outer swept diamond wing + solid turquoise trailing rim)
    part(
      `wing_${key}_wrist`,
      `wing_${key}_inner`,
      pWr,
      [evenLo(Math.min(pWr[0], pTp[0]) - 5), 8, -18],
      [Math.ceil(Math.max(pWr[0], pTp[0]) + 5), 24, 12],
      (draw) => {
        fillCapsule(draw, [pWr[0] - sx * 2, pWr[1], pWr[2]], [pTp[0] + sx * 1, pTp[1], pTp[2]], 2.2, 1.8, PAL.duneAmber, 12);
        paintRayWingDeck(
          draw,
          [pWr[0] - sx * 2, pWr[1], pWr[2] + 2],
          [pTp[0] + sx * 1, pTp[1], pTp[2] + 1],
          [pWr[0] - sx * 2, pWr[1] - 1, -12],
          [pTp[0] + sx * 1, pTp[1] - 1, -14],
          3,
          (x, y, z, v) => (v > 0.68 ? PAL.aeroTeal(x, y, z) : PAL.duneGold(x, y, z)),
          [[pWr[0] + sx * 7.0, pWr[1] + 1.4, -4, 1.9, 1.2]]
        );
      }
    );

    // Segment 4: wing_{L,R}_tip (solid continuous gliding wingtip, LOD1-safe with zero floating speckles)
    part(
      `wing_${key}_tip`,
      `wing_${key}_wrist`,
      pTp,
      [evenLo(Math.min(pTp[0], pEnd[0]) - 5), 10, -20],
      [Math.ceil(Math.max(pTp[0], pEnd[0]) + 5), 26, 6],
      (draw) => {
        fillCapsule(draw, [pTp[0] - sx * 2, pTp[1], pTp[2]], pEnd, 2.0, 1.4, PAL.aeroTeal, 12);
        paintRayWingDeck(
          draw,
          [pTp[0] - sx * 2, pTp[1], pTp[2] + 1],
          pEnd,
          [pTp[0] - sx * 2, pTp[1] - 1, -14],
          [pEnd[0] - sx * 2, pEnd[1] - 1, -15],
          2,
          (x, y, z, v) => (v > 0.5 ? PAL.aeroGlow(x, y, z) : v > 0.2 ? PAL.aeroTeal(x, y, z) : PAL.duneGold(x, y, z))
        );
      }
    );
  }

  return kernel.complete();
}

function _w7b_orig_buildVisual(idOrOptions = {}, maybeOptions) {
  const options = typeof idOrOptions === 'string' ? (maybeOptions || {}) : (idOrOptions || {});
  const id = typeof idOrOptions === 'string' ? idOrOptions : (options.id || ASSET_ID);
  return buildGalewingDunefishRig(id, {
    lodLevel: options.lodLevel ?? options.lod ?? 0,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    motionFit: MOTION_FIT,
    ...options,
  });
}

function _w7b_orig_createInstance(idOrOptions = {}, maybeOptions) {
  return buildVisual(idOrOptions, maybeOptions);
}

function _w7b_orig_build(idOrOptions = {}, maybeOptions) {
  return buildVisual(idOrOptions, maybeOptions);
}

export const GALEWING_DUNEFISH_ARCHETYPE_INSTANCE = new IsekaiMonsterEcologyArchetypeBase({
  id: ASSET_ID,
  name: '飓翼沙海鳐',
  nameEn: 'Galewing Dune-Glider Ray',
  packId: PACK_ID,
  speciesId: 'galewing_dunefish',
  rigCategory: 'aquatic',
  sizeTier: 'colossal_megafauna',
  threatRank: 'S',
  habitatBiome: 'tempest_dune_basin',
  breakableParts: ['aero_vent_pectoral_fins', 'whip_stinger_tail'],
  weaknessDamageType: 'ice_slashing',
  voxelSize: VOXEL_SIZE,
  buildRigFn(opts = {}) {
    return buildGalewingDunefishRig(ASSET_ID, {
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
  id: ASSET_ID,
  itemId: ITEM_ID,
  packId: PACK_ID,
  name: '飓翼沙海鳐',
  nameEn: 'Galewing Dune-Glider Ray',
  lore: '乘热砂风暴贴地滑翔的 S 级宽翼沙鳐亚种，金褐沙暴纹菱形四段浮空胸鳍排布碧青风囊气孔，双头叶聚风滑翔并拖曳四节柔韧风刺长鞭尾。',
  category: 'creature',
  domain: 'monsters',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  worldSize: Object.freeze({ w: 2.18, h: 0.36, d: 1.88 }),
  tags: Object.freeze([
    'monsters',
    'subspecies',
    'endgame',
    'galewing_dunefish',
    'sand_manta',
    'winged',
  ]),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 168,
    maxPrimitives: 236,
    sharedMaterialKeys: Object.freeze(['scale', 'skin_living', 'plaster', 'emissive_rune', 'eye_cornea', 'eyelid_skin']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'aquatic',
    sizeTier: 'colossal_megafauna',
    threatRank: 'S',
    habitatBiome: 'tempest_dune_basin',
    breakableParts: Object.freeze(['aero_vent_pectoral_fins', 'whip_stinger_tail']),
    weaknessDamageType: 'ice_slashing',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'galewing_dunefish',
  }),
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  polymorphicInstance: GALEWING_DUNEFISH_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
