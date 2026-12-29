/**
 * @file src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/b6_p2_redrock_ramhorn_drake.js
 * S5_PHASE2 Wave P2F37 Seat neon04:
 * `c11_mhb_mon_redrock_ramhorn_drake` (packId: `pack_c11_mh_ecosystem_mid_tier_beasts`)
 * 红岩撞角龙 / Red-Rock Battering Ramhorn Drake.
 *
 * Creature V3.2 upgrades:
 * - Monster-Hunter-tier red-sandstone canyon battering drake lofted continuously (`axialProfile`
 *   + `sculptor` + `loftSocketPlug`) from a heavy spiked 2-segment rock-club tail
 *   (`tail_0 -> tail_1`) through a broad armored torso with layered sandstone dorsal ridges,
 *   muscular battering neck (`neck`), and heavily plated drake skull (`head`).
 * - Massive spiraled stone ramhorns (`horn_L`, `horn_R`) coiling outward, backward, and forward
 *   beside the brow, plus fierce amber eyes and a fanged drake jaw articulated via `oralSculpt`
 *   (`oral: mouth.meta`, `mouth.upper`, `mouth.lower`, `mouth.condyle`) with sealed throat wall.
 * - Four stout quadrupedal armored legs (`leg_{FL,FR,BL,BR}_{upper,lower} -> foot_{FL,FR,BL,BR}`)
 *   with heavy basalt claws resting strictly flush at `y = 0` on both LOD0 and LOD1, wired to
 *   `JointConstraints` (`jointLimits`) and `motionFit` (`preset: 'heavy'`).
 */

import {
  createDefaultHumanoidExpressionSpec,
  validateExpressionSpec,
} from '../../shared/FacialExpressionContract.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { IsekaiMonsterEcologyArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MASTER, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  axialProfile,
  sculptor,
  loftSocketPlug,
} from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';

// --- Wave-7B Canonical EyeSockets, ExpressionSpec v1 & 26-Clade SpeciesTaxonomy ---
export const SPECIES_TAXONOMY = Object.freeze({
  clade: "dragon",
  archetype: "draconic_winged_apex",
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
      lashHex: "#221b18",
      eyelidHex: "#342c28",
    },
    mouth: {
      bone: 'jaw',
      lipHex: "#3b2c22",
      backingHex: "#1f1612",
    },
    overlays: {
      eyeGlow01: 0.68,
      eyeGlowHex: "#ffb02e",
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
        -0.288,
        0.064,
        0.256
      ],
      "max": [
        -0.224,
        0.128,
        0.32
      ]
    },
    "center": [
      -0.256,
      0.096,
      0.288
    ],
    "facing": [
      -1,
      0,
      0
    ],
    "voxelSize": 0.032,
    "pupilShape": "VerticalSlit",
    "irisHex": "#f5a623",
    "eyelidHex": "#8c3e26",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f5a623",
      "catchlightHex": "#eef6ff",
      "maxPupilFillRatio": 0.6
    }
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.256,
        0.064,
        0.256
      ],
      "max": [
        0.32,
        0.128,
        0.32
      ]
    },
    "center": [
      0.288,
      0.096,
      0.288
    ],
    "facing": [
      1,
      0,
      0
    ],
    "voxelSize": 0.032,
    "pupilShape": "VerticalSlit",
    "irisHex": "#f5a623",
    "eyelidHex": "#8c3e26",
    "nocturnal": true,
    "lod0Style": "option2_flush_rpg",
    "lod1Style": "option1_micro_iris",
    "nightEyeStyle": {
      "mode": "luminous_iris_ring",
      "ringHex": "#f5a623",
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


export const ASSET_ID = 'c11_mhb_mon_redrock_ramhorn_drake';
export const PACK_ID = 'pack_c11_mh_ecosystem_mid_tier_beasts';
const VOXEL_SIZE_M = 0.032; // 3.2cm per voxel (~3.0m long canyon charger drake, ~1.7m tall)

const evenLo = (v) => Math.floor(v / 2) * 2;

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

/* ============================================================================
 * 1. Palette: Red Sandstone Scales, Dark Ochre Spiraled Ramhorns & Sandy Belly Plates
 * ========================================================================== */

const PAL = Object.freeze({
  redrockDeep: 0x6b281c,
  redrockMid: 0x993e28,
  redrockBright: 0xba5738,
  canyonRust: 0x7e3422,
  ridgeOchre: 0x5c3624,
  ridgeEdge: 0xc97b4b,
  hornDark: 0x452d20,
  hornMid: 0x6b4731,
  hornRing: 0x8c6244,
  hornTip: 0x332016,
  bellySand: 0xd9b37c,
  bellyLight: 0xe8cca0,
  underCore: 0x3b1a14,
  clawDark: 0x261f1d,
  clawTip: 0x3f3430,
  fangIvory: 0xf2ead6,
  eyeAmber: 0xf5a623,
  eyePupil: 0x1a0c06,
  eyeGlint: 0xfff5cc,
  throat: 0x451a1e,
  palate: 0x873c44,
  gum: 0x2e2420,
  tongue: 0xc96870,
});

/* ============================================================================
 * 2. Motion Profile, Joint Limits, Quadruped Contact Fit & Action Contracts
 * ========================================================================== */

export const EYE_PROFILE = Object.freeze({
  pupilShape: "VerticalSlit",
  nocturnalDilate: 0.72,
  nightGlow: 0.55,
  moodTint: "predator_gold",
});
export const eyeProfile = EYE_PROFILE;

const _W7B_LEGACY_EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.32, 0.032, 0.256]),
      max: Object.freeze([-0.192, 0.16, 0.32]),
    }),
    center: Object.freeze([-0.256, 0.096, 0.288]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.032,
    pupilShape: 'VerticalSlit',
    irisHex: 0xf5a623,
    eyelidHex: 0x8c3e26,
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.224, 0.032, 0.256]),
      max: Object.freeze([0.352, 0.16, 0.32]),
    }),
    center: Object.freeze([0.288, 0.096, 0.288]),
    facing: Object.freeze([0, 0, 1]),
    voxelSize: 0.032,
    pupilShape: 'VerticalSlit',
    irisHex: 0xf5a623,
    eyelidHex: 0x8c3e26,
    nocturnal: true,
  }),
]);
const _W7B_LEGACY_eyeSockets = EYE_SOCKETS;

export const DRAKE_MOTION_PROFILE = Object.freeze({
  intelligenceTier: "Medium",
  attackStyle: "raptor_talon_dive",
  emergentActions: Object.freeze(["sun_bask", "doze", "sleep", "flee_panic"]),
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  anatomicalPreset: 'heavy',
  bendSign: 1,

  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 1.24,
  sway: 0.044,
  lateral: 0.028,
  counter: 0.054,
  tailLag: 0.42,
  crestLag: 0.18,
  breathHz: 0.42,
  breath: 0.013,
  curiosity: 0.25,
  windup: 0.34,
  strike: 0.14,
  recovery: 0.38,
});

export const DRAKE_AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'roar',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const DRAKE_JOINT_LIMITS = Object.freeze({
  torso: jointLimits('torso', false, { rx: [-0.22, 0.28], ry: [-0.24, 0.24], rz: [-0.14, 0.14] }),
  neck: jointLimits('neck', false, { rx: [-0.28, 0.32], ry: [-0.34, 0.34], rz: [-0.16, 0.16] }),
  head: jointLimits('head', false, { rx: [-0.32, 0.4], ry: [-0.46, 0.46], rz: [-0.18, 0.18] }),
  tail_0: jointLimits('tail_0', false, { rx: [-0.26, 0.28], ry: [-0.34, 0.34], rz: [-0.14, 0.14] }),
  tail_1: jointLimits('tail_1', false, { rx: [-0.22, 0.24], ry: [-0.32, 0.32], rz: [-0.12, 0.12] }),
});

// Heavy canyon charger drake axial profile [z, centreY, rx, ry] from spiked club tail (-46) to snout (+42)
const DRAKE_SECTIONS = axialProfile([
  [-46, 22.0, 3.2, 2.8],
  [-32, 24.5, 6.0, 5.2],
  [-18, 27.5, 9.6, 8.6],
  [-8, 29.0, 12.2, 10.6],
  [4, 30.5, 13.0, 11.4],
  [14, 32.0, 10.6, 9.8],
  [22, 34.0, 9.2, 8.8],
  [28, 34.5, 8.6, 8.2],
  [35, 34.0, 6.8, 6.4],
  [42, 33.4, 4.4, 4.2],
]);

const FIT_FRAME = Object.freeze({
  up: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
});

export const DRAKE_MOTION_FIT = Object.freeze({
  version: 1,
  preset: 'heavy',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'foot_FL']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 0.032]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'foot_FR']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 0.032]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'foot_BL']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 0.032]),
      ...FIT_FRAME,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'foot_BR']),
      at: Object.freeze([0, -5 * VOXEL_SIZE_M, 0.032]),
      ...FIT_FRAME,
    }),
  ]),
  anchors: Object.freeze([
    Object.freeze({
      id: 'muzzle',
      bone: 'head',
      at: Object.freeze([0, -0.02, 0.56]),
      ...FIT_FRAME,
    }),
  ]),
});

/* ============================================================================
 * 3. Procedural Red-Sandstone Scale, Dorsal Rock-Plate & Sandy Belly Shading
 * ========================================================================== */

function shadeDrakeBody(x, y, z, v = 0, u = 0, depth = 0) {
  if (depth > 2.4) return PAL.underCore;
  const n = hash3(x >> 1, y >> 1, z >> 1);
  // Armored sandy-yellow ventral scutes
  if (v < -0.35) {
    return (z & 3) === 0 ? PAL.bellySand : PAL.bellyLight;
  }
  // Layered terracotta sandstone dorsal plates
  if (v > 0.45) {
    if ((z & 3) === 0) return PAL.ridgeEdge;
    return n > 0.45 ? PAL.ridgeOchre : PAL.redrockDeep;
  }
  // Flank canyon-strata banding
  if (((y + (z >> 1)) & 3) === 0) return PAL.redrockBright;
  return n > 0.48 ? PAL.redrockMid : PAL.canyonRust;
}

function shadeDrakeHead(x, y, z) {
  const ax = Math.abs(x);
  const n = hash3(x, y, z);
  // Heavy dark-ochre battering brow shield over forehead
  if (y >= 38 && z >= 23 && z <= 33 && ax <= 6) {
    return (z & 2) === 0 ? PAL.ridgeEdge : PAL.ridgeOchre;
  }
  // Sandy lower jaw underside (kept behind front chin tip to avoid blocky +Z cream stripes)
  if (y <= 29 && z <= 34) return PAL.bellySand;
  if (y >= 36) return n > 0.45 ? PAL.redrockBright : PAL.redrockDeep;
  return n > 0.48 ? PAL.redrockMid : PAL.canyonRust;
}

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

/* ============================================================================
 * 4. Creature V3.2 Visual Builder
 * ========================================================================== */

function _w7b_orig_buildVisual(ctx = {}) {
  const jawHinge = [0, 33, 24];
  const mouth = oralSculpt(DRAKE_SECTIONS, {
    hinge: jawHinge,
    lip: () => 34,
    tip: 42,
    baleen: false,
    skin: shadeDrakeHead,
    gum: PAL.gum,
    palate: PAL.palate,
    tongue: PAL.tongue,
  });

  const rigHandle = rig(ASSET_ID, VOXEL_SIZE_M, 'quadruped', ctx, {
    lodStep: 2,
    oral: mouth.meta,
    limits: DRAKE_JOINT_LIMITS,
    motionFit: ctx.motionFit ?? DRAKE_MOTION_FIT,
    motionProfile: ctx.motionProfile ?? DRAKE_MOTION_PROFILE,
    availableActions: ctx.availableActions ?? DRAKE_AVAILABLE_ACTIONS,
    solve(n, t, clip) {
      const isCharge = clip === 'run' || clip === 'attack' || clip === 'special';
      const isRoar = clip === 'roar' || clip === 'attack_bite';

      // Head-down battering ram posture on charge/attack
      if (n.name === 'neck') {
        n.rotation.x += isCharge ? 0.26 : isRoar ? -0.22 : 0.03 * Math.sin(t * 2.2);
      }
      if (n.name === 'head') {
        n.rotation.x += isCharge ? 0.22 : isRoar ? -0.18 : 0.02 * Math.sin(t * 2.2);
      }

      // Heavy spiked tail counterbalance & whip sweep
      if (n.name.startsWith('tail_')) {
        const idx = Number(n.name.split('_')[1] || 0);
        const amp = isCharge ? 0.22 : 0.12;
        n.rotation.y += amp * Math.sin(t * 3.1 - idx * 0.7);
      }
    },
  });

    const _origBone = rigHandle.bone.bind(rigHandle);
  rigHandle.bone = (boneName, parentName, pivot, dims, origin, drawFn) => {
    if (boneName !== 'head' || typeof drawFn !== 'function') {
      return _origBone(boneName, parentName, pivot, dims, origin, drawFn);
    }
    return _origBone(boneName, parentName, pivot, dims, origin, (g) => {
      drawFn(g);
      {
        const lx0 = pivot[0] - origin[0];
        const ly0 = pivot[1] - origin[1];
        const lz0 = pivot[2] - origin[2];
        const clearSem = (wx, wy, wz) => {
          const gx = Math.round(wx - lx0);
          const gy = Math.round(wy - ly0);
          const gz = Math.round(wz - lz0);
          if (gx >= 0 && gx < dims[0] && gy >= 0 && gy < dims[1] && gz >= 0 && gz < dims[2]) {
            g.clear(gx, gy, gz);
          }
        };
        const stampSem = (wx, wy, wz, col, mat) => {
          const gx = Math.round(wx - lx0);
          const gy = Math.round(wy - ly0);
          const gz = Math.round(wz - lz0);
          if (gx >= 0 && gx < dims[0] && gy >= 0 && gy < dims[1] && gz >= 0 && gz < dims[2]) {
            g.set(gx, gy, gz, col, mat);
          }
        };
        // Exact mirror-symmetric lodStep:2 bins (head lo[0]=-12 -> L: [-10,-9] & [-8,-7], R: [6,7] & [8,9])
        // Uniform high-contrast bright amber eye_cornea at y=36..37, z=30..32 + clear +Z sightline z=33..36
        for (const eye of [
          { xs: [-10, -9, -8, -7], innerX: -6, outerX: -11 },
          { xs: [6, 7, 8, 9], innerX: 5, outerX: 10 },
        ]) {
          const { xs, innerX, outerX } = eye;
          for (let oy = 0; oy <= 1; oy++) {
            const wy = 36 + oy;
            for (let oz = -1; oz <= 1; oz++) {
              stampSem(innerX, wy, 30 + oz, 0x0e0f12, 1);
            }
            for (let wz = 33; wz <= 36; wz++) {
              for (const wx of xs) clearSem(wx, wy, wz);
            }
            for (let wz = 30; wz <= 32; wz++) {
              clearSem(outerX, wy, wz);
              for (const wx of xs) {
                stampSem(wx, wy, wz, 0xf5a623, 'eye_cornea');
              }
            }
          }
          // Clean upper terracotta eyelid only (seated behind z<=32, clear front brow overhang)
          for (let wz = 30; wz <= 32; wz++) {
            for (const wx of xs) {
              stampSem(wx, 38, wz, 0x8c3e26, 'eyelid_skin');
            }
          }
          for (let wz = 33; wz <= 35; wz++) {
            for (const wx of xs) clearSem(wx, 38, wz);
          }
        }
      }
    });
  };

  // I6-W12 canonical PBR multi-material bone wrapper (preserves eye_cornea & eyelid_skin slots > 1)
  const _w12OrigBone_rigHandle = rigHandle.bone.bind(rigHandle);
  const _w12PrimaryMat = (b) => {
    return (b.includes('horn') || b.includes('claw')) ? 'plaster' : (b.includes('torso') || b.includes('spine')) ? 'stone' : 'scale';
  };
  const _w12PalMap = [
    [0xf2ead6, 'plaster', 'oral'],
    [0x261f1d, 'plaster', 'foot_claw'],
    [0x3f3430, 'plaster', 'foot_claw'],
    [0x451a1e, 'skin_living', 'oral'],
    [0x873c44, 'skin_living', 'oral'],
    [0x2e2420, 'skin_living', 'oral'],
    [0xc96870, 'skin_living', 'oral'],
    [0x6b281c, 'scale', null],
    [0x993e28, 'scale', null],
    [0xba5738, 'scale', null],
    [0x7e3422, 'scale', null],
    [0xd9b37c, 'scale', null],
    [0xe8cca0, 'scale', null],
    [0x3b1a14, 'scale', null],
    [0x5c3624, 'stone', 'ridge'],
    [0xc97b4b, 'stone', 'ridge'],
  ];
  const _w12Nearest = (rgb, b) => {
    if (b.includes('horn') || b.includes('claw')) return 'plaster';
    const isOral = b === 'head' || b === 'jaw';
    const isRidge = b.includes('torso') || b.includes('spine');
    const isFoot = b.includes('foot') || b.includes('paw');
    const r = (rgb >>> 16) & 0xff, gr = (rgb >>> 8) & 0xff, bl = rgb & 0xff;
    let bestD = 1e9, bestM = _w12PrimaryMat(b);
    for (let j = 0; j < _w12PalMap.length; j += 1) {
      const e = _w12PalMap[j];
      if (e[2] === 'oral' && !isOral) continue;
      if (e[2] === 'ridge' && !isRidge) continue;
      if (e[2] === 'foot_claw' && !isFoot) continue;
      const hx = e[0];
      const dr = r - ((hx >>> 16) & 0xff), dg = gr - ((hx >>> 8) & 0xff), db = bl - (hx & 0xff);
      const d = dr * dr + dg * dg + db * db;
      if (d < bestD) { bestD = d; bestM = e[1]; }
    }
    return bestM;
  };
  const _w12Classify = (g, b) => {
    const cells = g?.cells;
    if (!cells) return;
    const pm = _w12PrimaryMat(b);
    const len = cells.length;
    for (let i = 0; i < len; i += 1) {
      const v = cells[i];
      if (!v || ((v >>> 24) !== 1)) continue;
      const rgb = v & 0xffffff;
      const mk = _w12Nearest(rgb, b);
      if (mk && mk !== pm) cells[i] = (g._resolveMatId(mk) << 24) | rgb;
    }
  };
  rigHandle.bone = (boneName, parentName, pivot, dims, origin, drawFn) =>
    (!dims || typeof drawFn !== 'function')
      ? _w12OrigBone_rigHandle(boneName, parentName, pivot, dims, origin, drawFn)
      :     _w12OrigBone_rigHandle(boneName, parentName, pivot, dims, origin, (g) => {
      const pm = _w12PrimaryMat(boneName);
      g.materialKeys = [pm];
      g._matIndexByKey = new Map([[pm, 1]]);
      if (typeof drawFn === 'function') drawFn(g);
      _w12Classify(g, boneName);
    });
  const part = sculptor(rigHandle);

  // --------------------------------------------------------------------------
  // 1. AXIAL BODY: Pelvis, Armored Torso, Battering Neck & Spiked Club Tail (`tail_0 -> tail_1`)
  // --------------------------------------------------------------------------
  const axialSpecs = [
    { name: 'pelvis', parent: 'root', from: -18, to: -4, pivot: -10, bend: 0.2 },
    { name: 'torso', parent: 'pelvis', from: -4, to: 14, pivot: -4, bend: 0.24 },
    { name: 'neck', parent: 'torso', from: 14, to: 22, pivot: 14, bend: 0.5 },
    { name: 'tail_0', parent: 'pelvis', from: -32, to: -18, pivot: -18, bend: 0.38 },
    { name: 'tail_1', parent: 'tail_0', from: -46, to: -32, pivot: -32, bend: 0.38 },
  ];

  for (const { name, parent, from, to, pivot, bend } of axialSpecs) {
    const isTail = name.startsWith('tail_');
    const plug =
      parent === 'root'
        ? null
        : loftSocketPlug(DRAKE_SECTIONS, pivot, isTail ? 1 : -1, bend, isTail || name === 'neck' ? 4 : 2);
    const [pivotCy] = DRAKE_SECTIONS(pivot);
    const zLo = evenLo(Math.min(from - 4, plug?.from ?? from));
    const zHi = Math.max(to + 4, plug?.to ?? to);
    const [cyFrom, rxFrom, ryFrom] = DRAKE_SECTIONS(from);
    const [cyTo, rxTo, ryTo] = DRAKE_SECTIONS(to);
    const rxMax = Math.ceil(Math.max(rxFrom, rxTo)) + (name === 'tail_1' ? 6 : 4);
    const yLo = evenLo(Math.floor(Math.min(cyFrom - ryFrom, cyTo - ryTo)) - 4);
    const yHi = Math.ceil(Math.max(cyFrom + ryFrom, cyTo + ryTo)) + 7;

    part(
      name,
      parent,
      [0, Math.round(pivotCy), pivot],
      [evenLo(-rxMax), yLo, zLo],
      [rxMax, yHi, zHi],
      ({ point, loft }) => {
        if (plug) plug.draw(loft, PAL.underCore);
        loft(DRAKE_SECTIONS, from, to, (x, y, z, v, u, depth) =>
          shadeDrakeBody(x, y, z, v, u, depth)
        );
        if (name === 'pelvis') {
          const [cy, rx0, ry0] = DRAKE_SECTIONS(to);
          for (let i = 1; i <= 3; i++) {
            const z = to + i;
            const scale = Math.sqrt(Math.max(0.08, 1 - (i / 3.25) ** 2));
            const rx = rx0 * scale;
            const ry = ry0 * scale;
            for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
              for (let x = Math.floor(-rx); x <= Math.ceil(rx); x++) {
                if (Math.hypot(x / rx, (y - cy) / ry) <= 1.0) {
                  point(x, y, z, shadeDrakeBody(x, y, z, (y - cy) / ry, x / rx, 0));
                }
              }
            }
          }
        }

        // Layered redrock dorsal spine ridges along neck, torso, pelvis, and tail
        for (let z = from + 2; z <= to - 2; z += 4) {
          const [cy, , ry] = DRAKE_SECTIONS(z);
          const topY = Math.round(cy + ry);
          const h = name === 'torso' ? 4 : 3;
          for (let dy = 0; dy <= h; dy++) {
            const w = dy >= h - 1 ? 0 : 1;
            const col = dy >= h - 1 ? PAL.ridgeEdge : PAL.ridgeOchre;
            for (let dx = -w; dx <= w; dx++) {
              point(dx, topY + dy, z, col);
              if (dy <= h - 1) point(dx, topY + dy, z - 1, PAL.redrockDeep);
            }
          }
        }

        // Heavy spiked rock-club armor on tail_1 tip
        if (name === 'tail_1') {
          fillEllipsoid(point, 0, 22.0, -43.5, 5.2, 4.4, 4.2, (x, y, z) =>
            Math.abs(x) >= 4 || y >= 25 ? PAL.ridgeEdge : PAL.ridgeOchre
          );
          for (const s of [-1, 1]) {
            for (let dz = -45; dz <= -39; dz += 3) {
              point(s * 5, 22, dz, PAL.hornMid);
              point(s * 6, 22, dz, PAL.hornRing);
              point(s * 7, 23, dz, PAL.hornTip);
            }
          }
        }
      }
    );
  }

  // --------------------------------------------------------------------------
  // 2. HEAD: Armored Canyon Drake Skull, Fanged Upper Jaw & Amber Eyes
  // --------------------------------------------------------------------------
  const headPlug = loftSocketPlug(DRAKE_SECTIONS, 22, -1, 0.34, 2);
  part(
    'head',
    'neck',
    [0, 34, 22],
    [evenLo(-12), evenLo(24), evenLo(Math.min(16, headPlug.from))],
    [12, 46, 45],
    ({ point, loft }) => {
      headPlug.draw(loft, PAL.redrockDeep);
      // Generous solid cranial throat housing behind & below jaw hinge (zero throat leaks/tears)
      fillEllipsoid(point, 0, 33.0, 22.0, 9.6, 9.2, 8.0, (x, y, z) =>
        z <= jawHinge[2] ? PAL.throat : null
      );

      loft(DRAKE_SECTIONS, 22, 42, (x, y, z, v, u, depth) => {
        if (z >= jawHinge[2] && z <= 42) {
          return mouth.upper(x, y, z, v, u, depth);
        }
        return shadeDrakeHead(x, y, z);
      });

      // Heavy redrock battering nose-boss plate
      for (let z = 34; z <= 40; z++) {
        for (let x = -2; x <= 2; x++) {
          point(x, 38, z, z >= 38 ? PAL.ridgeEdge : PAL.ridgeOchre);
          if (Math.abs(x) <= 1) point(x, 39, z, PAL.hornRing);
        }
      }

      // Clean staggered solid 1-voxel-deep ivory fangs along side upper lip (no front '=' double-stripe)
      for (const s of [-1, 1]) {
        for (const fz of [32, 36]) {
          point(s * 4, 33, fz, PAL.fangIvory);
          point(s * 4, 32, fz, PAL.fangIvory);
        }
      }
    }
  );

  // --------------------------------------------------------------------------
  // 3. JAW: Heavy Fanged Lower Drake Jaw (`jaw` on `head`)
  // --------------------------------------------------------------------------
  const jawInsetSections = (z) => {
    const [cy, rx, ry] = DRAKE_SECTIONS(z);
    return [cy, Math.max(1.2, rx - 1.5), Math.max(1.0, ry - 1.2)];
  };
  part(
    'jaw',
    'head',
    jawHinge,
    [evenLo(-9), evenLo(24), evenLo(18)],
    [9, 38, 43],
    ({ point, loft, rod }) => {
      // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
      rod([[-3.812, 33, 24, 4], [3.812, 33, 24, 4]], mouth.meta.gum);
      loft(jawInsetSections, jawHinge[2], 41, (x, y, z, v, u, depth) =>
        mouth.lower(x, y, z, v, u, depth)
      );
      // Sculpted terracotta lip rim & clean staggered solid ivory lower fangs (no coplanar dentition stripes)
      for (let x = -2; x <= 2; x++) {
        point(x, 31, 42, x === 0 ? PAL.redrockDeep : PAL.redrockMid);
      }
      for (const s of [-1, 1]) {
        point(s * 4, 32, 34, PAL.fangIvory);
        point(s * 4, 33, 34, PAL.fangIvory);
      }
    }
  );

  // --------------------------------------------------------------------------
  // 4. MASSIVE SPIRALED STONE RAMHORNS (`horn_L`, `horn_R` on `head`)
  //    Thick ribbed dark-ochre ramhorns coiling up, backward, downward, and forward!
  // --------------------------------------------------------------------------
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const hx0 = s * 5;
    part(
      `horn_${side}`,
      'head',
      [hx0, 39, 27],
      [evenLo(Math.min(hx0, s * 22) - 4), evenLo(26), evenLo(12)],
      [Math.max(hx0, s * 22) + 4, 52, 40],
      ({ rod }) => {
        rod(
          [
            [hx0, 39.0, 27.0, 4.2],
            [s * 11.0, 46.0, 25.0, 3.8],
            [s * 16.5, 45.5, 19.0, 3.3],
            [s * 18.5, 39.0, 16.0, 2.8],
            [s * 18.0, 32.0, 20.0, 2.4],
            [s * 16.5, 30.5, 28.0, 2.0],
            [s * 15.0, 33.5, 34.5, 1.3],
          ],
          (x, y, z) => {
            if (z >= 32 && y <= 35) return PAL.hornTip;
            return ((Math.round(x) + Math.round(y) + Math.round(z)) & 2) === 0
              ? PAL.hornRing
              : PAL.hornMid;
          }
        );
      }
    );
  }

  // --------------------------------------------------------------------------
  // 5. FOUR STOUT ARMORED QUADRUPEDAL LEGS (`leg_{FL,FR,BL,BR}_{upper,lower} -> foot_{FL,FR,BL,BR}`)
  //    Strictly flush at y = 0 on both LOD0 and LOD1
  // --------------------------------------------------------------------------
  const legDefs = [
    { key: 'FL', parent: 'torso', s: -1, zHip: 7, zKnee: 6, zFoot: 8 },
    { key: 'FR', parent: 'torso', s: 1, zHip: 7, zKnee: 6, zFoot: 8 },
    { key: 'BL', parent: 'pelvis', s: -1, zHip: -11, zKnee: -13, zFoot: -11 },
    { key: 'BR', parent: 'pelvis', s: 1, zHip: -11, zKnee: -13, zFoot: -11 },
  ];

  for (const { key, parent, s, zHip, zKnee, zFoot } of legDefs) {
    const sx = s * 11;

    part(
      `leg_${key}_upper`,
      parent,
      [sx, 24, zHip],
      [evenLo(sx - 6), evenLo(12), evenLo(Math.min(zHip, zKnee) - 6)],
      [sx + 6, 30, Math.max(zHip, zKnee) + 6],
      ({ rod }) => {
        rod(
          [
            [sx, 25, zHip, 4.6],
            [sx + s, 19, zHip - 1, 3.9],
            [sx + s, 14, zKnee, 3.3],
          ],
          (x, y) => (y >= 20 ? PAL.redrockDeep : PAL.redrockMid)
        );
      }
    );

    part(
      `leg_${key}_lower`,
      `leg_${key}_upper`,
      [sx + s, 14, zKnee],
      [evenLo(sx + s - 5), evenLo(4), evenLo(Math.min(zKnee, zFoot) - 5)],
      [sx + s + 5, 18, Math.max(zKnee, zFoot) + 5],
      ({ rod }) => {
        rod(
          [
            [sx + s, 14, zKnee, 3.2],
            [sx + s, 9, Math.round((zKnee + zFoot) / 2), 2.9],
            [sx + s, 5, zFoot, 2.8],
          ],
          (x, y) => ((Math.round(y) & 2) === 0 ? PAL.ridgeOchre : PAL.canyonRust)
        );
      }
    );

    part(
      `foot_${key}`,
      `leg_${key}_lower`,
      [sx + s, 5, zFoot],
      [evenLo(sx + s - 6), 0, evenLo(zFoot - 5)],
      [sx + s + 6, 7, zFoot + 8],
      ({ point, rod }) => {
        const fx = sx + s;
        rod(
          [
            [fx, 5, zFoot, 2.8],
            [fx, 2, zFoot + 1, 3.2],
          ],
          PAL.redrockDeep
        );
        // Heavy armored drake footpad strictly flush at y = 0..1
        for (let dx = -3; dx <= 3; dx++) {
          for (let dz = -3; dz <= 4; dz++) {
            if (Math.abs(dx) + Math.abs(dz) <= 5) {
              point(fx + dx, 0, zFoot + dz, PAL.ridgeOchre);
              point(fx + dx, 1, zFoot + dz, PAL.redrockMid);
            }
          }
        }
        // Three stout forward basalt digging claws at y = 0..1
        for (const cx of [-2, 0, 2]) {
          for (let dz = 4; dz <= 6; dz++) {
            point(fx + cx, 0, zFoot + dz, dz === 6 ? PAL.clawTip : PAL.clawDark);
            point(fx + cx, 1, zFoot + dz, PAL.clawDark);
          }
        }
      }
    );
  }

  return rigHandle.complete();
}

/* ============================================================================
 * 5. Asset Registry Entry & Polymorphic Archetype Exports
 * ========================================================================== */

export const MOTION_PROFILE = DRAKE_MOTION_PROFILE;
export const motionProfile = DRAKE_MOTION_PROFILE;
export const MOTION_FIT = DRAKE_MOTION_FIT;
export const motionFit = DRAKE_MOTION_FIT;

export const ASSET_ENTRY = _w7bWrapAssetEntry({
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  motionFit: MOTION_FIT,
  id: ASSET_ID,
  packId: PACK_ID,
  name: '红岩撞角龙',
  nameEn: 'Red-Rock Battering Ramhorn Drake',
  lore: '游走于红砂岩峡谷的重骨地栖亚龙，额顶合生厚实赤岩撞角，直线冲撞破坏力惊人但转弯极慢，最惧寒冰冻脚。',
  category: 'creature',
  baseClass: 'IsekaiMonsterEcologyArchetypeBase',
  rigCategory: 'quadruped',
  sizeTier: 'large',
  ecosystemBiome: 'dune_redrock',
  polityId: 'neutral_clockwork_relic_expedition',
  magicStoneTier: 'B',
  weaknessTag: 'frost',
  dietCategory: 'herbivore',
  trophicTier: 4,
  circadianHabit: 'diurnal',
  voxelSizeMeters: VOXEL_SIZE_M,
  craftTier: MASTER,
  contractVersion: CONTRACT_VERSION,
  coordinateSystem: CANONICAL_COORDINATES,
  units: CANONICAL_UNITS,
  tags: Object.freeze([
    'monsters',
    'c11_mid_tier_beast',
    'dune_redrock',
    'ramhorn_drake',
    'creature_v3_2',
  ]),
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

function _w7b_orig_createInstance(ctx = {}) {
  return new IsekaiMonsterEcologyArchetypeBase({
    ...ASSET_ENTRY,
    ...ctx,
    buildVisual,
  });
}

function _w7b_orig_build(ctx = {}) {
  return buildVisual(ctx);
}

export default ASSET_ENTRY;

export function buildVisual(...args) { return _w7bAttachContracts(_w7b_orig_buildVisual(...args)); }
export function build(...args) { return _w7bAttachContracts(_w7b_orig_build(...args)); }
export function createInstance(...args) { return _w7bAttachContracts(_w7b_orig_createInstance(...args)); }
