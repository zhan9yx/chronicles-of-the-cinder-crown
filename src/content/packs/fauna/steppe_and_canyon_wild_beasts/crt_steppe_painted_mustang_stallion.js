/**
 * @file src/content/packs/fauna/steppe_and_canyon_wild_beasts/crt_steppe_painted_mustang_stallion.js
 * Steppe Painted Mustang Stallion (`crt_steppe_painted_mustang_stallion`).
 * Biome: `steppe_windgrass_plateau` (vs = 0.03m).
 *
 * Spirited chestnut-and-ivory pinto steppe mustang (`quadruped`, 7 bones, 13 drawCalls):
 * - Athletic deep-chested equine torso (`fur`) patterned with organic sweeping
 *   chestnut, warm ochre, and ivory pinto patches across ribs, croup, and neck.
 * - High arched proud neck crowned by swept espresso mane ribbons and forelock,
 *   forward-pricked equine ears, white facial blaze, soft dark muzzle (`eyelid_skin`),
 *   and symmetric warm amber-brown `eye_cornea` eyes surviving LOD1 crisply.
 * - Flowing multi-strand dark windswept horsetail (`fur`) and muscular equine
 *   legs with ivory lower stockings and multi-zone flared dark-slate hooves (`ashlar`).
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  buildSteppeBeastEntry,
  buildSteppeBeastRig,
} from './steppeBeastsRigKit.js';

export const ASSET_ID = 'crt_steppe_painted_mustang_stallion';
export const BIOME_ID = 'steppe_windgrass_plateau';
export const POLITY_ID = 'neutral_steppe_nomad_khanate';
export const VOXEL_SIZE_METERS = 0.03;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['fur', 'ashlar', 'eyelid_skin', 'eye_cornea']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'equid_wild_steppe',
  archetype: 'swift_ungulate',
  intelligenceTier: 'Medium',
  dignityTier: 'WildSteppeStallion',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.1,
  moodTint: Object.freeze([0.78, 0.48, 0.18]),
});

// head pivot [0, 38, 19]; recessed Option-B cornea at x=±3 (brow overhang at x=±4), y=54..55, z=28..29
export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-3 * VS, 16 * VS, 9 * VS]),
      max: Object.freeze([-2 * VS, 18 * VS, 11 * VS]),
    }),
    center: Object.freeze([-2.5 * VS, 17 * VS, 10 * VS]),
    facing: Object.freeze([-1, 0, 0]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#a36426',
    eyelidHex: '#2b1810',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([3 * VS, 16 * VS, 9 * VS]),
      max: Object.freeze([4 * VS, 18 * VS, 11 * VS]),
    }),
    center: Object.freeze([3.5 * VS, 17 * VS, 10 * VS]),
    facing: Object.freeze([1, 0, 0]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#a36426',
    eyelidHex: '#2b1810',
    nocturnal: false,
  }),
]);

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_charge',
  'graze',
  'special',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'ungulate',
  bendSign: -1,
  attackStyle: 'hoof_kick',
  intelligenceTier: 'Medium',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 1.8,
  sway: 0.025,
  lateral: 0.015,
  counter: 0.032,
  tailLag: 0.88,
  crestLag: 0.34,
  breathHz: 0.36,
  breath: 0.01,
  curiosity: 0.36,
  windup: 0.34,
  strike: 0.14,
  recovery: 0.38,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'mustang_chestnut_ivory_pinto',
    look: Object.freeze({ form: 'chestnut_pinto', biome: BIOME_ID }),
    summaryZh: '风原栗白花斑野马：象牙底色配栗棕与暖赭花斑，墨褐飞鬃与长尾',
  }),
  Object.freeze({
    id: 'mustang_buckskin_dun_pinto',
    look: Object.freeze({ form: 'buckskin_pinto', biome: 'windscar_prairie' }),
    summaryZh: '荒原黄骠花斑野马：金赭与奶白交映背斑，深褐背线与疾风黑鬃',
  }),
]);

const P_CHESTNUT = Object.freeze({
  ivoryLit: paint('fur', 0xf0e8d5, { variance: 0.03 }),
  ivoryShade: paint('fur', 0xd6cab0, { variance: 0.04 }),
  chestnutLit: paint('fur', 0x9c4c26, { variance: 0.05 }),
  chestnutMain: paint('fur', 0x7d3618, { variance: 0.05 }),
  chestnutDeep: paint('fur', 0x54220f, { variance: 0.04 }),
  ochrePatch: paint('fur', 0xc98b44, { variance: 0.04 }),
  maneDark: paint('fur', 0x261710, { variance: 0.04 }),
  maneHighlight: paint('fur', 0x4a2c1c, { variance: 0.05 }),
  earInner: paint('fur', 0xc49c8c, { variance: 0.03 }),
  muzzleSkin: paint('plaster', 0x3b2c26, { variance: 0.04 }),
  muzzleNostril: paint('plaster', 0x1e1614, { variance: 0.03 }),
  hoofWall: paint('ashlar', 0x36312d, { variance: 0.04 }),
  hoofSole: paint('ashlar', 0x1f1c1a, { variance: 0.03 }),
  hoofRim: paint('ashlar', 0x595149, { variance: 0.04 }),
  eyeIris: 0xd98a2b,
  eyePupil: 0x170f0a,
  eyeGlint: 0xfff5de,
});

const P_BUCKSKIN = Object.freeze({
  ...P_CHESTNUT,
  chestnutLit: paint('fur', 0xd1a154, { variance: 0.05 }),
  chestnutMain: paint('fur', 0xb07f36, { variance: 0.05 }),
  chestnutDeep: paint('fur', 0x6e4a1e, { variance: 0.04 }),
  ochrePatch: paint('fur', 0x8f622a, { variance: 0.04 }),
});

const MUSTANG_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.18, 0.18], ry: [-0.22, 0.22], rz: [-0.1, 0.1], bend: 0.28 }),
  head: jointLimits('head', false, { rx: [-0.45, 0.56], ry: [-0.48, 0.48], rz: [-0.2, 0.2], bend: 0.72 }),
  tail: jointLimits('tail', false, { rx: [-0.36, 0.44], ry: [-0.52, 0.52], rz: [-0.24, 0.24], bend: 0.68 }),
  leg_FL_upper: jointLimits('leg_FL_upper', false, { rx: [-0.58, 0.58], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_FR_upper: jointLimits('leg_FR_upper', false, { rx: [-0.58, 0.58], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_BL_upper: jointLimits('leg_BL_upper', false, { rx: [-0.58, 0.58], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_BR_upper: jointLimits('leg_BR_upper', false, { rx: [-0.58, 0.58], ry: [-0.08, 0.08], rz: [-0.08, 0.08] }),
  leg_FL_lower: jointLimits('leg_FL_lower', false, { rx: [-0.88, 0.0], ry: [-0.04, 0.04], rz: [-0.05, 0.05] }),
  leg_FR_lower: jointLimits('leg_FR_lower', false, { rx: [-0.88, 0.0], ry: [-0.04, 0.04], rz: [-0.05, 0.05] }),
  leg_BL_lower: jointLimits('leg_BL_lower', false, { rx: [-0.88, 0.0], ry: [-0.04, 0.04], rz: [-0.05, 0.05] }),
  leg_BR_lower: jointLimits('leg_BR_lower', false, { rx: [-0.88, 0.0], ry: [-0.04, 0.04], rz: [-0.05, 0.05] }),
});

// Standardized swappable saddle mount descriptor for bare wild mustang back
export const MOUNT_SADDLE_SOCKET = Object.freeze({
  anchorLocal: Object.freeze([0, Number((42.5 * VS).toFixed(4)), Number((1.0 * VS).toFixed(4))]),
  backLengthM: Number((18 * VS).toFixed(4)),
  torsoWidthM: Number((20.4 * VS).toFixed(4)),
  girthHeightM: Number((18.5 * VS).toFixed(4)),
  mountClass: 'equine',
  humpType: 'none',
});

function buildMustangProfile() {
  // Full athletic equine barrel: widened sprung ribcage, broad chest brisket & rounded muscular hindquarters
  return anatomicalProfile([
    { z: -24, cy: 33.8, rx: 6.2, ryTop: 6.4, ryBot: 5.6, station: ANATOMY_STATIONS.muscular_croup },
    { z: -14, cy: 34.4, rx: 10.2, ryTop: 9.6, ryBot: 8.6, station: ANATOMY_STATIONS.muscular_croup },
    { z: -2, cy: 33.2, rx: 9.6, ryTop: 8.6, ryBot: 8.4, station: ANATOMY_STATIONS.tucked_flank },
    { z: 10, cy: 33.8, rx: 10.4, ryTop: 9.8, ryBot: 9.6, station: ANATOMY_STATIONS.deep_ribcage },
    { z: 18, cy: 35.2, rx: 10.2, ryTop: 10.6, ryBot: 9.6, station: ANATOMY_STATIONS.withers_crest },
    { z: 24, cy: 34.5, rx: 7.4, ryTop: 7.8, ryBot: 7.6, station: ANATOMY_STATIONS.chest_keel },
  ]);
}

function classifyPintoCoat(x, y, z) {
  // Organic sweeping chestnut & warm ochre pinto patches on ivory base
  const saddleD = Math.hypot((z - 1.5) * 0.85, (y - 38.0) * 1.1) + Math.sin(x * 0.35 + z * 0.25) * 2.2;
  const shoulderD = Math.hypot((z - 18.0) * 0.9, (y - 36.0) * 1.0) + Math.cos(x * 0.4 - y * 0.2) * 1.8;
  const rumpD = Math.hypot((z + 17.5) * 0.85, (y - 35.5) * 1.0) + Math.sin(z * 0.3 + y * 0.25) * 2.0;

  if (y >= 40.5 && Math.abs(x) <= 2.0) return 'chestnut_deep';
  if (saddleD < 8.4 && y > 30.0) return saddleD > 6.6 ? 'ochre' : 'chestnut';
  if (shoulderD < 8.0 && y > 28.0) return shoulderD > 6.3 ? 'ochre' : 'chestnut';
  if (rumpD < 7.8 && y > 29.5) return rumpD > 6.0 ? 'ochre' : 'chestnut';
  return y < 29.0 ? 'ivory_shade' : 'ivory';
}

function drawEquineHoof(point, cylinderY, cx, cz, pal) {
  // Multi-zone ungulate hoof: coronet band (fur) + conical dark-slate keratin wall (ashlar) + sole y = 0
  cylinderY(cx, 3, 4, cz + 0.6, 2.5, 2.1, pal.maneDark, 'fur');
  cylinderY(cx, 0, 2, cz + 0.8, 2.9, 2.55, (x, y, z) => (
    y === 0 ? pal.hoofSole(x, y, z) : (z >= cz + 2.6 ? pal.hoofRim(x, y, z) : pal.hoofWall(x, y, z))
  ), 'ashlar');
  // Slight rear heel notch sculpted cleanly on ground face
  point(cx, 2, cz - 1.6, pal.maneDark, 'fur');
}

function attachMustangMotion(handle) {
  const baseAnimate = handle.animate?.bind(handle);
  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    if (baseAnimate) baseAnimate(t, rawClip, params);
    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const head = handle.joints.head;
    const tail = handle.joints.tail;
    const torso = handle.joints.torso;
    if (clip === 'graze') {
      if (torso) torso.rotation.x = 0;
      if (head) head.rotation.x = 0.44 + 0.05 * Math.sin(t * 2.2);
    } else if (clip === 'idle' || clip === 'alert') {
      if (head) {
        head.rotation.y = 0.14 * Math.sin(t * 0.9);
        head.rotation.x = -0.04 + 0.04 * Math.sin(t * 1.7);
      }
      if (tail) tail.rotation.y = 0.22 * Math.sin(t * 2.0);
    } else if (clip === 'attack' || clip === 'special') {
      if (torso) torso.rotation.x = -0.18 * Math.sin(actionT * 4.8);
      if (head) head.rotation.x = -0.22 * Math.sin(actionT * 4.8);
    }
    torso?.object3D?.rotation?.set?.(torso.rotation.x, torso.rotation.y, torso.rotation.z);
    head?.object3D?.rotation?.set?.(head.rotation.x, head.rotation.y, head.rotation.z);
    tail?.object3D?.rotation?.set?.(tail.rotation.x, tail.rotation.y, tail.rotation.z);
    return true;
  };
}

export function buildSteppePaintedMustangStallionVisual(ctx = {}) {
  const form = ctx.look?.form || 'chestnut_pinto';
  const pal = form === 'buckskin_pinto' ? P_BUCKSKIN : P_CHESTNUT;
  const profile = buildMustangProfile();

  return buildSteppeBeastRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'quadruped',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: null,
    availableActions: AVAILABLE_ACTIONS,
    limits: MUSTANG_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: (handle) => {
      attachMustangMotion(handle);
      handle.mountSaddleSocket = MOUNT_SADDLE_SOCKET;
      if (handle.object3D) {
        handle.object3D.userData = handle.object3D.userData || {};
        handle.object3D.userData.mountSaddleSocket = MOUNT_SADDLE_SOCKET;
      }
    },
    sculpt(part) {
      // 1. Full athletic pinto horse torso with widened sprung ribcage & rounded croup (1 draw: fur)
      part('torso', 'root', [0, 34, 0], [-14, 22, -26], [14, 48, 26], 'fur', ({ loft }) => {
        loft(
          profile,
          -23,
          23,
          (x, y, z, v) => {
            const patch = classifyPintoCoat(x, y, z);
            if (patch === 'chestnut_deep') return { color: pal.chestnutDeep(x, y, z), mat: 'fur' };
            if (patch === 'chestnut') return { color: v > 0.3 ? pal.chestnutLit(x, y, z) : pal.chestnutMain(x, y, z), mat: 'fur' };
            if (patch === 'ochre') return { color: pal.ochrePatch(x, y, z), mat: 'fur' };
            if (patch === 'ivory_shade') return { color: pal.ivoryShade(x, y, z), mat: 'fur' };
            return { color: pal.ivoryLit(x, y, z), mat: 'fur' };
          },
          { capStart: true, capEnd: true },
        );
      });

      // 2. Arched neck + wind-swept espresso mane + tapered equine head + blaze + velvety muzzle + recessed eyes
      part('head', 'torso', [0, 38, 19], [-12, 32, 12], [12, 68, 44], 'fur', ({ sweep, ellipsoid, rod, recessedLateralEyes }) => {
        // Proud high-arched muscular stallion neck rooted deeply into widened chest
        sweep(
          [
            { x: 0, y: 36.2, z: 17.5, rx: 6.8, ry: 7.4 },
            { x: 0, y: 44.0, z: 21.0, rx: 5.4, ry: 6.4 },
            { x: 0, y: 51.5, z: 23.6, rx: 4.5, ry: 5.2 },
            { x: 0, y: 55.5, z: 25.4, rx: 4.2, ry: 4.6 },
          ],
          (x, y, z) => ({
            color: y >= 47 && z >= 21.5
              ? pal.chestnutMain(x, y, z)
              : y <= 43 && Math.abs(x) >= 3
                ? pal.ochrePatch(x, y, z)
                : pal.ivoryLit(x, y, z),
            mat: 'fur',
          }),
          { capStart: true, capEnd: true },
        );

        // Swept windswept dark espresso mane ribbons cascading down crest & left neck side
        for (let i = 0; i < 6; i += 1) {
          const t = i / 5;
          const my = 40.5 + t * 17.5;
          const mz = 16.5 + t * 6.4;
          rod(
            [
              [0, my, mz + 1.4, 2.5],
              [-1.4 - t * 0.4, my - 1.3, mz - 2.6, 2.2],
              [-2.8 - (i % 2) * 0.9, my - 3.4, mz - 5.2, 1.65],
            ],
            (_x, _y, _z, lt) => (lt > 0.6 || i % 2 === 1 ? pal.maneDark : pal.maneHighlight),
            'fur',
          );
        }

        // Equine cranium & tapered sloped face with white forehead-to-nose blaze
        ellipsoid(0, 55.8, 27.6, 4.6, 4.6, 5.2, (x, y, z) => (
          Math.abs(x) <= 1.2 && z >= 30.0 ? pal.ivoryLit(x, y, z) : pal.chestnutMain(x, y, z)
        ), 'fur');
        // Sweeping forelock arching across forehead between ears
        rod(
          [
            [0, 60.0, 26.2, 2.1],
            [0.8, 59.5, 30.2, 1.7],
            [1.6, 56.8, 32.8, 1.3],
          ],
          pal.maneDark,
          'fur',
        );
        // Sculpted cheek jowls
        for (const s of [-1, 1]) {
          ellipsoid(s * 3.4, 52.8, 26.4, 2.0, 2.8, 3.0, pal.chestnutDeep, 'fur');
        }
        // Tapered equine snout bridge angling down & forward
        sweep(
          [
            { x: 0, y: 54.4, z: 29.8, rx: 3.4, ry: 3.4 },
            { x: 0, y: 51.8, z: 34.4, rx: 2.7, ry: 2.7 },
            { x: 0, y: 49.6, z: 38.2, rx: 2.3, ry: 2.2 },
          ],
          (x, y, z) => ({
            color: Math.abs(x) <= 1.1 && y >= 50.8 ? pal.ivoryLit(x, y, z) : pal.chestnutLit(x, y, z),
            mat: 'fur',
          }),
          { capStart: true, capEnd: true },
        );

        // Velvety dark equine muzzle & nostrils (`eyelid_skin`)
        ellipsoid(0, 48.6, 39.8, 2.4, 2.2, 2.2, (x, y, z) => (
          z >= 41.2 && Math.abs(x) === 1 && y >= 48.5 ? pal.muzzleNostril(x, y, z) : pal.muzzleSkin(x, y, z)
        ), 'eyelid_skin');

        // Crisp forward-pricked pointed equine ears (2+ vox thick!)
        for (const s of [-1, 1]) {
          rod(
            [
              [s * 2.8, 59.5, 25.0, 1.7],
              [s * 3.8, 63.0, 25.8, 1.4],
              [s * 4.0, 65.6, 26.6, 1.1],
            ],
            (_x, y, z, t) => (t > 0.65 ? pal.maneDark : z >= 26.0 && t < 0.55 ? pal.earInner : pal.chestnutDeep),
            'fur',
          );
        }

        // Recessed brow-guarded Option-B amber-gold eyes (cornea at x=±3, brow overhang at x=±4)
        recessedLateralEyes({
          xCornea: 3,
          yEven: 54,
          zEven: 28,
          irisHex: pal.eyeIris,
          pupilHex: pal.eyePupil,
          glintHex: pal.eyeGlint,
          eyelidHex: 0x2b1810,
          browHex: pal.chestnutDeep,
          browMat: 'fur',
        });
      });

      // 3. Windswept flowing dark-espresso horsetail arching off high dock (1 draw: fur)
      part('tail', 'torso', [0, 35, -22], [-8, 10, -44], [8, 40, -18], 'fur', ({ rod }) => {
        // Core sweeping tail cascade
        rod(
          [
            [0, 35.0, -21.5, 2.8],
            [0, 32.5, -29.0, 2.8],
            [0, 25.5, -34.5, 2.9],
            [0, 17.5, -37.5, 2.6],
            [0, 12.5, -39.0, 1.9],
          ],
          (_x, _y, _z, t) => (t > 0.72 ? pal.maneHighlight : pal.maneDark),
          'fur',
        );
        // Secondary flared wind-tossed side tail locks
        for (const s of [-1, 1]) {
          rod(
            [
              [s * 1.4, 33.0, -25.0, 2.0],
              [s * 3.0, 27.0, -32.0, 2.0],
              [s * 4.2, 20.0, -36.5, 1.6],
            ],
            (_x, _y, _z, t) => (t > 0.5 ? pal.maneHighlight : pal.maneDark),
            'fur',
          );
        }
      });

      // 4-11. True 2-segment articulated equine legs (`upper -> lower`) socketed cleanly INSIDE widened barrel!
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        for (const [front, zBase] of [[true, 16], [false, -16]]) {
          const tag = (front ? 'F' : 'B') + side;
          const xHip = s * 6.8;
          const pivotX = s * 7;
          const kneeY = front ? 17 : 18;
          const kneeZ = zBase + (front ? 0.5 : -2.6);
          const isFrontStockingWhite = front;

          part(`leg_${tag}_upper`, 'torso', [pivotX, 32, zBase], [pivotX - 5, kneeY - 3, zBase - 7], [pivotX + 5, 36, zBase + 7], 'fur', ({ limb, ellipsoid }) => {
            ellipsoid(xHip, 32.0, zBase, 3.2, 3.2, 3.6, (x, y, z) => (
              front ? pal.chestnutMain(x, y, z) : pal.ochrePatch(x, y, z)
            ), 'fur');
            limb(
              [
                { x: xHip, y: 33.0, z: zBase, rxLat: 3.3, rxMed: 3.1, rFront: 3.8, rBack: 4.2 },
                { x: xHip, y: 24.5, z: zBase + (front ? 0.6 : -2.0), rxLat: 2.7, rxMed: 2.5, rFront: 3.0, rBack: 3.3 },
                { x: xHip, y: kneeY, z: kneeZ, rxLat: 2.2, rxMed: 2.1, rFront: 2.4, rBack: 2.5 },
              ],
              (x, y, z) => ({
                color: y >= 24 && front
                  ? pal.chestnutMain(x, y, z)
                  : y >= 22
                    ? pal.ochrePatch(x, y, z)
                    : pal.ivoryShade(x, y, z),
                mat: 'fur',
              }),
              { sideSign: s, capStart: true, capEnd: true },
            );
          });

          part(`leg_${tag}_lower`, `leg_${tag}_upper`, [pivotX, kneeY, Math.round(kneeZ)], [pivotX - 5, 0, zBase - 7], [pivotX + 5, kneeY + 4, zBase + 7], 'fur', ({ limb, point, cylinderY }) => {
            limb(
              [
                { x: xHip, y: kneeY + 2, z: kneeZ, rxLat: 2.2, rxMed: 2.1, rFront: 2.4, rBack: 2.5 },
                { x: xHip, y: 11.5, z: zBase + (front ? 0.2 : -1.4), rxLat: 2.05, rxMed: 1.9, rFront: 2.2, rBack: 2.2 },
                { x: xHip, y: 5.0, z: zBase + 0.6, rxLat: 2.05, rxMed: 1.95, rFront: 2.2, rBack: 2.1 },
              ],
              (x, y, z) => ({
                color: y <= 14 || (!isFrontStockingWhite && y <= 16) ? pal.ivoryLit(x, y, z) : pal.ivoryShade(x, y, z),
                mat: 'fur',
              }),
              { sideSign: s, capStart: true, capEnd: true },
            );
            point(xHip, 5, zBase - 1.6, pal.ivoryShade, 'fur');
            point(xHip, 4, zBase - 1.8, pal.ivoryShade, 'fur');
            drawEquineHoof(point, cylinderY, xHip, zBase, pal);
          });
        }
      }
    },
  });
}

export const ASSET_ENTRY = buildSteppeBeastEntry({
  id: ASSET_ID,
  name: '风原栗白花斑野马',
  nameEn: 'Steppe Painted Mustang Stallion',
  lore: '驰骋于风草高原的无羁野马头马。象牙白毛皮上晕染栗棕与暖赭花斑，高昂颈项披挂墨褐飞鬃，修长蹄足覆着白袜与乌青角蹄，随烈风奔腾宛若跃动云影。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['steppe_windgrass_plateau', 'windscar_prairie'],
  tier: 2,
  rigCategory: 'quadruped',
  sizeTier: 'large_swift_ungulate',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.315, y: 0, z: -1.23 }),
    max: Object.freeze({ x: 0.315, y: 2.01, z: 1.23 }),
  }),
  colliders: Object.freeze([
    Object.freeze({
      id: `col_${ASSET_ID}`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: ASSET_ID,
      floorId: 0,
      revision: 1,
      tag: 'steppe_mustang_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.36, y: 0, z: -1.2 }),
        max: Object.freeze({ x: 0.36, y: 1.98, z: 1.2 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 112,
  declaredVertices: 5400,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 17,
  tags: ['fauna', 'creature', 'horse', 'mustang', 'pinto', 'steppe', 'ungulate', BIOME_ID],
  combatStats: {
    level: 4,
    maxHp: 72,
    ac: 13,
    speed: 21.0,
    abilities: { STR: 16, DEX: 17, CON: 14, INT: 3, WIS: 13, CHA: 11 },
    actions: ['hoof_strike', 'steppe_gallop_charge'],
    xpReward: 420,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.56, z: 0.3 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'saddle', parentBoneId: 'torso', position: Object.freeze({ x: 0, y: 0.34, z: 0.04 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#261710', eyelidHex: '#3b2c26' },
    mouth: { bone: 'head', lipHex: '#3b2c26', backingHex: '#1e1614' },
    overlays: { eyeGlow01: 0.08, eyeGlowHex: '#a36426' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 38, elevationDeg: 18, primary: 'fur', secondary: 'ashlar', fixed: 'eyelid_skin' },
  buildVisual: buildSteppePaintedMustangStallionVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
