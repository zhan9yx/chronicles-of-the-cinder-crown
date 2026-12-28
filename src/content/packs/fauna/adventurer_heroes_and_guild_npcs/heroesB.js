/**
 * @file src/content/packs/fauna/adventurer_heroes_and_guild_npcs/heroesB.js
 * Three iconic adventurer & guild companion hero NPCs (vs = 0.025m..0.026m):
 *   4. `npc_adv_sunspire_desert_alchemist` (`sunspire_sultanate`, `amber_canyon_badlands`, vs = 0.025m)
 *   5. `npc_adv_mistfen_mire_apothecary` (`neutral_mistfen_apothecary_coven`, `mistfen_willow_mire`, vs = 0.025m)
 *   6. `npc_adv_ironthorn_frontier_beast_hunter` (`marches_ironthorn`, `alpine_snowpeak`, vs = 0.026m)
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  buildHeroEntry,
  buildHeroNpcRig,
  hash3,
  makeEyeSockets,
} from './heroRigKit.js';

// ============================================================================
// 4. Sunspire Desert Alchemist (`sunspire_sultanate`, vs = 0.025m)
//    Flowing cream-and-turquoise desert scarf & hood, bandolier of glowing
//    emerald/amber potion vials (`emissive_rune`), brass astrolabe belt clasp,
//    layered saffron tunic, contrasting dark espresso eyes.
//    Materials: ['silk', 'fabric', 'fur', 'brass', 'emissive_rune', 'skin_living', 'eye_cornea'] (14 draws)
// ============================================================================

export const DESERT_ALCHEMIST_ID = 'npc_adv_sunspire_desert_alchemist';
const DA_VS = 0.025;
const DA_MATS = Object.freeze(['silk', 'fabric', 'fur', 'brass', 'emissive_rune', 'skin_living', 'eye_cornea']);
const DA_HEAD_PIVOT_Y = 56;
const DA_EYE_Y = 60;
const DA_EYE_Z = 4;

const DA_PAL = Object.freeze({
  saffronLit: paint('silk', 0xf2b53d, { variance: 0.04 }),
  saffronMid: paint('silk', 0xd68c1e, { variance: 0.05 }),
  saffronDeep: paint('silk', 0x9c5e10, { variance: 0.05 }),
  creamLit: paint('silk', 0xf0e9d8, { variance: 0.03 }),
  creamMid: paint('silk', 0xd9cfb8, { variance: 0.04 }),
  creamShade: paint('silk', 0xb3a68e, { variance: 0.04 }),
  turqLit: paint('silk', 0x2eb3b8, { variance: 0.04 }),
  turqMid: paint('silk', 0x1c7d82, { variance: 0.05 }),
  turqDeep: paint('silk', 0x114c50, { variance: 0.05 }),
  terracotta: 0xbf4d2e,
  leatherLit: paint('fur', 0x8a512a, { variance: 0.05 }),
  leatherDark: paint('fur', 0x452612, { variance: 0.04 }),
  brassLit: paint('metal', 0xf5cf5e, { variance: 0.04 }),
  brassMid: paint('metal', 0xc79528, { variance: 0.05 }),
  brassDeep: paint('metal', 0x8a6116, { variance: 0.05 }),
  bootDark: paint('silk', 0x29393c, { variance: 0.05 }),
  trouserCream: paint('silk', 0xe0d5bc, { variance: 0.04 }),
  vialEmeraldCore: 0x9cffc4,
  vialEmeraldMid: 0x28e07a,
  vialAmberCore: 0xfff1a6,
  vialAmberMid: 0xffa824,
  skinLit: paint('plaster', 0xdca478, { variance: 0.03 }),
  skinShade: paint('plaster', 0xb57c52, { variance: 0.04 }),
});

const DA_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.375, y: 0, z: -0.25 }),
  max: Object.freeze({ x: 0.375, y: 1.75, z: 0.25 }),
});

const DA_MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'nimble_stab',
  intelligenceTier: 'High',
  idle: 'guard',
  strideHz: 0.96,
  sway: 0.038,
  lateral: 0.018,
  counter: 0.06,
  crestLag: 0.14,
  breathHz: 0.34,
  breath: 0.008,
  curiosity: 0.3,
  windup: 0.28,
  strike: 0.14,
  recovery: 0.32,
});

const DA_EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.08,
  moodTint: Object.freeze([0.38, 0.22, 0.14]),
});

const DA_EYE_SOCKETS = makeEyeSockets({
  eyeY: DA_EYE_Y,
  eyeZ: DA_EYE_Z,
  headPivotY: DA_HEAD_PIVOT_Y,
  vs: DA_VS,
  irisHex: '#3c2113',
  eyelidHex: '#ad764e',
});

const DA_SPECIES = Object.freeze({
  clade: 'human_sunspire_alchemist',
  archetype: 'humanoid_npc',
  intelligenceTier: 'High',
  dignityTier: 'GuildAlchemist',
});

export const DESERT_ALCHEMIST_VARIANTS = Object.freeze([
  Object.freeze({
    id: 'alchemist_saffron_turquoise',
    look: Object.freeze({ form: 'saffron_turquoise', polity: 'sunspire_sultanate' }),
    summaryZh: '日塔沙漠炼金师：藏红花叠层长衫、米白孔雀青流苏面巾兜帽、荧光药瓶斜带与黄铜星盘腰扣',
  }),
  Object.freeze({
    id: 'alchemist_oasis_lapis',
    look: Object.freeze({ form: 'oasis_lapis', polity: 'sunspire_sultanate' }),
    summaryZh: '绿洲琉璃炼金师：茜红鎏金长衫、青金石与象牙沙巾、紫晶琥珀药剂斜带',
  }),
]);

export function buildSunspireDesertAlchemistVisual(ctx = {}) {
  const isLapis = ctx.look?.form === 'oasis_lapis';
  const tunicLit = isLapis ? paint('silk', 0xc95f55, { variance: 0.04 }) : DA_PAL.saffronLit;
  const tunicMid = isLapis ? paint('silk', 0x9e3f38, { variance: 0.05 }) : DA_PAL.saffronMid;
  const tunicDeep = isLapis ? paint('silk', 0x6e2723, { variance: 0.05 }) : DA_PAL.saffronDeep;
  const accentLit = isLapis ? paint('silk', 0x3b64bd, { variance: 0.04 }) : DA_PAL.turqLit;
  const accentMid = isLapis ? paint('silk', 0x264385, { variance: 0.05 }) : DA_PAL.turqMid;
  const accentDeep = isLapis ? paint('silk', 0x162954, { variance: 0.05 }) : DA_PAL.turqDeep;
  const vialACore = isLapis ? 0xf5d6ff : DA_PAL.vialEmeraldCore;
  const vialAMid = isLapis ? 0xa952f5 : DA_PAL.vialEmeraldMid;

  return buildHeroNpcRig({
    id: DESERT_ALCHEMIST_ID,
    voxelSizeMeters: DA_VS,
    ctx,
    motionProfile: DA_MOTION_PROFILE,
    materialKeys: DA_MATS,
    eyeSockets: DA_EYE_SOCKETS,
    speciesTaxonomy: DA_SPECIES,
    sculpt(part) {
      // 1. Torso: layered saffron tunic, cream-and-turquoise scarf, potion vial bandolier, brass astrolabe belt clasp (4 draws)
      part('torso', 'root', [0, 31, 0], [-14, 13, -13], [15, 58, 12], 'silk', ({ box, ellipsoid, superellipsoid, capeSheet, rod }) => {
        // Layered saffron tunic chest & waist
        superellipsoid(0.5, 46.5, 0.2, 8.0, 8.0, 5.2, 2.35, (x, y, z) => (
          z >= 4.0 && Math.abs(x - 0.5) <= 2.2 ? DA_PAL.creamLit(x, y, z) : z >= 3 ? tunicLit(x, y, z) : tunicMid(x, y, z)
        ), 'silk');
        superellipsoid(0.5, 36.8, 0.0, 6.8, 5.4, 4.8, 2.3, tunicMid, 'silk');
        // Flared layered desert tunic coat skirts (front & back split panels down to y = 14)
        for (let y = 14; y <= 32; y += 1) {
          const t = (32 - y) / 18;
          const hw = 6.6 + 2.4 * t;
          const zF = Math.round(4.8 + 1.1 * t);
          const zB = Math.round(-4.8 - 1.2 * t);
          for (let x = Math.round(0.5 - hw); x <= Math.round(0.5 + hw); x += 1) {
            if (y <= 21 && Math.abs(x - 0.5) <= 0.7) continue;
            const stripeTurq = y === 17 || y === 18;
            const stripeTerra = y === 15 || y === 16;
            const edge = Math.abs(x - 0.5) >= hw - 0.8;
            const col = stripeTerra ? DA_PAL.terracotta : stripeTurq ? accentLit : edge ? DA_PAL.creamLit : y >= 25 ? tunicLit : tunicDeep;
            box(x, y, zF - 1, x, y, zF, col, 'silk');
            box(x, y, zB, x, y, zB + 1, stripeTerra ? DA_PAL.terracotta : stripeTurq ? accentMid : tunicDeep, 'silk');
          }
        }
        // Inset internal torso neck stem (x in [-1,2], z in [-1,2])
        box(-1, 51, -1, 2, 55, 2, DA_PAL.creamMid, 'silk');

        // Flowing CREAM-AND-TURQUOISE DESERT SCARF trailing gracefully down back & looped around neck
        capeSheet(53, 21, -5.2, 7.6, 9.8, (t) => 1.0 + 4.0 * t, 2, (x, y, z, t) => {
          if (y <= 23 || t > 0.92) return accentLit(x, y, z);
          if (y === 26 || y === 27 || y === 38 || y === 39) return accentMid(x, y, z);
          if (Math.abs(x - 0.5) >= 6.4 + 2.0 * t) return accentMid(x, y, z);
          // Subtle woven turquoise diamond medallion in back center
          if (y >= 30 && y <= 36 && Math.abs(x - 0.5) + Math.abs(y - 33) <= 2.6) return DA_PAL.terracotta;
          return Math.sin((x - 0.5) * 0.72) > 0.2 ? DA_PAL.creamLit(x, y, z) : DA_PAL.creamMid(x, y, z);
        }, 'silk');
        // Solid rear scarf hem tuck ensuring minZ = -12 is aligned on even 2x2x2 block
        box(-6, 21, -12, 7, 23, -10, accentLit, 'silk');
        // Thick wrapped desert scarf cowl collar with crisp horizontal woven bands (no checkerboard!)
        rod(
          [
            [-6.4, 52.8, 3.0, 2.2],
            [0.5, 50.2, 5.8, 2.1],
            [7.0, 52.8, 3.0, 2.2],
            [6.4, 53.0, -3.5, 2.2],
            [-6.0, 53.0, -3.5, 2.2],
          ],
          (x, y, z) => (y >= 51.4 && y <= 52.4 ? accentLit(x, y, z) : z >= 4 && y <= 50.5 ? accentMid(x, y, z) : DA_PAL.creamLit(x, y, z)),
          'silk',
        );
        // Trailing front-left scarf tail fluttering beside hip
        rod([[-5.2, 51.0, 4.4, 1.7], [-6.8, 41.0, 5.8, 1.6], [-7.4, 30.0, 5.6, 1.5], [-7.8, 22.0, 5.2, 1.3]], (x, y) => (
          y <= 26 || (y >= 36 && y <= 38) ? accentLit(x, y, 5) : DA_PAL.creamLit(x, y, 5)
        ), 'silk');

        // Stitched leather diagonal BANDOLIER + belt + alchemy satchel
        rod(
          [
            [-6.0, 51.5, 3.8, 1.3],
            [-1.2, 44.8, 6.2, 1.35],
            [3.6, 38.0, 6.4, 1.35],
            [7.4, 32.5, 4.2, 1.3],
          ],
          DA_PAL.leatherDark,
          'fur',
        );
        box(-8, 31, -6, 9, 34, 7, DA_PAL.leatherDark, 'fur');
        // Alchemy satchel hanging solidly on left hip
        box(-11, 22, -3, -7, 29, 3, (x, y) => (y >= 26 ? DA_PAL.leatherLit(x, y, 0) : DA_PAL.leatherDark(x, y, 0)), 'fur');
        box(-11, 25, -1, -9, 27, 2, DA_PAL.brassLit, 'brass');
        box(-8, 24, -2, -5, 29, 2, DA_PAL.leatherDark, 'fur');

        // Four proud glowing EMERALD & AMBER POTION VIALS cleanly separated along bandolier (maxZ = 7..8 aligned)
        for (const [vx, vy, useAmber] of [
          [-3.8, 46.2, false],
          [-0.8, 42.6, true],
          [2.2, 39.0, false],
          [5.0, 35.4, true],
        ]) {
          // Brass cork cap & base collar bracketing each glowing vial
          box(Math.round(vx), Math.round(vy + 2), 6, Math.round(vx + 1), Math.round(vy + 2), 7, DA_PAL.brassLit, 'brass');
          box(Math.round(vx), Math.round(vy - 2), 6, Math.round(vx + 1), Math.round(vy - 2), 7, DA_PAL.brassMid, 'brass');
          // Glowing luminous potion body (`emissive_rune`)
          box(Math.round(vx), Math.round(vy - 1), 6, Math.round(vx + 1), Math.round(vy + 1), 7, (x, y, z) => {
            const bright = z >= 7 && y >= vy;
            if (useAmber) return bright ? DA_PAL.vialAmberCore : DA_PAL.vialAmberMid;
            return bright ? vialACore : vialAMid;
          }, 'emissive_rune');
        }

        // Signature BRASS ASTROLABE BELT CLASP (concentric celestial ring + dial at waist center!)
        ellipsoid(0.5, 32.5, 6.4, 3.2, 3.2, 0.9, DA_PAL.brassLit, 'brass');
        box(-1, 31, 6, 2, 34, 7, (x, y) => (
          (Math.abs(x - 0.5) <= 0.6 || Math.abs(y - 32.5) <= 0.6) ? DA_PAL.brassLit(x, y, 7) : DA_PAL.brassDeep(x, y, 7)
        ), 'brass');
        // Tiny hanging brass plumb pendant under astrolabe ring
        box(0, 28, 6, 1, 30, 7, DA_PAL.brassMid, 'brass');
      });

      // 2. Head: flowing cream-and-turquoise desert hood & scarf wrap, brass brow medallion & dark espresso eyes (4 draws)
      part('head', 'torso', [0, DA_HEAD_PIVOT_Y, 0], [-11, 52, -11], [12, 74, 10], 'skin_living', ({ box, clearBox, ellipsoid, rod, symmetricEyes }) => {
        box(-2, 54, -2, 3, 58, 3, DA_PAL.skinShade, 'skin_living');
        ellipsoid(0.5, 61.5, 0.2, 4.9, 5.3, 4.8, (x, y, z) => (z >= 2.2 ? DA_PAL.skinLit(x, y, z) : DA_PAL.skinShade(x, y, z)), 'skin_living');
        box(-3, 57, 3, 4, 62, 5, DA_PAL.skinLit, 'skin_living');
        clearBox(-4, DA_EYE_Y, 6, 5, DA_EYE_Y + 1, 10);
        // Sculpted desert nose & warm expressive espresso eyebrows strictly at y = DA_EYE_Y + 2
        box(0, 58, 6, 1, 59, 6, DA_PAL.skinLit, 'skin_living');
        box(-3, DA_EYE_Y + 2, 5, -1, DA_EYE_Y + 2, 5, DA_PAL.leatherDark, 'silk');
        box(2, DA_EYE_Y + 2, 5, 4, DA_EYE_Y + 2, 5, DA_PAL.leatherDark, 'silk');

        // Flowing CREAM-AND-TURQUOISE DESERT HOOD & wrapped turban fold
        ellipsoid(0.5, 65.5, -0.5, 6.4, 4.0, 6.2, (x, y, z) => {
          const band = Math.abs(y - 65.0) <= 0.9 || Math.abs(y - 67.6) <= 0.6;
          return band ? accentLit(x, y, z) : y >= 67 ? DA_PAL.creamLit(x, y, z) : DA_PAL.creamMid(x, y, z);
        }, 'silk');
        // Gently tapered draped rear desert hood cascading behind head
        rod(
          [
            [0.5, 66.2, -1.6, 5.0, 3.0, 4.8],
            [0.5, 64.5, -5.2, 3.8, 2.8, 3.4],
            [0.5, 59.0, -6.4, 2.8, 2.6, 2.4],
          ],
          accentMid,
          'silk',
        );
        // Side cheek hood drapes framing face cleanly without encroaching on eye row
        box(-5, 56, -5, 6, 64, -2, accentDeep, 'silk');
        for (const s of [-1, 1]) {
          rod([[0.5 + s * 4.8, 64.2, 1.8, 1.5], [0.5 + s * 5.0, 58.2, 1.4, 1.5], [0.5 + s * 4.6, 54.8, 2.2, 1.4]], DA_PAL.creamMid, 'silk');
        }
        // Subtle brass Sunspire brow-coin medallion centered high on hood brim
        ellipsoid(0.5, 64.6, 5.6, 1.5, 1.2, 0.9, DA_PAL.brassLit, 'brass');
        clearBox(-4, DA_EYE_Y, 6, 5, DA_EYE_Y + 1, 11);

        // Contrasting DARK ESPRESSO EYES popping crisply against warm tan skin & bright sclera!
        symmetricEyes(DA_EYE_Y, DA_EYE_Z, {
          irisHex: 0x3c2113,
          pupilHex: 0x120905,
          glintHex: 0xffffff,
          scleraHex: 0xf7f4ed,
        });
      });

      // 3-4. Layered saffron desert sleeves w/ turquoise cuffs & sun-bronzed hands (2 draws each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const px = s < 0 ? -9 : 10;
        const loX = s < 0 ? -18 : 6;
        const hiX = s < 0 ? -5 : 19;
        part(`arm_${side}`, 'torso', [px, 50, 0], [loX, 24, -6], [hiX, 57, 8], 'silk', ({ rod, ellipsoid, superellipsoid }) => {
          superellipsoid(px + s * 0.9, 49.0, 0.2, 3.5, 4.1, 3.7, 2.5, tunicLit, 'silk');
          rod([[px - s * 1.5, 49.5, 0.0, 3.0], [px + s * 1.4, 48.0, 0.2, 2.8]], tunicMid, 'silk');
          rod(
            [
              [px + s * 1.8, 44.0, 0.4, 2.9],
              [px + s * 2.5, 36.0, 1.4, 2.9],
              [px + s * 2.6, 31.2, 2.1, 2.9],
            ],
            (x, y, z) => (y <= 33 ? accentLit(x, y, z) : z >= 1.2 ? tunicLit(x, y, z) : tunicMid(x, y, z)),
            'silk',
          );
          ellipsoid(px + s * 2.8, 27.6, 2.8, 2.1, 2.4, 2.2, DA_PAL.skinLit, 'skin_living');
        });
      }

      // 5-6. Billowing cream desert trousers & dark-teal laced desert boots grounded y = 0..2 (1 draw each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const lx = s < 0 ? -4 : 5;
        const loX = s < 0 ? -10 : 1;
        const hiX = s < 0 ? 0 : 11;
        part(`leg_${side}`, 'torso', [lx, 26, 0], [loX, 0, -6], [hiX, 31, 10], 'fabric', ({ rod, box, ellipsoid }) => {
          rod(
            [
              [lx, 28.0, 0.0, 3.7],
              [lx + s * 0.3, 16.5, 0.0, 3.9],
              [lx + s * 0.4, 6.0, 0.4, 3.0],
            ],
            (x, y, z) => (y >= 11 ? DA_PAL.trouserCream(x, y, z) : DA_PAL.bootDark(x, y, z)),
            'fabric',
          );
          ellipsoid(lx + s * 0.3, 11.2, 0.2, 3.6, 1.5, 3.6, accentMid, 'fabric');
          box(lx - 3, 0, -4, lx + 3, 2, 4, DA_PAL.bootDark, 'fabric');
          box(lx - 2, 0, 5, lx + 2, 2, 7, DA_PAL.bootDark, 'fabric');
          box(lx - 2, 3, -3, lx + 2, 4, 4, accentMid, 'fabric');
        });
      }
    },
  });
}

export const DESERT_ALCHEMIST_ENTRY = buildHeroEntry({
  id: DESERT_ALCHEMIST_ID,
  name: '日塔沙漠炼金师',
  nameEn: 'Sunspire Desert Alchemist',
  lore: '日塔苏丹国的沙海行脚炼金师，头裹米白与孔雀青流苏面巾兜帽，身着藏红花叠层长衫，胸前斜挂莹绿与琥珀荧光药剂瓶，腰间嵌有黄铜星盘带扣。',
  biomeId: 'amber_canyon_badlands',
  polityId: 'sunspire_sultanate',
  profession: 'alchemist',
  subBiomes: ['amber_canyon_badlands', 'sunspire_dunes', 'oasis_bazaars', 'caravan_roads'],
  tier: 3,
  sizeTier: 'medium_humanoid_scholar',
  role: 'sunspire_desert_alchemist',
  voxelSizeMeters: DA_VS,
  bounds: DA_BOUNDS,
  sharedMaterialKeys: DA_MATS,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'npc', 'adventurer', 'companion', 'alchemist', 'hero', 'friendly', 'biped', 'sunspire_sultanate'],
  combatStats: {
    level: 6,
    maxHp: 82,
    ac: 14,
    speed: 9.0,
    abilities: { STR: 9, DEX: 15, CON: 12, INT: 18, WIS: 14, CHA: 14 },
    actions: ['acid_flask', 'solar_smoke_bomb'],
    xpReward: 380,
  },
  sockets: [
    { socketId: 'head', parentBoneId: 'head', position: { x: 0, y: 0.27, z: 0.14 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'bandolier_chest', parentBoneId: 'torso', position: { x: 0.0, y: 0.28, z: 0.18 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'hand_R', parentBoneId: 'arm_R', position: { x: 0.085, y: -0.58, z: 0.08 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
  ],
  motionProfile: DA_MOTION_PROFILE,
  eyeProfile: DA_EYE_PROFILE,
  eyeSockets: DA_EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#24150c', eyelidHex: '#ad764e' },
    mouth: { bone: 'head', lipHex: '#945d46', backingHex: '#2e1811' },
    overlays: { eyeGlow01: 0.06, eyeGlowHex: '#3c2113' },
  },
  speciesTaxonomy: DA_SPECIES,
  variantMatrix: DESERT_ALCHEMIST_VARIANTS,
  iconRecipeCfg: { azimuthDeg: 32, elevationDeg: 18, primary: 'silk', secondary: 'brass', fixed: 'emissive_rune' },
  buildVisual: buildSunspireDesertAlchemistVisual,
});

// ============================================================================
// 5. Mistfen Mire Apothecary (`neutral_mistfen_apothecary_coven`, vs = 0.025m)
//    Wide-brimmed woven reed witch-hat wrapped in glowing marsh-moss spores
//    (`emissive_rune`), layered plum-and-teal patched herb-cloak, bone charm
//    necklace, lantern-pouch at hip.
//    Materials: ['fabric', 'thatch', 'emissive_rune', 'fur', 'brass', 'skin_living', 'eye_cornea'] (14 draws)
// ============================================================================

export const MIRE_APOTHECARY_ID = 'npc_adv_mistfen_mire_apothecary';
const MA_VS = 0.025;
const MA_MATS = Object.freeze(['fabric', 'thatch', 'emissive_rune', 'fur', 'brass', 'skin_living', 'eye_cornea']);
const MA_HEAD_PIVOT_Y = 55;
const MA_EYE_Y = 58;
const MA_EYE_Z = 4;

const MA_PAL = Object.freeze({
  plumLit: paint('silk', 0x6e3a6b, { variance: 0.04 }),
  plumMid: paint('silk', 0x4b2449, { variance: 0.05 }),
  plumDeep: paint('silk', 0x2c142b, { variance: 0.05 }),
  tealPatch: paint('silk', 0x297578, { variance: 0.04 }),
  mossPatch: paint('silk', 0x3e6644, { variance: 0.04 }),
  stitchOchre: 0xd4a652,
  reedLit: paint('timber', 0xc4a466, { variance: 0.05 }),
  reedMid: paint('timber', 0x947843, { variance: 0.05 }),
  reedDark: paint('timber', 0x614c29, { variance: 0.05 }),
  sporeCore: 0xc2ff9c,
  sporeMid: 0x4ae082,
  sporeEdge: 0x168058,
  bogLeather: paint('fur', 0x382a20, { variance: 0.05 }),
  bogDark: paint('fur', 0x211812, { variance: 0.04 }),
  boneIvory: paint('plaster', 0xf0e8d2, { variance: 0.03 }),
  boneShade: paint('plaster', 0xc4b89c, { variance: 0.04 }),
  brassLit: paint('metal', 0xdca84a, { variance: 0.04 }),
  brassMid: paint('metal', 0x9e7226, { variance: 0.05 }),
  skinLit: paint('plaster', 0xdcd2c7, { variance: 0.03 }),
  skinShade: paint('plaster', 0xb5a89c, { variance: 0.03 }),
});

const MA_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.375, y: 0, z: -0.3 }),
  max: Object.freeze({ x: 0.375, y: 2.05, z: 0.3 }),
});

const MA_MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'nimble_stab',
  intelligenceTier: 'High',
  idle: 'guard',
  strideHz: 0.84,
  sway: 0.04,
  lateral: 0.02,
  counter: 0.05,
  crestLag: 0.16,
  breathHz: 0.28,
  breath: 0.01,
  curiosity: 0.34,
  windup: 0.3,
  strike: 0.15,
  recovery: 0.36,
});

const MA_EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.42,
  moodTint: Object.freeze([0.36, 0.94, 0.58]),
});

const MA_EYE_SOCKETS = makeEyeSockets({
  eyeY: MA_EYE_Y,
  eyeZ: MA_EYE_Z,
  headPivotY: MA_HEAD_PIVOT_Y,
  vs: MA_VS,
  irisHex: '#5ef0a0',
  eyelidHex: '#aba094',
  nocturnal: true,
});

const MA_SPECIES = Object.freeze({
  clade: 'human_mistfen_apothecary',
  archetype: 'humanoid_npc',
  intelligenceTier: 'High',
  dignityTier: 'CovenHerbalist',
});

export const MIRE_APOTHECARY_VARIANTS = Object.freeze([
  Object.freeze({
    id: 'apothecary_plum_spore',
    look: Object.freeze({ form: 'plum_spore', polity: 'neutral_mistfen_apothecary_coven' }),
    summaryZh: '雾沼巫草药师：宽檐编苇女巫帽缠绕荧光沼苔孢子、紫青补丁斗篷、骨坠项链与腰间提灯囊',
  }),
  Object.freeze({
    id: 'apothecary_indigo_wisp',
    look: Object.freeze({ form: 'indigo_wisp', polity: 'neutral_mistfen_apothecary_coven' }),
    summaryZh: '幽灯靛蓝药师：靛蓝褐绿百纳斗篷、浅麦编苇帽、琥珀鬼火孢子与提灯药囊',
  }),
]);

export function buildMistfenMireApothecaryVisual(ctx = {}) {
  const isWisp = ctx.look?.form === 'indigo_wisp';
  const cloakLit = isWisp ? paint('silk', 0x3b4880, { variance: 0.04 }) : MA_PAL.plumLit;
  const cloakMid = isWisp ? paint('silk', 0x262f57, { variance: 0.05 }) : MA_PAL.plumMid;
  const cloakDeep = isWisp ? paint('silk', 0x161b36, { variance: 0.05 }) : MA_PAL.plumDeep;
  const patchA = isWisp ? paint('silk', 0x6e5430, { variance: 0.04 }) : MA_PAL.tealPatch;
  const sporeCore = isWisp ? 0xfff3b0 : MA_PAL.sporeCore;
  const sporeMid = isWisp ? 0xffae33 : MA_PAL.sporeMid;
  const sporeEdge = isWisp ? 0xb35212 : MA_PAL.sporeEdge;

  return buildHeroNpcRig({
    id: MIRE_APOTHECARY_ID,
    voxelSizeMeters: MA_VS,
    ctx,
    motionProfile: MA_MOTION_PROFILE,
    materialKeys: MA_MATS,
    eyeSockets: MA_EYE_SOCKETS,
    speciesTaxonomy: MA_SPECIES,
    sculpt(part) {
      // 1. Torso: layered plum-and-teal patched herb-cloak, bone charm necklace, lantern-pouch at hip (4 draws)
      part('torso', 'root', [0, 31, 0], [-14, 12, -13], [15, 57, 12], 'fabric', ({ box, ellipsoid, superellipsoid, capeSheet, rod }) => {
        const patchCloth = (x, y, z) => {
          // Bold deliberate sewn patchwork rectangles in plum, teal & moss-green
          if (x >= -5 && x <= -1 && y >= 37 && y <= 43) return patchA(x, y, z);
          if (x >= 2 && x <= 6 && y >= 22 && y <= 29) return patchA(x, y, z);
          if (x >= -6 && x <= -2 && y >= 18 && y <= 24) return MA_PAL.mossPatch(x, y, z);
          if (x >= 1 && x <= 5 && y >= 43 && y <= 48 && z < 0) return MA_PAL.mossPatch(x, y, z);
          if ((y === 37 || y === 29) && Math.abs(x) % 2 === 0) return MA_PAL.stitchOchre;
          return z >= 3 ? cloakLit(x, y, z) : z <= -3 ? cloakDeep(x, y, z) : cloakMid(x, y, z);
        };
        superellipsoid(0.5, 45.8, 0.2, 7.8, 8.0, 5.2, 2.35, patchCloth, 'fabric');
        superellipsoid(0.5, 36.2, 0.0, 6.8, 5.4, 4.9, 2.3, patchCloth, 'fabric');
        // Flared layered apothecary skirt down to y = 14
        for (let y = 14; y <= 32; y += 1) {
          const t = (32 - y) / 18;
          const hw = 6.8 + 2.8 * t;
          const zF = Math.round(4.9 + 1.2 * t);
          const zB = Math.round(-4.9 - 1.3 * t);
          for (let x = Math.round(0.5 - hw); x <= Math.round(0.5 + hw); x += 1) {
            if (y <= 17 && Math.abs(x - 0.5) % 4 === 2) continue; // subtle ragged mire hem
            const col = y <= 16 ? MA_PAL.mossPatch(x, y, 0) : patchCloth(x, y, zF);
            box(x, y, zF - 1, x, y, zF, col, 'fabric');
            box(x, y, zB, x, y, zB + 1, y <= 16 ? cloakDeep(x, y, zB) : patchCloth(x, y, zB), 'fabric');
          }
        }
        // Inset internal torso neck stem (x in [-1,2], z in [-1,2])
        box(-1, 50, -1, 2, 54, 2, cloakDeep, 'fabric');

        // Layered patched herb-cloak draped boldly across shoulders and back (broad crisp patchwork!)
        capeSheet(53, 16, -5.2, 8.8, 11.4, (t) => 1.0 + 3.8 * t, 2, (x, y, z, t) => {
          if (x >= -7 && x <= -1 && y >= 27 && y <= 37) return patchA(x, y, z);
          if (x >= 2 && x <= 8 && y >= 37 && y <= 46) return MA_PAL.mossPatch(x, y, z);
          if (x >= -1 && x <= 5 && y >= 19 && y <= 26) return patchA(x, y, z);
          if ((y === 27 && x <= -1) || (y === 37 && x >= 2)) return MA_PAL.stitchOchre;
          if (y <= 17 && t > 0.88) return MA_PAL.stitchOchre;
          return z <= -9 ? cloakDeep(x, y, z) : cloakMid(x, y, z);
        }, 'fabric');
        box(-6, 16, -12, 7, 17, -10, cloakDeep, 'fabric');
        // Draped ragged shawl wrapping upper chest & shoulders
        ellipsoid(0.5, 51.8, -0.3, 8.8, 2.5, 5.8, (x, y, z) => (
          Math.abs(x - 0.5) >= 4.2 && y <= 51 ? patchA(x, y, z) : cloakLit(x, y, z)
        ), 'fabric');
        // Tarnished brass cloak brooch clasp
        ellipsoid(0.5, 50.8, 5.6, 1.5, 1.4, 1.0, MA_PAL.brassLit, 'brass');

        // Signature BONE CHARM NECKLACE (3 crisp spaced ivory tusks + brass beads!)
        rod(
          [
            [-4.6, 51.2, 4.6, 0.8],
            [-2.2, 47.8, 6.1, 0.8],
            [0.5, 46.2, 6.3, 0.85],
            [3.2, 47.8, 6.1, 0.8],
            [5.6, 51.2, 4.6, 0.8],
          ],
          MA_PAL.bogDark,
          'fur',
        );
        for (const [bx, by, len] of [[-2.6, 47.6, 3], [0.5, 46.0, 4], [3.6, 47.6, 3]]) {
          box(Math.round(bx), by - len + 1, 6, Math.round(bx), by, 7, (x, y) => (
            y <= by - len + 1 ? MA_PAL.boneIvory(x, y, 7) : MA_PAL.boneShade(x, y, 7)
          ), 'fur');
        }
        box(-1, 47, 6, -1, 47, 7, MA_PAL.brassLit, 'brass');
        box(2, 47, 6, 2, 47, 7, MA_PAL.brassLit, 'brass');

        // Wide bog-leather apothecary belt + protruding glowing right-hip LANTERN-POUCH!
        box(-8, 31, -6, 9, 34, 7, MA_PAL.bogLeather, 'fur');
        box(-2, 31, 6, 3, 34, 7, MA_PAL.brassLit, 'brass');
        // Left-hip stitched herb pouch
        ellipsoid(-8.0, 26.8, 1.5, 2.5, 3.0, 2.5, MA_PAL.bogLeather, 'fur');
        box(-8, 28, 0, -5, 32, 3, MA_PAL.bogDark, 'fur');
        // Right-hip hanging brass-caged glowing marsh-moss LANTERN-POUCH projected cleanly outward!
        box(7, 29, 2, 11, 32, 5, MA_PAL.bogDark, 'fur');
        box(9, 27, 2, 12, 29, 5, MA_PAL.brassLit, 'brass');
        box(9, 20, 2, 12, 22, 5, MA_PAL.brassMid, 'brass');
        box(9, 22, 2, 9, 27, 2, MA_PAL.brassMid, 'brass');
        box(12, 22, 5, 12, 27, 5, MA_PAL.brassLit, 'brass');
        box(9, 22, 5, 9, 27, 5, MA_PAL.brassMid, 'brass');
        box(12, 22, 2, 12, 27, 2, MA_PAL.brassMid, 'brass');
        // Glowing marsh-moss spore lantern core inside brass cage!
        box(10, 22, 3, 11, 27, 4, (x, y, z) => (
          y >= 24 && y <= 25 && z >= 4 ? sporeCore : y >= 23 && y <= 26 ? sporeMid : sporeEdge
        ), 'emissive_rune');
        // Solid bridge into hip skirt so lantern-pouch is 100% 6-connected
        box(5, 25, 1, 10, 30, 4, MA_PAL.bogDark, 'fur');
      });

      // 2. Head: pale mire face, wide-brimmed woven reed witch-hat wrapped in glowing marsh-moss spores, luminous eyes (4 draws)
      part('head', 'torso', [0, MA_HEAD_PIVOT_Y, 0], [-14, 52, -14], [15, 83, 14], 'skin_living', ({ box, clearBox, ellipsoid, rod, discRing, symmetricEyes }) => {
        box(-2, 54, -2, 3, 58, 3, MA_PAL.skinShade, 'skin_living');
        ellipsoid(0.5, 60.2, 0.2, 4.8, 5.0, 4.7, (x, y, z) => (z >= 2.2 ? MA_PAL.skinLit(x, y, z) : MA_PAL.skinShade(x, y, z)), 'skin_living');
        box(-3, 56, 3, 4, 61, 5, MA_PAL.skinLit, 'skin_living');
        clearBox(-4, MA_EYE_Y, 6, 5, MA_EYE_Y + 1, 10);
        // Subtle pointed mire-witch nose & high brows at y = MA_EYE_Y + 2
        box(0, 56, 6, 1, 57, 6, MA_PAL.skinLit, 'skin_living');
        box(-3, MA_EYE_Y + 2, 5, -1, MA_EYE_Y + 2, 5, MA_PAL.reedDark, 'thatch');
        box(2, MA_EYE_Y + 2, 5, 4, MA_EYE_Y + 2, 5, MA_PAL.reedDark, 'thatch');

        // Signature WIDE-BRIMMED WOVEN REED WITCH-HAT (r = 11.8 wavy brim, 2 vox thick, strictly above eyeY!)
        discRing(0.5, 62.5, -0.2, 0.0, 11.8, 2, (x, y, z, rn) => {
          const ring = Math.floor(rn * 6) % 2 === 0;
          const spoke = Math.abs(Math.sin(Math.atan2(z + 0.2, x - 0.5) * 6)) < 0.2;
          if (rn > 0.90) return MA_PAL.reedDark(x, y, z);
          return ring || spoke ? MA_PAL.reedLit(x, y, z) : MA_PAL.reedMid(x, y, z);
        }, 'thatch', (r, ang) => (r > 7.5 ? Math.sin(ang * 2.0 + 0.6) * 0.9 - (r - 7.5) * 0.16 : 0));

        // Bent crooked woven-reed witch-hat cone sweeping artfully backward and slightly right (maxY = 81 aligned!)
        rod(
          [
            [0.5, 64.0, -0.2, 5.6, 2.5, 5.6],
            [1.0, 69.2, -1.0, 4.3, 2.8, 4.3],
            [2.0, 74.4, -2.6, 3.0, 2.5, 3.0],
            [1.2, 78.6, -5.6, 1.9, 1.9, 2.0],
            [-0.4, 80.2, -8.8, 1.15, 1.35, 1.2],
          ],
          (x, y, z) => (y % 3 === 0 ? MA_PAL.reedDark(x, y, z) : y >= 72 ? MA_PAL.reedLit(x, y, z) : MA_PAL.reedMid(x, y, z)),
          'thatch',
        );

        // Glowing MARSH-MOSS SPORES wrapped organically around hat band & rim clusters (`emissive_rune`!)
        for (let i = 0; i < 16; i += 1) {
          const ang = (i / 16) * Math.PI * 2;
          const rx = 0.5 + Math.cos(ang) * 5.8;
          const rz = -0.2 + Math.sin(ang) * 5.8;
          const ry = 65.0 + Math.sin(ang * 3.0) * 0.9;
          ellipsoid(rx, ry, rz, 1.05, 1.05, 1.05, (x, y, z) => (
            y >= ry + 0.2 ? sporeCore : i % 2 === 0 ? sporeMid : sporeEdge
          ), 'emissive_rune');
        }
        // Dangling luminous spore pods along hat brim rim (strictly OUTSIDE face opening!)
        for (const [angDeg, rad] of [[35, 10.6], [145, 10.6], [210, 10.4], [320, 10.4], [270, 10.8]]) {
          const ang = (angDeg * Math.PI) / 180;
          const sx = 0.5 + Math.cos(ang) * rad;
          const sz = -0.2 + Math.sin(ang) * rad;
          ellipsoid(sx, 62.6, sz, 1.15, 1.25, 1.15, (_x, y) => (y >= 63 ? sporeCore : sporeMid), 'emissive_rune');
        }
        // Guarantee luminous eyes are never occluded by hat brim
        clearBox(-4, MA_EYE_Y, 6, 5, MA_EYE_Y + 1, 11);

        symmetricEyes(MA_EYE_Y, MA_EYE_Z, {
          irisHex: isWisp ? 0xffbb38 : 0x5ef0a0,
          pupilHex: isWisp ? 0x3b1f04 : 0x0d2b1d,
          glintHex: 0xf7fff7,
        });
      });

      // 3-4. Wide patched plum-and-teal sleeves + pale herb-stained hands (2 draws each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const px = s < 0 ? -9 : 10;
        const loX = s < 0 ? -18 : 6;
        const hiX = s < 0 ? -5 : 19;
        part(`arm_${side}`, 'torso', [px, 50, 0], [loX, 24, -6], [hiX, 57, 8], 'fabric', ({ rod, ellipsoid, superellipsoid }) => {
          superellipsoid(px + s * 0.9, 49.0, 0.2, 3.5, 4.1, 3.7, 2.5, s < 0 ? patchA : cloakLit, 'fabric');
          rod([[px - s * 1.5, 49.5, 0.0, 3.0], [px + s * 1.4, 48.0, 0.2, 2.8]], cloakMid, 'fabric');
          rod(
            [
              [px + s * 1.8, 44.0, 0.4, 3.0],
              [px + s * 2.5, 35.5, 1.4, 3.1],
              [px + s * 2.7, 30.8, 2.0, 3.2],
            ],
            (x, y, z) => (y <= 32 ? MA_PAL.mossPatch(x, y, z) : y >= 39 && s > 0 ? patchA(x, y, z) : cloakMid(x, y, z)),
            'fabric',
          );
          ellipsoid(px + s * 2.8, 27.6, 2.8, 2.1, 2.4, 2.2, MA_PAL.skinLit, 'skin_living');
        });
      }

      // 5-6. Dark bog-leather apothecary boots grounded y = 0..2 (1 draw each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const lx = s < 0 ? -4 : 5;
        const loX = s < 0 ? -10 : 1;
        const hiX = s < 0 ? 0 : 11;
        part(`leg_${side}`, 'torso', [lx, 26, 0], [loX, 0, -6], [hiX, 31, 10], 'fur', ({ rod, box, ellipsoid }) => {
          rod(
            [
              [lx, 28.0, 0.0, 3.5],
              [lx + s * 0.3, 15.5, 0.0, 3.3],
              [lx + s * 0.4, 4.0, 0.4, 3.3],
            ],
            (x, y, z) => (y >= 13 ? MA_PAL.bogLeather(x, y, z) : MA_PAL.bogDark(x, y, z)),
            'fur',
          );
          ellipsoid(lx + s * 0.3, 13.0, 0.2, 3.7, 1.5, 3.7, MA_PAL.bogLeather, 'fur');
          box(lx - 3, 0, -4, lx + 3, 2, 5, MA_PAL.bogDark, 'fur');
          box(lx - 2, 0, 5, lx + 2, 2, 8, MA_PAL.bogLeather, 'fur');
          box(lx - 2, 3, -3, lx + 2, 4, 4, MA_PAL.bogLeather, 'fur');
        });
      }
    },
  });
}

export const MIRE_APOTHECARY_ENTRY = buildHeroEntry({
  id: MIRE_APOTHECARY_ID,
  name: '雾沼女巫药师',
  nameEn: 'Mistfen Mire Apothecary',
  lore: '栖身迷雾柳沼的古老草药 coven 旅医，头戴缀满荧光沼苔孢子的宽檐编苇女巫帽，身披紫青补丁草药斗篷，颈挂兽骨护符链，腰悬发出幽光的提灯药囊。',
  biomeId: 'mistfen_willow_mire',
  polityId: 'neutral_mistfen_apothecary_coven',
  profession: 'apothecary',
  subBiomes: ['mistfen_willow_mire', 'willow_marshes', 'bog_shrines', 'apothecary_glades'],
  tier: 3,
  sizeTier: 'tall_humanoid_mystic',
  role: 'mistfen_mire_apothecary',
  voxelSizeMeters: MA_VS,
  bounds: MA_BOUNDS,
  sharedMaterialKeys: MA_MATS,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'npc', 'adventurer', 'companion', 'apothecary', 'witch', 'hero', 'friendly', 'biped', 'neutral_mistfen_apothecary_coven'],
  combatStats: {
    level: 7,
    maxHp: 88,
    ac: 14,
    speed: 8.0,
    abilities: { STR: 8, DEX: 14, CON: 13, INT: 17, WIS: 18, CHA: 13 },
    actions: ['spore_cloud', 'mire_elixir'],
    xpReward: 430,
  },
  sockets: [
    { socketId: 'head', parentBoneId: 'head', position: { x: 0, y: 0.34, z: 0.14 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'hip_lantern', parentBoneId: 'torso', position: { x: 0.25, y: -0.15, z: 0.04 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'hand_R', parentBoneId: 'arm_R', position: { x: 0.085, y: -0.58, z: 0.08 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
  ],
  motionProfile: MA_MOTION_PROFILE,
  eyeProfile: MA_EYE_PROFILE,
  eyeSockets: MA_EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#2b241d', eyelidHex: '#aba094' },
    mouth: { bone: 'head', lipHex: '#8a6c6b', backingHex: '#261a1d' },
    overlays: { eyeGlow01: 0.36, eyeGlowHex: '#5ef0a0' },
  },
  speciesTaxonomy: MA_SPECIES,
  variantMatrix: MIRE_APOTHECARY_VARIANTS,
  iconRecipeCfg: { azimuthDeg: 32, elevationDeg: 18, primary: 'fabric', secondary: 'thatch', fixed: 'emissive_rune' },
  buildVisual: buildMistfenMireApothecaryVisual,
});

// ============================================================================
// 6. Ironthorn Frontier Beast Hunter (`marches_ironthorn`, vs = 0.026m)
//    Wolf-pelt mantle draped over dark studded frontier brigandine, scarred
//    leather face-guard collar, strapped beast-horn trophy on belt, thick
//    fur-cuffed snow boots, piercing ice-blue eyes.
//    Materials: ['fur', 'iron', 'fabric', 'ashlar', 'skin_living', 'eye_cornea'] (14 draws)
// ============================================================================

export const BEAST_HUNTER_ID = 'npc_adv_ironthorn_frontier_beast_hunter';
const BH_VS = 0.026;
const BH_MATS = Object.freeze(['fur', 'iron', 'fabric', 'ashlar', 'skin_living', 'eye_cornea']);
const BH_HEAD_PIVOT_Y = 56;
const BH_EYE_Y = 60;
const BH_EYE_Z = 4;

const BH_PAL = Object.freeze({
  peltLit: paint('fur', 0xd8e0e6, { variance: 0.05 }),
  peltMid: paint('fur', 0x8a949e, { variance: 0.05 }),
  peltDeep: paint('fur', 0x4b535c, { variance: 0.05 }),
  brigLit: paint('fur', 0x42332a, { variance: 0.05 }),
  brigMid: paint('fur', 0x2d221c, { variance: 0.05 }),
  brigDark: paint('fur', 0x1c1511, { variance: 0.04 }),
  scarMark: 0x85493a,
  studLit: paint('metal', 0xd0dce6, { variance: 0.04 }),
  ironMid: paint('metal', 0x717d8a, { variance: 0.05 }),
  ironDark: paint('metal', 0x3a414a, { variance: 0.05 }),
  tunicSlate: paint('silk', 0x323b45, { variance: 0.05 }),
  tunicTrim: paint('silk', 0x852a2e, { variance: 0.04 }),
  hornTip: paint('ashlar', 0xf0e9d5, { variance: 0.03 }),
  hornMid: paint('ashlar', 0xc4b99d, { variance: 0.04 }),
  hornDark: paint('ashlar', 0x6e6656, { variance: 0.05 }),
  hairDark: paint('fur', 0x262930, { variance: 0.05 }),
  hairMid: paint('fur', 0x404550, { variance: 0.05 }),
  bootLeather: paint('fur', 0x2d2621, { variance: 0.05 }),
  skinLit: paint('plaster', 0xe0bca2, { variance: 0.03 }),
  skinShade: paint('plaster', 0xb89378, { variance: 0.04 }),
});

const BH_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.442, y: 0, z: -0.26 }),
  max: Object.freeze({ x: 0.442, y: 1.82, z: 0.26 }),
});

const BH_MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'bear_maul',
  intelligenceTier: 'High',
  idle: 'guard',
  strideHz: 0.94,
  sway: 0.04,
  lateral: 0.022,
  counter: 0.05,
  crestLag: 0.1,
  breathHz: 0.3,
  breath: 0.01,
  curiosity: 0.22,
  windup: 0.48,
  strike: 0.22,
  recovery: 0.5,
});

const BH_EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.24,
  moodTint: Object.freeze([0.26, 0.78, 1.0]),
});

const BH_EYE_SOCKETS = makeEyeSockets({
  eyeY: BH_EYE_Y,
  eyeZ: BH_EYE_Z,
  headPivotY: BH_HEAD_PIVOT_Y,
  vs: BH_VS,
  irisHex: '#42c8ff',
  eyelidHex: '#b08b70',
});

const BH_SPECIES = Object.freeze({
  clade: 'human_ironthorn_hunter',
  archetype: 'humanoid_npc',
  intelligenceTier: 'High',
  dignityTier: 'FrontierSlayer',
});

export const BEAST_HUNTER_VARIANTS = Object.freeze([
  Object.freeze({
    id: 'hunter_ash_wolf',
    look: Object.freeze({ form: 'ash_wolf', polity: 'marches_ironthorn' }),
    summaryZh: '铁棘荒原猎兽人：霜灰狼皮披肩、暗革铆钉镶甲、伤痕皮面甲领、腰挂弯角战利品与雪地毛靴',
  }),
  Object.freeze({
    id: 'hunter_whitefang_oxblood',
    look: Object.freeze({ form: 'whitefang_oxblood', polity: 'marches_ironthorn' }),
    summaryZh: '白牙雪境猎首：雪白冰狼皮氅、暗绯铆钉革甲、冷金霜发与暗骨巨角',
  }),
]);

export function buildIronthornFrontierBeastHunterVisual(ctx = {}) {
  const isWhite = ctx.look?.form === 'whitefang_oxblood';
  const peltLit = isWhite ? paint('fur', 0xf2f4f7, { variance: 0.03 }) : BH_PAL.peltLit;
  const peltMid = isWhite ? paint('fur', 0xc9d2db, { variance: 0.04 }) : BH_PAL.peltMid;
  const peltDeep = isWhite ? paint('fur', 0x8d97a3, { variance: 0.04 }) : BH_PAL.peltDeep;
  const brigLit = isWhite ? paint('fur', 0x5c2b29, { variance: 0.05 }) : BH_PAL.brigLit;
  const brigMid = isWhite ? paint('fur', 0x3d1c1b, { variance: 0.05 }) : BH_PAL.brigMid;
  const hairCol = isWhite ? paint('fur', 0xc9b489, { variance: 0.05 }) : BH_PAL.hairDark;

  return buildHeroNpcRig({
    id: BEAST_HUNTER_ID,
    voxelSizeMeters: BH_VS,
    ctx,
    motionProfile: BH_MOTION_PROFILE,
    materialKeys: BH_MATS,
    eyeSockets: BH_EYE_SOCKETS,
    speciesTaxonomy: BH_SPECIES,
    sculpt(part) {
      // 1. Torso: wolf-pelt mantle over dark studded brigandine, strapped beast-horn trophy, wool skirt (4 draws)
      part('torso', 'root', [0, 31, 0], [-15, 13, -14], [15, 58, 12], 'fur', ({ box, ellipsoid, superellipsoid, capeSheet, rod }) => {
        // Dark studded frontier leather brigandine cuirass
        superellipsoid(0.5, 46.2, 0.2, 8.6, 8.2, 5.6, 2.38, (x, y, z) => (
          z >= 4 ? brigLit(x, y, z) : z <= -3 ? BH_PAL.brigDark(x, y, z) : brigMid(x, y, z)
        ), 'fur');
        superellipsoid(0.5, 36.5, 0.0, 7.2, 5.5, 5.0, 2.32, brigMid, 'fur');
        // Inset internal torso neck stem (x in [-1,2], z in [-1,2])
        box(-1, 51, -1, 2, 55, 2, BH_PAL.brigDark, 'fur');

        // Crisp riveted frontier steel bands & chest studs (survive LOD1 cleanly!)
        for (const ry of [47, 41, 35]) {
          for (const rx of [-4, 0, 1, 5]) {
            const zDepth = ry >= 41 ? 5 : 4;
            box(rx, ry, zDepth - 1, rx + (rx === -4 || rx === 5 ? 0 : 0), ry + 1, zDepth + 1, BH_PAL.studLit, 'iron');
          }
        }
        // Dark slate & ironthorn-crimson under-tunic skirts peeking below belt
        for (let y = 14; y <= 31; y += 1) {
          const t = (31 - y) / 17;
          const hw = 7.0 + 2.1 * t;
          const zF = Math.round(5.0 + 1.0 * t);
          const zB = Math.round(-5.0 - 1.1 * t);
          for (let x = Math.round(0.5 - hw); x <= Math.round(0.5 + hw); x += 1) {
            if (y <= 21 && Math.abs(x - 0.5) <= 0.7) continue;
            const trim = y === 14 || y === 15;
            box(x, y, zF - 1, x, y, zF, trim ? BH_PAL.tunicTrim : BH_PAL.tunicSlate, 'fabric');
            box(x, y, zB, x, y, zB + 1, trim ? BH_PAL.tunicTrim : BH_PAL.tunicSlate, 'fabric');
          }
        }

        // Signature WOLF-PELT MANTLE with directional guard-hair streaks & dark dorsal spine (zero confetti noise!)
        const wolfPeltColor = (x, y, z, t) => {
          const ax = Math.abs(x - 0.5);
          const ridge = Math.sin((x - 0.5) * 1.15 + Math.sin(y * 0.25) * 0.8);
          if (y <= 27 || t > 0.88) return ridge > -0.15 ? peltLit(x, y, z) : peltMid(x, y, z);
          if (ax <= 1.8) return ridge > 0.35 ? peltMid(x, y, z) : peltDeep(x, y, z); // wolf dorsal spine stripe
          if (ax >= 7.0 + 1.5 * t) return peltLit(x, y, z); // frosted silver outer ruff
          return ridge > 0.25 ? peltLit(x, y, z) : ridge < -0.55 ? peltDeep(x, y, z) : peltMid(x, y, z);
        };
        capeSheet(54, 24, -5.2, 9.8, 11.4, (t) => 1.0 + 4.0 * t, 2, wolfPeltColor, 'fur');
        // Solid lower pelt ruff edge aligning minZ = -12 cleanly on even 2x2x2 block
        box(-8, 24, -12, 9, 26, -10, peltMid, 'fur');
        // Shaggy wolf-fur shoulder cowl wrapping over upper chest & neck
        superellipsoid(0.5, 52.0, -0.4, 9.8, 2.8, 6.2, 2.35, (x, y, z) => (
          Math.sin((x - 0.5) * 1.1) > 0.1 || y >= 53 ? peltLit(x, y, z) : z >= 3 ? peltMid(x, y, z) : peltDeep(x, y, z)
        ), 'fur');
        // Bristled fur tufts overhanging upper shoulders
        for (const s of [-1, 1]) {
          rod([[0.5 + s * 6.5, 53.0, 2.0, 2.4], [0.5 + s * 8.6, 49.5, 0.8, 2.0], [0.5 + s * 9.0, 46.5, -1.0, 1.5]], peltLit, 'fur');
        }
        // Heavy iron chain-plate clasp securing wolf-pelt mantle across chest
        box(-4, 50, 5, -2, 52, 7, BH_PAL.studLit, 'iron');
        box(3, 50, 5, 5, 52, 7, BH_PAL.studLit, 'iron');
        rod([[-2.5, 51.0, 6.4, 0.85], [0.5, 49.5, 6.8, 0.8], [3.5, 51.0, 6.4, 0.85]], BH_PAL.ironMid, 'iron');

        // Wide frontier leather belt + iron buckle & twin D-rings (maxZ = 7 aligned cleanly)
        box(-8, 31, -6, 9, 34, 7, BH_PAL.brigDark, 'fur');
        box(-2, 31, 6, 3, 34, 7, BH_PAL.studLit, 'iron');
        box(7, 30, -1, 10, 34, 3, BH_PAL.ironMid, 'iron');

        // Signature STRAPPED BEAST-HORN TROPHY curving prominently forward off left hip belt (`ashlar`!)
        box(-9, 29, 0, -6, 33, 4, BH_PAL.ironMid, 'iron');
        rod(
          [
            [-8.4, 30.8, 2.2, 2.1, 2.0, 2.0],
            [-11.2, 27.0, 3.8, 1.9, 1.8, 1.8],
            [-12.6, 22.8, 4.2, 1.55, 1.5, 1.5],
            [-11.8, 19.2, 3.0, 1.15, 1.1, 1.1],
          ],
          (x, y, z, t) => (t > 0.68 ? BH_PAL.hornTip(x, y, z) : Math.sin(y * 1.6) > 0.3 ? BH_PAL.hornMid(x, y, z) : BH_PAL.hornDark(x, y, z)),
          'ashlar',
        );
        // Solid anchor strap connecting horn base directly to hip belt
        box(-10, 27, 0, -6, 31, 4, BH_PAL.brigDark, 'fur');
        // Twin carved bone toggles anchored directly beneath right belt ring
        box(7, 26, 1, 8, 31, 3, BH_PAL.hornTip, 'ashlar');
        box(9, 26, 0, 10, 31, 2, BH_PAL.hornMid, 'ashlar');
      });

      // 2. Head: wind-weathered scarred face, scarred leather face-guard collar, windswept hair & ice-blue eyes (4 draws)
      part('head', 'torso', [0, BH_HEAD_PIVOT_Y, 0], [-10, 52, -10], [11, 72, 10], 'skin_living', ({ box, clearBox, ellipsoid, rod, symmetricEyes }) => {
        box(-2, 54, -2, 3, 58, 3, BH_PAL.skinShade, 'skin_living');
        ellipsoid(0.5, 61.5, 0.2, 5.0, 5.3, 4.9, (x, y, z) => {
          // Subtle vertical weathered cheek scar on left side below eye
          if (x === -2 && y >= 57 && y <= 59 && z >= 4) return BH_PAL.scarMark;
          return z >= 2.2 ? BH_PAL.skinLit(x, y, z) : BH_PAL.skinShade(x, y, z);
        }, 'skin_living');
        box(-3, 57, 3, 4, 62, 5, (x, y, z) => (
          x === -2 && y >= 57 && y <= 59 && z === 5 ? BH_PAL.scarMark : BH_PAL.skinLit(x, y, z)
        ), 'skin_living');
        clearBox(-4, BH_EYE_Y, 6, 5, BH_EYE_Y + 1, 10);
        // Strong northern nose & intense brows strictly at y = BH_EYE_Y + 2
        box(0, 58, 6, 1, 59, 6, BH_PAL.skinLit, 'skin_living');
        box(-3, BH_EYE_Y + 2, 5, -1, BH_EYE_Y + 2, 5, hairCol, 'fur');
        box(2, BH_EYE_Y + 2, 5, 4, BH_EYE_Y + 2, 5, hairCol, 'fur');

        // Windswept rugged frontier hair sweeping across brow & nape (maxY = 69 aligned to LOD1)
        ellipsoid(0.5, 65.4, -0.6, 5.6, 3.9, 5.6, (x, y, z) => (
          Math.sin((x - 0.5) * 0.9 + z * 0.4) > 0.3 ? BH_PAL.hairMid(x, y, z) : hairCol(x, y, z)
        ), 'fur');
        ellipsoid(0.5, 61.2, -3.5, 5.4, 4.4, 3.1, hairCol, 'fur');
        for (const s of [-1, 1]) {
          rod([[0.5 + s * 4.8, 63.8, 1.2, 1.7], [0.5 + s * 5.2, 59.5, -0.8, 1.5]], hairCol, 'fur');
        }

        // Signature SCARRED LEATHER FACE-GUARD COLLAR wrapping jaw & chin (side scar avoids lip illusion!)
        for (let y = 54; y <= 57; y += 1) {
          for (let x = -4; x <= 5; x += 1) {
            const zOut = Math.abs(x - 0.5) <= 2.4 ? 6 : 5;
            const isScar = x === 3 && y === 56;
            box(x, y, zOut - 1, x, y, zOut, isScar ? BH_PAL.scarMark : y === 57 ? brigLit(x, y, zOut) : BH_PAL.brigDark(x, y, zOut), 'fur');
          }
        }
        // High collar side cheeks tucked cleanly back
        box(-5, 54, -4, 6, 57, 4, BH_PAL.brigDark, 'fur');
        // Riveted steel corner studs fastening scarred face-guard collar
        box(-3, 55, 6, -3, 56, 6, BH_PAL.studLit, 'iron');
        box(4, 55, 6, 4, 56, 6, BH_PAL.studLit, 'iron');
        clearBox(-4, BH_EYE_Y, 6, 5, BH_EYE_Y + 1, 11);

        // Piercing ICE-BLUE EYES cutting through winter wind!
        symmetricEyes(BH_EYE_Y, BH_EYE_Z, {
          irisHex: 0x42c8ff,
          pupilHex: 0x0b2538,
          glintHex: 0xf7ffff,
        });
      });

      // 3-4. Wolf-fur cuffed shoulders + studded leather bracers & iron-knuckle gauntlets (2 draws each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const px = s < 0 ? -10 : 11;
        const loX = s < 0 ? -19 : 6;
        const hiX = s < 0 ? -5 : 20;
        part(`arm_${side}`, 'torso', [px, 50, 0], [loX, 24, -6], [hiX, 57, 8], 'fur', ({ rod, ellipsoid, superellipsoid }) => {
          // Rolled shaggy wolf-pelt upper shoulder cuff
          superellipsoid(px + s * 1.1, 49.2, 0.2, 4.3, 4.3, 4.2, 2.5, (x, y, z) => (
            hash3(x, y, z, 17) > 0.55 ? peltLit(x, y, z) : peltMid(x, y, z)
          ), 'fur');
          rod([[px - s * 1.8, 49.5, 0.0, 3.3], [px + s * 1.4, 48.0, 0.2, 3.0]], peltMid, 'fur');
          rod(
            [
              [px + s * 2.1, 44.0, 0.4, 3.1],
              [px + s * 2.9, 35.5, 1.4, 2.9],
              [px + s * 3.3, 27.6, 2.5, 2.8],
            ],
            (x, y, z) => (y >= 41 ? peltDeep(x, y, z) : z >= 1.2 ? brigLit(x, y, z) : BH_PAL.brigDark(x, y, z)),
            'fur',
          );
          ellipsoid(px + s * 3.3, 26.8, 3.1, 2.6, 2.7, 2.6, BH_PAL.brigDark, 'fur');
          // Steel elbow cop & studded gauntlet knuckle plate
          ellipsoid(px + s * 3.0, 35.8, 1.2, 3.2, 1.4, 3.2, BH_PAL.ironMid, 'iron');
          ellipsoid(px + s * 3.3, 28.0, 4.2, 2.2, 1.2, 1.1, BH_PAL.studLit, 'iron');
        });
      }

      // 5-6. Rugged hunter trousers & thick fur-cuffed snow boots grounded y = 0..2 (1 draw each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const lx = s < 0 ? -4 : 5;
        const loX = s < 0 ? -10 : 1;
        const hiX = s < 0 ? 0 : 11;
        part(`leg_${side}`, 'torso', [lx, 26, 0], [loX, 0, -6], [hiX, 31, 10], 'fur', ({ rod, box, ellipsoid }) => {
          rod(
            [
              [lx, 28.0, 0.0, 3.7],
              [lx + s * 0.3, 15.5, 0.0, 3.5],
              [lx + s * 0.4, 4.0, 0.4, 3.5],
            ],
            (x, y, z) => (y >= 15 ? BH_PAL.brigMid(x, y, z) : BH_PAL.bootLeather(x, y, z)),
            'fur',
          );
          // Thick frosted wolf-fur snow-boot cuffs
          ellipsoid(lx + s * 0.3, 13.0, 0.2, 4.3, 2.3, 4.3, (x, y, z) => (
            hash3(x, y, z, 91) > 0.45 ? peltLit(x, y, z) : peltMid(x, y, z)
          ), 'fur');
          box(lx - 3, 0, -4, lx + 3, 2, 4, BH_PAL.brigDark, 'fur');
          box(lx - 2, 0, 5, lx + 2, 2, 7, BH_PAL.bootLeather, 'fur');
          box(lx - 2, 3, -3, lx + 2, 4, 4, peltMid, 'fur');
        });
      }
    },
  });
}

export const BEAST_HUNTER_ENTRY = buildHeroEntry({
  id: BEAST_HUNTER_ID,
  name: '铁棘边疆猎兽人',
  nameEn: 'Ironthorn Frontier Beast Hunter',
  lore: '铁棘边地雪峰哨所的资深猎首，身披粗犷霜灰狼皮大氅与铆钉暗革镶甲，下颌围裹带疤皮面甲领，腰挂弯曲巨兽角战利品，足踏厚毛雪地靴，冰蓝双眸寒芒慑人。',
  biomeId: 'alpine_snowpeak',
  polityId: 'marches_ironthorn',
  profession: 'beast_hunter',
  subBiomes: ['alpine_snowpeak', 'ironthorn_marches', 'frost_pines', 'frontier_outposts'],
  tier: 4,
  sizeTier: 'rugged_humanoid_hunter',
  role: 'ironthorn_frontier_beast_hunter',
  voxelSizeMeters: BH_VS,
  bounds: BH_BOUNDS,
  sharedMaterialKeys: BH_MATS,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'npc', 'adventurer', 'companion', 'beast_hunter', 'hero', 'friendly', 'biped', 'marches_ironthorn'],
  combatStats: {
    level: 8,
    maxHp: 118,
    ac: 16,
    speed: 9.5,
    abilities: { STR: 16, DEX: 16, CON: 16, INT: 11, WIS: 15, CHA: 10 },
    actions: ['hunting_spear_rend', 'wolf_trap_toss'],
    xpReward: 470,
  },
  sockets: [
    { socketId: 'head', parentBoneId: 'head', position: { x: 0, y: 0.28, z: 0.14 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'hip_trophy', parentBoneId: 'torso', position: { x: -0.28, y: -0.1, z: 0.06 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'hand_R', parentBoneId: 'arm_R', position: { x: 0.09, y: -0.60, z: 0.09 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
  ],
  motionProfile: BH_MOTION_PROFILE,
  eyeProfile: BH_EYE_PROFILE,
  eyeSockets: BH_EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#20242b', eyelidHex: '#b08b70' },
    mouth: { bone: 'head', lipHex: '#8a5d52', backingHex: '#291714' },
    overlays: { eyeGlow01: 0.18, eyeGlowHex: '#42c8ff' },
  },
  speciesTaxonomy: BH_SPECIES,
  variantMatrix: BEAST_HUNTER_VARIANTS,
  iconRecipeCfg: { azimuthDeg: 32, elevationDeg: 18, primary: 'fur', secondary: 'iron', fixed: 'ashlar' },
  buildVisual: buildIronthornFrontierBeastHunterVisual,
});
