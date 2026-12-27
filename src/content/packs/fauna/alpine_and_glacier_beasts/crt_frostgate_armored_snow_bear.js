/**
 * @file src/content/packs/fauna/alpine_and_glacier_beasts/crt_frostgate_armored_snow_bear.js
 * Frostgate Armored Snow Bear (`crt_frostgate_armored_snow_bear`).
 * Biomes: `alpine_snowpeak`, `marches_ironthorn` (vs = 0.032m).
 *
 * Massive Ironthorn alpine polar war-bear (`quadruped`, 7 bones, 11 drawCalls):
 * - Broad humped polar bear barrel (`fur`) clad in heavy frost-white and pale
 *   glacier-cream winter fur, short rounded bear tail, and thick snow-shoe paws
 *   with bold curved dark claws grounded flat at y = 0..2.
 * - Heavy riveted dark-`iron` Ironthorn shoulder collar gorget and segmented
 *   pauldrons trimmed in raised forged `brass` (bronze) bands, 2x2 rivet bosses,
 *   and a spiked sternum medallion crest.
 * - Fierce broad polar bear skull (`fur`) with small rounded ears, wet glossy
 *   obsidian snout + gleaming ivory fangs (`glaze`), and symmetric amber
 *   `eye_cornea` eyes.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { jointLimits } from '../../../../core/creature_motion/JointConstraints.js';
import {
  ANATOMY_STATIONS,
  anatomicalProfile,
  buildAlpineBeastEntry,
  buildAlpineBeastRig,
} from './alpineBeastsRigKit.js';

export const ASSET_ID = 'crt_frostgate_armored_snow_bear';
export const BIOME_ID = 'alpine_snowpeak';
export const POLITY_ID = 'marches_ironthorn';
export const VOXEL_SIZE_METERS = 0.032;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['fur', 'iron', 'brass', 'glaze', 'eye_cornea']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'ursid_war_beast',
  archetype: 'heavy_quadruped',
  intelligenceTier: 'Instinct',
  dignityTier: 'IronthornWarBear',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.25,
  moodTint: Object.freeze([0.96, 0.62, 0.16]),
});

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    side: 'L',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([-0.192, 0.064, 0.256]),
      max: Object.freeze([-0.096, 0.16, 0.352]),
    }),
    center: Object.freeze([-0.144, 0.112, 0.304]),
    facing: Object.freeze([-0.32, 0, 0.94]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#eb9a28',
    eyelidHex: '#9aa5b2',
    nocturnal: false,
  }),
  Object.freeze({
    side: 'R',
    bone: 'head',
    bounds: Object.freeze({
      min: Object.freeze([0.096, 0.064, 0.256]),
      max: Object.freeze([0.192, 0.16, 0.352]),
    }),
    center: Object.freeze([0.144, 0.112, 0.304]),
    facing: Object.freeze([0.32, 0, 0.94]),
    voxelSize: VS,
    pupilShape: 'Round',
    irisHex: '#eb9a28',
    eyelidHex: '#9aa5b2',
    nocturnal: false,
  }),
]);

export const AVAILABLE_ACTIONS = Object.freeze([
  'idle',
  'walk',
  'run',
  'attack',
  'attack_charge',
  'roar',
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
  attackStyle: 'bear_maul',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 0.98,
  sway: 0.036,
  lateral: 0.02,
  counter: 0.04,
  tailLag: 0.35,
  crestLag: 0.15,
  breathHz: 0.34,
  breath: 0.012,
  curiosity: 0.18,
  windup: 0.44,
  strike: 0.18,
  recovery: 0.5,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'snow_bear_ironthorn_bronze',
    look: Object.freeze({ form: 'ironthorn_bronze', biome: BIOME_ID }),
    summaryZh: '霜门铁铜战熊：雪白厚绒披甲、黑铁肩铠、古铜铆钉领板与乌黑利爪',
  }),
  Object.freeze({
    id: 'snow_bear_glacier_slate',
    look: Object.freeze({ form: 'glacier_slate', biome: POLITY_ID }),
    summaryZh: '冰堡苍钢战熊：苍灰银毛、玄铁护颈、青铜饰边与锐利玄爪',
  }),
]);

const P_IRONTHORN = Object.freeze({
  furSnow: paint('fur', 0xedf0f2, { variance: 0.03 }),
  furCream: paint('fur', 0xd6dbe0, { variance: 0.04 }),
  furMist: paint('fur', 0xb0bcc7, { variance: 0.04 }),
  furShade: paint('fur', 0x7e8c99, { variance: 0.05 }),
  padDark: paint('fur', 0x242830, { variance: 0.03 }),
  clawDark: 0x1a1e24,
  clawEdge: 0x3b414c,
  ironDark: paint('metal', 0x282d36, { variance: 0.05 }),
  ironMid: paint('metal', 0x454e5c, { variance: 0.05 }),
  ironLit: paint('metal', 0x677385, { variance: 0.05 }),
  brassDark: paint('metal', 0x7d5724, { variance: 0.04 }),
  brassMid: paint('metal', 0xb58438, { variance: 0.04 }),
  brassLit: paint('metal', 0xdfb15a, { variance: 0.03 }),
  noseGloss: paint('glaze', 0x1b1e24, { variance: 0.02 }),
  fangIvory: paint('glaze', 0xeee8d8, { variance: 0.02 }),
  eyeIris: 0xeb9a28,
  eyePupil: 0x140f0a,
  eyeGlint: 0xfff5d6,
});

const P_SLATE = Object.freeze({
  ...P_IRONTHORN,
  furSnow: paint('fur', 0xdbe2e8, { variance: 0.03 }),
  furCream: paint('fur', 0xbdcad4, { variance: 0.04 }),
  furMist: paint('fur', 0x8e9fae, { variance: 0.04 }),
  brassMid: paint('metal', 0x997942, { variance: 0.04 }),
  brassLit: paint('metal', 0xc9a55f, { variance: 0.03 }),
});

const BEAR_LIMITS = Object.freeze({
  torso: jointLimits('torso', true, { rx: [-0.18, 0.18], ry: [-0.2, 0.2], rz: [-0.12, 0.12], bend: 0.28 }),
  head: jointLimits('head', false, { rx: [-0.36, 0.4], ry: [-0.46, 0.46], rz: [-0.22, 0.22], bend: 0.6 }),
  tail: jointLimits('tail', false, { rx: [-0.24, 0.28], ry: [-0.3, 0.3], rz: [-0.16, 0.16], bend: 0.38 }),
});

function buildBearProfile() {
  return anatomicalProfile([
    { z: -26, cy: 29.0, rx: 9.2, ryTop: 9.4, ryBot: 8.6, station: ANATOMY_STATIONS.muscular_croup },
    { z: -14, cy: 30.5, rx: 13.5, ryTop: 12.2, ryBot: 11.4, station: ANATOMY_STATIONS.muscular_croup },
    { z: -2, cy: 31.0, rx: 13.2, ryTop: 12.4, ryBot: 11.8, station: ANATOMY_STATIONS.deep_ribcage },
    { z: 10, cy: 33.5, rx: 14.2, ryTop: 14.0, ryBot: 12.6, station: ANATOMY_STATIONS.withers_crest },
    { z: 20, cy: 33.5, rx: 11.6, ryTop: 11.4, ryBot: 10.6, station: ANATOMY_STATIONS.chest_keel },
  ]);
}

function drawBearPaw(point, box, cx, cz, pal) {
  box(cx - 4, 0, cz - 4, cx + 4, 2, cz + 4, (x, y, z) => (
    y === 0 ? pal.padDark(x, y, z) : z >= cz + 2 ? pal.furCream(x, y, z) : pal.furMist(x, y, z)
  ), 'fur');
  box(cx - 5, 0, cz - 2, cx + 5, 2, cz + 3, (x, y, z) => (
    y === 0 ? pal.padDark(x, y, z) : pal.furMist(x, y, z)
  ), 'fur');
  // Five bold curved dark bear claws splayed forward cleanly at y = 0..2
  for (const ox of [-3.6, -1.8, 0, 1.8, 3.6]) {
    const tx = Math.round(cx + ox);
    point(tx, 0, cz + 5, pal.clawDark, 'fur');
    point(tx, 1, cz + 5, pal.clawEdge, 'fur');
    point(tx, 0, cz + 6, pal.clawDark, 'fur');
    point(tx, 1, cz + 6, pal.clawDark, 'fur');
    point(tx, 0, cz + 7, pal.clawDark, 'fur');
  }
}

function attachBearMotion(handle) {
  const baseAnimate = handle.animate?.bind(handle);
  handle.animate = (t = 0, rawClip = 'idle', params = {}) => {
    if (handle.isDisposed?.()) return false;
    if (!Number.isFinite(t)) throw new RangeError('Non-finite animation time');
    if (baseAnimate) baseAnimate(t, rawClip, params);
    const clip = String(rawClip || 'idle').toLowerCase();
    const actionT = Number.isFinite(params?.actionElapsed) ? params.actionElapsed : t;
    const torso = handle.joints.torso;
    const head = handle.joints.head;
    if (clip === 'roar' || clip === 'special') {
      if (torso) torso.rotation.x = -0.16;
      if (head) head.rotation.x = -0.26 + 0.08 * Math.sin(actionT * 5.0);
    } else if (clip === 'idle' || clip === 'guard') {
      if (head) {
        head.rotation.y = 0.14 * Math.sin(t * 0.8);
        head.rotation.x = 0.04 * Math.sin(t * 1.6);
      }
    }
    torso?.object3D?.rotation?.set?.(torso.rotation.x, torso.rotation.y, torso.rotation.z);
    head?.object3D?.rotation?.set?.(head.rotation.x, head.rotation.y, head.rotation.z);
    return true;
  };
}

export function buildFrostgateArmoredSnowBearVisual(ctx = {}) {
  const form = ctx.look?.form || 'ironthorn_bronze';
  const pal = form === 'glacier_slate' ? P_SLATE : P_IRONTHORN;
  const profile = buildBearProfile();

  return buildAlpineBeastRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'quadruped',
    ctx,
    motionProfile: MOTION_PROFILE,
    motionFit: null,
    availableActions: AVAILABLE_ACTIONS,
    limits: BEAR_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: attachBearMotion,
    sculpt(part) {
      // 1. Massive polar bear torso + sleek riveted dark-iron shoulder collar plate & bronze pauldrons (3 draws)
      part('torso', 'root', [0, 31, 0], [-20, 14, -28], [20, 52, 26], 'fur', ({ loft, ellipsoid, box, rod }) => {
        loft(
          profile,
          -24,
          20,
          (x, y, z, v) => {
            if (v < -0.4) return { color: pal.furShade(x, y, z), mat: 'fur' };
            if (v < -0.05) return { color: pal.furMist(x, y, z), mat: 'fur' };
            if (v > 0.35) return { color: pal.furSnow(x, y, z), mat: 'fur' };
            return { color: pal.furCream(x, y, z), mat: 'fur' };
          },
          { capStart: true, capEnd: true },
        );

        // Heavy humped muscular bear withers under shoulder plate
        ellipsoid(0, 42.5, 11.0, 11.8, 6.4, 9.8, pal.furSnow, 'fur');

        // Sleek sculpted dark-iron shoulder barding collar hugging bear shoulders tightly (`iron`)
        for (let z = 5; z <= 19; z += 1) {
          const zt = (z - 5) / 14;
          const rSide = 14.3 + Math.sin(zt * Math.PI) * 1.1;
          for (let deg = -104; deg <= 104; deg += 4) {
            const rad = (deg * Math.PI) / 180;
            const ax = Math.sin(rad) * rSide;
            const ay = 33.8 + Math.cos(rad) * (13.4 + (Math.abs(deg) < 40 ? 1.5 : 0.2));
            const isTrim = z === 5 || z === 19 || Math.abs(deg) >= 98;
            const col = isTrim ? pal.brassMid : Math.abs(deg) < 35 ? pal.ironLit : pal.ironDark;
            const mat = isTrim ? 'brass' : 'iron';
            ellipsoid(ax, ay, z, 1.15, 1.15, 1.05, col, mat);
          }
        }
        // Rear dorsal iron spine clasp strap extending onto mid-back for unified silhouette
        box(-3, 44, -2, 3, 47, 5, pal.ironDark, 'iron');
        box(-4, 44, -3, 4, 46, -2, pal.brassMid, 'brass');
        box(-2, 46, 0, 2, 48, 3, pal.brassLit, 'brass');

        // Broad dark-iron sternum gorget plate tucked cleanly below polar bear chin
        ellipsoid(0, 29.0, 21.6, 9.4, 6.2, 3.2, (x, y, z) => (
          Math.hypot(x / 9.4, (y - 29.0) / 6.2) > 0.8 ? pal.brassMid(x, y, z) : pal.ironDark(x, y, z)
        ), 'iron');
        // Raised forged bronze Ironthorn diamond crest medallion gleaming on chest sternum
        ellipsoid(0, 28.0, 24.4, 3.0, 3.6, 1.6, pal.brassLit, 'brass');
        // Crisp spaced 2x2 raised bronze rivet bosses along dark-iron pauldrons
        for (const s of [-1, 1]) {
          const rivets = [
            [s * 14.8, 39.0, 12.0],
            [s * 15.2, 33.0, 12.0],
            [s * 12.2, 44.5, 12.0],
            [s * 13.8, 37.0, 7.0],
            [s * 13.8, 37.0, 17.0],
          ];
          for (const [rx, ry, rz] of rivets) {
            box(rx - 0.8, ry - 0.8, rz - 0.8, rx + 0.8, ry + 0.8, rz + 0.8, pal.brassLit, 'brass');
          }
          // Under-belly forged bronze cinch strap anchoring collar
          rod(
            [
              [s * 13.2, 28.0, 13.5, 1.5],
              [s * 9.0, 22.0, 13.0, 1.4],
              [0, 20.5, 12.5, 1.4],
            ],
            pal.brassDark,
            'brass',
          );
        }
      });

      // 2. Massive fierce polar war-bear skull + rounded ears + wet obsidian nose + fangs + amber eyes (3 draws)
      part('head', 'torso', [0, 35, 20], [-14, 24, 18], [14, 52, 42], 'fur', ({ ellipsoid, rod, bridge, placeSymmetricEyePair }) => {
        // Thick muscular bear neck bridge
        ellipsoid(0, 35.5, 22.0, 8.8, 8.4, 6.8, pal.furCream, 'fur');
        // Broad heavy bear cranium & full snowy cheeks
        ellipsoid(0, 37.5, 27.0, 8.6, 7.6, 7.6, (x, y, z) => (
          y >= 41 ? pal.furSnow(x, y, z) : z >= 29 ? pal.furCream(x, y, z) : pal.furMist(x, y, z)
        ), 'fur');
        // Broad snout & parted snarling muzzle
        ellipsoid(0, 35.0, 33.5, 5.2, 4.2, 5.4, pal.furCream, 'fur');
        ellipsoid(0, 31.4, 32.8, 4.0, 1.9, 4.4, (x, y, z) => (
          y >= 32.0 ? pal.padDark(x, y, z) : pal.furMist(x, y, z)
        ), 'fur');
        // Wet glossy obsidian bear nose pad (`glaze`)
        ellipsoid(0, 36.2, 38.2, 2.5, 2.0, 1.8, pal.noseGloss, 'glaze');

        // Small rounded wide-set polar ears (2+ vox thick!)
        for (const s of [-1, 1]) {
          ellipsoid(s * 6.8, 43.8, 25.0, 2.3, 2.8, 2.2, (x, y, z) => (
            z >= 25.6 ? pal.furMist(x, y, z) : pal.furSnow(x, y, z)
          ), 'fur');
          bridge(s * 5, 42, 25, s * 6, 43, 25, 'fur', pal.furCream, 1);

          // Gleaming ivory upper canines peeking crisply outside snarling lips (`glaze`)
          rod(
            [
              [s * 3.1, 33.2, 36.2, 1.25],
              [s * 3.2, 30.6, 36.8, 1.15],
            ],
            pal.fangIvory,
            'glaze',
          );
        }

        // Fierce bright amber `eye_cornea` eyes stepped cleanly flush forward for crisp LOD1 survival!
        placeSymmetricEyePair({
          xEven: 4,
          yEven: 38,
          zEven: 32,
          width: 2,
          height: 2,
          depth: 3,
          face: 'z',
          irisHex: pal.eyeIris,
          pupilHex: pal.eyePupil,
          glintHex: pal.eyeGlint,
          mat: 'eye_cornea',
        });
      });

      // 3. Short stubby round polar-bear tail (1 draw)
      part('tail', 'torso', [0, 31, -24], [-6, 22, -36], [6, 36, -20], 'fur', ({ ellipsoid }) => {
        ellipsoid(0, 29.5, -26.5, 3.8, 3.8, 4.4, (x, y, z) => (z <= -29 ? pal.furMist(x, y, z) : pal.furSnow(x, y, z)), 'fur');
      });

      // 4-7. Massive thick plantigrade bear limbs with broad snow-shoe paws & dark curved claws (4 draws)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        for (const [front, zBase] of [[true, 14], [false, -17]]) {
          const tag = (front ? 'F' : 'B') + side;
          const xHip = s * 9;
          const xLo = xHip - 7;
          const xHi = xHip + 7;
          part(`leg_${tag}`, 'torso', [xHip, 28, zBase], [xLo, 0, zBase - 8], [xHi, 36, zBase + 10], 'fur', ({ limb, point, box }) => {
            limb(
              [
                { x: xHip, y: 31, z: zBase, rxLat: 6.2, rxMed: 5.0, rFront: 6.0, rBack: 6.4 },
                { x: xHip, y: 21, z: zBase + (front ? 0.6 : -2.2), rxLat: 5.2, rxMed: 4.5, rFront: 5.2, rBack: 5.4 },
                { x: xHip, y: 12, z: zBase + (front ? 0.2 : -1.6), rxLat: 4.7, rxMed: 4.2, rFront: 4.8, rBack: 4.8 },
                { x: xHip, y: 4, z: zBase, rxLat: 4.8, rxMed: 4.3, rFront: 4.9, rBack: 4.6 },
              ],
              (x, y, z) => ({
                color: y >= 22 ? pal.furSnow(x, y, z) : y >= 10 ? pal.furCream(x, y, z) : pal.furMist(x, y, z),
                mat: 'fur',
              }),
              { sideSign: s, capStart: true, capEnd: true },
            );
            drawBearPaw(point, box, xHip, zBase, pal);
          });
        }
      }
    },
  });
}

export const ASSET_ENTRY = buildAlpineBeastEntry({
  id: ASSET_ID,
  name: '霜门铁甲雪熊',
  nameEn: 'Frostgate Armored Snow Bear',
  lore: '铁棘北境霜门守军驯养的巨型雪原战熊，厚重霜白冬毛披覆着古铜铆钉嵌边的黑铁肩领铠甲与胸甲徽记，掌阔如盘，玄黑巨爪能轻易拍裂坚冰。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['alpine_snowpeak', 'marches_ironthorn', 'frostgate_pass'],
  tier: 4,
  rigCategory: 'quadruped',
  sizeTier: 'heavy_armored_war_bear',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.528, y: 0, z: -1.12 }),
    max: Object.freeze({ x: 0.528, y: 1.6, z: 1.12 }),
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
      tag: 'frostgate_snow_bear_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.58, y: 0, z: -0.98 }),
        max: Object.freeze({ x: 0.58, y: 1.62, z: 1.25 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 116,
  declaredVertices: 5800,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 11,
  tags: ['fauna', 'creature', 'bear', 'polar', 'armored', 'war_beast', 'alpine', 'quadruped', BIOME_ID, POLITY_ID],
  combatStats: {
    level: 8,
    maxHp: 186,
    ac: 17,
    speed: 12.5,
    abilities: { STR: 23, DEX: 11, CON: 20, INT: 4, WIS: 13, CHA: 9 },
    actions: ['iron_shoulder_slam', 'frost_claw_maul', 'war_bear_roar'],
    xpReward: 1280,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.28, z: 0.42 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'saddle', parentBoneId: 'torso', position: Object.freeze({ x: 0, y: 0.56, z: -0.06 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: AVAILABLE_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#353d47', eyelidHex: '#9aa5b2' },
    mouth: { bone: 'head', lipHex: '#242830', backingHex: '#181414' },
    overlays: { eyeGlow01: 0.25, eyeGlowHex: '#eb9a28' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 36, elevationDeg: 18, primary: 'fur', secondary: 'iron', fixed: 'brass' },
  buildVisual: buildFrostgateArmoredSnowBearVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
