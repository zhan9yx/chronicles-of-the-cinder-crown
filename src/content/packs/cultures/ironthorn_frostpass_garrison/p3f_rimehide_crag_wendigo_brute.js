/**
 * @file src/content/packs/cultures/ironthorn_frostpass_garrison/p3f_rimehide_crag_wendigo_brute.js
 * Session 5 Phase 3 - Wave P3F27 - Seat neon02
 *
 * Asset: `c4_it_mon_rimehide_crag_wendigo_brute`
 * Pack: `pack_c4_culture_ironthorn_frostpass_garrison`
 * Name: 霜脊冻岩雪怪巨兽 / Frostspine Rime-Hide Crag Wendigo Brute
 *
 * Creature V3.2 Craft Highlights:
 * - Towering hunched bipedal frostline wendigo brute (`axialProfile`, `sculptor`,
 *   `loftSocketPlug`) clad in dense pale frost-white and glacier-grey shaggy fur over dark
 *   frostbitten crag hide.
 * - Jagged translucent pale-blue permafrost rock-ice armor plates and dorsal/forearm crystal
 *   spikes (`translucent_crystal`) fused across the broad shoulders, spine, and gauntleted
 *   forearms, paired with glowing icy-cyan predator eyes (`emissive_rune`) and curved dark-ash
 *   frost horns.
 * - Ferocious fanged maw, tongue, gums & articulated heavy lower jaw via `oralSculpt`
 *   (`oral: mouth.meta`).
 * - Muscular elongated rending arms (`arm_{L,R}_{upper,lower,hand}`) with crystal-tipped talons
 *   and heavy bipedal legs (`leg_{L,R}_{upper,lower,foot}`) with broad frost-clawed feet grounded
 *   strictly flush at `y = 0` on both LOD0 and LOD1, wired to `JointConstraints` (`jointLimits`)
 *   and `motionFit` (`preset: 'humanoid'`).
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
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "skeleton_undead",
  archetype: "heavy_biped",
  intelligenceTier: "Instinct",
  dignityTier: "MindlessUndead",
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.012,
  channels: {
    eyelids: {
      eyeWidthV: 4,
      eyeHeightV: 2,
      lashHex: "#221b18",
      eyelidHex: "#2c2c34",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.65,
      eyeGlowHex: "#6ce6ff",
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
        -0.15,
        0.03,
        0.18
      ],
      "max": [
        -0.06,
        0.18,
        0.3
      ]
    },
    "center": [
      -0.105,
      0.09,
      0.255
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.03,
    "pupilShape": "GlowingCore",
    "irisHex": "#5ae6ff",
    "eyelidHex": "#2c343c",
    "nocturnal": false,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris"
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.09,
        0.03,
        0.18
      ],
      "max": [
        0.18,
        0.18,
        0.3
      ]
    },
    "center": [
      0.135,
      0.09,
      0.255
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.03,
    "pupilShape": "GlowingCore",
    "irisHex": "#5ae6ff",
    "eyelidHex": "#2c343c",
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


export const ASSET_ID = 'c4_it_mon_rimehide_crag_wendigo_brute';
export const PACK_ID = 'pack_c4_culture_ironthorn_frostpass_garrison';
export const VOXEL_SIZE = 0.03;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_charge',
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'roar',
  'death',
]);

export const EYE_PROFILE = Object.freeze({ pupilShape: 'GlowingCore', nocturnalDilate: 0.1, nightGlow: 0.85, moodTint: 'arcane_ember' });

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.15, 0.03, 0.18]),
      max: Object.freeze([-0.06, 0.18, 0.3]),
    }),
    center: Object.freeze([-0.105, 0.09, 0.255]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.03,
    pupilShape: 'GlowingCore',
    irisHex: '#5ae6ff',
    eyelidHex: '#2c343c',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.09, 0.03, 0.18]),
      max: Object.freeze([0.18, 0.18, 0.3]),
    }),
    center: Object.freeze([0.135, 0.09, 0.255]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.03,
    pupilShape: 'GlowingCore',
    irisHex: '#5ae6ff',
    eyelidHex: '#2c343c',
    nocturnal: false,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  strideHz: 1.18,
  sway: 0.068,
  lateral: 0.045,
  counter: 0.06,
  tailLag: 0.35,
  crestLag: 0.22,
  breathHz: 0.34,
  breath: 0.022,
  curiosity: 0.2,
  idle: 'guard',
  windup: 0.34,
  strike: 0.16,
  recovery: 0.42,
  availableActions: AVAILABLE_ACTIONS,
  intelligenceTier: 'Low',
  attackStyle: 'club_overhead',
  emergentActions: Object.freeze(['chest_beat_roar', 'doze', 'sleep', 'flee_panic']),
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  eyeProfile: EYE_PROFILE,
});

// Pale frost-fur, permafrost crag rock, translucent glacier-ice & dark horn palette (never 0)
const PAL = Object.freeze({
  furSnow: 0xe6eef6,
  furFrost: 0xcbd8e6,
  furMist: 0xa3b5c9,
  furSlate: 0x7b8ea3,
  hideDark: 0x334050,
  hideDeep: 0x222b38,
  cragRock: 0x475569,
  cragDark: 0x2c3645,
  iceBright: 0xbae6fd,
  iceGlacier: 0x7dd3fc,
  iceDeep: 0x38bdf8,
  iceCore: 0x0ea5e9,
  hornDark: 0x2d343e,
  hornMid: 0x4b5563,
  hornFrost: 0x8b99ab,
  eyeGlow: 0x67e8f9,
  eyeCore: 0xe0f2fe,
  clawIce: 0x93c5fd,
  clawDark: 0x1e293b,
  fangIvory: 0xf8f4e8,
  throat: 0x3b1824,
  palate: 0x7a3248,
  gum: 0x2e2420,
  tongue: 0xc9637c,
});

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function shadeFrostFur(x, y, z, v = 0) {
  const n = hash3(x >> 1, y >> 1, z >> 1);
  if (v < -0.35) return n > 0.45 ? PAL.furMist : PAL.furSlate;
  if (v > 0.38) return n > 0.5 ? PAL.furSnow : PAL.furFrost;
  return n > 0.62 ? PAL.furSnow : n > 0.25 ? PAL.furFrost : PAL.furMist;
}

export const JOINT_LIMITS = Object.freeze({
  pelvis: jointLimits('pelvis', false, { rx: [-0.26, 0.28], ry: [-0.3, 0.3], rz: [-0.2, 0.2] }),
  torso: jointLimits('torso', false, { rx: [-0.28, 0.34], ry: [-0.34, 0.34], rz: [-0.22, 0.22] }),
  neck_0: jointLimits('neck_0', false, { rx: [-0.36, 0.44], ry: [-0.46, 0.46], rz: [-0.24, 0.24] }),
  head: jointLimits('head', false, { rx: [-0.38, 0.46], ry: [-0.52, 0.52], rz: [-0.26, 0.26] }),
  jaw: jointLimits('jaw', false, { rx: [-0.04, 0.64], ry: [-0.06, 0.06], rz: [-0.05, 0.05] }),
  arm_L_upper: jointLimits('arm_L_upper', false, { rx: [-1.55, 1.05], ry: [-0.45, 0.45], rz: [-0.58, 0.32] }),
  arm_L_lower: jointLimits('arm_L_lower', false, { rx: [-1.35, 0.25], ry: [-0.3, 0.3], rz: [-0.22, 0.22] }),
  arm_L_hand: jointLimits('arm_L_hand', false, { rx: [-0.55, 0.55], ry: [-0.3, 0.3], rz: [-0.3, 0.3] }),
  arm_R_upper: jointLimits('arm_R_upper', false, { rx: [-1.55, 1.05], ry: [-0.45, 0.45], rz: [-0.32, 0.58] }),
  arm_R_lower: jointLimits('arm_R_lower', false, { rx: [-1.35, 0.25], ry: [-0.3, 0.3], rz: [-0.22, 0.22] }),
  arm_R_hand: jointLimits('arm_R_hand', false, { rx: [-0.55, 0.55], ry: [-0.3, 0.3], rz: [-0.3, 0.3] }),
  leg_L_upper: jointLimits('leg_L_upper', false, { rx: [-0.82, 0.72], ry: [-0.22, 0.22], rz: [-0.22, 0.22] }),
  leg_L_lower: jointLimits('leg_L_lower', false, { rx: [-0.16, 0.96], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  leg_L_foot: jointLimits('leg_L_foot', false, { rx: [-0.46, 0.46], ry: [-0.18, 0.18], rz: [-0.16, 0.16] }),
  leg_R_upper: jointLimits('leg_R_upper', false, { rx: [-0.82, 0.72], ry: [-0.22, 0.22], rz: [-0.22, 0.22] }),
  leg_R_lower: jointLimits('leg_R_lower', false, { rx: [-0.16, 0.96], ry: [-0.16, 0.16], rz: [-0.16, 0.16] }),
  leg_R_foot: jointLimits('leg_R_foot', false, { rx: [-0.46, 0.46], ry: [-0.18, 0.18], rz: [-0.16, 0.16] }),
});

// Humanoid bipedal motionFit: 2 grounded frost-clawed foot chains resting flush at y = 0
export const MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'humanoid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'leg_L_foot']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'leg_R_foot']),
      at: Object.freeze([0, -4 * VOXEL_SIZE, 1.5 * VOXEL_SIZE]),
      up: Object.freeze([0, 1, 0]),
      forward: Object.freeze([0, 0, 1]),
    }),
  ]),
});

// Hunched bipedal torso/pelvis loft profile along z (-11..+12)
const TORSO_PROFILE = axialProfile([
  [-11, 50.0, 9.5, 9.0],
  [-6, 48.0, 14.5, 13.5],
  [0, 45.0, 15.8, 15.2],
  [6, 46.5, 14.2, 13.8],
  [12, 50.0, 9.0, 8.5],
]);

// Savage wendigo head/snout profile along z (-1..+17) for continuous oralSculpt
const HEAD_PROFILE = axialProfile([
  [-4, 65.5, 5.2, 5.4],
  [-1, 66.0, 6.2, 6.4],
  [3, 66.8, 7.6, 7.2],
  [8, 65.8, 6.8, 6.4],
  [13, 64.2, 5.4, 5.0],
  [17, 63.2, 4.0, 3.6],
]);

// Material-aware bone sculptor supporting Skill 13 channels (translucent_crystal, emissive_rune)
function createMaterialPart(rigHandle) {
  return (name, parent, pivot, lo, hi, draw) => {
    const dims = lo.map((n, i) => hi[i] - n + 1);
    rigHandle.bone(name, parent, pivot, dims, pivot.map((v, i) => v - lo[i]), (g) => {
      const [a, b, c] = lo;
      const point = (x, y, z, color, mat = 1) => {
        if (color) g.set(x - a, y - b, z - c, color, mat);
      };
      const clear = (x, y, z) => {
        g.clear(x - a, y - b, z - c);
      };
      const rod = (nodes, color, mat = 1) => {
        g.sculptTaperedSpine(
          nodes.map(([x, y, z, r]) => ({ x: x - a, y: y - b, z: z - c, r })),
          { color, material: mat, stepsPerSeg: 44 }
        );
      };
      const loft = (profile, start, end, shade) => {
        for (let z = start; z <= end; z++) {
          const [cy, rx, ry] = profile(z);
          for (let x = -Math.floor(rx); x <= rx; x++) {
            const dy = ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
            for (let y = Math.ceil(cy - dy); y <= cy + dy; y++) {
              const res = shade(x, y, z, (y - cy) / ry, x / rx, y - (cy - dy));
              if (res == null) continue;
              if (Array.isArray(res)) point(x, y, z, res[0], res[1]);
              else point(x, y, z, res, 1);
            }
          }
        }
      };
      draw({ point, clear, rod, loft });
    });
  };
}

function fillBox(point, x0, y0, z0, x1, y1, z1, colorOrFn, mat = 1) {
  const fn = typeof colorOrFn === 'function' ? colorOrFn : () => colorOrFn;
  for (let z = z0; z <= z1; z++) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const res = fn(x, y, z);
        if (res == null) continue;
        if (Array.isArray(res)) point(x, y, z, res[0], res[1]);
        else point(x, y, z, res, mat);
      }
    }
  }
}

function fillSphere(point, cx, cy, cz, radius, colorOrFn, mat = 1) {
  const fn = typeof colorOrFn === 'function' ? colorOrFn : () => colorOrFn;
  const r = Math.ceil(radius);
  const r2 = radius * radius;
  for (let dz = -r; dz <= r; dz++) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy + dz * dz <= r2) {
          const x = Math.round(cx + dx);
          const y = Math.round(cy + dy);
          const z = Math.round(cz + dz);
          const res = fn(x, y, z);
          if (res == null) continue;
          if (Array.isArray(res)) point(x, y, z, res[0], res[1]);
          else point(x, y, z, res, mat);
        }
      }
    }
  }
}

function drawIceSpike(point, x0, y0, z0, dx, dy, dz, len, rBase) {
  for (let i = 0; i <= len; i++) {
    const t = i / Math.max(1, len);
    const cx = x0 + dx * i;
    const cy = y0 + dy * i;
    const cz = z0 + dz * i;
    const rad = Math.max(0.85, (1 - t * 0.78) * rBase);
    const col = t > 0.68 ? PAL.iceBright : t > 0.32 ? PAL.iceGlacier : PAL.iceDeep;
    fillSphere(point, cx, cy, cz, rad, col, 1);
  }
}

function _w7b_orig_buildVisual(ctx = {}) {
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const normalizedCtx = { ...ctx, lodLevel };

  const mouth = oralSculpt(HEAD_PROFILE, {
    hinge: [0, 61.5, 6],
    lip: () => 62.6,
    tip: 16,
    baleen: false,
    skin: () => PAL.hideDark,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE, 'biped', normalizedCtx, {
    motionProfile: MOTION_PROFILE,
    availableActions: AVAILABLE_ACTIONS,
    limits: JOINT_LIMITS,
    motionFit: MOTION_FIT,
    oral: { ...mouth.meta, back: 9, tip: 16 },
    lodStep: 2,
  });

  const part = sculptor(rigHandle);
  const partMat = createMaterialPart(rigHandle);

  const plugHead = loftSocketPlug(HEAD_PROFILE, 1, -1, 0.35, 2);

  // 1. PELVIS: Heavy frost-furred bipedal hips & loin (y = 24..38)
  partMat('pelvis', 'root', [0, 31, -2], [-14, 24, -11], [14, 39, 9], ({ point }) => {
    for (let z = -9; z <= 7; z++) {
      for (let y = 25; y <= 38; y++) {
        for (let x = -12; x <= 12; x++) {
          const d = Math.hypot(x / 11.6, (y - 31.5) / 6.8, (z + 1) / 7.8);
          if (d > 1.0) continue;
          // Permafrost crag-rock belt patches along hip crests
          if (y >= 34 && Math.abs(x) >= 8 && hash3(x, y, z) > 0.55) {
            point(x, y, z, PAL.cragRock);
          } else {
            point(x, y, z, shadeFrostFur(x, y, z, (y - 31.5) / 6.8));
          }
        }
      }
    }
  });

  // 2. TORSO: Hulking hunched barrel chest, shaggy pale frost fur & translucent permafrost ice-crystal dorsal armor
  partMat('torso', 'pelvis', [0, 36, -1], [-22, 33, -18], [22, 70, 15], ({ point, loft }) => {
    loft(TORSO_PROFILE, -11, 12, (x, y, z, v) => {
      if (y < 35) return null;
      // Bare frostbitten dark-slate chest/ribcage center exposed through shaggy white fur
      if (z >= 7 && Math.abs(x) <= 6 && y >= 42 && y <= 55) {
        return hash3(x, y, z) > 0.5 ? PAL.hideDark : PAL.hideDeep;
      }
      // Fused crag basalt rock base plates along upper back & shoulders
      if (z <= -5 && y >= 50 && Math.abs(x) <= 13) {
        return hash3(x, y, z) > 0.45 ? PAL.cragRock : PAL.cragDark;
      }
      return shadeFrostFur(x, y, z, v);
    });

    // Massive hunched shoulder humps cloaked in snow-white fur & jagged translucent ice pauldrons
    for (const s of [-1, 1]) {
      fillSphere(point, s * 13.5, 55.5, 0, 7.2, (x, y, z) => shadeFrostFur(x, y, z, 0.5));
      // Translucent glacier-blue permafrost crystal spikes erupting from each shoulder
      drawIceSpike(point, s * 14, 59, -3, s * 0.55, 0.85, -0.35, 9, 2.8);
      drawIceSpike(point, s * 11, 61, -6, s * 0.35, 0.9, -0.5, 8, 2.4);
      drawIceSpike(point, s * 16, 56, 2, s * 0.7, 0.55, 0.25, 6, 2.1);
    }

    // Central dorsal permafrost ice spine ridge running down the hunched back
    drawIceSpike(point, 0, 61, -7, 0, 0.85, -0.55, 9, 2.6);
    drawIceSpike(point, 0, 54, -10, 0, 0.55, -0.82, 8, 2.3);
    drawIceSpike(point, 0, 46, -10, 0, 0.35, -0.9, 6, 1.9);
  });

  // 3. NECK_0: Thick hunched bull-neck wrapped in pale frost mane
  partMat('neck_0', 'torso', [0, 58, 3], [-10, 55, -5], [10, 68, 10], ({ point, rod }) => {
    rod(
      [
        [0, 57, 1, 7.8],
        [0, 61, 3, 6.8],
        [0, 65, 5, 5.8],
      ],
      (x, y, z) => shadeFrostFur(x, y, z, 0.2)
    );
    drawIceSpike(point, 0, 64, -2, 0, 0.75, -0.65, 5, 1.8);
  });

  // 4. HEAD: Gaunt crag wendigo skull, glowing icy-cyan eyes, curved dark-ash frost horns & upper fanged maw
  partMat('head', 'neck_0', [0, 65, 4], [-18, 57, -14], [18, 86, 19], ({ point, clear, loft }) => {
    plugHead.draw(loft, () => PAL.hideDark);
    loft(HEAD_PROFILE, -1, 17, (x, y, z, v, u, depth) => {
      if (z >= 6) {
        const oral = mouth.upper(x, y, z, v, u, depth);
        if (oral === null) return null;
        if (oral === PAL.throat || oral === PAL.palate || oral === PAL.gum) {
          if (z >= 13 || Math.abs(u) > 0.45 || y <= 63) return PAL.hideDark;
          return oral;
        }
      }
      // Shaggy pale frost fur framing temples, nape & cheeks; bare dark frostbitten snout/brow
      if (z <= 5 || (Math.abs(u) > 0.72 && v < 0.35)) return shadeFrostFur(x, y, z, v);
      return hash3(x, y, z) > 0.5 ? PAL.hideDark : PAL.hideDeep;
    });

    // Sealed rear throat wall (strictly tucked at z=7..8 behind closed jaw, exterior chin/sides masked dark)
    for (let z = 7; z <= 8; z++) {
      for (let x = -2; x <= 2; x++) {
        for (let y = 59; y <= 64; y++) point(x, y, z, mouth.meta.throat);
        point(x, 58, z, PAL.hideDark);
      }
    }
    for (let x = -2; x <= 2; x++) {
      point(x, 59, 6, PAL.hideDark);
      point(x, 59, 9, PAL.hideDark);
    }
    // Interior arched palate vault (z=11..13, x=-2..2): outer cheeks x=+-2 stay hideDark, inner arch is palate
    for (let z = 11; z <= 13; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const yRoof = ax === 0 ? 66 : ax === 1 ? 64 : 63;
        for (let y = 60; y < yRoof; y++) clear(x, y, z);
        point(x, yRoof, z, ax <= 1 ? PAL.palate : PAL.hideDark);
      }
    }

    // Upper jagged fangs & carnassials via oralSculpt
    mouth.dentition({ point }, true);
    for (const s of [-1, 1]) {
      point(s * 3, 61, 15, PAL.fangIvory);
      point(s * 3, 60, 15, PAL.fangIvory);
      point(s * 2, 61, 16, PAL.fangIvory);
    }

    // Sunken glowing icy-cyan wendigo eyes (semantic eyelid rim + exposed cornea) beneath heavy frost brow
    for (const s of [-1, 1]) {
      fillBox(point, s * 4 - 1, 66, 10, s * 4 + 1, 70, 13, (x, y, z) => {
        const isCore = y >= 67 && y <= 68 && z >= 11 && z <= 13;
        if (isCore) {
          return [z >= 12 && x === s * 4 ? PAL.eyeCore : PAL.eyeGlow, 'eye_cornea'];
        }
        return [PAL.hideDark, 'eyelid_skin'];
      });
    }

    // Heavy curved dark-ash frost horns sweeping outward, upward & backward from heavy brow boss
    for (const s of [-1, 1]) {
      const steps = 28;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const hx = s * (4.5 + Math.sin(t * Math.PI * 0.78) * 11.2);
        const hy = 70.5 + t * 13.0 + Math.sin(t * Math.PI) * 2.5;
        const hz = 4.5 - Math.pow(t, 1.15) * 14.5 + Math.sin(t * Math.PI) * 2.0;
        const rad = Math.max(0.95, (1 - t * 0.7) * 2.8);
        const isRidge = i % 3 === 0;
        const col = t > 0.78 ? PAL.hornFrost : isRidge ? PAL.hornDark : PAL.hornMid;
        fillSphere(point, hx, hy, hz, rad, col);
      }
      // Small frosted ice tine encrusting horn base
      drawIceSpike(point, s * 6, 72, 2, s * 0.5, 0.8, 0.25, 4, 1.4);
    }
  });

  // 5. JAW: Articulated heavy fanged lower jaw with upward-jutting ivory tusks via oralSculpt
  partMat('jaw', 'head', [0, 61.5, 6], [-6, 56, 5], [6, 65, 18], ({ point, clear, rod, loft }) => {
    loft(HEAD_PROFILE, 6, 16, (x, y, z, v, u, depth) => {
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c === null) return null;
      if (c === PAL.gum || c === PAL.tongue || c === PAL.palate || c === mouth.meta.throat) {
        if (z >= 13 || Math.abs(u) > 0.45 || y <= 61) return PAL.hideDark;
      }
      return c;
    });
    // Recessed interior tongue strictly enclosed inside closed jaw (chin y<=60 & outer walls x=+-2 stay solid hideDark)
    for (let z = 11; z <= 13; z++) {
      for (let x = -2; x <= 2; x++) {
        const ax = Math.abs(x);
        const yTop = ax === 0 ? 61 : ax === 1 ? 62 : 64;
        point(x, 59, z, PAL.hideDark);
        point(x, 60, z, PAL.hideDark);
        for (let y = yTop + 1; y <= 65; y++) clear(x, y, z);
        if (ax <= 1) {
          point(x, yTop, z, PAL.tongue);
        } else {
          for (let y = 61; y <= yTop; y++) point(x, y, z, PAL.hideDark);
        }
      }
    }
    mouth.dentition({ point }, false);
    // Prominent lower wendigo tusks
    for (const s of [-1, 1]) {
      point(s * 3, 62, 14, PAL.fangIvory);
      point(s * 3, 63, 14, PAL.fangIvory);
      point(s * 3, 64, 15, PAL.fangIvory);
    }
  });

  // 6..11. MASSIVE ELONGATED RENDING ARMS WITH FROZEN ROCK-ICE GAUNTLETS & CRYSTAL CLAWS
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const shX = s * 17;

    // Upper arm: shaggy frost fur + fused crag ice armor
    partMat(
      `arm_${side}_upper`,
      'torso',
      [shX, 53, 1],
      [Math.min(shX - 7, shX + s * 6), 34, -8],
      [Math.max(shX + 7, shX + s * 6), 60, 10],
      ({ point, rod }) => {
        rod(
          [
            [shX, 53, 1, 5.2],
            [shX + s * 2, 45, 2, 4.6],
            [shX + s * 3, 37, 3, 4.2],
          ],
          (x, y, z) => shadeFrostFur(x, y, z, 0.1)
        );
        // Elbow ice-crystal spur
        drawIceSpike(point, shX + s * 5, 41, -1, s * 0.65, -0.35, -0.65, 5, 1.8);
      }
    );

    const elX = shX + s * 3;
    // Lower forearm: bulky frosted forearm encased in translucent pale-blue frozen rock-ice gauntlet
    partMat(
      `arm_${side}_lower`,
      `arm_${side}_upper`,
      [elX, 37, 3],
      [elX - 8, 17, -6],
      [elX + 8, 41, 13],
      ({ point, rod }) => {
        rod(
          [
            [elX, 37, 3, 4.3],
            [elX + s * 1, 29, 5, 4.7],
            [elX + s * 1, 21, 7, 4.4],
          ],
          (x, y, z) => {
            if (Math.abs(x - elX) >= 2 && z <= 6) return PAL.cragRock;
            return shadeFrostFur(x, y, z, -0.1);
          }
        );
        // Translucent glacier-blue ice-crystal spikes bristling along outer forearm bracer
        drawIceSpike(point, elX + s * 4, 33, 3, s * 0.82, 0.25, -0.45, 6, 2.0);
        drawIceSpike(point, elX + s * 4, 26, 5, s * 0.85, 0.1, -0.35, 6, 2.0);
      }
    );

    const wrX = elX + s * 1;
    // Hand: huge clawed wendigo fist with curved translucent ice talons (kept well above y = 0)
    partMat(
      `arm_${side}_hand`,
      `arm_${side}_lower`,
      [wrX, 21, 7],
      [wrX - 6, 10, 1],
      [wrX + 6, 24, 15],
      ({ point }) => {
        fillSphere(point, wrX, 18.5, 8, 4.2, (x, y, z) => (y >= 19 ? PAL.hideDark : PAL.hideDeep));
        // Four long curved translucent frost-crystal rending claws
        for (const dz of [-2, 0, 2]) {
          drawIceSpike(point, wrX + s * 1, 16, 8 + dz, -s * 0.25, -0.88, 0.35, 5, 1.3);
        }
        drawIceSpike(point, wrX - s * 2, 17, 10, -s * 0.55, -0.6, 0.55, 4, 1.2);
      }
    );
  }

  // 12..17. TWO HEAVY BIPEDAL LEGS WITH BROAD FROST-CLAWED FEET STRICTLY FLUSH AT Y = 0
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const hipX = s * 8;

    partMat(`leg_${side}_upper`, 'pelvis', [hipX, 29, -1], [hipX - 7, 13, -9], [hipX + 7, 34, 9], ({ rod }) => {
      rod(
        [
          [hipX, 29, -1, 5.4],
          [hipX + s * 1, 22, 1, 4.7],
          [hipX + s * 1, 15, 2, 4.0],
        ],
        (x, y, z) => shadeFrostFur(x, y, z, 0)
      );
    });

    const knX = hipX + s * 1;
    partMat(`leg_${side}_lower`, `leg_${side}_upper`, [knX, 15, 2], [knX - 7, 3, -7], [knX + 7, 18, 9], ({ point, rod }) => {
      rod(
        [
          [knX, 15, 2, 4.0],
          [knX, 9, 0, 3.6],
          [knX, 4, 0, 3.5],
        ],
        (x, y, z) => (y <= 8 ? PAL.hideDark : shadeFrostFur(x, y, z, -0.15))
      );
      // Frost-crystal shin guard spur
      drawIceSpike(point, knX + s * 3, 12, 3, s * 0.55, 0.35, 0.65, 4, 1.5);
    });

    // Broad frost-clawed foot resting strictly flush at y = 0..2 (survives LOD1 step=2)
    partMat(`leg_${side}_foot`, `leg_${side}_lower`, [knX, 4, 0], [knX - 6, 0, -5], [knX + 6, 6, 10], ({ point, rod }) => {
      rod(
        [
          [knX, 4, 0, 3.4],
          [knX, 2.5, 1.5, 3.6],
        ],
        PAL.hideDark
      );
      // Solid broad snow-crag foot base flush at y = 0..2
      fillBox(point, knX - 4, 0, -3, knX + 4, 2, 6, (x, y, z) => {
        if (Math.abs(x - knX) === 4 && (z === -3 || z === 6)) return null;
        return y === 0 ? PAL.clawDark : PAL.hideDeep;
      });
      // Three forward-jutting translucent frost-crystal ice claws flush at y = 0..1
      for (const tx of [-3, 0, 3]) {
        fillBox(point, knX + tx - 1, 0, 6, knX + tx + 1, 1, 9, (x, y, z) => {
          if (Math.abs(x - (knX + tx)) === 1 && z === 9) return null;
          return z >= 8 ? PAL.iceBright : PAL.clawIce;
        });
      }
    });
  }

  const handle = rigHandle.complete();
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

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '霜脊冻岩雪怪巨兽',
  nameEn: 'Frostspine Rime-Hide Crag Wendigo Brute',
  lore: '栖息于霜脊雪线断崖冰洞中的狂暴双足巨型雪怪，厚实苍白霜毛披覆宽肩长臂，肩背与前臂凝结半透明淡蓝冻岩冰甲棘刺，头顶弯曲暗灰霜角、獠牙巨口，唯烈火与滚油可融裂其护体寒壳。',
  category: 'monster',
  domain: 'cultures',
  rigCategory: 'biped',
  sizeTier: 'large_beast',
  contractVersion: CONTRACT_VERSION,
  canonicalCoordinates: CANONICAL_COORDINATES,
  canonicalUnits: CANONICAL_UNITS,
  craftTier: MASTER,
  voxelSizeMeters: VOXEL_SIZE,
  tags: Object.freeze(['monster', 'boss', 'ironthorn_frostpass', 'wendigo_brute', 'frost_armor']),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  availableActions: AVAILABLE_ACTIONS,
  buildVisual,
  createInstance,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
