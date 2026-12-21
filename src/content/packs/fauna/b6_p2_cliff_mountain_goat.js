/**
 * @file src/content/packs/fauna/b6_p2_cliff_mountain_goat.js
 * S5 Phase 2 (Wave P2F11 / Seat neon02) standalone V3.2 fauna module:
 * `c5_fau_cliff_mountain_goat` (pack_c2_fauna_natural_wildlife).
 *
 * Agile alpine cliff-climbing mountain goat V3.2 sculpt:
 * - Fluffy snow-white and frost-cream thick winter fleece cape over an arched
 *   muscular shoulder hump, shaggy leg pantaloons with subtle rock-gray lower
 *   limb shading, iconic long goat beard beneath the jaw, backward-curving
 *   ringed jet-black rock horns (`horn_L`, `horn_R`), alert alpine ears
 *   (`ear_L`, `ear_R`), nimble black cloven climbing hooves (`hoof_{FL,FR,BL,BR}`),
 *   and perky upturned short tail (`tail_0`).
 * - Grazing muzzle via `oralSculpt` (`oral: mouth.meta`), `motionFit`
 *   (`preset: 'ungulate'`, four hoof contacts), and full action support
 *   including `idle / walk / run / graze / attack / headbutt / special`.
 */

import { rig } from '../../../core/VoxelV3RigKernel.js';
import { axialProfile, loftSocketPlug, sculptor } from '../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../core/creature_motion/OralSculpt.js';
import { MASTER } from '../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import { NaturalFaunaSizeTierArchetypeBase } from '../../../registry/PolymorphicBaseClasses.js';
import { createDefaultHumanoidExpressionSpec } from '../shared/FacialExpressionContract.js';

export const ITEM_ID = 'c5_fau_cliff_mountain_goat';
export const PACK_ID = 'pack_c2_fauna_natural_wildlife';
export const VOXEL_SIZE_M = 0.015;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: 0.35,
  nightGlow: 0.12,
  moodTint: 'warm_amber',
  nearLodMode: 'option_2',
  farLodMode: 'option_1',
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});
export const eyeProfile = EYE_PROFILE;

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'horse_cattle_swine',
  archetype: 'ungulate_quadruped',
  intelligenceTier: 'Low',
  dignityTier: 'SkittishPrey',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EXPRESSION_SPEC = createDefaultHumanoidExpressionSpec({
  voxelSizeMeters: 0.015,
  speciesRigTarget: 'caprine_ungulate',
  speciesClade: 'horse_cattle_swine',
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
      lashHex: '#221d1a',
      eyelidHex: '#d8d4cc',
      lashStyle: 'straight_wing',
    },
    brows: {
      bone: 'head',
      restOffset: { raiseV: 0, tiltDeg: 0 },
      parts: [
        { id: 'brow_L', side: 'L', bone: 'head', widthV: 3, thicknessV: 1, reliefZ: 0, hex: '#d8d4cc' },
        { id: 'brow_R', side: 'R', bone: 'head', widthV: 3, thicknessV: 1, reliefZ: 0, hex: '#d8d4cc' },
      ],
    },
    mouth: {
      bone: 'jaw',
      defaultPose: 'neutral',
      lipHex: '#5c3c34',
      backingHex: '#241414',
      preserveMustache: false,
    },
    overlays: {
      cheekFlush01: 0.0,
      cheekBounds: null,
      eyeGlow01: 0.12,
      eyeGlowHex: '#c49c36',
    },
  },
});
export const expressionSpec = EXPRESSION_SPEC;

export const motionProfile = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'ungulate',
  bendSign: -1,
  idle: 'graze',
  strideHz: 1.52,
  breathHz: 0.34,
  breath: 0.010,
  sway: 0.050,
  counter: 0.082,
  curiosity: 0.16,
  tailLag: 0.36,
  crestLag: 0.20,
  windup: 0.46,
  strike: 0.20,
  recovery: 0.48,
  intelligenceTier: 'Low',
  speciesTaxonomy: SPECIES_TAXONOMY,
  attackStyle: 'horn_butt',
  emergentActions: Object.freeze(['ruminate_cud', 'hoof_paw_ground', 'tail_swish', 'doze', 'sleep', 'flee_panic']),
  eyeProfile: EYE_PROFILE,
  expressionSpec: EXPRESSION_SPEC,
});

// Actions validated by CreatureActions.actionNames; `headbutt` is exposed via wrapper.
const RIG_DECLARED_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'graze',
  'attack',
  'special',
  'backstep',
  'attack_charge',
  'attack_stomp',
  'attack_bite',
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
  'graze',
  'attack',
  'headbutt',
  'special',
  'backstep',
  'attack_charge',
  'attack_stomp',
  'attack_bite',
  'hit_flinch',
  'stagger',
  'roar',
  'sleep',
  'death',
]);

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Agile cloven climbing hoof pivots sit at y = 6 voxels (0.090m); soles rest flat at y = 0.
export const motionFit = Object.freeze({
  version: 1,
  preset: 'ungulate',
  contacts: Object.freeze([
    Object.freeze({
      id: 'FL',
      chain: Object.freeze(['leg_FL_upper', 'leg_FL_lower', 'hoof_FL']),
      at: Object.freeze([0, -6 * VOXEL_SIZE_M, 1 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'FR',
      chain: Object.freeze(['leg_FR_upper', 'leg_FR_lower', 'hoof_FR']),
      at: Object.freeze([0, -6 * VOXEL_SIZE_M, 1 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BL',
      chain: Object.freeze(['leg_BL_upper', 'leg_BL_lower', 'hoof_BL']),
      at: Object.freeze([0, -6 * VOXEL_SIZE_M, 1 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'BR',
      chain: Object.freeze(['leg_BR_upper', 'leg_BR_lower', 'hoof_BR']),
      at: Object.freeze([0, -6 * VOXEL_SIZE_M, 1 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([]),
});

const PALETTE = Object.freeze({
  coatSnow: 0xf0eee8,
  coatCream: 0xe3dfd4,
  coatShag: 0xd6d1c4,
  coatShadow: 0xbdb9ae,
  rockLight: 0x9c9d9e,
  rockGray: 0x7a7d82,
  rockDark: 0x5c6066,
  beardCream: 0xe6e1d3,
  beardTip: 0xc9c3b4,
  faceWhite: 0xedeae2,
  muzzleDark: 0x2d2e30,
  noseBlack: 0x1a1b1d,
  eyeAmber: 0xb88c32,
  eyePupil: 0x151412,
  earInner: 0xc4b0a8,
  hornBlack: 0x1f2023,
  hornRidge: 0x3b3e44,
  hornTip: 0x121315,
  hoofBlack: 0x1a1c1f,
  hoofRim: 0x34383e,
  gum: 0x995a62,
  palate: 0xad6b73,
  tongue: 0xc97b84,
});

function fleeceHash(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Compact alpine mountain goat trunk with arched muscular shoulder hump and shaggy winter fleece.
const trunkProfile = axialProfile([
  [-29, 43.0, 4.4, 4.4],
  [-25, 44.4, 8.8, 8.8],
  [-18, 45.2, 11.4, 11.6],
  [-9, 45.0, 11.8, 12.2],
  [0, 45.8, 12.2, 12.8],
  [9, 47.6, 12.8, 13.8],
  [17, 49.4, 12.6, 14.4],
  [24, 48.4, 10.6, 12.6],
  [29, 46.8, 8.2, 10.2],
  [33, 45.6, 6.6, 8.4],
]);

// Strong ascending alpine neck with generous rear margin for loftSocketPlug.
const neckProfile = axialProfile([
  [14, 46.2, 8.2, 9.6],
  [21, 47.0, 7.8, 9.2],
  [28, 48.2, 7.2, 8.6],
  [34, 49.8, 6.6, 7.8],
  [39, 51.4, 6.0, 7.0],
  [44, 52.6, 5.6, 6.4],
]);

// Slender noble goat skull tapering to dark grazing muzzle (+Z).
const headProfile = axialProfile([
  [28, 50.8, 6.0, 6.4],
  [35, 51.4, 6.2, 6.6],
  [40, 52.0, 6.8, 7.0],
  [45, 51.2, 6.2, 6.4],
  [50, 49.4, 4.8, 5.2],
  [55, 47.8, 3.8, 4.2],
  [59, 46.8, 3.2, 3.4],
  [62, 46.4, 2.4, 2.5],
]);

function shadeGoatFleece(x, y, z, v, u) {
  const n = fleeceHash(x + 9, y + 17, z + 29);
  // Subtle shaggy underside shadow in warm frost-cream / rock-tinted gray
  if (v < -0.58) return n > 0.50 ? PALETTE.coatShadow : PALETTE.coatShag;
  if (v < -0.32) return n > 0.55 ? PALETTE.coatShag : PALETTE.coatCream;
  if (v > 0.50 && Math.abs(u) < 0.55) {
    return n > 0.42 ? PALETTE.coatSnow : PALETTE.coatCream;
  }
  if (n > 0.68) return PALETTE.coatSnow;
  if (n < 0.24) return PALETTE.coatShag;
  return PALETTE.coatCream;
}

function shadeGoatHead(x, y, z, v, u) {
  const n = fleeceHash(x + 5, y + 11, z + 23);
  if (z >= 60) return PALETTE.noseBlack;
  if (z >= 56 && v < 0.20) return PALETTE.muzzleDark;
  if (v > 0.45 && Math.abs(u) < 0.40) return PALETTE.coatSnow;
  return n > 0.58 ? PALETTE.faceWhite : PALETTE.coatCream;
}

function shadeGoatShin(x, y, z) {
  const n = fleeceHash(x + 3, y + 13, z + 17);
  // Lower legs transition into subtle rock-gray shading toward the black hooves
  if (y <= 14) return n > 0.55 ? PALETTE.rockDark : PALETTE.rockGray;
  if (y <= 21) return n > 0.52 ? PALETTE.rockGray : PALETTE.rockLight;
  if (y <= 26 && n > 0.46) return PALETTE.coatShadow;
  return n > 0.55 ? PALETTE.coatCream : PALETTE.coatShag;
}

function sculptLowerGoatLeg(draw, x0, y0, z0, x1, y1, z1, r0, r1) {
  const steps = 16;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const cx = x0 + (x1 - x0) * t;
    const cy = y0 + (y1 - y0) * t;
    const cz = z0 + (z1 - z0) * t;
    const r = r0 + (r1 - r0) * t;
    const ir = Math.ceil(r);
    for (let dx = -ir; dx <= ir; dx++) {
      for (let dz = -ir; dz <= ir; dz++) {
        if (dx * dx + dz * dz <= r * r) {
          const px = Math.round(cx + dx);
          const py = Math.round(cy);
          const pz = Math.round(cz + dz);
          draw.point(px, py, pz, shadeGoatShin(px, py, pz));
        }
      }
    }
  }
}

function sculptClimbingHoof(draw, cx, cz) {
  // Agile rock-gray pastern descending from ankle pivot y = 6 into black cloven hoof
  sculptLowerGoatLeg(draw, cx, 7.2, cz, cx, 4.0, cz + 0.4, 2.5, 2.6);
  // Twin splayed black cloven climbing toes resting flat at y = 0..3
  for (const toeSide of [-1, 1]) {
    for (let y = 0; y <= 3; y++) {
      const xStart = toeSide < 0 ? -3 : 1;
      const xEnd = toeSide < 0 ? -1 : 3;
      const zMin = y === 0 ? -2 : -2;
      const zMax = y <= 1 ? 4 : 3;
      for (let dx = xStart; dx <= xEnd; dx++) {
        for (let dz = zMin; dz <= zMax; dz++) {
          if (Math.abs(dx) === 3 && (dz === zMin || dz === zMax)) continue;
          const c = y === 3 ? PALETTE.rockDark : y === 0 ? PALETTE.hoofBlack : PALETTE.hoofRim;
          draw.point(cx + dx, y, cz + dz, c);
        }
      }
    }
  }
  // Heel bridge behind cleft and small climbing dewclaws
  for (let y = 1; y <= 3; y++) {
    draw.point(cx, y, cz - 2, PALETTE.hoofBlack);
    draw.point(cx, y, cz - 1, PALETTE.hoofBlack);
  }
  for (const s of [-1, 1]) {
    draw.point(cx + s, 4, cz - 2, PALETTE.hoofBlack);
  }
}

function sculptAlpineHorn(draw, s) {
  // Jet-black alpine goat horns curving smoothly upward and backward with annular ridges
  const pts = [
    [s * 3.0, 57.2, 42.0, 1.9],
    [s * 4.0, 61.2, 40.6, 1.7],
    [s * 5.2, 65.2, 38.4, 1.5],
    [s * 6.2, 68.6, 35.6, 1.25],
    [s * 6.8, 70.8, 32.4, 0.95],
    [s * 7.0, 71.4, 29.2, 0.65],
  ];
  const segs = 6;
  let ringIdx = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    for (let k = 0; k < segs; k++) {
      const t = k / segs;
      const x = a[0] + (b[0] - a[0]) * t;
      const y = a[1] + (b[1] - a[1]) * t;
      const z = a[2] + (b[2] - a[2]) * t;
      const baseR = a[3] + (b[3] - a[3]) * t;
      const isRidge = i < 4 && ringIdx % 3 === 0;
      const r = baseR + (isRidge ? 0.24 : 0);
      const color = i >= 4 ? PALETTE.hornTip : isRidge ? PALETTE.hornRidge : PALETTE.hornBlack;
      const ir = Math.ceil(r);
      for (let dx = -ir; dx <= ir; dx++) {
        for (let dy = -ir; dy <= ir; dy++) {
          for (let dz = -ir; dz <= ir; dz++) {
            if (dx * dx + dy * dy + dz * dz <= r * r) {
              draw.point(Math.round(x + dx), Math.round(y + dy), Math.round(z + dz), color);
            }
          }
        }
      }
      ringIdx++;
    }
  }
}

function wrapGoatHandle(handle) {
  const baseAnimate = handle.animate.bind(handle);
  const baseBindMotion = handle.bindMotion.bind(handle);

  function applyHeadbuttOverlay(joints, t) {
    if (!joints) return;
    const strike = Math.sin(Math.min(1, (t % 1) * 1.6) * Math.PI);
    if (joints.neck_0) joints.neck_0.rotation.x += 0.24 * strike;
    if (joints.neck_1) joints.neck_1.rotation.x += 0.26 * strike;
    if (joints.head) joints.head.rotation.x += 0.34 * strike;
  }

  handle.availableActions = availableActions;
  handle.groundOffsetY = 0;
  handle.animate = function animateMountainGoat(t, clip = 'idle', params) {
    if (clip === 'headbutt') {
      const res = baseAnimate(t, 'attack_charge', params);
      applyHeadbuttOverlay(handle.joints, t);
      return res;
    }
    return baseAnimate(t, clip, params);
  };
  handle.bindMotion = function bindMountainGoatMotion(group, dna, instanceId) {
    const driver = baseBindMotion(group, dna, instanceId);
    const baseUpdate = driver.update.bind(driver);
    driver.update = function updateMountainGoat(t, clip = 'idle', params) {
      if (clip === 'headbutt') {
        const res = baseUpdate(t, 'attack_charge', params);
        applyHeadbuttOverlay(driver.handle?.joints, t);
        return res;
      }
      return baseUpdate(t, clip, params);
    };
    return driver;
  };
  return handle;
}

export function buildVisual(ctx = {}) {
  const hinge = [0, 47, 46];
  const mouth = oralSculpt(headProfile, {
    hinge,
    lip: (z) => Math.round(47.8 - Math.max(0, z - 46) * 0.10),
    tip: 61,
    baleen: false,
    skin: shadeGoatHead,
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
  const part = sculptor(model);
  const partEye = (name, parent, pivot, lo, hi, fn) =>
    model.bone(name, parent, pivot, lo.map((n, i) => hi[i] - n + 1), pivot.map((v, i) => v - lo[i]), (g) => {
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

  // 1. Fluffy Hindquarters / Pelvis
  part('pelvis', 'root', [0, 44, -14], [-15, 28, -32], [15, 62, 4], (draw) => {
    draw.loft(trunkProfile, -29, 2, shadeGoatFleece);
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 7.5, 43.0, -17.0, 5.4],
          [s * 9.5, 39.0, -17.0, 4.6],
        ],
        PALETTE.coatCream,
      );
    }
  });

  // 2. Arched Muscular Torso with Fluffy Snow-White Winter Cape & Shaggy Chest Skirt
  const torsoPlug = loftSocketPlug(trunkProfile, -2, -1, 0.24, 2);
  part('torso', 'pelvis', [0, 45, -2], [-16, 26, -12], [16, 68, 35], (draw) => {
    draw.loft(trunkProfile, -2, 33, shadeGoatFleece);
    torsoPlug.draw(draw.loft, PALETTE.coatShadow);
    // Iconic arched alpine mountain goat shoulder hump with shaggy snow-white ridge
    draw.rod(
      [
        [0, 58.2, 8.0, 5.4],
        [0, 61.4, 16.0, 5.8],
        [0, 58.8, 23.0, 4.8],
      ],
      PALETTE.coatSnow,
    );
    draw.rod(
      [
        [0, 63.4, 13.0, 3.0],
        [0, 64.2, 17.5, 3.2],
        [0, 62.2, 21.5, 2.6],
      ],
      PALETTE.coatSnow,
    );
    // Shaggy hanging winter fleece chest/belly fringe
    draw.rod(
      [
        [0, 34.0, 10.0, 4.2],
        [0, 32.8, 19.0, 4.6],
        [0, 34.2, 27.0, 4.0],
      ],
      PALETTE.coatCream,
    );
    for (const s of [-1, 1]) {
      draw.rod(
        [
          [s * 7.8, 44.0, 15.0, 5.6],
          [s * 9.8, 40.0, 15.0, 4.8],
        ],
        PALETTE.coatSnow,
      );
    }
  });

  // 3. Perky Upturned Short Fluffy Tail (`tail_0`)
  part('tail_0', 'pelvis', [0, 45, -28], [-4, 42, -35], [4, 53, -26], (draw) => {
    draw.rod(
      [
        [0, 45.2, -28.0, 2.4],
        [0, 47.6, -31.0, 2.2],
        [0, 50.2, -32.8, 1.8],
        [0, 51.6, -33.2, 1.1],
      ],
      PALETTE.coatSnow,
    );
  });

  // 4. Lower Neck (`neck_0`, thick fluffy winter mane)
  const neck0Plug = loftSocketPlug(neckProfile, 28, -1, 0.36, 2);
  part('neck_0', 'torso', [0, 48, 28], [-10, 35, 20], [10, 62, 38], (draw) => {
    draw.loft(neckProfile, 26, 36, shadeGoatFleece);
    neck0Plug.draw(draw.loft, PALETTE.coatShadow);
    // Shaggy throat ruff
    draw.rod([[0, 39.5, 28.0, 3.2], [0, 40.5, 34.5, 2.8]], PALETTE.coatCream);
  });

  // 5. Upper Neck (`neck_1`)
  const neck1Plug = loftSocketPlug(neckProfile, 35, -1, 0.36, 2);
  part('neck_1', 'neck_0', [0, 50, 35], [-9, 40, 28], [9, 63, 46], (draw) => {
    draw.loft(neckProfile, 34, 44, shadeGoatFleece);
    neck1Plug.draw(draw.loft, PALETTE.coatCream);
  });

  // 6. Noble Alpine Goat Head with Grazing Muzzle and Amber Goat Eyes
  const headPlug = loftSocketPlug(headProfile, 40, -1, 0.42, 2);
  partEye('head', 'neck_1', [0, 52, 40], [-11, 41, 27], [11, 74, 64], (draw, setMat) => {
    const isOralGoat = (c) => c === PALETTE.gum || c === PALETTE.palate || c === PALETTE.tongue || c === mouth.meta.throat;
    draw.loft(headProfile, 37, 62, (x, y, z, v, u, depth) => {
      const c = mouth.upper(x, y, z, v, u, depth);
      if (c == null) return null;
      if (isOralGoat(c) && (Math.abs(u) >= 0.50 || z >= 59)) return shadeGoatHead(x, y, z, v, u);
      return c;
    });
    headPlug.draw(draw.loft, PALETTE.coatCream);
    mouth.dentition({ point: draw.point }, true);
    // Rigid backward-curving jet-black alpine horns merged onto head (saves 2 draw calls -> <=24)
    sculptAlpineHorn(draw, -1);
    sculptAlpineHorn(draw, 1);
    // Horizontal-pupil amber goat eyes (semantic eyelid + cornea)
    for (const s of [-1, 1]) {
      for (let x = Math.min(s * 5, s * 6); x <= Math.max(s * 5, s * 6); x++) {
        for (let y = 51; y <= 55; y++) {
          for (let z = 46; z <= 50; z++) {
            const isCore = y >= 52 && y <= 53 && z >= 47 && z <= 49;
            if (isCore) {
              const col = (y === 53 && z === 48) ? PALETTE.eyePupil : PALETTE.eyeAmber;
              setMat(x, y, z, col, 'eye_cornea');
            } else if (y >= 54 || y === 51 || z === 46 || z === 50) {
              setMat(x, y, z, PALETTE.coatShadow, 'eyelid_skin');
            }
          }
        }
      }
    }
  });

  // 7. Articulated Lower Grazing Jaw + Iconic Long Hanging Goat Beard
  part('jaw', 'head', hinge, [-7, 32, 42], [7, 51, 62], (draw) => {
    // TMJ hinge pin across the jaw pivot (explicit bone piece; keeps the jaw seated on the skull in every pose)
    draw.rod([[-1.784, 47, 46, 1], [1.784, 47, 46, 1]], mouth.meta.gum);
    const isOralGoatJaw = (c) => c === PALETTE.gum || c === PALETTE.palate || c === PALETTE.tongue || c === mouth.meta.throat;
    draw.loft(headProfile, 45, 61, (x, y, z, v, u, depth) => {
      const lipZ = Math.round(47.8 - Math.max(0, z - 46) * 0.10);
      if (y < lipZ && (Math.abs(u) >= 0.55 || z >= 58)) return shadeGoatHead(x, y, z, v, u);
      if (z >= 53 && z <= 57 && Math.abs(x) <= 2 && y < lipZ) {
        if (Math.abs(x) <= 1) {
          if (y > lipZ - 3) return null;
          if (y === lipZ - 3) return z <= 56 ? PALETTE.tongue : shadeGoatHead(x, y, z, v, u);
          return shadeGoatHead(x, y, z, v, u);
        }
        return shadeGoatHead(x, y, z, v, u);
      }
      const c = mouth.lower(x, y, z, v, u, depth);
      if (c == null) return null;
      if (isOralGoatJaw(c) && (Math.abs(u) >= 0.50 || z >= 57)) return shadeGoatHead(x, y, z, v, u);
      return c;
    });
    for (let z = 53; z <= 56; z++) {
      const lipZ = Math.round(47.8 - Math.max(0, z - 46) * 0.10);
      for (let x = -1; x <= 1; x++) {
        draw.point(x, lipZ - 3, z, PALETTE.tongue);
        draw.point(x, lipZ - 4, z, PALETTE.coatCream);
      }
      for (const s of [-2, 2]) {
        for (let y = lipZ - 3; y <= lipZ - 1; y++) {
          draw.point(s, y, z, PALETTE.coatCream);
        }
      }
    }
    for (let z = 57; z <= 58; z++) {
      const lipZ = Math.round(47.8 - Math.max(0, z - 46) * 0.10);
      for (const s of [-2, 2]) {
        for (let y = lipZ - 3; y <= lipZ - 1; y++) {
          draw.point(s, y, z, PALETTE.coatCream);
        }
      }
      for (let x = -1; x <= 1; x++) {
        draw.point(x, lipZ - 3, z, PALETTE.coatCream);
        draw.point(x, lipZ - 4, z, PALETTE.coatCream);
      }
    }
    mouth.dentition({ point: draw.point }, false);
    // Iconic long shaggy snow-cream goat beard hanging beneath the chin
    draw.rod(
      [
        [0, 44.6, 51.0, 2.6],
        [0, 41.0, 50.6, 2.3],
        [0, 37.2, 49.8, 1.9],
        [0, 34.0, 49.0, 1.3],
      ],
      PALETTE.beardCream,
    );
    draw.rod(
      [
        [0, 36.4, 51.2, 1.2],
        [0, 33.4, 50.4, 0.9],
      ],
      PALETTE.beardTip,
    );
  });

  // 10 & 11. Alert Pointed Alpine Goat Ears (`ear_L`, `ear_R`)
  for (const [name, s] of [['ear_L', -1], ['ear_R', 1]]) {
    const xLo = s < 0 ? -14 : 4;
    const xHi = s < 0 ? -4 : 14;
    part(name, 'head', [s * 6, 55, 40], [xLo, 53, 37], [xHi, 61, 43], (draw) => {
      draw.rod(
        [
          [s * 5.8, 55.2, 40.0, 1.8],
          [s * 9.2, 57.6, 39.6, 1.9],
          [s * 12.0, 59.0, 39.2, 1.2],
        ],
        PALETTE.coatSnow,
      );
      draw.rod([[s * 8.4, 57.0, 40.8, 1.0], [s * 10.6, 58.0, 40.4, 0.8]], PALETTE.earInner);
    });
  }

  // 12-17. Nimble Forelegs: Shaggy Pantaloon Upper -> Rock-Gray Shin (y >= 7) -> Black Cloven Hoof
  for (const [sideTag, s] of [['FL', -1], ['FR', 1]]) {
    const cx = s * 9;
    const cz = 15;
    const upperName = `leg_${sideTag}_upper`;
    const lowerName = `leg_${sideTag}_lower`;
    const hoofName = `hoof_${sideTag}`;

    part(upperName, 'torso', [cx, 44, cz], [cx - 6, 22, cz - 6], [cx + 6, 51, cz + 6], (draw) => {
      draw.rod(
        [
          [cx - s * 1.2, 46.5, cz, 5.2],
          [cx, 38.0, cz + 0.4, 4.6],
          [cx, 30.0, cz - 0.2, 3.8],
          [cx, 24.0, cz, 3.1],
        ],
        PALETTE.coatCream,
      );
    });

    // Lower foreleg stops cleanly above ankle y >= 7 so distal bone never clips ground
    part(lowerName, upperName, [cx, 24, cz], [cx - 4, 7, cz - 4], [cx + 4, 26, cz + 4], (draw) => {
      sculptLowerGoatLeg(draw, cx, 25.0, cz, cx, 8.0, cz, 2.9, 2.4);
    });

    part(hoofName, lowerName, [cx, 6, cz], [cx - 5, 0, cz - 4], [cx + 5, 9, cz + 6], (draw) => {
      sculptClimbingHoof(draw, cx, cz);
    });
  }

  // 18-23. Nimble Hindlegs: Shaggy Haunch -> Rock-Gray Hock/Shin (y >= 7) -> Black Cloven Hoof
  for (const [sideTag, s] of [['BL', -1], ['BR', 1]]) {
    const cx = s * 9;
    const hipZ = -17;
    const hockZ = -21;
    const hoofZ = -18;
    const upperName = `leg_${sideTag}_upper`;
    const lowerName = `leg_${sideTag}_lower`;
    const hoofName = `hoof_${sideTag}`;

    part(upperName, 'pelvis', [cx, 44, hipZ], [cx - 6, 23, hockZ - 5], [cx + 6, 51, hipZ + 6], (draw) => {
      draw.rod(
        [
          [cx - s * 1.2, 46.5, hipZ, 5.6],
          [cx, 38.5, hipZ + 0.4, 4.8],
          [cx, 31.0, hipZ - 1.6, 3.8],
          [cx, 25.0, hockZ, 3.1],
        ],
        PALETTE.coatCream,
      );
    });

    // Lower hindleg stops cleanly above fetlock y >= 7 so distal bone never clips ground
    part(lowerName, upperName, [cx, 25, hockZ], [cx - 4, 7, hockZ - 4], [cx + 4, 27, hoofZ + 4], (draw) => {
      sculptLowerGoatLeg(draw, cx, 26.0, hockZ + 0.4, cx, 8.0, hoofZ, 2.9, 2.4);
    });

    part(hoofName, lowerName, [cx, 6, hoofZ], [cx - 5, 0, hoofZ - 4], [cx + 5, 9, hoofZ + 6], (draw) => {
      sculptClimbingHoof(draw, cx, hoofZ);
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
  return wrapGoatHandle(handle);
}

export function build(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.26, y: 0, z: -0.76 }),
  max: Object.freeze({ x: 0.26, y: 1.12, z: 0.76 }),
});

const DEFAULT_COLLIDER = Object.freeze({
  type: 'capsule',
  radius: 0.34,
  height: 1.06,
  center: Object.freeze({ x: 0, y: 0.53, z: 0 }),
});

export function createInstance() {
  return new NaturalFaunaSizeTierArchetypeBase({
    id: ITEM_ID,
    name: '悬崖山羊',
    nameEn: 'Cliff Mountain Goat',
    lore: '活跃于高寒断崖与雪线岩壁的敏捷高山偶蹄兽，蓬松雪白冬毛覆盖微拱肌肉肩背，长颌须随山风轻拂，一对后弯环棱乌黑岩角与防滑黑偶蹄助其在绝壁间稳健纵跃。',
    icon: `icon_${ITEM_ID}`,
    tags: ['fauna', 'medium_herd_predator', 'terrestrial', 'mountain_goat', 'alpine', 'ungulate'],
    rigCategory: 'quadruped',
    sizeTier: 'medium_herd_predator',
    bodySizeM: 1.48,
    voxelSize: VOXEL_SIZE_M,
    habitatMedium: 'terrestrial',
    dietType: 'herbivore',
    enforcePlainNaming: true,
  });
}

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.09, -0.015, 0.09]),
      max: Object.freeze([-0.06, 0.06, 0.165]),
    }),
    center: Object.freeze([-0.075, 0.015, 0.1275]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: 0.015,
    pupilShape: 'HorizontalRect',
    irisHex: '#c49c36',
    eyelidHex: '#d8d4cc',
    nocturnal: false,
    nearLodMode: 'option_2',
    farLodMode: 'option_1',
    corneaMaterialId: 30,
    eyelidMaterialId: 31,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.075, -0.015, 0.09]),
      max: Object.freeze([0.105, 0.06, 0.165]),
    }),
    center: Object.freeze([0.09, 0.015, 0.1275]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: 0.015,
    pupilShape: 'HorizontalRect',
    irisHex: '#c49c36',
    eyelidHex: '#d8d4cc',
    nocturnal: false,
    nearLodMode: 'option_2',
    farLodMode: 'option_1',
    corneaMaterialId: 30,
    eyelidMaterialId: 31,
  }),
]);
export const eyeSockets = EYE_SOCKETS;

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  id: ITEM_ID,
  i18nKey: `pack.fauna.${ITEM_ID}.name`,
  i18nLoreKey: `pack.fauna.${ITEM_ID}.lore`,
  name: '悬崖山羊',
  nameEn: 'Cliff Mountain Goat',
  lore: '活跃于高寒断崖与雪线岩壁的敏捷高山偶蹄兽，蓬松雪白冬毛覆盖微拱肌肉肩背，长颌须随山风轻拂，一对后弯环棱乌黑岩角与防滑黑偶蹄助其在绝壁间稳健纵跃。',
  category: 'fauna',
  domain: 'fauna',
  baseClass: 'NaturalFaunaSizeTierArchetypeBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'fauna',
    'medium_herd_predator',
    'terrestrial',
    'mountain_goat',
    'alpine',
    'ungulate',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: Object.freeze([DEFAULT_COLLIDER]),
  eyeProfile: EYE_PROFILE,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  motionProfile,
  motionFit,
  availableActions,
  creatureMeta: Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'medium_herd_predator',
    bodySizeM: 1.48,
    withersHeightM: 0.98,
    shoulderHeightM: 0.98,
    voxelSizeMeters: VOXEL_SIZE_M,
    plainNamingVerified: true,
    animateStates: availableActions,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
  }),
  createInstance,
  buildVisual,
  build,
  eyeSockets: EYE_SOCKETS,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;
