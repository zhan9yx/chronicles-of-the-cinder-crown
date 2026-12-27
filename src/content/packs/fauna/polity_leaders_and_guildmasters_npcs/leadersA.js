/**
 * @file src/content/packs/fauna/polity_leaders_and_guildmasters_npcs/leadersA.js
 * Three regal polity leaders & grand guildmasters (vs = 0.024m..0.026m):
 *   1. `npc_ldr_morningstar_paladin_commander` (`kingdom_morningstar`, `wildflower_meadow`, vs = 0.026m)
 *   2. `npc_ldr_ironthorn_march_marshal` (`marches_ironthorn`, `alpine_frost_ridge`, vs = 0.026m)
 *   3. `npc_ldr_copperanvil_runelord_thane` (`commonwealth_copperanvil`, `terracotta_canyon`, vs = 0.024m)
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  buildLeaderEntry,
  buildLeaderNpcRig,
  hash3,
  makeEyeSockets,
} from './leaderRigKit.js';

// ============================================================================
// 1. Morningstar Paladin Commander (`kingdom_morningstar`, vs = 0.026m)
//    Regal gilded-and-ivory sovereign plate armor, flowing floor-length
//    crimson mantle with ermine collar, golden sunburst diadem crown,
//    commanding silver-streaked beard, warm cobalt eyes.
//    Materials: ['iron', 'brass', 'fabric', 'fur', 'skin_living', 'eye_cornea']
//    Draws: torso(4) + head(4) + arm_L(2) + arm_R(2) + leg_L(1) + leg_R(1) = 14
// ============================================================================

export const MORNINGSTAR_COMMANDER_ID = 'npc_ldr_morningstar_paladin_commander';
const MC_VS = 0.026;
const MC_MATS = Object.freeze(['iron', 'brass', 'fabric', 'fur', 'skin_living', 'eye_cornea']);
const MC_HEAD_PIVOT_Y = 56;
const MC_EYE_Y = 60;
const MC_EYE_Z = 4;

const MC_PAL = Object.freeze({
  ivoryPlateLit: paint('metal', 0xf2efe6, { variance: 0.03 }),
  ivoryPlateMid: paint('metal', 0xd6cfc0, { variance: 0.04 }),
  ivoryPlateDark: paint('metal', 0x9c9486, { variance: 0.04 }),
  steelDark: paint('metal', 0x454d5c, { variance: 0.05 }),
  goldLit: paint('metal', 0xf9db6d, { variance: 0.03 }),
  goldMid: paint('metal', 0xd9a42e, { variance: 0.04 }),
  goldDeep: paint('metal', 0x966b18, { variance: 0.05 }),
  crimsonLit: paint('silk', 0xcc2b36, { variance: 0.04 }),
  crimsonMid: paint('silk', 0x961c25, { variance: 0.04 }),
  crimsonDeep: paint('silk', 0x5c0f16, { variance: 0.05 }),
  ermineLit: paint('fur', 0xf5f3ee, { variance: 0.02 }),
  ermineShade: paint('fur', 0xdad5ca, { variance: 0.03 }),
  ermineSpot: 0x222024,
  beardSilver: paint('fur', 0xdbe0e8, { variance: 0.04 }),
  beardSlate: paint('fur', 0x9aa3b2, { variance: 0.05 }),
  beardDark: paint('fur', 0x58606e, { variance: 0.05 }),
  beltLeather: paint('fur', 0x4a2916, { variance: 0.04 }),
  skinLit: paint('plaster', 0xe8bfa0, { variance: 0.03 }),
  skinShade: paint('plaster', 0xc29576, { variance: 0.03 }),
});

// Even min / odd max voxel bounds aligned at vs = 0.026:
// x: [-20, 21] -> 42*vs = 1.092, min=-0.52, max=0.546 (wait: let's measure exact in probe)
const MC_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.494, y: 0, z: -0.286 }),
  max: Object.freeze({ x: 0.494, y: 1.924, z: 0.286 }),
});

const MC_MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'shield_bash',
  intelligenceTier: 'High',
  idle: 'guard',
  strideHz: 0.84,
  sway: 0.03,
  lateral: 0.015,
  counter: 0.045,
  crestLag: 0.08,
  breathHz: 0.27,
  breath: 0.008,
  curiosity: 0.22,
  windup: 0.36,
  strike: 0.18,
  recovery: 0.38,
});

const MC_EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.14,
  moodTint: Object.freeze([0.24, 0.52, 0.96]),
});

const MC_EYE_SOCKETS = makeEyeSockets({
  eyeY: MC_EYE_Y,
  eyeZ: MC_EYE_Z,
  headPivotY: MC_HEAD_PIVOT_Y,
  vs: MC_VS,
  irisHex: '#2b6ee6',
  eyelidHex: '#bc8f70',
});

const MC_SPECIES = Object.freeze({
  clade: 'human_morningstar_commander',
  archetype: 'humanoid_npc',
  intelligenceTier: 'High',
  dignityTier: 'SovereignCommander',
});

export const MORNINGSTAR_COMMANDER_VARIANTS = Object.freeze([
  Object.freeze({
    id: 'commander_sovereign_crimson',
    look: Object.freeze({ form: 'sovereign_crimson', polity: 'kingdom_morningstar' }),
    summaryZh: '晨星圣耀统帅：象牙鎏金统帅重铠、白鼬毛领曳地绯红王氅、黄金烈日冕冠与银丝长须',
  }),
  Object.freeze({
    id: 'commander_highcourt_royal',
    look: Object.freeze({ form: 'highcourt_royal', polity: 'kingdom_morningstar' }),
    summaryZh: '晨星议政礼服：白金浮雕礼甲、白鼬毛领皇家宝蓝曳地大氅与古金旭日冠冕',
  }),
]);

export function buildMorningstarPaladinCommanderVisual(ctx = {}) {
  const isRoyal = ctx.look?.form === 'highcourt_royal';
  const mantleLit = isRoyal ? paint('silk', 0x26488a, { variance: 0.04 }) : MC_PAL.crimsonLit;
  const mantleMid = isRoyal ? paint('silk', 0x1a3163, { variance: 0.04 }) : MC_PAL.crimsonMid;
  const mantleDeep = isRoyal ? paint('silk', 0x101e40, { variance: 0.05 }) : MC_PAL.crimsonDeep;
  const goldLit = isRoyal ? paint('metal', 0xffe396, { variance: 0.03 }) : MC_PAL.goldLit;
  const goldMid = isRoyal ? paint('metal', 0xc99c42, { variance: 0.04 }) : MC_PAL.goldMid;

  return buildLeaderNpcRig({
    id: MORNINGSTAR_COMMANDER_ID,
    voxelSizeMeters: MC_VS,
    ctx,
    motionProfile: MC_MOTION_PROFILE,
    materialKeys: MC_MATS,
    eyeSockets: MC_EYE_SOCKETS,
    speciesTaxonomy: MC_SPECIES,
    sculpt(part) {
      // 1. Torso: gilded ivory sovereign plate, floor-length crimson mantle w/ ermine collar (4 draws)
      part('torso', 'root', [0, 31, 0], [-14, 2, -16], [15, 58, 12], 'iron', ({ box, ellipsoid, superellipsoid, capeSheet, royalSkirt, rod }) => {
        // Sculpted ivory sovereign cuirass with vertical golden ribs
        superellipsoid(0.5, 46.8, 0.2, 9.2, 8.6, 5.8, 2.38, (x, y, z) => {
          const ax = Math.abs(x - 0.5);
          if (z >= 4.2 && (ax <= 0.7 || Math.abs(ax - 4.0) <= 0.55)) return goldLit(x, y, z);
          if (z >= 4.0) return MC_PAL.ivoryPlateLit(x, y, z);
          return z <= -3 ? MC_PAL.ivoryPlateDark(x, y, z) : MC_PAL.ivoryPlateMid(x, y, z);
        }, 'iron');
        superellipsoid(0.5, 36.8, 0.0, 7.6, 5.6, 5.2, 2.32, MC_PAL.ivoryPlateMid, 'iron');
        superellipsoid(0.5, 29.8, 0.0, 8.0, 4.6, 5.4, 2.35, MC_PAL.ivoryPlateDark, 'iron');

        // Inset internal torso neck stem strictly in x in [-1,2], z in [-1,2]
        box(-1, 51, -1, 2, 55, 2, MC_PAL.ivoryPlateMid, 'iron');
        // Gilded raised gorget rim
        ellipsoid(0.5, 53.5, -0.1, 5.8, 1.5, 4.8, goldMid, 'brass');

        // Gilded sovereign sunburst chest medallion (front z = 6..7)
        ellipsoid(0.5, 44.5, 6.2, 3.0, 3.0, 0.9, goldLit, 'brass');
        box(-3, 44, 6, 4, 45, 7, goldLit, 'brass');
        box(0, 41, 6, 1, 48, 7, goldLit, 'brass');
        box(-1, 43, 6, 2, 46, 7, mantleLit, 'fabric');

        // Royal ceremonial surcoat / armored tabard flaring over gilded tassets (y = 10..32)
        royalSkirt({
          yTop: 32,
          yBot: 11,
          hwTop: 6.4,
          hwBot: 9.2,
          zFTop: 5.5,
          zFBot: 7.0,
          zBTop: -5.2,
          zBBot: -6.8,
          slitBelow: 24,
          slitHalfW: 1.4,
          pleatAmp: 0.45,
          thick: 2,
          shadeFn: (x, y, z, t) => {
            const ax = Math.abs(x - 0.5);
            if (y <= 13 || ax >= 5.6 + 2.2 * t) return goldLit(x, y, z);
            if (Math.abs(ax - (2.2 + 0.8 * t)) <= 0.55) return goldMid(x, y, z);
            return z > 0 ? mantleLit(x, y, z) : mantleMid(x, y, z);
          },
          mat: (x, y, _z, t) => {
            const ax = Math.abs(x - 0.5);
            return (y <= 13 || ax >= 5.6 + 2.2 * t) ? 'brass' : 'fabric';
          },
        });
        // Solid ivory armor tassets peeking at thighs under parted royal surcoat
        for (const s of [-1, 1]) {
          const tx = s < 0 ? -7 : 5;
          box(tx, 18, -3, tx + 3, 29, 5, (x, y) => (
            y === 18 ? goldLit(x, y, 4) : y % 3 === 0 ? MC_PAL.ivoryPlateDark(x, y, 4) : MC_PAL.ivoryPlateLit(x, y, 4)
          ), 'iron');
        }

        // Majestic FLOOR-LENGTH CRIMSON MANTLE sweeping down to y = 2 (odd-aligned minZ = -14)
        capeSheet(54, 2, -5.6, 10.2, 13.6, (t) => 1.0 + 6.0 * t, 2, (x, y, z, t) => {
          const ax = Math.abs(x - 0.5);
          if (y <= 5) return MC_PAL.ermineLit(x, y, z);
          if (y <= 7 || ax >= 9.0 + 3.0 * t) return goldLit(x, y, z);
          // Bold centered gilded Morningstar sunburst cross on rear mantle
          const dy = Math.abs(y - 30);
          if (dy <= 8 && ax <= 0.9) return goldLit(x, y, z);
          if (Math.abs(y - 30) <= 1.1 && ax <= 5.0) return goldLit(x, y, z);
          if (dy + ax <= 4.2 && (dy >= 2.0 || ax >= 2.0)) return goldMid(x, y, z);
          return Math.sin((x - 0.5) * 0.55) > 0.3 ? mantleLit(x, y, z) : y < 18 ? mantleDeep(x, y, z) : mantleMid(x, y, z);
        }, 'fabric');
        // Solid floor-length anchor hem ensuring minZ = -14 cleanly survives LOD1
        box(-12, 2, -14, 13, 5, -10, (x, y) => (
          (y === 3 && Math.abs(x) % 4 === 1) ? MC_PAL.ermineSpot : MC_PAL.ermineLit(x, y, -12)
        ), 'fur');
        // Gold braid hem bar locking ermine edge to mantle
        box(-12, 6, -13, 13, 7, -10, goldLit, 'brass');
        // Solid upper shoulder bridge anchoring mantle directly into cuirass
        box(-10, 49, -7, 11, 54, 2, mantleMid, 'fabric');

        // Plush royal ERMINE COLLAR wrapping across shoulders with crisp black tail spots!
        superellipsoid(0.5, 52.8, -0.5, 10.6, 2.7, 6.4, 2.4, (x, y, z) => {
          const ix = Math.round(x);
          const iy = Math.round(y);
          if (iy === 52 && Math.abs(ix) % 4 === 2 && (z >= 4 || z <= -5)) return MC_PAL.ermineSpot;
          if (iy === 53 && Math.abs(ix) % 4 === 0 && (z >= 4 || z <= -5)) return MC_PAL.ermineSpot;
          return iy >= 54 ? MC_PAL.ermineLit(x, y, z) : MC_PAL.ermineShade(x, y, z);
        }, 'fur');
        // Draped ermine front lapel tabs kept cleanly recessed behind head beard plane (z = 3..4)
        for (const s of [-1, 1]) {
          box(s < 0 ? -6 : 4, 44, 3, s < 0 ? -4 : 6, 52, 4, (x, y) => (
            y === 47 && Math.abs(x - (s < 0 ? -5 : 5)) === 0 ? MC_PAL.ermineSpot : MC_PAL.ermineLit(x, y, 4)
          ), 'fur');
          ellipsoid(0.5 + s * 5.2, 50.8, 5.4, 1.8, 1.8, 1.0, goldLit, 'brass');
        }
        // Double golden sovereign clasp chain draped across chest
        rod([[-4.5, 50.2, 5.6, 0.85], [0.5, 48.0, 6.0, 0.85], [5.5, 50.2, 5.6, 0.85]], goldLit, 'brass');

        // Sovereign heavy leather sword-belt + gilded lion-buckle
        box(-8, 31, -6, 9, 34, 7, MC_PAL.beltLeather, 'fur');
        box(-2, 30, 6, 3, 35, 7, goldLit, 'brass');
        box(-1, 31, 6, 2, 34, 7, mantleLit, 'fabric');
      });

      // 2. Head: noble weathered kingly face, silver-streaked royal beard, golden sunburst diadem crown, cobalt eyes (4 draws)
      part('head', 'torso', [0, MC_HEAD_PIVOT_Y, 0], [-10, 52, -10], [11, 75, 10], 'skin_living', ({ box, clearBox, ellipsoid, rod, symmetricEyes }) => {
        box(-2, 54, -2, 3, 58, 3, MC_PAL.skinShade, 'skin_living');
        ellipsoid(0.5, 61.5, 0.2, 5.0, 5.4, 4.9, (x, y, z) => (
          z >= 2.2 ? MC_PAL.skinLit(x, y, z) : MC_PAL.skinShade(x, y, z)
        ), 'skin_living');
        box(-3, 57, 3, 4, 62, 5, MC_PAL.skinLit, 'skin_living');
        clearBox(-4, MC_EYE_Y, 6, 5, MC_EYE_Y + 1, 12);
        // Sculpted regal nose
        box(0, 58, 6, 1, 59, 6, MC_PAL.skinLit, 'skin_living');
        // Commanding silver-streaked eyebrows strictly at y = MC_EYE_Y + 2
        box(-3, MC_EYE_Y + 2, 5, -1, MC_EYE_Y + 2, 5, MC_PAL.beardSlate, 'fur');
        box(2, MC_EYE_Y + 2, 5, 4, MC_EYE_Y + 2, 5, MC_PAL.beardSlate, 'fur');

        // Full commanding SILVER-STREAKED ROYAL BEARD & sweeping mustache (strictly y <= MC_EYE_Y - 2, clear forward of gorget)
        const beardTone = (x, y, z) => {
          const streak = Math.sin((x - 0.5) * 1.45 + y * 0.1);
          if (streak > 0.25 || z >= 6.0) return MC_PAL.beardSilver(x, y, z);
          return streak < -0.5 ? MC_PAL.beardDark(x, y, z) : MC_PAL.beardSlate(x, y, z);
        };
        box(-3, 58, 5, 4, 58, 6, MC_PAL.beardSilver, 'fur');
        ellipsoid(0.5, 55.6, 4.2, 4.2, 3.0, 2.4, beardTone, 'fur');
        rod([[0.5, 55.2, 5.2, 2.7, 2.4, 1.9], [0.5, 51.4, 5.7, 2.0, 2.1, 1.5], [0.5, 49.0, 5.5, 1.4, 1.3, 1.2]], beardTone, 'fur');
        for (const s of [-1, 1]) {
          rod([[0.5 + s * 4.2, 60.0, 2.0, 1.4], [0.5 + s * 4.5, 56.2, 1.6, 1.5], [0.5 + s * 3.0, 53.8, 3.8, 1.5]], beardTone, 'fur');
        }

        // Regal silver-streaked swept-back sovereign hair
        ellipsoid(0.5, 65.2, -0.7, 5.5, 3.8, 5.5, beardTone, 'fur');
        ellipsoid(0.5, 60.8, -3.5, 5.4, 4.7, 3.1, beardTone, 'fur');
        for (const s of [-1, 1]) {
          rod([[0.5 + s * 4.8, 63.8, 1.2, 1.6], [0.5 + s * 5.2, 59.0, -1.2, 1.5], [0.5 + s * 4.8, 54.6, -2.8, 1.4]], beardTone, 'fur');
        }

        // Signature GOLDEN SUNBURST DIADEM CROWN with 7 radiating spires (odd maxY = 73 aligned to LOD1!)
        ellipsoid(0.5, 64.6, 0.2, 6.0, 1.1, 5.7, goldMid, 'brass');
        box(-5, 64, -5, 6, 65, 6, goldLit, 'brass');
        // Clear inner skull cavity top rim so hair stays rich behind crown
        // Tall central sunburst spire + flanking rays reaching maxY = 73
        box(-1, 65, 5, 2, 70, 6, goldLit, 'brass');
        box(0, 70, 5, 1, 73, 6, goldLit, 'brass');
        box(-3, 65, 5, -2, 69, 6, goldMid, 'brass');
        box(3, 65, 5, 4, 69, 6, goldMid, 'brass');
        // Flanking radial side & back crown spires
        for (const [sx, sz, h] of [[-5, 2, 68], [6, 2, 68], [-5, -2, 69], [6, -2, 69], [-3, -5, 68], [4, -5, 68], [0, -5, 70], [1, -5, 70]]) {
          box(sx, 65, sz, sx, h, sz, goldLit, 'brass');
        }
        // Subtle cobalt sapphire inset on front diadem band
        box(0, 65, 6, 1, 66, 6, mantleLit, 'brass');
        clearBox(-4, MC_EYE_Y, 6, 5, MC_EYE_Y + 1, 12);

        symmetricEyes(MC_EYE_Y, MC_EYE_Z, {
          irisHex: 0x2b6ee6,
          pupilHex: 0x0c1b3e,
          glintHex: 0xf7fbff,
        });
      });

      // 3-4. Sovereign gilded winged pauldrons + ivory plate arms & royal gauntlets (2 draws each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const px = s < 0 ? -11 : 12;
        const loX = s < 0 ? -22 : 6;
        const hiX = s < 0 ? -5 : 23;
        part(`arm_${side}`, 'torso', [px, 50, 0], [loX, 24, -8], [hiX, 62, 8], 'iron', ({ rod, ellipsoid, superellipsoid }) => {
          // Rolled cloth/steel shoulder cup with superellipsoid p=2.5
          superellipsoid(px + s * 0.9, 49.0, 0.2, 4.3, 4.4, 4.3, 2.5, MC_PAL.ivoryPlateLit, 'iron');
          rod([[px - s * 2.1, 49.5, 0.0, 3.3], [px + s * 1.4, 48.0, 0.2, 3.0]], MC_PAL.ivoryPlateMid, 'iron');
          rod(
            [
              [px + s * 2.0, 44.0, 0.4, 3.2],
              [px + s * 2.9, 35.0, 1.5, 2.9],
              [px + s * 3.3, 27.5, 2.6, 2.8],
            ],
            (x, y, z) => (z >= 1.2 ? MC_PAL.ivoryPlateLit(x, y, z) : MC_PAL.ivoryPlateMid(x, y, z)),
            'iron',
          );
          ellipsoid(px + s * 3.3, 26.8, 3.1, 2.6, 2.7, 2.6, MC_PAL.steelDark, 'iron');
          // Gilded elbow cop & sovereign cuff bands
          ellipsoid(px + s * 2.9, 35.5, 1.4, 3.4, 1.3, 3.3, goldLit, 'brass');
          ellipsoid(px + s * 3.3, 29.8, 2.4, 3.2, 1.2, 3.2, goldMid, 'brass');

          // Tiered sovereign gilded lion-wing pauldrons (exact even/odd alignment: arm_L minX=-18, arm_R maxX=19)
          superellipsoid(px + s * 1.2, 51.2, 0.2, 4.8, 3.4, 5.0, 2.45, goldMid, 'brass');
          rod(
            [
              [px + s * 2.0, 52.4, -0.4, 2.1, 2.2, 2.8],
              [px + s * 4.4, 56.2, -1.6, 1.8, 2.0, 2.3],
              [px + s * 6.0, 59.5, -2.8, 1.4, 1.8, 1.8],
            ],
            goldLit,
            'brass',
          );
          rod(
            [
              [px + s * 2.4, 51.0, -1.0, 1.8, 1.9, 2.4],
              [px + s * 4.6, 53.5, -2.6, 1.4, 1.7, 1.9],
              [px + s * 6.1, 55.4, -4.0, 1.1, 1.4, 1.5],
            ],
            goldMid,
            'brass',
          );
        });
      }

      // 5-6. Ivory fluted greaves & grounded gilded-trim steel sabatons y = 0..2 (1 draw each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const lx = s < 0 ? -4 : 5;
        const loX = s < 0 ? -10 : 1;
        const hiX = s < 0 ? 0 : 11;
        part(`leg_${side}`, 'torso', [lx, 26, 0], [loX, 0, -6], [hiX, 31, 10], 'iron', ({ rod, box, ellipsoid }) => {
          rod(
            [
              [lx, 28.0, 0.0, 3.7],
              [lx + s * 0.3, 15.5, 0.0, 3.5],
              [lx + s * 0.4, 4.0, 0.4, 3.4],
            ],
            (x, y, z) => (y >= 17 ? MC_PAL.ivoryPlateDark(x, y, z) : z >= 1.5 ? MC_PAL.ivoryPlateLit(x, y, z) : MC_PAL.ivoryPlateMid(x, y, z)),
            'iron',
          );
          ellipsoid(lx + s * 0.3, 15.8, 2.2, 2.9, 2.7, 2.5, goldLit, 'iron');
          box(lx - 3, 0, -4, lx + 3, 2, 4, MC_PAL.steelDark, 'iron');
          box(lx - 2, 0, 5, lx + 2, 2, 7, MC_PAL.ivoryPlateLit, 'iron');
          box(lx - 2, 3, -3, lx + 2, 4, 4, goldMid, 'iron');
        });
      }
    },
  });
}

export const MORNINGSTAR_COMMANDER_ENTRY = buildLeaderEntry({
  id: MORNINGSTAR_COMMANDER_ID,
  name: '晨星圣耀统帅',
  nameEn: 'Morningstar Paladin Commander',
  lore: '晨星王国的最高圣骑士统帅兼王座守卫长，身披象牙鎏金统帅重铠与白鼬毛领曳地绯红王氅，头戴烈日黄金冕冠，银丝长须威严垂胸，湛蓝双眸如晨光般沉稳。',
  biomeId: 'wildflower_meadow',
  polityId: 'kingdom_morningstar',
  profession: 'paladin_commander',
  subBiomes: ['wildflower_meadow', 'citadel_bastions', 'royal_courts', 'golden_plains'],
  tier: 4,
  rarityTier: 4,
  sizeTier: 'regal_humanoid_commander',
  role: 'morningstar_paladin_commander',
  voxelSizeMeters: MC_VS,
  bounds: MC_BOUNDS,
  sharedMaterialKeys: MC_MATS,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'npc', 'leader', 'polity_leader', 'quest_giver', 'paladin', 'commander', 'friendly', 'biped', 'kingdom_morningstar'],
  combatStats: {
    level: 14,
    maxHp: 210,
    ac: 20,
    speed: 8.0,
    abilities: { STR: 18, DEX: 12, CON: 18, INT: 14, WIS: 16, CHA: 19 },
    actions: ['sovereign_judgment', 'banner_of_dawn'],
    xpReward: 1200,
  },
  sockets: [
    { socketId: 'head', parentBoneId: 'head', position: { x: 0, y: 0.30, z: 0.14 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'hand_R', parentBoneId: 'arm_R', position: { x: 0.09, y: -0.60, z: 0.09 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'back_cloak', parentBoneId: 'torso', position: { x: 0, y: 0.45, z: -0.24 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
  ],
  motionProfile: MC_MOTION_PROFILE,
  eyeProfile: MC_EYE_PROFILE,
  eyeSockets: MC_EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#4f5662', eyelidHex: '#bc8f70' },
    mouth: { bone: 'head', lipHex: '#9e6a59', backingHex: '#2e1812' },
    overlays: { eyeGlow01: 0.12, eyeGlowHex: '#2b6ee6' },
  },
  speciesTaxonomy: MC_SPECIES,
  variantMatrix: MORNINGSTAR_COMMANDER_VARIANTS,
  iconRecipeCfg: { azimuthDeg: 32, elevationDeg: 18, primary: 'iron', secondary: 'fabric', fixed: 'brass' },
  buildVisual: buildMorningstarPaladinCommanderVisual,
});

// ============================================================================
// 2. Ironthorn March Marshal (`marches_ironthorn`, vs = 0.026m)
//    Towering black-iron fluted frontier general's harness draped in thick
//    snow-wolf fur cloak, silver-horned iron coronet, scarlet commander sash,
//    battle-scarred jaw, piercing ice-blue eyes.
//    Materials: ['iron', 'fur', 'fabric', 'brass', 'skin_living', 'eye_cornea']
//    Draws: torso(4) + head(4) + arm_L(2) + arm_R(2) + leg_L(1) + leg_R(1) = 14
// ============================================================================

export const IRONTHORN_MARSHAL_ID = 'npc_ldr_ironthorn_march_marshal';
const IM_VS = 0.026;
const IM_MATS = Object.freeze(['iron', 'fur', 'fabric', 'brass', 'skin_living', 'eye_cornea']);
const IM_HEAD_PIVOT_Y = 58;
const IM_EYE_Y = 62;
const IM_EYE_Z = 4;

const IM_PAL = Object.freeze({
  blackIronLit: paint('metal', 0x626c7a, { variance: 0.04 }),
  blackIronMid: paint('metal', 0x363d48, { variance: 0.05 }),
  blackIronDeep: paint('metal', 0x1e2229, { variance: 0.04 }),
  silverHornLit: paint('metal', 0xecf3f9, { variance: 0.03 }),
  silverHornMid: paint('metal', 0xaab7c7, { variance: 0.04 }),
  snowWolfLit: paint('fur', 0xf0f4f8, { variance: 0.03 }),
  snowWolfMid: paint('fur', 0xc2ccd6, { variance: 0.04 }),
  snowWolfDeep: paint('fur', 0x77828f, { variance: 0.05 }),
  scarletLit: paint('silk', 0xc9262e, { variance: 0.04 }),
  scarletMid: paint('silk', 0x8f181f, { variance: 0.05 }),
  scarletDeep: paint('silk', 0x570e13, { variance: 0.04 }),
  bronzeStar: paint('metal', 0xe6b858, { variance: 0.04 }),
  hairIron: paint('fur', 0x393e47, { variance: 0.05 }),
  hairFrost: paint('fur', 0x8d96a3, { variance: 0.04 }),
  beltDark: paint('fur', 0x261d17, { variance: 0.04 }),
  scarMark: 0x8f4539,
  skinLit: paint('plaster', 0xdbb89e, { variance: 0.03 }),
  skinShade: paint('plaster', 0xb38d74, { variance: 0.04 }),
});

const IM_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.494, y: 0, z: -0.286 }),
  max: Object.freeze({ x: 0.494, y: 1.976, z: 0.286 }),
});

const IM_MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'bear_maul',
  intelligenceTier: 'High',
  idle: 'guard',
  strideHz: 0.82,
  sway: 0.034,
  lateral: 0.018,
  counter: 0.045,
  crestLag: 0.08,
  breathHz: 0.26,
  breath: 0.009,
  curiosity: 0.2,
  windup: 0.48,
  strike: 0.22,
  recovery: 0.48,
});

const IM_EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.28,
  moodTint: Object.freeze([0.32, 0.82, 1.0]),
});

const IM_EYE_SOCKETS = makeEyeSockets({
  eyeY: IM_EYE_Y,
  eyeZ: IM_EYE_Z,
  headPivotY: IM_HEAD_PIVOT_Y,
  vs: IM_VS,
  irisHex: '#52ceff',
  eyelidHex: '#ac866d',
});

const IM_SPECIES = Object.freeze({
  clade: 'human_ironthorn_marshal',
  archetype: 'humanoid_npc',
  intelligenceTier: 'High',
  dignityTier: 'MarchMarshal',
});

export const IRONTHORN_MARSHAL_VARIANTS = Object.freeze([
  Object.freeze({
    id: 'marshal_snowwolf_scarlet',
    look: Object.freeze({ form: 'snowwolf_scarlet', polity: 'marches_ironthorn' }),
    summaryZh: '铁棘霜狼元帅：玄铁凹槽重甲、厚实雪狼大氅、银角铁冠、猩红指挥绶带与冰蓝寒眸',
  }),
  Object.freeze({
    id: 'marshal_ironfrost_oxblood',
    look: Object.freeze({ form: 'ironfrost_oxblood', polity: 'marches_ironthorn' }),
    summaryZh: '北境黑棘元帅：灰狼毛氅、暗绯统帅绶带、冷霜银角铁冠与暗钢甲胄',
  }),
]);

export function buildIronthornMarchMarshalVisual(ctx = {}) {
  const isOx = ctx.look?.form === 'ironfrost_oxblood';
  const wolfLit = isOx ? paint('fur', 0xc9d1d9, { variance: 0.04 }) : IM_PAL.snowWolfLit;
  const wolfMid = isOx ? paint('fur', 0x7b8691, { variance: 0.05 }) : IM_PAL.snowWolfMid;
  const wolfDeep = isOx ? paint('fur', 0x454d57, { variance: 0.05 }) : IM_PAL.snowWolfDeep;
  const sashLit = isOx ? paint('silk', 0x912936, { variance: 0.04 }) : IM_PAL.scarletLit;
  const sashMid = isOx ? paint('silk', 0x631922, { variance: 0.04 }) : IM_PAL.scarletMid;

  return buildLeaderNpcRig({
    id: IRONTHORN_MARSHAL_ID,
    voxelSizeMeters: IM_VS,
    ctx,
    motionProfile: IM_MOTION_PROFILE,
    materialKeys: IM_MATS,
    eyeSockets: IM_EYE_SOCKETS,
    speciesTaxonomy: IM_SPECIES,
    sculpt(part) {
      // 1. Torso: towering fluted black-iron harness, snow-wolf fur cloak, scarlet commander sash (4 draws)
      part('torso', 'root', [0, 32, 0], [-14, 4, -16], [15, 60, 12], 'iron', ({ box, ellipsoid, superellipsoid, capeSheet, royalSkirt, rod }) => {
        // Fluted black-iron towering general's cuirass
        superellipsoid(0.5, 48.2, 0.2, 9.6, 8.8, 6.0, 2.4, (x, y, z) => {
          const flute = Math.sin((x - 0.5) * 1.55) > 0.35;
          if (z >= 4.2) return flute ? IM_PAL.blackIronLit(x, y, z) : IM_PAL.blackIronMid(x, y, z);
          return z <= -3 ? IM_PAL.blackIronDeep(x, y, z) : IM_PAL.blackIronMid(x, y, z);
        }, 'iron');
        superellipsoid(0.5, 38.0, 0.0, 8.0, 5.8, 5.4, 2.35, IM_PAL.blackIronMid, 'iron');
        superellipsoid(0.5, 31.0, 0.0, 8.4, 4.6, 5.6, 2.35, IM_PAL.blackIronDeep, 'iron');
        // Inset internal torso neck stem strictly inside x in [-1,2], z in [-1,2]
        box(-1, 53, -1, 2, 57, 2, IM_PAL.blackIronMid, 'iron');
        // High jagged black-iron gorget rim
        ellipsoid(0.5, 55.2, -0.1, 5.8, 1.8, 5.0, IM_PAL.blackIronLit, 'iron');

        // Sculpted black-iron waist faulds & flaring wool command coat-skirt
        royalSkirt({
          yTop: 32,
          yBot: 13,
          hwTop: 7.4,
          hwBot: 9.8,
          zFTop: 5.5,
          zFBot: 6.8,
          zBTop: -5.4,
          zBBot: -6.8,
          slitBelow: 24,
          slitHalfW: 1.5,
          pleatAmp: 0.4,
          thick: 2,
          shadeFn: (x, y, z) => (
            y <= 15 || Math.abs(x - 0.5) >= 8.2 ? sashMid(x, y, z) : y >= 26 ? IM_PAL.blackIronLit(x, y, z) : IM_PAL.blackIronMid(x, y, z)
          ),
          mat: (_x, y) => (y <= 15 ? 'fabric' : 'iron'),
        });

        // Bold diagonal SCARLET COMMANDER SASH + hanging waist pennant (maxZ capped at 7)
        rod(
          [
            [7.0, 54.5, 4.0, 1.7, 1.9, 1.4],
            [1.6, 44.5, 6.0, 1.8, 1.9, 1.2],
            [-5.0, 35.0, 5.9, 1.8, 1.8, 1.2],
            [-7.6, 32.0, 4.0, 1.7, 1.7, 1.4],
          ],
          (x, y, z) => (Math.abs(Math.sin(y * 0.7)) < 0.25 ? sashMid(x, y, z) : sashLit(x, y, z)),
          'fabric',
        );
        // Hanging scarlet marshal ribbon banner off waist buckle
        box(-2, 16, 6, 3, 32, 7, (x, y) => (
          Math.abs(x - 0.5) >= 2.0 || y <= 18 ? IM_PAL.bronzeStar(x, y, 7) : sashLit(x, y, 7)
        ), 'fabric');

        // Brass marshal rank star chest medal + cloak clasp chains (maxZ = 7)
        ellipsoid(0.5, 45.2, 6.1, 2.2, 2.2, 0.9, IM_PAL.bronzeStar, 'brass');
        box(-5, 51, 5, -3, 53, 7, IM_PAL.bronzeStar, 'brass');
        box(4, 51, 5, 6, 53, 7, IM_PAL.bronzeStar, 'brass');
        rod([[-3.5, 52.0, 5.9, 0.85], [0.5, 49.8, 6.2, 0.8], [4.5, 52.0, 5.9, 0.85]], IM_PAL.bronzeStar, 'brass');

        // Heavy frontier war-belt
        box(-9, 32, -6, 10, 35, 7, IM_PAL.beltDark, 'fur');
        box(-2, 32, 6, 3, 35, 7, IM_PAL.bronzeStar, 'brass');

        // Signature THICK SNOW-WOLF FUR CLOAK (plush layered broad fur pelage down to y = 6!)
        const snowWolfColor = (x, y, z, t) => {
          const ax = Math.abs(x - 0.5);
          const tuft = Math.sin((x - 0.5) * 0.58 + Math.sin(y * 0.16) * 0.85);
          if (y <= 10 || t > 0.88) return tuft > -0.25 ? wolfLit(x, y, z) : wolfMid(x, y, z);
          if (ax <= 2.2) return tuft > 0.3 ? wolfMid(x, y, z) : wolfDeep(x, y, z);
          if (ax >= 8.2 + 1.8 * t) return wolfLit(x, y, z);
          return tuft > 0.1 ? wolfLit(x, y, z) : tuft < -0.55 ? wolfDeep(x, y, z) : wolfMid(x, y, z);
        };
        capeSheet(56, 6, -5.8, 10.6, 13.4, (t) => 1.2 + 4.8 * t, 3, snowWolfColor, 'fur');
        // Solid lower fur cloak hem lock ensuring minZ = -14 aligned to LOD1
        box(-12, 6, -14, 13, 9, -9, wolfLit, 'fur');
        box(-10, 50, -7, 11, 56, 2, wolfMid, 'fur');
        // Plush layered upper back wolf-pelt bolster for true winter cloak volume
        superellipsoid(0.5, 48.0, -6.4, 10.2, 6.2, 2.4, 2.4, (x, y, z) => (
          Math.abs(x - 0.5) <= 2.5 ? wolfDeep(x, y, z) : wolfLit(x, y, z)
        ), 'fur');
        // Thick shaggy snow-wolf shoulder ruff enveloping collar & back
        superellipsoid(0.5, 54.0, -0.6, 11.2, 3.2, 6.8, 2.35, (x, y, z) => (
          Math.sin((x - 0.5) * 0.7) > -0.1 || y >= 55 ? wolfLit(x, y, z) : z >= 3 ? wolfMid(x, y, z) : wolfDeep(x, y, z)
        ), 'fur');
        for (const s of [-1, 1]) {
          rod([[0.5 + s * 7.4, 54.5, 2.4, 2.6], [0.5 + s * 9.8, 50.0, 1.0, 2.3], [0.5 + s * 10.4, 45.2, -1.2, 1.8]], wolfLit, 'fur');
        }
      });

      // 2. Head: battle-scarred jaw, silver-horned iron coronet, rugged frosty hair, piercing ice-blue eyes (4 draws)
      part('head', 'torso', [0, IM_HEAD_PIVOT_Y, 0], [-14, 54, -10], [15, 76, 10], 'skin_living', ({ box, clearBox, ellipsoid, rod, symmetricEyes }) => {
        box(-2, 56, -2, 3, 60, 3, IM_PAL.skinShade, 'skin_living');
        ellipsoid(0.5, 63.5, 0.2, 5.1, 5.4, 5.0, (x, y, z) => {
          // Battle scar diagonally down left cheek and jaw
          if (((x === -2 && y >= 58 && y <= 60) || (x === -3 && y === 61)) && z >= 4) return IM_PAL.scarMark;
          return z >= 2.2 ? IM_PAL.skinLit(x, y, z) : IM_PAL.skinShade(x, y, z);
        }, 'skin_living');
        box(-3, 59, 3, 4, 64, 5, (x, y, z) => (
          x === -2 && y >= 58 && y <= 60 && z === 5 ? IM_PAL.scarMark : IM_PAL.skinLit(x, y, z)
        ), 'skin_living');
        clearBox(-4, IM_EYE_Y, 6, 5, IM_EYE_Y + 1, 12);
        // Strong northern nose + battle-scarred stern brow at y = IM_EYE_Y + 2
        box(0, 60, 6, 1, 61, 6, IM_PAL.skinLit, 'skin_living');
        box(-3, IM_EYE_Y + 2, 5, -1, IM_EYE_Y + 2, 5, IM_PAL.hairFrost, 'fur');
        box(2, IM_EYE_Y + 2, 5, 4, IM_EYE_Y + 2, 5, IM_PAL.hairIron, 'fur');

        // Square weathered jaw stubble / scarred cleft beard (y <= 59, keeps skin row clean)
        box(-3, 57, 4, 4, 58, 5, (x, y) => (
          x === -2 && y === 58 ? IM_PAL.scarMark : IM_PAL.hairIron(x, y, 5)
        ), 'fur');
        ellipsoid(0.5, 57.5, 2.8, 4.2, 1.8, 2.4, IM_PAL.hairFrost, 'fur');

        // Rugged iron-grey swept frontier hair
        ellipsoid(0.5, 67.2, -0.7, 5.6, 3.8, 5.6, (x, y, z) => (
          Math.sin((x - 0.5) * 1.1) > 0.25 ? IM_PAL.hairFrost(x, y, z) : IM_PAL.hairIron(x, y, z)
        ), 'fur');
        ellipsoid(0.5, 62.6, -3.5, 5.4, 4.6, 3.2, IM_PAL.hairIron, 'fur');

        // Signature SILVER-HORNED IRON CORONET (curved sweeping silver horns reaching maxY = 75!)
        ellipsoid(0.5, 66.8, 0.2, 6.0, 1.3, 5.7, IM_PAL.blackIronLit, 'iron');
        box(-5, 66, -5, 6, 68, 6, IM_PAL.blackIronMid, 'iron');
        // Raised spiked central brow crest
        box(-1, 67, 5, 2, 71, 6, IM_PAL.blackIronLit, 'iron');
        box(0, 71, 5, 1, 73, 6, IM_PAL.silverHornLit, 'iron');
        // Dramatic sweeping symmetric silver coronet horns (thicker commanding base)
        for (const s of [-1, 1]) {
          rod(
            [
              [0.5 + s * 5.2, 67.5, 0.8, 1.8, 1.8, 1.8],
              [0.5 + s * 8.4, 69.8, 1.2, 1.55, 1.55, 1.55],
              [0.5 + s * 10.6, 72.8, 0.4, 1.25, 1.25, 1.25],
              [0.5 + s * 9.8, 74.8, -0.8, 0.9, 0.95, 0.9],
            ],
            (_x, y, _z, t) => (t > 0.55 || y >= 73 ? IM_PAL.silverHornLit : IM_PAL.silverHornMid),
            'iron',
          );
        }
        clearBox(-4, IM_EYE_Y, 6, 5, IM_EYE_Y + 1, 12);

        symmetricEyes(IM_EYE_Y, IM_EYE_Z, {
          irisHex: 0x52ceff,
          pupilHex: 0x0a2538,
          glintHex: 0xf7ffff,
        });
      });

      // 3-4. Heavy black-iron fluted pauldrons draped in snow-wolf fur cuffs & gauntlets (2 draws each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const px = s < 0 ? -11 : 12;
        const loX = s < 0 ? -22 : 6;
        const hiX = s < 0 ? -5 : 23;
        part(`arm_${side}`, 'torso', [px, 52, 0], [loX, 25, -8], [hiX, 60, 8], 'iron', ({ rod, ellipsoid, superellipsoid }) => {
          superellipsoid(px + s * 1.1, 51.2, 0.2, 4.6, 4.4, 4.5, 2.5, IM_PAL.blackIronLit, 'iron');
          // Thick shaggy snow-wolf fur shoulder trim (aligned to even -18 / odd +19)
          superellipsoid(px + s * 1.3, 53.0, 0.0, 5.8, 2.6, 5.0, 2.4, (x, y, z) => (
            hash3(x, y, z, 37) > 0.48 ? wolfLit(x, y, z) : wolfMid(x, y, z)
          ), 'fur');
          rod([[px - s * 2.1, 51.2, 0.0, 3.4], [px + s * 1.5, 49.6, 0.2, 3.1]], IM_PAL.blackIronMid, 'iron');
          rod(
            [
              [px + s * 2.1, 45.2, 0.4, 3.3],
              [px + s * 3.0, 36.2, 1.5, 3.0],
              [px + s * 3.4, 28.5, 2.6, 2.9],
            ],
            (x, y, z) => (z >= 1.2 ? IM_PAL.blackIronLit(x, y, z) : IM_PAL.blackIronMid(x, y, z)),
            'iron',
          );
          ellipsoid(px + s * 3.4, 27.6, 3.1, 2.7, 2.8, 2.7, IM_PAL.blackIronDeep, 'iron');
          // Fur-lined iron cuff & spiked steel knuckle ridge
          ellipsoid(px + s * 3.0, 36.8, 1.4, 3.5, 1.5, 3.5, wolfLit, 'fur');
          ellipsoid(px + s * 3.4, 29.0, 4.3, 2.2, 1.2, 1.2, IM_PAL.silverHornLit, 'iron');
        });
      }

      // 5-6. Fluted black-iron greaves & grounded spiked snow-iron sabatons y = 0..2 (1 draw each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const lx = s < 0 ? -4 : 5;
        const loX = s < 0 ? -10 : 1;
        const hiX = s < 0 ? 0 : 11;
        part(`leg_${side}`, 'torso', [lx, 27, 0], [loX, 0, -6], [hiX, 32, 10], 'iron', ({ rod, box, ellipsoid }) => {
          rod(
            [
              [lx, 29.0, 0.0, 3.8],
              [lx + s * 0.3, 16.0, 0.0, 3.6],
              [lx + s * 0.4, 4.0, 0.4, 3.5],
            ],
            (x, y, z) => (y >= 17 ? IM_PAL.blackIronDeep(x, y, z) : z >= 1.5 ? IM_PAL.blackIronLit(x, y, z) : IM_PAL.blackIronMid(x, y, z)),
            'iron',
          );
          ellipsoid(lx + s * 0.3, 16.4, 2.3, 3.0, 2.8, 2.5, IM_PAL.silverHornMid, 'iron');
          box(lx - 3, 0, -4, lx + 3, 2, 4, IM_PAL.blackIronDeep, 'iron');
          box(lx - 2, 0, 5, lx + 2, 2, 7, IM_PAL.blackIronLit, 'iron');
          box(lx - 2, 3, -3, lx + 2, 4, 4, IM_PAL.silverHornMid, 'iron');
        });
      }
    },
  });
}

export const IRONTHORN_MARSHAL_ENTRY = buildLeaderEntry({
  id: IRONTHORN_MARSHAL_ID,
  name: '铁棘边地大元帅',
  nameEn: 'Ironthorn March Marshal',
  lore: '铁棘边地霜峰防线的铁血大元帅，身披厚重玄铁凹槽战甲与雪白巨狼大氅，头戴银角铁冠，猩红指挥绶带斜束胸前，伤痕累累的下颌配以寒芒慑人的冰蓝双眼。',
  biomeId: 'alpine_frost_ridge',
  polityId: 'marches_ironthorn',
  profession: 'march_marshal',
  subBiomes: ['alpine_frost_ridge', 'alpine_snowpeak', 'ironthorn_marches', 'citadel_bastions'],
  tier: 4,
  rarityTier: 4,
  sizeTier: 'towering_humanoid_general',
  role: 'ironthorn_march_marshal',
  voxelSizeMeters: IM_VS,
  bounds: IM_BOUNDS,
  sharedMaterialKeys: IM_MATS,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'npc', 'leader', 'polity_leader', 'quest_giver', 'marshal', 'general', 'friendly', 'biped', 'marches_ironthorn'],
  combatStats: {
    level: 14,
    maxHp: 224,
    ac: 19,
    speed: 8.5,
    abilities: { STR: 19, DEX: 14, CON: 19, INT: 13, WIS: 15, CHA: 16 },
    actions: ['frostmarch_cleave', 'ironhorn_rally'],
    xpReward: 1250,
  },
  sockets: [
    { socketId: 'head', parentBoneId: 'head', position: { x: 0, y: 0.31, z: 0.14 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'hand_R', parentBoneId: 'arm_R', position: { x: 0.09, y: -0.62, z: 0.09 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'back_cloak', parentBoneId: 'torso', position: { x: 0, y: 0.46, z: -0.24 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
  ],
  motionProfile: IM_MOTION_PROFILE,
  eyeProfile: IM_EYE_PROFILE,
  eyeSockets: IM_EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#252a33', eyelidHex: '#ac866d' },
    mouth: { bone: 'head', lipHex: '#8d5b50', backingHex: '#291714' },
    overlays: { eyeGlow01: 0.22, eyeGlowHex: '#52ceff' },
  },
  speciesTaxonomy: IM_SPECIES,
  variantMatrix: IRONTHORN_MARSHAL_VARIANTS,
  iconRecipeCfg: { azimuthDeg: 32, elevationDeg: 18, primary: 'iron', secondary: 'fur', fixed: 'fabric' },
  buildVisual: buildIronthornMarchMarshalVisual,
});

// ============================================================================
// 3. Copperanvil Runelord Thane (`commonwealth_copperanvil`, vs = 0.024m)
//    Stocky majestic dwarven king-thane wearing hammered bronze-and-gold
//    ceremonial lamellar armor, towering geometric runed forge-crown
//    (`emissive_rune` amber crest), triple-braided platinum-ringed white beard,
//    warm amber eyes.
//    Materials: ['brass', 'iron', 'fur', 'emissive_rune', 'skin_living', 'eye_cornea']
//    Draws: torso(3) + head(5) + arm_L(2) + arm_R(2) + leg_L(1) + leg_R(1) = 14
// ============================================================================

export const COPPERANVIL_THANE_ID = 'npc_ldr_copperanvil_runelord_thane';
const CT_VS = 0.024;
const CT_MATS = Object.freeze(['brass', 'iron', 'fur', 'emissive_rune', 'skin_living', 'eye_cornea']);
const CT_HEAD_PIVOT_Y = 44;
const CT_EYE_Y = 48;
const CT_EYE_Z = 4;

const CT_PAL = Object.freeze({
  bronzeLit: paint('metal', 0xe5a44e, { variance: 0.04 }),
  bronzeMid: paint('metal', 0xb87528, { variance: 0.04 }),
  bronzeDeep: paint('metal', 0x7a4814, { variance: 0.05 }),
  goldLamellar: paint('metal', 0xfad869, { variance: 0.03 }),
  platinumRing: paint('metal', 0xe8edf2, { variance: 0.03 }),
  ironDark: paint('metal', 0x343a44, { variance: 0.05 }),
  ironMid: paint('metal', 0x626c7a, { variance: 0.04 }),
  ironLit: paint('metal', 0x9aa4b2, { variance: 0.04 }),
  beardWhite: paint('fur', 0xf2f0eb, { variance: 0.02 }),
  beardPearl: paint('fur', 0xd6d2c9, { variance: 0.03 }),
  beardShade: paint('fur', 0xa6a197, { variance: 0.04 }),
  mantleBurgundy: paint('fur', 0x6e2420, { variance: 0.05 }),
  mantleDeep: paint('fur', 0x421310, { variance: 0.05 }),
  beltLeather: paint('fur', 0x402615, { variance: 0.04 }),
  runeCore: 0xfff8d6,
  runeMid: 0xffad29,
  runeEdge: 0xd15106,
  skinLit: paint('plaster', 0xe0a686, { variance: 0.03 }),
  skinShade: paint('plaster', 0xba8060, { variance: 0.04 }),
});

const CT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.456, y: 0, z: -0.24 }),
  max: Object.freeze({ x: 0.456, y: 1.536, z: 0.24 }),
});

const CT_MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'club_overhead',
  intelligenceTier: 'High',
  idle: 'guard',
  strideHz: 0.82,
  sway: 0.038,
  lateral: 0.024,
  counter: 0.04,
  crestLag: 0.07,
  breathHz: 0.27,
  breath: 0.01,
  curiosity: 0.19,
  windup: 0.5,
  strike: 0.22,
  recovery: 0.5,
});

const CT_EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.3,
  moodTint: Object.freeze([0.98, 0.68, 0.2]),
});

const CT_EYE_SOCKETS = makeEyeSockets({
  eyeY: CT_EYE_Y,
  eyeZ: CT_EYE_Z,
  headPivotY: CT_HEAD_PIVOT_Y,
  vs: CT_VS,
  irisHex: '#f5a623',
  eyelidHex: '#b37a5c',
});

const CT_SPECIES = Object.freeze({
  clade: 'dwarf_copperanvil_runelord',
  archetype: 'humanoid_npc',
  intelligenceTier: 'High',
  dignityTier: 'RunelordThane',
});

export const COPPERANVIL_THANE_VARIANTS = Object.freeze([
  Object.freeze({
    id: 'thane_bronze_amber',
    look: Object.freeze({ form: 'bronze_amber', polity: 'commonwealth_copperanvil' }),
    summaryZh: '铜砧符王领主：锤纹铜金札甲、暗绛皇家皮氅、高耸琥珀发光符文锻冠与三编铂环白须',
  }),
  Object.freeze({
    id: 'thane_gilded_obsidian',
    look: Object.freeze({ form: 'gilded_obsidian', polity: 'commonwealth_copperanvil' }),
    summaryZh: '赤熔古王领主：玄铜赤金札甲、黑铁毛氅、烈蓝发光符文王冠与铂环银须',
  }),
]);

export function buildCopperanvilRunelordThaneVisual(ctx = {}) {
  const isObs = ctx.look?.form === 'gilded_obsidian';
  const lamLit = isObs ? paint('metal', 0xd6b066, { variance: 0.04 }) : CT_PAL.goldLamellar;
  const lamMid = isObs ? paint('metal', 0x8f6b32, { variance: 0.04 }) : CT_PAL.bronzeLit;
  const lamDeep = isObs ? paint('metal', 0x523b1a, { variance: 0.05 }) : CT_PAL.bronzeDeep;
  const mantleMain = isObs ? paint('fur', 0x2e3138, { variance: 0.05 }) : CT_PAL.mantleBurgundy;
  const mantleEdge = isObs ? paint('fur', 0x1a1d24, { variance: 0.05 }) : CT_PAL.mantleDeep;
  const runeCore = isObs ? 0xe6fbff : CT_PAL.runeCore;
  const runeMid = isObs ? 0x38d2ff : CT_PAL.runeMid;
  const runeEdge = isObs ? 0x0e6eb5 : CT_PAL.runeEdge;

  return buildLeaderNpcRig({
    id: COPPERANVIL_THANE_ID,
    voxelSizeMeters: CT_VS,
    ctx,
    motionProfile: CT_MOTION_PROFILE,
    materialKeys: CT_MATS,
    eyeSockets: CT_EYE_SOCKETS,
    speciesTaxonomy: CT_SPECIES,
    sculpt(part) {
      // 1. Torso: stocky barrel chest in hammered bronze-and-gold lamellar + royal fur mantle (3 draws: brass, iron, fur)
      part('torso', 'root', [0, 22, 0], [-14, 6, -14], [15, 46, 12], 'brass', ({ box, ellipsoid, superellipsoid, capeSheet, royalSkirt }) => {
        const lamellar = (x, y, z) => {
          const row = Math.floor(y / 2);
          const colSlot = Math.abs(x + (row % 2)) % 3;
          if (y % 2 === 0 && colSlot === 0) return lamDeep(x, y, z);
          if (row % 2 === 0 && z >= 3) return lamLit(x, y, z);
          return z <= -3 ? lamDeep(x, y, z) : lamMid(x, y, z);
        };
        // Wide majestic dwarven king-thane barrel chest (front z tucked to <= 5 behind triple beard!)
        superellipsoid(0.5, 34.5, -0.4, 11.0, 8.2, 5.8, 2.42, lamellar, 'brass');
        superellipsoid(0.5, 24.5, -0.3, 9.8, 5.2, 5.6, 2.38, lamellar, 'brass');
        // Inset internal torso neck stem strictly in x in [-1,2], z in [-1,2]
        box(-1, 39, -1, 2, 43, 2, lamMid, 'brass');
        // Heavy hammered gold collar yoke
        ellipsoid(0.5, 41.8, -0.1, 6.8, 1.7, 5.4, lamLit, 'brass');

        // Ceremonial lamellar waist tassets & skirt flaring to y = 10
        royalSkirt({
          yTop: 24,
          yBot: 10,
          hwTop: 9.2,
          hwBot: 11.0,
          zFTop: 5.8,
          zFBot: 6.8,
          zBTop: -5.6,
          zBBot: -6.8,
          slitBelow: 16,
          slitHalfW: 1.4,
          pleatAmp: 0.35,
          thick: 2,
          shadeFn: (x, y, z) => (
            y <= 11 || Math.abs(x - 0.5) >= 9.4 ? lamLit(x, y, z) : y % 3 === 0 ? CT_PAL.ironMid(x, y, z) : lamellar(x, y, z)
          ),
          mat: (_x, y) => (y % 3 === 0 && y > 11 ? 'iron' : 'brass'),
        });

        // Thick heavy royal forge-thane leather belt & iron-and-gold anvil buckle
        box(-10, 21, -6, 11, 24, 7, CT_PAL.beltLeather, 'fur');
        box(-3, 20, 6, 4, 25, 7, CT_PAL.ironLit, 'iron');
        box(-2, 21, 6, 3, 24, 7, lamLit, 'brass');
        box(-1, 22, 6, 2, 23, 7, CT_PAL.ironDark, 'iron');

        // Regal sheared burgundy royal fur mantle cape down back to y = 8 (minZ = -12 aligned!)
        capeSheet(42, 8, -5.8, 10.6, 12.6, (t) => 0.8 + 4.4 * t, 2, (x, y, z, t) => {
          const ax = Math.abs(x - 0.5);
          if (y <= 11 || ax >= 9.6 + 1.8 * t) return lamLit(x, y, z);
          if (y === 12 || y === 13) return CT_PAL.beardWhite(x, y, z);
          // Hammered gold royal anvil emblem centered on rear mantle
          if (y >= 24 && y <= 27 && ax <= 4.2 - (27 - y) * 0.4) return lamLit(x, y, z);
          if (y >= 21 && y <= 23 && ax <= 2.2) return lamMid(x, y, z);
          if (y >= 18 && y <= 20 && ax <= 4.0) return lamLit(x, y, z);
          return Math.sin((x - 0.5) * 0.55) > 0.25 ? mantleMain(x, y, z) : mantleEdge(x, y, z);
        }, 'fur');
        box(-11, 8, -12, 12, 11, -10, mantleEdge, 'fur');
        // Solid shoulder fur mantle ruff tying cape flush to chest
        superellipsoid(0.5, 42.2, -0.4, 11.4, 2.2, 6.8, 2.4, mantleMain, 'fur');
        // Twin massive forged iron & bronze royal cape clasps on upper chest
        for (const s of [-1, 1]) {
          box(s < 0 ? -8 : 6, 38, 5, s < 0 ? -5 : 9, 41, 7, CT_PAL.ironLit, 'iron');
          box(s < 0 ? -7 : 7, 39, 6, s < 0 ? -6 : 8, 40, 7, lamLit, 'brass');
        }
      });

      // 2. Head: dwarven sovereign face, towering geometric runed forge-crown (`emissive_rune`), triple-braided platinum-ringed white beard, amber eyes (5 draws)
      part('head', 'torso', [0, CT_HEAD_PIVOT_Y, 0], [-10, 26, -10], [11, 65, 10], 'skin_living', ({ box, clearBox, ellipsoid, rod, symmetricEyes }) => {
        box(-2, 42, -2, 3, 46, 3, CT_PAL.skinShade, 'skin_living');
        ellipsoid(0.5, 49.5, 0.2, 5.4, 5.4, 5.1, (x, y, z) => (z >= 2.2 ? CT_PAL.skinLit(x, y, z) : CT_PAL.skinShade(x, y, z)), 'skin_living');
        box(-3, 45, 3, 4, 50, 5, CT_PAL.skinLit, 'skin_living');
        clearBox(-4, CT_EYE_Y, 6, 5, CT_EYE_Y + 1, 12);
        // Proud broad dwarven nose below eyes
        box(0, 46, 6, 1, 47, 7, CT_PAL.skinLit, 'skin_living');
        // Majestic snow-white bushy dwarven brows strictly at y = CT_EYE_Y + 2
        box(-4, CT_EYE_Y + 2, 5, -1, CT_EYE_Y + 2, 6, CT_PAL.beardWhite, 'fur');
        box(2, CT_EYE_Y + 2, 5, 5, CT_EYE_Y + 2, 6, CT_PAL.beardWhite, 'fur');

        // Thick regal snow-white hair framing crown back & temples
        ellipsoid(0.5, 52.8, -0.8, 5.8, 3.6, 5.6, CT_PAL.beardPearl, 'fur');
        ellipsoid(0.5, 48.2, -3.5, 5.6, 4.6, 3.2, CT_PAL.beardShade, 'fur');

        // Signature TRIPLE-BRAIDED PLATINUM-RINGED WHITE BEARD (3 distinct braids cascading cleanly!)
        const whiteBraid = (x, y) => (Math.sin(y * 1.45 + x * 0.4) > 0.15 ? CT_PAL.beardWhite(x, y, 6) : CT_PAL.beardPearl(x, y, 6));
        // Wide royal mustache tucked cleanly at y = 45 (below nose)
        box(-4, 45, 4, 5, 45, 6, CT_PAL.beardWhite, 'fur');
        box(-5, 44, 1, 6, 45, 5, CT_PAL.beardPearl, 'fur');
        // Center grand royal braid (longest, reaching y = 27, cleanly proud of chest z = 5!)
        rod(
          [
            [0.5, 44.2, 5.4, 1.9, 1.9, 1.7],
            [0.5, 37.5, 6.2, 1.75, 1.7, 1.5],
            [0.5, 30.8, 6.2, 1.5, 1.45, 1.35],
            [0.5, 27.2, 6.0, 1.2, 1.2, 1.1],
          ],
          whiteBraid,
          'fur',
        );
        // Trimmed beveled platinum-silver metal rings clamping center braid (maxZ = 7)
        box(-1, 39, 5, 2, 40, 7, CT_PAL.platinumRing, 'brass');
        box(-1, 33, 5, 2, 34, 7, CT_PAL.platinumRing, 'brass');
        // Left & Right flanking braids (reaching y = 31) with crisp narrow platinum rings
        for (const s of [-1, 1]) {
          const bx = 0.5 + s * 4.5;
          rod(
            [
              [bx, 44.0, 5.0, 1.7, 1.7, 1.5],
              [bx + s * 0.5, 38.0, 5.8, 1.55, 1.5, 1.4],
              [bx + s * 0.7, 31.8, 5.9, 1.3, 1.3, 1.25],
            ],
            whiteBraid,
            'fur',
          );
          const rx0 = Math.round(bx + s * 0.5) - 1;
          const rx1 = Math.round(bx + s * 0.5) + 1;
          box(rx0, 39, 5, rx1, 40, 7, CT_PAL.platinumRing, 'brass');
          box(rx0, 34, 5, rx1, 35, 7, CT_PAL.platinumRing, 'brass');
        }

        // Signature TOWERING GEOMETRIC RUNED FORGE-CROWN (stepped ziggurat battlements, maxY = 63 aligned!)
        box(-6, 52, -5, 7, 56, 6, (x, y, z) => (
          y === 52 || y === 56 ? lamLit(x, y, z) : lamMid(x, y, z)
        ), 'brass');
        // Stepped geometric battlement towers around crown rim
        box(-6, 57, -5, -4, 60, -3, lamLit, 'brass');
        box(5, 57, -5, 7, 60, -3, lamLit, 'brass');
        box(-6, 57, 3, -4, 60, 5, lamLit, 'brass');
        box(5, 57, 3, 7, 60, 5, lamLit, 'brass');
        // Towering stepped front forge-crest gable reaching odd maxY = 63
        box(-3, 57, 4, 4, 60, 6, lamLit, 'brass');
        box(-2, 61, 4, 3, 62, 6, lamLit, 'brass');
        box(-1, 63, 4, 2, 63, 6, lamLit, 'brass');
        // Back stepped battlement keeping crown stately from 360 degrees
        box(-2, 57, -5, 3, 61, -4, lamMid, 'brass');

        // Glowing AMBER FORGE-CREST RUNE (`emissive_rune`) blazing on front & side crown faces!
        box(-1, 54, 5, 2, 60, 7, (x, y, z) => {
          const d = Math.abs(x - 0.5) + Math.abs(y - 57.0) * 0.6;
          if (d <= 1.2 && z >= 6) return runeCore;
          if (d <= 2.3) return runeMid;
          return runeEdge;
        }, 'emissive_rune');
        // Side crown runic slits so forge glow reads from profile angles too
        box(-6, 54, -1, -6, 55, 2, runeMid, 'emissive_rune');
        box(7, 54, -1, 7, 55, 2, runeMid, 'emissive_rune');
        box(-1, 54, -5, 2, 56, -5, runeMid, 'emissive_rune');
        clearBox(-4, CT_EYE_Y, 6, 5, CT_EYE_Y + 1, 12);

        symmetricEyes(CT_EYE_Y, CT_EYE_Z, {
          irisHex: isObs ? 0x38d2ff : 0xf5a623,
          pupilHex: isObs ? 0x072638 : 0x381d04,
          glintHex: 0xfffef0,
        });
      });

      // 3-4. Heavy bronze-and-gold lamellar pauldrons + dark forged gauntlets (2 draws each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const px = s < 0 ? -12 : 13;
        const loX = s < 0 ? -22 : 7;
        const hiX = s < 0 ? -6 : 23;
        part(`arm_${side}`, 'torso', [px, 38, 0], [loX, 16, -6], [hiX, 46, 8], 'brass', ({ rod, ellipsoid, superellipsoid }) => {
          superellipsoid(px + s * 1.1, 37.8, 0.2, 4.8, 4.6, 4.6, 2.5, (x, y) => (
            y % 2 === 0 ? lamLit(x, y, 2) : lamMid(x, y, 2)
          ), 'brass');
          rod([[px - s * 2.2, 37.5, 0.0, 3.6], [px + s * 1.4, 36.2, 0.2, 3.2]], lamMid, 'brass');
          rod(
            [
              [px + s * 2.0, 33.5, 0.4, 3.5],
              [px + s * 2.7, 29.0, 0.9, 3.3],
            ],
            lamMid,
            'brass',
          );
          // Heavy forged iron royal gauntlets with gold trim cuffs
          rod(
            [
              [px + s * 2.8, 29.0, 1.1, 3.6],
              [px + s * 3.2, 21.5, 2.4, 3.4],
            ],
            CT_PAL.ironDark,
            'iron',
          );
          ellipsoid(px + s * 3.2, 19.8, 3.0, 3.1, 3.0, 3.1, CT_PAL.ironMid, 'iron');
          ellipsoid(px + s * 2.8, 29.4, 1.2, 3.9, 1.3, 3.8, lamLit, 'brass');
        });
      }

      // 5-6. Short stout dwarven iron-shod greaves & heavy forge boots y = 0..2 (1 draw each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const lx = s < 0 ? -5 : 6;
        const loX = s < 0 ? -11 : 1;
        const hiX = s < 0 ? 0 : 12;
        part(`leg_${side}`, 'torso', [lx, 18, 0], [loX, 0, -6], [hiX, 23, 10], 'iron', ({ rod, box, ellipsoid }) => {
          rod(
            [
              [lx, 20.0, 0.0, 4.2],
              [lx + s * 0.2, 11.0, 0.0, 4.0],
              [lx + s * 0.3, 4.0, 0.3, 4.0],
            ],
            (x, y, z) => (y >= 10 ? CT_PAL.ironMid(x, y, z) : CT_PAL.ironDark(x, y, z)),
            'iron',
          );
          ellipsoid(lx + s * 0.2, 9.8, 0.4, 4.4, 1.6, 4.4, lamLit, 'iron');
          box(lx - 4, 0, -4, lx + 4, 2, 4, CT_PAL.ironDark, 'iron');
          box(lx - 3, 0, 5, lx + 3, 2, 7, CT_PAL.ironLit, 'iron');
          box(lx - 3, 3, -3, lx + 3, 4, 4, lamMid, 'iron');
        });
      }
    },
  });
}

export const COPPERANVIL_THANE_ENTRY = buildLeaderEntry({
  id: COPPERANVIL_THANE_ID,
  name: '铜砧符王领主',
  nameEn: 'Copperanvil Runelord Thane',
  lore: '铜砧联邦山腹炉殿的世袭符王，身着锤纹青铜与赤金礼制札甲，高耸的几何符文锻冠嵌有炙烈琥珀发光徽记，三股铂环束缚的雪白长须垂于胸前，目光炯炯如炉火琥珀。',
  biomeId: 'terracotta_canyon',
  polityId: 'commonwealth_copperanvil',
  profession: 'runelord_thane',
  subBiomes: ['terracotta_canyon', 'amber_canyon_badlands', 'copperanvil_delves', 'forge_halls'],
  tier: 4,
  rarityTier: 4,
  sizeTier: 'stocky_dwarf_king',
  role: 'copperanvil_runelord_thane',
  voxelSizeMeters: CT_VS,
  bounds: CT_BOUNDS,
  sharedMaterialKeys: CT_MATS,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'npc', 'leader', 'polity_leader', 'quest_giver', 'dwarf', 'king', 'thane', 'friendly', 'biped', 'commonwealth_copperanvil'],
  combatStats: {
    level: 14,
    maxHp: 230,
    ac: 20,
    speed: 6.5,
    abilities: { STR: 19, DEX: 10, CON: 20, INT: 17, WIS: 15, CHA: 16 },
    actions: ['runelord_decree', 'anvil_crown_flare'],
    xpReward: 1260,
  },
  sockets: [
    { socketId: 'head', parentBoneId: 'head', position: { x: 0, y: 0.25, z: 0.14 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'crown_rune', parentBoneId: 'head', position: { x: 0.01, y: 0.36, z: 0.15 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'hand_R', parentBoneId: 'arm_R', position: { x: 0.08, y: -0.44, z: 0.08 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
  ],
  motionProfile: CT_MOTION_PROFILE,
  eyeProfile: CT_EYE_PROFILE,
  eyeSockets: CT_EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#8d887e', eyelidHex: '#b37a5c' },
    mouth: { bone: 'head', lipHex: '#945a47', backingHex: '#2e1610' },
    overlays: { eyeGlow01: 0.24, eyeGlowHex: '#f5a623' },
  },
  speciesTaxonomy: CT_SPECIES,
  variantMatrix: COPPERANVIL_THANE_VARIANTS,
  iconRecipeCfg: { azimuthDeg: 32, elevationDeg: 18, primary: 'brass', secondary: 'fur', fixed: 'emissive_rune' },
  buildVisual: buildCopperanvilRunelordThaneVisual,
});
