/**
 * @file src/content/packs/fauna/desert_canyon_mythic_monsters/crt_desert_sunscar_jackal_stalker.js
 * Desert Sunscar Jackal Stalker (`crt_desert_sunscar_jackal_stalker`).
 * Biome: `amber_canyon_badlands` (vs = 0.028m).
 *
 * Lean swift canyon jackal predator (`quadruped`, 7 bones, 11 drawCalls):
 * - Sleek deep-chested, tucked-waist golden-ochre fur torso (`fur`) with
 *   dorsal sunscar sable striping, pale cream chest/belly ruff, and a vibrant
 *   turquoise nomad woven collar-wrap (`fabric`) pinned with a small bronze
 *   clasp (`brass`).
 * - Alert arched neck & narrow angular jackal skull crowned by tall pointed
 *   dark-tipped ears (`fur`, `skin_living`), dark nose pad, and bright amber
 *   even-aligned `eye_cornea` eyes.
 * - Long bushy golden-ochre brush tail tipped in espresso sable (`fur`).
 * - Swift articulated digitigrade limbs grounded 3 vox thick at y = 0..2 (`fur`).
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  buildDesertCreatureEntry,
  buildDesertCreatureRig,
  hash3,
  lerpHex,
} from './desertMonsterRigKit.js';

export const ASSET_ID = 'crt_desert_sunscar_jackal_stalker';
export const BIOME_ID = 'amber_canyon_badlands';
export const POLITY_ID = 'neutral_steppe_nomad_khanate';
export const VOXEL_SIZE_METERS = 0.028;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['fur', 'fabric', 'brass', 'eye_cornea', 'skin_living']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'canid_predator',
  archetype: 'quadruped_stalker',
  intelligenceTier: 'Instinct',
  dignityTier: 'CanyonPackHunter',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Slit',
  nocturnalDilate: true,
  nightGlow: 0.45,
  moodTint: Object.freeze([1.0, 0.72, 0.16]),
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.14, 0.308, 0.252]),
      max: Object.freeze([-0.056, 0.392, 0.364]),
    }),
    center: Object.freeze([-0.098, 0.35, 0.308]),
    facing: Object.freeze([-0.42, 0.06, 0.9]),
    voxelSize: VS,
    pupilShape: 'Slit',
    irisHex: '#ffad24',
    eyelidHex: '#593b1f',
    nocturnal: true,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.056, 0.308, 0.252]),
      max: Object.freeze([0.14, 0.392, 0.364]),
    }),
    center: Object.freeze([0.098, 0.35, 0.308]),
    facing: Object.freeze([0.42, 0.06, 0.9]),
    voxelSize: VS,
    pupilShape: 'Slit',
    irisHex: '#ffad24',
    eyelidHex: '#593b1f',
    nocturnal: true,
  }),
]);

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_charge',
  'special',
  'backstep',
  'hit_flinch',
  'stagger',
  'sleep',
  'death',
]);

export const MOTION_PROFILE = Object.freeze({
  archetype: 'quadruped',
  anatomicalPreset: 'canine',
  bendSign: -1,
  attackStyle: 'canid_lunge_bite',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 2.0,
  sway: 0.032,
  lateral: 0.015,
  counter: 0.04,
  tailLag: 0.78,
  breathHz: 0.5,
  breath: 0.01,
  curiosity: 0.35,
  windup: 0.32,
  strike: 0.14,
  recovery: 0.36,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'sunscar_ochre_turquoise',
    look: Object.freeze({ form: 'ochre_turquoise', biome: BIOME_ID }),
    summaryZh: '日瘢金豺猎手：金赭流毛与深褐背斑、松石游牧围领、高耸黑尖耳与琥珀瞳眸',
  }),
  Object.freeze({
    id: 'dusk_canyon_crimson',
    look: Object.freeze({ form: 'dusk_crimson', biome: 'red_mesa' }),
    summaryZh: '暮峡赤豺猎手：赤赭暖金皮毛、绯红游牧织领、墨棕耳尖与烈金眼眸',
  }),
]);

const P_OCHRE = Object.freeze({
  furTop: paint('fur', 0xd69a42, { variance: 0.05 }),
  furMain: paint('fur', 0xc28030, { variance: 0.06 }),
  furShade: paint('fur', 0x8a5422, { variance: 0.05 }),
  furSable: paint('fur', 0x3b2618, { variance: 0.05 }),
  furCream: paint('fur', 0xf0e0bc, { variance: 0.04 }),
  furStocking: paint('fur', 0x694224, { variance: 0.04 }),
  earInner: paint('plaster', 0xb87e64, { variance: 0.04 }),
  noseDark: 0x261a14,
  clawDark: 0x241a14,
  wrapDark: paint('silk', 0x105d66, { variance: 0.05 }),
  wrapMain: paint('silk', 0x1e9ba3, { variance: 0.05 }),
  wrapBright: paint('silk', 0x56d1cf, { variance: 0.04 }),
  wrapGold: paint('silk', 0xe0b24e, { variance: 0.04 }),
  brassMain: paint('metal', 0xc99636, { variance: 0.04 }),
  brassBright: paint('metal', 0xf0c75e, { variance: 0.04 }),
  eyeIris: 0xffad24,
  eyePupil: 0x1a0e05,
  eyeGlint: 0xfff8db,
});

const P_CRIMSON = Object.freeze({
  ...P_OCHRE,
  furTop: paint('fur', 0xc97d38, { variance: 0.05 }),
  furMain: paint('fur', 0xa85b28, { variance: 0.06 }),
  furSable: paint('fur', 0x2b1912, { variance: 0.05 }),
  wrapDark: paint('silk', 0x631d1d, { variance: 0.05 }),
  wrapMain: paint('silk', 0xa83630, { variance: 0.05 }),
  wrapBright: paint('silk', 0xd66b51, { variance: 0.04 }),
  eyeIris: 0xffc83b,
});

const JACKAL_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.22, 0.22], ry: [-0.24, 0.24], rz: [-0.14, 0.14], bend: 0.34 }),
  head: jointLimits('head', false, { rx: [-0.4, 0.45], ry: [-0.55, 0.55], rz: [-0.28, 0.28], bend: 0.72 }),
  tail: jointLimits('tail', false, { rx: [-0.36, 0.44], ry: [-0.52, 0.52], rz: [-0.22, 0.22], bend: 0.65 }),
});

function buildJackalProfile() {
  return anatomicalProfile([
    { z: -18, cy: 26.8, rx: 3.4, ryTop: 4.0, ryBot: 3.4, station: ANATOMY_STATIONS.muscular_croup },
    { z: -11, cy: 27.2, rx: 5.8, ryTop: 5.8, ryBot: 5.0, station: ANATOMY_STATIONS.muscular_croup },
    { z: -2, cy: 26.8, rx: 5.0, ryTop: 5.6, ryBot: 4.2, station: ANATOMY_STATIONS.tucked_flank },
    { z: 7, cy: 27.2, rx: 6.2, ryTop: 6.8, ryBot: 6.6, station: ANATOMY_STATIONS.deep_ribcage },
    { z: 14, cy: 28.0, rx: 6.4, ryTop: 7.4, ryBot: 6.8, station: ANATOMY_STATIONS.withers_crest },
    { z: 19, cy: 28.8, rx: 4.8, ryTop: 5.8, ryBot: 5.4, station: ANATOMY_STATIONS.chest_keel },
  ]);
}

function attachJackalMotion(handle) {
  const baseAnimate = handle.animate?.bind(handle);
  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    const res = baseAnimate ? baseAnimate(t, rawClip, params) : true;
    const clip = String(rawClip || 'idle').toLowerCase();
    const tail = handle.joints.tail;
    if (tail && clip !== 'death') {
      tail.rotation.y += 0.14 * Math.sin(t * 3.1);
      tail.object3D?.rotation?.set?.(tail.rotation.x, tail.rotation.y, tail.rotation.z);
    }
    return res;
  };
}

export function buildDesertSunscarJackalStalkerVisual(ctx = {}) {
  const form = ctx.look?.form || 'ochre_turquoise';
  const pal = form === 'dusk_crimson' ? P_CRIMSON : P_OCHRE;
  const profile = buildJackalProfile();

  return buildDesertCreatureRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'quadruped',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: null,
    availableActions: AVAILABLE_ACTIONS,
    limits: JACKAL_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachJackalMotion,
    sculpt(part) {
      // 1. Sleek golden-ochre jackal torso + turquoise nomad collar-wrap + bronze clasp (3 draws: fur, fabric, brass)
      part('torso', 'root', [0, 26, 0], [-10, 16, -20], [10, 38, 22], 'fur', ({ loft, ellipsoid, rod }) => {
        loft(
          profile,
          -17,
          18,
          (x, y, z, v) => {
            if (v > 0.62 && Math.abs(x) <= 3.8) return { color: pal.furSable(x, y, z), mat: 'fur' };
            if (v > 0.36 && Math.abs(x) <= 4.6 && z > -15 && z < 8 && Math.abs(Math.sin(z * 0.25)) > 0.72) {
              return { color: pal.furSable(x, y, z), mat: 'fur' };
            }
            if (v < -0.35) return { color: pal.furCream(x, y, z), mat: 'fur' };
            if (v > 0.25) return { color: pal.furTop(x, y, z), mat: 'fur' };
            return { color: v < -0.1 ? pal.furShade(x, y, z) : pal.furMain(x, y, z), mat: 'fur' };
          },
          { capStart: true, capEnd: true },
        );
        // Sculpted pale-cream chest ruff beneath collar
        ellipsoid(0, 25.5, 17.5, 4.4, 4.0, 3.0, pal.furCream, 'fur');

        // Vibrant turquoise woven nomad collar-wrap hugging neck-shoulders & trailing scarf tail (`fabric`, 2+ vox thick!)
        for (const s of [-1, 1]) {
          rod(
            [
              [0, 34.5, 10.5, 2.3],
              [s * 5.8, 32.8, 12.6, 2.4],
              [s * 6.8, 29.0, 15.8, 2.3],
              [s * 3.8, 26.8, 18.8, 2.2],
              [0, 26.2, 19.6, 2.3],
            ],
            (x, y, z, t) => {
              const stripe = Math.floor(t * 9) % 3 === 1;
              if (stripe) return pal.wrapGold(x, y, z);
              return y >= 31 ? pal.wrapBright(x, y, z) : t < 0.25 ? pal.wrapDark(x, y, z) : pal.wrapMain(x, y, z);
            },
            'fabric',
          );
        }
        // Flowing turquoise nomad scarf tail swept along left flank for crisp asymmetrical silhouette
        rod(
          [
            [-6.4, 29.8, 14.0, 1.9],
            [-8.0, 27.6, 7.5, 1.75],
            [-7.6, 25.8, 2.0, 1.5],
          ],
          (x, y, z, t) => (t > 0.72 ? pal.wrapGold(x, y, z) : pal.wrapMain(x, y, z)),
          'fabric',
        );
        // Small ornate bronze nomad scarab-clasp fastening front collar
        ellipsoid(0, 26.5, 21.0, 1.8, 1.8, 1.3, (x, y) => (
          Math.hypot(x, y - 26.5) <= 0.9 ? pal.brassBright : pal.brassMain
        ), 'brass');
      });

      // 2. Arched neck + sharp jackal skull + tall pointed dark-tipped ears + bright amber eyes (3 draws: fur, eye_cornea, skin_living)
      part('head', 'torso', [0, 34, 15], [-10, 28, 10], [10, 58, 34], 'fur', ({ sweep, ellipsoid, rod, box, stampEvenEye }) => {
        // Alert upright slender canine neck
        sweep(
          [
            { x: 0, y: 31.0, z: 14.5, rx: 4.8, ry: 5.2 },
            { x: 0, y: 36.5, z: 17.5, rx: 4.0, ry: 4.4 },
            { x: 0, y: 40.5, z: 20.0, rx: 3.8, ry: 4.0 },
          ],
          (x, y, z) => ({
            color: z >= 19 ? pal.furCream(x, y, z) : z <= 16 ? pal.furSable(x, y, z) : pal.furMain(x, y, z),
            mat: 'fur',
          }),
          { capStart: true, capEnd: true },
        );
        // Angular jackal cranium + sleek cheek ruffs
        ellipsoid(0, 41.2, 21.8, 4.9, 4.4, 5.2, (x, y, z) => (
          y >= 44.2 ? pal.furSable(x, y, z) : y <= 38.6 ? pal.furCream(x, y, z) : pal.furTop(x, y, z)
        ), 'fur');
        // Elongated predator muzzle snout & dark chin bridge
        sweep(
          [
            { x: 0, y: 40.2, z: 24.5, rx: 3.1, ry: 2.7 },
            { x: 0, y: 39.6, z: 28.5, rx: 2.2, ry: 2.1 },
            { x: 0, y: 39.4, z: 31.5, rx: 1.6, ry: 1.5 },
          ],
          (x, y, z) => ({
            color: y <= 38.2 ? pal.furCream(x, y, z) : z >= 29.0 ? pal.furSable(x, y, z) : pal.furMain(x, y, z),
            mat: 'fur',
          }),
          { capStart: true, capEnd: true },
        );
        // Dark sculpted nose pad (`skin_living`)
        ellipsoid(0, 40.2, 32.5, 1.3, 1.1, 1.1, pal.noseDark, 'skin_living');

        // Iconic TALL POINTED dark-tipped desert jackal ears (2-3 vox thick for crisp LOD1!)
        for (const s of [-1, 1]) {
          rod(
            [
              [s * 3.6, 44.0, 20.5, 2.2],
              [s * 5.0, 49.0, 19.6, 2.0],
              [s * 5.8, 53.5, 19.0, 1.6],
              [s * 6.0, 56.5, 18.8, 1.2],
            ],
            (_x, _y, _z, t) => (t > 0.62 ? pal.furSable : pal.furTop),
            'fur',
          );
          // Warm dusty inner ear hollow facing forward (`skin_living`)
          box(s < 0 ? -5 : 4, 46, 21, s < 0 ? -4 : 5, 51, 21, pal.earInner, 'skin_living');

          // Bright amber even-aligned `eye_cornea` predator eyes flush on cheek/brow (2x2x4, zero protrusion!)
          stampEvenEye(s < 0 ? -4 : 2, 42, 26, 4, (ix, iy, _iz, isFront) => {
            if (isFront && iy === 1 && ix === (s < 0 ? 1 : 0)) return pal.eyeGlint;
            if (isFront && iy === 0 && ix === (s < 0 ? 1 : 0)) return pal.eyePupil;
            return pal.eyeIris;
          }, 'eye_cornea');
        }
      });

      // 3. Long bushy sable-tipped jackal brush tail (`fur`, 1 draw)
      part('tail', 'torso', [0, 27, -17], [-6, 10, -38], [6, 32, -14], 'fur', ({ sweep }) => {
        sweep(
          [
            { x: 0, y: 27.0, z: -16.5, rx: 2.3, ry: 2.4 },
            { x: 0, y: 23.5, z: -22.5, rx: 3.1, ry: 3.0 },
            { x: 0, y: 18.5, z: -29.0, rx: 3.3, ry: 3.2 },
            { x: 0, y: 14.0, z: -33.5, rx: 2.6, ry: 2.5 },
            { x: 0, y: 11.8, z: -35.8, rx: 1.7, ry: 1.7 },
          ],
          (x, y, z) => ({
            color: z <= -30 ? pal.furSable(x, y, z) : lerpHex(0x8a5422, 0xd69a42, (y - 12) / 16),
            mat: 'fur',
          }),
          { capStart: true, capEnd: true },
        );
      });

      // 4-7. Lean swift articulated jackal legs with sable stockings & digitigrade paws grounded y = 0..2 (`fur`, 1 draw each)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        for (const [front, zBase] of [[true, 11], [false, -12]]) {
          const tag = (front ? 'F' : 'B') + side;
          const xHip = s * 4.2;
          part(`leg_${tag}`, 'torso', [xHip, 23, zBase], [xHip - 5, 0, zBase - 7], [xHip + 5, 30, zBase + 8], 'fur', ({ limb, box }) => {
            limb(
              [
                { x: xHip, y: 27.0, z: zBase, rxLat: 2.9, rxMed: 2.4, rFront: 3.2, rBack: 3.6 },
                { x: xHip, y: 18.0, z: zBase + (front ? 0.5 : -2.5), rxLat: 2.1, rxMed: 1.9, rFront: 2.2, rBack: 2.4 },
                { x: xHip, y: 10.0, z: zBase + (front ? 0.0 : -1.8), rxLat: 1.7, rxMed: 1.6, rFront: 1.8, rBack: 1.9 },
                { x: xHip, y: 3.0, z: zBase + 0.5, rxLat: 1.8, rxMed: 1.7, rFront: 2.0, rBack: 2.0 },
              ],
              (x, y, z) => ({
                color: y >= 18 ? pal.furMain(x, y, z) : y >= 6 ? pal.furStocking(x, y, z) : pal.furCream(x, y, z),
                mat: 'fur',
              }),
              { sideSign: s, capStart: true, capEnd: true },
            );
            // Grounded agile jackal paw pad 3 vox thick at y = 0..2
            box(Math.round(xHip - 2), 0, zBase - 1, Math.round(xHip + 2), 2, zBase + 4, (x, y, z) => (
              z >= zBase + 3 && y <= 1 ? pal.clawDark : pal.furCream(x, y, z)
            ), 'fur');
          });
        }
      }
    },
  });
}

export const ASSET_ENTRY = buildDesertCreatureEntry({
  id: ASSET_ID,
  name: '日瘢胡狼潜猎者',
  nameEn: 'Desert Sunscar Jackal Stalker',
  lore: '游弋在琥珀峡谷风蚀岩脊间的迅捷豺猎者。金赭色短毛泛着日照光泽，墨尖长耳敏锐捕捉沙粒微响，颈间松石色游牧织领与琥珀锐瞳，预示着致命的沙丘伏击。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['amber_canyon_badlands', 'red_mesa', 'windscar_prairie'],
  tier: 2,
  rigCategory: 'quadruped',
  sizeTier: 'medium_canyon_predator',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.266, y: 0, z: -0.994 }),
    max: Object.freeze({ x: 0.266, y: 1.624, z: 0.994 }),
  }),
  colliders: Object.freeze([
    Object.freeze({
      id: `col_${ASSET_ID}`,
      kind: 'aabb',
      layerMask: 4,
      isTrigger: false,
      ownerId: ASSET_ID,
      floorId: 0,
      revision: 1,
      tag: 'sunscar_jackal_stalker_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.26, y: 0, z: -0.9 }),
        max: Object.freeze({ x: 0.26, y: 1.56, z: 0.88 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 112,
  declaredVertices: 5400,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 11,
  tags: ['fauna', 'monster', 'desert', 'jackal', 'quadruped', 'stalker', BIOME_ID, POLITY_ID],
  combatStats: {
    level: 4,
    maxHp: 68,
    ac: 14,
    speed: 14.5,
    abilities: { STR: 13, DEX: 17, CON: 12, INT: 5, WIS: 14, CHA: 8 },
    actions: ['sand_lunge_bite', 'flank_hamstring'],
    xpReward: 420,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.2, z: 0.34 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'collar', parentBoneId: 'torso', position: Object.freeze({ x: 0, y: 0.08, z: 0.56 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#3b2618', eyelidHex: '#8a5422' },
    mouth: { bone: 'head', lipHex: '#3b2618', backingHex: '#1c120b' },
    overlays: { eyeGlow01: 0.45, eyeGlowHex: '#ffad24' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 38, elevationDeg: 18, primary: 'fur', secondary: 'fabric', fixed: 'brass' },
  buildVisual: buildDesertSunscarJackalStalkerVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
