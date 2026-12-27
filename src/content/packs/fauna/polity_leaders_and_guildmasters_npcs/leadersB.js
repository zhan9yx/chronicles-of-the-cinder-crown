/**
 * @file src/content/packs/fauna/polity_leaders_and_guildmasters_npcs/leadersB.js
 * Three regal polity leaders & grand guildmasters (vs = 0.025m..0.026m):
 *   4. `npc_ldr_silverwoods_archdruid_elder` (`concord_emerald_bough`, `whispering_forest`, vs = 0.025m)
 *   5. `npc_ldr_sunspire_grand_vizier` (`sunspire_sultanate`, `amber_canyon_badlands`, vs = 0.025m)
 *   6. `npc_ldr_greyharbor_high_admiral` (`kingdom_greyharbor_south`, `coastal_saltmarsh_harbor`, vs = 0.026m)
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  buildLeaderEntry,
  buildLeaderNpcRig,
  makeEyeSockets,
} from './leaderRigKit.js';

// ============================================================================
// 4. Silverwoods Archdruid Elder (`concord_emerald_bough`, vs = 0.025m)
//    Graceful elven arch-druidess in layered ivory-and-emerald botanical court
//    robes, sculpted silver-and-antler woodland tiara cradling a glowing jade
//    moon-gem (`emissive_rune`), flowing auburn tresses, luminous emerald eyes.
//    Materials: ['silk', 'brass', 'ashlar', 'emissive_rune', 'fur', 'fabric', 'skin_living', 'eye_cornea']
//    Draws: torso(2) + head(6) + arm_L(2) + arm_R(2) + leg_L(1) + leg_R(1) = 14
// ============================================================================

export const SILVERWOODS_ARCHDRUID_ID = 'npc_ldr_silverwoods_archdruid_elder';
const SA_VS = 0.025;
const SA_MATS = Object.freeze(['silk', 'brass', 'ashlar', 'emissive_rune', 'fur', 'fabric', 'skin_living', 'eye_cornea']);
const SA_HEAD_PIVOT_Y = 56;
const SA_EYE_Y = 60;
const SA_EYE_Z = 4;

const SA_PAL = Object.freeze({
  ivoryLit: paint('silk', 0xf3f0e6, { variance: 0.03 }),
  ivoryMid: paint('silk', 0xdcd6c6, { variance: 0.03 }),
  emeraldLit: paint('silk', 0x3b8a5a, { variance: 0.04 }),
  emeraldMid: paint('silk', 0x245e3d, { variance: 0.04 }),
  emeraldDeep: paint('silk', 0x133824, { variance: 0.05 }),
  leafGold: paint('metal', 0xebd080, { variance: 0.03 }),
  silverLit: paint('metal', 0xe4edf0, { variance: 0.03 }),
  silverMid: paint('metal', 0xa6b8bd, { variance: 0.04 }),
  antlerLit: paint('ashlar', 0xf2ede0, { variance: 0.03 }),
  antlerMid: paint('ashlar', 0xc9bfa8, { variance: 0.04 }),
  auburnLit: paint('fur', 0xb85228, { variance: 0.04 }),
  auburnMid: paint('fur', 0x8a3717, { variance: 0.05 }),
  auburnDeep: paint('fur', 0x57200c, { variance: 0.05 }),
  jadeCore: 0xd9ffe8,
  jadeMid: 0x32eb92,
  jadeEdge: 0x0e8c57,
  slipperDark: paint('silk', 0x1b3626, { variance: 0.04 }),
  skinLit: paint('plaster', 0xf2d6c0, { variance: 0.03 }),
  skinShade: paint('plaster', 0xd1ad94, { variance: 0.03 }),
});

const SA_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.425, y: 0, z: -0.275 }),
  max: Object.freeze({ x: 0.425, y: 1.95, z: 0.275 }),
});

const SA_MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'nimble_stab',
  intelligenceTier: 'High',
  idle: 'guard',
  strideHz: 0.86,
  sway: 0.032,
  lateral: 0.016,
  counter: 0.05,
  crestLag: 0.14,
  breathHz: 0.28,
  breath: 0.008,
  curiosity: 0.3,
  windup: 0.28,
  strike: 0.14,
  recovery: 0.3,
});

const SA_EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.34,
  moodTint: Object.freeze([0.22, 0.94, 0.56]),
});

const SA_EYE_SOCKETS = makeEyeSockets({
  eyeY: SA_EYE_Y,
  eyeZ: SA_EYE_Z,
  headPivotY: SA_HEAD_PIVOT_Y,
  vs: SA_VS,
  irisHex: '#28e684',
  eyelidHex: '#c8a389',
});

const SA_SPECIES = Object.freeze({
  clade: 'elf_silverwoods_archdruid',
  archetype: 'humanoid_npc',
  intelligenceTier: 'High',
  dignityTier: 'ArchdruidElder',
});

export const SILVERWOODS_ARCHDRUID_VARIANTS = Object.freeze([
  Object.freeze({
    id: 'archdruid_emerald_ivory',
    look: Object.freeze({ form: 'emerald_ivory', polity: 'concord_emerald_bough' }),
    summaryZh: '银木大德鲁伊长老：象牙翠绿叠层林廷长袍、银枝鹿角冠冕托举翡翠月光宝石与流瀑红棕长发',
  }),
  Object.freeze({
    id: 'archdruid_moon_verdigris',
    look: Object.freeze({ form: 'moon_verdigris', polity: 'concord_emerald_bough' }),
    summaryZh: '月露苍林大德鲁伊：月白苍青礼袍、银金枝角冠冕、青辉月石与金栗长发',
  }),
]);

export function buildSilverwoodsArchdruidElderVisual(ctx = {}) {
  const isMoon = ctx.look?.form === 'moon_verdigris';
  const robeLit = isMoon ? paint('silk', 0x3b8f9c, { variance: 0.04 }) : SA_PAL.emeraldLit;
  const robeMid = isMoon ? paint('silk', 0x24626e, { variance: 0.04 }) : SA_PAL.emeraldMid;
  const robeDeep = isMoon ? paint('silk', 0x133840, { variance: 0.05 }) : SA_PAL.emeraldDeep;
  const hairLit = isMoon ? paint('fur', 0xd19449, { variance: 0.04 }) : SA_PAL.auburnLit;
  const hairMid = isMoon ? paint('fur', 0x9e6728, { variance: 0.05 }) : SA_PAL.auburnMid;
  const hairDeep = isMoon ? paint('fur', 0x633c12, { variance: 0.05 }) : SA_PAL.auburnDeep;
  const gemCore = isMoon ? 0xe0ffff : SA_PAL.jadeCore;
  const gemMid = isMoon ? 0x38e5ff : SA_PAL.jadeMid;
  const gemEdge = isMoon ? 0x0c789e : SA_PAL.jadeEdge;

  return buildLeaderNpcRig({
    id: SILVERWOODS_ARCHDRUID_ID,
    voxelSizeMeters: SA_VS,
    ctx,
    motionProfile: SA_MOTION_PROFILE,
    materialKeys: SA_MATS,
    eyeSockets: SA_EYE_SOCKETS,
    speciesTaxonomy: SA_SPECIES,
    sculpt(part) {
      // 1. Torso: layered ivory-and-emerald botanical court robes & sculpted leaf-filigree mantle (2 draws: silk, brass)
      part('torso', 'root', [0, 31, 0], [-14, 2, -16], [15, 58, 12], 'silk', ({ box, ellipsoid, superellipsoid, capeSheet, royalSkirt, rod }) => {
        // Lithe elven archdruid bodice in ivory silk framed by sculpted emerald botanical lapels
        superellipsoid(0.5, 46.5, 0.2, 7.6, 8.2, 4.9, 2.35, (x, y, z) => {
          const ax = Math.abs(x - 0.5);
          if (z >= 3.8 && ax <= 2.4) return SA_PAL.ivoryLit(x, y, z);
          if (z >= 3.6 && Math.abs(ax - 3.0) <= 0.7) return SA_PAL.ivoryMid(x, y, z);
          return z >= 3 ? robeLit(x, y, z) : z <= -3 ? robeDeep(x, y, z) : robeMid(x, y, z);
        }, 'silk');
        superellipsoid(0.5, 36.5, 0.0, 6.4, 5.4, 4.6, 2.32, (x, y, z) => (
          z >= 3.5 && Math.abs(x - 0.5) <= 2.0 ? SA_PAL.ivoryLit(x, y, z) : robeMid(x, y, z)
        ), 'silk');
        // Inset internal torso neck stem strictly inside x in [-1,2], z in [-1,2]
        box(-1, 51, -1, 2, 55, 2, SA_PAL.ivoryMid, 'silk');

        // Layered floor-grazing botanical ivory-and-emerald court gown (y = 3..32, zF <= 7)
        royalSkirt({
          yTop: 32,
          yBot: 3,
          hwTop: 6.4,
          hwBot: 10.2,
          zFTop: 4.8,
          zFBot: 6.4,
          zBTop: -4.8,
          zBBot: -6.8,
          slitBelow: -10,
          pleatAmp: 0.45,
          thick: 2,
          shadeFn: (x, y, z, t) => {
            const ax = Math.abs(x - 0.5);
            const isCenterIvory = z > 0 && ax <= 2.6 + 1.6 * t;
            const isGoldVine = (y <= 5 && y >= 4) || (z > 0 && Math.abs(ax - (2.8 + 1.6 * t)) <= 0.55);
            const isLeafBand = y >= 10 && y <= 14 && Math.abs(Math.sin((x - 0.5) * 0.65)) < 0.35 && !isCenterIvory;
            if (isGoldVine) return SA_PAL.silverLit(x, y, z);
            if (isCenterIvory) return SA_PAL.ivoryLit(x, y, z);
            if (isLeafBand) return SA_PAL.ivoryMid(x, y, z);
            return Math.sin((x - 0.5) * 0.78) > 0.18 ? robeLit(x, y, z) : robeDeep(x, y, z);
          },
          mat: (x, y, z, t) => {
            const ax = Math.abs(x - 0.5);
            if (y <= 5 && y >= 4) return 'brass';
            if (z > 0 && Math.abs(ax - (2.8 + 1.6 * t)) <= 0.55) return 'brass';
            return 'silk';
          },
        });

        // Graceful trailing emerald-and-silver gossamer mantle w/ crisp World-Tree emblem (minZ = -14 aligned!)
        capeSheet(54, 2, -5.2, 8.6, 11.8, (t) => 1.0 + 6.4 * t, 2, (x, y, z, t) => {
          const ax = Math.abs(x - 0.5);
          if (y <= 4 || ax >= 7.8 + 2.6 * t) return SA_PAL.silverLit(x, y, z);
          // Crisp symmetric silver-and-ivory World-Tree & crescent motif centered on back mantle
          if (y >= 16 && y <= 36 && ax <= 0.9) return SA_PAL.ivoryLit(x, y, z);
          if (y >= 26 && y <= 38 && Math.abs((y - 28) - ax * 1.1) <= 0.85 && ax <= 5.5) return SA_PAL.silverLit(x, y, z);
          if (y >= 34 && y <= 40 && Math.hypot(ax, y - 37) <= 3.6 && Math.hypot(ax, y - 37) >= 2.2) return SA_PAL.leafGold(x, y, z);
          if (y >= 14 && y <= 18 && ax <= 4.2 - (y - 14) * 0.6) return SA_PAL.ivoryMid(x, y, z);
          return Math.sin((x - 0.5) * 0.55) > 0.25 ? robeLit(x, y, z) : robeDeep(x, y, z);
        }, 'silk');
        box(-9, 2, -14, 10, 4, -10, SA_PAL.silverLit, 'brass');
        box(-8, 49, -6, 9, 54, 2, robeMid, 'silk');

        // Sculpted silver botanical collar tucked neatly back behind chin/tresses (zero collarbone moire)
        ellipsoid(0.5, 52.8, -0.4, 8.2, 1.9, 5.0, SA_PAL.silverLit, 'brass');
        for (const s of [-1, 1]) {
          rod([[0.5 + s * 2.2, 52.0, 4.4, 0.9], [0.5 + s * 4.8, 48.0, 5.2, 0.85], [0.5 + s * 2.8, 42.5, 5.5, 0.8]], SA_PAL.leafGold, 'brass');
        }
        // Ornate silver-and-gold botanical girdle sash at waist + hanging vine medallion
        box(-7, 31, -5, 8, 34, 6, SA_PAL.silverMid, 'brass');
        ellipsoid(0.5, 32.5, 6.2, 2.4, 2.4, 0.9, SA_PAL.leafGold, 'brass');
        box(0, 23, 6, 1, 31, 7, SA_PAL.silverLit, 'brass');
      });

      // 2. Head: graceful elven face, pointed ears, flowing auburn tresses, silver-and-antler tiara cradling glowing jade moon-gem (6 draws)
      part('head', 'torso', [0, SA_HEAD_PIVOT_Y, 0], [-14, 46, -12], [15, 79, 10], 'skin_living', ({ box, clearBox, ellipsoid, rod, symmetricEyes }) => {
        box(-2, 54, -2, 3, 58, 3, SA_PAL.skinShade, 'skin_living');
        ellipsoid(0.5, 61.5, 0.4, 4.7, 5.2, 4.7, (x, y, z) => (
          z >= 2.2 ? SA_PAL.skinLit(x, y, z) : SA_PAL.skinShade(x, y, z)
        ), 'skin_living');
        box(-3, 57, 3, 4, 62, 5, SA_PAL.skinLit, 'skin_living');
        clearBox(-4, SA_EYE_Y, 6, 5, SA_EYE_Y + 1, 12);
        // Delicate elven nose & softly arched auburn brows strictly at y = SA_EYE_Y + 2
        box(0, 58, 6, 1, 59, 6, SA_PAL.skinLit, 'skin_living');
        box(-3, SA_EYE_Y + 2, 5, -1, SA_EYE_Y + 2, 5, hairMid, 'fur');
        box(2, SA_EYE_Y + 2, 5, 4, SA_EYE_Y + 2, 5, hairMid, 'fur');

        // Graceful pointed elven ears angled cleanly outward past tresses
        for (const s of [-1, 1]) {
          rod(
            [
              [0.5 + s * 4.4, 60.4, 1.0, 1.3],
              [0.5 + s * 7.6, 62.2, 0.4, 1.05],
              [0.5 + s * 9.8, 64.0, -0.4, 0.8],
            ],
            SA_PAL.skinLit,
            'skin_living',
          );
        }

        // Flowing long AUBURN TRESSES sweeping over crown, temples, and cascading behind shoulders
        ellipsoid(0.5, 65.4, -0.8, 5.5, 3.8, 5.5, (x, y, z) => (
          y >= 66 || Math.sin((x - 0.5) * 0.9) > 0.25 ? hairLit(x, y, z) : hairMid(x, y, z)
        ), 'fur');
        ellipsoid(0.5, 59.0, -3.6, 5.6, 6.2, 3.0, (x, y) => (
          Math.sin((x - 0.5) * 0.85) > 0.2 ? hairLit(x, y, -4) : hairDeep(x, y, -4)
        ), 'fur');
        // Cascading long twin auburn side tresses draping down past collar
        for (const s of [-1, 1]) {
          rod(
            [
              [0.5 + s * 4.4, 63.6, 0.6, 1.5],
              [0.5 + s * 5.4, 57.0, 1.2, 1.4],
              [0.5 + s * 5.6, 49.5, 1.6, 1.3],
            ],
            hairLit,
            'fur',
          );
        }
        rod([[-2.2, 54.0, -5.0, 2.0], [-2.8, 47.0, -5.6, 1.6]], hairMid, 'fur');
        rod([[3.2, 54.0, -5.0, 2.0], [3.8, 47.0, -5.6, 1.6]], hairLit, 'fur');

        // Sculpted SILVER WOODLAND TIARA band + delicate front moon-gem cradle tines
        ellipsoid(0.5, 64.6, 0.4, 5.9, 1.0, 5.6, SA_PAL.silverLit, 'brass');
        rod([[-2.6, 65.0, 5.4, 0.9], [-1.2, 68.2, 5.8, 0.85], [0.5, 66.2, 6.0, 0.8]], SA_PAL.silverLit, 'brass');
        rod([[3.6, 65.0, 5.4, 0.9], [2.2, 68.2, 5.8, 0.85], [0.5, 66.2, 6.0, 0.8]], SA_PAL.silverLit, 'brass');
        // Grounded solid bridge cradling the jade moon-gem squarely above brow
        box(-1, 65, 4, 2, 69, 6, SA_PAL.silverMid, 'brass');

        // Signature GLOWING JADE MOON-GEM (`emissive_rune`) cradled at brow center!
        ellipsoid(0.5, 68.5, 5.9, 1.8, 2.2, 1.3, (x, y, z) => {
          const d = Math.abs(x - 0.5) + Math.abs(y - 68.5) * 0.7;
          if (d <= 0.9 && z >= 6) return gemCore;
          if (d <= 1.8) return gemMid;
          return gemEdge;
        }, 'emissive_rune');
        box(0, 67, 5, 1, 70, 7, (_x, y, z) => (y >= 68 && y <= 69 && z >= 6 ? gemCore : gemMid), 'emissive_rune');

        // Sculpted tall branching STAG ANTLERS (`ashlar`) sweeping gracefully upward to odd maxY = 77!
        for (const s of [-1, 1]) {
          const antlerTone = (_x, _y, _z, t) => (t > 0.55 ? SA_PAL.antlerLit : SA_PAL.antlerMid);
          // Main antler beam sweeping wide & high
          rod(
            [
              [0.5 + s * 4.4, 65.4, 0.4, 1.25],
              [0.5 + s * 7.8, 69.2, -0.4, 1.1],
              [0.5 + s * 10.6, 73.4, -1.2, 0.95],
              [0.5 + s * 9.8, 76.8, -1.8, 0.85],
            ],
            antlerTone,
            'ashlar',
          );
          // Inner upper fork tine reaching crown height
          rod(
            [
              [0.5 + s * 7.4, 69.0, -0.2, 0.9],
              [0.5 + s * 6.0, 73.2, 0.6, 0.8],
              [0.5 + s * 5.2, 76.0, 1.0, 0.75],
            ],
            SA_PAL.antlerLit,
            'ashlar',
          );
          // Outer rear accent tine
          rod(
            [
              [0.5 + s * 9.6, 71.8, -0.8, 0.85],
              [0.5 + s * 12.2, 73.8, -1.8, 0.75],
            ],
            SA_PAL.antlerLit,
            'ashlar',
          );
        }
        clearBox(-4, SA_EYE_Y, 6, 5, SA_EYE_Y + 1, 12);

        symmetricEyes(SA_EYE_Y, SA_EYE_Z, {
          irisHex: isMoon ? 0x38e5ff : 0x28e684,
          pupilHex: isMoon ? 0x0a2e38 : 0x082e1a,
          glintHex: 0xf7fffc,
        });
      });

      // 3-4. Graceful flared ivory-and-emerald court sleeves & delicate bare elven hands (2 draws each: silk, skin_living)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const px = s < 0 ? -9 : 10;
        const loX = s < 0 ? -18 : 6;
        const hiX = s < 0 ? -5 : 19;
        part(`arm_${side}`, 'torso', [px, 50, 0], [loX, 24, -6], [hiX, 58, 8], 'silk', ({ rod, ellipsoid, superellipsoid }) => {
          superellipsoid(px + s * 0.9, 49.0, 0.2, 3.6, 4.1, 3.7, 2.5, robeLit, 'silk');
          rod([[px - s * 1.6, 49.5, 0.0, 3.0], [px + s * 1.4, 48.0, 0.2, 2.8]], robeMid, 'silk');
          rod(
            [
              [px + s * 1.9, 44.5, 0.4, 2.8],
              [px + s * 2.6, 36.2, 1.3, 3.2],
              [px + s * 3.1, 30.8, 2.0, 4.0],
            ],
            (_x, y) => (y <= 32 ? SA_PAL.ivoryLit : y >= 39 ? robeLit : robeMid),
            'silk',
          );
          ellipsoid(px + s * 3.0, 27.6, 2.7, 2.0, 2.3, 2.1, SA_PAL.skinLit, 'skin_living');
        });
      }

      // 5-6. Soft emerald woodland court slippers peeking beneath flowing gown y = 0..2 (1 draw each: fabric)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const lx = s < 0 ? -4 : 5;
        const loX = s < 0 ? -10 : 1;
        const hiX = s < 0 ? 0 : 11;
        part(`leg_${side}`, 'torso', [lx, 26, 0], [loX, 0, -6], [hiX, 31, 10], 'fabric', ({ rod, box }) => {
          rod(
            [
              [lx, 28.0, 0.0, 3.2],
              [lx + s * 0.2, 15.0, 0.0, 3.0],
              [lx + s * 0.3, 4.0, 0.4, 3.0],
            ],
            robeDeep,
            'fabric',
          );
          box(lx - 3, 0, -4, lx + 3, 2, 4, SA_PAL.slipperDark, 'fabric');
          box(lx - 2, 0, 5, lx + 2, 2, 7, SA_PAL.slipperDark, 'fabric');
          box(lx - 2, 3, -3, lx + 2, 4, 4, robeMid, 'fabric');
        });
      }
    },
  });
}

export const SILVERWOODS_ARCHDRUID_ENTRY = buildLeaderEntry({
  id: SILVERWOODS_ARCHDRUID_ID,
  name: '银木大德鲁伊长老',
  nameEn: 'Silverwoods Archdruid Elder',
  lore: '翡翠之盟最高林廷大德鲁伊长老，身着象牙与翠绿叠层植物宫廷长袍，银枝鹿角冠冕高托一枚温润发光的翡翠月光宝石，红棕长发如瀑布般垂肩，翠绿双眸灵辉流动。',
  biomeId: 'whispering_forest',
  polityId: 'concord_emerald_bough',
  profession: 'archdruid_elder',
  subBiomes: ['whispering_forest', 'silverwoods', 'emerald_canopy', 'ancient_groves'],
  tier: 4,
  rarityTier: 4,
  sizeTier: 'regal_elf_archdruid',
  role: 'silverwoods_archdruid_elder',
  voxelSizeMeters: SA_VS,
  bounds: SA_BOUNDS,
  sharedMaterialKeys: SA_MATS,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'npc', 'leader', 'polity_leader', 'quest_giver', 'elf', 'archdruid', 'elder', 'friendly', 'biped', 'concord_emerald_bough'],
  combatStats: {
    level: 14,
    maxHp: 168,
    ac: 16,
    speed: 9.5,
    abilities: { STR: 10, DEX: 16, CON: 14, INT: 17, WIS: 20, CHA: 18 },
    actions: ['moon_bough_sanctuary', 'emerald_root_bind'],
    xpReward: 1220,
  },
  sockets: [
    { socketId: 'head', parentBoneId: 'head', position: { x: 0, y: 0.34, z: 0.14 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'tiara_gem', parentBoneId: 'head', position: { x: 0.01, y: 0.31, z: 0.16 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'hand_R', parentBoneId: 'arm_R', position: { x: 0.08, y: -0.58, z: 0.08 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
  ],
  motionProfile: SA_MOTION_PROFILE,
  eyeProfile: SA_EYE_PROFILE,
  eyeSockets: SA_EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#59230e', eyelidHex: '#c8a389' },
    mouth: { bone: 'head', lipHex: '#b37161', backingHex: '#2f1914' },
    overlays: { eyeGlow01: 0.28, eyeGlowHex: '#28e684' },
  },
  speciesTaxonomy: SA_SPECIES,
  variantMatrix: SILVERWOODS_ARCHDRUID_VARIANTS,
  iconRecipeCfg: { azimuthDeg: 32, elevationDeg: 18, primary: 'silk', secondary: 'ashlar', fixed: 'emissive_rune' },
  buildVisual: buildSilverwoodsArchdruidElderVisual,
});

// ============================================================================
// 5. Sunspire Grand Vizier (`sunspire_sultanate`, vs = 0.025m)
//    Distinguished desert statesman in lapis-and-gold brocade vizier kaftan,
//    tall pleated gold-embroidered turban with glowing amber solar brooch
//    (`emissive_rune`), crimson velvet shoulder stole, neatly trimmed dark beard,
//    deep obsidian-amber eyes.
//    Materials: ['silk', 'fabric', 'brass', 'fur', 'emissive_rune', 'skin_living', 'eye_cornea']
//    Draws: torso(3) + head(5) + arm_L(2) + arm_R(2) + leg_L(1) + leg_R(1) = 14
// ============================================================================

export const SUNSPIRE_VIZIER_ID = 'npc_ldr_sunspire_grand_vizier';
const SV_VS = 0.025;
const SV_MATS = Object.freeze(['silk', 'fabric', 'brass', 'fur', 'emissive_rune', 'skin_living', 'eye_cornea']);
const SV_HEAD_PIVOT_Y = 56;
const SV_EYE_Y = 60;
const SV_EYE_Z = 4;

const SV_PAL = Object.freeze({
  lapisLit: paint('silk', 0x2f5bb8, { variance: 0.04 }),
  lapisMid: paint('silk', 0x1e3c82, { variance: 0.04 }),
  lapisDeep: paint('silk', 0x10224f, { variance: 0.05 }),
  brocadeGold: paint('metal', 0xfad25e, { variance: 0.03 }),
  brocadeDeep: paint('metal', 0xb8841e, { variance: 0.04 }),
  velvetLit: paint('silk', 0xc22938, { variance: 0.04 }),
  velvetMid: paint('silk', 0x8a1824, { variance: 0.05 }),
  velvetDeep: paint('silk', 0x540e16, { variance: 0.05 }),
  turbanIvory: paint('silk', 0xf5efe0, { variance: 0.03 }),
  turbanShade: paint('silk', 0xd6cab2, { variance: 0.04 }),
  beardDark: paint('fur', 0x211b19, { variance: 0.04 }),
  beardSilver: paint('fur', 0x524844, { variance: 0.04 }),
  solarCore: 0xfff8d4,
  solarMid: 0xffaa24,
  solarEdge: 0xc94e06,
  slipperDark: paint('silk', 0x2c201b, { variance: 0.04 }),
  skinLit: paint('plaster', 0xd99f72, { variance: 0.03 }),
  skinShade: paint('plaster', 0xb0784e, { variance: 0.04 }),
});

const SV_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.425, y: 0, z: -0.25 }),
  max: Object.freeze({ x: 0.425, y: 1.95, z: 0.25 }),
});

const SV_MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'nimble_stab',
  intelligenceTier: 'High',
  idle: 'guard',
  strideHz: 0.84,
  sway: 0.034,
  lateral: 0.017,
  counter: 0.048,
  crestLag: 0.1,
  breathHz: 0.28,
  breath: 0.008,
  curiosity: 0.28,
  windup: 0.3,
  strike: 0.15,
  recovery: 0.32,
});

const SV_EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.16,
  moodTint: Object.freeze([0.78, 0.46, 0.14]),
});

const SV_EYE_SOCKETS = makeEyeSockets({
  eyeY: SV_EYE_Y,
  eyeZ: SV_EYE_Z,
  headPivotY: SV_HEAD_PIVOT_Y,
  vs: SV_VS,
  irisHex: '#6e3d12',
  eyelidHex: '#a67047',
});

const SV_SPECIES = Object.freeze({
  clade: 'human_sunspire_vizier',
  archetype: 'humanoid_npc',
  intelligenceTier: 'High',
  dignityTier: 'GrandVizier',
});

export const SUNSPIRE_VIZIER_VARIANTS = Object.freeze([
  Object.freeze({
    id: 'vizier_lapis_crimson',
    look: Object.freeze({ form: 'lapis_crimson', polity: 'sunspire_sultanate' }),
    summaryZh: '日塔大维齐尔：青金金线锦缎卡夫坦长袍、绯红天鹅绒披帛、高耸金绣褶皱缠头与琥珀太阳胸针',
  }),
  Object.freeze({
    id: 'vizier_emerald_saffron',
    look: Object.freeze({ form: 'emerald_saffron', polity: 'sunspire_sultanate' }),
    summaryZh: '绿洲金阁大维齐尔：孔雀翠蓝金锦长袍、藏红花绒面披帛、象牙金缠头与日光宝石胸针',
  }),
]);

export function buildSunspireGrandVizierVisual(ctx = {}) {
  const isEmerald = ctx.look?.form === 'emerald_saffron';
  const kafLit = isEmerald ? paint('silk', 0x248587, { variance: 0.04 }) : SV_PAL.lapisLit;
  const kafMid = isEmerald ? paint('silk', 0x165e61, { variance: 0.04 }) : SV_PAL.lapisMid;
  const kafDeep = isEmerald ? paint('silk', 0x0d3a3c, { variance: 0.05 }) : SV_PAL.lapisDeep;
  const stoleLit = isEmerald ? paint('silk', 0xe09c2b, { variance: 0.04 }) : SV_PAL.velvetLit;
  const stoleMid = isEmerald ? paint('silk', 0xa86c16, { variance: 0.04 }) : SV_PAL.velvetMid;

  return buildLeaderNpcRig({
    id: SUNSPIRE_VIZIER_ID,
    voxelSizeMeters: SV_VS,
    ctx,
    motionProfile: SV_MOTION_PROFILE,
    materialKeys: SV_MATS,
    eyeSockets: SV_EYE_SOCKETS,
    speciesTaxonomy: SV_SPECIES,
    sculpt(part) {
      // 1. Torso: lapis-and-gold brocade vizier kaftan, crimson velvet shoulder stole, ornate brass belt seal (3 draws: silk, fabric, brass)
      part('torso', 'root', [0, 31, 0], [-14, 2, -14], [15, 58, 12], 'silk', ({ box, ellipsoid, superellipsoid, capeSheet, royalSkirt, rod }) => {
        // Lapis-and-gold brocade royal kaftan bodice
        superellipsoid(0.5, 46.5, 0.2, 8.4, 8.2, 5.4, 2.38, (x, y, z) => {
          const ax = Math.abs(x - 0.5);
          if (z >= 4.0 && ax <= 1.2) return SV_PAL.brocadeGold(x, y, z);
          if (z >= 3.5 && Math.sin(x * 1.15) * Math.sin(y * 0.65) > 0.48) return SV_PAL.brocadeDeep(x, y, z);
          return z >= 3 ? kafLit(x, y, z) : z <= -3 ? kafDeep(x, y, z) : kafMid(x, y, z);
        }, 'silk');
        superellipsoid(0.5, 36.5, 0.0, 7.2, 5.4, 4.9, 2.32, (x, y, z) => (
          z >= 4.0 && Math.abs(x - 0.5) <= 1.2 ? SV_PAL.brocadeGold(x, y, z) : kafMid(x, y, z)
        ), 'silk');
        // Inset internal torso neck stem strictly inside x in [-1,2], z in [-1,2]
        box(-1, 51, -1, 2, 55, 2, kafDeep, 'silk');
        // High gold-brocade mandarin collar rim
        ellipsoid(0.5, 53.2, -0.1, 5.6, 1.5, 4.8, SV_PAL.brocadeGold, 'brass');

        // Floor-length flared LAPIS-AND-GOLD BROCADE KAFTAN skirt (y = 3..32)
        royalSkirt({
          yTop: 32,
          yBot: 3,
          hwTop: 6.8,
          hwBot: 10.2,
          zFTop: 5.0,
          zFBot: 7.0,
          zBTop: -5.0,
          zBBot: -6.8,
          slitBelow: -10,
          pleatAmp: 0.45,
          thick: 2,
          shadeFn: (x, y, z, t) => {
            const ax = Math.abs(x - 0.5);
            const isGoldBand = y <= 5 || y === 12 || (z > 0 && ax <= 1.4) || (z > 0 && Math.abs(ax - (2.4 + 0.7 * t)) <= 0.45);
            if (isGoldBand) return SV_PAL.brocadeGold(x, y, z);
            if (Math.abs(Math.sin(x * 0.9) + Math.sin(y * 0.45)) < 0.25) return SV_PAL.brocadeDeep(x, y, z);
            return z > 0 ? kafLit(x, y, z) : kafDeep(x, y, z);
          },
          mat: (x, y, z) => (
            y <= 5 || y === 12 || (z > 0 && Math.abs(x - 0.5) <= 1.4) ? 'brass' : 'silk'
          ),
        });

        // Signature CRIMSON VELVET SHOULDER STOLE draped boldly down front & over upper back (`fabric`)
        capeSheet(54, 16, -5.4, 8.6, 10.6, (t) => 0.8 + 4.4 * t, 2, (x, y, z, t) => {
          const ax = Math.abs(x - 0.5);
          if (y <= 18 || ax >= 7.8 + 1.8 * t) return SV_PAL.brocadeGold(x, y, z);
          // Crisp gold solar diamond medallion on rear velvet stole
          if (y >= 30 && y <= 40 && ax + Math.abs(y - 35) <= 4.2 && (ax + Math.abs(y - 35) >= 2.2 || ax <= 0.8)) {
            return SV_PAL.brocadeGold(x, y, z);
          }
          return Math.sin((x - 0.5) * 0.55) > 0.25 ? stoleLit(x, y, z) : stoleMid(x, y, z);
        }, 'fabric');
        box(-8, 16, -12, 9, 18, -10, stoleMid, 'fabric');
        box(-9, 49, -6, 10, 54, 2, stoleMid, 'fabric');
        superellipsoid(0.5, 52.8, -0.4, 9.6, 2.2, 6.2, 2.4, stoleLit, 'fabric');
        // Twin broad cascading crimson velvet front stole panels reaching mid-shin with gold fringe!
        for (const s of [-1, 1]) {
          const sx0 = s < 0 ? -6 : 3;
          const sx1 = s < 0 ? -3 : 6;
          box(sx0, 14, 5, sx1, 52, 7, (x, y) => (
            y <= 16 || x === sx0 || x === sx1 ? SV_PAL.brocadeGold(x, y, 7) : y < 28 ? stoleMid(x, y, 7) : stoleLit(x, y, 7)
          ), 'fabric');
          rod([[0.5 + s * 4.5, 52.2, 5.2, 1.8], [0.5 + s * 5.8, 53.0, 0.5, 1.8], [0.5 + s * 4.8, 52.5, -5.0, 1.8]], stoleLit, 'fabric');
        }

        // Ceremonial gold vizier belt sash & grand solar waist astrolabe seal
        box(-8, 31, -6, 9, 34, 7, SV_PAL.brocadeDeep, 'brass');
        ellipsoid(0.5, 32.5, 6.6, 2.8, 2.8, 0.9, SV_PAL.brocadeGold, 'brass');
        box(-1, 31, 6, 2, 34, 7, stoleLit, 'fabric');
      });

      // 2. Head: distinguished desert face, neatly trimmed dark beard, tall pleated gold-embroidered turban w/ glowing amber solar brooch (5 draws)
      part('head', 'torso', [0, SV_HEAD_PIVOT_Y, 0], [-10, 52, -10], [11, 79, 10], 'skin_living', ({ box, clearBox, ellipsoid, superellipsoid, rod, symmetricEyes }) => {
        box(-2, 54, -2, 3, 58, 3, SV_PAL.skinShade, 'skin_living');
        ellipsoid(0.5, 61.5, 0.2, 4.9, 5.3, 4.8, (x, y, z) => (
          z >= 2.2 ? SV_PAL.skinLit(x, y, z) : SV_PAL.skinShade(x, y, z)
        ), 'skin_living');
        box(-3, 57, 3, 4, 62, 5, SV_PAL.skinLit, 'skin_living');
        clearBox(-4, SV_EYE_Y, 6, 5, SV_EYE_Y + 1, 12);
        // Distinguished nose & arched dark brows strictly at y = SV_EYE_Y + 2
        box(0, 58, 6, 1, 59, 6, SV_PAL.skinLit, 'skin_living');
        box(-3, SV_EYE_Y + 2, 5, -1, SV_EYE_Y + 2, 5, SV_PAL.beardDark, 'fur');
        box(2, SV_EYE_Y + 2, 5, 4, SV_EYE_Y + 2, 5, SV_PAL.beardDark, 'fur');

        // Neatly trimmed aristocratic dark beard & crisp mustache (strictly y <= SV_EYE_Y - 2)
        const beardShade = (x, y) => (Math.abs(x - 0.5) >= 2.5 && y <= 57 ? SV_PAL.beardSilver(x, y, 5) : SV_PAL.beardDark(x, y, 5));
        box(-3, 58, 5, 4, 58, 6, SV_PAL.beardDark, 'fur');
        ellipsoid(0.5, 55.8, 3.6, 4.0, 2.5, 2.5, beardShade, 'fur');
        box(-2, 53, 4, 3, 55, 5, beardShade, 'fur');
        for (const s of [-1, 1]) {
          rod([[0.5 + s * 4.2, 59.8, 1.8, 1.2], [0.5 + s * 4.4, 56.5, 1.4, 1.2], [0.5 + s * 2.8, 54.5, 3.4, 1.2]], SV_PAL.beardDark, 'fur');
        }

        // Signature TALL PLEATED GOLD-EMBROIDERED TURBAN rising majestically to odd maxY = 77!
        const turbanShade = (x, y, z) => {
          const pleat = Math.floor((y + Math.abs(x - 0.5) * 0.25) * 0.75) % 2 === 0;
          const isGoldThread = y === 65 || y === 69 || y === 73 || (Math.abs(x - 0.5) <= 1.2 && y >= 71);
          if (isGoldThread) return SV_PAL.brocadeGold(x, y, z);
          if (y >= 75) return SV_PAL.turbanIvory(x, y, z);
          return pleat ? SV_PAL.turbanIvory(x, y, z) : (z <= -3 ? kafDeep(x, y, z) : SV_PAL.turbanShade(x, y, z));
        };
        // Sculpted layered bulbous turban crown
        superellipsoid(0.5, 67.2, -0.4, 7.6, 3.8, 7.2, 2.2, turbanShade, 'silk');
        superellipsoid(0.5, 72.0, -0.6, 7.0, 3.6, 6.8, 2.2, turbanShade, 'silk');
        superellipsoid(0.5, 75.4, -0.8, 4.6, 2.4, 4.5, 2.2, turbanShade, 'silk');
        // Lapis-and-gold inner cap peak at exact top odd voxel maxY = 77
        box(-2, 75, -2, 3, 77, 1, kafLit, 'silk');
        box(-1, 76, -1, 2, 77, 0, SV_PAL.brocadeGold, 'silk');

        // Signature GLOWING AMBER SOLAR BROOCH (`emissive_rune`) even-aligned 4x4 face for bold LOD1 survival!
        ellipsoid(0.5, 68.5, 6.6, 2.3, 2.5, 1.2, (x, y, z) => {
          const d = Math.abs(x - 0.5) + Math.abs(y - 68.5) * 0.75;
          if (d <= 1.2 && z >= 7) return SV_PAL.solarCore;
          if (d <= 2.3) return SV_PAL.solarMid;
          return SV_PAL.solarEdge;
        }, 'emissive_rune');
        box(-2, 66, 6, 3, 69, 7, (x, y, z) => {
          const inner = Math.abs(x - 0.5) <= 1.1 && y >= 67 && y <= 68;
          return inner && z >= 7 ? SV_PAL.solarCore : inner ? SV_PAL.solarMid : SV_PAL.solarEdge;
        }, 'emissive_rune');
        clearBox(-4, SV_EYE_Y, 6, 5, SV_EYE_Y + 1, 12);

        symmetricEyes(SV_EYE_Y, SV_EYE_Z, {
          irisHex: 0x8a4b12,
          pupilHex: 0x1a0c04,
          glintHex: 0xfffaf0,
          scleraHex: 0xf7f3ea,
        });
      });

      // 3-4. Brocade bell-sleeved vizier arms & warm tan hands (2 draws each: silk, skin_living)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const px = s < 0 ? -10 : 11;
        const loX = s < 0 ? -18 : 6;
        const hiX = s < 0 ? -5 : 19;
        part(`arm_${side}`, 'torso', [px, 50, 0], [loX, 24, -6], [hiX, 58, 8], 'silk', ({ rod, ellipsoid, superellipsoid }) => {
          superellipsoid(px + s * 0.9, 49.2, 0.2, 3.8, 4.2, 3.9, 2.5, kafLit, 'silk');
          rod([[px - s * 1.8, 49.5, 0.0, 3.1], [px + s * 1.4, 48.0, 0.2, 2.9]], kafMid, 'silk');
          rod(
            [
              [px + s * 1.9, 44.2, 0.4, 3.0],
              [px + s * 2.6, 36.2, 1.4, 3.2],
              [px + s * 2.9, 31.0, 2.1, 3.6],
            ],
            (_x, y) => (y <= 32 ? SV_PAL.brocadeGold : y >= 39 ? kafLit : kafMid),
            'silk',
          );
          ellipsoid(px + s * 3.0, 27.6, 2.8, 2.1, 2.4, 2.2, SV_PAL.skinLit, 'skin_living');
        });
      }

      // 5-6. Embroidered desert court slippers & trousers peeking beneath kaftan hem y = 0..2 (1 draw each: fabric)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const lx = s < 0 ? -4 : 5;
        const loX = s < 0 ? -10 : 1;
        const hiX = s < 0 ? 0 : 11;
        part(`leg_${side}`, 'torso', [lx, 26, 0], [loX, 0, -6], [hiX, 31, 10], 'fabric', ({ rod, box }) => {
          rod(
            [
              [lx, 28.0, 0.0, 3.3],
              [lx + s * 0.2, 15.0, 0.0, 3.1],
              [lx + s * 0.3, 4.0, 0.4, 3.1],
            ],
            stoleMid,
            'fabric',
          );
          box(lx - 3, 0, -4, lx + 3, 2, 4, SV_PAL.slipperDark, 'fabric');
          box(lx - 2, 0, 5, lx + 2, 2, 7, SV_PAL.brocadeGold, 'fabric');
          box(lx - 2, 3, -3, lx + 2, 4, 4, stoleLit, 'fabric');
        });
      }
    },
  });
}

export const SUNSPIRE_VIZIER_ENTRY = buildLeaderEntry({
  id: SUNSPIRE_VIZIER_ID,
  name: '日塔大维齐尔',
  nameEn: 'Sunspire Grand Vizier',
  lore: '日塔苏丹国的首席国务大臣与金阁执政，身着青金与金线织锦卡夫坦长袍，肩披绯红天鹅绒礼帛，高耸金绣褶皱缠头中央镶嵌灼灼发光的琥珀太阳胸针，黑曜琥珀双眸深邃睿智。',
  biomeId: 'amber_canyon_badlands',
  polityId: 'sunspire_sultanate',
  profession: 'grand_vizier',
  subBiomes: ['amber_canyon_badlands', 'sunspire_dunes', 'royal_courts', 'oasis_bazaars'],
  tier: 4,
  rarityTier: 4,
  sizeTier: 'regal_humanoid_statesman',
  role: 'sunspire_grand_vizier',
  voxelSizeMeters: SV_VS,
  bounds: SV_BOUNDS,
  sharedMaterialKeys: SV_MATS,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'npc', 'leader', 'polity_leader', 'quest_giver', 'vizier', 'diplomat', 'friendly', 'biped', 'sunspire_sultanate'],
  combatStats: {
    level: 13,
    maxHp: 158,
    ac: 16,
    speed: 8.5,
    abilities: { STR: 10, DEX: 14, CON: 14, INT: 20, WIS: 18, CHA: 19 },
    actions: ['solar_edict', 'mirage_ward'],
    xpReward: 1180,
  },
  sockets: [
    { socketId: 'head', parentBoneId: 'head', position: { x: 0, y: 0.34, z: 0.14 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'turban_brooch', parentBoneId: 'head', position: { x: 0.01, y: 0.31, z: 0.18 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'hand_R', parentBoneId: 'arm_R', position: { x: 0.08, y: -0.58, z: 0.08 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
  ],
  motionProfile: SV_MOTION_PROFILE,
  eyeProfile: SV_EYE_PROFILE,
  eyeSockets: SV_EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#1f1816', eyelidHex: '#a67047' },
    mouth: { bone: 'head', lipHex: '#8d5642', backingHex: '#2c1710' },
    overlays: { eyeGlow01: 0.14, eyeGlowHex: '#ffaa24' },
  },
  speciesTaxonomy: SV_SPECIES,
  variantMatrix: SUNSPIRE_VIZIER_VARIANTS,
  iconRecipeCfg: { azimuthDeg: 32, elevationDeg: 18, primary: 'silk', secondary: 'fabric', fixed: 'emissive_rune' },
  buildVisual: buildSunspireGrandVizierVisual,
});

// ============================================================================
// 6. Greyharbor High Admiral (`kingdom_greyharbor_south`, vs = 0.026m)
//    Commanding naval merchant-prince wearing braided navy-and-gold
//    double-breasted admiralty greatcoat, wide plumed crimson-and-ivory
//    cavalier tricorn, heavy gold chain of office, weathered mustache,
//    bright teal eyes.
//    Materials: ['fabric', 'brass', 'fur', 'feather', 'skin_living', 'eye_cornea']
//    Draws: torso(3) + head(5) + arm_L(2) + arm_R(2) + leg_L(1) + leg_R(1) = 14
// ============================================================================

export const GREYHARBOR_ADMIRAL_ID = 'npc_ldr_greyharbor_high_admiral';
const GA_VS = 0.026;
const GA_MATS = Object.freeze(['fabric', 'brass', 'fur', 'feather', 'skin_living', 'eye_cornea']);
const GA_HEAD_PIVOT_Y = 56;
const GA_EYE_Y = 60;
const GA_EYE_Z = 4;

const GA_PAL = Object.freeze({
  navyLit: paint('silk', 0x26416e, { variance: 0.04 }),
  navyMid: paint('silk', 0x182b4d, { variance: 0.04 }),
  navyDeep: paint('silk', 0x0e1930, { variance: 0.05 }),
  waistIvory: paint('silk', 0xf2eee2, { variance: 0.03 }),
  gloveIvory: paint('silk', 0xebe6d8, { variance: 0.03 }),
  goldLit: paint('metal', 0xfad864, { variance: 0.03 }),
  goldMid: paint('metal', 0xd19f2e, { variance: 0.04 }),
  goldDeep: paint('metal', 0x8f6614, { variance: 0.05 }),
  plumeCrimson: paint('silk', 0xcf2936, { variance: 0.04 }),
  plumeCrimsonDeep: paint('silk', 0x871720, { variance: 0.05 }),
  plumeIvory: paint('silk', 0xf5f2e9, { variance: 0.03 }),
  mustacheSilver: paint('fur', 0xa69c92, { variance: 0.04 }),
  mustacheBrown: paint('fur', 0x635042, { variance: 0.04 }),
  beltLeather: paint('fur', 0x3b2416, { variance: 0.04 }),
  bootDark: paint('fur', 0x1f1916, { variance: 0.04 }),
  skinLit: paint('plaster', 0xe0b394, { variance: 0.04 }),
  skinShade: paint('plaster', 0xb88868, { variance: 0.04 }),
});

const GA_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.442, y: 0, z: -0.338 }),
  max: Object.freeze({ x: 0.442, y: 2.08, z: 0.338 }),
});

const GA_MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'shield_bash',
  intelligenceTier: 'High',
  idle: 'guard',
  strideHz: 0.88,
  sway: 0.038,
  lateral: 0.02,
  counter: 0.05,
  crestLag: 0.12,
  breathHz: 0.28,
  breath: 0.009,
  curiosity: 0.26,
  windup: 0.36,
  strike: 0.18,
  recovery: 0.38,
});

const GA_EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.16,
  moodTint: Object.freeze([0.16, 0.84, 0.86]),
});

const GA_EYE_SOCKETS = makeEyeSockets({
  eyeY: GA_EYE_Y,
  eyeZ: GA_EYE_Z,
  headPivotY: GA_HEAD_PIVOT_Y,
  vs: GA_VS,
  irisHex: '#1ed6d9',
  eyelidHex: '#b38262',
});

const GA_SPECIES = Object.freeze({
  clade: 'human_greyharbor_admiral',
  archetype: 'humanoid_npc',
  intelligenceTier: 'High',
  dignityTier: 'HighAdmiral',
});

export const GREYHARBOR_ADMIRAL_VARIANTS = Object.freeze([
  Object.freeze({
    id: 'admiral_navy_crimson_plume',
    look: Object.freeze({ form: 'navy_crimson_plume', polity: 'kingdom_greyharbor_south' }),
    summaryZh: '灰港大提督：双排金扣海军蓝礼服大衣、绯白羽饰宽檐三角帽、纯金礼宾绶链与海青明眸',
  }),
  Object.freeze({
    id: 'admiral_stormteal_gold',
    look: Object.freeze({ form: 'stormteal_gold', polity: 'kingdom_greyharbor_south' }),
    summaryZh: '怒潮商港提督：深海青大衣、金边象牙羽饰三角帽、双排古金纽扣与厚金船长领链',
  }),
]);

export function buildGreyharborHighAdmiralVisual(ctx = {}) {
  const isTeal = ctx.look?.form === 'stormteal_gold';
  const coatLit = isTeal ? paint('silk', 0x225a66, { variance: 0.04 }) : GA_PAL.navyLit;
  const coatMid = isTeal ? paint('silk', 0x163d47, { variance: 0.04 }) : GA_PAL.navyMid;
  const coatDeep = isTeal ? paint('silk', 0x0c242b, { variance: 0.05 }) : GA_PAL.navyDeep;
  const plumeAccent = isTeal ? paint('silk', 0xe8b546, { variance: 0.04 }) : GA_PAL.plumeCrimson;
  const plumeShade = isTeal ? paint('silk', 0xa8761c, { variance: 0.04 }) : GA_PAL.plumeCrimsonDeep;

  return buildLeaderNpcRig({
    id: GREYHARBOR_ADMIRAL_ID,
    voxelSizeMeters: GA_VS,
    ctx,
    motionProfile: GA_MOTION_PROFILE,
    materialKeys: GA_MATS,
    eyeSockets: GA_EYE_SOCKETS,
    speciesTaxonomy: GA_SPECIES,
    sculpt(part) {
      // 1. Torso: double-breasted navy-and-gold admiralty greatcoat, heavy gold chain of office, leather belt (3 draws: fabric, brass, fur)
      part('torso', 'root', [0, 31, 0], [-14, 10, -14], [15, 58, 12], 'fabric', ({ box, ellipsoid, superellipsoid, capeSheet, royalSkirt, rod }) => {
        // Double-breasted admiralty greatcoat chest with crisp ivory waistcoat V-front
        superellipsoid(0.5, 46.8, 0.2, 8.8, 8.4, 5.6, 2.38, (x, y, z) => {
          const ax = Math.abs(x - 0.5);
          if (z >= 4.0 && ax <= 2.2) return GA_PAL.waistIvory(x, y, z);
          if (z >= 3.8 && ax >= 2.3 && ax <= 3.3) return coatLit(x, y, z);
          return z >= 3 ? coatLit(x, y, z) : z <= -3 ? coatDeep(x, y, z) : coatMid(x, y, z);
        }, 'fabric');
        superellipsoid(0.5, 36.8, 0.0, 7.6, 5.6, 5.2, 2.34, (x, y, z) => (
          z >= 4.0 && Math.abs(x - 0.5) <= 2.0 ? GA_PAL.waistIvory(x, y, z) : coatMid(x, y, z)
        ), 'fabric');
        // Inset internal torso neck stem strictly in x in [-1,2], z in [-1,2]
        box(-1, 51, -1, 2, 55, 2, coatDeep, 'fabric');
        // Standing naval greatcoat gold-braided high collar
        ellipsoid(0.5, 53.6, -0.2, 5.8, 1.8, 5.0, coatDeep, 'fabric');
        ellipsoid(0.5, 54.4, -0.2, 5.9, 0.7, 5.1, GA_PAL.goldLit, 'brass');

        // Crisp double-breasted columns of GLEAMING GOLD ADMIRALTY BUTTONS (y = 36..48)
        for (const by of [36, 40, 44, 48]) {
          for (const bx of [-3, 3]) {
            box(bx, by, 5, bx + 1, by + 1, 7, GA_PAL.goldLit, 'brass');
          }
          // Braided horizontal frogs linking buttons across chest
          if (by === 40 || by === 44) {
            box(-2, by, 6, 3, by, 6, GA_PAL.goldDeep, 'brass');
          }
        }

        // Signature HEAVY GOLD CHAIN OF OFFICE draped across chest w/ anchor medallion!
        rod(
          [
            [-6.4, 52.0, 4.6, 1.1],
            [-4.6, 46.8, 6.4, 1.1],
            [0.5, 43.2, 6.8, 1.15],
            [5.6, 46.8, 6.4, 1.1],
            [7.4, 52.0, 4.6, 1.1],
          ],
          (_x, y) => (Math.round(y) % 2 === 0 ? GA_PAL.goldLit : GA_PAL.goldMid),
          'brass',
        );
        ellipsoid(0.5, 41.2, 6.8, 2.2, 2.3, 0.9, GA_PAL.goldLit, 'brass');
        box(0, 40, 6, 1, 42, 7, coatDeep, 'fabric');

        // Flared double-breasted admiralty greatcoat skirts parting cleanly over boots (y = 11..32)
        royalSkirt({
          yTop: 32,
          yBot: 11,
          hwTop: 7.2,
          hwBot: 9.8,
          zFTop: 5.2,
          zFBot: 6.8,
          zBTop: -5.2,
          zBBot: -6.8,
          slitBelow: 28,
          slitHalfW: 1.6,
          pleatAmp: 0.45,
          thick: 2,
          shadeFn: (x, y, z, t) => {
            const ax = Math.abs(x - 0.5);
            if (y <= 12 || (z > 0 && ax >= 1.6 && ax <= 2.6)) return GA_PAL.goldLit(x, y, z);
            if (ax >= 6.4 + 2.0 * t) return GA_PAL.goldMid(x, y, z);
            return z > 0 ? coatLit(x, y, z) : coatDeep(x, y, z);
          },
          mat: (x, y, z) => {
            const ax = Math.abs(x - 0.5);
            return (y <= 12 || (z > 0 && ax >= 1.6 && ax <= 2.6)) ? 'brass' : 'fabric';
          },
        });
        // Sweeping back greatcoat tail cape down to y = 11 (minZ = -12 aligned!) w/ gold anchor emblem
        capeSheet(53, 11, -5.4, 8.8, 11.2, (t) => 0.8 + 4.4 * t, 2, (x, y, z, t) => {
          const ax = Math.abs(x - 0.5);
          if (y <= 13 || ax >= 7.8 + 2.2 * t) return GA_PAL.goldLit(x, y, z);
          // Twin gold admiralty waist buttons & central anchor emblem on greatcoat back
          if ((y === 31 || y === 32) && (Math.abs(ax - 2.6) <= 0.6)) return GA_PAL.goldLit(x, y, z);
          if (y >= 19 && y <= 26 && ax <= 0.7) return GA_PAL.goldLit(x, y, z);
          if (y === 24 && ax <= 2.4) return GA_PAL.goldLit(x, y, z);
          if (y === 19 && ax <= 2.4) return GA_PAL.goldMid(x, y, z);
          return Math.sin((x - 0.5) * 0.55) > 0.25 ? coatLit(x, y, z) : coatDeep(x, y, z);
        }, 'fabric');
        box(-9, 11, -12, 10, 13, -10, coatDeep, 'fabric');

        // Heavy dark naval sea-leather belt + brass anchor buckle
        box(-8, 31, -6, 9, 34, 7, GA_PAL.beltLeather, 'fur');
        box(-2, 31, 6, 3, 34, 7, GA_PAL.goldLit, 'brass');
        box(-1, 32, 6, 2, 33, 7, GA_PAL.beltLeather, 'fur');
        // Left-hip leather cutlass hanger loop
        box(-10, 25, -2, -8, 32, 2, GA_PAL.beltLeather, 'fur');
        box(-10, 27, -2, -8, 28, 3, GA_PAL.goldMid, 'brass');
      });

      // 2. Head: weathered maritime face, handlebar mustache, wide gold-braided tricorn w/ sweeping crimson-and-ivory plumes, teal eyes (5 draws)
      part('head', 'torso', [0, GA_HEAD_PIVOT_Y, 0], [-14, 52, -16], [15, 79, 14], 'skin_living', ({ box, clearBox, ellipsoid, superellipsoid, rod, discRing, symmetricEyes }) => {
        box(-2, 54, -2, 3, 58, 3, GA_PAL.skinShade, 'skin_living');
        ellipsoid(0.5, 61.5, 0.2, 5.0, 5.3, 4.9, (x, y, z) => (
          z >= 2.2 ? GA_PAL.skinLit(x, y, z) : GA_PAL.skinShade(x, y, z)
        ), 'skin_living');
        box(-3, 57, 3, 4, 62, 5, GA_PAL.skinLit, 'skin_living');
        clearBox(-4, GA_EYE_Y, 6, 5, GA_EYE_Y + 1, 12);
        // Sculpted weathered sea-captain nose & arched brows strictly at y = GA_EYE_Y + 2
        box(0, 58, 6, 1, 59, 6, GA_PAL.skinLit, 'skin_living');
        box(-3, GA_EYE_Y + 2, 5, -1, GA_EYE_Y + 2, 5, GA_PAL.mustacheBrown, 'fur');
        box(2, GA_EYE_Y + 2, 5, 4, GA_EYE_Y + 2, 5, GA_PAL.mustacheBrown, 'fur');

        // Signature WEATHERED HANDLEBAR MUSTACHE & graying sideburns (strictly y <= GA_EYE_Y - 2)
        const musTone = (x, y) => (Math.abs(x - 0.5) >= 2.5 || y >= 58 ? GA_PAL.mustacheSilver(x, y, 6) : GA_PAL.mustacheBrown(x, y, 6));
        box(-3, 57, 5, 4, 58, 6, musTone, 'fur');
        for (const s of [-1, 1]) {
          rod([[0.5 + s * 2.2, 58.0, 5.8, 1.0], [0.5 + s * 4.4, 57.6, 4.8, 0.95], [0.5 + s * 5.0, 58.8, 3.8, 0.8]], musTone, 'fur');
          // Graying maritime sideburns framing cheeks
          rod([[0.5 + s * 4.6, 62.6, 1.4, 1.2], [0.5 + s * 4.8, 57.8, 0.8, 1.2]], GA_PAL.mustacheSilver, 'fur');
        }
        // Tied sea-captain hair back under tricorn
        ellipsoid(0.5, 61.2, -3.5, 5.2, 4.4, 3.0, GA_PAL.mustacheBrown, 'fur');
        rod([[0.5, 58.0, -5.2, 1.7], [0.5, 54.0, -6.2, 1.3]], GA_PAL.mustacheSilver, 'fur');

        // Signature WIDE CAVALIER TRICORN HAT (gold-braided upturned triangular brim strictly above eyeY!)
        discRing(0.5, 64.0, 0.0, 0.0, 11.4, 2, (x, y, z, rn) => {
          const ang = Math.atan2(z, x - 0.5);
          // Crisp gold braid edge all around tricorn perimeter
          if (rn > 0.84) return GA_PAL.goldLit(x, y, z);
          // Triangular flair modulation highlights
          if (Math.cos(ang * 3.0 + Math.PI * 0.5) > 0.65 && rn > 0.55) return coatLit(x, y, z);
          return coatDeep(x, y, z);
        }, 'fabric', (r, ang) => {
          // Upturned 3-point cavalier tricorn sweep!
          const tri = Math.cos(ang * 3.0 - Math.PI * 0.5);
          return r > 5.0 ? Math.max(0, (r - 5.0) * 0.65 * (0.45 + 0.55 * tri)) : 0;
        });
        // Solid naval tricorn crown dome
        superellipsoid(0.5, 67.6, -0.2, 6.2, 3.4, 6.0, 2.35, coatMid, 'fabric');
        // Crisp turned-up front-and-side tricorn walls forming classic 3-cornered silhouette
        rod([[-9.2, 66.8, -4.0, 1.4], [0.5, 69.8, 10.2, 1.5], [10.2, 66.8, -4.0, 1.4]], coatLit, 'fabric');
        // Ensure clean forward tricorn gold cockade badge centered high above eyes (fabric material keeps total draws = 14)
        box(-2, 66, 8, 3, 68, 11, GA_PAL.goldLit, 'fabric');
        // Connect front tricorn brim wall seamlessly to crown
        box(-5, 65, 5, 6, 68, 9, coatMid, 'fabric');

        // Signature SWEEPING PLUMED CRIMSON-AND-IVORY CAVALIER OSTRICH PLUMES (`feather` arcing boldly to odd maxY = 79, minZ = -14!)
        rod(
          [
            [0.5, 69.2, 1.8, 2.2, 2.0, 2.4],
            [1.6, 74.2, -1.0, 2.3, 2.2, 2.8],
            [2.4, 77.0, -5.8, 2.1, 2.1, 2.8],
            [2.8, 74.6, -10.4, 1.8, 1.9, 2.4],
            [2.4, 69.8, -13.2, 1.4, 1.5, 1.8],
          ],
          (_x, y, z) => (y >= 75 || z <= -11 ? GA_PAL.plumeIvory : plumeAccent),
          'feather',
        );
        rod(
          [
            [-1.2, 68.8, 1.2, 1.8, 1.8, 2.0],
            [-2.4, 72.4, -2.0, 1.9, 1.9, 2.4],
            [-2.8, 74.2, -6.8, 1.7, 1.8, 2.3],
            [-2.0, 71.2, -11.2, 1.3, 1.4, 1.8],
          ],
          (_x, y, z) => (y >= 73 || z <= -9 ? plumeAccent : plumeShade),
          'feather',
        );
        // Clean front plume curling right-side tip
        rod(
          [
            [2.2, 70.0, 0.4, 1.7, 1.7, 1.9],
            [5.6, 73.6, -1.4, 1.6, 1.7, 2.0],
            [7.4, 74.8, -4.4, 1.3, 1.4, 1.7],
          ],
          GA_PAL.plumeIvory,
          'feather',
        );
        clearBox(-4, GA_EYE_Y, 6, 5, GA_EYE_Y + 1, 12);

        symmetricEyes(GA_EYE_Y, GA_EYE_Z, {
          irisHex: 0x1ed6d9,
          pupilHex: 0x062d30,
          glintHex: 0xf7ffff,
        });
      });

      // 3-4. Gold-fringed admiralty epaulettes + braided cuffs + ivory ceremonial dress gloves (2 draws each: fabric, brass)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const px = s < 0 ? -10 : 11;
        const loX = s < 0 ? -20 : 6;
        const hiX = s < 0 ? -5 : 21;
        part(`arm_${side}`, 'torso', [px, 50, 0], [loX, 24, -6], [hiX, 58, 8], 'fabric', ({ rod, ellipsoid, superellipsoid }) => {
          superellipsoid(px + s * 1.0, 49.0, 0.2, 4.1, 4.2, 4.1, 2.5, coatLit, 'fabric');
          // Gleaming gold admiralty fringed epaulette crowning each shoulder
          superellipsoid(px + s * 1.3, 52.0, 0.2, 4.8, 1.8, 4.6, 2.4, GA_PAL.goldLit, 'brass');
          for (let fz = -3; fz <= 3; fz += 2) {
            rod([[px + s * 4.8, 51.6, fz, 0.85], [px + s * 5.2, 48.6, fz, 0.8]], GA_PAL.goldMid, 'brass');
          }
          rod([[px - s * 1.9, 49.5, 0.0, 3.2], [px + s * 1.4, 48.0, 0.2, 2.9]], coatMid, 'fabric');
          rod(
            [
              [px + s * 2.0, 44.2, 0.4, 3.0],
              [px + s * 2.8, 35.5, 1.4, 2.9],
              [px + s * 3.1, 29.8, 2.2, 3.1],
            ],
            (_x, y) => (y >= 34 ? coatLit : coatMid),
            'fabric',
          );
          // Turned-back wide braided gold admiralty cuff rings
          ellipsoid(px + s * 3.1, 30.8, 2.0, 3.4, 1.6, 3.3, GA_PAL.goldLit, 'brass');
          // Crisp ivory ceremonial dress-gloved hands
          ellipsoid(px + s * 3.2, 27.0, 2.9, 2.4, 2.6, 2.4, GA_PAL.gloveIvory, 'fabric');
        });
      }

      // 5-6. Tall black cuffed sea-boots grounded y = 0..2 (1 draw each: fur)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const lx = s < 0 ? -4 : 5;
        const loX = s < 0 ? -10 : 1;
        const hiX = s < 0 ? 0 : 11;
        part(`leg_${side}`, 'torso', [lx, 26, 0], [loX, 0, -6], [hiX, 31, 10], 'fur', ({ rod, box, ellipsoid }) => {
          rod(
            [
              [lx, 28.0, 0.0, 3.6],
              [lx + s * 0.3, 15.5, 0.0, 3.5],
              [lx + s * 0.4, 4.0, 0.4, 3.4],
            ],
            (_x, y) => (y >= 16 ? GA_PAL.beltLeather : GA_PAL.bootDark),
            'fur',
          );
          ellipsoid(lx + s * 0.3, 15.5, 0.3, 4.0, 1.9, 4.0, GA_PAL.beltLeather, 'fur');
          box(lx - 3, 0, -4, lx + 3, 2, 4, GA_PAL.bootDark, 'fur');
          box(lx - 2, 0, 5, lx + 2, 2, 7, GA_PAL.bootDark, 'fur');
          box(lx - 2, 3, -3, lx + 2, 4, 4, GA_PAL.beltLeather, 'fur');
        });
      }
    },
  });
}

export const GREYHARBOR_ADMIRAL_ENTRY = buildLeaderEntry({
  id: GREYHARBOR_ADMIRAL_ID,
  name: '灰港海军大提督',
  nameEn: 'Greyharbor High Admiral',
  lore: '灰港南部王国的海商亲王兼无敌舰队大提督，身着镶金双排扣海军蓝大衣，胸佩纯金市政礼宾链，头戴绯白驼鸟羽宽檐三角帽，八字须饱经海风，明亮青碧双眸如深海潮汐。',
  biomeId: 'coastal_saltmarsh_harbor',
  polityId: 'kingdom_greyharbor_south',
  profession: 'high_admiral',
  subBiomes: ['coastal_saltmarsh_harbor', 'harbor_quays', 'naval_citadels', 'saltmarsh_estuaries'],
  tier: 4,
  rarityTier: 4,
  sizeTier: 'regal_humanoid_admiral',
  role: 'greyharbor_high_admiral',
  voxelSizeMeters: GA_VS,
  bounds: GA_BOUNDS,
  sharedMaterialKeys: GA_MATS,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'npc', 'leader', 'polity_leader', 'quest_giver', 'admiral', 'merchant_prince', 'friendly', 'biped', 'kingdom_greyharbor_south'],
  combatStats: {
    level: 14,
    maxHp: 192,
    ac: 18,
    speed: 8.5,
    abilities: { STR: 15, DEX: 17, CON: 16, INT: 16, WIS: 16, CHA: 19 },
    actions: ['broadside_salvo', 'admirals_cutlass'],
    xpReward: 1210,
  },
  sockets: [
    { socketId: 'head', parentBoneId: 'head', position: { x: 0, y: 0.34, z: 0.14 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'hat_plume', parentBoneId: 'head', position: { x: 0.04, y: 0.44, z: -0.14 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'hand_R', parentBoneId: 'arm_R', position: { x: 0.09, y: -0.60, z: 0.09 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
  ],
  motionProfile: GA_MOTION_PROFILE,
  eyeProfile: GA_EYE_PROFILE,
  eyeSockets: GA_EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#4f3f33', eyelidHex: '#b38262' },
    mouth: { bone: 'head', lipHex: '#9e6b58', backingHex: '#2e1812' },
    overlays: { eyeGlow01: 0.14, eyeGlowHex: '#1ed6d9' },
  },
  speciesTaxonomy: GA_SPECIES,
  variantMatrix: GREYHARBOR_ADMIRAL_VARIANTS,
  iconRecipeCfg: { azimuthDeg: 32, elevationDeg: 18, primary: 'fabric', secondary: 'brass', fixed: 'feather' },
  buildVisual: buildGreyharborHighAdmiralVisual,
});
