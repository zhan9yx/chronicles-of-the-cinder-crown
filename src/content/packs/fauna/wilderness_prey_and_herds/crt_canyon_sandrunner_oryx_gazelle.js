/**
 * @file src/content/packs/fauna/wilderness_prey_and_herds/crt_canyon_sandrunner_oryx_gazelle.js
 * Canyon Sandrunner Oryx Gazelle (`crt_canyon_sandrunner_oryx_gazelle`).
 * Biome: `amber_canyon_badlands` (vs = 0.028m).
 *
 * Sleek desert-canyon oryx antelope (`quadruped`, 7 bones, 14 drawCalls):
 * - Athletic pale sand-buff body (`fur`) accented by a crisp dark-charcoal
 *   dorsal stripe, chest yoke, and bold horizontal flank stripe dividing the
 *   warm desert coat from the snowy-ivory belly.
 * - Dramatic black-and-cream facial mask (obsidian forehead diamond, nose
 *   bar, and cheek-to-throat bridle bands against crisp ivory cheeks),
 *   topped by long straight ringed obsidian lance-horns (`scale`).
 * - Long corded switch tail with full plumed black tassel (`fur`), expressive
 *   obsidian-amber `eye_cornea` eyes surviving LOD1 symmetrically, and slender
 *   dark-stockinged legs ending in sharp black cloven hooves (`ashlar`).
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  buildWildernessHerdEntry,
  buildWildernessHerdRig,
} from './wildernessHerdsRigKit.js';

export const ASSET_ID = 'crt_canyon_sandrunner_oryx_gazelle';
export const BIOME_ID = 'amber_canyon_badlands';
export const POLITY_ID = 'neutral_steppe_nomad_khanate';
export const VOXEL_SIZE_METERS = 0.028;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['fur', 'scale', 'eyelid_skin', 'ashlar', 'eye_cornea']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'hippotragine_desert_antelope',
  archetype: 'swift_horned_ungulate',
  intelligenceTier: 'Instinct',
  dignityTier: 'CanyonSandrunnerOryx',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.08,
  moodTint: Object.freeze([0.78, 0.48, 0.14]),
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.14, 0.168, 0.168]),
      max: Object.freeze([-0.084, 0.224, 0.224]),
    }),
    center: Object.freeze([-0.112, 0.196, 0.196]),
    facing: Object.freeze([-0.87, 0, 0.49]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#b36b24',
    eyelidHex: '#1b1614',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.084, 0.168, 0.168]),
      max: Object.freeze([0.14, 0.224, 0.224]),
    }),
    center: Object.freeze([0.112, 0.196, 0.196]),
    facing: Object.freeze([0.87, 0, 0.49]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#b36b24',
    eyelidHex: '#1b1614',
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
  attackStyle: 'antler_gore',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 2.08,
  sway: 0.022,
  lateral: 0.015,
  counter: 0.03,
  tailLag: 0.85,
  crestLag: 0.25,
  breathHz: 0.38,
  breath: 0.009,
  curiosity: 0.4,
  windup: 0.4,
  strike: 0.18,
  recovery: 0.42,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'oryx_amber_canyon_sand',
    look: Object.freeze({ form: 'canyon_sand', biome: BIOME_ID }),
    summaryZh: '赤峡沙影剑羚：浅沙皮毛配墨黑面具与侧腹黑带，双直环纹长枪角与黑尾穗',
  }),
  Object.freeze({
    id: 'oryx_mesa_ochre_dusk',
    look: Object.freeze({ form: 'mesa_ochre', biome: 'red_mesa' }),
    summaryZh: '赤台晚赭剑羚：暖赭沙色披肩与栗黑面纹，青铜灰环角与象牙下腹',
  }),
]);

const P_SAND = Object.freeze({
  sandLit: paint('fur', 0xe0cba8, { variance: 0.04 }),
  sandMain: paint('fur', 0xcab18b, { variance: 0.04 }),
  sandShade: paint('fur', 0xa68b67, { variance: 0.04 }),
  ivory: paint('fur', 0xf0eadd, { variance: 0.03 }),
  maskBlack: paint('fur', 0x1e1a18, { variance: 0.03 }),
  maskSoft: paint('fur', 0x332b26, { variance: 0.04 }),
  earInner: paint('fur', 0xe3d6c8, { variance: 0.03 }),
  muzzleDark: paint('plaster', 0x26201d, { variance: 0.03 }),
  nostril: paint('plaster', 0x120e0d, { variance: 0.02 }),
  hornDark: paint('scale', 0x22201f, { variance: 0.03 }),
  hornRing: paint('scale', 0x5c5650, { variance: 0.03 }),
  hornTip: paint('scale', 0x383431, { variance: 0.03 }),
  hoofWall: paint('ashlar', 0x262322, { variance: 0.03 }),
  hoofSole: paint('ashlar', 0x141212, { variance: 0.02 }),
  hoofRim: paint('ashlar', 0x4f4945, { variance: 0.04 }),
  eyeIris: 0xad621d,
  eyePupil: 0x120b08,
  eyeGlint: 0xfff5db,
});

const P_OCHRE = Object.freeze({
  ...P_SAND,
  sandLit: paint('fur', 0xd6a572, { variance: 0.04 }),
  sandMain: paint('fur', 0xb88454, { variance: 0.04 }),
  sandShade: paint('fur', 0x8f623b, { variance: 0.04 }),
  maskBlack: paint('fur', 0x2b1d17, { variance: 0.04 }),
  maskSoft: paint('fur', 0x4a3126, { variance: 0.04 }),
  hornRing: paint('scale', 0x7a6856, { variance: 0.03 }),
});

const ORYX_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.16, 0.16], ry: [-0.22, 0.22], rz: [-0.1, 0.1], bend: 0.28 }),
  head: jointLimits('head', false, { rx: [-0.42, 0.5], ry: [-0.46, 0.46], rz: [-0.2, 0.2], bend: 0.68 }),
  tail: jointLimits('tail', false, { rx: [-0.36, 0.42], ry: [-0.52, 0.52], rz: [-0.24, 0.24], bend: 0.68 }),
});

function buildOryxProfile() {
  return anatomicalProfile([
    { z: -21, cy: 30.8, rx: 4.3, ryTop: 5.0, ryBot: 4.2, station: ANATOMY_STATIONS.muscular_croup },
    { z: -12, cy: 31.2, rx: 6.8, ryTop: 7.2, ryBot: 6.2, station: ANATOMY_STATIONS.muscular_croup },
    { z: -2, cy: 30.4, rx: 6.2, ryTop: 6.4, ryBot: 5.6, station: ANATOMY_STATIONS.tucked_flank },
    { z: 8, cy: 31.2, rx: 7.0, ryTop: 7.6, ryBot: 7.2, station: ANATOMY_STATIONS.deep_ribcage },
    { z: 16, cy: 32.5, rx: 6.6, ryTop: 8.6, ryBot: 7.2, station: ANATOMY_STATIONS.withers_crest },
    { z: 21, cy: 31.6, rx: 5.2, ryTop: 5.8, ryBot: 5.6, station: ANATOMY_STATIONS.chest_keel },
  ]);
}

function drawAntelopeHoof(point, cylinderY, cx, cz, pal) {
  cylinderY(cx, 0, 2, cz + 0.4, 2.25, 1.95, (x, y, z) => (
    y === 0 ? pal.hoofSole(x, y, z) : (z >= cz + 2.1 ? pal.hoofRim(x, y, z) : pal.hoofWall(x, y, z))
  ), 'ashlar');
  point(cx, 0, cz + 2.5, pal.maskBlack, 'fur');
  point(cx, 1, cz + 2.4, pal.maskBlack, 'fur');
  point(cx, 3, cz - 1.0, pal.hoofWall, 'ashlar');
  point(cx, 4, cz - 1.0, pal.hoofWall, 'ashlar');
}

function attachOryxMotion(handle) {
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
      if (head) head.rotation.x = 0.42 + 0.04 * Math.sin(t * 2.1);
    } else if (clip === 'attack' || clip === 'attack_charge') {
      if (head) head.rotation.x = 0.3 * Math.sin(actionT * 5.4);
      if (torso) torso.rotation.x = 0.08 * Math.sin(actionT * 5.4);
    } else if (clip === 'idle' || clip === 'guard') {
      if (head) {
        head.rotation.y = 0.14 * Math.sin(t * 0.9);
        head.rotation.x = -0.04 + 0.03 * Math.sin(t * 1.6);
      }
      if (tail) tail.rotation.y = 0.28 * Math.sin(t * 2.6);
    }
    torso?.object3D?.rotation?.set?.(torso.rotation.x, torso.rotation.y, torso.rotation.z);
    head?.object3D?.rotation?.set?.(head.rotation.x, head.rotation.y, head.rotation.z);
    tail?.object3D?.rotation?.set?.(tail.rotation.x, tail.rotation.y, tail.rotation.z);
    return true;
  };
}

export function buildCanyonSandrunnerOryxGazelleVisual(ctx = {}) {
  const form = ctx.look?.form || 'canyon_sand';
  const pal = form === 'mesa_ochre' ? P_OCHRE : P_SAND;
  const profile = buildOryxProfile();

  return buildWildernessHerdRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'quadruped',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: null,
    availableActions: AVAILABLE_ACTIONS,
    limits: ORYX_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachOryxMotion,
    sculpt(part) {
      // 1. Sleek sand-buff oryx torso with bold charcoal flank stripe, dorsal line & ivory belly (1 draw: fur)
      part('torso', 'root', [0, 31, 0], [-10, 20, -24], [10, 44, 24], 'fur', ({ loft }) => {
        loft(
          profile,
          -20,
          20,
          (x, y, z, v) => {
            // Continuous crisp dark dorsal spine line & tailhead yoke
            if (v >= 0.74 && Math.abs(x) <= 1.45) return { color: pal.maskBlack(x, y, z), mat: 'fur' };
            if (z <= -16.5 && y >= 31.8) return { color: pal.maskBlack(x, y, z), mat: 'fur' };
            // Dramatic bold horizontal flank stripe above bright ivory belly
            if (y >= 26.2 && y <= 29.0 && Math.abs(x) >= 3.2) {
              return { color: pal.maskBlack(x, y, z), mat: 'fur' };
            }
            // Dark chest keel apron connecting shoulder stripes
            if (z >= 14.5 && y <= 29.5) return { color: pal.maskBlack(x, y, z), mat: 'fur' };
            if (y < 26.2) return { color: pal.ivory(x, y, z), mat: 'fur' };
            if (v > 0.34) return { color: pal.sandLit(x, y, z), mat: 'fur' };
            if (v < -0.1) return { color: pal.sandShade(x, y, z), mat: 'fur' };
            return { color: pal.sandMain(x, y, z), mat: 'fur' };
          },
          { capStart: true, capEnd: true },
        );
      });

      // 2. Regal neck, black-and-cream masked face, twin straight ringed lance-horns & eyes (4 draws)
      part('head', 'torso', [0, 36, 16], [-12, 28, -8], [12, 82, 40], 'fur', ({ sweep, ellipsoid, rod, placeSymmetricEyePair }) => {
        // Tall upright desert-oryx neck with dark throat stripe & crisp dorsal mane crest
        sweep(
          [
            { x: 0, y: 34.0, z: 15.5, rx: 4.8, ry: 5.5 },
            { x: 0, y: 41.0, z: 18.2, rx: 3.9, ry: 4.6 },
            { x: 0, y: 47.0, z: 20.2, rx: 3.4, ry: 3.9 },
            { x: 0, y: 50.5, z: 21.8, rx: 3.2, ry: 3.4 },
          ],
          (x, y, z) => ({
            color: (z <= 19.6 && Math.abs(x) <= 1.2) || (z >= 21.4 && Math.abs(x) <= 1.6 && y <= 46.5)
              ? pal.maskBlack(x, y, z)
              : pal.sandMain(x, y, z),
            mat: 'fur',
          }),
          { capStart: true, capEnd: true },
        );

        // Short erect dark dorsal neck mane ridge
        rod(
          [
            [0, 39.5, 13.8, 1.3],
            [0, 46.2, 16.4, 1.25],
            [0, 52.0, 18.6, 1.15],
          ],
          pal.maskBlack,
          'fur',
        );

        // Crisp ivory-white oryx cranium marked with iconic black forehead diamond & cheek bridle
        ellipsoid(0, 50.8, 23.6, 4.3, 3.9, 4.5, (x, y, z) => {
          // Black forehead diamond patch between horn bases
          if (y >= 52.0 && z >= 25.0 && Math.abs(x) <= 1.7) return pal.maskBlack(x, y, z);
          // Bold black cheek-to-throat bridle band behind eye
          if (Math.abs(x) >= 2.2 && z <= 22.8 && y <= 50.2) return pal.maskBlack(x, y, z);
          return pal.ivory(x, y, z);
        }, 'fur');

        // Tapered ivory face with dramatic black nose bridge bar & side cheek stripes
        sweep(
          [
            { x: 0, y: 49.0, z: 26.0, rx: 2.8, ry: 2.8 },
            { x: 0, y: 47.0, z: 29.8, rx: 2.2, ry: 2.2 },
            { x: 0, y: 45.4, z: 33.2, rx: 1.85, ry: 1.8 },
          ],
          (x, y, z) => ({
            color: (Math.abs(x) <= 1.1 && y >= 47.6) || (Math.abs(x) >= 1.5 && y <= 47.2 && z <= 31.2)
              ? pal.maskBlack(x, y, z)
              : pal.ivory(x, y, z),
            mat: 'fur',
          }),
          { capStart: true, capEnd: true },
        );

        // Velvety dark muzzle & nostrils (`eyelid_skin`)
        ellipsoid(0, 45.2, 34.4, 1.85, 1.65, 1.45, (x, y, z) => (
          z >= 35.2 && Math.abs(x) === 1 && y >= 45.2 ? pal.nostril(x, y, z) : pal.muzzleDark(x, y, z)
        ), 'eyelid_skin');

        // Slender pointed ivory-and-black oryx ears swept alertly behind horn bases
        for (const s of [-1, 1]) {
          rod(
            [
              [s * 2.8, 52.2, 21.4, 1.45],
              [s * 5.2, 54.8, 20.6, 1.45, 1.55, 1.15],
              [s * 6.8, 57.0, 20.0, 1.1, 1.2, 1.0],
            ],
            (_x, _y, z, t) => (t > 0.7 ? pal.maskBlack : z >= 20.8 ? pal.earInner : pal.ivory),
            'fur',
          );
        }

        // Hero twin straight ringed obsidian lance-horns (`scale`, ~28 vox spears, clean V-spread!)
        for (const s of [-1, 1]) {
          rod(
            [
              [s * 2.1, 53.6, 22.8, 1.7],
              [s * 3.4, 61.6, 16.0, 1.52],
              [s * 4.8, 69.8, 8.6, 1.38],
              [s * 6.2, 77.6, 1.2, 1.2],
            ],
            (x, y, z, t) => {
              if (t > 0.78) return pal.hornTip(x, y, z);
              const ring = Math.sin(t * 48.0);
              return ring > 0.35 ? pal.hornRing(x, y, z) : pal.hornDark(x, y, z);
            },
            'scale',
          );
        }

        // Symmetric LOD1-locked obsidian-amber `eye_cornea` eyes recessed cleanly in cream cheek
        placeSymmetricEyePair({
          xStart: 3,
          yEven: 48,
          zEven: 23,
          width: 2,
          height: 2,
          depth: 3,
          irisHex: pal.eyeIris,
          pupilHex: pal.eyePupil,
          glintHex: pal.eyeGlint,
          mat: 'eye_cornea',
        });
      });

      // 3. Slender corded tail with lush black tufted switch tassel (1 draw: fur)
      part('tail', 'torso', [0, 32, -20], [-6, 11, -34], [6, 36, -16], 'fur', ({ rod, ellipsoid }) => {
        rod(
          [
            [0, 32.0, -19.5, 1.85],
            [0, 26.8, -24.2, 1.55],
            [0, 20.6, -26.8, 1.4],
            [0, 16.0, -28.0, 1.35],
          ],
          (_x, _y, _z, t) => (t > 0.25 ? pal.maskBlack : pal.sandShade),
          'fur',
        );
        ellipsoid(0, 14.5, -28.4, 2.0, 2.8, 1.8, pal.maskBlack, 'fur');
      });

      // 4-7. Athletic desert-antelope legs with dark thigh/shoulder bands, white lower cannons & black hooves
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        for (const [front, zBase] of [[true, 14], [false, -15]]) {
          const tag = (front ? 'F' : 'B') + side;
          const xHip = s * (front ? 4.8 : 5.0);
          part(`leg_${tag}`, 'torso', [xHip, 28, zBase], [xHip - 4, 0, zBase - 6], [xHip + 4, 36, zBase + 6], 'fur', ({ limb, point, cylinderY }) => {
            limb(
              [
                { x: xHip, y: 31.5, z: zBase, rxLat: front ? 3.2 : 3.8, rxMed: 2.7, rFront: front ? 3.4 : 4.0, rBack: front ? 3.6 : 4.4 },
                { x: xHip, y: 20.5, z: zBase + (front ? 0.5 : -2.8), rxLat: 2.1, rxMed: 1.85, rFront: 2.2, rBack: 2.4 },
                { x: xHip, y: 10.5, z: zBase + (front ? 0.1 : -1.4), rxLat: 1.55, rxMed: 1.45, rFront: 1.65, rBack: 1.65 },
                { x: xHip, y: 4.5, z: zBase + 0.4, rxLat: 1.65, rxMed: 1.5, rFront: 1.7, rBack: 1.6 },
              ],
              (x, y, z) => ({
                color: y >= 19.0 && y <= 27.5
                  ? pal.maskBlack(x, y, z)
                  : y <= 18.0
                    ? pal.ivory(x, y, z)
                    : pal.sandMain(x, y, z),
                mat: 'fur',
              }),
              { sideSign: s, capStart: true, capEnd: true },
            );
            drawAntelopeHoof(point, cylinderY, xHip, zBase, pal);
          });
        }
      }
    },
  });
}

export const ASSET_ENTRY = buildWildernessHerdEntry({
  id: ASSET_ID,
  name: '赤峡沙影剑羚',
  nameEn: 'Canyon Sandrunner Oryx Gazelle',
  lore: '疾驰于琥珀峡谷荒漠的优雅剑羚。浅沙毛皮配利落墨黑侧纹与黑白面具，双角如笔直环纹长枪刺向苍穹，尾端黑穗随风扬起黄沙。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['amber_canyon_badlands', 'red_mesa'],
  tier: 2,
  rigCategory: 'quadruped',
  sizeTier: 'medium_desert_antelope',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.238, y: 0, z: -0.924 }),
    max: Object.freeze({ x: 0.238, y: 2.212, z: 0.924 }),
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
      tag: 'canyon_oryx_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.24, y: 0, z: -0.92 }),
        max: Object.freeze({ x: 0.24, y: 2.21, z: 0.92 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 112,
  declaredVertices: 5400,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'creature', 'oryx', 'gazelle', 'antelope', 'canyon', 'herbivore', 'prey', 'herd', BIOME_ID],
  combatStats: {
    level: 2,
    maxHp: 34,
    ac: 13,
    speed: 22.0,
    abilities: { STR: 12, DEX: 17, CON: 13, INT: 2, WIS: 13, CHA: 10 },
    actions: ['lance_horn_thrust', 'sand_sprint'],
    xpReward: 140,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.42, z: 0.24 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'horns', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.98, z: -0.24 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#1e1a18', eyelidHex: '#26201d' },
    mouth: { bone: 'head', lipHex: '#26201d', backingHex: '#120e0d' },
    overlays: { eyeGlow01: 0.06, eyeGlowHex: '#b36b24' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 38, elevationDeg: 18, primary: 'fur', secondary: 'scale', fixed: 'ashlar' },
  buildVisual: buildCanyonSandrunnerOryxGazelleVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
