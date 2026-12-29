/**
 * @file src/content/packs/fauna/b6_p2_pelagic_reef_turtle.js
 * S5_PHASE2 | Wave P2F08 | Seat neon04
 *
 * Asset: `c2_fauna_pelagic_reef_turtle`
 * Pack: `pack_c2_fauna_natural_wildlife`
 * Name: 远洋礁海龟 / Pelagic Reef Turtle
 *
 * V3.2 Aquatic Sea-Turtle Craft & Rig Highlights:
 * - Streamlined domed carapace sculpted via `axialProfile` + `loft` + `loftSocketPlug`
 *   with procedural hexagonal olive-jade & amber-tortoiseshell scute mosaic, serrated
 *   marginal rim, and pale cream-ivory plastron.
 * - Long wing-like two-segment rowing fore-flippers (`flipper_FL_inner -> flipper_FL_tip`,
 *   `flipper_FR_inner -> flipper_FR_tip`) and rudder hind-flippers (`flipper_BL`, `flipper_BR`)
 *   with smooth stroke kinematics in `solve()`, grounded flush at y = 0 on both LOD0 and LOD1.
 * - Mottled scaled retractable neck (`neck_0`), hooked-beak turtle skull (`head`) and
 *   independent `jaw` hinge sculpted via `oralSculpt` (`oral: mouth.meta`), plus short `tail_0`.
 * - Configured with `JointConstraints` (`jointLimits`) and `motionFit` (`preset: 'heavy'`).
 */

import { rig } from '../../../core/VoxelV3RigKernel.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../core/creature_motion/JointConstraints.js';
import { NaturalFaunaSizeTierArchetypeBase } from '../../../registry/PolymorphicBaseClasses.js';
import { CONTRACT_VERSION } from '../../../contracts/validators.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "chelonian_turtle",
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
      lashHex: '#221b18',
      eyelidHex: "#4d5c48",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.1,
      eyeGlowHex: "#e6c656",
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
        -0.112,
        0.048,
        0.112
      ],
      "max": [
        -0.096,
        0.08,
        0.144
      ]
    },
    "center": [
      -0.104,
      0.064,
      0.128
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.016,
    "pupilShape": "Round",
    "irisHex": "#e6c656",
    "eyelidHex": 6126156,
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e6c656",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.112,
        0.048,
        0.112
      ],
      "max": [
        0.128,
        0.08,
        0.144
      ]
    },
    "center": [
      0.12,
      0.064,
      0.128
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.016,
    "pupilShape": "Round",
    "irisHex": "#e6c656",
    "eyelidHex": 6126156,
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#e6c656",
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


export const ASSET_ID = 'c2_fauna_pelagic_reef_turtle';
export const PACK_ID = 'pack_c2_fauna_natural_wildlife';
const VOXEL_SIZE_M = 0.016;

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function evenLo(v) {
  return v - (Math.abs(v) % 2);
}

// Olive-jade carapace, amber tortoiseshell scutes, cream plastron & spotted sea-turtle skin (never 0)
const PAL = Object.freeze({
  // Hexagonal tortoiseshell carapace scutes
  scuteSeam: 0x262118,
  oliveDeep: 0x2c4a34,
  oliveJade: 0x3f6b47,
  amberTort: 0x9c6b2f,
  amberGold: 0xc99442,
  rimEdge: 0x6e5c3b,
  // Pale cream-ivory plastron belly shell
  plastronLight: 0xe8dec2,
  plastronMid: 0xd4c6a3,
  plastronSeam: 0xa89976,
  underCore: 0x3b4d3c,
  // Mottled olive-teal & sandy sea-turtle skin & flipper scales
  skinDark: 0x2e453b,
  skinOlive: 0x4b6b58,
  skinSpot: 0x7e8f6b,
  skinBelly: 0xc2b895,
  flipperTip: 0x243830,
  // Hooked keratin beak & eyes
  beakHorn: 0x8f7a56,
  beakEdge: 0x5c4c34,
  eyeRim: 0x1b2420,
  eyeDark: 0x13181a,
  eyeGlint: 0x8fd6d1,
  // Oral cavity anatomy (matching oralSculpt throat 0x351d29)
  throat: 0x351d29,
  palate: 0x7d3a45,
  gum: 0x2e2420,
  tongue: 0xc76d78,
});

// Procedural hexagonal scute pattern on the domed carapace
function shadeCarapace(x, y, z, v = 0) {
  // Pale cream-ivory plastron on the flat bottom
  if (y <= 5 || v < -0.52) {
    if (Math.abs(x) <= 1 || z % 10 === 0) return PAL.plastronSeam;
    return hash3(x >> 1, y, z >> 1) > 0.45 ? PAL.plastronLight : PAL.plastronMid;
  }
  // Marginal rim border around shell perimeter
  if (y <= 9 && (Math.abs(x) >= 21 || z <= -28 || z >= 21)) {
    return (x + z) % 5 === 0 ? PAL.scuteSeam : PAL.rimEdge;
  }
  // Hexagonal scute grid in (x, z)
  const qx = x / 9.5;
  const qz = z / 10.5;
  const row = Math.round(qz);
  const offset = (row & 1) * 0.5;
  const col = Math.round(qx - offset);
  const dx = Math.abs(qx - (col + offset));
  const dz = Math.abs(qz - row);
  const hexDist = Math.max(dx * 0.866 + dz * 0.5, dz);
  if (hexDist > 0.45) return PAL.scuteSeam;
  const cellHash = hash3(col + 17, 3, row + 29);
  const localN = hash3(x >> 1, y >> 1, z >> 1);
  if (hexDist > 0.34) return cellHash > 0.45 ? PAL.amberTort : PAL.oliveDeep;
  if (cellHash > 0.55) {
    return localN > 0.55 ? PAL.amberGold : PAL.amberTort;
  }
  return localN > 0.5 ? PAL.oliveJade : PAL.oliveDeep;
}

function shadeTurtleSkin(x, y, z, v = 0) {
  const n = hash3(x >> 1, y >> 1, z >> 1);
  if (v < -0.4) return PAL.skinBelly;
  if (((x * 3 + z * 5) & 7) === 0 && n > 0.4) return PAL.skinSpot;
  if (n > 0.62) return PAL.skinOlive;
  return PAL.skinDark;
}

function createEyeSculptor(r) {
  let eyeG = null;
  let eyeLo = null;
  const origBone = r.bone.bind(r);
  const bone = (name, parent, pivot, dims, pivotInGrid, fn) => {
    if (!fn) return origBone(name, parent, pivot, dims, pivotInGrid);
    return origBone(name, parent, pivot, dims, pivotInGrid, (g) => {
      const prevG = eyeG;
      const prevLo = eyeLo;
      if (name === 'head' || name === 'eye_L' || name === 'eye_R') {
        eyeG = g;
        eyeLo = [pivot[0] - pivotInGrid[0], pivot[1] - pivotInGrid[1], pivot[2] - pivotInGrid[2]];
      }
      fn(g);
      eyeG = prevG;
      eyeLo = prevLo;
    });
  };
  const part = sculptor({ bone });
  const eyeSet = (x, y, z, color, mat) => {
    if (!eyeG || !eyeLo) return;
    const xi = Math.round(x);
    const yi = Math.round(y);
    const zi = Math.round(z);
    const lx = xi - eyeLo[0];
    const ly = yi - eyeLo[1];
    const lz = zi - eyeLo[2];
    if (lx >= 0 && lx < eyeG.dimX && ly >= 0 && ly < eyeG.dimY && lz >= 0 && lz < eyeG.dimZ) {
      const c = typeof color === 'function' ? color(xi, yi, zi) : color;
      if (c != null) {
        eyeG.clear(lx, ly, lz);
        eyeG.set(lx, ly, lz, 0x161414, 1);
        eyeG.set(lx, ly, lz, c, mat);
      }
    }
  };
  const eyeBox = (x0, y0, z0, x1, y1, z1, colorOrFn, mat) => {
    const xa = Math.min(x0, x1), xb = Math.max(x0, x1);
    const ya = Math.min(y0, y1), yb = Math.max(y0, y1);
    const za = Math.min(z0, z1), zb = Math.max(z0, z1);
    for (let z = za; z <= zb; z++) {
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const c = typeof colorOrFn === 'function' ? colorOrFn(x, y, z) : colorOrFn;
          if (c != null) eyeSet(x, y, z, c, mat);
        }
      }
    }
  };
  return { part, eyeSet, eyeBox };
}

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: 0.3,
  nightGlow: 0.15,
  moodTint: 'natural_amber',
});
export const eyeProfile = EYE_PROFILE;

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.112, 0.016, 0.096]),
      max: Object.freeze([-0.08, 0.112, 0.16]),
    }),
    center: Object.freeze([-0.096, 0.064, 0.128]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.016,
    pupilShape: 'Round',
    irisHex: 0x3a4d34,
    eyelidHex: 0x5d7a4c,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.096, 0.016, 0.096]),
      max: Object.freeze([0.128, 0.112, 0.16]),
    }),
    center: Object.freeze([0.112, 0.064, 0.128]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.016,
    pupilShape: 'Round',
    irisHex: 0x3a4d34,
    eyelidHex: 0x5d7a4c,
    nocturnal: false,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;

export const TURTLE_MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 1.18,
  sway: 0.04,
  lateral: 0.032,
  counter: 0.036,
  tailLag: 0.55,
  crestLag: 0.2,
  breathHz: 0.34,
  breath: 0.01,
  curiosity: 0.28,
  windup: 0.36,
  strike: 0.16,
  recovery: 0.42,
  eyeProfile: EYE_PROFILE,
  anatomicalPreset: 'heavy',
  bendSign: 1,
  eyeSockets: EYE_SOCKETS,
  intelligenceTier: 'Low',
  attackStyle: 'tail_whip',
  emergentActions: Object.freeze(['sun_bask', 'tail_swish', 'doze', 'sleep', 'flee_panic']),
});

export const TURTLE_AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'swim',
  'dive',
  'surface',
  'attack',
  'attack_bite',
  'backstep',
  'hit_flinch',
  'sleep',
  'death',
]);

export const TURTLE_JOINT_LIMITS = Object.freeze({
  neck_0: jointLimits('neck_0', false, { rx: [-0.35, 0.35], ry: [-0.55, 0.55], rz: [-0.2, 0.2] }),
  head: jointLimits('head', false, { rx: [-0.3, 0.35], ry: [-0.45, 0.45], rz: [-0.18, 0.18] }),
  flipper_FL_inner: jointLimits('flipper_FL_inner', false, { rx: [-0.65, 0.65], ry: [-0.75, 0.75], rz: [-0.55, 0.55] }),
  flipper_FR_inner: jointLimits('flipper_FR_inner', false, { rx: [-0.65, 0.65], ry: [-0.75, 0.75], rz: [-0.55, 0.55] }),
  flipper_FL_tip: jointLimits('flipper_FL_tip', false, { rx: [-0.55, 0.55], ry: [-0.45, 0.45], rz: [-0.45, 0.45] }),
  flipper_FR_tip: jointLimits('flipper_FR_tip', false, { rx: [-0.55, 0.55], ry: [-0.45, 0.45], rz: [-0.45, 0.45] }),
});

// Continuous streamlined reef turtle axial profile [z, centreY, rx, ry] from short tail (-42) to hooked beak (+50)
const TURTLE_SECTIONS = axialProfile([
  [-42, 7.5, 2.2, 2.2],
  [-34, 9.0, 9.5, 5.2],
  [-24, 13.0, 21.0, 11.2],
  [-8, 15.2, 25.5, 13.8],
  [8, 15.0, 24.8, 13.4],
  [22, 12.2, 17.5, 9.6],
  [28, 11.5, 7.2, 6.4],
  [35, 12.8, 8.2, 7.6],
  [43, 12.6, 7.6, 7.2],
  [52, 11.8, 4.8, 5.0],
]);

// Heavy motionFit with FL/FR/BL/BR flipper contacts grounded at y = 0 + muzzle beak anchor
const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const TURTLE_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'heavy',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['flipper_FL_inner', 'flipper_FL_tip']),
      at: Object.freeze([-0.14, -5 * VOXEL_SIZE_M, 0.04]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['flipper_FR_inner', 'flipper_FR_tip']),
      at: Object.freeze([0.14, -5 * VOXEL_SIZE_M, 0.04]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['flipper_BL_base', 'flipper_BL']),
      at: Object.freeze([-0.06, -5 * VOXEL_SIZE_M, -0.06]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['flipper_BR_base', 'flipper_BR']),
      at: Object.freeze([0.06, -5 * VOXEL_SIZE_M, -0.06]),
      ...FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -0.02, 0.28]),
      ...FIT_FRAME,
    }),
  ]),
});
export const MOTION_FIT = TURTLE_MOTION_FIT;
export const motionFit = TURTLE_MOTION_FIT;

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

function _w8aOrig_buildVisual(ctx = {}) {
  const jawHinge = [0, 11, 33];
  const mouth = oralSculpt(TURTLE_SECTIONS, {
    hinge: jawHinge,
    lip: () => 12,
    tip: 51,
    baleen: false,
    skin: (x, y, z, v) => (z >= 45 ? PAL.beakHorn : shadeTurtleSkin(x, y, z, v)),
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'quadruped', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: TURTLE_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? TURTLE_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? TURTLE_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? TURTLE_AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      // Graceful figure-8 sea-turtle flipper rowing during swim/walk/run/idle
      const isSwim = clip === 'swim' || clip === 'dive' || clip === 'surface';
      const amp = isSwim ? 0.42 : clip === 'run' ? 0.36 : clip === 'walk' ? 0.24 : 0.05;
      const freq = isSwim ? 3.2 : clip === 'run' ? 5.2 : 2.6;
      const phase = t * freq;
      if (n.name === 'flipper_FL_inner' || n.name === 'flipper_FR_inner') {
        const s = n.side;
        n.rotation.z += s * amp * Math.sin(phase);
        n.rotation.y += s * amp * 0.55 * Math.cos(phase);
      } else if (n.name === 'flipper_FL_tip' || n.name === 'flipper_FR_tip') {
        const s = n.side;
        n.rotation.z += s * amp * 0.65 * Math.sin(phase - 0.65);
      } else if (n.name === 'flipper_BL' || n.name === 'flipper_BR') {
        n.rotation.x += amp * 0.35 * Math.sin(phase + n.side * 0.6);
      }
    },
  });

  const _turtlePal = [
    0x262118, 'scale', 0x2c4a34, 'scale', 0x3f6b47, 'scale', 0x9c6b2f, 'scale',
    0xc99442, 'scale', 0x6e5c3b, 'scale', 0x3b4d3c, 'scale',
    0x2e453b, 'scale', 0x4b6b58, 'scale', 0x7e8f6b, 'scale', 0xc2b895, 'scale', 0x243830, 'scale',
    0xe8dec2, 'plaster', 0xd4c6a3, 'plaster', 0xa89976, 'plaster', 0x8f7a56, 'plaster', 0x5c4c34, 'plaster',
    0x351d29, 'skin_living', 0x7d3a45, 'skin_living', 0x2e2420, 'skin_living', 0xc76d78, 'skin_living',
  ];
  _w13WrapBones(
    rigHandle,
    (n) => (/plastron|jaw|beak/i.test(n) ? 'plaster' : 'scale'),
    (n, r, g, b, p) => {
      const rgb = ((r & 255) << 16) | ((g & 255) << 8) | (b & 255);
      const m = _i6w13SemPick(rgb, _turtlePal, p);
      if (m === 'skin_living' && !/head|jaw|neck/i.test(n)) return 'scale';
      return m;
    },
  );

  const { part, eyeBox } = createEyeSculptor(rigHandle);

  // 1. AXIAL CARAPACE & RETRACTABLE NECK: pelvis -> torso -> neck_0 + tail_0
  const axialSpecs = [
    { name: 'pelvis', parent: 'root', from: -34, to: -6, pivot: -18, bend: 0.24 },
    { name: 'torso', parent: 'pelvis', from: -6, to: 22, pivot: -6, bend: 0.22 },
    { name: 'neck_0', parent: 'torso', from: 22, to: 33, pivot: 22, bend: 0.42 },
    { name: 'tail_0', parent: 'pelvis', from: -38, to: -34, pivot: -34, bend: 0.42 },
    { name: 'tail_1', parent: 'tail_0', from: -42, to: -38, pivot: -38, bend: 0.42 },
  ];

  for (const { name, parent, from, to, pivot, bend } of axialSpecs) {
    const isTail = name === 'tail_0' || name === 'tail_1';
    const isShell = name === 'pelvis' || name === 'torso';
    const plug =
      parent === 'root'
        ? null
        : loftSocketPlug(TURTLE_SECTIONS, pivot, isTail ? 1 : -1, bend, 2);
    const [pivotCy] = TURTLE_SECTIONS(pivot);
    const zLo = evenLo(Math.min(from - 4, plug?.from ?? from));
    const zHi = Math.max(to + 4, plug?.to ?? to);

    part(
      name,
      parent,
      [0, Math.round(pivotCy), pivot],
      [evenLo(-28), 0, zLo],
      [28, 34, zHi],
      ({ point, loft, rod }) => {
        plug?.draw(loft, PAL.underCore);
        if (parent !== 'root') {
          const [cy, w, h] = TURTLE_SECTIONS(pivot);
          const hubR = Math.max(2.4, Math.min(w, h) - 0.8);
          const dir = isTail ? 1 : -1;
          const pZ = Math.max(-42, Math.min(52, pivot + dir * 4));
          const [pCy] = TURTLE_SECTIONS(pZ);
          rod(
            [
              [0, cy, pivot, hubR],
              [0, pCy, pZ, hubR * 0.9],
            ],
            PAL.underCore
          );
        }

        loft(TURTLE_SECTIONS, from, to, (x, y, z, v) => {
          if (isShell) {
            // Flatten bottom plastron cleanly at y = 2..5
            if (y < 2) return null;
            return shadeCarapace(x, y, z, v);
          }
          return shadeTurtleSkin(x, y, z, v);
        });

        // Serrated marginal scute rim flaring gently along carapace flanks
        if (isShell) {
          for (let z = from; z <= to; z += 4) {
            const [, rx] = TURTLE_SECTIONS(z);
            const edgeX = Math.round(rx);
            for (const s of [-1, 1]) {
              fillEllipsoid(point, s * edgeX, 6, z, 2.2, 1.8, 2.0, PAL.rimEdge);
            }
          }
          // Grounded cream-ivory plastron keel resting solidly down to y = 0..2
          for (let z = Math.max(-20, from); z <= Math.min(16, to); z++) {
            for (let x = -14; x <= 14; x++) {
              const r2 = (x / 14.5) ** 2 + (z / 21) ** 2;
              if (r2 <= 1) {
                point(x, 0, z, PAL.plastronMid);
                point(x, 1, z, PAL.plastronLight);
              }
            }
          }
        }
      }
    );
  }

  // 2. HEAD: Hooked-beak sea turtle skull with vaulted chewing oral cavity (`oralSculpt.upper`) & dark glossy eyes
  const headPlug = loftSocketPlug(TURTLE_SECTIONS, 33, -1, 0.4, 2);
  part(
    'head',
    'neck_0',
    [0, 12, 33],
    [evenLo(-11), evenLo(4), evenLo(Math.min(28, headPlug.from))],
    [11, 24, 54],
    ({ point, loft }) => {
      headPlug.draw(loft, PAL.underCore);
      // Solid cranial throat housing behind jaw hinge
      fillEllipsoid(point, 0, 11, 32, 9.0, 6.6, 6.4, PAL.throat);

      loft(TURTLE_SECTIONS, 33, 52, (x, y, z, v, u, depth) => {
        if (z >= jawHinge[2] && z <= 51) {
          return mouth.upper(x, y, z, v, u, depth);
        }
        return z >= 45 ? PAL.beakHorn : shadeTurtleSkin(x, y, z, v);
      });

      mouth.dentition({ point }, true);

      // Hooked sea-turtle keratin beak tip curving downward at z = 49..51
      for (let x = -2; x <= 2; x++) {
        point(x, 11, 52, PAL.beakHorn);
        point(x, 10, 53, PAL.beakEdge);
      }

      // Glossy deep-sea turtle eyes (`eye_cornea`) with orbital rims (`eyelid_skin`)
      for (const s of [-1, 1]) {
        eyeBox(s * 6, 17, 39, s * 7, 18, 42, PAL.eyeRim, 'eyelid_skin');
        eyeBox(s * 6, 13, 39, s * 7, 14, 42, PAL.eyeRim, 'eyelid_skin');
        eyeBox(s * 6, 15, 40, s * 7, 16, 41, (x, y, z) => (
          y === 16 && z === 41 ? PAL.eyeGlint : PAL.eyeDark
        ), 'eye_cornea');
      }
    }
  );

  // 3. JAW: Independent hinged lower turtle beak mandible (`oralSculpt.lower` + condyle)
  part(
    'jaw',
    'head',
    jawHinge,
    [evenLo(-10), evenLo(4), evenLo(29)],
    [10, 16, 53],
    ({ point, loft, rod }) => {
      // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
      rod([[-2.55, 11, 33, 4], [2.55, 11, 33, 4]], mouth.meta.gum);
      loft(TURTLE_SECTIONS, jawHinge[2], 51, (x, y, z, v, u, depth) =>
        mouth.lower(x, y, z, v, u, depth)
      );
      mouth.dentition({ point }, false);
    }
  );

  // 4. LONG WING-LIKE TWO-SEGMENT FORE-FLIPPERS: flipper_FL/FR_inner -> flipper_FL/FR_tip
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'FL' : 'FR';
    const shX = s * 18;
    const midX = s * 34;
    const tipX = s * 48;

    part(
      `flipper_${side}_inner`,
      'torso',
      [shX, 7, 14],
      [evenLo(Math.min(shX, midX) - 5), 0, evenLo(4)],
      [Math.max(shX, midX) + 5, 13, 24],
      ({ point, rod }) => {
        // Broad hydrofoil inner flipper blade
        rod(
          [
            [shX, 7, 14, 4.4],
            [s * 26, 6, 16, 3.8],
            [midX, 5, 14, 3.4],
          ],
          shadeTurtleSkin
        );
        // Leading-edge hydrofoil camber scales & flattened blade
        for (let i = 0; i <= 16; i++) {
          const t = i / 16;
          const bx = Math.round(shX + (midX - shX) * t);
          const bz = Math.round(14 + Math.sin(t * Math.PI) * 3);
          const chord = Math.round(5.5 - t * 1.2);
          for (let dz = -chord; dz <= chord; dz++) {
            const col = dz >= chord - 1 ? PAL.skinSpot : shadeTurtleSkin(bx, 5, bz + dz, 0);
            point(bx, 5, bz + dz, col);
            point(bx, 6, bz + dz, col);
          }
        }
      }
    );

    part(
      `flipper_${side}_tip`,
      `flipper_${side}_inner`,
      [midX, 5, 14],
      [evenLo(Math.min(midX, tipX) - 4), 0, evenLo(0)],
      [Math.max(midX, tipX) + 4, 10, 22],
      ({ point, rod }) => {
        // Swept-back tapering outer rowing wingtip with grounded leading pad at y = 0..2
        rod(
          [
            [midX, 5, 14, 3.2],
            [s * 41, 3, 10, 2.4],
            [tipX, 1, 4, 1.4],
          ],
          (x, y, z) => (Math.abs(x) >= 44 ? PAL.flipperTip : shadeTurtleSkin(x, y, z, 0))
        );
        for (let i = 0; i <= 14; i++) {
          const t = i / 14;
          const bx = Math.round(midX + (tipX - midX) * t);
          const by = Math.max(0, Math.round(4 - t * 4));
          const bz = Math.round(14 - t * 10);
          const chord = Math.max(1, Math.round(4.2 * (1 - t * 0.65)));
          for (let dz = -chord; dz <= chord; dz++) {
            point(bx, by, bz + dz, t > 0.7 ? PAL.flipperTip : shadeTurtleSkin(bx, by, bz + dz, 0));
            point(bx, by + 1, bz + dz, shadeTurtleSkin(bx, by + 1, bz + dz, 0));
          }
        }
        // Flat grounded contact patch at y = 0..1 under outer flipper elbow
        for (let dz = -2; dz <= 2; dz++) {
          for (let dx = -2; dx <= 2; dx++) {
            point(s * 42 + dx, 0, 9 + dz, PAL.skinBelly);
            point(s * 42 + dx, 1, 9 + dz, PAL.skinDark);
          }
        }
      }
    );
  }

  // 5. RUDDER HIND-FLIPPERS: flipper_BL_base -> flipper_BL, flipper_BR_base -> flipper_BR
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'BL' : 'BR';
    const hipX = s * 14;
    const midX = s * 20;

    part(
      `flipper_${side}_base`,
      'pelvis',
      [hipX, 6, -24],
      [evenLo(Math.min(hipX, midX) - 4), 0, evenLo(-30)],
      [Math.max(hipX, midX) + 4, 10, -18],
      ({ rod }) => {
        rod(
          [
            [hipX, 6, -24, 3.4],
            [midX, 5, -27, 2.8],
          ],
          shadeTurtleSkin
        );
      }
    );

    part(
      `flipper_${side}`,
      `flipper_${side}_base`,
      [midX, 5, -27],
      [evenLo(Math.min(midX, s * 28) - 4), 0, evenLo(-40)],
      [Math.max(midX, s * 28) + 4, 9, -23],
      ({ point, rod }) => {
        // Broad paddle-shaped rudder hind flipper resting flush at y = 0..2
        rod(
          [
            [midX, 5, -27, 2.8],
            [s * 24, 3, -32, 2.4],
            [s * 26, 1, -37, 1.8],
          ],
          shadeTurtleSkin
        );
        for (let z = -37; z <= -28; z++) {
          for (let x = Math.min(s * 20, s * 27); x <= Math.max(s * 20, s * 27); x++) {
            const dx = (x - s * 23.5) / 4.2;
            const dz = (z - -32.5) / 5.2;
            if (dx * dx + dz * dz <= 1) {
              point(x, 0, z, PAL.skinBelly);
              point(x, 1, z, shadeTurtleSkin(x, 1, z, 0));
              point(x, 2, z, PAL.skinOlive);
            }
          }
        }
      }
    );
  }

  return rigHandle.complete();
}

function _w8aOrig_build(ctx = {}) {
  return buildVisual(ctx);
}

function _w8aOrig_createInstance() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ASSET_ID,
    name: '远洋礁海龟',
    nameEn: 'Pelagic Reef Turtle',
    lore: '巡游于珊瑚礁与暖流外海的流线海龟，背甲覆满橄榄翠玉与琥珀玳瑁色六边形盾片，双翼前鳍舒展划水如飞，鹰钩喙专啄海绵与礁藻。',
    icon: `icon_${ASSET_ID}`,
    tags: ['fauna', 'wildlife', 'turtle', 'aquatic', 'reef', 'pelagic'],
    sizeTier: 'medium_fauna',
    bodySizeM: 1.5,
    rigCategory: 'quadruped',
    voxelSize: VOXEL_SIZE_M,
    habitatMedium: 'aquatic',
    dietType: 'omnivore',
    buildRigFn() {
      return buildVisual({
        lodLevel: 0,
        motionProfile: TURTLE_MOTION_PROFILE,
        availableActions: TURTLE_AVAILABLE_ACTIONS,
      });
    },
  });
}

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '远洋礁海龟',
  nameEn: 'Pelagic Reef Turtle',
  category: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  rigCategory: 'quadruped',
  sizeTier: 'medium_fauna',
  contractVersion: CONTRACT_VERSION,
  voxelSizeMeters: VOXEL_SIZE_M,
  tags: Object.freeze(['fauna', 'wildlife', 'turtle', 'aquatic', 'reef', 'pelagic']),
  eyeSockets: EYE_SOCKETS,
  motionProfile: TURTLE_MOTION_PROFILE,
  availableActions: TURTLE_AVAILABLE_ACTIONS,
  createInstance,
  buildVisual(ctx = {}) {
    const handle = buildVisual(ctx);
    if (ctx.scope?.onDispose) {
      const dispose = handle.dispose.bind(handle);
      const cancel = ctx.scope.onDispose(dispose);
      handle.dispose = () => {
        cancel?.();
        dispose();
      };
    }
    return handle;
  },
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

function _w13WrapBones(rigObj, bonePrimaryFn, classifyRgbFn) {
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
            const matId = g._resolveMatId(nextKey);
            if (matId > 0) cells[i] = (((matId & 0xFF) << 24) | rgb) >>> 0;
          }
        }
      }
    },
  );
  return rigObj;
}

function _i6w13SemPick(rgb, pal, fallback) {
  const r = (rgb >>> 16) & 255, g = (rgb >>> 8) & 255, b = rgb & 255;
  let best = fallback, bestD = 1e12;
  for (let i = 0; i < pal.length; i += 2) {
    const h = pal[i];
    const dr = r - ((h >>> 16) & 255);
    const dg = g - ((h >>> 8) & 255);
    const db = b - (h & 255);
    const d = dr * dr + dg * dg + db * db;
    if (d < bestD) { bestD = d; best = pal[i + 1]; }
  }
  return best;
}
