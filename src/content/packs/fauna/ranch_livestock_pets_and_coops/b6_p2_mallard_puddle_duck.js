/**
 * @file src/content/packs/fauna/ranch_livestock_pets_and_coops/b6_p2_mallard_puddle_duck.js
 * S5_PHASE2 | Wave P2F18 | Seat neon04
 *
 * Asset: `c8_rnch_mallard_puddle_duck`
 * Pack: `pack_c8_ranch_livestock_pets_and_coops`
 * Name: 绿头水麻鸭 / Green-Headed Puddle Duck
 *
 * V3.2 Ranch Waterfowl Craft & Rig Highlights:
 * - Plump ranch-raised mallard drake lofted continuously via `axialProfile` + `loft` + `loftSocketPlug`:
 *   glossy iridescent emerald-green head and upper neck, crisp white neck collar, rich chestnut breast,
 *   silver-buff vermiculated body feathers, upward-curled ink-black drake tail feathers (`tail_0`),
 *   and broad butter-yellow duck bill articulated via `oralSculpt` (`oral: mouth.meta`) with `jaw`.
 * - Mandatory 4-segment articulated avian wings (`wing_L/R_shoulder -> inner -> wrist -> tip`)
 *   displaying the signature iridescent blue-violet wing speculum bordered in white and black.
 * - Bipedal orange webbed feet (`leg_L/R_upper -> leg_L/R_lower -> foot_L/R`) resting flush at y = 0
 *   on both LOD0 and LOD1, paired with `JointConstraints` (`jointLimits`) and bipedal `motionFit`
 *   (`preset: 'humanoid'`, L/R contacts + `muzzle` bill anchor).
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { NaturalFaunaSizeTierArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';

// --- Wave-8A Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "poultry_waterfowl_songbird",
  archetype: "avian_percher_and_raptor",
  intelligenceTier: "Low",
  dignityTier: "SkittishPrey",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.0095,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: '#221b18',
      eyelidHex: "#5a4e44",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.05,
      eyeGlowHex: "#f0c452",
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
        -0.05705,
        0.0285,
        0.03795
      ],
      "max": [
        -0.03805,
        0.0475,
        0.05695
      ]
    },
    "center": [
      -0.04755,
      0.038,
      0.04745
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.0095,
    "pupilShape": "Round",
    "irisHex": "#f0c452",
    "eyelidHex": "#157355",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0c452",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.04745,
        0.0285,
        0.03795
      ],
      "max": [
        0.06645,
        0.0475,
        0.05695
      ]
    },
    "center": [
      0.05695,
      0.038,
      0.04745
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.0095,
    "pupilShape": "Round",
    "irisHex": "#f0c452",
    "eyelidHex": "#157355",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0c452",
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


export const ASSET_ID = 'c8_rnch_mallard_puddle_duck';
export const PACK_ID = 'pack_c8_ranch_livestock_pets_and_coops';
const VOXEL_SIZE_M = 0.0095;

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function evenLo(v) {
  return v - (Math.abs(v) % 2);
}

// Ranch Mallard Puddle Duck palette (never 0)
const PAL = Object.freeze({
  // Glossy iridescent emerald-green drake head & neck
  emeraldDark: 0x0d4a38,
  emeraldMid: 0x157355,
  emeraldSheen: 0x26a175,
  emeraldTeal: 0x1a827a,
  // Crisp white neck ring
  neckWhite: 0xf6f4ec,
  // Rich chestnut breast
  chestDark: 0x5e271b,
  chestMid: 0x803726,
  chestWarm: 0x9c4b34,
  // Plump silver-buff vermiculated ranch plumage & warm brown back
  bodyLight: 0xc9cbc8,
  bodySilver: 0xa6aaa8,
  bodySlate: 0x7c8285,
  backBrown: 0x635345,
  underCore: 0x6e6961,
  // Signature blue-violet wing speculum bordered in crisp white & ink black
  specBlue: 0x264bc2,
  specViolet: 0x513ab5,
  specWhite: 0xf4f2ed,
  specBlack: 0x1a1c22,
  flightDark: 0x454448,
  // Curled ink-black drake tail feathers & pale outer trim
  tailBlack: 0x181a20,
  tailCream: 0xe8e4d8,
  // Broad butter-yellow duck bill & dark tip nail
  billYellow: 0xebb42d,
  billBright: 0xf7cb4d,
  billShadow: 0xc98e1e,
  billNail: 0x2b241d,
  // Glossy dark eyes & bright orange webbed feet
  eyeDark: 0x161414,
  eyeGlint: 0xe6eef6,
  footOrange: 0xe85d1e,
  footBright: 0xf57e36,
  footWeb: 0xc94916,
  // Oral cavity anatomy (matching oralSculpt throat 0x351d29)
  throat: 0x351d29,
  palate: 0x8f434a,
  gum: 0x2e2420,
  tongue: 0xd97a7e,
});

function shadeEmeraldHead(x, y, z) {
  const n = hash3(x, y, z);
  if (y >= 36 && n > 0.52) return PAL.emeraldSheen;
  if (Math.abs(x) >= 5 && n > 0.48) return PAL.emeraldTeal;
  return n > 0.32 ? PAL.emeraldMid : PAL.emeraldDark;
}

function shadeDuckBody(x, y, z, v = 0) {
  const n = hash3(x >> 1, y >> 1, z >> 1);
  // Warm chestnut breast forward (z >= 4)
  if (z >= 4 && v < 0.36) {
    if (n > 0.65) return PAL.chestWarm;
    return n > 0.25 ? PAL.chestMid : PAL.chestDark;
  }
  // Ink-black drake rump at rear (z <= -16)
  if (z <= -16) {
    return v < -0.2 ? PAL.tailCream : PAL.tailBlack;
  }
  // Warm brown mantle across upper back
  if (v > 0.44 && Math.abs(x) <= 7) {
    return n > 0.45 ? PAL.backBrown : PAL.bodySlate;
  }
  // Vermiculated silver-grey flanks & pale belly
  if (v < -0.45) return PAL.bodyLight;
  return ((x + z) & 2) === 0 ? PAL.bodyLight : (n > 0.4 ? PAL.bodySilver : PAL.bodySlate);
}

export const DUCK_EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: false,
  moodTint: 'amber_alert',
});

export const DUCK_EYE_SOCKETS = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.05705, 0.0285, 0.03795], max: [-0.03805, 0.0475, 0.05695] }, center: [-0.04755, 0.038, 0.04745], facing: [-1, 0, 0], voxelSize: 0.0095, pupilShape: 'Round', irisHex: '#3b2a1c', eyelidHex: '#157355', nocturnal: false },
  { side: 'R', bone: 'head', bounds: { min: [0.04745, 0.0285, 0.03795], max: [0.06645, 0.0475, 0.05695] }, center: [0.05695, 0.038, 0.04745], facing: [1, 0, 0], voxelSize: 0.0095, pupilShape: 'Round', irisHex: '#3b2a1c', eyelidHex: '#157355', nocturnal: false },
]);

export const DUCK_MOTION_PROFILE = Object.freeze({
  archetype: 'avian_winged',
  anatomicalPreset: 'avian',
  bendSign: -1,
  wingBind: 'folded',
  attackStyle: 'beak_peck_spur',
  intelligenceTier: 'Low',
  eyeProfile: DUCK_EYE_PROFILE,
  emergentActions: Object.freeze(['dabble_bob', 'tail_wag_shake', 'quack_call']),
  idle: 'forage',
  strideHz: 1.48,
  sway: 0.11,
  lateral: 0.08,
  counter: 0.075,
  tailLag: 0.42,
  crestLag: 0.24,
  breathHz: 0.62,
  breath: 0.012,
  curiosity: 0.38,
  windup: 0.22,
  strike: 0.18,
  recovery: 0.34,
});

export const DUCK_AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'swim',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'attack',
  'attack_bite',
  'attack_wing_gust',
  'backstep',
  'graze',
  'hit_flinch',
  'sleep',
  'death',
]);

export const DUCK_JOINT_LIMITS = Object.freeze({
  neck_0: jointLimits('neck_0', false, { rx: [-0.45, 0.58], ry: [-0.65, 0.65], rz: [-0.25, 0.25] }),
  head: jointLimits('head', false, { rx: [-0.4, 0.5], ry: [-0.55, 0.55], rz: [-0.24, 0.24] }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.38], ry: [0, 0], rz: [0, 0] }),
  wing_L_shoulder: jointLimits('wing_L_shoulder', false, { rx: [-0.3, 0.3], ry: [-0.14, 0.14], rz: [-0.85, 0.85] }),
  wing_R_shoulder: jointLimits('wing_R_shoulder', false, { rx: [-0.3, 0.3], ry: [-0.14, 0.14], rz: [-0.85, 0.85] }),
  wing_L_inner: jointLimits('wing_L_inner', false, { rx: [-0.22, 0.22], ry: [-0.16, 0.16], rz: [-0.45, 0.45] }),
  wing_R_inner: jointLimits('wing_R_inner', false, { rx: [-0.22, 0.22], ry: [-0.16, 0.16], rz: [-0.45, 0.45] }),
  wing_L_wrist: jointLimits('wing_L_wrist', false, { rx: [-0.2, 0.2], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  wing_R_wrist: jointLimits('wing_R_wrist', false, { rx: [-0.2, 0.2], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  wing_L_tip: jointLimits('wing_L_tip', false, { rx: [-0.18, 0.18], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  wing_R_tip: jointLimits('wing_R_tip', false, { rx: [-0.18, 0.18], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  leg_L_lower: jointLimits('leg_L_lower', false, { rx: [-0.88, 0.02], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
  leg_R_lower: jointLimits('leg_R_lower', false, { rx: [-0.88, 0.02], ry: [-0.14, 0.14], rz: [-0.14, 0.14] }),
});

// Continuous plump ranch mallard drake profile [z, centreY, rx, ry] from curled tail (-28) to broad rounded head (+25)
const DUCK_SECTIONS = axialProfile([
  [-28, 19.2, 2.8, 3.0],
  [-20, 17.5, 7.8, 6.8],
  [-8, 16.5, 11.8, 9.5],
  [6, 18.2, 11.6, 9.6],
  [14, 24.8, 6.8, 7.0],
  [18, 32.5, 6.8, 6.8],
  [24, 32.8, 6.8, 6.4],
  [27, 32.2, 5.2, 4.4],
  [30, 31.2, 3.8, 2.2],
  [34, 30.8, 3.0, 1.5],
]);

// Bipedal avian motionFit (`preset: 'humanoid'`, L/R webbed foot contacts at y = 0 + bill anchor)
const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const DUCK_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'avian',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 0.02]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 0.02]),
      ...FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, 0.0, 0.15]),
      ...FIT_FRAME,
    }),
  ]),
});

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
  const jawHinge = [0, 31, 22];

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'avian', ctx, {
    oral: { tip: 29, back: 23, palate: 0xc97b74, tongue: 0xd9847c, throat: 0x351d29 },
    lodStep: 2,
    limits: DUCK_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? DUCK_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? DUCK_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? DUCK_AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      const isWalk = clip === 'walk' || clip === 'run';
      const isPeck = clip === 'attack' || clip === 'attack_bite';
      if (isWalk) {
        const bob = Math.sin(t * 14.0);
        if (n.name === 'neck_0') n.rotation.x += 0.16 * bob;
        if (n.name === 'head') n.rotation.x -= 0.12 * bob;
        if (n.name === 'tail_0') n.rotation.x += 0.1 * bob;
      } else if (isPeck) {
        if (n.name === 'neck_0') n.rotation.x += 0.28;
        if (n.name === 'head') n.rotation.x += 0.16 * Math.sin(t * 12.0);
      }

      // Cheerful ranch duck quack on special
      if (clip === 'special' && n.name === 'jaw') {
        n.rotation.x = 0.24 * Math.max(0, Math.sin(t * 9.5));
      }
    },
  });

  const _pbrOrigBone = rigHandle.bone.bind(rigHandle);
const _pbrClassify = (name, r, g, b, maxC, minC, lum) => {
  if (name.includes('leg') || name.includes('foot') || name.includes('web')) return 'scale';
  if ((name.includes('head') || name.includes('jaw') || name.includes('bill')) && r > 165 && g > 115 && b < 90) return 'plaster'; // yellow/orange keratin bill
  return 'feather';
};
const _pbrBone = (name, parent, pivot, dims, pivotInGrid, sculptFn) => {
  if (typeof sculptFn !== 'function') return _pbrOrigBone(name, parent, pivot, dims, pivotInGrid, sculptFn);
  return _pbrOrigBone(name, parent, pivot, dims, pivotInGrid, (grid, ...rest) => {
    const _nm = String(name || '').toLowerCase();
    const _prim = 'feather';
    grid.materialKeys = [_prim];
    grid._matIndexByKey = new Map([[_prim, 1]]);
    const _out = sculptFn(grid, ...rest);
    if (grid && grid.cells && typeof grid._resolveMatId === 'function') {
      const _cells = grid.cells;
      for (let _i = 0; _i < _cells.length; _i += 1) {
        const _v = _cells[_i];
        if ((_v >>> 24) !== 1) continue;
        const _r = (_v >>> 16) & 255;
        const _g = (_v >>> 8) & 255;
        const _b = _v & 255;
        const _maxC = _r > _g ? (_r > _b ? _r : _b) : (_g > _b ? _g : _b);
        const _minC = _r < _g ? (_r < _b ? _r : _b) : (_g < _b ? _g : _b);
        const _lum = (_r * 299 + _g * 587 + _b * 114) / 1000;
        const _key = _pbrClassify(_nm, _r, _g, _b, _maxC, _minC, _lum);
        if (_key !== _prim) {
          const _slot = grid._resolveMatId(_key);
          _cells[_i] = ((_slot & 255) << 24) | (_v & 0x00ffffff);
        }
      }
    }
    return _out;
  });
};
rigHandle.bone = _pbrBone;
  const part = sculptor(rigHandle);

  // 1. AXIAL RANCH DUCK BODY: pelvis -> torso -> neck_0 (with crisp white collar) + curled tail_0
  const axialSpecs = [
    { name: 'pelvis', parent: 'root', from: -20, to: -4, pivot: -12, bend: 0.3 },
    { name: 'torso', parent: 'pelvis', from: -4, to: 14, pivot: -4, bend: 0.28 },
    { name: 'neck_0', parent: 'torso', from: 14, to: 19, pivot: 14, bend: 0.44 },
    { name: 'tail_0', parent: 'pelvis', from: -28, to: -20, pivot: -20, bend: 0.48 },
  ];

  for (const { name, parent, from, to, pivot, bend } of axialSpecs) {
    const isTail = name === 'tail_0';
    const isNeck = name === 'neck_0';
    const plug =
      parent === 'root'
        ? null
        : loftSocketPlug(DUCK_SECTIONS, pivot, isTail ? 1 : -1, bend, 2);
    const [pivotCy] = DUCK_SECTIONS(pivot);
    const zLo = evenLo(Math.min(from - 4, plug?.from ?? from));
    const zHi = Math.max(to + 4, plug?.to ?? to);

    part(
      name,
      parent,
      [0, Math.round(pivotCy), pivot],
      [evenLo(-14), evenLo(6), zLo],
      [14, 38, zHi],
      ({ loft, rod, point }) => {
        plug?.draw(loft, PAL.underCore);
        if (parent !== 'root') {
          const [cy, w, h] = DUCK_SECTIONS(pivot);
          const hubR = Math.max(2.2, Math.min(w, h) - 0.8);
          const dir = isTail ? 1 : -1;
          const pZ = Math.max(-28, Math.min(34, pivot + dir * 3));
          const [pCy] = DUCK_SECTIONS(pZ);
          rod(
            [
              [0, cy, pivot, hubR],
              [0, pCy, pZ, hubR * 0.9],
            ],
            PAL.underCore
          );
        }

        loft(DUCK_SECTIONS, from, to, (x, y, z, v) => {
          if (isNeck) {
            // Crisp white neck ring separating chestnut chest from glossy emerald neck
            if (y >= 24 && y <= 26) return PAL.neckWhite;
            if (y > 26) return shadeEmeraldHead(x, y, z);
            return shadeDuckBody(x, y, z, v);
          }
          if (isTail) {
            return Math.abs(x) >= 2 && y <= 19 ? PAL.tailCream : PAL.tailBlack;
          }
          return shadeDuckBody(x, y, z, v);
        });

        if (name === 'pelvis') {
          const [cyF, rxF, ryF] = DUCK_SECTIONS(to);
          for (let step = 1; step <= 3; step++) {
            const zc = to + step;
            const sc = Math.sqrt(Math.max(0.08, 1 - (step / 3.4) ** 2));
            const rrx = Math.max(1, rxF * sc);
            const rry = Math.max(1, ryF * sc);
            for (let dx = -Math.ceil(rrx); dx <= Math.ceil(rrx); dx++) {
              for (let dy = -Math.ceil(rry); dy <= Math.ceil(rry); dy++) {
                if ((dx / rrx) ** 2 + (dy / rry) ** 2 <= 1.0) {
                  point(dx, Math.round(cyF + dy), zc, PAL.underCore);
                }
              }
            }
          }
        }

        // Signature upward-curled ink-black drake tail feathers
        if (isTail) {
          rod(
            [
              [0, 19, -25, 1.8],
              [0, 23.5, -27, 1.4],
              [0, 25.5, -24, 1.0],
            ],
            PAL.tailBlack
          );
        }
      }
    );
  }

  // 2. HEAD: Glossy rounded emerald-green head + broad flat butter-yellow spatulate upper bill
  const headPlug = loftSocketPlug(DUCK_SECTIONS, 18, -1, 0.36, 2);
  {
    const lo = [evenLo(-10), evenLo(24), evenLo(Math.min(11, headPlug.from))];
    const hi = [10, 41, 36];
    const pivot = [0, 32, 18];
    rigHandle.bone('head', 'neck_0', pivot, [hi[0] - lo[0] + 1, hi[1] - lo[1] + 1, hi[2] - lo[2] + 1], [pivot[0] - lo[0], pivot[1] - lo[1], pivot[2] - lo[2]], (g) => {
      const point = (x, y, z, color, mat = 1) => {
        if (color != null && color !== 0) g.set(Math.round(x) - lo[0], Math.round(y) - lo[1], Math.round(z) - lo[2], color, mat);
      };
      const clear = (x, y, z) => {
        g.clear(Math.round(x) - lo[0], Math.round(y) - lo[1], Math.round(z) - lo[2]);
      };
      const loft = (profile, start, end, shade) => {
        for (let z = start; z <= end; z++) {
          const [cy, rx, ry] = profile(z);
          for (let x = -Math.floor(rx); x <= rx; x++) {
            const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
            for (let y = Math.ceil(cy - dy); y <= cy + dy; y++) {
              const col = typeof shade === 'function' ? shade(x, y, z, (y - cy) / ry, x / rx) : shade;
              if (col != null) point(x, y, z, col, 1);
            }
          }
        }
      };
      headPlug.draw(loft, PAL.emeraldDark);
      fillEllipsoid(point, 0, 33, 20, 6.8, 6.5, 6.4, shadeEmeraldHead);
      for (let z = 25; z <= 35; z++) {
        const t = (z - 25) / 10;
        const halfW = t < 0.72 ? 4 : t < 0.9 ? 3 : 2;
        const yTop = z <= 27 ? 33 : 32;
        for (let x = -halfW; x <= halfW; x++) {
          if (z === 35 && Math.abs(x) === 2) continue;
          for (let y = 31; y <= yTop; y++) {
            const isNail = z === 35 && Math.abs(x) <= 1 && y === 31;
            const col = isNail ? PAL.billNail : y === yTop ? PAL.billBright : PAL.billYellow;
            point(x, y, z, col);
          }
        }
      }
      // Crisp high-contrast lodStep:2 mirror golden-amber eyes clearly visible against dark green head
      for (const s of [-1, 1]) {
        const ex0 = s < 0 ? -6 : 4;
        const ex1 = s < 0 ? -5 : 5;
        for (const dx of [6, 7]) {
          for (let y = 35; y <= 38; y++) {
            for (let z = 22; z <= 23; z++) clear(s * dx, y, z);
          }
        }
        for (let y = 35; y <= 36; y++) {
          for (let z = 22; z <= 23; z++) {
            point(s * 4, y, z, 0x111014);
            for (let x = ex0; x <= ex1; x++) {
              point(x, y, z, 0xf5b432, 'eye_cornea');
            }
          }
          // Clear front emerald overhang along +Z
          for (let x = ex0; x <= ex1; x++) {
            clear(x, y, 24);
            clear(x, y, 25);
          }
        }
        for (let x = ex0; x <= ex1; x++) {
          for (let y = 37; y <= 38; y++) {
            for (let z = 22; z <= 23; z++) point(x, y, z, 0x157355, 'eyelid_skin');
          }
        }
      }
      // Strictly enclosed interior throat bulkhead (z = 22..23) + interior-only vaulted palate (z = 25..26)
      for (let z = 22; z <= 23; z++) {
        for (let x = -2; x <= 2; x++) {
          for (let y = 29; y <= 33; y++) point(x, y, z, 0x351d29);
          point(x, 28, z, shadeEmeraldHead(x, 28, z));
        }
        for (const sx of [-3, 3]) {
          for (let y = 29; y <= 33; y++) point(sx, y, z, shadeEmeraldHead(sx, y, z));
        }
      }
      for (let z = 25; z <= 26; z++) {
        for (let x = -2; x <= 2; x++) {
          const ax = Math.abs(x);
          const yRoof = ax <= 1 ? 33 : 31;
          for (let y = 27; y < yRoof; y++) clear(x, y, z);
          point(x, yRoof, z, ax === 0 ? 0xc97b74 : (ax === 1 ? PAL.billBright : PAL.billYellow));
        }
        point(0, 34, z, shadeEmeraldHead(0, 34, z));
      }
    });
  }

  // 3. JAW: Independent hinged flat butter-yellow lower duck bill + interior-only tongue
  {
    const jLo = [evenLo(-5), evenLo(26), evenLo(22)];
    const jHi = [5, 32, 35];
    const [ja, jb, jc] = jLo;
    rigHandle.bone('jaw', 'head', jawHinge, jHi.map((v, i) => v - jLo[i] + 1), jawHinge.map((v, i) => v - jLo[i]), (g) => {
      const jp = (x, y, z, col) => g.set(Math.round(x) - ja, Math.round(y) - jb, Math.round(z) - jc, col);
      const jClr = (x, y, z) => g.clear(Math.round(x) - ja, Math.round(y) - jb, Math.round(z) - jc);
      for (let z = 22; z <= 24; z++) {
        for (let x = -1; x <= 1; x++) {
          for (let y = 29; y <= 31; y++) jp(x, y, z, PAL.emeraldDark);
        }
      }
      for (let z = 23; z <= 34; z++) {
        const t = (z - 23) / 11;
        const halfW = t < 0.7 ? 3 : 2;
        const yBot = z <= 25 ? 29 : 30;
        for (let x = -halfW; x <= halfW; x++) {
          for (let y = yBot; y <= 30; y++) {
            const col = z === 23 ? PAL.emeraldDark : y === yBot ? PAL.billShadow : PAL.billYellow;
            jp(x, y, z, col);
          }
        }
      }
      for (let z = 25; z <= 26; z++) {
        for (let x = -2; x <= 2; x++) {
          const ax = Math.abs(x);
          const yTop = ax <= 1 ? 29 : 31;
          for (let y = yTop + 1; y <= 32; y++) jClr(x, y, z);
          if (ax === 0) {
            jp(0, 28, z, PAL.billShadow);
            jp(0, 29, z, 0xd9847c);
          } else if (ax === 1) {
            jp(x, 29, z, PAL.billShadow);
          } else {
            jp(x, 30, z, PAL.billYellow);
            jp(x, 31, z, PAL.billYellow);
          }
        }
      }
      jp(0, 29, 27, PAL.billShadow);
    });
  }

  // 4. MANDATORY 4-SEGMENT SOLID FOLDED WINGS: wing_L/R_shoulder -> inner -> wrist -> tip
  // Hugs the plump flanks cleanly along -Z with brown coverts and iridescent blue-violet speculum.
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const xPad = (a, b) => (s < 0 ? [evenLo(-b), -a] : [evenLo(a), b]);

    const [sx0, sx1] = xPad(8, 15);
    part(`wing_${side}_shoulder`, 'torso', [s * 11, 20, 4], [sx0, 14, -4], [sx1, 27, 11], ({ point }) => {
      for (let z = -3; z <= 7; z++) {
        const t = (7 - z) / 10;
        const [, rx] = DUCK_SECTIONS(z);
        const yBot = Math.round(16.0 - t * 1.2);
        const yTop = Math.round(23.5 + Math.sin(t * Math.PI) * 1.6);
        for (let y = yBot; y <= yTop; y++) {
          const bulge = Math.max(0, 1.4 - Math.abs(y - 20) * 0.25);
          const xOut = Math.round(rx + 0.8 + bulge);
          for (let d = 0; d <= 1; d++) {
            const px = s * (xOut - d);
            const col = y >= yTop - 1 ? PAL.backBrown : d === 0 ? PAL.bodySilver : PAL.bodySlate;
            point(px, y, z, col);
          }
        }
      }
    });

    const [ix0, ix1] = xPad(8, 15);
    part(`wing_${side}_inner`, `wing_${side}_shoulder`, [s * 12, 20, -2], [ix0, 13, -12], [ix1, 27, 2], ({ point }) => {
      for (let z = -11; z <= 0; z++) {
        const t = (0 - z) / 11;
        const [, rx] = DUCK_SECTIONS(z);
        const yBot = Math.round(15.2 + t * 0.4);
        const yTop = Math.round(24.4 - t * 1.0);
        for (let y = yBot; y <= yTop; y++) {
          const bulge = Math.max(0, 1.5 - Math.abs(y - 19.5) * 0.24);
          const xOut = Math.round(rx + 0.8 + bulge);
          // Signature iridescent blue-violet mallard speculum bordered in white and black
          const isSpecZ = z >= -9 && z <= -3;
          let col = PAL.bodySlate;
          if (isSpecZ && y >= 17 && y <= 21) {
            if (y === 17 || y === 21) col = PAL.specWhite;
            else if (y === 18) col = PAL.specBlack;
            else col = ((z + y) & 1) === 0 ? PAL.specBlue : PAL.specViolet;
          } else if (y >= yTop - 1) {
            col = PAL.backBrown;
          } else if (y <= yBot + 1) {
            col = PAL.bodyLight;
          }
          for (let d = 0; d <= 2; d++) {
            point(s * (xOut - d), y, z, d === 2 ? PAL.bodySlate : col);
          }
        }
      }
    });

    const [wx0, wx1] = xPad(6, 14);
    part(`wing_${side}_wrist`, `wing_${side}_inner`, [s * 11, 19, -10], [wx0, 13, -19], [wx1, 26, -7], ({ point }) => {
      for (let z = -18; z <= -9; z++) {
        const t = (-9 - z) / 9;
        const [, rx] = DUCK_SECTIONS(z);
        const yBot = Math.round(15.8 + t * 1.6);
        const yTop = Math.round(23.2 - t * 1.8);
        const xOut = Math.round(rx + 1.0 - t * 0.4);
        for (let y = yBot; y <= yTop; y++) {
          const col = y === yBot ? PAL.specWhite : z <= -14 ? PAL.flightDark : PAL.bodySlate;
          for (let d = 0; d <= 2; d++) {
            point(s * (xOut - d), y, z, d === 0 ? col : PAL.flightDark);
          }
        }
      }
    });

    const [tx0, tx1] = xPad(3, 12);
    part(`wing_${side}_tip`, `wing_${side}_wrist`, [s * 9, 19, -17], [tx0, 14, -25], [tx1, 24, -14], ({ rod }) => {
      rod(
        [
          [s * 8.6, 19.4, -16.2, 2.2],
          [s * 6.8, 19.6, -20.2, 1.7],
          [s * 4.8, 19.8, -23.8, 1.1],
        ],
        PAL.flightDark
      );
    });
  }

  // 5. BIPEDAL ORANGE WEBBED FEET: leg_L/R_upper -> leg_L/R_lower -> foot_L/R (grounded at y = 0)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const lx = s * 5;

    part(
      `leg_${side}_upper`,
      'pelvis',
      [lx, 12, -3],
      [evenLo(lx - 4), evenLo(6), evenLo(-7)],
      [lx + 4, 15, 2],
      ({ rod }) => {
        rod(
          [
            [lx, 13, -3, 2.6],
            [lx, 8, -4, 1.8],
          ],
          (x, y) => (y >= 5 ? PAL.bodySilver : PAL.footOrange)
        );
      }
    );

    part(
      `leg_${side}_lower`,
      `leg_${side}_upper`,
      [lx, 8, -4],
      [evenLo(lx - 3), evenLo(3), evenLo(-7)],
      [lx + 3, 10, 1],
      ({ rod }) => {
        rod(
          [
            [lx, 8, -4, 1.6],
            [lx, 4, -2, 1.5],
          ],
          PAL.footOrange
        );
      }
    );

    // Broad orange webbed duck foot resting flush at y = 0..1 (survives LOD1 step=2 at y = 0)
    part(
      `foot_${side}`,
      `leg_${side}_lower`,
      [lx, 4, -2],
      [evenLo(lx - 5), 0, evenLo(-6)],
      [lx + 5, 6, 7],
      ({ point, rod }) => {
        rod(
          [
            [lx, 4, -2, 1.5],
            [lx, 1, -1, 1.5],
          ],
          PAL.footOrange
        );
        for (let z = -3; z <= 5; z++) {
          const halfW = z <= -1 ? 1 : Math.min(4, Math.round(1 + (z + 1) * 0.55));
          for (let dx = -halfW; dx <= halfW; dx++) {
            const isToe = dx === 0 || Math.abs(dx) === halfW;
            point(lx + dx, 0, z, isToe ? PAL.footOrange : PAL.footWeb);
            point(lx + dx, 1, z, isToe ? PAL.footBright : PAL.footWeb);
          }
        }
      }
    );
  }

  const handle = rigHandle.complete();
  handle.motionFit = ctx.motionFit ?? DUCK_MOTION_FIT;
  return handle;
}

function _w8aOrig_build(ctx = {}) {
  return buildVisual(ctx);
}

function _w8aOrig_createInstance() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ASSET_ID,
    name: '绿头水麻鸭',
    nameEn: 'Green-Headed Puddle Duck',
    lore: '爱在浅渠捞食浮萍与小田螺，日产青壳鸭蛋一枚，放养在稻畦边还能顺带清理害虫。',
    icon: `icon_${ASSET_ID}`,
    tags: ['fauna', 'ranch', 'livestock', 'duck', 'mallard', 'waterfowl', 'avian'],
    sizeTier: 'small_fauna',
    bodySizeM: 0.52,
    rigCategory: 'avian',
    voxelSize: VOXEL_SIZE_M,
    habitatMedium: 'amphibious',
    dietType: 'omnivore',
    buildRigFn() {
      return buildVisual({
        lodLevel: 0,
        motionProfile: DUCK_MOTION_PROFILE,
        availableActions: DUCK_AVAILABLE_ACTIONS,
      });
    },
  });
}

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '绿头水麻鸭',
  nameEn: 'Green-Headed Puddle Duck',
  category: 'fauna',
  subCategory: 'ranch_waterfowl',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  rigCategory: 'avian',
  sizeTier: 'small_fauna',
  contractVersion: CONTRACT_VERSION,
  voxelSizeMeters: VOXEL_SIZE_M,
  tags: Object.freeze(['fauna', 'ranch', 'livestock', 'duck', 'mallard', 'waterfowl', 'avian']),
  eyeProfile: DUCK_EYE_PROFILE,
  eyeSockets: DUCK_EYE_SOCKETS,
  motionProfile: DUCK_MOTION_PROFILE,
  motionFit: DUCK_MOTION_FIT,
  availableActions: DUCK_AVAILABLE_ACTIONS,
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
