/**
 * @file src/content/packs/fauna/wilderness_prey_and_herds/crt_meadow_sunlit_whitetail_doe.js
 * Meadow Sunlit Whitetail Doe (`crt_meadow_sunlit_whitetail_doe`).
 * Biome: `wildflower_meadow` (vs = 0.028m).
 *
 * Graceful warm-fawn meadow deer doe (`quadruped`, 7 bones, 13 drawCalls):
 * - Slender nimble cervid torso (`fur`) with warm cinnamon dorsal ridge,
 *   crisp dappled cream-white summer spots along the flanks, and soft cream
 *   underbelly, chest bib, throat patch, and inner thighs.
 * - Tall proud arched neck, delicate oval wedge head, tall alert leaf-shaped
 *   perked ears with soft blush-cream inner cups, dark velvety nose pad
 *   (`eyelid_skin`), and symmetric bright dark-amber `eye_cornea` eyes.
 * - Signature upright flicked white flag tail and slender long dark-hoofed legs
 *   ending in compact cloven slate hooves (`ashlar`) grounded flat at y = 0..2.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  buildWildernessHerdEntry,
  buildWildernessHerdRig,
} from './wildernessHerdsRigKit.js';

export const ASSET_ID = 'crt_meadow_sunlit_whitetail_doe';
export const BIOME_ID = 'wildflower_meadow';
export const POLITY_ID = 'concord_emerald_bough';
export const VOXEL_SIZE_METERS = 0.028;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['fur', 'ashlar', 'eyelid_skin', 'eye_cornea']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'cervid_meadow_grazer',
  archetype: 'graceful_ungulate',
  intelligenceTier: 'Instinct',
  dignityTier: 'MeadowWhitetailDoe',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.08,
  moodTint: Object.freeze([0.74, 0.44, 0.16]),
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.14, 0.196, 0.168]),
      max: Object.freeze([-0.084, 0.252, 0.224]),
    }),
    center: Object.freeze([-0.112, 0.224, 0.196]),
    facing: Object.freeze([-0.86, 0, 0.51]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#9e5d20',
    eyelidHex: '#2e1d13',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.084, 0.196, 0.168]),
      max: Object.freeze([0.14, 0.252, 0.224]),
    }),
    center: Object.freeze([0.112, 0.224, 0.196]),
    facing: Object.freeze([0.86, 0, 0.51]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#9e5d20',
    eyelidHex: '#2e1d13',
    nocturnal: false,
  }),
]);

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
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
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 1.95,
  sway: 0.022,
  lateral: 0.014,
  counter: 0.028,
  tailLag: 0.78,
  crestLag: 0.24,
  breathHz: 0.42,
  breath: 0.009,
  curiosity: 0.48,
  windup: 0.34,
  strike: 0.16,
  recovery: 0.4,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'whitetail_sunlit_summer_fawn',
    look: Object.freeze({ form: 'summer_fawn', biome: BIOME_ID }),
    summaryZh: '暖阳白尾母鹿：金栗夏毛点缀乳白梅花斑，雪白喉腹与高翘白旗尾',
  }),
  Object.freeze({
    id: 'whitetail_autumn_russet_doe',
    look: Object.freeze({ form: 'autumn_russet', biome: 'sunlit_glade' }),
    summaryZh: '秋林赭褐母鹿：赭棕柔绒冬衣配淡霜斑点，浅奶胸腹与警觉长耳',
  }),
]);

const P_SUMMER = Object.freeze({
  fawnLit: paint('fur', 0xc98b50, { variance: 0.05 }),
  fawnMain: paint('fur', 0xad703c, { variance: 0.05 }),
  fawnShade: paint('fur', 0x875129, { variance: 0.05 }),
  dorsalDeep: paint('fur', 0x63381c, { variance: 0.04 }),
  creamLit: paint('fur', 0xf2ebdc, { variance: 0.03 }),
  creamShade: paint('fur', 0xd9cfba, { variance: 0.04 }),
  spotCream: paint('fur', 0xf5efe0, { variance: 0.02 }),
  earInner: paint('fur', 0xdcb4a2, { variance: 0.03 }),
  earEdge: paint('fur', 0x3b261b, { variance: 0.04 }),
  muzzleDark: paint('plaster', 0x2f211c, { variance: 0.03 }),
  nostril: paint('plaster', 0x1a1210, { variance: 0.02 }),
  hoofWall: paint('ashlar', 0x2d2a28, { variance: 0.04 }),
  hoofSole: paint('ashlar', 0x1a1817, { variance: 0.03 }),
  hoofRim: paint('ashlar', 0x4f4944, { variance: 0.04 }),
  eyeIris: 0x9e591c,
  eyePupil: 0x160c07,
  eyeGlint: 0xfff6e0,
});

const P_AUTUMN = Object.freeze({
  ...P_SUMMER,
  fawnLit: paint('fur', 0xa67452, { variance: 0.05 }),
  fawnMain: paint('fur', 0x885c40, { variance: 0.05 }),
  fawnShade: paint('fur', 0x694530, { variance: 0.05 }),
  dorsalDeep: paint('fur', 0x4a2f21, { variance: 0.04 }),
  spotCream: paint('fur', 0xe0d6c2, { variance: 0.03 }),
});

const DOE_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.16, 0.16], ry: [-0.22, 0.22], rz: [-0.1, 0.1], bend: 0.28 }),
  head: jointLimits('head', false, { rx: [-0.42, 0.56], ry: [-0.52, 0.52], rz: [-0.22, 0.22], bend: 0.74 }),
  tail: jointLimits('tail', false, { rx: [-0.36, 0.42], ry: [-0.48, 0.48], rz: [-0.2, 0.2], bend: 0.62 }),
});

function buildDoeProfile() {
  return anatomicalProfile([
    { z: -20, cy: 29.8, rx: 4.0, ryTop: 4.6, ryBot: 4.0, station: ANATOMY_STATIONS.muscular_croup },
    { z: -12, cy: 30.2, rx: 6.4, ryTop: 6.8, ryBot: 5.8, station: ANATOMY_STATIONS.muscular_croup },
    { z: -2, cy: 29.2, rx: 5.8, ryTop: 6.0, ryBot: 5.2, station: ANATOMY_STATIONS.tucked_flank },
    { z: 8, cy: 29.6, rx: 6.5, ryTop: 6.8, ryBot: 6.6, station: ANATOMY_STATIONS.deep_ribcage },
    { z: 15, cy: 30.8, rx: 6.0, ryTop: 7.4, ryBot: 6.4, station: ANATOMY_STATIONS.withers_crest },
    { z: 20, cy: 30.2, rx: 4.8, ryTop: 5.4, ryBot: 5.2, station: ANATOMY_STATIONS.chest_keel },
  ]);
}

const SUMMER_SPOTS = Object.freeze([
  [-11.5, 33.4], [-7.5, 31.8], [-3.8, 33.8], [0.2, 31.6], [4.0, 33.2], [7.6, 31.8],
  [-13.5, 30.2], [-9.2, 29.6], [-5.4, 30.6], [-1.5, 29.8], [2.4, 30.4], [6.2, 29.6],
  [-15.2, 32.0], [-10.0, 34.4], [-0.8, 34.4], [9.8, 33.0],
]);

function isDappledSpot(x, y, z) {
  if (Math.abs(x) < 3.4 || y < 28.4 || y > 35.6) return false;
  for (let i = 0; i < SUMMER_SPOTS.length; i += 1) {
    const [sz, sy] = SUMMER_SPOTS[i];
    const sideShift = x > 0 ? 0.5 : -0.4;
    if (Math.hypot(z - (sz + sideShift), (y - sy) * 1.15) <= 1.15) return true;
  }
  return false;
}

function drawCervidHoof(point, cylinderY, cx, cz, pal) {
  cylinderY(cx, 3, 4, cz + 0.4, 1.85, 1.65, pal.fawnShade, 'fur');
  cylinderY(cx, 0, 2, cz + 0.5, 2.15, 1.9, (x, y, z) => (
    y === 0 ? pal.hoofSole(x, y, z) : (z >= cz + 2.0 ? pal.hoofRim(x, y, z) : pal.hoofWall(x, y, z))
  ), 'ashlar');
  point(cx, 0, cz + 2.4, pal.dorsalDeep, 'fur');
  point(cx, 1, cz + 2.3, pal.dorsalDeep, 'fur');
  // Delicate dewclaw nub at rear pastern
  point(cx, 3, cz - 1.0, pal.hoofWall, 'ashlar');
  point(cx, 4, cz - 1.0, pal.hoofWall, 'ashlar');
}

function attachDoeMotion(handle) {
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
      if (head) head.rotation.x = 0.46 + 0.05 * Math.sin(t * 2.1);
      if (tail) tail.rotation.x = -0.1 + 0.06 * Math.sin(t * 3.0);
    } else if (clip === 'idle' || clip === 'guard') {
      if (head) {
        head.rotation.y = 0.16 * Math.sin(t * 0.95);
        head.rotation.x = -0.05 + 0.04 * Math.sin(t * 1.6);
      }
      if (tail) tail.rotation.y = 0.24 * Math.sin(t * 2.8);
    } else if (clip === 'attack' || clip === 'special') {
      if (torso) torso.rotation.x = -0.15 * Math.sin(actionT * 5.0);
      if (head) head.rotation.x = -0.18 * Math.sin(actionT * 5.0);
    }
    torso?.object3D?.rotation?.set?.(torso.rotation.x, torso.rotation.y, torso.rotation.z);
    head?.object3D?.rotation?.set?.(head.rotation.x, head.rotation.y, head.rotation.z);
    tail?.object3D?.rotation?.set?.(tail.rotation.x, tail.rotation.y, tail.rotation.z);
    return true;
  };
}

export function buildMeadowSunlitWhitetailDoeVisual(ctx = {}) {
  const form = ctx.look?.form || 'summer_fawn';
  const pal = form === 'autumn_russet' ? P_AUTUMN : P_SUMMER;
  const profile = buildDoeProfile();

  return buildWildernessHerdRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'quadruped',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: null,
    availableActions: AVAILABLE_ACTIONS,
    limits: DOE_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachDoeMotion,
    sculpt(part) {
      // 1. Slender dappled warm-fawn meadow doe torso with cream belly & chest bib (1 draw: fur)
      part('torso', 'root', [0, 30, 0], [-10, 20, -22], [10, 42, 22], 'fur', ({ loft }) => {
        loft(
          profile,
          -19,
          19,
          (x, y, z, v) => {
            if (y <= 25.6 || (z >= 15 && y <= 29.0 && Math.abs(x) <= 3.6)) {
              return { color: v < -0.5 ? pal.creamShade(x, y, z) : pal.creamLit(x, y, z), mat: 'fur' };
            }
            if (z <= -15.5 && y <= 29.0) {
              return { color: pal.creamLit(x, y, z), mat: 'fur' };
            }
            if (v > 0.72 && Math.abs(x) <= 1.4) {
              return { color: pal.dorsalDeep(x, y, z), mat: 'fur' };
            }
            if (isDappledSpot(x, y, z)) {
              return { color: pal.spotCream(x, y, z), mat: 'fur' };
            }
            if (v > 0.35) return { color: pal.fawnLit(x, y, z), mat: 'fur' };
            if (v < -0.2) return { color: pal.fawnShade(x, y, z), mat: 'fur' };
            return { color: pal.fawnMain(x, y, z), mat: 'fur' };
          },
          { capStart: true, capEnd: true },
        );
      });

      // 2. Graceful arched neck, cream throat patch, delicate doe head, tall perked ears & amber eyes (3 draws)
      part('head', 'torso', [0, 34, 15], [-10, 28, 10], [10, 62, 38], 'fur', ({ sweep, ellipsoid, rod, placeSymmetricEyePair }) => {
        // Slim graceful rising cervid neck with snowy-cream throat bib
        sweep(
          [
            { x: 0, y: 32.5, z: 14.5, rx: 4.5, ry: 5.0 },
            { x: 0, y: 39.2, z: 17.5, rx: 3.6, ry: 4.2 },
            { x: 0, y: 45.4, z: 19.6, rx: 3.1, ry: 3.5 },
            { x: 0, y: 48.6, z: 21.0, rx: 3.0, ry: 3.2 },
          ],
          (x, y, z) => ({
            color: z >= 20.5 && Math.abs(x) <= 2.4 && y <= 46.8
              ? pal.creamLit(x, y, z)
              : y >= 42 && Math.abs(x) <= 1.2 && z <= 19.5
                ? pal.dorsalDeep(x, y, z)
                : pal.fawnMain(x, y, z),
            mat: 'fur',
          }),
          { capStart: true, capEnd: true },
        );

        // Delicate oval deer cranium with wider orbital cheeks & cream throat under-jaw
        ellipsoid(0, 48.6, 22.8, 4.35, 3.85, 4.35, (x, y, z) => (
          y >= 51.0 && Math.abs(x) <= 1.4
            ? pal.dorsalDeep(x, y, z)
            : y <= 46.5 && z >= 23.2
              ? pal.creamLit(x, y, z)
              : pal.fawnMain(x, y, z)
        ), 'fur');

        // Soft cheek eye-ring collars hugging the recessed lateral sockets
        for (const s of [-1, 1]) {
          ellipsoid(s * 3.55, 47.4, 22.8, 1.15, 1.75, 2.0, pal.creamShade, 'fur');
        }

        // Tapered graceful cervid snout angling slightly downward
        sweep(
          [
            { x: 0, y: 47.4, z: 25.0, rx: 2.7, ry: 2.6 },
            { x: 0, y: 45.8, z: 28.6, rx: 2.1, ry: 2.1 },
            { x: 0, y: 44.6, z: 31.6, rx: 1.75, ry: 1.7 },
          ],
          (x, y, z) => ({
            color: y <= 44.4
              ? pal.creamLit(x, y, z)
              : Math.abs(x) <= 1.0 && y >= 46.6
                ? pal.fawnShade(x, y, z)
                : pal.fawnLit(x, y, z),
            mat: 'fur',
          }),
          { capStart: true, capEnd: true },
        );

        // Velvety dark deer nose pad & crisp nostril recesses (`eyelid_skin`)
        ellipsoid(0, 44.4, 32.8, 1.75, 1.55, 1.4, (x, y, z) => (
          z >= 33.6 && Math.abs(x) === 1 && y >= 44.5 ? pal.nostril(x, y, z) : pal.muzzleDark(x, y, z)
        ), 'eyelid_skin');

        // Tall expressive leaf-shaped perked doe ears angled out & forward (thick for LOD1!)
        for (const s of [-1, 1]) {
          rod(
            [
              [s * 2.4, 51.0, 20.6, 1.55],
              [s * 4.8, 54.4, 21.0, 1.8, 2.0, 1.25],
              [s * 6.4, 57.6, 21.6, 1.5, 1.8, 1.15],
              [s * 7.2, 59.6, 22.0, 1.1, 1.2, 1.0],
            ],
            (_x, _y, z, t) => (
              t > 0.72
                ? pal.earEdge
                : z >= 21.4 && t > 0.15 && t < 0.72
                  ? pal.earInner
                  : pal.fawnMain
            ),
            'fur',
          );
        }

        // Subtle dark upper eyelid rim flush behind/above orbital curve (`eyelid_skin`)
        for (const s of [-1, 1]) {
          ellipsoid(s * 3.7, 48.9, 23.0, 0.9, 0.55, 1.35, pal.muzzleDark, 'eyelid_skin');
        }

        // Symmetric LOD1-locked bright dark-amber `eye_cornea` eyes nestled flush in orbital sockets
        placeSymmetricEyePair({
          xStart: 3,
          yEven: 46,
          zEven: 22,
          width: 2,
          height: 2,
          depth: 3,
          irisHex: pal.eyeIris,
          pupilHex: pal.eyePupil,
          glintHex: pal.eyeGlint,
          mat: 'eye_cornea',
        });
      });

      // 3. Signature upright flicked white flag tail (1 draw: fur)
      part('tail', 'torso', [0, 31, -18], [-6, 26, -28], [6, 44, -14], 'fur', ({ rod, ellipsoid }) => {
        rod(
          [
            [0, 31.2, -18.0, 2.2],
            [0, 34.4, -21.2, 2.5, 2.2, 1.8],
            [0, 38.4, -22.2, 2.3, 2.1, 1.6],
            [0, 41.2, -21.6, 1.5, 1.5, 1.3],
          ],
          (x, _y, z, t) => (
            z >= -20.5 && Math.abs(x) <= 1.2 && t > 0.25 ? pal.fawnShade : pal.creamLit
          ),
          'fur',
        );
        // Fluffy bright white underside plume facing rear
        ellipsoid(0, 35.6, -22.4, 2.4, 3.2, 1.6, pal.creamLit, 'fur');
      });

      // 4-7. Slender agile deer legs with cream inner sheen & compact cloven slate hooves (2 draws each)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        for (const [front, zBase] of [[true, 13], [false, -14]]) {
          const tag = (front ? 'F' : 'B') + side;
          const xHip = s * (front ? 4.4 : 4.6);
          part(`leg_${tag}`, 'torso', [xHip, 27, zBase], [xHip - 4, 0, zBase - 6], [xHip + 4, 34, zBase + 6], 'fur', ({ limb, point, cylinderY }) => {
            limb(
              [
                { x: xHip, y: 30.0, z: zBase, rxLat: front ? 2.9 : 3.4, rxMed: 2.5, rFront: front ? 3.2 : 3.8, rBack: front ? 3.4 : 4.2 },
                { x: xHip, y: 20.0, z: zBase + (front ? 0.5 : -2.8), rxLat: 1.9, rxMed: 1.7, rFront: 2.0, rBack: 2.2 },
                { x: xHip, y: 10.5, z: zBase + (front ? 0.1 : -1.4), rxLat: 1.45, rxMed: 1.4, rFront: 1.55, rBack: 1.55 },
                { x: xHip, y: 4.5, z: zBase + 0.4, rxLat: 1.55, rxMed: 1.45, rFront: 1.6, rBack: 1.55 },
              ],
              (x, y, z) => ({
                color: y <= 9.5
                  ? pal.fawnShade(x, y, z)
                  : s * x < 0 && y >= 14
                    ? pal.creamLit(x, y, z)
                    : y >= 21
                      ? pal.fawnMain(x, y, z)
                      : pal.fawnLit(x, y, z),
                mat: 'fur',
              }),
              { sideSign: s, capStart: true, capEnd: true },
            );
            drawCervidHoof(point, cylinderY, xHip, zBase, pal);
          });
        }
      }
    },
  });
}

export const ASSET_ENTRY = buildWildernessHerdEntry({
  id: ASSET_ID,
  name: '暖阳白尾母鹿',
  nameEn: 'Meadow Sunlit Whitetail Doe',
  lore: '栖息于野花草甸的轻盈白尾母鹿。暖金色夏毛间点缀乳白斑点，雪白喉腹与高翘旗尾在日光下格外醒目，修长叶片耳时刻倾听风中动静。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['wildflower_meadow', 'sunlit_glade'],
  tier: 1,
  rigCategory: 'quadruped',
  sizeTier: 'medium_graceful_cervid',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.238, y: 0, z: -0.812 }),
    max: Object.freeze({ x: 0.238, y: 1.708, z: 0.812 }),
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
      tag: 'whitetail_doe_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.24, y: 0, z: -0.81 }),
        max: Object.freeze({ x: 0.24, y: 1.71, z: 0.81 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 104,
  declaredVertices: 5100,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 13,
  tags: ['fauna', 'creature', 'deer', 'doe', 'whitetail', 'herbivore', 'prey', 'herd', BIOME_ID],
  combatStats: {
    level: 1,
    maxHp: 22,
    ac: 12,
    speed: 19.5,
    abilities: { STR: 9, DEX: 16, CON: 11, INT: 2, WIS: 14, CHA: 10 },
    actions: ['hoof_kick', 'fleet_dash'],
    xpReward: 75,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.42, z: 0.25 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'back', parentBoneId: 'torso', position: Object.freeze({ x: 0, y: 0.19, z: 0 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#2e1d13', eyelidHex: '#3b261b' },
    mouth: { bone: 'head', lipHex: '#2f211c', backingHex: '#1a1210' },
    overlays: { eyeGlow01: 0.06, eyeGlowHex: '#9e5d20' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 38, elevationDeg: 18, primary: 'fur', secondary: 'ashlar', fixed: 'eyelid_skin' },
  buildVisual: buildMeadowSunlitWhitetailDoeVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
