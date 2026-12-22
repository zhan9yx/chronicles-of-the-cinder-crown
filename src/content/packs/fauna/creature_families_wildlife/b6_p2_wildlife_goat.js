/**
 * @file src/content/packs/fauna/creature_families_wildlife/b6_p2_wildlife_goat.js
 * S5_PHASE2 | Wave P2F14 | Seat neon04
 *
 * Asset: `c4_wildlife_goat`
 * Pack: `pack_fauna_creature_families_wildlife`
 * Name: 岩坡山羊 / Crag Mountain Goat
 *
 * V3.2 Agile Ungulate Craft & Rig Highlights:
 * - Nimble crag mountain goat lofted continuously via `axialProfile` + `loft` + `loftSocketPlug`:
 *   shaggy cream-ivory and stone-taupe coat with darker dorsal ridge, curved ridged scimitar
 *   horns (`horn_L`, `horn_R`), alert horizontal ears (`ear_L`, `ear_R`), golden eyes with
 *   characteristic horizontal pupils, articulated grazing muzzle (`oralSculpt`, `oral: mouth.meta`)
 *   with a shaggy chin beard hanging beneath the hinged `jaw`, and short upturned tail (`tail_0`).
 * - Sturdy agile four-legged ungulate limbs (`leg_{FL,FR,BL,BR}_upper -> lower -> hoof_{FL,FR,BL,BR}`)
 *   ending in dark cloven hooves flush at y = 0 on both LOD0 and LOD1, paired with
 *   `JointConstraints` (`jointLimits`) and native ungulate `motionFit` (`preset: 'ungulate'`).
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
import { NaturalFaunaSizeTierArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { CONTRACT_VERSION } from '../../../../contracts/validators.js';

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
        -0.096,
        0.032,
        0.096
      ],
      "max": [
        -0.064,
        0.112,
        0.144
      ]
    },
    "center": [
      -0.08,
      0.064,
      0.12
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.016,
    "pupilShape": "HorizontalRect",
    "irisHex": "#d6ae38",
    "eyelidHex": "#5d534a",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.08,
        0.032,
        0.096
      ],
      "max": [
        0.112,
        0.112,
        0.144
      ]
    },
    "center": [
      0.096,
      0.064,
      0.12
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.016,
    "pupilShape": "HorizontalRect",
    "irisHex": "#d6ae38",
    "eyelidHex": "#5d534a",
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


export const ASSET_ID = 'c4_wildlife_goat';
export const PACK_ID = 'pack_fauna_creature_families_wildlife';
const VOXEL_SIZE_M = 0.016;

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function evenLo(v) {
  return v - (Math.abs(v) % 2);
}

// Crag Mountain Goat palette (never 0)
const PAL = Object.freeze({
  // Shaggy cream-ivory & warm stone-grey fleece
  coatBright: 0xebe6db,
  coatCream: 0xd9d1c1,
  coatTaupe: 0xb8ae9c,
  coatDorsal: 0x7d7468,
  underCore: 0x6b6359,
  // Chin beard & inner ears
  beardCream: 0xd4cbb8,
  beardTip: 0x9e9585,
  earInner: 0xd9bfb0,
  // Curved ridged scimitar horns
  hornBase: 0x524940,
  hornRidge: 0x36302a,
  hornMid: 0x73675b,
  hornTip: 0x998c7c,
  // Face, eyes & cloven hooves
  noseDark: 0x3b3533,
  eyeGold: 0xe3b432,
  eyePupil: 0x181515,
  eyeGlint: 0xf0f4f8,
  sockDark: 0x453f3a,
  hoofDark: 0x222024,
  hoofEdge: 0x3b383d,
  // Oral cavity anatomy (matching oralSculpt throat 0x351d29)
  throat: 0x351d29,
  palate: 0x8f434a,
  gum: 0x2e2420,
  tongue: 0xd97a7e,
});

function shadeGoatBody(x, y, z, v = 0) {
  const n = hash3(x >> 1, y >> 1, z >> 1);
  // Shaggy dark-taupe dorsal ridge along spine & shoulders
  if (v > 0.65 && Math.abs(x) <= 3) {
    return n > 0.45 ? PAL.coatDorsal : PAL.coatTaupe;
  }
  // Shaggy hanging flank coat texture
  if (v < -0.35) {
    return ((x + z) & 2) === 0 ? PAL.coatCream : PAL.coatTaupe;
  }
  if (n > 0.62) return PAL.coatBright;
  return n > 0.25 ? PAL.coatCream : PAL.coatTaupe;
}

function shadeGoatHead(x, y, z) {
  const ax = Math.abs(x);
  const n = hash3(x, y, z);
  // Dark muzzle tip & nostrils
  if (z >= 38 && y >= 50 && ax <= 2) return PAL.noseDark;
  // Subtle dark facial blaze down forehead & bridge of nose
  if (ax <= 1 && y >= 53 && z >= 26 && z <= 37) return PAL.coatDorsal;
  // Soft cream cheeks & forehead
  return n > 0.4 ? PAL.coatBright : PAL.coatCream;
}

export const eyeProfile = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: false,
  nightGlow: 0.14,
  moodTint: Object.freeze([0.84, 0.68, 0.20]),
});
const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.096, 0.032, 0.096]),
      max: Object.freeze([-0.064, 0.112, 0.144]),
    }),
    center: Object.freeze([-0.08, 0.064, 0.12]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.016,
    pupilShape: 'HorizontalRect',
    irisHex: 0xd6ae38,
    eyelidHex: 0x5d534a,
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.08, 0.032, 0.096]),
      max: Object.freeze([0.112, 0.112, 0.144]),
    }),
    center: Object.freeze([0.096, 0.064, 0.12]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.016,
    pupilShape: 'HorizontalRect',
    irisHex: 0xd6ae38,
    eyelidHex: 0x5d534a,
    nocturnal: false,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;
export const intelligenceTier = 'Low';
export const emergentActions = Object.freeze(['doze', 'sleep', 'flee_panic']);

export const GOAT_MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  idle: 'graze',
  strideHz: 1.75,
  sway: 0.055,
  lateral: 0.05,
  counter: 0.068,
  tailLag: 0.42,
  crestLag: 0.2,
  breathHz: 0.52,
  breath: 0.01,
  curiosity: 0.34,
  anatomicalPreset: 'ungulate',
  bendSign: -1,
  attackStyle: 'horn_butt',
  intelligenceTier: 'Low',
  windup: 0.34,
  strike: 0.17,
  recovery: 0.4,
  eyeProfile,
  eyeSockets: EYE_SOCKETS,
  emergentActions,
});

export const GOAT_AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'graze',
  'attack',
  'attack_charge',
  'backstep',
  'hit_flinch',
  'sleep',
  'death',
]);

export const GOAT_JOINT_LIMITS = Object.freeze({
  neck_0: jointLimits('neck_0', false, { rx: [-0.45, 0.72], ry: [-0.55, 0.55], rz: [-0.25, 0.25] }),
  head: jointLimits('head', false, { rx: [-0.4, 0.58], ry: [-0.6, 0.6], rz: [-0.25, 0.25] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.3, 0.3], ry: [-0.4, 0.4], rz: [-0.3, 0.3] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.3, 0.3], ry: [-0.4, 0.4], rz: [-0.3, 0.3] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.45, 0.45], ry: [-0.4, 0.4], rz: [-0.2, 0.2] }),
});

// Continuous sturdy crag goat axial profile [z, centreY, rx, ry] from upturned tail (-31) to muzzle (+40)
const GOAT_SECTIONS = axialProfile([
  [-31, 42.5, 2.2, 2.4],
  [-24, 38.5, 5.4, 5.6],
  [-16, 36.5, 10.2, 9.4],
  [-2, 35.8, 10.6, 9.6],
  [12, 37.5, 10.4, 9.8],
  [18, 44.5, 6.8, 7.0],
  [24, 51.5, 7.2, 7.2],
  [31, 51.2, 5.6, 5.6],
  [36, 50.8, 4.4, 4.2],
  [40, 50.4, 3.0, 2.8],
]);

// Native quadrupedal ungulate motionFit (`preset: 'ungulate'`, FL/FR/BL/BR cloven hoof contacts + muzzle anchor)
const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const GOAT_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'ungulate',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 0.01]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 0.01]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 0.01]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 0.01]),
      ...FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, 0.0, 0.28]),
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

function _w7b_orig_buildVisual(ctx = {}) {
  const jawHinge = [0, 50, 22];
  const mouth = oralSculpt(GOAT_SECTIONS, {
    hinge: jawHinge,
    lip: () => 51,
    tip: 39,
    baleen: false,
    skin: shadeGoatHead,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'quadruped', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: GOAT_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? GOAT_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? GOAT_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? GOAT_AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      // Alert horizontal ear twitch
      if (n.name === 'ear_L' || n.name === 'ear_R') {
        const s = n.name === 'ear_L' ? -1 : 1;
        n.rotation.z = s * (0.08 * Math.sin(t * 3.1 + s));
      }
      // Grazing chew & headbutt horn-lowering charge
      if (clip === 'graze') {
        if (n.name === 'neck_0') n.rotation.x += 0.42;
        if (n.name === 'jaw') n.rotation.x = 0.16 * Math.max(0, Math.sin(t * 5.8));
      } else if (clip === 'attack' || clip === 'attack_charge') {
        const butt = Math.max(0, Math.sin(t * 6.5));
        if (n.name === 'neck_0') n.rotation.x += 0.35 * butt;
        if (n.name === 'head') n.rotation.x += 0.3 * butt;
      }
    },
  });

  const part = sculptor(rigHandle);

  // 1. AXIAL SHAGGY BODY: pelvis -> torso -> neck_0 + short upturned goat tail_0
  const axialSpecs = [
    { name: 'pelvis', parent: 'root', from: -24, to: -3, pivot: -14, bend: 0.28 },
    { name: 'torso', parent: 'pelvis', from: -3, to: 14, pivot: -3, bend: 0.26 },
    { name: 'neck_0', parent: 'torso', from: 14, to: 23, pivot: 14, bend: 0.42 },
    { name: 'tail_0', parent: 'pelvis', from: -31, to: -24, pivot: -24, bend: 0.45 },
  ];

  for (const { name, parent, from, to, pivot, bend } of axialSpecs) {
    const isTail = name === 'tail_0';
    const plug =
      parent === 'root'
        ? null
        : loftSocketPlug(GOAT_SECTIONS, pivot, isTail ? 1 : -1, bend, 2);
    const [pivotCy] = GOAT_SECTIONS(pivot);
    const zLo = evenLo(Math.min(from - 4, plug?.from ?? from));
    const zHi = Math.max(to + 4, plug?.to ?? to);
    const [cyFrom] = GOAT_SECTIONS(from);
    const [cyTo] = GOAT_SECTIONS(to);
    const yLo = evenLo(Math.min(cyFrom, cyTo, pivotCy) - 13);
    const yHi = Math.ceil(Math.max(cyFrom, cyTo, pivotCy) + 13);

    part(
      name,
      parent,
      [0, Math.round(pivotCy), pivot],
      [evenLo(-14), Math.max(22, yLo), zLo],
      [14, Math.min(62, yHi), zHi],
      ({ loft, rod }) => {
        plug?.draw(loft, PAL.underCore);
        if (parent !== 'root') {
          const [cy, w, h] = GOAT_SECTIONS(pivot);
          const hubR = Math.max(2.2, Math.min(w, h) - 0.8);
          const dir = isTail ? 1 : -1;
          const pZ = Math.max(-31, Math.min(40, pivot + dir * 3));
          const [pCy] = GOAT_SECTIONS(pZ);
          rod(
            [
              [0, cy, pivot, hubR],
              [0, pCy, pZ, hubR * 0.9],
            ],
            PAL.underCore
          );
        }

        loft(GOAT_SECTIONS, from, to, (x, y, z, v) => {
          if (isTail) {
            return v > 0.25 ? PAL.coatDorsal : PAL.coatBright;
          }
          return shadeGoatBody(x, y, z, v);
        });

        // Crisp short upturned goat tail tuft
        if (isTail) {
          rod(
            [
              [0, 41, -28, 2.0],
              [0, 45, -31, 1.3],
            ],
            (x, y) => (y >= 44 ? PAL.coatDorsal : PAL.coatBright)
          );
        }
      }
    );
  }

  // 2. HEAD: Rugged mountain goat skull, golden eyes with horizontal pupils, upper muzzle (`oralSculpt.upper`)
  const headPlug = loftSocketPlug(GOAT_SECTIONS, 22, -1, 0.36, 2);
  sculptMatBone(
    rigHandle,
    'head',
    'neck_0',
    [0, 51, 22],
    [evenLo(-11), evenLo(42), evenLo(Math.min(14, headPlug.from))],
    [11, 61, 42],
    ({ point, clear, loft }) => {
      headPlug.draw(loft, PAL.coatTaupe);
      // Compact cranial throat housing strictly clipped inside skull/neck envelope (zero protrusion)
      fillEllipsoid(point, 0, 50.5, 21, 5.6, 5.2, 5.0, (x, y, z) => {
        if (z > jawHinge[2]) return null;
        const [scy, srx, sry] = GOAT_SECTIONS(z);
        const nx = x / Math.max(1, srx - 0.5);
        const ny = (y - scy) / Math.max(1, sry - 0.5);
        if (nx * nx + ny * ny > 1) return null;
        return Math.abs(x) <= 3 && z >= 19 && y >= 47 && y <= 53 ? PAL.throat : PAL.coatTaupe;
      });

      loft(GOAT_SECTIONS, 22, 40, (x, y, z, v, u, depth) => {
        if (z >= jawHinge[2] && z <= 39) {
          const c = mouth.upper(x, y, z, v, u, depth);
          if (c === PAL.gum) {
            const [, srx] = GOAT_SECTIONS(z);
            if (Math.abs(x) >= srx - 1.2) return shadeGoatHead(x, y, z);
          }
          return c;
        }
        return shadeGoatHead(x, y, z);
      });

      mouth.dentition({ point }, true);

      // Characteristic golden goat eyes with front-visible gold iris, horizontal dark pupil bar, and orbital lid rim
      for (const s of [-1, 1]) {
        point(s * 6, 54, 28, PAL.eyeGold, 'eye_cornea');
        point(s * 6, 53, 29, PAL.eyeGold, 'eye_cornea');
        point(s * 6, 53, 30, PAL.eyeGold, 'eye_cornea');
        point(s * 5, 54, 30, PAL.eyeGold, 'eye_cornea');
        point(s * 6, 54, 29, PAL.eyePupil, 'eye_cornea');
        point(s * 6, 54, 30, PAL.eyePupil, 'eye_cornea');
        point(s * 6, 55, 29, PAL.eyeGlint, 'eye_cornea');
        point(s * 6, 55, 28, PAL.coatDark, 'eyelid_skin');
        point(s * 6, 55, 30, PAL.coatDark, 'eyelid_skin');
      }
    
    for (const s of [-1, 1]) {
      carveOptionBEyeSocket({ point, clear }, {
        s, ex: 6, ey: 54, ez: 29,
        irisHex: 0xd6ae38, pupilHex: 0x161214,
        glintHex: 0xf8fbff, eyelidHex: 0x5d534a,
      });
    }
  }
  );

  // 3. JAW: Independent hinged grazing lower jaw (`oralSculpt.lower` + condyle) + signature shaggy chin beard
  part(
    'jaw',
    'head',
    jawHinge,
    [evenLo(-9), evenLo(38), evenLo(17)],
    [9, 55, 41],
    ({ point, loft, rod }) => {
      // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
      rod([[-1.646, 50, 22, 3.25], [1.646, 50, 22, 3.25]], mouth.meta.gum);
      loft(GOAT_SECTIONS, jawHinge[2], 39, (x, y, z, v, u, depth) => {
        const c = mouth.lower(x, y, z, v, u, depth);
        if (c === PAL.gum) {
          const [, srx] = GOAT_SECTIONS(z);
          if (Math.abs(x) >= srx - 1.2) return shadeGoatHead(x, y, z);
        }
        return c;
      });
      mouth.dentition({ point }, false);

      // Signature shaggy mountain goat chin beard hanging under the lower jaw
      rod(
        [
          [0, 47.0, 35.0, 2.2],
          [0, 43.0, 35.5, 1.7],
          [0, 39.5, 34.5, 1.1],
        ],
        (x, y) => (y <= 41 ? PAL.beardTip : PAL.beardCream)
      );
    }
  );

  // 4. ALERT HORIZONTAL EARS (`ear_L`, `ear_R`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const ex = s * 6;
    part(
      `ear_${side}`,
      'head',
      [ex, 55, 23],
      [evenLo(Math.min(ex, s * 14) - 2), evenLo(52), evenLo(20)],
      [Math.max(ex, s * 14) + 2, 59, 27],
      ({ point }) => {
        for (let i = 0; i <= 7; i++) {
          const x = ex + s * i;
          const yBase = 55 - Math.floor(i / 4);
          const h = i <= 1 || i >= 6 ? 1 : 2;
          for (let dy = 0; dy <= h; dy++) {
            point(x, yBase + dy, 22, PAL.coatTaupe);
            point(x, yBase + dy, 23, PAL.coatCream);
            if (i <= 5 && dy === 1) point(x, yBase + dy, 24, PAL.earInner);
          }
        }
      }
    );
  }

  // 5. CURVED RIDGED SCIMITAR HORNS (`horn_L`, `horn_R`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const hx = s * 3;
    part(
      `horn_${side}`,
      'head',
      [hx, 57, 25],
      [evenLo(Math.min(hx, s * 13) - 3), evenLo(55), evenLo(10)],
      [Math.max(hx, s * 13) + 3, 71, 29],
      ({ rod }) => {
        // Swept ridged scimitar horn curving upward, outward and backward
        rod(
          [
            [hx, 57.5, 25.0, 2.1],
            [s * 5.5, 62.5, 22.0, 1.85],
            [s * 8.5, 66.5, 17.5, 1.55],
            [s * 10.5, 68.0, 13.0, 1.15],
            [s * 11.5, 66.5, 10.5, 0.8],
          ],
          (x, y, z) => {
            if (y <= 59) return PAL.hornBase;
            if (z <= 12) return PAL.hornTip;
            // Alternating transverse horn growth ridges
            return ((Math.round(y) + Math.round(z)) & 1) === 0 ? PAL.hornRidge : PAL.hornMid;
          }
        );
      }
    );
  }

  // 6. STURDY AGILE FOUR UNGULATE LEGS & CLOVEN HOOVES:
  // leg_{FL,FR,BL,BR}_upper -> lower -> hoof_{FL,FR,BL,BR} (grounded flush at y = 0)
  const legSpecs = [
    { id: 'FL', parent: 'torso', sx: -7, z: 10 },
    { id: 'FR', parent: 'torso', sx: 7, z: 10 },
    { id: 'BL', parent: 'pelvis', sx: -7, z: -15 },
    { id: 'BR', parent: 'pelvis', sx: 7, z: -15 },
  ];

  for (const { id, parent, sx, z } of legSpecs) {
    const isRear = id.startsWith('B');
    const kneeZ = isRear ? z - 2 : z - 1;
    const hoofZ = isRear ? z - 1 : z;

    // Upper limb (shaggy shoulder / haunch tapering to knee/hock)
    part(
      `leg_${id}_upper`,
      parent,
      [sx, 31, z],
      [evenLo(sx - 5), evenLo(16), evenLo(Math.min(z, kneeZ) - 5)],
      [sx + 5, 36, Math.max(z, kneeZ) + 5],
      ({ rod }) => {
        rod(
          [
            [sx, 33, z, isRear ? 3.8 : 3.4],
            [sx, 25, z - (isRear ? 1 : 0), 2.8],
            [sx, 18, kneeZ, 2.3],
          ],
          (x, y) => (y >= 24 ? PAL.coatCream : PAL.coatTaupe)
        );
      }
    );

    // Lower limb (sturdy dark crag-climbing cannon bone)
    part(
      `leg_${id}_lower`,
      `leg_${id}_upper`,
      [sx, 18, kneeZ],
      [evenLo(sx - 4), evenLo(4), evenLo(Math.min(kneeZ, hoofZ) - 4)],
      [sx + 4, 21, Math.max(kneeZ, hoofZ) + 4],
      ({ rod }) => {
        rod(
          [
            [sx, 19, kneeZ, 2.2],
            [sx, 11, hoofZ, 1.9],
            [sx, 5, hoofZ, 1.9],
          ],
          (x, y) => (y >= 13 ? PAL.coatTaupe : PAL.sockDark)
        );
      }
    );

    // Grippy dark cloven crag hoof resting flush at y = 0..1 (survives LOD1 step=2 at y = 0)
    part(
      `hoof_${id}`,
      `leg_${id}_lower`,
      [sx, 5, hoofZ],
      [evenLo(sx - 4), 0, evenLo(hoofZ - 4)],
      [sx + 4, 7, hoofZ + 5],
      ({ point, rod }) => {
        rod(
          [
            [sx, 5, hoofZ, 1.9],
            [sx, 2, hoofZ, 1.9],
          ],
          (x, y) => (y >= 4 ? PAL.sockDark : PAL.hoofDark)
        );
        // Cloven hoof base at y = 0..1 with crisp front cleft highlight
        for (let dz = -2; dz <= 3; dz++) {
          for (let dx = -2; dx <= 2; dx++) {
            const isCleft = dz === 3 && dx === 0;
            const col = isCleft ? PAL.hoofEdge : PAL.hoofDark;
            point(sx + dx, 0, hoofZ + dz, col);
            point(sx + dx, 1, hoofZ + dz, col);
          }
        }
      }
    );
  }

  return rigHandle.complete();
}

function _w7b_orig_build(ctx = {}) {
  return buildVisual(ctx);
}

function _w7b_orig_createInstance() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ASSET_ID,
    name: '岩坡山羊',
    nameEn: 'Crag Mountain Goat',
    lore: '矫健攀行于险峻岩坡与高山草甸的山羊，披覆蓬松米白长毛与标志性长须，头顶一对向后弯展的环棱弯角，双蹄分趾有力，受惊时会低角冲撞。',
    icon: `icon_${ASSET_ID}`,
    tags: ['fauna', 'wildlife', 'goat', 'ungulate', 'mountain', 'crag'],
    sizeTier: 'medium_fauna',
    bodySizeM: 1.15,
    rigCategory: 'quadruped',
    voxelSize: VOXEL_SIZE_M,
    habitatMedium: 'terrestrial',
    dietType: 'herbivore',
    buildRigFn() {
      return buildVisual({
        lodLevel: 0,
        motionProfile: GOAT_MOTION_PROFILE,
        availableActions: GOAT_AVAILABLE_ACTIONS,
      });
    },
  });
}

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '岩坡山羊',
  nameEn: 'Crag Mountain Goat',
  category: 'fauna',
  subCategory: 'mountain_ungulate',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  rigCategory: 'quadruped',
  sizeTier: 'medium_fauna',
  contractVersion: CONTRACT_VERSION,
  voxelSizeMeters: VOXEL_SIZE_M,
  creatureFamily: Object.freeze({
    version: 1,
    id: 'goat',
    ranks: Object.freeze(['adult']),
    forms: Object.freeze(['base', 'swept_horns']),
  }),
  tags: Object.freeze(['fauna', 'wildlife', 'goat', 'ungulate', 'mountain', 'crag']),
  motionProfile: GOAT_MOTION_PROFILE,
  motionFit: GOAT_MOTION_FIT,
  availableActions: GOAT_AVAILABLE_ACTIONS,
  eyeProfile,
  intelligenceTier,
  emergentActions,
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'medium_fauna',
    voxelSizeMeters: VOXEL_SIZE_M,
    animateStates: GOAT_AVAILABLE_ACTIONS,
    eyeProfile,
    intelligenceTier,
    emergentActions,
  }),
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
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;

export const MOTION_PROFILE = GOAT_MOTION_PROFILE;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
