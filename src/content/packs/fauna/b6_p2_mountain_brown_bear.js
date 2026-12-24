/**
 * @file src/content/packs/fauna/b6_p2_mountain_brown_bear.js
 * S5 Phase 2 (Wave P2F08 / Seat neon02) standalone V3.2 fauna module:
 * `c2_fauna_mountain_brown_bear` (pack_c2_fauna_natural_wildlife).
 *
 * Pure natural mountain brown bear (grizzly) V3.2 sculpt:
 * - Massive plantigrade silhouette with iconic muscular shoulder hump, dense
 *   cinnamon-umber undercoat and silver-frosted grizzled guard hairs (zero moss),
 *   thick rounded ears, broad bearish muzzle with fangs (`oralSculpt`,
 *   `oral: mouth.meta`), short tufted stub tail, and heavy 5-clawed plantigrade
 *   paws resting flat on `y = 0`.
 * - Calibrated `motionFit` (`preset: 'plantigrade'`, four paw contacts) and full
 *   action support including `idle / walk / run / attack / roar / stand / special`.
 */

import { rig } from '../../../core/VoxelV3RigKernel.js';
import { axialProfile, loftSocketPlug, sculptor, sweepTransportTube } from '../../../core/creature_motion/AnatomyLoft.js';

// Wave-17C: smooth bilateral AnatomyLoft parallel-transport helper
function __w17cSweep(pointFn, nodes, color, mat) {
  const pts = nodes.map(([x, y, z, r]) => ({
    x, y, z, rx: r, ryTop: r * 1.03, ryBot: r * 0.98, p: 2.26,
  }));
  const shade = mat !== undefined ? () => ({ color, mat }) : (typeof color === 'function' ? color : () => color);
  return sweepTransportTube(pointFn, pts, shade, { capStart: true, capEnd: true });
}

import { oralSculpt } from '../../../core/creature_motion/OralSculpt.js';
import { MASTER } from '../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import { NaturalFaunaSizeTierArchetypeBase } from '../../../registry/PolymorphicBaseClasses.js';
import { createDefaultHumanoidExpressionSpec } from '../shared/FacialExpressionContract.js';

export const ITEM_ID = 'c2_fauna_mountain_brown_bear';
export const PACK_ID = 'pack_c2_fauna_natural_wildlife';
export const VOXEL_SIZE_M = 0.02;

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
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});
export const eyeProfile = EYE_PROFILE;

export const EYE_SOCKETS = Object.freeze([
  {
    "side": "L",
    "bone": "head",
    "bounds": {
      "min": [
        -0.18,
        0.08,
        0.22
      ],
      "max": [
        -0.14,
        0.12,
        0.26
      ]
    },
    "center": [
      -0.16,
      0.1,
      0.24
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.02,
    "pupilShape": "Round",
    "irisHex": "#4a2c16",
    "eyelidHex": "#3b2618",
    "nocturnal": false
  },
  {
    "side": "R",
    "bone": "head",
    "bounds": {
      "min": [
        0.16,
        0.08,
        0.22
      ],
      "max": [
        0.2,
        0.12,
        0.26
      ]
    },
    "center": [
      0.18,
      0.1,
      0.24
    ],
    "facing": [
      0,
      0,
      1
    ],
    "voxelSize": 0.02,
    "pupilShape": "Round",
    "irisHex": "#4a2c16",
    "eyelidHex": "#3b2618",
    "nocturnal": false
  }
]);
export const eyeSockets = EYE_SOCKETS;

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'bear_ursid',
  archetype: 'heavy_biped',
  intelligenceTier: 'Medium',
  dignityTier: 'WildPredator',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.02,
  speciesRigTarget: 'bear_ursine',
  speciesClade: 'bear_ursid',
  eyeLodModes: Object.freeze({
    nearLod0: 'option_2',
    farLod1: 'option_1',
  }),
  channels: {
    eyelids: {
      socketRefs: ['L', 'R'],
      eyeWidthV: 2,
      eyeHeightV: 2,
      recessDepthV: 1,
      open01: 1.0,
      lashHex: '#181414',
      eyelidHex: '#3b2618',
      lashStyle: 'straight_wing',
    },
    brows: {
      bone: 'head',
      restOffset: { raiseV: 0, tiltDeg: 0 },
      parts: [
        { id: 'brow_L', side: 'L', bone: 'head', widthV: 3, thicknessV: 1, reliefZ: 0, hex: '#3b2618' },
        { id: 'brow_R', side: 'R', bone: 'head', widthV: 3, thicknessV: 1, reliefZ: 0, hex: '#3b2618' },
      ],
    },
    mouth: {
      bone: 'jaw',
      defaultPose: 'neutral',
      lipHex: '#362216',
      backingHex: '#181414',
      preserveMustache: false,
    },
    overlays: {
      cheekFlush01: 0.0,
      cheekBounds: null,
      eyeGlow01: 0.15,
      eyeGlowHex: '#4a2c16',
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const motionProfile = Object.freeze({
  archetype: 'quadruped',
  idle: 'guard',
  strideHz: 1.18,
  breathHz: 0.30,
  breath: 0.010,
  sway: 0.058,
  counter: 0.082,
  curiosity: 0.10,
  tailLag: 0.45,
  crestLag: 0.25,
  windup: 0.56,
  strike: 0.22,
  recovery: 0.58,
  eyeProfile: EYE_PROFILE,
  anatomicalPreset: 'plantigrade',
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  intelligenceTier: 'Low',
  attackStyle: 'bear_maul',
  emergentActions: Object.freeze(['bipedal_stand_roar', 'paw_lick_groom', 'doze', 'sleep', 'flee_panic']),
});

// Actions validated by CreatureActions.actionNames; `stand` is exposed via wrapper.
const RIG_DECLARED_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'prowl',
  'backstep',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_pounce',
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

export const availableActions = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'special',
  'roar',
  'stand',
  'prowl',
  'backstep',
  'attack_bite',
  'attack_claw_l',
  'attack_claw_r',
  'attack_pounce',
  'attack_stomp',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Plantigrade paw pivots sit at y = 6 voxels (0.120m); broad bear soles rest flat at y = 0.
export const motionFit = Object.freeze({
  version: 1,
  preset: 'plantigrade',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'paw_FL']),
      at: Object.freeze([0, -6 * VOXEL_SIZE_M, 3 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'paw_FR']),
      at: Object.freeze([0, -6 * VOXEL_SIZE_M, 3 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'paw_BL']),
      at: Object.freeze([0, -6 * VOXEL_SIZE_M, 3 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'paw_BR']),
      at: Object.freeze([0, -6 * VOXEL_SIZE_M, 3 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([]),
});

const PALETTE = Object.freeze({
  furCinnamon: 0x6b3e22,
  furRich: 0x563018,
  furDeep: 0x3b2010,
  furDarkLeg: 0x2b170c,
  furBelly: 0x4b2a16,
  furFrostTip: 0x9b8774,
  furGrizzle: 0x82654c,
  muzzleTan: 0x8a6142,
  muzzleDark: 0x362216,
  noseBlack: 0x181414,
  eyeDark: 0x120f0e,
  eyeAmber: 0x633c1e,
  earInner: 0x7c533c,
  clawHorn: 0xd9ccb2,
  clawBase: 0x8e7c66,
  pawPad: 0x201815,
  gum: 0x8a3a42,
  palate: 0xa14952,
  tongue: 0xc95e68,
});

function furHash(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Heavy bear trunk: rounded rump, deep thick barrel chest/belly, muscular grizzly shoulder hump.
const trunkProfile = axialProfile([
  [-36, 37.5, 6.2, 6.4],
  [-31, 39.2, 12.6, 12.8],
  [-23, 40.0, 17.0, 17.6],
  [-13, 39.6, 17.8, 19.2],
  [-2, 39.4, 18.6, 20.4],
  [9, 40.6, 19.4, 21.4],
  [18, 42.4, 19.8, 21.8],
  [26, 43.0, 17.6, 19.6],
  [33, 43.6, 13.8, 14.8],
  [38, 44.4, 10.4, 11.0],
]);

// Short powerful bear neck supporting the massive skull.
const neckProfile = axialProfile([
  [18, 43.8, 13.6, 13.8],
  [24, 44.8, 12.8, 13.2],
  [31, 46.2, 12.0, 12.2],
  [38, 47.6, 11.2, 11.4],
  [44, 48.8, 10.6, 10.8],
  [49, 49.8, 10.4, 10.4],
]);

// Broad grizzly skull and stout tapering bear muzzle (+Z toward black nose).
const headProfile = axialProfile([
  [34, 48.6, 9.0, 8.8],
  [41, 49.2, 9.2, 9.0],
  [46, 50.6, 11.6, 10.8],
  [52, 51.0, 12.4, 11.0],
  [58, 49.8, 10.6, 9.8],
  [64, 48.4, 8.2, 8.0],
  [69, 47.4, 6.4, 6.2],
  [73, 46.8, 4.6, 4.4],
]);

// Short rounded furry bear stub tail (-Z backward from croup).
const tailProfile = axialProfile([
  [-43, 41.0, 2.2, 2.2],
  [-40, 42.0, 3.8, 3.6],
  [-36, 42.4, 4.4, 4.2],
  [-31, 42.4, 4.4, 4.2],
  [-26, 42.4, 4.4, 4.2],
]);

function shadeBearFur(x, y, z, v, u) {
  const n = furHash(x + 7, y + 19, z + 37);
  // Iconic silver-frosted grizzled guard hairs over the muscular shoulder hump and upper back
  if (v > 0.42 && z >= -16 && z <= 32) {
    if (v > 0.72 && n > 0.48) return PALETTE.furFrostTip;
    if (n > 0.56) return PALETTE.furGrizzle;
  }
  if (v < -0.48) return PALETTE.furBelly;
  if (v < -0.20 && Math.abs(u) > 0.65) return PALETTE.furDeep;
  if (n > 0.68) return PALETTE.furRich;
  if (n < 0.24 && v > 0.10) return PALETTE.furGrizzle;
  return PALETTE.furCinnamon;
}

function shadeBearHead(x, y, z, v, u) {
  if (z >= 71 && v > -0.15) return PALETTE.noseBlack;
  if (z >= 62) {
    if (v < -0.25) return PALETTE.muzzleDark;
    return v > 0.35 && Math.abs(u) < 0.38 ? PALETTE.furDeep : PALETTE.muzzleTan;
  }
  const n = furHash(x + 11, y + 5, z + 17);
  if (v > 0.65 && n > 0.55) return PALETTE.furFrostTip;
  return n > 0.62 ? PALETTE.furRich : PALETTE.furCinnamon;
}

function sculptPlantigradePaw(draw, cx, cz, isFront) {
  // Broad hairy ankle & plantigrade sole descending from pivot y = 6 to y = 0
  __w17cSweep(draw.point, 
    [
      [cx, 8.2, cz, 4.6],
      [cx, 5.2, cz + 0.8, 4.8],
      [cx, 2.6, cz + 2.2, 5.0],
    ],
    PALETTE.furDarkLeg,
  );
  const backZ = isFront ? -3 : -5;
  const frontZ = isFront ? 6 : 6;
  for (let y = 0; y <= 2; y++) {
    for (let dx = -5; dx <= 5; dx++) {
      for (let dz = backZ; dz <= frontZ; dz++) {
        if (Math.abs(dx) === 5 && (dz === backZ || dz === frontZ)) continue;
        const c = y === 0 ? PALETTE.pawPad : PALETTE.furDarkLeg;
        draw.point(cx + dx, y, cz + dz, c);
      }
    }
  }
  // Five long curved grizzly digging claws resting flush at y = 0..1
  for (const dx of [-4, -2, 0, 2, 4]) {
    const reach = isFront ? 10.5 : 9.2;
    __w17cSweep(draw.point, 
      [
        [cx + dx, 2.8, cz + frontZ - 0.5, 1.15],
        [cx + dx * 1.08, 1.0, cz + reach - Math.abs(dx) * 0.35, 0.85],
      ],
      Math.abs(dx) === 4 ? PALETTE.clawBase : PALETTE.clawHorn,
    );
  }
}

function wrapBearHandle(handle) {
  const baseAnimate = handle.animate.bind(handle);
  const baseBindMotion = handle.bindMotion.bind(handle);

  handle.availableActions = availableActions;
  handle.groundOffsetY = 0;
  handle.eyeSockets = EYE_SOCKETS;
  handle.expressionSpec = EXPRESSION_SPEC;
  handle.speciesTaxonomy = SPECIES_TAXONOMY;
  handle.animate = function animateBrownBear(t, clip = 'idle', params) {
    const resolved = clip === 'stand' ? 'roar' : clip;
    return baseAnimate(t, resolved, params);
  };
  handle.bindMotion = function bindBrownBearMotion(group, dna, instanceId) {
    const driver = baseBindMotion(group, dna, instanceId);
    const baseUpdate = driver.update.bind(driver);
    driver.update = function updateBrownBear(t, clip = 'idle', params) {
      const resolved = clip === 'stand' ? 'roar' : clip;
      return baseUpdate(t, resolved, params);
    };
    return driver;
  };
  return handle;
}

export function buildVisual(ctx = {}) {
  const hinge = [0, 47, 53];
  const mouth = oralSculpt(headProfile, {
    hinge,
    lip: (z) => Math.round(48.0 - Math.max(0, z - 53) * 0.08),
    tip: 72,
    baleen: false,
    skin: shadeBearHead,
    gum: PALETTE.gum,
    palate: PALETTE.palate,
    tongue: PALETTE.tongue,
  });

  const model = rig(ITEM_ID, VOXEL_SIZE_M, 'quadruped', ctx, {
    oral: mouth.meta,
    lodStep: 2,
    motionProfile,
    motionFit,
    availableActions: RIG_DECLARED_ACTIONS,
  });
  const { part, eyeBox } = createEyeSculptor(model);

  // 1. Heavy Hindquarters / Pelvis (main translating root child)
  part('pelvis', 'root', [0, 42, -16], [-21, 17, -38], [21, 63, 7], (draw) => {
    draw.loft(trunkProfile, -36, 2, shadeBearFur);
    const [cyP, rxP, ryP] = trunkProfile(2);
    for (const [dz, sc] of [[1, 0.84], [2, 0.62], [3, 0.36]]) {
      const zc = 2 + dz;
      draw.loft(() => [cyP, Math.max(1, rxP * sc), Math.max(1, ryP * sc)], zc, zc, shadeBearFur);
    }
    for (const s of [-1, 1]) {
      __w17cSweep(draw.point, 
        [
          [s * 10.5, 40.0, -20.0, 8.6],
          [s * 14.0, 36.5, -20.0, 7.2],
        ],
        PALETTE.furCinnamon,
      );
    }
  });

  // 2. Massive Barrel Torso with Muscular Grizzly Shoulder Hump (~1.30m)
  const torsoPlug = loftSocketPlug(trunkProfile, -2, -1, 0.24, 2);
  part('torso', 'pelvis', [0, 43, -2], [-22, 17, -14], [22, 69, 40], (draw) => {
    draw.loft(trunkProfile, -2, 38, shadeBearFur);
    torsoPlug.draw(draw.loft, PALETTE.furDeep);
    // Broad muscular grizzly shoulder hump smoothly blended with silver-frosted guard hairs
    __w17cSweep(draw.point, 
      [
        [0, 55.0, 6.0, 9.0],
        [0, 58.2, 16.5, 9.4],
        [0, 56.2, 26.0, 7.8],
      ],
      (x, y, z) => {
        const n = furHash(x + 3, y + 11, z + 29);
        return n > 0.55 ? PALETTE.furFrostTip : (n > 0.25 ? PALETTE.furGrizzle : PALETTE.furCinnamon);
      },
    );
    __w17cSweep(draw.point, 
      [
        [0, 59.8, 12.0, 4.8],
        [0, 61.2, 17.5, 5.0],
        [0, 59.6, 23.0, 4.2],
      ],
      (x, y, z) => {
        const n = furHash(x + 17, y + 7, z + 13);
        return n > 0.35 ? PALETTE.furFrostTip : PALETTE.furGrizzle;
      },
    );
    for (const s of [-1, 1]) {
      __w17cSweep(draw.point, 
        [
          [s * 11.0, 40.5, 18.0, 8.6],
          [s * 14.5, 37.0, 18.0, 7.2],
        ],
        PALETTE.furCinnamon,
      );
    }
  });

  // 3. Short Rounded Furry Bear Stub Tail
  const tailPlug = loftSocketPlug(tailProfile, -35, 1, 0.42, 2);
  part('tail_0', 'pelvis', [0, 42, -35], [-6, 36, -44], [6, 48, -30], (draw) => {
    draw.loft(tailProfile, -43, -34, shadeBearFur);
    tailPlug.draw(draw.loft, PALETTE.furDeep);
  });

  // 4. Lower Neck (`neck_0`, thick muscular ruff)
  const neck0Plug = loftSocketPlug(neckProfile, 32, -1, 0.36, 2);
  part('neck_0', 'torso', [0, 47, 32], [-14, 34, 22], [14, 62, 44], (draw) => {
    draw.loft(neckProfile, 31, 42, shadeBearFur);
    neck0Plug.draw(draw.loft, PALETTE.furDeep);
  });

  // 5. Upper Neck (`neck_1`)
  const neck1Plug = loftSocketPlug(neckProfile, 41, -1, 0.36, 2);
  part('neck_1', 'neck_0', [0, 49, 41], [-13, 36, 32], [13, 63, 54], (draw) => {
    draw.loft(neckProfile, 40, 49, shadeBearFur);
    const [cyN, rxN, ryN] = neckProfile(49);
    for (const [dz, sc] of [[1, 0.84], [2, 0.62], [3, 0.36]]) {
      const zc = 49 + dz;
      draw.loft(() => [cyN, Math.max(1, rxN * sc), Math.max(1, ryN * sc)], zc, zc, shadeBearFur);
    }
    neck1Plug.draw(draw.loft, PALETTE.furRich);
  });

  // 6. Broad Grizzly Head with Cheek Ruff, Oral Cavity, Upper Fangs, and Dark Eyes
  const headPlug = loftSocketPlug(headProfile, 47, -1, 0.44, 2);
  part('head', 'neck_1', [0, 50, 47], [-15, 38, 39], [15, 64, 75], (draw) => {
    draw.loft(headProfile, 44, 73, mouth.upper);
    headPlug.draw(draw.loft, PALETTE.furRich);
    mouth.dentition({ point: draw.point }, true);
    // Broad fluffy grizzly cheek ruffs
    __w17cSweep(draw.point, [[-10.0, 48.0, 51.0, 5.2], [10.0, 48.0, 51.0, 5.2]], PALETTE.furCinnamon);

    for (const s of [-1, 1]) {
      eyeBox(s * 8, 56, 57, s * 9, 57, 60, PALETTE.muzzleDark, 'eyelid_skin');
      eyeBox(s * 8, 53, 57, s * 9, 53, 60, PALETTE.muzzleDark, 'eyelid_skin');
      eyeBox(s * 8, 54, 58, s * 9, 55, 59, (x, y, z) => (
        y === 55 && z === 58 ? PALETTE.eyeAmber : PALETTE.eyeDark
      ), 'eye_cornea');
      draw.point(s * 9, 55, 59, PALETTE.furDeep);
    }
  });

  // 7. Articulated Lower Bear Jaw with Condyle Plug, Tongue, and Lower Fangs
  part('jaw', 'head', hinge, [-12, 38, 49], [12, 52, 74], (draw) => {
    // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
    __w17cSweep(draw.point, [[-5, 47, 53, 4], [5, 47, 53, 4]], mouth.meta.gum);
    draw.loft(headProfile, 52, 72, mouth.lower);
    mouth.dentition({ point: draw.point }, false);
  });

  // 8 & 9. Thick Rounded Bear Ears (`ear_L`, `ear_R`)
  for (const [name, s] of [['ear_L', -1], ['ear_R', 1]]) {
    const xLo = s < 0 ? -15 : 4;
    const xHi = s < 0 ? -4 : 15;
    part(name, 'head', [s * 8, 59, 49], [xLo, 56, 45], [xHi, 66, 53], (draw) => {
      __w17cSweep(draw.point, 
        [
          [s * 7.2, 58.6, 49.0, 3.0],
          [s * 9.8, 61.6, 49.0, 2.8],
          [s * 11.4, 63.0, 49.0, 2.1],
        ],
        PALETTE.furRich,
      );
      __w17cSweep(draw.point, [[s * 9.6, 61.4, 50.4, 1.5], [s * 10.6, 62.2, 50.4, 1.1]], PALETTE.earInner);
    });
  }

  // 10-15. Heavy Forelegs: Muscular Arm -> Lower Forearm (y >= 6) -> 5-Clawed Bear Paw (y = 0)
  for (const [sideTag, s] of [['FL', -1], ['FR', 1]]) {
    const cx = s * 14;
    const cz = 18;
    const upperName = `leg_${sideTag}_upper`;
    const lowerName = `leg_${sideTag}_lower`;
    const pawName = `paw_${sideTag}`;

    part(upperName, 'torso', [cx, 44, cz], [cx - 11, 20, cz - 11], [cx + 11, 55, cz + 11], (draw) => {
      __w17cSweep(draw.point, 
        [
          [cx - s * 2.0, 45.5, cz, 8.0],
          [cx - s * 0.4, 37.5, cz + 0.6, 7.2],
          [cx + s * 0.6, 29.0, cz - 0.8, 6.2],
          [cx + s * 1.0, 22.4, cz - 0.2, 5.4],
        ],
        PALETTE.furCinnamon,
      );
    });

    // Lower foreleg ends cleanly at wrist y >= 6 so distal bone never clips ground
    part(lowerName, upperName, [cx + s * 1, 22, cz], [cx - 8, 6, cz - 8], [cx + 8, 26, cz + 8], (draw) => {
      __w17cSweep(draw.point, 
        [
          [cx + s * 1.0, 24.4, cz, 5.4],
          [cx + s * 1.0, 15.0, cz + 0.3, 5.0],
          [cx + s * 1.0, 8.2, cz, 4.7],
        ],
        PALETTE.furDeep,
      );
    });

    part(pawName, lowerName, [cx + s * 1, 6, cz], [cx - 7, 0, cz - 6], [cx + 7, 11, cz + 13], (draw) => {
      sculptPlantigradePaw(draw, cx + s * 1, cz, true);
    });
  }

  // 16-21. Heavy Hindlegs: Powerful Haunch -> Plantigrade Heel (y >= 6) -> 5-Clawed Bear Paw
  for (const [sideTag, s] of [['BL', -1], ['BR', 1]]) {
    const cx = s * 14;
    const hipZ = -20;
    const hockZ = -24;
    const pawZ = -21;
    const upperName = `leg_${sideTag}_upper`;
    const lowerName = `leg_${sideTag}_lower`;
    const pawName = `paw_${sideTag}`;

    part(upperName, 'pelvis', [cx, 44, hipZ], [cx - 11, 21, hockZ - 10], [cx + 11, 55, hipZ + 11], (draw) => {
      __w17cSweep(draw.point, 
        [
          [cx - s * 2.0, 45.5, hipZ + 0.4, 8.4],
          [cx - s * 0.4, 37.5, hipZ + 1.6, 7.6],
          [cx + s * 0.6, 29.5, hipZ - 1.0, 6.4],
          [cx + s * 1.0, 23.4, hockZ, 5.4],
        ],
        PALETTE.furCinnamon,
      );
    });

    // Lower hindleg stops cleanly at ankle y >= 6 so distal bone never clips ground
    part(lowerName, upperName, [cx + s * 1, 23, hockZ], [cx - 8, 6, hockZ - 8], [cx + 8, 27, pawZ + 8], (draw) => {
      __w17cSweep(draw.point, 
        [
          [cx + s * 1.0, 25.2, hockZ + 0.5, 5.4],
          [cx + s * 1.0, 15.5, pawZ - 0.8, 5.0],
          [cx + s * 1.0, 8.2, pawZ, 4.7],
        ],
        PALETTE.furDeep,
      );
    });

    part(pawName, lowerName, [cx + s * 1, 6, pawZ], [cx - 7, 0, pawZ - 7], [cx + 7, 11, pawZ + 12], (draw) => {
      sculptPlantigradePaw(draw, cx + s * 1, pawZ, false);
    });
  }

  const handle = model.complete();
  if (ctx.scope?.onDispose) {
    const dispose = handle.dispose.bind(handle);
    const cancel = ctx.scope.onDispose(dispose);
    handle.dispose = () => {
      cancel?.();
      dispose();
    };
  }
  return wrapBearHandle(handle);
}

export function build(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.45, y: 0, z: -1.18 }),
  max: Object.freeze({ x: 0.45, y: 1.38, z: 1.18 }),
});

const DEFAULT_COLLIDER = Object.freeze({
  type: 'capsule',
  radius: 0.52,
  height: 1.36,
  center: Object.freeze({ x: 0, y: 0.68, z: 0 }),
});

export function createInstance() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ITEM_ID,
    name: '山地棕熊',
    nameEn: 'Mountain Brown Bear',
    lore: '栖息于高地针叶林与乱石山脊的魁梧山地棕熊，隆起肌肉肩峰覆满深肉桂棕与灰银霜尖护毛，五趾长弯爪跖行如山，受扰时张口咆哮立身示威。',
    icon: `icon_${ITEM_ID}`,
    tags: ['fauna', 'large_beast', 'terrestrial', 'brown_bear', 'grizzly', 'mountain'],
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    bodySizeM: 2.34,
    voxelSize: VOXEL_SIZE_M,
    habitatMedium: 'terrestrial',
    dietType: 'omnivore',
    enforcePlainNaming: true,
  });
}

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  id: ITEM_ID,
  i18nKey: `pack.fauna.${ITEM_ID}.name`,
  i18nLoreKey: `pack.fauna.${ITEM_ID}.lore`,
  name: '山地棕熊',
  nameEn: 'Mountain Brown Bear',
  lore: '栖息于高地针叶林与乱石山脊的魁梧山地棕熊，隆起肌肉肩峰覆满深肉桂棕与灰银霜尖护毛，五趾长弯爪跖行如山，受扰时张口咆哮立身示威。',
  category: 'fauna',
  domain: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'large_beast',
    'terrestrial',
    'brown_bear',
    'grizzly',
    'mountain',
    'plantigrade',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: Object.freeze([DEFAULT_COLLIDER]),
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  motionProfile,
  motionFit,
  availableActions,
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    bodySizeM: 2.34,
    withersHeightM: 1.36,
    shoulderHeightM: 1.36,
    voxelSizeMeters: VOXEL_SIZE_M,
    plainNamingVerified: true,
    animateStates: availableActions,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
  }),
  createInstance,
  buildVisual,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;
