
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
 * @file src/content/packs/monsters/mh_monster_ecology_parts/b6_p2_ironscale_pangolin.js
 * S5_PHASE2 Wave P2F29 Seat neon01:
 * `c6_mhe_ironscale_pangolin` (packId: `pack_c6_mh_monster_ecology_parts`)
 * 铁鳞穿山甲 / 铁甲穿山 / Ironscale Pangolin Beast.
 *
 * Creature V3.2 upgrades:
 * - Monster-Hunter-grade heavy armored giant pangolin lofted continuously (`axialProfile` +
 *   `sculptor` + `loftSocketPlug`) with arched low-center-of-gravity posture, imbricated
 *   dark iron-grey & antique bronze scale armor, and raised overlapping dorsal scutes.
 * - Conical armored skull with narrow tapered snout articulated via `oralSculpt`
 *   (`oral: mouth.meta`, `mouth.upper`, `mouth.lower`, `mouth.condyle`).
 * - Broad flat heavy-plated 4-segment flexible tail (`tail_0..tail_3`) with serrated bronze
 *   lateral keel plates.
 * - Stout muscular forelimbs equipped with huge curved rock-excavating steel claws and sturdy
 *   plantigrade hindlegs grounded strictly flush at `y = 0` on both LOD0 and LOD1, paired with
 *   `JointConstraints` and `motionFit` (`preset: 'heavy'`).
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug, sweepTransportTube } from '../../../../core/creature_motion/AnatomyLoft.js';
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
  clade: "rodent_lagomorph",
  archetype: "digitigrade_predator",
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
      eyelidHex: "#58483c",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.05,
      eyeGlowHex: "#f0bc52",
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
        -0.088,
        -0.022,
        0.11
      ],
      "max": [
        -0.066,
        0.022,
        0.154
      ]
    },
    "center": [
      -0.077,
      0,
      0.132
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.022,
    "pupilShape": "Round",
    "irisHex": "#f0bc52",
    "eyelidHex": 7042692,
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0bc52",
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
        -0.022,
        0.11
      ],
      "max": [
        0.11,
        0.022,
        0.154
      ]
    },
    "center": [
      0.099,
      0,
      0.132
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.022,
    "pupilShape": "Round",
    "irisHex": "#f0bc52",
    "eyelidHex": 7042692,
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0bc52",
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


export const ASSET_ID = 'c6_mhe_ironscale_pangolin';
export const ITEM_ID = ASSET_ID;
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

export const VOXEL_SIZE = 0.022;

const evenLo = (v) => Math.floor(v / 2) * 2;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'backstep',
  'attack',
  'attack_bite',
  'attack_charge',
  'attack_stomp',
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
      min: Object.freeze([-0.088, -0.044, 0.088]),
      max: Object.freeze([-0.044, 0.044, 0.176]),
    }),
    center: Object.freeze([-0.066, 0, 0.132]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.022,
    pupilShape: 'Round',
    irisHex: 0xe89a2c,
    eyelidHex: 0x6b7684,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.066, -0.044, 0.088]),
      max: Object.freeze([0.11, 0.044, 0.176]),
    }),
    center: Object.freeze([0.088, 0, 0.132]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.022,
    pupilShape: 'Round',
    irisHex: 0xe89a2c,
    eyelidHex: 0x6b7684,
    nocturnal: false,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 1.48,
  sway: 0.052,
  lateral: 0.018,
  counter: 0.042,
  tailLag: 0.56,
  crestLag: 0.14,
  curiosity: 0.22,
  breathHz: 0.5,
  breath: 0.014,
  jawOpen: 0.32,
  windup: 0.36,
  strike: 0.18,
  recovery: 0.44,
  availableActions: AVAILABLE_ACTIONS,
  intelligenceTier: 'Low',
  attackStyle: 'nimble_stab',
  emergentActions: Object.freeze(['paw_lick_groom', 'dust_bathe', 'sun_bask', 'doze', 'sleep', 'flee_panic']),
  anatomicalPreset: 'heavy',
  eyeProfile: EYE_PROFILE,
});

const PANGOLIN_JOINT_LIMITS = Object.freeze({
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [-1.1, 0], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [-1.1, 0], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [0, 1.25], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [0, 1.25], ry: [-0.15, 0.15], rz: [-0.15, 0.15] }),
  torso: jointLimits('torso', false, { rx: [-0.2, 0.24], ry: [-0.18, 0.18], rz: [-0.12, 0.12] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.36, 0.44], ry: [-0.42, 0.42], rz: [-0.2, 0.2], bend: 0.42 }),
  head: jointLimits('head', false, { rx: [-0.38, 0.46], ry: [-0.48, 0.48], rz: [-0.22, 0.22], bend: 0.44 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.36], ry: [0, 0], rz: [0, 0] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.32, 0.36], ry: [-0.34, 0.34], rz: [-0.18, 0.18], bend: 0.36 }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.34, 0.38], ry: [-0.38, 0.38], rz: [-0.18, 0.18], bend: 0.38 }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.36, 0.4], ry: [-0.42, 0.42], rz: [-0.18, 0.18], bend: 0.4 }),
  tail_3: jointLimits('tail_3', false, { rx: [-0.36, 0.42], ry: [-0.46, 0.46], rz: [-0.18, 0.18], bend: 0.42 }),
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'heavy',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'paw_FL']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 2 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'paw_FR']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 2 * VOXEL_SIZE]),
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
      at: Object.freeze([0, -1 * VOXEL_SIZE, 15 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

const PAL = Object.freeze({
  // Dark forged iron-grey & antique bronze imbricated scale armor
  ironScale: paint('ashlar', 0x454e58),
  ironDark: paint('ashlar', 0x293038),
  ironRim: paint('ashlar', 0x6b7684),
  bronzeSheen: paint('scale', 0x8d6738),
  bronzeBright: paint('scale', 0xb88b4a),
  // Tough leathery underbelly & snout skin
  bellyHide: paint('fur', 0x5c534a),
  bellyShade: paint('fur', 0x3e3832),
  snoutSkin: paint('fur', 0x4e4842),
  noseTip: 0x221d1c,
  // Eyes
  eyeAmber: 0xe89a2c,
  eyePupil: 0x131316,
  eyeGlint: 0xffffff,
  // Oral cavity
  throat: 0x361b24,
  palate: 0x87434d,
  gum: 0x2e2420,
  tongue: 0xd47682,
  // Forged steel rock-excavating claws
  clawSteel: paint('ashlar', 0x8894a0),
  clawEdge: 0xbac5cf,
  clawDark: paint('ashlar', 0x333b44),
});

function evalColor(c, x, y, z) {
  return typeof c === 'function' ? c(x, y, z) : c;
}

function shadeIronScales(x, y, z, ny = 0.2) {
  // Soft leathery underbelly
  if (ny < -0.32) {
    return evalColor(ny < -0.62 ? PAL.bellyShade : PAL.bellyHide, x, y, z);
  }

  // Imbricated staggered diamond shingle grid
  const rowPitch = 3.2;
  const colPitch = 3.6;
  const row = Math.floor(z / rowPitch);
  const fz = ((z / rowPitch) % 1 + 1) % 1;
  const xShift = x + (row & 1) * (colPitch * 0.5);
  const fx = ((xShift / colPitch) % 1 + 1) % 1;
  const edgeDist = Math.min(fx, 1 - fx);

  // Dark overlapping scale recess line at trailing edge
  if (fz < 0.18 || (edgeDist < 0.1 && fz < 0.55)) {
    return evalColor(PAL.ironDark, x, y, z);
  }

  // Antique bronze sheen along dorsal ridge & lateral armor bands
  const ax = Math.abs(x);
  const isBronzeBand = (ny > 0.62 && ax < 4.5) || ((row & 3) === 0 && fz > 0.65);
  if (isBronzeBand) {
    return evalColor(fz > 0.78 ? PAL.bronzeBright : PAL.bronzeSheen, x, y, z);
  }

  // Burnished steel rim along leading scale overlap
  if (fz > 0.8) {
    return evalColor(PAL.ironRim, x, y, z);
  }

  return evalColor(PAL.ironScale, x, y, z);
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
    fillEllipsoid(draw, cx, cy, cz, r, r, r, shadeFn);
  }
}

function paintArmorPlate(draw, cx, cy, cz, w, h, len, tiltY = 0.25, bronze = false) {
  for (let k = 0; k <= 6; k++) {
    const t = k / 6;
    const pz = cz - t * len;
    const py = cy + t * tiltY * len;
    const pw = Math.max(0.7, w * (1 - t * 0.42));
    const ph = Math.max(0.65, h * (1 - t * 0.25));
    fillEllipsoid(draw, cx, py, pz, pw, ph, 1.15, (x, y, z) => {
      if (t > 0.72) return evalColor(bronze ? PAL.bronzeBright : PAL.ironRim, x, y, z);
      if (t < 0.2) return evalColor(PAL.ironDark, x, y, z);
      return evalColor(bronze ? PAL.bronzeSheen : PAL.ironScale, x, y, z);
    });
  }
}

function buildProfiles() {
  // Low-slung arched heavy-plated pangolin torso & neck (z = -20..+19)
  const body = axialProfile([
    [-20, 14.5, 8.2, 6.8],
    [-14, 17.5, 10.6, 8.8],
    [-6, 20.6, 12.2, 10.6],
    [2, 21.4, 12.6, 11.2],
    [9, 19.2, 10.8, 9.6],
    [14, 16.0, 7.6, 7.2],
    [19, 13.8, 5.8, 5.6],
  ]);

  // Conical armored pangolin head tapering to narrow foraging snout (z = 11..34)
  const head = axialProfile([
    [11, 14.8, 6.0, 5.8],
    [16, 13.8, 5.6, 5.2],
    [21, 12.8, 4.5, 4.2],
    [26, 11.8, 3.1, 3.0],
    [30, 11.0, 2.2, 2.1],
    [34, 10.4, 1.5, 1.5],
  ]);

  // Broad, flat, heavy-plated 4-segment tail (z = -60..-10)
  const tail = axialProfile([
    [-60, 7.4, 2.4, 1.5],
    [-50, 8.6, 4.2, 2.3],
    [-39, 10.2, 5.8, 3.4],
    [-28, 12.2, 7.2, 4.7],
    [-18, 14.4, 8.2, 6.2],
    [-10, 16.6, 9.2, 7.4],
  ]);

  return { body, head, tail };
}

export function buildIronscalePangolinRig(assetId = ASSET_ID, ctx = {}) {
  const { body, head, tail } = buildProfiles();
  const lodLevel = ctx.lodLevel ?? 0;
  const vs = ctx.voxelSizeMeters ?? VOXEL_SIZE;

  // Narrow tapered snout jaw articulated via oralSculpt
  const hinge = [0, 11, 24];
  const mouth = oralSculpt(head, {
    hinge,
    lip: (z) => 11.1 - 0.08 * Math.max(0, z - 24),
    tip: 33,
    baleen: false,
    skin: (x, y, z, ny) => {
      if (z >= 32) return PAL.noseTip;
      if (z >= 27) return evalColor(PAL.snoutSkin, x, y, z);
      if (ny < -0.25) return evalColor(PAL.bellyHide, x, y, z);
      return shadeIronScales(x, y, z, ny);
    },
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const plugTorsoPelvis = loftSocketPlug(body, -4, -1, 0.24, 2);
  const plugNeckTorso = loftSocketPlug(body, 13, -1, 0.28, 2);
  const plugHeadNeck = loftSocketPlug(head, 17, -1, 0.3, 2);
  const plugTailPelvis = loftSocketPlug(tail, -18, 1, 0.26, 2);
  const plugTail1 = loftSocketPlug(tail, -28, 1, 0.26, 2);
  const plugTail2 = loftSocketPlug(tail, -39, 1, 0.26, 2);
  const plugTail3 = loftSocketPlug(tail, -50, 1, 0.26, 2);

  const kernel = rig(assetId, vs, 'quadruped', ctx, {
    oral: { ...mouth.meta, back: 24, tip: 30 },
    limits: PANGOLIN_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    motionProfile: ctx.motionProfile ?? MOTION_PROFILE,
    availableActions: ctx.availableActions ?? AVAILABLE_ACTIONS,
    lodStep: 2,
  });
  _semWrapRigBones(kernel, (b) => b.startsWith('paw') ? 'iron' : 'forged_metal', [[0x454e58, 'forged_metal'], [0x293038, 'forged_metal'], [0x6b7684, 'forged_metal'], [0x8d6738, 'brass'], [0xb88b4a, 'brass'], [0x5c534a, 'skin_living'], [0x3e3832, 'skin_living'], [0x4e4842, 'skin_living'], [0x221d1c, 'skin_living'], [0x361b24, 'skin_living'], [0x87434d, 'skin_living'], [0x2e2420, 'skin_living'], [0xd47682, 'skin_living'], [0x8894a0, 'iron'], [0xbac5cf, 'iron'], [0x333b44, 'iron']], null);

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

  // 1. Pelvis (heavy armored hindquarters)
  part('pelvis', 'root', [0, 18, -10], [-14, 7, -22], [14, 34, 7], (draw) => {
    draw.loft(body, -19, 2, shadeIronScales);
    const [cy, rx, ry] = body(2);
    const caps = [[ 3, 0.86 ], [ 4, 0.66 ], [ 5, 0.42 ], [ 6, 0.18 ]];
    for (const [cz, sc] of caps) {
      const crx = Math.max(1, rx * sc);
      const cry = Math.max(1, ry * sc);
      for (let x = -Math.floor(crx); x <= Math.floor(crx); x++) {
        const dy = cry * Math.sqrt(Math.max(0, 1 - (x / crx) ** 2));
        for (let y = Math.ceil(cy - dy); y <= Math.floor(cy + dy); y++) {
          const c = shadeIronScales(x, y, cz, (y - cy) / cry);
          if (c != null) draw.point(x, y, cz, c);
        }
      }
    }
    // Raised overlapping dorsal iron-bronze armor plates
    for (let z = -16; z <= -5; z += 4) {
      const topY = 26.8 + (z + 16) * 0.26;
      paintArmorPlate(draw, 0, topY, z, 3.6, 1.5, 4.2, 0.22, true);
      for (const s of [-1, 1]) {
        paintArmorPlate(draw, s * 6.4, topY - 2.6, z - 1, 3.0, 1.4, 4.0, 0.14, false);
      }
    }
  });

  // 2. Torso (arched iron-plated carapace & muscular digging shoulders)
  part('torso', 'pelvis', [0, 20, 2], [-15, 8, Math.min(-10, plugTorsoPelvis.from)], [15, 36, 15], (draw) => {
    plugTorsoPelvis.draw(draw.loft, evalColor(PAL.ironScale, 0, 20, -4));
    _w16aLoftTube(draw.point, [[0, 20, 2, 7.6], [0, 19, -8, 6.8]], evalColor(PAL.ironScale, 0, 20, -4), { rxMul: 1.12, ryMul: 1.16, relief: (u, v, t) => Math.sin(t * 14.0) * 0.3 });
    draw.loft(body, -4, 14, shadeIronScales);
    // Raised staggered carapace shingles across arched spine
    for (let z = -2; z <= 10; z += 4) {
      const archY = 31.8 - Math.abs(z - 2) * 0.34;
      paintArmorPlate(draw, 0, archY + 0.8, z, 4.6, 2.1, 4.8, 0.26, true);
      for (const s of [-1, 1]) {
        paintArmorPlate(draw, s * 7.5, archY - 2.4, z - 1, 3.8, 1.8, 4.5, 0.18, false);
        paintArmorPlate(draw, s * 10.6, archY - 7.0, z - 2, 2.4, 1.3, 3.8, 0.08, true);
      }
    }
  });

  // 3. Neck (armored collar shingle hood)
  part('neck_0', 'torso', [0, 16, 14], [-9, 8, plugNeckTorso.from], [9, 25, 20], (draw) => {
    plugNeckTorso.draw(draw.loft, evalColor(PAL.ironScale, 0, 16, 13));
    draw.loft(body, 12, 19, shadeIronScales);
    paintArmorPlate(draw, 0, 21.8, 15, 3.8, 1.3, 3.8, 0.18, true);
    for (const s of [-1, 1]) {
      paintArmorPlate(draw, s * 4.8, 19.6, 14.5, 2.4, 1.2, 3.6, 0.12, false);
    }
  });

  // 4. Head (armored brow shield, small rounded ears, amber eyes, tapered narrow snout)
  partEye('head', 'neck_0', [0, 14, 18], [-8, 7, plugHeadNeck.from], [8, 22, 35], (draw, setMat) => {
    plugHeadNeck.draw(draw.loft, evalColor(PAL.ironScale, 0, 14, 17));
    const headSkin = (x, y, z, ny) => {
      if (z >= 32) return PAL.noseTip;
      if (z >= 27) return evalColor(PAL.snoutSkin, x, y, z);
      if (ny < -0.25) return evalColor(PAL.bellyHide, x, y, z);
      return shadeIronScales(x, y, z, ny);
    };
    draw.loft(head, 15, 34, (x, y, z, ny, nx, depth) => {
      if (Math.abs(x) >= 3 && (z - 23) ** 2 + (y - 14) ** 2 <= 1.8) return null;
      if (z >= 26 && z <= 27 && Math.abs(x) <= 2) {
        const ax = Math.abs(x);
        const yRoof = ax <= 1 ? 13 : 11;
        if (y < yRoof) return null;
        if (y === yRoof && ax === 0) return mouth.meta.palate;
        return headSkin(x, y, z, ny);
      }
      const col = mouth.upper(x, y, z, ny, nx, depth);
      if (col == null) return null;
      if (col === mouth.meta.throat || col === mouth.meta.palate || col === mouth.meta.gum) {
        return headSkin(x, y, z, ny);
      }
      return col;
    });

    // Interior-only sealed throat bulkhead at z = 24 wrapped in iron/belly skin
    for (let x = -2; x <= 2; x++) {
      for (let y = 9; y <= 13; y++) draw.point(x, y, 24, mouth.meta.throat);
      draw.point(x, 8, 24, evalColor(PAL.bellyHide, x, 8, 24));
    }
    for (let y = 9; y <= 13; y++) {
      for (const sx of [-3, 3]) draw.point(sx, y, 24, evalColor(PAL.bellyHide, sx, y, 24));
    }
    // Ensure dorsal snout roof covers palate at x = 0, z = 26..27 and side walls block ±X
    for (let z = 26; z <= 27; z++) {
      draw.point(0, 13, z, mouth.meta.palate);
      draw.point(0, 14, z, evalColor(PAL.snoutSkin, 0, 14, z));
      for (const sx of [-2, 2]) {
        for (let y = 11; y <= 13; y++) draw.point(sx, y, z, evalColor(PAL.snoutSkin, sx, y, z));
      }
      for (const sx of [-1, 1]) {
        draw.point(sx, 13, z, evalColor(PAL.snoutSkin, sx, 13, z));
      }
    }

    // Armored cranial shield plate & bronze nasal bridge ridge
    paintArmorPlate(draw, 0, 18.2, 20, 3.2, 1.1, 4.2, 0.12, true);
    for (const s of [-1, 1]) {
      // Protective brow ridge & deep-set amber eyes
      fillCapsule(draw, [s * 3.4, 15.6, 25.0], [s * 4.4, 16.0, 21.0], 1.0, 1.0, PAL.ironRim, 8);
      for (let x = Math.min(s * 3, s * 4); x <= Math.max(s * 3, s * 4); x++) {
        for (let y = 12; y <= 15; y++) {
          for (let z = 22; z <= 25; z++) {
            const isCore = y >= 13 && y <= 14 && z >= 23 && z <= 24;
            if (isCore) {
              const col = (Math.abs(x) === 4 && y === 14 && z === 24) ? PAL.eyeGlint
                : (Math.abs(x) === 4 && y === 14 && z === 23 ? PAL.eyePupil : PAL.eyeAmber);
              setMat(x, y, z, col, 'eye_cornea');
            } else if (y === 15 || y === 12 || z === 22 || z === 25) {
              setMat(x, y, z, PAL.ironRim, 'eyelid_skin');
            }
          }
        }
      }
      // Small thickened pangolin ear ridge
      fillEllipsoid(draw, s * 5.2, 15.2, 18.8, 1.1, 1.4, 1.2, PAL.ironDark);
    }
  });

  // 5. Jaw (articulated lower narrow snout via oralSculpt)
  part('jaw', 'head', hinge, [-4, 7, 22], [4, 13, 34], (draw) => {
    const jawSkin = (x, y, z, v) => {
      if (z >= 32) return PAL.noseTip;
      if (z >= 27) return evalColor(PAL.snoutSkin, x, y, z);
      return evalColor(PAL.bellyHide, x, y, z);
    };
    draw.loft(head, 23, 33, (x, y, z, v, u, depth) => {
      if (z >= 26 && z <= 27 && Math.abs(x) <= 2) {
        const ax = Math.abs(x);
        const troughY = ax <= 1 ? 9 : 11;
        if (y > troughY) return null;
        if (y === troughY && ax === 0) return mouth.meta.tongue;
        return jawSkin(x, y, z, v);
      }
      const col = mouth.lower(x, y, z, v, u, depth);
      if (col == null) return null;
      if (col === mouth.meta.tongue || col === mouth.meta.gum || col === mouth.meta.throat) {
        return jawSkin(x, y, z, v);
      }
      return col;
    });
    for (let z = 26; z <= 27; z++) {
      for (let x = -2; x <= 2; x++) {
        draw.point(x, 8, z, evalColor(PAL.bellyHide, x, 8, z));
      }
      draw.point(0, 9, z, mouth.meta.tongue);
      for (const sx of [-1, 1]) draw.point(sx, 9, z, evalColor(PAL.snoutSkin, sx, 9, z));
      for (const sx of [-2, 2]) {
        for (let y = 9; y <= 11; y++) draw.point(sx, y, z, evalColor(PAL.snoutSkin, sx, y, z));
      }
    }
    draw.point(0, 9, 28, evalColor(PAL.snoutSkin, 0, 9, 28));
    // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
    _w16aLoftTube(draw.point, [[-0.515, 11, 24, 1.25], [0.515, 11, 24, 1.25]], evalColor(PAL.bellyHide, 0, 11, 24), { rxMul: 1.12, ryMul: 1.16, relief: (u, v, t) => Math.sin(t * 14.0) * 0.3 });
  });

  // 6. Broad Flat Heavy-Plated 4-Segment Tail (tail_0..tail_3)
  part('tail_0', 'pelvis', [0, 14, -18], [-11, 7, -30], [11, 23, plugTailPelvis.to ?? -12], (draw) => {
    plugTailPelvis.draw(draw.loft, evalColor(PAL.ironScale, 0, 14, -18));
    draw.loft(tail, -29, -17, shadeIronScales);
    for (let z = -27; z <= -19; z += 4) {
      paintArmorPlate(draw, 0, 19.2 + (z + 27) * 0.2, z, 3.8, 1.3, 4.0, 0.16, true);
      for (const s of [-1, 1]) {
        paintArmorPlate(draw, s * 7.4, 13.6 + (z + 27) * 0.16, z, 1.8, 1.1, 3.6, 0.05, true);
      }
    }
  });

  part('tail_1', 'tail_0', [0, 12, -28], [-10, 6, -41], [10, 19, plugTail1.to ?? -22], (draw) => {
    plugTail1.draw(draw.loft, evalColor(PAL.ironScale, 0, 12, -28));
    draw.loft(tail, -40, -27, shadeIronScales);
    for (let z = -38; z <= -30; z += 4) {
      paintArmorPlate(draw, 0, 15.6 + (z + 38) * 0.18, z, 3.2, 1.2, 3.8, 0.14, true);
      for (const s of [-1, 1]) {
        paintArmorPlate(draw, s * 6.2, 11.2 + (z + 38) * 0.14, z, 1.7, 1.0, 3.4, 0.04, true);
      }
    }
  });

  part('tail_2', 'tail_1', [0, 10, -39], [-8, 5, -52], [8, 16, plugTail2.to ?? -34], (draw) => {
    plugTail2.draw(draw.loft, evalColor(PAL.ironScale, 0, 10, -39));
    draw.loft(tail, -51, -38, shadeIronScales);
    for (let z = -49; z <= -41; z += 4) {
      paintArmorPlate(draw, 0, 12.6 + (z + 49) * 0.16, z, 2.6, 1.05, 3.6, 0.12, false);
      for (const s of [-1, 1]) {
        paintArmorPlate(draw, s * 4.8, 9.4 + (z + 49) * 0.12, z, 1.5, 0.9, 3.2, 0.04, true);
      }
    }
  });

  part('tail_3', 'tail_2', [0, 8, -50], [-6, 4, -62], [6, 13, plugTail3.to ?? -45], (draw) => {
    plugTail3.draw(draw.loft, evalColor(PAL.ironScale, 0, 8, -50));
    draw.loft(tail, -60, -49, shadeIronScales);
    // Blunt bronze-iron club tip & lateral keel plates
    paintArmorPlate(draw, 0, 10.0, -54, 2.2, 0.95, 4.2, 0.08, true);
    fillEllipsoid(draw, 0, 7.6, -59.5, 2.5, 1.5, 1.8, PAL.ironRim);
  });

  // 7. Stout Armored Forelimbs with Massive Curved Rock-Excavating Iron Claws (flush at y = 0)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'FL' : 'FR';
    const sx = evenLo(s * 11);

    // Armored muscular shoulder & upper foreleg
    part(`leg_${side}_upper`, 'torso', [sx, 16, 8], [sx - 5, 7, 2], [sx + 5, 22, 14], (draw) => {
      fillCapsule(draw, [sx, 17.5, 7.5], [sx + s * 1.0, 9.2, 8.8], 4.4, 3.5, (x, y, z) =>
        shadeIronScales(x, y, z, 0.25)
      );
      paintArmorPlate(draw, sx + s * 1.8, 17.2, 8.2, 2.4, 1.3, 4.4, 0.1, true);
    });

    // Thick scaled digging forearm
    part(`leg_${side}_lower`, `leg_${side}_upper`, [sx + s * 1, 9, 9], [sx - 5, 2, 4], [sx + 5, 11, 15], (draw) => {
      fillCapsule(draw, [sx + s * 1.0, 9.4, 8.8], [sx + s * 0.6, 3.6, 10.6], 3.3, 2.7, (x, y, z) =>
        shadeIronScales(x, y, z, 0.15)
      );
    });

    // Heavy forepaw + 3 huge curved rock-excavating iron claws strictly flush at y = 0
    part(`paw_${side}`, `leg_${side}_lower`, [sx + s * 1, 4, 11], [sx - 6, 0, 6], [sx + 6, 6, 20], (draw) => {
      const px = evenLo(sx + s * 1);
      // Armored knuckle pad grounded cleanly at y = 0..3
      for (let dx = -2; dx <= 2; dx++) {
        for (let dz = 8; dz <= 12; dz++) {
          draw.point(px + dx, 0, dz, evalColor(PAL.bellyShade, px + dx, 0, dz));
          draw.point(px + dx, 1, dz, evalColor(PAL.ironDark, px + dx, 1, dz));
          draw.point(px + dx, 2, dz, evalColor(PAL.ironScale, px + dx, 2, dz));
          draw.point(px + dx, 3, dz, evalColor(PAL.ironScale, px + dx, 3, dz));
        }
      }
      // 3 massive curved rock-digging forged iron claws extending forward & curving to y = 0
      const clawOffsets = [-2.2, 0, 2.2];
      for (let ci = 0; ci < clawOffsets.length; ci++) {
        const cx = Math.round(px + clawOffsets[ci]);
        const len = ci === 1 ? 7 : 6;
        for (let i = 1; i <= len; i++) {
          const cz = 12 + i;
          const arch = i <= 3 ? 3 : i <= 5 ? 2 : 1;
          const col = i >= len - 1 ? PAL.clawEdge : i <= 2 ? evalColor(PAL.clawDark, cx, arch, cz) : evalColor(PAL.clawSteel, cx, arch, cz);
          draw.point(cx, 0, cz, col);
          draw.point(cx, 1, cz, col);
          if (arch >= 2) draw.point(cx, 2, cz, evalColor(PAL.clawSteel, cx, 2, cz));
          if (arch >= 3 && ci === 1) draw.point(cx, 3, cz, evalColor(PAL.ironRim, cx, 3, cz));
        }
      }
    });
  }

  // 8. Sturdy Armored Plantigrade Hindlegs & Feet (flush at y = 0)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'BL' : 'BR';
    const sx = evenLo(s * 10);

    part(`leg_${side}_upper`, 'pelvis', [sx, 15, -10], [sx - 5, 6, -16], [sx + 5, 21, -4], (draw) => {
      fillCapsule(draw, [sx, 16.5, -10.0], [sx + s * 0.5, 8.6, -11.4], 4.4, 3.4, (x, y, z) =>
        shadeIronScales(x, y, z, 0.25)
      );
      paintArmorPlate(draw, sx + s * 1.6, 15.8, -9.8, 2.4, 1.3, 4.2, 0.1, false);
    });

    part(`leg_${side}_lower`, `leg_${side}_upper`, [sx, 9, -11], [sx - 4, 2, -16], [sx + 4, 11, -7], (draw) => {
      fillCapsule(draw, [sx + s * 0.5, 8.8, -11.4], [sx, 3.4, -10.2], 3.1, 2.6, (x, y, z) =>
        shadeIronScales(x, y, z, 0.1)
      );
    });

    part(`paw_${side}`, `leg_${side}_lower`, [sx, 3, -10], [sx - 5, 0, -14], [sx + 5, 5, -4], (draw) => {
      // Broad plantigrade hind foot grounded flush at y = 0..2
      for (let dx = -2; dx <= 2; dx++) {
        for (let dz = -13; dz <= -8; dz++) {
          draw.point(sx + dx, 0, dz, evalColor(PAL.bellyShade, sx + dx, 0, dz));
          draw.point(sx + dx, 1, dz, evalColor(PAL.ironDark, sx + dx, 1, dz));
          draw.point(sx + dx, 2, dz, evalColor(PAL.ironScale, sx + dx, 2, dz));
        }
      }
      // 3 sturdy iron hind claws grounded at y = 0
      for (const dx of [-2, 0, 2]) {
        for (let dz = -7; dz <= -5; dz++) {
          const col = dz === -5 ? PAL.clawEdge : evalColor(PAL.clawSteel, sx + dx, 0, dz);
          draw.point(sx + dx, 0, dz, col);
          draw.point(sx + dx, 1, dz, col);
        }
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
  return buildIronscalePangolinRig(ASSET_ID, ctx);
}

function _w8aOrig_createInstance(ctx = {}) {
  return buildIronscalePangolinRig(ASSET_ID, ctx);
}

function _w8aOrig_build(ctx = {}) {
  return buildIronscalePangolinRig(ASSET_ID, ctx);
}

const PANGOLIN_ARCHETYPE_INSTANCE = new IsekaiMonsterEcologyArchetypeBase({
  id: ASSET_ID,
  name: '铁鳞穿山甲',
  nameEn: 'Ironscale Pangolin Beast',
  lore: '掘穴穿行于废矿铁脉的重装巨型穿山甲，通体覆以叠瓦状玄铁灰与古铜光泽厚鳞甲，粗壮前肢配巨大弯钩掘岩铁爪，遇险可蜷缩成铁球滚动碾压。',
  tags: [
    'monster',
    'ecology',
    'pangolin',
    'ironscale_pangolin',
    'armored_roller',
    'quadruped',
  ],
  rigCategory: 'quadruped',
  sizeTier: 'large_beast',
  threatRank: 'B',
  habitatBiome: 'abandoned_iron_vein',
  breakableParts: ['overlapping_iron_scales', 'excavator_foreclaws'],
  weaknessDamageType: 'thunder_piercing',
  voxelSize: VOXEL_SIZE,
  buildRigFn(opts = {}) {
    return buildIronscalePangolinRig(ASSET_ID, {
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
  name: '铁鳞穿山甲',
  nameEn: 'Ironscale Pangolin Beast',
  lore: '掘穴穿行于废矿铁脉的重装巨型穿山甲，通体覆以叠瓦状玄铁灰与古铜光泽厚鳞甲，粗壮前肢配巨大弯钩掘岩铁爪，遇险可蜷缩成铁球滚动碾压。',
  category: 'creature',
  domain: 'monsters',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  worldSize: Object.freeze({ w: 0.72, h: 0.78, d: 2.08 }),
  tags: Object.freeze([
    'monster',
    'ecology',
    'pangolin',
    'ironscale_pangolin',
    'armored_roller',
    'quadruped',
  ]),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 136,
    maxPrimitives: 196,
    sharedMaterialKeys: Object.freeze(['forged_metal', 'iron', 'brass', 'scale', 'plaster']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    threatRank: 'B',
    habitatBiome: 'abandoned_iron_vein',
    breakableParts: Object.freeze(['overlapping_iron_scales', 'excavator_foreclaws']),
    weaknessDamageType: 'thunder_piercing',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'ironscale_pangolin',
  }),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT,
  polymorphicInstance: PANGOLIN_ARCHETYPE_INSTANCE,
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
