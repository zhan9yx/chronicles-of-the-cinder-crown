/**
 * @file src/content/packs/fauna/regional_outlaws_raiders_and_bounty_captains/outlawsA.js
 * Three articulated regional outlaw captains and bounty targets (vs = 0.025m..0.026m):
 *   1. `npc_out_meadow_highwayman_captain` (`wildflower_meadow`, `kingdom_morningstar`, rarityTier 3, vs = 0.025m)
 *   2. `npc_out_alpine_frost_reaver_raider` (`alpine_frost_ridge`, `marches_ironthorn`, rarityTier 3, vs = 0.026m)
 *   3. `npc_out_sunspire_dune_corsair_scourge` (`amber_canyon_badlands`, `sunspire_sultanate`, rarityTier 3, vs = 0.025m)
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  buildOutlawEntry,
  buildOutlawNpcRig,
  hash3,
  makeEyeSockets,
} from './outlawRigKit.js';

// ============================================================================
// 1. Meadow Highwayman Captain (`wildflower_meadow`, `kingdom_morningstar`, vs = 0.025m)
//    Wide-brimmed crimson-plumed highwayman duelist wearing dark leather
//    half-mask, swept velvet cloak, crossed bandolier straps, and stolen
//    golden signet clasp (`emissive_rune`).
//    Materials: ['fabric', 'fur', 'brass', 'feather', 'emissive_rune', 'skin_living', 'eye_cornea']
//    Draws: torso(4) + head(4) + arm_L(2) + arm_R(2) + leg_L(1) + leg_R(1) = 14
// ============================================================================

export const HIGHWAYMAN_CAPTAIN_ID = 'npc_out_meadow_highwayman_captain';
const HC_VS = 0.025;
const HC_MATS = Object.freeze(['fabric', 'fur', 'brass', 'feather', 'emissive_rune', 'skin_living', 'eye_cornea']);
const HC_HEAD_PIVOT_Y = 55;
const HC_EYE_Y = 60;
const HC_EYE_Z = 4;

const HC_PAL = Object.freeze({
  coatLit: paint('plaster', 0x3b2c3d, { variance: 0.04 }),
  coatMid: paint('plaster', 0x281e2a, { variance: 0.04 }),
  coatDeep: paint('plaster', 0x17111a, { variance: 0.05 }),
  velvetLit: paint('silk', 0x992434, { variance: 0.04 }),
  velvetMid: paint('silk', 0x701622, { variance: 0.04 }),
  velvetDeep: paint('silk', 0x450d15, { variance: 0.05 }),
  leatherLit: paint('fur', 0x5c3a22, { variance: 0.04 }),
  leatherMid: paint('fur', 0x3e2515, { variance: 0.04 }),
  leatherDark: paint('fur', 0x24160e, { variance: 0.04 }),
  maskDark: paint('fur', 0x1b1920, { variance: 0.03 }),
  plumeLit: paint('silk', 0xe83b4b, { variance: 0.04 }),
  plumeMid: paint('silk', 0xb81f2f, { variance: 0.04 }),
  plumeTip: paint('silk', 0xff8c7d, { variance: 0.03 }),
  goldLit: paint('metal', 0xf5c951, { variance: 0.03 }),
  goldMid: paint('metal', 0xc9942a, { variance: 0.04 }),
  goldDeep: paint('metal', 0x805a14, { variance: 0.05 }),
  skinLit: paint('plaster', 0xdba988, { variance: 0.03 }),
  skinShade: paint('plaster', 0xb38262, { variance: 0.04 }),
  signetCore: 0xfff8cf,
  signetMid: 0xffc633,
  signetEdge: 0xc97b0a,
});

const HC_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.375, y: 0, z: -0.350 }),
  max: Object.freeze({ x: 0.375, y: 1.800, z: 0.250 }),
});

const HC_MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'nimble_stab',
  intelligenceTier: 'High',
  idle: 'guard',
  strideHz: 0.96,
  sway: 0.032,
  lateral: 0.016,
  counter: 0.052,
  crestLag: 0.11,
  breathHz: 0.28,
  breath: 0.008,
  curiosity: 0.30,
  windup: 0.28,
  strike: 0.14,
  recovery: 0.28,
});

const HC_EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.22,
  moodTint: Object.freeze([0.96, 0.72, 0.24]),
});

const HC_EYE_SOCKETS = makeEyeSockets({
  eyeY: HC_EYE_Y,
  eyeZ: HC_EYE_Z,
  headPivotY: HC_HEAD_PIVOT_Y,
  vs: HC_VS,
  irisHex: '#d9961e',
  eyelidHex: '#a37557',
  nocturnal: false,
});

const HC_SPECIES = Object.freeze({
  clade: 'human_highwayman_captain',
  archetype: 'outlaw_bounty_npc',
  intelligenceTier: 'High',
  dignityTier: 'DuelistCaptain',
});

export const HIGHWAYMAN_CAPTAIN_VARIANTS = Object.freeze([
  Object.freeze({
    id: 'highwayman_crimson_velvet',
    look: Object.freeze({ form: 'crimson_velvet', polity: 'kingdom_morningstar' }),
    summaryZh: '绯羽路霸船长：宽檐猩红翎羽帽、黑革半面罩、翻领天鹅绒披风、交叉革制弹带与盗来的辉光金印胸扣',
  }),
  Object.freeze({
    id: 'highwayman_emerald_velvet',
    look: Object.freeze({ form: 'emerald_velvet', polity: 'kingdom_morningstar' }),
    summaryZh: '翠幕夜枭船长：幽绿丝绒大氅、象牙白飞羽帽饰、古铜弹带与碧辉印记胸扣',
  }),
]);

export function buildMeadowHighwaymanCaptainVisual(ctx = {}) {
  const isEmerald = ctx.look?.form === 'emerald_velvet';
  const velvetLit = isEmerald ? paint('silk', 0x266b4e, { variance: 0.04 }) : HC_PAL.velvetLit;
  const velvetMid = isEmerald ? paint('silk', 0x194a36, { variance: 0.04 }) : HC_PAL.velvetMid;
  const velvetDeep = isEmerald ? paint('silk', 0x0f2e22, { variance: 0.05 }) : HC_PAL.velvetDeep;
  const plumeLit = isEmerald ? paint('silk', 0xf2ece1, { variance: 0.03 }) : HC_PAL.plumeLit;
  const plumeMid = isEmerald ? paint('silk', 0xc9beab, { variance: 0.04 }) : HC_PAL.plumeMid;
  const plumeTip = isEmerald ? paint('silk', 0x8ad6b4, { variance: 0.03 }) : HC_PAL.plumeTip;
  const gemCore = isEmerald ? 0xe8fff5 : HC_PAL.signetCore;
  const gemMid = isEmerald ? 0x35e09b : HC_PAL.signetMid;
  const gemEdge = isEmerald ? 0x0b7a52 : HC_PAL.signetEdge;

  return buildOutlawNpcRig({
    id: HIGHWAYMAN_CAPTAIN_ID,
    voxelSizeMeters: HC_VS,
    ctx,
    motionProfile: HC_MOTION_PROFILE,
    materialKeys: HC_MATS,
    eyeSockets: HC_EYE_SOCKETS,
    speciesTaxonomy: HC_SPECIES,
    sculpt(part) {
      // 1. Torso: velvet doublet, split coat tails, swept cloak, crossed bandoliers, golden signet clasp (4 draws)
      part('torso', 'root', [0, 31, 0], [-14, 4, -14], [15, 56, 10], 'fabric', ({ box, ellipsoid, superellipsoid, capeSheet, royalSkirt, diagonalStrap, emissiveGem, rod }) => {
        // Fitted duelist velvet doublet with crimson front lapels
        superellipsoid(0.5, 45.4, 0.2, 8.2, 8.6, 5.1, 2.38, (x, y, z) => {
          const ax = Math.abs(x - 0.5);
          if (z >= 3.2 && ax <= 2.4 && y >= 40) return velvetLit(x, y, z);
          if (z >= 2.8) return HC_PAL.coatLit(x, y, z);
          return z <= -2.6 ? HC_PAL.coatDeep(x, y, z) : HC_PAL.coatMid(x, y, z);
        }, 'fabric');
        superellipsoid(0.5, 35.6, 0.1, 6.8, 5.6, 4.7, 2.32, (x, y, z) => (
          z >= 3.5 && Math.abs(x - 0.5) <= 1.2 ? velvetMid(x, y, z) : HC_PAL.coatMid(x, y, z)
        ), 'fabric');
        // Vertical brass doublet buttons
        for (const by of [35, 38, 41]) {
          box(0, by, 5, 1, by, 5, HC_PAL.goldLit, 'brass');
        }
        // Inset internal neck stem
        box(-1, 50, -1, 2, 55, 2, HC_PAL.coatDeep, 'fabric');
        // High upturned velvet collar framing throat
        for (let x = -7; x <= 8; x += 1) {
          const ax = Math.abs(x - 0.5);
          const topY = Math.round(55.4 - ax * 0.45);
          box(x, 51, -5, x, topY, -3, (px, py, pz) => (
            py === topY ? HC_PAL.goldLit(px, py, pz) : velvetDeep(px, py, pz)
          ), 'fabric');
        }
        box(-5, 51, -3, 6, 52, 4, velvetMid, 'fabric');

        // Split velvet highwayman coat-tails (y = 14..32)
        royalSkirt({
          yTop: 32,
          yBot: 14,
          hwTop: 6.6,
          hwBot: 9.0,
          zFTop: 4.8,
          zFBot: 6.4,
          zBTop: -4.8,
          zBBot: -6.4,
          slitBelow: 28,
          slitHalfW: 2.0,
          pleatAmp: 0.45,
          thick: 2,
          shadeFn: (x, y, z, _t, face) => {
            const ax = Math.abs(x - 0.5);
            if (y <= 15) return HC_PAL.goldLit(x, y, z);
            if (face === 'front' && ax >= 1.9 && ax <= 2.9 && y <= 28) return HC_PAL.goldLit(x, y, z);
            if (face === 'side') return y <= 16 ? HC_PAL.goldMid(x, y, z) : HC_PAL.coatDeep(x, y, z);
            return z > 0 ? HC_PAL.coatLit(x, y, z) : HC_PAL.coatDeep(x, y, z);
          },
          mat: (x, y, _z, _t, face) => {
            const ax = Math.abs(x - 0.5);
            if (y <= 15) return 'brass';
            if (face === 'front' && ax >= 1.9 && ax <= 2.9 && y <= 28) return 'brass';
            return 'fabric';
          },
        });
        // Inner dark tunic seat peeking behind coat slit
        box(-3, 21, -2, 4, 29, 3, HC_PAL.leatherDark, 'fur');

        // Swept crimson velvet highwayman cloak billowing back to minZ = -14 even with smooth hem taper
        capeSheet(52, 6, -5.2, 9.2, 12.2, (t) => 1.0 + 6.8 * t, 2, (x, y, z, t) => {
          const drift = -1.6 * t;
          const ax = Math.abs(x - (0.5 + drift));
          if (y <= 8 || ax >= 8.0 + 2.8 * t) return HC_PAL.goldMid(x, y, z);
          return Math.sin((x - 0.5) * 0.6) > 0.25 ? velvetLit(x, y, z) : y < 22 ? velvetDeep(x, y, z) : velvetMid(x, y, z);
        }, 'fabric', 0.5, (t) => -1.6 * t);
        // Subtle gold-braided hem anchoring minZ = -14 even flush with capeSheet curve
        box(-11, 6, -14, 10, 7, -12, (x, y, z) => (
          y === 6 ? HC_PAL.goldMid(x, y, z) : velvetDeep(x, y, z)
        ), 'fabric');
        // Draped shoulder mantle uniting cloak over both shoulders
        box(-10, 49, -6, 11, 52, 3, (x, y, z) => (
          Math.abs(x - 0.5) >= 8.5 ? velvetLit(x, y, z) : velvetMid(x, y, z)
        ), 'fabric');
        // Gold cloak chain fastening upper chest
        rod(
          [
            [-6.5, 49.5, 3.8, 1.0],
            [0.5, 48.0, 5.2, 1.0],
            [7.5, 49.5, 3.8, 1.0],
          ],
          HC_PAL.goldLit,
          'brass',
        );

        // Crossed tan-leather bandolier straps front & back
        const frontZ = (_t, x) => 5.3 - Math.abs(x - 0.5) * 0.14;
        diagonalStrap(-6.8, 51.0, 6.6, 31.8, frontZ, 1.0, (x, y, z) => (
          (Math.round(x + y) % 5 === 0) ? HC_PAL.goldMid(x, y, z) : HC_PAL.leatherLit(x, y, z)
        ), 'fur');
        diagonalStrap(7.4, 51.0, -5.8, 31.8, frontZ, 1.0, (x, y, z) => (
          (Math.round(x - y) % 5 === 0) ? HC_PAL.goldMid(x, y, z) : HC_PAL.leatherLit(x, y, z)
        ), 'fur');
        // Brass buckle pips on bandoliers
        for (const [bx, by] of [[-4, 47], [5, 47], [-3, 36], [4, 36]]) {
          box(bx, by, 5, bx + 1, by + 1, 6, HC_PAL.goldLit, 'brass');
        }

        // Heavy buckled duelist waist belt
        box(-7, 29, -5, 8, 32, 6, HC_PAL.leatherMid, 'fur');
        box(-2, 29, 5, 3, 32, 6, HC_PAL.goldLit, 'brass');
        box(-1, 30, 6, 2, 31, 6, HC_PAL.leatherDark, 'fur');

        // Stolen golden signet clasp (`emissive_rune`) in chamfered brass bezel at sternum (maxZ = 7 odd!)
        box(-2, 41, 4, 3, 46, 6, HC_PAL.goldLit, 'brass');
        box(-3, 42, 4, 4, 45, 6, HC_PAL.goldMid, 'brass');
        emissiveGem(-1, 42, 6, 2, 45, 7, { coreHex: gemCore, midHex: gemMid, edgeHex: gemEdge });
      });

      // 2. Head: half-mask, menacing amber eyes, wide-brimmed cavalier hat & sweeping crimson plume (4 draws)
      part('head', 'torso', [0, HC_HEAD_PIVOT_Y, 0], [-12, 52, -12], [13, 73, 10], 'skin_living', ({ box, clearBox, ellipsoid, discRing, rod, symmetricEyes }) => {
        // Neck & oval head
        box(-2, 54, -2, 3, 58, 3, HC_PAL.skinShade, 'skin_living');
        ellipsoid(0.5, 61.2, 0.2, 4.7, 5.2, 4.6, (x, y, z) => (
          z >= 2.2 ? HC_PAL.skinLit(x, y, z) : z <= -2.0 ? HC_PAL.skinShade(x, y, z) : HC_PAL.skinMid ? HC_PAL.skinMid(x, y, z) : HC_PAL.skinShade(x, y, z)
        ), 'skin_living');
        box(-3, 57, 3, 4, 62, 5, HC_PAL.skinLit, 'skin_living');

        // Dark leather half-mask cleanly covering lower face ONLY (y <= 59, never occluding eyeY = 60!)
        box(-4, 55, 2, 5, 59, 5, HC_PAL.maskDark, 'fur');
        box(-3, 56, 5, 4, 59, 6, (x, y, z) => (
          y === 59 ? HC_PAL.leatherLit(x, y, z) : HC_PAL.maskDark(x, y, z)
        ), 'fur');
        // Mask tie wrapping back under hair
        box(-5, 56, -5, 6, 58, 2, HC_PAL.maskDark, 'fur');

        // Swept dark outlaw hair tumbling past ears & nape
        ellipsoid(0.5, 62.6, -2.6, 5.2, 4.2, 3.6, HC_PAL.leatherDark, 'fur');
        box(-5, 56, -5, -4, 62, -1, HC_PAL.leatherDark, 'fur');
        box(5, 56, -5, 6, 62, -1, HC_PAL.leatherDark, 'fur');

        // Dark angry brows strictly at y = HC_EYE_Y + 2
        box(-3, HC_EYE_Y + 2, 5, -1, HC_EYE_Y + 2, 5, HC_PAL.leatherDark, 'fur');
        box(2, HC_EYE_Y + 2, 5, 4, HC_EYE_Y + 2, 5, HC_PAL.leatherDark, 'fur');

        // Wide-brimmed cavalier highwayman hat (brim starts y = 64 so front eyes stay totally clear!)
        discRing(0.5, 64, -0.5, 3.4, 11.2, 2, (x, y, z, r) => (
          r > 0.85 ? HC_PAL.leatherLit(x, y, z) : HC_PAL.maskDark(x, y, z)
        ), 'fur', (r, ang) => {
          // Upturned right wing and lifted front arch framing eyes dramatically
          const liftR = Math.cos(ang) > 0.35 ? 2.6 * (r / 11.2) : 0;
          const liftF = Math.sin(ang) > 0.50 ? 2.0 * (r / 11.2) : 0;
          const droopL = Math.cos(ang) < -0.45 ? -0.6 * (r / 11.2) : 0;
          return liftR + liftF + droopL;
        }, 1.0, 0.90);
        // Solid crown dome seating brim cleanly
        ellipsoid(0.5, 66.4, -0.5, 5.6, 3.2, 5.4, HC_PAL.maskDark, 'fur');
        box(-5, 65, -5, 6, 67, 4, HC_PAL.maskDark, 'fur');
        // Tan leather hatband
        discRing(0.5, 65, -0.5, 4.6, 5.9, 2, (x, y, z) => (
          Math.floor(x) % 3 === 0 ? HC_PAL.leatherLit(x, y, z) : HC_PAL.leatherMid(x, y, z)
        ), 'fur');

        // Sweeping crimson feather plume arcing from left hatband up & over to exact odd maxY = 71!
        rod(
          [
            [-4.6, 65.8, 1.5, 1.3],
            [-6.2, 67.8, 0.0, 1.5, 1.3, 1.5],
            [-5.0, 69.5, -3.2, 1.6, 1.2, 1.6],
            [-2.0, 69.0, -7.2, 1.6, 1.1, 1.6],
            [1.6, 67.4, -10.0, 1.4, 1.1, 1.4],
          ],
          (x, y, z, t) => (t > 0.72 ? plumeTip(x, y, z) : t < 0.35 ? plumeMid(x, y, z) : plumeLit(x, y, z)),
          'feather',
        );
        // Lock plume high crest cleanly at exact odd maxY = 71 (never 72 -> 0.00% drift!)
        box(-6, 70, -4, -3, 71, -1, plumeLit, 'feather');
        // Anchor front lip cleanly at odd maxZ = 9
        box(-3, 66, 8, 4, 67, 9, HC_PAL.leatherLit, 'fur');

        clearBox(-4, HC_EYE_Y, 6, 5, HC_EYE_Y + 1, 12);
        symmetricEyes(HC_EYE_Y, HC_EYE_Z, {
          irisHex: isEmerald ? 0x35e09b : 0xf0a629,
          pupilHex: 0x1a0f08,
          glintHex: 0xffffff,
          scleraHex: 0xf4efe8,
        });
      });

      // 3-4. Cavalier velvet sleeves, folded flared cuffs & dark leather gauntlets (2 draws each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const px = s < 0 ? -9 : 10;
        const loX = s < 0 ? -14 : 5;
        const hiX = s < 0 ? -4 : 15;
        part(`arm_${side}`, 'torso', [px, 49, 0], [loX, 22, -6], [hiX, 55, 8], 'fabric', ({ rod, ellipsoid, superellipsoid }) => {
          superellipsoid(px + s * 0.8, 48.6, 0.2, 3.8, 3.8, 3.8, 2.4, velvetLit, 'fabric');
          rod([[px - s * 1.6, 48.8, 0.0, 3.0], [px + s * 1.2, 47.2, 0.2, 2.8]], HC_PAL.coatMid, 'fabric');
          rod(
            [
              [px + s * 1.6, 43.8, 0.3, 2.8],
              [px + s * 2.4, 35.8, 1.3, 2.9],
              [px + s * 2.7, 30.8, 2.2, 2.8],
            ],
            (x, y, z) => (y >= 30 && y <= 33 ? velvetLit(x, y, z) : z >= 1.2 ? HC_PAL.coatLit(x, y, z) : HC_PAL.coatDeep(x, y, z)),
            'fabric',
          );
          // Flared folded leather gauntlet cuff + gloved hand
          ellipsoid(px + s * 2.8, 30.2, 2.4, 3.0, 2.2, 3.0, HC_PAL.leatherLit, 'fur');
          ellipsoid(px + s * 2.9, 26.0, 3.0, 2.0, 2.4, 2.1, HC_PAL.maskDark, 'fur');
        });
      }

      // 5-6. Tall cuffed cavalier riding boots grounded y = 0..2 (1 draw each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const lx = s < 0 ? -4 : 5;
        const loX = s < 0 ? -10 : 1;
        const hiX = s < 0 ? 0 : 11;
        part(`leg_${side}`, 'torso', [lx, 26, 0], [loX, 0, -6], [hiX, 31, 8], 'fur', ({ rod, box }) => {
          rod(
            [
              [lx, 28.0, 0.0, 3.2],
              [lx + s * 0.2, 16.0, 0.0, 3.0],
              [lx + s * 0.3, 4.0, 0.3, 2.8],
            ],
            (x, y, z) => (y >= 17 && y <= 20 ? HC_PAL.leatherLit(x, y, z) : y < 12 ? HC_PAL.leatherDark(x, y, z) : HC_PAL.leatherMid(x, y, z)),
            'fur',
          );
          // Folded knee cuff
          box(lx - 3, 18, -3, lx + 3, 21, 3, HC_PAL.leatherLit, 'fur');
          box(lx - 2, 0, -4, lx + 2, 2, 4, HC_PAL.leatherDark, 'fur');
          box(lx - 2, 0, 5, lx + 2, 2, 7, HC_PAL.leatherLit, 'fur');
          box(lx - 2, 3, -3, lx + 2, 4, 3, HC_PAL.leatherMid, 'fur');
        });
      }
    },
  });
}

export const HIGHWAYMAN_CAPTAIN_ENTRY = buildOutlawEntry({
  id: HIGHWAYMAN_CAPTAIN_ID,
  name: '绯羽路霸船长',
  nameEn: 'Meadow Highwayman Captain',
  lore: '盘踞晨星王国荒野驿道的通缉决斗家，宽檐帽饰以猩红长羽，黑革半面罩遮蔽冷笑，披风下交叉弹带斜挎胸前，窃来的金印胸扣在夜色驿道上泛起微光。',
  biomeId: 'wildflower_meadow',
  subBiomeId: 'wildflower_meadow',
  polityId: 'kingdom_morningstar',
  belt: 'temperate_heartland',
  bountyArchetype: 'duelist_brigand_captain',
  campRole: 'roadside_toll_commander',
  subBiomes: ['wildflower_meadow', 'windward_meadows', 'bandit_ruined_watchpost', 'highland_steppe'],
  climateTags: ['temperate', 'windswept_meadow', 'frontier_road'],
  tier: 3,
  rarityTier: 3,
  sizeTier: 'outlaw_duelist_captain',
  voxelSizeMeters: HC_VS,
  bounds: HC_BOUNDS,
  sharedMaterialKeys: HC_MATS,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'npc', 'outlaw', 'bounty', 'highwayman', 'captain', 'hostile', 'biped', 'kingdom_morningstar'],
  combatStats: {
    level: 9,
    maxHp: 146,
    ac: 16,
    speed: 9.5,
    abilities: { STR: 13, DEX: 18, CON: 14, INT: 13, WIS: 12, CHA: 16 },
    actions: ['flintlock_feint', 'duelist_riposte'],
    xpReward: 580,
  },
  sockets: [
    { socketId: 'head', parentBoneId: 'head', position: { x: 0, y: 0.30, z: 0.14 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'hand_R', parentBoneId: 'arm_R', position: { x: 0.08, y: -0.58, z: 0.08 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'back_cloak', parentBoneId: 'torso', position: { x: 0, y: 0.44, z: -0.24 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
  ],
  motionProfile: HC_MOTION_PROFILE,
  eyeProfile: HC_EYE_PROFILE,
  eyeSockets: HC_EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#24160e', eyelidHex: '#a37557' },
    mouth: { bone: 'head', lipHex: '#8a5c47', backingHex: '#1c1012' },
    overlays: { eyeGlow01: 0.24, eyeGlowHex: '#f0a629' },
  },
  speciesTaxonomy: HC_SPECIES,
  variantMatrix: HIGHWAYMAN_CAPTAIN_VARIANTS,
  iconRecipeCfg: { azimuthDeg: 32, elevationDeg: 18, primary: 'fabric', secondary: 'feather', fixed: 'emissive_rune' },
  buildVisual: buildMeadowHighwaymanCaptainVisual,
});

// ============================================================================
// 2. Alpine Frost-Reaver Raider (`alpine_frost_ridge`, `marches_ironthorn`, vs = 0.026m)
//    Fur-mantled iron-horned mountain raider in riveted dark-steel lamellar,
//    frost-rimed crimson war-scarf, and glowing cyan frost-rune belt buckle.
//    Materials: ['iron', 'fur', 'fabric', 'emissive_rune', 'skin_living', 'eye_cornea']
//    Draws: torso(4) + head(4) + arm_L(2) + arm_R(2) + leg_L(1) + leg_R(1) = 14
// ============================================================================

export const FROST_REAVER_ID = 'npc_out_alpine_frost_reaver_raider';
const FR_VS = 0.026;
const FR_MATS = Object.freeze(['iron', 'fur', 'fabric', 'emissive_rune', 'skin_living', 'eye_cornea']);
const FR_HEAD_PIVOT_Y = 55;
const FR_EYE_Y = 60;
const FR_EYE_Z = 4;

const FR_PAL = Object.freeze({
  steelLit: paint('metal', 0x8d99a8, { variance: 0.04 }),
  steelMid: paint('metal', 0x4f5866, { variance: 0.05 }),
  steelDark: paint('metal', 0x282f38, { variance: 0.05 }),
  rivet: paint('metal', 0xc7d2de, { variance: 0.02 }),
  furLit: paint('fur', 0xd6dce3, { variance: 0.05 }),
  furMid: paint('fur', 0x8a929e, { variance: 0.05 }),
  furDeep: paint('fur', 0x4a515c, { variance: 0.05 }),
  scarfLit: paint('plaster', 0xb82c38, { variance: 0.04 }),
  scarfMid: paint('plaster', 0x7d1a24, { variance: 0.04 }),
  frostRime: paint('plaster', 0xd4eef7, { variance: 0.03 }),
  leatherDark: paint('fur', 0x2e231c, { variance: 0.04 }),
  beardDark: paint('fur', 0x3b2c22, { variance: 0.04 }),
  hornTip: paint('metal', 0xdbe3ea, { variance: 0.03 }),
  skinLit: paint('plaster', 0xd9a88e, { variance: 0.03 }),
  skinShade: paint('plaster', 0xa87a62, { variance: 0.04 }),
  runeCore: 0xe6fbff,
  runeMid: 0x3dd9ff,
  runeEdge: 0x0f75a8,
});

const FR_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.442, y: 0, z: -0.260 }),
  max: Object.freeze({ x: 0.442, y: 1.924, z: 0.260 }),
});

const FR_MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'club_overhead',
  intelligenceTier: 'Medium',
  idle: 'guard',
  strideHz: 0.80,
  sway: 0.038,
  lateral: 0.022,
  counter: 0.044,
  crestLag: 0.14,
  breathHz: 0.24,
  breath: 0.010,
  curiosity: 0.18,
  windup: 0.40,
  strike: 0.20,
  recovery: 0.42,
});

const FR_EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.34,
  moodTint: Object.freeze([0.32, 0.86, 0.98]),
});

const FR_EYE_SOCKETS = makeEyeSockets({
  eyeY: FR_EYE_Y,
  eyeZ: FR_EYE_Z,
  headPivotY: FR_HEAD_PIVOT_Y,
  vs: FR_VS,
  irisHex: '#38d2f5',
  eyelidHex: '#9c7058',
  nocturnal: true,
});

const FR_SPECIES = Object.freeze({
  clade: 'human_frost_reaver_raider',
  archetype: 'outlaw_bounty_npc',
  intelligenceTier: 'Medium',
  dignityTier: 'MountainReaver',
});

export const FROST_REAVER_VARIANTS = Object.freeze([
  Object.freeze({
    id: 'frost_reaver_crimson_scarf',
    look: Object.freeze({ form: 'crimson_scarf', polity: 'marches_ironthorn' }),
    summaryZh: '霜角山劫掠者：铁角战盔、灰白狼皮披肩、暗钢铆钉鳞甲、霜边猩红战巾与青辉霜符腰扣',
  }),
  Object.freeze({
    id: 'frost_reaver_glacial_cobalt',
    look: Object.freeze({ form: 'glacial_cobalt', polity: 'marches_ironthorn' }),
    summaryZh: '冰嵴钴巾劫卫：苍银雪狼毛裘、深靛结霜披巾、玄铁鳞甲与冰蓝符文腰扣',
  }),
]);

export function buildAlpineFrostReaverRaiderVisual(ctx = {}) {
  const isCobalt = ctx.look?.form === 'glacial_cobalt';
  const scarfLit = isCobalt ? paint('plaster', 0x2c5fa8, { variance: 0.04 }) : FR_PAL.scarfLit;
  const scarfMid = isCobalt ? paint('plaster', 0x1b3d73, { variance: 0.04 }) : FR_PAL.scarfMid;
  const runeCore = isCobalt ? 0xf0fcff : FR_PAL.runeCore;
  const runeMid = isCobalt ? 0x67baff : FR_PAL.runeMid;
  const runeEdge = isCobalt ? 0x1d4ea8 : FR_PAL.runeEdge;

  return buildOutlawNpcRig({
    id: FROST_REAVER_ID,
    voxelSizeMeters: FR_VS,
    ctx,
    motionProfile: FR_MOTION_PROFILE,
    materialKeys: FR_MATS,
    eyeSockets: FR_EYE_SOCKETS,
    speciesTaxonomy: FR_SPECIES,
    sculpt(part) {
      // 1. Torso: riveted dark-steel lamellar, frost-wolf fur mantle, frost-rimed crimson scarf, cyan frost-rune buckle (4 draws)
      part('torso', 'root', [0, 31, 0], [-16, 12, -12], [17, 56, 10], 'iron', ({ box, superellipsoid, capeSheet, royalSkirt, emissiveGem }) => {
        // Broad riveted dark-steel lamellar chest & abdomen
        superellipsoid(0.5, 45.2, 0.2, 9.2, 9.0, 5.8, 2.50, (x, y, z) => {
          const row = Math.floor(y) % 4 === 0;
          const rivet = Math.abs(x - 0.5) % 3 < 0.8 && Math.floor(y) % 4 === 2 && z >= 3.5;
          if (rivet) return FR_PAL.rivet(x, y, z);
          if (row) return FR_PAL.steelDark(x, y, z);
          return z >= 3.2 ? FR_PAL.steelLit(x, y, z) : z <= -2.5 ? FR_PAL.steelDark(x, y, z) : FR_PAL.steelMid(x, y, z);
        }, 'iron');
        superellipsoid(0.5, 35.8, 0.1, 7.6, 5.4, 5.2, 2.42, (x, y, z) => (
          Math.floor(y) % 3 === 0 ? FR_PAL.steelDark(x, y, z) : FR_PAL.steelMid(x, y, z)
        ), 'iron');
        box(-2, 50, -2, 3, 55, 2, FR_PAL.steelDark, 'iron');

        // Overlapping lamellar armored war-skirt / tassets (y = 14..32)
        royalSkirt({
          yTop: 32,
          yBot: 14,
          hwTop: 7.4,
          hwBot: 9.6,
          zFTop: 5.2,
          zFBot: 6.4,
          zBTop: -5.2,
          zBBot: -6.4,
          slitBelow: 25,
          slitHalfW: 2.2,
          pleatAmp: 0.4,
          thick: 2,
          shadeFn: (x, y, z) => {
            if (y <= 17) return FR_PAL.furLit(x, y, z);
            if (Math.floor(y) % 4 === 0) return FR_PAL.steelDark(x, y, z);
            if (Math.abs(x - 0.5) % 4 < 0.9 && Math.floor(y) % 4 === 2) return FR_PAL.rivet(x, y, z);
            return z > 0 ? FR_PAL.steelMid(x, y, z) : FR_PAL.steelDark(x, y, z);
          },
          mat: (_x, y) => (y <= 17 ? 'fur' : 'iron'),
        });
        // Inner dark fur breech lining
        box(-3, 21, -2, 4, 29, 3, FR_PAL.furDeep, 'fur');

        // Coherent frost-wolf pelt mantle across shoulders & cascading back (broad fur waves, zero confetti!)
        const peltShade = (x, y, z, t = 0) => {
          const ridge = Math.sin((x - 0.5) * 0.78 + Math.floor(y / 3) * 0.9);
          if (y >= 50 || y <= 17 || (t > 0.78 && ridge > 0.1)) return FR_PAL.furLit(x, y, z);
          if (ridge < -0.45) return FR_PAL.furDeep(x, y, z);
          return ridge > 0.35 ? FR_PAL.furLit(x, y, z) : FR_PAL.furMid(x, y, z);
        };
        box(-11, 47, -6, 12, 53, 4, (x, y, z) => peltShade(x, y, z, 0), 'fur');
        // Jagged wolf-fur pelt tabs over chest yoke
        for (const [fx, fy] of [[-8, 44], [-5, 45], [5, 45], [8, 44]]) {
          box(fx - 1, fy, 4, fx + 1, 48, 6, (x, y, z) => (
            y === fy ? FR_PAL.furLit(x, y, z) : FR_PAL.furMid(x, y, z)
          ), 'fur');
        }
        capeSheet(51, 14, -5.6, 10.6, 12.6, (t) => 1.0 + 4.8 * t, 2, (x, y, z, t) => peltShade(x, y, z, t), 'fur');
        // Subtle rear fur anchor locking minZ = -12 even flush with cape
        box(-11, 14, -12, 12, 16, -10, FR_PAL.furMid, 'fur');

        // Frost-rimed crimson war-scarf (continuous clean frost rim, zero checkerboard!)
        box(-7, 51, -5, 8, 54, 5, (x, y, z) => {
          if (y === 54 && Math.abs(x - 0.5) >= 5.5) return FR_PAL.frostRime(x, y, z);
          if (y === 51 && z >= 4) return FR_PAL.frostRime(x, y, z);
          return z >= 3 ? scarfLit(x, y, z) : scarfMid(x, y, z);
        }, 'fabric');
        // Draped scarf tail sweeping behind right shoulder with clean rime-frosted tip
        capeSheet(52, 22, -7.2, 2.8, 3.6, (t) => 0.8 + 2.6 * t, 2, (x, y, z) => (
          y <= 25 ? FR_PAL.frostRime(x, y, z) : y <= 28 ? scarfMid(x, y, z) : scarfLit(x, y, z)
        ), 'fabric', 4.5, (t) => 2.8 * t);

        // Heavy armored leather belt + glowing cyan frost-rune buckle (`emissive_rune`, maxZ = 7 odd!)
        box(-8, 29, -5, 9, 33, 6, FR_PAL.leatherDark, 'fur');
        box(-3, 29, 5, 4, 34, 6, FR_PAL.steelLit, 'iron');
        emissiveGem(-1, 30, 6, 2, 33, 7, { coreHex: runeCore, midHex: runeMid, edgeHex: runeEdge });
        // Upper chest anchor locking front cleanly
        box(-3, 42, 6, 4, 44, 7, FR_PAL.steelLit, 'iron');
      });

      // 2. Head: bearded frost warrior, horned iron raiding helm (4 draws)
      part('head', 'torso', [0, FR_HEAD_PIVOT_Y, 0], [-12, 52, -10], [13, 75, 10], 'skin_living', ({ box, clearBox, ellipsoid, rod, symmetricEyes }) => {
        box(-2, 54, -2, 3, 58, 3, FR_PAL.skinShade, 'skin_living');
        ellipsoid(0.5, 61.2, 0.2, 4.9, 5.2, 4.8, (x, y, z) => (
          z >= 2.2 ? FR_PAL.skinLit(x, y, z) : FR_PAL.skinShade(x, y, z)
        ), 'skin_living');
        box(-3, 57, 3, 4, 62, 5, FR_PAL.skinLit, 'skin_living');

        // Braided frost-flecked dark mountain beard below eyes
        box(-4, 54, 2, 5, 58, 5, (x, y, z) => (
          y <= 55 && hash3(x, y, z, 97) > 0.55 ? FR_PAL.furLit(x, y, z) : FR_PAL.beardDark(x, y, z)
        ), 'fur');
        box(-2, 52, 3, 3, 54, 5, (x, y, z) => (
          y === 52 ? FR_PAL.furLit(x, y, z) : FR_PAL.beardDark(x, y, z)
        ), 'fur');
        // Frosty fur brow rim inside helm cheek openings
        box(-5, 56, -5, 6, 62, -2, FR_PAL.beardDark, 'fur');
        box(-3, FR_EYE_Y + 2, 5, -1, FR_EYE_Y + 2, 5, FR_PAL.beardDark, 'fur');
        box(2, FR_EYE_Y + 2, 5, 4, FR_EYE_Y + 2, 5, FR_PAL.beardDark, 'fur');

        // Riveted iron-horned raiding helm (starts at y = 63, clear of eyeY = 60..61!)
        ellipsoid(0.5, 65.8, -0.2, 5.8, 4.2, 5.6, (x, y, z) => (
          Math.abs(x - 0.5) < 0.9 ? FR_PAL.steelLit(x, y, z) : z < -2 ? FR_PAL.steelDark(x, y, z) : FR_PAL.steelMid(x, y, z)
        ), 'iron');
        box(-5, 63, -5, 6, 65, 5, FR_PAL.steelDark, 'iron');
        // Heavy brow band & center crest rib
        box(-5, 63, 5, 6, 64, 6, FR_PAL.steelLit, 'iron');
        box(0, 64, 4, 1, 70, 6, FR_PAL.steelLit, 'iron');
        // Lateral iron cheekguards strictly outside eye columns
        for (const s of [-1, 1]) {
          const cx = s < 0 ? -5 : 5;
          box(cx, 56, 1, cx + (s < 0 ? 1 : 0), 63, 4, FR_PAL.steelMid, 'iron');
        }
        // Proud swept curved iron-and-bone twin horns rising cleanly to odd maxY = 73!
        for (const s of [-1, 1]) {
          rod(
            [
              [0.5 + s * 5.2, 65.4, 0.2, 1.9],
              [0.5 + s * 8.4, 67.2, 1.4, 1.7],
              [0.5 + s * 10.6, 70.6, 2.8, 1.45],
              [0.5 + s * 9.8, 72.8, 3.8, 1.2],
            ],
            (x, y, z, t) => (t > 0.58 ? FR_PAL.hornTip(x, y, z) : t < 0.28 ? FR_PAL.steelDark(x, y, z) : FR_PAL.steelMid(x, y, z)),
            'iron',
          );
          box(s < 0 ? -10 : 9, 72, 2, s < 0 ? -9 : 10, 73, 4, FR_PAL.hornTip, 'iron');
        }

        clearBox(-4, FR_EYE_Y, 6, 5, FR_EYE_Y + 1, 12);
        symmetricEyes(FR_EYE_Y, FR_EYE_Z, {
          irisHex: isCobalt ? 0x67baff : 0x38d2f5,
          pupilHex: 0x0a1c2e,
          glintHex: 0xffffff,
          scleraHex: 0xeef5fa,
        });
      });

      // 3-4. Heavy fur-topped steel pauldrons & riveted gauntlets (2 draws each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const px = s < 0 ? -10 : 11;
        const loX = s < 0 ? -16 : 6;
        const hiX = s < 0 ? -5 : 17;
        part(`arm_${side}`, 'torso', [px, 49, 0], [loX, 22, -6], [hiX, 56, 8], 'iron', ({ rod, ellipsoid, superellipsoid }) => {
          superellipsoid(px + s * 1.4, 49.0, 0.2, 4.4, 4.0, 4.2, 2.5, (x, y, z) => (
            y >= 51 ? FR_PAL.steelLit(x, y, z) : FR_PAL.steelMid(x, y, z)
          ), 'iron');
          // Shaggy wolf-fur pauldron rim collar
          ellipsoid(px + s * 1.2, 46.2, 0.2, 4.2, 1.8, 4.1, FR_PAL.furLit, 'fur');
          rod([[px - s * 1.6, 48.6, 0.0, 3.2], [px + s * 1.4, 46.8, 0.2, 3.0]], FR_PAL.steelDark, 'iron');
          rod(
            [
              [px + s * 1.8, 43.2, 0.4, 3.0],
              [px + s * 2.6, 35.4, 1.3, 3.0],
              [px + s * 2.8, 30.2, 2.2, 3.0],
            ],
            (x, y, z) => (y < 33 ? FR_PAL.steelLit(x, y, z) : FR_PAL.furMid(x, y, z)),
            'iron',
          );
          ellipsoid(px + s * 2.9, 26.0, 2.9, 2.2, 2.5, 2.3, FR_PAL.steelDark, 'iron');
          // Outer pauldron edge locking x in [-16, 17] cleanly
          if (s < 0) ellipsoid(-14.6, 49.2, 0.2, 1.6, 2.2, 2.2, FR_PAL.steelLit, 'iron');
          else ellipsoid(15.6, 49.2, 0.2, 1.6, 2.2, 2.2, FR_PAL.steelLit, 'iron');
        });
      }

      // 5-6. Fur-wrapped winter mountain boots grounded y = 0..2 (1 draw each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const lx = s < 0 ? -4 : 5;
        const loX = s < 0 ? -10 : 1;
        const hiX = s < 0 ? 0 : 11;
        part(`leg_${side}`, 'torso', [lx, 26, 0], [loX, 0, -6], [hiX, 31, 8], 'fur', ({ rod, box }) => {
          rod(
            [
              [lx, 28.0, 0.0, 3.7],
              [lx + s * 0.2, 15.0, 0.0, 3.5],
              [lx + s * 0.3, 4.0, 0.3, 3.4],
            ],
            (x, y, z) => (y >= 11 && y <= 15 ? FR_PAL.furLit(x, y, z) : y < 8 ? FR_PAL.leatherDark(x, y, z) : FR_PAL.furDeep(x, y, z)),
            'fur',
          );
          box(lx - 3, 12, -3, lx + 3, 15, 3, FR_PAL.furLit, 'fur');
          box(lx - 3, 0, -4, lx + 3, 2, 4, FR_PAL.leatherDark, 'fur');
          box(lx - 3, 0, 5, lx + 3, 2, 7, FR_PAL.furMid, 'fur');
          box(lx - 2, 3, -3, lx + 2, 4, 3, FR_PAL.furMid, 'fur');
        });
      }
    },
  });
}

export const FROST_REAVER_ENTRY = buildOutlawEntry({
  id: FROST_REAVER_ID,
  name: '霜角山劫掠者',
  nameEn: 'Alpine Frost-Reaver Raider',
  lore: '守卫铁棘边关雪道隘口的悍勇山贼头目，顶戴弯角黑铁盔，肩披灰白寒狼裘，胸腹裹着铆钉暗钢鳞甲与结霜红巾，腰间青辉霜符扣件在暴风雪中熠熠发亮。',
  biomeId: 'alpine_frost_ridge',
  subBiomeId: 'alpine_frost_ridge',
  polityId: 'marches_ironthorn',
  belt: 'alpine_highland',
  bountyArchetype: 'mountain_reaver_raider',
  campRole: 'pass_barricade_enforcer',
  subBiomes: ['alpine_frost_ridge', 'alpine_snowpeak', 'snow_divide', 'ironthorn_marches'],
  climateTags: ['alpine', 'glacial_wind', 'high_pass'],
  tier: 3,
  rarityTier: 3,
  sizeTier: 'outlaw_heavy_raider',
  voxelSizeMeters: FR_VS,
  bounds: FR_BOUNDS,
  sharedMaterialKeys: FR_MATS,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'npc', 'outlaw', 'bounty', 'raider', 'alpine', 'hostile', 'biped', 'marches_ironthorn'],
  combatStats: {
    level: 10,
    maxHp: 178,
    ac: 16,
    speed: 8.2,
    abilities: { STR: 18, DEX: 12, CON: 17, INT: 10, WIS: 11, CHA: 12 },
    actions: ['frost_cleave', 'shield_wall_charge'],
    xpReward: 640,
  },
  sockets: [
    { socketId: 'head', parentBoneId: 'head', position: { x: 0, y: 0.34, z: 0.14 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'hand_R', parentBoneId: 'arm_R', position: { x: 0.08, y: -0.60, z: 0.08 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'back_cloak', parentBoneId: 'torso', position: { x: 0, y: 0.46, z: -0.24 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
  ],
  motionProfile: FR_MOTION_PROFILE,
  eyeProfile: FR_EYE_PROFILE,
  eyeSockets: FR_EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#3b2c22', eyelidHex: '#9c7058' },
    mouth: { bone: 'head', lipHex: '#8a5e4a', backingHex: '#1f1210' },
    overlays: { eyeGlow01: 0.34, eyeGlowHex: '#38d2f5' },
  },
  speciesTaxonomy: FR_SPECIES,
  variantMatrix: FROST_REAVER_VARIANTS,
  iconRecipeCfg: { azimuthDeg: 32, elevationDeg: 18, primary: 'iron', secondary: 'fur', fixed: 'emissive_rune' },
  buildVisual: buildAlpineFrostReaverRaiderVisual,
});

// ============================================================================
// 3. Sunspire Dune Corsair Scourge (`amber_canyon_badlands`, `sunspire_sultanate`, vs = 0.025m)
//    Headscarf-veiled crimson-and-obsidian desert brigand prince with brass
//    brow-chain, coin-trimmed shoulder cape, layered silk sashes, and glowing
//    amber sun-opal brooch (`emissive_rune`).
//    Materials: ['silk', 'fabric', 'brass', 'fur', 'emissive_rune', 'skin_living', 'eye_cornea']
//    Draws: torso(4) + head(4) + arm_L(2) + arm_R(2) + leg_L(1) + leg_R(1) = 14
// ============================================================================

export const DUNE_CORSAIR_ID = 'npc_out_sunspire_dune_corsair_scourge';
const DC_VS = 0.025;
const DC_MATS = Object.freeze(['silk', 'fabric', 'brass', 'fur', 'emissive_rune', 'skin_living', 'eye_cornea']);
const DC_HEAD_PIVOT_Y = 55;
const DC_EYE_Y = 60;
const DC_EYE_Z = 4;

const DC_PAL = Object.freeze({
  crimsonLit: paint('silk', 0xc92a38, { variance: 0.04 }),
  crimsonMid: paint('silk', 0x8f1924, { variance: 0.04 }),
  crimsonDeep: paint('silk', 0x570e16, { variance: 0.05 }),
  obsidianLit: paint('plaster', 0x2f2a38, { variance: 0.04 }),
  obsidianDeep: paint('plaster', 0x18151f, { variance: 0.05 }),
  sashGold: paint('silk', 0xdca033, { variance: 0.04 }),
  brassLit: paint('metal', 0xf5cb56, { variance: 0.03 }),
  brassMid: paint('metal', 0xc7922c, { variance: 0.04 }),
  brassDeep: paint('metal', 0x7d5712, { variance: 0.05 }),
  bootLit: paint('fur', 0x6b4122, { variance: 0.04 }),
  bootDark: paint('fur', 0x3b2212, { variance: 0.04 }),
  skinLit: paint('plaster', 0xc48b63, { variance: 0.03 }),
  skinShade: paint('plaster', 0x946242, { variance: 0.04 }),
  opalCore: 0xfff8d6,
  opalMid: 0xffa629,
  opalEdge: 0xc24908,
});

const DC_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.375, y: 0, z: -0.250 }),
  max: Object.freeze({ x: 0.375, y: 1.800, z: 0.250 }),
});

const DC_MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'nimble_stab',
  intelligenceTier: 'High',
  idle: 'guard',
  strideHz: 0.94,
  sway: 0.030,
  lateral: 0.015,
  counter: 0.048,
  crestLag: 0.10,
  breathHz: 0.27,
  breath: 0.008,
  curiosity: 0.32,
  windup: 0.28,
  strike: 0.15,
  recovery: 0.30,
});

const DC_EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.26,
  moodTint: Object.freeze([0.98, 0.66, 0.18]),
});

const DC_EYE_SOCKETS = makeEyeSockets({
  eyeY: DC_EYE_Y,
  eyeZ: DC_EYE_Z,
  headPivotY: DC_HEAD_PIVOT_Y,
  vs: DC_VS,
  irisHex: '#f5a623',
  eyelidHex: '#8a5838',
  nocturnal: false,
});

const DC_SPECIES = Object.freeze({
  clade: 'human_dune_corsair_scourge',
  archetype: 'outlaw_bounty_npc',
  intelligenceTier: 'High',
  dignityTier: 'DesertCorsairPrince',
});

export const DUNE_CORSAIR_VARIANTS = Object.freeze([
  Object.freeze({
    id: 'dune_corsair_crimson_obsidian',
    look: Object.freeze({ form: 'crimson_obsidian', polity: 'sunspire_sultanate' }),
    summaryZh: '绯纱沙海掠影：绯黑双色丝绸头巾与面纱、黄铜额链、缀币斜披肩、层叠锦带与暖珀日蛋白胸针',
  }),
  Object.freeze({
    id: 'dune_corsair_obsidian_saffron',
    look: Object.freeze({ form: 'obsidian_saffron', polity: 'sunspire_sultanate' }),
    summaryZh: '黑曜藏红掠王：曜蓝黑与藏红织锦披巾、古铜缀币、绯珀烈日胸针',
  }),
]);

export function buildSunspireDuneCorsairScourgeVisual(ctx = {}) {
  const isSaffron = ctx.look?.form === 'obsidian_saffron';
  const silkLit = isSaffron ? paint('silk', 0xd67c22, { variance: 0.04 }) : DC_PAL.crimsonLit;
  const silkMid = isSaffron ? paint('silk', 0x994f12, { variance: 0.04 }) : DC_PAL.crimsonMid;
  const silkDeep = isSaffron ? paint('silk', 0x5c2b0a, { variance: 0.05 }) : DC_PAL.crimsonDeep;
  const gemCore = isSaffron ? 0xffefd6 : DC_PAL.opalCore;
  const gemMid = isSaffron ? 0xff4d3b : DC_PAL.opalMid;
  const gemEdge = isSaffron ? 0x99121a : DC_PAL.opalEdge;

  return buildOutlawNpcRig({
    id: DUNE_CORSAIR_ID,
    voxelSizeMeters: DC_VS,
    ctx,
    motionProfile: DC_MOTION_PROFILE,
    materialKeys: DC_MATS,
    eyeSockets: DC_EYE_SOCKETS,
    speciesTaxonomy: DC_SPECIES,
    sculpt(part) {
      // 1. Torso: crimson & obsidian robes, layered silk sashes, coin-trimmed cape, sun-opal brooch (4 draws)
      part('torso', 'root', [0, 31, 0], [-14, 6, -12], [15, 56, 10], 'silk', ({ box, superellipsoid, capeSheet, royalSkirt, emissiveGem, rod }) => {
        // Obsidian inner brigand vest with crimson diagonal silk wraps
        superellipsoid(0.5, 45.4, 0.2, 8.0, 8.6, 5.0, 2.38, (x, y, z) => {
          const wrap = Math.sin((x - 0.5) * 0.55 + y * 0.45);
          if (z >= 3.2 && Math.abs(x - 0.5) <= 2.4) return DC_PAL.obsidianDeep(x, y, z);
          if (wrap > 0.2) return silkLit(x, y, z);
          return z <= -2.5 ? DC_PAL.obsidianDeep(x, y, z) : DC_PAL.obsidianLit(x, y, z);
        }, 'fabric');
        superellipsoid(0.5, 35.6, 0.1, 6.8, 5.4, 4.6, 2.30, silkMid, 'silk');
        box(-1, 50, -1, 2, 55, 2, DC_PAL.obsidianDeep, 'fabric');

        // Sculpted crimson shoulder cowl & ornate brass collar rim
        box(-8, 49, -5, 9, 53, 3, (x, y, z) => (
          y === 52 && z >= 2 ? DC_PAL.brassLit(x, y, z) : silkMid(x, y, z)
        ), 'silk');
        box(-5, 50, 3, 6, 52, 4, DC_PAL.brassLit, 'brass');

        // Layered desert silk split robe / skirt (y = 8..32, zFBot = 6.0 so pleats stay <= 7 odd!)
        royalSkirt({
          yTop: 32,
          yBot: 8,
          hwTop: 6.4,
          hwBot: 9.2,
          zFTop: 4.8,
          zFBot: 6.0,
          zBTop: -4.8,
          zBBot: -6.0,
          slitBelow: 24,
          slitHalfW: 2.0,
          pleatAmp: 0.45,
          thick: 2,
          shadeFn: (x, y, z, _t, face) => {
            if (y <= 10) return DC_PAL.brassLit(x, y, z);
            if (y >= 13 && y <= 14) return DC_PAL.sashGold(x, y, z);
            if (face === 'side') return y <= 11 ? DC_PAL.brassMid(x, y, z) : silkDeep(x, y, z);
            return z > 0 ? silkLit(x, y, z) : DC_PAL.obsidianDeep(x, y, z);
          },
          mat: (_x, y, z, _t, face) => {
            if (y <= 10) return 'brass';
            return z < -1 && face !== 'front' ? 'fabric' : 'silk';
          },
        });
        box(-3, 18, -2, 4, 26, 3, DC_PAL.obsidianDeep, 'fabric');

        // Multi-tiered draped crimson & gold silk waist sash + coin-drop hanging sash tail
        for (let y = 28; y <= 34; y += 1) {
          const wave = Math.sin(y * 1.1) > 0.2 ? DC_PAL.sashGold : silkLit;
          box(-8, y, -5, 9, y, 6, wave, 'silk');
        }
        // Hanging diagonal front-left sash tail with brass coin hem
        box(-6, 15, 5, -3, 28, 6, (x, y, z) => (
          y <= 16 ? DC_PAL.brassLit(x, y, z) : y % 4 === 0 ? DC_PAL.sashGold(x, y, z) : silkLit(x, y, z)
        ), 'silk');
        box(-6, 14, 5, -3, 15, 6, DC_PAL.brassLit, 'brass');

        // Asymmetrical coin-trimmed desert shoulder cape with obsidian center panel cascading back to minZ = -12 even
        capeSheet(52, 8, -5.0, 8.8, 12.0, (t) => 1.0 + 5.0 * t, 2, (x, y, z, t) => {
          const ax = Math.abs(x - (0.5 - 1.2 * t));
          if (y <= 10) return (x % 2 === 0) ? DC_PAL.brassLit(x, y, z) : DC_PAL.brassDeep(x, y, z);
          if (ax >= 7.6 + 2.4 * t) return DC_PAL.sashGold(x, y, z);
          if (ax <= 3.6 + 1.4 * t) return Math.sin(y * 0.5) > 0.35 ? DC_PAL.obsidianLit(x, y, z) : DC_PAL.obsidianDeep(x, y, z);
          return Math.sin((x - 0.5) * 0.65) > 0.2 ? silkLit(x, y, z) : y < 22 ? silkDeep(x, y, z) : silkMid(x, y, z);
        }, 'silk', 0.5, (t) => -1.2 * t);
        // Subtle rear coin-hem bar locking minZ = -12 even flush
        box(-11, 8, -12, 11, 9, -10, (x, y, z) => (
          y === 8 && (x & 1) === 0 ? DC_PAL.brassLit(x, y, z) : DC_PAL.obsidianDeep(x, y, z)
        ), 'silk');
        // Hammered brass coin discs along shoulder cape trim
        for (const cx of [-8, -5, -2, 1, 4, 7]) {
          box(cx, 9, -12, cx + 1, 10, -11, DC_PAL.brassLit, 'brass');
        }
        rod(
          [
            [-6.5, 50.0, 3.6, 1.1],
            [0.5, 48.2, 5.2, 1.0],
            [7.5, 50.0, 3.6, 1.1],
          ],
          DC_PAL.brassLit,
          'brass',
        );

        // Glowing amber sun-opal brooch (`emissive_rune`) in scalloped brass sunburst bezel (maxZ = 7 odd!)
        box(-2, 42, 4, 3, 47, 6, DC_PAL.brassLit, 'brass');
        box(-3, 43, 4, 4, 46, 6, DC_PAL.brassMid, 'brass');
        emissiveGem(-1, 43, 6, 2, 46, 7, { coreHex: gemCore, midHex: gemMid, edgeHex: gemEdge });
        // Lower sash coin anchor at odd maxZ = 7 for balanced LOD1 Z span
        box(-2, 29, 6, 3, 32, 7, DC_PAL.brassLit, 'brass');
      });

      // 2. Head: silk headscarf/keffiyeh, crimson lower veil, brass brow-chain & kohl-rimmed eyes (4 draws)
      part('head', 'torso', [0, DC_HEAD_PIVOT_Y, 0], [-10, 52, -10], [11, 73, 10], 'skin_living', ({ box, clearBox, ellipsoid, discRing, symmetricEyes }) => {
        box(-2, 54, -2, 3, 58, 3, DC_PAL.skinShade, 'skin_living');
        ellipsoid(0.5, 61.2, 0.2, 4.7, 5.1, 4.6, (x, y, z) => (
          z >= 2.2 ? DC_PAL.skinLit(x, y, z) : DC_PAL.skinShade(x, y, z)
        ), 'skin_living');
        box(-3, 57, 3, 4, 62, 5, DC_PAL.skinLit, 'skin_living');

        // Crimson lower-face silk veil strictly at y <= 59 (leaving eyes y = 60..61 piercing & open!)
        box(-4, 55, 2, 5, 59, 5, silkMid, 'silk');
        box(-3, 56, 5, 4, 59, 6, (x, y, z) => (
          y === 59 ? DC_PAL.sashGold(x, y, z) : silkLit(x, y, z)
        ), 'silk');
        // Draped scarf collar wrap at back of neck
        box(-5, 54, -6, 6, 62, -2, (x, y, z) => (
          y % 4 === 0 ? DC_PAL.sashGold(x, y, z) : silkDeep(x, y, z)
        ), 'silk');

        // Dark kohl brows at y = DC_EYE_Y + 2
        box(-3, DC_EYE_Y + 2, 5, -1, DC_EYE_Y + 2, 5, DC_PAL.brassDeep, 'brass');
        box(2, DC_EYE_Y + 2, 5, 4, DC_EYE_Y + 2, 5, DC_PAL.brassDeep, 'brass');

        // Layered rounded crimson-and-obsidian silk desert turban/keffiyeh dome (y = 63..71 odd!)
        ellipsoid(0.5, 66.4, -0.3, 6.7, 4.7, 6.4, (x, y, z) => {
          const pleat = Math.sin((x - 0.5) * 0.72 + y * 0.92);
          if (pleat > 0.35) return silkLit(x, y, z);
          return pleat < -0.35 ? silkDeep(x, y, z) : silkMid(x, y, z);
        }, 'silk');
        discRing(0.5, 64, -0.3, 4.2, 7.0, 2, (x, y, z) => (
          Math.floor(Math.atan2(z + 0.3, x - 0.5) * 2.5) % 2 === 0 ? DC_PAL.sashGold(x, y, z) : silkLit(x, y, z)
        ), 'silk');
        // Side scarf drapery framing cheeks cleanly outside eyes
        for (const s of [-1, 1]) {
          const sx = s < 0 ? -5 : 5;
          box(sx, 55, -2, sx + (s < 0 ? 1 : 0), 65, 3, silkMid, 'silk');
        }
        // Sleek 1-vox brass brow-chain headband & delicate teardrop brooch (zero blocky cross!)
        box(-5, 63, 5, 6, 63, 6, DC_PAL.brassLit, 'brass');
        box(0, 62, 5, 1, 63, 6, DC_PAL.brassLit, 'brass');
        // Compact teardrop brass turret pin nestled against turban front fold
        box(-1, 64, 5, 2, 66, 6, DC_PAL.brassLit, 'brass');
        box(0, 67, 5, 1, 67, 6, DC_PAL.brassLit, 'brass');
        // Crown silk wrap locking odd maxY = 71 cleanly
        ellipsoid(0.5, 69.6, -0.4, 4.2, 1.8, 4.0, silkLit, 'silk');
        box(-2, 70, -2, 3, 71, 2, silkMid, 'silk');

        clearBox(-4, DC_EYE_Y, 6, 5, DC_EYE_Y + 1, 12);
        symmetricEyes(DC_EYE_Y, DC_EYE_Z, {
          irisHex: isSaffron ? 0xff4d3b : 0xffbe3b,
          pupilHex: 0x1a0b05,
          glintHex: 0xffffff,
          scleraHex: 0xfff8ef,
        });
      });

      // 3-4. Billowing silk desert sleeves & hammered-brass bracers (2 draws each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const px = s < 0 ? -9 : 10;
        const loX = s < 0 ? -14 : 5;
        const hiX = s < 0 ? -4 : 15;
        part(`arm_${side}`, 'torso', [px, 49, 0], [loX, 22, -6], [hiX, 55, 8], 'silk', ({ rod, ellipsoid, superellipsoid }) => {
          superellipsoid(px + s * 0.8, 48.6, 0.2, 3.8, 3.8, 3.8, 2.4, silkLit, 'silk');
          rod([[px - s * 1.6, 48.8, 0.0, 3.0], [px + s * 1.2, 47.2, 0.2, 2.8]], silkMid, 'silk');
          rod(
            [
              [px + s * 1.6, 43.8, 0.3, 2.8],
              [px + s * 2.5, 36.2, 1.3, 3.2],
              [px + s * 2.7, 31.6, 2.0, 2.8],
            ],
            (x, y, z) => (z >= 1.2 ? silkLit(x, y, z) : silkDeep(x, y, z)),
            'silk',
          );
          // Ornate hammered-brass forearm bracer + curled ring hand guard
          ellipsoid(px + s * 2.8, 29.8, 2.5, 2.6, 2.8, 2.6, DC_PAL.brassLit, 'brass');
          ellipsoid(px + s * 2.9, 25.8, 3.0, 2.0, 2.3, 2.1, DC_PAL.brassMid, 'brass');
        });
      }

      // 5-6. Supple curled-toe desert leather boots grounded y = 0..2 (1 draw each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const lx = s < 0 ? -4 : 5;
        const loX = s < 0 ? -10 : 1;
        const hiX = s < 0 ? 0 : 11;
        part(`leg_${side}`, 'torso', [lx, 26, 0], [loX, 0, -6], [hiX, 31, 8], 'fur', ({ rod, box }) => {
          rod(
            [
              [lx, 28.0, 0.0, 3.2],
              [lx + s * 0.2, 15.0, 0.0, 2.9],
              [lx + s * 0.3, 4.0, 0.3, 2.7],
            ],
            (x, y, z) => (y >= 16 && y <= 19 ? DC_PAL.bootLit(x, y, z) : DC_PAL.bootDark(x, y, z)),
            'fur',
          );
          box(lx - 2, 0, -4, lx + 2, 2, 4, DC_PAL.bootDark, 'fur');
          box(lx - 2, 0, 5, lx + 2, 2, 7, DC_PAL.bootLit, 'fur');
          // Curled desert boot toe tip
          box(lx - 1, 2, 6, lx + 1, 3, 7, DC_PAL.bootLit, 'fur');
        });
      }
    },
  });
}

export const DUNE_CORSAIR_ENTRY = buildOutlawEntry({
  id: DUNE_CORSAIR_ID,
  name: '绯纱沙海掠影',
  nameEn: 'Sunspire Dune Corsair Scourge',
  lore: '活跃于琥珀峡谷赤壁商道的悍盗王子，绯红与黑曜丝绸面纱覆面，额前黄铜珠链生辉，斜披缀满劫掠金币的短披风，胸前日蛋白宝石胸针映照烈日黄沙。',
  biomeId: 'amber_canyon_badlands',
  subBiomeId: 'amber_canyon_badlands',
  polityId: 'sunspire_sultanate',
  belt: 'arid_frontier',
  bountyArchetype: 'desert_corsair_prince',
  campRole: 'canyon_ambush_chieftain',
  subBiomes: ['amber_canyon_badlands', 'red_mesa', 'sunspire_dunes', 'caravan_roads'],
  climateTags: ['arid', 'sun_scorched', 'canyon_wind'],
  tier: 3,
  rarityTier: 3,
  sizeTier: 'outlaw_corsair_captain',
  voxelSizeMeters: DC_VS,
  bounds: DC_BOUNDS,
  sharedMaterialKeys: DC_MATS,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'npc', 'outlaw', 'bounty', 'corsair', 'desert', 'hostile', 'biped', 'sunspire_sultanate'],
  combatStats: {
    level: 10,
    maxHp: 154,
    ac: 16,
    speed: 9.8,
    abilities: { STR: 13, DEX: 18, CON: 14, INT: 15, WIS: 13, CHA: 17 },
    actions: ['scimitar_whirl', 'mirage_feint'],
    xpReward: 630,
  },
  sockets: [
    { socketId: 'head', parentBoneId: 'head', position: { x: 0, y: 0.30, z: 0.14 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'hand_R', parentBoneId: 'arm_R', position: { x: 0.08, y: -0.58, z: 0.08 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'back_cloak', parentBoneId: 'torso', position: { x: 0, y: 0.44, z: -0.22 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
  ],
  motionProfile: DC_MOTION_PROFILE,
  eyeProfile: DC_EYE_PROFILE,
  eyeSockets: DC_EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#2e1a10', eyelidHex: '#8a5838' },
    mouth: { bone: 'head', lipHex: '#8a543c', backingHex: '#1c0f0e' },
    overlays: { eyeGlow01: 0.28, eyeGlowHex: '#f5a623' },
  },
  speciesTaxonomy: DC_SPECIES,
  variantMatrix: DUNE_CORSAIR_VARIANTS,
  iconRecipeCfg: { azimuthDeg: 32, elevationDeg: 18, primary: 'silk', secondary: 'brass', fixed: 'emissive_rune' },
  buildVisual: buildSunspireDuneCorsairScourgeVisual,
});
