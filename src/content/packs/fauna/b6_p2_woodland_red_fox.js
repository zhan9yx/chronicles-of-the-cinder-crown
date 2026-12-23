/**
 * @file src/content/packs/fauna/b6_p2_woodland_red_fox.js
 * S5_PHASE2 | Wave P2F12 | Seat neon04
 *
 * Asset: `c5_fau_woodland_red_fox`
 * Pack: `pack_c2_fauna_natural_wildlife`
 * Name: 林地赤狐 / Woodland Red Fox
 *
 * V3.2 Canid Woodland Predator Craft & Rig Highlights:
 * - Lithe, graceful red fox lofted continuously via `axialProfile` + `loft` + `loftSocketPlug`:
 *   vivid russet-orange dorsal coat, snow-white chin/chest/belly, sleek pointed fox muzzle
 *   (`oralSculpt`, `oral: mouth.meta`) with sharp canid fangs and independent hinged `jaw`,
 *   golden-amber slanted eyes, charcoal-black-backed pointed ears (`ear_L`, `ear_R`),
 *   and an extra-plush multi-segment bushy tail (`tail_0 -> tail_1 -> tail_2 -> tail_3`)
 *   culminating in a crisp snow-white tail tip.
 * - Slender black-stockinged limbs (`leg_{FL,FR,BL,BR}_upper -> lower -> paw_{FL,FR,BL,BR}`)
 *   resting flush at y = 0 on both LOD0 and LOD1, paired with `JointConstraints` (`jointLimits`)
 *   and native canid `motionFit` (`preset: 'canid'`, FL/FR/BL/BR contacts + `muzzle` anchor).
 */

import { rig } from '../../../core/VoxelV3RigKernel.js';
import { axialProfile, sculptor, loftSocketPlug, loftAnatomical, sweepTransportTube, coatFlowRelief } from '../../../core/creature_motion/AnatomyLoft.js';

// AnatomyLoft v2 parallel-transport & superellipse helpers (Wave-13A)
function __w13aSweep(point, nodes, color, mat) {
  const pts = nodes.map(([x, y, z, r]) => ({
    x, y, z, rx: r, ryTop: r * 1.02, ryBot: r * 0.99, p: 2.08,
  }));
  return sweepTransportTube(point, pts, mat !== undefined ? () => ({ color, mat }) : () => color, { capStart: true, capEnd: true });
}
function __w13aLoft(point, profile, start, end, shade) {
  return loftAnatomical(point, (z) => {
    const [cy, rx, ry] = profile(z);
    return {
      z, cy, rx, ry, ryTop: ry, ryBot: ry,
      p: 2.08, dorsalKeel: 0.08, ventralKeel: 0.1,
      flankFlat: 0.24, pearBias: 0.05, croupGroove: 0.04,
    };
  }, start, end, (x, y, z, vN, uN, info) => shade(x, y, z, vN, uN, info.depthBottom), {
    relief: (x, y, z) => coatFlowRelief(x, y, z, 0.14, 0.27, 11),
  });
}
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
  clade: "wolf_canid",
  archetype: "digitigrade_predator",
  intelligenceTier: "Medium",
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
      eyelidHex: "#544234",
    },
    mouth: {
      bone: 'jaw',
      lipHex: '#3b2c22',
      backingHex: '#1f1612',
    },
    overlays: {
      eyeGlow01: 0.2,
      eyeGlowHex: "#f0b848",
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
        -0.072,
        0.036,
        0.084
      ],
      "max": [
        -0.06,
        0.06,
        0.108
      ]
    },
    "center": [
      -0.066,
      0.048,
      0.096
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.012,
    "pupilShape": "HorizontalRect",
    "irisHex": "#f0b848",
    "eyelidHex": 12079652,
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0b848",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.072,
        0.036,
        0.084
      ],
      "max": [
        0.084,
        0.06,
        0.108
      ]
    },
    "center": [
      0.078,
      0.048,
      0.096
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.012,
    "pupilShape": "HorizontalRect",
    "irisHex": "#f0b848",
    "eyelidHex": 12079652,
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f0b848",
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


export const ASSET_ID = 'c5_fau_woodland_red_fox';
export const PACK_ID = 'pack_c2_fauna_natural_wildlife';
const VOXEL_SIZE_M = 0.012;

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function evenLo(v) {
  return v - (Math.abs(v) % 2);
}

// Woodland Red Fox palette (never 0)
const PAL = Object.freeze({
  // Vivid russet-orange fur coat
  foxBright: 0xd95b20,
  foxRusset: 0xc24816,
  foxDeep: 0x9c3410,
  foxGold: 0xe67a32,
  underCore: 0x7a3418,
  // Snow-white chin, chest, belly & bushy tail tip
  whiteBright: 0xf7f4ec,
  whiteCream: 0xe8e2d5,
  whiteWarm: 0xd6cfc0,
  // Signature charcoal-black ear backs, leg stockings, tear-marks & nose
  stockingBlack: 0x1c1b20,
  stockingDark: 0x2d2a30,
  earInner: 0xe0c8b4,
  noseBlack: 0x141316,
  // Golden-amber slanted eyes
  eyeAmber: 0xe89b1e,
  eyeGold: 0xffc23d,
  eyePupil: 0x141214,
  eyeGlint: 0xf4f8fc,
  // Oral cavity & sharp canid dentition (matching oralSculpt throat 0x351d29)
  throat: 0x351d29,
  palate: 0x8f434a,
  gum: 0x2e2420,
  tongue: 0xd97a7e,
  tooth: 0xf4efe2,
});

function shadeFoxBody(x, y, z, v = 0) {
  const n = hash3(x >> 1, y >> 1, z >> 1);
  // Crisp snow-white chest bib & soft cream belly
  if (v < -0.32 || (z >= 12 && v < 0.05 && Math.abs(x) <= 5)) {
    return n > 0.35 ? PAL.whiteBright : PAL.whiteCream;
  }
  if (v < -0.15) return PAL.whiteWarm;
  // Deeper russet spine stripe along upper back
  if (v > 0.65 && Math.abs(x) <= 3) {
    return n > 0.45 ? PAL.foxDeep : PAL.foxRusset;
  }
  if (n > 0.72) return PAL.foxGold;
  return n > 0.28 ? PAL.foxBright : PAL.foxRusset;
}

function shadeFoxHead(x, y, z) {
  const ax = Math.abs(x);
  const n = hash3(x, y, z);
  // Black button nose at tip of sleek muzzle
  if (z >= 43 && y >= 32 && ax <= 2) return PAL.noseBlack;
  // Subtle dark fox tear-mark stripe from eye toward muzzle
  if (z >= 35 && z <= 40 && y >= 33 && y <= 34 && ax >= 2 && ax <= 4) {
    return PAL.stockingDark;
  }
  // Snow-white cheeks, upper lip edge & lower jaw chin
  if (y <= 32) {
    return n > 0.3 ? PAL.whiteBright : PAL.whiteCream;
  }
  if (y === 33 && ax >= 4 && z <= 35) return PAL.whiteCream;
  if (n > 0.68) return PAL.foxGold;
  return n > 0.3 ? PAL.foxBright : PAL.foxRusset;
}

function shadeFoxTail(x, y, z, v = 0) {
  const n = hash3(x, y, z);
  // Iconic crisp snow-white tail tip (z <= -43)
  if (z <= -43) {
    return n > 0.25 ? PAL.whiteBright : PAL.whiteCream;
  }
  // Subtle dark guard-hair transition ring ahead of white tip
  if (z <= -39 && v > 0.25 && n > 0.45) {
    return PAL.stockingDark;
  }
  if (v < -0.55) return PAL.foxGold;
  if (v > 0.55 && n > 0.55) return PAL.foxDeep;
  return n > 0.35 ? PAL.foxBright : PAL.foxRusset;
}

export const EYE_PROFILE = Object.freeze({ pupilShape: 'HorizontalRect', nocturnalDilate: 0.35, nightGlow: 0.12, moodTint: 'warm_amber' });

export const FOX_MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'canid',
  idle: 'prowl',
  strideHz: 1.95,
  sway: 0.055,
  lateral: 0.048,
  counter: 0.045,
  tailLag: 0.48,
  crestLag: 0.22,
  breathHz: 0.62,
  breath: 0.012,
  curiosity: 0.52,
  windup: 0.24,
  strike: 0.11,
  recovery: 0.28,
  intelligenceTier: 'Low',
  attackStyle: 'canid_lunge_bite',
  emergentActions: Object.freeze(['pack_howl', 'play_bow', 'paw_lick_groom', 'tail_swish', 'doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
});

export const FOX_AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'prowl',
  'attack',
  'attack_bite',
  'attack_pounce',
  'backstep',
  'hit_flinch',
  'sleep',
  'death',
]);

export const FOX_JOINT_LIMITS = Object.freeze({
  neck_0: jointLimits('neck_0', false, { rx: [-0.45, 0.52], ry: [-0.65, 0.65], rz: [-0.28, 0.28] }),
  head: jointLimits('head', false, { rx: [-0.38, 0.45], ry: [-0.58, 0.58], rz: [-0.26, 0.26] }),
  ear_L: jointLimits('ear_L', false, { rx: [-0.35, 0.35], ry: [-0.4, 0.4], rz: [-0.3, 0.3] }),
  ear_R: jointLimits('ear_R', false, { rx: [-0.35, 0.35], ry: [-0.4, 0.4], rz: [-0.3, 0.3] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.4, 0.55], ry: [-0.65, 0.65], rz: [-0.25, 0.25] }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.35, 0.45], ry: [-0.55, 0.55], rz: [-0.22, 0.22] }),
  tail_2: jointLimits('tail_2', false, { rx: [-0.35, 0.45], ry: [-0.55, 0.55], rz: [-0.22, 0.22] }),
  tail_3: jointLimits('tail_3', false, { rx: [-0.3, 0.4], ry: [-0.5, 0.5], rz: [-0.2, 0.2] }),
});

// Continuous sleek red fox axial profile [z, centreY, rx, ry] from bushy white tail tip (-52) to pointed nose (+45)
const FOX_SECTIONS = axialProfile([
  [-52, 22.0, 2.6, 2.6],
  [-45, 22.5, 5.8, 5.8],
  [-36, 23.0, 6.8, 6.8],
  [-27, 24.0, 5.6, 5.6],
  [-18, 25.5, 4.2, 4.4],
  [-10, 25.0, 8.2, 7.6],
  [2, 24.2, 7.6, 7.2],
  [14, 25.5, 8.8, 8.2],
  [22, 29.5, 6.2, 6.4],
  [28, 33.5, 7.4, 7.2],
  [34, 33.2, 5.6, 5.4],
  [40, 32.8, 4.2, 4.0],
  [45, 32.4, 2.8, 2.6],
]);

// Native quadrupedal canid motionFit (`preset: 'canid'`, FL/FR/BL/BR paw contacts at y = 0 + muzzle anchor)
const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const FOX_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'canid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'paw_FL']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 0.015]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'paw_FR']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 0.015]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'paw_BL']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 0.015]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'paw_BR']),
      at: Object.freeze([0, -4 * VOXEL_SIZE_M, 0.015]),
      ...FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, 0.0, 0.21]),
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
  const jawHinge = [0, 32, 27];
  const mouth = oralSculpt(FOX_SECTIONS, {
    hinge: jawHinge,
    lip: () => 33,
    tip: 44,
    baleen: false,
    fangs: true,
    skin: shadeFoxHead,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
    tooth: PAL.tooth,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'quadruped', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: FOX_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? FOX_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? FOX_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? FOX_AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      const isProwl = clip === 'prowl';
      const isPounce = clip === 'attack_pounce' || clip === 'special';

      // Fluid bushy tail wave across tail_0 -> tail_1 -> tail_2 -> tail_3
      if (n.name.startsWith('tail_')) {
        const idx = Number(n.name.split('_')[1] || 0);
        const speed = clip === 'run' ? 6.5 : isProwl ? 2.2 : 3.4;
        const amp = isProwl ? 0.12 : 0.22;
        n.rotation.y += Math.sin(t * speed - idx * 0.55) * amp;
        n.rotation.x += (isProwl ? -0.06 : 0.05) + 0.06 * Math.cos(t * speed - idx * 0.45);
      }

      // Alert pointed ear swivel
      if (n.name === 'ear_L' || n.name === 'ear_R') {
        const s = n.name === 'ear_L' ? -1 : 1;
        n.rotation.y = s * (isProwl ? 0.18 : 0.1 * Math.sin(t * 2.8 + s));
        n.rotation.x = isPounce ? -0.15 : 0.05 * Math.sin(t * 3.2);
      }

      // Sleek crouched stalk & springy fox pounce
      if (isProwl && n.name === 'pelvis') {
        n.position.y -= 0.035;
      }
      if (isPounce && n.name === 'pelvis') {
        const arc = Math.max(0, Math.sin(t * 6.0));
        n.position.y += arc * 0.08;
        n.rotation.x -= arc * 0.22;
      }
    },
  });

  const part = sculptor(rigHandle);
  const partEye = (name, parent, pivot, lo, hi, fn) =>
    rigHandle.bone(name, parent, pivot, lo.map((n, i) => hi[i] - n + 1), pivot.map((v, i) => v - lo[i]), (g) => {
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

  // 1. AXIAL BODY & PLUSH 4-SEGMENT BUSHY TAIL:
  // pelvis -> torso -> neck_0 + tail_0 -> tail_1 -> tail_2 -> tail_3
  const axialSpecs = [
    { name: 'pelvis', parent: 'root', from: -18, to: -2, pivot: -10, bend: 0.28 },
    { name: 'torso', parent: 'pelvis', from: -2, to: 18, pivot: -2, bend: 0.26 },
    { name: 'neck_0', parent: 'torso', from: 18, to: 27, pivot: 18, bend: 0.42 },
    { name: 'tail_0', parent: 'pelvis', from: -26, to: -18, pivot: -18, bend: 0.45 },
    { name: 'tail_1', parent: 'tail_0', from: -34, to: -26, pivot: -26, bend: 0.45 },
    { name: 'tail_2', parent: 'tail_1', from: -43, to: -34, pivot: -34, bend: 0.45 },
    { name: 'tail_3', parent: 'tail_2', from: -52, to: -43, pivot: -43, bend: 0.45 },
  ];

  for (const { name, parent, from, to, pivot, bend } of axialSpecs) {
    const isTail = name.startsWith('tail_');
    const plug =
      parent === 'root'
        ? null
        : loftSocketPlug(FOX_SECTIONS, pivot, isTail ? 1 : -1, bend, 2);
    const [pivotCy] = FOX_SECTIONS(pivot);
    const zLo = evenLo(Math.min(from - 4, plug?.from ?? from));
    const zHi = Math.max(to + 4, plug?.to ?? to);

    part(
      name,
      parent,
      [0, Math.round(pivotCy), pivot],
      [evenLo(-12), evenLo(12), zLo],
      [12, 40, zHi],
      ({ point, loft }) => {
        plug?.draw(loft, isTail ? PAL.foxDeep : PAL.underCore);
        if (parent !== 'root') {
          const [cy, w, h] = FOX_SECTIONS(pivot);
          const hubR = Math.max(2.2, Math.min(w, h) - 0.8);
          const dir = isTail ? 1 : -1;
          const pZ = Math.max(-52, Math.min(45, pivot + dir * 3));
          const [pCy] = FOX_SECTIONS(pZ);
          __w13aSweep(point, 
            [
              [0, cy, pivot, hubR],
              [0, pCy, pZ, hubR * 0.9],
            ],
            isTail ? PAL.foxDeep : PAL.underCore
          );
        }

        __w13aLoft(point, FOX_SECTIONS, from, to, (x, y, z, v) =>
          isTail ? shadeFoxTail(x, y, z, v) : shadeFoxBody(x, y, z, v)
        );
      }
    );
  }

  // 2. HEAD: Sleek pointed red fox skull, white cheek tufts, golden-amber eyes, upper muzzle (`oralSculpt.upper`)
  const headPlug = loftSocketPlug(FOX_SECTIONS, 26, -1, 0.36, 2);
  partEye(
    'head',
    'neck_0',
    [0, 33, 26],
    [evenLo(-11), evenLo(24), evenLo(Math.min(18, headPlug.from))],
    [11, 43, 47],
    ({ point, loft }, setMat) => {
      headPlug.draw(loft, PAL.foxDeep);
      // Solid cranial throat housing behind jaw hinge (zero throat tear)
      fillEllipsoid(point, 0, 33, 26, 8.8, 7.6, 6.6, (x, y, z) => (z <= jawHinge[2] ? PAL.throat : null));

      __w13aLoft(point, FOX_SECTIONS, 26, 45, (x, y, z, v, u, depth) => {
        if (z >= jawHinge[2] && z <= 44) {
          const col = mouth.upper(x, y, z, v, u, depth);
          if (col === PAL.palate && y >= 37 && z >= 36) {
            return shadeFoxHead(x, y, z);
          }
          return col;
        }
        return shadeFoxHead(x, y, z);
      });

      mouth.dentition({ point }, true);

      // Slanted golden-amber fox eyes with sharp dark vertical pupil & crisp catchlight (semantic eyelid + cornea)
      for (const s of [-1, 1]) {
        for (let x = Math.min(s * 5, s * 6); x <= Math.max(s * 5, s * 6); x++) {
          for (let y = 35; y <= 38; y++) {
            for (let z = 32; z <= 35; z++) {
              const isCore = y >= 36 && y <= 37 && z >= 33 && z <= 34;
              if (isCore) {
                const col = (y === 37 && z === 34 && Math.abs(x) === 6) ? PAL.eyeGlint
                  : (y === 36 && z === 34 ? PAL.eyePupil : (y === 37 ? PAL.eyeGold : PAL.eyeAmber));
                setMat(x, y, z, col, 'eye_cornea');
              } else if (y === 38 || y === 35 || z === 32 || z === 35) {
                setMat(x, y, z, PAL.foxDeep, 'eyelid_skin');
              }
            }
          }
        }
      }
    }
  );

  // 3. JAW: Independent hinged sleek white lower jaw with sharp canid fangs (`oralSculpt.lower` + condyle)
  part(
    'jaw',
    'head',
    jawHinge,
    [evenLo(-9), evenLo(24), evenLo(22)],
    [9, 36, 46],
    ({ point, loft}) => {
      // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
      __w13aSweep(point, [[-2.028, 32, 27, 4], [2.028, 32, 27, 4]], mouth.meta.gum);
      __w13aLoft(point, FOX_SECTIONS, jawHinge[2], 44, (x, y, z, v, u, depth) =>
        mouth.lower(x, y, z, v, u, depth)
      );
      mouth.dentition({ point }, false);
    }
  );

  // 4. SIGNATURE LARGE POINTED EARS (`ear_L`, `ear_R`): charcoal-black backs & pale cream inner fur
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const ex = s * 5;
    part(
      `ear_${side}`,
      'head',
      [ex, 39, 28],
      [evenLo(ex - 4), evenLo(36), evenLo(24)],
      [ex + 4, 51, 33],
      ({ point }) => {
        for (let dy = 0; dy <= 10; dy++) {
          const y = 38 + dy;
          const halfW = Math.max(0, Math.round(2.4 * (1 - dy / 11)));
          const cx = ex + s * Math.round(dy * 0.22);
          for (let dx = -halfW; dx <= halfW; dx++) {
            // Jet-black ear back (z = 26..27) and ear tip (dy >= 8)
            point(cx + dx, y, 26, PAL.stockingBlack);
            point(cx + dx, y, 27, dy >= 7 ? PAL.stockingBlack : PAL.stockingDark);
            // Warm pale cream inner ear cup (z = 28..29)
            if (dy <= 8) {
              const isEdge = Math.abs(dx) === halfW || dy >= 7;
              point(cx + dx, y, 28, isEdge ? PAL.stockingBlack : PAL.earInner);
              if (dy <= 5 && Math.abs(dx) < halfW) {
                point(cx + dx, y, 29, PAL.whiteCream);
              }
            }
          }
        }
      }
    );
  }

  // 5. SLENDER BLACK-STOCKINGED FOUR LEGS: leg_{FL,FR,BL,BR}_upper -> lower -> paw_{FL,FR,BL,BR} (flush at y = 0)
  const legSpecs = [
    { id: 'FL', parent: 'torso', sx: -6, z: 12 },
    { id: 'FR', parent: 'torso', sx: 6, z: 12 },
    { id: 'BL', parent: 'pelvis', sx: -6, z: -11 },
    { id: 'BR', parent: 'pelvis', sx: 6, z: -11 },
  ];

  for (const { id, parent, sx, z } of legSpecs) {
    const isRear = id.startsWith('B');
    const kneeZ = isRear ? z - 2 : z - 1;
    const ankleZ = isRear ? z - 1 : z;

    // Upper limb (russet fur tapering down into dark stocking transition)
    part(
      `leg_${id}_upper`,
      parent,
      [sx, 20, z],
      [evenLo(sx - 4), evenLo(10), evenLo(z - 5)],
      [sx + 4, 25, z + 5],
      ({ point, rod }) => {
        __w13aSweep(point, 
          [
            [sx, 22, z, isRear ? 3.2 : 2.8],
            [sx, 12, kneeZ, 2.1],
          ],
          (x, y) => (y >= 15 ? PAL.foxRusset : PAL.foxDeep)
        );
      }
    );

    // Lower limb (signature charcoal-black fox stockings)
    part(
      `leg_${id}_lower`,
      `leg_${id}_upper`,
      [sx, 12, kneeZ],
      [evenLo(sx - 4), evenLo(3), evenLo(kneeZ - 4)],
      [sx + 4, 15, ankleZ + 4],
      ({ point, rod }) => {
        __w13aSweep(point, 
          [
            [sx, 13, kneeZ, 2.0],
            [sx, 4, ankleZ, 1.8],
          ],
          (x, y) => (y >= 12 ? PAL.stockingDark : PAL.stockingBlack)
        );
      }
    );

    // Compact black canid paw resting flush at y = 0..1 (survives LOD1 step=2 at y = 0)
    part(
      `paw_${id}`,
      `leg_${id}_lower`,
      [sx, 4, ankleZ],
      [evenLo(sx - 4), 0, evenLo(ankleZ - 4)],
      [sx + 4, 6, ankleZ + 6],
      ({ point}) => {
        __w13aSweep(point, 
          [
            [sx, 4, ankleZ, 1.8],
            [sx, 1, ankleZ + 1, 1.9],
          ],
          PAL.stockingBlack
        );
        for (let dz = -2; dz <= 4; dz++) {
          const halfW = dz >= 3 ? 1 : 2;
          for (let dx = -halfW; dx <= halfW; dx++) {
            const col = dz === 4 && Math.abs(dx) <= 1 ? PAL.stockingDark : PAL.stockingBlack;
            point(sx + dx, 0, ankleZ + dz, col);
            point(sx + dx, 1, ankleZ + dz, col);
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
    name: '林地赤狐',
    nameEn: 'Woodland Red Fox',
    lore: '出没于林缘灌木与落叶林地的灵巧赤狐，鲜亮炽橘毛背配雪白胸腹、炭黑耳背尖耳与黑袜纤肢，身后拖着一条极其蓬松的白尖大尾，擅长静步潜行与纵身扑击。',
    icon: `icon_${ASSET_ID}`,
    tags: ['fauna', 'wildlife', 'fox', 'canid', 'predator', 'woodland'],
    sizeTier: 'small_fauna',
    bodySizeM: 1.15,
    rigCategory: 'quadruped',
    voxelSize: VOXEL_SIZE_M,
    habitatMedium: 'terrestrial',
    dietType: 'carnivore',
    buildRigFn() {
      return buildVisual({
        lodLevel: 0,
        eyeProfile: EYE_PROFILE,
  motionProfile: FOX_MOTION_PROFILE,
  motionFit: FOX_MOTION_FIT,
        availableActions: FOX_AVAILABLE_ACTIONS,
      });
    },
  });
}

const _W8A_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.072, 0.024, 0.072]),
      max: Object.freeze([-0.048, 0.072, 0.12]),
    }),
    center: Object.freeze([-0.06, 0.048, 0.096]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.012,
    pupilShape: 'HorizontalRect',
    irisHex: 0xd89822,
    eyelidHex: 0xb85224,
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.06, 0.024, 0.072]),
      max: Object.freeze([0.084, 0.072, 0.12]),
    }),
    center: Object.freeze([0.072, 0.048, 0.096]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.012,
    pupilShape: 'HorizontalRect',
    irisHex: 0xd89822,
    eyelidHex: 0xb85224,
    nocturnal: true,
  }),
]);
const _W8A_LEGACY_eyeSockets = EYE_SOCKETS;

export const ASSET_ENTRY = _w8aWrapAssetEntry(Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  name: '林地赤狐',
  nameEn: 'Woodland Red Fox',
  category: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  rigCategory: 'quadruped',
  sizeTier: 'small_fauna',
  contractVersion: CONTRACT_VERSION,
  voxelSizeMeters: VOXEL_SIZE_M,
  tags: Object.freeze(['fauna', 'wildlife', 'fox', 'canid', 'predator', 'woodland']),
  motionProfile: FOX_MOTION_PROFILE,
  availableActions: FOX_AVAILABLE_ACTIONS,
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
  eyeSockets: EYE_SOCKETS,
}));

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;

export const MOTION_FIT = FOX_MOTION_FIT;

export function buildVisual(...args) {
  return _w8aAttachContracts(_w8aOrig_buildVisual(...args));
}

export function build(...args) {
  return _w8aAttachContracts(_w8aOrig_build(...args));
}

export function createInstance(...args) {
  return _w8aAttachContracts(_w8aOrig_createInstance(...args));
}
