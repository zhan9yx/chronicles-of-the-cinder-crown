/**
 * @file src/content/packs/fauna/town_artisans_and_merchants_npcs/npcsB.js
 * Three articulated living-town merchant, herbalist & bard NPCs
 * (`vs = 0.024m..0.025m`):
 *   4. `npc_town_traveling_spice_merchant` (`neutral_steppe_nomad_khanate`, `merchant`, vs = 0.025m)
 *   5. `npc_town_emeraldbough_herbalist` (`concord_emerald_bough`, `herbalist`, vs = 0.024m)
 *   6. `npc_town_wandering_troubadour_bard` (`kingdom_morningstar`, `bard`, vs = 0.025m)
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  buildNpcEntry,
  buildTownNpcRig,
  hash3,
  makeEyeSockets,
} from './npcRigKit.js';

// ============================================================================
// 4. Traveling Spice Merchant (`neutral_steppe_nomad_khanate`, vs = 0.025m)
//    Caravan trader in layered saffron-and-teal shawl, wrapped merchant cap,
//    brass coin-pouch belt & stitched leather satchel.
//    Materials: ['fabric', 'silk', 'fur', 'brass', 'skin_living', 'eye_cornea'] (14 draws)
// ============================================================================

export const MERCHANT_ID = 'npc_town_traveling_spice_merchant';
const SM_VS = 0.025;
const SM_MATS = Object.freeze(['fabric', 'silk', 'fur', 'brass', 'skin_living', 'eye_cornea']);
const SM_HEAD_PIVOT_Y = 56;
const SM_EYE_Y = 60;
const SM_EYE_Z = 4;

const SM_PAL = Object.freeze({
  saffronLit: paint('silk', 0xf0b23c, { variance: 0.04 }),
  saffronMid: paint('silk', 0xd18a21, { variance: 0.05 }),
  saffronDeep: paint('silk', 0x995d12, { variance: 0.05 }),
  tealLit: paint('silk', 0x2a8c8f, { variance: 0.04 }),
  tealMid: paint('silk', 0x1a6266, { variance: 0.05 }),
  tealDeep: paint('silk', 0x0f3c40, { variance: 0.05 }),
  crimsonBand: 0xb8382c,
  ivoryStripe: 0xeae0c8,
  creamTunic: paint('silk', 0xe2d4b4, { variance: 0.04 }),
  satchelLit: paint('fur', 0x8a522a, { variance: 0.05 }),
  satchelMid: paint('fur', 0x633719, { variance: 0.05 }),
  satchelDark: paint('fur', 0x3b200e, { variance: 0.05 }),
  bootCaramel: paint('fur', 0x5c361e, { variance: 0.05 }),
  trouserPlum: paint('fur', 0x3d3033, { variance: 0.05 }),
  beardDark: paint('fur', 0x2c2019, { variance: 0.05 }),
  brassLit: paint('metal', 0xf5cf5b, { variance: 0.04 }),
  brassMid: paint('metal', 0xc99628, { variance: 0.05 }),
  skinLit: paint('plaster', 0xcf9468, { variance: 0.04 }),
  skinShade: paint('plaster', 0xa87049, { variance: 0.04 }),
});

const SM_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.4, y: 0, z: -0.225 }),
  max: Object.freeze({ x: 0.4, y: 1.825, z: 0.225 }),
});

const SM_MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'shield_bash',
  intelligenceTier: 'High',
  idle: 'guard',
  strideHz: 0.96,
  sway: 0.04,
  lateral: 0.02,
  counter: 0.06,
  crestLag: 0.1,
  breathHz: 0.34,
  breath: 0.008,
  curiosity: 0.28,
  windup: 0.34,
  strike: 0.16,
  recovery: 0.38,
});

const SM_EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.1,
  moodTint: Object.freeze([0.22, 0.72, 0.76]),
});

const SM_EYE_SOCKETS = makeEyeSockets({
  eyeY: SM_EYE_Y,
  eyeZ: SM_EYE_Z,
  headPivotY: SM_HEAD_PIVOT_Y,
  vs: SM_VS,
  irisHex: '#1d9aa3',
  eyelidHex: '#a36b47',
});

const SM_SPECIES = Object.freeze({
  clade: 'human_steppe_trader',
  archetype: 'humanoid_npc',
  intelligenceTier: 'High',
  dignityTier: 'CaravanMerchant',
});

export const MERCHANT_VARIANTS = Object.freeze([
  Object.freeze({
    id: 'merchant_saffron_teal',
    look: Object.freeze({ form: 'saffron_teal', polity: 'neutral_steppe_nomad_khanate' }),
    summaryZh: '番红孔雀香料商：藏红花与孔雀青叠层披肩、缠头商帽、黄铜钱袋腰带与缝线皮挎包',
  }),
  Object.freeze({
    id: 'merchant_crimson_emerald',
    look: Object.freeze({ form: 'crimson_emerald', polity: 'neutral_steppe_nomad_khanate' }),
    summaryZh: '丝路绯翠商旅：绯红与翡翠纹织披巾、金线缠头商帽与斜背皮货袋',
  }),
]);

export function buildTravelingSpiceMerchantVisual(ctx = {}) {
  const isCrimson = ctx.look?.form === 'crimson_emerald';
  const primaryLit = isCrimson ? paint('silk', 0xc94238, { variance: 0.04 }) : SM_PAL.saffronLit;
  const primaryMid = isCrimson ? paint('silk', 0x992a24, { variance: 0.05 }) : SM_PAL.saffronMid;
  const primaryDeep = isCrimson ? paint('silk', 0x6b1a16, { variance: 0.05 }) : SM_PAL.saffronDeep;
  const accentLit = isCrimson ? paint('silk', 0x2f875e, { variance: 0.04 }) : SM_PAL.tealLit;
  const accentMid = isCrimson ? paint('silk', 0x1e5c3f, { variance: 0.05 }) : SM_PAL.tealMid;
  const accentDeep = isCrimson ? paint('silk', 0x123b28, { variance: 0.05 }) : SM_PAL.tealDeep;

  return buildTownNpcRig({
    id: MERCHANT_ID,
    voxelSizeMeters: SM_VS,
    ctx,
    motionProfile: SM_MOTION_PROFILE,
    materialKeys: SM_MATS,
    eyeSockets: SM_EYE_SOCKETS,
    speciesTaxonomy: SM_SPECIES,
    sculpt(part) {
      // 1. Torso: cream tunic + layered saffron-and-teal caravan shawl + brass coin-pouch belt + stitched satchel (4 draws)
      part('torso', 'root', [0, 31, 0], [-14, 14, -12], [15, 58, 12], 'fabric', ({ box, ellipsoid, superellipsoid, capeSheet, rod }) => {
        // Long breathable caravan tunic under-coat
        superellipsoid(0.5, 46.5, 0.2, 8.2, 8.0, 5.4, 2.35, (x, y, z) => (
          z >= 4.0 && Math.abs(x - 0.5) <= 2.4 ? SM_PAL.creamTunic(x, y, z) : primaryMid(x, y, z)
        ), 'fabric');
        superellipsoid(0.5, 36.5, 0.0, 7.0, 5.6, 5.0, 2.3, primaryMid, 'fabric');
        // Flared saffron coat skirts below belt with geometric border stripes
        for (let y = 16; y <= 32; y += 1) {
          const t = (32 - y) / 16;
          const hw = 6.8 + 2.2 * t;
          const zF = Math.round(4.9 + 1.0 * t);
          const zB = Math.round(-4.9 - 1.0 * t);
          for (let x = Math.round(0.5 - hw); x <= Math.round(0.5 + hw); x += 1) {
            if (y <= 21 && Math.abs(x - 0.5) <= 0.6) continue;
            const stripe = y === 17 || y === 18;
            const edge = Math.abs(x - 0.5) >= hw - 0.9;
            const col = stripe ? SM_PAL.crimsonBand : edge ? primaryLit : y >= 25 ? primaryMid : primaryDeep;
            box(x, y, zF - 1, x, y, zF, col, 'fabric');
            box(x, y, zB, x, y, zB + 1, stripe ? SM_PAL.crimsonBand : primaryDeep, 'fabric');
          }
        }
        // Clean low shirt collar band separating tunic from face (inset stem prevents Z-fighting)
        box(-4, 51, -3, 5, 54, 4, primaryDeep, 'fabric');
        box(-1, 52, -1, 2, 55, 2, SM_PAL.creamTunic, 'fabric');

        // Layered SAFFRON & TEAL CARAVAN SHAWL with crisp horizontal woven border bands (zero diagonal striping!)
        const shawlShade = (x, y, z, t) => {
          if (y <= 25 || t > 0.90) return SM_PAL.crimsonBand;
          if (y === 28 || y === 29 || y === 42 || y === 43) return SM_PAL.ivoryStripe;
          if (y === 26 || y === 27 || (y >= 34 && y <= 38) || y >= 49) return accentLit(x, y, z);
          if (y === 30 || y === 31 || y === 44) return accentDeep(x, y, z);
          return primaryLit(x, y, z);
        };
        capeSheet(54, 24, -4.8, 8.6, 10.2, (t) => 0.8 + 2.8 * t, 2, shawlShade, 'silk');
        // Sweeping front diagonal shawl fold wrapping across chest with clean woven horizontal trim
        rod(
          [
            [-6.5, 53.0, 2.5, 2.7, 2.4, 2.5],
            [-1.5, 46.5, 5.4, 2.9, 2.5, 2.1],
            [5.8, 41.5, 5.0, 2.7, 2.3, 2.1],
            [7.5, 52.0, 1.5, 2.5, 2.1, 2.3],
          ],
          (x, y, z) => (y === 47 || y === 48 ? primaryLit(x, y, z) : accentLit(x, y, z)),
          'silk',
        );
        // Thick saffron draped collar loop under chin
        rod(
          [
            [-5.8, 52.2, 3.6, 2.1],
            [0.5, 49.6, 5.8, 2.0],
            [6.4, 52.2, 3.6, 2.1],
          ],
          (x, y, z) => (Math.round(x) % 3 === 0 ? accentLit(x, y, z) : primaryLit(x, y, z)),
          'silk',
        );
        // Trailing teal sash fringe tucked into right hip
        rod([[6.5, 33.0, 4.6, 1.8], [7.8, 26.0, 5.4, 1.6], [7.5, 20.0, 5.2, 1.4]], accentDeep, 'silk');

        // Wide stitched leather belt + THREE chunky BRASS COIN POUCHES ringing waist!
        box(-8, 31, -5, 9, 34, 7, SM_PAL.satchelDark, 'fur');
        // Front center brass buckle
        box(-2, 31, 6, 3, 34, 8, SM_PAL.brassLit, 'brass');
        // Three sculpted rounded coin pouches with bright brass rims & drawstring studs
        for (const [px, pz] of [[-5.5, 6.2], [5.8, 6.0], [1.0, -6.2]]) {
          ellipsoid(px, 28.5, pz, 2.2, 2.5, 1.8, SM_PAL.satchelLit, 'fur');
          box(Math.round(px - 1), 30, Math.round(pz - 1), Math.round(px + 1), 31, Math.round(pz + 1), SM_PAL.brassLit, 'brass');
          box(Math.round(px), 28, Math.round(pz + (pz > 0 ? 1 : -1)), Math.round(px), 29, Math.round(pz + (pz > 0 ? 2 : -2)), SM_PAL.brassMid, 'brass');
        }

        // Crossbody STITCHED LEATHER SATCHEL hanging solidly at left hip
        rod(
          [
            [6.0, 52.0, 3.8, 1.1],
            [0.5, 42.5, 6.2, 1.1],
            [-6.5, 33.0, 4.2, 1.2],
            [-8.8, 26.5, 1.8, 1.2],
          ],
          SM_PAL.satchelMid,
          'fur',
        );
        box(-12, 20, -4, -7, 29, 4, (x, y, z) => (
          (y === 28 || y === 21) && (x === -12 || z === 4) ? SM_PAL.brassLit(x, y, z)
            : y >= 25 ? SM_PAL.satchelLit(x, y, z) : SM_PAL.satchelMid(x, y, z)
        ), 'fur');
        // Brass corner clasp lock on satchel flap
        box(-12, 24, -1, -10, 26, 2, SM_PAL.brassLit, 'brass');
        // Secure solid anchor bridge connecting satchel flush into left hip skirt
        box(-8, 23, -3, -5, 29, 3, SM_PAL.satchelDark, 'fur');
      });

      // 2. Head: friendly olive-tan trader, wrapped multi-fold merchant cap, trimmed beard & amber eyes (4 draws)
      part('head', 'torso', [0, SM_HEAD_PIVOT_Y, 0], [-12, 54, -12], [13, 76, 12], 'skin_living', ({ box, clearBox, ellipsoid, rod, symmetricEyes }) => {
        box(-2, 54, -2, 3, 58, 3, SM_PAL.skinShade, 'skin_living');
        ellipsoid(0.5, 61.5, 0.2, 5.1, 5.4, 4.9, (x, y, z) => (z >= 2.2 ? SM_PAL.skinLit(x, y, z) : SM_PAL.skinShade(x, y, z)), 'skin_living');
        box(-3, 57, 3, 4, 62, 5, SM_PAL.skinLit, 'skin_living');
        clearBox(-4, SM_EYE_Y, 6, 5, SM_EYE_Y + 1, 10);
        // Merchant nose & neatly trimmed mustache/goatee
        box(0, 58, 6, 1, 59, 6, SM_PAL.skinLit, 'skin_living');
        box(-2, 57, 5, 3, 57, 6, SM_PAL.beardDark, 'fur');
        box(-1, 56, 5, 2, 56, 6, SM_PAL.beardDark, 'fur');
        // Expressive dark brows strictly at y = SM_EYE_Y + 2
        box(-3, SM_EYE_Y + 2, 5, -1, SM_EYE_Y + 2, 5, SM_PAL.beardDark, 'fur');
        box(2, SM_EYE_Y + 2, 5, 4, SM_EYE_Y + 2, 5, SM_PAL.beardDark, 'fur');

        // Iconic WRAPPED SAFFRON-AND-TEAL MERCHANT CAP / TURBAN (bold layered folds!)
        ellipsoid(0.5, 66.5, -0.4, 7.2, 4.2, 7.0, (x, y, z) => {
          const fold = Math.sin(y * 1.15 + Math.abs(x - 0.5) * 0.65);
          if (Math.abs(x - 0.5) <= 1.2 && z >= 5.5 && y >= 65 && y <= 68) return SM_PAL.crimsonBand;
          return fold > 0.15 ? accentLit(x, y, z) : fold < -0.35 ? primaryDeep(x, y, z) : primaryLit(x, y, z);
        }, 'silk');
        // Sculpted upper wrapped crown & side wrap tail
        ellipsoid(0.5, 70.0, -0.8, 5.2, 2.6, 5.2, primaryLit, 'silk');
        rod([[6.0, 66.0, -1.5, 2.0], [7.8, 62.5, -2.5, 1.5], [7.6, 58.5, -3.0, 1.2]], accentMid, 'silk');
        // Rear cap drape behind ears
        box(-5, 59, -6, 6, 64, -3, accentDeep, 'silk');
        clearBox(-4, SM_EYE_Y, 6, 5, SM_EYE_Y + 1, 11);

        // High-contrast vivid teal-turquoise eyes popping clearly against olive-tan skin at LOD0 & LOD1!
        symmetricEyes(SM_EYE_Y, SM_EYE_Z, {
          irisHex: 0x1d9aa3,
          pupilHex: 0x0c2429,
          glintHex: 0xf4ffff,
        });
      });

      // 3-4. Layered saffron merchant tunic sleeves & olive-tan hands (2 draws each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const px = s < 0 ? -9 : 10;
        const loX = s < 0 ? -17 : 6;
        const hiX = s < 0 ? -5 : 18;
        part(`arm_${side}`, 'torso', [px, 50, 0], [loX, 24, -6], [hiX, 57, 8], 'fabric', ({ rod, ellipsoid }) => {
          rod(
            [
              [px - s * 1.4, 49.5, 0.0, 3.2],
              [px + s * 2.2, 42.0, 0.5, 3.0],
              [px + s * 3.2, 33.0, 1.8, 2.9],
            ],
            (x, y, z) => (y <= 34 ? SM_PAL.crimsonBand : z >= 1.2 ? primaryLit(x, y, z) : primaryMid(x, y, z)),
            'fabric',
          );
          ellipsoid(px + s * 3.4, 28.0, 2.8, 2.3, 2.5, 2.3, SM_PAL.skinLit, 'skin_living');
        });
      }

      // 5-6. Plum caravan trousers & caramel cuffed leather boots grounded y = 0..2 (1 draw each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const lx = s < 0 ? -4 : 5;
        const loX = s < 0 ? -10 : 1;
        const hiX = s < 0 ? 0 : 11;
        part(`leg_${side}`, 'torso', [lx, 26, 0], [loX, 0, -6], [hiX, 31, 10], 'fur', ({ rod, box, ellipsoid }) => {
          rod(
            [
              [lx, 28.0, 0.0, 3.5],
              [lx + s * 0.3, 15.5, 0.0, 3.2],
              [lx + s * 0.4, 4.0, 0.4, 3.2],
            ],
            (x, y, z) => (y >= 12 ? SM_PAL.trouserPlum(x, y, z) : SM_PAL.bootCaramel(x, y, z)),
            'fur',
          );
          ellipsoid(lx + s * 0.3, 12.2, 0.2, 3.7, 1.5, 3.7, SM_PAL.satchelLit, 'fur');
          box(lx - 3, 0, -4, lx + 3, 2, 5, SM_PAL.satchelDark, 'fur');
          box(lx - 2, 0, 5, lx + 2, 2, 8, SM_PAL.bootCaramel, 'fur');
          box(lx - 2, 3, -3, lx + 2, 4, 4, SM_PAL.bootCaramel, 'fur');
        });
      }
    },
  });
}

export const MERCHANT_ENTRY = buildNpcEntry({
  id: MERCHANT_ID,
  name: '游历香料商旅',
  nameEn: 'Traveling Spice Merchant',
  lore: '往返草原驿道与城镇集市的友善行商，身披番红与孔雀青叠层织锦披肩，头缠层叠商帽，腰挂黄铜扣钱袋，斜挎缝线棕色皮货包。',
  biomeId: 'steppe_grassland',
  polityId: 'neutral_steppe_nomad_khanate',
  profession: 'merchant',
  subBiomes: ['steppe_grassland', 'caravan_roads', 'market_plaza', 'town_districts'],
  tier: 2,
  sizeTier: 'medium_humanoid_merchant',
  role: 'spice_merchant',
  voxelSizeMeters: SM_VS,
  bounds: SM_BOUNDS,
  sharedMaterialKeys: SM_MATS,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'npc', 'civilian', 'merchant', 'trader', 'friendly', 'biped', 'neutral_steppe_nomad_khanate'],
  combatStats: {
    level: 3,
    maxHp: 58,
    ac: 12,
    speed: 8.5,
    abilities: { STR: 10, DEX: 13, CON: 12, INT: 14, WIS: 14, CHA: 17 },
    actions: ['dagger_parry', 'smoke_toss'],
    xpReward: 150,
  },
  sockets: [
    { socketId: 'head', parentBoneId: 'head', position: { x: 0, y: 0.28, z: 0.14 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'satchel_L', parentBoneId: 'torso', position: { x: -0.26, y: -0.15, z: 0.02 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
  ],
  motionProfile: SM_MOTION_PROFILE,
  eyeProfile: SM_EYE_PROFILE,
  eyeSockets: SM_EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#2c1e16', eyelidHex: '#a36b47' },
    mouth: { bone: 'head', lipHex: '#8c533c', backingHex: '#2c1810' },
    overlays: { eyeGlow01: 0.06, eyeGlowHex: '#1d9aa3' },
  },
  speciesTaxonomy: SM_SPECIES,
  variantMatrix: MERCHANT_VARIANTS,
  iconRecipeCfg: { azimuthDeg: 32, elevationDeg: 18, primary: 'silk', secondary: 'fabric', fixed: 'brass' },
  buildVisual: buildTravelingSpiceMerchantVisual,
});

// ============================================================================
// 5. Emeraldbough Herbalist (`concord_emerald_bough`, vs = 0.024m)
//    Gentle woodland apothecary healer in sage-green laced bodice, woven wicker
//    herb-pack on back, braided auburn hair & leafy floral shoulder sash.
//    Materials: ['fabric', 'foliage', 'timber', 'fur', 'skin_living', 'eye_cornea'] (14 draws)
// ============================================================================

export const HERBALIST_ID = 'npc_town_emeraldbough_herbalist';
const HB_VS = 0.024;
const HB_MATS = Object.freeze(['fabric', 'foliage', 'timber', 'fur', 'skin_living', 'eye_cornea']);
const HB_HEAD_PIVOT_Y = 54;
const HB_EYE_Y = 58;
const HB_EYE_Z = 4;

const HB_PAL = Object.freeze({
  sageLit: paint('silk', 0x628f61, { variance: 0.04 }),
  sageMid: paint('silk', 0x466e46, { variance: 0.05 }),
  sageDeep: paint('silk', 0x2d4a2e, { variance: 0.05 }),
  creamLit: paint('silk', 0xeae4d3, { variance: 0.03 }),
  creamMid: paint('silk', 0xd1c7b2, { variance: 0.04 }),
  wickerLit: paint('timber', 0xc49556, { variance: 0.05 }),
  wickerMid: paint('timber', 0x996d36, { variance: 0.05 }),
  wickerDark: paint('timber', 0x664620, { variance: 0.05 }),
  leafLit: 0x5ab04c,
  leafMid: 0x3b8532,
  leafDeep: 0x245921,
  blossomPink: 0xf2a7c4,
  blossomGold: 0xf5d469,
  blossomCream: 0xf5f2e6,
  laceBrown: paint('fur', 0x633b22, { variance: 0.04 }),
  bootMoss: paint('fur', 0x473322, { variance: 0.05 }),
  auburnLit: paint('fur', 0xb8592e, { variance: 0.05 }),
  auburnMid: paint('fur', 0x8f3d1d, { variance: 0.05 }),
  auburnDeep: paint('fur', 0x5e2510, { variance: 0.05 }),
  skinLit: paint('plaster', 0xf0c9b0, { variance: 0.03 }),
  skinRosy: paint('plaster', 0xe6a897, { variance: 0.03 }),
  skinShade: paint('plaster', 0xcfa086, { variance: 0.03 }),
});

const HB_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.336, y: 0, z: -0.276 }),
  max: Object.freeze({ x: 0.336, y: 1.608, z: 0.276 }),
});

const HB_MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'nimble_stab',
  intelligenceTier: 'High',
  idle: 'guard',
  strideHz: 0.98,
  sway: 0.034,
  lateral: 0.016,
  counter: 0.05,
  crestLag: 0.14,
  breathHz: 0.34,
  breath: 0.008,
  curiosity: 0.3,
  windup: 0.34,
  strike: 0.16,
  recovery: 0.38,
});

const HB_EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.18,
  moodTint: Object.freeze([0.36, 0.9, 0.56]),
});

const HB_EYE_SOCKETS = makeEyeSockets({
  eyeY: HB_EYE_Y,
  eyeZ: HB_EYE_Z,
  headPivotY: HB_HEAD_PIVOT_Y,
  vs: HB_VS,
  irisHex: '#3eb874',
  eyelidHex: '#c99b82',
});

const HB_SPECIES = Object.freeze({
  clade: 'half_elf_herbalist',
  archetype: 'humanoid_npc',
  intelligenceTier: 'High',
  dignityTier: 'ApothecaryHealer',
});

export const HERBALIST_VARIANTS = Object.freeze([
  Object.freeze({
    id: 'herbalist_sage_auburn',
    look: Object.freeze({ form: 'sage_auburn', polity: 'concord_emerald_bough' }),
    summaryZh: '翠枝草药医师：鼠尾草绿系带胸衣、藤编药篓背包、赤褐侧辫与花叶斜披带',
  }),
  Object.freeze({
    id: 'herbalist_birch_blossom',
    look: Object.freeze({ form: 'birch_blossom', polity: 'concord_emerald_bough' }),
    summaryZh: '白桦春花药师：浅薄荷绿胸衣、樱粉花束药篓与金铜色长辫',
  }),
]);

export function buildEmeraldboughHerbalistVisual(ctx = {}) {
  const isBlossom = ctx.look?.form === 'birch_blossom';
  const bodiceLit = isBlossom ? paint('silk', 0x7cb09a, { variance: 0.04 }) : HB_PAL.sageLit;
  const bodiceMid = isBlossom ? paint('silk', 0x578772, { variance: 0.05 }) : HB_PAL.sageMid;
  const bodiceDeep = isBlossom ? paint('silk', 0x395c4d, { variance: 0.05 }) : HB_PAL.sageDeep;
  const hairLit = isBlossom ? paint('fur', 0xc97b38, { variance: 0.05 }) : HB_PAL.auburnLit;
  const hairMid = isBlossom ? paint('fur', 0x995620, { variance: 0.05 }) : HB_PAL.auburnMid;
  const flowerAccent = isBlossom ? HB_PAL.blossomPink : HB_PAL.blossomGold;

  return buildTownNpcRig({
    id: HERBALIST_ID,
    voxelSizeMeters: HB_VS,
    ctx,
    motionProfile: HB_MOTION_PROFILE,
    materialKeys: HB_MATS,
    eyeSockets: HB_EYE_SOCKETS,
    speciesTaxonomy: HB_SPECIES,
    sculpt(part) {
      // 1. Torso: cream chemise + sage-green laced bodice + flared skirt + leafy floral sash + woven wicker herb-pack (4 draws)
      part('torso', 'root', [0, 30, 0], [-12, 14, -14], [13, 56, 10], 'fabric', ({ box, ellipsoid, superellipsoid, rod }) => {
        // Gentle fitted cream linen chemise neck & sage-green laced bodice
        superellipsoid(0.5, 45.0, 0.2, 7.2, 7.6, 4.8, 2.25, (x, y, z) => (
          y >= 49 ? HB_PAL.creamLit(x, y, z) : z >= 3 ? bodiceLit(x, y, z) : bodiceMid(x, y, z)
        ), 'fabric');
        superellipsoid(0.5, 36.0, 0.0, 6.2, 5.2, 4.4, 2.2, bodiceMid, 'fabric');
        // Clean neckline below chin (inset internal stem eliminates head-neck Z-fighting)
        box(-3, 49, -3, 4, 52, 3, HB_PAL.creamLit, 'fabric');
        box(-1, 51, -1, 2, 53, 2, HB_PAL.creamMid, 'fabric');

        // Front cream inset & brown leather criss-cross BODICE LACING
        box(-2, 35, 4, 3, 48, 5, HB_PAL.creamLit, 'fabric');
        for (let ly = 36; ly <= 47; ly += 2) {
          box(-2, ly, 5, 3, ly, 5, HB_PAL.laceBrown, 'fur');
        }
        box(-3, 35, 4, -3, 48, 5, HB_PAL.laceBrown, 'fur');
        box(4, 35, 4, 4, 48, 5, HB_PAL.laceBrown, 'fur');

        // Soft flared sage-and-cream layered herbalist tunic skirt (y = 14..32)
        for (let y = 14; y <= 32; y += 1) {
          const t = (32 - y) / 18;
          const hw = 6.2 + 3.0 * t;
          const zF = Math.round(4.4 + 1.6 * t);
          const zB = Math.round(-4.4 - 1.6 * t);
          for (let x = Math.round(0.5 - hw); x <= Math.round(0.5 + hw); x += 1) {
            const creamPanel = Math.abs(x - 0.5) <= 2.4 && y <= 31;
            const hem = y === 14 || y === 15;
            const col = hem ? bodiceDeep : creamPanel ? HB_PAL.creamMid : Math.sin((x - 0.5) * 0.9) > 0.25 ? bodiceLit : bodiceMid;
            box(x, y, zF - 1, x, y, zF, col, 'fabric');
            box(x, y, zB, x, y, zB + 1, hem ? bodiceDeep : bodiceMid, 'fabric');
          }
          for (const s of [-1, 1]) {
            const fx = s < 0 ? Math.round(0.5 - hw) : Math.round(0.5 + hw);
            box(fx - (s < 0 ? 0 : 1), y, zB + 1, fx + (s < 0 ? 1 : 0), y, zF - 1, bodiceDeep, 'fabric');
          }
        }
        // Leather apothecary waist belt & backpack harness straps
        box(-7, 31, -5, 8, 33, 6, HB_PAL.laceBrown, 'fur');
        for (const s of [-1, 1]) {
          rod(
            [
              [0.5 + s * 4.5, 49.5, 3.6, 1.0],
              [0.5 + s * 5.2, 51.0, -0.8, 1.1],
              [0.5 + s * 4.8, 44.0, -5.2, 1.1],
            ],
            HB_PAL.laceBrown,
            'fur',
          );
        }

        // Signature LEAFY FLORAL SHOULDER SASH sweeping diagonally across front!
        rod(
          [
            [-6.0, 50.5, 3.4, 1.7, 1.5, 1.5],
            [-1.8, 44.5, 5.2, 1.6, 1.5, 1.4],
            [4.5, 36.5, 5.2, 1.6, 1.5, 1.4],
            [7.4, 30.5, 4.4, 1.6, 1.5, 1.4],
          ],
          (x, y, z) => {
            const h = hash3(x, y, z, 43);
            if (h > 0.84) return flowerAccent;
            if (h > 0.72) return HB_PAL.blossomCream;
            return h > 0.35 ? HB_PAL.leafLit : HB_PAL.leafMid;
          },
          'foliage',
        );

        // Signature WOVEN WICKER HERB-PACK on back (authentic timber basket weave!)
        // Grounded solidly into torso back wall (-6..-4)
        box(-5, 32, -12, 6, 48, -4, (x, y, z) => {
          const weave = (Math.floor(y / 2) + Math.floor(x / 2)) % 2 === 0;
          if (y === 47 || y === 48 || y === 32 || y === 33) return HB_PAL.wickerDark(x, y, z);
          return weave ? HB_PAL.wickerLit(x, y, z) : HB_PAL.wickerMid(x, y, z);
        }, 'timber');
        // Flared wicker basket lip rim
        box(-6, 47, -13, 7, 49, -5, HB_PAL.wickerLit, 'timber');
        // Overflowing lush healing herbs & blossoms crowning the wicker pack!
        ellipsoid(0.5, 51.0, -9.2, 6.2, 3.8, 4.0, (x, y, z) => {
          const h = hash3(x, y, z, 59);
          if (y >= 52 && h > 0.76) return HB_PAL.blossomPink;
          if (y >= 51 && h > 0.6) return flowerAccent;
          if (h > 0.48) return HB_PAL.blossomCream;
          return h > 0.24 ? HB_PAL.leafLit : HB_PAL.leafMid;
        }, 'foliage');
        // Cascading rosemary/sage sprigs dipping down pack rim
        for (const ox of [-4.5, 0.5, 5.2]) {
          rod([[ox, 50.5, -11.5, 1.5], [ox + (ox < 0 ? -0.8 : 0.8), 44.5, -13.0, 1.2]], HB_PAL.leafLit, 'foliage');
        }
      });

      // 2. Head: gentle fair face, vivid emerald eyes, braided auburn hair & leafy circlet sprig (4 draws)
      part('head', 'torso', [0, HB_HEAD_PIVOT_Y, 0], [-10, 44, -10], [11, 70, 10], 'skin_living', ({ box, clearBox, ellipsoid, rod, symmetricEyes }) => {
        box(-2, 52, -2, 3, 56, 3, HB_PAL.skinShade, 'skin_living');
        ellipsoid(0.5, 59.5, 0.2, 4.8, 5.0, 4.7, (x, y, z) => (
          z >= 2.2 && y <= 57.5 && Math.abs(x - 0.5) >= 2.4
            ? HB_PAL.skinRosy(x, y, z)
            : z >= 2.0 ? HB_PAL.skinLit(x, y, z) : HB_PAL.skinShade(x, y, z)
        ), 'skin_living');
        box(-3, 55, 3, 4, 60, 5, HB_PAL.skinLit, 'skin_living');
        clearBox(-4, HB_EYE_Y, 6, 5, HB_EYE_Y + 1, 10);
        // Delicate nose & warm smile
        box(0, 56, 6, 1, 57, 6, HB_PAL.skinLit, 'skin_living');
        box(-1, 55, 5, 2, 55, 5, 0xb87265, 'skin_living');
        // Soft auburn brows strictly at y = HB_EYE_Y + 2
        box(-3, HB_EYE_Y + 2, 5, -1, HB_EYE_Y + 2, 5, hairMid, 'fur');
        box(2, HB_EYE_Y + 2, 5, 4, HB_EYE_Y + 2, 5, hairMid, 'fur');

        // Lush BRAIDED AUBURN HAIR: soft parted crown + thick sculpted side-braid over right shoulder!
        ellipsoid(0.5, 62.6, -0.4, 5.4, 3.8, 5.3, (x, y, z) => (
          y >= 64 ? hairLit(x, y, z) : hairMid(x, y, z)
        ), 'fur');
        box(-5, 55, -5, 6, 63, -2, HB_PAL.auburnDeep, 'fur');
        // Soft auburn side locks framing temples behind eye plane
        for (const s of [-1, 1]) {
          box(s < 0 ? -5 : 4, 56, -2, s < 0 ? -3 : 6, 62, 2, hairMid, 'fur');
        }
        // Signature thick sculpted side braid sweeping forward over right shoulder (connected cleanly at y = 57)
        rod(
          [
            [4.5, 58.0, 0.2, 2.0],
            [5.4, 53.5, 2.6, 1.8],
            [5.2, 48.0, 4.2, 1.6],
          ],
          (x, y, z) => (Math.sin(y * 1.4) > 0.2 ? hairLit(x, y, z) : hairMid(x, y, z)),
          'fur',
        );
        // Delicate LEAFY FLORAL CIRCLET perched cleanly above brows at y = 63..65
        ellipsoid(0.5, 63.6, -0.2, 5.8, 1.1, 5.6, (x, y, z) => {
          const h = hash3(x, y, z, 71);
          if (z >= 4 && Math.abs(x - 0.5) <= 2.2) return flowerAccent;
          return h > 0.78 ? HB_PAL.blossomCream : HB_PAL.leafLit;
        }, 'foliage');
        // Tie blossom tuck on the end of the auburn side braid
        ellipsoid(5.2, 47.0, 4.6, 1.3, 1.3, 1.3, flowerAccent, 'foliage');
        clearBox(-4, HB_EYE_Y, 6, 5, HB_EYE_Y + 1, 11);

        symmetricEyes(HB_EYE_Y, HB_EYE_Z, {
          irisHex: 0x3eb874,
          pupilHex: 0x102e20,
          glintHex: 0xf4fff8,
        });
      });

      // 3-4. Tailored gathered cream linen sleeves + delicate forearms (2 draws each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const px = s < 0 ? -8 : 9;
        const loX = s < 0 ? -16 : 5;
        const hiX = s < 0 ? -4 : 17;
        part(`arm_${side}`, 'torso', [px, 48, 0], [loX, 24, -6], [hiX, 55, 8], 'fabric', ({ rod, ellipsoid, superellipsoid }) => {
          superellipsoid(px + s * 0.6, 47.6, 0.2, 3.4, 3.4, 3.4, 2.5, HB_PAL.creamLit, 'fabric');
          rod([[px - s * 1.2, 47.5, 0.0, 2.8], [px + s * 2.2, 39.0, 0.8, 2.6]], HB_PAL.creamMid, 'fabric');
          // Narrow sage cuff band extending cleanly into wrist & hand
          rod(
            [
              [px + s * 2.4, 38.5, 1.0, 2.6],
              [px + s * 2.9, 32.5, 1.8, 2.5],
              [px + s * 3.1, 29.0, 2.6, 2.2],
            ],
            bodiceMid,
            'fabric',
          );
          ellipsoid(px + s * 3.1, 27.6, 2.8, 2.1, 2.3, 2.1, HB_PAL.skinLit, 'skin_living');
        });
      }

      // 5-6. Soft mossy-brown woodland leggings & laced leather boots grounded y = 0..2 (1 draw each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const lx = s < 0 ? -4 : 5;
        const loX = s < 0 ? -10 : 1;
        const hiX = s < 0 ? 0 : 11;
        part(`leg_${side}`, 'torso', [lx, 25, 0], [loX, 0, -6], [hiX, 30, 10], 'fur', ({ rod, box }) => {
          rod(
            [
              [lx, 27.0, 0.0, 3.0],
              [lx + s * 0.2, 14.5, 0.0, 2.7],
              [lx + s * 0.3, 4.0, 0.4, 2.8],
            ],
            (x, y, z) => (y >= 11 ? HB_PAL.laceBrown(x, y, z) : HB_PAL.bootMoss(x, y, z)),
            'fur',
          );
          box(lx - 3, 0, -4, lx + 3, 2, 5, HB_PAL.bootMoss, 'fur');
          box(lx - 2, 0, 5, lx + 2, 2, 8, HB_PAL.laceBrown, 'fur');
          box(lx - 2, 3, -3, lx + 2, 4, 4, HB_PAL.bootMoss, 'fur');
        });
      }
    },
  });
}

export const HERBALIST_ENTRY = buildNpcEntry({
  id: HERBALIST_ID,
  name: '翠枝镇草药师',
  nameEn: 'Emeraldbough Herbalist',
  lore: '来自翠枝盟约林地的温柔草药医者，身着鼠尾草绿系带胸衣与白麻裙衫，肩佩花叶斜带，背负盛满鲜花灵草的藤编药篓，赤褐长辫垂落肩前。',
  biomeId: 'whispering_forest',
  polityId: 'concord_emerald_bough',
  profession: 'herbalist',
  subBiomes: ['whispering_forest', 'silverwoods', 'botanical_quarter', 'town_districts'],
  tier: 2,
  sizeTier: 'slender_humanoid_healer',
  role: 'town_herbalist',
  voxelSizeMeters: HB_VS,
  bounds: HB_BOUNDS,
  sharedMaterialKeys: HB_MATS,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'npc', 'civilian', 'herbalist', 'healer', 'friendly', 'biped', 'concord_emerald_bough'],
  combatStats: {
    level: 3,
    maxHp: 52,
    ac: 12,
    speed: 8.5,
    abilities: { STR: 9, DEX: 14, CON: 12, INT: 15, WIS: 17, CHA: 14 },
    actions: ['soothing_salve', 'herb_poultice'],
    xpReward: 160,
  },
  sockets: [
    { socketId: 'head', parentBoneId: 'head', position: { x: 0, y: 0.24, z: 0.14 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'herb_pack', parentBoneId: 'torso', position: { x: 0, y: 0.22, z: -0.22 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
  ],
  motionProfile: HB_MOTION_PROFILE,
  eyeProfile: HB_EYE_PROFILE,
  eyeSockets: HB_EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#4f2414', eyelidHex: '#c99b82' },
    mouth: { bone: 'head', lipHex: '#b87265', backingHex: '#361b18' },
    overlays: { eyeGlow01: 0.1, eyeGlowHex: '#3eb874' },
  },
  speciesTaxonomy: HB_SPECIES,
  variantMatrix: HERBALIST_VARIANTS,
  iconRecipeCfg: { azimuthDeg: 34, elevationDeg: 18, primary: 'fabric', secondary: 'foliage', fixed: 'timber' },
  buildVisual: buildEmeraldboughHerbalistVisual,
});

// ============================================================================
// 6. Wandering Troubadour Bard (`kingdom_morningstar`, vs = 0.025m)
//    Dashing feathered-cap town bard in emerald-and-gold slashed doublet,
//    crimson shoulder half-cape, diagonal brass-buckled lute strap & cuffed boots.
//    Materials: ['fabric', 'feather', 'fur', 'brass', 'skin_living', 'eye_cornea'] (14 draws)
// ============================================================================

export const BARD_ID = 'npc_town_wandering_troubadour_bard';
const BD_VS = 0.025;
const BD_MATS = Object.freeze(['fabric', 'feather', 'fur', 'brass', 'skin_living', 'eye_cornea']);
const BD_HEAD_PIVOT_Y = 56;
const BD_EYE_Y = 60;
const BD_EYE_Z = 4;

const BD_PAL = Object.freeze({
  emeraldLit: paint('silk', 0x268255, { variance: 0.04 }),
  emeraldMid: paint('silk', 0x175c3c, { variance: 0.05 }),
  emeraldDeep: paint('silk', 0x0e3b26, { variance: 0.05 }),
  goldSlash: 0xeec458,
  creamRuffle: paint('silk', 0xebe4d4, { variance: 0.03 }),
  crimsonLit: paint('silk', 0xc22b3a, { variance: 0.04 }),
  crimsonMid: paint('silk', 0x911d2a, { variance: 0.05 }),
  crimsonDeep: paint('silk', 0x5c101a, { variance: 0.05 }),
  plumeLit: 0xe6434c,
  plumeTip: 0xf5ecd8,
  plumeDeep: 0x8f1a24,
  strapLit: paint('fur', 0x6b4124, { variance: 0.05 }),
  strapDark: paint('fur', 0x3b2212, { variance: 0.05 }),
  hoseDark: paint('fur', 0x36312e, { variance: 0.04 }),
  bootTan: paint('fur', 0x704324, { variance: 0.05 }),
  hairLit: paint('fur', 0x754a2b, { variance: 0.05 }),
  hairDark: paint('fur', 0x452815, { variance: 0.05 }),
  brassLit: paint('metal', 0xf2cb5c, { variance: 0.04 }),
  brassMid: paint('metal', 0xc4942d, { variance: 0.05 }),
  skinLit: paint('plaster', 0xebc2a6, { variance: 0.03 }),
  skinShade: paint('plaster', 0xc99677, { variance: 0.03 }),
});

const BD_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.375, y: 0, z: -0.225 }),
  max: Object.freeze({ x: 0.375, y: 1.9, z: 0.225 }),
});

const BD_MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'nimble_stab',
  intelligenceTier: 'High',
  idle: 'guard',
  strideHz: 1.06,
  sway: 0.045,
  lateral: 0.02,
  counter: 0.07,
  crestLag: 0.16,
  breathHz: 0.36,
  breath: 0.008,
  curiosity: 0.32,
  windup: 0.32,
  strike: 0.16,
  recovery: 0.34,
});

const BD_EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.12,
  moodTint: Object.freeze([0.38, 0.78, 0.96]),
});

const BD_EYE_SOCKETS = makeEyeSockets({
  eyeY: BD_EYE_Y,
  eyeZ: BD_EYE_Z,
  headPivotY: BD_HEAD_PIVOT_Y,
  vs: BD_VS,
  irisHex: '#3fa8e0',
  eyelidHex: '#c29072',
});

const BD_SPECIES = Object.freeze({
  clade: 'human_troubadour',
  archetype: 'humanoid_npc',
  intelligenceTier: 'High',
  dignityTier: 'TownMinstrel',
});

export const BARD_VARIANTS = Object.freeze([
  Object.freeze({
    id: 'bard_emerald_crimson',
    look: Object.freeze({ form: 'emerald_crimson', polity: 'kingdom_morningstar' }),
    summaryZh: '漫游吟游诗人：翡翠金线割口紧身衣、绯红单肩半披风、黄铜扣斜挎琴带、羽毛贝雷帽与翻口皮靴',
  }),
  Object.freeze({
    id: 'bard_sapphire_plum',
    look: Object.freeze({ form: 'sapphire_plum', polity: 'kingdom_morningstar' }),
    summaryZh: '苍蓝宫廷歌者：钴蓝银线割口短袄、梅紫单肩披风与金尖翎羽帽',
  }),
]);

export function buildWanderingTroubadourBardVisual(ctx = {}) {
  const isSapphire = ctx.look?.form === 'sapphire_plum';
  const dubLit = isSapphire ? paint('silk', 0x2c568c, { variance: 0.04 }) : BD_PAL.emeraldLit;
  const dubMid = isSapphire ? paint('silk', 0x1d3a63, { variance: 0.05 }) : BD_PAL.emeraldMid;
  const dubDeep = isSapphire ? paint('silk', 0x12243d, { variance: 0.05 }) : BD_PAL.emeraldDeep;
  const capeLit = isSapphire ? paint('silk', 0x8f3460, { variance: 0.04 }) : BD_PAL.crimsonLit;
  const capeMid = isSapphire ? paint('silk', 0x692244, { variance: 0.05 }) : BD_PAL.crimsonMid;
  const capeDeep = isSapphire ? paint('silk', 0x42142a, { variance: 0.05 }) : BD_PAL.crimsonDeep;
  const slashTint = isSapphire ? 0xd8e4f5 : BD_PAL.goldSlash;

  return buildTownNpcRig({
    id: BARD_ID,
    voxelSizeMeters: BD_VS,
    ctx,
    motionProfile: BD_MOTION_PROFILE,
    materialKeys: BD_MATS,
    eyeSockets: BD_EYE_SOCKETS,
    speciesTaxonomy: BD_SPECIES,
    sculpt(part) {
      // 1. Torso: emerald-and-gold slashed doublet + asymmetric crimson half-cape + diagonal brass-buckled lute strap (3 draws)
      part('torso', 'root', [0, 31, 0], [-14, 18, -12], [15, 58, 12], 'fabric', ({ box, ellipsoid, superellipsoid, rod }) => {
        // Athletic tailored emerald-and-gold slashed doublet!
        superellipsoid(0.5, 47.0, 0.2, 7.8, 8.0, 5.0, 2.35, (x, y, z) => {
          const slash = z >= 3.5 && (Math.abs(Math.round(x - 0.5)) === 2 || Math.abs(Math.round(x - 0.5)) === 5) && y % 3 !== 0;
          if (slash) return slashTint;
          return y >= 51 || z >= 3 ? dubLit(x, y, z) : z <= -3 ? dubDeep(x, y, z) : dubMid(x, y, z);
        }, 'fabric');
        superellipsoid(0.5, 36.5, 0.0, 6.4, 5.4, 4.5, 2.3, dubMid, 'fabric');
        // Flared doublet peplum skirt around hips (y = 26..33)
        for (let y = 26; y <= 33; y += 1) {
          const t = (33 - y) / 7;
          const hw = 6.2 + 2.0 * t;
          for (let x = Math.round(0.5 - hw); x <= Math.round(0.5 + hw); x += 1) {
            const goldHem = y === 26 || Math.abs(x - 0.5) >= hw - 0.9;
            box(x, y, -4, x, y, 5, goldHem ? slashTint : dubMid, 'fabric');
          }
        }
        // Clean crisp cream shirt collar ruffle kept cleanly below chin (inset stem removes moire!)
        ellipsoid(0.5, 52.4, 0.4, 4.6, 1.2, 4.0, BD_PAL.creamRuffle, 'fabric');
        box(-1, 52, -1, 2, 54, 2, dubDeep, 'fabric');

        // Dashing ASYMMETRIC CRIMSON SHOULDER HALF-CAPE billowing off left shoulder!
        for (let y = 21; y <= 53; y += 1) {
          const t = (53 - y) / 32;
          const xL = Math.round(-7.6 - 2.6 * t);
          const xR = Math.round(0.8 + 4.8 * t);
          const zBack = Math.round(-4.6 - 3.6 * Math.pow(t, 1.15));
          for (let x = xL; x <= xR; x += 1) {
            const pleat = Math.sin((x + 3) * 0.78);
            const z = zBack + Math.round(pleat * (0.4 + 0.45 * t));
            const edge = y <= 22 || x === xL || x === xR;
            const col = edge ? capeDeep : pleat > 0.35 || y >= 49 ? capeLit : capeMid;
            box(x, y, z, x, y, z + 1, col, 'fabric');
          }
        }
        // Draped crimson shoulder mantle wrapping over left shoulder front to brass brooch
        rod(
          [
            [-4.0, 52.5, 4.4, 2.2],
            [-7.6, 52.8, 0.8, 2.4],
            [-7.4, 51.0, -4.6, 2.4],
          ],
          capeLit,
          'fabric',
        );
        // Brass sunburst shoulder cloak clasp
        ellipsoid(-4.2, 52.0, 5.2, 1.5, 1.5, 1.1, BD_PAL.brassLit, 'brass');

        // Wide dark leather bard waist belt + brass buckle
        box(-7, 32, -5, 8, 34, 6, BD_PAL.strapDark, 'fur');
        box(-2, 32, 5, 3, 34, 7, BD_PAL.brassLit, 'brass');

        // Signature DIAGONAL BRASS-BUCKLED LUTE STRAP sweeping front & back!
        rod(
          [
            [5.8, 52.2, 3.6, 1.15],
            [0.5, 44.0, 5.4, 1.15],
            [-5.8, 33.8, 4.6, 1.15],
          ],
          BD_PAL.strapLit,
          'fur',
        );
        rod(
          [
            [5.8, 52.2, 2.8, 1.1],
            [5.6, 52.4, -2.5, 1.15],
            [-1.0, 42.0, -5.8, 1.15],
            [-5.8, 33.8, -4.8, 1.15],
          ],
          BD_PAL.strapDark,
          'fur',
        );
        // Three gleaming square BRASS BUCKLES studded along diagonal lute strap!
        box(3, 47, 4, 5, 49, 6, BD_PAL.brassLit, 'brass');
        box(-1, 41, 5, 1, 43, 7, BD_PAL.brassLit, 'brass');
        box(-6, 33, 4, -4, 35, 6, BD_PAL.brassMid, 'brass');
      });

      // 2. Head: dashing smiling minstrel, tousled hair, tilted emerald beret & crimson feather plume (5 draws)
      part('head', 'torso', [0, BD_HEAD_PIVOT_Y, 0], [-12, 54, -12], [13, 76, 12], 'skin_living', ({ box, clearBox, ellipsoid, rod, symmetricEyes }) => {
        box(-2, 54, -2, 3, 58, 3, BD_PAL.skinShade, 'skin_living');
        ellipsoid(0.5, 61.5, 0.2, 4.9, 5.2, 4.8, (x, y, z) => (z >= 2.2 ? BD_PAL.skinLit(x, y, z) : BD_PAL.skinShade(x, y, z)), 'skin_living');
        box(-3, 57, 3, 4, 62, 5, BD_PAL.skinLit, 'skin_living');
        clearBox(-4, BD_EYE_Y, 6, 5, BD_EYE_Y + 1, 10);
        // Charming nose & subtle playful smirk
        box(0, 58, 6, 1, 59, 6, BD_PAL.skinLit, 'skin_living');
        box(-1, 57, 5, 2, 57, 5, 0xab6c58, 'skin_living');
        // Playful expressive brows strictly at y = BD_EYE_Y + 2
        box(-3, BD_EYE_Y + 2, 5, -1, BD_EYE_Y + 2, 5, BD_PAL.hairDark, 'fur');
        box(2, BD_EYE_Y + 2, 5, 4, BD_EYE_Y + 2, 5, BD_PAL.hairDark, 'fur');

        // Tousled dashing chestnut hair sweeping behind ears & nape
        ellipsoid(0.5, 63.6, -0.8, 5.3, 3.2, 5.2, BD_PAL.hairLit, 'fur');
        box(-5, 57, -5, 6, 63, -2, BD_PAL.hairDark, 'fur');
        for (const s of [-1, 1]) {
          box(s < 0 ? -5 : 4, 58, -2, s < 0 ? -3 : 6, 63, 2, BD_PAL.hairLit, 'fur');
        }

        // Jaunty tilted EMERALD-AND-GOLD BARD CAP raised cleanly above eyes!
        ellipsoid(1.2, 66.2, -0.4, 6.8, 2.8, 6.4, (x, y, z) => (
          y === 64 || (Math.abs(x - 1.2) >= 5.5 && y <= 66) ? slashTint : dubLit(x, y, z)
        ), 'fabric');
        // Soft brim edge angled playfully up toward the right
        box(-5, 64, -3, 7, 65, 5, (x, y, z) => (z >= 4 ? slashTint : dubMid(x, y, z)), 'fabric');
        // Clear eye row cleanly so tilted cap brim never casts shadows into eyes
        clearBox(-4, BD_EYE_Y, 6, 5, BD_EYE_Y + 1, 11);

        // Sweeping heroic CRIMSON-AND-IVORY FEATHER PLUME curving up and backward!
        rod(
          [
            [-4.2, 65.5, 1.5, 1.25],
            [-6.6, 69.2, -1.2, 1.55, 1.8, 1.3],
            [-8.4, 72.8, -4.5, 1.45, 1.7, 1.2],
            [-9.2, 74.2, -8.2, 1.15, 1.2, 1.1],
          ],
          (_x, _y, _z, t) => (t > 0.72 ? BD_PAL.plumeTip : t < 0.25 ? BD_PAL.plumeDeep : BD_PAL.plumeLit),
          'feather',
        );

        symmetricEyes(BD_EYE_Y, BD_EYE_Z, {
          irisHex: 0x3fa8e0,
          pupilHex: 0x10283d,
          glintHex: 0xf7fdff,
        });
      });

      // 3-4. Slashed emerald-and-gold doublet sleeves + cream ruffled wrists + hands (2 draws each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const px = s < 0 ? -9 : 10;
        const loX = s < 0 ? -17 : 6;
        const hiX = s < 0 ? -5 : 18;
        part(`arm_${side}`, 'torso', [px, 50, 0], [loX, 24, -6], [hiX, 57, 8], 'fabric', ({ rod, ellipsoid, superellipsoid }) => {
          // Tailored puffed slashed upper shoulder sleeve
          superellipsoid(px + s * 0.8, 49.4, 0.2, 3.6, 3.6, 3.6, 2.5, (x, y) => (
            y % 2 === 0 && Math.abs(x - px) <= 2.2 ? slashTint : dubLit(x, y, 1)
          ), 'fabric');
          rod(
            [
              [px - s * 1.4, 49.0, 0.0, 2.9],
              [px + s * 2.2, 41.0, 0.5, 2.7],
              [px + s * 3.1, 32.5, 1.8, 2.6],
            ],
            (x, y, z) => (y <= 33 ? BD_PAL.creamRuffle(x, y, z) : z >= 1.2 ? dubLit(x, y, z) : dubMid(x, y, z)),
            'fabric',
          );
          ellipsoid(px + s * 3.3, 27.6, 2.8, 2.2, 2.4, 2.2, BD_PAL.skinLit, 'skin_living');
        });
      }

      // 5-6. Fitted dark hose & tall CUFFED TAN-CHESTNUT LEATHER BOOTS grounded y = 0..2 (1 draw each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const lx = s < 0 ? -4 : 5;
        const loX = s < 0 ? -10 : 1;
        const hiX = s < 0 ? 0 : 11;
        part(`leg_${side}`, 'torso', [lx, 26, 0], [loX, 0, -6], [hiX, 31, 10], 'fur', ({ rod, box, ellipsoid }) => {
          rod(
            [
              [lx, 28.0, 0.0, 3.2],
              [lx + s * 0.3, 15.5, 0.0, 2.9],
              [lx + s * 0.4, 4.0, 0.4, 3.0],
            ],
            (x, y, z) => (y >= 15 ? BD_PAL.hoseDark(x, y, z) : BD_PAL.bootTan(x, y, z)),
            'fur',
          );
          // Classic wide cavalier turned-down leather boot cuffs!
          ellipsoid(lx + s * 0.3, 14.5, 0.2, 3.8, 2.0, 3.8, BD_PAL.strapLit, 'fur');
          box(lx - 3, 0, -4, lx + 3, 2, 5, BD_PAL.strapDark, 'fur');
          box(lx - 2, 0, 5, lx + 2, 2, 8, BD_PAL.bootTan, 'fur');
          box(lx - 2, 3, -3, lx + 2, 4, 4, BD_PAL.bootTan, 'fur');
        });
      }
    },
  });
}

export const BARD_ENTRY = buildNpcEntry({
  id: BARD_ID,
  name: '流浪吟游诗人',
  nameEn: 'Wandering Troubadour Bard',
  lore: '活跃于晨星城镇广场与酒馆的潇洒吟游诗人，头戴斜插绯红羽翎的翡翠金边便帽，身着割口紧身衣与单肩半披风，胸前斜挂黄铜搭扣鲁特琴带，脚踏翻口皮靴。',
  biomeId: 'wildflower_meadow',
  polityId: 'kingdom_morningstar',
  profession: 'bard',
  subBiomes: ['wildflower_meadow', 'golden_plains', 'tavern_districts', 'town_districts'],
  tier: 2,
  sizeTier: 'agile_humanoid_civilian',
  role: 'troubadour_bard',
  voxelSizeMeters: BD_VS,
  bounds: BD_BOUNDS,
  sharedMaterialKeys: BD_MATS,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'npc', 'civilian', 'bard', 'minstrel', 'friendly', 'biped', 'kingdom_morningstar'],
  combatStats: {
    level: 4,
    maxHp: 56,
    ac: 13,
    speed: 9.5,
    abilities: { STR: 10, DEX: 16, CON: 11, INT: 13, WIS: 12, CHA: 18 },
    actions: ['inspiring_ballad', 'rapier_flourish'],
    xpReward: 210,
  },
  sockets: [
    { socketId: 'head', parentBoneId: 'head', position: { x: 0, y: 0.25, z: 0.14 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'back_lute', parentBoneId: 'torso', position: { x: 0, y: 0.24, z: -0.18 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'hand_R', parentBoneId: 'arm_R', position: { x: 0.085, y: -0.56, z: 0.075 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
  ],
  motionProfile: BD_MOTION_PROFILE,
  eyeProfile: BD_EYE_PROFILE,
  eyeSockets: BD_EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#3b2214', eyelidHex: '#c29072' },
    mouth: { bone: 'head', lipHex: '#ab6c58', backingHex: '#301a14' },
    overlays: { eyeGlow01: 0.08, eyeGlowHex: '#3fa8e0' },
  },
  speciesTaxonomy: BD_SPECIES,
  variantMatrix: BARD_VARIANTS,
  iconRecipeCfg: { azimuthDeg: 32, elevationDeg: 18, primary: 'fabric', secondary: 'feather', fixed: 'brass' },
  buildVisual: buildWanderingTroubadourBardVisual,
});
