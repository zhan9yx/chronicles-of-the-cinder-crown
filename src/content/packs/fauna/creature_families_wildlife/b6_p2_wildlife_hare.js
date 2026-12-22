import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, sculptor, loftSocketPlug } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import { CANONICAL_COORDINATES, CANONICAL_UNITS, CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { ArticulatedCreatureSculptBase } from '../../../../registry/PolymorphicBaseClasses.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "rodent_lagomorph",
  archetype: "digitigrade_predator",
  intelligenceTier: "Low",
  dignityTier: "SkittishPrey",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.008,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#4a3c32",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.1,
      eyeGlowHex: "#dca656",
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
        -0.048,
        -0.008,
        0.016
      ],
      "max": [
        -0.024,
        0.04,
        0.048
      ]
    },
    "center": [
      -0.036,
      0.012,
      0.032
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.008,
    "pupilShape": "Round",
    "irisHex": "#dca656",
    "eyelidHex": "#8a6d52",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#dca656",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.032,
        -0.008,
        0.016
      ],
      "max": [
        0.056,
        0.04,
        0.048
      ]
    },
    "center": [
      0.044,
      0.012,
      0.032
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.008,
    "pupilShape": "Round",
    "irisHex": "#dca656",
    "eyelidHex": "#8a6d52",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#dca656",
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


export const ASSET_ID = 'c4_wildlife_hare';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_wildlife';
export const VOXEL_SIZE = 0.008;

export const RANKS = Object.freeze(['adult', 'young']);
export const FORMS = Object.freeze(['base', 'long_ear']);

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'prowl',
  'backstep',
  'attack_bite',
  'attack_pounce',
  'hit_flinch',
  'stagger',
  'graze',
  'sleep',
  'death',
]);

export const eyeProfile = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.18,
  moodTint: Object.freeze([0.46, 0.28, 0.16]),
});
const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.048, -0.008, 0.016]),
      max: Object.freeze([-0.024, 0.04, 0.048]),
    }),
    center: Object.freeze([-0.036, 0.012, 0.032]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.008,
    pupilShape: 'Round',
    irisHex: 0x764828,
    eyelidHex: 0x8a6d52,
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.032, -0.008, 0.016]),
      max: Object.freeze([0.056, 0.04, 0.048]),
    }),
    center: Object.freeze([0.044, 0.012, 0.032]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.008,
    pupilShape: 'Round',
    irisHex: 0x764828,
    eyelidHex: 0x8a6d52,
    nocturnal: true,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;
export const intelligenceTier = 'Low';
export const emergentActions = Object.freeze(['doze', 'sleep', 'flee_panic']);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  hearing: 'hound',
  idle: 'graze',
  strideHz: 2.75,
  sway: 0.032,
  stanceRoll: 0.02,
  bob: 0.025,
  headBob: 0.044,
  earTwitch: 0.44,
  jawOpen: 0.28,
  availableActions: AVAILABLE_ACTIONS,
  anatomicalPreset: 'plantigrade',
  bendSign: 1,
  attackStyle: 'nimble_stab',
  intelligenceTier: 'Low',
  windup: 0.2,
  strike: 0.11,
  recovery: 0.24,
  eyeProfile,
  eyeSockets: EYE_SOCKETS,
  emergentActions,
});

const HARE_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.24, 0.24], ry: [-0.22, 0.22], rz: [-0.16, 0.16], bend: 0.26 }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.46, 0.48], ry: [-0.44, 0.44], rz: [-0.22, 0.22], bend: 0.5 }),
  head: jointLimits('head', false, { rx: [-0.44, 0.46], ry: [-0.48, 0.48], rz: [-0.26, 0.26], bend: 0.52 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.36], ry: [0, 0], rz: [0, 0] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.46, 0.46], ry: [-0.36, 0.36], rz: [-0.44, 0.44] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.46, 0.46], ry: [-0.36, 0.36], rz: [-0.44, 0.44] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.35, 0.35], ry: [-0.28, 0.28], rz: [-0.2, 0.2] }),
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'canid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'paw_FL']),
      at: Object.freeze([0, -2 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'paw_FR']),
      at: Object.freeze([0, -2 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'paw_BL']),
      at: Object.freeze([0, -3 * VOXEL_SIZE, 5 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'paw_BR']),
      at: Object.freeze([0, -3 * VOXEL_SIZE, 5 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'nose_tip',
      bone: 'head',
      at: Object.freeze([0, -1 * VOXEL_SIZE, 11 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

const PAL = Object.freeze({
  tawnyLight: 0xb8966e,
  tawnyMid: 0x997752,
  tawnyDark: 0x75583c,
  spineTick: 0x4d3a28,
  bellyCream: 0xf4eee2,
  bellyShade: 0xdcd3c2,
  tailWhite: 0xf9f7f0,
  tailShade: 0xe3dfd3,
  earOuter: 0x8f6f4c,
  earInner: 0xc98f7e,
  earInnerDeep: 0xa66e60,
  earTipBlack: 0x1c1a1b,
  nosePink: 0xd6858b,
  eyeAmber: 0xd98a2b,
  eyePupil: 0x22160e,
  eyeGlint: 0xf8f4ec,
  gum: 0x2e2420,
  palate: 0x85404b,
  tongue: 0xd97c87,
  pawPad: 0x5c4b3e,
  claw: 0x382e27,
});

function hash3(x, y, z) {
  const n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  const m = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((m ^ (m >>> 16)) >>> 0) / 4294967295;
}

function wildHareShade(x, y, z, ny = 0, nx = 0) {
  const n = hash3(x, y, z);
  if (ny < -0.34 || (z > 8 && ny < 0.06 && Math.abs(nx) < 0.5)) {
    return n > 0.65 ? PAL.bellyShade : PAL.bellyCream;
  }
  if (ny > 0.55 && Math.abs(nx) < 0.52) {
    return n > 0.7 ? PAL.spineTick : n > 0.35 ? PAL.tawnyDark : PAL.tawnyMid;
  }
  return n > 0.68 ? PAL.tawnyLight : n < 0.24 ? PAL.tawnyDark : PAL.tawnyMid;
}


/* Option B in-place recessed eye socket sculptor (LOD0 + LOD1 resilient) */
function carveOptionBEyeSocket(draw, cfg) {
  const { s, ex, ey, ez, irisHex, pupilHex, glintHex, eyelidHex } = cfg;
  const backHex = 0x161214;
  const xOuter = s * ex;
  const xInner = s * Math.max(1, ex - 1);
  const xBack = s * Math.max(0, ex - 2);
  // 1. Clear outer eye recess 1 voxel inward
  if (typeof draw.clear === 'function') {
    for (let dy = 0; dy <= 1; dy += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        draw.clear(xOuter, ey + dy, ez + dz);
      }
    }
  }
  // 2. Solid dark socket backing behind cornea
  for (let dy = -1; dy <= 2; dy += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      draw.point(xBack, ey + dy, ez + dz, backHex);
    }
  }
  // 3. Layered eye_cornea (ID 30) 2x2x3 block for crisp LOD0 & LOD1 survival
  for (let dy = 0; dy <= 1; dy += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      const col = (dy === 1 && dz === 1) ? glintHex : (dy === 0 && dz === 0) ? pupilHex : irisHex;
      draw.point(xInner, ey + dy, ez + dz, col, 'eye_cornea');
    }
  }
  // 4. Sculpted brow overhang + lower shutter rim (eyelid_skin ID 31, 2x2+ for LOD1 survival)
  for (let dz = -1; dz <= 1; dz += 1) {
    for (let by = 2; by <= 3; by += 1) {
      draw.point(xOuter, ey + by, ez + dz, eyelidHex, 'eyelid_skin');
      draw.point(xInner, ey + by, ez + dz, eyelidHex, 'eyelid_skin');
    }
    draw.point(xOuter, ey - 1, ez + dz, eyelidHex, 'eyelid_skin');
    draw.point(xInner, ey - 1, ez + dz, eyelidHex, 'eyelid_skin');
  }
}

function sculptMatBone(model, name, parent, pivot, lo, hi, draw) {
  const dims = lo.map((n, i) => hi[i] - n + 1);
  model.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
    const [a, b, c] = lo;
    const clear = (x, y, z) => g.clear(Math.round(x) - a, Math.round(y) - b, Math.round(z) - c);
    const point = (x, y, z, color, matKey) => (
      matKey === undefined ? g.set(x - a, y - b, z - c, color) : g.set(x - a, y - b, z - c, color, matKey)
    );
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
    draw({ point, clear, rod, loft, grid: g });
  });
}

function fillBox({ point }, x0, y0, z0, x1, y1, z1, shadeFn, matKey) {
  const ix0 = Math.floor(Math.min(x0, x1));
  const ix1 = Math.ceil(Math.max(x0, x1));
  const iy0 = Math.floor(Math.min(y0, y1));
  const iy1 = Math.ceil(Math.max(y0, y1));
  const iz0 = Math.floor(Math.min(z0, z1));
  const iz1 = Math.ceil(Math.max(z0, z1));
  for (let z = iz0; z <= iz1; z++) {
    for (let y = iy0; y <= iy1; y++) {
      for (let x = ix0; x <= ix1; x++) {
        const c = typeof shadeFn === 'function' ? shadeFn(x, y, z) : shadeFn;
        if (c != null) point(x, y, z, c, matKey);
      }
    }
  }
}

function fillEllipsoid({ point }, cx, cy, cz, rx, ry, rz, shadeFn) {
  const ix0 = Math.floor(cx - rx);
  const ix1 = Math.ceil(cx + rx);
  const iy0 = Math.floor(cy - ry);
  const iy1 = Math.ceil(cy + ry);
  const iz0 = Math.floor(cz - rz);
  const iz1 = Math.ceil(cz + rz);
  for (let z = iz0; z <= iz1; z++) {
    const dz = (z - cz) / rz;
    for (let y = iy0; y <= iy1; y++) {
      const dy = (y - cy) / ry;
      for (let x = ix0; x <= ix1; x++) {
        const dx = (x - cx) / rx;
        if (dx * dx + dy * dy + dz * dz <= 1) {
          const c = typeof shadeFn === 'function' ? shadeFn(x, y, z, dx, dy, dz) : shadeFn;
          if (c != null) point(x, y, z, c);
        }
      }
    }
  }
}

function buildProfiles(isYoung) {
  const s = isYoung ? 0.85 : 1.0;
  // Arched muscular wild-hare spine from rump (-19) through pelvis/torso to neck (+19)
  const spine = axialProfile([
    [-19, 17.5, 3.6 * s, 4.0 * s],
    [-14, 19.6, 7.0 * s, 7.4 * s],
    [-8, 21.0, 8.4 * s, 8.8 * s],
    [-2, 20.6, 8.0 * s, 8.2 * s],
    [4, 19.8, 7.4 * s, 7.4 * s],
    [10, 20.0, 6.4 * s, 6.4 * s],
    [14, 22.0, 5.2 * s, 5.2 * s],
    [17, 24.6, 4.6 * s, 4.6 * s],
    [19, 26.4, 4.4 * s, 4.4 * s],
  ]);

  // Agile ovoid hare skull tapering to nibbling muzzle along +Z (z = 11..28)
  const head = axialProfile([
    [11, 25.0, 4.4 * s, 4.2 * s],
    [15, 27.6, 5.8 * s, 5.4 * s],
    [19, 28.0, 6.2 * s, 5.6 * s],
    [23, 27.0, 4.8 * s, 4.4 * s],
    [26, 26.2, 3.4 * s, 3.2 * s],
    [28, 25.8, 2.2 * s, 2.2 * s],
  ]);

  return { spine, head };
}

function resolveLook(ctx = {}) {
  const raw = ctx.look ?? ctx.variant ?? ctx;
  const rank = RANKS.includes(raw?.rank) ? raw.rank : 'adult';
  const form = FORMS.includes(raw?.form) ? raw.form : 'base';
  return { rank, form };
}

function buildWildHareRig(id = ASSET_ID, ctx = {}) {
  const look = resolveLook(ctx);
  const isYoung = look.rank === 'young';
  const longEar = look.form === 'long_ear';
  const { spine, head } = buildProfiles(isYoung);
  const lodStep = ctx.lodLevel >= 1 ? 2 : 1;

  // Nibbling oral cavity carved into the wild hare's muzzle
  const mouth = oralSculpt(head, {
    hinge: [0, 24, 19],
    lip: (z) => 24.4 + 0.05 * (z - 19),
    tip: 27,
    skin: (x, y, z, ny, nx) => {
      if (z >= 27 && ny > -0.1 && Math.abs(nx) < 0.6) return PAL.nosePink;
      return wildHareShade(x, y, z, ny, nx);
    },
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const plugPelvisTorso = loftSocketPlug(spine, -4, -1, 0.38, 3);
  const plugTorsoNeck = loftSocketPlug(spine, 12, -1, 0.4, 3);
  const plugNeckHead = loftSocketPlug(head, 17, -1, 0.4, 3);

  const kernel = rig(id, VOXEL_SIZE, 'quadruped', ctx, {
    oral: { ...mouth.meta, back: 21, tip: 27 },
    limits: HARE_JOINT_LIMITS,
    motionFit: MOTION_FIT,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
  });

  const part = sculptor(kernel);

  // 1. PELVIS (muscular arched bounding hindquarters)
  part('pelvis', 'root', [0, 19, -11], [-10, 10, -21], [10, 31, -1], (draw) => {
    draw.loft(spine, -19, -4, wildHareShade);
  });

  // 2. TORSO (supple arched spine & cream chest)
  part('torso', 'pelvis', [0, 20, -4], [-10, 10, -11], [10, 31, 15], (draw) => {
    plugPelvisTorso.draw(draw.loft, PAL.tawnyDark);
    draw.loft(spine, -4, 13, wildHareShade);
  });

  // 3. NECK_0 (alert upright hare neck)
  part('neck_0', 'torso', [0, 21, 12], [-7, 15, 7], [7, 31, 20], (draw) => {
    plugTorsoNeck.draw(draw.loft, PAL.tawnyDark);
    draw.loft(spine, 11, 19, wildHareShade);
  });

  // 4. HEAD (oralSculpt nibbling muzzle + pink twitching nose + bright amber eyes)
  const isOralCol = (c) => c === PAL.gum || c === PAL.palate || c === PAL.tongue || c === mouth.meta.throat;
  sculptMatBone(kernel, 'head', 'neck_0', [0, 27, 17], [-8, 21, 10], [8, 35, 30], (draw) => {
    plugNeckHead.draw(draw.loft, PAL.tawnyDark);
    draw.loft(head, 14, 28, (x, y, z, v, u, depth) => {
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      return isOralCol(c) ? wildHareShade(x, y, z, v, u) : c;
    });
    mouth.dentition(draw, true);

    fillBox(draw, -1, 26, 27, 1, 27, 29, PAL.nosePink);

    for (const s of [-1, 1]) {
      carveOptionBEyeSocket(draw, {
        s, ex: isYoung ? 4 : 5, ey: 28, ez: 21,
        irisHex: 0x764828, pupilHex: 0x141012,
        glintHex: 0xf8fbff, eyelidHex: 0x8a6d52,
      });
    }
    // Sealed interior throat bulkhead at z = 19..20 wrapped in tawny fur + interior-only vaulted palate
    for (let z = 19; z <= 20; z++) {
      for (let y = 22; y <= 26; y++) {
        for (let x = -2; x <= 2; x++) draw.point(x, y, z, mouth.meta.throat);
        draw.point(-3, y, z, PAL.tawnyDark);
        draw.point(3, y, z, PAL.tawnyDark);
      }
      for (let x = -2; x <= 2; x++) {
        draw.point(x, 21, z, PAL.tawnyLight);
        draw.point(x, 27, z, PAL.tawnyDark);
      }
    }
    for (let z = 23; z <= 24; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const roofY = ax === 0 ? 28 : ax === 1 ? 26 : 25;
        for (let y = 21; y < roofY; y++) draw.clear(x, y, z);
        if (ax === 0) {
          draw.point(x, roofY, z, PAL.palate);
          draw.point(x, roofY + 1, z, PAL.tawnyLight);
        } else {
          for (let y = roofY; y <= 28; y++) draw.point(x, y, z, PAL.tawnyLight);
        }
      }
    }
    draw.point(0, 28, 25, PAL.tawnyLight);
    draw.point(0, 28, 26, PAL.tawnyLight);
  });

  // 5. JAW (independent nibbling lower jaw carved by oralSculpt)
  sculptMatBone(kernel, 'jaw', 'head', [0, 24, 19], [-6, 21, 20], [6, 27, 28], (draw) => {
    draw.loft(head, 20, 27, (x, y, z, v, u, depth) => {
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      return isOralCol(c) ? PAL.tawnyLight : c;
    });
    mouth.dentition(draw, false);
    for (let z = 23; z <= 24; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const topY = ax === 2 ? 26 : 24;
        for (let y = topY + 1; y <= 27; y++) draw.clear(x, y, z);
        draw.point(x, 23, z, PAL.tawnyLight);
        if (ax === 2) {
          for (let y = 24; y <= 26; y++) draw.point(x, y, z, PAL.tawnyLight);
        } else if (ax === 1) {
          draw.point(x, 24, z, PAL.tawnyLight);
        } else {
          draw.point(x, 24, z, PAL.tongue);
        }
      }
    }
    for (let z = 25; z <= 26; z++) {
      for (let x = -1; x <= 1; x++) {
        draw.point(x, 23, z, PAL.tawnyLight);
        draw.point(x, 24, z, PAL.tawnyLight);
      }
    }
  });

  // 6. LONG BLACK-TIPPED UPRIGHT EARS (`ear_L`, `ear_R`, extended in `long_ear` form)
  const earLen = longEar ? 24 : 19;
  for (const side of [-1, 1]) {
    const earName = side < 0 ? 'ear_L' : 'ear_R';
    const px = side * 3;
    const tipX = side * (longEar ? 7 : 6);
    part(
      earName,
      'head',
      [px, 32, 16],
      [Math.min(px, tipX) - 3, 30, 9],
      [Math.max(px, tipX) + 3, 34 + earLen, 20],
      (draw) => {
        for (let s = 0; s <= earLen; s++) {
          const t = s / earLen;
          const cx = px + side * (t * (longEar ? 4.0 : 3.0));
          const cy = 32 + s;
          const cz = 16 - t * 4.0;
          const halfW = Math.max(0.8, 2.2 * Math.sin(Math.min(1, t * 0.92 + 0.12) * Math.PI));
          for (let dx = -Math.ceil(halfW); dx <= Math.ceil(halfW); dx++) {
            const x = Math.round(cx + dx);
            for (let dz = -1; dz <= 1; dz++) {
              const z = Math.round(cz + dz);
              let col;
              if (t >= 0.76) {
                col = PAL.earTipBlack;
              } else if (dz > 0 && Math.abs(dx) <= 1 && t > 0.12) {
                col = t > 0.5 ? PAL.earInnerDeep : PAL.earInner;
              } else {
                col = PAL.earOuter;
              }
              draw.point(x, cy, z, col);
            }
          }
        }
      },
    );
  }

  // 7. FLUFFY UPTURNED TAIL (`tail_0`)
  part('tail_0', 'pelvis', [0, 18, -17], [-5, 14, -25], [5, 25, -15], (draw) => {
    fillEllipsoid(draw, 0, 20, -20, 3.6, 3.8, 3.8, (x, y, z, dx, dy) => {
      if (dy > 0.45 && Math.abs(dx) < 0.55) return PAL.spineTick;
      return hash3(x, y, z) > 0.65 ? PAL.tailShade : PAL.tailWhite;
    });
  });

  // 8. AGILE FORE LEGS & POWERFUL FOLDED HIND LEGS FOR BOUNDING
  for (const side of [-1, 1]) {
    const tag = side < 0 ? 'L' : 'R';
    const fx = side * 5;
    const bx = side * 7;

    part(`leg_F${tag}_upper`, 'torso', [fx, 15, 10], [fx - 3, 7, 6], [fx + 3, 18, 13], (draw) => {
      draw.rod(
        [
          [fx, 15, 10, 2.3],
          [fx, 8, 9, 1.8],
        ],
        PAL.tawnyMid,
      );
    });

    part(`leg_F${tag}_lower`, `leg_F${tag}_upper`, [fx, 8, 9], [fx - 3, 1, 7], [fx + 3, 10, 13], (draw) => {
      draw.rod(
        [
          [fx, 8, 9, 1.7],
          [fx, 2, 10, 1.5],
        ],
        PAL.tawnyLight,
      );
    });

    part(`paw_F${tag}`, `leg_F${tag}_lower`, [fx, 2, 10], [fx - 3, 0, 8], [fx + 3, 4, 14], (draw) => {
      fillBox(draw, fx - 1, 0, 9, fx + 1, 2, 12, (x, y) => (y === 0 ? PAL.pawPad : PAL.bellyCream));
      draw.point(fx - 1, 0, 13, PAL.claw);
      draw.point(fx + 1, 0, 13, PAL.claw);
    });

    part(`leg_B${tag}_upper`, 'pelvis', [bx, 18, -11], [bx - 4, 8, -16], [bx + 4, 23, -2], (draw) => {
      draw.rod(
        [
          [bx, 18, -11, 3.8],
          [bx, 15, -8, 3.4],
          [bx, 11, -5, 2.6],
        ],
        PAL.tawnyMid,
      );
    });

    part(`leg_B${tag}_lower`, `leg_B${tag}_upper`, [bx, 11, -5], [bx - 3, 2, -17], [bx + 3, 13, -3], (draw) => {
      draw.rod(
        [
          [bx, 11, -5, 2.4],
          [bx, 7, -10, 2.0],
          [bx, 3, -15, 1.8],
        ],
        PAL.tawnyLight,
      );
    });

    // Long bounding hare hind foot flat at exact y === 0
    part(`paw_B${tag}`, `leg_B${tag}_lower`, [bx, 3, -15], [bx - 3, 0, -17], [bx + 3, 5, -2], (draw) => {
      fillBox(draw, bx - 1, 0, -16, bx + 1, 2, -5, (x, y, z) => {
        if (y === 0) return PAL.pawPad;
        return z > -9 ? PAL.bellyCream : PAL.tawnyLight;
      });
      for (const tx of [-1, 0, 1]) {
        draw.point(bx + tx, 0, -4, PAL.claw);
      }
    });
  }

  const handle = kernel.complete();
  handle.look = Object.freeze({ ...look });
  handle.lodLevel = ctx.lodLevel ?? 0;
  handle.lodStep = lodStep;
  return handle;
}

function _w7b_orig_buildVisual(ctx = {}) {
  const handle = buildWildHareRig(ASSET_ID, ctx);
  if (ctx.scope?.onDispose) {
    const dispose = handle.dispose.bind(handle);
    const cancel = ctx.scope.onDispose(dispose);
    handle.dispose = () => {
      cancel?.();
      dispose();
    };
  }
  return handle;
}

function _w7b_orig_createInstance(ctx = {}) {
  return buildVisual(ctx);
}

function _w7b_orig_build(ctx = {}) {
  return buildVisual(ctx);
}

const HARE_ARCHETYPE_INSTANCE = new ArticulatedCreatureSculptBase({
  id: ASSET_ID,
  name: '草坡野兔',
  nameEn: 'Wild Hillside Hare',
  rigCategory: 'quadruped',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildWildHareRig(ASSET_ID, {
      lodLevel: 0,
      voxelSizeMeters: voxelSize,
      materials,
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
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '草坡野兔',
  nameEn: 'Wild Hillside Hare',
  lore: '敏捷机警的草坡黄褐野兔，高竖黑尖长耳配拱起肌肉脊背与强壮折叠长后肢，跃行迅疾且保留啃咬口腔细节。',
  category: 'fauna',
  subCategory: 'small_mammal',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  tags: Object.freeze(['fauna', 'wildlife', 'hare', 'rabbit', 'quadruped', 'bounding']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 96,
    maxPrimitives: 160,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'tawny_fur', 'amber_eye', 'eye_cornea', 'eyelid_skin']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'hare',
    eyeProfile,
    intelligenceTier,
    emergentActions,
  }),
  creatureFamily: Object.freeze({
    version: 1,
    id: 'hare',
    ranks: RANKS,
    forms: FORMS,
  }),
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  motionFit: MOTION_FIT,
  eyeProfile,
  intelligenceTier,
  emergentActions,
  polymorphicInstance: HARE_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
