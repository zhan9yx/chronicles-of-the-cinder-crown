/**
 * @file src/content/packs/fauna/adventurer_heroes_and_guild_npcs/heroesA.js
 * Three iconic adventurer & guild companion hero NPCs (vs = 0.024m..0.026m):
 *   1. `npc_adv_dawn_paladin_errant` (`kingdom_morningstar`, `wildflower_meadow`, vs = 0.026m)
 *   2. `npc_adv_silverwoods_elven_ranger` (`concord_emerald_bough`, `whispering_forest`, vs = 0.025m)
 *   3. `npc_adv_copperanvil_dwarven_runesmith` (`commonwealth_copperanvil`, `amber_canyon_badlands`, vs = 0.024m)
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  buildHeroEntry,
  buildHeroNpcRig,
  hash3,
  makeEyeSockets,
} from './heroRigKit.js';

// ============================================================================
// 1. Dawn Paladin Errant (`kingdom_morningstar`, vs = 0.026m)
//    White-and-crimson tabard over fluted silver half-plate, winged golden
//    pauldrons, flowing crimson cloak, sunlit blonde hair, stern cobalt eyes.
//    Materials: ['iron', 'brass', 'fabric', 'fur', 'skin_living', 'eye_cornea'] (14 draws)
// ============================================================================

export const DAWN_PALADIN_ID = 'npc_adv_dawn_paladin_errant';
const DP_VS = 0.026;
const DP_MATS = Object.freeze(['iron', 'brass', 'fabric', 'fur', 'skin_living', 'eye_cornea']);
const DP_HEAD_PIVOT_Y = 56;
const DP_EYE_Y = 60;
const DP_EYE_Z = 4;

const DP_PAL = Object.freeze({
  plateLit: paint('metal', 0xd8e0eb, { variance: 0.04 }),
  plateMid: paint('metal', 0xa2aec0, { variance: 0.04 }),
  plateDark: paint('metal', 0x5c6778, { variance: 0.05 }),
  sabatonDark: paint('metal', 0x3b424f, { variance: 0.05 }),
  goldLit: paint('metal', 0xf6d462, { variance: 0.04 }),
  goldMid: paint('metal', 0xd19f2a, { variance: 0.05 }),
  goldDeep: paint('metal', 0x966a16, { variance: 0.05 }),
  tabardWhite: paint('silk', 0xedeae0, { variance: 0.03 }),
  tabardShade: paint('silk', 0xd2ccbe, { variance: 0.04 }),
  crimsonLit: paint('silk', 0xc42d38, { variance: 0.04 }),
  crimsonMid: paint('silk', 0x941e27, { variance: 0.05 }),
  crimsonDeep: paint('silk', 0x5e1118, { variance: 0.05 }),
  leatherMid: paint('fur', 0x52311c, { variance: 0.05 }),
  leatherDark: paint('fur', 0x331d10, { variance: 0.04 }),
  blondeLit: paint('fur', 0xf0cf6d, { variance: 0.04 }),
  blondeMid: paint('fur', 0xd1a441, { variance: 0.05 }),
  blondeDeep: paint('fur', 0x9c7224, { variance: 0.05 }),
  skinLit: paint('plaster', 0xebc2a4, { variance: 0.03 }),
  skinShade: paint('plaster', 0xc8997a, { variance: 0.03 }),
});

const DP_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.494, y: 0, z: -0.26 }),
  max: Object.freeze({ x: 0.494, y: 1.82, z: 0.26 }),
});

const DP_MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'shield_bash',
  intelligenceTier: 'High',
  idle: 'guard',
  strideHz: 0.9,
  sway: 0.035,
  lateral: 0.018,
  counter: 0.05,
  crestLag: 0.09,
  breathHz: 0.3,
  breath: 0.009,
  curiosity: 0.2,
  windup: 0.36,
  strike: 0.18,
  recovery: 0.38,
});

const DP_EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.12,
  moodTint: Object.freeze([0.22, 0.48, 0.95]),
});

const DP_EYE_SOCKETS = makeEyeSockets({
  eyeY: DP_EYE_Y,
  eyeZ: DP_EYE_Z,
  headPivotY: DP_HEAD_PIVOT_Y,
  vs: DP_VS,
  irisHex: '#2868e0',
  eyelidHex: '#bf9073',
});

const DP_SPECIES = Object.freeze({
  clade: 'human_dawn_paladin',
  archetype: 'humanoid_npc',
  intelligenceTier: 'High',
  dignityTier: 'QuestChampion',
});

export const DAWN_PALADIN_VARIANTS = Object.freeze([
  Object.freeze({
    id: 'paladin_dawn_crimson',
    look: Object.freeze({ form: 'dawn_crimson', polity: 'kingdom_morningstar' }),
    summaryZh: '破晓巡礼圣骑：白底绯边晨星战袍、银色凹槽半身甲、金翼护肩与猩红披风',
  }),
  Object.freeze({
    id: 'paladin_solar_navy',
    look: Object.freeze({ form: 'solar_navy', polity: 'kingdom_morningstar' }),
    summaryZh: '曦光守夜圣骑：象牙金纹战袍、深海蓝披风与古铜金翼肩甲',
  }),
]);

export function buildDawnPaladinVisual(ctx = {}) {
  const isNavy = ctx.look?.form === 'solar_navy';
  const cloakLit = isNavy ? paint('silk', 0x2a457c, { variance: 0.04 }) : DP_PAL.crimsonLit;
  const cloakMid = isNavy ? paint('silk', 0x1c2f59, { variance: 0.05 }) : DP_PAL.crimsonMid;
  const cloakDeep = isNavy ? paint('silk', 0x111d3a, { variance: 0.05 }) : DP_PAL.crimsonDeep;
  const wingLit = isNavy ? paint('metal', 0xe8bc76, { variance: 0.04 }) : DP_PAL.goldLit;
  const wingMid = isNavy ? paint('metal', 0xbf8c42, { variance: 0.05 }) : DP_PAL.goldMid;
  const hairLit = isNavy ? paint('fur', 0xdca752, { variance: 0.04 }) : DP_PAL.blondeLit;
  const hairMid = isNavy ? paint('fur', 0xb37f32, { variance: 0.05 }) : DP_PAL.blondeMid;

  return buildHeroNpcRig({
    id: DAWN_PALADIN_ID,
    voxelSizeMeters: DP_VS,
    ctx,
    motionProfile: DP_MOTION_PROFILE,
    materialKeys: DP_MATS,
    eyeSockets: DP_EYE_SOCKETS,
    speciesTaxonomy: DP_SPECIES,
    sculpt(part) {
      // 1. Torso: fluted silver half-plate, white-and-crimson tabard, gold dawn emblem, crimson cloak (4 draws)
      part('torso', 'root', [0, 31, 0], [-14, 12, -14], [15, 58, 12], 'iron', ({ box, ellipsoid, superellipsoid, capeSheet, rod }) => {
        // Fluted silver half-plate cuirass (broad heroic upper chest tapering to waist)
        superellipsoid(0.5, 46.5, 0.2, 8.8, 8.4, 5.7, 2.38, (x, y, z) => {
          const flute = Math.sin((x - 0.5) * 1.65) > 0.35;
          if (z >= 4.0) return flute ? DP_PAL.plateLit(x, y, z) : DP_PAL.plateMid(x, y, z);
          return z <= -3 ? DP_PAL.plateDark(x, y, z) : DP_PAL.plateMid(x, y, z);
        }, 'iron');
        superellipsoid(0.5, 36.8, 0.0, 7.2, 5.6, 5.0, 2.32, DP_PAL.plateMid, 'iron');
        superellipsoid(0.5, 29.8, 0.0, 7.6, 4.5, 5.2, 2.35, DP_PAL.plateDark, 'iron');

        // Sculpted steel gorget collar + inset internal torso neck stem (x in [-1,2], z in [-1,2])
        ellipsoid(0.5, 53.6, -0.1, 5.4, 1.7, 4.5, DP_PAL.plateLit, 'iron');
        box(-1, 51, -1, 2, 55, 2, DP_PAL.plateMid, 'iron');

        // Fluted hip tasset armor plates on left & right flanks
        for (const s of [-1, 1]) {
          const tx = s < 0 ? -8 : 7;
          box(tx, 21, -3, tx + 2, 31, 4, (x, y) => (
            y % 3 === 0 ? DP_PAL.plateDark(x, y, 0) : DP_PAL.plateLit(x, y, 0)
          ), 'iron');
          box(tx, 20, -3, tx + 2, 20, 4, wingMid, 'brass');
        }

        // Crisp white-and-crimson tabard draping front & back (y = 14..51)
        const tabardShade = (x, y, z) => {
          const ax = Math.abs(x - 0.5);
          const isEdge = ax >= 3.9 || y <= 15;
          const isGoldLine = Math.abs(ax - 3.1) < 0.55 || y === 16;
          if (isEdge) return cloakLit(x, y, z);
          if (isGoldLine) return wingLit(x, y, z);
          // Dawn cross / morningstar emblem centered on chest (y = 39..48)
          if (z > 0 && y >= 39 && y <= 48 && (ax <= 0.85 || (y >= 43 && y <= 44 && ax <= 2.9))) {
            return cloakLit(x, y, z);
          }
          // Lower hem heraldic diamond motif
          if (y >= 19 && y <= 27 && Math.abs(ax) + Math.abs(y - 23) <= 2.7) {
            return cloakLit(x, y, z);
          }
          return z > 0 ? DP_PAL.tabardWhite(x, y, z) : DP_PAL.tabardShade(x, y, z);
        };
        const tabardMat = (x, y, z) => {
          const ax = Math.abs(x - 0.5);
          return (Math.abs(ax - 3.1) < 0.55 || y === 16) ? 'brass' : 'fabric';
        };
        for (let y = 14; y <= 50; y += 1) {
          const flare = y < 32 ? ((32 - y) / 18) * 1.1 : 0;
          const hw = 4.6 + flare;
          const zF = y >= 40 ? 6 : y >= 31 ? 6 : Math.round(5.4 + flare * 0.9);
          const zB = y >= 31 ? -6 : Math.round(-5.4 - flare * 0.9);
          for (let x = Math.round(0.5 - hw); x <= Math.round(0.5 + hw); x += 1) {
            const colF = tabardShade(x, y, zF);
            const matF = tabardMat(x, y, zF);
            box(x, y, zF - 1, x, y, zF, colF, matF);
            if (y <= 32) {
              const colB = tabardShade(x, y, zB);
              const matB = tabardMat(x, y, zB);
              box(x, y, zB, x, y, zB + 1, colB, matB);
            }
          }
        }
        // Golden Morningstar sunburst boss gleaming on upper chest
        ellipsoid(0.5, 44.0, 6.7, 2.2, 2.2, 0.9, wingLit, 'brass');
        box(-2, 43, 6, 3, 45, 7, wingLit, 'brass');
        box(0, 41, 6, 1, 47, 7, wingMid, 'brass');

        // Flowing CRIMSON CLOAK with broad sculpted pleats and twin gold shoulder clasps
        capeSheet(54, 13, -5.6, 8.8, 12.2, (t) => 1.0 + 4.8 * t, 2, (x, y, z, t) => {
          const edge = Math.abs(x - 0.5) >= 7.8 + 3.0 * t;
          if (y <= 15) return wingLit(x, y, z);
          if (edge) return wingMid(x, y, z);
          return Math.sin((x - 0.5) * 0.78) > 0.2 ? cloakLit(x, y, z) : y < 24 ? cloakDeep(x, y, z) : cloakMid(x, y, z);
        }, 'fabric');
        // Solid anchor bridge across upper shoulders joining cloak flush to cuirass
        box(-8, 50, -6, 9, 54, 2, cloakMid, 'fabric');
        // Twin gleaming golden cloak-clasp medallions + chest chain
        for (const s of [-1, 1]) {
          ellipsoid(0.5 + s * 5.2, 51.5, 5.2, 1.8, 1.8, 1.2, wingLit, 'brass');
          rod([[0.5 + s * 5.2, 51.5, 5.0, 1.1], [0.5 + s * 6.4, 53.5, 1.0, 1.2], [0.5 + s * 5.4, 53.0, -5.2, 1.2]], wingMid, 'brass');
        }
        rod([[-4.5, 50.8, 5.8, 0.85], [0.5, 49.4, 6.4, 0.8], [5.5, 50.8, 5.8, 0.85]], wingLit, 'brass');

        // Heavy saddle-leather sword belt + bold diagonal baldric strap + forged golden buckle
        box(-8, 31, -6, 9, 34, 7, DP_PAL.leatherDark, 'fur');
        rod([[-6.0, 51.5, 4.9, 1.25], [1.4, 41.0, 6.7, 1.25], [7.8, 32.5, 4.8, 1.2]], DP_PAL.leatherMid, 'fur');
        box(-2, 31, 6, 3, 34, 7, (x, y) => (
          Math.abs(x - 0.5) <= 0.7 && (y === 32 || y === 33) ? DP_PAL.plateDark(x, y, 7) : wingLit(x, y, 7)
        ), 'brass');
        // Left-hip leather scabbard loop hanger
        box(-10, 25, -2, -8, 32, 2, DP_PAL.leatherMid, 'fur');
        box(-10, 27, -2, -8, 28, 3, wingMid, 'brass');
      });

      // 2. Head: sunlit blonde swept hair, noble face, golden dawn circlet & stern cobalt eyes (4 draws)
      part('head', 'torso', [0, DP_HEAD_PIVOT_Y, 0], [-10, 52, -10], [11, 72, 10], 'skin_living', ({ box, clearBox, ellipsoid, rod, symmetricEyes }) => {
        box(-2, 54, -2, 3, 58, 3, DP_PAL.skinShade, 'skin_living');
        ellipsoid(0.5, 61.5, 0.2, 5.0, 5.4, 4.9, (x, y, z) => (z >= 2.2 ? DP_PAL.skinLit(x, y, z) : DP_PAL.skinShade(x, y, z)), 'skin_living');
        box(-3, 57, 3, 4, 62, 5, DP_PAL.skinLit, 'skin_living');
        clearBox(-4, DP_EYE_Y, 6, 5, DP_EYE_Y + 1, 10);
        // Sculpted heroic nose & crisp stern jawline
        box(0, 58, 6, 1, 59, 6, DP_PAL.skinLit, 'skin_living');
        // Stern golden-blonde brows strictly at y = DP_EYE_Y + 2
        box(-3, DP_EYE_Y + 2, 5, -1, DP_EYE_Y + 2, 5, DP_PAL.blondeDeep, 'fur');
        box(2, DP_EYE_Y + 2, 5, 4, DP_EYE_Y + 2, 5, DP_PAL.blondeDeep, 'fur');

        // Sunlit layered blonde knightly hair sculpted roundly down to nape
        ellipsoid(0.5, 65.2, -0.6, 5.6, 3.9, 5.6, (x, y, z) => (
          y >= 67 || z >= 2 ? hairLit(x, y, z) : y <= 63 ? DP_PAL.blondeDeep(x, y, z) : hairMid(x, y, z)
        ), 'fur');
        ellipsoid(0.5, 61.2, -3.4, 5.4, 4.6, 3.2, (x, y) => (Math.sin(x * 0.9) > 0.2 ? hairLit(x, y, -4) : hairMid(x, y, -4)), 'fur');
        for (const s of [-1, 1]) {
          rod(
            [
              [0.5 + s * 4.8, 64.0, 1.5, 1.7],
              [0.5 + s * 5.2, 60.0, -0.6, 1.5],
              [0.5 + s * 4.8, 56.2, -2.2, 1.3],
            ],
            s > 0 ? hairLit : hairMid,
            'fur',
          );
        }
        // Flowing rear layered mane curling slightly above crimson cloak
        rod([[-2.0, 58.0, -5.2, 1.8], [-2.5, 54.0, -6.2, 1.4]], hairMid, 'fur');
        rod([[3.0, 58.0, -5.2, 1.8], [3.5, 54.0, -6.2, 1.4]], hairLit, 'fur');

        // Regal golden dawn circlet diadem with crisp raised solar peak (maxY = 69 aligned to LOD1)
        ellipsoid(0.5, 64.4, 0.2, 5.8, 0.95, 5.4, wingLit, 'brass');
        box(-1, 64, 5, 2, 67, 6, wingLit, 'brass');
        box(0, 67, 5, 1, 69, 6, DP_PAL.goldLit, 'brass');
        clearBox(-4, DP_EYE_Y, 6, 5, DP_EYE_Y + 1, 11);

        symmetricEyes(DP_EYE_Y, DP_EYE_Z, {
          irisHex: 0x2868e0,
          pupilHex: 0x0d1b40,
          glintHex: 0xf5fbff,
        });
      });

      // 3-4. Winged golden pauldrons + fluted silver half-plate arms & gauntlets (2 draws each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const px = s < 0 ? -10 : 11;
        const loX = s < 0 ? -20 : 6;
        const hiX = s < 0 ? -5 : 21;
        part(`arm_${side}`, 'torso', [px, 50, 0], [loX, 24, -8], [hiX, 62, 8], 'iron', ({ rod, ellipsoid, superellipsoid }) => {
          // Rolled silver rerebrace shoulder cup & internal bridge into torso
          superellipsoid(px + s * 1.1, 49.0, 0.2, 4.2, 4.4, 4.2, 2.5, DP_PAL.plateLit, 'iron');
          rod([[px - s * 1.8, 49.5, 0.0, 3.2], [px + s * 1.4, 48.0, 0.2, 3.0]], DP_PAL.plateMid, 'iron');
          // Articulated forearm, fluted couter elbow cop, and plated knight gauntlet
          rod(
            [
              [px + s * 2.1, 44.0, 0.4, 3.1],
              [px + s * 3.0, 35.0, 1.5, 2.8],
              [px + s * 3.4, 27.5, 2.6, 2.7],
            ],
            (x, y, z) => (y >= 34 && y <= 37 ? DP_PAL.plateLit(x, y, z) : z >= 1.2 ? DP_PAL.plateLit(x, y, z) : DP_PAL.plateMid(x, y, z)),
            'iron',
          );
          ellipsoid(px + s * 3.4, 26.8, 3.1, 2.5, 2.6, 2.5, DP_PAL.plateDark, 'iron');
          // Sculpted gold elbow & wrist cuff rings
          ellipsoid(px + s * 3.0, 35.5, 1.3, 3.3, 1.2, 3.2, wingMid, 'brass');
          ellipsoid(px + s * 3.4, 29.8, 2.4, 3.1, 1.1, 3.1, wingLit, 'brass');

          // Signature WINGED GOLDEN PAULDRONS (3 cascading feathered brass pinions soaring upward & back!)
          superellipsoid(px + s * 1.4, 51.0, 0.2, 4.8, 3.2, 4.8, 2.4, wingMid, 'brass');
          // Primary upper soaring wing pinion (outer tips aligned symmetrically at x=-18..19 for 0% LOD drift)
          rod(
            [
              [px + s * 2.2, 52.0, -0.5, 2.0, 2.2, 2.8],
              [px + s * 4.9, 55.8, -1.8, 1.8, 2.0, 2.2],
              [px + s * 6.9, 59.0, -3.2, 1.4, 1.7, 1.7],
            ],
            wingLit,
            'brass',
          );
          // Secondary mid wing pinion
          rod(
            [
              [px + s * 2.5, 50.8, -1.0, 1.8, 1.9, 2.4],
              [px + s * 5.2, 53.2, -2.8, 1.5, 1.7, 1.9],
              [px + s * 7.2, 55.0, -4.4, 1.2, 1.4, 1.5],
            ],
            wingMid,
            'brass',
          );
          // Tertiary lower wing pinion
          rod(
            [
              [px + s * 2.6, 49.5, -1.2, 1.6, 1.6, 2.1],
              [px + s * 5.0, 50.8, -3.2, 1.3, 1.3, 1.6],
              [px + s * 6.4, 51.5, -4.8, 1.0, 1.1, 1.2],
            ],
            DP_PAL.goldDeep,
            'brass',
          );
        });
      }

      // 5-6. Fluted silver plate greaves & grounded dark-iron sabatons y = 0..2 (1 draw each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const lx = s < 0 ? -4 : 5;
        const loX = s < 0 ? -10 : 1;
        const hiX = s < 0 ? 0 : 11;
        part(`leg_${side}`, 'torso', [lx, 26, 0], [loX, 0, -6], [hiX, 31, 10], 'iron', ({ rod, box, ellipsoid }) => {
          rod(
            [
              [lx, 28.0, 0.0, 3.6],
              [lx + s * 0.3, 15.5, 0.0, 3.4],
              [lx + s * 0.4, 4.0, 0.4, 3.3],
            ],
            (x, y, z) => (y >= 17 ? DP_PAL.plateDark(x, y, z) : z >= 1.5 ? DP_PAL.plateLit(x, y, z) : DP_PAL.plateMid(x, y, z)),
            'iron',
          );
          // Sculpted knee poleyn armor ridge
          ellipsoid(lx + s * 0.3, 15.8, 2.2, 2.8, 2.6, 2.4, DP_PAL.plateLit, 'iron');
          // Grounded flat-soled knight sabatons y = 0..2 (maxZ = 7 aligned cleanly to LOD1)
          box(lx - 3, 0, -4, lx + 3, 2, 4, DP_PAL.sabatonDark, 'iron');
          box(lx - 2, 0, 5, lx + 2, 2, 7, DP_PAL.plateMid, 'iron');
          box(lx - 2, 3, -3, lx + 2, 4, 4, DP_PAL.plateLit, 'iron');
        });
      }
    },
  });
}

export const DAWN_PALADIN_ENTRY = buildHeroEntry({
  id: DAWN_PALADIN_ID,
  name: '破晓巡礼圣骑',
  nameEn: 'Dawn Paladin Errant',
  lore: '晨星王国派往边疆驿道的游方圣骑士，白底绯红晨星战袍覆于凹槽银色半身甲之上，肩生鎏金羽翼护肩，身披猎猎红披风，眼神冷峻如湛蓝晴空。',
  biomeId: 'wildflower_meadow',
  polityId: 'kingdom_morningstar',
  profession: 'paladin',
  subBiomes: ['wildflower_meadow', 'golden_plains', 'heartland_roads', 'citadel_bastions'],
  tier: 4,
  sizeTier: 'heroic_humanoid_knight',
  role: 'dawn_paladin_errant',
  voxelSizeMeters: DP_VS,
  bounds: DP_BOUNDS,
  sharedMaterialKeys: DP_MATS,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'npc', 'adventurer', 'companion', 'paladin', 'hero', 'friendly', 'biped', 'kingdom_morningstar'],
  combatStats: {
    level: 8,
    maxHp: 132,
    ac: 18,
    speed: 8.0,
    abilities: { STR: 17, DEX: 12, CON: 16, INT: 11, WIS: 14, CHA: 16 },
    actions: ['dawn_smite', 'shield_bash'],
    xpReward: 480,
  },
  sockets: [
    { socketId: 'head', parentBoneId: 'head', position: { x: 0, y: 0.28, z: 0.14 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'hand_R', parentBoneId: 'arm_R', position: { x: 0.09, y: -0.60, z: 0.09 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'back_cloak', parentBoneId: 'torso', position: { x: 0, y: 0.45, z: -0.22 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
  ],
  motionProfile: DP_MOTION_PROFILE,
  eyeProfile: DP_EYE_PROFILE,
  eyeSockets: DP_EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#6b4e1e', eyelidHex: '#bf9073' },
    mouth: { bone: 'head', lipHex: '#a36854', backingHex: '#2e1812' },
    overlays: { eyeGlow01: 0.1, eyeGlowHex: '#2868e0' },
  },
  speciesTaxonomy: DP_SPECIES,
  variantMatrix: DAWN_PALADIN_VARIANTS,
  iconRecipeCfg: { azimuthDeg: 32, elevationDeg: 18, primary: 'iron', secondary: 'fabric', fixed: 'brass' },
  buildVisual: buildDawnPaladinVisual,
});

// ============================================================================
// 2. Silverwoods Elven Ranger (`concord_emerald_bough`, vs = 0.025m)
//    Moss-green hooded woodland mantle, pointed ears peeking cleanly,
//    silver-leaf leather chestguard, strapped quiver on back, tall forest boots,
//    bright emerald eyes.
//    Materials: ['fabric', 'fur', 'timber', 'feather', 'skin_living', 'eye_cornea'] (14 draws)
// ============================================================================

export const ELVEN_RANGER_ID = 'npc_adv_silverwoods_elven_ranger';
const ER_VS = 0.025;
const ER_MATS = Object.freeze(['fabric', 'fur', 'timber', 'feather', 'skin_living', 'eye_cornea']);
const ER_HEAD_PIVOT_Y = 55;
const ER_EYE_Y = 60;
const ER_EYE_Z = 4;

const ER_PAL = Object.freeze({
  mossLit: paint('silk', 0x4f7c4a, { variance: 0.04 }),
  mossMid: paint('silk', 0x355834, { variance: 0.05 }),
  mossDeep: paint('silk', 0x1f3820, { variance: 0.05 }),
  leafTrim: paint('silk', 0x7ab068, { variance: 0.04 }),
  guardLit: paint('fur', 0x5c422c, { variance: 0.04 }),
  guardMid: paint('fur', 0x3e2c1d, { variance: 0.05 }),
  guardDark: paint('fur', 0x261b12, { variance: 0.05 }),
  silverLeaf: paint('metal', 0xd8e6de, { variance: 0.03 }),
  silverShade: paint('metal', 0x9ab0a5, { variance: 0.04 }),
  bootForest: paint('fur', 0x3a4734, { variance: 0.05 }),
  bootSole: paint('fur', 0x241c15, { variance: 0.04 }),
  hairLit: paint('fur', 0x9e7144, { variance: 0.05 }),
  hairMid: paint('fur', 0x6e4a28, { variance: 0.05 }),
  hairDark: paint('fur', 0x422a14, { variance: 0.05 }),
  yewLit: paint('timber', 0xa87642, { variance: 0.04 }),
  yewMid: paint('timber', 0x754e28, { variance: 0.05 }),
  yewDark: paint('timber', 0x4a2f15, { variance: 0.05 }),
  fletchIvory: paint('silk', 0xf0ede2, { variance: 0.03 }),
  fletchGreen: paint('silk', 0x4cd478, { variance: 0.04 }),
  skinLit: paint('plaster', 0xf2d3ba, { variance: 0.03 }),
  skinShade: paint('plaster', 0xd4aa8c, { variance: 0.03 }),
});

const ER_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.375, y: 0, z: -0.225 }),
  max: Object.freeze({ x: 0.375, y: 1.8, z: 0.225 }),
});

const ER_MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'nimble_stab',
  intelligenceTier: 'High',
  idle: 'guard',
  strideHz: 1.06,
  sway: 0.032,
  lateral: 0.016,
  counter: 0.06,
  crestLag: 0.12,
  breathHz: 0.32,
  breath: 0.008,
  curiosity: 0.32,
  windup: 0.26,
  strike: 0.13,
  recovery: 0.28,
});

const ER_EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.22,
  moodTint: Object.freeze([0.16, 0.85, 0.44]),
});

const ER_EYE_SOCKETS = makeEyeSockets({
  eyeY: ER_EYE_Y,
  eyeZ: ER_EYE_Z,
  headPivotY: ER_HEAD_PIVOT_Y,
  vs: ER_VS,
  irisHex: '#20ca6a',
  eyelidHex: '#c9a185',
});

const ER_SPECIES = Object.freeze({
  clade: 'elf_silverwoods_ranger',
  archetype: 'humanoid_npc',
  intelligenceTier: 'High',
  dignityTier: 'PathfinderScout',
});

export const ELVEN_RANGER_VARIANTS = Object.freeze([
  Object.freeze({
    id: 'ranger_emerald_mantle',
    look: Object.freeze({ form: 'emerald_mantle', polity: 'concord_emerald_bough' }),
    summaryZh: '银木精灵游侠：苔绿兜帽披风、尖耳微露、银叶纹革胸甲、背负矢筒与翡翠双眸',
  }),
  Object.freeze({
    id: 'ranger_autumn_canopy',
    look: Object.freeze({ form: 'autumn_canopy', polity: 'concord_emerald_bough' }),
    summaryZh: '秋岚巡林精灵：深松褐红披风、赤桦皮胸甲、金羽箭尾与琥珀棕发',
  }),
]);

export function buildSilverwoodsElvenRangerVisual(ctx = {}) {
  const isAutumn = ctx.look?.form === 'autumn_canopy';
  const cloakLit = isAutumn ? paint('silk', 0x8f4e2c, { variance: 0.04 }) : ER_PAL.mossLit;
  const cloakMid = isAutumn ? paint('silk', 0x63351e, { variance: 0.05 }) : ER_PAL.mossMid;
  const cloakDeep = isAutumn ? paint('silk', 0x3b1f12, { variance: 0.05 }) : ER_PAL.mossDeep;
  const trimCol = isAutumn ? paint('silk', 0xc98a42, { variance: 0.04 }) : ER_PAL.leafTrim;
  const fletchAccent = isAutumn ? paint('silk', 0xf2ba49, { variance: 0.04 }) : ER_PAL.fletchGreen;

  return buildHeroNpcRig({
    id: ELVEN_RANGER_ID,
    voxelSizeMeters: ER_VS,
    ctx,
    motionProfile: ER_MOTION_PROFILE,
    materialKeys: ER_MATS,
    eyeSockets: ER_EYE_SOCKETS,
    speciesTaxonomy: ER_SPECIES,
    sculpt(part) {
      // 1. Torso: moss-green mantle, silver-leaf leather chestguard, strapped back quiver & feathered arrows (4 draws)
      part('torso', 'root', [0, 31, 0], [-14, 14, -14], [15, 63, 12], 'fabric', ({ box, ellipsoid, superellipsoid, capeSheet, rod }) => {
        // Lithe elven ranger tunic & lower split forest coat skirts
        superellipsoid(0.5, 46.2, 0.2, 7.6, 8.0, 4.9, 2.35, cloakMid, 'fabric');
        superellipsoid(0.5, 36.2, 0.0, 6.2, 5.4, 4.5, 2.3, cloakDeep, 'fabric');
        for (let y = 16; y <= 31; y += 1) {
          const t = (31 - y) / 15;
          const hw = 6.2 + 2.0 * t;
          const zF = Math.round(4.6 + 1.0 * t);
          const zB = Math.round(-4.6 - 1.1 * t);
          for (let x = Math.round(0.5 - hw); x <= Math.round(0.5 + hw); x += 1) {
            if (y <= 23 && Math.abs(x - 0.5) <= 0.7) continue;
            const rim = y === 16 || Math.abs(x - 0.5) >= hw - 0.8;
            box(x, y, zF - 1, x, y, zF, rim ? trimCol : cloakMid, 'fabric');
            box(x, y, zB, x, y, zB + 1, rim ? trimCol : cloakDeep, 'fabric');
          }
        }
        // Inset internal torso neck stem (x in [-1,2], z in [-1,2])
        box(-1, 50, -1, 2, 54, 2, cloakDeep, 'fabric');

        // Embossed SILVER-LEAF LEATHER CHESTGUARD with crisp symmetric winged-fern crest
        for (let y = 34; y <= 51; y += 1) {
          const t = (y - 34) / 17;
          const hw = 5.4 + 1.8 * t;
          for (let x = Math.round(0.5 - hw); x <= Math.round(0.5 + hw); x += 1) {
            const ax = Math.abs(x - 0.5);
            const isStem = y >= 37 && y <= 50 && ax <= 0.6;
            const isUpperFrond = y >= 45 && y <= 49 && Math.abs((y - 45) - (ax - 0.5)) <= 0.65 && ax <= 4.2;
            const isLowerFrond = y >= 40 && y <= 44 && Math.abs((y - 40) - (ax - 0.5)) <= 0.65 && ax <= 3.2;
            const isTrim = y === 50 && ax <= hw - 0.8;
            const isLeafVein = isStem || isUpperFrond || isLowerFrond || isTrim;
            const col = isLeafVein
              ? (isStem || ax <= 2.2 ? ER_PAL.silverLeaf : ER_PAL.silverShade)
              : ax >= hw - 0.9 ? ER_PAL.guardDark : y >= 46 ? ER_PAL.guardLit : ER_PAL.guardMid;
            box(x, y, 4, x, y, 6, col, 'fur');
            box(x, y, -5, x, y, -4, ER_PAL.guardMid, 'fur');
          }
        }
        // Flowing asymmetrical moss-green woodland shoulder mantle & back cloak
        capeSheet(53, 19, -5.0, 8.4, 10.6, (t) => 0.8 + 3.2 * t, 2, (x, y, z, t) => {
          const edge = Math.abs(x - 0.5) >= 7.2 + 2.2 * t || y <= 20;
          if (edge) return trimCol(x, y, z);
          return Math.sin((x - 0.5) * 0.85) > 0.2 ? cloakLit(x, y, z) : cloakDeep(x, y, z);
        }, 'fabric');
        // Draped woodland cowl mantle hugging collarbones
        ellipsoid(0.5, 52.5, -0.4, 8.2, 2.2, 5.6, (x, y, z) => (
          z >= 3.5 && Math.abs(x - 0.5) <= 2.2 ? trimCol(x, y, z) : cloakLit(x, y, z)
        ), 'fabric');
        // Silver-leaf mantle brooch right on left collarbone
        ellipsoid(-2.8, 51.0, 5.6, 1.5, 1.2, 0.9, ER_PAL.silverLeaf, 'fur');

        // Wide ranger leather belt & hip trail pouches
        box(-7, 31, -5, 8, 34, 6, ER_PAL.guardDark, 'fur');
        box(-2, 31, 6, 3, 34, 7, ER_PAL.silverLeaf, 'fur');
        ellipsoid(-6.2, 28.5, 4.4, 2.0, 2.3, 1.8, ER_PAL.guardLit, 'fur');
        ellipsoid(6.8, 28.5, 3.8, 1.9, 2.2, 1.7, ER_PAL.guardLit, 'fur');

        // Cross-chest diagonal leather quiver strap anchoring quiver solidly
        rod(
          [
            [6.2, 52.0, -5.5, 1.15],
            [5.8, 53.0, 2.5, 1.1],
            [0.5, 42.5, 6.2, 1.1],
            [-6.4, 32.5, 3.6, 1.15],
            [-5.0, 32.0, -5.8, 1.2],
          ],
          ER_PAL.guardDark,
          'fur',
        );

        // Signature STRAPPED YEW-WOOD QUIVER diagonal across upper back!
        rod(
          [
            [-4.6, 32.5, -6.4, 2.3, 2.2, 2.3],
            [0.4, 42.5, -7.2, 2.5, 2.4, 2.4],
            [5.2, 52.5, -7.4, 2.7, 2.5, 2.5],
          ],
          (x, y) => (y % 6 === 0 ? ER_PAL.yewDark(x, y, -7) : y >= 48 ? ER_PAL.yewLit(x, y, -7) : ER_PAL.yewMid(x, y, -7)),
          'timber',
        );
        // Solid anchor leather collar binding quiver squarely into back cloak
        box(-2, 39, -7, 3, 45, -4, ER_PAL.guardDark, 'fur');
        box(3, 50, -7, 7, 53, -4, ER_PAL.guardDark, 'fur');

        // Four proud arrow shafts + vivid feathered fletching tufts rising over right shoulder!
        for (const [ox, oz, tipY, useAccent] of [
          [4.2, -7.4, 60.5, false],
          [6.0, -7.0, 61.5, true],
          [5.4, -8.5, 59.5, false],
          [6.8, -8.2, 60.8, true],
        ]) {
          rod([[ox - 0.8, 52.0, oz, 0.75], [ox + 0.8, tipY - 2.0, oz, 0.75]], ER_PAL.yewLit, 'timber');
          rod(
            [[ox + 0.5, tipY - 2.5, oz, 1.15, 1.6, 1.15], [ox + 1.2, tipY + 0.5, oz, 1.25, 1.7, 1.25]],
            useAccent ? fletchAccent : ER_PAL.fletchIvory,
            'feather',
          );
        }
      });

      // 2. Head: pale elf face, pointed ears peeking cleanly outside hood, moss-green hood & emerald eyes (4 draws)
      part('head', 'torso', [0, ER_HEAD_PIVOT_Y, 0], [-12, 52, -10], [13, 73, 10], 'skin_living', ({ box, clearBox, ellipsoid, rod, symmetricEyes }) => {
        box(-2, 54, -2, 3, 58, 3, ER_PAL.skinShade, 'skin_living');
        ellipsoid(0.5, 61.2, 0.4, 4.7, 5.2, 4.7, (x, y, z) => (z >= 2.2 ? ER_PAL.skinLit(x, y, z) : ER_PAL.skinShade(x, y, z)), 'skin_living');
        box(-3, 57, 3, 4, 62, 5, ER_PAL.skinLit, 'skin_living');
        clearBox(-4, ER_EYE_Y, 6, 5, ER_EYE_Y + 1, 10);
        // Delicate elven nose & refined softly arched brows at y = ER_EYE_Y + 2
        box(0, 58, 6, 1, 59, 6, ER_PAL.skinLit, 'skin_living');
        box(-3, ER_EYE_Y + 2, 5, -1, ER_EYE_Y + 2, 5, ER_PAL.hairMid, 'fur');
        box(2, ER_EYE_Y + 2, 5, 4, ER_EYE_Y + 2, 5, ER_PAL.hairMid, 'fur');

        // Sculpted POINTED ELVEN EARS angling cleanly outward past hood rim!
        for (const s of [-1, 1]) {
          rod(
            [
              [0.5 + s * 4.4, 60.2, 1.0, 1.3],
              [0.5 + s * 7.2, 61.8, 0.5, 1.05],
              [0.5 + s * 9.5, 63.6, -0.3, 0.8],
            ],
            ER_PAL.skinLit,
            'skin_living',
          );
        }

        // Chestnut-auburn swept hair framing temples cleanly behind ears under hood opening
        box(-4, 63, 2, 5, 64, 4, ER_PAL.hairLit, 'fur');
        box(-5, 57, -5, 6, 63, -2, ER_PAL.hairDark, 'fur');
        for (const s of [-1, 1]) {
          rod([[0.5 + s * 4.1, 63.0, 1.4, 1.1], [0.5 + s * 4.2, 57.5, 1.2, 1.0]], ER_PAL.hairMid, 'fur');
        }

        // Iconic MOSS-GREEN HOODED WOODLAND MANTLE framing back & crown cleanly BEHIND pointed ears!
        ellipsoid(0.5, 65.5, -1.0, 5.8, 4.1, 5.8, (x, y, z) => (
          z >= 2.8 && y <= 65 ? trimCol(x, y, z) : y >= 66 ? cloakLit(x, y, z) : cloakMid(x, y, z)
        ), 'fabric');
        // Hood peak sweeping gracefully backward (maxY = 71 aligned cleanly to LOD1)
        rod(
          [
            [0.5, 66.8, -1.5, 4.6, 3.2, 4.6],
            [0.5, 69.0, -4.4, 3.2, 2.5, 3.4],
            [0.5, 67.2, -7.2, 1.8, 1.8, 2.2],
            [0.5, 64.5, -8.8, 1.1, 1.2, 1.2],
          ],
          cloakMid,
          'fabric',
        );
        // Back & side hood walls staying behind z <= -1 at ear height so pointed ears pop cleanly!
        box(-5, 56, -6, 6, 64, -2, cloakDeep, 'fabric');
        clearBox(-4, ER_EYE_Y, 6, 5, ER_EYE_Y + 1, 11);

        symmetricEyes(ER_EYE_Y, ER_EYE_Z, {
          irisHex: 0x20ca6a,
          pupilHex: 0x092916,
          glintHex: 0xf4fff7,
        });
      });

      // 3-4. Moss-green rolled sleeves + dark-forest leather archer vambraces & gloved hands (2 draws each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const px = s < 0 ? -9 : 10;
        const loX = s < 0 ? -18 : 6;
        const hiX = s < 0 ? -5 : 19;
        part(`arm_${side}`, 'torso', [px, 50, 0], [loX, 24, -6], [hiX, 57, 8], 'fabric', ({ rod, ellipsoid, superellipsoid }) => {
          superellipsoid(px + s * 0.9, 49.0, 0.2, 3.6, 4.0, 3.6, 2.5, cloakLit, 'fabric');
          rod([[px - s * 1.5, 49.5, 0.0, 3.0], [px + s * 1.4, 48.0, 0.2, 2.8]], cloakMid, 'fabric');
          rod(
            [
              [px + s * 1.9, 44.5, 0.4, 2.8],
              [px + s * 2.6, 37.5, 1.2, 2.5],
            ],
            cloakMid,
            'fabric',
          );
          // Laced dark-forest leather archer bracer + gloved hand
          rod(
            [
              [px + s * 2.7, 36.8, 1.4, 2.7],
              [px + s * 3.1, 28.5, 2.4, 2.5],
            ],
            (x, y) => (y % 4 === 0 ? ER_PAL.silverShade(x, y, 2) : ER_PAL.guardMid(x, y, 2)),
            'fur',
          );
          ellipsoid(px + s * 3.2, 27.2, 2.9, 2.2, 2.3, 2.2, ER_PAL.guardDark, 'fur');
        });
      }

      // 5-6. Dark forest hose & tall cuffed woodland ranger boots grounded y = 0..2 (1 draw each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const lx = s < 0 ? -4 : 5;
        const loX = s < 0 ? -10 : 1;
        const hiX = s < 0 ? 0 : 11;
        part(`leg_${side}`, 'torso', [lx, 26, 0], [loX, 0, -6], [hiX, 31, 10], 'fur', ({ rod, box, ellipsoid }) => {
          rod(
            [
              [lx, 28.0, 0.0, 3.3],
              [lx + s * 0.3, 16.0, 0.0, 3.1],
              [lx + s * 0.4, 4.0, 0.4, 3.1],
            ],
            (x, y, z) => (y >= 17 ? ER_PAL.bootForest(x, y, z) : ER_PAL.guardMid(x, y, z)),
            'fur',
          );
          // Tall turned-down forest boot cuff near knee
          ellipsoid(lx + s * 0.3, 16.5, 0.2, 3.7, 1.8, 3.7, ER_PAL.guardLit, 'fur');
          box(lx - 3, 0, -4, lx + 3, 2, 4, ER_PAL.bootSole, 'fur');
          box(lx - 2, 0, 5, lx + 2, 2, 7, ER_PAL.guardMid, 'fur');
          box(lx - 2, 3, -3, lx + 2, 4, 4, ER_PAL.guardLit, 'fur');
        });
      }
    },
  });
}

export const ELVEN_RANGER_ENTRY = buildHeroEntry({
  id: ELVEN_RANGER_ID,
  name: '银木精灵游侠',
  nameEn: 'Silverwoods Elven Ranger',
  lore: '翡翠之盟派遣的银木巡林客，身披苔绿兜帽披风，尖长精灵耳自帽沿灵动探出，银叶压纹皮胸甲斜缚背负羽箭筒，目光如翠绿林光般敏锐。',
  biomeId: 'whispering_forest',
  polityId: 'concord_emerald_bough',
  profession: 'ranger',
  subBiomes: ['whispering_forest', 'silverwoods', 'emerald_canopy', 'border_trails'],
  tier: 3,
  sizeTier: 'lithe_humanoid_ranger',
  role: 'silverwoods_elven_ranger',
  voxelSizeMeters: ER_VS,
  bounds: ER_BOUNDS,
  sharedMaterialKeys: ER_MATS,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'npc', 'adventurer', 'companion', 'ranger', 'elf', 'hero', 'friendly', 'biped', 'concord_emerald_bough'],
  combatStats: {
    level: 7,
    maxHp: 94,
    ac: 16,
    speed: 10.5,
    abilities: { STR: 12, DEX: 19, CON: 13, INT: 13, WIS: 16, CHA: 13 },
    actions: ['longbow_volley', 'twin_dagger_flurry'],
    xpReward: 420,
  },
  sockets: [
    { socketId: 'head', parentBoneId: 'head', position: { x: 0, y: 0.27, z: 0.14 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'hand_R', parentBoneId: 'arm_R', position: { x: 0.085, y: -0.58, z: 0.08 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'back_quiver', parentBoneId: 'torso', position: { x: 0.12, y: 0.52, z: -0.19 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
  ],
  motionProfile: ER_MOTION_PROFILE,
  eyeProfile: ER_EYE_PROFILE,
  eyeSockets: ER_EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#3c2512', eyelidHex: '#c9a185' },
    mouth: { bone: 'head', lipHex: '#b37563', backingHex: '#2f1913' },
    overlays: { eyeGlow01: 0.18, eyeGlowHex: '#20ca6a' },
  },
  speciesTaxonomy: ER_SPECIES,
  variantMatrix: ELVEN_RANGER_VARIANTS,
  iconRecipeCfg: { azimuthDeg: 32, elevationDeg: 18, primary: 'fabric', secondary: 'fur', fixed: 'timber' },
  buildVisual: buildSilverwoodsElvenRangerVisual,
});

// ============================================================================
// 3. Copperanvil Dwarven Runesmith (`commonwealth_copperanvil`, vs = 0.024m)
//    Stocky broad-shouldered proportion, double-braided auburn beard with bronze
//    rings, heavy leather forge-harness over bronze scale-shirt, glowing amber
//    chest rune (`emissive_rune`), soot-dark forge gauntlets.
//    Materials: ['brass', 'fur', 'iron', 'emissive_rune', 'skin_living', 'eye_cornea'] (14 draws)
// ============================================================================

export const DWARVEN_RUNESMITH_ID = 'npc_adv_copperanvil_dwarven_runesmith';
const DR_VS = 0.024;
const DR_MATS = Object.freeze(['brass', 'fur', 'iron', 'emissive_rune', 'skin_living', 'eye_cornea']);
const DR_HEAD_PIVOT_Y = 44;
const DR_EYE_Y = 48;
const DR_EYE_Z = 4;

const DR_PAL = Object.freeze({
  bronzeLit: paint('metal', 0xdf9f54, { variance: 0.04 }),
  bronzeMid: paint('metal', 0xb37432, { variance: 0.05 }),
  bronzeDeep: paint('metal', 0x7a4a1a, { variance: 0.05 }),
  ringGold: paint('metal', 0xf2c662, { variance: 0.04 }),
  harnessLit: paint('fur', 0x6e4326, { variance: 0.05 }),
  harnessMid: paint('fur', 0x4b2c18, { variance: 0.05 }),
  harnessDark: paint('fur', 0x2e1a0e, { variance: 0.04 }),
  sootDark: paint('fur', 0x292423, { variance: 0.05 }),
  sootMid: paint('fur', 0x423a38, { variance: 0.05 }),
  auburnLit: paint('fur', 0xc45827, { variance: 0.05 }),
  auburnMid: paint('fur', 0x913b16, { variance: 0.05 }),
  auburnDeep: paint('fur', 0x5c220c, { variance: 0.05 }),
  ironLit: paint('metal', 0x8e99a6, { variance: 0.05 }),
  ironDark: paint('metal', 0x3b414a, { variance: 0.05 }),
  runeCore: 0xfff6cf,
  runeMid: 0xffaa24,
  runeEdge: 0xc94e06,
  skinLit: paint('plaster', 0xde9e7c, { variance: 0.04 }),
  skinShade: paint('plaster', 0xb87a5b, { variance: 0.04 }),
});

const DR_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.456, y: 0, z: -0.192 }),
  max: Object.freeze({ x: 0.456, y: 1.392, z: 0.192 }),
});

const DR_MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'club_overhead',
  intelligenceTier: 'High',
  idle: 'guard',
  strideHz: 0.86,
  sway: 0.042,
  lateral: 0.025,
  counter: 0.04,
  crestLag: 0.07,
  breathHz: 0.28,
  breath: 0.011,
  curiosity: 0.18,
  windup: 0.5,
  strike: 0.22,
  recovery: 0.52,
});

const DR_EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.28,
  moodTint: Object.freeze([0.96, 0.65, 0.18]),
});

const DR_EYE_SOCKETS = makeEyeSockets({
  eyeY: DR_EYE_Y,
  eyeZ: DR_EYE_Z,
  headPivotY: DR_HEAD_PIVOT_Y,
  vs: DR_VS,
  irisHex: '#f2a024',
  eyelidHex: '#b37657',
});

const DR_SPECIES = Object.freeze({
  clade: 'dwarf_copperanvil_runesmith',
  archetype: 'humanoid_npc',
  intelligenceTier: 'High',
  dignityTier: 'RuneforgeMaster',
});

export const DWARVEN_RUNESMITH_VARIANTS = Object.freeze([
  Object.freeze({
    id: 'runesmith_copper_amber',
    look: Object.freeze({ form: 'copper_amber', polity: 'commonwealth_copperanvil' }),
    summaryZh: '铜砧矮人符文匠：青铜鳞甲衬衫、重革锻造背带、铜环双编赤棕长须与琥珀发光胸符',
  }),
  Object.freeze({
    id: 'runesmith_gunmetal_cyan',
    look: Object.freeze({ form: 'gunmetal_cyan', polity: 'commonwealth_copperanvil' }),
    summaryZh: '玄铜霜火符匠：暗铜鳞甲、炭棕革具、烈铜双须与青蓝发光符文核',
  }),
]);

export function buildCopperanvilDwarvenRunesmithVisual(ctx = {}) {
  const isCyan = ctx.look?.form === 'gunmetal_cyan';
  const scaleLit = isCyan ? paint('metal', 0x998e7c, { variance: 0.04 }) : DR_PAL.bronzeLit;
  const scaleMid = isCyan ? paint('metal', 0x6b6254, { variance: 0.05 }) : DR_PAL.bronzeMid;
  const scaleDeep = isCyan ? paint('metal', 0x453e35, { variance: 0.05 }) : DR_PAL.bronzeDeep;
  const runeCore = isCyan ? 0xe0ffff : DR_PAL.runeCore;
  const runeMid = isCyan ? 0x3ad4ff : DR_PAL.runeMid;
  const runeEdge = isCyan ? 0x0e6fb5 : DR_PAL.runeEdge;

  return buildHeroNpcRig({
    id: DWARVEN_RUNESMITH_ID,
    voxelSizeMeters: DR_VS,
    ctx,
    motionProfile: DR_MOTION_PROFILE,
    materialKeys: DR_MATS,
    eyeSockets: DR_EYE_SOCKETS,
    speciesTaxonomy: DR_SPECIES,
    sculpt(part) {
      // 1. Torso: stocky barrel chest, bronze scale-shirt, heavy leather forge-harness, glowing amber chest rune (4 draws)
      part('torso', 'root', [0, 22, 0], [-14, 12, -12], [15, 46, 12], 'brass', ({ box, ellipsoid, superellipsoid, rod }) => {
        const scalePattern = (x, y, z) => {
          const row = Math.floor(y / 2);
          const off = (row % 2) * 1.5;
          const cell = Math.abs(((x + off) % 3) - 1.5);
          if (y % 2 === 0 && cell < 0.7) return scaleDeep(x, y, z);
          return z >= 3 ? scaleLit(x, y, z) : z <= -3 ? scaleDeep(x, y, z) : scaleMid(x, y, z);
        };
        // Extra-wide stocky barrel dwarven chest & core
        superellipsoid(0.5, 34.5, 0.2, 10.6, 8.2, 6.4, 2.4, scalePattern, 'brass');
        superellipsoid(0.5, 24.5, 0.0, 9.4, 5.2, 5.8, 2.35, scalePattern, 'brass');

        // Thick bronze collar + inset internal torso neck stem (x in [-1,2], z in [-1,2])
        ellipsoid(0.5, 41.8, -0.1, 6.2, 1.5, 5.0, scaleLit, 'brass');
        box(-1, 39, -1, 2, 43, 2, scaleMid, 'brass');

        // Heavy LEATHER FORGE-HARNESS cross-straps + apron waist skirt (y = 14..24)
        for (let y = 13; y <= 24; y += 1) {
          const t = (24 - y) / 11;
          const hw = 9.0 + 1.5 * t;
          const zF = Math.round(5.8 + 0.8 * t);
          const zB = Math.round(-5.6 - 0.8 * t);
          for (let x = Math.round(0.5 - hw); x <= Math.round(0.5 + hw); x += 1) {
            const rim = y === 13 || Math.abs(x - 0.5) >= hw - 1.0;
            const col = rim ? DR_PAL.harnessDark : y >= 21 ? DR_PAL.harnessLit : DR_PAL.harnessMid;
            box(x, y, zF - 1, x, y, zF, col, 'fur');
            box(x, y, zB, x, y, zB + 1, DR_PAL.harnessDark, 'fur');
          }
          for (const s of [-1, 1]) {
            const fx = s < 0 ? Math.round(0.5 - hw) : Math.round(0.5 + hw);
            box(fx - (s < 0 ? 0 : 1), y, zB + 1, fx + (s < 0 ? 1 : 0), y, zF - 1, DR_PAL.harnessMid, 'fur');
          }
        }
        // Heavy crossed leather harness straps framing the glowing center rune clearly
        for (const s of [-1, 1]) {
          rod(
            [
              [0.5 + s * 6.8, 41.2, 3.8, 1.6],
              [0.5 + s * 6.6, 33.5, 6.4, 1.55],
              [0.5 + s * 5.2, 23.0, 6.2, 1.5],
            ],
            DR_PAL.harnessLit,
            'fur',
          );
          rod(
            [
              [0.5 + s * 6.8, 41.2, 2.2, 1.6],
              [0.5 + s * 6.6, 40.2, -3.5, 1.6],
              [0.5 - s * 4.8, 23.5, -6.2, 1.5],
            ],
            DR_PAL.harnessDark,
            'fur',
          );
          // Iron rivet studs securing harness shoulders
          box(s < 0 ? -7 : 6, 39, 5, s < 0 ? -6 : 7, 40, 7, DR_PAL.ironLit, 'iron');
        }
        // Wide studded leather belt + heavy iron forge-plate buckle (maxZ = 7 aligned to LOD1)
        box(-10, 21, -6, 11, 24, 7, DR_PAL.harnessDark, 'fur');
        box(-3, 21, 6, 4, 24, 7, DR_PAL.ironLit, 'iron');
        box(-1, 22, 6, 2, 23, 7, scaleLit, 'brass');
        // Forged iron rear belt-ring, harness rivet plates & forge hammer holster block (minZ = -8 aligned to LOD1)
        ellipsoid(0.5, 32.0, -6.9, 2.7, 2.7, 1.3, DR_PAL.ironLit, 'iron');
        box(-2, 16, -7, 3, 20, -6, DR_PAL.ironMid, 'iron');
        box(-1, 17, -8, 2, 19, -7, DR_PAL.ironLit, 'iron');
        box(-8, 17, -7, -6, 19, -5, scaleMid, 'brass');
        box(7, 17, -7, 9, 19, -5, scaleMid, 'brass');
        box(-11, 18, -3, -9, 24, 2, DR_PAL.ironDark, 'iron');
        box(-12, 16, -2, -9, 20, 3, DR_PAL.ironLit, 'iron');

        // Signature GLOWING AMBER CHEST RUNE diamond sigil in raised bronze bezel (y = 30..38, z = 5..7)
        box(-2, 30, 5, 3, 38, 6, DR_PAL.ringGold, 'brass');
        ellipsoid(0.5, 34.0, 6.0, 3.6, 3.9, 1.0, scaleMid, 'brass');
        box(-1, 31, 5, 2, 37, 7, (x, y, z) => {
          const d = Math.abs(x - 0.5) * 1.1 + Math.abs(y - 34.0) * 0.8;
          if (d <= 1.4 && z >= 6) return runeCore;
          if (d <= 2.55) return runeMid;
          return runeEdge;
        }, 'emissive_rune');
        // Four tiny forged corner prongs clamping the glowing rune crystal
        for (const [cx, cy] of [[-2, 31], [3, 31], [-2, 37], [3, 37]]) {
          box(cx, cy, 6, cx, cy, 7, DR_PAL.ironLit, 'iron');
        }
      });

      // 2. Head: stocky weathered face, double-braided auburn beard w/ bronze rings, brow band & amber eyes (4 draws)
      part('head', 'torso', [0, DR_HEAD_PIVOT_Y, 0], [-10, 28, -10], [11, 59, 10], 'skin_living', ({ box, clearBox, ellipsoid, rod, symmetricEyes }) => {
        box(-2, 42, -2, 3, 46, 3, DR_PAL.skinShade, 'skin_living');
        ellipsoid(0.5, 49.5, 0.2, 5.4, 5.4, 5.1, (x, y, z) => (z >= 2.2 ? DR_PAL.skinLit(x, y, z) : DR_PAL.skinShade(x, y, z)), 'skin_living');
        box(-3, 45, 3, 4, 50, 5, DR_PAL.skinLit, 'skin_living');
        clearBox(-4, DR_EYE_Y, 6, 5, DR_EYE_Y + 1, 10);
        // Proud broad dwarven nose below eyes
        box(0, 46, 6, 1, 47, 7, DR_PAL.skinLit, 'skin_living');
        // Bushy auburn dwarven eyebrows strictly at y = DR_EYE_Y + 2
        box(-4, DR_EYE_Y + 2, 5, -1, DR_EYE_Y + 2, 6, DR_PAL.auburnLit, 'fur');
        box(2, DR_EYE_Y + 2, 5, 5, DR_EYE_Y + 2, 6, DR_PAL.auburnLit, 'fur');

        // Thick windswept auburn crown hair & smooth rounded dome
        ellipsoid(0.5, 53.4, -0.5, 5.9, 3.8, 5.8, (x, y, z) => (
          y >= 55 ? DR_PAL.auburnLit(x, y, z) : DR_PAL.auburnMid(x, y, z)
        ), 'fur');
        ellipsoid(0.5, 48.8, -3.5, 5.5, 4.4, 3.1, DR_PAL.auburnDeep, 'fur');
        // Gleaming bronze rune brow-band across forehead
        ellipsoid(0.5, 52.0, 0.2, 6.0, 1.1, 5.7, DR_PAL.ringGold, 'brass');
        box(-1, 51, 5, 2, 53, 6, scaleLit, 'brass');

        // Signature DOUBLE-BRAIDED AUBURN BEARD splitting sharply from the chin around the amber chest rune!
        box(-4, 45, 4, 5, 45, 6, DR_PAL.auburnLit, 'fur');
        for (const s of [-1, 1]) {
          // Separate notched jaw beard cheeks so twin-braid V-split reads immediately at chin
          box(s < 0 ? -5 : 2, 43, 1, s < 0 ? -1 : 6, 46, 5, DR_PAL.auburnMid, 'fur');
          const bx = 0.5 + s * 4.5;
          rod(
            [
              [bx, 44.0, 4.6, 2.1, 1.9, 1.8],
              [bx + s * 0.6, 38.5, 5.5, 1.85, 1.75, 1.7],
              [bx + s * 0.8, 32.5, 5.8, 1.6, 1.6, 1.5],
              [bx + s * 0.5, 29.8, 5.4, 1.3, 1.3, 1.3],
            ],
            (x, y) => (Math.sin(y * 1.4 + s * 0.7) > 0.2 ? DR_PAL.auburnLit(x, y, 6) : DR_PAL.auburnDeep(x, y, 6)),
            'fur',
          );
          // Twin heavy gleaming BRONZE BEARD RINGS clamping each twin braid (maxZ = 7 aligned to LOD1)
          const rx0 = Math.round(bx + s * 0.6) - 2;
          const rx1 = Math.round(bx + s * 0.6) + 2;
          box(rx0, 39, 4, rx1, 40, 7, DR_PAL.ringGold, 'brass');
          box(rx0, 34, 4, rx1, 35, 7, scaleLit, 'brass');
        }
        clearBox(-4, DR_EYE_Y, 6, 5, DR_EYE_Y + 1, 11);

        symmetricEyes(DR_EYE_Y, DR_EYE_Z, {
          irisHex: 0xf2a024,
          pupilHex: 0x331b04,
          glintHex: 0xfffce8,
        });
      });

      // 3-4. Bronze scale shoulder caps + thick soot-dark forge gauntlets (2 draws each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const px = s < 0 ? -12 : 13;
        const loX = s < 0 ? -20 : 7;
        const hiX = s < 0 ? -6 : 21;
        part(`arm_${side}`, 'torso', [px, 38, 0], [loX, 16, -6], [hiX, 45, 8], 'brass', ({ rod, ellipsoid, superellipsoid }) => {
          superellipsoid(px + s * 0.8, 37.5, 0.2, 4.4, 4.4, 4.3, 2.5, scaleLit, 'brass');
          rod([[px - s * 2.2, 37.5, 0.0, 3.6], [px + s * 1.4, 36.2, 0.2, 3.2]], scaleMid, 'brass');
          rod(
            [
              [px + s * 1.9, 33.5, 0.4, 3.4],
              [px + s * 2.6, 29.0, 0.9, 3.2],
            ],
            scaleMid,
            'brass',
          );
          // Heavy soot-dark dwarven forge gauntlets & clenched broad fists
          rod(
            [
              [px + s * 2.7, 29.0, 1.1, 3.5],
              [px + s * 3.1, 21.5, 2.4, 3.3],
            ],
            (x, y, z) => (hash3(x, y, z, 29) > 0.68 ? DR_PAL.sootMid(x, y, z) : DR_PAL.sootDark(x, y, z)),
            'fur',
          );
          ellipsoid(px + s * 3.1, 19.8, 3.0, 3.0, 2.9, 3.0, DR_PAL.sootDark, 'fur');
        });
      }

      // 5-6. Short stout dwarven legs & heavy flat forge boots grounded y = 0..2 (1 draw each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const lx = s < 0 ? -5 : 6;
        const loX = s < 0 ? -11 : 1;
        const hiX = s < 0 ? 0 : 12;
        part(`leg_${side}`, 'torso', [lx, 18, 0], [loX, 0, -6], [hiX, 23, 10], 'fur', ({ rod, box, ellipsoid }) => {
          rod(
            [
              [lx, 20.0, 0.0, 4.1],
              [lx + s * 0.2, 11.0, 0.0, 3.9],
              [lx + s * 0.3, 4.0, 0.3, 3.9],
            ],
            (x, y, z) => (y >= 10 ? DR_PAL.sootMid(x, y, z) : DR_PAL.harnessDark(x, y, z)),
            'fur',
          );
          ellipsoid(lx + s * 0.2, 9.8, 0.2, 4.3, 1.5, 4.3, DR_PAL.harnessLit, 'fur');
          box(lx - 4, 0, -4, lx + 4, 2, 4, DR_PAL.sootDark, 'fur');
          box(lx - 3, 0, 5, lx + 3, 2, 7, DR_PAL.sootMid, 'fur');
          box(lx - 3, 3, -3, lx + 3, 4, 4, DR_PAL.harnessDark, 'fur');
        });
      }
    },
  });
}

export const DWARVEN_RUNESMITH_ENTRY = buildHeroEntry({
  id: DWARVEN_RUNESMITH_ID,
  name: '铜砧矮人符文匠',
  nameEn: 'Copperanvil Dwarven Runesmith',
  lore: '来自铜砧联邦山腹锻炉的矮人行旅符匠，肩宽体壮，青铜鳞甲外覆重革背带，赤棕双编长须以铜环束于胸前，刚好映衬胸口熠熠发光的琥珀符文。',
  biomeId: 'amber_canyon_badlands',
  polityId: 'commonwealth_copperanvil',
  profession: 'runesmith',
  subBiomes: ['amber_canyon_badlands', 'copperanvil_delves', 'forge_halls', 'mountain_roads'],
  tier: 4,
  sizeTier: 'stocky_dwarf_hero',
  role: 'copperanvil_dwarven_runesmith',
  voxelSizeMeters: DR_VS,
  bounds: DR_BOUNDS,
  sharedMaterialKeys: DR_MATS,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'npc', 'adventurer', 'companion', 'runesmith', 'dwarf', 'hero', 'friendly', 'biped', 'commonwealth_copperanvil'],
  combatStats: {
    level: 8,
    maxHp: 126,
    ac: 17,
    speed: 6.5,
    abilities: { STR: 18, DEX: 10, CON: 18, INT: 15, WIS: 13, CHA: 11 },
    actions: ['runeforge_hammer', 'ember_ward'],
    xpReward: 460,
  },
  sockets: [
    { socketId: 'head', parentBoneId: 'head', position: { x: 0, y: 0.22, z: 0.14 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'chest_rune', parentBoneId: 'torso', position: { x: 0.01, y: 0.29, z: 0.18 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'hand_R', parentBoneId: 'arm_R', position: { x: 0.08, y: -0.44, z: 0.08 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
  ],
  motionProfile: DR_MOTION_PROFILE,
  eyeProfile: DR_EYE_PROFILE,
  eyeSockets: DR_EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#4f1e0a', eyelidHex: '#b37657' },
    mouth: { bone: 'head', lipHex: '#94533e', backingHex: '#2e150e' },
    overlays: { eyeGlow01: 0.22, eyeGlowHex: '#f2a024' },
  },
  speciesTaxonomy: DR_SPECIES,
  variantMatrix: DWARVEN_RUNESMITH_VARIANTS,
  iconRecipeCfg: { azimuthDeg: 32, elevationDeg: 18, primary: 'brass', secondary: 'fur', fixed: 'emissive_rune' },
  buildVisual: buildCopperanvilDwarvenRunesmithVisual,
});
