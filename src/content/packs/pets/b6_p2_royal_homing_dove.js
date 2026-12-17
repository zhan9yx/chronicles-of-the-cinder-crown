/**
 * @file src/content/packs/pets/b6_p2_royal_homing_dove.js
 * S5 Phase 2 (Wave P2F16 / Seat neon02) standalone V3.2 companion pet module:
 * `c2_pet_royal_homing_dove` (pack_c2_pets_companions).
 *
 * Royal white homing dove companion V3.2 sculpt:
 * - Mandatory 4-segment folded wings (`wing_{L,R}_{shoulder,inner,wrist,tip}`)
 *   with snow-white layered plumage and subtle pearl-silver covert edging.
 * - Sleek curved columbid neck with soft pearlescent sheen, rounded dove head
 *   with glossy amber-rimmed eyes, waxy pale cere, and slender beak articulated
 *   via `oralSculpt` (`oral: mouth.meta`).
 * - Broad fanned snow-white tail feathers (`tail_0`), perched coral-pink avian
 *   feet (`foot_L`, `foot_R`) grounded flat at `y = 0`, and a miniature crimson
 *   band with polished gold message capsule strapped to the right tarsus.
 * - Calibrated `motionFit` (`preset: 'humanoid'`, L/R perched foot contacts),
 *   dual LOD (`LOD0` / `LOD1`), and full avian perch/flight animations.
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
import { TameablePetArchetypeBase } from '../../../registry/PolymorphicBaseClasses.js';

export const ITEM_ID = 'c2_pet_royal_homing_dove';
export const PACK_ID = 'pack_c2_pets_companions';
export const VOXEL_SIZE_M = 0.008;

export const motionProfile = Object.freeze({
  archetype: 'avian_winged',
  idle: 'preen',
  strideHz: 2.25,
  wingAsymmetry: 0.06,
  glideRatio: 0.36,
  wingLag: 0.52,
  breathHz: 0.48,
  breath: 0.004,
  sway: 0.045,
  counter: 0.065,
  curiosity: 0.24,
  tailLag: 0.34,
  crestLag: 0.16,
  windup: 0.40,
  strike: 0.18,
  recovery: 0.42,
});

export const availableActions = Object.freeze([
  'idle',
  'walk',
  'run',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'graze',
  'attack',
  'special',
  'backstep',
  'hit_flinch',
  'sleep',
  'death',
]);

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Perched avian foot pivots sit at y = 3 voxels (0.024m); toes rest flat at y = 0.
export const motionFit = Object.freeze({
  version: 1,
  preset: 'humanoid',
  contacts: Object.freeze([
    Object.freeze({
      id: 'L',
      chain: Object.freeze(['leg_L_upper', 'leg_L_lower', 'foot_L']),
      at: Object.freeze([0, -3 * VOXEL_SIZE_M, 1 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
    Object.freeze({
      id: 'R',
      chain: Object.freeze(['leg_R_upper', 'leg_R_lower', 'foot_R']),
      at: Object.freeze([0, -3 * VOXEL_SIZE_M, 1 * VOXEL_SIZE_M]),
      up: UP_VEC,
      forward: FWD_VEC,
    }),
  ]),
  anchors: Object.freeze([]),
});

const PALETTE = Object.freeze({
  plumageSnow: 0xf7f8fa,
  plumagePearl: 0xeaeef2,
  plumageSilver: 0xd5dce3,
  plumageShade: 0xbac4cf,
  neckSheen: 0xf2e9ea,
  tailShaft: 0xcbd3dc,
  wingTipPearl: 0xdfe5ec,
  cerePale: 0xe6d3cb,
  beakHorn: 0xc99c84,
  beakTip: 0x7a5b4e,
  eyeDark: 0x161414,
  eyeAmber: 0xd97724,
  footCoral: 0xd16862,
  footShade: 0xa84c48,
  clawPale: 0xd6c7b8,
  bandCrimson: 0x9e1b24,
  capsuleGold: 0xdca532,
  capsuleHi: 0xf5cc62,
  gum: 0xc97b74,
  palate: 0xda8f88,
  tongue: 0xe69c96,
});

function featherHash(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Plump streamlined columbid dove body (-Z tapered rump to +Z proud chest).
const trunkProfile = axialProfile([
  [-16, 15.6, 2.8, 2.6],
  [-12, 16.0, 5.6, 5.0],
  [-6, 16.2, 7.8, 6.8],
  [1, 16.8, 8.4, 7.6],
  [7, 17.8, 7.6, 7.2],
  [12, 19.2, 5.6, 5.4],
  [15, 20.6, 3.8, 3.8],
]);

// Graceful upright dove neck with generous rear margin for loftSocketPlug.
const neckProfile = axialProfile([
  [4, 18.0, 4.6, 4.4],
  [9, 19.8, 4.2, 4.2],
  [12, 22.4, 3.8, 3.8],
  [14, 25.0, 3.5, 3.5],
  [15, 27.2, 3.6, 3.6],
]);

// Rounded columbid head tapering smoothly into a slender beak (+Z).
const headProfile = axialProfile([
  [8, 26.2, 3.8, 3.8],
  [12, 27.2, 4.3, 4.2],
  [15, 27.6, 4.4, 4.2],
  [18, 27.0, 3.4, 3.2],
  [21, 26.2, 2.0, 1.8],
  [24, 25.8, 1.4, 1.4],
  [27, 25.5, 0.9, 1.0],
]);

function shadeDovePlumage(x, y, z, v, u) {
  const n = featherHash(x + 7, y + 17, z + 29);
  if (v > 0.50 && Math.abs(u) < 0.60) return PALETTE.plumageSnow;
  if (v < -0.52) return n > 0.50 ? PALETTE.plumageSilver : PALETTE.plumageShade;
  if (z >= 4 && v > -0.10 && n > 0.65) return PALETTE.neckSheen;
  return n > 0.52 ? PALETTE.plumageSnow : PALETTE.plumagePearl;
}

function shadeDoveNeck(x, y, z, v) {
  const n = featherHash(x + 3, y + 11, z + 19);
  if (y >= 21 && y <= 24 && n > 0.54) return PALETTE.neckSheen;
  if (v < -0.35) return PALETTE.plumageSilver;
  return n > 0.50 ? PALETTE.plumageSnow : PALETTE.plumagePearl;
}

function shadeDoveHead(x, y, z, v, u) {
  const n = featherHash(x + 5, y + 13, z + 23);
  // Pale waxy cere at the upper base of the beak
  if (z >= 19 && z <= 21 && v > 0.15) return PALETTE.cerePale;
  // Slender columbid beak
  if (z >= 20) {
    if (z >= 25) return PALETTE.beakTip;
    return PALETTE.beakHorn;
  }
  if (v > 0.45 && Math.abs(u) < 0.55) return PALETTE.plumageSnow;
  return n > 0.55 ? PALETTE.plumageSnow : PALETTE.plumagePearl;
}

function sculptFourFoldDoveWing(part, s) {
  const tag = s < 0 ? 'L' : 'R';
  const shoulder = `wing_${tag}_shoulder`;
  const inner = `wing_${tag}_inner`;
  const wrist = `wing_${tag}_wrist`;
  const tip = `wing_${tag}_tip`;

  // 1. Wing Shoulder (parented to torso, smooth snow-white shoulder curve)
  const shXLo = s < 0 ? -11 : 4;
  const shXHi = s < 0 ? -4 : 11;
  part(shoulder, 'torso', [s * 7, 18, 4], [shXLo, 13, -1], [shXHi, 23, 9], (draw) => {
    for (let z = 0; z <= 8; z++) {
      for (let y = 15; y <= 21; y++) {
        const arch = Math.max(0, 1.2 - Math.abs(y - 18) * 0.30);
        const xOut = s * Math.round(7.6 + arch);
        draw.point(xOut, y, z, y >= 20 ? PALETTE.plumageSnow : PALETTE.plumagePearl);
        draw.point(xOut - s, y, z, PALETTE.plumageSilver);
      }
    }
  });

  // 2. Wing Inner (layered snow-white coverts with delicate pearl-silver feather bar)
  const inXLo = s < 0 ? -12 : 5;
  const inXHi = s < 0 ? -5 : 12;
  part(inner, shoulder, [s * 8, 18, 0], [inXLo, 13, -9], [inXHi, 23, 2], (draw) => {
    for (let z = -8; z <= 1; z++) {
      for (let y = 15; y <= 21; y++) {
        const arch = Math.max(0, 1.3 - Math.abs(y - 18) * 0.28);
        const xOut = s * Math.round(7.8 + arch);
        let col = PALETTE.plumageSnow;
        if (z === -5 || z === -2) col = PALETTE.plumageSilver;
        else if (y <= 16) col = PALETTE.plumagePearl;
        draw.point(xOut, y, z, col);
        draw.point(xOut - s, y, z, PALETTE.plumageSilver);
      }
    }
  });

  // 3. Wing Wrist (sleek tapering secondary overlap hugging the flank)
  const wrXLo = s < 0 ? -10 : 4;
  const wrXHi = s < 0 ? -4 : 10;
  part(wrist, inner, [s * 7, 17, -8], [wrXLo, 13, -15], [wrXHi, 21, -6], (draw) => {
    for (let z = -14; z <= -7; z++) {
      const t = (-7 - z) / 7;
      const yMin = Math.round(14 + t * 2);
      const yMax = Math.round(20 - t * 1.4);
      const xOut = s * Math.round(7.5 - t * 1.8);
      for (let y = yMin; y <= yMax; y++) {
        draw.point(xOut, y, z, y === yMin ? PALETTE.plumageSilver : PALETTE.plumageSnow);
        draw.point(xOut - s, y, z, PALETTE.wingTipPearl);
      }
    }
  });

  // 4. Wing Tip (crossed tapering white primary flight feathers over the tail base)
  const tpXLo = s < 0 ? -8 : 2;
  const tpXHi = s < 0 ? -2 : 8;
  part(tip, wrist, [s * 5, 17, -14], [tpXLo, 14, -22], [tpXHi, 20, -12], (draw) => {
    draw.rod(
      [
        [s * 5.6, 17.2, -13.5, 1.6],
        [s * 4.2, 16.8, -17.2, 1.3],
        [s * 2.6, 16.4, -20.8, 0.9],
      ],
      PALETTE.wingTipPearl,
    );
  });
}

function sculptPerchedAvianFoot(draw, cx, cz) {
  // Ankle at y = 3 descending cleanly into three forward toes + rear hallux flat at y = 0
  draw.rod(
    [
      [cx, 3.6, cz, 1.1],
      [cx, 1.0, cz + 0.4, 1.1],
    ],
    PALETTE.footCoral,
  );
  // Three splayed forward toes resting flat at y = 0
  for (const [dxEnd, dzEnd] of [[-2, 4], [0, 5], [2, 4]]) {
    for (let k = 0; k <= 4; k++) {
      const t = k / 4;
      const px = Math.round(cx + dxEnd * t);
      const pz = Math.round(cz + dzEnd * t);
      draw.point(px, 0, pz, k === 4 ? PALETTE.clawPale : PALETTE.footCoral);
    }
  }
  // Rear grasping hallux toe
  draw.point(cx, 0, cz - 1, PALETTE.footShade);
  draw.point(cx, 0, cz - 2, PALETTE.footCoral);
  draw.point(cx, 0, cz - 3, PALETTE.clawPale);
}

export function buildVisual(ctx = {}) {
  const hinge = [0, 26, 20];
  const mouth = oralSculpt(headProfile, {
    hinge,
    lip: (z) => Math.round(25.8 - Math.max(0, z - 20) * 0.06),
    tip: 26,
    baleen: false,
    skin: shadeDoveHead,
    gum: PALETTE.gum,
    palate: PALETTE.palate,
    tongue: PALETTE.tongue,
  });

  const model = rig(ITEM_ID, VOXEL_SIZE_M, 'avian', ctx, {
    oral: mouth.meta,
    lodStep: 2,
    motionProfile,
    motionFit,
    availableActions,
  });
  const part = sculptor(model);

  // 1. Streamlined Rear Body / Pelvis
  part('pelvis', 'root', [0, 16, -6], [-10, 9, -18], [10, 25, 4], (draw) => {
    draw.loft(trunkProfile, -16, 2, shadeDovePlumage);
  });

  // 2. Proud Rounded Dove Torso & Chest
  const torsoPlug = loftSocketPlug(trunkProfile, -2, -1, 0.26, 2);
  part('torso', 'pelvis', [0, 17, -2], [-10, 9, -9], [10, 26, 17], (draw) => {
    draw.loft(trunkProfile, -2, 15, shadeDovePlumage);
    torsoPlug.draw(draw.loft, PALETTE.plumageSilver);
  });

  // 3. Broad Fanned Snow-White Tail Feathers (`tail_0`)
  part('tail_0', 'pelvis', [0, 16, -15], [-9, 11, -29], [9, 20, -13], (draw) => {
    for (let z = -27; z <= -14; z++) {
      const t = (-14 - z) / 13;
      const halfW = Math.round(2.4 + t * 5.2);
      const yMid = Math.round(15.6 - t * 2.2);
      for (let x = -halfW; x <= halfW; x++) {
        const isShaft = Math.abs(x) % 2 === 0;
        const col = isShaft ? PALETTE.plumageSnow : PALETTE.tailShaft;
        draw.point(x, yMid, z, col);
        if (Math.abs(x) < halfW) {
          draw.point(x, yMid + 1, z, PALETTE.plumageSnow);
        }
      }
    }
  });

  // 4. Lower Neck (`neck_0`)
  const neck0Plug = loftSocketPlug(neckProfile, 10, -1, 0.36, 2);
  part('neck_0', 'torso', [0, 20, 10], [-6, 15, 5], [6, 26, 16], (draw) => {
    draw.loft(neckProfile, 8, 13, shadeDoveNeck);
    neck0Plug.draw(draw.loft, PALETTE.plumageSilver);
  });

  // 5. Upper Neck (`neck_1`)
  const neck1Plug = loftSocketPlug(neckProfile, 13, -1, 0.36, 2);
  part('neck_1', 'neck_0', [0, 24, 13], [-5, 20, 9], [5, 30, 18], (draw) => {
    draw.loft(neckProfile, 12, 15, shadeDoveNeck);
    neck1Plug.draw(draw.loft, PALETTE.plumagePearl);
  });

  // 6. Rounded Dove Head + Slender Upper Beak + Glossy Amber-Rimmed Eyes
  const headPlug = loftSocketPlug(headProfile, 14, -1, 0.40, 2);
  part('head', 'neck_1', [0, 27, 14], [-6, 22, 9], [6, 33, 29], (draw) => {
    draw.loft(headProfile, 11, 27, mouth.upper);
    headPlug.draw(draw.loft, PALETTE.plumagePearl);
    for (const s of [-1, 1]) {
      draw.point(s * 4, 28, 16, PALETTE.eyeDark);
      draw.point(s * 4, 28, 17, PALETTE.eyeDark);
      draw.point(s * 4, 29, 16, PALETTE.eyeAmber);
    }
  });

  // 7. Articulated Lower Slender Beak (`jaw`) with Condyle Plug and Tongue
  part('jaw', 'head', hinge, [-4, 23, 18], [4, 27, 28], (draw) => {
    mouth.condyle({ rod: draw.rod });
    draw.loft(headProfile, 19, 26, mouth.lower);
  });

  // 8-15. Mandatory 4-Segment Folded Wings on Left and Right Sides
  sculptFourFoldDoveWing(part, -1);
  sculptFourFoldDoveWing(part, 1);

  // 16-21. Perched Avian Legs & Feet with Royal Gold/Crimson Message Capsule on Right Tarsus
  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    const cx = s * 3;
    const hipZ = -1;
    const kneeZ = -3;
    const footZ = 0;
    const upperName = `leg_${tag}_upper`;
    const lowerName = `leg_${tag}_lower`;
    const footName = `foot_${tag}`;

    part(upperName, 'pelvis', [cx, 12, hipZ], [cx - 3, 7, kneeZ - 2], [cx + 3, 15, hipZ + 3], (draw) => {
      draw.rod(
        [
          [cx, 13.4, hipZ, 2.2],
          [cx, 10.6, hipZ - 1.0, 1.7],
          [cx, 8.4, kneeZ, 1.3],
        ],
        PALETTE.plumagePearl,
      );
    });

    // Lower coral tarsus slopes forward cleanly above ankle y >= 4; right leg carries royal message capsule
    part(lowerName, upperName, [cx, 8, kneeZ], [cx - 3, 4, kneeZ - 2], [cx + 3, 10, footZ + 3], (draw) => {
      draw.rod(
        [
          [cx, 8.6, kneeZ, 1.1],
          [cx, 6.4, (kneeZ + footZ) * 0.5, 1.0],
          [cx, 4.6, footZ - 0.5, 1.0],
        ],
        PALETTE.footCoral,
      );
      if (tag === 'R') {
        // Subtle crimson strap band + miniature polished gold message capsule on outer right tarsus
        draw.point(cx, 6, -1, PALETTE.bandCrimson);
        draw.point(cx, 7, -2, PALETTE.bandCrimson);
        draw.point(cx + 1, 6, -1, PALETTE.capsuleGold);
        draw.point(cx + 1, 7, -1, PALETTE.capsuleHi);
        draw.point(cx + 1, 5, -1, PALETTE.capsuleGold);
        draw.point(cx + 1, 6, -2, PALETTE.bandCrimson);
      }
    });

    part(footName, lowerName, [cx, 3, footZ], [cx - 3, 0, footZ - 4], [cx + 3, 5, footZ + 6], (draw) => {
      sculptPerchedAvianFoot(draw, cx, footZ);
    });
  }

  const handle = model.complete();
  handle.availableActions = availableActions;
  handle.groundOffsetY = 0;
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

export function build(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.11, y: 0, z: -0.24 }),
  max: Object.freeze({ x: 0.11, y: 0.28, z: 0.24 }),
});

const DEFAULT_COLLIDER = Object.freeze({
  type: 'capsule',
  radius: 0.12,
  height: 0.28,
  center: Object.freeze({ x: 0, y: 0.14, z: 0 }),
});

export function createInstance() {
  return new TameablePetArchetypeBase({
    id: ITEM_ID,
    name: '白羽皇家传书鸽',
    nameEn: 'Royal Homing Dove',
    lore: '晨星王室驿馆与钟楼驯育的雪白传书鸽，层叠珠白羽翼优雅收拢，扇形尾羽轻盈灵动，右足系着深红细带与精致鎏金密信匣，擅长长途传讯与营地守夜警戒。',
    icon: `icon_${ITEM_ID}`,
    tags: ['pet', 'avian', 'dove', 'homing_dove', 'royal', 'night_camp_bark_watch'],
    rigCategory: 'avian',
    sizeTier: 'tiny_critter',
    bodySizeM: 0.36,
    voxelSize: VOXEL_SIZE_M,
    habitatMedium: 'arboreal_avian',
    dietType: 'herbivore',
    enforcePlainNaming: true,
  });
}

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  id: ITEM_ID,
  i18nKey: `pack.pets.${ITEM_ID}.name`,
  i18nLoreKey: `pack.pets.${ITEM_ID}.lore`,
  name: '白羽皇家传书鸽',
  nameEn: 'Royal Homing Dove',
  lore: '晨星王室驿馆与钟楼驯育的雪白传书鸽，层叠珠白羽翼优雅收拢，扇形尾羽轻盈灵动，右足系着深红细带与精致鎏金密信匣，擅长长途传讯与营地守夜警戒。',
  category: 'pet',
  domain: 'pets',
  baseClass: 'TameablePetArchetypeBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'pet',
    'avian',
    'dove',
    'homing_dove',
    'royal',
    'night_camp_bark_watch',
    'perch_glide_hop',
  ]),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: Object.freeze([DEFAULT_COLLIDER]),
  motionProfile,
  motionFit,
  availableActions,
  creatureMeta: Object.freeze({
    rigCategory: 'avian',
    sizeTier: 'tiny_critter',
    bodySizeM: 0.36,
    withersHeightM: 0.26,
    shoulderHeightM: 0.26,
    voxelSizeMeters: VOXEL_SIZE_M,
    plainNamingVerified: true,
    animateStates: availableActions,
  }),
  createInstance,
  buildVisual,
  build,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;
