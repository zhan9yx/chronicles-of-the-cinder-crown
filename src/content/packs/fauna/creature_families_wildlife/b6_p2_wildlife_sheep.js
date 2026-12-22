/**
 * @file src/content/packs/fauna/creature_families_wildlife/b6_p2_wildlife_sheep.js
 * Creature V3.2 wildlife module: Wool Sheep (牧场绵羊, c4_wildlife_sheep).
 * Layered cream fleece torso with crown wool tuft, dark velvety face and drooping ears,
 * articulated grazing jaw via oralSculpt, short wool tail, and slender dark cloven-hoof legs.
 */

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
        -0.1,
        0.04,
        0.08
      ],
      "max": [
        -0.04,
        0.1,
        0.14
      ]
    },
    "center": [
      -0.07,
      0.07,
      0.11
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.02,
    "pupilShape": "HorizontalRect",
    "irisHex": "#bc9c54",
    "eyelidHex": "#524a44",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.06,
        0.04,
        0.08
      ],
      "max": [
        0.12,
        0.1,
        0.14
      ]
    },
    "center": [
      0.09,
      0.07,
      0.11
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.02,
    "pupilShape": "HorizontalRect",
    "irisHex": "#bc9c54",
    "eyelidHex": "#524a44",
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


export const ASSET_ID = 'c4_wildlife_sheep';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_wildlife';
export const VOXEL_SIZE = 0.02;

export const RANKS = Object.freeze(['adult']);
export const FORMS = Object.freeze(['base', 'curled_fleece']);
export const REGIONALS = Object.freeze([null, 'deep_fleece']);

export const eyeProfile = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: false,
  nightGlow: 0.12,
  moodTint: Object.freeze([0.74, 0.62, 0.28]),
});
const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.1, 0.04, 0.08]),
      max: Object.freeze([-0.04, 0.1, 0.14]),
    }),
    center: Object.freeze([-0.07, 0.07, 0.11]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.02,
    pupilShape: 'HorizontalRect',
    irisHex: 0xbc9c54,
    eyelidHex: 0x524a44,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.06, 0.04, 0.08]),
      max: Object.freeze([0.12, 0.1, 0.14]),
    }),
    center: Object.freeze([0.09, 0.07, 0.11]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.02,
    pupilShape: 'HorizontalRect',
    irisHex: 0xbc9c54,
    eyelidHex: 0x524a44,
    nocturnal: false,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const intelligenceTier = 'Low';
export const emergentActions = Object.freeze(['doze', 'sleep', 'flee_panic']);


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
      draw.point(xOuter, ey + dy, ez + dz, col, 'eye_cornea');
    }
  }
  // 4. Sculpted brow overhang + lower shutter rim (eyelid_skin ID 31, 2x2+ for LOD1 survival)
  for (let dz = -1; dz <= 1; dz += 1) {
    draw.point(xOuter, ey + 2, ez + dz, eyelidHex, 'eyelid_skin');
    draw.point(xInner, ey + 2, ez + dz, eyelidHex, 'eyelid_skin');
    draw.point(xOuter, ey - 1, ez + dz, eyelidHex, 'eyelid_skin');
    draw.point(xInner, ey - 1, ez + dz, eyelidHex, 'eyelid_skin');
  }
}

function sculptBoneWithMat(model, name, parent, pivot, lo, hi, drawFn) {
  const [a, b, c] = lo;
    const clear = (x, y, z) => g.clear(Math.round(x) - a, Math.round(y) - b, Math.round(z) - c);
  const dims = [hi[0] - a + 1, hi[1] - b + 1, hi[2] - c + 1];
  const origin = [pivot[0] - a, pivot[1] - b, pivot[2] - c];
  model.bone(name, parent, pivot, dims, origin, (g) => {
    const setMat = (x, y, z, color, matKey) => {
      if (color == null) return;
      if (matKey != null) g.set(x - a, y - b, z - c, color, matKey);
      else g.set(x - a, y - b, z - c, color);
    };
    const point = (x, y, z, color, matKey) => setMat(x, y, z, color, matKey);
    const rod = (pts, colorOrFn, matKey) => {
      const col = typeof colorOrFn === 'function' ? colorOrFn : () => colorOrFn;
      for (let i = 0; i < pts.length - 1; i++) {
        const [x0, y0, z0, r0] = pts[i];
        const [x1, y1, z1, r1] = pts[i + 1];
        const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 2));
        for (let s = 0; s <= steps; s++) {
          const t = s / steps;
          const cx = x0 + (x1 - x0) * t;
          const cy = y0 + (y1 - y0) * t;
          const cz = z0 + (z1 - z0) * t;
          const r = r0 + (r1 - r0) * t;
          const ri = Math.ceil(r);
          const xStart = Math.round(cx) - ri;
          const xEnd = Math.round(cx) + ri;
          const yStart = Math.round(cy) - ri;
          const yEnd = Math.round(cy) + ri;
          const zStart = Math.round(cz) - ri;
          const zEnd = Math.round(cz) + ri;
          for (let z = zStart; z <= zEnd; z++) {
            for (let y = yStart; y <= yEnd; y++) {
              for (let x = xStart; x <= xEnd; x++) {
                if ((x - cx) ** 2 + (y - cy) ** 2 + (z - cz) ** 2 <= r * r + 0.25) {
                  setMat(x, y, z, col(x, y, z), matKey);
                }
              }
            }
          }
        }
      }
    };
    const loft = (sections, zFrom, zTo, shadeFn, matKey) => {
      const z0 = Math.round(Math.min(zFrom, zTo));
      const z1 = Math.round(Math.max(zFrom, zTo));
      for (let z = z0; z <= z1; z++) {
        const [cy, rx, ry] = sections(z);
        if (rx <= 0 || ry <= 0) continue;
        const x0 = Math.floor(-rx);
        const x1 = Math.ceil(rx);
        const y0 = Math.floor(cy - ry);
        const y1 = Math.ceil(cy + ry);
        for (let y = y0; y <= y1; y++) {
          const v = (y - cy) / ry;
          for (let x = x0; x <= x1; x++) {
            const u = x / rx;
            const d2 = u * u + v * v;
            if (d2 <= 1) {
              const depth = 1 - Math.sqrt(d2);
              const col = typeof shadeFn === 'function' ? shadeFn(x, y, z, v, u, depth) : shadeFn;
              setMat(x, y, z, col, matKey);
            }
          }
        }
      }
    };
    drawFn({ point, clear, rod, loft });
  });
}

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'graze',
  'backstep',
  'sleep',
  'hit_flinch',
  'stagger',
  'attack',
  'attack_charge',
  'special',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'graze',
  hearing: 'hound',
  strideHz: 1.5,
  trotHz: 2.35,
  sway: 0.032,
  stanceRoll: 0.018,
  bob: 0.016,
  headBob: 0.04,
  earTwitch: 0.24,
  jawOpen: 0.34,
  tailLag: 0.35,
  availableActions: AVAILABLE_ACTIONS,
  anatomicalPreset: 'ungulate',
  bendSign: -1,
  attackStyle: 'horn_butt',
  intelligenceTier: 'Low',
  windup: 0.38,
  strike: 0.19,
  recovery: 0.44,
  eyeProfile,
  eyeSockets: EYE_SOCKETS,
  emergentActions,
});

const SHEEP_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.22, 0.24], ry: [-0.24, 0.24], rz: [-0.14, 0.14], bend: 0.24 }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.46, 0.56], ry: [-0.36, 0.36], rz: [-0.18, 0.18], bend: 0.52 }),
  head: jointLimits('head', false, { rx: [-0.42, 0.46], ry: [-0.42, 0.42], rz: [-0.22, 0.22], bend: 0.46 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.44], ry: [0, 0], rz: [0, 0] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.36, 0.36], ry: [-0.32, 0.32], rz: [-0.4, 0.4] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.36, 0.36], ry: [-0.32, 0.32], rz: [-0.4, 0.4] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.3, 0.34], ry: [-0.38, 0.38], rz: [-0.22, 0.22], bend: 0.36 }),
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'ungulate',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle_tip',
      bone: 'head',
      at: Object.freeze([0, -1 * VOXEL_SIZE, 13 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

const CREATURE_FAMILY = Object.freeze({
  version: 1,
  id: 'sheep',
  ranks: RANKS,
  forms: FORMS,
  looks: Object.freeze([
    Object.freeze({ familyId: 'sheep', rank: 'adult', specialty: null, form: 'base', regional: null }),
    Object.freeze({ familyId: 'sheep', rank: 'adult', specialty: null, form: 'curled_fleece', regional: null }),
    Object.freeze({ familyId: 'sheep', rank: 'adult', specialty: null, form: 'base', regional: 'deep_fleece' }),
    Object.freeze({ familyId: 'sheep', rank: 'adult', specialty: null, form: 'curled_fleece', regional: 'deep_fleece' }),
  ]),
});

function makePalette(isDeep) {
  if (isDeep) {
    return Object.freeze({
      woolBright: 0xf4efe6,
      woolMain: 0xe5ddcf,
      woolWarm: 0xd4cab7,
      woolCrevice: 0xbcb09b,
      faceDark: 0x332f32,
      faceMid: 0x454044,
      faceNose: 0x201d20,
      earInner: 0x6f5e61,
      legDark: 0x2c282b,
      legMid: 0x3e393d,
      hoofBlack: 0x181619,
      hoofRim: 0x2b272c,
      eyeIris: 0xc99c3a,
      eyePupil: 0x141215,
      eyeGlint: 0xf6f2ea,
      gum: 0x2e2420,
      palate: 0x733e49,
      tongue: 0xc87480,
    });
  }
  return Object.freeze({
    woolBright: 0xfaf6ee,
    woolMain: 0xefe8da,
    woolWarm: 0xe0d7c4,
    woolCrevice: 0xc9beaa,
    faceDark: 0x302d30,
    faceMid: 0x433e42,
    faceNose: 0x1e1c1f,
    earInner: 0x736164,
    legDark: 0x292629,
    legMid: 0x3b363a,
    hoofBlack: 0x171518,
    hoofRim: 0x282529,
    eyeIris: 0xd2a43e,
    eyePupil: 0x121014,
    eyeGlint: 0xf8f4ec,
    gum: 0x2e2420,
    palate: 0x78404b,
    tongue: 0xcd7884,
  });
}

function hash3(x, y, z) {
  const n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647);
  const m = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((m ^ (m >>> 16)) >>> 0) / 4294967295;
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

function resolveLook(ctx = {}) {
  const raw = ctx.look ?? ctx.variant ?? ctx;
  const form = FORMS.includes(raw?.form) ? raw.form : 'base';
  const regional = raw?.regional === 'deep_fleece' ? 'deep_fleece' : null;
  return { rank: 'adult', form, regional };
}

function buildProfiles(isDeep) {
  const bx = isDeep ? 2.0 : 0;
  const by = isDeep ? 1.6 : 0;
  const nx = isDeep ? 1.4 : 0;

  // Plush barrel fleece body transitioning through thick neck ruff into dark head and grazing snout
  const body = axialProfile([
    [-21, 31.2, 5.4 + bx * 0.5, 5.6 + by * 0.5],
    [-17, 32.0, 9.6 + bx, 9.8 + by],
    [-10, 32.2, 11.6 + bx, 11.2 + by],
    [0, 32.0, 12.0 + bx, 11.4 + by],
    [8, 32.6, 11.2 + bx, 10.8 + by],
    [13, 34.8, 8.6 + nx, 8.6 + by * 0.7],
    [17, 37.8, 6.4 + nx * 0.5, 6.6 + by * 0.4],
    [20, 39.8, 5.6, 5.8],
    [24, 39.8, 5.2, 5.2],
    [28, 38.8, 4.0, 4.2],
    [31, 38.2, 3.0, 3.2],
    [33, 37.9, 2.2, 2.4],
  ]);

  // Short drooping wool tail extending back from pelvis
  const tail = axialProfile([
    [-24, 24.5, 1.8, 1.8],
    [-23, 27.0, 2.8, 2.6],
    [-21, 29.8, 3.6, 3.4],
    [-18, 31.4, 3.8, 3.6],
    [-14, 32.0, 3.4, 3.4],
  ]);

  return { body, tail };
}

function stampFleeceTufts(draw, profile, zStart, zEnd, pal, isCurled, isDeep, lodStep) {
  const stepZ = lodStep >= 2 ? 4 : isCurled ? 2 : 3;
  const ringCount = lodStep >= 2 ? 8 : isCurled ? 14 : 11;
  const baseRad = isCurled ? 2.15 : 1.75;
  const depthBoost = isDeep ? 0.35 : 0;

  for (let z = zStart; z <= zEnd; z += stepZ) {
    const [cy, rx, ry] = profile(z);
    for (let i = 0; i < ringCount; i++) {
      const a = (i / ringCount) * Math.PI * 2 + (z % 4) * 0.31;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      // Leave clean space under the belly for upper leg pockets
      if (sa < -0.78 && Math.abs(ca) > 0.25) continue;
      const jitter = (hash3(z, i, 17) - 0.5) * 0.9;
      const cx = ca * (rx - 0.3 + depthBoost) + jitter * 0.35;
      const cyPt = cy + sa * (ry - 0.3 + depthBoost) + jitter * 0.35;
      const r = baseRad + hash3(z, i, 41) * 0.65;

      fillEllipsoid(draw, cx, cyPt, z, r, r * 0.92, r * 0.95, (x, y, zz, dx, dy, dz) => {
        const d2 = dx * dx + dy * dy + dz * dz;
        const h = hash3(x, y, zz);
        if (sa < -0.35) return h > 0.55 ? pal.woolCrevice : pal.woolWarm;
        if (d2 > 0.72 && sa > 0.1) return pal.woolBright;
        return h > 0.66 ? pal.woolBright : h < 0.22 ? pal.woolWarm : pal.woolMain;
      });
    }
  }
}

function buildSheepRig(id = ASSET_ID, ctx = {}) {
  const look = resolveLook(ctx);
  const isCurled = look.form === 'curled_fleece';
  const isDeep = look.regional === 'deep_fleece';
  const pal = makePalette(isDeep);
  const { body, tail } = buildProfiles(isDeep);
  const lodStep = ctx.lodLevel >= 1 ? 2 : 1;
  const snoutTip = 33;

  function fleeceShade(x, y, z, ny = 0, nx = 0) {
    const h = hash3(x, y, z);
    // Dark velvety face forward of the wool collar (z >= 19)
    if (z >= 19) {
      if (z >= 31 && Math.abs(nx) < 0.65) return pal.faceNose;
      return h > 0.72 ? pal.faceMid : pal.faceDark;
    }
    // Layered cream fleece shading with warm underside crevices
    if (ny < -0.4) return h > 0.5 ? pal.woolCrevice : pal.woolWarm;
    if (ny > 0.55) return h > 0.35 ? pal.woolBright : pal.woolMain;
    return h > 0.74 ? pal.woolBright : h < 0.24 ? pal.woolWarm : pal.woolMain;
  }

  function sleeveShade(x, y, z) {
    return hash3(x, y, z) > 0.5 ? pal.woolWarm : pal.woolCrevice;
  }

  // Grazing oral cavity sculpted cleanly into the dark sheep muzzle
  const hinge = [0, 38, 19];
  const mouth = oralSculpt(body, {
    hinge,
    lip: (z) => 38.4 - 0.06 * (z - 19),
    tip: snoutTip,
    baleen: false,
    skin: (x, y, z, ny, nx) => {
      if (z >= 31 && Math.abs(nx) < 0.72) return pal.faceNose;
      return hash3(x, y, z) > 0.72 ? pal.faceMid : pal.faceDark;
    },
    gum: pal.gum,
    palate: pal.palate,
    tongue: pal.tongue,
  });

  const plugTorsoPelvis = loftSocketPlug(body, -3, -1, 0.26, 3);
  const plugNeckTorso = loftSocketPlug(body, 11, -1, 0.28, 3);
  const plugHeadNeck = loftSocketPlug(body, 18, -1, 0.3, 3);
  const plugTailPelvis = loftSocketPlug(tail, -19, 1, 0.34, 2);

  const kernel = rig(id, VOXEL_SIZE, 'quadruped', ctx, {
    oral: mouth.meta,
    limits: SHEEP_JOINT_LIMITS,
    motionFit: MOTION_FIT,
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
  });

  const _origSheepBone = kernel.bone.bind(kernel);
  kernel.bone = (boneName, parentName, pivot, dims, origin, drawFn) => {
    if ((boneName !== 'head' && boneName !== 'jaw') || typeof drawFn !== 'function') {
      return _origSheepBone(boneName, parentName, pivot, dims, origin, drawFn);
    }
    return _origSheepBone(boneName, parentName, pivot, dims, origin, (g) => {
      drawFn(g);
      const lx0 = pivot[0] - origin[0];
      const ly0 = pivot[1] - origin[1];
      const lz0 = pivot[2] - origin[2];
      const setW = (wx, wy, wz, col, mat = 1) => {
        const gx = Math.round(wx - lx0);
        const gy = Math.round(wy - ly0);
        const gz = Math.round(wz - lz0);
        if (gx >= 0 && gx < dims[0] && gy >= 0 && gy < dims[1] && gz >= 0 && gz < dims[2]) g.set(gx, gy, gz, col, mat);
      };
      const clrW = (wx, wy, wz) => {
        const gx = Math.round(wx - lx0);
        const gy = Math.round(wy - ly0);
        const gz = Math.round(wz - lz0);
        if (gx >= 0 && gx < dims[0] && gy >= 0 && gy < dims[1] && gz >= 0 && gz < dims[2]) g.clear(gx, gy, gz);
      };
      if (boneName === 'head') {
        // Interior-only vaulted ovine palate roof (z = 26..30) + open oral airway
        for (let z = 26; z <= 30; z++) {
          for (let x = -2; x <= 2; x++) {
            const ax = Math.abs(x);
            const yRoof = ax === 0 ? 40 : ax === 1 ? 38 : 37;
            for (let y = 31; y < yRoof; y++) clrW(x, y, z);
            if (ax === 0) {
              setW(x, yRoof, z, pal.palate, 1);
              setW(x, yRoof + 1, z, pal.faceDark, 1);
            } else {
              for (let y = yRoof; y <= 40; y++) setW(x, y, z, pal.faceDark, 1);
            }
          }
        }
        setW(0, 40, 31, pal.faceNose, 1);
        for (let z = 31; z <= 33; z++) clrW(0, 37, z);
      } else if (boneName === 'jaw') {
        // Closed exterior dark-velvet sheep chin/lip walls with interior-only cupped tongue trough (z = 26..30)
        for (let z = 26; z <= 30; z++) {
          for (let x = -2; x <= 2; x++) {
            const ax = Math.abs(x);
            const yTop = ax === 2 ? 37 : 35;
            for (let y = yTop + 1; y <= 41; y++) clrW(x, y, z);
            setW(x, 34, z, pal.faceDark, 1);
            if (ax === 2) {
              for (let y = 35; y <= 37; y++) setW(x, y, z, pal.faceDark, 1);
            } else if (ax === 1) {
              setW(x, 35, z, pal.faceDark, 1);
            } else {
              setW(x, 35, z, pal.tongue, 1);
            }
          }
        }
        for (let z = 31; z <= 32; z++) {
          for (let x = -1; x <= 1; x++) {
            setW(x, 34, z, pal.faceDark, 1);
            setW(x, 35, z, pal.faceDark, 1);
          }
        }
      }
    });
  };
  const part = sculptor(kernel);
  const bxPad = isDeep ? 17 : 15;
  const byLo = isDeep ? 15 : 17;
  const byHi = isDeep ? 48 : 46;

  // 1. PELVIS (plush wool hindquarters)
  part('pelvis', 'root', [0, 32, -12], [-bxPad, byLo, -23], [bxPad, byHi, -1], (draw) => {
    draw.loft(body, -21, -2, fleeceShade);
    stampFleeceTufts(draw, body, -19, -4, pal, isCurled, isDeep, lodStep);
  });

  // 2. TORSO (thick layered cream fleece barrel chest)
  part('torso', 'pelvis', [0, 32, -3], [-bxPad, byLo, plugTorsoPelvis.from], [bxPad, byHi, 14], (draw) => {
    plugTorsoPelvis.draw(draw.loft, sleeveShade);
    draw.loft(body, -3, 12, fleeceShade);
    stampFleeceTufts(draw, body, -2, 11, pal, isCurled, isDeep, lodStep);
  });

  // 3. NECK_0 (thick woolly collar ruff)
  part('neck_0', 'torso', [0, 35, 11], [-12, 23, plugNeckTorso.from], [12, 48, 20], (draw) => {
    plugNeckTorso.draw(draw.loft, sleeveShade);
    draw.loft(body, 11, 19, fleeceShade);
    stampFleeceTufts(draw, body, 12, 17, pal, isCurled, isDeep, lodStep);
  });

  // 4. HEAD (dark velvety sheep face, cream wool crown tuft, warm amber eyes, upper palate)
  const isOralCol = (c) => c === pal.gum || c === pal.palate || c === pal.tongue || c === mouth.meta.throat;
  sculptBoneWithMat(kernel, 'head', 'neck_0', [0, 39, 18], [-9, 31, plugHeadNeck.from], [9, 51, snoutTip + 2], (draw) => {
    plugHeadNeck.draw(draw.loft, (x, y, z) => (z >= 18 ? pal.faceDark : sleeveShade(x, y, z)));
    draw.loft(body, 18, snoutTip, (x, y, z, ny, nx, depth) => {
      // Recessed orbital eye sockets
      if (Math.abs(x) >= 4 && (z - 23) ** 2 + (y - 42) ** 2 <= 2) return null;
      const c = mouth.upper(x, y, z, ny, nx, depth);
      if (c == null) return null;
      return isOralCol(c) ? pal.faceDark : c;
    });

    // Sealed interior throat bulkhead at z = 19..20 wrapped in dark sheep face wool
    for (let z = hinge[2]; z <= hinge[2] + 1; z++) {
      for (let y = hinge[1] - 2; y <= hinge[1] + 2; y++) {
        for (let x = -2; x <= 2; x++) draw.point(x, y, z, mouth.meta.throat);
        draw.point(-3, y, z, pal.faceDark);
        draw.point(3, y, z, pal.faceDark);
      }
      for (let x = -2; x <= 2; x++) {
        draw.point(x, hinge[1] - 3, z, pal.faceDark);
        draw.point(x, hinge[1] + 3, z, pal.faceDark);
      }
    }
    mouth.dentition(draw, true);

    // Signature fluffy cream wool topknot tuft on the crown between the ears
    const crownRx = isCurled ? 4.4 : 3.8;
    const crownRy = isCurled ? 2.9 : 2.3;
    const crownRz = isCurled ? 3.8 : 3.2;
    fillEllipsoid(draw, 0, 45.6, 21.0, crownRx, crownRy, crownRz, (x, y, z, dx, dy) => {
      const h = hash3(x, y, z);
      if (dy > 0.35) return pal.woolBright;
      return h > 0.5 ? pal.woolMain : pal.woolWarm;
    });
    if (isCurled) {
      fillEllipsoid(draw, -2.2, 46.2, 22.4, 1.8, 1.5, 1.8, pal.woolBright);
      fillEllipsoid(draw, 2.2, 46.2, 22.4, 1.8, 1.5, 1.8, pal.woolBright);
    }

    // Option B recessed warm amber sheep eyes (x = s*4) beneath overhanging orbital brow (x = s*4..5)
    for (const s of [-1, 1]) {
      for (let z = 22; z <= 24; z++) {
        draw.point(s * 3, 42, z, 0x111014);
        draw.point(s * 4, 42, z, z === 24 ? pal.eyeGlint : z === 23 ? pal.eyePupil : pal.eyeIris, 'eye_cornea');
        for (const ax of [4, 5]) {
          draw.point(s * ax, 43, z, z === 23 ? pal.faceNose : pal.faceDark, 'eyelid_skin');
          draw.point(s * ax, 41, z, pal.faceDark, 'eyelid_skin');
        }
      }
    }

    // Sculpted dark sheep muzzle nostrils and philtrum cleft
    draw.point(-1, 39, snoutTip, pal.faceNose);
    draw.point(1, 39, snoutTip, pal.faceNose);
    draw.point(0, 38, snoutTip, pal.faceNose);
  });

  // 5. JAW (articulated grazing mandible with tongue dome and lower incisors)
  part('jaw', 'head', hinge, [-7, 31, hinge[2] - 4], [7, 42, snoutTip + 1], (draw) => {
    draw.rod([[-2.0, hinge[1], hinge[2], 2.1], [2.0, hinge[1], hinge[2], 2.1]], pal.faceDark);
    draw.loft(body, hinge[2] + 1, snoutTip - 1, (x, y, z, ny, nx, depth) => {
      if (z <= mouth.meta.back && (ny < -0.42 || Math.abs(nx) > 0.85)) return null;
      const c = mouth.lower(x, y, z, ny, nx, depth);
      if (c == null) return null;
      return isOralCol(c) ? pal.faceDark : c;
    });
    mouth.dentition(draw, false);
  });

  // 6-7. DROOPING DARK VELVET EARS (ear_L, ear_R)
  for (const [name, s] of [['ear_L', -1], ['ear_R', 1]]) {
    const xMin = s < 0 ? -13 : 4;
    const xMax = s < 0 ? -4 : 13;
    part(name, 'head', [s * 5, 43, 20], [xMin, 35, 16], [xMax, 46, 23], (draw) => {
      draw.rod(
        [
          [s * 4.6, 43.0, 20.0, 1.9],
          [s * 7.8, 42.2, 19.6, 1.7],
          [s * 10.6, 39.8, 19.2, 1.3],
          [s * 11.8, 37.6, 19.0, 0.9],
        ],
        (x, y, z) => {
          // Warm rosy-taupe inner ear concavity facing slightly forward-downward
          if (z >= 20 && y <= 41 && Math.abs(x) >= 6 && Math.abs(x) <= 10) {
            return pal.earInner;
          }
          return hash3(x, y, z) > 0.7 ? pal.faceMid : pal.faceDark;
        },
      );
      // Small wool tuft hugging ear root
      draw.point(s * 5, 44, 19, pal.woolMain);
      draw.point(s * 6, 44, 19, pal.woolBright);
    });
  }

  // 8. SHORT FLUFFY WOOL TAIL (tail_0)
  part('tail_0', 'pelvis', [0, 31, -20], [-6, 22, -26], [6, 35, plugTailPelvis.to + 1], (draw) => {
    plugTailPelvis.draw(draw.loft, sleeveShade);
    draw.loft(tail, -24, -19, (x, y, z, ny) => {
      const h = hash3(x, y, z);
      if (ny < -0.3) return pal.woolWarm;
      return h > 0.65 ? pal.woolBright : pal.woolMain;
    });
    fillEllipsoid(draw, 0, 24.4, -24.2, 2.2, 2.0, 2.0, pal.woolMain);
  });

  // 9-20. FOUR SLENDER DARK LEGS WITH WOOLLY UPPER CUFFS AND CLOVEN HOOVES (grounded at y = 0)
  const legSpecs = [
    { tag: 'FL', parent: 'torso', sx: -1, zHip: 8.5, xHip: -6.8 },
    { tag: 'FR', parent: 'torso', sx: 1, zHip: 8.5, xHip: 6.8 },
    { tag: 'BL', parent: 'pelvis', sx: -1, zHip: -12.5, xHip: -7.2 },
    { tag: 'BR', parent: 'pelvis', sx: 1, zHip: -12.5, xHip: 7.2 },
  ];

  for (const spec of legSpecs) {
    const { tag, parent, sx, zHip, xHip } = spec;
    const isRear = tag.startsWith('B');
    const xKnee = xHip + sx * 0.2;
    const zKnee = isRear ? zHip - 1.4 : zHip - 0.3;
    const zAnkle = isRear ? zHip - 0.6 : zHip + 0.2;

    // Upper leg with thick wool fleece pantaloon cuff tapering into dark limb
    part(
      `leg_${tag}_upper`,
      parent,
      [xHip, 23, zHip],
      [Math.floor(xHip - 5), 11, Math.floor(zHip - 6)],
      [Math.ceil(xHip + 5), 31, Math.ceil(zHip + 5)],
      (draw) => {
        // Woolly upper thigh cuff seamlessly seated in fleece torso
        fillEllipsoid(draw, xHip, 24.5, zHip, 3.6, 4.4, 3.8, (x, y, z) => {
          const h = hash3(x, y, z);
          return y < 21 ? pal.woolWarm : h > 0.6 ? pal.woolBright : pal.woolMain;
        });
        draw.rod(
          [
            [xHip, 23.0, zHip, 2.5],
            [xKnee, 17.5, zKnee, 2.0],
            [xKnee, 13.0, zKnee, 1.85],
          ],
          (x, y, z) => {
            if (y >= 20) return hash3(x, y, z) > 0.5 ? pal.woolMain : pal.woolWarm;
            return hash3(x, y, z) > 0.68 ? pal.legMid : pal.legDark;
          },
        );
      },
    );

    // Slender dark lower cannon bone with slight fetlock swell
    part(
      `leg_${tag}_lower`,
      `leg_${tag}_upper`,
      [xKnee, 13, zKnee],
      [Math.floor(xKnee - 4), 2, Math.floor(zKnee - 4)],
      [Math.ceil(xKnee + 4), 16, Math.ceil(zAnkle + 4)],
      (draw) => {
        draw.rod(
          [
            [xKnee, 14.5, zKnee, 1.8],
            [xKnee, 9.0, (zKnee + zAnkle) * 0.5, 1.6],
            [xKnee, 4.0, zAnkle, 1.75],
          ],
          (x, y, z) => (hash3(x, y, z) > 0.68 ? pal.legMid : pal.legDark),
        );
      },
    );

    // Cloven black ungulate hoof grounded cleanly at y = 0
    part(
      `hoof_${tag}`,
      `leg_${tag}_lower`,
      [xKnee, 4, zAnkle],
      [Math.floor(xKnee - 3), 0, Math.floor(zAnkle - 3)],
      [Math.ceil(xKnee + 3), 6, Math.ceil(zAnkle + 4)],
      (draw) => {
        const cx = Math.round(xKnee);
        const cz = Math.round(zAnkle);
        // Solid pastern socket top
        draw.rod(
          [
            [cx, 5.0, cz, 1.65],
            [cx, 3.2, cz + 0.3, 1.8],
          ],
          pal.legDark,
        );
        // Cloven two-toe hoof wall from y = 0..2 with crisp front center cleft (omitted voxel, never 0)
        for (let y = 0; y <= 2; y++) {
          for (let dz = -1; dz <= 2; dz++) {
            for (let dx = -2; dx <= 2; dx++) {
              // Taper front toe corners
              if (dz === 2 && Math.abs(dx) === 2) continue;
              // Cloven front cleft at dx === 0 on the leading toe edge
              if (dx === 0 && dz === 2 && y <= 1) continue;
              const col = y === 2 ? pal.hoofRim : pal.hoofBlack;
              draw.point(cx + dx, y, cz + dz, col);
            }
          }
        }
      },
    );
  }

  const handle = kernel.complete();
  handle.look = Object.freeze({ ...look });
  handle.lodLevel = ctx.lodLevel ?? 0;
  handle.lodStep = lodStep;
  return handle;
}

function _w7b_orig_buildVisual(ctx = {}) {
  const handle = buildSheepRig(ASSET_ID, ctx);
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

const SHEEP_ARCHETYPE_INSTANCE = new ArticulatedCreatureSculptBase({
  id: ASSET_ID,
  name: '牧场绵羊',
  nameEn: 'Wool Sheep',
  rigCategory: 'quadruped',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildSheepRig(ASSET_ID, {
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
  itemId: ITEM_ID,
  packId: PACK_ID,
  name: '牧场绵羊',
  nameEn: 'Wool Sheep',
  lore: '蓬松温顺的牧场绵羊，身披厚实层叠的奶白卷羊毛，头顶饰有柔软毛冠，深色绒面垂耳配修长黑肢与分趾偶蹄。',
  category: 'fauna',
  subCategory: 'livestock_ovine',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  worldSize: Object.freeze({ w: 0.62, h: 0.96, d: 1.14 }),
  tags: Object.freeze(['fauna', 'wildlife', 'sheep', 'wool', 'fleece', 'ungulate', 'livestock', 'grazing']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 118,
    maxPrimitives: 168,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'cream_fleece', 'keratin_hoof']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'sheep',
    eyeProfile,
    intelligenceTier,
    emergentActions,
  }),
  creatureFamily: CREATURE_FAMILY,
  motionProfile: MOTION_PROFILE,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile,
  intelligenceTier,
  emergentActions,
  motionFit: MOTION_FIT,
  polymorphicInstance: SHEEP_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
