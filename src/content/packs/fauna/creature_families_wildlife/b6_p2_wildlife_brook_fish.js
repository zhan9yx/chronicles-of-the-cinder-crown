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
  clade: "aquatic_swimmer",
  archetype: "aquatic_swimmer",
  intelligenceTier: "Instinct",
  dignityTier: "SkittishPrey",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.005,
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
        -0.025,
        0,
        0.05
      ],
      "max": [
        -0.015,
        0.015,
        0.065
      ]
    },
    "center": [
      -0.02,
      0.0075,
      0.0575
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.005,
    "pupilShape": "Round",
    "irisHex": "#dcb43e",
    "eyelidHex": "#4b5c58",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.02,
        0,
        0.05
      ],
      "max": [
        0.03,
        0.015,
        0.065
      ]
    },
    "center": [
      0.025,
      0.0075,
      0.0575
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.005,
    "pupilShape": "Round",
    "irisHex": "#dcb43e",
    "eyelidHex": "#4b5c58",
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


export const ASSET_ID = 'c4_wildlife_brook_fish';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_fauna_creature_families_wildlife';
export const VOXEL_SIZE = 0.005;

export const RANKS = Object.freeze(['adult', 'young']);
export const FORMS = Object.freeze(['base', 'notched_fin']);

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'swim',
  'dive',
  'surface',
  'bank',
  'attack_charge',
  'attack_bite',
  'attack_tail_sweep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const eyeProfile = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.10,
  moodTint: Object.freeze([0.87, 0.71, 0.24]),
});
const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.03, -0.005, 0.05]),
      max: Object.freeze([-0.015, 0.02, 0.065]),
    }),
    center: Object.freeze([-0.0225, 0.0075, 0.0575]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.005,
    pupilShape: 'Round',
    irisHex: 0xdcb43e,
    eyelidHex: 0x4b5c58,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.02, -0.005, 0.05]),
      max: Object.freeze([0.035, 0.02, 0.065]),
    }),
    center: Object.freeze([0.0275, 0.0075, 0.0575]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.005,
    pupilShape: 'Round',
    irisHex: 0xdcb43e,
    eyelidHex: 0x4b5c58,
    nocturnal: false,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;


export const intelligenceTier = 'Instinct';

export const emergentActions = Object.freeze([
  'doze',
  'sleep',
  'flee_panic',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'aquatic',
  idle: 'coil',
  tailLag: 0.9,
  strideHz: 1.85,
  sway: 0.16,
  jawOpen: 0.42,
  availableActions: AVAILABLE_ACTIONS,
  anatomicalPreset: 'gel',
  bendSign: 1,
  attackStyle: 'tail_whip',
  intelligenceTier: 'Low',
  bob: 0.004,
  windup: 0.22,
  strike: 0.12,
  recovery: 0.28,
  eyeProfile,
  eyeSockets: EYE_SOCKETS,
  emergentActions,
});

const FISH_JOINT_LIMITS = Object.freeze({
  head: jointLimits('head', false, { rx: [-0.22, 0.22], ry: [-0.28, 0.28], rz: [-0.14, 0.14], bend: 0.3 }),
  jaw: jointLimits('jaw', false, { rx: [0, 0.46], ry: [0, 0], rz: [0, 0] }),
  spine_1: jointLimits('spine_1', false, { rx: [-0.18, 0.18], ry: [-0.32, 0.32], rz: [-0.14, 0.14], bend: 0.34 }),
  spine_2: jointLimits('spine_2', false, { rx: [-0.2, 0.2], ry: [-0.38, 0.38], rz: [-0.16, 0.16], bend: 0.4 }),
  spine_3: jointLimits('spine_3', false, { rx: [-0.22, 0.22], ry: [-0.44, 0.44], rz: [-0.18, 0.18], bend: 0.46 }),
  spine_4: jointLimits('spine_4', false, { rx: [-0.24, 0.24], ry: [-0.48, 0.48], rz: [-0.2, 0.2], bend: 0.5 }),
  spine_5: jointLimits('spine_5', false, { rx: [-0.26, 0.26], ry: [-0.52, 0.52], rz: [-0.22, 0.22], bend: 0.54 }),
  tail_fin: jointLimits('tail_fin', false, { rx: [-0.24, 0.24], ry: [-0.58, 0.58], rz: [-0.22, 0.22], bend: 0.6 }),
  fin_L: jointLimits('fin_L', false, { rx: [-0.45, 0.45], ry: [-0.5, 0.5], rz: [-0.55, 0.55] }),
  fin_R: jointLimits('fin_R', false, { rx: [-0.45, 0.45], ry: [-0.5, 0.5], rz: [-0.55, 0.55] }),
});

export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'gel',
  contacts: Object.freeze([
    Object.freeze({
      id: 'base',
      chain: Object.freeze(['spine_0']),
      at: Object.freeze([0, -0.045, 0]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'snout',
      bone: 'head',
      at: Object.freeze([0, 0, 0.1]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'caudal_fin',
      bone: 'tail_fin',
      at: Object.freeze([0, 0, -0.05]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

const PAL = Object.freeze({
  backDeep: 0x22382b,
  backMid: 0x2f4d3b,
  backLight: 0x41694f,
  flankJade: 0x769e90,
  flankSilver: 0x9ec2b5,
  lateralRose: 0xc97b84,
  spotCrimson: 0xd94538,
  spotHalo: 0x8cc7e6,
  bellyCream: 0xe6e9e3,
  bellyPale: 0xcbd3cd,
  gillPlate: 0x859e97,
  gillCleft: 0x1c2b25,
  finMembrane: 0x7d6644,
  finWarm: 0xa17f4f,
  finLeadWhite: 0xf2ede0,
  finLeadDark: 0x262424,
  eyeGold: 0xdeb63c,
  eyePupil: 0x141414,
  eyeGlint: 0xf8f8f4,
  gum: 0x2e2420,
  palate: 0x703b43,
  tongue: 0xc87a83,
});

function hash3(x, y, z) {
  const n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  const m = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((m ^ (m >>> 16)) >>> 0) / 4294967295;
}

function troutShade(x, y, z, ny = 0, nx = 0) {
  const n = hash3(x, y, z);
  // Silvery-cream ventral belly
  if (ny < -0.45) {
    return n > 0.55 ? PAL.bellyPale : PAL.bellyCream;
  }
  // Olive-emerald vermiculated dorsal back
  if (ny > 0.35) {
    const marble = Math.sin(z * 0.45 + x * 0.7);
    if (marble > 0.65) return PAL.backLight;
    return n > 0.55 ? PAL.backMid : PAL.backDeep;
  }
  // Lateral flanks with rose stripe & crimson-halo trout spots
  if (Math.abs(ny) < 0.14 && z > -26 && z < 16) {
    if (Math.abs(z) % 6 === 0 && Math.abs(nx) > 0.65) return PAL.spotCrimson;
    return PAL.lateralRose;
  }
  if (Math.abs(nx) > 0.65 && z > -28 && z < 16) {
    if (n > 0.93) return PAL.spotCrimson;
    if (n > 0.87) return PAL.spotHalo;
  }
  return n > 0.5 ? PAL.flankSilver : PAL.flankJade;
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

function buildFishProfile(isYoung) {
  const s = isYoung ? 0.84 : 1.0;
  // Streamlined fusiform brook trout body from caudal peduncle (-38) to snout (+37)
  return axialProfile([
    [-38, 14.0, 1.1 * s, 2.0 * s],
    [-32, 14.0, 1.6 * s, 2.8 * s],
    [-24, 14.0, 2.6 * s, 4.4 * s],
    [-16, 14.0, 3.8 * s, 6.2 * s],
    [-8, 14.0, 5.0 * s, 7.6 * s],
    [0, 14.0, 5.8 * s, 8.6 * s],
    [8, 14.0, 6.2 * s, 9.0 * s],
    [16, 14.0, 6.0 * s, 8.4 * s],
    [22, 14.0, 5.2 * s, 7.4 * s],
    [28, 13.8, 4.0 * s, 5.8 * s],
    [33, 13.6, 2.8 * s, 4.2 * s],
    [37, 13.4, 1.5 * s, 2.4 * s],
  ]);
}

function resolveLook(ctx = {}) {
  const raw = ctx.look ?? ctx.variant ?? ctx;
  const rank = RANKS.includes(raw?.rank) ? raw.rank : 'adult';
  const form = FORMS.includes(raw?.form) ? raw.form : 'base';
  return { rank, form };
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

function buildBrookFishRig(id = ASSET_ID, ctx = {}) {
  const look = resolveLook(ctx);
  const isYoung = look.rank === 'young';
  const notchedFin = look.form === 'notched_fin';
  const profile = buildFishProfile(isYoung);
  const lodStep = ctx.lodLevel >= 1 ? 2 : 1;

  // Articulated brook trout snapping mouth
  const mouth = oralSculpt(profile, {
    hinge: [0, 12, 23],
    lip: (z) => 12.6 + 0.06 * (z - 23),
    tip: 36,
    skin: (x, y, z, ny, nx) => {
      // Sculpted gill cover operculum curve around z = 17..20
      if (z >= 17 && z <= 20 && Math.abs(nx) > 0.72) {
        return z === 17 ? PAL.gillCleft : PAL.gillPlate;
      }
      return troutShade(x, y, z, ny, nx);
    },
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  // Seamless overlap socket plugs across all 7 inter-segment spine joints
  const plugHead = loftSocketPlug(profile, 16, -1, 0.34, 3);
  const plugS1 = loftSocketPlug(profile, 6, 1, 0.36, 3);
  const plugS1Back = loftSocketPlug(profile, -2, -1, 0.18, 4);
  const plugS2 = loftSocketPlug(profile, -2, 1, 0.15, 5);
  const plugS3 = loftSocketPlug(profile, -10, 1, 0.4, 3);
  const plugS4 = loftSocketPlug(profile, -18, 1, 0.42, 3);
  const plugS5 = loftSocketPlug(profile, -26, 1, 0.42, 3);
  const plugTail = loftSocketPlug(profile, -34, 1, 0.44, 3);

  const kernel = rig(id, VOXEL_SIZE, 'serpentine_aquatic', ctx, {
    oral: { ...mouth.meta, back: 27, tip: 34 },
    limits: FISH_JOINT_LIMITS,
    motionProfile: MOTION_PROFILE,
    motionFit: ctx.motionFit ?? MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    lodStep: 2,
  });
  {
    const _origBone = kernel.bone.bind(kernel);
    const _w13Primary = () => 'scale';
    const _w13Oral = [PAL.gum, PAL.palate, PAL.tongue, PAL.gillCleft];
    const _w13Classify = (bn, rgb, _x, _y, _z, _dims, p) => {
      if (bn === 'head' || bn === 'jaw') {
        for (let i = 0; i < _w13Oral.length; i++) {
          const h = _w13Oral[i];
          const dr = ((rgb >>> 16) & 255) - ((h >>> 16) & 255);
          const dg = ((rgb >>> 8) & 255) - ((h >>> 8) & 255);
          const db = (rgb & 255) - (h & 255);
          if (dr * dr + dg * dg + db * db === 0) return 'skin_living';
        }
      }
      return p;
    };
    kernel.bone = (boneName, parentName, pivot, dims, origin, drawFn) => {
      if (!dims || typeof drawFn !== 'function') {
        return _origBone(boneName, parentName, pivot, dims, origin, drawFn);
      }
      return _origBone(boneName, parentName, pivot, dims, origin, (g) => {
        const _p = _w13Primary(boneName);
        g.materialKeys = [_p];
        if (g._matIndexByKey && typeof g._matIndexByKey.set === 'function') {
          g._matIndexByKey.set(_p, 1);
        }
        drawFn(g);
        const [dx, dy, dz] = dims;
        const cells = g.cells;
        if (cells && typeof g._resolveMatId === 'function') {
          for (let y = 0; y < dy; y++) {
            for (let z = 0; z < dz; z++) {
              for (let x = 0; x < dx; x++) {
                const idx = x + z * dx + y * dx * dz;
                const val = cells[idx];
                if (!val || (val >>> 24) !== 1) continue;
                const rgb = val & 0xFFFFFF;
                const mk = _w13Classify(boneName, rgb, x, y, z, dims, _p);
                if (mk && mk !== _p) {
                  const mid = g._resolveMatId(mk);
                  cells[idx] = ((mid & 0xFF) << 24) | rgb;
                }
              }
            }
          }
        }
      });
    };
  }

  const part = sculptor(kernel);

  // 1. SPINE_0 (anterior shoulder trunk behind gills, z = 6..16)
  part('spine_0', 'root', [0, 14, 12], [-8, 3, 2], [8, 25, 20], (draw) => {
    draw.loft(profile, 6, 16, troutShade);
    for (const [zEdge, dir] of [[6, -1], [16, 1]]) {
      const [cy, rx, ry] = profile(zEdge);
      for (let k = 1; k <= 3; k++) {
        const s = Math.sqrt(Math.max(0.08, 1 - (k / 3.45) ** 2));
        const z = zEdge + dir * k;
        draw.loft(() => [cy, Math.max(1.0, rx * s), Math.max(1.0, ry * s)], z, z, troutShade);
      }
    }
  });

  // 2. HEAD (operculum gill covers + golden eyes + oralSculpt upper snout, z = 16..37)
  sculptMatBone(kernel, 'head', 'spine_0', [0, 14, 16], [-8, 5, 9], [8, 24, 39], (draw) => {
    plugHead.draw(draw.loft, PAL.backDeep);
    draw.loft(profile, 16, 37, (x, y, z, v, u, depth) => {
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      if (c === mouth.meta.throat || c === PAL.palate || c === PAL.gum) {
        return troutShade(x, y, z, v, u);
      }
      return c;
    });
    mouth.dentition(draw, true);

    // Golden trout eyes (eye_cornea) recessed 1 voxel behind protruding orbital rim (eyelid_skin)
    for (const side of [-1, 1]) {
      const ex = side * (isYoung ? 4 : 5);
      const xOut = ex + side;
      const xIn = ex - side;
      for (let z = 26; z <= 28; z++) {
        for (let y = 14; y <= 16; y++) draw.clear(xOut, y, z);
        draw.point(ex, 17, z, PAL.backMid, 'eyelid_skin');
        draw.point(xOut, 17, z, PAL.backMid, 'eyelid_skin');
        draw.point(ex, 13, z, PAL.flankSilver, 'eyelid_skin');
        draw.point(xOut, 13, z, PAL.flankSilver, 'eyelid_skin');
      }
      fillBox(draw, Math.min(xIn, ex), 14, 26, Math.max(xIn, ex), 16, 28, (x, y, z) => {
        if (y === 15 && z === 27) return PAL.eyePupil;
        if (y === 16 && z === 27) return PAL.eyeGlint;
        return PAL.eyeGold;
      }, 'eye_cornea');
    }
    // Interior-only sealed throat bulkhead (z = 23..24) & enclosed vaulted upper palate (z = 29..31)
    for (let z = 23; z <= 24; z++) {
      for (let x = -2; x <= 2; x++) {
        for (let y = 10; y <= 14; y++) draw.point(x, y, z, mouth.meta.throat);
        draw.point(x, 9, z, PAL.bellyCream);
      }
      for (const s of [-1, 1]) {
        for (let y = 10; y <= 14; y++) draw.point(s * 3, y, z, troutShade(s * 3, y, z, 0, s));
      }
    }
    for (let z = 29; z <= 31; z++) {
      for (let y = 5; y < 16; y++) draw.clear(0, y, z);
      draw.point(0, 16, z, PAL.palate);
      draw.point(0, 17, z, troutShade(0, 17, z, 0.7, 0));
      for (const s of [-1, 1]) {
        for (let y = 5; y < 14; y++) draw.clear(s, y, z);
        for (let y = 14; y <= 16; y++) draw.point(s, y, z, troutShade(s, y, z, 0.2, s * 0.4));
        for (let y = 5; y < 13; y++) draw.clear(s * 2, y, z);
        for (let y = 13; y <= 16; y++) draw.point(s * 2, y, z, troutShade(s * 2, y, z, 0.0, s * 0.4));
      }
    }
    draw.point(0, 16, 32, troutShade(0, 16, 32, 0.7, 0));
  });

  // 3. JAW (independent articulated lower trout jaw carved by oralSculpt)
  sculptMatBone(kernel, 'jaw', 'head', [0, 12, 23], [-5, 7, 22], [5, 15, 37], (draw) => {
    draw.loft(profile, 22, 36, (x, y, z, v, u, depth) => {
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      if (c === PAL.tongue || c === PAL.gum) {
        return troutShade(x, y, z, v, u);
      }
      return c;
    });
    mouth.dentition(draw, false);
    // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
    draw.rod([[-0.176, 12, 23, 3.5], [0.176, 12, 23, 3.5]], PAL.bellyCream);
    for (let z = 29; z <= 31; z++) {
      for (let y = 11; y <= 15; y++) draw.clear(0, y, z);
      draw.point(0, 9, z, PAL.bellyCream);
      draw.point(0, 10, z, PAL.tongue);
      for (const s of [-1, 1]) {
        for (let y = 11; y <= 15; y++) draw.clear(s, y, z);
        draw.point(s, 9, z, PAL.bellyCream);
        draw.point(s, 10, z, PAL.bellyCream);
        for (let y = 13; y <= 15; y++) draw.clear(s * 2, y, z);
        for (let y = 10; y <= 12; y++) draw.point(s * 2, y, z, troutShade(s * 2, y, z, -0.3, s * 0.4));
      }
    }
    draw.point(0, 10, 32, PAL.bellyCream);
  });

  // 4. PAIRED PECTORAL FINS (`fin_L`, `fin_R`) with brook trout white-and-black leading edge
  for (const side of [-1, 1]) {
    const tag = side < 0 ? 'L' : 'R';
    const sx = side * (isYoung ? 5 : 6);
    const ex = side * (isYoung ? 12 : 14);
    part(
      `fin_${tag}`,
      'spine_0',
      [sx, 9, 14],
      [Math.min(sx, ex) - 1, 4, 4],
      [Math.max(sx, ex) + 1, 12, 16],
      (draw) => {
        const steps = Math.abs(ex - sx);
        for (let i = 0; i <= steps; i++) {
          const t = i / Math.max(1, steps);
          const x = Math.round(sx + (ex - sx) * t);
          const y = Math.round(9 - t * 3);
          const zLead = Math.round(14 - t * 3);
          const chord = Math.max(2, Math.round(6 * (1 - t * 0.45)));
          for (let dz = 0; dz <= chord; dz++) {
            const z = zLead - dz;
            const col = dz === 0 ? PAL.finLeadWhite : dz === 1 ? PAL.finLeadDark : dz % 2 === 0 ? PAL.finWarm : PAL.finMembrane;
            draw.point(x, y, z, col);
          }
        }
      },
    );
  }

  // 5. SPINE_1 (anterior mid-body + leading dorsal fin, z = -2..6)
  part('spine_1', 'spine_0', [0, 14, 6], [-8, 3, -8], [8, 30, 14], (draw) => {
    plugS1.draw(draw.loft, PAL.backDeep);
    plugS1Back.draw(draw.loft, PAL.backDeep);
    draw.loft(profile, -2, 6, troutShade);
    // Leading dorsal fin rays
    for (let z = 0; z <= 4; z++) {
      const t = (4 - z) / 6;
      const h = Math.round(2 + t * 5);
      const [cy, , ry] = profile(z);
      const topY = Math.floor(cy + ry);
      for (let dy = 0; dy <= h; dy++) {
        draw.point(0, topY + dy, z, z === 4 ? PAL.finLeadWhite : z === 3 ? PAL.finLeadDark : PAL.finMembrane);
      }
    }
  });

  // 6. SPINE_2 (mid-body + tall mottled dorsal fin + paired pelvic fins, z = -10..-2)
  part('spine_2', 'spine_1', [0, 14, -2], [-8, 1, -12], [8, 31, 8], (draw) => {
    plugS2.draw(draw.loft, PAL.backDeep);
    draw.rod([[0, 14, -4, 3.8], [0, 14, 4, 3.8]], PAL.backDeep);
    draw.loft(profile, -10, -2, troutShade);
    // Primary mottled dorsal fin
    for (let z = -9; z <= -3; z++) {
      const t = (z + 9) / 7;
      const h = Math.round(4 + Math.sin(t * Math.PI * 0.8) * 4);
      const [cy, , ry] = profile(z);
      const topY = Math.floor(cy + ry);
      for (let dy = 0; dy <= h; dy++) {
        draw.point(0, topY + dy, z, (z + dy) % 3 === 0 ? PAL.backDeep : PAL.finWarm);
      }
    }
    // Paired ventral pelvic fins with white-black leading edges
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 4; i++) {
        const x = side * (2 + Math.round(i * 0.8));
        const y = 6 - i;
        for (let dz = 0; dz <= 4; dz++) {
          const col = dz === 0 ? PAL.finLeadWhite : dz === 1 ? PAL.finLeadDark : PAL.finWarm;
          draw.point(x, y, -3 - dz, col);
        }
      }
    }
  });

  // 7. SPINE_3 (mid-posterior body, z = -18..-10)
  part('spine_3', 'spine_2', [0, 14, -10], [-7, 5, -20], [7, 24, -3], (draw) => {
    plugS3.draw(draw.loft, PAL.backDeep);
    draw.loft(profile, -18, -10, troutShade);
  });

  // 8. SPINE_4 (posterior flank + ventral anal fin, z = -26..-18)
  part('spine_4', 'spine_3', [0, 14, -18], [-6, 2, -28], [6, 22, -12], (draw) => {
    plugS4.draw(draw.loft, PAL.backDeep);
    draw.loft(profile, -26, -18, troutShade);
    // Ventral anal fin with signature brook-trout white-and-black leading edge
    for (let z = -25; z <= -18; z++) {
      const t = (z + 25) / 7;
      const h = Math.round(2 + t * 4);
      const [cy, , ry] = profile(z);
      const botY = Math.ceil(cy - ry);
      for (let dy = 0; dy <= h; dy++) {
        const col = z === -18 ? PAL.finLeadWhite : z === -19 ? PAL.finLeadDark : PAL.finWarm;
        draw.point(0, botY - dy, z, col);
      }
    }
  });

  // 9. SPINE_5 (caudal peduncle + small trout adipose fin on back, z = -34..-26)
  part('spine_5', 'spine_4', [0, 14, -26], [-5, 8, -36], [5, 22, -20], (draw) => {
    plugS5.draw(draw.loft, PAL.backDeep);
    draw.loft(profile, -34, -26, troutShade);
    // Small fleshy adipose fin characteristic of trout/salmonids
    fillBox(draw, 0, 17, -30, 0, 19, -27, PAL.backLight);
  });

  // 10. TAIL_FIN (broad forked / notched caudal tail fin, z = -47..-34)
  part('tail_fin', 'spine_5', [0, 14, -34], [-4, 2, -48], [4, 26, -28], (draw) => {
    plugTail.draw(draw.loft, PAL.backDeep);
    draw.loft(profile, -38, -34, troutShade);

    const notchDepth = notchedFin ? 6 : 3;
    for (let z = -47; z <= -34; z++) {
      const t = (-34 - z) / 13;
      const halfY = Math.round(2 + t * 9.5);
      for (let dy = -halfY; dy <= halfY; dy++) {
        const ay = Math.abs(dy) / Math.max(1, halfY);
        if (z < -47 + notchDepth * (1 - ay)) continue;
        const y = 14 + dy;
        const isEdge = Math.abs(dy) >= halfY - 1;
        const isRay = Math.abs(dy) % 2 === 0;
        const col = isEdge ? PAL.finLeadDark : isRay ? PAL.finWarm : PAL.finMembrane;
        draw.point(0, y, z, col);
      }
    }
  });

  const handle = kernel.complete();
  if (typeof handle.animate === 'function' && handle.joints?.spine_0) {
    const baseAnimate = handle.animate.bind(handle);
    const mainJoint = handle.joints.spine_0;
    handle.animate = (t, clip, params) => {
      const out = baseAnimate(t, clip, params);
      const minY = mainJoint.pivotLocal.y - 0.024;
      if (mainJoint.position.y < minY) mainJoint.position.y = minY;
      return out;
    };
  }
  handle.groundOffsetY = 0;
  handle.look = Object.freeze({ ...look });
  handle.lodLevel = ctx.lodLevel ?? 0;
  handle.lodStep = lodStep;
  return handle;
}

function _w7b_orig_buildVisual(ctx = {}) {
  const handle = buildBrookFishRig(ASSET_ID, ctx);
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

const FISH_ARCHETYPE_INSTANCE = new ArticulatedCreatureSculptBase({
  id: ASSET_ID,
  name: '溪流斑鳟',
  nameEn: 'Brook Trout Fish',
  rigCategory: 'serpentine_aquatic',
  voxelSizeMeters: VOXEL_SIZE,
  packId: PACK_ID,
  buildRigFn(materials, voxelSize = VOXEL_SIZE) {
    return buildBrookFishRig(ASSET_ID, {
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
  name: '溪流斑鳟',
  nameEn: 'Brook Trout Fish',
  lore: '游弋于清冽山溪的斑鳟，橄榄绿大理石纹背脊配朱红蓝晕斑点，六段柔韧脊柱与尾鳍呈流畅 S 形推进游动。',
  category: 'fauna',
  subCategory: 'freshwater_fish',
  domain: 'fauna',
  baseClass: 'ArticulatedCreatureSculptBase',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  tags: Object.freeze(['fauna', 'wildlife', 'fish', 'brook_trout', 'aquatic', 'serpentine_aquatic']),
  geometrySpec: Object.freeze({
    geometryId: `geom_${ASSET_ID}`,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    declaredPrimitives: 96,
    maxPrimitives: 160,
    sharedMaterialKeys: Object.freeze(['scale', 'skin_living', 'eye_cornea', 'eyelid_skin']),
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE,
    geometryPrimitives: Object.freeze(['box', 'micro_voxel_mesh']),
  }),
  creatureMeta: Object.freeze({
    rigCategory: 'serpentine_aquatic',
    voxelSizeMeters: VOXEL_SIZE,
    plainNamingVerified: true,
    speciesId: 'brook_fish',
    eyeProfile,
    intelligenceTier,
    emergentActions,
  }),
  creatureFamily: Object.freeze({
    version: 1,
    id: 'brook_fish',
    ranks: RANKS,
    forms: FORMS,
  }),
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile,
  intelligenceTier,
  emergentActions,
  polymorphicInstance: FISH_ARCHETYPE_INSTANCE,
  buildVisual,
  createInstance,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
