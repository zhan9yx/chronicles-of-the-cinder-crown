/**
 * @file src/content/packs/pets/wow_mounts_caravans_companions/b6_p2_ash_feather_wood_owl.js
 * S5 Phase 2 (Wave P2F17 / Seat neon02) standalone V3.2 companion avian module:
 * `c6_mnt_ash_feather_wood_owl` (pack_c6_wow_mounts_caravans_companions).
 *
 * Ash-feather woodland owl V3.2 sculpt:
 * - Mandatory 4-segment folded wings (`wing_{L,R}_{shoulder,inner,wrist,tip}`)
 *   with ash-brown mottled covert barring and soft primary flight tips.
 * - Broad rounded owl head with sculpted pale facial disc, dark facial rim,
 *   large forward-facing golden-amber eyes, expressive feathered ear tufts
 *   (`ear_L`, `ear_R`), and hooked raptor beak articulated via `oralSculpt`
 *   (`oral: mouth.meta`).
 * - Barred cream-and-umber breast, ash-mottled mantle, barred tail (`tail_0`),
 *   feathered owl legs (`leg_{L,R}_{upper,lower}`, right tarsus carrying a
 *   miniature leather-and-brass message ring), and strong curved talons
 *   (`foot_L`, `foot_R`) grounded flat at `y = 0`.
 * - Calibrated `motionFit` (`preset: 'humanoid'`, L/R talon contacts), dual
 *   LOD (`LOD0` / `LOD1`), and full perch/flight/watch animations.
 */

import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { axialProfile, loftSocketPlug, sculptor } from '../../../../core/creature_motion/AnatomyLoft.js';
import { oralSculpt } from '../../../../core/creature_motion/OralSculpt.js';
import { MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { TameablePetArchetypeBase } from '../../../../registry/PolymorphicBaseClasses.js';

export const ITEM_ID = 'c6_mnt_ash_feather_wood_owl';
export const PACK_ID = 'pack_c6_wow_mounts_caravans_companions';
export const VOXEL_SIZE_M = 0.011;

export const motionProfile = Object.freeze({
  archetype: 'avian_winged',
  idle: 'perch',
  strideHz: 1.85,
  wingAsymmetry: 0.05,
  glideRatio: 0.48,
  wingLag: 0.56,
  breathHz: 0.36,
  breath: 0.005,
  sway: 0.042,
  counter: 0.062,
  curiosity: 0.28,
  tailLag: 0.36,
  crestLag: 0.22,
  windup: 0.44,
  strike: 0.20,
  recovery: 0.46,
});

export const availableActions = Object.freeze([
  'idle',
  'walk',
  'run',
  'takeoff',
  'fly_flap',
  'fly_glide',
  'land',
  'attack',
  'attack_bite',
  'attack_wing_gust',
  'special',
  'backstep',
  'hit_flinch',
  'sleep',
  'death',
]);

const UP_VEC = Object.freeze([0, 1, 0]);
const FWD_VEC = Object.freeze([0, 0, 1]);

// Raptor talon foot pivots sit at y = 3 voxels (0.033m); talons rest flat at y = 0.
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
  ashBark: 0x6b6055,
  ashMid: 0x82766a,
  ashLight: 0xa3978a,
  ashDark: 0x463d35,
  ashDeep: 0x2f2823,
  breastCream: 0xd9cfc0,
  breastBar: 0x5c4f43,
  discCream: 0xe3dacb,
  discShade: 0xc4b8a6,
  discRim: 0x3b312a,
  tuftDark: 0x362d26,
  tuftTip: 0x52453b,
  eyeGold: 0xf2b724,
  eyeAmber: 0xd98a18,
  eyePupil: 0x121010,
  beakHorn: 0x4a423a,
  beakTip: 0x24201c,
  legFeather: 0xc9bfb0,
  toeGray: 0x73695e,
  talonDark: 0x1d1a18,
  strapLeather: 0x6b3e22,
  brassRing: 0xd4a438,
  gum: 0xa65c62,
  palate: 0xb86e74,
  tongue: 0xcc7f86,
});

function featherHash(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

// Stout perched owl trunk (-Z tapered rump to +Z rounded barred chest).
const trunkProfile = axialProfile([
  [-14, 15.6, 3.0, 2.8],
  [-10, 17.2, 6.4, 6.0],
  [-4, 19.2, 8.8, 8.6],
  [2, 21.0, 9.2, 9.2],
  [7, 22.8, 8.4, 8.6],
  [11, 24.4, 6.6, 6.8],
  [14, 25.8, 4.8, 5.0],
]);

// Short thick owl neck with generous rear margin for loftSocketPlug.
const neckProfile = axialProfile([
  [-4, 22.8, 6.4, 6.2],
  [2, 23.6, 6.4, 6.2],
  [6, 25.4, 6.2, 6.0],
  [9, 27.6, 6.0, 5.8],
  [11, 29.8, 6.0, 5.8],
]);

// Broad rounded owl skull with sculpted flat facial disc and compact hooked beak (+Z).
const headProfile = axialProfile([
  [-4, 29.0, 6.2, 6.0],
  [2, 29.6, 6.4, 6.2],
  [6, 31.2, 7.8, 7.2],
  [10, 32.0, 8.2, 7.4],
  [14, 31.6, 7.4, 6.6],
  [17, 30.4, 4.8, 4.4],
  [19, 29.4, 2.0, 2.2],
  [21, 28.4, 1.2, 1.5],
  [22, 27.6, 0.8, 1.0],
]);

function shadeOwlBody(x, y, z, v, u) {
  const n = featherHash(x + 7, y + 19, z + 31);
  // Barred cream-and-umber owl breast on front/ventral chest
  if (z >= 1 && v < 0.25) {
    const bar = (Math.floor(y * 0.9 + Math.abs(x) * 0.2) % 3) === 0;
    if (bar && n > 0.28) return PALETTE.breastBar;
    return n > 0.55 ? PALETTE.breastCream : PALETTE.ashLight;
  }
  // Ash-brown mottled bark camouflage across dorsal mantle
  if (n > 0.72) return PALETTE.ashLight;
  if (n < 0.24) return PALETTE.ashDark;
  if (v > 0.45 && Math.abs(u) < 0.50) return PALETTE.ashBark;
  return PALETTE.ashMid;
}

function shadeOwlHead(x, y, z, v, u) {
  const n = featherHash(x + 11, y + 17, z + 23);
  // Compact downward-hooked dark horn owl beak
  if (z >= 18) {
    return z >= 21 ? PALETTE.beakTip : PALETTE.beakHorn;
  }
  // Sculpted pale round facial disc on the front plane of the owl head
  if (z >= 13 && Math.abs(u) < 0.86 && v > -0.62 && v < 0.68) {
    const rDisc = Math.hypot(u * 1.05, (v - 0.05) * 1.25);
    if (rDisc > 0.74 && rDisc < 0.94) return PALETTE.discRim;
    if (rDisc <= 0.74) return n > 0.52 ? PALETTE.discCream : PALETTE.discShade;
  }
  if (n > 0.68) return PALETTE.ashLight;
  if (n < 0.25) return PALETTE.ashDark;
  return PALETTE.ashBark;
}

function sculptFourFoldOwlWing(part, s) {
  const tag = s < 0 ? 'L' : 'R';
  const shoulder = `wing_${tag}_shoulder`;
  const inner = `wing_${tag}_inner`;
  const wrist = `wing_${tag}_wrist`;
  const tip = `wing_${tag}_tip`;

  // 1. Wing Shoulder (parented to torso, broad mottled shoulder arch)
  const shXLo = s < 0 ? -12 : 5;
  const shXHi = s < 0 ? -5 : 12;
  part(shoulder, 'torso', [s * 8, 22, 3], [shXLo, 16, -2], [shXHi, 27, 8], (draw) => {
    for (let z = -1; z <= 7; z++) {
      for (let y = 17; y <= 25; y++) {
        const arch = Math.max(0, 1.4 - Math.abs(y - 21) * 0.26);
        const xOut = s * Math.round(8.4 + arch);
        const bar = ((y + z) & 3) === 0;
        draw.point(xOut, y, z, bar ? PALETTE.ashLight : PALETTE.ashBark);
        draw.point(xOut - s, y, z, PALETTE.ashDark);
      }
    }
  });

  // 2. Wing Inner (barred ash-brown secondary coverts hugging the rounded flank)
  const inXLo = s < 0 ? -13 : 6;
  const inXHi = s < 0 ? -6 : 13;
  part(inner, shoulder, [s * 9, 21, -1], [inXLo, 14, -10], [inXHi, 26, 2], (draw) => {
    for (let z = -9; z <= 1; z++) {
      for (let y = 15; y <= 24; y++) {
        const arch = Math.max(0, 1.4 - Math.abs(y - 19.5) * 0.24);
        const xOut = s * Math.round(8.6 + arch);
        let col = PALETTE.ashMid;
        if ((y % 3) === 0) col = PALETTE.ashDark;
        else if (((y + z) % 4) === 0) col = PALETTE.ashLight;
        draw.point(xOut, y, z, col);
        draw.point(xOut - s, y, z, PALETTE.ashBark);
      }
    }
  });

  // 3. Wing Wrist (tapering outer secondaries curving down-back over the rump)
  const wrXLo = s < 0 ? -11 : 4;
  const wrXHi = s < 0 ? -4 : 11;
  part(wrist, inner, [s * 8, 18, -9], [wrXLo, 11, -16], [wrXHi, 21, -7], (draw) => {
    for (let z = -15; z <= -8; z++) {
      const t = (-8 - z) / 7;
      const yMin = Math.round(12 + t * 1.5);
      const yMax = Math.round(19 - t * 2.0);
      const xOut = s * Math.round(8.0 - t * 2.2);
      for (let y = yMin; y <= yMax; y++) {
        const col = (z % 2 === 0) ? PALETTE.ashDark : PALETTE.ashBark;
        draw.point(xOut, y, z, col);
        draw.point(xOut - s, y, z, PALETTE.ashDeep);
      }
    }
  });

  // 4. Wing Tip (rounded dark-barred primary feathers tucked cleanly above tail)
  const tpXLo = s < 0 ? -8 : 2;
  const tpXHi = s < 0 ? -2 : 8;
  part(tip, wrist, [s * 5, 15, -15], [tpXLo, 11, -21], [tpXHi, 18, -13], (draw) => {
    draw.rod(
      [
        [s * 5.6, 15.2, -14.5, 1.8],
        [s * 4.2, 13.8, -17.4, 1.4],
        [s * 2.6, 12.6, -20.0, 1.0],
      ],
      PALETTE.ashDeep,
    );
  });
}

function sculptOwlTalonFoot(draw, cx, cz) {
  // Feathered ankle at y = 3 descending into strong curved zygodactyl raptor talons at y = 0
  draw.rod(
    [
      [cx, 3.8, cz, 1.5],
      [cx, 1.4, cz + 0.4, 1.4],
    ],
    PALETTE.legFeather,
  );
  // Strong splayed toes with dark curved gripping talons flat at y = 0
  for (const [dxEnd, dzEnd] of [[-2, 4], [0, 5], [2, 4]]) {
    for (let k = 0; k <= 4; k++) {
      const t = k / 4;
      const px = Math.round(cx + dxEnd * t);
      const pz = Math.round(cz + dzEnd * t);
      draw.point(px, 0, pz, k >= 3 ? PALETTE.talonDark : PALETTE.toeGray);
      if (k === 1 || k === 2) draw.point(px, 1, pz, PALETTE.toeGray);
    }
  }
  // Strong rear gripping talon
  draw.point(cx, 0, cz - 1, PALETTE.toeGray);
  draw.point(cx, 1, cz - 1, PALETTE.toeGray);
  draw.point(cx, 0, cz - 2, PALETTE.talonDark);
  draw.point(cx, 0, cz - 3, PALETTE.talonDark);
}

export function buildVisual(ctx = {}) {
  const hinge = [0, 29, 18];
  const mouth = oralSculpt(headProfile, {
    hinge,
    lip: (z) => Math.round(28.8 - Math.max(0, z - 18) * 0.25),
    tip: 21,
    baleen: false,
    skin: shadeOwlHead,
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

  // 1. Rounded Rear Body / Pelvis
  part('pelvis', 'root', [0, 17, -5], [-11, 9, -17], [11, 29, 4], (draw) => {
    draw.loft(trunkProfile, -14, 2, shadeOwlBody);
  });

  // 2. Stout Barred-Breast Owl Torso
  const torsoPlug = loftSocketPlug(trunkProfile, -2, -1, 0.26, 2);
  part('torso', 'pelvis', [0, 20, -2], [-11, 10, -8], [11, 33, 16], (draw) => {
    draw.loft(trunkProfile, -2, 14, shadeOwlBody);
    torsoPlug.draw(draw.loft, PALETTE.ashDark);
  });

  // 3. Barred Woodland Owl Tail (`tail_0`)
  part('tail_0', 'pelvis', [0, 15, -13], [-7, 7, -25], [7, 18, -11], (draw) => {
    for (let z = -23; z <= -12; z++) {
      const t = (-12 - z) / 11;
      const halfW = Math.round(2.4 + t * 2.8);
      const yMid = Math.round(14.8 - t * 5.2);
      const isBar = (Math.abs(z) % 3) === 0;
      for (let x = -halfW; x <= halfW; x++) {
        const col = isBar ? PALETTE.ashDeep : PALETTE.ashBark;
        draw.point(x, yMid, z, col);
        draw.point(x, yMid + 1, z, isBar ? PALETTE.ashDark : PALETTE.ashMid);
      }
    }
  });

  // 4. Short Thick Swiveling Owl Neck (`neck_0`)
  const neck0Plug = loftSocketPlug(neckProfile, 6, -1, 0.36, 2);
  part('neck_0', 'torso', [0, 25, 6], [-8, 19, 1], [8, 35, 13], (draw) => {
    draw.loft(neckProfile, 4, 11, shadeOwlBody);
    neck0Plug.draw(draw.loft, PALETTE.ashDark);
  });

  // 5. Broad Rounded Owl Head with Sculpted Facial Disc, Large Golden-Amber Eyes, and Hooked Upper Beak
  const headPlug = loftSocketPlug(headProfile, 8, -1, 0.40, 2);
  part('head', 'neck_0', [0, 31, 8], [-10, 24, 1], [10, 41, 24], (draw) => {
    draw.loft(headProfile, 5, 22, mouth.upper);
    headPlug.draw(draw.loft, PALETTE.ashDark);
    // Large forward-facing golden-amber owl eyes inside the sculpted facial disc
    for (const s of [-1, 1]) {
      for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          const isPupil = dx === 0 && dy === 0;
          const isInner = Math.abs(dx) + Math.abs(dy) === 1;
          const col = isPupil ? PALETTE.eyePupil : isInner ? PALETTE.eyeGold : PALETTE.eyeAmber;
          draw.point(s * 3 + dx, 32 + dy, 16, col);
        }
      }
      // Subtle dark facial eyebrow V-ridge framing the golden eyes
      draw.point(s * 2, 34, 16, PALETTE.discRim);
      draw.point(s * 4, 34, 16, PALETTE.discRim);
      draw.point(s * 5, 33, 15, PALETTE.discRim);
    }
  });

  // 6. Articulated Lower Hooked Owl Mandible (`jaw`) with Condyle Plug and Tongue
  part('jaw', 'head', hinge, [-4, 26, 16], [4, 31, 22], (draw) => {
    mouth.condyle({ rod: draw.rod });
    draw.loft(headProfile, 17, 21, mouth.lower);
  });

  // 7 & 8. Expressive Feathered Owl Ear Tufts (`ear_L`, `ear_R`)
  for (const [name, s] of [['ear_L', -1], ['ear_R', 1]]) {
    const xLo = s < 0 ? -12 : 3;
    const xHi = s < 0 ? -3 : 12;
    part(name, 'head', [s * 5, 38, 10], [xLo, 36, 7], [xHi, 45, 14], (draw) => {
      draw.rod(
        [
          [s * 5.2, 38.0, 10.5, 1.8],
          [s * 7.6, 40.6, 9.6, 1.5],
          [s * 9.8, 42.8, 8.6, 1.0],
        ],
        PALETTE.tuftDark,
      );
      draw.point(s * 10, 43, 8, PALETTE.tuftTip);
    });
  }

  // 9-16. Mandatory 4-Segment Folded Owl Wings on Left and Right Sides
  sculptFourFoldOwlWing(part, -1);
  sculptFourFoldOwlWing(part, 1);

  // 17-22. Feathered Owl Legs & Strong Talons (with leather-and-brass message ring on right tarsus)
  for (const [tag, s] of [['L', -1], ['R', 1]]) {
    const cx = s * 4;
    const hipZ = -1;
    const kneeZ = -3;
    const footZ = 0;
    const upperName = `leg_${tag}_upper`;
    const lowerName = `leg_${tag}_lower`;
    const footName = `foot_${tag}`;

    part(upperName, 'pelvis', [cx, 12, hipZ], [cx - 4, 7, kneeZ - 2], [cx + 4, 16, hipZ + 3], (draw) => {
      draw.rod(
        [
          [cx, 14.0, hipZ, 2.8],
          [cx, 10.8, hipZ - 1.0, 2.3],
          [cx, 8.4, kneeZ, 1.8],
        ],
        PALETTE.legFeather,
      );
    });

    // Feathered lower tarsus ends cleanly above ankle y >= 4; right leg wears messenger brass ring
    part(lowerName, upperName, [cx, 8, kneeZ], [cx - 3, 4, kneeZ - 2], [cx + 3, 10, footZ + 3], (draw) => {
      draw.rod(
        [
          [cx, 8.8, kneeZ, 1.6],
          [cx, 6.4, (kneeZ + footZ) * 0.5, 1.4],
          [cx, 4.8, footZ - 0.5, 1.3],
        ],
        PALETTE.legFeather,
      );
      if (tag === 'R') {
        draw.point(cx, 6, -1, PALETTE.strapLeather);
        draw.point(cx + 1, 6, -1, PALETTE.brassRing);
        draw.point(cx + 1, 5, -1, PALETTE.brassRing);
        draw.point(cx + 1, 7, -1, PALETTE.strapLeather);
      }
    });

    part(footName, lowerName, [cx, 3, footZ], [cx - 4, 0, footZ - 4], [cx + 4, 5, footZ + 6], (draw) => {
      sculptOwlTalonFoot(draw, cx, footZ);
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
  min: Object.freeze({ x: -0.15, y: 0, z: -0.27 }),
  max: Object.freeze({ x: 0.15, y: 0.49, z: 0.27 }),
});

const DEFAULT_COLLIDER = Object.freeze({
  type: 'capsule',
  radius: 0.16,
  height: 0.48,
  center: Object.freeze({ x: 0, y: 0.24, z: 0 }),
});

export function createInstance() {
  return new TameablePetArchetypeBase({
    id: ITEM_ID,
    name: '灰羽林鸮',
    nameEn: 'Ash-Feather Woodland Owl',
    lore: '脚系黄铜信筒皮环的灰斑林鸮，圆润浅色面盘嵌着炯炯金琥珀大眼与立耳羽簇，白昼栖于旅人肩头或篷车横杆假寐，入夜可无声滑翔替营地巡视四周。',
    icon: `icon_${ITEM_ID}`,
    tags: ['pets', 'companion', 'pet', 'wood_owl', 'messenger_bird', 'night_watch'],
    rigCategory: 'avian',
    sizeTier: 'small_fauna',
    bodySizeM: 0.48,
    voxelSize: VOXEL_SIZE_M,
    habitatMedium: 'arboreal_avian',
    dietType: 'predator',
    enforcePlainNaming: true,
  });
}

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  id: ITEM_ID,
  i18nKey: `pack.pets.${ITEM_ID}.name`,
  i18nLoreKey: `pack.pets.${ITEM_ID}.lore`,
  name: '灰羽林鸮',
  nameEn: 'Ash-Feather Woodland Owl',
  lore: '脚系黄铜信筒皮环的灰斑林鸮，圆润浅色面盘嵌着炯炯金琥珀大眼与立耳羽簇，白昼栖于旅人肩头或篷车横杆假寐，入夜可无声滑翔替营地巡视四周。',
  category: 'pet',
  domain: 'pets',
  baseClass: 'TameablePetArchetypeBase',
  craftTier: MASTER,
  tags: Object.freeze([
    'pets',
    'companion',
    'pet',
    'wood_owl',
    'messenger_bird',
    'night_watch',
    'avian',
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
    sizeTier: 'small_fauna',
    bodySizeM: 0.48,
    withersHeightM: 0.46,
    shoulderHeightM: 0.46,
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
