/**
 * @file src/content/packs/fauna/frontier_travelers_and_scouts_npcs/travelersA.js
 * Three articulated frontier road-encounter travelers & scouts (vs = 0.025m..0.026m):
 *   1. `npc_frt_steppe_falconer_scout` (`neutral_steppe_nomad_khanate`, `steppe_windgrass_plateau`, vs = 0.025m)
 *   2. `npc_frt_greyharbor_fisher_captain` (`kingdom_greyharbor_south`, `coastal_saltmarsh_harbor`, vs = 0.026m)
 *   3. `npc_frt_alpine_mountaineer_guide` (`marches_ironthorn`, `alpine_frost_ridge`, vs = 0.025m)
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  buildFrontierEntry,
  buildFrontierNpcRig,
  hash3,
  makeEyeSockets,
} from './frontierRigKit.js';

// ============================================================================
// 1. Steppe Falconer Scout (`neutral_steppe_nomad_khanate`, vs = 0.025m)
//    Fur-trimmed crimson-and-ochre steppe riding coat, tall feathered nomadic
//    cap, thick leather hawking gauntlet on left arm, quiver & braided
//    horsehair sash, keen dark-amber eyes.
//    Materials: ['fabric', 'fur', 'feather', 'brass', 'skin_living', 'eye_cornea'] (14 draws)
// ============================================================================

export const STEPPE_FALCONER_ID = 'npc_frt_steppe_falconer_scout';
const SF_VS = 0.025;
const SF_MATS = Object.freeze(['fabric', 'fur', 'feather', 'brass', 'skin_living', 'eye_cornea']);
const SF_HEAD_PIVOT_Y = 55;
const SF_EYE_Y = 60;
const SF_EYE_Z = 4;

const SF_PAL = Object.freeze({
  crimsonLit: paint('silk', 0xc43632, { variance: 0.04 }),
  crimsonMid: paint('silk', 0x912121, { variance: 0.05 }),
  crimsonDeep: paint('silk', 0x5c1215, { variance: 0.05 }),
  ochreLit: paint('silk', 0xe6a83a, { variance: 0.04 }),
  ochreMid: paint('silk', 0xb87e22, { variance: 0.05 }),
  ochreDeep: paint('silk', 0x7a5014, { variance: 0.05 }),
  furLit: paint('fur', 0xf0e8d8, { variance: 0.04 }),
  furMid: paint('fur', 0xc7bba4, { variance: 0.05 }),
  furDeep: paint('fur', 0x8f826b, { variance: 0.05 }),
  gauntletLit: paint('fur', 0x8a4e26, { variance: 0.05 }),
  gauntletMid: paint('fur', 0x5e3317, { variance: 0.05 }),
  gauntletDark: paint('fur', 0x381d0d, { variance: 0.04 }),
  hairDark: paint('fur', 0x261a14, { variance: 0.05 }),
  hairMid: paint('fur', 0x422d22, { variance: 0.05 }),
  horsehairIvory: paint('fur', 0xe6dfd0, { variance: 0.04 }),
  plumeLit: paint('silk', 0xf2e4c4, { variance: 0.04 }),
  plumeMid: paint('silk', 0xc48b48, { variance: 0.05 }),
  plumeTip: paint('silk', 0x4a2f1d, { variance: 0.05 }),
  fletchCrimson: paint('silk', 0xd63c35, { variance: 0.04 }),
  brassLit: paint('metal', 0xf0ca62, { variance: 0.04 }),
  brassMid: paint('metal', 0xbf912c, { variance: 0.05 }),
  brassDeep: paint('metal', 0x805c18, { variance: 0.05 }),
  bootLeather: paint('fur', 0x3d2416, { variance: 0.05 }),
  bootCuff: paint('fur', 0x6b4328, { variance: 0.05 }),
  skinLit: paint('plaster', 0xdca780, { variance: 0.03 }),
  skinShade: paint('plaster', 0xb5815c, { variance: 0.04 }),
});

// Declared bounds aligned to exact even-min / odd-max extremal voxels (0.00% declared & LOD drift)
const SF_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.4, y: 0, z: -0.25 }),
  max: Object.freeze({ x: 0.4, y: 1.9, z: 0.25 }),
});

const SF_MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'raptor_talon_dive',
  intelligenceTier: 'High',
  idle: 'guard',
  strideHz: 0.98,
  sway: 0.038,
  lateral: 0.018,
  counter: 0.06,
  crestLag: 0.14,
  breathHz: 0.34,
  breath: 0.008,
  curiosity: 0.32,
  windup: 0.32,
  strike: 0.16,
  recovery: 0.36,
});

const SF_EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.14,
  moodTint: Object.freeze([0.78, 0.48, 0.10]),
});

const SF_EYE_SOCKETS = makeEyeSockets({
  eyeY: SF_EYE_Y,
  eyeZ: SF_EYE_Z,
  headPivotY: SF_HEAD_PIVOT_Y,
  vs: SF_VS,
  irisHex: '#b86e14',
  eyelidHex: '#ad7a56',
});

const SF_SPECIES = Object.freeze({
  clade: 'human_steppe_falconer',
  archetype: 'humanoid_npc',
  intelligenceTier: 'High',
  dignityTier: 'FrontierScout',
});

export const STEPPE_FALCONER_VARIANTS = Object.freeze([
  Object.freeze({
    id: 'falconer_crimson_ochre',
    look: Object.freeze({ form: 'crimson_ochre', polity: 'neutral_steppe_nomad_khanate' }),
    summaryZh: '草原训鹰斥候：绯红赭黄毛边骑袍、羽饰游牧高冠、左臂厚革训鹰护腕、背筒箭羽与马鬃编带',
  }),
  Object.freeze({
    id: 'falconer_cobalt_sable',
    look: Object.freeze({ form: 'cobalt_sable', polity: 'neutral_steppe_nomad_khanate' }),
    summaryZh: '苍原雪隼斥候：靛青藏金骑袍、玄貂毛边高帽、银尖苍羽与深栗训鹰护甲',
  }),
]);

export function buildSteppeFalconerScoutVisual(ctx = {}) {
  const isCobalt = ctx.look?.form === 'cobalt_sable';
  const coatLit = isCobalt ? paint('silk', 0x32589c, { variance: 0.04 }) : SF_PAL.crimsonLit;
  const coatMid = isCobalt ? paint('silk', 0x223e73, { variance: 0.05 }) : SF_PAL.crimsonMid;
  const coatDeep = isCobalt ? paint('silk', 0x14264a, { variance: 0.05 }) : SF_PAL.crimsonDeep;
  const panelLit = isCobalt ? paint('silk', 0xdca03e, { variance: 0.04 }) : SF_PAL.ochreLit;
  const panelMid = isCobalt ? paint('silk', 0xad7826, { variance: 0.05 }) : SF_PAL.ochreMid;
  const furLit = isCobalt ? paint('fur', 0x6e6a68, { variance: 0.05 }) : SF_PAL.furLit;
  const furMid = isCobalt ? paint('fur', 0x4a4645, { variance: 0.05 }) : SF_PAL.furMid;
  const furDeep = isCobalt ? paint('fur', 0x2b2827, { variance: 0.05 }) : SF_PAL.furDeep;
  const fletchAlt = isCobalt ? paint('silk', 0x56a4f5, { variance: 0.04 }) : SF_PAL.fletchCrimson;

  return buildFrontierNpcRig({
    id: STEPPE_FALCONER_ID,
    voxelSizeMeters: SF_VS,
    ctx,
    motionProfile: SF_MOTION_PROFILE,
    materialKeys: SF_MATS,
    eyeSockets: SF_EYE_SOCKETS,
    speciesTaxonomy: SF_SPECIES,
    sculpt(part) {
      // 1. Torso: fur-trimmed crimson-and-ochre steppe riding coat, diagonal overlap, quiver & horsehair sash (4 draws)
      part('torso', 'root', [0, 31, 0], [-14, 12, -14], [15, 58, 12], 'fabric', ({ box, ellipsoid, superellipsoid, rod }) => {
        // Tailored steppe deel chest & waist with ochre side-overlap lapel
        superellipsoid(0.5, 46.2, 0.2, 8.2, 8.0, 5.4, 2.38, (x, y, z) => {
          const diag = (x - 0.5) * 0.85 + (y - 46) * 0.72;
          if (z >= 3.8 && diag > 1.8 && diag < 5.0) return panelLit(x, y, z);
          if (z >= 3.8 && diag >= 5.0) return panelMid(x, y, z);
          return z >= 3.4 ? coatLit(x, y, z) : z <= -3.0 ? coatDeep(x, y, z) : coatMid(x, y, z);
        }, 'fabric');
        superellipsoid(0.5, 36.2, 0.0, 7.0, 5.5, 4.9, 2.32, (x, y, z) => (
          z >= 3.5 && x >= 1 ? panelMid(x, y, z) : coatMid(x, y, z)
        ), 'fabric');

        // Inset internal torso neck stem (x in [-1,2], z in [-1,2])
        box(-1, 51, -1, 2, 55, 2, coatDeep, 'fabric');

        // Layered flared riding coat skirt (split front/back for riding astride, fur-trimmed bottom hem)
        for (let y = 14; y <= 32; y += 1) {
          const t = (32 - y) / 18;
          const hw = 6.8 + 2.6 * t;
          const zF = Math.round(5.0 + 1.2 * t);
          const zB = Math.round(-5.0 - 1.3 * t);
          for (let x = Math.round(0.5 - hw); x <= Math.round(0.5 + hw); x += 1) {
            // Front riding slit below waist belt
            if (y <= 22 && Math.abs(x - 0.5) <= 0.7) continue;
            // Rear riding slit
            if (y <= 20 && Math.abs(x - 0.5) <= 0.6) continue;
            const isHemFur = y <= 16;
            const isEdge = Math.abs(x - 0.5) >= hw - 1.0;
            const isOchreBand = y === 17 || y === 18 || (x >= 2 && x <= 4 && y >= 23);
            if (isHemFur) {
              box(x, y, zF - 1, x, y, zF, hash3(x, y, zF, 11) > 0.4 ? furLit : furMid, 'fur');
              box(x, y, zB, x, y, zB + 1, furMid, 'fur');
            } else {
              const colF = isEdge ? furLit : isOchreBand ? panelLit : y >= 25 ? coatLit : coatMid;
              const matF = isEdge ? 'fur' : 'fabric';
              box(x, y, zF - 1, x, y, zF, colF, matF);
              box(x, y, zB, x, y, zB + 1, isEdge ? furMid : isOchreBand ? panelMid : coatDeep, matF);
            }
          }
          // Side skirt panels closing coat silhouette
          for (const s of [-1, 1]) {
            const sx = s < 0 ? Math.round(0.5 - hw) : Math.round(0.5 + hw);
            const matS = y <= 16 ? 'fur' : 'fabric';
            const colS = y <= 16 ? furMid : y <= 18 ? panelMid : coatDeep;
            box(sx - (s < 0 ? 0 : 1), y, zB + 1, sx + (s < 0 ? 1 : 0), y, zF - 1, colS, matS);
          }
        }

        // Plush upturned steppe fur collar wrapping shoulders cleanly below chin
        superellipsoid(0.5, 51.8, -0.3, 9.2, 2.5, 5.9, 2.35, (x, y, z) => (
          Math.sin((x - 0.5) * 1.1) > 0.1 || y >= 53 ? furLit(x, y, z) : furMid(x, y, z)
        ), 'fur');
        // Fur trim stripe curving along diagonal breast flap
        rod([[-5.2, 51.5, 4.9, 1.4], [0.8, 46.2, 6.2, 1.3], [5.8, 41.0, 5.4, 1.2]], furLit, 'fur');

        // Brass nomadic toggle frog clasps securing diagonal coat flap
        for (const [fx, fy] of [[-1.5, 48.0], [1.8, 45.0], [4.6, 42.0]]) {
          box(Math.round(fx), Math.round(fy), 6, Math.round(fx + 1), Math.round(fy), 7, SF_PAL.brassLit, 'brass');
        }

        // Broad braided leather belt + embossed brass khaganate medallion buckle (maxZ = 7 aligned)
        box(-8, 31, -6, 9, 34, 7, SF_PAL.gauntletDark, 'fur');
        box(-2, 31, 6, 3, 34, 7, (x, y) => (
          Math.abs(x - 0.5) <= 0.7 && (y === 32 || y === 33) ? SF_PAL.brassDeep(x, y, 7) : SF_PAL.brassLit(x, y, 7)
        ), 'brass');
        // Braided crimson-and-ivory horsehair sash cord hanging over right hip
        rod(
          [
            [6.8, 32.0, 5.2, 1.25],
            [8.2, 26.5, 5.4, 1.2],
            [8.8, 20.5, 4.8, 1.15],
            [9.0, 16.0, 4.4, 1.3],
          ],
          (x, y) => (y <= 18 ? SF_PAL.horsehairIvory(x, y, 5) : Math.floor(y) % 3 === 0 ? coatLit(x, y, 5) : SF_PAL.horsehairIvory(x, y, 5)),
          'fur',
        );
        // Brass sash cinch bead above hanging tassel
        box(7, 29, 4, 9, 30, 6, SF_PAL.brassMid, 'brass');
        // Second shorter braided tail on sash
        rod([[5.8, 31.8, 5.4, 1.1], [6.6, 25.0, 5.6, 1.05], [7.0, 19.5, 5.4, 1.15]], (x, y) => (
          y <= 21 ? SF_PAL.horsehairIvory(x, y, 5) : SF_PAL.gauntletLit(x, y, 5)
        ), 'fur');

        // Angled steppe bow-quiver strapped across back (`fur` body + `brass` bands + `feather` arrow fletchings)
        rod(
          [
            [-4.6, 28.0, -7.2, 2.5, 2.3, 2.3],
            [-0.4, 38.0, -8.2, 2.6, 2.4, 2.4],
            [3.8, 48.0, -8.6, 2.8, 2.5, 2.5],
          ],
          (x, y, z) => (y >= 46 || y <= 30 ? SF_PAL.gauntletDark(x, y, z) : SF_PAL.gauntletMid(x, y, z)),
          'fur',
        );
        // Solid rear mounting strap anchoring quiver flush into back
        box(-4, 34, -7, 4, 42, -4, SF_PAL.gauntletDark, 'fur');
        // Brass quiver mouth rim & mid band
        ellipsoid(3.8, 48.0, -8.6, 3.0, 1.2, 2.7, SF_PAL.brassLit, 'brass');
        ellipsoid(-0.4, 38.0, -8.2, 2.9, 1.1, 2.6, SF_PAL.brassMid, 'brass');
        // Diagonal baldric strap across chest supporting quiver
        rod([[-5.8, 51.0, 3.4, 1.2], [0.8, 41.0, 6.2, 1.1], [6.8, 33.0, 4.6, 1.1]], SF_PAL.gauntletMid, 'fur');
        // 3 fanned crimson-and-ivory fletched arrow tails protruding upward from quiver (2-vox thick for LOD1!)
        for (const [ax, az, ay] of [[2.6, -9.2, 54.0], [4.6, -9.4, 55.2], [6.2, -8.4, 53.6]]) {
          rod(
            [
              [3.8, 48.5, -8.6, 1.1],
              [ax, ay - 2.0, az, 1.25],
              [ax + 0.6, ay + 1.0, az - 0.4, 1.2],
            ],
            (x, y) => (y >= ay - 1 ? SF_PAL.plumeLit(x, y, -9) : fletchAlt(x, y, -9)),
            'feather',
          );
        }
        // Sleek rear crimson-and-ochre coat bustle & belt pouch tucked flush along tail (minZ = -12 even matching quiver!)
        superellipsoid(0.5, 29.0, -8.2, 5.2, 3.0, 2.4, 2.3, (x, y) => (
          y >= 31 ? panelLit(x, y, -8) : furMid(x, y, -8)
        ), 'fur');
        box(-4, 27, -10, 5, 30, -7, SF_PAL.gauntletMid, 'fur');
        box(-3, 28, -9, 4, 29, -6, coatDeep, 'fabric');
        // Lower quiver tip cap aligning minZ = -12 even (0.00% Z drift!)
        box(2, 46, -12, 5, 49, -9, SF_PAL.gauntletDark, 'fur');
      });

      // 2. Head: sun-weathered face, braided dark steppe locks, tall feathered nomadic cap, dark-amber eyes (4 draws)
      part('head', 'torso', [0, SF_HEAD_PIVOT_Y, 0], [-10, 52, -12], [11, 78, 10], 'skin_living', ({ box, clearBox, ellipsoid, rod, symmetricEyes }) => {
        box(-2, 54, -2, 3, 58, 3, SF_PAL.skinShade, 'skin_living');
        ellipsoid(0.5, 61.5, 0.2, 4.9, 5.3, 4.8, (x, y, z) => (z >= 2.2 ? SF_PAL.skinLit(x, y, z) : SF_PAL.skinShade(x, y, z)), 'skin_living');
        box(-3, 57, 3, 4, 62, 5, SF_PAL.skinLit, 'skin_living');
        clearBox(-4, SF_EYE_Y, 6, 5, SF_EYE_Y + 1, 10);
        // Sculpted nose & fierce dark eyebrows strictly at y = SF_EYE_Y + 2
        box(0, 58, 6, 1, 59, 6, SF_PAL.skinLit, 'skin_living');
        box(-3, SF_EYE_Y + 2, 5, -1, SF_EYE_Y + 2, 5, SF_PAL.hairDark, 'fur');
        box(2, SF_EYE_Y + 2, 5, 4, SF_EYE_Y + 2, 5, SF_PAL.hairDark, 'fur');

        // Dark braided nomad side locks peeking neatly behind ears
        ellipsoid(0.5, 61.0, -3.5, 5.2, 4.4, 3.0, SF_PAL.hairDark, 'fur');
        for (const s of [-1, 1]) {
          rod(
            [
              [0.5 + s * 4.8, 62.6, 0.8, 1.5],
              [0.5 + s * 5.2, 58.0, -0.5, 1.4],
              [0.5 + s * 4.8, 54.0, -1.6, 1.25],
            ],
            SF_PAL.hairMid,
            'fur',
          );
        }

        // Signature TALL FEATHERED NOMADIC CAP: thick upturned cream fur brim + tall crimson/ochre-striped conical crown
        ellipsoid(0.5, 64.6, 0.0, 6.2, 1.9, 6.0, (x, y, z) => (
          Math.sin((x - 0.5) * 1.15) > 0.05 || y >= 65.2 ? furLit(x, y, z) : furMid(x, y, z)
        ), 'fur');
        // Raised front fur peak strictly above eye row (y >= 63)
        box(-4, 63, 4, 5, 65, 6, furLit, 'fur');
        // Tall tapered nomadic felt crown on `fur` so `head` stays strictly 4 materials!
        rod(
          [
            [0.5, 66.0, -0.2, 4.9, 2.0, 4.7],
            [0.5, 69.5, -0.6, 3.9, 2.0, 3.8],
            [0.5, 72.5, -1.2, 2.6, 1.6, 2.5],
          ],
          (x, y) => (y >= 67 && y <= 69 ? panelLit(x, y, 0) : y >= 71 ? furLit(x, y, 0) : coatLit(x, y, 0)),
          'fur',
        );
        // Sweeping steppe-eagle CREST FEATHER plume arcing proudly up & back (maxY = 75 odd -> 0.00% LOD drift!)
        rod(
          [
            [3.2, 66.5, 1.2, 1.3, 1.4, 1.3],
            [5.2, 70.2, -1.4, 1.4, 1.8, 1.5],
            [6.4, 73.2, -4.6, 1.35, 1.6, 1.55],
            [6.8, 74.2, -7.6, 1.15, 1.3, 1.35],
          ],
          (x, y, z, t) => (t > 0.72 ? SF_PAL.plumeTip(x, y, z) : t > 0.35 ? SF_PAL.plumeMid(x, y, z) : SF_PAL.plumeLit(x, y, z)),
          'feather',
        );
        // Ensure crest plume tip spans [74..75] odd for exact 0.00% Y drift
        box(6, 74, -8, 7, 75, -7, SF_PAL.plumeTip, 'feather');
        // Secondary flanking smaller golden feather beside main plume
        rod(
          [
            [3.0, 66.2, 0.2, 1.15],
            [4.8, 69.2, -3.0, 1.25],
            [5.8, 71.0, -5.6, 1.1],
          ],
          SF_PAL.plumeLit,
          'feather',
        );
        clearBox(-4, SF_EYE_Y, 6, 5, SF_EYE_Y + 1, 11);

        // Keen DARK-AMBER EYES
        symmetricEyes(SF_EYE_Y, SF_EYE_Z, {
          irisHex: 0xb86e14,
          pupilHex: 0x261204,
          glintHex: 0xfff3c4,
        });
      });

      // 3. Left Arm: crimson sleeve + THICK OVERSIZED LEATHER HAWKING GAUNTLET (`arm_L`, 2 draws)
      part('arm_L', 'torso', [-9, 50, 0], [-18, 24, -6], [-5, 56, 8], 'fabric', ({ rod, ellipsoid, superellipsoid }) => {
        superellipsoid(-10.0, 48.6, 0.2, 3.6, 4.0, 3.8, 2.5, coatLit, 'fabric');
        rod([[-7.6, 48.2, 0.0, 2.8], [-10.5, 47.2, 0.2, 2.6]], coatMid, 'fabric');
        rod(
          [
            [-10.8, 44.5, 0.4, 2.9],
            [-11.8, 39.2, 1.0, 2.8],
          ],
          coatMid,
          'fabric',
        );
        // Oversized flared saddle-leather hawking gauntlet rising past elbow (x down to -18 even aligned!)
        superellipsoid(-12.6, 39.4, 1.2, 3.9, 2.2, 3.9, 2.4, SF_PAL.gauntletLit, 'fur');
        rod(
          [
            [-12.2, 37.8, 1.3, 3.3],
            [-12.6, 32.0, 2.2, 3.1],
            [-12.6, 27.2, 3.0, 3.0],
          ],
          (x, y, z) => (y >= 34 && y <= 36 ? panelLit(x, y, z) : z >= 2 ? SF_PAL.gauntletLit(x, y, z) : SF_PAL.gauntletMid(x, y, z)),
          'fur',
        );
        ellipsoid(-12.6, 26.8, 3.4, 2.8, 2.7, 2.8, SF_PAL.gauntletDark, 'fur');
        // Raised protective thumb-pad & wrist cuff ridge facing upward for falcon talons
        ellipsoid(-14.0, 34.5, 3.2, 2.0, 2.4, 1.7, SF_PAL.gauntletLit, 'fur');
      });

      // 4. Right Arm: crimson-and-ochre riding sleeve + fitted archer glove (`arm_R`, 2 draws)
      part('arm_R', 'torso', [10, 50, 0], [6, 24, -6], [19, 56, 8], 'fabric', ({ rod, ellipsoid, superellipsoid }) => {
        superellipsoid(11.0, 48.6, 0.2, 3.6, 4.0, 3.8, 2.5, coatLit, 'fabric');
        rod([[8.4, 48.2, 0.0, 2.8], [11.4, 47.2, 0.2, 2.6]], coatMid, 'fabric');
        rod(
          [
            [11.8, 44.0, 0.4, 2.9],
            [12.6, 35.8, 1.4, 2.7],
            [12.9, 29.8, 2.2, 2.5],
          ],
          (x, y, z) => (y <= 32 ? panelLit(x, y, z) : z >= 1.2 ? coatLit(x, y, z) : coatMid(x, y, z)),
          'fabric',
        );
        ellipsoid(13.0, 27.2, 2.8, 2.3, 2.5, 2.3, SF_PAL.gauntletMid, 'fur');
        ellipsoid(13.0, 30.8, 2.1, 2.9, 1.2, 2.9, furLit, 'fur');
      });

      // 5-6. Curved-toe steppe riding boots with fur cuffs grounded y = 0..2 (1 draw each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const lx = s < 0 ? -4 : 5;
        const loX = s < 0 ? -10 : 1;
        const hiX = s < 0 ? 0 : 11;
        part(`leg_${side}`, 'torso', [lx, 26, 0], [loX, 0, -6], [hiX, 31, 10], 'fur', ({ rod, box, ellipsoid }) => {
          rod(
            [
              [lx, 28.0, 0.0, 3.6],
              [lx + s * 0.3, 15.5, 0.0, 3.4],
              [lx + s * 0.4, 4.0, 0.4, 3.3],
            ],
            (x, y, z) => (y >= 16 ? SF_PAL.bootCuff(x, y, z) : SF_PAL.bootLeather(x, y, z)),
            'fur',
          );
          ellipsoid(lx + s * 0.3, 14.5, 0.2, 4.0, 1.6, 3.9, furLit, 'fur');
          box(lx - 3, 0, -4, lx + 3, 2, 4, SF_PAL.gauntletDark, 'fur');
          box(lx - 2, 0, 5, lx + 2, 2, 7, SF_PAL.bootLeather, 'fur');
          box(lx - 2, 3, -3, lx + 2, 4, 4, SF_PAL.bootCuff, 'fur');
        });
      }
    },
  });
}

export const STEPPE_FALCONER_ENTRY = buildFrontierEntry({
  id: STEPPE_FALCONER_ID,
  name: '草原训鹰斥候',
  nameEn: 'Steppe Falconer Scout',
  lore: '风草高原游牧汗国的千里斥候，身着绯红赭黄毛边骑袍，头戴插有猎鹰长羽的高耸游牧帽，左臂套着厚重皮革训鹰护腕，背负羽箭筒，腰垂马鬃编带，琥珀双眸锐利如隼。',
  biomeId: 'steppe_windgrass_plateau',
  polityId: 'neutral_steppe_nomad_khanate',
  profession: 'falconer_scout',
  subBiomes: ['steppe_windgrass_plateau', 'golden_plains', 'nomad_camp_trails', 'border_watchposts'],
  tier: 3,
  rarityTier: 3,
  sizeTier: 'medium_humanoid_scout',
  role: 'steppe_falconer_scout',
  voxelSizeMeters: SF_VS,
  bounds: SF_BOUNDS,
  sharedMaterialKeys: SF_MATS,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'npc', 'frontier', 'traveler', 'scout', 'falconer', 'friendly', 'biped', 'neutral_steppe_nomad_khanate'],
  combatStats: {
    level: 6,
    maxHp: 94,
    ac: 15,
    speed: 10.0,
    abilities: { STR: 12, DEX: 17, CON: 14, INT: 12, WIS: 16, CHA: 13 },
    actions: ['falcon_mark', 'shortbow_snap'],
    xpReward: 340,
  },
  sockets: [
    { socketId: 'head', parentBoneId: 'head', position: { x: 0, y: 0.28, z: 0.14 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'falcon_perch_L', parentBoneId: 'arm_L', position: { x: -0.10, y: -0.40, z: 0.09 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'back_quiver', parentBoneId: 'torso', position: { x: 0.10, y: 0.44, z: -0.22 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
  ],
  motionProfile: SF_MOTION_PROFILE,
  eyeProfile: SF_EYE_PROFILE,
  eyeSockets: SF_EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#241710', eyelidHex: '#ad7a56' },
    mouth: { bone: 'head', lipHex: '#94624f', backingHex: '#2b1610' },
    overlays: { eyeGlow01: 0.1, eyeGlowHex: '#b86e14' },
  },
  speciesTaxonomy: SF_SPECIES,
  variantMatrix: STEPPE_FALCONER_VARIANTS,
  iconRecipeCfg: { azimuthDeg: 32, elevationDeg: 18, primary: 'fabric', secondary: 'fur', fixed: 'feather' },
  buildVisual: buildSteppeFalconerScoutVisual,
});

// ============================================================================
// 2. Greyharbor Fisher Captain (`kingdom_greyharbor_south`, vs = 0.026m)
//    Salt-weathered navy oilskin rain-coat & sou'wester brimmed hat, cream
//    knit sailor sweater peeking at collar, braided gray beard, coiled rope
//    on hip, brass spyglass pouch, bright sea-blue eyes.
//    Materials: ['fabric', 'fur', 'timber', 'brass', 'skin_living', 'eye_cornea'] (14 draws)
// ============================================================================

export const FISHER_CAPTAIN_ID = 'npc_frt_greyharbor_fisher_captain';
const FC_VS = 0.026;
const FC_MATS = Object.freeze(['fabric', 'fur', 'timber', 'brass', 'skin_living', 'eye_cornea']);
const FC_HEAD_PIVOT_Y = 55;
const FC_EYE_Y = 60;
const FC_EYE_Z = 4;

const FC_PAL = Object.freeze({
  oilskinLit: paint('silk', 0x2c4869, { variance: 0.04 }),
  oilskinMid: paint('silk', 0x1d314a, { variance: 0.05 }),
  oilskinDeep: paint('silk', 0x121e2e, { variance: 0.05 }),
  saltRim: paint('silk', 0x4e6b87, { variance: 0.05 }),
  knitCream: paint('silk', 0xf0eadb, { variance: 0.03 }),
  knitShade: paint('silk', 0xcac2ae, { variance: 0.04 }),
  beardLit: paint('fur', 0xd6dce0, { variance: 0.04 }),
  beardMid: paint('fur', 0x9aa4ad, { variance: 0.05 }),
  beardDeep: paint('fur', 0x646e78, { variance: 0.05 }),
  leatherMid: paint('fur', 0x543622, { variance: 0.05 }),
  leatherDark: paint('fur', 0x2e1d12, { variance: 0.04 }),
  ropeLit: paint('timber', 0xd9b87c, { variance: 0.04 }),
  ropeMid: paint('timber', 0xa8864f, { variance: 0.05 }),
  ropeDark: paint('timber', 0x70562e, { variance: 0.05 }),
  brassLit: paint('metal', 0xf2cd60, { variance: 0.04 }),
  brassMid: paint('metal', 0xbd902a, { variance: 0.05 }),
  brassDeep: paint('metal', 0x7d5c16, { variance: 0.05 }),
  bootDark: paint('fur', 0x20262e, { variance: 0.05 }),
  bootCuff: paint('fur', 0x3b444f, { variance: 0.05 }),
  skinLit: paint('plaster', 0xdfb294, { variance: 0.03 }),
  skinShade: paint('plaster', 0xb88b70, { variance: 0.04 }),
});

const FC_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.442, y: 0, z: -0.234 }),
  max: Object.freeze({ x: 0.442, y: 1.82, z: 0.234 }),
});

const FC_MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'club_overhead',
  intelligenceTier: 'High',
  idle: 'guard',
  strideHz: 0.86,
  sway: 0.042,
  lateral: 0.024,
  counter: 0.04,
  crestLag: 0.08,
  breathHz: 0.28,
  breath: 0.01,
  curiosity: 0.2,
  windup: 0.46,
  strike: 0.22,
  recovery: 0.48,
});

const FC_EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.14,
  moodTint: Object.freeze([0.12, 0.66, 0.92]),
});

const FC_EYE_SOCKETS = makeEyeSockets({
  eyeY: FC_EYE_Y,
  eyeZ: FC_EYE_Z,
  headPivotY: FC_HEAD_PIVOT_Y,
  vs: FC_VS,
  irisHex: '#1ea8e8',
  eyelidHex: '#b3866a',
});

const FC_SPECIES = Object.freeze({
  clade: 'human_greyharbor_captain',
  archetype: 'humanoid_npc',
  intelligenceTier: 'High',
  dignityTier: 'HarborCaptain',
});

export const FISHER_CAPTAIN_VARIANTS = Object.freeze([
  Object.freeze({
    id: 'captain_salt_navy',
    look: Object.freeze({ form: 'salt_navy', polity: 'kingdom_greyharbor_south' }),
    summaryZh: '灰港老船长：盐渍藏青油布雨衣、南风宽檐雨帽、米白绞花毛衣领、灰白编须、腰盘麻绳与黄铜望远镜囊',
  }),
  Object.freeze({
    id: 'captain_storm_yellow',
    look: Object.freeze({ form: 'storm_yellow', polity: 'kingdom_greyharbor_south' }),
    summaryZh: '风暴领航长：明黄防风油衣与雨帽、海蓝高领水手衫、铁灰编须与古铜望远镜',
  }),
]);

export function buildGreyharborFisherCaptainVisual(ctx = {}) {
  const isYellow = ctx.look?.form === 'storm_yellow';
  const coatLit = isYellow ? paint('silk', 0xebb938, { variance: 0.04 }) : FC_PAL.oilskinLit;
  const coatMid = isYellow ? paint('silk', 0xc29121, { variance: 0.05 }) : FC_PAL.oilskinMid;
  const coatDeep = isYellow ? paint('silk', 0x8a6412, { variance: 0.05 }) : FC_PAL.oilskinDeep;
  const saltRim = isYellow ? paint('silk', 0xf2d779, { variance: 0.04 }) : FC_PAL.saltRim;
  const knitLit = isYellow ? paint('silk', 0x3b587a, { variance: 0.04 }) : FC_PAL.knitCream;
  const knitShade = isYellow ? paint('silk', 0x263b54, { variance: 0.04 }) : FC_PAL.knitShade;
  const beardLit = isYellow ? paint('fur', 0x9aa4ad, { variance: 0.04 }) : FC_PAL.beardLit;
  const beardMid = isYellow ? paint('fur', 0x6c7580, { variance: 0.05 }) : FC_PAL.beardMid;

  return buildFrontierNpcRig({
    id: FISHER_CAPTAIN_ID,
    voxelSizeMeters: FC_VS,
    ctx,
    motionProfile: FC_MOTION_PROFILE,
    materialKeys: FC_MATS,
    eyeSockets: FC_EYE_SOCKETS,
    speciesTaxonomy: FC_SPECIES,
    sculpt(part) {
      // 1. Torso: double-breasted navy oilskin coat, cream knit collar, coiled rope, brass spyglass pouch (4 draws)
      part('torso', 'root', [0, 31, 0], [-14, 12, -12], [15, 58, 12], 'fabric', ({ box, ellipsoid, superellipsoid, rod }) => {
        // Broad sturdy mariner chest & waist in waxed oilskin
        superellipsoid(0.5, 45.8, 0.2, 8.8, 8.4, 5.8, 2.4, (x, y, z) => (
          z >= 3.8 ? coatLit(x, y, z) : z <= -3.2 ? coatDeep(x, y, z) : coatMid(x, y, z)
        ), 'fabric');
        superellipsoid(0.5, 36.0, 0.0, 7.6, 5.6, 5.3, 2.36, coatMid, 'fabric');

        // Wide protective rain-yoke cape draping upper chest & upper back
        superellipsoid(0.5, 50.6, -0.2, 9.6, 3.0, 6.4, 2.42, (x, y, z) => (
          y <= 48.8 ? saltRim(x, y, z) : coatLit(x, y, z)
        ), 'fabric');

        // Heavy double-breasted flared oilskin coat skirts (y = 14..32) with salt-weathered hem band
        for (let y = 14; y <= 32; y += 1) {
          const t = (32 - y) / 18;
          const hw = 7.2 + 2.4 * t;
          const zF = Math.round(5.2 + 1.0 * t);
          const zB = Math.round(-5.2 - 1.2 * t);
          for (let x = Math.round(0.5 - hw); x <= Math.round(0.5 + hw); x += 1) {
            if (y <= 21 && Math.abs(x - 0.5) <= 0.6) continue;
            const isSalt = y <= 16;
            const isCenterSeam = zF > 0 && Math.abs(x - 1.5) <= 0.55;
            const colF = isSalt ? saltRim : isCenterSeam ? coatDeep : y >= 26 ? coatLit : coatMid;
            const colB = isSalt ? saltRim : coatDeep;
            box(x, y, zF - 1, x, y, zF, colF, 'fabric');
            box(x, y, zB, x, y, zB + 1, colB, 'fabric');
          }
          for (const s of [-1, 1]) {
            const sx = s < 0 ? Math.round(0.5 - hw) : Math.round(0.5 + hw);
            box(sx - (s < 0 ? 0 : 1), y, zB + 1, sx + (s < 0 ? 1 : 0), y, zF - 1, y <= 16 ? saltRim : coatDeep, 'fabric');
          }
        }
        // Natural flared rear oilskin coat tail tapering cleanly down to y = 14 (minZ = -10 even -> 0.00% Z drift!)
        for (let y = 14; y <= 28; y += 1) {
          const ft = (28 - y) / 14;
          const zTail = Math.round(-6.5 - ft * 3.2);
          box(-7, y, zTail, 8, y, -5, y <= 16 ? saltRim : coatDeep, 'fabric');
        }

        // Cream knit sailor sweater turtleneck recessed cleanly behind beard (z <= 5 -> zero LOD1 moire!) + inset torso neck stem
        box(-2, 46, 4, 3, 52, 5, (x, y) => (
          (Math.round(x) % 2 === 0) ? knitLit(x, y, 5) : knitShade(x, y, 5)
        ), 'fabric');
        ellipsoid(0.5, 52.6, -0.1, 4.6, 1.6, 4.0, (x, y, z) => (
          Math.floor(x) % 2 === 0 ? knitLit(x, y, z) : knitShade(x, y, z)
        ), 'fabric');
        box(-1, 51, -1, 2, 54, 2, knitShade, 'fabric');

        // Double-breasted gleaming brass storm-coat buttons seated solidly into chest/waist (2 columns x 3 rows!)
        for (const by of [44, 39, 34]) {
          for (const bx of [-2, 3]) {
            box(bx, by, 4, bx + 1, by + 1, 5, coatDeep, 'fabric');
            box(bx, by, 6, bx + 1, by + 1, 7, FC_PAL.brassLit, 'brass');
          }
        }

        // Heavy oiled-leather mariner belt & large brass buckle (maxZ = 7 aligned)
        box(-8, 31, -6, 9, 34, 7, FC_PAL.leatherDark, 'fur');
        box(-2, 31, 6, 3, 34, 7, (x, y) => (
          Math.abs(x - 0.5) <= 0.6 && (y === 32 || y === 33) ? FC_PAL.leatherDark(x, y, 7) : FC_PAL.brassLit(x, y, 7)
        ), 'brass');

        // Signature COILED HEMP ROPE strapped solidly on RIGHT hip (`timber`, crisp multi-loop ring!)
        box(7, 29, -2, 11, 34, 2, FC_PAL.leatherDark, 'fur');
        for (let a = 0; a < 16; a += 1) {
          const ang = (a / 16) * Math.PI * 2;
          const ang2 = ((a + 1) / 16) * Math.PI * 2;
          rod(
            [
              [10.2, 26.2 + Math.sin(ang) * 3.8, Math.cos(ang) * 3.5, 1.4],
              [10.2, 26.2 + Math.sin(ang2) * 3.8, Math.cos(ang2) * 3.5, 1.4],
            ],
            (x, y, z) => (Math.floor(y + z) % 2 === 0 ? FC_PAL.ropeLit(x, y, z) : FC_PAL.ropeMid(x, y, z)),
            'timber',
          );
        }
        // Inner rope loop & leather tie strap anchoring coil solidly to hip belt
        box(8, 25, -2, 10, 31, 2, FC_PAL.ropeDark, 'timber');
        box(9, 28, -1, 11, 31, 1, FC_PAL.leatherMid, 'fur');

        // Signature BRASS SPYGLASS POUCH on LEFT hip (`fur` holster + protruding gleaming `brass` spyglass!)
        box(-11, 22, -2, -7, 30, 3, (x, y) => (y >= 27 ? FC_PAL.leatherMid(x, y, 1) : FC_PAL.leatherDark(x, y, 1)), 'fur');
        box(-8, 25, -1, -6, 31, 2, FC_PAL.leatherDark, 'fur');
        // Protruding angled brass spyglass tube peeking out top of pouch
        rod(
          [
            [-9.5, 29.0, 0.8, 1.5],
            [-10.2, 33.8, 2.0, 1.45],
            [-10.6, 36.2, 2.6, 1.7],
          ],
          (x, y, z) => (y >= 34.5 ? FC_PAL.brassLit(x, y, z) : y >= 31.5 ? FC_PAL.brassMid(x, y, z) : FC_PAL.brassDeep(x, y, z)),
          'brass',
        );
        // Brass clasp on spyglass pouch front
        box(-11, 26, 2, -9, 27, 3, FC_PAL.brassLit, 'brass');
      });

      // 2. Head: weathered face, braided gray beard, broad sou'wester brimmed rain-hat, sea-blue eyes (4 draws)
      part('head', 'torso', [0, FC_HEAD_PIVOT_Y, 0], [-10, 44, -12], [11, 74, 10], 'skin_living', ({ box, clearBox, ellipsoid, rod, discRing, symmetricEyes }) => {
        box(-2, 54, -2, 3, 58, 3, FC_PAL.skinShade, 'skin_living');
        ellipsoid(0.5, 61.5, 0.2, 5.0, 5.3, 4.9, (x, y, z) => (z >= 2.2 ? FC_PAL.skinLit(x, y, z) : FC_PAL.skinShade(x, y, z)), 'skin_living');
        box(-3, 57, 3, 4, 62, 5, FC_PAL.skinLit, 'skin_living');
        clearBox(-4, FC_EYE_Y, 6, 5, FC_EYE_Y + 1, 10);
        // Weathered sea-captain nose & thick gray brows strictly at y = FC_EYE_Y + 2
        box(0, 58, 6, 1, 59, 7, FC_PAL.skinLit, 'skin_living');
        box(-3, FC_EYE_Y + 2, 5, -1, FC_EYE_Y + 2, 6, beardMid, 'fur');
        box(2, FC_EYE_Y + 2, 5, 4, FC_EYE_Y + 2, 6, beardMid, 'fur');

        // Signature BRAIDED GRAY BEARD hanging richly down below chin (clear of eye row!)
        ellipsoid(0.5, 56.2, 3.6, 4.4, 2.2, 2.4, beardLit, 'fur');
        // Mustache ridge below nose
        box(-2, 57, 5, 3, 57, 6, beardLit, 'fur');
        // Twin thick braided silver-gray beard ropes cascading over cream collar
        for (const s of [-1, 1]) {
          const bx = 0.5 + s * 2.2;
          rod(
            [
              [bx, 55.6, 4.4, 1.85],
              [bx + s * 0.4, 51.0, 5.0, 1.65],
              [bx + s * 0.2, 46.8, 4.6, 1.35],
            ],
            (x, y) => (Math.floor(y) % 3 === 0 ? FC_PAL.beardDeep(x, y, 5) : beardLit(x, y, 5)),
            'fur',
          );
          // Side whiskers connecting beard smoothly back to temples
          rod([[0.5 + s * 4.6, 60.5, 1.2, 1.4], [0.5 + s * 4.8, 56.5, 2.0, 1.5]], beardMid, 'fur');
        }
        // Rear gray hair tucked neatly under sou'wester hat
        ellipsoid(0.5, 60.4, -3.5, 5.2, 3.8, 2.8, FC_PAL.beardDeep, 'fur');

        // Signature SOU'WESTER BRIMMED RAIN-HAT (low rounded maritime dome + broad upturned front brim & long rear rain-apron!)
        ellipsoid(0.5, 65.4, -0.4, 5.9, 3.6, 5.7, (x, y, z) => (
          y >= 67 ? coatLit(x, y, z) : z >= 3 ? saltRim(x, y, z) : coatMid(x, y, z)
        ), 'fabric');
        // Broad asymmetric sou'wester brim: higher in front (y=64), long sloping drip flap in back (y=60, z=-9)
        discRing(0.5, 63.4, -0.4, 4.2, 8.2, 2, (x, y, z) => (
          z >= 4 || Math.hypot(x - 0.5, z) >= 7.0 ? saltRim(x, y, z) : coatMid(x, y, z)
        ), 'fabric', (_r, ang) => {
          const backFactor = Math.max(0, -Math.sin(ang));
          const frontFactor = Math.max(0, Math.sin(ang));
          return frontFactor * 1.4 - backFactor * 2.2;
        });
        // Solid crown seam connecting hat cleanly to rear neck brim (minZ = -10 even, maxY = 69 odd!)
        rod([[0.5, 64.0, -3.5, 4.4, 1.8, 2.6], [0.5, 60.2, -7.8, 5.4, 1.4, 2.0]], coatDeep, 'fabric');
        ellipsoid(0.5, 68.0, -0.4, 3.2, 1.2, 3.0, coatLit, 'fabric');
        clearBox(-4, FC_EYE_Y, 6, 5, FC_EYE_Y + 1, 11);

        // Bright SEA-BLUE EYES
        symmetricEyes(FC_EYE_Y, FC_EYE_Z, {
          irisHex: 0x1ea8e8,
          pupilHex: 0x072438,
          glintHex: 0xf4fcff,
        });
      });

      // 3-4. Heavy oilskin sleeves with upturned cuffs & weathered hands (2 draws each, even-min -16 / odd-max 17 for 0% drift!)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const px = s < 0 ? -11 : 12;
        const loX = s < 0 ? -18 : 6;
        const hiX = s < 0 ? -5 : 19;
        part(`arm_${side}`, 'torso', [px, 50, 0], [loX, 24, -6], [hiX, 56, 8], 'fabric', ({ rod, ellipsoid, superellipsoid }) => {
          superellipsoid(px + s * 1.1, 48.6, 0.2, 4.1, 4.1, 3.9, 2.5, coatLit, 'fabric');
          rod([[px - s * 2.6, 48.2, 0.0, 2.9], [px + s * 1.2, 47.4, 0.2, 2.8]], coatMid, 'fabric');
          rod(
            [
              [px + s * 1.8, 44.0, 0.4, 3.2],
              [px + s * 2.5, 35.8, 1.3, 3.1],
              [px + s * 2.7, 30.8, 2.1, 3.2],
            ],
            (x, y, z) => (y <= 32.5 ? saltRim(x, y, z) : z >= 1.2 ? coatLit(x, y, z) : coatMid(x, y, z)),
            'fabric',
          );
          ellipsoid(px + s * 2.8, 27.2, 2.8, 2.4, 2.6, 2.4, FC_PAL.skinLit, 'skin_living');
        });
      }

      // 5-6. Heavy tarred sea-boots with folded cuffs grounded y = 0..2 (1 draw each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const lx = s < 0 ? -4 : 5;
        const loX = s < 0 ? -10 : 1;
        const hiX = s < 0 ? 0 : 11;
        part(`leg_${side}`, 'torso', [lx, 26, 0], [loX, 0, -6], [hiX, 31, 10], 'fur', ({ rod, box, ellipsoid }) => {
          rod(
            [
              [lx, 28.0, 0.0, 3.8],
              [lx + s * 0.3, 15.5, 0.0, 3.6],
              [lx + s * 0.4, 4.0, 0.4, 3.6],
            ],
            (x, y, z) => (y >= 16 ? FC_PAL.bootCuff(x, y, z) : FC_PAL.bootDark(x, y, z)),
            'fur',
          );
          ellipsoid(lx + s * 0.3, 14.5, 0.2, 4.2, 1.7, 4.1, FC_PAL.bootCuff, 'fur');
          box(lx - 3, 0, -4, lx + 3, 2, 4, FC_PAL.bootDark, 'fur');
          box(lx - 2, 0, 5, lx + 2, 2, 7, FC_PAL.bootDark, 'fur');
          box(lx - 2, 3, -3, lx + 2, 4, 4, FC_PAL.bootCuff, 'fur');
        });
      }
    },
  });
}

export const FISHER_CAPTAIN_ENTRY = buildFrontierEntry({
  id: FISHER_CAPTAIN_ID,
  name: '灰港老渔船长',
  nameEn: 'Greyharbor Fisher Captain',
  lore: '灰港南部盐沼码头的老练船长，常年穿着经海盐侵蚀的藏青油布雨衣，头戴前翘后长的南风宽檐雨帽，领口露出米白绞花水手毛衣，灰白双辫长须迎风飘动，腰悬盘绕麻绳与黄铜望远镜囊。',
  biomeId: 'coastal_saltmarsh_harbor',
  polityId: 'kingdom_greyharbor_south',
  profession: 'fisher_captain',
  subBiomes: ['coastal_saltmarsh_harbor', 'greyharbor_quays', 'saltmarsh_piers', 'foggy_headlands'],
  tier: 3,
  rarityTier: 3,
  sizeTier: 'sturdy_humanoid_mariner',
  role: 'greyharbor_fisher_captain',
  voxelSizeMeters: FC_VS,
  bounds: FC_BOUNDS,
  sharedMaterialKeys: FC_MATS,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'npc', 'frontier', 'traveler', 'captain', 'harbor', 'friendly', 'biped', 'kingdom_greyharbor_south'],
  combatStats: {
    level: 6,
    maxHp: 108,
    ac: 15,
    speed: 8.0,
    abilities: { STR: 15, DEX: 11, CON: 16, INT: 13, WIS: 16, CHA: 14 },
    actions: ['belaying_pin_bash', 'harbor_shanty_rally'],
    xpReward: 340,
  },
  sockets: [
    { socketId: 'head', parentBoneId: 'head', position: { x: 0, y: 0.29, z: 0.14 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'hip_rope_R', parentBoneId: 'torso', position: { x: 0.27, y: -0.10, z: 0.02 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'hand_R', parentBoneId: 'arm_R', position: { x: 0.08, y: -0.58, z: 0.08 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
  ],
  motionProfile: FC_MOTION_PROFILE,
  eyeProfile: FC_EYE_PROFILE,
  eyeSockets: FC_EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#4f5861', eyelidHex: '#b3866a' },
    mouth: { bone: 'head', lipHex: '#9c6c5a', backingHex: '#2c1812' },
    overlays: { eyeGlow01: 0.1, eyeGlowHex: '#1ea8e8' },
  },
  speciesTaxonomy: FC_SPECIES,
  variantMatrix: FISHER_CAPTAIN_VARIANTS,
  iconRecipeCfg: { azimuthDeg: 32, elevationDeg: 18, primary: 'fabric', secondary: 'timber', fixed: 'brass' },
  buildVisual: buildGreyharborFisherCaptainVisual,
});

// ============================================================================
// 3. Alpine Mountaineer Guide (`marches_ironthorn`, vs = 0.025m)
//    Heavy sheepskin-lined slate-and-crimson alpine parka with fur-trimmed
//    hood, coiled hemp climbing rope strapped diagonally across chest,
//    snowshoe-rimmed pack frame on back, rosy cheeks & piercing sky-blue eyes.
//    Materials: ['fabric', 'fur', 'timber', 'iron', 'skin_living', 'eye_cornea'] (14 draws)
// ============================================================================

export const ALPINE_MOUNTAINEER_ID = 'npc_frt_alpine_mountaineer_guide';
const AM_VS = 0.025;
const AM_MATS = Object.freeze(['fabric', 'fur', 'timber', 'iron', 'skin_living', 'eye_cornea']);
const AM_HEAD_PIVOT_Y = 55;
const AM_EYE_Y = 60;
const AM_EYE_Z = 4;

const AM_PAL = Object.freeze({
  slateLit: paint('silk', 0x526982, { variance: 0.04 }),
  slateMid: paint('silk', 0x37495e, { variance: 0.05 }),
  slateDeep: paint('silk', 0x222e3d, { variance: 0.05 }),
  crimsonLit: paint('silk', 0xc93b38, { variance: 0.04 }),
  crimsonMid: paint('silk', 0x962524, { variance: 0.05 }),
  crimsonDeep: paint('silk', 0x631617, { variance: 0.05 }),
  sheepLit: paint('fur', 0xf2ece0, { variance: 0.04 }),
  sheepMid: paint('fur', 0xd6cbb6, { variance: 0.05 }),
  sheepDeep: paint('fur', 0xa89b84, { variance: 0.05 }),
  leatherMid: paint('fur', 0x5c3c24, { variance: 0.05 }),
  leatherDark: paint('fur', 0x362214, { variance: 0.04 }),
  ropeLit: paint('timber', 0xd9b87a, { variance: 0.04 }),
  ropeMid: paint('timber', 0xa8854c, { variance: 0.05 }),
  ashWoodLit: paint('timber', 0xc99c62, { variance: 0.04 }),
  ashWoodDark: paint('timber', 0x70502a, { variance: 0.05 }),
  ironLit: paint('metal', 0xbdcad6, { variance: 0.04 }),
  ironMid: paint('metal', 0x7a8794, { variance: 0.05 }),
  ironDark: paint('metal', 0x3d464f, { variance: 0.05 }),
  bootDark: paint('fur', 0x2c2420, { variance: 0.05 }),
  skinLit: paint('plaster', 0xf2d1bc, { variance: 0.03 }),
  skinShade: paint('plaster', 0xcfa58c, { variance: 0.04 }),
  rosyCheek: 0xe38478,
});

const AM_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.425, y: 0, z: -0.275 }),
  max: Object.freeze({ x: 0.425, y: 1.75, z: 0.275 }),
});

const AM_MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'club_overhead',
  intelligenceTier: 'High',
  idle: 'guard',
  strideHz: 0.90,
  sway: 0.04,
  lateral: 0.022,
  counter: 0.05,
  crestLag: 0.09,
  breathHz: 0.30,
  breath: 0.01,
  curiosity: 0.26,
  windup: 0.46,
  strike: 0.22,
  recovery: 0.48,
});

const AM_EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.14,
  moodTint: Object.freeze([0.22, 0.66, 1.0]),
});

const AM_EYE_SOCKETS = makeEyeSockets({
  eyeY: AM_EYE_Y,
  eyeZ: AM_EYE_Z,
  headPivotY: AM_HEAD_PIVOT_Y,
  vs: AM_VS,
  irisHex: '#38aaff',
  eyelidHex: '#c79e85',
});

const AM_SPECIES = Object.freeze({
  clade: 'human_alpine_mountaineer',
  archetype: 'humanoid_npc',
  intelligenceTier: 'High',
  dignityTier: 'FrontierGuide',
});

export const ALPINE_MOUNTAINEER_VARIANTS = Object.freeze([
  Object.freeze({
    id: 'alpine_slate_crimson',
    look: Object.freeze({ form: 'slate_crimson', polity: 'marches_ironthorn' }),
    summaryZh: '霜脊高山向导：羊皮衬里岩蓝绯红厚羽绒大衣、斜挂登山麻绳、背负雪鞋木架背包与红润冻颊',
  }),
  Object.freeze({
    id: 'alpine_pine_ochre',
    look: Object.freeze({ form: 'pine_ochre', polity: 'marches_ironthorn' }),
    summaryZh: '松风冰道向导：苍松绿与金赭远征大衣、奶白雪羊绒兜帽边与深胡桃木雪鞋背架',
  }),
]);

export function buildAlpineMountaineerGuideVisual(ctx = {}) {
  const isPine = ctx.look?.form === 'pine_ochre';
  const bodyLit = isPine ? paint('silk', 0x3b694d, { variance: 0.04 }) : AM_PAL.slateLit;
  const bodyMid = isPine ? paint('silk', 0x264a35, { variance: 0.05 }) : AM_PAL.slateMid;
  const bodyDeep = isPine ? paint('silk', 0x173021, { variance: 0.05 }) : AM_PAL.slateDeep;
  const yokeLit = isPine ? paint('silk', 0xe0a43a, { variance: 0.04 }) : AM_PAL.crimsonLit;
  const yokeMid = isPine ? paint('silk', 0xb07c20, { variance: 0.05 }) : AM_PAL.crimsonMid;
  const woodLit = isPine ? paint('timber', 0x996d44, { variance: 0.04 }) : AM_PAL.ashWoodLit;
  const woodDark = isPine ? paint('timber', 0x54381e, { variance: 0.05 }) : AM_PAL.ashWoodDark;

  return buildFrontierNpcRig({
    id: ALPINE_MOUNTAINEER_ID,
    voxelSizeMeters: AM_VS,
    ctx,
    motionProfile: AM_MOTION_PROFILE,
    materialKeys: AM_MATS,
    eyeSockets: AM_EYE_SOCKETS,
    speciesTaxonomy: AM_SPECIES,
    sculpt(part) {
      // 1. Torso: sheepskin-lined slate-and-crimson alpine parka, diagonal climbing rope, snowshoe pack frame (4 draws)
      part('torso', 'root', [0, 31, 0], [-14, 13, -16], [15, 58, 12], 'fabric', ({ box, ellipsoid, superellipsoid, rod }) => {
        // Thick quilted parka chest with crimson upper shoulder yoke & baffle seams
        superellipsoid(0.5, 45.8, 0.2, 8.9, 8.4, 5.8, 2.4, (x, y, z) => {
          if (y >= 46.5) return z >= 3 ? yokeLit(x, y, z) : yokeMid(x, y, z);
          if (y % 4 === 0) return bodyDeep(x, y, z);
          return z >= 3.5 ? bodyLit(x, y, z) : z <= -3 ? bodyDeep(x, y, z) : bodyMid(x, y, z);
        }, 'fabric');
        superellipsoid(0.5, 36.2, 0.0, 7.6, 5.5, 5.3, 2.36, (x, y, z) => (
          y % 4 === 0 ? bodyDeep(x, y, z) : bodyMid(x, y, z)
        ), 'fabric');

        // Inset internal torso neck stem (x in [-1,2], z in [-1,2])
        box(-1, 51, -1, 2, 54, 2, AM_PAL.sheepMid, 'fur');

        // Thick sheepskin front placket trim running straight down center (top y = 50 clear of chin!)
        box(-1, 18, 5, 2, 50, 6, (x, y) => (hash3(x, y, 6, 31) > 0.45 ? AM_PAL.sheepLit : AM_PAL.sheepMid), 'fur');

        // Parka lower skirt with plush fluffy cream sheepskin hem (y = 14..32)
        for (let y = 14; y <= 32; y += 1) {
          const t = (32 - y) / 18;
          const hw = 7.2 + 2.2 * t;
          const zF = Math.round(5.0 + 1.0 * t);
          const zB = Math.round(-5.0 - 1.0 * t);
          const isFurHem = y <= 17;
          for (let x = Math.round(0.5 - hw); x <= Math.round(0.5 + hw); x += 1) {
            if (isFurHem) {
              box(x, y, zF - 1, x, y, zF, hash3(x, y, zF, 5) > 0.4 ? AM_PAL.sheepLit : AM_PAL.sheepMid, 'fur');
              box(x, y, zB, x, y, zB + 1, AM_PAL.sheepMid, 'fur');
            } else {
              const baffle = y % 4 === 0;
              box(x, y, zF - 1, x, y, zF, baffle ? bodyDeep : bodyLit, 'fabric');
              box(x, y, zB, x, y, zB + 1, baffle ? bodyDeep : bodyMid, 'fabric');
            }
          }
          for (const s of [-1, 1]) {
            const sx = s < 0 ? Math.round(0.5 - hw) : Math.round(0.5 + hw);
            box(sx - (s < 0 ? 0 : 1), y, zB + 1, sx + (s < 0 ? 1 : 0), y, zF - 1, isFurHem ? AM_PAL.sheepMid : bodyDeep, isFurHem ? 'fur' : 'fabric');
          }
        }
        // Thick fluffy sheepskin parka collar resting around upper chest
        superellipsoid(0.5, 52.0, -0.2, 9.4, 2.5, 6.0, 2.38, (x, y, z) => (
          hash3(x, y, z, 23) > 0.4 ? AM_PAL.sheepLit(x, y, z) : AM_PAL.sheepMid(x, y, z)
        ), 'fur');

        // Wide alpine leather harness belt + forged iron carabiner buckle (maxZ = 7 aligned!)
        box(-8, 31, -6, 9, 34, 7, AM_PAL.leatherDark, 'fur');
        box(-2, 31, 6, 3, 34, 7, AM_PAL.ironLit, 'iron');

        // Signature COILED HEMP CLIMBING ROPE strapped diagonally across chest (`timber` + `iron` piton ring, maxZ = 7 odd!)
        rod(
          [
            [-6.4, 51.5, 3.4, 1.45],
            [-1.2, 44.5, 5.7, 1.5],
            [3.8, 37.5, 5.7, 1.5],
            [7.8, 32.5, 3.6, 1.45],
          ],
          (x, y) => (Math.floor(x + y) % 2 === 0 ? AM_PAL.ropeLit(x, y, 6) : AM_PAL.ropeMid(x, y, 6)),
          'timber',
        );
        // Parallel second hemp strand making the coil unmistakably thick & braided
        rod(
          [
            [-4.6, 52.2, 3.8, 1.3],
            [0.8, 45.6, 5.8, 1.3],
            [5.6, 38.8, 5.5, 1.3],
            [8.4, 34.0, 3.2, 1.25],
          ],
          (x, y) => (Math.floor(x - y) % 2 === 0 ? AM_PAL.ropeMid(x, y, 6) : AM_PAL.ropeLit(x, y, 6)),
          'timber',
        );
        // Iron climbing piton / carabiner clipped right on chest rope loop!
        box(-3, 45, 5, -1, 48, 7, AM_PAL.ironLit, 'iron');
        box(-2, 46, 5, -2, 47, 7, AM_PAL.ironDark, 'iron');

        // Signature SNOWSHOE-RIMMED PACK FRAME on back (`timber` ladder frame + `fabric` bedroll + twin teardrop snowshoes!)
        // Leather shoulder straps anchoring pack cleanly
        for (const s of [-1, 1]) {
          rod([[0.5 + s * 6.0, 51.5, 2.5, 1.2], [0.5 + s * 6.5, 51.0, -5.0, 1.3], [0.5 + s * 6.0, 34.0, -6.4, 1.3]], AM_PAL.leatherMid, 'fur');
        }
        // Timber ladder pack frame uprights & crossbars
        box(-7, 24, -10, -5, 52, -8, woodLit, 'timber');
        box(6, 24, -10, 8, 52, -8, woodLit, 'timber');
        for (const ry of [26, 35, 44, 51]) {
          box(-6, ry, -10, 7, ry + 1, -8, woodDark, 'timber');
        }
        // Solid bridge from pack frame directly into torso back
        box(-6, 30, -8, 7, 46, -4, bodyDeep, 'fabric');
        // Stuffed canvas expedition pack sack + rolled crimson/ochre bedroll strapped across top!
        superellipsoid(0.5, 36.5, -10.4, 6.4, 7.6, 3.0, 2.35, (x, y) => (
          y >= 41 || y <= 31 ? yokeMid(x, y, -11) : bodyMid(x, y, -11)
        ), 'fabric');
        // Rolled canvas bedroll crowning pack frame
        rod([[-7.2, 48.0, -10.4, 2.6], [8.2, 48.0, -10.4, 2.6]], (x, y) => (
          Math.abs(x - 0.5) >= 6.8 ? AM_PAL.sheepLit(x, y, -10) : yokeLit(x, y, -10)
        ), 'fabric');
        // Twin teardrop bent-wood & webbed snowshoes lashed vertically on pack outer flanks (minZ = -14 even aligned!)
        for (const s of [-1, 1]) {
          const sx = s < 0 ? -7.8 : 8.8;
          // Outer bent ash snowshoe rim loop
          rod(
            [
              [sx, 45.5, -11.4, 1.2],
              [sx + s * 2.2, 40.0, -12.6, 1.2],
              [sx + s * 2.0, 32.0, -12.8, 1.2],
              [sx, 26.5, -12.0, 1.15],
              [sx - s * 1.4, 32.0, -12.4, 1.15],
              [sx - s * 1.4, 40.0, -12.2, 1.15],
              [sx, 45.5, -11.4, 1.2],
            ],
            woodLit,
            'timber',
          );
          // Interior rawhide webbing crossbars & iron crampon hook
          box(Math.round(sx - 1), 30, -14, Math.round(sx + 1), 42, -12, woodDark, 'timber');
          box(Math.round(sx), 24, -13, Math.round(sx + 1), 27, -11, AM_PAL.ironLit, 'iron');
        }
      });

      // 2. Head: fur-trimmed alpine hood, fair face with rosy cheeks, piercing sky-blue eyes (4 draws)
      part('head', 'torso', [0, AM_HEAD_PIVOT_Y, 0], [-10, 52, -10], [11, 72, 10], 'skin_living', ({ box, clearBox, ellipsoid, rod, symmetricEyes }) => {
        box(-2, 54, -2, 3, 58, 3, AM_PAL.skinShade, 'skin_living');
        ellipsoid(0.5, 61.5, 0.2, 5.0, 5.3, 4.9, (x, y, z) => (z >= 2.2 ? AM_PAL.skinLit(x, y, z) : AM_PAL.skinShade(x, y, z)), 'skin_living');
        // Fair face with unmistakable symmetrical ROSY ALPINE CHEEKS below eyes (y = 58)!
        box(-3, 57, 3, 4, 62, 5, (x, y, z) => {
          if (z === 5 && y === 58 && (x === -3 || x === -2 || x === 3 || x === 4)) return AM_PAL.rosyCheek;
          return AM_PAL.skinLit(x, y, z);
        }, 'skin_living');
        clearBox(-4, AM_EYE_Y, 6, 5, AM_EYE_Y + 1, 10);
        // Slightly wind-blushed nose & warm dark eyebrows strictly at y = AM_EYE_Y + 2
        box(0, 58, 6, 1, 59, 6, AM_PAL.rosyCheek, 'skin_living');
        box(-3, AM_EYE_Y + 2, 5, -1, AM_EYE_Y + 2, 5, AM_PAL.leatherDark, 'fur');
        box(2, AM_EYE_Y + 2, 5, 4, AM_EYE_Y + 2, 5, AM_PAL.leatherDark, 'fur');

        // Heavy SLATE-AND-CRIMSON PARKA HOOD enveloping head (maxY = 69 odd aligned!)
        ellipsoid(0.5, 64.0, -1.0, 6.4, 5.6, 6.2, (x, y, z) => (
          y >= 67 ? yokeLit(x, y, z) : z >= 1 ? bodyLit(x, y, z) : bodyMid(x, y, z)
        ), 'fabric');
        ellipsoid(0.5, 59.8, -3.2, 5.8, 5.4, 4.2, bodyDeep, 'fabric');
        // Solid dark inner hood lining filling brow-top pocket behind cream fur ruff
        box(-4, 62, -2, 5, 65, 3, bodyDeep, 'fabric');
        // Thick fluffy CREAM SHEEPSKIN FUR-TRIMMED HOOD RUFF framing upper brow & cheeks cleanly
        for (const s of [-1, 1]) {
          rod(
            [
              [0.5 + s * 5.0, 64.5, 3.0, 1.9],
              [0.5 + s * 5.6, 60.0, 2.8, 1.9],
              [0.5 + s * 4.8, 55.6, 3.0, 1.8],
            ],
            (x, y, z) => (hash3(x, y, z, 41) > 0.42 ? AM_PAL.sheepLit(x, y, z) : AM_PAL.sheepMid(x, y, z)),
            'fur',
          );
        }
        rod(
          [
            [-4.6, 65.2, 3.6, 1.9],
            [0.5, 66.2, 4.4, 2.0],
            [5.6, 65.2, 3.6, 1.9],
          ],
          (x, y, z) => (hash3(x, y, z, 73) > 0.4 ? AM_PAL.sheepLit(x, y, z) : AM_PAL.sheepMid(x, y, z)),
          'fur',
        );
        // Clear generous eye opening right in front of face
        clearBox(-4, AM_EYE_Y, 6, 5, AM_EYE_Y + 1, 11);

        // Piercing SKY-BLUE EYES
        symmetricEyes(AM_EYE_Y, AM_EYE_Z, {
          irisHex: 0x38aaff,
          pupilHex: 0x0a2540,
          glintHex: 0xf7ffff,
        });
      });

      // 3-4. Heavy quilted parka sleeves + sheepskin cuffs + insulated climbing mittens (2 draws each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const px = s < 0 ? -10 : 11;
        const loX = s < 0 ? -18 : 6;
        const hiX = s < 0 ? -5 : 19;
        part(`arm_${side}`, 'torso', [px, 50, 0], [loX, 24, -6], [hiX, 56, 8], 'fabric', ({ rod, ellipsoid, superellipsoid }) => {
          superellipsoid(px + s * 1.1, 48.6, 0.2, 4.1, 4.2, 4.1, 2.5, yokeLit, 'fabric');
          rod([[px - s * 1.8, 48.2, 0.0, 2.9], [px + s * 1.4, 47.4, 0.2, 2.8]], yokeMid, 'fabric');
          rod(
            [
              [px + s * 2.0, 44.0, 0.4, 3.3],
              [px + s * 2.8, 35.8, 1.3, 3.1],
              [px + s * 3.1, 30.8, 2.1, 3.0],
            ],
            (x, y, z) => (y % 4 === 0 ? bodyDeep(x, y, z) : z >= 1.2 ? bodyLit(x, y, z) : bodyMid(x, y, z)),
            'fabric',
          );
          // Fluffy sheepskin wrist cuff & thick leather climbing mitten
          ellipsoid(px + s * 3.1, 31.2, 2.1, 3.6, 1.7, 3.6, (x, y, z) => (
            hash3(x, y, z, 53) > 0.45 ? AM_PAL.sheepLit(x, y, z) : AM_PAL.sheepMid(x, y, z)
          ), 'fur');
          ellipsoid(px + s * 3.2, 27.0, 2.9, 2.6, 2.7, 2.6, AM_PAL.leatherDark, 'fur');
        });
      }

      // 5-6. Insulated alpine boots with sheepskin turnover cuffs grounded y = 0..2 (1 draw each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const lx = s < 0 ? -4 : 5;
        const loX = s < 0 ? -10 : 1;
        const hiX = s < 0 ? 0 : 11;
        part(`leg_${side}`, 'torso', [lx, 26, 0], [loX, 0, -6], [hiX, 31, 10], 'fur', ({ rod, box, ellipsoid }) => {
          rod(
            [
              [lx, 28.0, 0.0, 3.8],
              [lx + s * 0.3, 15.5, 0.0, 3.6],
              [lx + s * 0.4, 4.0, 0.4, 3.5],
            ],
            (x, y, z) => (y >= 15 ? AM_PAL.leatherMid(x, y, z) : AM_PAL.bootDark(x, y, z)),
            'fur',
          );
          ellipsoid(lx + s * 0.3, 13.8, 0.2, 4.3, 2.1, 4.2, (x, y, z) => (
            hash3(x, y, z, 83) > 0.45 ? AM_PAL.sheepLit(x, y, z) : AM_PAL.sheepMid(x, y, z)
          ), 'fur');
          box(lx - 3, 0, -4, lx + 3, 2, 4, AM_PAL.bootDark, 'fur');
          box(lx - 2, 0, 5, lx + 2, 2, 7, AM_PAL.leatherDark, 'fur');
          box(lx - 2, 3, -3, lx + 2, 4, 4, AM_PAL.sheepMid, 'fur');
        });
      }
    },
  });
}

export const ALPINE_MOUNTAINEER_ENTRY = buildFrontierEntry({
  id: ALPINE_MOUNTAINEER_ID,
  name: '霜脊高山向导',
  nameEn: 'Alpine Mountaineer Guide',
  lore: '铁棘边地雪峰山口的资深引路人，身着羊皮衬里岩蓝与绯红厚羽绒大衣，兜帽镶裹蓬松奶白羊绒，胸前斜挂粗编登山麻绳与铁岩钉，背负绑有一对白蜡木雪鞋的木架行囊，冻红双颊映衬着澄澈天蓝眼眸。',
  biomeId: 'alpine_frost_ridge',
  polityId: 'marches_ironthorn',
  profession: 'mountaineer_guide',
  subBiomes: ['alpine_frost_ridge', 'alpine_snowpeak', 'ironthorn_marches', 'high_pass_trails'],
  tier: 2,
  rarityTier: 2,
  sizeTier: 'sturdy_humanoid_guide',
  role: 'alpine_mountaineer_guide',
  voxelSizeMeters: AM_VS,
  bounds: AM_BOUNDS,
  sharedMaterialKeys: AM_MATS,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'npc', 'frontier', 'traveler', 'guide', 'mountaineer', 'friendly', 'biped', 'marches_ironthorn'],
  combatStats: {
    level: 5,
    maxHp: 96,
    ac: 14,
    speed: 8.5,
    abilities: { STR: 14, DEX: 13, CON: 16, INT: 12, WIS: 16, CHA: 12 },
    actions: ['ice_pick_swing', 'rope_belay_pull'],
    xpReward: 290,
  },
  sockets: [
    { socketId: 'head', parentBoneId: 'head', position: { x: 0, y: 0.28, z: 0.14 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'back_pack', parentBoneId: 'torso', position: { x: 0, y: 0.15, z: -0.26 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'hand_R', parentBoneId: 'arm_R', position: { x: 0.08, y: -0.58, z: 0.08 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
  ],
  motionProfile: AM_MOTION_PROFILE,
  eyeProfile: AM_EYE_PROFILE,
  eyeSockets: AM_EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#2e1d14', eyelidHex: '#c79e85' },
    mouth: { bone: 'head', lipHex: '#b36b64', backingHex: '#2e1814' },
    overlays: { eyeGlow01: 0.1, eyeGlowHex: '#38aaff' },
  },
  speciesTaxonomy: AM_SPECIES,
  variantMatrix: ALPINE_MOUNTAINEER_VARIANTS,
  iconRecipeCfg: { azimuthDeg: 32, elevationDeg: 18, primary: 'fabric', secondary: 'fur', fixed: 'timber' },
  buildVisual: buildAlpineMountaineerGuideVisual,
});
