/**
 * @file src/content/packs/fauna/polity_guards_and_guild_champions/guardsA.js
 * Three articulated friendly polity guards & champions (`vs = 0.024m..0.025m`):
 *   1. `npc_guard_morningstar_dawn_paladin` (`kingdom_morningstar`, vs = 0.025m)
 *   2. `npc_guard_copperanvil_bronze_ironbreaker` (`commonwealth_copperanvil`, vs = 0.024m)
 *   3. `npc_guard_silverwoods_emerald_warden` (`concord_emerald_bough`, vs = 0.024m)
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  buildGuardEntry,
  buildPolityGuardRig,
  hash3,
  lerpHex,
  makeEyeSockets,
} from './guardRigKit.js';

// ============================================================================
// 1. Morningstar Dawn Paladin (`kingdom_morningstar`, vs = 0.025m)
//    Royal-blue & steel dawn paladin with gilded sunburst breastplate,
//    crimson shoulder cape & winged crest sallet.
//    Materials: ['iron', 'brass', 'fabric', 'skin_living', 'eye_cornea'] (13 draws)
// ============================================================================

export const MORNINGSTAR_ID = 'npc_guard_morningstar_dawn_paladin';
const MS_VS = 0.025;
const MS_MATS = Object.freeze(['iron', 'brass', 'fabric', 'skin_living', 'eye_cornea']);
const MS_HEAD_PIVOT_Y = 58;
const MS_EYE_Y = 62;
const MS_EYE_Z = 4;

const MS_PAL = Object.freeze({
  steelLit: paint('metal', 0xc8d2de, { variance: 0.04 }),
  steelMid: paint('metal', 0x90a0b4, { variance: 0.05 }),
  steelDark: paint('metal', 0x4c5a6d, { variance: 0.05 }),
  goldLit: paint('metal', 0xf0c858, { variance: 0.04 }),
  goldMid: paint('metal', 0xc9962c, { variance: 0.05 }),
  goldDeep: paint('metal', 0x8a5e18, { variance: 0.05 }),
  royalBlue: paint('silk', 0x1d4088, { variance: 0.05 }),
  royalBlueLit: paint('silk', 0x2f5db8, { variance: 0.04 }),
  royalBlueDeep: paint('silk', 0x132856, { variance: 0.05 }),
  crimson: paint('silk', 0x9e1f2d, { variance: 0.05 }),
  crimsonLit: paint('silk', 0xc73240, { variance: 0.04 }),
  crimsonDeep: paint('silk', 0x69121d, { variance: 0.05 }),
  skinLit: paint('plaster', 0xeec4a2, { variance: 0.03 }),
  skinShade: paint('plaster', 0xd19f7d, { variance: 0.03 }),
  browHair: 0x5c3e26,
});

const MS_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.4, y: 0, z: -0.2625 }),
  max: Object.freeze({ x: 0.4, y: 2.0, z: 0.2625 }),
});

const MS_MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'shield_bash',
  intelligenceTier: 'High',
  idle: 'guard',
  strideHz: 1.0,
  sway: 0.035,
  lateral: 0.015,
  counter: 0.06,
  crestLag: 0.14,
  breathHz: 0.32,
  breath: 0.008,
  curiosity: 0.18,
  windup: 0.38,
  strike: 0.18,
  recovery: 0.42,
});

const MS_EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.25,
  moodTint: Object.freeze([0.36, 0.72, 1.0]),
});

const MS_EYE_SOCKETS = makeEyeSockets({
  eyeY: MS_EYE_Y,
  eyeZ: MS_EYE_Z,
  headPivotY: MS_HEAD_PIVOT_Y,
  vs: MS_VS,
  irisHex: '#3ea2f5',
  eyelidHex: '#c99672',
});

const MS_SPECIES = Object.freeze({
  clade: 'human_paladin',
  archetype: 'humanoid_guard',
  intelligenceTier: 'High',
  dignityTier: 'PolityChampion',
});

export const MORNINGSTAR_VARIANTS = Object.freeze([
  Object.freeze({
    id: 'morningstar_dawn_royal_blue',
    look: Object.freeze({ form: 'dawn_royal', polity: 'kingdom_morningstar' }),
    summaryZh: '晨星破晓圣骑：皇家蓝袍、亮钢板甲、鎏金旭日胸徽、绯红肩披与双翼冠盔',
  }),
  Object.freeze({
    id: 'morningstar_high_solar_ivory',
    look: Object.freeze({ form: 'solar_ivory', polity: 'kingdom_morningstar' }),
    summaryZh: '晨星日辉仪仗：象牙白罩袍、亮钢板甲、鎏金旭日徽与绯红斗篷',
  }),
]);

export function buildMorningstarDawnPaladinVisual(ctx = {}) {
  const isIvory = ctx.look?.form === 'solar_ivory';
  const surcoatMain = isIvory ? paint('silk', 0xdcd6c4, { variance: 0.04 }) : MS_PAL.royalBlue;
  const surcoatLit = isIvory ? paint('silk', 0xe8e2d2, { variance: 0.03 }) : MS_PAL.royalBlueLit;
  const surcoatDeep = isIvory ? paint('silk', 0xb6ae99, { variance: 0.05 }) : MS_PAL.royalBlueDeep;

  return buildPolityGuardRig({
    id: MORNINGSTAR_ID,
    voxelSizeMeters: MS_VS,
    ctx,
    motionProfile: MS_MOTION_PROFILE,
    materialKeys: MS_MATS,
    eyeSockets: MS_EYE_SOCKETS,
    speciesTaxonomy: MS_SPECIES,
    sculpt(part) {
      // 1. Torso: steel cuirass + gilded sunburst medallion + royal-blue tabard + billowing crimson cape (3 draws)
      part('torso', 'root', [0, 32, 0], [-14, 16, -14], [15, 60, 12], 'iron', ({ box, ellipsoid, superellipsoid, capeSheet, rod }) => {
        // Broad athletic steel cuirass & waist taper (centered at x = 0.5)
        superellipsoid(0.5, 48, 0.2, 8.6, 8.4, 5.6, 2.35, (x, y, z) => (
          y >= 52 ? MS_PAL.steelLit(x, y, z) : z >= 3 ? MS_PAL.steelLit(x, y, z) : z <= -3 ? MS_PAL.steelDark(x, y, z) : MS_PAL.steelMid(x, y, z)
        ), 'iron');
        // Tapered steel faulds / waist & sturdy hip girdle
        superellipsoid(0.5, 37.5, 0.0, 6.8, 5.6, 5.0, 2.25, (x, y, z) => (
          y % 3 === 0 ? MS_PAL.steelDark(x, y, z) : MS_PAL.steelMid(x, y, z)
        ), 'iron');
        superellipsoid(0.5, 30.5, 0.0, 7.6, 4.6, 5.4, 2.35, MS_PAL.steelMid, 'iron');
        // High fluted steel gorget & neck column
        ellipsoid(0.5, 56.5, 0.0, 4.8, 3.2, 4.2, MS_PAL.steelLit, 'iron');
        box(-2, 54, -2, 3, 59, 3, MS_PAL.steelMid, 'iron');

        // Layered gilded waist belt & sculpted sunburst belt buckle
        box(-7, 32, -5, 8, 34, 6, (x, y, z) => (Math.abs(x - 0.5) <= 2.2 && z >= 5 ? MS_PAL.goldLit(x, y, z) : MS_PAL.goldMid(x, y, z)), 'brass');
        // Flared royal-blue armored surcoat tabard front & back + sculpted side steel tassets
        for (let y = 17; y <= 31; y += 1) {
          const t = (31 - y) / 14;
          const hw = 4.2 + 1.5 * t;
          const zF = Math.round(5.0 + 0.8 * t);
          const zB = Math.round(-5.0 - 0.6 * t);
          for (let x = Math.round(0.5 - hw); x <= Math.round(0.5 + hw); x += 1) {
            const border = Math.abs(x - 0.5) >= hw - 1.1 || y <= 18;
            const c = border ? MS_PAL.goldMid : surcoatMain;
            const m = border ? 'brass' : 'fabric';
            box(x, y, zF - 1, x, y, zF, c, m);
            box(x, y, zB, x, y, zB + 1, border ? MS_PAL.goldDeep : surcoatDeep, m);
          }
        }
        // Royal-blue chest surcoat vest panel framed by gleaming steel breastplate edges
        box(-4, 35, 5, 5, 43, 6, (x, y, z) => (Math.abs(x - 0.5) >= 3.8 ? MS_PAL.goldMid(x, y, z) : surcoatLit(x, y, z)), 'fabric');
        for (const s of [-1, 1]) {
          // Layered steel hip tassets trimmed with gold
          box(s < 0 ? -8 : 5, 22, -4, s < 0 ? -4 : 9, 31, 4, (x, y, z) => (
            y === 22 || y === 26 ? MS_PAL.steelDark(x, y, z) : MS_PAL.steelMid(x, y, z)
          ), 'iron');
          box(s < 0 ? -8 : 5, 22, -4, s < 0 ? -4 : 9, 22, 4, MS_PAL.goldMid, 'brass');
        }

        // Gleaming GILDED SUNBURST chest breastplate emblem (bold readable heraldry!)
        ellipsoid(0.5, 47.5, 5.4, 3.2, 3.2, 1.5, (x, y) => {
          const d = Math.hypot(x - 0.5, y - 47.5);
          return d <= 1.6 ? MS_PAL.goldLit(x, y, 6) : MS_PAL.goldMid(x, y, 6);
        }, 'brass');
        // 8 sunburst rays radiating around the gilded disk (projected crisp onto chest)
        for (let k = 0; k < 8; k += 1) {
          const ang = (k / 8) * Math.PI * 2;
          const tx = 0.5 + Math.cos(ang) * 5.0;
          const ty = 47.5 + Math.sin(ang) * 5.0;
          rod([[0.5, 47.5, 5.4, 1.05], [tx, ty, 5.2, 0.85]], MS_PAL.goldLit, 'brass');
        }
        // Brass collar trim hugging gorget base
        ellipsoid(0.5, 54.0, 0.6, 5.4, 1.2, 4.6, MS_PAL.goldMid, 'brass');

        // Billowing pleated CRIMSON SHOULDER CAPE draping richly down the back!
        const capeShade = (x, y, z, t) => {
          const pleat = Math.sin((x - 0.5) * 0.72);
          if (y <= 19 || Math.abs(x - 0.5) >= 9.0 + t * 2.0) return MS_PAL.crimsonDeep(x, y, z);
          if (pleat > 0.35 || y >= 50) return MS_PAL.crimsonLit(x, y, z);
          return pleat < -0.45 ? MS_PAL.crimsonDeep(x, y, z) : MS_PAL.crimson(x, y, z);
        };
        capeSheet(54, 17, -5.0, 8.2, 10.6, (t) => 1.0 + 4.4 * Math.pow(t, 1.15), 2, capeShade, 'fabric');
        // Broad crimson shoulder mantle clasp drapes wrapping across front shoulders into gilded brooches
        for (const s of [-1, 1]) {
          rod(
            [
              [0.5 + s * 3.8, 53.5, 4.2, 2.0],
              [0.5 + s * 7.8, 54.0, 1.5, 2.2],
              [0.5 + s * 8.2, 52.5, -4.8, 2.2],
            ],
            MS_PAL.crimsonLit,
            'fabric',
          );
          ellipsoid(0.5 + s * 4.2, 53.0, 4.8, 1.5, 1.5, 1.2, MS_PAL.goldLit, 'brass');
        }
        // Crimson gold-bordered lower hem stripe
        capeSheet(20, 18, -9.2, 10.2, 10.6, () => 0.8, 2, (x, y, z) => (y === 19 ? MS_PAL.goldMid(x, y, z) : MS_PAL.crimsonDeep(x, y, z)), 'fabric');
      });

      // 2. Head: noble open-face sallet + sweeping gilded wing crests + symmetric sapphire eyes (4 draws)
      part('head', 'torso', [0, MS_HEAD_PIVOT_Y, 0], [-14, 56, -12], [15, 80, 10], 'iron', ({ box, clearBox, ellipsoid, rod, point, symmetricEyes }) => {
        // Neck & sculpted noble jaw/face centered at x = 0.5
        box(-2, 56, -2, 3, 60, 3, MS_PAL.skinShade, 'skin_living');
        ellipsoid(0.5, 63.0, 0.2, 5.2, 5.6, 5.0, (x, y, z) => (z >= 2.2 ? MS_PAL.skinLit(x, y, z) : MS_PAL.skinShade(x, y, z)), 'skin_living');
        // Flat planar skin face plate so eyes sit flush at z = 4..5 with zero ellipsoid protrusion
        box(-3, 59, 3, 4, 63, 5, MS_PAL.skinLit, 'skin_living');
        clearBox(-4, MS_EYE_Y, 6, 5, MS_EYE_Y + 1, 9);
        // Subtle noble nose bridge below eye line & composed mouth line
        box(0, 60, 6, 1, 61, 6, MS_PAL.skinLit, 'skin_living');
        box(-1, 59, 5, 2, 59, 5, 0xa87158, 'skin_living');
        // Symmetric eyebrows strictly at y = MS_EYE_Y + 2 (never overhanging eyes at LOD1!)
        box(-3, MS_EYE_Y + 2, 5, -1, MS_EYE_Y + 2, 5, MS_PAL.browHair, 'skin_living');
        box(2, MS_EYE_Y + 2, 5, 4, MS_EYE_Y + 2, 5, MS_PAL.browHair, 'skin_living');

        // Swept steel SALLET HELM crowning y >= 64 with classic flared rear lobster tail!
        ellipsoid(0.5, 66.2, -0.4, 6.2, 4.4, 6.2, (x, y, z) => (
          y >= 68 ? MS_PAL.steelLit(x, y, z) : z <= -2 ? MS_PAL.steelDark(x, y, z) : MS_PAL.steelMid(x, y, z)
        ), 'iron');
        // Clear eye row cleanly so sallet visor never occludes eyes at LOD0 or LOD1
        clearBox(-4, MS_EYE_Y, 6, 5, MS_EYE_Y + 1, 10);
        // Swept steel cheek guards flanking face at |x - 0.5| >= 4.5
        for (const s of [-1, 1]) {
          const cx = s < 0 ? -5 : 5;
          box(cx, 58, -2, cx + (s < 0 ? 1 : 1), 65, 3, MS_PAL.steelMid, 'iron');
        }
        // Iconic rear sweeping sallet neck-tail
        rod([[0.5, 64.5, -4.5, 5.2, 2.2, 2.6], [0.5, 61.5, -7.8, 5.4, 1.8, 2.2], [0.5, 59.5, -9.8, 4.8, 1.4, 1.8]], MS_PAL.steelDark, 'iron');
        // Gilded brow band diadem strictly at y = 64..65 & raised central dawn crest ridge
        box(-5, 64, -1, 6, 65, 6, (x, y, z) => (
          Math.abs(x - 0.5) <= 1.1 && z >= 5 ? MS_PAL.goldLit(x, y, z) : MS_PAL.goldMid(x, y, z)
        ), 'brass');
        rod([[0.5, 70.0, 2.5, 1.4, 2.0, 2.0], [0.5, 72.5, -1.0, 1.3, 2.2, 2.2], [0.5, 71.0, -5.5, 1.2, 1.8, 1.8]], MS_PAL.goldLit, 'brass');
        // Central gilded dawn spire finial at helmet peak
        rod([[0.5, 70.5, 0.5, 1.5], [0.5, 77.5, -0.5, 1.0]], MS_PAL.goldLit, 'brass');

        // Unmistakable TWIN SWEEPING GILDED WING CRESTS flanking the sallet!
        for (const s of [-1, 1]) {
          const wx = 0.5 + s * 6.0;
          rod(
            [
              [wx, 66.0, -0.5, 1.5, 1.8, 1.8],
              [wx + s * 3.0, 69.5, -2.5, 1.4, 2.2, 1.8],
              [wx + s * 5.0, 74.5, -4.5, 1.2, 2.4, 1.6],
              [wx + s * 5.8, 78.2, -6.0, 1.0, 1.8, 1.2],
            ],
            (_x, _y, _z, t) => (t > 0.45 ? MS_PAL.goldLit : MS_PAL.goldMid),
            'brass',
          );
          // Secondary swept wing feathers
          rod(
            [
              [wx, 64.8, -1.5, 1.4, 1.6, 1.5],
              [wx + s * 3.2, 67.5, -4.2, 1.2, 1.8, 1.4],
              [wx + s * 4.5, 71.2, -6.5, 1.0, 1.5, 1.2],
            ],
            MS_PAL.goldMid,
            'brass',
          );
          // Fine white-gold eye highlight check
          point(0.5 + s * 6.0, 67, 1, MS_PAL.goldLit, 'brass');
        }

        // Vivid symmetric sapphire-gold eyes aligned cleanly for downsample(2)
        symmetricEyes(MS_EYE_Y, MS_EYE_Z, {
          irisHex: 0x3ea2f5,
          pupilHex: 0x102848,
          glintHex: 0xf5fbff,
        });
      });

      // 3-4. Fluted steel arms + layered gilded paladin pauldrons + gauntlets (2 draws each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const px = s < 0 ? -9 : 10;
        const loX = s < 0 ? -18 : 6;
        const hiX = s < 0 ? -5 : 19;
        part(`arm_${side}`, 'torso', [px, 51, 0], [loX, 24, -6], [hiX, 58, 8], 'iron', ({ rod, ellipsoid }) => {
          // Articulated steel arm core overlapping deep into torso ribcage
          rod(
            [
              [px - s * 1.5, 50.5, 0.0, 3.2],
              [px + s * 2.4, 42.5, 0.5, 3.0],
              [px + s * 3.5, 33.5, 1.8, 2.85],
              [px + s * 3.9, 27.5, 2.8, 2.9],
            ],
            (x, y, z) => (z >= 1 ? MS_PAL.steelLit(x, y, z) : MS_PAL.steelMid(x, y, z)),
            'iron',
          );
          // Sculpted flared steel gauntlet fist
          ellipsoid(px + s * 4.0, 26.8, 3.6, 2.4, 2.6, 2.4, MS_PAL.steelLit, 'iron');
          // Layered steel-and-brass shoulder pauldron with bold upturned rim
          ellipsoid(px + s * 1.2, 51.5, 0.0, 4.4, 4.0, 4.6, MS_PAL.steelLit, 'iron');
          ellipsoid(px + s * 1.6, 53.6, 0.0, 4.6, 1.5, 4.8, MS_PAL.goldLit, 'brass');
          // Gilded elbow couter & gauntlet cuff band
          ellipsoid(px + s * 3.2, 39.5, -0.5, 2.9, 1.6, 2.9, MS_PAL.goldMid, 'brass');
          ellipsoid(px + s * 3.8, 30.8, 2.4, 2.8, 1.4, 2.8, MS_PAL.goldLit, 'brass');
        });
      }

      // 5-6. Fluted steel greaves + armored poleyns + 3-vox grounded sabatons (1 draw each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const lx = s < 0 ? -4 : 5;
        const loX = s < 0 ? -10 : 1;
        const hiX = s < 0 ? 0 : 11;
        part(`leg_${side}`, 'torso', [lx, 26, 0], [loX, 0, -6], [hiX, 31, 10], 'iron', ({ rod, box, ellipsoid }) => {
          rod(
            [
              [lx, 28.0, 0.0, 3.4],
              [lx + s * 0.4, 16.5, 0.0, 3.1],
              [lx + s * 0.6, 4.0, 0.4, 3.2],
            ],
            (x, y, z) => (
              y >= 14 && y <= 17 && z >= 2 ? MS_PAL.steelLit(x, y, z)
                : z >= 1.5 ? MS_PAL.steelLit(x, y, z)
                  : y <= 3 ? MS_PAL.steelDark(x, y, z) : MS_PAL.steelMid(x, y, z)
            ),
            'iron',
          );
          // Sculpted knee poleyn fin
          ellipsoid(lx + s * 0.4, 16.0, 2.6, 2.4, 2.4, 1.8, MS_PAL.steelLit, 'iron');
          // Heavy pointed steel sabaton grounded solidly at y = 0..2
          box(lx - 3, 0, -4, lx + 3, 2, 5, MS_PAL.steelDark, 'iron');
          box(lx - 2, 0, 5, lx + 2, 2, 8, MS_PAL.steelMid, 'iron');
          box(lx - 2, 3, -3, lx + 2, 4, 4, MS_PAL.steelLit, 'iron');
        });
      }
    },
  });
}

export const MORNINGSTAR_ENTRY = buildGuardEntry({
  id: MORNINGSTAR_ID,
  name: '晨星破晓圣骑卫',
  nameEn: 'Morningstar Dawn Paladin',
  lore: '晨星王国王都与圣殿的仪仗圣骑，身着皇家蓝纹罩袍与亮钢全身板甲，胸前铸有鎏金旭日徽章，肩披绯红长斗篷，头戴双翼冠饰轻钢盔。',
  biomeId: 'wildflower_meadow',
  polityId: 'kingdom_morningstar',
  subBiomes: ['wildflower_meadow', 'golden_plains', 'heartland_roads'],
  tier: 3,
  role: 'royal_paladin_guard',
  voxelSizeMeters: MS_VS,
  bounds: MS_BOUNDS,
  sharedMaterialKeys: MS_MATS,
  liveRigDrawCalls: 13,
  tags: ['fauna', 'npc', 'guard', 'paladin', 'friendly', 'biped', 'kingdom_morningstar', 'wildflower_meadow'],
  combatStats: {
    level: 8,
    maxHp: 145,
    ac: 18,
    speed: 9.0,
    abilities: { STR: 16, DEX: 12, CON: 15, INT: 11, WIS: 14, CHA: 15 },
    actions: ['halberd_thrust', 'dawn_shield_bash', 'rally_banner'],
    xpReward: 620,
  },
  sockets: [
    { socketId: 'head', parentBoneId: 'head', position: { x: 0, y: 0.25, z: 0.15 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'chest_emblem', parentBoneId: 'torso', position: { x: 0, y: 0.38, z: 0.16 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
  ],
  motionProfile: MS_MOTION_PROFILE,
  eyeProfile: MS_EYE_PROFILE,
  eyeSockets: MS_EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#2f261e', eyelidHex: '#c99672' },
    mouth: { bone: 'head', lipHex: '#a87158', backingHex: '#331e18' },
    overlays: { eyeGlow01: 0.15, eyeGlowHex: '#3ea2f5' },
  },
  speciesTaxonomy: MS_SPECIES,
  variantMatrix: MORNINGSTAR_VARIANTS,
  iconRecipeCfg: { azimuthDeg: 32, elevationDeg: 18, primary: 'fabric', secondary: 'iron', fixed: 'brass' },
  buildVisual: buildMorningstarDawnPaladinVisual,
});

// ============================================================================
// 2. Copperanvil Bronze Ironbreaker (`commonwealth_copperanvil`, vs = 0.024m)
//    Broad Dwarven riveted bronze-and-iron fortress guard with braided amber
//    beard, massive anvil pauldrons & runic helm.
//    Materials: ['brass', 'iron', 'fabric', 'fur', 'skin_living', 'eye_cornea'] (13 draws)
// ============================================================================

export const COPPERANVIL_ID = 'npc_guard_copperanvil_bronze_ironbreaker';
const CA_VS = 0.024;
const CA_MATS = Object.freeze(['brass', 'iron', 'fabric', 'fur', 'skin_living', 'eye_cornea']);
const CA_HEAD_PIVOT_Y = 44;
const CA_EYE_Y = 48;
const CA_EYE_Z = 4;

const CA_PAL = Object.freeze({
  bronzeLit: paint('metal', 0xdca14c, { variance: 0.05 }),
  bronzeMid: paint('metal', 0xb0752c, { variance: 0.06 }),
  bronzeDeep: paint('metal', 0x6e4316, { variance: 0.06 }),
  ironLit: paint('metal', 0x677282, { variance: 0.05 }),
  ironMid: paint('metal', 0x3b434f, { variance: 0.05 }),
  ironDark: paint('metal', 0x20252c, { variance: 0.05 }),
  emberCloth: paint('silk', 0x8f2e24, { variance: 0.05 }),
  emberDeep: paint('silk', 0x5c1a16, { variance: 0.05 }),
  beardLit: paint('fur', 0xd47e32, { variance: 0.06 }),
  beardMid: paint('fur', 0xa6531c, { variance: 0.06 }),
  beardDark: paint('fur', 0x6c3010, { variance: 0.06 }),
  claspTint: 0xe6bf68,
  skinLit: paint('plaster', 0xe5b293, { variance: 0.03 }),
  skinShade: paint('plaster', 0xc28a6b, { variance: 0.03 }),
});

const CA_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.504, y: 0, z: -0.252 }),
  max: Object.freeze({ x: 0.504, y: 1.512, z: 0.252 }),
});

const CA_MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'club_overhead',
  intelligenceTier: 'High',
  idle: 'guard',
  strideHz: 0.85,
  sway: 0.045,
  lateral: 0.025,
  counter: 0.06,
  crestLag: 0.08,
  breathHz: 0.36,
  breath: 0.01,
  curiosity: 0.14,
  windup: 0.44,
  strike: 0.2,
  recovery: 0.46,
});

const CA_EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.22,
  moodTint: Object.freeze([0.96, 0.72, 0.28]),
});

const CA_EYE_SOCKETS = makeEyeSockets({
  eyeY: CA_EYE_Y,
  eyeZ: CA_EYE_Z,
  headPivotY: CA_HEAD_PIVOT_Y,
  vs: CA_VS,
  irisHex: '#ebb43c',
  eyelidHex: '#b88365',
  nocturnal: true,
});

const CA_SPECIES = Object.freeze({
  clade: 'dwarf_ironbreaker',
  archetype: 'humanoid_guard',
  intelligenceTier: 'High',
  dignityTier: 'FortressGuardian',
});

export const COPPERANVIL_VARIANTS = Object.freeze([
  Object.freeze({
    id: 'copperanvil_amber_bronze',
    look: Object.freeze({ form: 'amber_bronze', polity: 'commonwealth_copperanvil' }),
    summaryZh: '铜砧琥珀铁卫：铆接青铜铁甲、粗编琥珀长须、巨型铁砧肩甲与符文铜盔',
  }),
  Object.freeze({
    id: 'copperanvil_forged_soot',
    look: Object.freeze({ form: 'forged_soot', polity: 'commonwealth_copperanvil' }),
    summaryZh: '铜砧炉烟老兵：深铜赤铁甲、赤褐编须与炉火赤袍裙摆',
  }),
]);

export function buildCopperanvilBronzeIronbreakerVisual(ctx = {}) {
  const isSoot = ctx.look?.form === 'forged_soot';
  const beardBase = isSoot ? paint('fur', 0x8f3a1e, { variance: 0.06 }) : CA_PAL.beardMid;
  const beardHi = isSoot ? paint('fur', 0xb8522c, { variance: 0.06 }) : CA_PAL.beardLit;

  return buildPolityGuardRig({
    id: COPPERANVIL_ID,
    voxelSizeMeters: CA_VS,
    ctx,
    motionProfile: CA_MOTION_PROFILE,
    materialKeys: CA_MATS,
    eyeSockets: CA_EYE_SOCKETS,
    speciesTaxonomy: CA_SPECIES,
    sculpt(part) {
      // 1. Torso: broad barrel-chested riveted bronze & iron dwarven cuirass + ember kilt (3 draws)
      part('torso', 'root', [0, 24, 0], [-16, 10, -12], [17, 46, 12], 'brass', ({ box, ellipsoid, superellipsoid }) => {
        // Squat massive barrel chest & wide waist
        superellipsoid(0.5, 34.5, 0.2, 10.6, 8.2, 7.2, 2.45, (x, y, z) => {
          const rivet = (Math.abs(x - 0.5) >= 7.5 || y === 40 || y === 29) && (Math.round(x) + y) % 3 === 0;
          if (rivet) return CA_PAL.bronzeLit(x, y, z);
          if (z >= 4 || y >= 39) return CA_PAL.bronzeLit(x, y, z);
          return z <= -3 ? CA_PAL.bronzeDeep(x, y, z) : CA_PAL.bronzeMid(x, y, z);
        }, 'brass');
        // Forged iron structural chest harness, cross-plates & heavy collar gorget (kept clear of bronze anvil tops!)
        box(-8, 30, -8, 9, 39, -6, (x, y, z) => (Math.abs(x - 0.5) <= 2 ? CA_PAL.ironLit(x, y, z) : CA_PAL.ironMid(x, y, z)), 'iron');
        box(-8, 40, -6, 9, 43, 6, CA_PAL.ironDark, 'iron');
        box(-4, 41, -4, 5, 45, 4, CA_PAL.ironMid, 'iron');
        // Broad iron chevron center chest reinforcement plate & belt backing
        box(-4, 29, 6, 5, 39, 8, (x, y, z) => (y === 34 || Math.abs(x - 0.5) <= 1 ? CA_PAL.ironLit(x, y, z) : CA_PAL.ironMid(x, y, z)), 'iron');
        // Sculpted bronze anvil emblem embossed on chest iron plate
        box(-3, 35, 8, 4, 37, 9, CA_PAL.bronzeLit, 'brass');
        box(-2, 33, 8, 3, 34, 9, CA_PAL.bronzeMid, 'brass');
        box(-3, 32, 8, 4, 32, 9, CA_PAL.bronzeLit, 'brass');

        // Heavy riveted bronze dwarven girth-belt & apron tassets
        superellipsoid(0.5, 25.0, 0.0, 10.2, 3.6, 7.6, 2.5, (x, y, z) => (
          Math.abs(x - 0.5) <= 3.2 && z >= 6 ? CA_PAL.bronzeLit(x, y, z) : y === 25 ? CA_PAL.bronzeDeep(x, y, z) : CA_PAL.bronzeMid(x, y, z)
        ), 'brass');
        // Front geometric bronze belt apron plates + furnace-crimson dwarven kilt underneath
        box(-6, 12, -6, 7, 23, 6, (x, y, z) => (
          y <= 14 ? CA_PAL.emberDeep(x, y, z) : CA_PAL.emberCloth(x, y, z)
        ), 'fabric');
        // Riveted overlapping bronze thigh apron skirt
        box(-5, 13, 6, 6, 22, 8, (x, y, z) => (
          y === 13 || y === 17 || Math.abs(x - 0.5) >= 4.2 ? CA_PAL.bronzeLit(x, y, z) : CA_PAL.bronzeDeep(x, y, z)
        ), 'brass');
        box(-5, 14, -8, 6, 22, -6, CA_PAL.bronzeMid, 'brass');
        for (const s of [-1, 1]) {
          box(s < 0 ? -10 : 7, 15, -5, s < 0 ? -6 : 11, 23, 5, (x, y, z) => (
            y === 15 || y === 19 ? CA_PAL.bronzeLit(x, y, z) : CA_PAL.ironMid(x, y, z)
          ), 'iron');
        }
        // Broad forged iron backpack furnace-plate / shield rack detail
        box(-6, 28, -9, 7, 39, -7, CA_PAL.ironDark, 'iron');
        box(-4, 30, -10, 5, 37, -9, CA_PAL.bronzeMid, 'brass');
      });

      // 2. Head: stocky runic bronze helm + triple-braided amber beard + symmetric amber eyes (4 draws)
      part('head', 'torso', [0, CA_HEAD_PIVOT_Y, 0], [-12, 27, -10], [13, 64, 12], 'brass', ({ box, clearBox, ellipsoid, rod, symmetricEyes }) => {
        // Thick sturdy dwarven cranium & wide cheeks centered at x = 0.5
        box(-3, 42, -3, 4, 46, 4, CA_PAL.skinShade, 'skin_living');
        ellipsoid(0.5, 49.0, 0.2, 6.0, 5.6, 5.5, (x, y, z) => (z >= 2.2 ? CA_PAL.skinLit(x, y, z) : CA_PAL.skinShade(x, y, z)), 'skin_living');
        // Planar face block & bold wide dwarven nose below eyes
        box(-4, 45, 3, 5, 49, 5, CA_PAL.skinLit, 'skin_living');
        clearBox(-5, CA_EYE_Y, 6, 6, CA_EYE_Y + 1, 10);
        box(-1, 45, 6, 2, 47, 7, CA_PAL.skinLit, 'skin_living');

        // Lush bushy overhanging amber brows strictly at y = CA_EYE_Y + 2 (zero eye occlusion!)
        box(-4, CA_EYE_Y + 2, 5, -1, CA_EYE_Y + 2, 6, beardHi, 'fur');
        box(2, CA_EYE_Y + 2, 5, 5, CA_EYE_Y + 2, 6, beardHi, 'fur');

        // Heavy runic BRONZE DWARVEN HELM with carved geometric band & domed ridge crest
        ellipsoid(0.5, 53.2, 0.0, 6.8, 4.4, 6.5, (x, y, z) => {
          const runeBand = y === 51 || y === 52;
          if (runeBand && Math.abs(Math.round(x)) % 3 === 0) return CA_PAL.bronzeDeep(x, y, z);
          return y >= 55 ? CA_PAL.bronzeLit(x, y, z) : CA_PAL.bronzeMid(x, y, z);
        }, 'brass');
        clearBox(-5, CA_EYE_Y, 6, 6, CA_EYE_Y + 1, 11);
        // Sculpted flared bronze brow helm band raised strictly to y = 51..52 so amber eyes shine brightly!
        box(-6, 51, -3, 7, 52, 6, (x, y, z) => (
          y === 51 && (Math.round(x) + 8) % 2 === 0 ? CA_PAL.bronzeDeep(x, y, z) : CA_PAL.bronzeLit(x, y, z)
        ), 'brass');
        box(-6, 50, -3, 7, 50, 4, CA_PAL.bronzeMid, 'brass');
        // Sweeping angular Dwarven Runic Fore-to-Aft Helm Crest!
        rod(
          [
            [0.5, 56.5, 3.0, 1.8, 2.2, 2.2],
            [0.5, 60.0, 0.5, 2.0, 2.4, 2.4],
            [0.5, 59.0, -3.5, 1.8, 2.2, 2.2],
            [0.5, 55.5, -6.5, 1.6, 1.8, 1.8],
          ],
          (_x, y, _z) => (y >= 59 ? CA_PAL.bronzeLit : CA_PAL.bronzeDeep),
          'brass',
        );
        // Twin short swept Dwarven helm cheek-wings / rivet bosses
        for (const s of [-1, 1]) {
          box(s < 0 ? -7 : 6, 46, -2, s < 0 ? -5 : 8, 52, 3, CA_PAL.bronzeMid, 'brass');
          rod([[0.5 + s * 6.2, 52.5, 0.5, 1.6], [0.5 + s * 8.8, 54.5, -1.0, 1.3]], CA_PAL.bronzeLit, 'brass');
        }

        // Magnificent TRIPLE-BRAIDED AMBER BEARD sweeping down over chest!
        const beardShade = (x, y, z) => {
          if (y === 34 || y === 35 || y === 31 || y === 32) {
            if (Math.abs(x - 0.5) <= 2.1 || (Math.abs(x - 0.5) >= 3.0 && Math.abs(x - 0.5) <= 5.2)) {
              return CA_PAL.claspTint;
            }
          }
          const twist = Math.sin(y * 1.15 + x * 0.9);
          return twist > 0.35 ? beardHi(x, y, z) : twist < -0.45 ? CA_PAL.beardDark(x, y, z) : beardBase(x, y, z);
        };
        // Full swept mustache framing nose cleanly below eye row
        box(-4, 44, 5, 5, 45, 7, beardHi, 'fur');
        // Central massive braided beard dropping down to y = 29
        rod([[0.5, 44.5, 5.8, 3.2, 2.2, 2.4], [0.5, 38.0, 7.6, 2.8, 2.2, 2.4], [0.5, 30.0, 8.2, 2.4, 2.0, 2.2]], beardShade, 'fur');
        // Twin thick side braids framing the center braid
        for (const s of [-1, 1]) {
          rod(
            [
              [0.5 + s * 3.8, 45.0, 4.6, 2.3, 2.0, 2.2],
              [0.5 + s * 4.2, 39.0, 6.8, 2.0, 1.8, 2.0],
              [0.5 + s * 3.8, 32.5, 7.4, 1.8, 1.6, 1.8],
            ],
            beardShade,
            'fur',
          );
          // Rear dwarven hair curtain tucked cleanly inside collar
          box(s < 0 ? -5 : 1, 42, -6, s < 0 ? 0 : 6, 49, -4, CA_PAL.beardDark, 'fur');
        }

        // Vivid symmetric warm amber dwarven eyes!
        symmetricEyes(CA_EYE_Y, CA_EYE_Z, {
          irisHex: 0xebb43c,
          pupilHex: 0x2a1a0c,
          glintHex: 0xfff8e6,
        });
      });

      // 3-4. Colossal ANVIL-SHAPED bronze pauldrons + heavy iron gauntlets (2 draws each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const px = s < 0 ? -11 : 12;
        const loX = s < 0 ? -22 : 8;
        const hiX = s < 0 ? -7 : 23;
        part(`arm_${side}`, 'torso', [px, 38, 0], [loX, 18, -8], [hiX, 46, 8], 'iron', ({ box, rod, ellipsoid }) => {
          // Massive squat iron dwarf arm overlapping securely into barrel torso
          rod(
            [
              [px - s * 1.5, 37.5, 0.0, 3.8],
              [px + s * 3.0, 30.0, 0.5, 3.4],
              [px + s * 4.0, 23.0, 2.0, 3.2],
            ],
            (x, y, z) => (z >= 1 ? CA_PAL.ironLit(x, y, z) : CA_PAL.ironMid(x, y, z)),
            'iron',
          );
          // Heavy forged iron knuckle-gauntlet
          ellipsoid(px + s * 4.2, 21.5, 2.8, 3.0, 2.8, 3.0, CA_PAL.ironLit, 'iron');
          // Iconic blocky flared ANVIL-SHAPED BRONZE PAULDRONS (stepped flat hammer top!)
          const ax0 = Math.min(px - s * 1, px + s * 7);
          const ax1 = Math.max(px - s * 1, px + s * 7);
          const topX0 = Math.min(px - s * 2, px + s * 9);
          const topX1 = Math.max(px - s * 2, px + s * 9);
          box(ax0, 34, -5, ax1, 40, 5, (x, y, z) => (
            y === 34 || Math.abs(x - (px + s * 3)) >= 3.2 ? CA_PAL.bronzeDeep(x, y, z) : CA_PAL.bronzeMid(x, y, z)
          ), 'brass');
          // Flared overhanging flat anvil horn & hammer face!
          box(topX0, 41, -6, topX1, 43, 6, (x, y, z) => (
            y === 43 || Math.abs(x - (px + s * 4)) >= 4.0 ? CA_PAL.bronzeLit(x, y, z) : CA_PAL.bronzeMid(x, y, z)
          ), 'brass');
          // Bronze vambrace rivet cuffs
          box(Math.min(px + s * 1, px + s * 6), 25, -2, Math.max(px + s * 1, px + s * 6), 28, 5, CA_PAL.bronzeLit, 'brass');
        });
      }

      // 5-6. Broad stout iron dwarven legs & heavy iron boots grounded y = 0..2 (1 draw each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const lx = s < 0 ? -5 : 6;
        const loX = s < 0 ? -11 : 1;
        const hiX = s < 0 ? 0 : 12;
        part(`leg_${side}`, 'torso', [lx, 18, 0], [loX, 0, -6], [hiX, 24, 10], 'iron', ({ rod, box }) => {
          rod(
            [
              [lx, 20.5, 0.0, 4.0],
              [lx + s * 0.4, 11.0, 0.0, 3.8],
              [lx + s * 0.6, 4.0, 0.5, 4.0],
            ],
            (x, y, z) => (z >= 1.5 ? CA_PAL.ironLit(x, y, z) : y <= 4 ? CA_PAL.ironDark(x, y, z) : CA_PAL.ironMid(x, y, z)),
            'iron',
          );
          // Heavy iron dwarven knee band & broad bolted boots grounded y = 0..2
          box(lx - 4, 11, -3, lx + 4, 14, 4, CA_PAL.ironLit, 'iron');
          box(lx - 4, 0, -4, lx + 4, 2, 5, CA_PAL.ironDark, 'iron');
          box(lx - 3, 0, 5, lx + 3, 2, 8, CA_PAL.ironMid, 'iron');
          box(lx - 3, 3, -3, lx + 3, 4, 5, CA_PAL.ironLit, 'iron');
        });
      }
    },
  });
}

export const COPPERANVIL_ENTRY = buildGuardEntry({
  id: COPPERANVIL_ID,
  name: '铜砧青铜破铁卫',
  nameEn: 'Copperanvil Bronze Ironbreaker',
  lore: '铜砧矮人联邦的要塞重甲卫士，敦实魁梧，身披铆接青铜与乌铁重甲，双肩耸立标志性铁砧肩甲，胸垂三股铜扣琥珀长须。',
  biomeId: 'terracotta_canyon',
  polityId: 'commonwealth_copperanvil',
  subBiomes: ['terracotta_canyon', 'red_mesa', 'copper_uplands'],
  tier: 3,
  sizeTier: 'stout_dwarf_guard',
  role: 'dwarven_fortress_ironbreaker',
  voxelSizeMeters: CA_VS,
  bounds: CA_BOUNDS,
  sharedMaterialKeys: CA_MATS,
  liveRigDrawCalls: 13,
  tags: ['fauna', 'npc', 'guard', 'dwarf', 'ironbreaker', 'friendly', 'biped', 'commonwealth_copperanvil', 'terracotta_canyon'],
  combatStats: {
    level: 8,
    maxHp: 165,
    ac: 19,
    speed: 7.5,
    abilities: { STR: 17, DEX: 10, CON: 18, INT: 12, WIS: 13, CHA: 11 },
    actions: ['anvil_hammer_crush', 'iron_wall_brace', 'forge_roar'],
    xpReward: 640,
  },
  sockets: [
    { socketId: 'head', parentBoneId: 'head', position: { x: 0, y: 0.24, z: 0.14 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'chest_emblem', parentBoneId: 'torso', position: { x: 0, y: 0.28, z: 0.21 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
  ],
  motionProfile: CA_MOTION_PROFILE,
  eyeProfile: CA_EYE_PROFILE,
  eyeSockets: CA_EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#4f270f', eyelidHex: '#b88365' },
    mouth: { bone: 'head', lipHex: '#8d5336', backingHex: '#2b180e' },
    overlays: { eyeGlow01: 0.18, eyeGlowHex: '#ebb43c' },
  },
  speciesTaxonomy: CA_SPECIES,
  variantMatrix: COPPERANVIL_VARIANTS,
  iconRecipeCfg: { azimuthDeg: 34, elevationDeg: 18, primary: 'brass', secondary: 'iron', fixed: 'fur' },
  buildVisual: buildCopperanvilBronzeIronbreakerVisual,
});

// ============================================================================
// 3. Silverwoods Emerald Warden (`concord_emerald_bough`, vs = 0.024m)
//    Lithe elven ranger warden in layered emerald-leaf hooded cloak,
//    pale-birch armguards & golden leaf clasp.
//    Materials: ['foliage', 'timber', 'brass', 'fabric', 'skin_living', 'eye_cornea'] (13 draws)
// ============================================================================

export const SILVERWOODS_ID = 'npc_guard_silverwoods_emerald_warden';
const SW_VS = 0.024;
const SW_MATS = Object.freeze(['foliage', 'timber', 'brass', 'fabric', 'skin_living', 'eye_cornea']);
const SW_HEAD_PIVOT_Y = 58;
const SW_EYE_Y = 62;
const SW_EYE_Z = 4;

const SW_PAL = Object.freeze({
  leafDeep: paint('plaster', 0x164a28, { variance: 0.06 }),
  leafMid: paint('plaster', 0x2a7842, { variance: 0.06 }),
  leafLit: paint('plaster', 0x52ad5c, { variance: 0.05 }),
  leafTip: paint('plaster', 0x8ad072, { variance: 0.04 }),
  birchLit: paint('timber', 0xede6d6, { plankW: 3, plankLen: 14, variance: 0.04 }),
  birchMid: paint('timber', 0xd1c7b2, { plankW: 3, plankLen: 14, variance: 0.05 }),
  birchDark: paint('timber', 0x6b5842, { plankW: 3, plankLen: 12, variance: 0.06 }),
  barkMark: 0x4b4032,
  pineCloth: paint('silk', 0x1d4732, { variance: 0.05 }),
  pineLit: paint('silk', 0x2c6345, { variance: 0.04 }),
  pineDeep: paint('silk', 0x122b1e, { variance: 0.05 }),
  goldLit: paint('metal', 0xf0cc58, { variance: 0.04 }),
  goldMid: paint('metal', 0xc29628, { variance: 0.05 }),
  skinLit: paint('plaster', 0xf2d3ba, { variance: 0.02 }),
  skinShade: paint('plaster', 0xd9b092, { variance: 0.03 }),
  silverHair: paint('timber', 0xe2dfd4, { plankW: 2, plankLen: 12, variance: 0.04 }),
});

const SW_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.36, y: 0, z: -0.216 }),
  max: Object.freeze({ x: 0.36, y: 1.752, z: 0.216 }),
});

const SW_MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'nimble_stab',
  intelligenceTier: 'High',
  idle: 'guard',
  strideHz: 1.12,
  sway: 0.032,
  lateral: 0.015,
  counter: 0.07,
  crestLag: 0.18,
  breathHz: 0.3,
  breath: 0.008,
  curiosity: 0.28,
  windup: 0.32,
  strike: 0.15,
  recovery: 0.38,
});

const SW_EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.45,
  moodTint: Object.freeze([0.38, 0.94, 0.56]),
});

const SW_EYE_SOCKETS = makeEyeSockets({
  eyeY: SW_EYE_Y,
  eyeZ: SW_EYE_Z,
  headPivotY: SW_HEAD_PIVOT_Y,
  vs: SW_VS,
  irisHex: '#48dc82',
  eyelidHex: '#d2a88c',
  nocturnal: true,
});

const SW_SPECIES = Object.freeze({
  clade: 'elf_warden',
  archetype: 'humanoid_guard',
  intelligenceTier: 'High',
  dignityTier: 'SylvanWarden',
});

export const SILVERWOODS_VARIANTS = Object.freeze([
  Object.freeze({
    id: 'silverwoods_spring_emerald',
    look: Object.freeze({ form: 'spring_emerald', polity: 'concord_emerald_bough' }),
    summaryZh: '银林翡翠游侠：层叠翡翠叶纹兜帽披风、苍白桦木护臂与鎏金叶扣',
  }),
  Object.freeze({
    id: 'silverwoods_autumn_jade',
    look: Object.freeze({ form: 'autumn_jade', polity: 'concord_emerald_bough' }),
    summaryZh: '银林秋琥林卫：深翠鎏金叶披、银桦护臂与琥珀金叶胸扣',
  }),
]);

export function buildSilverwoodsEmeraldWardenVisual(ctx = {}) {
  const isAutumn = ctx.look?.form === 'autumn_jade';
  const leafEdge = isAutumn ? paint('plaster', 0xd6a43e, { variance: 0.05 }) : SW_PAL.leafTip;

  return buildPolityGuardRig({
    id: SILVERWOODS_ID,
    voxelSizeMeters: SW_VS,
    ctx,
    motionProfile: SW_MOTION_PROFILE,
    materialKeys: SW_MATS,
    eyeSockets: SW_EYE_SOCKETS,
    speciesTaxonomy: SW_SPECIES,
    sculpt(part) {
      // 1. Torso: lithe pine-green tunic + layered emerald-leaf cloak + gleaming golden leaf clasp (3 draws)
      part('torso', 'root', [0, 32, 0], [-14, 15, -14], [15, 60, 10], 'fabric', ({ box, ellipsoid, superellipsoid, capeSheet, rod }) => {
        // Lithe elven hourglass torso & flared split ranger coat
        superellipsoid(0.5, 48.0, 0.2, 7.6, 8.0, 5.0, 2.25, (x, y, z) => (
          z >= 2.2 ? SW_PAL.pineLit(x, y, z) : z <= -2.5 ? SW_PAL.pineDeep(x, y, z) : SW_PAL.pineCloth(x, y, z)
        ), 'fabric');
        superellipsoid(0.5, 37.5, 0.0, 5.6, 5.6, 4.4, 2.2, SW_PAL.pineCloth, 'fabric');
        superellipsoid(0.5, 30.0, 0.0, 6.8, 4.6, 4.8, 2.3, SW_PAL.pineCloth, 'fabric');
        // Flared scalloped split ranger coat skirts
        for (let y = 17; y <= 29; y += 1) {
          const t = (29 - y) / 12;
          const hw = 6.2 + 2.4 * t;
          for (let x = Math.round(0.5 - hw); x <= Math.round(0.5 + hw); x += 1) {
            // Subtle graceful center front slit near hem
            if (y <= 22 && Math.abs(x - 0.5) <= 0.7) continue;
            const edge = Math.abs(x - 0.5) >= hw - 1.2 || y <= 18;
            box(x, y, 4, x, y, 5, edge ? SW_PAL.pineLit : SW_PAL.pineCloth, 'fabric');
            box(x, y, -5, x, y, -4, SW_PAL.pineDeep, 'fabric');
          }
        }
        // Slender neck column
        box(-2, 54, -2, 3, 59, 3, SW_PAL.pineLit, 'fabric');

        // Layered gilded leaf belt & delicate diagonal vine-cord
        box(-6, 32, -4, 7, 33, 5, SW_PAL.goldMid, 'brass');
        ellipsoid(0.5, 32.5, 5.2, 2.2, 1.8, 1.1, SW_PAL.goldLit, 'brass');

        // Layered EMERALD-LEAF SHOULDER MANTLE & long flowing scalloped cloak (`foliage`)
        const leafShade = (x, y, z, t) => {
          const tierWave = Math.sin((y * 0.42) + Math.abs(x - 0.5) * 0.38);
          if (y <= 19 && Math.sin((x - 0.5) * 0.9) > 0.35) return leafEdge(x, y, z);
          if (tierWave > 0.55) return SW_PAL.leafLit(x, y, z);
          if (y >= 50) return SW_PAL.leafLit(x, y, z);
          return tierWave < -0.58 || t > 0.85 ? SW_PAL.leafDeep(x, y, z) : SW_PAL.leafMid(x, y, z);
        };
        // Full long flowing cloak sheet hugged snugly to back
        capeSheet(54, 17, -4.0, 8.0, 9.8, (t) => 0.5 + 3.2 * Math.pow(t, 1.1), 2, leafShade, 'foliage');
        // Upper scalloped layered leaf shawl overlapping front chest & shoulders
        for (const s of [-1, 1]) {
          rod(
            [
              [0.5 + s * 2.2, 53.2, 4.4, 2.1],
              [0.5 + s * 6.8, 53.8, 2.0, 2.4],
              [0.5 + s * 8.6, 48.0, -3.2, 2.6],
              [0.5 + s * 7.0, 42.5, -5.2, 2.4],
            ],
            (x, y, z, t) => (t < 0.25 ? leafEdge(x, y, z) : SW_PAL.leafLit(x, y, z)),
            'foliage',
          );
          // Second scalloped leaf-frond skirt draping forward over upper chest
          ellipsoid(0.5 + s * 5.2, 49.0, 2.8, 3.0, 3.2, 2.2, (x, y, z) => (
            y <= 47 ? leafEdge(x, y, z) : SW_PAL.leafMid(x, y, z)
          ), 'foliage');
        }
        // Gleaming GOLDEN LEAF CLASP pinned prominently at center throat!
        rod([[0.5, 53.8, 5.2, 1.6], [0.5, 48.6, 5.6, 1.1]], SW_PAL.goldLit, 'brass');
        ellipsoid(0.5, 51.4, 5.4, 2.8, 2.1, 1.2, (x, y) => (
          Math.abs(x - 0.5) <= 1.2 ? SW_PAL.goldLit(x, y, 6) : SW_PAL.goldMid(x, y, 6)
        ), 'brass');
        // Diagonal golden leaf cord across chest
        rod([[-5.2, 47.0, 4.2, 0.9], [0.5, 40.5, 4.8, 0.9], [6.0, 33.5, 4.2, 0.9]], SW_PAL.goldMid, 'brass');
      });

      // 2. Head: graceful elven face + long pointed ears + layered emerald-leaf hood + silver braids (4 draws)
      part('head', 'torso', [0, SW_HEAD_PIVOT_Y, 0], [-12, 56, -12], [13, 76, 10], 'foliage', ({ box, clearBox, ellipsoid, rod, symmetricEyes }) => {
        // Slender elven neck & fair sculpted face centered at x = 0.5
        box(-2, 56, -2, 3, 60, 3, SW_PAL.skinShade, 'skin_living');
        ellipsoid(0.5, 63.0, 0.3, 4.9, 5.6, 4.9, (x, y, z) => (z >= 2.2 ? SW_PAL.skinLit(x, y, z) : SW_PAL.skinShade(x, y, z)), 'skin_living');
        box(-3, 59, 3, 4, 63, 5, SW_PAL.skinLit, 'skin_living');
        clearBox(-4, SW_EYE_Y, 6, 5, SW_EYE_Y + 1, 9);
        // Delicate elven nose tip & serene narrow mouth line
        box(0, 60, 6, 1, 61, 6, SW_PAL.skinLit, 'skin_living');
        box(0, 59, 5, 1, 59, 5, 0xc98b78, 'skin_living');
        // Long graceful pointed ELVEN EARS peeking outward beside hood cheeks!
        for (const s of [-1, 1]) {
          rod(
            [
              [0.5 + s * 4.5, 62.0, 0.2, 1.4],
              [0.5 + s * 7.8, 63.5, -1.0, 1.2],
              [0.5 + s * 9.8, 65.0, -2.0, 0.85],
            ],
            SW_PAL.skinLit,
            'skin_living',
          );
          // Graceful pale silver-birch hair braids framing temples down onto shoulders
          rod(
            [
              [0.5 + s * 4.2, 62.2, 1.2, 1.5],
              [0.5 + s * 4.8, 56.5, 0.2, 1.4],
            ],
            SW_PAL.silverHair,
            'timber',
          );
        }
        // Subtle brows above eye row
        box(-3, SW_EYE_Y + 2, 5, -1, SW_EYE_Y + 2, 5, 0x9b9682, 'timber');
        box(2, SW_EYE_Y + 2, 5, 4, SW_EYE_Y + 2, 5, 0x9b9682, 'timber');

        // Swept layered EMERALD-LEAF RANGER HOOD peaking gracefully behind crown!
        const hoodShade = (x, y, z) => {
          const rib = Math.sin((x - 0.5) * 0.9 + y * 0.3);
          if (z >= 4.2 && y >= 64) return leafEdge(x, y, z);
          return rib > 0.35 ? SW_PAL.leafLit(x, y, z) : rib < -0.4 ? SW_PAL.leafDeep(x, y, z) : SW_PAL.leafMid(x, y, z);
        };
        ellipsoid(0.5, 66.2, -0.8, 6.2, 4.6, 6.0, hoodShade, 'foliage');
        // Open hood front arch cleanly raised above y = SW_EYE_Y + 2 so eyes shine brightly!
        clearBox(-4, SW_EYE_Y, 6, 5, SW_EYE_Y + 1, 10);
        // Draped side hood cowls framing face outer edges
        for (const s of [-1, 1]) {
          rod(
            [
              [0.5 + s * 5.2, 66.5, 1.8, 1.8],
              [0.5 + s * 5.8, 62.0, -1.5, 2.1],
              [0.5 + s * 5.6, 57.5, -3.5, 2.0],
            ],
            hoodShade,
            'foliage',
          );
        }
        // Dramatic swept pointed elven ranger hood tail curving back & slightly up
        rod(
          [
            [0.5, 68.5, -1.0, 4.0, 2.6, 3.0],
            [0.5, 70.5, -5.0, 2.9, 2.2, 2.6],
            [0.5, 68.0, -9.2, 1.8, 1.6, 1.8],
          ],
          (_x, _y, _z, t) => (t > 0.65 ? leafEdge : SW_PAL.leafLit),
          'foliage',
        );

        // Vivid symmetric emerald-jade elven eyes!
        symmetricEyes(SW_EYE_Y, SW_EYE_Z, {
          irisHex: 0x48dc82,
          pupilHex: 0x103320,
          glintHex: 0xf0fff5,
        });
      });

      // 3-4. Lithe pine-cloth arms + sculpted PALE-BIRCH ARMGUARDS (2 draws each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const px = s < 0 ? -8 : 9;
        const loX = s < 0 ? -18 : 5;
        const hiX = s < 0 ? -4 : 19;
        part(`arm_${side}`, 'torso', [px, 50, 0], [loX, 24, -6], [hiX, 56, 8], 'fabric', ({ rod, ellipsoid }) => {
          // Slender ranger sleeve & leather-toned wrist glove
          rod(
            [
              [px - s * 1.5, 50.0, 0.0, 2.6],
              [px + s * 2.6, 41.5, 0.6, 2.3],
              [px + s * 3.8, 33.0, 2.2, 2.2],
              [px + s * 4.2, 27.5, 3.4, 2.2],
            ],
            (x, y, z) => (y <= 29 ? SW_PAL.pineDeep(x, y, z) : SW_PAL.pineLit(x, y, z)),
            'fabric',
          );
          ellipsoid(px + s * 4.2, 26.8, 4.0, 2.1, 2.4, 2.0, SW_PAL.pineDeep, 'fabric');
          // Sculpted PALE-BIRCH shoulder guard & long curved forearm armguard bracer!
          const birchTone = (x, y, z) => {
            const lent = hash3(Math.floor(x / 2), y, Math.floor(z / 2), 31) > 0.88 && y % 3 === 0;
            if (lent) return SW_PAL.barkMark;
            return z >= 1 ? SW_PAL.birchLit(x, y, z) : SW_PAL.birchMid(x, y, z);
          };
          ellipsoid(px + s * 0.8, 50.5, 0.0, 3.4, 3.0, 3.4, birchTone, 'timber');
          rod(
            [
              [px + s * 3.1, 39.2, 1.0, 2.65],
              [px + s * 3.7, 34.5, 2.0, 2.55],
              [px + s * 4.1, 30.8, 2.8, 2.45],
            ],
            birchTone,
            'timber',
          );
        });
      }

      // 5-6. Slender pale-birch shin-guards & supple dark-bark ranger boots y = 0..2 (1 draw each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const lx = s < 0 ? -4 : 5;
        const loX = s < 0 ? -10 : 1;
        const hiX = s < 0 ? 0 : 11;
        part(`leg_${side}`, 'torso', [lx, 26, 0], [loX, 0, -6], [hiX, 31, 10], 'timber', ({ rod, box }) => {
          rod(
            [
              [lx, 28.0, 0.0, 3.3],
              [lx + s * 0.3, 16.0, 0.0, 3.1],
              [lx + s * 0.4, 4.0, 0.5, 3.2],
            ],
            (x, y, z) => {
              if (y <= 6) return SW_PAL.birchDark(x, y, z);
              if (y >= 9 && y <= 18 && z >= 1) return SW_PAL.birchLit(x, y, z);
              return SW_PAL.birchMid(x, y, z);
            },
            'timber',
          );
          // Supple dark-bark woodland boots grounded cleanly y = 0..2
          box(lx - 2, 0, -4, lx + 2, 2, 5, SW_PAL.birchDark, 'timber');
          box(lx - 2, 0, 5, lx + 2, 2, 7, SW_PAL.birchDark, 'timber');
          box(lx - 2, 3, -3, lx + 2, 4, 4, SW_PAL.birchDark, 'timber');
        });
      }
    },
  });
}

export const SILVERWOODS_ENTRY = buildGuardEntry({
  id: SILVERWOODS_ID,
  name: '银林翡翠林卫',
  nameEn: 'Silverwoods Emerald Warden',
  lore: '翡翠枝议会的优雅精灵林卫，身披层叠翡翠叶纹兜帽长披风，佩鎏金叶扣，双臂装配精雕苍白桦木护臂，守卫银林古径与圣泉边界。',
  biomeId: 'whispering_forest',
  polityId: 'concord_emerald_bough',
  subBiomes: ['whispering_forest', 'silverwoods', 'eastmere_woods'],
  tier: 3,
  sizeTier: 'lithe_elf_warden',
  role: 'elven_ranger_warden',
  voxelSizeMeters: SW_VS,
  bounds: SW_BOUNDS,
  sharedMaterialKeys: SW_MATS,
  liveRigDrawCalls: 13,
  tags: ['fauna', 'npc', 'guard', 'elf', 'warden', 'ranger', 'friendly', 'biped', 'concord_emerald_bough', 'whispering_forest'],
  combatStats: {
    level: 8,
    maxHp: 122,
    ac: 16,
    speed: 11.5,
    abilities: { STR: 12, DEX: 18, CON: 13, INT: 14, WIS: 16, CHA: 15 },
    actions: ['longbow_volley', 'emerald_blade_parry', 'canopy_step'],
    xpReward: 620,
  },
  sockets: [
    { socketId: 'head', parentBoneId: 'head', position: { x: 0, y: 0.23, z: 0.14 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'clasp', parentBoneId: 'torso', position: { x: 0, y: 0.44, z: 0.15 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
  ],
  motionProfile: SW_MOTION_PROFILE,
  eyeProfile: SW_EYE_PROFILE,
  eyeSockets: SW_EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#3f3d33', eyelidHex: '#d2a88c' },
    mouth: { bone: 'head', lipHex: '#c28a78', backingHex: '#301d19' },
    overlays: { eyeGlow01: 0.3, eyeGlowHex: '#48dc82' },
  },
  speciesTaxonomy: SW_SPECIES,
  variantMatrix: SILVERWOODS_VARIANTS,
  iconRecipeCfg: { azimuthDeg: 32, elevationDeg: 18, primary: 'foliage', secondary: 'timber', fixed: 'brass' },
  buildVisual: buildSilverwoodsEmeraldWardenVisual,
});

export { lerpHex };
