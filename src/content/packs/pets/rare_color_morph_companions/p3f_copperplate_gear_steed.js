/**
 * @file src/content/packs/pets/rare_color_morph_companions/p3f_copperplate_gear_steed.js
 * Wave CR-01 rebuilt hero clockwork-barded war steed:
 * `c9_pet_copperplate_gear_steed` (Copperplate Gear Steed / 铜甲机巧驹).
 *
 * Micro-voxel craft (`vs = 0.026m`, ~1.72m tall):
 * - ZERO `matte_voxel` anywhere: leather riding saddle uses canonical `'fur'`,
 *   barding uses `'brass'` + `'forged_metal'`, stirrups & horseshoes use `'iron'`,
 *   crimson saddlecloth uses `'silk'`, furnace core vents use `'emissive_rune'`,
 *   and eyes strictly use `'eye_cornea'` (ID 30) + `'eyelid_skin'` (ID 31).
 * - Sculpted warm chestnut-iron steed body with riveted burnished copper & brass
 *   armor plates, glowing warm amber chest furnace grille & flank heat vents.
 * - Rotating interlocking brass clockwork flank gears (`gear_L`, `gear_R`) driven
 *   smoothly via `extraAnimate` + secondary meshing pinion gears.
 * - Braided copper-brass mane crest, sweeping banded armor tail, chanfron head
 *   with bridle/bit rings, poleyn knee/hock guards, and iron-shod single hooves
 *   grounded strictly at `y = 0..2`, plus `saddleSeat` (`y = 1.18m`).
 */

import {
  DEFAULT_PASTORAL_LIMITS,
  buildPastoralEntry,
  buildPastoralRig,
  computeEyeSockets,
  createPastoralExpressionSpec,
  makeSegmentedShader,
  makeTone,
} from '../../shared/pastoralPackRigKit.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';

export const ASSET_ID = 'c9_pet_copperplate_gear_steed';
export const ITEM_ID = ASSET_ID;
export const PACK_ID = 'pack_c9_rare_color_morph_companions';
export const VOXEL_SIZE = 0.026;
export const VOXEL_SIZE_METERS = VOXEL_SIZE;

export const NAME_ZH = '铜甲机巧驹';
export const NAME_EN = 'Copperplate Gear Steed';
export const LORE_ZH = '铜砧工坊秘藏的紫铜黄铜铆接机巧坐骑，肩侧嵌有咬合旋转黄铜齿轮及暖琥珀炉心透缝，披覆绯红丝缎鞍毯与栗革骑鞍，编织铜鬃铜尾，铁掌单蹄日行千里。';

export const MATERIAL_KEYS = Object.freeze([
  'forged_metal',
  'brass',
  'iron',
  'fur',
  'silk',
  'ashlar',
  'emissive_rune',
  'eye_cornea',
  'eyelid_skin',
]);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'horse_cattle_swine',
  archetype: 'ungulate_quadruped',
  intelligenceTier: 'Medium',
  dignityTier: 'SkittishPrey',
});
export const speciesTaxonomy = SPECIES_TAXONOMY;

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'HorizontalRect',
  nocturnalDilate: false,
  nightGlow: 0.45,
  moodTint: Object.freeze([0.96, 0.70, 0.22]),
  corneaMaterialId: 30,
  eyelidMaterialId: 31,
});
export const eyeProfile = EYE_PROFILE;

const HEAD_PIVOT = Object.freeze([0, 38, 17]);
const EYE_CFG = Object.freeze({
  xCorneaAbs: 4,
  yEven: 54,
  zEven: 26,
  widthZ: 3,
  heightY: 2,
  depthX: 2,
  irisHex: 0xf4b238,
  pupilHex: 0x241408,
  glintHex: 0xfff8e2,
  lidHex: 0x8e6320,
  browHex: 0xe2b046,
  horizontalPupil: true,
});

export const EYE_SOCKETS = computeEyeSockets({
  headPivot: HEAD_PIVOT,
  vs: VOXEL_SIZE,
  xCorneaAbs: EYE_CFG.xCorneaAbs,
  yEven: EYE_CFG.yEven,
  zEven: EYE_CFG.zEven,
  widthZ: EYE_CFG.widthZ,
  heightY: EYE_CFG.heightY,
  depthX: EYE_CFG.depthX,
  irisHex: EYE_CFG.irisHex,
  eyelidHex: EYE_CFG.lidHex,
  pupilShape: 'HorizontalRect',
  nocturnal: false,
});
export const eyeSockets = EYE_SOCKETS;

export const EXPRESSION_SPEC = createPastoralExpressionSpec({
  vs: Math.min(0.020, VOXEL_SIZE),
  eyeProfile: EYE_PROFILE,
  eyelidHex: '#8e6320',
  lashHex: '#221b18',
  lipHex: '#3b2c22',
  backingHex: '#1f1612',
  eyeGlowHex: '#f4b238',
});
export const expressionSpec = EXPRESSION_SPEC;

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'backstep',
  'attack',
  'attack_charge',
  'attack_stomp',
  'roar',
  'graze',
  'sleep',
  'hit_flinch',
  'stagger',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'ungulate',
  attackStyle: 'hoof_kick',
  intelligenceTier: 'Medium',
  emergentActions: Object.freeze(['doze', 'sleep', 'flee_panic']),
  idle: 'graze',
  hearing: 'deer',
  strideHz: 1.75,
  breathHz: 0.58,
  breath: 0.002,
  sway: 0.030,
  lateral: 0.020,
  counter: 0.022,
  tailLag: 0.42,
  crestLag: 0.20,
  curiosity: 0.36,
  windup: 0.24,
  strike: 0.16,
  recovery: 0.30,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
});
export const motionProfile = MOTION_PROFILE;

export const MOTION_FIT = null;
export const motionFit = MOTION_FIT;

const SADDLE_SEAT = Object.freeze({ y: 1.18, z: -0.04, parentBoneId: 'torso' });

const STEED_LIMITS = Object.freeze({
  ...DEFAULT_PASTORAL_LIMITS,
  gear_L: jointLimits('gear_L', false, { rx: [-1000, 1000], ry: [0, 0], rz: [0, 0], bend: 0.1 }),
  gear_R: jointLimits('gear_R', false, { rx: [-1000, 1000], ry: [0, 0], rz: [0, 0], bend: 0.1 }),
});

const T = Object.freeze({
  chestnutLit: makeTone('metal', 0x6f4632, 0.022),
  chestnutMain: makeTone('metal', 0x563526, 0.022),
  chestnutDark: makeTone('metal', 0x3b261d, 0.02),
  steelDark: makeTone('metal', 0x2d333d, 0.02),
  copperLit: makeTone('metal', 0xdc7d3c, 0.02),
  copperMain: makeTone('metal', 0xba5d24, 0.022),
  copperDark: makeTone('metal', 0x863b14, 0.022),
  brassBright: makeTone('metal', 0xf2c962, 0.018),
  brassMain: makeTone('metal', 0xdca73e, 0.02),
  brassDark: makeTone('metal', 0xa8761f, 0.02),
  ironLit: makeTone('metal', 0x5d6674, 0.02),
  ironMain: makeTone('metal', 0x3d4450, 0.022),
  ironDark: makeTone('metal', 0x242932, 0.02),
  amberCore: makeTone('glaze', 0xffd564, 0.015),
  amberGlow: makeTone('glaze', 0xff9e24, 0.018),
  leatherMain: makeTone('fur', 0x693a1f, 0.022),
  leatherDark: makeTone('fur', 0x3f2110, 0.02),
  crimsonSilk: makeTone('silk', 0x8f2428, 0.022),
  crimsonDark: makeTone('silk', 0x631519, 0.02),
  goldSilk: makeTone('silk', 0xe2b24c, 0.018),
  hoofWall: makeTone('ashlar', 0x22252b, 0.02),
  hoofRim: makeTone('ashlar', 0x3c414b, 0.018),
  hoofSole: makeTone('ashlar', 0x16181c, 0.015),
});

const shadeCopper = makeSegmentedShader({
  lit: T.copperLit,
  main: T.copperMain,
  shade: T.copperDark,
  belly: T.steelDark,
  dorsal: T.brassMain,
  dorsalHalfW: 1.2,
  bellyThreshold: -0.52,
  mat: 'brass',
});

const shadeBrass = (x, y, z, nx = 0, ny = 0) => (
  ny > 0.35 || nx > 0.4 ? T.brassBright(x, y, z) : (ny < -0.35 ? T.brassDark(x, y, z) : T.brassMain(x, y, z))
);

const shadeIron = (x, y, z, _nx = 0, ny = 0) => (
  ny > 0.3 ? T.ironLit(x, y, z) : (ny < -0.3 ? T.ironDark(x, y, z) : T.ironMain(x, y, z))
);

const shadeSteedBody = (x, y, z, nx, ny, nz) => {
  const ax = Math.abs(x);
  // Warm iron-chestnut under-chassis along belly keel & inner flanks
  if (ny < -0.44 || y <= 25) return { color: T.steelDark(x, y, z), mat: 'forged_metal' };
  // Riveted brass armor plate seam trims across shoulders & haunches
  if ((z === 15 || z === -13) && ny > -0.25) {
    return { color: ((Math.round(y) & 3) === 0 ? T.brassBright : T.brassMain)(x, y, z), mat: 'brass' };
  }
  if (ax >= 7 && y >= 27 && y <= 34 && z >= -10 && z <= 4 && (z === -10 || z === 4)) {
    return { color: T.brassMain(x, y, z), mat: 'brass' };
  }
  // Warm chestnut-iron muscle plates exposed along lower shoulder & flank band
  if (y <= 28.5 && z >= -12 && z <= 12 && ny < 0.1) {
    return { color: ny < -0.2 ? T.chestnutDark(x, y, z) : T.chestnutMain(x, y, z), mat: 'forged_metal' };
  }
  // Burnished copperplate barding over upper chest, back & croup
  return shadeCopper(x, y, z, nx, ny, nz);
};

const shadeLegUpper = (x, y, z, nx, ny) => {
  if (y >= 24) return shadeCopper(x, y, z, nx, ny, 0);
  if (y <= 16) return { color: T.brassMain(x, y, z), mat: 'brass' };
  return { color: ny > 0.25 ? T.chestnutLit(x, y, z) : T.chestnutMain(x, y, z), mat: 'forged_metal' };
};

const shadeLegLower = (x, y, z, _nx, ny) => {
  if (y >= 12 || (y >= 4 && y <= 6)) return { color: shadeBrass(x, y, z, 0, ny), mat: 'brass' };
  return { color: shadeIron(x, y, z, 0, ny), mat: 'iron' };
};

const shadeSteedHead = (x, y, z, nx, ny, nz) => {
  if (z >= 35.5) return { color: T.steelDark(x, y, z), mat: 'forged_metal' };
  if (Math.abs(x) <= 1.1 && ny > 0.35 && z >= 25 && z <= 34) {
    return { color: T.brassBright(x, y, z), mat: 'brass' }; // chanfron nose ridge
  }
  if (ny < -0.45) return { color: T.chestnutDark(x, y, z), mat: 'forged_metal' };
  return shadeCopper(x, y, z, nx, ny, nz);
};

function drawClockworkGear(h, gx, cy, cz, rOuter, rInner) {
  const ix = Math.round(gx);
  for (let dy = -Math.ceil(rOuter + 1.5); dy <= Math.ceil(rOuter + 1.5); dy += 1) {
    for (let dz = -Math.ceil(rOuter + 1.5); dz <= Math.ceil(rOuter + 1.5); dz += 1) {
      const dist = Math.hypot(dy, dz);
      const ang = Math.atan2(dy, dz);
      const tooth = Math.cos(ang * 8) > 0.28 ? 1.15 : 0;
      const isSpoke = Math.abs(Math.sin(ang * 4)) < 0.32 || dist <= rInner + 0.65;
      if (dist <= rOuter + tooth && dist >= rInner - 0.1) {
        if (dist > rOuter - 1.1 || isSpoke) {
          h.point(ix, Math.round(cy + dy), Math.round(cz + dz), dist > rOuter - 0.6 ? T.brassBright : T.brassMain, 'brass');
        }
      } else if (dist < rInner - 0.1) {
        h.point(ix, Math.round(cy + dy), Math.round(cz + dz), dist <= 1.3 ? T.amberCore : T.brassDark, dist <= 1.3 ? 'emissive_rune' : 'brass');
      }
    }
  }
}

export function buildCopperplateGearSteedRig(id = ASSET_ID, ctx = {}) {
  const vs = Number.isFinite(ctx.voxelSizeMeters)
    ? ctx.voxelSizeMeters
    : (Number.isFinite(ctx.voxelSize) ? ctx.voxelSize : VOXEL_SIZE);

  return buildPastoralRig({
    id,
    voxelSizeMeters: vs,
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: MOTION_FIT,
    availableActions: AVAILABLE_ACTIONS,
    limits: STEED_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    expressionSpec: EXPRESSION_SPEC,
    speciesTaxonomy: SPECIES_TAXONOMY,
    saddleSeat: SADDLE_SEAT,
    sculpt(part) {
      // 1. TORSO: Armored copper/brass war steed barrel, furnace vents, saddlecloth, leather saddle & shod legs
      part('torso', 'root', [0, 31, 0], [-14, 0, -28], [14, 52, 26], 'forged_metal', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 31.2, z: -21.5, rx: 5.2, ry: 5.6, rz: 4.4, p: 2.0 },
            { x: 0, y: 32.0, z: -15.5, rx: 7.8, ry: 7.9, rz: 7.5, p: 2.25 },
            { x: 0, y: 31.2, z: -3.5, rx: 7.5, ry: 7.4, rz: 7.8, p: 2.3 },
            { x: 0, y: 32.2, z: 8.8, rx: 8.2, ry: 8.6, rz: 7.8, p: 2.25 },
            { x: 0, y: 31.6, z: 16.5, rx: 7.4, ry: 7.8, rz: 6.2, p: 2.2 },
            { x: 0, y: 31.2, z: 20.6, rx: 5.0, ry: 5.8, rz: 4.0, p: 2.0 },
          ],
          shadeSteedBody,
          'forged_metal',
        );
        // Proud high withers armored caparison crest
        h.superEllipsoid(0, 36.8, 12.6, 5.8, 5.8, 6.2, 2.2, shadeCopper, 'brass');

        // Recessed chest furnace grille holding warm amber emissive_rune bars
        h.box(-3, 28, 22, 3, 35, 24, T.steelDark, 'forged_metal');
        h.box(-3, 35, 23, 3, 35, 24, T.brassBright, 'brass');
        h.box(-3, 28, 23, 3, 28, 24, T.brassMain, 'brass');
        for (const s of [-1, 1]) {
          h.box(s * 3, 28, 23, s * 3, 35, 24, T.brassMain, 'brass');
        }
        for (const vy of [29, 30, 32, 33]) {
          h.box(-2, vy, 24, 2, vy, 24, vy === 30 || vy === 32 ? T.amberCore : T.amberGlow, 'emissive_rune');
        }

        // Flank furnace exhaust slits + secondary meshing pinion brass gears
        for (const s of [-1, 1]) {
          h.box(s * 8, 29, -8, s * 8, 31, 2, T.steelDark, 'forged_metal');
          for (const vz of [-6, -2, 2]) {
            h.point(s * 8, 30, vz, T.amberCore, 'emissive_rune');
            h.point(s * 8, 29, vz, T.amberGlow, 'emissive_rune');
          }
          // Subtle secondary interlocking shoulder pinion mounted into flank plate
          drawClockworkGear(h, s * 9, 31.5, 4.0, 2.6, 1.0);
        }

        // Crimson silk saddlecloth draped over waist with gold trim hem
        for (let z = -11; z <= 5; z += 1) {
          const isEdge = z === -11 || z === 5;
          for (let x = -8; x <= 8; x += 1) {
            h.point(x, 39, z, isEdge ? T.goldSilk : T.crimsonSilk, 'silk');
          }
          for (const s of [-1, 1]) {
            for (let y = 32; y <= 38; y += 1) {
              const isHem = y === 32 || isEdge;
              h.point(s * 8, y, z, isHem ? T.goldSilk : T.crimsonSilk, 'silk');
              h.point(s * 9, y, z, isHem ? T.goldSilk : (y < 34 ? T.crimsonDark : T.crimsonSilk), 'silk');
            }
          }
        }

        // Leather riding saddle (`fur`, ZERO `matte_voxel`!) with brass pommel/cantle studs & cinch
        h.box(-6, 40, -8, 6, 41, 3, T.leatherMain, 'fur');
        h.box(-5, 42, -10, 5, 44, -8, T.leatherDark, 'fur'); // raised rear cantle
        h.box(-4, 44, -10, 4, 44, -9, T.brassMain, 'brass');
        h.box(-5, 42, 2, 5, 44, 4, T.leatherDark, 'fur'); // raised front pommel
        h.box(-2, 44, 3, 2, 45, 4, T.brassBright, 'brass');
        for (let x = -8; x <= 8; x += 1) {
          h.point(x, 23, -1, T.leatherDark, 'fur');
          h.point(x, 23, 0, T.leatherMain, 'fur');
        }
        for (const s of [-1, 1]) {
          h.box(s * 9, 24, -1, s * 9, 39, 0, T.leatherDark, 'fur');
          h.point(s * 9, 29, 0, T.brassBright, 'brass'); // cinch buckle
          // Leather stirrup strap down into forged-iron stirrup
          h.box(s * 9, 21, 1, s * 9, 39, 1, T.leatherMain, 'fur');
          h.box(s * 9, 20, 0, s * 10, 22, 2, shadeIron, 'iron');
        }

        // Four muscular armored war-steed legs with knee/hock poleyns & iron-shod single hooves
        const legSpecs = [
          { x: -5.4, z: 14.5, hipY: 26.5, kneeY: 14.0, kneeZOff: 0.7, rHip: [3.0, 3.2], rMid: [2.2, 2.5], rKnee: [2.05, 2.25], front: true },
          { x: 5.4, z: 14.5, hipY: 26.5, kneeY: 14.0, kneeZOff: 0.7, rHip: [3.0, 3.2], rMid: [2.2, 2.5], rKnee: [2.05, 2.25], front: true },
          { x: -5.4, z: -14.8, hipY: 27.6, kneeY: 14.5, kneeZOff: -2.2, rHip: [3.5, 3.8], rMid: [2.5, 2.8], rKnee: [2.1, 2.3], front: false },
          { x: 5.4, z: -14.8, hipY: 27.6, kneeY: 14.5, kneeZOff: -2.2, rHip: [3.5, 3.8], rMid: [2.5, 2.8], rKnee: [2.1, 2.3], front: false },
        ];
        for (const lg of legSpecs) {
          h.sculptUngulateLeg({
            xHip: lg.x,
            zHip: lg.z,
            hipY: lg.hipY,
            kneeY: lg.kneeY,
            fetlockY: 5.5,
            kneeZOff: lg.kneeZOff,
            fetlockZOff: -0.3,
            hoofZOff: 0.6,
            rHip: lg.rHip,
            rMidUpper: lg.rMid,
            rKnee: lg.rKnee,
            rCannon: [1.55, 1.65],
            rFetlock: [1.85, 1.92],
            hoofH: 2,
            hoofRx: 2.1,
            hoofRz: 2.25,
            cloven: false,
            coatShade: shadeLegUpper,
            sockShade: shadeLegLower,
            sockTopY: 14.8,
            hoofWall: T.hoofWall,
            hoofRim: T.hoofRim,
            hoofSole: T.hoofSole,
            hoofMat: 'ashlar',
            coatMat: 'forged_metal',
          });
          // Sculpted brass poleyn knee / hock armor cap
          const capZ = Math.round(lg.z + lg.kneeZOff + (lg.front ? 2.0 : -2.0));
          h.box(lg.x - 1, Math.round(lg.kneeY - 1), capZ, lg.x + 1, Math.round(lg.kneeY + 1), capZ, shadeBrass, 'brass');
          // Full forged-iron horseshoe at y = 0 around single hoof sole
          const hz = Math.round(lg.z + 0.6);
          h.point(lg.x - 2, 0, hz, T.ironLit, 'iron');
          h.point(lg.x + 2, 0, hz, T.ironLit, 'iron');
          h.point(lg.x - 1, 0, hz + 2, T.ironLit, 'iron');
          h.point(lg.x + 1, 0, hz + 2, T.ironLit, 'iron');
          h.point(lg.x, 0, hz + 2, T.ironMain, 'iron');
        }
      });

      // 2. EXPOSED ROTATING INTERLOCKING BRASS CLOCKWORK SHOULDER GEARS
      for (const s of [-1, 1]) {
        const tag = s < 0 ? 'L' : 'R';
        part(`gear_${tag}`, 'torso', [s * 10, 33, 10], [s < 0 ? -12 : 6, 26, 4], [s < 0 ? -6 : 12, 40, 16], 'brass', (h) => {
          // Solid brass axle hub embedded straight into torso barding
          h.box(s < 0 ? -11 : 6, 32, 9, s < 0 ? -6 : 11, 34, 11, T.brassDark, 'brass');
          drawClockworkGear(h, s * 10.5, 33, 10, 4.4, 2.0);
        });
      }

      // 3. HEAD: Full arched armored neck (> 14v torso overlap) + braided copper-brass mane + chanfron + Style A eyes
      part('head', 'torso', [...HEAD_PIVOT], [-10, 26, 8], [10, 68, 38], 'brass', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 33.5, z: 12.8, rx: 5.5, ry: 5.8, rz: 5.4, p: 2.1 },
            { x: 0, y: 40.8, z: 16.5, rx: 4.8, ry: 5.3, rz: 5.0, p: 2.15 },
            { x: 0, y: 48.2, z: 20.4, rx: 4.2, ry: 4.7, rz: 4.4, p: 2.15 },
            { x: 0, y: 53.8, z: 23.0, rx: 3.9, ry: 4.2, rz: 4.0, p: 2.1 },
          ],
          (x, y, z, nx, ny, nz) => {
            if (Math.abs(x) >= 3 && y >= 39 && y <= 49 && ((Math.round(y) - Math.round(z)) & 3) === 0) {
              return { color: T.amberGlow(x, y, z), mat: 'emissive_rune' };
            }
            if (ny < -0.4) return { color: T.steelDark(x, y, z), mat: 'forged_metal' };
            if (Math.round(y) % 5 === 0) return { color: T.brassMain(x, y, z), mat: 'brass' };
            return shadeCopper(x, y, z, nx, ny, nz);
          },
          'brass',
        );

        // Braided alternating copper & bright brass mane crest along dorsal arch
        h.sculptChain(
          [
            { x: 0, y: 40.5, z: 12.6, rx: 1.5, ry: 2.2, rz: 2.0, p: 2.0 },
            { x: 0, y: 47.2, z: 15.6, rx: 1.4, ry: 2.2, rz: 1.9, p: 2.0 },
            { x: 0, y: 54.0, z: 18.8, rx: 1.35, ry: 2.1, rz: 1.8, p: 2.0 },
            { x: 0, y: 58.6, z: 21.8, rx: 1.3, ry: 1.8, rz: 1.8, p: 2.0 },
          ],
          (x, y, z) => ((((Math.round(y) >> 1) & 1) === 0) ? T.brassBright(x, y, z) : T.copperLit(x, y, z)),
          'brass',
        );

        // Noble sculpted armored equine head & steel-tipped muzzle
        h.sculptChain(
          [
            { x: 0, y: 54.8, z: 23.4, rx: 4.5, ry: 4.7, rz: 4.4, p: 2.1 },
            { x: 0, y: 54.2, z: 26.8, rx: 4.9, ry: 4.4, rz: 4.0, p: 2.15 },
            { x: 0, y: 51.0, z: 30.8, rx: 3.1, ry: 3.1, rz: 3.5, p: 2.1 },
            { x: 0, y: 48.6, z: 34.4, rx: 2.6, ry: 2.5, rz: 2.5, p: 2.0 },
          ],
          shadeSteedHead,
          'brass',
        );

        // Forehead brass chanfron boss & dark nostrils
        h.box(-1, 56, 29, 1, 58, 30, T.brassBright, 'brass');
        for (const s of [-1, 1]) {
          h.point(s * 1, 49, 37, T.ironDark, 'iron');
        }
        h.box(-1, 47, 36, 1, 47, 37, T.steelDark, 'forged_metal');

        // Alert upright copper-brass armored equine ears reaching ~1.72m
        for (const s of [-1, 1]) {
          h.sculptChain(
            [
              { x: s * 3.1, y: 58.0, z: 22.8, rx: 1.5, ry: 1.7, rz: 1.4, p: 2.0 },
              { x: s * 3.9, y: 61.8, z: 22.8, rx: 1.25, ry: 1.8, rz: 1.15, p: 2.0 },
              { x: s * 4.2, y: 64.6, z: 23.0, rx: 0.9, ry: 1.2, rz: 0.85, p: 2.0 },
            ],
            (x, y, z) => (y >= 63 ? T.brassBright(x, y, z) : T.copperMain(x, y, z)),
            'brass',
          );
        }

        // Leather war bridle, brass bit rings & taut reins running back into chest
        for (let x = -4; x <= 4; x += 1) {
          h.point(x, 57, 25, T.leatherDark, 'fur');
        }
        for (let x = -3; x <= 3; x += 1) {
          h.point(x, 51, 32, T.leatherMain, 'fur');
          h.point(x, 47, 32, T.leatherDark, 'fur');
        }
        for (const s of [-1, 1]) {
          h.box(s * 3, 47, 32, s * 3, 51, 32, T.leatherMain, 'fur');
          h.point(s * 4, 49, 32, T.brassBright, 'brass');
          // Sleek 6-connected cheek strap below eye & slender angled rein to neck side
          h.box(s * 4, 49, 26, s * 4, 49, 31, T.leatherDark, 'fur');
          h.box(s * 4, 48, 25, s * 4, 49, 26, T.leatherDark, 'fur');
          h.box(s * 4, 47, 24, s * 4, 48, 25, T.leatherDark, 'fur');
          h.box(s * 4, 46, 23, s * 4, 47, 24, T.leatherDark, 'fur');
          h.box(s * 4, 45, 22, s * 4, 46, 23, T.leatherDark, 'fur');
          h.box(s * 3, 44, 19, s * 4, 45, 22, T.leatherDark, 'fur');
        }

        // Style A recessed warm bright-amber eyes (`#f4b238`) placed last so unobstructed
        h.placeRecessedEyePair(EYE_CFG);
      });

      // 4. TAIL: High-set proud sweeping armored braided copper-brass war tail
      part('tail', 'torso', [0, 32, -20], [-6, 12, -36], [6, 38, -16], 'brass', (h) => {
        h.sculptChain(
          [
            { x: 0, y: 32.8, z: -18.5, rx: 2.2, ry: 2.2, rz: 2.4, p: 2.0 },
            { x: 0, y: 33.4, z: -24.5, rx: 2.1, ry: 2.2, rz: 2.2, p: 2.1 },
            { x: 0, y: 29.0, z: -29.2, rx: 2.0, ry: 2.2, rz: 2.0, p: 2.1 },
            { x: 0, y: 21.8, z: -31.2, rx: 2.1, ry: 2.4, rz: 2.1, p: 2.15 },
            { x: 0, y: 15.2, z: -30.4, rx: 1.5, ry: 1.9, rz: 1.5, p: 2.0 },
          ],
          (x, y, z) => ((((Math.round(y) >> 1) & 1) === 0) ? T.copperMain(x, y, z) : T.brassBright(x, y, z)),
          'brass',
        );
      });
    },
    extraAnimate(handle, t, clip) {
      const speed = clip === 'run' || clip === 'attack_charge'
        ? 4.4
        : clip === 'walk' || clip === 'backstep'
          ? 2.2
          : clip === 'sleep' || clip === 'death'
            ? 0.0
            : 1.05;
      const gL = handle.joints.gear_L;
      const gR = handle.joints.gear_R;
      if (gL) {
        gL.rotation.x = t * speed;
        gL.object3D?.rotation?.set?.(gL.rotation.x, gL.rotation.y, gL.rotation.z);
      }
      if (gR) {
        gR.rotation.x = -t * speed;
        gR.object3D?.rotation?.set?.(gR.rotation.x, gR.rotation.y, gR.rotation.z);
      }
    },
  });
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.32, y: 0.0, z: -0.89 }),
  max: Object.freeze({ x: 0.32, y: 1.72, z: 0.99 }),
});

export function buildVisual(ctx = {}) {
  return buildCopperplateGearSteedRig(ASSET_ID, ctx);
}

export function build(ctx = {}) {
  return buildCopperplateGearSteedRig(ASSET_ID, ctx);
}

const BASE_ENTRY = buildPastoralEntry({
  id: ASSET_ID,
  packId: PACK_ID,
  name: NAME_ZH,
  nameEn: NAME_EN,
  lore: LORE_ZH,
  vs: VOXEL_SIZE,
  bounds: DEFAULT_BOUNDS,
  materialKeys: MATERIAL_KEYS,
  availableActions: AVAILABLE_ACTIONS,
  motionProfile: MOTION_PROFILE,
  motionFit: MOTION_FIT,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  speciesTaxonomy: SPECIES_TAXONOMY,
  saddleSeat: SADDLE_SEAT,
  tags: ['mount', 'companion', 'rare_morph', 'clockwork', 'steed', 'copperplate', 'gear'],
  buildVisual,
});

export const ASSET_ENTRY = Object.freeze({
  ...BASE_ENTRY,
  itemId: ITEM_ID,
  domain: 'fauna',
  category: 'mount',
  defaultPolityId: 'commonwealth_copperanvil',
  createInstance: BASE_ENTRY.createInstance,
  build,
});

export function createInstance(ctx = {}) {
  return BASE_ENTRY.createInstance(ctx);
}

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
